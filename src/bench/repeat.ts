/**
 * D1081, REPEAT (the design is docs/research/TEMPO-AND-REPEAT-DESIGN.md, the owner's rulings D1078/D1079). D2097: for every player, in every
 * piece whose print marks repeats, its last section included; no settings switch.
 *
 * A section of a piece may be repeated once: the player presses REPEAT in the section's second-last bar (not after one beat before its
 * end, nor sooner than the scheduler's look-ahead needs); pressed again before then it cancels. Pressed, the game clock jumps back to
 * the section's start at its end, exactly once (ProtoGame.repeatSeam / repeatLand); the second pass is played for its own sake and never
 * counts toward the grade (first pass only, D1079).
 *
 * This file holds the sections a piece has and the pure window arithmetic; the jump is in proto-game.ts.
 */
import { barAt, barStart, beatOf, type FirstEnding, type TouchFugue } from "../touch/fugue.ts";
import { MECH } from "./mechanics.ts";

/** A section that may be repeated: ticks, from its first bar's start to the start of the bar after its last (the repeat sign). */
export interface RepeatSection {
  from: number;
  to: number;
  /** D2099: how it ends the first time, where that is written apart. */
  first?: FirstEnding;
}

/** Made-up sections, for the tests alone (they fill it; empty in the game). Bars as the print numbers them, `toBar` the last bar inside the section. */
export const TEST_REPEATS: Record<string, { fromBar: number; toBar: number }> = {};

/**
 * D1085: every section this piece repeats, in order (none unless MECH.repeat, play.html's default): its own printed repeats
 * (`TouchFugue.repeats`: the two halves of a dance, by the print's bars, each ending before the next half's upbeat). D2097: the section that
 * ends with the piece among them (its first pass goes on in time once REPEAT is pressed, the final slowing kept for the last: ProtoGame.steady).
 */
export function repeatSectionsOf(f: TouchFugue): RepeatSection[] {
  if (!MECH.repeat) return [];
  const t = TEST_REPEATS[f.id];
  const own = f.repeats ?? (t ? [{ fromBar: t.fromBar, toBar: t.toBar, from: barStart(f, t.fromBar), to: barStart(f, t.toBar + 1) }] : []);
  return own.filter((r) => r.to > r.from && r.to <= f.length + beatOf(f).ticks).map((r) => ({ from: r.from, to: r.to, ...(r.first ? { first: r.first } : {}) }));
}

/** The first section this piece repeats, or undefined: none unless MECH.repeat. */
export function repeatSectionOf(f: TouchFugue): RepeatSection | undefined {
  return repeatSectionsOf(f)[0];
}

/** The tick at which the REPEAT button appears: the start of the section's second-last bar (its first bar, in a one-bar section). */
export function repeatOpensAt(f: TouchFugue, s: RepeatSection): number {
  const last = barStart(f, barAt(f, s.to - 1));
  const before = barStart(f, barAt(f, Math.max(s.from, last - 1)));
  return Math.max(s.from, before);
}

/** What the button should show (read by the page each frame). */
export type RepeatView = "none" | "offered" | "latched" | "second";
