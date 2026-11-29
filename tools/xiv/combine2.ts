/**
 * XIV C2: the second combination search (docs/xiv/COMBINATIONS-2.md), modelled on the completers (Nottebohm's
 * Example 1, Riemann 255-279, Göncz): **the main theme enters first, on a bar line; S2 a beat (or a beat and a half
 * bar) later; S1 and S3 at Bach's own distances from S2** (read from the fragment's 233-235: data/xiv/fragment.json).
 * C1's rule that all four sound together for three bars is dropped. No subject is altered in any note.
 *
 * What is generated (every combination of):
 *   - three pitch levels (`LEVELS`): Bach's own at 233 ("d": theme on D, S2 on F, S1 on D, S3 on B flat), the dominant
 *     level ("a": theme on A, S2 on C, S1 on A, S3 on F: Riemann 261's) and the subdominant ("g": theme on G, S2 on B
 *     flat, S1 on G, S3 on E flat: Riemann 269's). Bach's own statements at the level where he wrote one, otherwise a
 *     real transposition (marked "derived");
 *   - S1 at the octave (its first note the theme's) or at the twelfth (a fifth higher: Daniel's, Riemann 269's);
 *   - the theme in its 12-note form (Contrapunctus 1), its 14-note form (Contrapunctus 5), and both augmented (every
 *     value doubled); at the a level also the tonal answer of Contrapunctus 1 (Riemann 261's form);
 *   - S2 one quarter after the theme (233:2 against 233:1, as Nottebohm, Riemann and Göncz) or three (beat 4: S2 keeps
 *     its own metric place, on the second or fourth quarter, as Bach always writes it);
 *   - every assignment of the four subjects to S A T B, and every octave that keeps each line inside that voice's
 *     compass in bars 1-239 (combine.ts RANGE).
 *
 * The judge, two halves:
 *   (a) counterpoint, C1's judge unchanged (combine.ts judgeSet: the two-voice judge both ways with Bach's licences,
 *       the four-voice relaxations, outer-voice parallels double), plus voice crossings (quarters during which a voice
 *       sounds below the voice assigned under it);
 *   (b) harmony, on the half-note beats where three or more lines sound: complete chords (`triads`), a bass that works
 *       as a bass (`bass`: the lowest note the root 1, the third 0.8, a seventh 0.4, the fifth 0.5 if prepared, 0 if
 *       an unprepared 6/4 or no chord), and closeness to Bach's own texture at 233:2-239:1, all four voices
 *       (`closeness`: the sonority kinds on strong beats, the intervals over the bass, the dissonance rate on strong
 *       and on weak beats).
 *   score = 15·triads + 30·bass + 30·closeness − 10·(C1 errors, outer parallels double) − 2·licences
 *           − 0.25·(quarters crossed)
 *   (the unprepared 6/4 is already a zero in `bass`; triads weigh half because Bach's own texture at 233-239 has a
 *   complete chord on only 4 of its 10 strong beats; crossings weigh little because Bach and Riemann cross voices.
 *   Calibration and the weights tried: COMBINATIONS-2.md.)
 *
 * usage: node tools/xiv/combine2.ts [--json]      (--json writes data/xiv/combinations2.json)
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parsePitch } from "../../src/music/pitch.ts";
import type { WtcNote } from "../../src/wtc/fugues.ts";
import { forms, transposeSpelled, type Form } from "./subjects.ts";
import { judgePair, judgeSet, RANGE, q, where, type Fault } from "./combine.ts";

const EPS = 1e-6;
const root = (p: string) => fileURLToPath(new URL(`../../${p}`, import.meta.url));
const midiCache = new Map<string, number>();
const midi = (p: string) => { let m = midiCache.get(p); if (m === undefined) { m = parsePitch(p).midi; midiCache.set(p, m); } return m; };
export const VN = ["S", "A", "T", "B"] as const;
export type Subj = "M" | "S1" | "S2" | "S3";

// ---------------------------------------------------------------- the frame, read from the fragment

/** Bach's distances at 233-235, in quarters from S2's first note (fragment.json's statements: S2 233:2 A, S1 234:3 B,
 * S3 235:3 T). */
