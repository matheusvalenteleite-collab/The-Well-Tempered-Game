/**
 * D1450 (listening page only; off by default, nothing a player hears): Bach's printed ornaments played in the French manner, after
 * Couperin, L'Art de toucher le clavecin (1716/1717) and d'Anglebert's table (1689), from which Bach's Explication (1720) descends
 * (docs/research/FRENCH-ORNAMENTS-HARPSICHORD.md, 3a). No note is added: only the sign's own notes, re-timed.
 * - The trill on a long note (tremblement appuyé): the upper note leaned on (the appui, about a third of the note, at most 0.5 s), then
 *   the beats, slow at first and quickening ("commencer plus lentement qu'ils ne finissent"), then the main note held to the end (the
 *   point d'arrêt, about the last 15%). A trill entered by a turn (Doppelt-Cadence) keeps its turn, the appui on its first upper note.
 * - The short wavy sign on a long note that is not reached from the step above: the same tremblement appuyé (it is the Explication's
 *   Trillo sign); on a short note, or from above, as before.
 * - The mordent on a long note (pincé double): its beats repeated (main, below, main, below, main), then the main note held; short notes
 *   as before.
 * - Grace notes stay on the beat, as the game already plays them ("frappe avec l'harmonie").
 * D1451: the band's accompaniment in the French manner (arpègement and tenues), likewise listening only: notes struck together spread from
 * the bass upward, a few ms apart; in the accompanying voices a note left by a leap rings on (style brisé) until its line moves by step,
 * the bar ends, or a bar's length has passed. No note added; only onsets moved by ms and lengths held.
 */
import type { TouchFugue } from "./fugue.ts";

/** D1450: the French manner on (the listening render sets it; nothing in the game does). */
export const FRENCH = { ornaments: false, band: false, spreadS: 0.02, spreadDownbeatS: 0.03, performed: false };

/** A note at least this long (s) takes the French trill and the pincé double; shorter ones are played as before ("si courts"). */
const LONG_S = 0.45;

/**
 * D1450: an ornament's realisation (`parts`: [onset, length, MIDI] in ticks; the main note last) re-timed in the French manner, for a note
 * of `dur` ticks at `on`, `secPerTick` seconds a tick, its first `graces` parts the printed grace notes. Returns `parts` unchanged where the
 * French manner plays it as the game does.
 */
