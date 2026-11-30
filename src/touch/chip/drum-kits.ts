/** The recorded drum kits (jazz, pet, bossa, brush, KIT_DRUMS). Moved from chip.ts (code audit, Phase 2, D1135); move only. */
import type { Fill } from "../jazz-drums.ts";
import type { LatinPlan } from "../latin-drums.ts";
import type { TouchFugue } from "../fugue.ts";
import type { DrumStyle, KitPiece } from "../drum-presets.ts";

/**
 * D503, JAZZ QUARTET's brushes (chip.ts Chip.brushes): each piece's level against the others (`tap`, `stir`, `flutter`,
 * `ride`, `foot`, the recordings first evened to `ref` dB: BRUSH_RMS), the kit's `level` (measured: under the band, the
 * bass heard through a phone's speaker), a phone's `phone` share, the cut under `hp` Hz (the bass's room), the share of
 * the club (`send`), and the seats (`pan`: Connie Kay behind, a little left; the ride left, the hi-hat right of him).
 */
export const JAZZ_DRUMS = {
  level: 2,
  phone: 1,
  hp: 150,
  send: 0.12,
  ref: -30,
  tap: 0.55,
  stir: 0.8,
  flutter: 0.5,
  ride: 0.3,
  foot: 0.32,
  pan: { tap: -0.06, stir: -0.06, flutter: -0.06, ride: -0.14, foot: 0.02 },
} as const;
/**
 * D524, PET SOUNDS' drums (chip.ts Chip.petDrums: pet-drums.ts on petKit and the timpani): each piece's level (the files as
 * recorded), the kit's `level` (measured: where JAZZ QUARTET's brushes sit against their band), a phone's share, the cut
 * under `hp` Hz (the bass's room; the bass drum's and the timpani's own `lowHp`, their thump kept), each piece's share of
 * the echo chamber, and the seats (the kit behind, a little left; the timpani behind, right).
 */
export const PET_DRUMS = {
  level: 3.5,
  phone: 1.8,
  hp: 150,
  lowHp: 45,
  kick: 0.5,
  snare: 0.35,
  tomHigh: 0.35,
  tomLow: 0.4,
  crash: 0.22,
  tamb: 0.3,
  timp: 0.55,
  /** D581: the sleigh bells (synthesised: pet-drums.ts's on the beat), their level, a shake's jingles. */
  sleigh: 0.11,
  send: { kick: 0.04, snare: 0.3, tomHigh: 0.2, tomLow: 0.2, crash: 0.15, tamb: 0.12, timp: 0.25, sleigh: 0.18 },
  pan: { kick: -0.06, snare: -0.08, tomHigh: -0.12, tomLow: -0.02, crash: -0.14, tamb: 0.1, timp: 0.16, sleigh: 0.2 },
} as const;
/**
 * D521, BOSSA NOVA's drums (chip.ts Chip.bossaDrums: bossa-drums.ts on the brush kit and Big Rusty's cross-stick and bass
 * drum): each piece's level (the brushes' recordings evened to JAZZ_DRUMS.ref first; the rim and the kick as recorded), the
 * kit's `level` (measured: where JAZZ QUARTET's brushes sit against their band), a phone's share, the cut under `hp` Hz (the
 * bass's room; the bass drum's own `kickHp`, its felt thump kept), the room's share, and the seats (behind, a little right of
 * the bass; the rim on the left of the kit, the hi-hat on the right).
 */
export const BOSSA_DRUMS = {
  level: 2.35,
  phone: 1.7,
  hp: 150,
  kickHp: 55,
  send: 0.1,
  tap: 0.5,
  stir: 0.7,
  flutter: 0.45,
  ride: 0.26,
  foot: 0.3,
  rim: 0.3,
  kick: 0.42,
  pan: { tap: 0.06, stir: 0.06, flutter: 0.06, ride: -0.02, foot: 0.12, rim: 0.0, kick: 0.06 },
} as const;
/** D521: a brush kit's levels and seats (JAZZ_DRUMS, BOSSA_DRUMS). */
export type BrushKit = { level: number; phone: number; hp: number; send: number; tap: number; stir: number; flutter: number; ride: number; foot: number; pan: { tap: number; stir: number; flutter: number; ride: number; foot: number } };
/** D503: the brush recordings' loudness as prepared (dB, K-weighted over each file: tools/playback/jazz/build_jazz.py). */
export const BRUSH_RMS: Readonly<Record<number, number>> = { 48: -46, 49: -43.8, 50: -38.7, 51: -41.1, 52: -35.5, 53: -37.3, 54: -24.6, 55: -24.8, 60: -26.9, 62: -26.9, 64: -26.9, 65: -26.9, 72: -49.7, 74: -43.8, 76: -41.5, 84: -30, 85: -29, 86: -31.4, 87: -27.9 };
/** D503: what the game tells the rhythm section about a beat (proto-game.ts): its tick and beat, the piece's fills and end (ticks), Busoni's level there. */
export interface GrooveContext {
  tick: number;
  beat: number;
  fills: readonly Fill[];
  end: number;
  dynDb?: number;
  /** D520/D522: the piece's plan for SALSA's and CHORINHO's percussion (latin-drums.ts latinPlan). */
  latin?: LatinPlan;
  /** D514, D523: the piece (the drum presets read its form, its keys, its chosen drummer; ABBEY ROAD's and KRAUTROCK's drums its form: rock-drums.ts formOf; D521: BOSSA NOVA's its form: bossa-drums.ts bossaPlan; D524: PET SOUNDS' its form and its bass, pet-drums.ts petPlan). */
  piece?: TouchFugue;
}

