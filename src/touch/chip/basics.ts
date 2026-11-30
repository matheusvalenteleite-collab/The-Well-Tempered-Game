/** The engine's small helpers and constants: sounding pitch, voice caps, phone levels, the soft clip. Moved from chip.ts (code audit, Phase 2, D1135); move only. */
import { type Patch, sampledNow } from "../sound.ts";
import { SAMPLED } from "../sampled.ts";
import type { Play, Voicing } from "./play-types.ts";

/**
 * D208, the player's voice: the same instrument as the others, at the same level (the voices of a
 * fugue are equals); it only rings while the thumb is down, so a release is never cut short.
 */
/**
 * D631: the pitch a patch's note of written pitch `midi` is played at: the written pitch, on every patch (D405's and D505's
 * folds, D504's compass fold, withdrawn: the owner, "no note may sound in a different octave from the one written"). Chip.note,
 * voiceNote, a slide's target and the opening's plan read it; the audit (tools/touch/octaves) and test/d631 hold it.
 */
export function soundingPitch(_pt: Patch | null | undefined, midi: number): number {
  return midi;
}

export function leadOf(pt: Patch): Patch {
  // D349: an organ's pipe is the same pipe whoever plays it (one envelope, one release). D358: and any one instrument's (Patch.one).
  if (pt.pipe || pt.one) return pt;
  // D308: a struck sound (no sustain: the vibraphone's long ring) let go is damped within 0.1 s, as a held one is (LIFT_TAU).
  return pt.amp.s === 0 ? (pt.amp.r > 0.1 ? { ...pt, amp: { ...pt.amp, r: 0.1 } } : pt) : { ...pt, amp: { ...pt.amp, r: Math.max(0.12, pt.amp.r) } };
}

// ---- D358: one instrument (docs/playback/SOUND-PRINCIPLES.md). Additive: only patches with Patch.one or Patch.bow reach it. ----
/**
 * D358, a note of one instrument (Patch.one): placed by its key across the instrument (`span` about the
 * voice's place, from `lo` to `hi`: bass left, as the player sits), its key a fixed fraction of a cent from
 * true (`cents`: by key, whoever plays it), and a lute's course (`courses`: the second string in unison,
 * an octave string below `split`) where the registration has drawn no choirs. Pure.
 */
export function oneInstrument(midi: number, v: Voicing, one: NonNullable<Patch["one"]>, p: Play, plucked: boolean): [Voicing, Play] {
  let pan = v.pan;
  if (one.span) {
    const lo = one.lo ?? 21;
    const hi = one.hi ?? 108;
    const x = Math.max(0, Math.min(1, (midi - lo) / Math.max(1, hi - lo)));
    pan = Math.max(-1, Math.min(1, v.pan + (x - 0.5) * one.span));
  }
  let q = p;
  if (one.cents) {
    const h = Math.sin(midi * 78.233 + 1.618) * 43758.5453;
    q = { ...q, detune: (q.detune ?? 0) + ((h - Math.floor(h)) * 2 - 1) * one.cents };
  }
  if (one.courses && plucked && !q.choirs) q = { ...q, choirs: midi < one.courses.split ? { four: one.courses.octave } : { unison: one.courses.unison } };
  // D365: the instrument's own balance by register (`low`: below `from`, easing over `over` semitones to `db`):
  // a lute's bass courses lighter than a guitar's low strings, whoever plays them.
  if (one.low && midi < one.low.from) q = { ...q, level: (q.level ?? 1) * 10 ** ((one.low.db * Math.min(1, (one.low.from - midi) / one.low.over)) / 20) };
  return [{ ...v, pan }, q];
}
// ---- end D358 ----

/**
 * D211: a source stopped at `at`, never throwing. A note cut short after its end was scheduled is
 * stopped a second time; the spec allows it, but older WebKit (Safari, every browser on an iPhone) threw
 * InvalidStateError there, and a throw inside the scheduler broke off the notes after it in that frame.
 */
export function halt(s: AudioScheduledSourceNode, at: number) {
  try {
    s.stop(at);
  } catch {
    /* already stopped */
  }
}