export function frenchParts(parts: [number, number, number][], signs: string, on: number, dur: number, midi: number, secPerTick: number, graces = 0): [number, number, number][] {
  const noteS = dur * secPerTick;
  if (noteS < LONG_S || parts.length < 3) return parts;
  const N = midi;
  const isTrill = /[TtODU]/.test(signs);
  const wavy = /[Ww]/.test(signs) && !isTrill && parts.length === 4 && parts[0][2] > N; // not the snapped one from above (N U N)
  if (isTrill || wavy) {
    // The head before the appui (as the game realises the sign: a Doppelt-Cadence's turn from below, L N) kept as it is; the first upper
    // note is the appui; a turn written after it (the Doppelt-Cadence from above: U, then N L N) played quickly after the appui; then the beats.
    // (printed grace notes before the sign come first, as the game plays them: part of the head, never the appui)
    const firstU = parts.findIndex((p, i) => i >= graces && p[2] > N);
    if (firstU < 0) return parts;
    const U = parts[firstU][2];
    const head = parts.slice(0, firstU).map((p) => [...p] as [number, number, number]);
    const closing = parts[parts.length - 2][2] < N;
    const L = closing ? parts[parts.length - 2][2] : null;
    const bodyEnd = closing ? parts.length - 2 : parts.length - 1;
    let lastL = -1;
    for (let i = firstU + 1; i < bodyEnd; i++) if (parts[i][2] < N) lastL = i;
    const turn = lastL > 0 ? parts.slice(firstU + 1, Math.min(bodyEnd, lastL + 2)).map((p) => p[2]) : [];
    const start = head.length ? head[head.length - 1][0] + head[head.length - 1][1] : on;
    const end = on + dur;
    const spanS = (end - start) * secPerTick;
    const appuiS = Math.min(0.5, spanS / 3);
    const stopS = Math.max(0.12, spanS * 0.15);
    const tick = (s: number) => s / secPerTick;
    const out: [number, number, number][] = [...head];
    let t = start;
    out.push([Math.round(t), Math.max(1, Math.round(tick(appuiS))), U]);
    t += tick(appuiS);
    // The beats (a written turn after the appui their first notes): from 7 a second rising evenly to 12 over 0.6 s, until the point d'arrêt.
    const stopAt = end - tick(stopS) - (L !== null ? tick(1 / 12) : 0);
    const beats: [number, number, number][] = [];
    const after = turn.length ? turn[turn.length - 1] : U;
    const pitchAt = (k: number) => (k < turn.length ? turn[k] : ((k - turn.length) % 2 === 0) === (after === U) ? N : U);
    let el = 0;
    for (let k = 0; ; k++) {
      const rate = 7 + 5 * Math.min(1, el / 0.6);
      const d = 1 / rate;
      if (t + tick(d) > stopAt && beats.length >= turn.length + 2) break;
      if (t + tick(d) > end - tick(0.06)) break;
      beats.push([Math.round(t), Math.max(1, Math.round(tick(d))), pitchAt(k)]);
      t += tick(d);
      el += d;
    }
    // Too short for an appui and two beats: a trill "si court qu'il n'a ni appui, ni point d'arrêt", played as before.
    if (beats.length < turn.length + 2) return parts;
    // Ends on U before the held N, or on N before the closing L (never cutting into the written turn).
    while (beats.length > turn.length + 1 && (beats[beats.length - 1][2] === N) === (L === null)) {
      t -= beats[beats.length - 1][1];
      beats.pop();
    }
    if (beats.length < 1) return parts;
    t = beats[beats.length - 1][0] + beats[beats.length - 1][1];
    out.push(...beats);
    if (L !== null) {
      out.push([Math.round(t), Math.max(1, Math.round(tick(1 / 12))), L]);
      t += tick(1 / 12);
    }
    out.push([Math.round(t), Math.max(1, Math.round(end - t)), N]);
    return out;
  }
  if (/[Mm]/.test(signs) && !graces && parts.length === 3 && parts[1][2] < N) {
    // The pincé double: two beats on a long note, three on a very long one, each 50 ms; then the main note held.
    const Lm = parts[1][2];
    const beatsN = noteS >= 1.2 ? 3 : 2;
    const u = 0.05 / secPerTick;
    const out: [number, number, number][] = [];
    let t = on;
    for (let k = 0; k < beatsN; k++) {
      out.push([Math.round(t), Math.max(1, Math.round(u)), N], [Math.round(t + u), Math.max(1, Math.round(u)), Lm]);
      t += 2 * u;
    }
    out.push([Math.round(t), Math.max(1, Math.round(on + dur - t)), N]);
    return out;
  }
  return parts;
}

/**
 * D1452 (listening page only; FRENCH.performed off in the game): each trill and mordent a performance, not a template (the owner on round
 * one: "still robotic ... too identical"). Its shape is decided by its place in the music: a cadential trill (the line resolves by step as the
 * bass falls a fifth or rises a fourth) leans longest, starts slowest, and slows a little into its stop; a trill on a strong beat leans
 * moderately; a passing one hardly leans and shakes quickly. Within those bounds a fixed, seeded variation (the same every time: a player's
 * habit, never noise) sets the lean, the start and end speeds, the acceleration's length and curve, the stop, the long-short pairing of the
 * two notes (players rarely alternate evenly) and a slow wobble of the beats. Speeds after measured trills: piano recordings 8.6 to 12.1
 * notes a second (MERL TR2004-078), pianists on a Disklavier 10.1 +/- 1.5 (Performance of Piano Trills: Effects of Hands, Fingers, Notes and
 * Emotions); Couperin 1716: begin slower than you end, the gradation imperceptible. No harpsichord measurement of the lean or the acceleration
 * was found: those ranges are judgement. Loudness stays as it is: a harpsichord's quill gives every note nearly the same strength.
 * Pitches as frenchParts's: the sign's own notes only.
 */
