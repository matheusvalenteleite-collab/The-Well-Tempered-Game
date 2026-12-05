/**
 * D272: writes data/touch/readings.json (src/touch/readings.ts) from the extractions in
 * docs/wtc/readings/*.json: each author's words on each Book I fugue (the subject's articulation, note
 * by note against our first entry; its level and shape; the tempo; a dynamic plan by bar), as read from
 * the books (docs/wtc/readings/README.md). A reading is kept where the author says something to play
 * by (the subject's articulation, a level, a plan; a tempo alone is not enough), in the order of
 * SOURCES (the first kept is the fugue's default), at most three.
 * D370 (Glenn's notes §1: slur ≠ legato): each reading also carries `legato` (the author's words ask
 * the joins as a manner or rule: "linked", "legato") and `slurs` (the groups slurred as one gesture, the
 * notes `from`..`to` of the subject, in the voice `v` of the first entry they were read against; every
 * entry takes them by place), from docs/wtc/readings/slurs.json, which says why for each reading. The
 * per-note `join` stays as it was: the derived view (a slur's notes joined inside it, plus the legato).
 * D385 (WTC 1.88): WHOLE-PIECE READINGS beside the subject-only ones. An edition transcribed for every
 * voice and bar (docs/wtc/readings/<edition>/<fugue>-<edition>.json, format "wtc-reading/2 (whole
 * piece)": marks, slurs, dynamics, hairpins, words, caesuras, rules, double bars, ornaments) is kept
 * whole as the reading's `whole` (trimmed to what the game plays: the people's fields, fingering,
 * footnotes and the checks dropped), and its subject marks (`notes`, `slurs`) derived from the marks and
 * slurs on the first entry, so everything that reads a subject-only reading reads it too. It comes after
 * the (at most three) books' readings. Today: BUSONI (1894) for I/1, I/2, I/8, I/16, I/24.
 * D392 (WTC 1.90): BUSONI for all 24 fugues of Book I. Busoni swapped fugues between his books: I/7 and
 * I/15 are read from his Book II volume (Breitkopf & Härtel, 1915), so a file may override the
 * edition's work and year (EDITION_FILES).
 * D394 (WTC 1.91): BUSONI for all 24 fugues of Book II too, from his Book II volume (Breitkopf & Härtel,
 * 1915: EDITIONS' `book2`), except II/7 and II/15, which he printed in his Book I volume (Schirmer, 1894).
 * D1187: PERIOD RULES (docs/wtc/readings/period/), the treatises' rules applied by rule, for a piece with neither (WTC II
 * prelude 1); a prelude has no first entry, so its subject marks are empty.
 * Run: node tools/touch/readings.ts
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

interface Extracted {
  id: string;
  pages: string | null;
  tempo: { quarter_bpm: number | null; as_written: string | null };
  character: string | null;
  subject: {
    basis: "explicit" | "rule" | "none";
    quote: string | null;
    notes: { i: number; to_next: "join" | "detach" | null; short: boolean | null; accent: boolean | null }[];
    dynamic: string | null;
    shape: "crescendo" | "diminuendo" | "arch" | null;
  };
  rest: { articulation_quote: string | null; articulation_summary: string | null; dynamics_plan: { bar: number; level: string }[] };
}

/**
 * D1050 (design studio; code audit A): the books' subject-only readings (KELLER 1965, BODKY 1960, RIEMANN 1890),
 * unoffered since D393, no longer written: only the whole-piece readings (BUSONI, the print's) reach the game. Their
 * extractions stay in docs/wtc/readings/; listing the three here again writes them back.
 */
