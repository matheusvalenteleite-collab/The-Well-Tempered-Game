/**
 * D1270 (trial), CAPELLA's singers: the sounds around a sung vowel (Play.sung; vox.ts), made on the recorded singer's note
 * (sampled-note.ts): the syllable's onset consonants before the beat, the vowel landing on it; its coda at the end of the
 * syllable's last note; the breath before a phrase. Unvoiced consonants are shaped noise (a stop's burst, a fricative's hiss);
 * voiced ones the singer's own recording, muffled as the mouth is closed (m, n), narrowed (l, v, j) or tapped (r), crossfaded
 * into the vowel. Levels against the note's own peak (Patch.vox.cons, .breath). A sound, never a note: no pitch is added.
 */
import type { Chip } from "../chip.ts";
import type { Bag } from "./bag.ts";
import type { Play } from "./play-types.ts";
import { CONS_S, type Cons, onsetSeconds } from "../vox.ts";
import { halt } from "./basics.ts";
import { consCuts } from "./vox-cons-load.ts";
import { VOX_CONS } from "../vox-cons-data.ts";

type Sung = NonNullable<Play["sung"]>;

/** A stop's burst: its centre (Hz), Q, length (s), level; a fricative's band and level. */
const BURST: Partial<Record<Cons, { hz: number; q: number; s: number; db: number }>> = {
  k: { hz: 2200, q: 1.6, s: 0.018, db: -7 },
  g: { hz: 2000, q: 1.6, s: 0.012, db: -13 },
  t: { hz: 4800, q: 1.4, s: 0.014, db: -7 },
  d: { hz: 4200, q: 1.4, s: 0.01, db: -13 },
  p: { hz: 1100, q: 0.9, s: 0.012, db: -9 },
  b: { hz: 900, q: 0.9, s: 0.009, db: -15 },
};
const HISS: Partial<Record<Cons, { hz: number; q: number; db: number; type: BiquadFilterType }>> = {
  s: { hz: 6800, q: 1.3, db: -13, type: "bandpass" },
  f: { hz: 3000, q: 0.5, db: -21, type: "highpass" },
  h: { hz: 1500, q: 0.6, db: -24, type: "bandpass" },
  v: { hz: 3000, q: 0.5, db: -27, type: "highpass" },
  j: { hz: 3200, q: 1, db: -28, type: "bandpass" },
};
/** A voiced consonant: the voice through this lowpass (Hz) at this level against the vowel. */
const HUM: Partial<Record<Cons, { lp: number; db: number }>> = {
  m: { lp: 380, db: -9 },
  n: { lp: 480, db: -9 },
  l: { lp: 1300, db: -6 },
  r: { lp: 1700, db: -6 },
  v: { lp: 900, db: -10 },
  j: { lp: 2600, db: -8 },
  g: { lp: 300, db: -16 },
  d: { lp: 320, db: -16 },
  b: { lp: 280, db: -16 },
};

export interface VoxCtx {
  self: Chip;
  bag: Bag;
  /** Where the consonants go (the note's dynamics, before the pan). */
  out: AudioNode;
  /** The vowel's onset (the beat) and the note's end. */
  t: number;
  end: number;
  /** The note's peak gain (the vowel's level: the recording's RMS, VOWEL_RMS, times this). */
  peak: number;
  /** The note's pitch (Hz): a voiced consonant's muffle never below its fundamental. */
  f0: number;
  /** The recording and its rate, for the voiced consonants. */
  buffer: AudioBuffer;
  rate: number;
  /** Where in the recording a steady passage starts (s). */
  steady: number;
  /** The patch's levels (Patch.vox: dB against the vowel). */
  consDb: number;
  breath: number;
  /** D1273: the singer's recorded consonants' folder (SampledInstrument.cons), if any. */
  consFolder?: string;
  /** D1308: the player's own note (Play.lead), struck now: no time before the beat to sing its consonants in. */
  live?: boolean;
  /** D1273: a number that varies from note to note (which of a consonant's two takes). */
  seed?: number;
}

/** D1273: the unvoiced consonants played from the singer's own recorded cuts (no pitch in them); the voiced ones are made on the note's own recording. */
const RECORDED: ReadonlySet<Cons> = new Set(["k", "t", "p", "s", "f"]);