export interface TrillPlace {
  cadential: boolean;
  strong: boolean;
  /** A number fixed for this note (its voice, onset, pitch): the same performance every time. */
  seed: number;
}
const rnd = (seed: number) => {
  let x = Math.abs(Math.floor(seed)) % 2147483646 || 1;
  return () => {
    x = (x * 16807) % 2147483647;
    return x / 2147483647;
  };
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function frenchPerformed(parts: [number, number, number][], signs: string, on: number, dur: number, midi: number, secPerTick: number, graces: number, place: TrillPlace): [number, number, number][] {
  const noteS = dur * secPerTick;
  if (parts.length < 2) return parts;
  const r = rnd(place.seed * 7919 + 17);
  const longEnough = noteS >= LONG_S && parts.length >= 3;
  const N = midi;
  const tick = (x: number) => x / secPerTick;
  const isTrill = /[TtODU]/.test(signs);
  const wavy = /[Ww]/.test(signs) && !isTrill && parts.length === 4 && parts[0][2] > N;
  if (longEnough && (isTrill || wavy) && parts.findIndex((p, i) => i >= graces && p[2] > N) >= 0) {
    const firstU = parts.findIndex((p, i) => i >= graces && p[2] > N);
    const U = parts[firstU][2];
    const head = parts.slice(0, firstU).map((p) => [...p] as [number, number, number]);
    const closing = parts[parts.length - 2][2] < N;
    const L = closing ? parts[parts.length - 2][2] : null;
    const bodyEnd = closing ? parts.length - 2 : parts.length - 1;
    let lastL = -1;
    for (let i = firstU + 1; i < bodyEnd; i++) if (parts[i][2] < N) lastL = i;
    const turn = lastL > 0 ? parts.slice(firstU + 1, Math.min(bodyEnd, lastL + 2)).map((p) => p[2]) : [];
    const start = head.length ? head[head.length - 1][0] + head[head.length - 1][1] : on;
    const end = on + dur;
    const spanS = (end - start) * secPerTick;
    // The place decides the ranges; the seed picks within them.
    const kind = place.cadential ? 2 : place.strong ? 1 : 0;
    const leanShare = [lerp(0.1, 0.22, r()), lerp(0.18, 0.34, r()), lerp(0.34, 0.5, r())][kind];
    const leanCap = [0.3, 0.55, 0.8][kind];
    const appuiS = Math.min(leanCap, spanS * leanShare);
    const startRate = [lerp(7, 9.5, r()), lerp(5.5, 8, r()), lerp(4.5, 6.5, r())][kind];
    const topRate = lerp(8.6, 12.1, r());
    const rampS = lerp(0.3, 0.9, r()) * (kind === 2 ? 1.2 : 1);
    const curve = lerp(0.7, 1.6, r());
    const stopShare = [lerp(0.1, 0.15, r()), lerp(0.12, 0.18, r()), lerp(0.18, 0.26, r())][kind];
    const stopS = Math.max(0.1, spanS * stopShare);
    const pair = lerp(0.03, 0.1, r()) * (r() < 0.5 ? 1 : -1); // the upper note's beats this much longer (or shorter) than the main note's
    const wobA = lerp(0.02, 0.05, r()), wobF = lerp(0.6, 1.4, r()), wobP = r() * 6.283;
    const slowInto = kind === 2 ? lerp(0.1, 0.2, r()) : 0; // a cadential trill eases before its stop
    const out: [number, number, number][] = [...head];
    let t = start;
    out.push([Math.round(t), Math.max(1, Math.round(tick(appuiS))), U]);
    t += tick(appuiS);
    const stopAt = end - tick(stopS) - (L !== null ? tick(1 / 10) : 0);
    const after = turn.length ? turn[turn.length - 1] : U;
    const pitchAt = (k: number) => (k < turn.length ? turn[k] : ((k - turn.length) % 2 === 0) === (after === U) ? N : U);
    const beats: [number, number, number][] = [];
    let el = 0;
    for (let k = 0; ; k++) {
      const ramp = Math.min(1, el / rampS) ** curve;
      let rate = startRate + (topRate - startRate) * ramp;
      const left = (stopAt - t) * secPerTick;
      if (slowInto && left < 0.25) rate *= 1 - slowInto * (1 - left / 0.25);
      const p = pitchAt(k);
      const d = (1 / rate) * (1 + (p === U ? pair : -pair)) * (1 + wobA * Math.sin(wobF * 6.283 * el + wobP));
      if (t + tick(d) > stopAt && beats.length >= turn.length + 2) break;
      if (t + tick(d) > end - tick(0.06)) break;
      beats.push([Math.round(t), Math.max(1, Math.round(tick(d))), p]);
      t += tick(d);
      el += d;
    }
    if (beats.length < turn.length + 2) return parts;
    while (beats.length > turn.length + 1 && (beats[beats.length - 1][2] === N) === (L === null)) beats.pop();
    t = beats[beats.length - 1][0] + beats[beats.length - 1][1];
    out.push(...beats);
    if (L !== null) {
      const ld = lerp(0.08, 0.11, r());
      out.push([Math.round(t), Math.max(1, Math.round(tick(ld))), L]);
      t += tick(ld);
    }
    out.push([Math.round(t), Math.max(1, Math.round(end - t)), N]);
    return out;
  }
  if (longEnough && /[Mm]/.test(signs) && !graces && parts.length === 3 && parts[1][2] < N) {
    // The pincé: one to three beats by the note's length and place, each 38 to 62 ms, the first a little longer or shorter than the rest.
    const Lm = parts[1][2];
    const beatsN = place.cadential || noteS >= 1.2 ? (r() < 0.6 ? 3 : 2) : noteS >= 0.7 || place.strong ? 2 : r() < 0.5 ? 1 : 2;
    const u0 = lerp(0.038, 0.062, r());
    const firstX = lerp(0.85, 1.25, r());
    const out: [number, number, number][] = [];
    let t = on;
    const lean = lerp(-0.18, 0.18, r()); // the main note of each beat this much longer (or shorter) than the note below
    for (let k = 0; k < beatsN; k++) {
      const u = tick(u0 * (k === 0 ? firstX : lerp(0.82, 1.18, r())));
      const a = Math.max(1, Math.round(u * (1 + lean))), b = Math.max(1, Math.round(u * (1 - lean)));
      out.push([Math.round(t), a, N], [Math.round(t + a), b, Lm]);
      t += a + b;
    }
    out.push([Math.round(t), Math.max(1, Math.round(on + dur - t)), N]);
    return out;
  }
  // Every other ornament (a turn, a slide, a mordent with its turn, a trill after printed grace notes, a long appoggiatura): the same notes,
  // their quick notes a little faster or slower and unequal by this one's seed, as no two a player makes are alike; the last held to the end.
  if (parts.length >= 2) {
    const quickScale = lerp(0.8, 1.22, r());
    const tilt = lerp(-0.12, 0.12, r());
    const out: [number, number, number][] = [];
    let t = on;
    const n = parts.length - 1;
    for (let k = 0; k < n; k++) {
      const long = parts[k][1] * secPerTick > 0.2; // a long appoggiatura: its length by taste, within 12%
      const f = long ? lerp(0.88, 1.12, r()) : quickScale * (1 + tilt * (n > 1 ? (2 * k) / (n - 1) - 1 : 0));
      const d = Math.max(1, Math.round(parts[k][1] * f));
      out.push([Math.round(t), d, parts[k][2]]);
      t += d;
    }
    if (t >= on + dur - 1) return parts;
    out.push([Math.round(t), Math.max(1, Math.round(on + dur - t)), parts[n][2]]);
    return out;
  }
  return parts;
}

/** D1451: the accompanying voices of the pieces on the listening page (the melody's voice not among them). */
export const FRENCH_ACCOMPANIMENT: Record<string, number[]> = { "bwv988-00": [1, 2], bwv791: [2] };

const spreadCache = new Map<string, Map<string, number>>();
/** D1451: a note's place in the chord struck with it (0 the lowest; -1 alone), by "voice:onset", over the written voices. */
function chordRanks(f: TouchFugue): Map<string, number> {
  let m = spreadCache.get(f.id);
  if (m) return m;
  m = new Map();
  const by = new Map<number, { v: number; midi: number }[]>();
  f.voices.forEach((vn, v) => vn.forEach((n) => (by.get(n[0]) ?? by.set(n[0], []).get(n[0])!).push({ v, midi: n[2] })));
  for (const [on, list] of by) {
    if (list.length < 2) continue;
    list.sort((a, b) => a.midi - b.midi).forEach((x, r) => m!.set(`${x.v}:${on}`, r));
  }
  spreadCache.set(f.id, m);
  return m;
}

/** D1451: how late (s) a note of `voice` at `on` sounds, spread from the bass upward (0 alone or lowest). */
export function spreadDelay(f: TouchFugue, voice: number, on: number, barStart: boolean): number {
  const r = chordRanks(f).get(`${voice}:${on}`) ?? 0;
  return r * (barStart ? FRENCH.spreadDownbeatS : FRENCH.spreadS);
}

/**
 * D1451: the tenue: the length (ticks) an accompanying voice's note of a beat or less (not an ornamented one) rings, held over while its line leaps away (a broken chord), until the
 * line returns within a step of it or to it, or the bar ends, at most a bar from its onset; its written length where the next note is a step.
 */
export function tenueLength(f: TouchFugue, voice: number, on: number, dur: number, barEnd: number): number {
  // Only a note of a beat or less (a long note's sound has died away by its end: holding it changes nothing one can hear).
  if (!(FRENCH_ACCOMPANIMENT[f.id] ?? []).includes(voice) || dur > f.tpq) return dur;
  const vn = f.voices[voice];
  const i = vn.findIndex((n) => n[0] === on);
  if (i < 0 || i + 1 >= vn.length) return dur;
  const me = vn[i][2];
  const next = vn[i + 1];
  if (next[0] > on + dur || Math.abs(next[2] - me) < 3) return dur;
  let until = barEnd;
  for (let k = i + 1; k < vn.length && vn[k][0] < barEnd; k++)
    if (Math.abs(vn[k][2] - me) <= 2) {
      until = vn[k][0];
      break;
    }
  return Math.max(dur, until - on);
}
