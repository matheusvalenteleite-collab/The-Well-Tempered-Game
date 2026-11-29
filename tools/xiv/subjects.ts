/**
 * XIV C1 (COMBINE-DESIGN §1): the subjects of Contrapunctus 14, read from the notes, never typed.
 *
 * Each form is a statement read from the game's extraction (data/touch/pieces.json, `bwv1080-14`; the main theme from
 * data/touch/more-bach.json, Contrapuncti 1 and 5), by voice, onset and number of notes, spelled with the piece's
 * own spelling table. Times are in quarters from the form's first note. A form keeps its metric phase: `phase` is its
 * first note's place in the half-note pulse (0 on a half-note beat, 1 a quarter after), which the search preserves.
 *
 * The forms are those the fragment's entries use (X11: inversion only as the fragment uses it):
 *   S1: the subject on D (b. 1 bass), the tonal answer on A (b. 6 tenor), the real fifth on A (as 157 T: the
 *       subject transposed a fifth, i.e. "at the twelfth" against the others), on F (b. 169 soprano) and on G
 *       (b. 182 alto), the two other levels Bach combines it at, inverted on A (b. 30 alto) and
 *       inverted on D (b. 55 tenor);
 *   S2: on F (b. 114 alto) and on C (b. 121 soprano), 42 notes, 114:2 to its arrival on 120:1 (F1, X8); and on the
 *       two other levels Bach combines it at, A (b. 167 tenor, under S1) and B flat (b. 180 bass, under S1);
 *   S3: on B flat (b. 193 tenor) and on F (b. 195 alto), 10 notes, 193:3 to its arrival on 197:1;
 *   S4, the Art of Fugue's main theme (X9: the working fourth subject):
 *       M12, the 12-note theme in Contrapunctus 1's rhythm: on D (Cp 1 b. 1 alto), its tonal answer on A (b. 5 soprano);
 *       M14, the 14-note form (Contrapunctus 5, b. 4 bass, on D) and the same a fifth higher (derived, real);
 *       M12syn, Nottebohm's syncopated theme (second-hand, data/xiv/nottebohm.json N1): M12 delayed by an eighth from
 *       its C sharp (the D before it held an eighth longer), on D and on A.
 * S3's inverted head (213 A, 222 B) keeps six notes only and is left out of the combinations.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { WtcNote } from "../../src/wtc/fugues.ts";

export interface Form {
  name: string;
  subject: 1 | 2 | 3 | 4;
  /** The form's level, for the predictions: D-level ("octave") or A-level ("twelfth") for S1; the theme's variant for S4. */
  level: string;
  inverted: boolean;
  phase: 0 | 1;
  notes: WtcNote[];
  source: string;
}

interface Piece {
  id: string;
  voices: [number, number, number, number][][];
  spell: Record<string, string>;
}
const TPQ = 1920;
const load = (file: string, id: string): Piece => {
  const all = JSON.parse(readFileSync(fileURLToPath(new URL(`../../data/touch/${file}`, import.meta.url)), "utf8")) as Piece[];
  const p = all.find((x) => x.id === id);
  if (!p) throw new Error(`${id} not in ${file}`);
  return p;
};

/** `count` notes of a voice from onset `on` (quarters). */
export function readNotes(p: Piece, voice: number, on: number, count: number): WtcNote[] {
  const ns = p.voices[voice].filter((n) => n[0] >= on * TPQ - 1).sort((a, b) => a[0] - b[0]).slice(0, count);
  if (ns.length < count || Math.abs(ns[0][0] / TPQ - on) > 1e-6) throw new Error(`no statement at ${on} in voice ${voice}`);
  return ns.map((n) => ({ pitch: p.spell[String(n[2])].trim(), at: n[0] / TPQ - on, dur: n[1] / TPQ }));
}

