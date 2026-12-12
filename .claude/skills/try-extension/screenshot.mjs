// Loads dist/chrome-mv3/ as an unpacked extension in Chromium and takes
// screenshots of the extension's own pages.
//
//   node .claude/skills/try-extension/screenshot.mjs [page ...] [--out DIR] [--light]
//
// page is popup, options, gallery, or debug. With no page, it takes all four.
// Run `pnpm build` first. Screenshots go to --out, or to the system temp folder.

import { createRequire } from "node:module";
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

// require() finds a global Playwright through NODE_PATH. An ESM import does not.
let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)("playwright"));
} catch {
  console.error("Playwright is not installed. Run `npm install -g playwright`, then `npx playwright install chromium`.");
  process.exit(1);
}

const args = process.argv.slice(2);
const outIndex = args.indexOf("--out");
const out = resolve(outIndex >= 0 ? args[outIndex + 1] : join(tmpdir(), "pausetube-shots"));
const scheme = args.includes("--light") ? "light" : "dark";
const pages = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--out");
const wanted = pages.length ? pages : ["popup", "options", "gallery", "debug"];

// Viewport for each page. The popup is cropped to its own size.
const SIZES = {
  popup: { width: 360, height: 600 },
  options: { width: 1100, height: 900 },
  gallery: { width: 1280, height: 900 },
  debug: { width: 1280, height: 900 },
};

const ext = resolve("dist/chrome-mv3");
if (!existsSync(join(ext, "manifest.json"))) {
  console.error("No build in dist/chrome-mv3/. Run `pnpm build` first.");
  process.exit(1);
}
mkdirSync(out, { recursive: true });

const profile = mkdtempSync(join(tmpdir(), "pt-profile-"));
const context = await chromium.launchPersistentContext(profile, {
  channel: "chromium", // the new headless mode, which can load extensions
  colorScheme: scheme,
  args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`],
});

try {
  let [worker] = context.serviceWorkers();
  worker ??= await context.waitForEvent("serviceworker", { timeout: 15000 });
  const id = new URL(worker.url()).host;

  for (const name of wanted) {
    if (!SIZES[name]) {
      console.error(`Unknown page: ${name}. Use popup, options, gallery, or debug.`);
      continue;
    }
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.setViewportSize(SIZES[name]);
    await page.goto(`chrome-extension://${id}/${name}.html`);
    await page.waitForLoadState("networkidle");
    const file = join(out, `${name}-${scheme}.png`);
    // The popup sets its own width, so crop to the body, as Chrome shows it.
    if (name === "popup") await page.locator("body").screenshot({ path: file });
    else await page.screenshot({ path: file, fullPage: true });
    console.log(file);
    for (const e of errors) console.log(`  console error on ${name}: ${e}`);
    await page.close();
  }
} finally {
  await context.close();
  rmSync(profile, { recursive: true, force: true });
}
