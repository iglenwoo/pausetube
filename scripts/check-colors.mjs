// Fails when JavaScript or HTML sets a raw color. Code that needs a color in
// JavaScript imports COLORS from utils/tokens.js, which `pnpm tokens` writes.

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(import.meta.url), "..", "..");
const DIRS = ["entrypoints", "utils", "site"];
const SKIP = new Set(["utils/tokens.js"]);
const COLOR = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})\b(?![-\w])|\b(?:rgba?|hsla?)\(/gi;

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* files(path);
    else if (/\.(js|mjs|html)$/.test(name)) yield path;
  }
}

let found = 0;
for (const dir of DIRS) {
  for (const path of files(join(ROOT, dir))) {
    const rel = relative(ROOT, path);
    if (SKIP.has(rel)) continue;
    readFileSync(path, "utf8").split("\n").forEach((line, i) => {
      for (const m of line.matchAll(COLOR)) {
        console.error(`${rel}:${i + 1}: raw color ${m[0]}. Use a token from DESIGN.md.`);
        found++;
      }
    });
  }
}
if (found) process.exit(1);
console.log("No raw colors in JavaScript or HTML");
