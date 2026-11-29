/**
 * XIV P5a (X16): the listening page's clips. Every combination exactly as C1 placed it (data/xiv/combinations.json,
 * `best`: forms, levels, octaves, onsets), placed where Bach's triple stands (S1 at 234:3, so S2 at 233:2); no note
 * added or changed. Clip 0 is Bach's own text from 233:2 to the fragment's end (the soprano free).
 *
 * Writes data/xiv/listen/clips.json (each clip's data and the note list the render plays), one MIDI file per clip
 * (midi/clip-NN.mid, the clip alone at the game's tempo), the MP3s, and the page (index.html, from the template
 * tools/xiv/listen.html with the clips inlined).
 *
 * The sound: one plain sustained organ timbre (additive: a principal's first eight partials from a wavetable), the
 * four voices at equal level, S and T a little left, A and B a little right, a light room. The game's own renderer
 * (tools/touch/*\/render.cjs) drives the game's engine in a browser and has no plain organ; this is synthesised offline
 * in Node instead, and encoded with ffmpeg as the game's encode scripts do. Tempo: the game's (data/tempi/tempi.json,
 * bwv1080-14 normal, 90 quarters a minute) and 70 % of it.
 *
 * usage: node tools/xiv/listen.ts [--no-audio]
 */
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parsePitch } from "../../src/music/pitch.ts";
import { forms, type Form } from "./subjects.ts";
import { placeNotes, search, BACH_TRIPLE, tierOf, q, where, type SetResult } from "./combine.ts";

const root = (p: string) => fileURLToPath(new URL(`../../${p}`, import.meta.url));
export const OUT = root("data/xiv/listen");
const TPQ = 1920;

export type Voice = "S" | "A" | "T" | "B";
export type Subj = "S1" | "S2" | "S3" | "M" | "free";
export interface LNote { voice: Voice; subject: Subj; midi: number; at: number; dur: number }
export interface Placed { form: string; k: number; on: number; voice: Voice }
export interface Clip {
  n: number;
  group: "ref" | "a" | "c" | "d" | "e";
  line: string;
  /** Subjects top to bottom. */
  order: string;
  source: string;
  candidate: string;
  /** combinations.json's entry (or the search result), as C1 wrote it; null for clip 0. */
  data: (Omit<SetResult, "placements"> & { placements: Placed[]; bars?: string[]; tier: string }) | null;
  /** Bars and beats of the clip: from, to (quarters from bar 1, beat 1). */
  from: number;
  to: number;
  hasTheme: boolean;
  notes: LNote[];
  context: LNote[];
}

/** Where C1's onsets sit: S1 at 234:3. */
export const S1_AT = q(234, 3);
export const CONTEXT_FROM = q(228, 1);
export const CLIP_FROM = q(233, 2);
export const TEMPO = 90;
export const SLOW = 0.7;

const subjOf = (f: Form): Subj => (f.subject === 4 ? "M" : (`S${f.subject}` as Subj));
const formByName = (name: string) => {
  const f = forms().find((x) => x.name === name);
  if (!f) throw new Error(`no form ${name}`);
  return f;
};

/** The notes of C1's placements, at Bach's place. */
export function notesOf(ps: Placed[]): LNote[] {
  const out: LNote[] = [];
  for (const p of ps) {
    const f = formByName(p.form);
    for (const n of placeNotes({ form: f, k: p.k, on: p.on })) out.push({ voice: p.voice, subject: subjOf(f), midi: parsePitch(n.pitch).midi, at: S1_AT + n.at, dur: n.dur });
  }
  return out.sort((a, b) => a.at - b.at || b.midi - a.midi);
}

