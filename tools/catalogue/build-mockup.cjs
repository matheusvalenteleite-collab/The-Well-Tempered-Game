#!/usr/bin/env node
/**
 * Project Schmieder, Stage 2: fills docs/catalogue/mockup.html's data block (between the DATA markers)
 * with a compact copy of the catalogue, so the mock-up shows real pieces.
 *
 * Source of truth: docs/catalogue/inventory.json (Kirnberger's Stage 1, tools/catalogue/extract.cjs).
 * Until it exists, a light read of data/touch/*.json stands in (mock-up only; Stage 3 drops it).
 * Run: node tools/catalogue/build-mockup.cjs
 */
const fs = require("fs");
const path = require("path");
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

function texture(p, coll) {
  const t = String(p.title || "");
  if (coll === "wtc") return p.kind === "prelude" ? "prelude" : "fugue";
  if (/canon/i.test(t)) return "canon";
  if (/fug|ricercar|contrapunct/i.test(t)) return "fugue";
  if (coll === "inv" || coll === "sin") return "invention";
  if (coll === "chorale") return "chorale";
  if (["orgel", "schuebler", "cu3"].includes(coll)) return /prelud|praelud/i.test(t) ? "prelude" : "chorale-prelude";
  if (coll === "goldberg") return /aria/i.test(t) ? "aria" : "variation";
  if (coll === "suite") return "dance";
  if (coll === "hconcerto" || coll === "concerto") return "concerto-mvt";
  if (coll === "mass" || coll === "motet") return /aria|duetto|solo|benedictus|agnus|laudamus|qui sedes|quoniam|et in unum/i.test(t) ? "aria" : "chorus";
  if (coll === "cantata") return "aria";
  if (/passacag/i.test(t)) return "variation";
  if (/prelud|praelud|fantas|toccata/i.test(t)) return "prelude";
  return "free";
}
function licence(credit) {
  const c = String(credit || "").toUpperCase();
  if (/CC BY-NC-SA/.test(c)) return "cc-by-nc-sa";
  if (/CC BY-NC/.test(c)) return "cc-by-nc";
  if (/CC BY-SA/.test(c)) return "cc-by-sa";
  if (/CC0/.test(c)) return "cc0";
  if (/CC BY/.test(c)) return "cc-by";
  if (/PUBLIC DOMAIN/.test(c)) return "public-domain";
  if (/CC0/.test(c)) return "cc0";
  return "unknown";
}

function fromInventory(inv) {
  // Kirnberger's records (docs/catalogue/inventory.json, tools/catalogue/extract.cjs) -> the compact mock-up shape.
  const list = Array.isArray(inv) ? inv : inv.pieces || [];
  return list.map((r) => {
    const ent = r.entries || 0;
    const nameOf = r.gameName && (r.gameName.en || r.gameName);
    return {
      id: r.id,
      t: r.title || r.id,
      n: typeof nameOf === "string" ? nameOf : undefined, // WTC fugues only, by the owner's rule
      c: r.collection,
      b: String(r.bwv || "").replace(/^BWV\s*/i, ""),
      v: r.voices || undefined,
      k: r.key,
      bars: r.bars || undefined,
      st: /developer/.test(r.visibility || "") ? "developer" : "live",
      tab: r.tab,
      lic: licence(r.licence || (r.collection === "wtc" ? "" : r.credit)),
      cr: r.credit ? String(r.credit).slice(0, 160) : undefined,
      kn: {
        subject: ent > 0 ? (ent > 2 ? "m" : "d") : undefined,
        cs: r.countersubjects ? "m" : undefined,
        sec: r.sections > 1 ? "s" : undefined,
        cad: r.cadences ? "m" : undefined,
        orn: r.ornaments ? "e" : undefined,
        art: r.articulation ? "s" : undefined,
      },
      ent,
      dn: r.decisions && r.decisions.count ? r.decisions.count : undefined,
      raw: r,
    };
  });
}

