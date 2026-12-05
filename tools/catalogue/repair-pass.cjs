#!/usr/bin/env node
// Project SCHMIEDER: REPAIR PASS. One machine pass over every catalogue piece. Reads only; never adds or changes a note.
// Run by tools/catalogue/refresh.sh before build.cjs:  node tools/catalogue/repair-pass.cjs --root <dev checkout>
// Writes docs/catalogue/repair.json (per piece: pass/fail, checks run, checks skipped and why) and docs/catalogue/FAULTS.md.
// A piece is "Repaired" (stage 2) only when every check that COULD be run passed. A check that was not run is listed as skipped, never as passed.
const fs = require("fs"), path = require("path");
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const REPO = path.resolve(__dirname, "../..");
const ROOT = path.resolve(arg("root", "."));
const CAT = path.join(REPO, "docs/catalogue/catalogue.json");
const OUT = path.join(REPO, "docs/catalogue/repair.json");
const FAULTS = path.join(REPO, "docs/catalogue/FAULTS.md");
const SRC = path.join(REPO, "data/sources");
const TPQ = 1920; // ticks per quarter in the game's data

const loadTouch = (f) => { const j = JSON.parse(fs.readFileSync(path.join(ROOT, "data/touch", f), "utf8")); return Array.isArray(j) ? j : (j.pieces || Object.values(j)); };
const pieces = [...loadTouch("pieces.json"), ...loadTouch("more-bach.json"), ...loadTouch("chorales.json"), ...loadTouch("concertos.json")];
const cat = new Map(JSON.parse(fs.readFileSync(CAT, "utf8")).pieces.map((p) => [p.id, p]));

// ---------- helpers
const ranges = (ns) => { // [3,4,5,9] -> "3-5, 9"
  const out = []; let a = null, b = null;
  for (const n of [...ns].sort((x, y) => x - y)) { if (a === null) a = b = n; else if (n === b + 1) b = n; else { out.push(a === b ? "" + a : a + "-" + b); a = b = n; } }
  if (a !== null) out.push(a === b ? "" + a : a + "-" + b);
  return out.join(", ");
};
const ex = (n, l) => (n > l ? l : n);

// ---------- bar geometry from the game's own data
function geometry(p) {
  let bars = p.bars; const bt = p.barTicks;
  if (bars.length > 1 && bars[0].n === 0 && bars[1].on === 0) bars = bars.slice(1); // placeholder bar 0 of zero length: the piece has no pickup
  // the game may start numbering at the first full bar and leave the notes before it unnumbered: treat that as an implicit pickup bar 0
  if (bars[0].on > 0) bars = [{ n: 0, on: 0, implicit: true }, ...bars];
  let realEnd = 0;
  for (const v of p.voices) for (const nt of v) realEnd = Math.max(realEnd, nt[0] + nt[1]);
  const lenEnd = Math.min(p.length, realEnd || p.length);
  const len = bars.map((b, i) => (i + 1 < bars.length ? bars[i + 1].on : lenEnd) - b.on);
  const fer = new Set();
  for (const f of p.fermatas || []) { const t = typeof f === "number" ? f : f && (f.on ?? f.t ?? f[0]); if (typeof t !== "number") continue; let k = -1; for (let i = 0; i < bars.length; i++) if (bars[i].on <= t) k = i; if (k >= 0) fer.add(k); if (k >= 0 && bars[k].on === t && k > 0) fer.add(k - 1); }
  const onsetBars = new Set(), sounding = new Set();
  for (const v of p.voices) for (const nt of v) {
    for (let i = 0; i < bars.length; i++) { const s = bars[i].on, e = s + len[i]; if (nt[0] >= s && nt[0] < e) onsetBars.add(i); if (nt[0] < e && nt[0] + nt[1] > s) sounding.add(i); }
  }
  return { bars, bt, len, fer, realEnd, onsetBars, sounding };
}

