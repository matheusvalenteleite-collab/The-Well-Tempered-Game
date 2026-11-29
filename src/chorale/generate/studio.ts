/**
 * The chorale generator as a studio (the generator page, 29 November 2026): one of ten hymns Bach set,
 * in a key of the player's choosing, written in three stages, each for the whole chorale or for one
 * phrase at a time, each redone at will:
 *
 *   1. plain: the cadence plan, a chord and a bass note under every melody note, the alto and tenor as
 *      lines, in crotchets; the most usual choices of Bach's (the conservative setting);
 *   2. harmony: the chords drawn again from Bach's practice at his rate of licences (daring 1), near the
 *      plain setting's (each chord changed costs NEAR bits), its cadences kept; the inner voices again;
 *   3. figuration: Bach's own figures beat by beat in the alto, tenor and bass (figures.ts).
 *
 * A phrase written again keeps the phrases around it as they are (the searches keep their notes: joint.ts
 * `pin`, the bass line's, voices.ts `pin`). A phrase written again at a stage loses the stages above it.
 * The models never see Bach's settings of the ten hymns (they would give his settings back).
 */
import { BACH, melodyOf, type BachChorale, type Melody } from "./corpus.ts";
import { Daring, LEVELS, type DaringOption } from "./daring.ts";
import { Joint } from "./joint.ts";
import { fixedFromPlan, harmonyLogProb } from "./harmony.ts";
import { phraseEnds } from "./plan.ts";
import { trainModels, type Models, type Setting } from "./index.ts";
import type { Bass } from "./bass.ts";
import { VoiceModel, VOICING, writeVoices } from "./voices.ts";
import { settingSlots } from "./slots.ts";
import { STUDY, signature, type StudyChorale } from "./diminution.ts";
import { FigureModel, figurate, keyNames, keyPcs, studyPairs } from "./figures.ts";
import { chordTones, midiOf, type Key } from "./theory.ts";
import { draw } from "./model.ts";
import type { Note } from "../level6.ts";

export interface Hymn {
  /** The setting of Bach's that gives the melody (its soprano as he wrote it, its metre and phrases). */
  no: number;
  title: string;
  /** A short English gloss of the first line. */
  english: string;
}

/** Ten of the best-known hymns Bach set, all major or minor (no modal tune: the generator is not tested on them). */
export const HYMNS: Hymn[] = [
  { no: 74, title: "O Haupt voll Blut und Wunden", english: "O sacred head, now wounded" },
  { no: 273, title: "Ein feste Burg ist unser Gott", english: "A mighty fortress is our God" },
  { no: 179, title: "Wachet auf, ruft uns die Stimme", english: "Sleepers, wake" },
  { no: 32, title: "Nun danket alle Gott", english: "Now thank we all our God" },
  { no: 263, title: "Jesu, meine Freude", english: "Jesus, my joy" },
  { no: 112, title: "Wer nur den lieben Gott läßt walten", english: "If thou but suffer God to guide thee" },
  { no: 86, title: "Wie schön leuchtet der Morgenstern", english: "How brightly shines the morning star" },
  { no: 46, title: "Vom Himmel hoch, da komm ich her", english: "From heaven above to earth I come" },
  { no: 29, title: "Freu dich sehr, o meine Seele", english: "Rejoice greatly, O my soul" },
  { no: 125, title: "Allein Gott in der Höh sei Ehr", english: "All glory be to God on high" },
];

/** The titles whose settings stay out of the models (the same tune under other texts goes by its tune). */
const TITLES = [/Herzlich tut|O Haupt|Befiehl du/, /feste Burg/, /Wachet auf/, /Nun danket alle/, /Jesu,? meine Freude/, /Wer nur den lieben/, /Morgenstern/, /Vom Himmel hoch/, /Freu dich sehr/, /Allein Gott in der H/];

/** Each chord changed from the plain setting at stage 2 costs this many bits. */
export const NEAR = 1.5;

export interface Studio {
  models: Models;
  vm: VoiceModel;
  fm: FigureModel;
  lex: Daring;
  study: Map<number, StudyChorale>;
  bach: Map<number, BachChorale>;
}

/** The models, trained on every chorale but the ten hymns' settings. */
export function trainStudio(): Studio {
  const study = new Map(STUDY.chorales.map((s) => [s.n, s]));
  const tunes = new Set(HYMNS.map((h) => BACH.find((c) => c.no === h.no)!.tune));
  const out = (c: BachChorale) => tunes.has(c.tune) || TITLES.some((re) => re.test(study.get(c.no)?.title ?? ""));
  const train = BACH.filter((c) => !out(c));
  return { models: trainModels(train), vm: new VoiceModel(train), fm: new FigureModel(studyPairs(train)), lex: new Daring(train), study, bach: new Map(BACH.map((c) => [c.no, c])) };
}