export function bachDistances(): { S1: number; S3: number; s2At: number } {
  const fr = JSON.parse(readFileSync(root("data/xiv/fragment.json"), "utf8")) as { statements: { subject: number; inverted: boolean; from: string }[] };
  const at = (s: string) => { const [b, beat] = s.split(":").map(Number); return q(b, beat); };
  const st = (n: number) => fr.statements.find((x) => x.subject === n && !x.inverted && at(x.from) >= q(233, 1) && at(x.from) < q(236, 1));
  const s2 = st(2), s1 = st(1), s3 = st(3);
  if (!s2 || !s1 || !s3) throw new Error("the triple at 233-235 is not in fragment.json");
  return { S1: at(s1.from) - at(s2.from), S3: at(s3.from) - at(s2.from), s2At: at(s2.from) };
}
/** S2's distance after the theme, in quarters. */
export const S2_AFTER = [1, 3];

// ---------------------------------------------------------------- the forms and levels

const byName = (n: string) => { const f = forms().find((x) => x.name === n); if (!f) throw new Error(`no form ${n}`); return f; };
const moved = (f: Form, steps: number, semis: number, name: string): Form => ({ ...f, name, notes: f.notes.map((n) => ({ ...n, pitch: transposeSpelled(n.pitch, steps, semis) })), source: `${f.source}, moved (derived)` });
const FOURTH: [number, number] = [3, 5], FIFTH: [number, number] = [4, 7];
/** The theme augmented: every value doubled (Nottebohm p. 7: Bach "would probably have used" it). */
export const augmented = (f: Form): Form => ({ ...f, name: f.name.replace(/^M(12|14)/, "M$1aug"), level: `${f.level}aug`, notes: f.notes.map((n) => ({ ...n, at: n.at * 2, dur: n.dur * 2 })), source: `${f.source}, augmented` });

export interface Level { key: "d" | "a" | "g"; what: string; s2: Form; s3: Form; s1: { form: Form; at: "octave" | "twelfth" }[]; themes: Form[] }
let levels: Level[] | null = null;
export function LEVELS(): Level[] {
  if (levels) return levels;
  const plusAug = (fs: Form[]) => [...fs, ...fs.map(augmented)];
  const m12 = byName("M12 on D"), m14 = byName("M14 on D"), s1real = byName("S1 real on A");
  levels = [
    { key: "d", what: "Bach's level at 233 (tonic): theme on D, S2 on F, S1 on D, S3 on B flat",
      s2: byName("S2 on F"), s3: byName("S3 on Bb"),
      s1: [{ form: byName("S1 on D"), at: "octave" }, { form: byName("S1 answer on A"), at: "twelfth" }, { form: s1real, at: "twelfth" }],
      themes: plusAug([m12, m14]) },
    { key: "a", what: "the dominant level (Riemann 261): theme on A, S2 on C, S1 on A, S3 on F",
      s2: byName("S2 on C"), s3: byName("S3 on F"),
      s1: [{ form: byName("S1 answer on A"), at: "octave" }, { form: s1real, at: "octave" }, { form: moved(s1real, ...FIFTH, "S1 real on E"), at: "twelfth" }],
      themes: plusAug([byName("M12 answer on A"), moved(m12, ...FIFTH, "M12 real on A"), byName("M14 on A")]) },
    { key: "g", what: "the subdominant level (Riemann 269): theme on G, S2 on B flat, S1 on G, S3 on E flat",
      s2: byName("S2 on Bb"), s3: moved(byName("S3 on Bb"), ...FOURTH, "S3 on Eb"),
      s1: [{ form: byName("S1 on G"), at: "octave" }, { form: byName("S1 on D"), at: "twelfth" }],
      themes: plusAug([moved(m12, ...FOURTH, "M12 on G"), moved(m14, ...FOURTH, "M14 on G")]) },
  ];
  return levels;
}
export const allForms = (): Form[] => {
  const m = new Map<string, Form>();
  for (const l of LEVELS()) for (const f of [l.s2, l.s3, ...l.s1.map((x) => x.form), ...l.themes]) m.set(f.name, f);
  return [...m.values()];
};

// ---------------------------------------------------------------- candidates

