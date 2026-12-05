/** Damping, lifts, releases; sounding notes and trims. Moved from chip.ts (code audit, Phase 2, D1135); move only. */
import type { Registration } from "../registration.ts";
import type { GiveWay } from "../sound.ts";
import type { GuitarCmd } from "../guitar.ts";
import type { SynthCmd } from "../synth-hands.ts";
import { TOUCH_TAU } from "../touch-expr.ts";
import type { Play, Voicing } from "./play-types.ts";

/** D504: the harpsichord's octave below on a strong beat, against its unison (a left hand's lower note, a little lighter). */
export const CONTINUO_OCTAVE = 0.7;

/** D420: an organ note held (Chip.note), as it was asked for, its registration and what has been done to it since. */
export interface Held {
  midi: number;
  at: number;
  end: number;
  v: Voicing;
  p: Play;
  sd: Sounding;
  reg: Registration;
  done: boolean;
  bend?: number;
  dyn?: number;
  shape?: number;
  muffled?: boolean;
}

/** D308: the longest time constant of a player's note let go (s): -40 dB in 4.6 of them, 115 ms. */
export const LIFT_TAU = 0.025;
/** D339: a piano string above the dampers (SampledInstrument.damper `undamped`) let go: it rings on, falling with this time constant (s). */
export const UNDAMPED_TAU = 0.6;

/** D405: the piano's dampers at most this many times slower (D389's sparing pedal, a trill's half-seated dampers). */
export const DAMP_MUL_MAX = 1.8;
/** D405: from C6 (MIDI 84) up, at most this (the top strings ring longest and brightest). */
export const DAMP_MUL_HIGH = 1.3;
export const DAMP_HIGH_FROM = 84;
/** D405: a damped piano string halted at most this long after its release (s): no tail left ringing. */
export const RELEASE_MAX_S = 1.5;
/** D405: the dampers' slowing a note takes (Play.dampMul), capped by register. */
export const dampMulFor = (midi: number, mul: number) => Math.max(0.5, Math.min(mul, midi >= DAMP_HIGH_FROM ? DAMP_MUL_HIGH : DAMP_MUL_MAX));

/** D302: VOCAL SYNTH's level against the other patches (its source normalised to its peak: measured, II/22 rendered offline). */
export const SING_GAIN = 3.4;

// D252: the player's own notes were a little brighter (2.5 dB) and louder (×1.12); D349, D358, D365: withdrawn, the player's notes the band's.

export interface Sounding {
  /** D427: `how`, a bowed note giving way to the next of its line (Patch.bow): a bow change or a slur (sound.ts giveWayFall); else its own release. */
  stop: (at?: number, how?: GiveWay) => void;
  /** Bend the note by some cents (the thumb's sideways wobble). */
  bend: (cents: number) => void;
  /** Glide to another pitch without a new attack (a held thumb slid on: glissando). D376: `tau`, the glide's time constant (s; the slide's own, glenn.ts slideGlideTau), else the sound's. */
  glide?: (midi: number, tau?: number, at?: number) => void;
  /** Darken and soften it (a wrong gesture: Bach's note, but muffled). */
  muffle?: () => void;
  /** D179: the note's dynamic now (1 as struck), changed smoothly while it sounds (a swell, a diminuendo). */
  dyn?: (level: number) => void;
  /** D311: the thumb moved sideways while holding: -1 (toward the soft side) .. 1 (toward the strong) from where it landed (touch-expr.ts holdValue); smoothed. */
  shape?: (s: number) => void;
  /** D335 (the lab's DYNAMICS, the recorded instruments): the note's level set to `level` (a factor, 1 as struck) by a linear ramp from `at` to `until` (s, the audio clock): a strike read after the onset. */
  trim?: (level: number, at: number, until: number) => void;
  /** D1055: a bowed note's answer to its bow (Play.bow; src/touch/bow.ts): its colour, a bow change, the bite, the spiccato's end. */
  bow?: (cmd: BowCmd) => void;
  /** D1061, D1065: a guitar note's answer to the hands and the amp (Play.guitar): the hard pick, the lean's feedback. */
  guitar?: (cmd: GuitarCmd) => void;
  /** D1158: a synthesizer's or chip's note's answer to the hands (Play.hands; src/touch/synth-hands.ts): the flick, the push, the shake. */
  synth?: (cmd: SynthCmd) => void;
}
/** D1055: what the bow asks of a bowed note (chip.ts sampledNote). */
export type BowCmd = { kind: "colour"; c: number } | { kind: "level"; db: number } | { kind: "vib"; cents: number } | { kind: "change"; aud: number; inNote?: boolean } | { kind: "bite" } | { kind: "ring"; k: number } | { kind: "spicc" } | { kind: "loure"; s: number; db: number } | { kind: "lifted"; gapS: number; spicc: boolean };

/** The part of an AudioParam rampTrim uses (a test's fake has it too). */
export interface TrimParam {
  value: number;
  setValueAtTime(v: number, t: number): unknown;
  linearRampToValueAtTime(v: number, t: number): unknown;
  cancelScheduledValues(t: number): unknown;
  cancelAndHoldAtTime?: (t: number) => unknown;
}
/** D335: a gain moved from `from` to `to` by a linear ramp over [at, until] (a step where until ≤ at), whatever was scheduled after `at` dropped: no click. */
export function rampTrim(a: TrimParam, from: number, to: number, at: number, until: number) {
  if (a.cancelAndHoldAtTime) a.cancelAndHoldAtTime(at);
  else a.cancelScheduledValues(at);
  a.setValueAtTime(from, at);
  if (until > at) a.linearRampToValueAtTime(to, until);
  else a.setValueAtTime(to, at);
}

/** D311: an automation taken from where it is now toward v, smoothly (no step, no zipper). */
export function retarget(a: AudioParam, v: number, now: number, tau = TOUCH_TAU) {
  if (a.cancelAndHoldAtTime) a.cancelAndHoldAtTime(now);
  else (a.cancelScheduledValues(now), a.setValueAtTime(a.value, now));
  a.setTargetAtTime(v, now, tau);
}
