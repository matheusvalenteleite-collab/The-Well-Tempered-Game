/** Trial sounds per piece (PIECE_TRIALS) and the one set for this piece. Moved from sound.ts (code audit, Phase 2, D1119); move only. */
import type { Slot } from "./presets.ts";

/**
 * D86x, BWV 54'S ALTO, TRIALS (not offered: the owner picks). The owner: "I used to love BWV 54 in the game … It's absurd
 * that even the solo [alto] had the same sound as the orchestra." On SUPER 16-BIT (its sound since D341) the alto sings on
 * the strings (s16Strings, the violas' own patch); until D434 (7b3da1b1, 1 Nov) the tempo steps changed the sound (D351):
 * FAST played the cantata on TRACKER, the alto alone on its 8-bit choir "aah". Each trial below gives the alto a timbre of
 * its own, the other voices as their sound seats them; heard with `?trial=<id>` (play.html, bench.html: pieceTrialNow), in
 * the Sound Lab, or by the render harness (setPieceTrial). PIECE_SOUND is unchanged.
 */
export type PieceTrial = { name: string; sound: string; why: string; pieces: Readonly<Record<string, Partial<Record<number, readonly Slot[]>>>> };
/** D86x: the alto's level on SUPER 16-BIT's trials (its seat's level): its line alone as loud as today's alto alone on the phone model (renders). */
/** D912: no piece trial now (BWV 54's m3 is the default: super16's `pieces`; v2, v3, m1, m2 removed). */
export const PIECE_TRIALS: Readonly<Record<string, PieceTrial>> = {};
export let pieceTrial: string | null = (() => {
  try {
    const t = typeof location !== "undefined" ? new URLSearchParams(location.search).get("trial") : null;
    return t && PIECE_TRIALS[t] ? t : null;
  } catch {
    return null;
  }
})();
/** D86x: a piece trial on (its id in PIECE_TRIALS) or off (null). */
export function setPieceTrial(id: string | null) {
  pieceTrial = id && PIECE_TRIALS[id] ? id : null;
}
export const pieceTrialNow = () => pieceTrial;
/** D86x: the sound a piece trial plays the piece on (undefined: no trial for it). */
export const trialSoundFor = (pieceId: string): string | undefined => (pieceTrial && PIECE_TRIALS[pieceTrial].pieces[pieceId] ? PIECE_TRIALS[pieceTrial].sound : undefined);