interface Piece { id: string; voices: [number, number, number, number][][] }
const VOICES: Voice[] = ["S", "A", "T", "B"];
/** The fragment's notes (bwv1080-14 in data/touch/pieces.json) with onsets in [from, to), each held as written. */
export function fragmentNotes(from: number, to: number): LNote[] {
  const all = JSON.parse(readFileSync(root("data/touch/pieces.json"), "utf8")) as Piece[];
  const p = all.find((x) => x.id === "bwv1080-14")!;
  const out: LNote[] = [];
  p.voices.forEach((v, vi) => {
    for (const n of v) {
      const at = n[0] / TPQ;
      if (at >= from - 1e-9 && at < to - 1e-9) out.push({ voice: VOICES[vi], subject: "free", midi: n[2], at, dur: n[1] / TPQ });
    }
  });
  return out.sort((a, b) => a.at - b.at || b.midi - a.midi);
}

/** Clip 0's subjects, by voice, onset and number of notes (as subjects.ts reads its forms): S2 alto from 233:2 (42
 * notes), S1 bass from 234:3 (7), S3 tenor from 235:3 (10) (F1). */
function tagBach(ns: LNote[]): LNote[] {
  const spans: [Voice, Subj, number, string][] = [["A", "S2", q(233, 2), "S2 on F"], ["B", "S1", q(234, 3), "S1 on D"], ["T", "S3", q(235, 3), "S3 on Bb"]];
  const out = ns.map((n) => ({ ...n }));
  for (const [voice, s, at, form] of spans) {
    const count = formByName(form).notes.length;
    const line = out.filter((n) => n.voice === voice && n.at >= at - 1e-9).sort((a, b) => a.at - b.at);
    if (Math.abs(line[0].at - at) > 1e-9) throw new Error(`no ${s} at ${where(at)}`);
    for (const n of line.slice(0, count)) n.subject = s;
  }
  return out;
}

const orderOf = (ps: Placed[]) => {
  const rank = { S: 0, A: 1, T: 2, B: 3 };
  return [...ps].sort((a, b) => rank[a.voice] - rank[b.voice]).map((p) => {
    const f = formByName(p.form);
    return f.subject === 4 ? f.level : `S${f.subject}`;
  }).join(" / ");
};

type Best = Record<string, (SetResult & { bars: string[] })[]>;
export function loadBest(): Best {
  return JSON.parse(readFileSync(root("data/xiv/combinations.json"), "utf8")).best as Best;
}

/** The one clip not in combinations.json's `best`: order S4-S1-S3-S2 with M14, from the same search (bm). */
export function searchM14TopOrder(): SetResult {
  const bm = search([1, 2, 3, 4], { ...BACH_TRIPLE, maxPairErrors: 3, maxErrors: 6 });
  const r = bm.find((x) => x.order === "S4-S1-S3-S2" && x.placements.some((p) => p.form.startsWith("M14")) && x.placements.find((p) => p.form.startsWith("S1"))!.form === "S1 real on A" && x.placements.find((p) => p.form.startsWith("S1"))!.k === 0);
  if (!r) throw new Error("no M14 voicing in S4-S1-S3-S2");
  return r;
}

