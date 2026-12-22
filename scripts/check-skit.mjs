#!/usr/bin/env node
/* Gate for one skit: node ./scripts/check-skit.mjs 02
   Prints OK or a list of problems and exits non-zero.
   - colours: every hex in the skit must be in its design.md rows or the M3 chrome palette
   - determinism: no clock, timers, Math.random, CSS transitions/animations, gsap.from
   - banned looks: gradients, blur, drop shadows, pure black
   - structure: shots tile [0, duration] with no gaps or overlaps, 5+ distinct data-angle values,
     captions never overlap, every id is prefixed sN-, timeline registered */
import fs from "node:fs";
import path from "node:path";

const n = String(process.argv[2] || "").replace(/^0/, "");
if (!/^[1-4]$/.test(n)) {
  console.error("usage: node ./scripts/check-skit.mjs 01|02|03|04");
  process.exit(2);
}
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const file = path.join(root, `compositions/skit-0${n}/skit.html`);
const html = fs.readFileSync(file, "utf8");
const md = fs.readFileSync(path.join(root, "design.md"), "utf8");
const beats = JSON.parse(fs.readFileSync(path.join(root, `scripts/beats/skit-0${n}.json`), "utf8"));
const problems = [];

/* ---- colours ---- */
const chrome = ["#141218", "#211f26", "#2b2930", "#4f378b", "#d0bcff", "#381e72", "#e6e0e9", "#cac4d0", "#938f99", "#eaddff", "#6750a4"];
const allowed = new Set(chrome);
for (const line of md.split("\n")) {
  if (!line.startsWith(`| 0${n} |`)) continue;
  for (const m of line.matchAll(/#[0-9a-fA-F]{6}/g)) allowed.add(m[0].toLowerCase());
}
const bad = new Map();
for (const m of html.matchAll(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g)) {
  let c = m[0].toLowerCase();
  if (c.length === 4) c = "#" + [...c.slice(1)].map((x) => x + x).join("");
  if (!allowed.has(c)) bad.set(c, (bad.get(c) || 0) + 1);
}
for (const [c, k] of bad) problems.push(`colour ${c} (x${k}) is not in design.md for skit 0${n} or the M3 chrome`);
if (/\b(black|rgb\(\s*0\s*,\s*0\s*,\s*0\s*\))/i.test(html.replace(/<!--[\s\S]*?-->/g, ""))) problems.push("pure black used");

/* ---- determinism and banned looks ---- */
const code = html.replace(/<!--[\s\S]*?-->/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const bans = [
  [/requestAnimationFrame/, "requestAnimationFrame"],
  [/setTimeout|setInterval/, "timers"],
  [/Date\.now|performance\.now|new Date\(/, "clock reads"],
  [/Math\.random/, "Math.random"],
  [/repeat\s*:\s*-1/, "repeat: -1"],
  [/\btransition\s*:/, "CSS transition"],
  [/@keyframes|\banimation\s*:/, "CSS animation"],
  [/\b(gsap|tl)\.from\(/, "gsap.from (use fromTo)"],
  [/Gradient\b/, "SVG gradient"],
  [/gradient\(/, "CSS gradient"],
  [/feGaussianBlur|blur\(/, "blur"],
  [/feDropShadow|drop-shadow|box-shadow/, "shadow effect"],
];
for (const [re, what] of bans) if (re.test(code)) problems.push(`banned: ${what}`);

/* ---- structure ---- */
const dur = beats.audio.duration;
const attr = (tag, a) => {
  const m = tag.match(new RegExp(`\\s${a}="([^"]*)"`));
  return m ? m[1] : null;
};
const tags = [...html.matchAll(/<div\b[^>]*>/g)].map((m) => m[0]);
const shots = tags
  .filter((t) => /class="[^"]*\bjjk-shot\b[^"]*\bclip\b|class="[^"]*\bclip\b[^"]*\bjjk-shot\b/.test(t))
  .map((t) => ({ id: attr(t, "id"), s: Number(attr(t, "data-start")), d: Number(attr(t, "data-duration")), angle: attr(t, "data-angle") }))
  .sort((a, b) => a.s - b.s);
if (!shots.length) problems.push("no .jjk-shot.clip elements");
let t = 0;
for (const s of shots) {
  if (Math.abs(s.s - t) > 0.002) problems.push(`shot ${s.id} starts at ${s.s}, expected ${t.toFixed(3)} (gap or overlap)`);
  t = s.s + s.d;
  if (!/^[A-F]$/.test(s.angle || "")) problems.push(`shot ${s.id} has no data-angle A-F`);
}
if (shots.length && Math.abs(t - dur) > 0.002) problems.push(`shots end at ${t.toFixed(3)}, audio is ${dur}`);
const angles = new Set(shots.map((s) => s.angle).filter(Boolean));
if (angles.size < 5) problems.push(`only ${angles.size} distinct camera angles (${[...angles].join("")}); need 5 to 6`);

const caps = tags
  .filter((t) => /\bjjk-cap\b/.test(t) && /\bclip\b/.test(t))
  .map((t) => ({ id: attr(t, "id"), s: Number(attr(t, "data-start")), e: Number(attr(t, "data-start")) + Number(attr(t, "data-duration")) }))
  .sort((a, b) => a.s - b.s);
for (let i = 1; i < caps.length; i++) if (caps[i].s < caps[i - 1].e - 0.001) problems.push(`captions ${caps[i - 1].id} and ${caps[i].id} overlap`);
if (caps.length < beats.lines.length) problems.push(`${caps.length} captions for ${beats.lines.length} beat-sheet lines`);

const durAttr = html.match(/id="s\d-audio"[^>]*data-duration="([\d.]+)"/);
if (!durAttr || Math.abs(Number(durAttr[1]) - dur) > 0.001) problems.push("audio clip data-duration does not match the ffprobe duration");

for (const m of html.matchAll(/\sid="([^"]+)"/g)) {
  if (m[1] !== "root" && !m[1].startsWith(`s${n}-`)) problems.push(`id "${m[1]}" is not prefixed s${n}-`);
}
if (!html.includes(`window.__timelines["skit-0${n}"]`)) problems.push("timeline not registered");

if (problems.length) {
  console.log(`skit-0${n}: ${problems.length} problem(s)`);
  for (const p of [...new Set(problems)]) console.log("  - " + p);
  process.exit(1);
}
console.log(`skit-0${n}: OK (${shots.length} shots, angles ${[...angles].sort().join("")}, ${caps.length} captions, ${dur} s)`);