const LETTERS = "CDEFGAB";
const NAT = [0, 2, 4, 5, 7, 9, 11];
/** A spelled pitch moved by `steps` letters and `semis` semitones (a real transposition, spelled). */
export function transposeSpelled(p: string, steps: number, semis: number): string {
  const m = /^([A-G])(#{1,2}|b{1,2})?(-?\d+)$/.exec(p);
  if (!m) throw new Error(`pitch? ${p}`);
  const l = LETTERS.indexOf(m[1]);
  const alt = !m[2] ? 0 : m[2][0] === "#" ? m[2].length : -m[2].length;
  const midi = (Number(m[3]) + 1) * 12 + NAT[l] + alt + semis;
  const nl = l + steps;
  const letter = ((nl % 7) + 7) % 7;
  const oct = Number(m[3]) + Math.floor(nl / 7);
  const a = midi - ((oct + 1) * 12 + NAT[letter]);
  if (Math.abs(a) > 2) throw new Error(`cannot spell ${p} + ${steps}/${semis}`);
  return `${LETTERS[letter]}${a > 0 ? "#".repeat(a) : "b".repeat(-a)}${oct}`;
}
export const shiftOctaves = (ns: WtcNote[], k: number): WtcNote[] => (k === 0 ? ns : ns.map((n) => ({ ...n, pitch: transposeSpelled(n.pitch, 7 * k, 12 * k) })));
const upFifth = (ns: WtcNote[]) => ns.map((n) => ({ ...n, pitch: transposeSpelled(n.pitch, 4, 7) }));
/** The last note held two quarters at most (a subject's arrival, not what follows it). */
const capLast = (ns: WtcNote[]) => ns.map((n, i) => (i === ns.length - 1 ? { ...n, dur: Math.min(n.dur, 2) } : n));
/** Nottebohm's syncopation, as Büsing and Daniel report it: from the C sharp (5th note) on, an eighth later. */
const syncopate = (ns: WtcNote[]) => ns.map((n, i) => (i < 3 ? n : i === 3 ? { ...n, dur: n.dur + 0.5 } : { ...n, at: n.at + 0.5 }));

let cache: Form[] | null = null;
export function forms(): Form[] {
  if (cache) return cache;
  const f = load("pieces.json", "bwv1080-14");
  const c1 = load("more-bach.json", "bwv1080-01");
  const c5 = load("more-bach.json", "bwv1080-05");
  const bar = (b: number, beat: number) => (b - 1) * 4 + (beat - 1);
  const s1 = capLast(readNotes(f, 3, bar(1, 3), 7));
  const m12 = capLast(readNotes(c1, 1, 0, 12));
  const m12a = capLast(readNotes(c1, 0, 16, 12));
  const m14 = capLast(readNotes(c5, 3, 12, 14));
  const out: Form[] = [
    { name: "S1 on D", subject: 1, level: "octave", inverted: false, phase: 0, notes: s1, source: "1:3 B" },
    { name: "S1 answer on A", subject: 1, level: "twelfth", inverted: false, phase: 0, notes: capLast(readNotes(f, 2, bar(6, 3), 7)), source: "6:3 T" },
    { name: "S1 real on A", subject: 1, level: "twelfth", inverted: false, phase: 0, notes: upFifth(s1), source: "1:3 B a fifth higher (as 157 T)" },
    { name: "S1 on F", subject: 1, level: "", inverted: false, phase: 0, notes: capLast(readNotes(f, 0, bar(169, 3), 7)), source: "169:3 S" },
    { name: "S1 on G", subject: 1, level: "", inverted: false, phase: 0, notes: capLast(readNotes(f, 1, bar(182, 3), 7)), source: "182:3 A" },
    { name: "S1 inv on A", subject: 1, level: "octave", inverted: true, phase: 0, notes: capLast(readNotes(f, 1, bar(30, 3), 7)), source: "30:3 A" },
    { name: "S1 inv on D", subject: 1, level: "twelfth", inverted: true, phase: 0, notes: capLast(readNotes(f, 2, bar(55, 3), 7)), source: "55:3 T" },
    { name: "S2 on F", subject: 2, level: "", inverted: false, phase: 1, notes: capLast(readNotes(f, 1, bar(114, 2), 42)), source: "114:2 A" },
    { name: "S2 on C", subject: 2, level: "", inverted: false, phase: 1, notes: capLast(readNotes(f, 0, bar(121, 2), 42)), source: "121:2 S" },
    { name: "S2 on A", subject: 2, level: "", inverted: false, phase: 1, notes: capLast(readNotes(f, 2, bar(167, 2), 42)), source: "167:2 T" },
    { name: "S2 on Bb", subject: 2, level: "", inverted: false, phase: 1, notes: capLast(readNotes(f, 3, bar(180, 2), 42)), source: "180:2 B" },
    { name: "S3 on Bb", subject: 3, level: "", inverted: false, phase: 0, notes: capLast(readNotes(f, 2, bar(193, 3), 10)), source: "193:3 T" },
    { name: "S3 on F", subject: 3, level: "", inverted: false, phase: 0, notes: capLast(readNotes(f, 1, bar(195, 3), 10)), source: "195:3 A" },
    { name: "M12 on D", subject: 4, level: "M12", inverted: false, phase: 0, notes: m12, source: "Cp 1, 1:1 A" },
    { name: "M12 answer on A", subject: 4, level: "M12", inverted: false, phase: 0, notes: m12a, source: "Cp 1, 5:1 S" },
    { name: "M14 on D", subject: 4, level: "M14", inverted: false, phase: 0, notes: m14, source: "Cp 5, 4:1 B" },
    { name: "M14 on A", subject: 4, level: "M14", inverted: false, phase: 0, notes: upFifth(m14), source: "Cp 5, 4:1 B a fifth higher (derived)" },
    { name: "M12syn on D", subject: 4, level: "M12syn", inverted: false, phase: 0, notes: syncopate(m12), source: "Cp 1, 1:1 A, syncopated after Nottebohm (second-hand)" },
    { name: "M12syn answer on A", subject: 4, level: "M12syn", inverted: false, phase: 0, notes: syncopate(m12a), source: "Cp 1, 5:1 S, syncopated (derived)" },
  ];
  cache = out;
  return out;
}

export const formLength = (ns: WtcNote[]) => ns[ns.length - 1].at + ns[ns.length - 1].dur;