/** D1273: a recorded cut ending at `b` (an onset: into the vowel) or starting at `a` (a coda); false where there is none. */
function recorded(c: VoxCtx, k: Cons, a: number, b: number, onset: boolean): boolean {
  if (!c.consFolder || !RECORDED.has(k)) return false;
  const cuts = consCuts(c.consFolder);
  const table = VOX_CONS[c.consFolder];
  if (!cuts || !table) return false;
  const base = onset ? k : `${k}-end`;
  const names = [base, `${base}-2`, ...(onset ? [] : [k, `${k}-2`])].filter((n) => cuts.has(n));
  if (!names.length) return false;
  const pick = names.filter((n) => n.startsWith(base));
  const pool = pick.length ? pick : names;
  const name = pool[Math.abs(Math.round(c.seed ?? 0)) % pool.length];
  const cut = cuts.get(name)!;
  const ctx = c.self.ctx;
  const dur = cut.buf.duration;
  const at = onset ? b - dur : a;
  if (at < ctx.currentTime) return false;
  const src = c.bag.src(ctx.createBufferSource());
  src.buffer = cut.buf;
  const g = c.bag.add(ctx.createGain());
  g.gain.value = (c.peak * VOWEL_RMS * dbToGain((table[name] ?? -12) + c.consDb)) / cut.rms;
  src.connect(g).connect(c.out);
  src.start(at);
  halt(src, at + dur + 0.02);
  return true;
}

const dbToGain = (db: number) => 10 ** (db / 20);
/** The singers' recordings are levelled to this RMS (build_sustain.py, build_vowels.py): a consonant's level is set against it. */
const VOWEL_RMS = 0.12;
/** White noise's RMS (uniform in -1..1) through a filter passing `bw` Hz of the `nyq` Hz band. */
const noiseRms = (bw: number, nyq: number) => 0.577 * Math.sqrt(Math.max(0.01, Math.min(1, bw / nyq)));

/** Noise through a filter from `from` to `to`, at `db` against the vowel's loudness (its RMS while it sounds). */
function noiseThrough(c: VoxCtx, type: BiquadFilterType, hz: number, q: number, from: number, to: number, db: number, fadeIn: number, fadeOut: number) {
  const ctx = c.self.ctx;
  if (to <= ctx.currentTime + 0.002) return;
  const nyq = ctx.sampleRate / 2;
  const level = (c.peak * VOWEL_RMS * dbToGain(db + c.consDb)) / noiseRms(type === "highpass" ? nyq - hz : hz / q, nyq);
  const s0 = Math.max(from, ctx.currentTime);
  const nz = c.bag.src(c.self.noise());
  nz.loop = true;
  const f = c.bag.add(ctx.createBiquadFilter());
  f.type = type;
  f.frequency.value = hz;
  f.Q.value = q;
  const g = c.bag.add(ctx.createGain());
  g.gain.setValueAtTime(0, s0);
  g.gain.linearRampToValueAtTime(level, Math.min(to, s0 + fadeIn));
  g.gain.setValueAtTime(level, Math.max(s0 + fadeIn, to - fadeOut));
  g.gain.linearRampToValueAtTime(0, to);
  nz.connect(f).connect(g).connect(c.out);
  nz.start(s0, Math.random() * 0.5);
  halt(nz, to + 0.02);
}

/** The voice itself, muffled, from `from` to `to` (a voiced consonant), fading into the vowel. */
function hum(c: VoxCtx, lp: number, from: number, to: number, level: number, tap = false) {
  const ctx = c.self.ctx;
  if (to <= ctx.currentTime + 0.002) return;
  const s0 = Math.max(from, ctx.currentTime);
  const src = c.bag.src(ctx.createBufferSource());
  src.buffer = c.buffer;
  src.playbackRate.value = c.rate;
  const f = c.bag.add(ctx.createBiquadFilter());
  f.type = "lowpass";
  f.frequency.value = Math.max(lp, c.f0 * 1.3);
  f.Q.value = 0.7;
  const g = c.bag.add(ctx.createGain());
  g.gain.setValueAtTime(0, s0);
  g.gain.linearRampToValueAtTime(level, s0 + Math.min(0.015, (to - s0) / 3));
  // An Italian r: one tap (the tongue's), the voice cut briefly in the middle.
  if (tap) {
    const mid = (s0 + to) / 2;
    g.gain.setValueAtTime(level, mid - 0.008);
    g.gain.linearRampToValueAtTime(level * 0.15, mid);
    g.gain.linearRampToValueAtTime(level, mid + 0.01);
  }
  g.gain.setValueAtTime(level, Math.max(s0, to - 0.012));
  g.gain.linearRampToValueAtTime(0, to + 0.02);
  src.connect(f).connect(g).connect(c.out);
  src.start(s0, c.steady + 0.3 + Math.random() * 0.4);
  halt(src, to + 0.05);
}

