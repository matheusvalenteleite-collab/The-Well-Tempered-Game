#!/usr/bin/env node
// Project SCHMIEDER, step 2: PRINT CHECKS. Reads only; adds or changes no note.
//   node tools/catalogue/print-check.cjs --root <dev checkout>        (run by refresh.sh after repair-pass.cjs)
// Writes docs/catalogue/print-checks.json and rewrites the "Print checks" section at the end of docs/catalogue/FAULTS.md.
// A print check compares a piece's ornaments (and the doubtful bars the print's transcription flags) with a NAMED print.
// The only prints in the repo are Mutopia typesettings whose own header names the Bach-Gesellschaft (data/sources/bach-NNN/mutopia/INFO.json,
// "source": "Bach-Gesellschaft"), compared already against the notes file by tools/suites/sources_pass.py (data/sources/bach-NNN/signs/mutopia-*.signs.json).
// That is a transcription of the print, not the scan itself; every record says so. Where no print is in the repo the record says what is needed. Nothing is guessed.
const fs = require("fs"), path = require("path");
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const REPO = path.resolve(__dirname, "../..");
const ROOT = path.resolve(arg("root", "."));
const SRC = path.join(REPO, "data/sources");
const OUT = path.join(REPO, "docs/catalogue/print-checks.json");
const FAULTS = path.join(REPO, "docs/catalogue/FAULTS.md");
const WHOLE = 7680; // ticks in a whole note
const j = (f) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return null; } };
const load = (f) => { const x = j(path.join(ROOT, "data/touch", f)); return Array.isArray(x) ? x : x.pieces || Object.values(x); };
const pieces = load("more-bach.json").filter((p) => p.collection === "suite");
const cat = new Map(j(path.join(REPO, "docs/catalogue/catalogue.json")).pieces.map((p) => [p.id, p]));
const ranges = (ns) => { const o = []; let a = null, b = null; for (const n of [...ns].sort((x, y) => x - y)) { if (a === null) a = b = n; else if (n === b + 1) b = n; else { o.push(a === b ? "" + a : a + "-" + b); a = b = n; } } if (a !== null) o.push(a === b ? "" + a : a + "-" + b); return o.join(", "); };
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

const out = { generated: new Date().toISOString().slice(0, 10), generator: "tools/catalogue/print-check.cjs", rule: "A print check is recorded only when it was run. 'compared' says against what. A Mutopia typesetting that names the Bach-Gesellschaft as its source is a transcription of the print, not the print itself. No note is added or changed.", counts: {}, pieces: {} };
const faultsMd = [];