export interface Part { subj: Subj; form: Form; k: number; on: number; voice: number }
export interface Cand { key: Level["key"]; s1at: "octave" | "twelfth"; theme: string | null; s2after: number; parts: Part[] }
const lo = (f: Form) => Math.min(...f.notes.map((n) => midi(n.pitch)));
const hi = (f: Form) => Math.max(...f.notes.map((n) => midi(n.pitch)));
/** Octaves (k) that keep the form inside voice v's compass. */
export function octavesIn(f: Form, v: number): number[] {
  const out: number[] = [];
  for (let k = -3; k <= 3; k++) if (lo(f) + 12 * k >= RANGE[v][0] && hi(f) + 12 * k <= RANGE[v][1]) out.push(k);
  return out;
}
function perms<T>(xs: T[]): T[][] {
  if (xs.length <= 1) return [xs];
  return xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p]));
}
/** Every voicing of the frame. `triple`: the three subjects alone (S2 at quarter 1, as at 233), for calibration. */
export function generate(opts: { triple?: boolean } = {}): Cand[] {
  const d = bachDistances();
  const out: Cand[] = [];
  for (const L of LEVELS()) for (const s1 of L.s1) for (const th of opts.triple ? [null] : L.themes) for (const s2after of opts.triple ? [1] : S2_AFTER) {
    const subj: { subj: Subj; form: Form; on: number }[] = [
      ...(th ? [{ subj: "M" as Subj, form: th, on: 0 }] : []),
      { subj: "S2", form: L.s2, on: s2after },
      { subj: "S1", form: s1.form, on: s2after + d.S1 },
      { subj: "S3", form: L.s3, on: s2after + d.S3 },
    ];
    const voiceSets = opts.triple ? perms([0, 1, 2, 3]).map((p) => p.slice(0, 3)).filter((p, i, a) => a.findIndex((x) => x.join() === p.join()) === i) : perms([0, 1, 2, 3]);
    for (const vs of voiceSets) {
      const ks = subj.map((s, i) => octavesIn(s.form, vs[i]));
      if (ks.some((x) => !x.length)) continue;
      const rec = (i: number, acc: number[]) => {
        if (i === subj.length) { out.push({ key: L.key, s1at: s1.at, theme: th?.name ?? null, s2after, parts: subj.map((s, j) => ({ ...s, k: acc[j], voice: vs[j] })) }); return; }
        for (const k of ks[i]) rec(i + 1, [...acc, k]);
      };
      rec(0, []);
    }
  }
  return out;
}

export const partNotes = (p: Part): WtcNote[] => p.form.notes.map((n) => ({ pitch: p.k ? transposeSpelled(n.pitch, 7 * p.k, 12 * p.k) : n.pitch, at: n.at + p.on, dur: n.dur }));

// ---------------------------------------------------------------- harmony

const TEMPL = [
  { name: "", iv: [0, 4, 7], seventh: false }, { name: "m", iv: [0, 3, 7], seventh: false }, { name: "o", iv: [0, 3, 6], seventh: false },
  { name: "7", iv: [0, 4, 7, 10], seventh: true }, { name: "m7", iv: [0, 3, 7, 10], seventh: true }, { name: "maj7", iv: [0, 4, 7, 11], seventh: true },
  { name: "ø7", iv: [0, 3, 6, 10], seventh: true }, { name: "o7", iv: [0, 3, 6, 9], seventh: true },
];
const PC = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"];
export interface Chord { kind: "chord" | "nonchord"; root?: string; name?: string; seventh?: boolean; complete?: boolean; role?: 0 | 1 | 2 | 3 }
/** The sonority of some sounding notes (MIDI) read as a chord: triads first, then sevenths; among readings, the one
 * that makes the lowest note the root, then the third, then the seventh, then the fifth. */