/**
 * D514, the drum presets' recorded kits (chip.ts Chip.kit): the kit's level against the band (`level`, measured: D514's
 * table, under the music as JAZZ QUARTET's brushes are), a phone's share, the cut under the bass (`hp`: the timpani's
 * lower, their fundamentals are the point), the room's share, each piece's level after the recordings are evened to
 * `ref` dB (KIT_RMS), and the seats (a drummer's kit as heard from the front, within ±0.3).
 */
export const KIT_DRUMS = {
  level: 4.2,
  // Each style's share (the drums alone measured against I/12's band: about 11 LU under it, D514's table); the synthesized kits on chip.ts drum's scale.
  // D529: each set to -43 LUFS alone on the phone model (I/2 bars 3-14), 15.5 dB under the bands' median there (-27.5),
  // where JAZZ QUARTET's brushes sit under theirs (14.7): D514's kits stood 7-14 dB louder (8-11 under; the timpani 1.7).
  // (jazz and machine are written styles now, drum-grids.ts SWING and 808: these their levels.)
  style: { rock: 0.44, jazz: 0.44, frame: 0.38, timpani: 0.08, chip: 3.3, machine: 3.4, brushes: 1 } satisfies Record<DrumStyle, number>,
  phone: 1.2,
  // A phone's speaker has nothing under about 600 Hz: the timpani's and the bass drum's fundamentals (87-200 Hz) are
  // lost and the drums measured -50 LUFS there. On a phone their harmonics are made (a soft clip, the way a phone's own
  // "bass enhancer" implies a fundamental it cannot play) and given above phoneLow.hp.
  // The harmonics' level by style (measured on the phone model, a 600 Hz high-pass, against the band: I/12 bars 1-11 on
  // VOCAL SYNTH, D514's table, about 10.5 LU under it): the timpani's -50 LUFS raised to it, the drum machine's sine
  // kick and toms with them; the full-band level as before, so headphones on a phone hear the kit as elsewhere.
  phoneLow: { drive: 6, hp: 450, lp: 3200, level: 1.6, style: { rock: 1, jazz: 1, frame: 1, timpani: 4.2, chip: 0, machine: 7, brushes: 0 } satisfies Record<DrumStyle, number> },
  // The jazz kit's share on a phone (its ride carries there: measured 9.4 LU under the band, so 1.4 dB less).
  phoneStyle: { rock: 1, jazz: 0.85, frame: 1, timpani: 0.84, chip: 1, machine: 0.8, brushes: 1 } satisfies Record<DrumStyle, number>,
  hp: 120,
  timpHp: 55,
  send: 0.1,
  ref: -20,
  piece: { kick: 0.8, snare: 0.62, rim: 0.5, hat: 0.34, openhat: 0.32, crash: 0.36, ride: 0.42, tomHigh: 0.58, tomLow: 0.62, clap: 0.5, tamb: 0.36, shaker: 0.3, congaHigh: 0.52, congaLow: 0.62, bongo: 0.48, triangle: 0.26, bassDrum: 0.6, timp: 0.85, sideDrum: 0.5, fieldDrum: 0.56, tabor: 0.52, drumStick: 0.34, frameDum: 0.6, frameTek: 0.42, castanets: 0.44, cymbals: 0.34, woodblock: 0.42, claves: 0.36, templeHi: 1, templeLo: 1, ratchet: 1, slapstick: 1, whistleUp: 1, whistleDown: 1, bonk: 1, malletHigh: 1, malletLow: 1, cymSwell: 1, brush: 1 } satisfies Record<KitPiece, number>,
  pan: { kick: 0, snare: -0.05, rim: -0.05, hat: 0.18, openhat: 0.18, crash: -0.22, ride: -0.18, tomHigh: 0.1, tomLow: -0.12, clap: 0, tamb: 0.22, shaker: 0.15, congaHigh: 0.12, congaLow: -0.08, bongo: 0.2, triangle: 0.25, bassDrum: 0, timp: -0.1, sideDrum: -0.06, fieldDrum: 0.04, tabor: -0.04, drumStick: -0.06, frameDum: -0.06, frameTek: 0.1, castanets: 0.14, cymbals: -0.2, woodblock: 0.16, claves: -0.14, templeHi: 0.2, templeLo: -0.12, ratchet: 0.24, slapstick: -0.1, whistleUp: 0.3, whistleDown: -0.3, bonk: 0, malletHigh: 0.12, malletLow: -0.12, cymSwell: -0.2, brush: 0.06 } satisfies Record<KitPiece, number>,
} as const;