// ---------- internal checks. Each returns {check, ran:true, ok, faults:[{bars, what}]} or {check, ran:false, why}
function internalChecks(p, obs) {
  const g = geometry(p), { bars, bt, len } = g;
  const res = [];
  const F = (check, faults) => res.push({ check, ran: true, ok: faults.length === 0, faults });
  const first = bars[0].n, upbeat = first === 0;
  const notes = [];

  // METRE: every bar sums to the time signature (pickup, last bar and fermata-lengthened bars are judged elsewhere)
  { const f = []; const bad = new Map();
    for (let i = 0; i < bars.length; i++) {
      if (i === 0 && upbeat) continue; if (i === bars.length - 1) continue; if (g.fer.has(i)) continue;
      if (len[i] !== bt) { const k = len[i] + ""; if (!bad.has(k)) bad.set(k, []); bad.get(k).push(bars[i].n); }
    }
    for (const [k, ns] of bad) { const d = +k; const q = (d / TPQ); f.push({ bars: ranges(ns), what: `bar${ns.length > 1 ? "s" : ""} ${ranges(ns)} ${ns.length > 1 ? "last" : "lasts"} ${q} quarter-notes in the data, but the time signature ${p.meter} makes a bar ${bt / TPQ} quarter-notes (${Math.abs(d - bt) < 40 ? "a few ticks off: bar-line drift" : d % bt === 0 || bt % d === 0 ? "whole multiple/fraction of a bar: probably an unrecorded metre change or a merged/split bar" : "unrecorded metre change or a missing or extra beat"})` }); }
    F("metre", f); }

  // UPBEAT: pickup length fits the metre, and the last bar completes it
  { const f = [];
    if (upbeat) {
      if (len[0] <= 0) f.push({ bars: "0", what: "the pickup bar (bar 0) is empty" });
      else if (len[0] >= bt) f.push({ bars: "0", what: `bar 0 is marked as a pickup but lasts ${len[0] / TPQ} quarter-notes, not less than a full bar (${bt / TPQ})` });
      const last = len[len.length - 1], n = bars[bars.length - 1].n;
      if (bars.length > 1) {
        if (last > bt && !g.fer.has(bars.length - 1)) f.push({ bars: "" + n, what: `the final bar lasts ${last / TPQ} quarter-notes, longer than the bar (${bt / TPQ})` });
        else if (last + len[0] !== bt && last !== bt && !g.fer.has(bars.length - 1)) obs.push(`final bar ${n} lasts ${last / TPQ} with a ${len[0] / TPQ} pickup (does not add up to ${bt / TPQ}; the game trims final notes, so the print decides)`);
      }
    } else {
      if (len[0] < bt && bars.length > 1 && !g.fer.has(0)) f.push({ bars: "" + first, what: `the first bar (numbered ${first}, so not a pickup) lasts ${len[0] / TPQ} quarter-notes, less than a bar (${bt / TPQ})` });
      const last = len[len.length - 1];
      if (last > bt && !g.fer.has(bars.length - 1)) f.push({ bars: "" + bars[bars.length - 1].n, what: `the final bar lasts ${last / TPQ} quarter-notes, longer than the bar (${bt / TPQ})` });
    }
    F("upbeat", f); }

  // MISSING BARS: numbering, empty bars, catalogue count, positions inside the piece
  { const f = [];
    if (first !== 0 && first !== 1) f.push({ bars: "" + first, what: `numbering starts at bar ${first}, not 0 or 1: the piece is an excerpt or the earlier bars are missing` });
    const gaps = []; for (let i = 1; i < bars.length; i++) if (bars[i].n !== bars[i - 1].n + 1) gaps.push(`${bars[i - 1].n}→${bars[i].n}`);
    if (gaps.length) f.push({ bars: gaps.join(", "), what: `bar numbers jump (${gaps.join(", ")}): a bar is missing or the numbering was reset` });
    const emp = []; for (let i = upbeat ? 1 : 0; i < bars.length; i++) if (!g.sounding.has(i)) emp.push(bars[i].n);
    if (emp.length) f.push({ bars: ranges(emp), what: `no note sounds anywhere in bar${emp.length > 1 ? "s" : ""} ${ranges(emp)}: a bar may have been lost in the import` });
    const c = cat.get(p.id);
    if (c && c.bars != null && c.bars !== p.bars.length) f.push({ bars: "-", what: `the catalogue says ${c.bars} bars, the game data has ${p.bars.length}` });
    const outside = []; const minN = Math.min(first, p.bars[0].n); const maxN = bars[bars.length - 1].n;
    for (const q of p.cadences || []) if (typeof q.bar === "number" && (q.bar < minN || q.bar > maxN)) outside.push(q.bar);
    for (const q of p.sections || []) for (const k of ["fromBar", "toBar"]) if (typeof q[k] === "number" && (q[k] < minN || q[k] > maxN)) outside.push(q[k]);
    if (outside.length) f.push({ bars: ranges(outside), what: `cadence or section marks point to bar${outside.length > 1 ? "s" : ""} ${ranges(outside)}, outside the piece (${minN}–${maxN})` });
    F("missing bars", f); }

  // REPEATS: marked repeats exist, point at real bars, and line up with the bar lines
  if (!p.repeats || !p.repeats.length) res.push({ check: "repeats", ran: false, why: "the data carries no marked repeats for this piece (nothing to check; whether it should have any is the print check's question)" });
  else { const f = []; const byN = new Map(bars.map((b, i) => [b.n, i]));
    const end = Math.min(p.length, g.realEnd || p.length);
    let prevTo = null;
    // D1620: in a piece with a pickup the game ends a repeat one pickup-length BEFORE the bar line and starts the next at that same tick
    // (src/bench/repeat.ts plays repeats by ticks, so the pickup of the repeated section is not played twice). That is the convention, not a fault.
    const pickLen = bars.length > 1 && bars[0].n === 0 ? bars[1].on - bars[0].on : 0;
    p.repeats.forEach((r, k) => {
      const a = byN.get(r.fromBar), b = byN.get(r.toBar);
      if (a === undefined || b === undefined) { f.push({ bars: `${r.fromBar}-${r.toBar}`, what: `repeat ${k + 1} runs from bar ${r.fromBar} to bar ${r.toBar}, and ${a === undefined ? "bar " + r.fromBar : "bar " + r.toBar} does not exist` }); return; }
      if (a > b) f.push({ bars: `${r.fromBar}-${r.toBar}`, what: `repeat ${k + 1} ends before it starts` });
      const upbeatFrom = pickLen > 0 && k > 0 && p.repeats[k - 1].to === r.from && Math.abs(bars[a].on - r.from - pickLen) <= 24;
      if (bars[a].on !== r.from && !upbeatFrom) f.push({ bars: "" + r.fromBar, what: `repeat ${k + 1} starts at tick ${r.from} but bar ${r.fromBar} starts at tick ${bars[a].on}` });
      const toTick = b + 1 < bars.length ? bars[b + 1].on : p.length;
      const upbeatTo = pickLen > 0 && Math.abs(toTick - r.to - pickLen) <= 24;
      if (r.to !== toTick && !upbeatTo && !(b + 1 >= bars.length && r.to >= end)) f.push({ bars: "" + r.toBar, what: `repeat ${k + 1} ends at tick ${r.to} but bar ${r.toBar} ends at tick ${toTick}` });
      if (prevTo !== null && r.fromBar <= prevTo) f.push({ bars: `${r.fromBar}`, what: `repeat ${k + 1} overlaps the one before it` });
      prevTo = r.toBar;
    });
    F("repeats", f); }

  return res;
}

