/** The kits' sources, mixes and files; the score mix. Moved from chip.ts (code audit, Phase 2, D1135); move only. */
import type { SfxKind } from "../world-sfx.ts";
import type { DrumStyle, KitPiece } from "../drum-presets.ts";
import { BOSSA_KIT_MIDIS, BOSSA_KIT_SET, BRUSH_MIDIS, BRUSH_SET, CHORO_PROTO_PIECES, KIT_VOICES, kitMidi, type KitSet, LATIN_FILES, LATIN_SET, latinMidis, ROCK_KIT_MIDIS, TAMB_FILES, ROCK_KIT_SET, TIMP_MIDIS, TIMP_SET } from "../sampled.ts";
import { MECH } from "../../bench/mechanics.ts";
import { gridPieces, GRIDS, type KitVoice } from "../drum-grids.ts";
import { ALL_SCORE_STYLES, isScoreStyle, scoreKitPieces, type ScoreStyle } from "../score-drums.ts";
import type { Kit } from "../sound.ts";
import type { LatinBand } from "../latin-drums.ts";
import type { RockStyle } from "../rock-drums.ts";
import { styleInfo } from "../drum-library.ts";
import { KIT_DRUMS } from "./drum-kits.ts";

/** D624: the swell's beats: each piece's filters warmed this long before it (silent), its level ramped over SWELL_XF. */
export const SWELL_WARM = 0.06;
export const SWELL_XF = 0.03;
/** D623: an effect as the choke point schedules it (the swell: one beat's piece, from `when` at `vel` to `until` at `vel1`). */
export interface SfxScheduled {
  kind: SfxKind;
  tick: number;
  end: number;
  when: number;
  until: number;
  vel: number;
  vel1: number;
  /** The plan's event's tick (the swell's start: the noise read on from there). */
  since: number;
  /** D643: a one-shot's variation (world-sfx.ts SfxEvent.seed). */
  seed?: number;
  /**
   * D643: a curve effect's levels, one curve per layer (world-sfx.ts CURVE_SOUND), from `when`, a point every `res` s:
   * a flowing one's (a bed's, a climax's shape) its envelope times its textures over the beat's piece and its crossfade,
   * thinned point by point at the choke point (`tps`: the beat's ticks a second, a point's tick read from it).
   */
  curves?: Float32Array[];
  res?: number[];
  tps?: number;
}
/** D514: the soft clip that makes the low drums' harmonics on a phone (tanh). */
export const PHONE_LOW_CURVE = (() => {
  const c = new Float32Array(1025);
  for (let i = 0; i < c.length; i++) c[i] = Math.tanh(((i / 512) - 1) * 3);
  return c;
})();
/** D514: the kits' recordings' loudness (dB: the strongest 50 ms, tools/playback/drums/measure_kits.py). */
export const KIT_RMS: Readonly<Record<string, number>> = { "kitRock/kick-1": -17.9, "kitRock/kick-2": -10.1, "kitRock/snare-1": -20.8, "kitRock/snare-2": -15.6, "kitRock/rim-1": -27.4, "kitRock/rim-2": -20.0, "kitRock/hat-1": -33.7, "kitRock/hat-2": -25.2, "kitRock/openhat-1": -26.4, "kitRock/openhat-2": -22.5, "kitRock/crash-1": -25.2, "kitRock/crash-2": -21.7, "kitRock/ride-1": -35.2, "kitRock/ride-2": -28.1, "kitRock/tomHigh-1": -19.9, "kitRock/tomHigh-2": -13.8, "kitRock/tomLow-1": -20.9, "kitRock/tomLow-2": -13.6, "kitClub/kick-1": -15.3, "kitClub/kick-2": -7.5, "kitClub/snare-1": -21.2, "kitClub/snare-2": -13.2, "kitClub/rim-1": -30.3, "kitClub/rim-2": -22.3, "kitClub/hat-1": -32.8, "kitClub/hat-2": -21.6, "kitClub/openhat-1": -30.7, "kitClub/openhat-2": -18.7, "kitClub/crash-1": -23.5, "kitClub/crash-2": -17.1, "kitClub/ride-1": -32.8, "kitClub/ride-2": -27.8, "kitClub/tomHigh-1": -19.6, "kitClub/tomHigh-2": -12.3, "kitClub/tomLow-1": -19.2, "kitClub/tomLow-2": -11.3, "kitClub/cowbell-1": -28.2, "kitClub/cowbell-2": -17.3, "kitClub/tambourine-1": -22.2, "kitClub/tambourine-2": -18.5, "kitClub/shaker-1": -28.1, "kitClub/shaker-2": -19.8, "kitClub/congaHigh-1": -14.2, "kitClub/congaHigh-2": -10.4, "kitClub/congaLow-1": -20.1, "kitClub/congaLow-2": -11.2, "kitClub/bongo-1": -25.1, "kitClub/bongo-2": -15.3, "kitClub/woodblock-1": -28.2, "kitClub/woodblock-2": -22.1, "kitClub/claves-1": -35.4, "kitClub/claves-2": -29.5, "kitClub/triangle-1": -33.3, "kitClub/triangle-2": -23.2, "kitClub/guiro-1": -34.4, "kitClub/guiro-2": -27.1, "timpLoud/B2-v2": -10.7, "timpLoud/Cs3-v2": -15.1, "timpLoud/E3-v2": -18.6, "timpLoud/F2-v2": -27.0, "timpLoud/G3-v2": -20.9, "kitPeriod/sideDrum-1": -9.6, "kitPeriod/sideDrum-2": -12.4, "kitPeriod/fieldDrum-1": -10.4, "kitPeriod/fieldDrum-2": -12.5, "kitPeriod/tabor-1": -7.3, "kitPeriod/tabor-2": -11.8, "kitPeriod/drumStick-1": -15.0, "kitPeriod/drumStick-2": -15.0, "kitPeriod/frameDum-1": -8.0, "kitPeriod/frameDum-2": -9.4, "kitPeriod/frameTek-1": -7.9, "kitPeriod/frameTek-2": -14.6, "kitPeriod/tambourine-1": -10.8, "kitPeriod/tambourine-2": -12.4, "kitPeriod/castanets-1": -22.2, "kitPeriod/castanets-2": -21.9, "kitPeriod/bassDrum-1": -9.2, "kitPeriod/bassDrum-2": -9.6, "kitPeriod/cymbals-1": -14.4, "kitPeriod/cymbals-2": -13.3, "kitPeriod/triangle-1": -15.5, "kitPeriod/triangle-2": -14.0 };
/** D514: a drum piece as a style's kit plays it: the recorded set and its file's name there (null: synthesized). */
export function kitSource(style: string, piece: KitPiece): { set: KitSet; voice: string } | null {
  const voice = kitVoiceOf(style);
  if (voice === null || piece === "timp") return null;
  // D532: the score-driven styles on the period kit (VCSL's orchestral bass drum and triangle, its tambourine).
  if (voice === "kitPeriod") {
    const pv = piece === "tamb" ? "tambourine" : piece;
    if (KIT_VOICES.kitPeriod.includes(pv)) return { set: "kitPeriod", voice: pv };
    // D569: STOOGES' woodblock and claves, the club kit's.
    return KIT_VOICES.kitClub.includes(pv) && (piece === "woodblock" || piece === "claves") ? { set: "kitClub", voice: pv } : null;
  }
  const v = piece === "tamb" ? "tambourine" : piece === "clap" ? "snare" : piece === "bassDrum" ? "kick" : piece;
  if (voice === "kitRock" && KIT_VOICES.kitRock.includes(v)) return { set: "kitRock", voice: v };
  return KIT_VOICES.kitClub.includes(v) ? { set: "kitClub", voice: v } : null;
}
/**
 * D527: the kit that sounds a style kitBeat plays: a written style's own (drum-grids.ts), D514's rock on Big Rusty, its
 * jazz, frame and timpani on the club kit (null: a synthesized kit, or not a kit style: the brushes, the bands' own).
 */
