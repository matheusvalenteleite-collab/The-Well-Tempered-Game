#!/usr/bin/env node
/**
 * Project SCHMIEDER, stage 3: builds the catalogue.
 *   inventory.json (Kirnberger, from the game's files) + underway.json (hand-kept, each line with evidence)
 *   + bwv-list.json (Wikipedia's BWV list, Bach Digital pending) + bach-map.json
 *   -> docs/catalogue/catalogue.json (valid against schema.json) and docs/catalogue/catalogue.html (the page).
 * Never touches the game's music data or any sound. Run: node tools/catalogue/build.cjs
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { validate } = require("./validate.cjs");
const ROOT = path.resolve(__dirname, "../..");
const rd = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));

const FAMILY = {
  wtc: "keyboard", inv: "keyboard", sin: "keyboard", duet: "keyboard", keyboard: "keyboard", goldberg: "keyboard",
  suite: "keyboard", little: "keyboard", orgel: "organ", schuebler: "organ", cu3: "organ", ofugue: "organ",
  aof: "late", mo: "late", concerto: "orchestral", hconcerto: "orchestral", motet: "vocal", cantata: "vocal",
  chorale: "vocal", mass: "vocal",
};
const COLL_LABEL = {
  wtc: "Well-Tempered Clavier", aof: "Art of Fugue", mo: "Musical Offering", inv: "Inventions", sin: "Sinfonias",
  duet: "Four Duets", keyboard: "Keyboard pieces", goldberg: "Goldberg Variations", suite: "French Suite 5",
  little: "Little Preludes", orgel: "Orgelbüchlein", schuebler: "Schübler chorales", cu3: "Clavier-Übung III",
  ofugue: "Organ fugues", concerto: "Concertos", hconcerto: "Harpsichord concertos", motet: "Motets",
  cantata: "Cantatas", chorale: "Chorales", mass: "Mass in B minor",
};
// The 7 fundamental facts (Tureck/owner, 5 Dec; Schmieder's profile). Holdings: hand = checked by a person or a print
// (h) · notes = read straight off the notes in the file (f) · script = guessed by a program (s) · unclear = a zero that may
// mean "none" or "never looked" (u) · missing = not held (m) · na = does not apply (left out).
const FACTS = ["form", "basics", "entries", "countersubject", "sections", "cadences", "source"];
const FACT_LABEL = { form: "Form", basics: "Key, metre, voices", entries: "Subject entries", countersubject: "Countersubject", sections: "Sections", cadences: "Cadences", source: "Edition, licence" };
const HOLD_CH = { hand: "h", notes: "f", script: "s", unclear: "u", missing: "m" };
function tierOf(prof) {
  const v = Object.values(prof).map((e) => e.state);
  if (v.includes("missing") || v.includes("unclear")) return "holes";
  if (v.includes("script")) return "guessed";
  return "checked";
}

// Form: one value per piece, and WHERE it came from. "kind":"fugue" in the game's data is only a default outside the WTC,
// so it is never read here; the form comes from the WTC titles (an edition), or from a rule on collection and title.
function texture(title, coll, kind) {
  const t = String(title || "");
  if (coll === "wtc") return [kind === "prelude" ? "prelude" : "fugue", "checked", "the edition's own titles (Prelude / Fugue)"];
  if (/canon/i.test(t)) return ["canon", "program", "read from the title"];
  if (/fug|ricercar|contrapunct/i.test(t)) return ["fugue", "program", "read from the title"];
  if (coll === "inv" || coll === "sin") return ["invention", "program", "the collection's name"];
  if (coll === "chorale") return ["chorale", "program", "the collection's name"];
  if (["orgel", "schuebler", "cu3"].includes(coll)) return [/prelud|praelud/i.test(t) ? "prelude" : "chorale-prelude", "program", "the collection and the title"];
  if (coll === "goldberg") return [/aria/i.test(t) ? "aria" : "variation", "program", "the collection and the title"];
  if (coll === "suite") return ["dance", "program", "the collection's name"];
  if (coll === "hconcerto" || coll === "concerto") return ["concerto-mvt", "program", "the collection's name"];
  if (coll === "mass" || coll === "motet") return [/aria|duetto|solo|benedictus|agnus|laudamus|qui sedes|quoniam|et in unum/i.test(t) ? "aria" : "chorus", "program", "a guess from the title"];
  if (coll === "cantata") return ["aria", "default", "a default: nobody has looked"];
  if (/passacag/i.test(t)) return ["variation", "program", "read from the title"];
  if (/prelud|praelud|fantas|toccata/i.test(t)) return ["prelude", "program", "read from the title"];
  return ["free", "default", "a default: nobody has looked"];
}
function licence(credit, coll) {
  const c = String(credit || "").toUpperCase();
  if (/CC BY-NC-SA/.test(c)) return "cc-by-nc-sa";
  if (/CC BY-NC/.test(c)) return "cc-by-nc";
  if (/CC BY-SA/.test(c)) return "cc-by-sa";
  if (/CC0/.test(c)) return "cc0";
  if (/CC BY/.test(c)) return "cc-by";
  if (/PUBLIC DOMAIN/.test(c)) return "public-domain";
  return "unknown";
}

const inv = rd("docs/catalogue/inventory.json");
const map = rd("docs/catalogue/bach-map.json");
const bwvList = rd("docs/catalogue/bwv-list.json");
const under = rd("docs/catalogue/underway.json");
const groupOf = (n) => (map.groups.find((g) => n >= g.from && n <= g.to) || {}).id;
const commit = inv.read.commit;
const version = (fs.readFileSync(path.join(ROOT, "src/bench/version.ts"), "utf8").match(/WTC\s*\d+\.\d+/) || [""])[0] || "WTC " + inv.read.gameVersion;

// ---- duplicates: hash each piece's notes (voices); titles for the chorales ----
const noteHash = {};
for (const f of ["pieces", "more-bach", "concertos", "chorales"]) {
  for (const p of rd(`data/touch/${f}.json`)) if (p.voices) noteHash[p.id] = crypto.createHash("sha1").update(JSON.stringify(p.voices)).digest("hex");
}
const byHash = {};
for (const [id, h] of Object.entries(noteHash)) (byHash[h] || (byHash[h] = [])).push(id);
const norm = (s) => String(s || "").toLowerCase().replace(/[^a-zäöüß]/g, "");
const byTitle = {};
for (const r of inv.pieces) if (r.collection === "chorale") (byTitle[norm(r.title)] || (byTitle[norm(r.title)] = [])).push(r.id);

// ---- pieces ----
const pieces = inv.pieces.map((r) => {
  const coll = r.collection;
  const [tex, texState, texBasis] = texture(r.title, coll, r.kind);
  const raw = String(r.bwv);
  const m0 = raw.match(/^(\d{1,4}[a-z]?)(.*)$/) || [0, raw, ""];
  const bwvMain = m0[1];
  const rest = m0[2].replace(/^[\/.]/, "").replace(/[()]/g, "").replace(/\s*&\s*/g, " & ").trim();
  const part = rest || undefined;
  const dev = /developer/.test(r.visibility || "");
  const decided = r.decisions && r.decisions.ids && r.decisions.ids[0];
  const lic = licence(r.licence || r.credit, coll);
  const isFug = tex === "fugue", hasSubj = tex === "fugue" || tex === "invention";
  const E = r.entries || 0;
  const prof = {};
  const wtc = coll === "wtc", wtcF = wtc && tex === "fugue";
  // PROVISIONAL provenance, set per collection from what the decision log says (WTC entries: Ledbetter, D137/D197; WTC
  // sections: editions). Stage 3b traces each fact to its import script or D-row and replaces this.
  prof.form = { state: wtc ? "hand" : "script", basis: wtc ? "the edition's own titles (Prelude / Fugue)" : texBasis };
  prof.basics = r.key && r.voices && r.bars ? { state: "notes", basis: "key, voices and bars read off the notes" } : { state: "missing", basis: "key, voices or bars absent" };
  if (["fugue", "canon", "invention"].includes(tex)) prof.entries = E > 0 ? { state: wtcF ? "hand" : "script", basis: wtcF ? `${E} entries (WTC: Ledbetter-checked, D137/D197)` : `the game's finder: ${E} entries` } : { state: "missing", basis: "the finder has found no entries" };
  if (tex === "fugue") prof.countersubject = r.countersubjects > 0 ? { state: wtcF ? "hand" : "script", basis: `${r.countersubjects} recorded` } : { state: "unclear", basis: "zero: none, or never looked" };
  if (coll !== "chorale") prof.sections = r.sections > 1 ? { state: wtc ? "hand" : "script", basis: `${r.sections} sections, ${wtc ? "entered from the editions" : "a script's reading"}` } : { state: "unclear", basis: "1 may mean one section or never divided" };
  prof.cadences = r.cadences > 0 ? { state: "script", basis: `${r.cadences} found by the game's finder` } : { state: "missing", basis: "none found" };
  prof.source = r.licence ? { state: "notes", basis: "edition and licence named in the score file" } : { state: "missing", basis: "no licence named" };
  const k = {};
  k.form = tex === "free" || texState === "default" ? { value: tex, confidence: "unknown", source: "machine", cite: "default: nobody has looked" }
    : { value: tex, confidence: texState === "checked" ? "certain" : "likely", source: texState === "checked" ? "editor" : "machine", cite: texBasis };
  if (E > 0 && hasSubj) { k.subject = { value: true, confidence: E > 2 ? "likely" : "doubtful", source: "machine", cite: "the game's entry finder (src/wtc)" }; k.entries = { value: E, confidence: E > 2 ? "likely" : "doubtful", source: "machine", cite: "the game's entry finder (src/wtc)" }; }
  if (isFug && r.countersubjects > 0) k.countersubject = { value: true, confidence: "likely", source: "machine", cite: "the game's finder (src/wtc)" };
  if (r.sections > 1 && coll !== "chorale") k.sections = { value: r.sections, confidence: "certain", source: "scholar", cite: "entered from the editions" };
  if (r.cadences > 0) k.cadences = { value: r.cadences, confidence: "likely", source: "machine", cite: "the game's cadence finder" };
  if (r.ornaments) k.ornaments = { value: true, confidence: "certain", source: "editor", cite: "the printed edition" };
  if (r.articulation) k.articulation = { value: true, confidence: "certain", source: "session", cite: "instrument project (docs/INSTRUMENT-PROJECT.md)" };
  const rec = {
    id: r.id,
    work: { bwv: bwvMain, ...(part ? { part } : {}), group: groupOf(+bwvMain.replace(/\D/g, "")) || "unknown" },
    title: r.title || r.id,
    ...(coll === "wtc" && r.gameName && r.gameName.en && r.kind === "fugue" ? { inventedName: r.gameName.en } : {}),
    family: FAMILY[coll] || "keyboard",
    collection: coll,
    texture: tex,
    ...(r.voices ? { voices: r.voices } : {}),
    ...(r.key ? { key: r.key } : {}),
    ...(r.meter ? { meter: r.meter } : {}),
    ...(r.bars ? { bars: r.bars } : {}),
    status: { stage: dev ? "developer" : "live", pct: 100, views: dev ? ["developer"] : ["player"], tab: r.tab, evidence: [decided || commit] },
    game: { defaultSound: r.defaultSound || undefined, articulation: !!r.articulation, ornaments: !!r.ornaments },
    source: { licence: lic, ...(r.credit ? { edition: String(r.credit).slice(0, 200) } : {}), ...(r.source ? { url: r.source } : {}) },
    knowledge: k,
    profile: prof,
  };
  rec.tier = tierOf(prof);
  if (!rec.game.defaultSound) delete rec.game.defaultSound;
  const dm = (byHash[noteHash[r.id]] || []).filter((x) => x !== r.id);
  const dt = coll === "chorale" ? (byTitle[norm(r.title)] || []).filter((x) => x !== r.id && !dm.includes(x)) : [];
  if (dm.length || dt.length) rec.duplicates = { ...(dm.length ? { identicalMusic: dm } : {}), ...(dt.length ? { sameTitle: dt } : {}) };
  return rec;
});

