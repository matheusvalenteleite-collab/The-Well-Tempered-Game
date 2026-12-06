// Game Atlas, page generator (D-number in docs/reviews/BUILD-ATLAS.md). Reads the JSON the other builders write in
// docs/catalogue/atlas/ (pieces, instruments, notes, review, mechanics, collections) plus the decision log, fills tools/atlas/atlas-page.html (the Tabs look: a
// BWV tab and an INSTRUMENTS tab, popup boxes over the list) and writes docs/catalogue/atlas/index.html. Run with `npm run atlas`.
// A developer tool: nothing here touches the game. Plain English on the face; decision numbers only inside a box.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { HUMAN_REC, humanName } from "./human-names.ts";

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, "..", "..");
const DIR = join(ROOT, "docs", "catalogue", "atlas");
export const PAGE_OUT = join(DIR, "index.html");

/** The decisions a box can open: number -> [short title, row text], for the ones the data cites. */
function decisionsCited(ids: Set<string>): Record<string, [string, string]> {
  const dir = join(ROOT, "docs", "decisions");
  const out: Record<string, [string, string]> = {};
  for (const f of readdirSync(dir).filter((x) => /^D\d{4}-D\d{4}\.md$/.test(x))) {
    for (const line of readFileSync(join(dir, f), "utf8").split("\n")) {
      const m = /^\| (D\d+) \|/.exec(line);
      if (!m || !ids.has(m[1])) continue;
      const cell = line.slice(m[0].length).split(" | ")[0].trim().replace(/\|\s*$/, "");
      const t = /\*\*([^*]{6,})\*\*/.exec(cell);
      const text = cell.replace(/\*\*/g, "");
      out[m[1]] = [(t?.[1] ?? text).replace(/\.$/, "").slice(0, 160), text.length > 1200 ? text.slice(0, 1200) + "…" : text];
    }
  }
  return out;
}

export function buildPage(): string {
  const data = JSON.parse(readFileSync(join(DIR, "instruments.json"), "utf8"));
  const notes = JSON.parse(readFileSync(join(DIR, "notes.json"), "utf8"));
  const pc = JSON.parse(readFileSync(join(DIR, "pieces.json"), "utf8"));
  const rv = JSON.parse(readFileSync(join(DIR, "review.json"), "utf8"));
  const mc = JSON.parse(readFileSync(join(DIR, "mechanics.json"), "utf8"));
  const cl = JSON.parse(readFileSync(join(DIR, "collections.json"), "utf8"));
  const cited = new Set<string>();
  const addNotes = (ns: any[]) => (ns || []).forEach((n) => (n.d || []).forEach((d: string) => cited.add(d)));
  const slim = {
    sounds: data.sounds.map((s: any) => {
      const by: Record<string, string[]> = {};
      for (const [k, v] of Object.entries<string[]>(s.lineups || {})) if (/^by\d+$/.test(k)) by[k] = v;
      const ns = notes.sounds?.[s.id] || [];
      addNotes(ns);
      return { id: s.id, name: s.name, status: s.status, chip: s.chip, lineups: by, instruments: s.instruments, credit: s.credit, tuning: s.tuning, notes: ns };
    }),
    instruments: Object.fromEntries(Object.entries<any>(data.instruments).map(([id, i]) => {
      const ns = notes.instruments?.[id] || [];
      addNotes(ns);
      return [id, { kind: i.kind, main: i.main, family: i.family, sample: i.sample, usedBy: i.usedBy, notes: ns }];
    })),
    recordings: data.recordings,
    families: data.families,
    collections: pc.collections,
    lineups: pc.lineups,
    works: { total: pc.works.total, coverage: pc.works.coverage, list: pc.works.list },
    pieces: pc.pieces.map((p: any) => {
      (p.evidence || []).forEach((d: string) => cited.add(d));
      return {
        id: p.id, title: p.title, name: p.name, bwv: p.bwv, col: p.col, group: p.group, texture: p.texture, voices: p.voices, key: p.key,
        meter: p.meter, bars: p.bars, sound: p.sound, lineup: p.lineup, play: p.play, checked: p.checked, art: p.art, orn: p.orn,
        licence: p.licence, edition: p.edition, evidence: p.evidence,
      };
    }),
    review: { about: { seatWeight: rv.about.seatWeight }, rows: rv.rows, pieceNames: rv.pieceNames },
    mech: { mechanics: mc.mechanics, groups: mc.groups, rules: mc.rules },
    coll: { tabs: cl.tabs, collections: cl.collections, modes: cl.modes, tiers: cl.tiers, levels: cl.levels },
    human: {} as Record<string, string>,
    humanRec: HUMAN_REC as Record<string, string>,
    dec: {} as Record<string, [string, string]>,
  };
  for (const [id, i] of Object.entries<any>(data.instruments)) slim.human[id] = humanName(id, i.family);
  for (const r of rv.rows) for (const x of r.reasons || []) [].concat(x.d || []).forEach((d: string) => cited.add(d));
  for (const r of mc.rules) (r.d || []).forEach((d: string) => cited.add(d));
  slim.dec = decisionsCited(cited);
  const json = JSON.stringify(slim).replace(/</g, "\\u003c");
  const html = readFileSync(join(here, "atlas-page.html"), "utf8");
  return html.replace("__DATA__", () => json);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const html = buildPage();
  writeFileSync(PAGE_OUT, html);
  console.log(`atlas page: ${(html.length / 1024).toFixed(0)} KB → ${PAGE_OUT}`);
}
