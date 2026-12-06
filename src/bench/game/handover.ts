/**
 * Dnew-claude-atlas-listen-drum-sync-1 (the owner, 6 Dec: in Atlas LISTEN a change of instrument mid-piece knocked the drums out of step with
 * the music): LISTEN's one transport across a change of sound, mix, voice or tempo. The next game takes the clock where the playing
 * one's scheduler stands: its next unscheduled beat (`beat`) sounds at the moment the old one would have struck it (`at`), and its
 * voices begin with the first note the old one had not yet scheduled (`other`). What the old game already scheduled (its look-ahead:
 * notes and drum strokes) plays out as it was; nothing is stopped, restarted or shifted, and the drums and the voices stay on one clock.
 */
import type { ProtoGame } from "../proto-game.ts";

export interface Handover {
  /** The tick the next game is built from (its notes from here; none before `other` sounded twice). */
  from: number;
  /** The next beat the old game had not scheduled: the new game's first, and its clock's anchor. */
  beat: number;
  /** When that beat sounds on the audio clock (the old game's time for it). */
  at: number;
  /** The first band note the old game had not scheduled (Infinity: none left). */
  other: number;
}

/**
 * Where a running game's scheduler stands, or null where the clock cannot be handed on (the band waiting or following, D328; a repeat,
 * D1081; a held clock, D491; the piece over). Pure: reads the game only.
 */
export function handoverOf(old: ProtoGame): Handover | null {
  if (old.bandT || old.rep || old.holdTick !== null || old.nextBeat >= old.end) return null;
  const other = old.others[old.nextOther]?.on ?? Infinity;
  const beat = old.nextBeat;
  return { from: Math.min(other, beat), beat, at: old.timeAt(beat), other };
}

/**
 * The new game on the old one's clock (built from `h.from`, without carry: the notes then sounding are the old game's, ringing on).
 * False where it cannot run on it (a band that waits or follows, a repeat): then the caller rebuilds as a jump.
 */
export function continueFrom(g: ProtoGame, h: Handover): boolean {
  if (g.bandT || g.rep) return false;
  g.anchorTick = h.beat;
  g.anchorAt = h.at;
  g.nextBeat = h.beat;
  const i = g.others.findIndex((n) => n.on >= h.other);
  g.nextOther = i < 0 ? g.others.length : i;
  return true;
}