// ---- underway ----
const worksByN = new Map(bwvList.works.map((w) => [w.n, w]));
const underway = [];
for (const g of under.groups) {
  if (!g.evidence || !g.evidence.length) throw new Error(`underway group ${g.key} has no evidence`);
  for (const n of g.bwv) {
    const w = worksByN.get(n);
    if (!w) throw new Error(`underway BWV ${n} not in the list`);
    underway.push({
      id: `u:bwv${n}`, work: { bwv: String(n), group: groupOf(n) }, title: w.title, family: g.family, collection: g.collection, texture: g.texture,
      status: { stage: g.stage, pct: g.pct, evidence: g.evidence }, note: g.note.slice(0, 280),
      profile: Object.fromEntries(FACTS.map((f) => [f, { state: "missing", basis: "not in the game yet" }])), tier: "holes",
    });
  }
}

// ---- whole-Bach list, work by work ----
const pieceBy = new Map(), partBy = new Map();
for (const p of pieces) {
  const n = +p.work.bwv.replace(/\D/g, "");
  if (!pieceBy.has(n)) pieceBy.set(n, []);
  pieceBy.get(n).push(p);
}
const ptsBy = new Map();
const works = bwvList.works.map((w) => {
  const ps = pieceBy.get(w.n) || [];
  const un = underway.find((u) => +u.work.bwv === w.n);
  let coverage = "none", movements;
  if (ps.length) {
    const sub = ps.filter((p) => p.work.part);
    const parts = new Set(sub.map((p) => p.work.part));
    const mv = w.movements || 0;
    if (!sub.length && !["mass", "concerto", "hconcerto", "cantata", "motet"].includes(ps[0].collection)) coverage = "whole";
    else if (sub.length && mv > 0 && parts.size >= mv) coverage = "whole";
    else coverage = "part";
    if (sub.length) movements = parts.size;
  } else if (un) coverage = "underway";
  return { n: w.n, title: String(w.title).slice(0, 200), group: groupOf(w.n), coverage, ...(ps.length ? { pieces: ps.length } : {}), ...(movements ? { movements } : {}), ...(w.bd ? { bd: w.bd } : {}) };
});