export function kitVoiceOf(style: string): KitVoice | "kitClub" | "kitRock" | "kitPeriod" | null {
  const g = GRIDS[style];
  if (g) return g.kit === "kitRock" || g.kit === "kitClub" ? g.kit : null;
  if (style === "rock") return "kitRock";
  // D532: the score-driven orchestral and period styles (timpani, frame drums, side drum, tabor, castanets, Janissary, field drums).
  // D570, D572: SCORE SYNTH synthesized; SWELL's snare the club kit's (its mallets and swells synthesized).
  if (style === "scoreSynth") return null;
  if (style === "swell") return "kitClub";
  if (isScoreStyle(style)) return "kitPeriod";
  return null;
}
/** D527: the synthesized kit of a style (chip.ts drum's), or null where it is recorded. */
export function synthKitOf(style: string): Kit | null {
  if (style === "chip") return "chip";
  if (style === "scoreSynth") return "synth";
  const k = GRIDS[style]?.kit;
  return k === "analog" || k === "tr909" || k === "linn" || k === "glitch" || k === "chip" || k === "arcade" || k === "synth" || k === "lm1" || k === "industrial" ? k : null;
}
/** D527: a kit style's level (its share of KIT_DRUMS.level; a synthesized kit's on chip.ts drum's scale), a phone's share, its low drums' harmonics on a phone. */
export function kitMix(style: string): { share: number; phone: number; low: number } {
  const sm = SCORE_MIX[style as ScoreStyle];
  if (sm) return sm;
  const L = style as DrumStyle;
  if (L in KIT_DRUMS.style) return { share: KIT_DRUMS.style[L], phone: KIT_DRUMS.phoneStyle[L], low: KIT_DRUMS.phoneLow.style[L] };
  const g = GRIDS[style];
  const sk = g?.kit;
  return { share: g?.share ?? 1, phone: g?.phone ?? 1, low: g?.low ?? (sk === "analog" || sk === "tr909" || sk === "industrial" || sk === "synth" ? 7 : sk === "linn" || sk === "lm1" ? 4 : sk === "glitch" ? 2 : sk === "chip" || sk === "arcade" ? 0 : 1) };
}
/**
 * D532: the score-driven styles' levels (their share of KIT_DRUMS.level, a phone's share, the low drums' harmonics on a
 * phone): measured as the other kits, the drums alone against the band (scratchpad/drumorch, NOTES.md), under it where
 * JAZZ QUARTET's brushes sit (D508, D529): 14-16 LU under on the phone model. (D529 set D514's TIMPANI to 0.08 for the
 * same reason: the drum's 0.6 stood 1.7 dB under the band.)
 */
