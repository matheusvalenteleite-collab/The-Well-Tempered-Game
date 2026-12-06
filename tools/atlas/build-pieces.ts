// Game Atlas phase 2: the pieces. Reads docs/catalogue/catalogue.json (itself generated) and the
// instruments atlas, and writes docs/catalogue/atlas/pieces.json: one slim record per piece, with the
// sound it opens with and the instruments that sound gives it. Never edit the output by hand: `npm run atlas`.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, "..", "..");
const DIR = join(ROOT, "docs", "catalogue", "atlas");
export const PIECES_OUT = join(DIR, "pieces.json");

// Plain-English names for the collections (catalogue ids) and the finer groups inside them.
export const COLLECTIONS: Record<string, string> = {
  wtc: "The Well-Tempered Clavier", chorale: "Chorales", suite: "Suites and partitas",
  hconcerto: "Harpsichord concertos", goldberg: "Goldberg Variations", mass: "Mass in B minor",
  cu3: "Clavier-Übung III (organ)", aof: "The Art of Fugue", orgel: "Orgelbüchlein",
  mo: "The Musical Offering", inv: "Two-part Inventions", sin: "Three-part Sinfonias",
  keyboard: "Free keyboard works", schuebler: "Schübler Chorales", ofugue: "Organ fugues",
  duet: "Duets", concerto: "Concertos", motet: "Motets", cantata: "Cantatas", little: "Little Preludes",
};
const GROUPS: Record<string, string> = {
  wtc1: "Book I", wtc2: "Book II", english: "English Suites", french: "French Suites", partitas: "Partitas",
  chorales: "Four-part chorales", "cantatas-sacred": "Cantata chorales", passions: "Passion chorales",
  "hpd-concertos": "Harpsichord concertos", variations: "Goldberg Variations", "inv-sin": "Inventions and Sinfonias",
  latin: "Latin church works", "cu3-organ": "Clavier-Übung III", "art-of-fugue": "The Art of Fugue",
  orgelbuechlein: "Orgelbüchlein", "musical-offering": "The Musical Offering", "org-free": "Free organ works",
  schuebler: "Schübler Chorales", "kbd-free": "Free keyboard works", motets: "Motets", duets: "Duets",
  lute: "Lute works", "vn-concertos": "Violin concertos",
};
const PERF: Record<string, string> = {
  "1 Imported": "Imported from a licensed score",
  "2 Repaired": "Imported and repaired (metre, upbeat, missing bars checked)",
  "3 Print-checked": "Checked against the print",
};
const ART: Record<string, string> = {
  "generic tables only": "General articulation only",
  "researched profile, not in the game": "Researched, not yet in the game",
  "whole-piece or book reading": "A reading for the whole piece or book",
  "by the music (band)": "Articulation set by the music itself",
  "reading approved by ear": "Reading approved by ear",
};
const PLAY: Record<string, string> = {
  playable: "Playable", provisional: "Playable, provisional", "developer view only": "Developer view only",
};

/** The movements of a multi-movement work, where the standard count is known (D1980). catalogue.json holds NO movement totals; Bach Digital
 *  (the source to check against) was unreachable, so each is flagged "standard count, not checked" on the page. A work missing here reads
 *  "total not verified": the Atlas never guesses a total. */
export const MOVEMENT_TOTALS: Record<number, number> = { 232: 27, 244: 68, 245: 40, 248: 64, 1050: 3, 1051: 3 };

export function buildPieces(): any {
  const cat = JSON.parse(readFileSync(join(ROOT, "docs", "catalogue", "catalogue.json"), "utf8"));
  const atlas = JSON.parse(readFileSync(join(DIR, "instruments.json"), "utf8"));
  const sounds: Record<string, any> = Object.fromEntries(atlas.sounds.map((s: any) => [s.id, s]));
  const usedCollections: Record<string, number> = {};
  const lineups: Record<string, string[]> = {};
  const pieces = cat.pieces.map((p: any) => {
    const sid = p.game.defaultSound;
    const s = sounds[sid];
    const own = `piece:${p.id}.${p.voices}`;
    const lk = s ? (s.lineups[own] ? own : s.lineups[`by${p.voices}`] ? `by${p.voices}` : s.lineups.slots ? "slots" : null) : null;
    if (s && lk) lineups[`${sid}/${lk}`] = s.lineups[lk];
    usedCollections[p.collection] = (usedCollections[p.collection] || 0) + 1;
    return {
      id: p.id, title: p.title, name: p.inventedName || undefined, bwv: p.work.bwv, col: p.collection,
      group: GROUPS[p.work.group] ?? p.work.group, texture: p.texture, voices: p.voices, key: p.key, meter: p.meter,
      bars: p.bars, live: p.status.stage === "live", sound: sid, soundName: s?.name ?? sid, soundStatus: s?.status ?? "unknown",
      lineup: lk ? `${sid}/${lk}` : null, play: PLAY[p.facts.playable.state] ?? p.facts.playable.state,
      checked: PERF[p.facts.performance.state] ?? p.facts.performance.state,
      art: ART[p.facts.articulation.state] ?? p.facts.articulation.state,
      orn: p.facts.ornament?.count ?? 0, licence: p.source?.licence, edition: p.source?.edition,
      evidence: p.status.evidence ?? [],
    };
  });
  const cover: Record<string, number> = {};
  for (const w of cat.works) cover[w.coverage] = (cover[w.coverage] || 0) + 1;
  return {
    collections: Object.fromEntries(Object.keys(usedCollections).sort().map((k) => [k, { name: COLLECTIONS[k] ?? k, count: usedCollections[k] }])),
    lineups,
    pieces,
    works: { total: cat.works.length, coverage: cover, list: cat.works.map((w: any) => [w.n, w.title, w.group, w.coverage, w.pieces ?? null, w.movements ?? null, MOVEMENT_TOTALS[w.n] ?? null]) },
  };
}

export function renderPieces(d: any): string { return "{\n" + Object.entries(d).map(([k, v]) => Array.isArray(v) ? ` "${k}": [\n` + v.map((x: any) => "  " + JSON.stringify(x)).join(",\n") + "\n ]" : ` "${k}": ${JSON.stringify(v)}`).join(",\n") + "\n}\n"; }

if (process.argv[1] && process.argv[1].endsWith("build-pieces.ts")) {
  const out = renderPieces(buildPieces());
  writeFileSync(PIECES_OUT, out);
  console.log(`wrote ${PIECES_OUT} (${(out.length / 1024).toFixed(0)} KB)`);
}
