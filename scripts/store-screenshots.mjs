// Renders the Chrome Web Store screenshots from store/screenshots/screens.html.
//
//   node scripts/store-screenshots.mjs
//
// Writes store/screenshots/1-breathe.png to 4-choose.png, each 1280x800.
// It runs Chrome headless with a temporary profile. If Chrome is not at its
// usual macOS path, set CHROME to the browser binary.

import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = join(ROOT, "store/screenshots");
const SCREENS = ["breathe", "intent", "thumbs", "choose"];

const CANDIDATES = [
  process.env.CHROME,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
].filter(Boolean);
const chrome = CANDIDATES.find((path) => existsSync(path));
if (!chrome) {
  console.error("No Chrome found. Set CHROME to the browser binary.");
  process.exit(1);
}

const profile = mkdtempSync(join(tmpdir(), "pausetube-shots-"));
try {
  SCREENS.forEach((name, i) => {
    const n = i + 1;
    const out = join(DIR, `${n}-${name}.png`);
    const url = `${pathToFileURL(join(DIR, "screens.html")).href}?n=${n}`;
    execFileSync(chrome, [
      "--headless=new",
      `--user-data-dir=${profile}`,
      "--no-first-run",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      "--window-size=1280,800",
      "--virtual-time-budget=2000",
      `--screenshot=${out}.tmp.png`,
      url,
    ], { stdio: "ignore" });
    // The store wants PNG without an alpha channel.
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", `${out}.tmp.png`, "-pix_fmt", "rgb24", out]);
    rmSync(`${out}.tmp.png`);
    console.log(`wrote ${out.slice(ROOT.length + 1)}`);
  });
} finally {
  rmSync(profile, { recursive: true, force: true });
}
