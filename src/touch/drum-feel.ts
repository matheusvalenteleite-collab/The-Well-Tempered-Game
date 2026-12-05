/**
 * D1497: the drummer's FEEL follows the piece's own tempo, not the slider. The slider scales the groove (the pulses sit on
 * the played beat), it does not change the subdivision or the kit. This is the one place the drums read the default tempo
 * (D1480's audit: every other tick-to-seconds conversion reads the played tempo).
 */
import { tempoOf } from "./tempi.ts";
import { playedTempo } from "./played-tempo.ts";
import { MECH } from "../bench/mechanics.ts";

/** The seconds of one beat of `ticksPerBeat / tpq` quarter notes at the piece's own tempo. */
export function ownBeatS(id: string, quarters: number): number {
  // MECH.drumFeel off (every player until the owner has heard it): the played tempo, as before D1497.
  return quarters * (60 / (MECH.drumFeel ? tempoOf(id) : playedTempo(id)));
}

/** The played beat (ritards kept) scaled back by the slider to the piece's own tempo: what the groove's feel is chosen from. */
export function feelOf(beatS: number, piece: string | undefined, t: number): number {
  if (!piece || !MECH.drumFeel) return beatS;
  const d = tempoOf(piece);
  return t > 0 && d > 0 ? (beatS * t) / d : beatS;
}