export function analyse(ps: number[]): Chord {
  const bass = Math.min(...ps), pcs = [...new Set(ps.map((p) => p % 12))];
  let best: Chord | null = null, bestRank = -1;
  for (let r = 0; r < 12; r++) for (const T of TEMPL) {
    const rel = pcs.map((p) => (p - r + 12) % 12);
    if (!rel.every((x) => T.iv.includes(x))) continue;
    const role = T.iv.indexOf((bass % 12 - r + 12) % 12) as 0 | 1 | 2 | 3;
    const present = T.iv.map((x) => rel.includes(x));
    const complete = T.seventh ? present[0] && present[1] && present[3] : present.every(Boolean);
    const rank = (T.seventh ? 0 : 1000) + (complete ? 100 : 0) + [30, 20, 5, 10][role];
    if (rank > bestRank) { bestRank = rank; best = { kind: "chord", root: PC[r], name: T.name, seventh: T.seventh, complete, role }; }
  }
  return best ?? { kind: "nonchord" };
}
const DISS = new Set([1, 2, 6, 10, 11]);
/** A dissonant moment: a second, seventh or tritone between any two notes, or a fourth over the lowest. */
export const dissonant = (ps: number[]) => {
  const b = Math.min(...ps);
  for (let i = 0; i < ps.length; i++) {
    if (ps[i] > b && (ps[i] - b) % 12 === 5) return true;
    for (let j = i + 1; j < ps.length; j++) if (DISS.has(Math.abs(ps[i] - ps[j]) % 12)) return true;
  }
  return false;
};
export const SONORITIES = ["root", "six", "sixfour", "seventh", "incomplete", "nonchord"] as const;
const sonority = (c: Chord): (typeof SONORITIES)[number] => (c.kind === "nonchord" ? "nonchord" : c.seventh ? "seventh" : !c.complete ? "incomplete" : c.role === 0 ? "root" : c.role === 1 ? "six" : "sixfour");

export interface Stats { sonority: Record<string, number>; overBass: number[]; dissStrong: number; dissWeak: number; strong: number; weak: number }
const soundingAt = (ns: WtcNote[], t: number) => ns.find((n) => n.at <= t + EPS && t < n.at + n.dur - EPS);
/** The texture's statistics: every quarter in [from, to) where three or more lines sound; strong = the half-note beats. */
export function stats(lines: WtcNote[][], from: number, to: number): Stats {
  const son: Record<string, number> = Object.fromEntries(SONORITIES.map((s) => [s, 0]));
  const ob = new Array(12).fill(0);
  let ds = 0, dw = 0, ns_ = 0, nw = 0, nob = 0;
  for (let t = Math.ceil(from - EPS); t < to - EPS; t++) {
    const ps = lines.map((l) => soundingAt(l, t)).filter((n): n is WtcNote => !!n).map((n) => midi(n.pitch));
    if (ps.length < 3) continue;
    const strong = t % 2 === 0;
    const b = Math.min(...ps);
    for (const p of ps) if (p !== b || ps.filter((x) => x === b).length > 1) { ob[(p - b) % 12]++; nob++; }
    if (strong) { ns_++; son[sonority(analyse(ps))]++; if (dissonant(ps)) ds++; }
    else { nw++; if (dissonant(ps)) dw++; }
  }
  for (const s of SONORITIES) son[s] = ns_ ? son[s] / ns_ : 0;
  return { sonority: son, overBass: ob.map((x) => (nob ? x / nob : 0)), dissStrong: ns_ ? ds / ns_ : 0, dissWeak: nw ? dw / nw : 0, strong: ns_, weak: nw };
}
const tv = (a: number[], b: number[]) => a.reduce((s, x, i) => s + Math.abs(x - b[i]), 0) / 2;
export function closeness(s: Stats, t: Stats): number {
  return 1 - (tv(SONORITIES.map((k) => s.sonority[k]), SONORITIES.map((k) => t.sonority[k])) + tv(s.overBass, t.overBass) + Math.abs(s.dissStrong - t.dissStrong) + Math.abs(s.dissWeak - t.dissWeak)) / 4;
}

interface Piece { id: string; voices: [number, number, number, number][][]; spell: Record<string, string> }
let frag: WtcNote[][] | null = null;
/** The fragment's four voices (S A T B), spelled. */
export function fragmentLines(): WtcNote[][] {
  if (frag) return frag;
  const p = (JSON.parse(readFileSync(root("data/touch/pieces.json"), "utf8")) as Piece[]).find((x) => x.id === "bwv1080-14")!;
  frag = p.voices.map((v) => v.map((n) => ({ pitch: p.spell[String(n[2])].trim(), at: n[0] / 1920, dur: n[1] / 1920 })));
  return frag;
}
let target: Stats | null = null;
/** Bach's own texture at the triple, all four voices, 233:2 to 239:1: what `closeness` measures against. */
export function bachTarget(): Stats {
  target ??= stats(fragmentLines(), q(233, 2), q(239, 1) + 1);
  return target;
}

// ---------------------------------------------------------------- the judge