const LETTERS = "CDEFGAB";
const NATURAL = [0, 2, 4, 5, 7, 9, 11];
const pcOfName = (l: string) => (((midiOf(`${l}4`) % 12) + 12) % 12);
const letterOf = (p: string) => p.replace(/-?\d+$/, "");

/** A spelled pitch moved by `steps` letters and `semis` semitones (spelling kept: an interval, not a pitch class). */
export function transpose(p: string, steps: number, semis: number): string {
  const m = /^([A-G])([#b]*)(-?\d+)$/.exec(p);
  if (!m) throw new Error(`pitch ${p}`);
  const l0 = LETTERS.indexOf(m[1]);
  const li = l0 + steps;
  const letter = ((li % 7) + 7) % 7;
  const oct = Number(m[3]) + Math.floor(li / 7);
  const target = midiOf(p) + semis;
  const a = target - (12 * (oct + 1) + NATURAL[letter]);
  return `${LETTERS[letter]}${a > 0 ? "#".repeat(a) : "b".repeat(-a)}${oct}`;
}

/** The interval from one tonic to another, the nearer way (letters, semitones). */
function interval(from: string, to: string): { steps: number; semis: number } {
  let steps = LETTERS.indexOf(to[0]) - LETTERS.indexOf(from[0]);
  let semis = (((pcOfName(to) - pcOfName(from)) % 12) + 12) % 12;
  if (semis > 6) semis -= 12;
  steps = ((steps % 7) + 7) % 7;
  if (semis < 0 && steps > 0) steps -= 7;
  if (semis > 0 && steps === 0) steps = 0;
  if (semis === 6 && steps > 3) steps -= 7;
  return { steps, semis };
}

const MAJORS = ["C", "G", "D", "A", "E", "B", "F", "Bb", "Eb", "Ab", "Db"];
const MINORS = ["A", "E", "B", "F#", "C#", "D", "G", "C", "F", "Bb"];
/** The soprano's compass: a tune moved further is out of a soprano's reach. */
const SOPRANO = [59, 81];

/** The keys a hymn can be set in: its own and those that keep its melody in a soprano's compass. */
export function keysFor(st: Studio, no: number): { tonic: string; mode: "major" | "minor"; own: boolean }[] {
  const c = st.bach.get(no)!;
  const s = st.study.get(no)!;
  const ps = s.voices[0].map((n) => midiOf(n[2] as string));
  const lo = Math.min(...ps),
    hi = Math.max(...ps);
  return (c.mode === "major" ? MAJORS : MINORS)
    .map((tonic) => ({ tonic, mode: c.mode, own: tonic === c.tonic, d: interval(c.tonic, tonic) }))
    .filter((k) => lo + k.d.semis >= SOPRANO[0] && hi + k.d.semis <= SOPRANO[1])
    .sort((a, b) => a.d.semis - b.d.semis)
    .map(({ tonic, mode, own }) => ({ tonic, mode, own }));
}

const thirty = (t: string) => {
  const [a, b] = t.split("/").map(Number);
  return Math.round((32 * a) / (b ?? 1));
};

export interface Phrase {
  /** The melody notes (events) of the phrase: from, to inclusive. */
  from: number;
  to: number;
  /** Its time span in 32nds: [start, end). */
  start: number;
  end: number;
}

/** A hymn in a key: the melody to set, its soprano as Bach wrote it, its phrases. */
export interface Piece {
  no: number;
  title: string;
  bwv: string;
  key: Key;
  sig: number;
  meter: string;
  pickup: number;
  /** In 32nds. */
  length: number;
  melody: Melody;
  /** The melody's events: onset in 32nds, the soprano's note there, a fermata. */
  times: number[];
  soprano: string[];
  ends: boolean[];
  /** Bach's soprano with its own passing notes, in the key. */
  surface: Note[];
  phrases: Phrase[];
}

export function pieceOf(st: Studio, no: number, tonic: string): Piece {
  const c = st.bach.get(no)!;
  const s = st.study.get(no)!;
  const { steps, semis } = interval(c.tonic, tonic);
  const key: Key = { tonic, mode: c.mode };
  const melody = melodyOf(c);
  melody.notes = melody.notes.map((n) => ({ ...n, midi: n.midi === undefined ? undefined : n.midi + semis }));
  const times = c.notes.map((n) => thirty(n.t));
  const soprano = c.notes.map((n) => transpose(n.sp, steps, semis));
  const ends = c.notes.map((n, i) => !!n.end || i === c.notes.length - 1);
  const surface = (s.voices[0] as Note[]).map((n) => (n[3] ? [n[0], n[1], transpose(n[2], steps, semis), 1] : [n[0], n[1], transpose(n[2], steps, semis)]) as Note);
  const phrases: Phrase[] = [];
  let from = 0;
  phraseEnds(melody).forEach((e) => {
    phrases.push({ from, to: e.index, start: times[from], end: e.index + 1 < times.length ? times[e.index + 1] : s.length });
    from = e.index + 1;
  });
  return { no, title: s.title, bwv: s.bwv, key, sig: signature(tonic, c.mode), meter: s.meter, pickup: s.pickup, length: s.length, melody, times, soprano, ends, surface, phrases };
}

/** A chorale as written so far. */
export interface Draft {
  /** The stage each phrase has reached (0: not written). */
  level: number[];
  plan: string[];
  chords: string[];
  chain: string[];
  bass: Bass;
  /** The plain setting's chords, which stage 2 stays near. */
  plain: string[];
  alto: string[];
  tenor: string[];
  /** Stage 3: each phrase's figured alto, tenor and bass (null: not figured). */
  figured: (Note[][] | null)[];
}

const SEP = "|";
const inPhrase = (p: Phrase, i: number) => i >= p.from && i <= p.to;

/** The notes of a melody's events that are free (in the phrases written now). */
function freeNotes(piece: Piece, phrases: number[]): boolean[] {
  const all = phrases.length === 0;
  return piece.times.map((_, i) => all || phrases.some((j) => inPhrase(piece.phrases[j], i)));
}

function settingOf(chords: string[], chain: string[], bass: Bass, plan: string[]): Setting {
  return { plan, chords, chain, bass, score: 0, bold: 0 };
}

/** The inner voices under a harmony, the voices outside the free notes kept. */
function voicesUnder(st: Studio, piece: Piece, s: Setting, free: boolean[], d: Draft | null, r: () => number): { alto: string[]; tenor: string[] } {
  const notes = piece.soprano.map((p, i) => ({ pitch: p, offset: `${piece.times[i]}/32` }));
  const slots = settingSlots(s, piece.key, notes, `${piece.length}/32`);
  const pin = d ? free.map((f, i) => (f ? null : { alto: d.alto[i], tenor: d.tenor[i] })) : undefined;
  const iv = writeVoices(st.vm, slots, { ...VOICING, pin }, r, 0.6) ?? writeVoices(st.vm, slots, { ...VOICING, pin });
  if (!iv) throw new Error("no voicing for these chords");
  return { alto: iv.alto, tenor: iv.tenor };
}

/** Draw `pool` harmonies under the joint model. "usual": one of the three most likely (the plain setting);
 *  "drawn": one of the likelier half of those that change something in the free notes (stage 2). */
function drawHarmony(st: Studio, piece: Piece, plan: string[], free: boolean[], d: Draft | null, r: () => number, T: number, pool: number, pick: "usual" | "drawn", daring?: DaringOption, bias?: (i: number, c: string) => number) {
  const m = piece.melody;
  const pin = d ? free.map((f, i) => (f ? null : `${d.chords[i]}${SEP}${d.chain[i]}`)) : undefined;
  const joint = new Joint(st.models.harmony, st.models.bass, m, T, 2, daring, { pin, bias: bias && ((i, c) => bias(i, c)) });
  const fixed = fixedFromPlan(m, phraseEnds(m), plan);
  const tries: { chords: string[]; chain: string[]; score: number }[] = [];
  for (let k = 0; k < pool; k++) {
    const { chords, chain } = joint.sample(fixed, r);
    const score = harmonyLogProb(st.models.harmony, m, chords) + st.models.bass.logProb(m, chords, chain) + chords.reduce((a, c, i) => a + (bias ? Math.log2(bias(i, c)) : 0), 0);
    if (pick === "drawn" && d && chords.every((c, i) => !free[i] || (c === d.chords[i] && chain[i] === d.chain[i]))) continue;
    tries.push({ chords, chain, score });
  }
  if (!tries.length) return { chords: d!.chords, chain: d!.chain };
  tries.sort((a, b) => b.score - a.score);
  // one of the best three (so that each redo can differ), or of the likelier half
  const n = pick === "usual" ? Math.min(3, tries.length) : Math.max(1, Math.ceil(tries.length / 2));
  return tries[Math.floor(r() * n)];
}

/** The cadence plan, the phrases written now drawn again (the others kept). */
function planFor(st: Studio, piece: Piece, free: boolean[], d: Draft | null, r: () => number): string[] {
  const m = piece.melody;
  return phraseEnds(m).map((e, j) => {
    if (d && !free[e.index]) return d.plan[j];
    const opts = st.models.plan.options(m, e, 0.6);
    return draw(new Map(opts.map((o) => [o.chord, o.p])), r());
  });
}

function bassFor(st: Studio, piece: Piece, chords: string[], chain: string[], free: boolean[], d: Draft | null): Bass {
  const pin = d ? free.map((f, i) => (f ? null : midiOf(d.bass.pitches[i]))) : undefined;
  return st.models.bass.line(piece.melody, piece.key, chain, chords, pin);
}

/**
 * Write a stage, for the whole chorale (`phrases` empty) or for the given phrases. Stage 1 needs nothing;
 * stage 2 needs the phrases at stage 1 or above; stage 3, at stage 2 or above (otherwise an error).
 */
export function writeStage(st: Studio, piece: Piece, d: Draft | null, stage: 1 | 2 | 3, phrases: number[], r: () => number): Draft {
  const which = phrases.length ? phrases : piece.phrases.map((_, j) => j);
  if (stage > 1 && (!d || which.some((j) => d.level[j] < stage - 1))) throw new Error(`stage ${stage} needs stage ${stage - 1} first`);
  const free = freeNotes(piece, which);
  const level = d ? [...d.level] : piece.phrases.map(() => 0);
  which.forEach((j) => (level[j] = stage));
  const figured = d ? d.figured.map((f, j) => (which.includes(j) ? null : f)) : piece.phrases.map(() => null);
  if (stage === 1) {
    const plan = planFor(st, piece, free, d, r);
    const h = drawHarmony(st, piece, plan, free, d, r, 0.6, 16, "usual");
    const bass = bassFor(st, piece, h.chords, h.chain, free, d);
    const v = voicesUnder(st, piece, settingOf(h.chords, h.chain, bass, plan), free, d, r);
    const plain = d ? h.chords.map((c, i) => (free[i] ? c : d.plain[i])) : h.chords;
    // a phrase rewritten at stage 1 drops back to 1, the others keep their stage
    return { level, plan, chords: h.chords, chain: h.chain, bass, plain, ...v, figured };
  }
  const prev = d!;
  if (stage === 2) {
    const daring = { weights: LEVELS["1"], lex: st.lex };
    const bias = (i: number, c: string) => (c === prev.plain[i] ? 1 : 2 ** -NEAR);
    const h = drawHarmony(st, piece, prev.plan, free, prev, r, 1, 24, "drawn", daring, bias);
    const bass = bassFor(st, piece, h.chords, h.chain, free, prev);
    const v = voicesUnder(st, piece, settingOf(h.chords, h.chain, bass, prev.plan), free, prev, r);
    return { ...prev, level, chords: h.chords, chain: h.chain, bass, ...v, figured };
  }
  // stage 3: Bach's figures over the whole, kept only in the phrases written now
  const lines = figure(st, piece, prev, r);
  which.forEach((j) => {
    const p = piece.phrases[j];
    figured[j] = [1, 2, 3].map((v) => lines[v].filter((n) => n[0] >= p.start && n[0] < p.end));
  });
  return { ...prev, level, figured };
}

/** The plain lines (one note a melody event) of a draft: soprano as Bach wrote it, alto, tenor, bass. */
function grid(piece: Piece, d: Draft): Note[][] {
  const dur = (i: number) => (piece.times[i + 1] ?? piece.length) - piece.times[i];
  const line = (ps: string[]): Note[] => ps.map((p, i) => (piece.ends[i] ? [piece.times[i], dur(i), p, 1] : [piece.times[i], dur(i), p]));
  return [line(piece.soprano), line(d.alto), line(d.tenor), line(d.bass.pitches)];
}

function figure(st: Studio, piece: Piece, d: Draft, r: () => number): Note[][] {
  const k = piece.key;
  const memberNames = (i: number) => {
    const t = chordTones(d.bass.positions[i], d.bass.degrees[i], d.chords[i], k);
    return [t.root, ...t.above.map(([l]) => l), letterOf(d.bass.pitches[i])];
  };
  const tones = d.chords.map((_, i) => new Set(memberNames(i).map(pcOfName)));
  const kn = keyNames(k.tonic, k.mode);
  const names = d.chords.map((_, i) => new Set([...kn, ...memberNames(i)]));
  return figurate(st.fm, grid(piece, d), piece.surface, tones, r, { key: keyPcs(k.tonic, k.mode), names });
}

/** The chorale as it sounds: Bach's soprano, and each lower voice plain or figured, phrase by phrase. */
export function linesOf(piece: Piece, d: Draft): Note[][] {
  const g = grid(piece, d);
  const out: Note[][] = [piece.surface, [], [], []];
  piece.phrases.forEach((p, j) => {
    for (const v of [1, 2, 3]) {
      const f = d.figured[j];
      out[v].push(...(f ? f[v - 1] : g[v].filter((n) => n[0] >= p.start && n[0] < p.end)));
    }
  });
  return out;
}

/** The chords that differ from the plain setting (stage 2's changes), as melody-note indices. */
export const changedChords = (d: Draft) => d.chords.flatMap((c, i) => (c !== d.plain[i] ? [i] : []));