export const SCORE_MIX: Readonly<Record<ScoreStyle, { share: number; phone: number; low: number }>> = {
  timpani: { share: 0.11, phone: 0.84, low: 4.2 },
  frame: { share: 0.8, phone: 1, low: 0.5 },
  military: { share: 0.9, phone: 1, low: 0.9 },
  tabor: { share: 0.85, phone: 0.8, low: 1 },
  castanets: { share: 1, phone: 0.85, low: 1 },
  janissary: { share: 0.53, phone: 1.2, low: 3 },
  fieldDrums: { share: 1, phone: 1, low: 0.47 },
  // D567-D572 (measured: scratchpad/fix3, NOTES.md): MARCH clearly heard under BACH BRASS (the owner: "virtually
  // inaudible"); the others where the library's styles sit (D529); SCORE SYNTH on chip.ts drum's scale.
  march: { share: 1.4, phone: 1, low: 0.9 },
  stooges: { share: 1, phone: 1, low: 1 },
  scoreSynth: { share: 4.5, phone: 0.9, low: 5 },
  swell: { share: 1.25, phone: 1, low: 1 },
};
/**
 * D532: the period kit's drums that a phone's speaker barely plays (the rope-tension drums' and the large frame drum's
 * body is under 600 Hz: the side drum measured 13 dB quieter on the phone model than in full): their harmonics made on a
 * phone, as the timpani's (lowHarmonics).
 */