export const WEIGHTS = { triads: 15, bass: 30, closeness: 30, errors: 10, licences: 2, bassFourths: 0, crossed: 0.25 };
export interface Verdict {
  score: number;
  harmony: number;
  errors: number; c1score: number; licences: number; bassFourths: number; noChord: number; crossed: number;
  triads: number; bass: number; closeness: number; strongBeats: number; sixFours: number;
  tier: string;
  faults: string[];
}
const pairCache = new Map<string, Fault[]>();
const keyOf = (a: { name: string; k: number; on: number }, b: { name: string; k: number; on: number }) => `${a.name}|${b.name}|${b.k - a.k}|${a.on}|${b.on}`;

/** Judge lines given top to bottom (S A T B order, empty voices left out), each with its form's identity for the cache. */
export function judgeLines(lines: WtcNote[][], ids?: { name: string; k: number; on: number }[]): Verdict {
  const shift = Math.max(0, Math.ceil(-Math.min(...lines.map((l) => l[0].at)) / 4) * 4);
  const L = shift ? lines.map((l) => l.map((n) => ({ ...n, at: n.at + shift }))) : lines;
  const j = judgeSet(L, ids ? (a, b) => {
    const key = keyOf(ids[a], ids[b]);
    let r = pairCache.get(key);
    if (!r) { r = judgePair(L[a], L[b]); pairCache.set(key, r); }
    return r;
  } : undefined);
  // Crossings: a line sounding below the line given under it.
  let crossed = 0;
  const end = Math.max(...L.map((l) => l[l.length - 1].at + l[l.length - 1].dur));
  for (let t = 0; t < end - EPS; t += 0.25) {
    const ps = L.map((l) => soundingAt(l, t));
    for (let a = 0; a < ps.length; a++) for (let b = a + 1; b < ps.length; b++) if (ps[a] && ps[b] && midi(ps[a]!.pitch) < midi(ps[b]!.pitch)) crossed += 0.25;
  }
  // Harmony on the half-note beats with three or more lines.
  let n = 0, tri = 0, bass = 0, six4 = 0;
  const bf = new Set(j.bassFourths);
  for (let t = 0; t < end - EPS; t += 2) {
    const ps = L.map((l) => soundingAt(l, t)).filter((x): x is WtcNote => !!x).map((x) => midi(x.pitch));
    if (ps.length < 3) continue;
    n++;
    const c = analyse(ps);
    if (c.kind === "nonchord") continue;
    if (c.complete) tri++;
    if (c.role === 2 && !c.seventh) six4++;
    bass += c.role === 0 ? 1 : c.role === 1 ? 0.8 : c.role === 3 ? 0.4 : bf.has(t) ? 0 : 0.5;
  }
  const st = stats(L, 0, end);
  const triads = n ? tri / n : 0, bassF = n ? bass / n : 0, close = closeness(st, bachTarget());
  const W = WEIGHTS;
  const harmony = W.triads * triads + W.bass * bassF + W.closeness * close;
  const score = harmony - W.errors * j.score - W.licences * j.licences - W.bassFourths * j.bassFourths.length - W.crossed * crossed;
  const tier = j.errors ? "fails" : j.licences ? "passes" : j.bassFourths.length ? "clean" : "clean, no 6/4";
  return {
    score: +score.toFixed(3), harmony: +harmony.toFixed(3),
    errors: j.errors, c1score: j.score, licences: j.licences, bassFourths: j.bassFourths.length, noChord: j.noChord.length, crossed,
    triads: +triads.toFixed(3), bass: +bassF.toFixed(3), closeness: +close.toFixed(3), strongBeats: n, sixFours: six4, tier,
    faults: j.faults.filter((f) => f.kind !== "forgiven").map((f) => `${f.kind} ${f.rule} ${f.interval} at ${where(ZERO + f.at - shift)}`),
  };
}

/** A candidate's lines, top to bottom. */
export const linesOf = (c: Cand) => [...c.parts].sort((a, b) => a.voice - b.voice);
export const judge = (c: Cand): Verdict => {
  const ps = linesOf(c);
  return judgeLines(ps.map(partNotes), ps.map((p) => ({ name: p.form.name, k: p.k, on: p.on })));
};

// ---------------------------------------------------------------- describing a candidate

