#!/usr/bin/env node
// Static checks for a self-contained SMIL/CSS animated SVG before rendering.
// Usage: node scripts/check-svg.mjs <file.svg> [--width N --height N]
// Exit 1 on errors (will not render cleanly), 0 with warnings allowed.
import { readFileSync } from "node:fs";

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--"));
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? Number(args[i + 1]) : undefined;
};
if (!file) {
  console.error("usage: check-svg.mjs <file.svg> [--width N --height N]");
  process.exit(2);
}
const svg = readFileSync(file, "utf8");
const errors = [];
const warnings = [];

if (!/<svg[\s\S]*?viewBox\s*=/.test(svg)) errors.push("missing viewBox on root <svg>");
if (/<script[\s>]/i.test(svg)) errors.push("contains <script> — JavaScript is not rendered; use SMIL/CSS only");
const refs = [...svg.matchAll(/(?:href|src)\s*=\s*"https?:\/\/([^"]+)"/gi)].map((m) => m[1]);
for (const r of refs) errors.push(`external resource reference: ${r} — embed assets in the SVG`);
if (/@import/i.test(svg)) errors.push("contains @import — external CSS is not loaded");

const durs = [...svg.matchAll(/\bdur\s*=\s*"([\d.]+)\s*(m?s)"/gi)].map((m) =>
  m[2] === "ms" ? Number(m[1]) / 1000 : Number(m[1]),
);
const cssDurs = [...svg.matchAll(/animation\s*:[^;]*?([\d.]+)\s*(m?s)\b/gi)].map((m) =>
  m[2] === "ms" ? Number(m[1]) / 1000 : Number(m[1]),
);
const allDurs = [...durs, ...cssDurs];
const indefinite = /repeatCount\s*=\s*"indefinite"|animation\s*:[^;]*\binfinite\b/i.test(svg);
if (allDurs.length && indefinite)
  warnings.push("loops indefinitely — pass an explicit duration to render_svg to cut the clip");
if (!allDurs.length) warnings.push("no SMIL/CSS animation durations found — output may be a static frame");

const w = opt("--width");
const h = opt("--height");
if (w !== undefined && w % 2 !== 0) errors.push(`width ${w} is odd — MP4 requires even dimensions`);
if (h !== undefined && h % 2 !== 0) errors.push(`height ${h} is odd — MP4 requires even dimensions`);

for (const e of errors) console.error(`error: ${e}`);
for (const wmsg of warnings) console.error(`warning: ${wmsg}`);
console.log(
  JSON.stringify({
    file,
    viewBox: (svg.match(/viewBox\s*=\s*"([^"]+)"/) || [])[1] ?? null,
    durations_s: allDurs,
    loops_indefinitely: indefinite,
    errors: errors.length,
    warnings: warnings.length,
  }),
);
process.exit(errors.length ? 1 : 0);
