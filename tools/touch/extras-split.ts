/**
 * D2106: MORE BACH and CHORALES for the browser build, split as pieces-split.ts splits the WTC: a light STUB of every piece (what the
 * lists and cards read), all in one module, and the rest of each piece in the chunk of its own WORK (a suite, a concerto, a cantata; the
 * chorales by twenties), fetched when a piece of it is opened (src/touch/fugue.ts loadPiece). Before, opening either tab fetched the
 * notes of the whole library.
 *
 * Build only: the developer's server, the tests and the tools have the pieces whole, so that a tool may read any piece's notes once
 * loadExtras has run. With PIECES_TRAP=1 the stubs log an early read, as pieces-split.ts's do.
 *
 * Virtual modules:
 *   virtual:extras-stub           { more, chorales, concertos }: the stubs
 *   virtual:extras-loaders        { [id]: () => Promise<the piece's fields> }
 *   virtual:extra-notes/<work>    { [id]: the fields } of the pieces of that work
 */
import type { Plugin } from "vite";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { asData } from "./pieces-split.ts";

/** The fields fetched with the notes: everything nothing asks for until the piece is opened. */
export const EXTRA_HEAVY = ["voices", "entries", "bandVoices", "bars", "cadences", "keys", "ornaments", "lyrics", "lyricsSecond", "spell", "firstEndings"] as const;
/** The chorales in one chunk. */
const CHORALES_A_CHUNK = 20;
/** A work longer than this (characters of its notes) is cut into chunks of about this much: the Mass in B minor. */
const LONG = 600_000;
const FILES = { more: "more-bach", chorales: "chorales", concertos: "concertos" } as const;
export const EXTRA_NOTES = "\0virtual:extra-notes/";
const STUB = "\0virtual:extras-stub";
const LOADERS = "\0virtual:extras-loaders";

type Piece = Record<string, unknown> & { id: string; collection?: string };
type Tabs = Record<keyof typeof FILES, Piece[]>;
const heavy = (k: string) => (EXTRA_HEAVY as readonly string[]).includes(k);
const notesOf = (p: Piece) => Object.fromEntries(Object.entries(p).filter(([k]) => heavy(k)));

/** Each piece's chunk: its work's, `<collection>-<BWV number>`, numbered where a work is cut. */
export function chunksOf(tabs: Tabs): Map<string, Piece[]> {
  const works = new Map<string, Piece[]>();
  const put = (k: string, p: Piece) => works.set(k, [...(works.get(k) ?? []), p]);
  tabs.chorales.forEach((p, i) => put(`chorales-${Math.floor(i / CHORALES_A_CHUNK) + 1}`, p));
  for (const p of [...tabs.more, ...tabs.concertos]) put(`${p.collection}-${/^bwv\d+/.exec(p.id)?.[0] ?? p.id}`, p);
  const out = new Map<string, Piece[]>();
  for (const [name, ps] of works) {
    const cut: Piece[][] = [];
    let size = Infinity;
    for (const p of ps) {
      const n = JSON.stringify(notesOf(p)).length;
      if (size + n > LONG) (cut.push([]), (size = 0));
      cut.at(-1)!.push(p);
      size += n;
    }
    cut.forEach((c, i) => out.set(cut.length > 1 ? `${name}-part${i + 1}` : name, c));
  }
  return out;
}

export function extrasSplit(): Plugin {
  let build = false;
  let tabs: Tabs | null = null;
  let chunks: Map<string, Piece[]> | null = null;
  const all = (): Tabs => (tabs ??= Object.fromEntries(Object.entries(FILES).map(([k, f]) => [k, JSON.parse(readFileSync(new URL(`../../data/touch/${f}.json`, import.meta.url), "utf8"))])) as Tabs);
  const works = () => (chunks ??= chunksOf(all()));
  const web = (f: string) => fileURLToPath(new URL(`../../src/touch/${f}.web.ts`, import.meta.url));
  return {
    name: "extras-split",
    enforce: "pre",
    configResolved(config) {
      build = config.command === "build";
    },
    resolveId(id) {
      const swap = build && /(?:^|\/)(extras-data|concertos-data)\.ts$/.exec(id);
      if (swap) return web(swap[1]);
      return id === "virtual:extras-stub" || id === "virtual:extras-loaders" || id.startsWith(EXTRA_NOTES.slice(1)) ? "\0" + id : null;
    },
    load(id) {
      if (id === STUB) {
        const cards = JSON.parse(execFileSync(process.execPath, ["--no-warnings", fileURLToPath(new URL("./extras-cards.ts", import.meta.url))], { encoding: "utf8", maxBuffer: 1 << 26 })) as Record<string, unknown>;
        const trap = !!process.env.PIECES_TRAP;
        const stub = (p: Piece) => ({ ...Object.fromEntries(Object.entries(p).filter(([k]) => !heavy(k))), card: cards[p.id], ...(trap ? { trapped: Object.keys(p).filter(heavy) } : {}) });
        const light = Object.fromEntries(Object.entries(all()).map(([k, ps]) => [k, ps.map(stub)]));
        if (!trap) return asData(light);
        const stubs = JSON.stringify(light);
        return (
          `const stubs = ${stubs};\n` +
          `for (const s of Object.values(stubs).flat()) for (const k of s.trapped) Object.defineProperty(s, k, { configurable: true, enumerable: true, ` +
          `get() { console.error("EARLY READ " + s.id + "." + k + " " + new Error().stack.split("\\n").slice(2, 6).join(" | ")); return []; } });\n` +
          `export default stubs;`
        );
      }
      if (id === LOADERS) {
        const rows = [...works()].flatMap(([name, ps]) => [`const w${name.replace(/\W/g, "_")} = () => import(${JSON.stringify(EXTRA_NOTES.slice(1) + name)});`, ...ps.map((p) => `out[${JSON.stringify(p.id)}] = () => w${name.replace(/\W/g, "_")}().then((m) => m.default[${JSON.stringify(p.id)}]);`)]);
        return `const out = {};\n${rows.join("\n")}\nexport default out;`;
      }
      if (id.startsWith(EXTRA_NOTES)) {
        const ps = works().get(id.slice(EXTRA_NOTES.length));
        return ps ? asData(Object.fromEntries(ps.map((p) => [p.id, notesOf(p)]))) : null;
      }
      return null;
    },
  };
}