export const orderOf = (c: Cand) => linesOf(c).map((p) => p.subj).join("/");
export const themeKind = (c: Cand) => (c.theme ? c.theme.split(" ")[0] : "-");
/** Bars, placed so that the theme enters at 233:1 (S2 then at 233:2 or 233:4). */
export const ZERO = q(233, 1);
export function describe(c: Cand) {
  return {
    order: orderOf(c),
    key: c.key, s1: c.s1at, theme: c.theme, s2after: c.s2after,
    parts: linesOf(c).map((p) => ({ voice: VN[p.voice], subject: p.subj, form: p.form.name, k: p.k, on: p.on, at: where(ZERO + p.on), first: partNotes(p)[0].pitch })),
  };
}
export const idOf = (c: Cand) => `${c.key}|${c.s1at}|${c.theme}|${c.s2after}|${linesOf(c).map((p) => `${VN[p.voice]}:${p.form.name}:${p.k}`).join(",")}`;

// ---------------------------------------------------------------- calibration pieces

/** Find a generated candidate by its layout: voice -> [form name, octave]. */
const layout = (key: Level["key"], theme: string | null, s2after: number, v: Record<string, [string, number]>) => (c: Cand) =>
  c.key === key && c.theme === theme && c.s2after === s2after && c.parts.every((p) => v[VN[p.voice]] && v[VN[p.voice]][0] === p.form.name && v[VN[p.voice]][1] === p.k) && Object.keys(v).length === c.parts.length;

/** The calibration pieces inside the frame, as the search generates them (Bach's subjects unaltered). */
export const CALIBRATION = [
  { id: "N1", what: "Nottebohm's Example 1 (nottebohm.json N1): S2 S (Bach's alto +8ve), M12 A from 233:1, S3 T, S1 B", match: layout("d", "M12 on D", 1, { S: ["S2 on F", 1], A: ["M12 on D", 0], T: ["S3 on Bb", 0], B: ["S1 on D", 0] }) },
  { id: "R255", what: "Riemann 255 (= Nottebohm's N0): M12 S on D5, S2 A, S3 T, S1 B; Bach's S2 in place of Riemann's rewritten head", match: layout("d", "M12 on D", 1, { S: ["M12 on D", 1], A: ["S2 on F", 0], T: ["S3 on Bb", 0], B: ["S1 on D", 0] }) },
  { id: "R269", what: "Riemann 269, G minor: S3 S on E flat 4, S1 A on D4 (the twelfth), S2 T on B flat 3, M12 B on G2; Bach's S2 and S3", match: layout("g", "M12 on G", 1, { S: ["S3 on Eb", 0], A: ["S1 on D", 1], T: ["S2 on Bb", 1], B: ["M12 on G", -2] }) },
  { id: "R279", what: "Riemann 279: S3 S on B flat 4, S1 A on D4, M12 T on D4, S2 B on F3; Bach's S2", match: layout("d", "M12 on D", 1, { S: ["S3 on Bb", 1], A: ["S1 on D", 1], T: ["M12 on D", 0], B: ["S2 on F", -1] }) },
];
/** Riemann 261 is outside the frame (the theme on beat 2, with S2): judged by the same score, ranked against the field. */
export function riemann261(): Cand {
  const L = LEVELS().find((x) => x.key === "a")!;
  const th = L.themes.find((f) => f.name === "M12 answer on A")!;
  const d = bachDistances();
  return { key: "a", s1at: "octave", theme: th.name, s2after: 0, parts: [
    { subj: "M", form: th, k: -1, on: 1, voice: 2 },
    { subj: "S2", form: L.s2, k: 0, on: 1, voice: 0 },
    { subj: "S1", form: byName("S1 real on A"), k: 0, on: 1 + d.S1, voice: 1 },
    { subj: "S3", form: L.s3, k: -1, on: 1 + d.S3, voice: 3 },
  ] };
}
export const isBachTriple = layout("d", null, 1, { A: ["S2 on F", 0], T: ["S3 on Bb", 0], B: ["S1 on D", 0] });

// ---------------------------------------------------------------- the run

