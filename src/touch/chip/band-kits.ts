/** The Latin and rock kits and grooves. Moved from chip.ts (code audit, Phase 2, D1135); move only. */
import type { LatinBand, LatinPiece } from "../latin-drums.ts";
import type { KitPiece as RockPiece, RockStyle } from "../rock-drums.ts";
import { ABBEY_DRUMS, psychKit, type KitBus } from "../psych-drums.ts";

/**
 * D520 SALSA's and D522 CHORINHO's percussion (chip.ts Chip.latin, latin-drums.ts): the kit's `level` (measured: where
 * JAZZ QUARTET's brushes sit under their band, the bass heard through a phone's speaker), a phone's share, the cut under
 * `hp` Hz (the bass's room: the surdo and the tumba keep their thump above it), the share of the room (`send`); each
 * piece's level (the recordings evened in the build) and its seat (`pan`, seen from the room: salsa's congas right of
 * the band's middle, the bongos left, the timbales behind a little left, the clave in the middle; chorinho's pandeiro
 * in the middle, the tamborim left, the agogo right, the ganza left, the surdo behind).
 */
export const LATIN_KIT: { level: number; phone: number; hp: number; send: number; band: Readonly<Record<LatinBand, number>>; pieces: Readonly<Record<LatinPiece, readonly [level: number, pan: number]>> } = {
  level: 0.54,
  phone: 1.57,
  hp: 90,
  send: 0.1,
  // Each band's share (D522: CHORINHO's regional measured 1.4 dB under where JAZZ's brushes sit). D923: SALSA's bells, clave
  // and cáscara (its brightest, its own pieces) softer (bell 0.42, bellLow 0.45, timbalBell 0.38, cascara 0.45 before), its
  // share 1 dB under (1 before).
  band: { salsa: 0.89, chorinho: 1.17 },
  pieces: {
    conga: [0.9, 0.22],
    slap: [0.8, 0.22],
    tumba: [0.9, 0.3],
    bongoHi: [0.7, -0.24],
    bongoMute: [0.55, -0.24],
    bongoLo: [0.7, -0.2],
    bell: [0.34, -0.2],
    bellLow: [0.38, -0.2],
    timbalBell: [0.32, -0.1],
    clave: [0.45, 0.04],
    hembra: [0.75, -0.12],
    macho: [0.7, -0.08],
    rimshot: [0.7, -0.1],
    cascara: [0.36, -0.1],
    pandJingle: [0.5, 0.04],
    pandHit: [0.55, 0.04],
    pandBass: [0.9, 0.04],
    pandSlap: [0.75, 0.04],
    surdo: [1, 0],
    tamborim: [0.5, -0.2],
    agogoHi: [0.3, 0.22],
    agogoLo: [0.32, 0.22],
    ganza: [0.35, -0.24],
    // MECH.choroPerc "pandeiro" (D1183): the real pandeiro in the middle, a little forward of D522's (D1176: levels with its jingles).
    pdBass: [0.45, 0.04],
    pdTip: [2.75, 0.04],
    pdHeel: [1.7, 0.04],
    pdSlap: [1.9, 0.04],
  },
};
/** PROTOTYPE (MECH.choroPerc): the new pandeiro's own cut (Hz; else LATIN_KIT.hp): the fingertips, the heel and the slap kept
 * out of the seven-string's octave; D1176: the heel's thud (the "tom" in it) out too. */
export const LATIN_HP: Readonly<Partial<Record<LatinPiece, number>>> = { pdTip: 250, pdHeel: 300, pdSlap: 220 };
/** PROTOTYPE: the new pandeiro's top (Hz). D1168 had 4-5 kHz (the regional's broadcast colour, D548), which took away its
 * jingles (5-12 kHz: 31-70 % of a fingertip's energy, 4-6 % left) and left a frame drum: a tom and a kick (the owner: "a drum
 * kit"). D1176: the jingles kept, only the air over them eased. */
export const LATIN_LP: Readonly<Partial<Record<LatinPiece, number>>> = { pdTip: 11000, pdHeel: 11000, pdSlap: 11000, pdBass: 11000 };
/** D1176: a piece with a LATIN_LP joins past the master's soften (chip.ts: its 6.5 kHz lowpass, Q 0.5, is 6 dB down at 6.5 kHz
 * and 12 at 10: the jingles' band); its own top above stands for it. */
