// Generates the token files from the front matter of DESIGN.md.
//
//   pnpm tokens           write assets/tokens.css, site/tokens.css, utils/tokens.js,
//                         and copy assets/components.css to site/components.css
//   pnpm tokens --check   exit 1 if any generated file is out of date
//
// Colors in the `dark` group are the default on :root and :host, so the
// YouTube overlays and shadow roots are dark. The `light` group applies only
// under <html data-pt-theme="auto"> when the system prefers light: the
// extension pages and the website. color-scheme is set only under that
// attribute too, so the overlays never change YouTube's own scrollbars.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { parse } from "yaml";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const HEADER = "Generated from DESIGN.md by `pnpm tokens`. Do not edit by hand.";

const source = readFileSync(join(ROOT, "DESIGN.md"), "utf8");
const match = source.match(/^---\n([\s\S]*?)\n---\n/);
if (!match) throw new Error("DESIGN.md has no YAML front matter");
const tokens = parse(match[1]);

const MODES = ["dark", "light"];

// Flattens nested groups to hyphenated names: { snooze: { 1: x } } -> { "snooze-1": x }.
function flatten(obj, prefix = "", out = {}) {
  for (const [key, value] of Object.entries(obj)) {
    const name = prefix ? `${prefix}-${key}` : key;
    if (value && typeof value === "object") flatten(value, name, out);
    else out[name] = String(value);
  }
  return out;
}

const shared = {};
const byMode = { dark: {}, light: {} };
for (const [key, value] of Object.entries(tokens.colors)) {
  if (MODES.includes(key)) byMode[key] = flatten(value);
  else if (value && typeof value === "object") Object.assign(shared, flatten(value, key));
  else shared[key] = String(value);
}

const lines = (entries, indent = "  ") =>
  entries.map(([name, value]) => `${indent}${name}: ${value};`).join("\n");

const base = [];
for (const [name, value] of Object.entries(shared)) base.push([`--pt-color-${name}`, value]);
for (const [name, value] of Object.entries(byMode.dark)) base.push([`--pt-color-${name}`, value]);

for (const [name, t] of Object.entries(tokens.typography)) {
  if (t.fontFamily) base.push([name === "body" ? "--pt-font-family" : `--pt-font-family-${name}`, t.fontFamily]);
  if (t.fontSize) base.push([`--pt-font-size-${name}`, t.fontSize]);
  if (t.fontWeight) base.push([`--pt-font-weight-${name}`, String(t.fontWeight)]);
  if (t.lineHeight) base.push([`--pt-line-height-${name}`, String(t.lineHeight)]);
  if (t.letterSpacing) base.push([`--pt-letter-spacing-${name}`, t.letterSpacing]);
}
for (const [name, value] of Object.entries(tokens.rounded)) base.push([`--pt-radius-${name}`, value]);
for (const [name, value] of Object.entries(tokens.spacing)) base.push([`--pt-space-${name}`, value]);
for (const [name, m] of Object.entries(tokens.motion || {})) {
  base.push([`--pt-duration-${name}`, m.duration]);
  base.push([`--pt-ease-${name}`, m.timingFunction]);
}

const light = Object.entries(byMode.light).map(([name, value]) => [`--pt-color-${name}`, value]);

const css = `/* ${HEADER} */

:root,
:host {
${lines(base)}
}

:root[data-pt-theme="auto"] {
  color-scheme: dark;
}

@media (prefers-color-scheme: light) {
  :root[data-pt-theme="auto"] {
    color-scheme: light;
${lines(light, "    ")}
  }
}
`;

const js = `// ${HEADER}
// Colors for code that cannot read CSS variables, such as the toolbar badge.

export const COLORS = ${JSON.stringify({ ...shared, dark: byMode.dark, light: byMode.light }, null, 2)};
`;

const outputs = {
  "assets/tokens.css": css,
  "site/tokens.css": css,
  "utils/tokens.js": js,
  // The site has no build step, so it gets a copy of the shared components.
  "site/components.css":
    "/* Generated from assets/components.css by pnpm tokens. Do not edit. */\n\n" +
    readFileSync(join(ROOT, "assets/components.css"), "utf8"),
};

const check = process.argv.includes("--check");
let stale = 0;
for (const [path, content] of Object.entries(outputs)) {
  const file = join(ROOT, path);
  if (check) {
    if (!existsSync(file) || readFileSync(file, "utf8") !== content) {
      console.error(`${path} is out of date. Run pnpm tokens.`);
      stale++;
    }
  } else {
    writeFileSync(file, content);
    console.log(`wrote ${path}`);
  }
}
if (stale) process.exit(1);