/** Octave moves from the forms as read (a tie-break: prefer the voicing nearest the written registers). */
const spread = (c: Cand) => c.parts.reduce((t, p) => t + Math.abs(p.k), 0);
export interface Ranked { rank: number; id: string; verdict: Verdict; cand: Cand }
export function rankAll(cs: Cand[]): Ranked[] {
  return cs.map((cand) => ({ cand, verdict: judge(cand), id: idOf(cand), rank: 0 }))
    .sort((a, b) => b.verdict.score - a.verdict.score || spread(a.cand) - spread(b.cand) || a.id.localeCompare(b.id))
    .map((r, i, all) => ({ ...r, rank: i && all[i - 1].verdict.score - r.verdict.score < 1e-9 ? -1 : i + 1 }))
    .map((r, i, all) => { if (r.rank === -1) { let j = i; while (all[j].rank === -1) j--; r.rank = all[j].rank; } return r; });
}
/** Ranks by other measures, for the calibration: the score without closeness (is the calibration circular?) and the
 * harmony half alone. */
const MEASURES = {
  score: (v: Verdict) => v.score,
  withoutCloseness: (v: Verdict) => v.score - WEIGHTS.closeness * v.closeness,
  harmonyOnly: (v: Verdict) => v.harmony,
  harmonyWithoutCloseness: (v: Verdict) => v.harmony - WEIGHTS.closeness * v.closeness,
};
const ranksOf = (rs: Ranked[], v: Verdict) => Object.fromEntries(Object.entries(MEASURES).map(([k, f]) => [k, rs.filter((r) => f(r.verdict) > f(v) + 1e-9).length + 1]));
/** The rank a score would take in a ranked field (ties share the better rank). */
export const rankOfScore = (rs: Ranked[], s: number) => rs.filter((r) => r.verdict.score > s + 1e-9).length + 1;

/** Diverse picks, in score order: at most one per (level, S1's level, theme form, subject in the bass), each voice
 * order once (voicings that only permute the upper voices sound alike and score alike). Then an augmented theme and
 * a theme in the bass are added if none is among them (the best of each, whatever its rank: flagged on the page). */
export function diverse(rs: Ranked[], n: number): Ranked[] {
  const bassOf = (r: Ranked) => linesOf(r.cand)[linesOf(r.cand).length - 1].subj;
  const fam = (r: Ranked) => `${r.cand.key}|${r.cand.s1at}|${themeKind(r.cand).replace("aug", "")}|${bassOf(r)}`;
  const want = [(r: Ranked) => themeKind(r.cand).includes("aug"), (r: Ranked) => bassOf(r) === "M"];
  const out: Ranked[] = [];
  const orders = new Set<string>(), fams = new Set<string>();
  const reserve = want.filter((w) => !rs.slice(0, n * 4).some(w)).length;
  for (const r of rs) {
    if (out.length >= n - reserve) break;
    if (fams.has(fam(r)) || orders.has(orderOf(r.cand))) continue;
    out.push(r); fams.add(fam(r)); orders.add(orderOf(r.cand));
  }
  for (const w of want) if (!out.some(w)) { const r = rs.find((x) => w(x) && !orders.has(orderOf(x.cand))) ?? rs.find(w); if (r) { out.push(r); orders.add(orderOf(r.cand)); } }
  return out.sort((a, b) => a.rank - b.rank);
}