/** One consonant sung from `a` to `b` (s); `vowelNext`: a vowel follows at `b` (the onset), else it closes the syllable. */
function cons(c: VoxCtx, k: Cons, a: number, b: number, vowelNext: boolean) {
  if (k === "ts" && c.consFolder) {
    // D1273: the German Latin "ts" as the singer's own t, then s.
    if (recorded(c, "t", a, a + (b - a) * 0.35, true) && recorded(c, "s", a, b, true)) return;
  } else if (recorded(c, k, a, b, vowelNext)) return;
  const br = BURST[k];
  if (br) {
    // A stop: the closure (silence, or a voiced murmur), then its burst just before the vowel (or after the release, closing).
    const hm = HUM[k];
    if (hm) hum(c, hm.lp, a, b - 0.004, c.peak * dbToGain(hm.db));
    const at = vowelNext ? b - br.s * 0.8 : b;
    noiseThrough(c, "bandpass", br.hz, br.q, at, at + br.s, br.db, 0.002, br.s * 0.7);
    return;
  }
  if (k === "ts") {
    noiseThrough(c, "bandpass", 4800, 1.4, a, a + 0.012, -7, 0.002, 0.008);
    noiseThrough(c, "bandpass", 6800, 1.3, a + 0.01, b, -13, 0.006, 0.02);
    return;
  }
  const hs = HISS[k];
  if (hs) noiseThrough(c, hs.type, hs.hz, hs.q, a, b, hs.db, Math.min(0.02, (b - a) / 3), Math.min(0.025, (b - a) / 3));
  const hm = HUM[k];
  if (hm) hum(c, hm.lp, a, b, c.peak * dbToGain(hm.db), k === "r");
}

/** The onset consonants before the vowel (t), the breath before a phrase. */
export function voxOnset(c: VoxCtx, s: Sung) {
  const now = c.self.ctx.currentTime;
  const lead = onsetSeconds(s.onset);
  if (s.breath && c.breath > -60 && !c.live) {
    // An inhale: soft, breathy noise, ending a little before the consonants (`breath`: its dB against the vowel; the consonants' trim aside).
    const b1 = c.t - lead - 0.08;
    noiseThrough(c, "bandpass", 1300, 0.5, b1 - 0.28, b1, c.breath - c.consDb, 0.12, 0.08);
  }
  if (!s.first || !s.onset.length) return;
  let a = Math.max(now, c.t - lead);
  // D1308: a live note's consonants from the tap itself, over the vowel's first moments (no latency added), at least 0.6 of their length.
  const scale = lead > 0 ? Math.max(c.live ? 0.6 : 0, (c.t - a) / lead) : 1;
  for (const [i, k] of s.onset.entries()) {
    const d = CONS_S[k] * (s.onset.length > 1 ? 0.8 : 1) * scale;
    cons(c, k, a, a + d, i === s.onset.length - 1);
    a += d;
  }
}

/**
 * The coda at the end of the syllable's last note: the consonants sung as the vowel ends. A nasal (m, n) closes the mouth on the
 * voice: the vowel muffled in its last moments (`close`, the note's own lowpass); the others after it.
 */
export function voxCoda(c: VoxCtx, s: Sung, close: BiquadFilterNode | null) {
  if (!s.last || !s.coda.length) return;
  const span = Math.min(0.12, (c.end - c.t) * 0.35);
  let a = c.end - span;
  for (const k of s.coda) {
    const d = Math.min(CONS_S[k], span);
    if ((k === "m" || k === "n") && close) {
      close.frequency.setValueAtTime(16000, a);
      close.frequency.exponentialRampToValueAtTime(k === "m" ? 420 : 560, a + 0.03);
    } else cons(c, k, Math.max(a, c.end - 0.01), Math.max(a, c.end - 0.01) + d, false);
    a += d * 0.6;
  }
}
