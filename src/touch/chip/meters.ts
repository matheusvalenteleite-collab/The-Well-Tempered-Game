/** Meters and the music's kind. Moved from chip.ts (code audit, Phase 2, D1135); move only. */
import type { LiveKind } from "../music-events.ts";
import { stageMode } from "../stage-bg.ts";
import type { KitEvent } from "./kit-mix.ts";

/** D536: a registration not heard for this long (s) is new when it comes (a change reported once, not per note). */
export const REG_NEW_S = 2;
/** D536: the output meter: its window (samples), its floor (dBFS: 0 there), how quickly it rises and falls (s). */
export const METER_FFT = 1024;
export const METER_FLOOR_DB = -48;
export const METER_RISE_S = 0.03;
export const METER_FALL_S = 0.3;
/** D536: the bass drums (the studio's "kick"), the snares (its "snare"), by every engine's names. */
const KICKS = new Set(["kick", "bassDrum", "surdo", "tumba", "pandBass", "bonk"]);
const SNARES = new Set(["snare", "rim", "clap", "rimshot", "pandSlap", "slap", "slapstick"]);
/**
 * D536: the studio's live event a stroke is (music-events.ts LiveKind), or null (the hats, the shakers, a brush's sweep:
 * the time-keeping, not events): a roll's or a fill's stroke, a crash, the timpani, a landing's accent, the kick, the snare.
 */
export function musicKindOf(e: KitEvent): LiveKind | null {
  if (e.voice === "sweep") return null;
  if (e.role === "roll") return "roll";
  if (e.role === "fill") return "fill";
  if (e.piece === "crash") return "crash";
  if (e.piece === "timp") return "timp";
  if (e.role === "accent") return "accent";
  if (KICKS.has(e.piece)) return "kick";
  if (SNARES.has(e.piece)) return "snare";
  return null;
}
/** D536: the studio's events are reported only while its stage is drawn (stage-bg.ts: FULL or QUIET); OFF, none. */
export const musicLive = () => stageMode() !== "off";
