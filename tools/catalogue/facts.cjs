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
let pcheck = {}; try { pcheck = JSON.parse(fs.readFileSync(path.join(__dirname, "../../docs/catalogue/print-checks.json"), "utf8")).pieces; } catch {}
let repair = {}; try { repair = JSON.parse(fs.readFileSync(path.join(__dirname, "../../docs/catalogue/repair.json"), "utf8")).pieces; } catch {}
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

// print check (stage 3): a SOURCE.md that says it was checked against the print
const printChecked = new Map();
for (const d of ls("data/sources")) {
  const mm = /^bach-(\d+)$/.exec(d), f = `data/sources/${d}/SOURCE.md`, tx = read(f);
  const h = tx && /^## (Checked against[^\n]*|How checked[^\n]*|The [^\n]*differences[^\n]*print|BWV [^\n]*read from the Bach-Gesellschaft print)/m.exec(tx);
  if (mm && h) printChecked.set(+mm[1], { file: f, line: h[0].replace(/^##\s*/, "") });
}

const out = {};
const stageEvidence = {};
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
  // 2. PERFORMANCE = how far the piece has got through the pipeline of docs/reports/ALL-BACH-PLAN.md section 3 (CPE Bach's ruling, 5 Dec):
  //    imported, repaired, print-checked, dressed, heard, playable. Furthest stage with evidence; no evidence -> not claimed.
  const ch = character.get(id);
  const pvx = provisional.get(p.bwvNumber), pc = printChecked.get(p.bwvNumber);
  const playableNow = !pvx && !p.reconstruction && !/developer-only/.test(p.visibility);
  const artInGame = art.state === "reading approved by ear" || art.state === "by the music (band)";
  const parts = { tempoAndCharacter: ch ? "set (" + ch.c + ")" : "unknown", sound: p.defaultSound || "unknown", articulation: artInGame ? art.state : "not in the game yet", voicesSplit: p.preludePlan ? "prelude plan exists" : "unknown" };
  const st = { 1: { via: ["in the game's registry (inventory; stage 1 Import)"] } };
  if (repair[id] && repair[id].result === "pass") st[2] = { via: ["docs/catalogue/repair.json: repair pass, " + repair[id].checks.length + " checks run, all passed (" + repair[id].checks.map((c) => c.check).join(", ") + ")"] };
  if (pcheck[id] && pcheck[id].status === "agrees" && st[2] && !pcheck[id].note) st[3] = { via: ["docs/catalogue/print-checks.json: " + pcheck[id].compared] };
  if (pc) st[3] = { via: [pc.file + ": " + pc.line] };
  if (ch && artInGame) st[4] = { via: ["tempo/character: src/touch/character.ts", "articulation: " + art.via[0]] };
  if (period.has(id)) st[5] = { via: [period.get(id) + " (reading approved by the owner by ear)"] };
  if (playableNow) st[6] = { via: ["inventory: visibility " + p.visibility + ", not provisional (stage 6 Playable)"] };
  const NAMES = { 1: "1 Imported", 2: "2 Repaired", 3: "3 Print-checked", 4: "4 Dressed", 5: "5 Heard", 6: "6 Playable" };
  // a stage means "passed everything up to here": the furthest n with stages 1..n ALL on record
  for (const k of Object.keys(st)) stageEvidence[NAMES[k]] = (stageEvidence[NAMES[k]] || 0) + 1;
  let top = 0; while (st[top + 1]) top++;
  const beyond = Object.keys(st).map(Number).filter((n) => n > top && n < 6);
  const perf = { state: NAMES[top], stage: top, via: st[top].via.slice(), parts, openToPlayers: !!st[6], unrecorded: [] };
  if (st[6]) perf.via.push(st[6].via[0] + " (open to players is a mark, not a stage)");
  else if (pvx) perf.via.push(pvx.file + ": " + pvx.line);
  const nextMissing = [2, 3, 4, 5].find((n) => !st[n]);
  perf.unrecorded = [2, 3, 4, 5].filter((n) => n > top && !st[n]).map((n) => NAMES[n].slice(2));
  for (const n of beyond) perf.via.push("on record but out of sequence (an earlier stage has no record): " + NAMES[n] + " – " + st[n].via[0]);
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
  bump("articulation", art.state); bump("performance", perf.state + (perf.openToPlayers ? " · open to players" : "")); bump("ornament", orn.check === "pending" ? "check pending" : orn.state + ", check unknown"); bump("playable", pl.state);
}
const doc = {
  generatedBy: "tools/catalogue/facts.cjs",
  note: "Generated, never hand-edited. 'unknown' means no source was found; nothing is guessed. Meaning of each fact: docs/catalogue/PLAN.md, 'The four added facts'.",
  read: inv.read, tally, stageEvidence, pieces: out,
};
fs.writeFileSync(OUT, JSON.stringify(doc));
console.log("facts:", Object.keys(out).length, "pieces", JSON.stringify(tally));