for (const p of pieces) {
  const m = p.id.match(/^bwv(8\d\d)-(\d+)$/); const bwv = m && m[1];
  const orn = p.ornaments || [];
  const rec = { family: "Suites", ornaments_in_game: orn.length, status: null, compared: null, differences: [], needs: null };
  out.pieces[p.id] = rec;
  if (!m) { rec.status = "not run"; rec.needs = "a piece mapping to a suite directory in data/sources"; continue; }
  const man = j(path.join(SRC, "bach-" + bwv, "manifest.json"));
  const mvs = man && man.movements ? man.movements.filter((x) => !/da capo/i.test(x.name)) : [];
  const mv = mvs[+m[2] - 1];
  const mut = j(path.join(SRC, "bach-" + bwv, "mutopia/INFO.json"));
  const bg = mut && /Bach-Gesellschaft/i.test(mut.source || "");
  // the signs files from Mutopia pieces that name the BG
  const dir = path.join(SRC, "bach-" + bwv, "signs");
  const signFiles = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /^mutopia-\d+\.signs\.json$/.test(f)) : [];
  // the 806 and 807 dirs hold one INFO per movement-file; accept the suite when its manifest names BG for a signs file
  const bgFiles = (man ? man.files : []).filter((f) => f.role === "signs" && /Bach-Gesellschaft/i.test(f.source_named_by_mutopia || "")).length;
  if (!(bg || bgFiles) || !signFiles.length || !mv) {
    rec.status = "no print in the repo";
    const ed = bwv === "816" ? "the one typesetting in the repo (Mutopia 99) names no edition" : signFiles.length ? "the only sign files are MuseScore transcriptions (no named print)" : "no sign file at all";
    rec.needs = `Bach-Gesellschaft vol. 3 (English Suites BWV 806-811), vol. 3/13 (French/Partitas) or a Mutopia/IMSLP typesetting that names it, for ${p.title}: ${ed}. Not downloaded.`;
    continue;
  }
  let sm = null, srcFile = null;
  for (const f of signFiles) { const d = j(path.join(dir, f)); const k = Object.keys(d.movements).find((n) => norm(n) === norm(mv.name)); if (k) { sm = d.movements[k]; srcFile = `data/sources/bach-${bwv}/signs/${f}`; break; } }
  if (!sm) { rec.status = "no print in the repo"; rec.needs = `no Bach-Gesellschaft sign list for the movement "${mv.name}" (Mutopia typeset other movements of this suite only)`; continue; }
  // game ornaments -> (print bar, position in bar as a fraction of a whole note)
  const bars = p.bars;
  const barOf = (t) => { let k = 0; for (let i = 0; i < bars.length; i++) if (bars[i].on <= t) k = i; return k; };
  const game = orn.map((o) => { const k = barOf(o[1]); return { bar: bars[k].n, pos: (o[1] - bars[k].on) / WHOLE, signs: o[2] || (o[4] && o[4].length ? "grace" : ""), raw: o }; });
  const seen = new Set(); const print = [];
  for (const s of sm.signs || []) {
    if (s.status === "bar-not-matched") continue;
    const [a, b] = String(s.in_bar).split("/").map(Number); const pos = b ? a / b : a;
    const key = s.print_bar + "|" + pos.toFixed(4) + "|" + s.pitch + "|" + s.signs.join("+"); if (seen.has(key)) continue; seen.add(key);
    print.push({ bar: s.print_bar, pos, pitch: s.pitch, signs: s.signs, status: s.status, written_out: s.status === "written-out-in-x" });
  }
  const unmatchedBars = (sm.report && sm.report.bars_not_matched_after_print_bar) || [];
  const used = new Set(); const diffs = [];
  for (const s of print) {
    if (s.written_out) continue; // the notes file already writes this sign out in notes: nothing to carry as an ornament mark
    const hit = game.findIndex((g, i) => !used.has(i) && g.bar === s.bar && Math.abs(g.pos - s.pos) < 0.02);
    if (hit >= 0) used.add(hit);
    else diffs.push({ bar: s.bar, kind: "print has a sign the game lacks", what: `bar ${s.bar}, ${Math.round(s.pos * 100) / 100} of a whole note in: print shows ${s.signs.join(" + ")} on ${s.pitch}; the game has no ornament mark there` });
  }
  game.forEach((g, i) => { if (!used.has(i)) diffs.push({ bar: g.bar, kind: "game has a mark the print lacks", what: `bar ${g.bar}, ${Math.round(g.pos * 100) / 100} of a whole note in: the game has ornament "${g.signs}" but the print transcription shows no sign there` }); });
  const doubt = ((sm.report && sm.report.bars_differing_not_explained_by_a_sign) || []).filter((b) => !unmatchedBars.includes(b));
  if (doubt.length) diffs.push({ bar: ranges(doubt), kind: "doubtful bars", what: `bars ${ranges(doubt)}: the print transcription and the notes the game uses differ in notes, and no ornament sign explains it` });
  rec.status = diffs.length ? "differences" : "agrees";
  if (!diffs.length && !print.length && !game.length) rec.note = "the print transcription shows no ornament sign and the game has none: agreement on an empty list";
  rec.compared = `${srcFile}: Mutopia typesetting naming the Bach-Gesellschaft (a transcription of the print, not the scan); ${print.length} sign(s) once through, ${print.filter((s) => s.written_out).length} already written out in notes; ${game.length} ornament mark(s) in the game`;
  rec.differences = diffs;
  if (unmatchedBars.length) rec.not_compared = `bars ${ranges(unmatchedBars)} could not be matched to the print by the earlier source pass`;
  for (const d of diffs) faultsMd.push(`- **${p.id}** · bars ${d.bar} · print check: ${d.what}`);
}

// ---- 2b: no further print checks possible for non-suite pieces; record what is needed, for the open pieces with the most ornaments
const inv = j(path.join(REPO, "docs/catalogue/inventory.json"));
const invList = inv && (inv.pieces || inv);
const open = (Array.isArray(invList) ? invList : Object.values(invList || {})).filter((x) => x && x.ornaments > 0 && x.visibility === "public");
const top = open.sort((a, b) => b.ornaments - a.ornaments).slice(0, 20);
out.step_2b = { note: "Open pieces with the most ornament marks. A print check needs the print named below; none is in the repo for these, so nothing was compared.", pieces: top.map((x) => ({ id: x.id, title: x.title, ornaments: x.ornaments, status: "no print in the repo", needs: /^wtc/.test(x.id) ? "the Bach-Gesellschaft vol. 14 (WTC) scan or a typesetting naming it; data/sources/bach-wtc/kern says 'Bach Gesellschaft Edition xiv' in its header (YOR) but carries no ornament signs to compare" : "the Bach-Gesellschaft volume for this work (scan or a typesetting naming it)" })) };

const sts = {}; for (const r of Object.values(out.pieces)) sts[r.status] = (sts[r.status] || 0) + 1;
out.counts = { suite_movements: pieces.length, ...sts };
fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");

let md = fs.readFileSync(FAULTS, "utf8").replace(/\n## Print checks[\s\S]*$/, "\n");
md += `\n## Print checks (suite movements; against the Bach-Gesellschaft as typeset by Mutopia)\n\nWritten by \`tools/catalogue/print-check.cjs\`. Counts: ${Object.entries(sts).map(([k, n]) => k + " " + n).join(", ")}. Movements with no print in the repo are listed in \`docs/catalogue/print-checks.json\` with what is needed.\n\n` + (faultsMd.join("\n") || "- (no differences found in the movements that could be compared)") + "\n";
fs.writeFileSync(FAULTS, md);
console.log("print-check:", JSON.stringify(out.counts));