const SOURCES: { id: string; author: string; work: string; year: number }[] = [];
const LEVELS = ["pp", "p", "mp", "mf", "f", "ff"];
/** D370: each reading's legato rule and slur groups (docs/wtc/readings/slurs.json), by fugue and author. */
const SLURS: Record<string, Record<string, { legato: boolean; slurs: [number, number][] }>> = JSON.parse(readFileSync("docs/wtc/readings/slurs.json", "utf8"));
/** D370: the voice of each fugue's first entry (hear-sound.ts firstEntry): the voice the marks were read against. */
type Entry = { voice: number; on: number; theme?: number; notes: [number, number, number, ...unknown[]][] };
const FIRST_ENTRY = new Map<string, Entry>(
  // D871: and MORE BACH's pieces (the Art of Fugue's print readings).
  ([...JSON.parse(readFileSync("data/touch/pieces.json", "utf8")), ...JSON.parse(readFileSync("data/touch/more-bach.json", "utf8"))] as { id: string; entries?: Entry[] }[]).flatMap((p) => {
    const e = (p.entries ?? []).filter((x) => !x.theme).sort((a, b) => a.on - b.on || a.voice - b.voice)[0];
    return e ? [[p.id, e] as [string, Entry]] : [];
  }),
);
const FIRST_VOICE = new Map<string, number>([...FIRST_ENTRY].map(([id, e]) => [id, e.voice]));
const out: Record<string, unknown[]> = {};
for (const src of SOURCES) {
  // Book I (<id>.json) and, D275, Book II (<id>2.json).
  const rows: Extracted[] = [`docs/wtc/readings/${src.id}.json`, `docs/wtc/readings/${src.id}2.json`].filter((p) => existsSync(p)).flatMap((p) => JSON.parse(readFileSync(p, "utf8")));
  for (const x of rows) {
    const notes = x.subject.notes.map((n) => ({ join: n.to_next === "join" ? true : n.to_next === "detach" ? false : null, short: n.short ?? null, accent: n.accent ?? null }));
    const marked = notes.some((n) => n.join !== null || n.short || n.accent);
    const level = x.subject.dynamic && LEVELS.includes(x.subject.dynamic) ? x.subject.dynamic : null;
    const plan = (x.rest.dynamics_plan ?? []).filter((p) => LEVELS.includes(p.level) || p.level === "cresc" || p.level === "dim");
    if (!marked && !level && !plan.length) continue;
    const sl = SLURS[x.id]?.[src.id];
    if (notes.some((n) => n.join === true) && !sl) throw new Error(`${x.id} ${src.id}: joins with no slur/legato choice in docs/wtc/readings/slurs.json`);
    (out[x.id] ??= []).push({
      id: src.id,
      author: src.author,
      work: src.work,
      year: src.year,
      pages: x.pages ? (/^p/.test(x.pages) ? x.pages : `pp. ${x.pages}`) : null,
      tempo: x.tempo.quarter_bpm ? Math.round(x.tempo.quarter_bpm) : null,
      tempoText: x.tempo.as_written,
      character: x.character,
      basis: marked ? x.subject.basis : "none",
      quote: x.subject.quote,
      notes,
      legato: sl?.legato ?? false,
      slurs: (sl?.slurs ?? []).map(([from, to]) => ({ v: FIRST_VOICE.get(x.id) ?? 0, from, to })),
      level,
      shape: x.subject.shape,
      plan,
      restQuote: x.rest.articulation_quote,
      restSummary: x.rest.articulation_summary,
    });
  }
}
for (const id of Object.keys(out)) out[id] = out[id].slice(0, 3);

/** D385: the whole-piece editions (docs/wtc/readings/<edition>/), each after the books' readings. */
const EDITIONS = [
  {
    id: "busoni",
    author: "BUSONI",
    work: "Das wohltemperirte Clavier, Erster Theil (G. Schirmer, 1894)",
    year: 1894,
    // D394: Book II's fugues from his Book II volume.
    book2: { work: "Das wohltemperierte Klavier, Zweiter Teil (Breitkopf & Härtel, 1915)", year: 1915 },
  },
  // D871: the Art of Fugue's printed marks (tools/touch/aof-print.ts): played where a piece has no BUSONI reading.
  { id: "print", author: "THE PRINT", work: "Die Kunst der Fuge, Bach-Gesellschaft Band 25.1 (ed. W. Rust, 1878)", year: 1878 },
  // D1187: the treatises' rules applied by rule (no edition prints them): played where a piece has neither BUSONI nor THE PRINT
  // (today WTC II prelude 1, approved by the owner, D1166, D1186). A prelude has no first entry: its subject marks are empty.
  { id: "period", author: "PERIOD RULES", work: "C.P.E. Bach (1753) and Türk (1789), applied by rule", year: 1789 },
];
/**
 * D1584 (trial, developer view): FIGURE RULES, the thin-texture figure engine's readings (tools/touch/thin/figure-engine.py,
 * D1581): lengths only (marks, slurs, breaths; no level), one per family's values. Kept out of readings.json in their own chunk,
 * data/touch/figure-readings.json, loaded only when the developer view chooses them (src/touch/figure-readings.ts).
 */