export const PD_AROUND_SOFTEN = true;
/** D1176: the new pandeiro's shelf where its band is slimmed (chip.ts latinHit): its jingles' octave given back. */
export const PD_SLIM_SHELF = { hz: 7000, db: 6 } as const;
/**
 * D1184 (MECH.choroTamborim "new"): the real tamborim's level and seat (in place of LATIN_KIT.pieces.tamborim; CHORO_ENSEMBLE's
 * change on it as on D522's). Matched in the mix so only the sound changes: the tamborim alone, II/1's prelude and fugue on a
 * phone, the same loudness as D522's (the D1184 row).
 */
export const TAMB_NEW: readonly [level: number, pan: number] = [0.69, -0.2];
/**
 * D1181, CHORINHO's percussion as a regional's light percussion (MECH.choroPerc "pandeiro", the game's since D1183; the owner on D1176's B: the
 * pandeiro "sitting too high in the mix. Percussion should not overtake the music"): each piece's change (dB) on its
 * LATIN_KIT level, and the pieces given their own top (Hz) and joined past the master's soften as the pandeiro is
 * (PD_AROUND_SOFTEN: the ganzá is its 5-12 kHz, 88-92 % of its energy; the soften took 11-12 dB of it). Measured on II/1's
 * prelude and fugue (phone): see the D1181 row.
 */
export const CHORO_ENSEMBLE: { db: Readonly<Partial<Record<LatinPiece, number>>>; lp: Readonly<Partial<Record<LatinPiece, number>>> } = {
  db: { pdBass: -4, pdTip: -4, pdHeel: -4, pdSlap: -4, surdo: -5, tamborim: 4, agogoHi: 9, agogoLo: 9, ganza: 12 },
  lp: { ganza: 9000 },
};
/** D520/D522: the band a groove's percussion is. */
export const LATIN_GROOVE: Readonly<Record<string, LatinBand>> = { salsaBand: "salsa", choroBand: "chorinho" };
/**
 * D523, ABBEY ROAD's drums, and D525, KRAUTROCK's (chip.ts Chip.rockDrums: rock-drums.ts on Big Rusty Drums): each piece's
 * level against the others (the recordings first evened to `ref` LUFS: ROCK_KIT_RMS), the kit's `level` (measured: as
 * far under its band as JAZZ QUARTET's brushes under theirs, the D523 and D525 rows), a phone's `phone` share, the cut
 * under `hp` Hz (the bass's room: the kick's thump kept, its boom not), the share of the preset's room (`send`), the
 * seats (`pan`, seen from the room: the kit behind, a little left, the hi-hat left of it, the floor tom right), and the
 * strokes' own variation (`vary`: each stroke's level within ±`db` dB and its pitch within ±`cents`, a hash of its time:
 * no two strokes the same recording played the same, as no drummer strikes twice alike). `styles`: each band's own.
 */
/** D931: ABBEY ROAD's kit before D2034 (its "today" drummer). */
export const ABBEY_TODAY_KIT = { level: 0.84, phone: 1.8, send: 0.14 };
export const ROCK_DRUMS = {
  ref: -30,
  hp: 45,
  vary: { db: 1, cents: 8 },
  // D931: the cymbals softer (hat 0.34, openhat 0.32, crash 0.42, ride 0.3 before): the kit's top, the mix's most over 7 kHz.
  pieces: { kick: 0.7, snare: 0.62, rim: 0.5, hat: 0.28, openhat: 0.27, crash: 0.34, ride: 0.25, tomHigh: 0.55, tomLow: 0.6 } as Record<RockPiece, number>,
  pan: { kick: -0.06, snare: -0.08, rim: -0.08, hat: -0.2, openhat: -0.2, crash: 0.06, ride: 0.1, tomHigh: -0.12, tomLow: 0.08 } as Record<RockPiece, number>,
  styles: {
    // D931: each 1.5 dB under (1 before): the bands calmer.
    // D2034: the psychedelic drummers on PSYCH's kit settings (psych-drums.ts PSYCH_KIT); "today" as D931 left it.
    get abbey() {
      return ABBEY_DRUMS.variant === "today" ? ABBEY_TODAY_KIT : psychKit(ABBEY_DRUMS.variant);
    },
    // D2017: BEATLES' own style (ABBEY ROAD unchanged, awaiting a psychedelic redo).
    beatles: { level: 0.84, phone: 1.8, send: 0.14 },
    motorik: { level: 0.84, phone: 1.25, send: 0.08 },
  } as Record<RockStyle, { level: number; phone: number; send: number; damp?: Partial<Record<RockPiece, number>>; bus?: KitBus; choke?: boolean }>,
};
/** D523: the groove each rock band's drums play (sound.ts Preset.groove), by style. */
export const ROCK_GROOVES: Readonly<Record<string, RockStyle>> = { abbeyRock: "abbey", beatlesRock: "beatles", motorik: "motorik" };