interface Def { group: Clip["group"]; list?: string; index?: number; search?: true; line: string; candidate: string }
/** The clips, in the page's order. */
export const DEFS: Def[] = [
  { group: "ref", line: "Bach's own bars 233-239, as the fragment leaves them: his triple, the soprano free", candidate: "the reference" },
  { group: "a", list: "bachTriplePlusTheme_perOrder", index: 0, line: "the main theme in the tenor, under S1 and S2, over S3", candidate: "§3 270-276 or 281-287 (a quadruple combination with the theme inside)" },
  { group: "a", list: "bachTriplePlusTheme_perOrder", index: 1, line: "the main theme in the alto, under S1", candidate: "§3 270-276 or 281-287 (the theme inside)" },
  { group: "a", list: "bachTriplePlusTheme_perOrder", index: 2, line: "the main theme in the bass, S1 on top a fifth higher than Bach's (at the twelfth)", candidate: "§3 293-300 (PLAN-4R's named candidate for the last quadruple combination); also the bass test, S1 at the twelfth" },
  { group: "a", list: "bachTriplePlusTheme_perOrder", index: 3, line: "the main theme in the bass, S1 on top, S3 above S2", candidate: "§3 293-300 (theme in the bass)" },
  { group: "a", list: "bachTriplePlusTheme_perOrder", index: 4, line: "the main theme in the bass, the triple on the dominant, S3 on top", candidate: "§3 293-300 (theme in the bass); also the bass test, S1 at the octave; C1's top example" },
  { group: "a", list: "bachTriplePlusTheme_perOrder", index: 5, line: "the main theme in the bass, S2 on top, then S1, then S3", candidate: "§3 293-300 (theme in the bass)" },
  { group: "a", list: "bachTriplePlusTheme_perOrder", index: 6, line: "the main theme in the bass under Bach's own order of the triple (S2, S3, S1)", candidate: "§3 293-300 (theme in the bass), Bach's triple kept as he layered it" },
  { group: "c", list: "tripleAtBach", index: 2, line: "the triple without the theme, S3 on top, S2 in the middle, S1 in the bass", candidate: "§3 245-250 (the second triple combination, S3 above S2)" },
  { group: "c", list: "tripleAtBach", index: 0, line: "the triple without the theme, S1 above S3, at the twelfth: S2, S1, S3", candidate: "§3 245-250 (alternative: S1 above S3)" },
  { group: "c", list: "tripleAtBach", index: 1, line: "the triple without the theme, S1 on top at the twelfth: S1, S2, S3", candidate: "§3 245-250 (alternative: S1 above S3)" },
  { group: "d", search: true, line: "the theme on top in its 14-note form (Contrapunctus 5)", candidate: "X15 by ear: which form of the theme" },
  { group: "d", list: "bachTriplePlusTheme_perTheme", index: 3, line: "the same, the theme in its 12-note form (Contrapunctus 1)", candidate: "X15 by ear: which form of the theme" },
  { group: "d", list: "bachTriplePlusTheme_perTheme", index: 2, line: "the same, the theme syncopated (Nottebohm's form, second-hand)", candidate: "X15 by ear: which form of the theme" },
  { group: "e", list: "nottebohmN1", index: 0, line: "Nottebohm's order: S2, the theme (syncopated), S3, S1. Reconstructed second-hand (C0)", candidate: "none in the plan; for comparison with the literature" },
];

export function buildClips(): Clip[] {
  const best = loadBest();
  const context = fragmentNotes(CONTEXT_FROM, CLIP_FROM);
  let m14: SetResult | null = null;
  return DEFS.map((d, n) => {
    if (d.group === "ref") {
      const notes = tagBach(fragmentNotes(CLIP_FROM, Infinity));
      const to = Math.max(...notes.map((x) => x.at + x.dur));
      return { n, group: d.group, line: d.line, order: "free / S2 / S3 / S1", source: "data/touch/pieces.json, bwv1080-14, 233:2 to the end", candidate: d.candidate, data: null, from: CLIP_FROM, to, hasTheme: false, notes, context };
    }
    let r: SetResult & { bars?: string[] };
    let source: string;
    if (d.search) {
      m14 ??= searchM14TopOrder();
      r = m14;
      source = "tools/xiv/combine.ts search, Bach's triple + theme (as `bm` in runAll): the best voicing of order S4-S1-S3-S2 with M14, the triple placed as in perTheme[2], [3] (not in combinations.json's `best`)";
    } else {
      r = best[d.list!][d.index!];
      source = `combinations.json best.${d.list}[${d.index}]`;
    }
    const placements = r.placements as Placed[];
    const notes = notesOf(placements);
    const from = Math.min(...notes.map((x) => x.at));
    if (Math.abs(from - CLIP_FROM) > 1e-9) throw new Error(`clip ${n} starts at ${where(from)}`);
    const to = Math.max(...notes.map((x) => x.at + x.dur));
    const bars = r.bars ?? placements.map((p) => `${p.form} ${p.voice} ${where(S1_AT + p.on)}${p.k ? ` (${p.k > 0 ? "+" : ""}${p.k} oct)` : ""}`);
    return { n, group: d.group, line: d.line, order: orderOf(placements), source, candidate: d.candidate, data: { ...r, placements, bars, tier: tierOf(r) }, from, to, hasTheme: placements.some((p) => p.form.startsWith("M")), notes, context };
  });
}