export function run() {
  const cands = generate();
  const ranked = rankAll(cands);
  const triples = rankAll(generate({ triple: true }));
  const cal = CALIBRATION.map((c) => {
    const r = ranked.find((x) => c.match(x.cand));
    if (!r) throw new Error(`calibration piece ${c.id} not generated`);
    return { id: c.id, what: c.what, rank: r.rank, of: ranked.length, percentile: +(100 * r.rank / ranked.length).toFixed(1), ranks: ranksOf(ranked, r.verdict), ...describe(r.cand), verdict: r.verdict };
  });
  const r261 = riemann261();
  const v261 = judge(r261);
  const bt = triples.find((x) => isBachTriple(x.cand))!;
  const count = (f: (r: Ranked) => boolean) => ranked.filter(f).length;
  return {
    cands, ranked, triples,
    report: {
      note: "XIV C2 (docs/xiv/COMBINATIONS-2.md), written by tools/xiv/combine2.ts. Every voicing of the frame: the theme first on a bar line (time 0, placed at 233:1), S2 1 or 3 quarters later, S1 and S3 at Bach's distances from S2 (233-235). k: octaves from the form as read. Scores: higher is better (formula in `weights`).",
      frame: { distancesFromS2: bachDistances(), s2AfterTheme: S2_AFTER, levels: LEVELS().map((l) => ({ key: l.key, what: l.what, s2: l.s2.name, s3: l.s3.name, s1: l.s1.map((x) => `${x.form.name} (${x.at})`), themes: l.themes.map((f) => f.name) })) },
      weights: { ...WEIGHTS, formula: "score = 15·triads + 30·bass + 30·closeness − 10·(C1 errors, outer-voice parallels double) − 2·licences − 0.25·(quarters crossed); the unprepared 6/4 counts through bass (0 on that beat). Ranks: 1 + the number of voicings scoring strictly higher (ties share a rank)." },
      bachTarget: bachTarget(),
      counts: {
        voicings: ranked.length,
        tiers: Object.fromEntries(["fails", "passes", "clean", "clean, no 6/4"].map((t) => [t, count((r) => r.verdict.tier === t)])),
        byTheme: Object.fromEntries([...new Set(ranked.map((r) => themeKind(r.cand)))].map((t) => [t, { voicings: count((r) => themeKind(r.cand) === t), inTop100: ranked.slice(0, 100).filter((r) => themeKind(r.cand) === t).length, best: ranked.find((r) => themeKind(r.cand) === t)!.rank }])),
        byLevel: Object.fromEntries(["d", "a", "g"].map((k) => [k, { voicings: count((r) => r.cand.key === k), inTop100: ranked.slice(0, 100).filter((r) => r.cand.key === k).length }])),
        byS2After: Object.fromEntries(S2_AFTER.map((d) => [d, { voicings: count((r) => r.cand.s2after === d), inTop100: ranked.slice(0, 100).filter((r) => r.cand.s2after === d).length }])),
        themeVoiceInTop100: Object.fromEntries(VN.map((v, i) => [v, ranked.slice(0, 100).filter((r) => r.cand.parts.find((p) => p.subj === "M")!.voice === i).length])),
      },
      calibration: {
        inFrame: cal,
        riemann261: { what: "Riemann 261 (outside the frame: the theme, his tonal answer of Contrapunctus 1's form, on beat 2 together with S2): M12 answer T on A3, S2 S on C5, S1 real on A A, S3 B on F3; Bach's S2 and S3", wouldRank: rankOfScore(ranked, v261.score), of: ranked.length, ranks: ranksOf(ranked, v261), ...describe(r261), verdict: v261 },
        bachTriple: { what: "Bach's own triple 233-239 (S2 A, S1 B, S3 T, subjects only), among every triple voicing of the frame (no theme)", rank: bt.rank, of: triples.length, ranks: ranksOf(triples, bt.verdict), verdict: bt.verdict },
      },
      top: ranked.slice(0, 100).map((r) => ({ rank: r.rank, ...describe(r.cand), ...r.verdict })),
      bestPerOrder: Object.values(Object.fromEntries([...ranked].reverse().map((r) => [orderOf(r.cand), r]))).sort((a, b) => a.rank - b.rank).map((r) => ({ rank: r.rank, ...describe(r.cand), score: r.verdict.score, tier: r.verdict.tier })),
      picks: diverse(ranked, 10).map((r) => ({ rank: r.rank, ...describe(r.cand), ...r.verdict })),
      triplesTop: triples.slice(0, 10).map((r) => ({ rank: r.rank, ...describe(r.cand), ...r.verdict })),
    },
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const t0 = Date.now();
  const { report } = run();
  console.log(JSON.stringify({ counts: report.counts, calibration: { inFrame: report.calibration.inFrame.map((c) => [c.id, c.ranks, c.verdict.score, c.verdict.tier]), r261: [report.calibration.riemann261.ranks, report.calibration.riemann261.verdict.score], triple: [report.calibration.bachTriple.ranks, report.calibration.bachTriple.of] } }, null, 1));
  for (const r of report.top.slice(0, 25)) console.log(r.rank, r.score, r.tier, r.order, r.key, r.s1, r.theme, `+${r.s2after}`, `tri ${r.triads} bass ${r.bass} close ${r.closeness} err ${r.c1score} lic ${r.licences} 6/4 ${r.bassFourths} x ${r.crossed}`);
  console.error(`${((Date.now() - t0) / 1000).toFixed(1)} s`);
  if (process.argv.includes("--json")) writeFileSync(root("data/xiv/combinations2.json"), JSON.stringify(report, null, 1) + "\n");
}
