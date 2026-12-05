#!/usr/bin/env node
// Project SCHMIEDER, stage 4: four more facts per piece, each with its source, never guessed.
// Run by tools/catalogue/refresh.sh after extract.cjs:  node tools/catalogue/facts.cjs --root <dev checkout> [--inv docs/catalogue/inventory.json]
// Writes docs/catalogue/facts.json. Where no source exists the state is "unknown". Reads only.
const fs = require("fs"), path = require("path");
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = path.resolve(arg("root", "."));
const INV = path.resolve(arg("inv", path.join(__dirname, "../../docs/catalogue/inventory.json")));
const OUT = path.resolve(arg("out", path.join(__dirname, "../../docs/catalogue/facts.json")));
const inv = JSON.parse(fs.readFileSync(INV, "utf8"));
const R = (p) => path.join(ROOT, p);
const ls = (d) => { try { return fs.readdirSync(R(d)); } catch { return []; } };
const read = (p) => { try { return fs.readFileSync(R(p), "utf8"); } catch { return ""; } };
const stem = (f, re) => f.replace(re, "");

// ---- sources, as sets of piece ids
const profile = new Map(); // id -> file
for (const d of ["preludes", "inventions", "sinfonias", "two-part"])
  for (const f of ls("docs/research/thin-textures/" + d)) if (/^[a-z0-9-]+\.md$/.test(f) && !/^(FINDINGS|README)/i.test(f) && !/^[A-Z]/.test(f)) profile.set(stem(f, /\.md$/), `docs/research/thin-textures/${d}/${f}`);
const period = new Map(ls("docs/wtc/readings/period").filter((f) => /-period\.json$/.test(f)).map((f) => [stem(f, /-period\.json$/), "docs/wtc/readings/period/" + f]));
const busoni = new Map();
for (const d of ["busoni", "busoni-preludes"]) for (const f of ls("docs/wtc/readings/" + d)) if (/-busoni\.json$/.test(f)) busoni.set(stem(f, /-busoni\.json$/), `docs/wtc/readings/${d}/${f}`);
const printMarks = new Map();
for (const d of ["print", "mass"]) for (const f of ls("docs/wtc/readings/" + d)) if (/-print\.json$/.test(f)) printMarks.set(stem(f, /-print\.json$/), `docs/wtc/readings/${d}/${f}`);
let books = {};
try { books = JSON.parse(read("data/touch/readings.json")); } catch {}
const bookAuthors = (id) => (Array.isArray(books[id]) ? books[id].map((r) => r.author).filter((a) => a && a !== "BUSONI") : []);
// character table (src/touch/character.ts): wtc1f01: [A, "reason"]
const character = new Map();
for (const m of read("src/touch/character.ts").matchAll(/^\s*(\w+):\s*\[(A|N|L),\s*"([^"]*)"/gm)) character.set(m[1], { c: { A: "antico", N: "neutral", L: "lively" }[m[2]], why: m[3] });

// SOURCE.md files: "PROVISIONAL" headings, by BWV number (data/sources/bach-<n>/)
const provisional = new Map(); // bwv number -> {file, line}
const checkedSrc = new Map();
const ornNote = new Map(); // bwv number -> first line in its SOURCE.md that speaks of ornaments (a pointer, not a verdict)
for (const d of ls("data/sources")) {
  const f = `data/sources/${d}/SOURCE.md`, t = read(f);
  if (!t) continue;
  const mm = /^bach-(\d+)$/.exec(d);
  const pv = /^##.*PROVISIONAL[^\n]*/m.exec(t);
  if (mm && pv) provisional.set(+mm[1], { file: f, line: pv[0].replace(/^##\s*/, "") });
  const om = mm && t.split("\n").find((l) => /ornament/i.test(l) && !/^##/.test(l));
  if (om) ornNote.set(+mm[1], f + ": " + om.replace(/\s+/g, " ").trim().slice(0, 170));
  if (/^## .*Checked against/m.test(t) || /^## How checked/m.test(t)) checkedSrc.set(d, f);
}

const out = {};
const tally = { articulation: {}, performance: {}, ornament: {}, playable: {} };
const bump = (k, s) => (tally[k][s] = (tally[k][s] || 0) + 1);

for (const p of inv.pieces) {
  const id = p.id, via = [];
  // 1. ARTICULATION
  let art;
  if (period.has(id)) art = { state: "reading approved by ear", via: [period.get(id)] };
  else {
    if (busoni.has(id)) via.push(busoni.get(id));
    if (printMarks.has(id)) via.push(printMarks.get(id));
    const ba = bookAuthors(id);
    if (ba.length) via.push("data/touch/readings.json (" + [...new Set(ba)].join(", ") + ")");
    if (via.length) art = { state: "whole-piece or book reading", via };
    else if (profile.has(id)) art = { state: "researched profile, not in the game", via: [profile.get(id)] };
    else if (p.articulation) art = { state: "by the music (band)", via: ["inventory: articulation switched on (src/touch/music-articulation.ts)"] };
    else art = { state: "generic tables only", via: ["the game's generic tables per instrument (docs/research/thin-textures/BRIEF.md)"] };
  }
  if (profile.has(id) && !art.via.includes(profile.get(id))) art.also = [profile.get(id)];
  // 2. PERFORMANCE (tempo, character, default sound)
  const ch = character.get(id);
  const perf = ch ? { state: "character set", character: ch.c, via: ["src/touch/character.ts: " + ch.why] } : { state: "sound only (no tempo or character set)", via: [] };
  if (p.defaultSound) perf.via.push("default sound " + p.defaultSound + " (inventory)");
  else if (!ch) { perf.state = "unknown"; }
  if (p.preludePlan) perf.via.push("prelude plan: " + p.preludePlan.why);
  if (books[id] && Array.isArray(books[id]) && books[id].some((r) => r.tempo || r.tempoText)) perf.via.push("tempo from the books (data/touch/readings.json, shown only)");
  // 3. ORNAMENTS
  const n = p.ornaments;
  const pv = provisional.get(p.bwvNumber);
  const orn = { count: n == null ? 0 : n, state: n ? "marks in the data" : "none in the data", check: "unknown", via: ["inventory: ornaments (data/touch)"] };
  if (ornNote.has(p.bwvNumber)) orn.via.push(ornNote.get(p.bwvNumber));
  if (pv) { orn.check = "pending"; orn.via.push(pv.file + ": " + pv.line); }
  // 4. PLAYABLE OR PROVISIONAL
  let pl;
  if (pv) pl = { state: "provisional", via: [pv.file + ": " + pv.line] };
  else if (p.reconstruction) pl = { state: "provisional", via: ["inventory: reconstruction: " + p.reconstruction] };
  else if (/developer-only/.test(p.visibility)) pl = { state: "developer view only", via: ["inventory: visibility " + p.visibility] };
  else pl = { state: "playable", via: ["inventory: visibility " + p.visibility] };
  out[id] = { articulation: art, performance: perf, ornament: orn, playable: pl };
  bump("articulation", art.state); bump("performance", perf.state); bump("ornament", orn.check === "pending" ? "check pending" : orn.state + ", check unknown"); bump("playable", pl.state);
}
const doc = {
  generatedBy: "tools/catalogue/facts.cjs",
  note: "Generated, never hand-edited. 'unknown' means no source was found; nothing is guessed. Meaning of each fact: docs/catalogue/PLAN.md, 'The four added facts'.",
  read: inv.read, tally, pieces: out,
};
fs.writeFileSync(OUT, JSON.stringify(doc));
console.log("facts:", Object.keys(out).length, "pieces", JSON.stringify(tally));
