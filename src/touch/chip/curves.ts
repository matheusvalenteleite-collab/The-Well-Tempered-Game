/** Voicing, impulses, the dark hall, curves, a silent wav. Moved from chip.ts (code audit, Phase 2, D1135); move only. */
import { deskSeatFor, patchFor, placeFor, preset } from "../sound.ts";
import type { Voicing } from "./play-types.ts";
import { CHIP_PAN, isPhone, PHONE_BASS_GAIN } from "./basics.ts";
import type { Timbre } from "./timbre.ts";
import { HALL } from "./envelopes.ts";

/** The voices' timbres and places (D167): the bass a triangle, the top voice the thinnest pulse, the inner ones fuller; spread left (low) to right (high). */
export function voicing(voice: number, count: number, _played = true): Voicing {
  const fromTop = voice;
  const bass = count > 1 && fromTop === count - 1;
  // D291: a phone's speaker gives almost nothing below 500 Hz, where the triangle has nearly all its
  // sound: there the bass is a pulse (its overtones carry the pitch), the one no voice near it uses.
  const phoneBass = bass && isPhone();
  const timbre: Timbre = phoneBass ? (count > 3 ? "pulse25" : "pulse50") : bass || count === 1 ? "triangle" : fromTop === 0 ? "pulse12" : fromTop === 1 && count > 3 ? "pulse25" : count > 3 ? "pulse50" : "pulse25";
  // D297: a period preset places its voices itself (within ±0.35) and may set an inner voice a shade lighter.
  const place = placeFor(voice, count);
  // D615: a computer's seat where the preset gives one (Preset.desk: BACH BRASS's two choirs); a phone's as before.
  const desk = isPhone() ? null : deskSeatFor(voice, count);
  // D365: CLASSIC CHIP (no patches) within ±0.35 (it spread ±0.45, the widest of any sound: D358); the others as before.
  const pan = desk !== null ? desk : place ? place.pan : count > 1 ? (0.5 - fromTop / (count - 1)) * (preset().slots === null ? 2 * CHIP_PAN : 0.9) : 0;
  // D169: the voice played is no louder than the others; it stands out by its colour in the box.
  // D645: and a sound's own bass on a phone (Preset.phoneBass: CLASSIC CHIP's).
  return { timbre, pan, gain: (phoneBass ? PHONE_BASS_GAIN * (preset().phoneBass ?? 1) : 1) * (place?.level ?? 1), patch: patchFor(voice, count), ...(bass ? { bass: true } : {}) };
}

/** A decaying stereo noise, for the room. */
export function impulse(ctx: AudioContext, seconds: number): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const b = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    let seed = 1234 + c * 77;
    for (let i = 0; i < len; i++) {
      seed = (seed * 16807) % 2147483647;
      d[i] = ((seed / 2147483647) * 2 - 1) * Math.pow(1 - i / len, 3);
    }
  }
  return b;
}

/**
 * D297, NOCTURNE 32-BIT's hall (and CHAMBER ORGAN's church): stereo noise decaying to -60 dB in `rt60` s, thin for its first
 * 12 ms (the early reflections) and darkening as it decays (a one-pole lowpass closing, as effects.ts's
 * hall with its brightness, 0.3 for the hall); `seconds` long. Seeded: the same hall every time.
 */
export function darkHall(ctx: BaseAudioContext, seconds: number, rt60 = HALL.rt60, brightness = HALL.brightness): AudioBuffer {
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * seconds);
  const b = ctx.createBuffer(2, len, sr);
  const tau = rt60 / Math.log(1000);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    let seed = 4321 + c * 97;
    let lp = 0;
    for (let i = 0; i < len; i++) {
      seed = (seed * 16807) % 2147483647;
      const t = i / sr;
      const k = Math.min(0.98, (1 - brightness) * 0.6 + (t / seconds) * 0.35);
      lp = lp * k + ((seed / 2147483647) * 2 - 1) * (1 - k);
      // Sparse before 12 ms: one sample in eight.
      const early = t < 0.012 ? (i % 8 === 0 ? 2.5 : 0) : 1;
      d[i] = lp * early * Math.exp(-t / tau) * Math.min(1, (len - i) / (0.05 * sr));
    }
  }
  return b;
}

/**
 * D302: a parameter moved with the clock from `from` to `to` (s), by `at` (a function of the clock),
 * in straight lines every `step` s: a sweep that goes on from note to note (it follows the clock, not
 * the note), as a single LFO across all the notes would.
 */
export function clocked(param: AudioParam, from: number, to: number, at: (x: number) => number, step = 0.08) {
  param.setValueAtTime(at(from), from);
  for (let x = from + step; x < to + step; x += step) param.linearRampToValueAtTime(at(x), x);
}

/** D297: a WaveShaper curve quantising -1..1 to 2^bits levels (a staircase, 8 points a step). */
export function stairCurve(bits: number): Float32Array<ArrayBuffer> {
  const levels = 2 ** bits;
  const n = Math.min(65536, levels * 8);
  const c = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    c[i] = Math.max(-1, Math.min(1, Math.round((x * levels) / 2) / (levels / 2)));
  }
  return c;
}

/** A tenth of a second of silence as a WAV (16-bit mono, 8 kHz), as a blob URL. */
export function silentWav(): string {
  const samples = 800;
  const buf = new ArrayBuffer(44 + samples * 2);
  const v = new DataView(buf);
  const str = (o: number, t: string) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF");
  v.setUint32(4, 36 + samples * 2, true);
  str(8, "WAVE");
  str(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true);
  v.setUint32(28, 16000, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, "data");
  v.setUint32(40, samples * 2, true);
  return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
}
