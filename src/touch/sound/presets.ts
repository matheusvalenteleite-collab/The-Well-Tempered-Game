/** The sounds (PRESETS), their seats, the trial sounds, and the octave seats merged in. Moved from sound.ts (code audit, Phase 2, D1119); move only. */
import { capellaPieces } from "./capella-seats.ts";
import { BAND_CHAINS, type ChainSpec, SYNTH_BAND_CHAINS } from "../band-fx.ts";
import type { Slim } from "../sampled.ts";
import { OCTAVE_SEATS } from "../octave-seats.ts";
import type { PatchId } from "./patches.ts";
import { CHORO_FLUTE_SEAT, TRUMPET_ALTO } from "./patch-tuning.ts";

export type Groove = "rock" | "jazz" | "bossa" | "brushes" | "chamber" | "chipMarch" | "chipDrive" | "chipHalf" | "chipArcade" | "chipBounce" | "chipFunk" | "cr78" | "funk808" | "analogRock" | "analogSoft"
  // D200: loops once given to single fugues (withdrawn in D208).
  | "tactus" | "lament" | "toccata" | "gigue" | "passepied" | "minuet" | "sarabande" | "gavotte" | "overture" | "triplet"
  // D503: JAZZ QUARTET's brushes (jazz-drums.ts: a pattern per metre on the game's beat, the scripted fills).
  | "brushJazz"
  // D520 SALSA's and D522 CHORINHO's percussion (latin-drums.ts: the clave, the bells and the congas; the pandeiro and the surdo).
  | "salsaBand"
  | "choroBand"
  // D523: ABBEY ROAD's rock drums; D525: KRAUTROCK's motorik beat (rock-drums.ts: the fugue's own form, the rock kit).
  | "abbeyRock"
  | "motorik"
  // D521: BOSSA NOVA's drums (bossa-drums.ts: the bossa on the score's eighths, the piece's form).
  | "bossaNova"
  // D524: PET SOUNDS' drums (pet-drums.ts: a 1966 ballad's kit, the tambourine, the timpani's rhythm, the piece's form).
  | "petSounds";
/** The drums' sound: a band's kit, a console's noise channel, an analog drum machine's circuits; D503: the recorded brush kit (Swirly Drums); D520/D522: the recorded Latin percussion (VCSL); D523: the rock kit. */
// D527: and the drum library's synthesized kits (drum-grids.ts): a 909, a LinnDrum, a glitch kit.
// D568-D569: an arcade's chip kit (ARCADE) and a modern analog kit read from the score (SCORE SYNTH).
export type Kit = "acoustic" | "chip" | "analog" | "brushes" | "latin" | "rock" | "bossa" | "pet" | "tr909" | "linn" | "glitch" | "arcade" | "synth" | "lm1" | "industrial";

/** D297: the presets' own effects (chip.ts: the SNES's echo, and the reverbs of REVERBS). */
export type FxKind = "spc" | "echo" | "hall" | "cathedral" | "plate" | "space" | "spring" | "salon" | "band" | "chamber" | "club" | "studio" | "inner" | "bossa" | "goldStar";

export interface Preset {
  id: string;
  name: string;
  /** The voices' instruments from the top down: top, upper inner, inner, lower inner, bass. Null: the classic chip sound. */
  slots: [PatchId, PatchId, PatchId, PatchId, PatchId] | null;
  /** A band's rhythm section, always. */
  groove?: Groove;
  /** D181, D193: ACOUSTIC, CHIP and MOOG: a drum loop, when DRUMS is on; and its kit. */
  drums?: Groove;
  kit?: Kit;
  /** The room's share (0.16 by default; the bands more). D297: 0, the shared room off while it plays (chip.ts `period`). */
  room?: number;
  /**
   * D297: the preset's own effect, fed by its patches' `send` (chip.ts `fxInput`): "spc", the SNES's
   * echo (80 ms, feedback 0.35 through a 2.8 kHz lowpass and a 300 Hz high-pass); "hall", the
   * PlayStation's dark half-rate reverb (25 ms pre-delay, the send high-passed at 350 Hz, RT60 about
   * 1.9 s, the return lowpassed at 5.5 kHz); D302: "cathedral", PIPE ORGAN's large church (45 ms
   * pre-delay, about 2.8 s, D304 2.2 s, its highs damped; D297's small "church" retired with CHAMBER
   * ORGAN; D304: "grove" and "room64" withdrawn with FOREST 64 and PARTY 64); "plate", VOCAL
   * SYNTH's bright, short plate; "echo", MEGA FM's short dark echo (chip.ts FM_ECHO); "space",
   * TOMITA's tape echo and long reverb (chip.ts REVERBS). None: no effect of its own.
   */
  fx?: FxKind;
  /** D1319: a recorded room's impulse (a url under public/) for the effect's reverb in place of its generated hall, once it has arrived (chip/ir.ts). */
  ir?: string;
  /**
   * D297: the voices by their number, top down, each its patch, its pan (within ±0.35, so the mix holds
   * on a phone's one speaker) and a level (1 as the patch), where the five slots cannot say it (the
   * report's three-voice middle is not its five-voice middle). Counts not given: the slots, the usual pans.
   */
  by?: Partial<Record<number, readonly (readonly [patch: PatchId, pan: number, level?: number])[]>>;
  /**
   * D615: the voices' seats on a computer (by count, top down), in place of `by`'s pans there (a phone keeps `by`'s, its
   * narrow mix, unchanged): BACH BRASS's two choirs.
   */
  desk?: Partial<Record<number, readonly number[]>>;
  /** D349: patches the preset's registrations may play (their recordings loaded with the preset's own). */
  also?: readonly PatchId[];
  /**
   * D436, the quiet sounds matched (the owner: "match quiet sounds"): the whole sound's level (chip.ts Chip.note,
   * every note, the band's and the player's), and on a phone a further `phoneGain` where only the phone was off;
   * measured through the game's phone path and a 600 Hz high-pass speaker model (D436's table).
   */
  gain?: number;
  phoneGain?: number;
  /** D645: the bass voice's own gain on a phone (chip.ts voicing, over PHONE_BASS_GAIN), where its bass sat under the rule there. */
  phoneBass?: number;
  /**
   * D504: other layouts a number of voices may take in a piece (each as `by`'s), where the piece's ranges ask
   * (trio.ts trioLayout: the one with fewest notes out of its instruments' compasses), set for a piece by
   * setPieceLayout. Their patches are loaded with the preset's own.
   */
  alts?: Partial<Record<number, readonly (readonly (readonly [patch: PatchId, pan: number, level?: number])[])[]>>;
  /**
   * D540: a band's processing chain (band-fx.ts: lanes, the bus, its one reverb), shared by all its notes; with
   * a reverb it takes the place of `fx`. `lanes`: a patch's lane in this preset (by its id), where the patch names none.
   */
  chain?: ChainSpec;
  lanes?: Partial<Record<PatchId, string>>;
  /** D540: how its recordings are held once decoded (sampled.ts Slim: one channel, the rate, the plucked notes' length). */
  slim?: Slim;
  /**
   * D578: a piece's own line-up on this sound (by the fugue's id, then its number of voices, as `by`'s), in place of `by`'s
   * for that piece alone (pieceLineUp, set when the piece starts as setPieceLayout's `only`: the sound then loads that
   * line-up's recordings alone). JAZZ QUARTET's I/6 without the piano.
   */
  pieces?: Readonly<Record<string, Partial<Record<number, readonly (readonly [patch: PatchId, pan: number, level?: number])[]>>>>;
  /**
   * D593: a fugue's own level on this sound (by the fugue's id), where the fugue measured under the other defaults on the
   * phone model and the sound itself did not (D436's passages): the whole mix, the band's notes, the player's, the rooms and
   * the drums alike (chip.ts Chip.pieceLevel, at the master, set as the piece starts): `gain` on every path, `phoneGain` on a
   * phone besides. A constant of the piece and the sound, never of the play.
   */
  levels?: Readonly<Record<string, { gain?: number; phoneGain?: number }>>;
  /**
   * D1010: a sound without a band chain, its top rolled gently (chip.ts bandChain: a 2-pole lowpass at this frequency, Q
   * TOP_Q, between the notes' way in and the master, D931's way): the bright synthesized sounds' energy over 7 kHz.
   */
  top?: number;
}

/**
 * D292: the players' sounds, five and no more (the owner: "let's restrict sound options to just 4: chip
 * basic, another chip possibility (more well rounded than first which is crisper?), harpsichord, piano
 * (… let's try both options and thus have 5 sound options)"): the classic chip, a rounder chip, the
 * recorded harpsichord, the recorded grand piano and an FM piano. In this order on the pop-up and in ⚙
 * SOUND. The ensembles (STRINGS, BAROQUE, WINDS, CONSORT, BOSSA NOVA), the nine consoles after classic
 * soundtracks and WENDY CARLOS are withdrawn (their patches kept above); a stored choice of one opens
 * as RETIRED says. D294 (the owner's ratings: ROUND CHIP "too mellow and feeble", PIANO (FM) "added
 * nothing"): GAME BOY takes ROUND CHIP's place, ANALOG SYNTH (WENDY CARLOS's patches, remade) PIANO (FM)'s.
 * D297: and, after the five (ANALOG SYNTH remade as SWITCHED-ON), ten presets for the owner to judge
 * (fifteen for now): three after the research report's consoles, then SID 64, TRACKER, CHAMBER ORGAN,
 * the two N64 presets, and two niche picks, MODULAR and TOMITA.
 */
/** D348: a harpsichord's two lines the player may take (right hand, left hand) at a pan, a shade lighter than the strings. */
const HPSI = (pan: number): (readonly [PatchId, number, number])[] => [["s16Harpsi", pan, 0.8], ["s16Harpsi", pan, 0.8]];
/**
 * D358, the concertos' seating plan (SOUND-PRINCIPLES.md): the soloists in front in the middle (one
 * harpsichord at the centre; two, three or four side by side within ±0.24; BWV 1057's recorders either
 * side of it), the band behind, as a baroque band sits: the first violins left, the seconds right
 * (antiphonal), the violas right of centre, the continuo cello in the middle with the harpsichord.
 */
const SEATS = { violin1: -0.25, violin2: 0.25, viola: 0.1, bass: 0, soloists: { 1: [0], 2: [-0.12, 0.12], 3: [-0.18, 0, 0.18], 4: [-0.24, -0.08, 0.08, 0.24] }, recorders: 0.15 } as const;
/** D348: a concerto's strings: Violin I, Violin II, the viola, the continuo bass. */
const BAND: (readonly [PatchId, number, number?])[] = [["s16Strings", SEATS.violin1], ["s16Strings", SEATS.violin2], ["s16Strings", SEATS.viola], ["s16Cello", SEATS.bass]];
export type Slot = readonly [PatchId, number, number?];
/** D358: one keyboard's layout for any number of voices (1-13): every voice the one patch, in the middle (its notes placed by their keys, Patch.one). */
function oneKeyboard(id: PatchId): Partial<Record<number, readonly Slot[]>> {
  return Object.fromEntries(Array.from({ length: 13 }, (_, k) => [k + 1, Array.from({ length: k + 1 }, (): Slot => [id, 0])]));
}
/**
 * D540 (the bands' memory policy, BRIEF-BANDS2: mono, at most 32 kHz, at most 25 MB a preset), D560 every offered sound's:
 * one channel, decoded at 24 kHz (the master's own lowpass is 6.5 kHz, Q 0.5: over 12 kHz it is 10 dB down already), a
 * plucked note's recording cut at 3 s with a fade (the Salamander grand's 7 s: damped by the written end in all but the
 * longest notes), the player's line without ORGANO PLENO's octave doubles (the organ's alone), a slimmed band's drums at 24 kHz,
 * the recordings every third semitone at least (sparse zones: a chromatic set's third) and one dynamic layer (the soft, hard,
 * short and blend sets held off, but those a preset keeps: Slim.keep; the velocity's colour the patches' filters').
 */
export const BAND_SLIM: Slim = { rate: 24000, pluckedS: 3, stride: 3, oneLayer: true };
/**
 * D560, the slim keyboards (scratchpad/bands2/slim/NOTES.md): the recorded harpsichord as BAND_SLIM holds it (5.5 MB for the
 * worst fugue against 94.1), the recorded piano the same but its soft layer kept (two layers: Busoni's expressive piano,
 * D385-D390, plays its soft notes on it): 10.9 MB against 57.6.
 */