// ---------- second sources
// minimal Humdrum **kern reader: per measure, the longest spine in quarter-notes, and the number of note onsets.
function kernMeasures(text) {
  const lines = text.split(/\r?\n/); const meas = []; let cur = null; let cols = [];
  const push = () => { if (cur && (cur.dur > 0 || cur.notes > 0)) meas.push(cur); };
  const start = () => { cur = { dur: 0, notes: 0, per: [] }; };
  start(); let pendingBar = false, sawBar = false;
  for (const ln of lines) {
    if (!ln || ln.startsWith("!")) continue;
    if (ln.startsWith("*")) { if (/\*S\//.test(ln)) cur.ossia = true; continue; }
    if (ln.startsWith("=")) { const b0 = ln.split("\t")[0]; if (b0 !== "==" && !/\d/.test(b0)) continue; push(); start(); sawBar = true; continue; }
    const toks = ln.split("\t");
    toks.forEach((t, c) => {
      if (t === "." || /r/.test(t.split(" ")[0]) && !/[a-gA-G]/.test(t.replace(/r/g, ""))) { /* rest or null: still has duration */ }
      if (t === ".") return;
      const first = t.split(" ")[0];
      if (/q/.test(first)) return; // grace
      const m = first.match(/(\d+)(\.*)/); if (!m) return;
      let d = m[1] === "0" ? 8 : m[1] === "00" ? 16 : 4 / +m[1]; /* kern "0" = breve, "00" = longa */ let dd = d; for (let i = 0; i < m[2].length; i++) { dd /= 2; d += dd; }
      if (/%/.test(first)) { const mm = first.match(/(\d+)%(\d+)/); if (mm) d = (4 * +mm[2]) / +mm[1]; }
      if (/\]|_/.test(first) && !/\[/.test(first)) { /* tie continuation: duration counts, not a new onset */ }
      else if (!/r/.test(first.replace(/[^a-zA-Z]/g, "").replace(/[a-gA-G]/g, ""))) cur.notes++;
      cur.per[c] = (cur.per[c] || 0) + d;
    });
  }
  push();
  return meas.map((m) => ({ dur: Math.max(0, ...m.per.filter((x) => x != null)), notes: m.notes, ossia: !!m.ossia }));
}
function kernSecond(text, p, g) {
  const km = kernMeasures(text); const faults = []; const bars = g.bars, len = g.len;
  const gamePick = bars[0].n === 0;
  // a kern file starts with its pickup as a short first measure; the game's bar 0 is the pickup
  const kPick = km.length && km[0].dur < g.bt / TPQ - 1e-6;
  if (!!kPick !== gamePick) faults.push({ bars: "0", what: kPick ? "the second source (Humdrum kern) begins with a pickup bar but the game's first bar is bar 1 and full length" : "the second source begins with a full bar, but the game data begins with a pickup bar 0" });
  if (km.length !== bars.length) faults.push({ bars: "-", what: `the second source has ${km.length} bars, the game data has ${bars.length}` });
  else {
    const bad = [];
    for (let i = 0; i < km.length - 1; i++) { const gq = len[i] / TPQ; if (Math.abs(gq - km[i].dur) > 0.01 && !g.fer.has(i) && !km[i].ossia) bad.push(bars[i].n); }
    if (bad.length) faults.push({ bars: ranges(bad), what: `bar${bad.length > 1 ? "s" : ""} ${ranges(bad)} ${bad.length > 1 ? "differ" : "differs"} in length from the second source (Humdrum kern)` });
  }
  return faults;
}
const readIf = (f) => { try { return fs.readFileSync(f, "utf8"); } catch { return null; } };

const wtcRe = /^wtc([12])([pf])(\d\d)$/;
function secondSource(p, g) {
  const m = p.id.match(wtcRe);
  if (m) { const f = path.join(SRC, "bach-wtc/kern", `wtc${m[1]}${m[2]}${m[3]}.krn`); const t = readIf(f); if (t) return { name: "data/sources/bach-wtc/kern (Humdrum, Bach-Gesellschaft-based)", faults: kernSecond(t, p, g) }; }
  const c = p.id.match(/^chor(\d\d\d)$/);
  if (c) { const f = path.join(SRC, "bach-370-chorales/kern", `chor${c[1]}.krn`); const t = readIf(f); if (t) return { name: "data/sources/bach-370-chorales/kern (Humdrum; the game's own source, so this is a conversion check)", faults: kernSecond(t, p, g), conv: true }; }
  const iv = p.id.match(/^bwv(7[78]\d)$/);
  if (iv) { const b = +iv[1]; let f = null; if (b >= 772 && b <= 786) f = "inven" + String(b - 771).padStart(2, "0"); else if (b >= 787 && b <= 801) f = "sinfo" + String(b - 786).padStart(2, "0"); if (f) { const t = readIf(path.join(SRC, "bach-inventions/kern", f + ".krn")); if (t) return { name: "data/sources/bach-inventions/kern (Humdrum)", faults: kernSecond(t, p, g) }; } }
  return null;
}

// suites: the manifest records what the notes file held and the print's bar count; compare with the game
const manifests = {};
function suiteManifest(bwv) {
  if (bwv in manifests) return manifests[bwv];
  const t = readIf(path.join(SRC, "bach-" + bwv, "manifest.json")); manifests[bwv] = t ? JSON.parse(t) : null; return manifests[bwv];
}
function suiteSecond(p, g) {
  const m = p.id.match(/^bwv(8\d\d)-(\d+)$/); if (!m) return null;
  const man = suiteManifest(m[1]); if (!man || !man.movements) return null;
  const mvs = man.movements.filter((x) => !/da capo/i.test(x.name)); // the game does not carry the written-out da capo as a movement
  const mv = mvs[+m[2] - 1]; if (!mv) return null;
  const f = []; const printBars = mv.print_bars_once_through;
  // the game's once-through bar count excludes a pickup bar 0
  const gameBars = g.bars.filter((b) => b.n >= 1).length;
  if (printBars != null && !mv.da_capo && gameBars !== printBars) f.push({ bars: "-", what: `the notes source (${man.notes_source ? man.notes_source.kind : "second source"}, recorded in data/sources/bach-${m[1]}/manifest.json) reads ${printBars} bars once through, but the game data has ${gameBars}` });
  if (typeof mv.upbeat === "boolean" && mv.upbeat !== (g.bars[0].n === 0)) f.push({ bars: "0", what: `the notes source ${mv.upbeat ? "has a pickup" : "has no pickup"}, but the game data ${g.bars[0].n === 0 ? "has" : "has no"} pickup bar 0` });
  if (mv.metres_in_file && mv.metres_in_file.length > 1) f.push({ bars: "-", what: `the notes source changes metre inside the movement (${mv.metres_in_file.map((x) => x.metre).join(" → ")}); the game data has one metre (${p.meter})` });
  // repeats: halves the source expects vs repeats the game marks
  if (mv.expects_halves && (!p.repeats || p.repeats.length === 0)) f.push({ bars: "-", what: "the source says this dance is in two halves, but the game data marks no repeats" });
  if (mv.halves && mv.halves.length && p.repeats && p.repeats.length) {
    const sh = mv.halves.map((h) => h.bars).join("+"); const gh = p.repeats.map((r) => r.toBar - r.fromBar + 1).join("+");
    if (p.repeats.length !== mv.halves.length) f.push({ bars: "-", what: `the source finds ${mv.halves.length} written-out halves (${sh} bars); the game marks ${p.repeats.length} repeat${p.repeats.length > 1 ? "s" : ""} (${gh} bars)` });
  }
  return { name: `data/sources/bach-${m[1]}/manifest.json (comparison already recorded by tools/suites/sources_pass.py, read not re-run)`, faults: f };
}

// ---------- run
const family = (p) => {
  if (/^wtc[12]p/.test(p.id)) return "Well-Tempered Clavier: preludes";
  if (/^wtc[12]f/.test(p.id)) return "Well-Tempered Clavier: fugues";
  if (/^chor\d/.test(p.id)) return "Chorales (370)";
  const c = cat.get(p.id); const col = (c && c.collection) || p.collection;
  const names = { suite: "Suites (English, French, Partitas, Overture)", goldberg: "Goldberg Variations", mass: "B-minor Mass", cu3: "Clavier-Übung III", aof: "Art of Fugue", orgel: "Orgelbüchlein", mo: "Musical Offering", inv: "Two-part Inventions", sin: "Three-part Sinfonias", concerto: "Concertos" };
  if (names[col]) return names[col]; if (/^bwv10[34]\d/.test(p.id) || /concert/i.test((c && c.family) || "")) return "Concertos";
  return col ? "Other: " + col : "Other";
};

const { ruleOf } = require("./rulings.cjs");
const results = {}; const stat = { pass: 0, fail: 0 };
for (const p of pieces) {
  const checks = [], skipped = [], faults = [], obs = [];
  try {
    const g = geometry(p);
    for (const r of internalChecks(p, obs)) { if (r.ran) { checks.push({ check: r.check, ok: r.ok, source: "game data (data/touch)" }); for (const f of r.faults) faults.push({ check: r.check, bars: f.bars, what: f.what }); } else skipped.push({ check: r.check, why: r.why }); }
    let ss = secondSource(p, g) || suiteSecond(p, g);
    if (ss) { checks.push({ check: "second source", ok: ss.faults.length === 0, source: ss.name, ...(ss.conv ? { note: "conversion check only: the game's own source" } : {}) }); for (const f of ss.faults) faults.push({ check: "second source", bars: f.bars, what: f.what }); }
    else skipped.push({ check: "second source", why: "no second source in the repo that maps to this piece (data/sources holds only the game's own file, or an edition with no mapping or no parsable notes); nothing downloaded" });
  } catch (e) { skipped.push({ check: "all", why: "the pass crashed on this piece: " + e.message }); faults.push({ check: "pass error", bars: "-", what: "the repair pass could not read this piece: " + e.message }); }
  // D1620: rulings (tools/catalogue/rulings.cjs). A FALSE ALARM stops being a fault; a NOTE FAULT or a parked DATA FIX stays one, with its ruling attached.
  const ruled = [], open = [];
  for (const f of faults) { const r = ruleOf(p.id, f); if (r && r.ruling === "FALSE ALARM") ruled.push({ ...f, ...r }); else open.push(r ? { ...f, ruling: r.ruling, why: r.why } : f); }
  faults.length = 0; faults.push(...open);
  const pass = faults.length === 0 && checks.length > 0;
  results[p.id] = { result: pass ? "pass" : "fail", family: family(p), checks, skipped, faults, ...(ruled.length ? { ruled } : {}), ...(obs.length ? { observations: obs } : {}) };
  stat[pass ? "pass" : "fail"]++;
}

const out = { generated: new Date().toISOString().slice(0, 10), generator: "tools/catalogue/repair-pass.cjs", rule: "A piece passes only if every check that was run passed and at least one ran. Skipped checks are listed, never counted as passed. No note is added or changed; this file only reports.", counts: { pieces: pieces.length, passed: stat.pass, failed: stat.fail }, pieces: results };
fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");

// FAULTS.md, grouped by family
const byFam = {}; for (const [id, r] of Object.entries(results)) { if (r.result === "fail") (byFam[r.family] = byFam[r.family] || []).push([id, r]); }
const kinds = {}; for (const r of Object.values(results)) for (const f of r.faults) kinds[f.check] = (kinds[f.check] || 0) + 1;
let md = `# FAULTS: what the repair pass found\n\nWritten by \`tools/catalogue/repair-pass.cjs\` (${out.generated}). It only reports; it adds or changes no note. A piece that fails here stays at stage 1 Imported until the fault is fixed or ruled a false alarm.\n\n**${stat.pass} of ${pieces.length} pieces passed; ${stat.fail} have at least one fault.** Faults by kind: ${Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(", ") || "none"}.\n\nBars are numbered as in the game data (bar 0 is a pickup). One line per fault: piece, bars, check, what is wrong.\n`;
for (const fam of Object.keys(byFam).sort()) {
  md += `\n## ${fam} (${byFam[fam].length} failing)\n\n`;
  for (const [id, r] of byFam[fam].sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true }))) for (const f of r.faults) md += `- **${id}** · bars ${f.bars} · ${f.check}: ${f.what}\n`;
}
const printFile = path.join(REPO, "docs/catalogue/print-checks.json");
fs.writeFileSync(FAULTS, md);
console.log(`repair-pass: ${stat.pass} passed, ${stat.fail} failed of ${pieces.length}; ` + Object.entries(kinds).map(([k, n]) => k + " " + n).join(", "));