// ---------------------------------------------------------------- MIDI

const vlq = (n: number) => { const b = [n & 0x7f]; while ((n >>= 7)) b.unshift((n & 0x7f) | 0x80); return b; };
/** A type-1 MIDI file: a tempo track, then one track per voice (S, A, T, B); notes at TPQ 480, from the clip's start. */
export function writeMidi(notes: LNote[], from: number, bpm: number): Buffer {
  const T = 480;
  const chunk = (id: string, data: number[]) => Buffer.concat([Buffer.from(id), Buffer.from([(data.length >>> 24) & 255, (data.length >>> 16) & 255, (data.length >>> 8) & 255, data.length & 255]), Buffer.from(data)]);
  const us = Math.round(60e6 / bpm);
  const tracks = [chunk("MTrk", [0, 0xff, 0x51, 3, (us >> 16) & 255, (us >> 8) & 255, us & 255, 0, 0xff, 0x58, 4, 4, 2, 24, 8, 0, 0xff, 0x2f, 0])];
  VOICES.forEach((v, ch) => {
    const ev: { t: number; on: boolean; m: number }[] = [];
    for (const n of notes.filter((x) => x.voice === v)) {
      ev.push({ t: Math.round((n.at - from) * T), on: true, m: n.midi }, { t: Math.round((n.at - from + n.dur) * T), on: false, m: n.midi });
    }
    ev.sort((a, b) => a.t - b.t || Number(a.on) - Number(b.on));
    const d: number[] = [0, 0xff, 0x03, 1, v.charCodeAt(0)];
    let last = 0;
    for (const e of ev) { d.push(...vlq(e.t - last), (e.on ? 0x90 : 0x80) | ch, e.m, e.on ? 80 : 0); last = e.t; }
    d.push(0, 0xff, 0x2f, 0);
    tracks.push(chunk("MTrk", d));
  });
  return Buffer.concat([chunk("MThd", [0, 1, 0, tracks.length, (T >> 8) & 255, T & 255]), ...tracks]);
}

/** Reads writeMidi's files back: notes per voice (track name), onsets and durations in quarters. */
export function readMidi(buf: Buffer): { voice: string; midi: number; at: number; dur: number }[] {
  const T = buf.readUInt16BE(12);
  const out: { voice: string; midi: number; at: number; dur: number }[] = [];
  let p = 14;
  while (p < buf.length) {
    const len = buf.readUInt32BE(p + 4);
    let i = p + 8; const end = i + len;
    let t = 0, name = "", status = 0;
    const open = new Map<number, number>();
    while (i < end) {
      let v = 0, b: number;
      do { b = buf[i++]; v = (v << 7) | (b & 0x7f); } while (b & 0x80);
      t += v;
      if (buf[i] === 0xff) {
        const type = buf[i + 1]; const l = buf[i + 2];
        if (type === 3) name = buf.subarray(i + 3, i + 3 + l).toString();
        i += 3 + l;
        continue;
      }
      if (buf[i] & 0x80) status = buf[i++];
      const m = buf[i++], vel = buf[i++];
      if ((status & 0xf0) === 0x90 && vel > 0) open.set(m, t);
      else { const s = open.get(m)!; open.delete(m); out.push({ voice: name, midi: m, at: s / T, dur: (t - s) / T }); }
    }
    p = end;
  }
  return out.sort((a, b) => a.at - b.at || b.midi - a.midi);
}

// ---------------------------------------------------------------- the sound