export const KEYS_SLIM: Slim = { rate: 24000, pluckedS: 3, stride: 3 };
/* (D351's concertoLayouts, the concertos' layouts on NOCTURNE 32-BIT and TRACKER, gone with them: D510, D890.) */

/** D1136: the Orgelbüchlein's line-ups on PIPE ORGAN (soprano, alto, tenor, pedal; the pans as the organ's own four). */
const OB_PRINCIPALS = [["orgPrincipal", 0.05], ["orgPrincipal", -0.02], ["orgPrincipal", 0.02], ["orgPedal", 0]] as const;
/** D1160: Clavier-Übung III's manualiter settings of four lines, registration B: the flutes on every line, the bass at the level the phone measurement sets (D645). */
const CU3_FLUTES_4_B = (bass: number) => [["orgFlute", 0.05], ["orgFlute", -0.02], ["orgFlute", 0.02], ["orgFlute", -0.05, bass]] as const;
const OB_FLUTES = [["orgFlute", 0.05], ["orgFlute", -0.02], ["orgFlute", 0.02], ["orgPedalSoft", 0]] as const;
const OB_REED_SOLO = [["orgTrompete", 0.05], ["orgFlute", -0.02], ["orgFlute", 0.02], ["orgPedalSoft", 0]] as const;
/**
 * D2022: the six organ trio sonatas (BWV 525-530), each hand its own manual, as Bach wrote them ("a 2 Clav. e Pedale"):
 * TRIO_B the right hand on the Principal 8′, the left hand on the flutes, the pedal Subbass 16′ with Principal 8′; chosen by the owner (6 Dec, "most historically accurate") over
 * a soft-pedal variant C (dropped). Only existing stops.
 */
export const TRIO_B = [["orgPrincipal", 0.06], ["orgFlute", -0.06], ["orgPedal", 0]] as const;
export const TRIO_SONATA_IDS = [525, 526, 527, 528, 529, 530].flatMap((n) => [1, 2, 3].map((m) => `bwv${n}-${m}`));
/**
 * D2022: the big preludes, toccatas and fugues on the five organ fugues' full organ (D1173): the plenum, the lines
 * placed apart, the pedal's plenum 3 dB lighter with a Posaune 16′ under it (its own seat, Spec.reed16). By voice count (the pedal last).
 */