// ---- holes: per collection, per fact, how many pieces it applies to and how we hold them ----
const holes = {};
for (const p of pieces) {
  const h = holes[p.collection] || (holes[p.collection] = { _n: 0 });
  h._n++;
  for (const f of FACTS) {
    const e = p.profile[f];
    if (!e) continue; // does not apply
    const c = h[f] || (h[f] = { applies: 0, hand: 0, notes: 0, script: 0, unclear: 0, missing: 0 });
    c.applies++;
    c[e.state]++;
  }
  p.tier = tierOf(p.profile);
}

const catalogue = {
  generated: { at: new Date().toISOString(), commit, by: "tools/catalogue/build.cjs", live: version },
  pieces, underway, works, holes,
  worksSource: { source: bwvList.source, checkedAgainst: bwvList.checkedAgainst },
};
const schema = rd("docs/catalogue/schema.json");
const errs = validate(schema, catalogue);
if (errs.length) { console.error(errs.slice(0, 30).join("\n")); console.error(`${errs.length} schema errors; nothing written`); process.exit(1); }
fs.writeFileSync(path.join(ROOT, "docs/catalogue/catalogue.json"), JSON.stringify(catalogue));

// ---- the page: compact data into the template ----
const compact = [...pieces, ...underway].map((p) => {
  const k = p.knowledge || {};
  const o = {
    id: p.id, t: p.title, c: p.collection, f: p.family, x: p.texture, b: p.work.bwv + (p.work.part ? "/" + p.work.part : ""),
    st: p.status.stage, pct: p.status.pct, ev: p.status.evidence[0],
    pf: Object.fromEntries(FACTS.filter((f) => p.profile[f]).map((f) => [f, HOLD_CH[p.profile[f].state]])),
    pb: Object.fromEntries(FACTS.filter((f) => p.profile[f]).map((f) => [f, p.profile[f].basis])),
    tier: p.tier || "holes",
  };
  if (p.inventedName) o.n = p.inventedName;
  if (p.voices) o.v = p.voices;
  if (p.key) o.k = p.key;
  if (p.bars) o.bars = p.bars;
  if (p.status.tab) o.tab = p.status.tab;
  if (p.source) { o.lic = p.source.licence; if (p.source.edition) o.cr = p.source.edition.slice(0, 160); }
  o.kn = {
    subject: k.subject ? (k.subject.confidence === "likely" ? "m" : "d") : undefined,
    cs: k.countersubject ? "m" : undefined,
    sec: k.sections ? "s" : undefined,
    cad: k.cadences ? "m" : undefined,
    orn: k.ornaments ? "e" : undefined,
    art: k.articulation ? "s" : undefined,
  };
  for (const kk of Object.keys(o.kn)) if (!o.kn[kk]) delete o.kn[kk];
  if (k.entries) o.ent = k.entries.value;
  if (p.duplicates) { if (p.duplicates.identicalMusic) o.dm = p.duplicates.identicalMusic; if (p.duplicates.sameTitle) o.dt = p.duplicates.sameTitle; }
  if (p.note) o.note = p.note;
  return o;
});
const worksLite = works.map((w) => ({ n: w.n, t: w.title, c: w.coverage, ...(w.pieces ? { p: w.pieces } : {}), ...(w.movements ? { m: w.movements } : {}), ...(w.bd ? { bd: w.bd } : {}) }));
const data = {
  from: "inventory.json + underway.json + bwv-list.json", at: new Date().toISOString().slice(0, 10), live: version, commit,
  coll: COLL_LABEL, facts: FACT_LABEL, map, worksSource: catalogue.worksSource, pieces: compact, works: worksLite,
};
const tpl = fs.readFileSync(path.join(ROOT, "docs/catalogue/page.template.html"), "utf8");
if (!tpl.includes("/*DATA*/")) throw new Error("no DATA block in page.template.html");
fs.writeFileSync(path.join(ROOT, "docs/catalogue/catalogue.html"), tpl.replace(/\/\*DATA\*\/[\s\S]*?\/\*END\*\//, () => `/*DATA*/${JSON.stringify(data)}/*END*/`));
const cov = works.reduce((a, w) => ((a[w.coverage] = (a[w.coverage] || 0) + 1), a), {});
const tiers = pieces.reduce((a, p) => ((a[p.tier] = (a[p.tier] || 0) + 1), a), {});
console.log(`catalogue: ${pieces.length} pieces ${JSON.stringify(tiers)}, ${underway.length} underway, ${works.length} works ${JSON.stringify(cov)}; schema OK; page written`);
