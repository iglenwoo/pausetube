// Runs the DESIGN.md linter and fails on any error or warning that matters.
//
// Two rules are skipped. orphaned-tokens flags every color that no entry in
// `components` names, but most colors are used straight from CSS. And the
// CLI does not know the `motion` key yet, which the spec defines and
// scripts/tokens.mjs reads.

import { execFileSync } from "node:child_process";

const SKIP = new Set(["orphaned-tokens", "token-like-ignored", "token-summary"]);

let raw;
try {
  raw = execFileSync("design.md", ["lint", "DESIGN.md"], { encoding: "utf8" });
} catch (err) {
  raw = err.stdout;
}

const { findings = [] } = JSON.parse(raw);
const problems = findings.filter((f) => !SKIP.has(f.rule));
for (const f of problems) {
  console.error(`DESIGN.md ${f.severity}: ${f.path ? f.path + ": " : ""}${f.message} (${f.rule})`);
}
if (problems.length) process.exit(1);
console.log("DESIGN.md lint passed");