// D600: not the stick (a click with no body under 600 Hz: its "harmonics" were the click itself soft-clipped, II/5's street
// beat at or over the band on the phone model).
export const PHONE_LOW_PIECES: ReadonlySet<KitPiece> = new Set(["sideDrum", "fieldDrum", "frameDum", "frameTek"]);
/** D567-D572: the pieces synthesized by Chip.toon (no recording: the slapstick's and the swell's). */
export const TOON_PIECES: ReadonlySet<KitPiece> = new Set(["templeHi", "templeLo", "ratchet", "slapstick", "whistleUp", "whistleDown", "bonk", "malletHigh", "malletLow", "cymSwell", "brush"]);
/** D567-D572: each synthesized piece's level (on chip.ts drum's scale; measured with its style, scratchpad/fix3). */
export const TOON_LEVEL: Partial<Record<KitPiece, number>> = { templeHi: 1, templeLo: 1, ratchet: 1, slapstick: 1, whistleUp: 0.6, whistleDown: 0.6, bonk: 1, malletHigh: 1, malletLow: 1, cymSwell: 0.7, brush: 1 };
/** D565: the layers' mix (Chip.layer): the sub, its harmonics on a phone, the click, the snare's body and crack. */
export const LAYER_MIX = { sub: 2.2, subPhone: 0.6, click: 0.9, body: 0.8, crack: 1.1 } as const;
/** D565: a recorded kit's layers' share against its own level (the synthesized kits' layers on their own scale). */
export const LAYER_RECORDED = 1;
/** D514: the pieces each recorded style strikes (its plan, loaded when DRUMS is on). */
const STYLE_PIECES: Record<string, KitPiece[]> = {
  rock: ["kick", "snare", "rim", "hat", "openhat", "crash", "ride", "tomHigh", "tomLow"],
  // D532: the score-driven styles' pieces (score-drums.ts SCORE_KITS).
  ...Object.fromEntries(ALL_SCORE_STYLES.map((st) => [st, scoreKitPieces(st)])),
};
/** D514, D527: every file a kit style may play. */
export function kitFiles(style: string): { set: string; notes: number[] }[] {
  if (style === "brushes") return [{ set: BRUSH_SET, notes: [...BRUSH_MIDIS] }];
  if (synthKitOf(style) || kitVoiceOf(style) === null) return [];
  const pieces = GRIDS[style] ? gridPieces(GRIDS[style]) : (STYLE_PIECES[style] ?? []);
  const by = new Map<string, Set<number>>();
  for (const pc of pieces) {
    const src = kitSource(style, pc);
    if (!src) continue;
    for (const loud of [false, true]) {
      const m = kitMidi(src.set, src.voice, loud);
      if (m === null) continue;
      if (!by.has(src.set)) by.set(src.set, new Set());
      by.get(src.set)!.add(m);
    }
  }
  const out = [...by].map(([set, ms]) => ({ set, notes: [...ms].sort((a, b) => a - b) }));
  if (style === "timpani") out.push({ set: TIMP_SET, notes: [...TIMP_MIDIS] });
  return out;
}
/** D526: the band a library style's latin engine plays (SALSA's, CHORINHO's). */
export const LATIN_STYLE: Readonly<Record<string, LatinBand>> = { salsa: "salsa", choro: "chorinho" };
/** D526: the rock band a library style's engine plays (ABBEY ROAD's, KRAUTROCK's). */
export const ROCK_STYLE: Readonly<Record<string, RockStyle>> = { abbey: "abbey", motorik: "motorik" };
/** D526: every file any library style may play (its engine's recordings; none for a synthesized kit). */
export function drumFilesFor(style: string): { set: string; notes: number[] }[] {
  switch (styleInfo(style).engine) {
    case "none":
      return [];
    case "brushes":
      return [{ set: BRUSH_SET, notes: [...BRUSH_MIDIS] }];
    case "rockBand":
      return [{ set: ROCK_KIT_SET, notes: [...ROCK_KIT_MIDIS] }];
    case "latin":
      // MECH.choroPerc "pandeiro" (the game's, D1183): CHORINHO's real pandeiro; D1184: the real tamborim with MECH.choroTamborim "new".
      if (style === "choro" && MECH.choroPerc !== "off")
        return [{ set: LATIN_SET, notes: [...latinMidis("chorinho"), ...CHORO_PROTO_PIECES.flatMap((p) => LATIN_FILES[p].flat()), ...(MECH.choroTamborim === "new" ? Object.values(TAMB_FILES).flat(2) : [])] }];
      return [{ set: LATIN_SET, notes: latinMidis(LATIN_STYLE[style] ?? "salsa") }];
    case "bossa":
      return [{ set: BRUSH_SET, notes: [...BRUSH_MIDIS] }, { set: BOSSA_KIT_SET, notes: [...BOSSA_KIT_MIDIS] }];
    case "pet":
      return [{ set: ROCK_KIT_SET, notes: [...ROCK_KIT_MIDIS] }, { set: "kitClub", notes: [kitMidi("kitClub", "tambourine", false)!, kitMidi("kitClub", "tambourine", true)!] }, { set: TIMP_SET, notes: [...TIMP_MIDIS] }];
    default:
      return kitFiles(style);
  }
}
/**
 * D526: one stroke of any drummer, as the single choke point sees it (Chip.scheduleKitHit): the engine (`voice`), the
 * style, the piece struck, the fugue's tick it falls on, the time (audio clock), the velocity played (0-1), and its role
 * where the engine knows it (a roll, a fill, a landing's accent).
 */
export interface KitEvent {
  voice: "kit" | "rock" | "latin" | "brush" | "sweep" | "bossa" | "pet" | "drum";
  style: string;
  piece: string;
  tick: number;
  when: number;
  vel: number;
  role?: "roll" | "fill" | "accent";
  /** D535: a roll's or a fill's stroke: the ticks from it to the landing. */
  dur?: number;
}
