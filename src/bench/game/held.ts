/** A held note (Held), preparations, traces, marks and lane grades. Moved from proto-game.ts (code audit, Phase 2, D1145); move only. */
import type { Side } from "../../touch/thumbs.ts";
import { BowHand } from "../bowing.ts";
import { GuitarHand } from "../guitaring.ts";
import type { SynthHand } from "../synthing.ts";
import { type Play, type Sounding, voicing } from "../../touch/chip.ts";
import type { Shake } from "../../touch/ornament-play.ts";
import { ShakeReader } from "../../touch/free-ornament.ts";
import type { ThumbKeys } from "../../touch/thumb-keys.ts";
import type { PianoTrill } from "../../touch/piano-trill.ts";
import type { AccentWhy } from "../accent.ts";
import { StrikeSlot } from "../../touch/hard-tap.ts";
import type { Armed, Contact, Performed } from "./types.ts";

export interface Held {
  side: Side;
  /** D1055 (MECH.bow): the thumb's bow on the notes it holds (bowing.ts). */
  bow?: BowHand;
  /** D1061 (MECH.guitar): the thumb's hands on the guitar notes it holds (guitaring.ts). */
  guitar?: GuitarHand;
  /** D1158 (MECH.synth): the thumb's hands on the synthesizer or chip notes it holds (synthing.ts). */
  synth?: SynthHand;
  /** The voice it plays (TWO VOICES: the left thumb the first, the right the second). */
  k: number;
  /** Where it landed, and where it last played a note (for the next slide). */
  x0: number;
  ax: number;
  ay: number;
  /** The note it plays (-1 none), its chord, its sound, the pitch sounding, its place (column, key, row). */
  note: number;
  chord: number[];
  sounds: Sounding[];
  midi: number;
  cell?: number;
  /** The dynamic it struck at (0 pp to 1 ff). */
  d0: number;
  /** D208: another thumb has struck since on this voice: this one is on its way off and slides no more. */
  passive?: boolean;
  /**
   * D278: its note's ornament, played by shaking the thumb: the main pitch, D353's contour reader (its
   * legs counted: `moves`), the voicing and play its notes sound with, the tick it must be done by,
   * whether it is done, whether its notes have begun to sound, and the note before (a W's snapped form).
   */
  orn?: Shake & { main: number; read: ShakeReader; moves: number; v: ReturnType<typeof voicing>; play: Play; by: number; done: boolean; sounded: boolean; signs: string; prevMidi?: number };
  /**
   * D319: a trill under way on its note (written, D278, or free, D314): its notes from the first shake to
   * the note's end ([onset, length, MIDI] in ticks, the realisation's), the next to sound, the tick of
   * the last leg (it settles on the main note MECH.trillStopMs after it), and whether it has settled.
   */
  trill?: { parts: [number, number, number][]; next: number; last: number; main: number; v: ReturnType<typeof voicing>; play: Play; settled: boolean; live: { sd: Sounding; end: number }[]; nachschlag?: boolean; rec?: Performed; piano?: PianoTrill; carrier?: Sounding; tau?: number; hammer?: { level: number; lp: number } };
  /** D385: the landing on a written trill struck its upper note (the piano: no main note first). */
  upperStruck?: boolean;
  /** D272: its note is one the reading wants short (staccato): judged so at its end. */
  wantShort?: boolean;
  /** D338: its note is the reading's accent, struck on time or leaned and not joined from the note before (or not: why): its hold judged at its end. */
  wantAccent?: { why: AccentWhy | null; pending?: boolean; then?: () => void };
  /** D425: how hard the touch struck (the motion sensor's peak by the calibration, or given), read once after its touchdown. */
  strike?: StrikeSlot;
  /** D425: its strike already given to a note (a slide, a pull-off or a press after it strikes nothing). */
  strikeUsed?: boolean;
  /** D314: how its note sounds (the voicing and play it was struck with), for a free ornament's notes. */
  tone?: { v: ReturnType<typeof voicing>; play: Play };
  /** D314: a shake under way on its note (D353: free-ornament.ts ShakeReader), the note it is on, the legs counted. */
  free?: { r: ShakeReader; note: number; legs: number };
  /** D1453: the thumb's keys (the developer view's harpsichord, thumb-keys-play.ts). */
  keys?: { k: ThumbKeys; note: number; main: number; aux?: number; other?: number; rec?: Performed };
  /** D1458, D1459 (the thumb's keys): the thumb's sideways places on this note (the flick's), whether it leaned, whether a flick cut it. */
  side8?: { note: number; xs: { ms: number; x: number }[]; leaned: boolean; cut: boolean };
  /** D1396: a touch that landed again on a note its thumb had let go, still sounding in the score: silent until it shakes (an ornament as a fresh attack), judging nothing. */
  reland?: boolean;
  /** D353: when its note was struck (ms on the audio clock): the shake's landing. */
  strikeMs?: number;
  /** D353: an ornament was read on it (written or free): its thumb's reference returns to the landing at the lift. */
  ornRead?: boolean;
  /** D353: where it is now (the reference's reset). */
  lastY?: number;
  /** D353: a slide waiting to be confirmed (not turned back for MECH.slideConfirmMs, no fast leg under way): where and when it reached the note. */
  slidePend?: { c: Contact; t: number; ms: number; ext: number; dir: 1 | -1 };
  /** D353: its last move (ms on the audio clock, y) and its speed along the bar then (px/ms). */
  mv?: { ms: number; y: number; v: number };
  /** D280: where across its bar it touches (0..1 of the touch area's width), for the thumbs drawn. */
  across?: number;
  /**
   * D311: where across its bar it landed, as strength (0 soft, 1 strong: D314/D315, the strong side by
   * STRONG_SIDE), mirrored per bar (protos.ts barDynamic): the note's attack (touch-expr.ts); its sideways travel from there, the sustain.
   */
  land?: number;
  /** D336: when the thumb landed (its touch's time stamp), for the lab's strike reading. */
  t0?: number;
  /** D271: the way its slides have gone (1 up or right, -1 down or left): a held thumb slides one way only. */
  slideDir?: 1 | -1;
  /** D306, BLUETOOTH MODE: its note as scheduled, cut when the touch lets go (a staccato heard, a headphones' delay late). */
  armed?: Armed;
  /** D293: another thumb has taken over its voice while it is still down (an overlapping legato): it only holds, it slides no more. */
  handed?: boolean;
  /** D318: down early for the slur's next note (slurNext): the note, the tick it strikes at, where the thumb is. */
  /** D318: waiting for note i: struck from `open` (the slur's early reach); D329 `lift`: the note's own early window, where the other thumb's release may sound it (MECH.waitSounds "lift"). */
  wait?: { i: number; open: number; lift: number; c: Contact; prep?: Prep };
  /** D334: a note it struck by a PRESS while this thumb still held the note before (over-legato): reported as it lets go. */
  overFrom?: { tick: number; i: number };
  /** Its last positions, for a flick. */
  trail: { t: number; y: number }[];
  /** The points its note scored (taken back if its articulation fails). */
  pts?: number;
  /** D213: the subject's effect layers under its note, stopped with it. */
  fx?: Sounding[];
  /** D218: its note struck right and not yet judged for its end (HELD, SHORT, CLEAN, REST!). */
  open?: boolean;
  /**
   * D258, SWEEP: its chord's notes still to sound, lowest first (the next when the thumb slides on up,
   * or by itself at `next` on the audio clock), where the thumb was at the last, and how many the
   * slide has sounded.
   */
  sweep?: { queue: number[]; next: number; x: number; slid: number; voice: ReturnType<typeof voicing>; play: Play };
  /** D262: the row of pads it touched (0 the upper, 1 the lower: the second keyboard). */
  row?: 0 | 1;
  /** D262, THE LINE: the half bar's notes still to sound, each by the thumb sliding on (or by itself on time). */
  trace?: Trace;
  /** D321: the last time (ms) the thumb was still where it last played (a drag's start), and the drag's length at its slide (ms). */
  still?: number;
  dragMs?: number;
  /** D1072: the last slide's travel (rows) and time (ms), for the strings' glide timed by the thumb (MECH.slideGlide "speed"). */
  slidRows?: number;
  slidMs?: number;
  /** D376 (MECH.glenn): when the thumb was last still where it last played (ms on the audio clock: a replay's own). */
  gStillMs?: number;
  /** D376: a slide near its note (within half a row), for the stop rule: where and when. */
  gNear?: { c: Contact; ms: number; dir: 1 | -1 };
  /** D376: a slide arrived before its note: it waits there for the note. */
  gWait?: { c: Contact; dir: 1 | -1; on: number };
  /** D486: the thumb's offset from the note it landed on (its landing minus the note's drawn height), kept while it slides. */
  slOff?: number;
  /** D486: its slide toward the next note so far (that note's onset and index, the travel that arrives, the furthest it came, the drawn heights). */
  slTry?: { on: number; i: number; need: number; best: number; curY: number; nextY: number; off: number };
  /** D486: until when (audio ms) its follow-through after a slide is read as no shake. */
  slFollow?: number;
  /** D486: the legs read on its note when it was last still where it last played (a shake before the slide began). */
  gStillLegs?: number;
  /** D486: its recent heights (audio ms), for the settle test (net movement, not the sensor's jitter). */
  ys?: { ms: number; y: number }[];
  /** D486: the note (onset) whose failed slide it has been told about. */
  slCued?: number;
  /**
   * D488, THE SLIDE-IN: landed in a rest, before the coming note's window, away from its row: no note, no
   * stray; it may slide in to the note (its index and onset, where it landed and when, the furthest it came
   * toward it, the travel that arrives, where it is, and whether it has arrived early and waits).
   */
  slideIn?: { i: number; on: number; y0: number; tLand: number; best: number; need: number; c: Contact; c0: Contact; wait: boolean; inWin: boolean };
  /** D488: the pitch the slide-in's sound enters from (about halfway), while its note is played. */
  slideInFrom?: number;
  /** D486: its slide's note went by unplayed while it had hardly set off: arriving soon after is TOO LATE. */
  slLate?: { on: number; curY: number; nextY: number; off: number; until: number; short?: number };
  /** D321, "connect": a glide under way (the sound, from and to MIDI, its start on the audio clock, its length in ms). */
  glider?: { sd: Sounding; from: number; to: number; t0: number; ms: number };
  /** D424: the pitch (MIDI, fractional) a slide's portamento has carried the held sound to, while it follows the thumb (unset: at its note). */
  bent?: number;
  /**
   * D426, THE COULÉ (harpsichord, organ): a slide over a third or more under way: its arrival note (track
   * index), the fill's notes (MIDI) and their starts (s, the game's clock: timeAt), the next to sound, how
   * they sound; `dead` once the slide was given up (no more of them).
   */
  coule?: { i: number; notes: number[]; at: number[]; next: number; v: ReturnType<typeof voicing>; play: Play; dead?: boolean };
  /**
   * D1124, THE HARP'S GLISSANDO (MECH.harpGliss): a slide over a fourth or more under way on the harp: its arrival note (track
   * index) and the note slid from, the strings it sweeps (MIDI, in travel order), how many have sounded and how many the thumb
   * has passed, when the last were sounded (the audio clock); the sweep's start and the time by which it is over (the game's clock, timeAt).
   */
  harp?: { i: number; from: number; notes: number[]; done: number; reach: number; last: number; t0: number; end: number };
}