const SR = 32000;
const PARTIALS = [1, 0.5, 0.32, 0.2, 0.12, 0.08, 0.05, 0.03];
const TABLE = 4096;
const tables = new Map<number, Float32Array>();
/** One cycle of the organ tone with the partials below 11 kHz, normalised to a peak of 1. */
function table(f: number): Float32Array {
  const np = Math.max(1, Math.min(PARTIALS.length, Math.floor(11000 / f)));
  let t = tables.get(np);
  if (t) return t;
  t = new Float32Array(TABLE + 1);
  for (let i = 0; i <= TABLE; i++) { let s = 0; for (let h = 0; h < np; h++) s += PARTIALS[h] * Math.sin((2 * Math.PI * (h + 1) * i) / TABLE); t[i] = s; }
  const peak = Math.max(...t.map(Math.abs));
  for (let i = 0; i <= TABLE; i++) t[i] /= peak;
  tables.set(np, t);
  return t;
}
const PAN: Record<Voice, number> = { S: -0.35, A: 0.25, T: -0.25, B: 0.35 };
const LEVEL = 0.26;
export const SOLO_GAIN = 1.6; // about +4 dB on the main theme

export function render(notes: LNote[], from: number, bpm: number, solo: boolean, gain = 1): [Float32Array, Float32Array] {
  const spq = 60 / bpm;
  const end = Math.max(...notes.map((n) => n.at + n.dur));
  const len = Math.ceil(((end - from) * spq + 2.2) * SR);
  const L = new Float32Array(len), R = new Float32Array(len);
  const att = 0.012 * SR, rel = 0.07 * SR;
  for (const n of notes) {
    const f = 440 * 2 ** ((n.midi - 69) / 12);
    const tb = table(f);
    const s0 = Math.round(((n.at - from) * spq + 0.25) * SR);
    // A short break before the next note (the organ's articulation; repeated notes stay audible). Sound only.
    const hold = Math.max(0.06 * SR, n.dur * spq * SR - 0.03 * SR);
    const g = gain * LEVEL * (solo && n.subject === "M" ? SOLO_GAIN : 1);
    const a = (PAN[n.voice] + 1) * (Math.PI / 4);
    const gl = g * Math.cos(a), gr = g * Math.sin(a);
    const inc = (f * TABLE) / SR;
    let ph = 0;
    const total = Math.min(len - s0, Math.ceil(hold + rel));
    for (let i = 0; i < total; i++) {
      const env = i < att ? i / att : i < hold ? 1 : Math.max(0, 1 - (i - hold) / rel);
      const k = ph | 0, fr = ph - k;
      const v = (tb[k] + (tb[k + 1] - tb[k]) * fr) * env;
      L[s0 + i] += v * gl; R[s0 + i] += v * gr;
      ph += inc; if (ph >= TABLE) ph -= TABLE;
    }
  }
  room(L, R);
  return [L, R];
}

/** A light room: four combs and two all-passes per side (Schroeder), 14 % wet. */
function room(L: Float32Array, R: Float32Array) {
  const run = (x: Float32Array, spread: number) => {
    const y = new Float32Array(x.length);
    for (const [d, fb] of [[1116, 0.78], [1188, 0.77], [1277, 0.76], [1356, 0.75]] as const) {
      const D = Math.round(((d + spread) * SR) / 44100), buf = new Float32Array(D); let j = 0, lp = 0;
      for (let i = 0; i < x.length; i++) { const o = buf[j]; lp = o * 0.6 + lp * 0.4; buf[j] = x[i] + lp * fb; j = (j + 1) % D; y[i] += o * 0.25; }
    }
    for (const d of [556, 441]) {
      const D = Math.round(((d + spread) * SR) / 44100), buf = new Float32Array(D); let j = 0;
      for (let i = 0; i < y.length; i++) { const b = buf[j]; const o = -y[i] + b; buf[j] = y[i] + b * 0.5; j = (j + 1) % D; y[i] = o; }
    }
    return y;
  };
  const wl = run(L, 0), wr = run(R, 23);
  for (let i = 0; i < L.length; i++) { L[i] = L[i] * 0.9 + wl[i] * 0.14; R[i] = R[i] * 0.9 + wr[i] * 0.14; }
}

