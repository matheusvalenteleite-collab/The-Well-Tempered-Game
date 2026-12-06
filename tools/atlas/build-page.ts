// Game Atlas page generator (desktop, Tabs layout; D1971). Reads only the JSON the other atlas builders write
// (instruments, pieces, notes, review) plus the decision log for the D-numbers the boxes cite, and writes
// docs/catalogue/atlas/index.html from tools/atlas/atlas-page.html. Run with `npm run atlas`.
// Plain English on the face; decision numbers only inside a box's details. Data values are escaped by the page.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, "..", "..");
const DIR = join(ROOT, "docs", "catalogue", "atlas");
export const PAGE_OUT = join(DIR, "index.html");

const PIECE_KEYS = ["id", "title", "bwv", "col", "group", "texture", "voices", "key", "meter", "bars", "live", "sound", "lineup", "play", "checked", "art", "orn", "licence", "edition", "evidence", "name"];

/** D-number rows of the decision log, for the numbers the page cites: id -> [short title, text]. */
function decisions(cited: Set<string>): Record<string, [string, string]> {
  const out: Record<string, [string, string]> = {};
  const dir = join(ROOT, "docs", "decisions");
  for (const f of readdirSync(dir).filter((x) => /^D.*\.md$/.test(x)).sort()) {
    for (const line of readFileSync(join(dir, f), "utf8").split("\n")) {
      const m = /^\| (D\d+) \| (.*?)\s*\|?\s*$/.exec(line);
      if (!m || !cited.has(m[1]) || out[m[1]]) continue;
      const text = m[2].replace(/\*\*/g, "");
      const bold = /\*\*(.+?)\*\*/.exec(m[2]);
      const title = (bold ? bold[1] : text).replace(/\.$/, "").slice(0, 110);
      out[m[1]] = [title, text.length > 1800 ? text.slice(0, 1800) + " …" : text];
    }
  }
  return out;
}

export function buildPage(): string {
  const read = (n: string) => JSON.parse(readFileSync(join(DIR, n), "utf8"));
  const data = read("instruments.json"), notes = read("notes.json"), pc = read("pieces.json"), rv = read("review.json");
  const review: Record<string, any> = Object.fromEntries(rv.rows.map((r: any) => [r.id, r]));
  const cited = new Set<string>();
  for (const p of pc.pieces) for (const d of p.evidence || []) cited.add(d);
  for (const n of [...Object.values<any>(notes.sounds), ...Object.values<any>(notes.instruments)].flat()) for (const d of n.d || []) cited.add(d);
  const slim = {
    sounds: data.sounds.map((s: any) => {
      const by: Record<string, string[]> = {};
      for (const [k, v] of Object.entries<string[]>(s.lineups || {})) if (/^by\d+$/.test(k)) by[k.slice(2)] = v;
      return { id: s.id, name: s.name, status: s.status, by, instruments: s.instruments, credit: s.credit, tuning: s.tuning, notes: notes.sounds?.[s.id] || [] };
    }),
    instruments: Object.fromEntries(Object.entries<any>(data.instruments).map(([id, i]) => [id, {
      kind: i.kind, family: i.family, sample: i.sample, usedBy: i.usedBy, notes: notes.instruments?.[id] || [],
      prov: review[id]?.provenance, method: review[id]?.specs?.method,
    }])),
    recordings: data.recordings,
    families: data.families,
    collections: pc.collections,
    lineups: pc.lineups,
    works: pc.worklist.map((w: any) => [w.n, w.title, w.group, w.coverage]),
    pieces: pc.pieces.map((p: any) => PIECE_KEYS.map((k) => p[k] ?? "")),
    dec: decisions(cited),
  };
  const json = JSON.stringify(slim).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  return readFileSync(join(here, "atlas-page.html"), "utf8").replace("__DATA__", () => json);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const html = buildPage();
  writeFileSync(PAGE_OUT, html);
  console.log(`atlas page: ${(html.length / 1024).toFixed(0)} KB → ${PAGE_OUT}`);
}