/**
 * D334, PREPARED (MECH.prepare): a thumb resting on its next note while the other holds the note before:
 * when it landed, and where it settled (a PRESS's base).
 */
interface Prep {
  tick: number;
  x0: number;
  y0: number;
  /** D353: the resting thumb's shake read (PRESS disabled for it once a shake is read). */
  read?: ShakeReader;
  /**
   * D364, THE HOLD-OVER APPOGGIATURA: looked at once the note's PERFECT window has passed with the other
   * thumb still holding the note before: armed there (`at` the tick, `grace` the held note's MIDI, the
   * lift sounding the note until `until`), or not (`at` −1: no place for it, or MECH.holdOver off).
   */
  hold?: { at: number; grace: number; until: number; perfect: number };
}

/** D262: a traced line's notes still to sound, where the thumb was, how many it slid, how they sound. */
export interface Trace {
  queue: { on: number; dur: number; midi: number }[];
  x: number;
  slid: number;
  count: number;
  voice: ReturnType<typeof voicing>;
  play: Play;
}

/** A touch as the music box shows it: when, at what step (the one asked for), right or wrong. */
export interface Mark {
  tick: number;
  step: number;
  ok: boolean;
}

/**
 * D239: a right note on a HIGHWAY (the computer's keys, the phone's lanes) in DIRECTION or LEAPS: in
 * its planned lane ("exact": full points) or only the right way from the last ("relative": half the
 * points; D293: sounding alike; D482: no chime on the exact, no sound follows a grade); none where the
 * lane plays no part (TIMING, a free note).
 */
export type LaneGrade = "exact" | "relative";