export function wav(L: Float32Array, R: Float32Array): Buffer {
  const n = L.length, b = Buffer.alloc(44 + n * 4);
  b.write("RIFF", 0); b.writeUInt32LE(36 + n * 4, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * 4, 40);
  let peak = 0;
  for (let i = 0; i < n; i++) {
    peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
    b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(L[i] * 32767))), 44 + i * 4);
    b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(R[i] * 32767))), 46 + i * 4);
  }
  if (peak > 1) throw new Error(`clipping: peak ${peak.toFixed(2)}`);
  return b;
}

/** The MP3s a clip has: alone and in context at both tempi; with the theme, the theme solo (alone) too. */
export const takesOf = (c: Clip) => {
  const t: { file: string; mode: "alone" | "context" | "solo"; slow: boolean }[] = [];
  for (const slow of [false, true]) for (const mode of (c.hasTheme ? ["alone", "context", "solo"] : ["alone", "context"]) as ("alone" | "context" | "solo")[]) t.push({ file: `clip-${String(c.n).padStart(2, "0")}-${mode}${slow ? "-slow" : ""}.mp3`, mode, slow });
  return t;
};

async function main() {
  const clips = buildClips();
  mkdirSync(`${OUT}/midi`, { recursive: true });
  for (const c of clips) writeFileSync(`${OUT}/midi/clip-${String(c.n).padStart(2, "0")}.mid`, writeMidi(c.notes, c.from, TEMPO));
  writeFileSync(`${OUT}/clips.json`, JSON.stringify({ note: "XIV P5a (docs/xiv/LISTEN-1.md), written by tools/xiv/listen.ts. Times in quarters from 1:1. notes: the clip as rendered; context: the fragment's 228:1-233:2, played before it in the 'in context' takes.", tempo: TEMPO, slow: SLOW, clips: clips.map((c) => ({ ...c, takes: takesOf(c) })) }, null, 0).replace(/\{"voice"/g, '\n{"voice"'));
  if (!process.argv.includes("--no-audio")) {
    const tmp = `${OUT}/.tmp`; mkdirSync(tmp, { recursive: true });
    for (const c of clips) for (const t of takesOf(c)) {
      const ns = t.mode === "context" ? [...c.context, ...c.notes] : c.notes;
      const from = t.mode === "context" ? CONTEXT_FROM : c.from;
      const [L, R] = render(ns, from, TEMPO * (t.slow ? SLOW : 1), t.mode === "solo");
      writeFileSync(`${tmp}/x.wav`, wav(L, R));
      execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", `${tmp}/x.wav`, "-codec:a", "libmp3lame", "-b:a", "64k", `${OUT}/${t.file}`]);
      process.stdout.write(".");
    }
    rmSync(tmp, { recursive: true, force: true });
    console.log();
  }
  // The page: the template with the clips inlined (the page needs no fetch).
  const page = readFileSync(root("tools/xiv/listen.html"), "utf8").replace("/*CLIPS*/null", JSON.stringify({ tempo: TEMPO, slow: SLOW, clips: clips.map((c) => ({ n: c.n, group: c.group, line: c.line, order: c.order, candidate: c.candidate, tier: c.data?.tier ?? "Bach's text", bars: c.data?.bars ?? [], from: c.from, to: c.to, hasTheme: c.hasTheme, notes: c.notes.map((x) => [x.voice, x.subject, x.midi, x.at, x.dur]), takes: takesOf(c) })) }));
  writeFileSync(`${OUT}/index.html`, page);
  for (const c of clips) console.log(c.n, c.group, c.order, c.data?.tier ?? "-", where(c.from), "→", where(c.to), c.notes.length, "notes");
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
