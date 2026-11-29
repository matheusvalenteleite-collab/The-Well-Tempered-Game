/**
 * XIV L1' (X2): finding the statements of Contrapunctus 14's subjects in any four-voice text (the fragment, or a
 * completion read from MusicXML), so a completion's plan can be read bar by bar: which subject, which voice,
 * inverted or not, at what pitch.
 *
 * The subjects are read from the notes, never typed: every statement of subjects 1-3 in the reviewed table of the
 * fragment (data/touch/pieces.json, `bwv1080-14` entries, D707), and the main theme (the presumed 4th subject) from
 * Contrapunctus 1's statements (data/touch/more-bach.json, `bwv1080-01`). Each statement gives a template: the
 * sequence of its first intervals in semitones (rhythm ignored, since completions alter it). A line matches a
 * template where its next intervals equal the template's within a tolerance (a semitone on at most `loose`
 * intervals: major/minor and tonal-answer variants); the inversion is the template negated.
 *
 * Usage:
 *   node tools/xiv/entries.ts fragment           # calibration: the finder against the reviewed table
 *   node tools/xiv/entries.ts <file.mxl> [fromBar] [--json]
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export type Note = [on: number, dur: number, midi: number];
export interface Hit {
  line: number;
  theme: 1 | 2 | 3 | 4;
  inverted: boolean;
  /** False where only subject 2's tail matched (the head rewritten). */
  head: boolean;
  on: number;
  bar: number;
  /** Quarters after the bar line. */
  beat: number;
  /** The first note, as MIDI. */
  start: number;
  /** Semitone mismatches summed. */
  cost: number;
}

/** How many intervals of each subject are compared (the distinctive head; S2's tail is often varied). */
const SPAN: Record<number, number> = { 1: 6, 2: 9, 3: 8, 4: 7, 5: 8 };
/** Mismatched intervals allowed. The main theme's head is scalewise and common in free lines: exact but one. */
const LOOSE: Record<number, number> = { 1: 2, 2: 2, 3: 2, 4: 1, 5: 1 };
/** Theme 5 is subject 2 read from its 7th note (its tail): a completer may rewrite the head (Riemann does,
 * from bar 255); such a hit is reported as subject 2 with `head: false`, its onset the tail's. */
const TAIL = 6;

interface Piece {
  id: string;
  tpq: number;
  bars: { n: number; on: number }[];
  voices: [number, number, number, number][][];
  entries: { voice: number; on: number; bar: number; theme?: number; inverted?: boolean; notes: [number, number, number, number][] }[];
}
function load(file: string, id: string): Piece {
  const all = JSON.parse(readFileSync(fileURLToPath(new URL(`../../data/touch/${file}`, import.meta.url)), "utf8")) as Piece[];
  const p = all.find((x) => x.id === id);
  if (!p) throw new Error(`${id} not in ${file}`);
  return p;
}

/** A note repeated without a rest is read as one (a completer may split a subject's long note; the tonal answer
 * repeats one), in the templates and the lines alike. */
function joinRepeats(notes: Note[]): Note[] {
  const ns: Note[] = [];
  for (const n of [...notes].sort((a, b) => a[0] - b[0])) {
    const last = ns[ns.length - 1];
    if (last && last[2] === n[2] && last[0] + last[1] === n[0]) last[1] += n[1];
    else ns.push([n[0], n[1], n[2]]);
  }
  return ns;
}
const ivs = (ps: number[]) => ps.slice(1).map((p, i) => p - ps[i]);

/** Interval templates per theme, rectus, deduplicated, from the statements themselves. */
export function templates(): Map<number, number[][]> {
  const t = new Map<number, number[][]>();
  const add = (theme: number, notes: Note[], invert = false) => {
    for (const form of [notes, joinRepeats(notes)]) {
      const iv = ivs(form.map((n) => (invert ? -n[2] : n[2]))).slice(0, SPAN[theme]);
      if (iv.length < SPAN[theme]) continue;
      const list = t.get(theme) ?? [];
      if (!list.some((x) => x.join() === iv.join())) list.push(iv);
      t.set(theme, list);
    }
  };
  for (const e of load("pieces.json", "bwv1080-14").entries) {
    const ns = e.notes.map((n) => [n[0], n[1], n[2]] as Note);
    add(e.theme ?? 1, ns, e.inverted);
    if (e.theme === 2) add(5, ns.slice(TAIL), e.inverted);
  }
  for (const e of load("more-bach.json", "bwv1080-01").entries) add(4, e.notes.map((n) => [n[0], n[1], n[2]] as Note));
  return t;
}

/** Every statement in the lines; overlapping hits of the same theme in a line are kept once (the cheapest).
 * `loose` overrides LOOSE per theme (Tovey inverts diatonically: his main theme inverted differs from the chromatic
 * mirror by a semitone on three of its seven intervals). */