export const PLENO_APART_IDS = ["bwv531-1", "bwv531-2", "bwv533-1", "bwv533-2", "bwv536-1", "bwv536-2", "bwv540-1", "bwv540-2", "bwv549-1", "bwv549-2", "bwv565", "bwv568", "bwv569", "bwv572"] as const;
const PLENO_PEDAL: Slot[] = [["orgPedalPleno", 0.1, 0.7], ["orgPosaune16", 0.1, 0.3]];
const PLENO_APART: Readonly<Record<number, Slot[]>> = {
  3: [["orgPleno", -0.35], ["orgPleno", 0.35], ...PLENO_PEDAL],
  4: [["orgPleno", -0.35], ["orgPleno", 0.35], ["orgPleno", -0.15], ...PLENO_PEDAL],
  5: [["orgPleno", -0.35], ["orgPleno", 0.35], ["orgPleno", -0.15], ["orgPleno", 0.15], ...PLENO_PEDAL],
};
/** BWV 565: its pedal (and the reed under it) 4 dB up (x1.57): at 0.7 it stood 8.1 LU under the manuals on the phone model (the bass rule, D645). */
const PLENO_APART_565: Slot[] = [...PLENO_APART[4].slice(0, 3), ["orgPedalPleno", 0.1, 1.1], ["orgPosaune16", 0.1, 0.47]];
/** The voice counts of PLENO_APART_IDS (533-1 five lines, 533-2 three, the rest four). */
const PLENO_APART_COUNT: Readonly<Record<string, number>> = { "bwv533-1": 5, "bwv533-2": 3 };
export const PRESETS: Preset[] = [
  // D209: the game's own sound: 2A03-like pulses of three widths over a triangle (on a phone, D291, a pulse bass).
  // D436: +2.8 dB, and on a phone +3 dB more (it stood 5.8 dB under the median there, 2.8 on a computer).
  // D645: its pulse bass on a phone +2 dB more (phoneBass: II/11 6.1 LU under its loudest voice alone on the phone model).
  { id: "chip", levels: { wtc2f11: { gain: 0.8, phoneGain: 1.24 }, wtc2f17: { gain: 0.76, phoneGain: 1.32 } }, name: "CLASSIC CHIP", top: 9000, slots: null, drums: "chipMarch", kit: "chip", room: 0.22, gain: 1.38, phoneGain: 1.41, phoneBass: 1.26 },
  // D294: GAME BOY (in place of D292's ROUND CHIP): the DMG's pulses and wave channel; no drums (DRUMS stays the classic chip's).
  { id: "gameboy", levels: { wtc1f03: { gain: 1.12, phoneGain: 0.89 }, wtc2f04: { gain: 1.14, phoneGain: 0.88 } }, name: "GAME BOY", top: 9000, slots: ["gbLead", "gbHarm", "gbWave", "gbThin", "gbBass"], room: 0.18 },
  // D190: recorded, every voice on the one instrument (as Bach played his fugues).
  // D339: both in a music room of their own (chip.ts REVERBS.salon) in place of the shared room (a white-noise impulse, no pre-delay, undamped).
  // D351: six voices (the Ricercar a 6 at its FAST tempo, bench/tempo-steps.ts): the five upper on the treble, the bass alone on the bass.
  // D358: one harpsichord: every voice its strings, in the middle (each note placed by its key, Patch.one).
  { id: "harpsichordSampled", name: "HARPSICHORD (SAMPLED)", slots: ["harpsiSampled", "harpsiSampled", "harpsiSampled", "harpsiSampled", "harpsiSampled"], room: 0, fx: "salon", by: oneKeyboard("harpsiSampled"), slim: BAND_SLIM, phoneGain: 1.12 },
  // D292: the Salamander Grand (Alexander Holm, CC BY 3.0), every voice on it; D294: the inner voices a shade lighter.
  // D358: one piano: every voice on it, in the middle (each note placed by its key, Patch.one).
  // D560: slimmed (KEYS_SLIM), the soft layer kept; on a phone -2.6 dB (phoneGain 0.74): the slim fold keeps the stereo
  // recording's level through the middle seat's panner (sampled.ts slimData, +3 dB), where D421's phone fold (toMono) did not,
  // and D436's phone levels were set on that. The harpsichord, never folded on a phone (under BUDGET.phone), 1 dB under: +1 dB.
  { id: "pianoSampled", levels: { wtc1f18: { gain: 1.07 } }, name: "PIANO (SAMPLED)", slots: ["pianoSampled", "pianoSampled", "pianoSampled", "pianoSampled", "pianoSampled"], room: 0, fx: "salon", by: oneKeyboard("pianoSampled"), slim: KEYS_SLIM, phoneGain: 0.74 },
  // D294: ANALOG SYNTH (in place of D292's PIANO (FM)): WENDY CARLOS's patches (D209) revived, after Switched-On Bach.
  // D297: remade as SWITCHED-ON (the owner: "lackluster"; the id kept, so a stored choice keeps it): the
  // ladder's spit and resonance, the drift, a bass that snaps; the D294 patches kept above (carlos*).
  {
    id: "analog",
    name: "SWITCHED-ON",
    top: 9000,
    slots: ["solLead", "solSquare", "solNasal", "solBloop", "solBass"],
    // D304: nearly dry (Carlos's records are close and dry; 0.24 fogged the lines).
    room: 0.05,
    by: {
      2: [["solLead", 0.25], ["solBass", -0.1]],
      3: [["solLead", 0.3], ["solBloop", -0.3], ["solBass", 0]],
      4: [["solLead", 0.3], ["solNasal", -0.25], ["solBloop", 0.15], ["solBass", 0]],
      5: [["solLead", 0.3], ["solSquare", -0.3, 0.84], ["solNasal", 0.1], ["solBloop", -0.1, 0.94], ["solBass", 0]],
    },
    // D593: II/24 (its own fugue since D587) about 3 dB under the other defaults on the phone model; I/7 on it is not.
    levels: { wtc2f24: { phoneGain: 1.37 } },
  },
  // D297: three period presets after the research report (§6.1-6.3), after the five, for the owner to
  // judge: no piece opens on them. Named for what they are, not after the consoles (trademarks).
  // SUPER 16-BIT (D302 remade): violin, flute (five voices), harpsichord, the strings (four), bassoon; the SPC echo, longer, in stereo.
  {
    id: "super16",
    name: "SUPER 16-BIT",
    // D560: held to the budget (25 MB): BAND_SLIM, a recording every fourth semitone (the console's own way: few samples stretched far); 54.1 → 20.9 MB.
    // D856: the sung alto of BWV 54's trial (PIECE_TRIALS bwv54-v2) every recording (a voice read 2 semitones off its own is a
    // formant shifted): only where that trial seats it.
    slim: { ...BAND_SLIM, stride: 4, strides: { voiceA: 1 } },
    // D912: BWV 54's alto, the owner's pick of D859's trials (m3): ZELENKA TRIO's oboe leading, VocalSet's alto 3 dB under in
    // unison (PATCHES altoM3), in the middle; its seat level its alone as loud as the strings' alto was (-32.2 against -32.3 LUFS
    // on the phone model).
    pieces: {
      "bwv54-1": { 6: [["s16Violin", -0.12], ["s16Violin", 0.12], ["s16Strings", -0.25, 0.84], ["s16Strings", 0.25, 0.84], ["altoM3", 0, 0.285], ["s16Cello", 0]] },
      "bwv54-3": { 4: [["s16Violin", 0.25], ["s16Harpsi", -0.25], ["altoM3", 0, 0.285], ["s16Bassoon", 0]] },
      // D964: the Musical Offering's trio sonata as Bach scored it: the flute left, the violin right, the continuo's bass on
      // the cello alone in the middle (a bass instrument, no chords: Bach's figures are not realized). Levels unmeasured.
      ...Object.fromEntries(["8a", "8b", "8c", "8d"].map((m) => [`bwv1079-${m}`, { 3: [["s16Flute", -0.2], ["s16Violin", 0.2], ["s16Cello", 0]] }])),
    },
    slots: ["s16Violin", "s16Flute", "s16Harpsi", "s16Strings", "s16Bassoon"],
    room: 0,
    fx: "spc",
    by: {
      2: [["s16Violin", 0.25], ["s16Bassoon", -0.1]],
      3: [["s16Violin", 0.25], ["s16Harpsi", -0.25], ["s16Bassoon", 0]],
      4: [["s16Violin", 0.25], ["s16Harpsi", -0.25], ["s16Strings", 0.12], ["s16Bassoon", 0]],
      5: [["s16Violin", 0.25], ["s16Flute", -0.3, 0.84], ["s16Harpsi", 0.1], ["s16Strings", -0.12, 0.94], ["s16Bassoon", 0]],
      // D340: six voices, the Concerto for Two Violins (BWV 1043): two solo violins apart, the band's violins and viola as strings, the continuo bass.
      // D358: the soloists in front either side of the middle, the band seated behind them (SEATS), the continuo a cello.
      6: [["s16Violin", -0.12], ["s16Violin", 0.12], ["s16Strings", SEATS.violin1, 0.84], ["s16Strings", SEATS.violin2, 0.84], ["s16Strings", SEATS.viola, 0.84], ["s16Cello", SEATS.bass]],
      // D348: the HARPSICHORD CONCERTOS (tools/touch/concertos.ts), a layout for each of their voice counts:
      // each harpsichord's right hand, left hand and inner notes on its harpsichord (the inner notes lighter),
      // the harpsichords apart; the violins and the viola as strings, the continuo bass on the bassoon (the
      // last voice: a phone's bass, chip.ts PHONE_BASS_GAIN), BWV 1057's recorders on the flute. A
      // harpsichord's line is never louder than a string line (its patch's level × 0.8 ≤ the strings' × 1).
      // D358: the seating plan (SEATS): the harpsichord(s) in front in the middle, the band behind.
      7: [...HPSI(0), ["s16Harpsi", 0, 0.6], ...BAND],
      9: [...HPSI(0), ["s16Harpsi", 0, 0.6], ["s16Flute", -SEATS.recorders, 0.84], ["s16Flute", SEATS.recorders, 0.84], ...BAND],
      10: [...HPSI(-0.12), ...HPSI(0.12), ["s16Harpsi", -0.12, 0.6], ["s16Harpsi", 0.12, 0.6], ...BAND],
      11: [...HPSI(-0.18), ...HPSI(0), ...HPSI(0.18), ["s16Harpsi", 0, 0.5], ...BAND],
      13: [...HPSI(-0.24), ...HPSI(-0.08), ...HPSI(0.08), ...HPSI(0.24), ["s16Harpsi", 0, 0.5], ...BAND],
    },
  },
  // D297, after the owner asked for "a few more presets … covering different synth aesthetics": SID 64,
  // TRACKER and CHAMBER ORGAN (the triage in DECISIONS.md D297).
  // SID 64: a moving-width pulse lead, a sawtooth, a triangle, a thin faster pulse, a filtered pulse bass.
  {
    id: "sid64",
    name: "SID 64",
    slots: ["sidLead", "sidThin", "sidSaw", "sidTri", "sidBass"],
    room: 0,
    by: {
      2: [["sidLead", 0.25], ["sidBass", -0.1]],
      3: [["sidLead", 0.3], ["sidSaw", -0.3], ["sidBass", 0]],
      4: [["sidLead", 0.3], ["sidSaw", -0.25], ["sidTri", 0.15], ["sidBass", 0]],
      5: [["sidLead", 0.3], ["sidThin", -0.3, 0.84], ["sidSaw", 0.1], ["sidTri", -0.1, 0.94], ["sidBass", 0]],
    },
    // D603: II/6's alto on the triangle (the owner: the alto "annoying"): 2.52's raw sawtooth there measured the most
    // partials (159 within 40 dB of the strongest, against the triangle's 92) and twice the nasal 1-2 kHz share (12.8% /
    // 6.6%), the lead's own family beside it; the triangle the SID's mellow voice, in the same seat, 1.3 LU louder alone on
    // the phone model (scratchpad batch5/wtc2f06/NOTES.md).
    pieces: { wtc2f06: { 3: [["sidLead", 0.3], ["sidTri", -0.3], ["sidBass", 0]] } },
  },
  // D302: PIPE ORGAN (CHAMBER ORGAN remade, its id kept so a stored choice keeps it). D349: one organ:
  // every manual voice the same Principal 8' and 4' (registration.ts changes it), the pedal its 16', 8'
  // and 4'; the voices close together (within ±0.05: the pipes' own place in the case, C and C♯ sides,
  // spreads them, Patch.pipe), one church. The plenum's recordings ready too (`also`).
  {
    id: "chamberOrgan",
    name: "PIPE ORGAN",
    // D436: -0.8 dB on a phone (+1.6 over the median there; a computer within it).
    phoneGain: 0.91,
    slots: ["orgPrincipal", "orgPrincipal", "orgPrincipal", "orgPrincipal", "orgPedal"],
    room: 0,
    fx: "cathedral",
    // D1136: the Orgelbüchlein's Christmas preludes registered one colour per line, fixed for the piece, as historically informed organists do
    // (D1118; the owner liked both B and C on the listening page and asked for whichever fits each piece). Soprano, alto, tenor, bass (pedal).
    // "à 2 Clav." (604, 605, 610): the hymn on its own manual, a solo colour; the other lines on the flutes, the pedal soft. The one-manual
    // preludes on one colour: the principals for the festive ones (603, 608, 609, 612), the flutes for the gentler ones (606, 607, 611).
    // 608's pedal carries the hymn's canon at tenor pitch: its 8′ alone (no 16′ an octave under it).
    also: ["orgPleno", "orgPedalPleno"],
    // D1134, D1142: the Schübler Chorales, registered as historically informed organists and Bach's stop marks (D1110): one colour per
    // manual, each line at its marked octave (the notes moved by the import, so the pedal here sounds as written: orgSubbass, no 16′ of its own).
    // B on the listening page (public/dev/schuebler-organ/), chosen at the owner's "choose the best" (D1142). The obbligato a flute 8' and 4', the hymn the Trompete (a solo
    // reed; 646, 647, 650's at 4 Fuß in the pedal), a second manual's line the Principal, the pedal Subbass 16' with Octavbass 8'. Levels set once
    // per piece: 648's "Dextra forte" +2 dB; the bass +2 dB (648) and +4 dB (646, its left hand at 16 Fuß; D1142: was +3, 6.4 LU) to stay within 6 LU on a phone (D1046).
    pieces: {
      bwv645: { 3: [["orgFlute", 0.06], ["orgTrompete", -0.06], ["orgSubbass", 0]] },
      bwv646: { 3: [["orgFlute", 0.06], ["orgTrompete", -0.02], ["orgPrincipal", -0.06, 1.58]] },
      bwv647: { 4: [["orgFlute", 0.06], ["orgFlute", 0.03], ["orgTrompete", -0.02], ["orgPrincipal", -0.06]] },
      bwv648: { 4: [["orgTrompete", 0.06, 1.26], ["orgFlute", -0.02], ["orgFlute", -0.04], ["orgSubbass", 0, 1.26]] },
      bwv649: { 3: [["orgTrompete", 0.06], ["orgPrincipal", -0.06], ["orgSubbass", 0]] },
      bwv650: { 3: [["orgFlute", 0.06], ["orgTrompete", -0.02], ["orgPrincipal", -0.06]] },
      bwv603: { 4: OB_PRINCIPALS },
      bwv604: { 4: OB_REED_SOLO },
      bwv605: { 4: OB_REED_SOLO },
      bwv606: { 4: OB_FLUTES },
      bwv607: { 4: OB_FLUTES },
      bwv608: { 4: [["orgPrincipal", 0.05], ["orgPrincipal", -0.02], ["orgPedal8", 0.02], ["orgPrincipal", 0]] },
      bwv609: { 4: OB_PRINCIPALS },
      bwv610: { 4: [["orgPrincipal", 0.05], ["orgFlute", -0.02], ["orgFlute", 0.02], ["orgPedalSoft", 0]] },
      bwv611: { 4: OB_FLUTES },
      bwv612: { 4: OB_PRINCIPALS },
      // D1154: Advent, New Year and Candlemas, registered as D1136 did the Christmas preludes (the same colours, no new voicing). 600 as Bach marked it ("Man. Princip. 8 fs.",
      // "Ped. Tromp. 8 fs."): the manuals on the Principal 8′, the canonic tenor (the hymn, in the pedal) on a Trompete 8′ sounding as written. The principals for the festive
      // one-manual preludes (601, 602, 613, and 615's five lines), the flutes for the gentle ones (599's five lines, 616, 617); 614's ornamented hymn solo on the Principal over
      // the flutes and a soft pedal, as 610's (a slow, florid hymn; no "à 2 Clav." mark in Bach's autograph, so the manual is the common practice's), the pedal +2 dB (1.26: the phone bass gap 6.7 LU at 1, 4.7 after; D645's 6).
      bwv599: { 5: [["orgFlute", 0.05], ["orgFlute", -0.04], ["orgFlute", 0.02], ["orgFlute", -0.02], ["orgPedalSoft", 0]] },
      bwv600: { 4: [["orgPrincipal", 0.05], ["orgPrincipal", -0.02], ["orgTrompete", 0.02], ["orgPrincipal", 0]] },
      bwv601: { 4: OB_PRINCIPALS },
      bwv602: { 4: OB_PRINCIPALS },
      bwv613: { 4: OB_PRINCIPALS },
      bwv614: { 4: [["orgPrincipal", 0.05], ["orgFlute", -0.02], ["orgFlute", 0.02], ["orgPedalSoft", 0, 1.26]] },
      bwv615: { 5: [["orgPrincipal", 0.05], ["orgPrincipal", -0.04], ["orgPrincipal", 0.02], ["orgPrincipal", -0.02], ["orgPedal", 0]] },
      bwv616: { 4: OB_FLUTES },
      bwv617: { 4: OB_FLUTES },
      // D1139: BWV 582, the Passacaglia and Fugue, on the full organ throughout (the owner: B), one colour, no change of manual.
      bwv582: { 4: [["orgPleno", 0.05], ["orgPleno", -0.02], ["orgPleno", 0.02], ["orgPedalPleno", 0]] },
      // D1138: the St Anne fugue on the full organ (B on its listening page; Bach's heading "Fuga a 5 con pedale pro Organo pleno"; chosen
      // by me at the owner's "choose the best"): the principal chorus with its mixture on the manuals, the pedal with its reed and 16′, one
      // colour throughout (no change of level with the sections: loudness is never tied to the score).
      // D1173: the organ fugues (the owner's picks on the listening pages, D1156-D1169): the full organ, the lines placed apart (D), the
      // pedal's plenum 3 dB lighter with a Posaune 16′ under it (its own seat, Spec.reed16), one colour throughout.
      ...Object.fromEntries(["bwv537", "bwv542", "bwv543-2", "bwv544", "bwv578"].map((id) => [id, { 4: [["orgPleno", -0.35], ["orgPleno", 0.35], ["orgPleno", -0.15], ["orgPedalPleno", 0.1, 0.7], ["orgPosaune16", 0.1, 0.3]] as Slot[] }])),
      "bwv552-2": { 5: [["orgPleno", 0.08], ["orgPleno", -0.04], ["orgPleno", 0.04], ["orgPleno", -0.08], ["orgPedalPleno", 0]] },
      // D1144: the St Anne prelude ("Praeludium pro Organo pleno") on the fugue's full organ, one colour throughout: its echoes' "piano"/"forte" are registration, and loudness is never tied to the score.
      "bwv552-1": { 5: [["orgPleno", 0.08], ["orgPleno", -0.04], ["orgPleno", 0.04], ["orgPleno", -0.08], ["orgPedalPleno", 0]] },
      // D1143: Clavier-Übung III's "Allein Gott" settings, CHOSEN (B on public/dev/cu3-chorales/, D1149), registered as
      // historically informed organists do (D1110, D1118). 676 "a 2 Clav. e Pedale": each manual its own colour, fixed for the piece: the right hand a
      // flute 8′ and 4′, the left hand the Principal 8′ (the two lines cross: two colours keep them apart), the pedal soft, Subbass 16′ with Gedackt 8′.
      // 677 manualiter (no pedal): one colour, the flutes, on all three lines (the bass on the manual's flute too, not a pedal stop).
      bwv676: { 3: [["orgFlute", 0.06], ["orgPrincipal", -0.06], ["orgPedalSoft", 0]] },
      // D1149: B chosen for both (the owner: "choose best"); 677's bass +1 dB (5.8 LU under the loudest line, D645's 6: a margin).
      bwv677: { 3: [["orgFlute", 0.05], ["orgFlute", -0.03], ["orgFlute", 0, 1.12]] },
      // D1160: the ten manualiter settings (no pedal) in registration B, as 677's: one colour, the flutes, on every moving line (the bass on the manual's flute too);
      // where a hymn is in one voice (675 the alto, 683 and 687 the soprano: the band's, never the player's) it takes the Principal 8′, as organists put a
      // cantus on a manual of its own (676's two colours, D1143). The bass levels are the phone measurement's (D645, D1160).
      bwv672: { 4: CU3_FLUTES_4_B(1.46) },
      bwv673: { 4: CU3_FLUTES_4_B(1.46) },
      bwv674: { 4: CU3_FLUTES_4_B(1.55) },
      bwv675: { 3: [["orgFlute", 0.05], ["orgPrincipal", -0.03], ["orgFlute", 0, 1.29]] },
      bwv679: { 4: CU3_FLUTES_4_B(1.57) },
      bwv681: { 3: [["orgFlute", 0.05], ["orgFlute", -0.03], ["orgFlute", 0, 1.17]] },
      bwv683: { 4: [["orgPrincipal", 0.05, 0.8], ["orgFlute", -0.02], ["orgFlute", 0.02], ["orgFlute", -0.05, 1.7]] },
      bwv685: { 3: [["orgFlute", 0.05], ["orgFlute", -0.03], ["orgFlute", 0, 1.55]] },
      bwv687: { 4: [["orgPrincipal", 0.05, 0.8], ["orgFlute", -0.02], ["orgFlute", 0.02], ["orgFlute", -0.05, 1.95]] },
      // D1202: the six large settings with the hymn as a cantus, registered from Bach's headings as organists commonly do. "a 2 Clav. e Pedale"
      // (669, 670, 678, 682): the hymn on a manual of its own, the Trompete 8′ (669's soprano, 670's tenor, the canons of 678 and 682), the
      // counterpoint on the other (the Principal 8′ for the stile antico of 669 and 670, the flutes for 678's and 682's florid upper lines), the
      // pedal soft. "con Organo pleno" (671) and 680 (the "Giant fugue", commonly on the full organ): the full organ, the pedal's plenum.
      bwv669: { 4: [["orgTrompete", 0.05, 0.8], ["orgPrincipal", -0.03], ["orgPrincipal", 0.03], ["orgPedalSoft", 0]] },
      bwv670: { 4: [["orgPrincipal", 0.05], ["orgPrincipal", -0.03], ["orgTrompete", 0.03, 0.8], ["orgPedalSoft", 0]] },
      bwv671: { 5: [["orgPleno", 0.08], ["orgPleno", -0.04], ["orgPleno", 0.04], ["orgPleno", -0.08], ["orgPedalPleno", 0]] },
      bwv678: { 5: [["orgFlute", 0.05], ["orgFlute", -0.04], ["orgTrompete", 0.03, 0.8], ["orgTrompete", -0.03, 0.8], ["orgPedalSoft", 0]] },
      bwv680: { 4: [["orgPleno", 0.05], ["orgPleno", -0.02], ["orgPleno", 0.02], ["orgPedalPleno", 0]] },
      bwv682: { 5: [["orgFlute", 0.05], ["orgTrompete", 0.03, 0.8], ["orgFlute", -0.04], ["orgTrompete", -0.03, 0.8], ["orgPedalSoft", 0]] },
      bwv689: { 4: CU3_FLUTES_4_B(1.82) },
      // D1203: 684, 686, 688 from Bach's headings, the livelier choices where the heading allows (the owner, 1 Dec: the hymn settings "quite boring"). 684 and 688
      // "a 2 Clav. e Canto fermo in Pedale": the manual lines on flutes (684's running tenor on the Principal, a manual of its own), the hymn in the pedal on the
      // Trompete; 686 "in Organo pleno con Pedale doppio": the full organ, both pedal parts plenum. Phone measurement (D645; data/sources/organ-fugues/listening/cu3-large.json): the bass gaps 0.6, 2.6, 1.0 LU; 688's lower hand was 6.6 LU under its upper, raised x1.6.
      bwv684: { 4: [["orgFlute", 0.05], ["orgFlute", -0.03], ["orgPrincipal", 0.02], ["orgTrompete", 0, 0.8]] },
      bwv686: { 6: [["orgPleno", 0.08], ["orgPleno", -0.06], ["orgPleno", 0.04], ["orgPleno", -0.02], ["orgPedalPleno", 0.01], ["orgPedalPleno", -0.01]] },
      bwv688: { 3: [["orgFlute", 0.05], ["orgFlute", -0.04, 1.6], ["orgTrompete", 0, 0.8]] },
      // D2022: the trio sonatas, a colour for each hand (TRIO_B), and the big preludes on D1173's full organ, lines apart.
      ...Object.fromEntries(TRIO_SONATA_IDS.map((id) => [id, { 3: TRIO_B }])),
      ...Object.fromEntries(PLENO_APART_IDS.map((id) => { const n = PLENO_APART_COUNT[id] ?? 4; return [id, { [n]: id === "bwv565" ? PLENO_APART_565 : PLENO_APART[n] }]; })),
    },
    by: {
      2: [["orgPrincipal", 0.04], ["orgPedal", 0]],
      3: [["orgPrincipal", 0.05], ["orgPrincipal", -0.03], ["orgPedal", 0]],
      4: [["orgPrincipal", 0.05], ["orgPrincipal", -0.02], ["orgPrincipal", 0.02], ["orgPedal", 0]],
      5: [["orgPrincipal", 0.05], ["orgPrincipal", -0.04], ["orgPrincipal", 0.02], ["orgPrincipal", -0.02], ["orgPedal", 0]],
    },
  },
  // D302: VOCAL SYNTH: five synthesized singers (la, mi, ro, ne, da) in a bright plate.
  {
    id: "vocalSynth",
    // D703: the fugue's own level re-matched to the base after the balance was rebuilt (renders, both paths).
    levels: { wtc1f12: { gain: 1.11, phoneGain: 0.83 } },
    name: "VOCAL SYNTH",
    // D436: -1 dB on a phone (+1.9 over the median there; a computer within it).
    phoneGain: 0.89,
    slots: ["vocLa", "vocMi", "vocRo", "vocNe", "vocDa"],
    room: 0,
    fx: "plate",
    by: {
      2: [["vocLa", 0.25], ["vocDa", -0.1]],
      3: [["vocLa", 0.25], ["vocRo", -0.25], ["vocDa", 0]],
      4: [["vocLa", 0.25], ["vocRo", -0.25], ["vocNe", 0.12], ["vocDa", 0]],
      5: [["vocLa", 0.25], ["vocMi", -0.3, 0.84], ["vocRo", 0.1], ["vocNe", -0.12, 0.94], ["vocDa", 0]],
      // D351: eight voices, BWV 228's two choirs (its FAST tempo), choir I on the left, choir II on the right.
      8: [["vocLa", -0.3], ["vocRo", -0.2], ["vocNe", -0.15], ["vocDa", -0.1], ["vocMi", 0.3], ["vocRo", 0.2], ["vocNe", 0.15], ["vocDa", 0.1]],
    },
  },
  // D302: SOLO VOICES: four recorded singers and a choir, each line its own syllable, in the plate.
  {
    id: "soloVoices",
    name: "SOLO VOICES",
    // D560: held to the budget (25 MB): BAND_SLIM; 30.0 → 10.6 MB.
    // D1088: the band's oboe, violin and viola, on SOLO VOICES only the Mass's doubling seats (6 dB under a voice singing the
    // same note), a zone every 4 semitones (Kyrie II's line-up 26.4 → within the 25 MB); the singers and the continuo as before.
    slim: { ...BAND_SLIM, strides: { baroqueOboe: 4, consortViolin: 4, consortViola: 4 } },
    slots: ["singS", "singS2", "singA", "singT", "singB"],
    room: 0,
    fx: "plate",
    by: {
      // D358: standing in a row, soprano to bass left to right (within ±0.2: one group of singers).
      1: [["singS", 0]],
      2: [["singS", -0.1], ["singB", 0.1]],
      3: [["singS", -0.15], ["singA", 0], ["singB", 0.15]],
      4: [["singS", -0.18], ["singA", -0.06], ["singT", 0.06], ["singB", 0.18]],
      5: [["singS", -0.2], ["singS2", -0.1], ["singA", 0], ["singT", 0.1], ["singB", 0.2]],
      // D341: eight voices, BWV 228's two choirs (S A T B each), choir I on the left, choir II on the right.
      8: [["singS", -0.3], ["singA", -0.2], ["singT", -0.15], ["singB", -0.1], ["singS", 0.3], ["singA", 0.2], ["singT", 0.15], ["singB", 0.1]],
      // D351: six voices, the Ricercar a 6 sung at its SLOW tempo (soprano, mezzo, alto, tenor, baritone, bass).
      6: [["singS", -0.2], ["singS2", -0.12], ["singA", -0.04], ["singT", 0.04], ["singT", 0.12, 0.9], ["singB", 0.2]],
    },
    // D1088, VOICES WITH THE BAND (the owner's A1, 29 Nov 2026): the Mass's Kyrie II, the four voices sung in a row, the
    // continuo on BAROQUE BAND's cello with its harpsichord, and after the five voices' seats the instruments doubling them
    // (TouchFugue.bandVoices' `as.seat`, more-bach.ts Spec.doublings' order): flutes I-II and oboe d'amore I with the
    // soprano, oboe d'amore II with the alto, violins I with the soprano, II with the alto, the viola with the tenor, the
    // bassoon with the bass, the band behind and wider than the singers. Levels measured in the engine (16 bars, ebur128,
    // 29 Nov 2026): BAROQUE BAND's instruments sit far above these singers at their own levels, so the continuo is set about
    // 3 dB over one singer (the bass clear on a phone) and the eight doublings together 6 dB under the five lines (the A1 mix;
    // BandVoice.as.gain 0.501 with these seat levels).
    pieces: {
      "bwv232-03": {
        5: [
          ["singS", -0.18], ["singA", -0.06], ["singT", 0.06], ["singB", 0.18], ["bandCello", 0.04, 0.22],
          ["bandOboe", -0.3, 0.43], ["bandOboe", -0.24, 0.43], ["bandOboe", -0.12, 0.43], ["bandOboe", 0.02, 0.43],
          ["bandViolin", -0.4, 0.56], ["bandViolin", -0.16, 0.56], ["bandViola", 0.2, 0.66], ["bandCello", 0.34, 0.5],
        ],
      },
    },
  },
  // D297, TOMITA (a niche pick, lush; the owner: "Sometimes a lush one might be nice to have as a more
  // niche pick"): the whistle, the flute, the choir and the strings in a space echo and a long reverb,
  // the outer voices kept nearly dry; the voices wide (±0.35).
  {
    id: "tomita",
    // D703: the fugue's own level re-matched to the base after the balance was rebuilt (renders, both paths).
    levels: { wtc1f11: { gain: 1.08, phoneGain: 0.92 } },
    name: "TOMITA",
    // D436: +3.5 dB on a phone (3.5 under the median there; a computer at it).
    phoneGain: 1.5,
    slots: ["tomWhistle", "tomStrings", "tomFlute", "tomChoir", "tomBass"],
    room: 0,
    fx: "space",
    by: {
      2: [["tomWhistle", 0.35], ["tomBass", -0.1]],
      3: [["tomWhistle", 0.35], ["tomFlute", -0.35], ["tomBass", 0]],
      4: [["tomWhistle", 0.35], ["tomFlute", -0.35], ["tomChoir", 0.2], ["tomBass", 0]],
      5: [["tomWhistle", 0.35], ["tomStrings", -0.35, 0.84], ["tomFlute", 0.2], ["tomChoir", -0.2, 0.94], ["tomBass", 0]],
    },
  },
  // D358 (a trial), D365 (offered): STRING CONSORT: two violins, viola and cello one to a part, seated as a
  // quartet (first violin left, cello right, within ±0.24), a fifth voice a second viola, a sixth a second cello.
  {
    id: "stringConsort",
    name: "STRING CONSORT",
    // D560: held to the budget (25 MB): BAND_SLIM; 30.5 → 17.8 MB. D1011: its own violin and cello (TinySOL) recorded every
    // two or three semitones, each kept (stride 2: none thinned away; no note read more than 1.5 semitones from a recording).
    slim: { ...BAND_SLIM, strides: { consortViolinSolo: 2, consortCelloSolo: 2 } },
    slots: ["consViolin", "consViolin", "consViola", "consViola", "consCello"],
    // D645: the cello lifted on a phone (CONSORT_CELLO_PHONE_LIFT), the rest a little under it there: each fugue's phone mix where it was (the phone model, whole fugue).
    // D703: and its fugues re-matched to the base after the balance was rebuilt (renders, both paths).
    levels: { wtc1f04: { gain: 1.11, phoneGain: 0.81 }, wtc2f08: { gain: 1.15, phoneGain: 0.71 } },
    room: 0,
    fx: "salon",
    // D512: the articulation stops' recordings ready too (consort-stops.ts: SPICCATO, PIZZICATO), short notes.
    also: ["consViolinSpicc", "consViolaSpicc", "consCelloSpicc", "consViolinPizz", "consViolaPizz", "consCelloPizz"],
    by: {
      1: [["consViolin", 0]],
      2: [["consViolin", -0.15], ["consCello", 0.15]],
      3: [["consViolin", -0.2], ["consViola", 0.04], ["consCello", 0.2]],
      4: [["consViolin", -0.24], ["consViolin", -0.08], ["consViola", 0.08], ["consCello", 0.24]],
      5: [["consViolin", -0.24], ["consViolin", -0.12], ["consViola", 0], ["consViola", 0.12], ["consCello", 0.24]],
      6: [["consViolin", -0.24], ["consViolin", -0.14], ["consViola", -0.04], ["consViola", 0.06], ["consCello", 0.16], ["consCello", 0.24]],
    },
  },
  // D430 (the trials' BAROQUE BAND, offered): two violins, the oboe, the viola, the cello with the continuo harpsichord
  // on its line (Patch.double: the harpsichord enters with the bass). Seated as a baroque band within ±0.22: the first
  // violin left, a second right (antiphonal), the oboe in front a little left, the viola right of centre, the cello in
  // the middle a little right, the harpsichord behind it centre-left (CONTINUO). Each voice's level measured (D430).
  // D550 (approved, D560): the hall's chain (band-fx.ts BAND_CHAINS.baroqueBand), the recordings slimmed (BAND_SLIM).
  {
    id: "baroqueBand",
    // D703: the fugue's own level re-matched to the base after the balance was rebuilt (renders, both paths).
    // D933: I/9 3.9 dB under (and its oboe's seat 3 dB lower, octave-seats.ts; its rows rebuilt): about -28 LUFS on the phone model.
    levels: { wtc1f09: { gain: 0.64 }, wtc2f16: { gain: 1.12, phoneGain: 0.89 }, wtc2f21: { gain: 1.17, phoneGain: 0.85 } },
    name: "BAROQUE BAND",
    // D436: -1.8 dB, and on a phone -1.4 dB more (+3.2 over the median there, +1.8 on a computer); D550: matched to it again through the chain.
    gain: 0.83,
    phoneGain: 0.83,
    slots: ["bandViolin", "bandViolin", "bandOboe", "bandViola", "bandCello"],
    room: 0,
    fx: "band",
    by: {
      1: [["bandViolin", 0]],
      2: [["bandViolin", -0.14, 1.11], ["bandCello", 0.06]],
      3: [["bandViolin", -0.18, 1.11], ["bandOboe", 0.1, 0.85], ["bandCello", 0.05]],
      4: [["bandViolin", -0.2, 1.11], ["bandOboe", -0.04, 0.85], ["bandViola", 0.16, 1.32], ["bandCello", 0.05]],
      5: [["bandViolin", -0.22, 1.11], ["bandViolin", 0.22, 1.11], ["bandOboe", -0.06, 0.85], ["bandViola", 0.12, 1.32], ["bandCello", 0.04]],
    },
    chain: BAND_CHAINS.baroqueBand,
    slim: BAND_SLIM,
  },
  // D504, ZELENKA TRIO: oboe I left, oboe II right (a pair facing each other across the music, as a trio sonata's
  // two trebles sit), the bassoon between them a little right, the continuo cello in the middle, the harpsichord
  // behind centre-left; within ±0.2. Three voices: the two oboes and the bassoon (the continuo on the bassoon's
  // line where the script has it); where the middle voice lies under the oboe's compass (I/11's alto reaches Bb2),
  // oboe I, the bassoon on the middle voice and the cello on the bass (trio.ts trioLayout). Two: oboe I and the
  // bassoon. Four: the oboes, the bassoon and the cello (the continuo instrument as the fourth voice, the
  // harpsichord joining it where the script has it). Five: the harpsichordist's right hand the middle voice.
  // D552 (approved, D560): the Archiv trio's chain; slimmed, the reeds' short notes kept (Slim.keep).
  {
    id: "oboeTrio",
    // D703: the fugue's own level re-matched to the base after the balance was rebuilt (renders, both paths).
    levels: { wtc1f13: { gain: 1.29, phoneGain: 0.78 }, wtc2f23: { gain: 1.51, phoneGain: 0.8 } },
    name: "ZELENKA TRIO",
    // D504: matched to the median of the offered sounds (D436's way: I/21 1-8 and II/9 1-5, Herr Bach on the top voice); D552 through the chain.
    gain: 0.539,
    phoneGain: 0.534,
    slots: ["trioOboe1", "trioOboe2", "trioHarpsi", "trioBassoon", "trioCello"],
    room: 0,
    fx: "chamber",
    by: {
      1: [["trioOboe1", 0]],
      2: [["trioOboe1", -0.14], ["trioBassoon", 0.08]],
      3: [["trioOboe1", -0.18], ["trioOboe2", 0.18], ["trioBassoon", 0.06]],
      4: [["trioOboe1", -0.2], ["trioOboe2", 0.2], ["trioBassoon", 0.1], ["trioCello", -0.02]],
      5: [["trioOboe1", -0.2], ["trioOboe2", 0.2], ["trioHarpsi", -0.08], ["trioBassoon", 0.1], ["trioCello", 0]],
    },
    alts: {
      3: [[["trioOboe1", -0.16], ["trioBassoon", 0.12], ["trioCello", -0.02]]],
    },
    chain: BAND_CHAINS.oboeTrio,
    slim: { ...BAND_SLIM, keep: ["trioOboe1Short", "trioOboe2Short", "trioBassoonShort"] },
  },
  // D502 (the trials' BACH BRASS remade): trumpet on top; two voices trumpet and bass; three the horn between; four a second
  // trumpet on the alto; five the tenor trombone on the tenor. Seated narrowly (within ±0.2): the trumpets left, the horn
  // in the middle, the trombones right of centre, the bass behind them; each voice's level measured (D502).
  // D551 (approved, D560): the church's chain (a gentle bus compressor, the long hall); slimmed.
  {
    id: "bachBrass",
    name: "BACH BRASS",
    // Loudness matched to the median of the offered sounds through the 600 Hz phone model (measured: D502; D551 through the chain).
    // D617: v3 (D609-D616) left the band 2.05 LU under 2.55's on a computer (full range, K-weighted) and 2.15 on a phone (the
    // phone model), the mean of I/21 b. 1-8, II/9 b. 1-5, I/2 b. 3-14, I/5 b. 4-7, II/5 b. 4-8, I/22 b. 12-18: matched back
    // (and 0.3 / 0.2 LU more for BRASS_CLEAR's deeper cut).
    gain: 1.34,
    // D560: +3.6 dB over its pre-promotion level on the phone model (the mean of I/21 b. 1-8, II/9 b. 1-5, I/2 b. 3-14): matched back.
    // D583: 1.2 dB less after D576-D579 (the doubles, the presence, the climax's brightness: the mean of I/21 b. 1-8, II/9 b. 1-5, I/2 b. 3-14, I/5 b. 4-7, II/5 b. 4-8 on the phone model).
    phoneGain: 0.445,
    slots: ["bachTrumpet", "bachTrumpet", "bachHorn", "bachTrombone", "bachBass"],
    room: 0,
    fx: "cathedral",
    by: {
      1: [["bachTrumpet", 0]],
      2: [["bachTrumpet", -0.1], ["bachBass", 0.08]],
      3: [["bachTrumpet", -0.14], ["bachHorn", 0], ["bachBass", 0.1]],
      // D579: the tenor on the tenor trombone (was the horn: its low register broad and dark in the tenor's compass, the
      // church's low mids its mud), the horn the entries' double (band-growth.ts).
      // D613 (v3): the alto on the horn (the quintet's horn place: four-voice altos lie G3-F#5, median G4, the horn's singing
      // register), not a second ff trumpet beside the first; the open trumpet II its entries' double (band-growth.ts).
      4: [["bachTrumpet", -0.18], ["bachHorn", -0.06], ["bachTrombone", 0.08], ["bachBass", 0.12]],
      // D614 (v3): the second trumpet of five straight-muted throughout (the two top voices apart by colour).
      5: [["bachTrumpet", -0.2], ["bachTrumpetMute", -0.08], ["bachHorn", 0.02], ["bachTrombone", 0.16], ["bachBass", 0.1]],
    },
    // D615: on a computer two choirs, as the cori spezzati sat (the research's F8): the trumpets left, the horn in the middle,
    // the tenor trombone right, the bass in the centre (a phone keeps `by`'s seats, within ±0.2, unchanged). Subtle: ±0.35 at most.
    desk: { 2: [-0.2, 0], 3: [-0.3, 0.15, 0], 4: [-0.35, 0, 0.25, 0], 5: [-0.35, -0.2, 0, 0.25, 0] },
    // D613: the two four-voice altos over the horn's top (F5 and three semitones: I/24's A5, II/17's A#5, which it would play
    // an octave down) keep the second trumpet.
    pieces: { wtc1f24: { 4: TRUMPET_ALTO }, wtc2f17: { 4: TRUMPET_ALTO } },
    // (The entries' doubles' horn loaded with those line-ups too.)
    also: ["bachHorn"],
    chain: BAND_CHAINS.bachBrass,
    slim: BAND_SLIM,
  },
  // D503 (the trials' MODERN JAZZ QUARTET, remade): the vibraphone on the top voice, the grand on the middle voices, the
  // double bass pizzicato on the bass, and the brushes (groove "brushJazz": jazz-drums.ts, always with this sound, never
  // with another). Seated as the Modern Jazz Quartet sat, seen from the room: Milt Jackson's vibraphone left, John
  // Lewis's piano right (its notes placed by key about its seat), Percy Heath's bass behind in the middle a little
  // right, Connie Kay's drums behind a little left (JAZZ_DRUMS.pan). D549 (approved, D560): Van Gelder's chain (the
  // vibraphone in its lane), the piano's inner voices spread by register; slimmed, the vibraphone's mallets kept (D560: the
  // grand's soft layer not: it would take the band to 27.0 MB, over the 25).
  {
    id: "jazzQuartet",
    name: "JAZZ QUARTET",
    // D503 (D436's way): +0.5 dB, and on a phone +2.6 dB more; D549 matched again through the chain.
    gain: 1.06,
    phoneGain: 1.72,
    slots: ["jqVibes", "jqPiano", "jqPiano", "jqPiano", "jqBass"],
    groove: "brushJazz",
    kit: "brushes",
    room: 0,
    fx: "club",
    by: {
      1: [["jqVibes", 0]],
      2: [["jqVibes", -0.14], ["jqBass", 0.04]],
      3: [["jqVibes", -0.18], ["jqPiano", 0.16], ["jqBass", 0.04]],
      4: [["jqVibes", -0.18], ["jqPiano", 0.12], ["jqPiano", 0.2], ["jqBass", 0.04]],
      5: [["jqVibes", -0.18], ["jqPiano", 0.1], ["jqPiano", 0.16], ["jqPiano", 0.22], ["jqBass", 0.04]],
    },
    // D578: I/6 without the piano: the vibraphone on top, the tenor saxophone on the middle voice (in the piano's seat), the bass.
    pieces: { wtc1f06: { 3: [["jqVibes", -0.18], ["jqSax", 0.16], ["jqBass", 0.04]] } },
    // D593: I/6 on a phone (its sax line-up, the bass's +6 dB balance trim, D508) about 3 dB under the other defaults on the phone model.
    levels: { wtc1f06: { phoneGain: 1.45 } },
    lanes: { jqVibes: "vibes" },
    chain: BAND_CHAINS.jazzQuartet,
    slim: { ...BAND_SLIM, keep: ["jazzVibesSoft", "jazzVibesHard"] },
  },
  // D546 (approved, D560), SALSA: Fania's New York, 1968-75 (STUDY.md §3; D520's conjunto before it): trombone-led (2: trumpet,
  // bass, as the trombone's compass leaves a 2-voice top; 3: trumpet, trombone, bass; 4: trumpet, trombone, tres, bass; 5:
  // trumpet, two trombones, tres, bass: Palmieri's front line). No piano: the tres carries the montuno's clave colour. The
  // percussion (groove "salsaBand": latin-drums.ts) always with this sound; the chain BAND_CHAINS.salsa.
  {
    id: "salsa",
    // D703: the fugue's own level re-matched to the base after the balance was rebuilt (renders, both paths).
    // D923: on a phone 0.3 dB under (1.04 before): the band's whole level where it was after the bus lost its tape.
    levels: { wtc2f10: { gain: 1.14, phoneGain: 1 } },
    name: "SALSA",
    // D520 (D436's way: I/21 b. 1-8, II/9 b. 1-5, Herr Bach on top): +3 dB, and on a phone 1.6 dB less of it; D546 matched to it.
    gain: 1.41,
    // D560: +1.1 dB over its pre-promotion level on the phone model (the mean of I/21 b. 1-8, II/9 b. 1-5, I/2 b. 3-14): matched back.
    phoneGain: 0.73,
    slots: ["s2Trumpet", "s2Trombone", "s2Trombone", "s2Tres", "s2Bass"],
    groove: "salsaBand",
    kit: "latin",
    room: 0,
    fx: "club",
    by: {
      1: [["s2Trombone", 0]],
      2: [["s2Trumpet", -0.14], ["s2Bass", 0.02]],
      3: [["s2Trumpet", -0.22], ["s2Trombone", -0.08], ["s2Bass", 0.02]],
      4: [["s2Trumpet", -0.22], ["s2Trombone", -0.08], ["s2Tres", 0.24], ["s2Bass", 0.02]],
      5: [["s2Trumpet", -0.24], ["s2Trombone", -0.12], ["s2Trombone", -0.02], ["s2Tres", 0.24], ["s2Bass", 0.04]],
    },
    chain: BAND_CHAINS.salsa,
    slim: BAND_SLIM,
  },
  // D548 (approved, D560), CHORINHO: a regional on the radio, the 1950s (STUDY.md §5; D522's before it): 2: bandolim,
  // seven-string; 3: flute, bandolim, seven-string; 4: flute, bandolim, cavaquinho, seven-string; 5: flute, clarinet,
  // bandolim, cavaquinho, seven-string. No piano. The regional's percussion (groove "choroBand") always with this sound.
  {
    id: "chorinho",
    // D703: the fugue's own level re-matched to the base after the balance was rebuilt (renders, both paths).
    levels: { wtc2f01: { gain: 1.08, phoneGain: 0.99 } },
    name: "CHORINHO",
    // D522 (D436's way: I/21 b. 1-8, II/9 b. 1-5, Herr Bach on top): +1.7 dB, and on a phone 1.85 dB less of it; D548 matched to it.
    gain: 1.22,
    // D560: +2.1 dB over its pre-promotion level on the phone model (the mean of I/21 b. 1-8, II/9 b. 1-5, I/2 b. 3-14): matched back.
    phoneGain: 0.64,
    slots: ["c2Flute", "c2Bandolim", "c2Bandolim", "c2Cavaco", "c27"],
    groove: "choroBand",
    kit: "latin",
    room: 0,
    fx: "club",
    by: {
      1: [["c2Bandolim", 0]],
      2: [["c2Bandolim", 0.08], ["c27", -0.06]],
      // D1185: the flute's seat 2 dB up (CHORO_FLUTE_SEAT), so the bandolim's plucks no longer sit over it.
      3: [["c2Flute", -0.16, CHORO_FLUTE_SEAT], ["c2Bandolim", 0.12], ["c27", -0.04]],
      4: [["c2Flute", -0.18, CHORO_FLUTE_SEAT], ["c2Bandolim", 0.12], ["c2Cavaco", 0.24], ["c27", -0.04]],
      5: [["c2Flute", -0.2, CHORO_FLUTE_SEAT], ["c2Clarinet", -0.08], ["c2Bandolim", 0.1], ["c2Cavaco", 0.24], ["c27", -0.04]],
    },
    chain: BAND_CHAINS.chorinho,
    slim: BAND_SLIM,
  },
  // D544 (approved, D560), ABBEY ROAD: EMI Studio Two, 1969 (STUDY.md §2; D523's band before it): the Moog lead, the Leslie
  // guitar (hard left), the Hammond (hard right), the trumpet (right), the flatwound bass; the drums (groove "abbeyRock":
  // rock-drums.ts, the fugue's own form) always with this sound; the chain BAND_CHAINS.abbeyRoad.
  {
    id: "abbeyRoad",
    name: "ABBEY ROAD",
    // D523 (D436's way, JAZZ QUARTET rendered beside it): -0.6 dB; D544 matched to it on a phone.
    gain: 0.93,
    // D560: +1.1 dB over its pre-promotion level on the phone model (the mean of I/21 b. 1-8, II/9 b. 1-5, I/2 b. 3-14): matched back.
    phoneGain: 0.87,
    slots: ["a2Moog", "a2Guitar", "a2Trumpet", "a2Hammond", "a2Bass"],
    groove: "abbeyRock",
    kit: "rock",
    room: 0,
    fx: "studio",
    by: {
      1: [["a2Guitar", 0]],
      2: [["a2Guitar", 0], ["a2Bass", 0]],
      3: [["a2Moog", 0], ["a2Guitar", 0], ["a2Bass", 0]],
      // D1097: the Hammond on the tenor of four +3 dB (measured on a phone: 8.5 LU under the loudest voice, the harpsichord 4.3).
      4: [["a2Moog", 0], ["a2Guitar", 0], ["a2Hammond", 0, 1.41], ["a2Bass", 0]],
      5: [["a2Moog", 0], ["a2Guitar", 0], ["a2Trumpet", 0], ["a2Hammond", 0], ["a2Bass", 0]],
    },
    chain: BAND_CHAINS.abbeyRoad,
    slim: BAND_SLIM,
  },
  // D1266 (the owner, 2 Dec: "I like option B, fuzz guitar. Thus we get three guitars and a bass in a 4-voice fugue … as in The End"): the rock piano
  // is gone; the third guitar is the black Hofner Club fuzzed (a3Hofner); three guitars, the bass and Ringo's drums on four voices; the double-tracked
  // voices and backing vocals wait for the new voice instruments (BACKLOG). D1262, BEATLES: ABBEY ROAD's studio with the Beatles' own line-up (D1260's analysis, the owner's "choose best", D1261): George's
  // guitar (the Gretsch, left) on the top voice in place of the Moog, John's electric guitar second (right, a little crunch), the
  // rock piano on the tenor in place of the Hammond (its onset sounds a tenor line: Goldberg 4's tenor 8.2 -> 0.0 LU under the
  // loudest voice, I/16's 7.0 -> 0.0), Paul's bass with its long notes held (D1095's hold); the trumpet on five voices; ABBEY
  // ROAD's drums. A sound of its own beside ABBEY ROAD, which stays as it is. Its seats for the pieces with seats of their own
  // are ABBEY ROAD's, the same players (mergeSeats). Level: 1.5 dB under ABBEY ROAD's (the mix was 0.4-2.2 LU louder on a phone).
  {
    id: "beatles",
    name: "BEATLES",
    gain: 0.93 * 10 ** (-1.5 / 20),
    phoneGain: 0.87 * 10 ** (-1.5 / 20),
    slots: ["a2Guitar", "a3John", "a3Vox", "a3Hofner", "a3Bass"],
    groove: "abbeyRock",
    kit: "rock",
    room: 0,
    fx: "studio",
    by: {
      1: [["a2Guitar", 0]],
      2: [["a2Guitar", 0], ["a3Bass", 0]],
      3: [["a2Guitar", 0], ["a3John", 0], ["a3Bass", 0]],
      4: [["a2Guitar", 0], ["a3John", 0], ["a3Hofner", 0], ["a3Bass", 0, 1.2]],
      5: [["a2Guitar", 0], ["a3John", 0], ["a3Vox", 0], ["a3Hofner", 0], ["a3Bass", 0, 1.78]],
    },
    // I/4's five voices (today's band has John and the bass 8.3 LU under the loudest voice alone, D645's 6): John +8.5 dB, the third guitar +3.5, the bass +5 (D1266: re-measured with the Hofner fuzzed: John 6.0, bass 6.1 LU under on a phone).
    pieces: { wtc1f04: { 5: [["a2Guitar", 0], ["a3John", 0, 2.7], ["a3Hofner", 0, 1.5], ["a3Vox", 0], ["a3Bass", 0, 1.78]] } },
    chain: BAND_CHAINS.beatles,
    // D1262: the plucked notes cut at 2 s, not 3 (BAND_SLIM's): with the piano and two guitars the worst piece held 26.6 MB decoded (D540: 25); 20.3 so (D1266: the piano gone, a third guitar in: re-checked).
    slim: { ...BAND_SLIM, pluckedS: 2 },
  },
  // D543 (approved, D560), KRAUTROCK: Plank's Star Studio / Can's Inner Space, 1971-72 (STUDY.md §1; D525's before it): the
  // combo organ, the Moog bass, the fuzz guitar, the Mellotron flute, the phased clean guitar (the organ on the upper inner
  // voice of four and five; the band's signature instrument opens); the motorik drums (groove "motorik") always with it.
  {
    id: "krautrock",
    name: "PSYCH", // D869: KRAUTROCK renamed PSYCH (the owner)
    // D525 (D436's way, JAZZ QUARTET rendered beside it): +1.5 dB; D543 matched to it on a phone.
    gain: 1.19,
    // D560: +1.6 dB over its pre-promotion level on the phone model (the mean of I/21 b. 1-8, II/9 b. 1-5, I/2 b. 3-14): matched back.
    phoneGain: 0.67,
    slots: ["k2Tron", "k2Synth", "k2Clean", "k2Fuzz", "k2Moog"],
    // D645: the Moog lifted on a phone (KRAUT2_MOOG_PHONE_LIFT), the rest a little under it there: each fugue's phone mix where it was.
    levels: { wtc1f20: { phoneGain: 0.91 }, wtc2f22: { phoneGain: 0.91 } },
    groove: "motorik",
    kit: "rock",
    room: 0,
    fx: "inner",
    by: {
      1: [["k2Synth", 0]],
      2: [["k2Synth", -0.05], ["k2Moog", 0]],
      3: [["k2Synth", -0.1], ["k2Fuzz", 0], ["k2Moog", 0]],
      4: [["k2Tron", 0], ["k2Synth", -0.1], ["k2Fuzz", 0], ["k2Moog", 0]],
      5: [["k2Tron", 0], ["k2Synth", -0.1], ["k2Clean", 0], ["k2Fuzz", 0], ["k2Moog", 0]],
    },
    chain: BAND_CHAINS.krautrock,
    slim: BAND_SLIM,
  },
  // D547 (approved, D560), BOSSA NOVA: Rio and A&R New York, 1959-64 (STUDY.md §4; D521's before it): 2: alto flute, guitar;
  // 3: alto flute, guitar, bass; 4: alto flute, Rhodes, guitar, bass; 5: alto flute, Rhodes, tenor sax, guitar, bass. No
  // piano. The drums (groove "bossaNova": bossa-drums.ts) always with this sound; the chain BAND_CHAINS.bossaNova.
  {
    id: "bossaNova",
    name: "BOSSA NOVA",
    // D521 (D436's way: I/21 b. 1-8, II/9 b. 1-5, Herr Bach on top): +3.6 dB, and on a phone 1.3 dB less; D547 matched to it.
    gain: 1.51,
    // D560: +2.2 dB (+3.3 through its LA-2A) over its pre-promotion level on the phone model (the mean of I/21 b. 1-8, II/9 b. 1-5, I/2 b. 3-14): matched back.
    phoneGain: 0.59,
    slots: ["b2Flute", "b2Rhodes", "b2Sax", "b2Guitar", "b2Bass"],
    // D645: the bass's exciter on a phone (BOSSA2_BASS_PHONE_EXCITE), the rest a little under it there: II/7's phone mix where it was.
    // D703: and its fugues re-matched to the base after the balance was rebuilt (renders, both paths).
    levels: { wtc2f07: { gain: 1.07, phoneGain: 0.95 } },
    groove: "bossaNova",
    kit: "bossa",
    room: 0,
    fx: "bossa",
    by: {
      1: [["b2Guitar", 0]],
      // D2021 (owner, 6 Dec): the tenor sax is the lead, Getz's seat on top; in five voices the alto flute sits inside.
      2: [["b2Sax", -0.1], ["b2Guitar", 0.06]],
      3: [["b2Sax", -0.12], ["b2Guitar", 0.06], ["b2Bass", -0.02]],
      4: [["b2Sax", -0.12], ["b2Rhodes", 0.16], ["b2Guitar", 0.04], ["b2Bass", -0.02]],
      5: [["b2Sax", -0.12], ["b2Rhodes", 0.16], ["b2Flute", -0.2], ["b2Guitar", 0.04], ["b2Bass", -0.02]],
    },
    chain: BAND_CHAINS.bossaNova,
    slim: BAND_SLIM,
  },
  // D586, BERLIN SCHOOL (BERLIN_SEND): the lead on the top voice, the sequencer's voice inside, the bass under; four and five
  // voices the string machine between. Seated as a synthesist's rack mixed to stereo (within ±0.3). Synthesized.
  {
    id: "berlinSchool",
    name: "BERLIN SCHOOL",
    // D586-D590: matched to the median of twelve offered sounds (D436's way: I/21 b. 1-8, II/9 b. 1-5, Herr Bach on top; measured).
    // D805: on a phone 2.2 dB more (1.23 → 1.59): the rebuilt sound's six, whole, with the lift, about D593's -28 LUFS (D809:
    // -27.1 to -29.1); Contrapunctus I besides 1.5 dB down on a phone, D715's limit for the Art of Fugue.
    levels: { "bwv1080-01": { phoneGain: 0.842 } },
    gain: 1.32,
    phoneGain: 1.59,
    slots: ["bsLead", "bsSeq", "bsStrings", "bsSeq", "bsBass"],
    room: 0,
    fx: "space",
    // D805: CLEAR's seating, held within D585's ±0.3 (one band on a phone's speaker).
    by: {
      1: [["bsLead", 0]],
      2: [["bsLead", 0.24], ["bsBass", -0.06]],
      3: [["bsLead", 0.27], ["bsSeq", -0.3], ["bsBass", 0]],
      // D1097: the strings pad on the tenor of four +3 dB (measured on a phone: 9.0 LU under the loudest voice, the harpsichord 4.7).
      4: [["bsLead", 0.27, 1.2], ["bsSeq", -0.3], ["bsStrings", 0.13, 1.41], ["bsBass", 0]],
      5: [["bsLead", 0.27, 1.2], ["bsSeq", -0.3, 0.9], ["bsStrings", 0.13], ["bsSeq", 0.3, 0.84], ["bsBass", 0]],
    },
  },
  // D1812: BERLIN MINIMAL and D1813: DETROIT TECHNO (the owner, 5 Dec 2026), new beside BERLIN SCHOOL until he has listened (D1816).
  {
    id: "berlinMinimal", name: "BERLIN MINIMAL", gain: 1.32, phoneGain: 1.59,
    slots: ["mnLead", "mnSeq", "mnPad", "mnSeq", "mnBass"], room: 0, fx: "space",
    by: { 1: [["mnLead", 0]], 2: [["mnLead", 0.24], ["mnBass", -0.06]], 3: [["mnLead", 0.27], ["mnSeq", -0.3], ["mnBass", 0]],
      4: [["mnLead", 0.27, 1.2], ["mnSeq", -0.3], ["mnPad", 0.13, 1.41], ["mnBass", 0]],
      5: [["mnLead", 0.27, 1.2], ["mnSeq", -0.3, 0.9], ["mnPad", 0.13], ["mnSeq", 0.3, 0.84], ["mnBass", 0]] },
  },
  {
    id: "detroitTechno", name: "DETROIT TECHNO", gain: 1.32, phoneGain: 1.59,
    slots: ["dtLead", "dtSeq", "dtStrings", "dtSeq", "dtBass"], room: 0, fx: "space",
    by: { 1: [["dtLead", 0]], 2: [["dtLead", 0.24], ["dtBass", -0.06]], 3: [["dtLead", 0.27], ["dtSeq", -0.3], ["dtBass", 0]],
      4: [["dtLead", 0.27, 1.2], ["dtSeq", -0.3], ["dtStrings", 0.13, 1.41], ["dtBass", 0]],
      5: [["dtLead", 0.27, 1.2], ["dtSeq", -0.3, 0.9], ["dtStrings", 0.13], ["dtSeq", 0.3, 0.84], ["dtBass", 0]] },
  },
  // D2006 (MINIMAL, the lead designer's D1898 prototype; the owner, 6 Dec: "very promising. Thumbs up").
  {
    id: "minimal", name: "MINIMAL", gain: 1.32, phoneGain: 1.59,
    slots: ["acidTop", "acid303sq", "acidStab", "acid303sq", "acid303"], room: 0, fx: "space",
    // D1898: the blip and the stab are short notes; raised so no inner line sits >12 dB under the 303s (machine check 4b).
    by: { 1: [["acid303", 0]], 2: [["acidTop", 0.24], ["acid303", -0.06]], 3: [["acidTop", 0.27, 1.6], ["acid303sq", -0.3], ["acid303", 0]],
      4: [["acidTop", 0.27, 1.6], ["acid303sq", -0.3], ["acidStab", 0.2, 1.9], ["acid303", 0]],
      5: [["acidTop", 0.27, 1.6], ["acid303sq", -0.3], ["acidStab", 0.13, 1.9], ["acid303sq", 0.3, 0.9], ["acid303", 0]] },
  },
  // D589, FLUTE & HARP (SEA_SEND): the alto flute on top, the harp on the middle voice, the bassoon on the bass (D1899; the cello before); four and five
  // voices the viola above the harp (a second harp's line in five). Seated as Debussy's trio, the harp in the middle.
  {
    id: "fluteHarp",
    // D703: the fugue's own level re-matched to the base after the balance was rebuilt (renders, both paths).
    levels: { wtc2f18: { gain: 0.92, phoneGain: 1.08 } },
    name: "FLUTE & HARP",
    // D586-D590: matched to the median of twelve offered sounds (D436's way: I/21 b. 1-8, II/9 b. 1-5, Herr Bach on top; measured).
    gain: 1,
    phoneGain: 1.2,
    slots: ["seaFlute", "seaViola", "seaHarp", "seaHarp", "seaBassoon"],
    room: 0,
    fx: "hall",
    by: {
      1: [["seaFlute", 0]],
      2: [["seaFlute", -0.14], ["seaBassoon", 0.12]],
      3: [["seaFlute", -0.16], ["seaHarp", 0], ["seaBassoon", 0.16]],
      4: [["seaFlute", -0.18], ["seaViola", 0.1], ["seaHarp", -0.04], ["seaBassoon", 0.18]],
      5: [["seaFlute", -0.18], ["seaViola", 0.1], ["seaHarp", -0.06], ["seaHarp", 0.04, 0.9], ["seaBassoon", 0.18]],
    },
    // D1899: the bassoon set every fourth semitone (the patch's maxShift 2), to hold the 25 MB budget (bwv232-21 was 25.64).
    slim: { ...BAND_SLIM, strides: { trioBassoon: 4 } },
  },
  // D590, ORCHESTRA & ORGAN (ORCH_SEND): the string quartet seated as Förster's (the first violin left, the cello right),
  // a second viola in five; the woodwinds, the horn and the organ joining the lines by stage (stage.ts), in the church.
  {
    id: "orchestraOrgan",
    name: "ORCHESTRA & ORGAN",
    // D586-D590: matched to the median of twelve offered sounds (D436's way: I/21 b. 1-8, II/9 b. 1-5, Herr Bach on top; measured).
    gain: 0.98,
    phoneGain: 0.93,
    slots: ["orViolin1", "orViolin2", "orViola", "orViola", "orCello"],
    room: 0,
    fx: "cathedral",
    by: {
      1: [["orViolin1", 0]],
      2: [["orViolin1", -0.16], ["orCello", 0.16]],
      3: [["orViolin1", -0.2], ["orViola", 0.06], ["orCello", 0.2]],
      4: [["orViolin1", -0.24], ["orViolin2", -0.08], ["orViola", 0.08], ["orCello", 0.24]],
      5: [["orViolin1", -0.24], ["orViolin2", -0.1], ["orViola", 0.04], ["orViola", 0.14, 0.92], ["orCello", 0.24]],
    },
    // D642: the cello (chromatic) thinned to every fourth semitone: the concertos held to 25 MB (bwv1043-3 was 25.9).
    slim: { ...BAND_SLIM, strides: { consortCello: 4 } },
  },
];