const FIGURE_EDITIONS = [
  { id: "figures", author: "FIGURE RULES", work: "The figure rules, period values (thin textures, round 2)", year: 2026 },
  { id: "figuresModern", author: "FIGURE RULES", work: "The figure rules, modern values (thin textures, round 2)", year: 2026 },
  { id: "figuresPlucked", author: "FIGURE RULES", work: "The figure rules, plucked values (thin textures, round 2)", year: 2026 },
];
/** D1187: the pieces a whole-piece reading may name: a piece with no subject (a prelude) is read with no subject marks. */
const PIECE_IDS = new Set<string>(([...JSON.parse(readFileSync("data/touch/pieces.json", "utf8")), ...JSON.parse(readFileSync("data/touch/more-bach.json", "utf8"))] as { id: string }[]).map((p) => p.id));
/** D392: a file read from another volume of the edition than the edition's own (its work and year). */
const EDITION_FILES: Record<string, { work: string; year: number }> = {
  "wtc1f07-busoni.json": { work: "Das wohltemperierte Klavier, Zweiter Teil (Breitkopf & Härtel, 1915), as Fuga VII*", year: 1915 },
  "wtc1f15-busoni.json": { work: "Das wohltemperierte Klavier, Zweiter Teil (Breitkopf & Härtel, 1915), as Fuga XV", year: 1915 },
  // D394: and Book II's E-flat and G-major fugues from his Book I volume.
  "wtc2f07-busoni.json": { work: "Das wohltemperirte Clavier, Erster Theil (G. Schirmer, 1894), as Fuga VII", year: 1894 },
  "wtc2f15-busoni.json": { work: "Das wohltemperirte Clavier, Erster Theil (G. Schirmer, 1894), as Fuga XV", year: 1894 },
};
// deno-lint-ignore no-explicit-any
type Any = any;
const pick = (o: Any, keys: string[]) => Object.fromEntries(keys.filter((k) => o[k] !== undefined && o[k] !== null).map((k) => [k, o[k]]));
const FIGURES: Record<string, Record<string, unknown>> = {};
for (const ed of [...EDITIONS, ...FIGURE_EDITIONS] as (typeof EDITIONS[number] & { book2?: { work: string; year: number } })[]) {
  const figures = FIGURE_EDITIONS.some((x) => x.id === ed.id);
  const dir = figures ? "docs/wtc/readings/figures" : `docs/wtc/readings/${ed.id}`;
  if (!existsSync(dir)) continue;
  for (const file of readdirSync(dir).filter((n) => n.endsWith(`-${ed.id}.json`)).sort()) {
    const B: Any = JSON.parse(readFileSync(`${dir}/${file}`, "utf8"));
    if (!/^wtc-reading\/2/.test(B.format)) throw new Error(`${file}: not a whole-piece reading`);
    const id = B.piece as string;
    const first = FIRST_ENTRY.get(id);
    // D1187: a piece with no first entry (a prelude) is accepted, its subject marks (`notes`, `slurs`) empty: HEAR THE SUBJECT,
    // the judge's subject places and the books' views read nothing; the whole reading plays and is asked note by note as before.
    if (!first && !PIECE_IDS.has(id)) throw new Error(`${file}: no piece ${id}`);
    const whole = {
      heading: B.tempo?.text ?? null,
      // Changes of pace (rall., allargando): only an ending's slowing is played (whole-reading.ts endingOf); the rest kept as words.
      tempo: [...(B.tempo?.changes ?? []), ...(B.tempo?.notes ?? [])].map((x: Any) => pick(x, ["on", "text", "kind"])).sort((a: Any, b: Any) => a.on - b.on),
      marks: (B.marks ?? []).map((m: Any) => pick(m, ["v", "on", "art"])),
      slurs: (B.slurs ?? []).map((x: Any) => pick(x, ["v", "from", "to", "kind", "lastShort"])),
      dyn: (B.dyn ?? []).map((x: Any) => pick(x, ["on", "voices", "mark"])),
      hairpins: (B.hairpins ?? []).map((x: Any) => pick(x, ["voices", "from", "to", "dir"])),
      text: (B.text ?? []).map((x: Any) => pick(x, ["on", "voices", "text", "span"])),
      breaths: (B.breaths ?? []).map((x: Any) => pick(x, ["v", "on", "kind"])),
      rules: (B.rules ?? []).map((x: Any) => pick(x, ["scope", "art"])),
      sections: (B.sections ?? []).map((x: Any) => pick(x, ["beforeBar", "at"])),
      ornaments: (B.ornaments ?? []).map((x: Any) => pick(x, ["v", "on", "sign", "optional", "realisation"])),
      // D1584: FIGURE RULES change lengths only: the band's mark and slur loudness is not applied (whole-reading.ts bandDb).
      ...(figures ? { lengthsOnly: true } : {}),
    };
    // The subject's marks, derived from the first entry (the README's "superset" rule): a slur joined inside, the
    // dot, wedge and marcato short, portato detached (as the books' extractions code it), tenuto neither (full
    // value, not a join the thumbs are asked for), the accent and marcato accented.
    const ons = first ? first.notes.map((n) => n[0]) : [];
    const arts = (on: number) => new Set((B.marks ?? []).filter((m: Any) => m.v === first?.voice && m.on === on).flatMap((m: Any) => String(m.art).split("+")));
    const slurs = (B.slurs ?? [])
      .filter((x: Any) => first && x.v === first.voice && x.kind === "slur")
      .map((x: Any) => [ons.findIndex((on) => on >= x.from), ons.findLastIndex((on) => on <= x.to)])
      .filter(([a, b]: number[]) => a >= 0 && b > a);
    const inSlur = (i: number) => slurs.some(([a, b]: number[]) => i >= a && i < b);
    const notes = ons.map((on, i) => {
      const a = arts(on);
      const short = a.has("staccato") || a.has("wedge") || a.has("marcato") ? true : null;
      const join = inSlur(i) && !short ? true : a.has("portato") ? false : null;
      return { join, short, accent: a.has("accent") || a.has("marcato") ? true : null };
    });
    const vol = EDITION_FILES[file] ?? (/^wtc2f/.test(id) ? ed.book2 : undefined);
    (figures ? ((FIGURES[id] ??= {}), (FIGURES[id][ed.id] = [] as unknown[]) as unknown[]) : (out[id] ??= [])).push({
      id: ed.id,
      author: ed.author,
      work: vol?.work ?? ed.work,
      year: vol?.year ?? ed.year,
      pages: B.edition?.pages?.printed ? `pp. ${B.edition.pages.printed.join("-")}` : null,
      tempo: null,
      tempoText: B.tempo?.text ?? null,
      character: B.character ?? null,
      // D1187: PERIOD RULES are rules applied to the notes, not an edition's marks.
      basis: ed.id === "period" || figures ? "rule" : "explicit",
      quote: null,
      notes,
      legato: false,
      slurs: slurs.map(([from, to]: number[]) => ({ v: first!.voice, from, to })),
      level: null,
      shape: null,
      plan: [],
      restQuote: null,
      restSummary: B.dynamicPlan ?? null,
      whole,
    });
  }
}
writeFileSync("data/touch/readings.json", JSON.stringify(out));
// D1584: one reading per piece and family values ({piece: {figures, figuresModern, figuresPlucked}}).
writeFileSync("data/touch/figure-readings.json", JSON.stringify(Object.fromEntries(Object.entries(FIGURES).sort().map(([id, v]) => [id, Object.fromEntries(Object.entries(v).map(([k, a]) => [k, (a as unknown[])[0]]))]))));
console.log(`${Object.keys(FIGURES).length} pieces with FIGURE RULES (data/touch/figure-readings.json)`);
const ids = Object.keys(out).sort();
console.log(`${ids.length} pieces with a reading:`, ids.map((id) => `${id.slice(-2)}:${out[id].length}`).join(" "));
