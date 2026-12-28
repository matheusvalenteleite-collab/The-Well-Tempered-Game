/** The game's small types: performed notes, repeats, contacts, key presses, rows. Moved from proto-game.ts (code audit, Phase 2, D1145); move only. */
import type { FreeKind } from "../../touch/free-ornament.ts";
import type { LaneNote } from "../../touch/lanes.ts";
import type { Sounding } from "../../touch/chip.ts";
import type { Side } from "../../touch/thumbs.ts";
import type { Warp } from "../../touch/phrasing.ts";

/**
 * D353: an ornament as performed, the player's (written or free) or the band's: what it became, whose,
 * its note (the voice, its staff step and pitch, its written onset and end) and its notes as they
 * sounded ([onset, length, MIDI] in ticks; a trill's grow as it goes). The box draws it over the
 * written note (MusicBox, the overlay); the score sheet counts the player's free ones (D327).
 */
export interface Performed {
  kind: FreeKind;
  free: boolean;
  band: boolean;
  voice: number;
  step: number;
  midi: number;
  on: number;
  end: number;
  parts: [number, number, number][];
}
/**
 * D299, BLUETOOTH MODE (replacing D223's armed notes): the whole piece is on the audio clock's
 * schedule, the player's own notes too, at their written times and lengths and at their usual level
 * (D293: loudness never follows the player's input), so that through the headphones' delay everything
 * is heard in time; a touch makes no sound (it would be heard a delay late): it scores, judged against
 * the music as heard and drawn. A note missed sounds all the same (provisional: the owner's Decision 8).
 * The window a little wider on both sides (the headphones' jitter).
 * D494: withdrawn but for the wider window and the smoothed clock: nothing of the player's voice is put on
 * the schedule; every note of it sounds from a touch (a Bluetooth delay late: "you won't get the real
 * experience that way"), judged by the delay the player tapped.
 */
export const BT_EARLY_MS = 20;
export const BT_LATE_MS = 25;
/** D1081, REPEAT: the run of a repeat (ProtoGame.rep): pass 1 first, 2 repeated, 3 over; the seam between the scheduler's jump and the clock's. */
export interface RepeatRun {
  from: number;
  to: number;
  /** D2099: the section has a first ending of its own (first-endings.ts). */
  first?: boolean;
  opens: number;
  latched: boolean;
  pass: 1 | 2 | 3;
  /** `rit`: the first pass's clock (D2097: without the final slowing in the piece's last section). */
  seam: { te: number; at: number; tick: number; rit: Warp } | null;
  /** The grade's counters as the first pass left them. */
  s1: Map<string, number> | null;
  /** The section's notes as the first pass left them (and the objects). */
  notes: { n: LaneNote; was: LaneNote }[];
  perf: Map<string, Performed> | null;
  levels: number;
}
/** D299: the player's own note in BLUETOOTH MODE, scheduled ahead ("track:onset"). */
export interface Armed {
  k: number;
  i: number;
  sounds: Sounding[];
  /** D306: its own sounds (the note, its chord, its ornament, its subject's layers; not the notes riding after it nor a traced line's), cut when the touch lets go. */
  own: Sounding[];
  /** D306: when its note starts (audio clock). */
  at: number;
  /** "sounding": on the schedule; "hit": a right touch has scored it. */
  state: "sounding" | "hit";
  /** When (audio clock) the record may be dropped. */
  until: number;
}
/** D1083: a printed tempo word stays on the screen this long (s) from where it stands. */
export const TEMPO_WORD_S = 4;
/** D191: notes gone by are swept as missed this long (s) after their window closes: a frame's grace. */
export const SWEEP_GRACE_S = 0.035;
/** A thumb let go moving upwards at least this fast (px per ms), over this far (px): a swoosh. */
export const SWOOSH_V = 0.7;
export const SWOOSH_PX = 30;

export interface Contact {
  side: Side;
  x: number;
  y: number;
  w: number;
  h: number;
  /** D425: how hard it struck (0 soft .. 1 hard), where known at touchdown: Herr Bach's demonstration, a test's player (else read by ProtoGame.strikes). */
  strike?: number;
}

/** A key of a computer or a MIDI keyboard: a pitch (MIDI), or a move (the computer's arrows and WASD). */
export interface KeyPress {
  /** EASY (computer): a trill on the note. */
  trill?: boolean;
  /** The hand (TWO VOICES: which voice). */
  side?: Side;
  midi?: number;
  move?: { dir: number; big: boolean };
  /** EASY's DIRECTION (D187): the key struck. */
  code?: string;
  /** 0 to 1. */
  velocity?: number;
  /** D311: a MIDI keyboard's velocity (0 to 1): the piano's touch (a computer's keys give none: the bar's middle). */
  touch?: number;
}

/** The bars' screens: the music box's rows and time in the play area's coordinates (set by the app as the screen is laid out). */
export interface Rows {
  yOf(step: number): number;
  stepAt(y: number): number;
  rowH: number;
  /** Where a tick is drawn across the box. */
  xOf(tick: number): number;
  /** D414: how far (px, up positive) the box draws a note above its row's middle (D332's shift of an altered note); none: on the row. */
  lift?(step: number, midi: number): number;
}

/** D374: where a moving thumb was 120 ms before its last place (its proxy's trail), if it moved lately. */
export function wasAt(trail: readonly { t: number; y: number }[]): number | undefined {
  const last = trail[trail.length - 1];
  if (!last || performance.now() - last.t > 200) return undefined;
  for (let i = trail.length - 2; i >= 0; i--) if (last.t - trail[i].t >= 120) return trail[i].y;
  return trail.length > 1 ? trail[0].y : undefined;
}