/**
 * D219: the player's voice over Kimiko Ishizaka's piano (WITH KIMIKO ISHIZAKA's default): a breathy,
 * sustained baroque flute on top, a soft stopped organ flute below: no hammer, so heard apart from her.
 * D292: out of the players' choices, kept for that mode alone (presetById still finds it).
 */
export const TRAVERSO: Preset = { id: "traverso", name: "TRAVERSO", slots: ["traverso", "traverso", "traverso", "organFlute", "organFlute"], room: 0.2 };

/**
 * D1307: the soloists of the arias and duets lifted to the choruses' margin over the orchestra (the owner: the voices "a tiny bit louder
 * than orchestra", D1305): measured on a phone (each part rendered alone, 25 bars from the first sung note, K-weighted, only where the
 * singer sings), the choruses' singers +1.6 to +2.6 LU over the orchestra, a soloist alone -2.4 to +1.5; each lifted (dB on the solo
 * singers' seats: a level by movement, never by the notes) to +2, then +1.0 to +2.0 once the continuo came up with it (below). Christe
 * (+4.4, two sopranos over the violins alone) unchanged.
 */
export const CAPELLA_SOLO_LIFT_DB: Readonly<Record<string, number>> = { "bwv232-06": 4.4, "bwv232-08": 1.5, "bwv232-10": 3.7, "bwv232-11": 4.2, "bwv232-15": 1.2, "bwv232-19": 2, "bwv232-24": 0.5, "bwv232-26": 1.6 };
/** D1307 with D645 (the bass within 6 LU of the loudest voice on a phone): the continuo lifted where the soloist's lift took it past 5.5 LU. */
export const CAPELLA_CONT_LIFT_DB: Readonly<Record<string, number>> = { "bwv232-06": 3.2, "bwv232-10": 2.8, "bwv232-11": 4, "bwv232-15": 0.7, "bwv232-19": 0.3 };
const CAPELLA_SOLOISTS: ReadonlySet<string> = new Set(["capSop", "capAlt", "capTen", "capBas"]);
const CAPELLA_CONTINUO: ReadonlySet<string> = new Set(["capContinuo", "capContinuoPizz"]);
function capellaSoloLift(pieces: NonNullable<Preset["pieces"]>): NonNullable<Preset["pieces"]> {
  return Object.fromEntries(
    Object.entries(pieces).map(([id, byN]) => {
      const db = CAPELLA_SOLO_LIFT_DB[id];
      if (!db || !byN) return [id, byN];
      const g = 10 ** (db / 20), gc = 10 ** ((CAPELLA_CONT_LIFT_DB[id] ?? 0) / 20);
      const lift = (st: readonly [PatchId, number, number?]) => (CAPELLA_SOLOISTS.has(st[0]) ? g : CAPELLA_CONTINUO.has(st[0]) ? gc : 1);
      return [id, Object.fromEntries(Object.entries(byN).map(([n, seats]) => [n, seats!.map((st) => (lift(st) === 1 ? st : ([st[0], st[1], (st[2] ?? 1) * lift(st)] as const)))]))];
    }),
  );
}
/** D1270: CAPELLA's line-ups (Preset.pieces): the Mass's Kyrie I and Cum Sancto Spiritu in score order, then the doubling seats. */
function capellaPreset(id: string, name: string, choir: boolean): Preset {
  const [S, A, T, B] = choir ? ["capSopChoir", "capAltChoir", "capTenChoir", "capBasChoir"] : ["capSop", "capAlt", "capTen", "capBas"];
  return {
    id,
    name,
    slots: [S, A, T, B, "capContinuo"],
    room: 0,
    fx: "cathedral",
    // D1277 (the orchestra session; the singers session's permission for this line): BAND_SLIM (24 kHz mono, one dynamic layer, a
    // recording every 3 semitones) for the orchestra; the singers' vowel sets every 2 semitones.
    slim: { ...BAND_SLIM, strides: Object.fromEntries(["voxSop", "voxAlt", "voxTen", "voxBas"].flatMap((v) => ["a", "e", "i", "o", "u"].map((x) => [`${v}_${x}`, 2]))) },
    by: {
      1: [[S, 0]],
      2: [[S, -0.1], ["capContinuo", 0.06]],
      3: [[S, -0.12], [A, 0], ["capContinuo", 0.06]],
      4: [[S, -0.18], [A, -0.06], [T, 0.06], [B, 0.18]],
      5: [[S, -0.18], [A, -0.06], [T, 0.06], [B, 0.18], ["capContinuo", 0.04]],
    },
    // D1278: every movement of the Mass (capella-seats.ts, the orchestra session's).
    pieces: capellaSoloLift(capellaPieces(S, A, T, B)),
  } as Preset;
}

