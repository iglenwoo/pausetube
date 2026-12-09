// Renders the Chrome Web Store screenshots from store/screenshots/screens.html.
//
//   node scripts/store-screenshots.mjs
//
// Writes store/screenshots/1-breathe.png to 4-choose.png, each 1280x800,
// and the 440x280 small promo tile, promo-tile.png, from promo.html.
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

const SHOTS = [
  ...SCREENS.map((name, i) => ({
    out: `${i + 1}-${name}.png`,
    url: `${pathToFileURL(join(DIR, "screens.html")).href}?n=${i + 1}`,
    size: "1280,800",
  })),
  { out: "promo-tile.png", url: pathToFileURL(join(DIR, "promo.html")).href, size: "440,280" },
];

const profile = mkdtempSync(join(tmpdir(), "pausetube-shots-"));
try {
  for (const shot of SHOTS) {
    const out = join(DIR, shot.out);
    execFileSync(chrome, [
      "--headless=new",
      `--user-data-dir=${profile}`,
      "--no-first-run",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      `--window-size=${shot.size}`,
      "--virtual-time-budget=2000",
      `--screenshot=${out}.tmp.png`,
      shot.url,
    ], { stdio: "ignore" });
    // The store wants PNG without an alpha channel.
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", `${out}.tmp.png`, "-pix_fmt", "rgb24", out]);
    rmSync(`${out}.tmp.png`);
    console.log(`wrote ${out.slice(ROOT.length + 1)}`);
  }
} finally {
  rmSync(profile, { recursive: true, force: true });
}
