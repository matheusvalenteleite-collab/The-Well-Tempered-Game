/** Texture gain: onsets, held notes, accents. Moved from chip.ts (code audit, Phase 2, D1135); move only. */
import type { TouchFugue } from "../fugue.ts";
import { playedTempo } from "../played-tempo.ts";

/** D601: a fugue's first attack (any voice), memoised. */
const firstOn = new Map<string, number>();
export function firstOnset(f: TouchFugue): number {
  let t = firstOn.get(f.id);
  if (t === undefined) {
    t = Infinity;
    for (const v of f.voices) for (const n of v) if (n[0] < t) t = n[0];
    if (!Number.isFinite(t)) t = 0;
    firstOn.set(f.id, t);
  }
  return t;
}
/**
 * D601: the drums' share of the band's texture at a tick: the voices sounding over the TEXTURE_S after it (each voice
 * the share of the window its notes fill), against all the fugue's voices, as an amplitude (the energy's square root),
 * at least TEXTURE_FLOOR where any sounds; 0 where none does (before the first note, a general rest, after the last).
 */
export const TEXTURE_S = 0.4;
export const TEXTURE_FLOOR = 0.12;
/** D607: under this share (one held note dying, of four voices) the drums hold off altogether. */
export const TEXTURE_SILENT = 0.075;
/** D607: a note's share of the texture as it is held: e^(-held/HELD_S), at least HELD_MIN. */
export const HELD_S = 2;
export const HELD_MIN = 0.25;
/** D601: the texture's exponent on the amplitude (one voice of four: 1/4, 12 dB under the four (D607: 0.75 before)). */
export const TEXTURE_EXP = 1;
/** D601: the lowest voice's share of the texture (a phone's speaker hears the bass through its overtones only). */
export const BASS_TEXTURE = 0.5;
/** D601: a roll's or a fill's strokes at this share; an accent at most this; the strokes after the last chord's attack at this. */
export const ROLL_SHARE = 0.65;
export const ACCENT_MAX = 0.55;
export const RING_SHARE = 0.3;
const lastOn = new Map<string, number>();
export function lastOnset(f: TouchFugue): number {
  let t = lastOn.get(f.id);
  if (t === undefined) {
    t = 0;
    for (const v of f.voices) for (const n of v) if (n[0] > t) t = n[0];
    lastOn.set(f.id, t);
  }
  return t;
}
const texMemo = new Map<string, { span: number; at: Float32Array }>();
export function textureGain(f: TouchFugue, tick: number): number {
  const texKey = `${f.id}:${playedTempo(f.id)}`;
  let m = texMemo.get(texKey);
  if (!m) {
    // per sixteenth of a beat: the sounding voices' share of the window from there
    const span = Math.max(1, Math.round(f.tpq / 8));
    const tps = (playedTempo(f.id) * f.tpq) / 60;
    // D607: a held note's share falling as it is held (a plucked or struck note dies away; a held one counted less)
    const held = (s: number) => Math.max(HELD_MIN, Math.exp(-Math.max(0, s) / HELD_S));
    const n = Math.ceil(f.length / span) + 2;
    const cover = new Float32Array(n);
    f.voices.forEach((v, u) => {
      const w = u === f.voices.length - 1 && f.voices.length > 1 ? BASS_TEXTURE : 1;
      for (const [on, dur] of v) for (let i = Math.floor(on / span); i * span < on + dur && i < n; i++) cover[i] += w * held((i * span - on) / tps) * Math.min(1, (Math.min(on + dur, (i + 1) * span) - Math.max(on, i * span)) / span);
    });
    const win = Math.max(1, Math.round((tps * TEXTURE_S) / span));
    const at = new Float32Array(n);
    let acc = 0;
    for (let i = n - 1; i >= 0; i--) {
      acc += cover[i] - (i + win < n ? cover[i + win] : 0);
      at[i] = Math.max(0, acc / win);
    }
    m = { span, at };
    texMemo.set(texKey, m);
  }
  const i = Math.max(0, Math.min(m.at.length - 1, Math.floor(tick / m.span)));
  const s = m.at[i] / (f.voices.length > 1 ? f.voices.length - 1 + BASS_TEXTURE : 1);
  if (s < TEXTURE_SILENT) return 0;
  return Math.max(TEXTURE_FLOOR, Math.min(1, s ** TEXTURE_EXP));
}
/**
 * D623: an effect's share at a tick (world-sfx.ts, Chip.scheduleSfx): the drums' thinning (D601/D607): 0 before the first
 * note, 0 past the last chord's attack, else the band's texture over the 400 ms after it (0 in a general rest).
 */
export function sfxShare(f: TouchFugue, tick: number): number {
  if (tick < firstOnset(f) - 1 || tick > lastOnset(f)) return 0;
  return textureGain(f, tick);
}