function fromGameData() {
  const cards = {};
  try {
    // Optional: a dump of src/bench/cards.ts CARDS (id, title) for the WTC fugues' invented names.
    if (process.env.CARDS_JSON) for (const c of JSON.parse(fs.readFileSync(process.env.CARDS_JSON, "utf8"))) cards[c.id] = c;
  } catch {}
  const out = [];
  const files = ["pieces", "more-bach", "concertos", "chorales"];
  for (const f of files) {
    for (const p of rd(`data/touch/${f}.json`)) {
      const coll = p.collection || (p.book === 1 || p.book === 2 ? "wtc" : "aof");
      const ent = Array.isArray(p.entries) ? p.entries.length : 0;
      out.push({
        id: p.id,
        t: p.title,
        n: cards[p.id] ? cards[p.id].title : undefined,
        c: coll,
        b: String(p.bwv || ""),
        v: (p.voices || []).length,
        k: p.key,
        bars: (p.bars || []).length,
        st: coll === "suite" ? "developer" : "live",
        lic: licence(p.credit || (coll === "wtc" || coll === "aof" ? "PUBLIC DOMAIN" : "")),
        cr: p.credit ? String(p.credit).slice(0, 160) : undefined,
        kn: {
          subject: ent > 0 ? (ent > 2 ? "m" : "d") : undefined,
          cs: p.countersubject ? "m" : undefined,
          sec: Array.isArray(p.sections) && p.sections.length ? "s" : undefined,
          cad: Array.isArray(p.cadences) && p.cadences.length ? "m" : undefined,
          orn: p.ornaments ? "e" : undefined,
        },
        ent,
      });
    }
  }
  return out;
}

const invPath = path.join(ROOT, "docs/catalogue/inventory.json");
const fromInv = fs.existsSync(invPath);
let pieces = fromInv ? fromInventory(rd("docs/catalogue/inventory.json")) : fromGameData();
for (const p of pieces) {
  p.f = p.f || FAMILY[p.c] || "keyboard";
  p.x = p.x || texture({ title: p.t, kind: /^wtc\dp/.test(p.id) ? "prelude" : "fugue" }, p.c);
  if (p.raw) { p.pf = profile(p, p.raw); p.tier = tier(p.pf); }
  delete p.raw;
  for (const k of Object.keys(p)) if (p[k] === undefined) delete p[k];
  if (p.kn) for (const k of Object.keys(p.kn)) if (p.kn[k] === undefined) delete p.kn[k];
}

/* Completeness profile (Tureck/owner, 5 Dec): per piece, which fundamental facts we hold and how.
 * h = held, checked by hand or from a scholar/print · f = held, read straight off the notes in the file
 * s = held, guessed by a script · u = can't tell (a zero that may mean "none" or "never looked") · m = missing
 * A fact that does not apply to the piece's form is left out.
 * PROVISIONAL provenance: set per collection from what the decision log says (WTC entries: Ledbetter, D137/D197;
 * WTC sections: editions). Stage 3 traces every fact to its import script or D-row and replaces this table. */
const FACTS = ["form", "basics", "entries", "cs", "sections", "cadences", "source"];
function profile(p, r) {
  const wtcF = p.c === "wtc" && p.x === "fugue", wtc = p.c === "wtc";
  const pf = {};
  pf.form = wtc ? "h" : "s"; // outside the WTC every record says kind "fugue"; the form is guessed from the title
  pf.basics = p.k && p.v && p.bars ? "f" : "m"; // key, metre, voices, bars
  if (["fugue", "canon", "invention"].includes(p.x)) pf.entries = p.ent ? (wtcF ? "h" : "s") : "m";
  if (p.x === "fugue") pf.cs = r.countersubjects ? (wtcF ? "h" : "s") : "u";
  if (p.x !== "chorale") pf.sections = r.sections > 1 ? (wtc ? "h" : "s") : "u"; // 1 = "one section" or "never divided": can't tell
  pf.cadences = r.cadences ? "s" : "m";
  pf.source = r.licence ? "f" : "m"; // edition and licence named
  return pf;
}
function tier(pf) {
  const v = Object.values(pf);
  if (v.includes("m") || v.includes("u")) return "holes";
  if (v.includes("s")) return "guessed";
  return "checked";
}
const map = rd("docs/catalogue/bach-map.json");
const data = { from: fromInv ? "inventory.json" : "data/touch (mock-up stand-in)", at: new Date().toISOString().slice(0, 10), coll: COLL_LABEL, map, pieces };

const html = path.join(ROOT, "docs/catalogue/mockup.html");
const src = fs.readFileSync(html, "utf8");
const next = src.replace(/\/\*DATA\*\/[\s\S]*?\/\*END\*\//, `/*DATA*/${JSON.stringify(data)}/*END*/`);
if (next === src && !src.includes("/*DATA*/")) throw new Error("no DATA block in mockup.html");
fs.writeFileSync(html, next);
console.log(`mockup.html: ${pieces.length} pieces from ${data.from}, ${map.groups.length} map groups`);