/**
 * TRIALS (instruments-trials): listening prototypes for the owner, not offered (not in PRESETS or the
 * pop-up's POP_SOUNDS): presetById finds them, as D358's TRIALS once did. Each a band seated narrowly
 * (within ±0.25), one room and one send (SOUND-PRINCIPLES.md), one instrument per voice from the top down,
 * each voice's level by measurement (each voice rendered alone: about equal loudness, the bass heard through
 * the phone filter). The by-levels below are those measurements' (see the commit). D430: BAROQUE BAND offered
 * (PRESETS); D437: ORGAN TRIO dropped (the owner: "organ trio sounds horrible"), the others kept unoffered;
 * D501: CLAVICHORD offered (PRESETS; D510: withdrawn, RETIRED); D502: BACH BRASS remade on its own recordings and offered (PRESETS `bachBrass`;
 * a stored "trialBrass" opens on it).
 */
export const TRIALS: Preset[] = [
  // WIND QUINTET: flute, oboe, clarinet, horn, bassoon, seated in an arc (flute left, bassoon and horn right);
  // fewer voices: the horn goes first, then the clarinet.
  {
    id: "trialWinds",
    name: "WIND QUINTET",
    slots: ["trialFlute", "trialOboe", "trialClarinet", "trialHorn", "trialBassoon"],
    room: 0,
    fx: "salon",
    by: {
      1: [["trialFlute", 0]],
      2: [["trialFlute", -0.12], ["trialBassoon", 0.12]],
      3: [["trialFlute", -0.18], ["trialOboe", 0], ["trialBassoon", 0.18]],
      4: [["trialFlute", -0.2], ["trialOboe", -0.07], ["trialClarinet", 0.07], ["trialBassoon", 0.2]],
      5: [["trialFlute", -0.22], ["trialOboe", -0.08], ["trialClarinet", 0.08], ["trialHorn", 0.22], ["trialBassoon", 0.14]],
    },
  },
  // (D502: BACH BRASS and D503: MODERN JAZZ QUARTET remade and offered: RETIRED.trialBrass, RETIRED.trialJazz; D501: CLAVICHORD offered, D510 withdrawn.)
];
/**
 * D1270, PROTOTYPES: sounds made for a listening page only (presetById finds them; the renders and the developer's tools use them),
 * not yet held to the sweeps every offered or trial sound passes (D540's memory budget, D631-D642's reach and seats, D526's drums):
 * each must pass them before it joins TRIALS or PRESETS.
 * CAPELLA, the Baroque church ensemble with singers (capella.ts); CAPELLA CHOIR three singers to a part; CAPELLA 440 the same at
 * today's pitch (the comparison the owner asked for). The singers in a row in front (within ±0.2), the violins I left and II right
 * (facing each other, as many period bands seat them), the viola left of centre, the winds and brass behind on the right and left,
 * the continuo in the middle. Known before it can join: un-slimmed, Cum Sancto decodes about 148 MB (the budget is 25).
 */
