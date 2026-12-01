/**
 * PROTOTYPE (MECH.choroFlute, off by default; D1173): CHORINHO's flute (PATCHES.c2Flute, Patch.choroFlute) played as a choro
 * flautist plays it. With the switch off nothing here is read and nothing audible changes.
 *
 * The fault it answers (measured, D1173): the flute's joined notes were a string player's BOW CHANGE (Patch.bow = WIND_TONGUE has
 * no `join`, so bowEntry fell back to STRING_BOW_CHANGE: the note before stopped in 30 ms, the new one held 12 ms at 0.18 of its
 * level, -15 dB, and entered 20 ms into a recording that swells in slowly), a dip of a median 17 dB at every joined note of
 * II/1's line; its detached notes entered at the recording's very start, and the recordings E4 and C4 (the line's low notes)
 * take 155 and 215 ms to reach -6 dB: a puff of breath at each note. PSYCH's flute (k2Tron, no Patch.bow) slurs every joined
 * note, which is why it flows.
 *
 * What a choro flautist does (Coelho and Koidin, "The Brazilian Choro", The Flutist Quarterly, Fall 2005, citing
 * Altamiro Carrilho's interview of 1997): articulation "similar to that of baroque music. Rarely are sweeping slurs used. For the
 * most part, all tongued, slur three/tongue one, or slur two/tongue two"; slower choros more legato; a light, rounded tone;
 * "the style itself should be the determining factor on how a performer uses vibrato", more of it in a slow choro. So here:
 * - a joined note that starts on an eighth's place is TONGUED (a legato "d": the air checked an instant by the tongue, the
 *   note entered where its recording speaks, never in its breath swell); the joined note after it is SLURRED (the fingers change
 *   the note under the air: STRING_SLUR's entry past the attack): sixteenths slurred two by two, the tongue on the pulse;
 * - a detached note (the reading's gap kept) is tongued the same way, entered where its recording speaks;
 * - "choroVib" adds a light vibrato on the long notes only (half a second or more), coming in after the note has spoken.
 * Never a note added, never an ornament: the articulation and the breath only (the owner's rules).
 */
import { MECH } from "../bench/mechanics.ts";
import type { Patch } from "./sound/patch-types.ts";

export const CHORO_FLUTE = {
  /** A tongued note after a silence enters its recording this long before it speaks (Loaded.speech: -6 dB of its steady level: a little of its onset kept)... */
  before: 0.012,
  /** ...a tongued note in a joined line this long after (the air never stopped: none of the recording's swell from silence; measured, D1173). */
  after: 0.02,
  /** ...and never further in than this (s; a slur's own entry). */
  maxSkip: 0.25,
  /** The tongue in a joined line: the note before stops (the "bow" give-way, 30 ms), the new one held `still` s at `floor`, then up over `a` s, a small accent. */
  tongue: { still: 0.005, floor: 0.5, a: 0.012, accentDb: 0.5, accentS: 0.06 },
  /** "choroVib": the pitch moved ±`cents` at `rate` Hz and the air ±`air` of its level, from `delay` s into a note of `min` s or more, growing over `grow` s. */
  vib: { cents: 9, air: 0.07, rate: 5.2, delay: 0.28, grow: 0.35, min: 0.5 },
} as const;

/** Whether this patch's notes are played by the prototype (the switch on, CHORINHO's flute). */
export const choroFluteOn = (pt: Patch | null | undefined): boolean => MECH.choroFlute !== "off" && !!pt?.choroFlute;

/** Whether a note at `tick` is tongued (on an eighth's place: the pulse); else, joined, it is slurred from the note before. */
export const choroTongued = (tick: number, tpq: number): boolean => tick % Math.max(1, Math.round(tpq / 2)) === 0;

/** Where a tongued note enters its recording (s past the onset): after a silence just before it speaks, in a joined line just after. */
export const choroSkip = (speech: number | undefined, joined = false): number => Math.max(0, Math.min(CHORO_FLUTE.maxSkip, (speech ?? 0) + (joined ? CHORO_FLUTE.after : -CHORO_FLUTE.before)));