/**
 * D313: how far ahead (s, at a rate of 1) a recording has run after a syllable's pitch curve (sampledNote:
 * `from` cents, a straight line to `over` in `t1` s, then back to 0 with a time constant of 45 ms)
 * against running at its pitch: a scoop from below puts it behind, a glide from above ahead.
 */
export function scoopShift(from: number, over: number, t1: number): number {
  let x = 0;
  const dt = 0.001;
  for (let s = 0; s < t1 + 0.5; s += dt) {
    const c = s < t1 ? from + ((over - from) * s) / t1 : over * Math.exp(-(s - t1) / 0.045);
    x += (2 ** (c / 1200) - 1) * dt;
  }
  return x;
}

/** D210: a phone or tablet (a touch screen): fewer notes at once (`VOICE_CAP`). */
export const isPhone = () => typeof navigator !== "undefined" && navigator.maxTouchPoints > 0;

/**
 * D210: the most notes sounding at once; past it, the oldest (not the player's own) is let go, quickly,
 * as the new one starts. A computer's is far above what a fugue asks; a phone's above what a four-voice
 * fugue with its ornaments, the riders and the rings of plucked notes usually reach.
 */
export const VOICE_CAP = { phone: 32, computer: 64, phoneSustained: 18, phoneChorus: 28 };
/**
 * D313, SOLO VOICES' passages (chip.ts chainOn): crossfaded over `xf` s (its gains set at `points` + 1
 * points); the best of `tries` places drawn, each within the first `spread` s of the steady stretch, so it lasts at least
 * `least` s; at most `max` of them a note.
 */
export const CHAIN = { xf: 0.3, points: 10, tries: 6, spread: 0.8, least: 1.2, max: 16 };
/**
 * D249: on a phone, a sustained recorded sound (the organ: 10-16 nodes a note, every note held on its
 * loop) has the lower cap, and ORGANO PLENO's extra pipes count against it, one each.
 */
export const sustainedSampled = () => sampledNow().some((id) => !SAMPLED[id].plucked);

/** D249: the sampled organ's swell (dyn): bounded as the harpsichord's is, at most 1.4. */
export const organSwell = (level: number) => Math.max(0.05, Math.min(1.4, level));
/** D249: ORGANO PLENO's stack (the note, the 4' at 0.45, the pedal at 0.5) brought back to about one note's level. */
export const PLENO_SCALE = 1 / 1.4;
/** D249: the output's true ceiling: a tanh soft clip (oversampled 4x) the master chain ends in. */
export const CEILING = 0.95;
/**
 * D249: the ceiling's curve, over an input pre-scaled by a half: y = CEILING · tanh(2u / CEILING), so
 * unity gain near silence, full scale (u = 0.5) softened to about 0.74, and nothing past about 0.92.
 */
export function softClipCurve(n = 2048): Float32Array<ArrayBuffer> {
  const c = new Float32Array(n);
  for (let i = 0; i < n; i++) c[i] = CEILING * Math.tanh((2 * ((i / (n - 1)) * 2 - 1)) / CEILING);
  return c;
}
/** D346: SOLO VOICES on a phone: about 1.7 dB lower into the limiter, and a 2.5 dB dip in the low mids. */
/** D505: the metronome's click (Chip.tick): noise through a broad band-pass, its loudness matched to the old pitched tick's by measurement. */
export const TICK = { hz: 1400, accentHz: 2000, q: 1.2, decay: 0.015, gain: 6 };
export const PHONE_VOICES = { sets: ["voiceS", "voiceA", "voiceT", "voiceB", "choirAah"], trim: 0.82, dipHz: 320, dipQ: 0.8, dipDb: -2.5 };
/** D249: the room's impulse, shorter on a phone (its convolver the costliest node there). */
export const ROOM_S = { phone: 0.8, computer: 1.3 };
/** D291: the phone bass a little louder still: a pulse low down is softer to the ear than one higher. */
export const PHONE_BASS_GAIN = 1.3;
/** D365 (D358's audit): CLASSIC CHIP's voices spread within ±0.35, and its triangle 3 dB lighter. */
export const CHIP_PAN = 0.35;