export const PROTOTYPES: Preset[] = [
  // Dnew-synthpop-bands-1/2, THE SYNTH BANDS (branch only: prototypes until the owner has heard them; NEW WAVE retired in
  // round 2, docs/reviews/synthpop-bands.md). Seated top = the lead (the player's line), bottom = the bass, the inner voices between.
  {
    id: "synthPop", name: "SYNTH POP", gain: 1.32, phoneGain: 1.59,
    slots: ["spLead", "spBell", "spStrings", "spHook", "spBass"], room: 0,
    by: { 1: [["spLead", 0]], 2: [["spLead", 0.2], ["spBass", -0.05]], 3: [["spLead", 0.22], ["spHook", -0.25], ["spBass", 0]],
      4: [["spLead", 0.22], ["spStrings", 0.28], ["spHook", -0.25], ["spBass", 0]],
      5: [["spLead", 0.22], ["spBell", -0.3], ["spStrings", 0.28], ["spHook", -0.15], ["spBass", 0]] },
    chain: SYNTH_BAND_CHAINS.synthPop,
  },
  {
    id: "darkWave", name: "DARKWAVE", gain: 1.32, phoneGain: 1.59,
    slots: ["dwLead", "dwBell", "dwChoir", "dwSync", "dwBass"], room: 0,
    by: { 1: [["dwLead", 0]], 2: [["dwLead", 0.18], ["dwBass", -0.05]], 3: [["dwLead", 0.2], ["dwSync", -0.25], ["dwBass", 0]],
      4: [["dwLead", 0.2], ["dwChoir", 0.28], ["dwSync", -0.25], ["dwBass", 0]],
      5: [["dwLead", 0.2], ["dwBell", -0.3], ["dwChoir", 0.28], ["dwSync", -0.15], ["dwBass", 0]] },
    chain: SYNTH_BAND_CHAINS.darkWave,
  },
  // D1390: GUITAR QUARTET (D1283, D1285, D1289; the owner chose round 6's clip C, 2 Dec): four classical guitars, no drums, no other bass:
  // Carlos Vaquero's recordings (CC BY-NC 4.0), the upper players on gqUpper (cvGuitar), the lower on gqLow (cvGuitarLow: a bass line kept
  // on the bass strings, the seventh string's B1 and the low D; D1283: the bottom part is a seven- or eight-string guitar playing Bach's bass
  // where written); the salon room, seats within ±0.34. Here for the listening page (round 7) until the owner has heard it.
  {
    id: "guitarQuartet",
    name: "GUITAR QUARTET",
    gain: 1.51,
    phoneGain: 0.59,
    slots: ["gqUpper", "gqPlayer2", "gqPlayer4", "gqLow2", "gqLow"],
    room: 0.35,
    fx: "salon",
    // D1390 round 2: a different recording for each player (upper: Vaquero's bright position and the other classical guitar; lower: the nylon
    // guitar, Vaquero's lowest string, the same darker for the fifth voice). Five voices: two upper, three low (the owner preferred it, 4 Dec).
    by: {
      1: [["gqUpper", 0]],
      2: [["gqUpper", -0.2], ["gqLow", 0.2]],
      3: [["gqUpper", -0.2], ["gqPlayer2", 0], ["gqLow", 0.2]],
      4: [["gqUpper", -0.3], ["gqPlayer2", -0.1], ["gqPlayer4", 0.1], ["gqLow", 0.3]],
      5: [["gqUpper", -0.34], ["gqPlayer2", -0.17], ["gqPlayer4", 0], ["gqLow2", 0.17], ["gqLow", 0.34]],
    },
    chain: BAND_CHAINS.bossaNova,
    slim: { rate: 32000, pluckedS: 6, stride: 1, oneLayer: true },
  },
  // D1265 (the owner, 2 Dec: ACCORDION "sounding very badly and poor": "either we put some serious work into getting some real sampled sounds or it's not worth having"): ACCORDION out of every picker, its code kept here, unused, until real sampled accordion recordings exist (BACKLOG).
  // D1263, ACCORDION: a concert accordion played as a classical accordionist plays Bach (the owner, 1 Dec: VAUDEVILLE "a pointless
  // instrument; its one interest is the accordion's first appearance", reworked into a solo accordion). One instrument for every voice,
  // as the harpsichord's and the piano's: the right hand's clarinet register (one 8' reed) on the upper voices, the left hand's reeds
  // (the bass an octave down) on the lowest. The registers: accClar (the default), accMaster, accMusette; see INSTRUMENT-PROJECT.md.
  {
    id: "accordion",
    name: "ACCORDION",
    gain: 0.63, // D1263: -4 dB: -28.2 LUFS on the phone model beside ABBEY ROAD -31.4, VAUDEVILLE -33.6 (I/2, 24 s); so -32
    phoneGain: 0.63,
    slots: ["accClar", "accClar", "accClar", "accClar", "accBass"],
    room: 0,
    fx: "chamber",
    by: {
      1: [["accClar", 0]],
      2: [["accClar", -0.06], ["accBass", 0.06]],
      3: [["accClar", -0.1], ["accClar", 0.02], ["accBass", 0.08]],
      4: [["accClar", -0.12], ["accClar", -0.02], ["accClar", 0.08], ["accBass", 0.04]],
      5: [["accClar", -0.14], ["accClar", -0.06], ["accClar", 0.02], ["accClar", 0.1], ["accBass", 0.05]],
    },
    slim: BAND_SLIM,
  },
  capellaPreset("capella", "CAPELLA", false),
  capellaPreset("capellaChoir", "CAPELLA CHOIR", true),
  capellaPreset("capella440", "CAPELLA 440", false),
  // D1318: CAPELLA · RECORDED, the recorded Gloria's sound (the pilot of D1312): CAPELLA CHOIR's line-up for the player's line and for
  // the band wherever no recording plays (another tempo, a practice speed); on the Gloria at SLOW, NORMAL or FAST the band is the
  // recording (recorded-band.ts). Offered on the Gloria only (capella-sounds.ts).
  { ...capellaPreset("capellaRec", "CAPELLA · RECORDED", true), ir: "recorded/ir/St Nicolaes Church.wav" },
  // D1360: POP CHOIR, AI singers sung in advance (Saiun, Mimosa, Luther, Tiger Royal: D1320-D1346): on Fugue I/1 at SLOW, NORMAL or
  // FAST every line is their recording, the player's too (recorded-band.ts, prepared-line.ts); anywhere else (a practice speed, before
  // the recordings arrive) SOLO VOICES' singers stand in. Offered on Fugue I/1 only (capella-sounds.ts).
  { ...PRESETS.find((p) => p.id === "soloVoices")!, id: "popChoir", name: "POP CHOIR", pieces: undefined },
  // D1376: DDSP STRINGS (D1370, D1375): Fugue I/2's three lines rendered in advance by Magenta's MIDI-DDSP (violin, viola, cello), the
  // player's too (recorded-band.ts `prepared`); anywhere the files do not play (a practice speed, before they arrive) STRING CONSORT stands in.
  // DDSP STRINGS + YOU: the band the same recording, the player's line live on STRING CONSORT's own instrument (bowing, gestures), in the
  // recording's room. Offered on Fugue I/2 only (capella-sounds.ts).
  { ...PRESETS.find((p) => p.id === "stringConsort")!, id: "ddspStrings", name: "DDSP STRINGS" },
  { ...PRESETS.find((p) => p.id === "stringConsort")!, id: "ddspYou", name: "DDSP STRINGS + YOU", ir: "recorded/ir/pop-plate.wav" },
];
/** D632: each sound's own per-piece line-ups as written here (Preset.pieces before OCTAVE_SEATS: the seat chooser's starting point). */
export const OWN_PIECES: Readonly<Record<string, Preset["pieces"]>> = Object.fromEntries([...PRESETS, ...TRIALS].map((p) => [p.id, p.pieces]));
/**
 * D632: the per-fugue seats by range (octave-seats.ts, tools/touch/octaves/seats.ts) merged into Preset.pieces: a voice whose
 * instrument does not cover its written line in a fugue takes the band's instrument that does (no note moved an octave, D631).
 */
export type SeatTable = Readonly<Record<string, Readonly<Record<string, Partial<Record<number, readonly Slot[]>>>>>>;
/** D632, D700: a seat table (octave-seats.ts, or a lazily loaded one: extra-seats.ts) merged into the presets' Preset.pieces. */
export function mergeSeats(table: SeatTable) {
  for (const p of [...PRESETS, ...TRIALS]) {
    const seats = table[p.id];
    if (!seats) continue;
    const merged: Record<string, Partial<Record<number, readonly Slot[]>>> = { ...(p.pieces ?? {}) };
    for (const [f, byCount] of Object.entries(seats)) merged[f] = p.id === "beatles" ? { ...byCount, ...(merged[f] ?? {}) } : { ...(merged[f] ?? {}), ...byCount }; // D1262: BEATLES' own seats win over the ones derived from ABBEY ROAD's
    p.pieces = merged;
  }
}
mergeSeats(OCTAVE_SEATS);