export function findEntries(lines: Note[][], bars: { n: number; on: number }[], tpq: number, looseOverride: Partial<Record<number, number>> = {}): Hit[] {
  const T = templates();
  const hits: Hit[] = [];
  const barOf = (on: number) => {
    let b = bars[0];
    for (const x of bars) if (x.on <= on) b = x;
    return b;
  };
  lines.forEach((notes, line) => {
    for (const ns of [[...notes].sort((a, b) => a[0] - b[0]), joinRepeats(notes)]) {
    const ps = ns.map((n) => n[2]);
    const iv = ivs(ps);
    for (const [theme, list] of T) {
        const loose = looseOverride[theme] ?? LOOSE[theme];
      for (const inverted of [false, true]) {
        for (let i = 0; i + SPAN[theme] <= iv.length; i++) {
          let best = Infinity;
          for (const tpl of list) {
            let cost = 0, off = 0;
            for (let k = 0; k < tpl.length && cost <= loose + 1; k++) {
              const d = Math.abs(iv[i + k] - (inverted ? -tpl[k] : tpl[k]));
              if (d > 1) { cost = Infinity; break; }
              if (d) { cost += d; off++; }
            }
            if (off <= loose) best = Math.min(best, cost);
          }
          if (best === Infinity) continue;
          const on = ns[i][0];
          const b = barOf(on);
          hits.push({ line, theme: (theme === 5 ? 2 : theme) as Hit["theme"], head: theme !== 5, inverted, on, bar: b.n, beat: (on - b.on) / tpq, start: ps[i], cost: best });
        }
      }
    }
    }
  });
  // Keep one hit per (line, theme) within a subject's span: the cheapest.
  hits.sort((a, b) => a.cost - b.cost || a.on - b.on);
  const kept: Hit[] = [];
  for (const h of [...hits.filter((x) => x.head), ...hits.filter((x) => !x.head)])
    if (!kept.some((k) => k.line === h.line && k.theme === h.theme && Math.abs(k.on - h.on) < tpq * (h.head && k.head ? 4 : 8))) kept.push(h);
  return kept.sort((a, b) => a.on - b.on || a.line - b.line);
}

const NAMES = ["S", "A", "T", "B"];
const PC = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
export const pitchName = (m: number) => `${PC[m % 12]}${Math.floor(m / 12) - 1}`;
export function midiOfSpelled(p: string): number {
  const m = /^([A-G])(#{1,2}|b{1,2}|)(-?\d+)$/.exec(p);
  if (!m) throw new Error(`pitch? ${p}`);
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1] as "C"];
  const alt = m[2].startsWith("#") ? m[2].length : -m[2].length;
  return (Number(m[3]) + 1) * 12 + base + alt;
}
const fmt = (h: Hit, names: string[]) =>
  `${h.bar}+${h.beat} ${names[h.line] ?? h.line} S${h.theme}${h.head ? "" : " (tail; head rewritten)"}${h.inverted ? " inv" : ""} from ${pitchName(h.start)}${h.cost ? ` (cost ${h.cost})` : ""}`;

export function calibrate(quiet = false) {
  const p = load("pieces.json", "bwv1080-14");
  const lines = p.voices.map((v) => v.map((n) => [n[0], n[1], n[2]] as Note));
  const hits = findEntries(lines, p.bars, p.tpq);
  const table = p.entries.map((e) => ({ line: e.voice, theme: e.theme ?? 1, inverted: !!e.inverted, on: e.notes[0][0], bar: e.bar }));
  const near = (a: { line: number; theme: number; inverted: boolean; on: number }, b: typeof a) =>
    a.line === b.line && a.theme === b.theme && a.inverted === b.inverted && Math.abs(a.on - b.on) <= p.tpq * 2;
  const missed = table.filter((t) => !hits.some((h) => near(h, t)));
  const extra = hits.filter((h) => !table.some((t) => near(h, t)));
  if (quiet) return { missed, extra };
  console.log(`table ${table.length}, found ${hits.length}; missed ${missed.length}, extra ${extra.length}`);
  for (const m of missed) console.log(`  missed: bar ${m.bar} ${NAMES[m.line]} S${m.theme}${m.inverted ? " inv" : ""}`);
  for (const h of extra) console.log(`  extra: ${fmt(h, NAMES)}`);
  return { missed, extra };
}

async function fromXml(path: string, fromBar: number, json: boolean) {
  const { readMusicXml } = await import("../touch/musicxml.ts");
  const s = readMusicXml(path);
  const tpq = 1920; // TPQ of src/wtc/kern.ts, the reader's unit
  const keyed = new Map<string, Note[]>();
  for (const part of s.parts) for (const [on, dur, pitch, staff, voice] of part.notes) {
    const k = `${part.name}|${staff}|${voice}`;
    (keyed.get(k) ?? keyed.set(k, []).get(k)!).push([on, dur, midiOfSpelled(pitch)]);
  }
  const names = [...keyed.keys()];
  const lines = [...keyed.values()];
  const hits = findEntries(lines, s.bars, tpq).filter((h) => h.bar >= fromBar);
  if (json) console.log(JSON.stringify({ lines: names, hits: hits.map((h) => ({ ...h, line: names[h.line], start: pitchName(h.start) })) }, null, 1));
  else {
    console.log(`lines: ${names.map((n, i) => `${i}=${n} (${lines[i].length} notes)`).join(", ")}; bars ${s.bars.length}`);
    for (const h of hits) console.log(fmt(h, names));
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [a, b, c] = process.argv.slice(2);
  if (a === "fragment") calibrate();
  else if (a) await fromXml(a, Number(b ?? 1), [b, c].includes("--json"));
  else console.log("usage: entries.ts fragment | <file.mxl> [fromBar] [--json]");
}
