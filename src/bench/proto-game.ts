/**
 * The testbench's game (D175; D178; D179): one voice of a piece played against the others, judged by
 * a prototype (protos.ts). The time picks the note (the pending one nearest in time, within the
 * window); the place judges it: right, Bach's note sounds; wrong, what was asked for sounds all the same
 * (D293: no longer muffled; the PIANO's wrong key), and it does not count. A held thumb slid onto the next
 * note's place plays it; a thumb moved across the dynamic axis while its note sounds swells or fades it
 * (D293: where the run asks for dynamics); a thumb
 * flicked upwards as it lets go sends its note off with a swoosh. The player's voice sounds as the
 * others do (D208; chip.ts leadOf). It can also be played from a computer's keys or a MIDI keyboard. On the audio
 * clock as heard; the others phrased (phrasing.ts); a band's rhythm section keeps the beat. D490: every
 * note of the player's part is played by a touch, a slide (D486) or a slide-in (D488), or it is missed:
 * no note rides (D191's riders, D229's prelude riders and D253's repeated bass are gone).
 */
import { BREAKS_OFF } from "../touch/tempi.ts";
import { pianoTrill, PIANO_TRILL, TRILL_CHARACTERS, trillCharacter, type PianoTrill } from "../touch/piano-trill.ts";
import { contextSteps, fallingSecondAfter, freeOrnamentParts, keySignature, nachschlagAt, ornamentMark, ornamentsOf, realiseHeld, realiseNote, shakeOf, twoLegKind, type Ornament, type Shake } from "../touch/ornament-play.ts";
import { ornamentPlay } from "../touch/ornament-level.ts";
import { shakeVoice } from "../touch/shake-voice.ts";
import { ShakeReader, shakeThresholds, type FreeKind, type Gesture, type ShakeThresholds } from "../touch/free-ornament.ts";
import { freeTally, type FreeTally } from "./free-summary.ts";
import { ornamentUnit, trillUnit } from "../music/ornaments.ts";
import type { Arrow } from "../touch/MusicBox.tsx";
import type { Burst, Pop } from "../touch/box-fx.ts";
import { isPhone, musicLive, voicing, type Chip, type Play, type Sounding } from "../touch/chip.ts";
import { TakeRecorder, type TakePlayer } from "./takes/take.ts";
import { emitMusic } from "../touch/music-events.ts";
import { hasManualScript, manualScript } from "../touch/harpsi-manuals.ts";
import type { Grade } from "../touch/engine.ts";
import { scoreSheet, type Sheet } from "./score-sheet.ts";
import { acrossBar, planTouches, suggestionMarks, type PlanNote, type SuggestMark, type Touch } from "./fingering.ts";
import { LEVEL_D, readingMarks, slurRole, type SlurRole } from "../touch/readings.ts";
import { accentHeld, accentSeparated, accentTimely, accentWeighted, type AccentBy, type AccentWhy } from "./accent.ts";
import { HARD_RAMP_MS, hardDb, hardForAccent, StrikeSlot, type HardFamily, type StrikeSource } from "../touch/hard-tap.ts";
import { barAt, barStart, beatOf, cadenceName, countInStart, inBar, keyAt, meterAt, type TouchFugue } from "../touch/fugue.ts";
import { echoHalves, repeatHalves } from "./echo.ts";
// D317, THE LAB: the judging parameters (defaults the constants below) and the event tap.
import { MECH, ownFreshSeconds, relMs } from "./mechanics.ts";
import { repeatOpensAt, type RepeatView } from "./repeat.ts";
import { buildTempoMap, type TempoMap } from "../touch/tempo-map.ts";
import { BowHand, bowedNow } from "./bowing.ts";
import { GuitarHand, guitarNow, guitarPlay, guitarSlide } from "./guitaring.ts";
import { LEFT_HAND, lhOf, lhSkip } from "../touch/guitar.ts";
import { joinOf, type OutBow } from "../touch/bow.ts";
import { Crowd, CROWD_LEAVE, CROWD_LEAVE_PRELUDE, GOOD_TIMING, GOOD_WORTH, PERFORMANCE_WEIGHTS, REVOKED_SPAN_S, STRAY_SPAN_S, STRAY_WORTH, STREAK_STEPS, STREAK_STEP_NOTES, streakFactor, WRONG_WORTH } from "./scoring.ts";
/** D445: an entry's points, whole (paid by the share of its notes right). */
const ENTRY_POINTS = 20;
import { couleFill, couleTiming, exprFamily, GLENN, isKeyboard, joinedByEar, joinedSound, keyboardSlide, nextStrongBeat, overHoldS, RingList, SLIDE_TRACK_TAU, slideGlideTau, slidePhase, slidePitch, SlideSlur, slurRingS, touchFamily } from "./glenn.ts";
import { between, dragFamily, dragFill, fillNoteMs, glideAt, glideMs, scaleOfKey } from "./drag.ts";
import type { LabEvent, LadderWhy, LegatoWhy } from "./lab/events.ts";
import { findRuns, runTrend, type Run } from "./runs.ts";
import type { LensStats } from "./basics/lens.ts";
/** D247: the smallest row (CSS px) LADDER judges a touch by (the voice's range filled rows of about 18 to 24). */
export const LADDER_ROW_MIN = 18;
/** D314: a free ornament's sign rising from its note (a pale gold: a flourish, not a score). */
const FREE_INK = "#f3d78a";
/** D290: the narrowest window a note keeps on either side, however close its neighbours (ms). */
export const SPLIT_FLOOR_MS = 60;
/** D290: a contact this soon after a note was struck is the same strike doubled (ms). */
export const DOUBLE_MS = 120;
/** D289: the least travel of a held thumb that slides on to the next note (px). */
export const SLIDE_MIN_PX = 10;
/** D426: Herr Bach's slide sets off at this share of the time between its notes, and moves about this often a second on its way. */
export const DEMO_SLIDE_FROM = 0.6;
export const DEMO_SLIDE_FPS = 60;
/**
 * D318, THE SLUR'S SECOND THUMB (slurNext): while the other thumb holds the voice's note before, a landing
 * strikes the next note up to SLUR_EARLY_SHARE of the time between their onsets early (at most
 * SLUR_EARLY_MAX_MS); landed earlier still (but SLUR_ROLL_MIN_MS or more after that note was struck: two
 * thumbs together are no slur) it waits, down, and strikes it then.
 */
export const SLUR_EARLY_SHARE = 0.5;
export const SLUR_EARLY_MAX_MS = 250;
export const SLUR_ROLL_MIN_MS = 40;
/* (D317: the engine reads these from MECH, slurEarlyShare, slurEarlyMaxMs, slurRollMinMs, sameThumbPx, slideTakeMs; the constants are the defaults.) */
/** D334: a landing this soon before the other thumb's strike (ms: a touch frame, the same moment) may still rest prepared after it. */
export const PREP_FRAME_MS = 20;
/** D318: a contact this close (px, across and along) to a thumb still down is that thumb's own (a roll: D290's DOUBLE), not the other thumb. */
export const SAME_THUMB_PX = 24;
/** D318: a thumb landing this soon (ms) on the note the other thumb's drift just slid onto takes it over (slideTaken). */
export const SLIDE_TAKE_MS = 120;
/** D286: how long a thumb's last touch stays its reference for its next note (seconds). */
export const OWN_FRESH_S = 3;
/** D296: the share of a bar's height at each end where a thumb that can go no further may stay. */
export const EDGE_SHARE = 0.12;
/** D296: the move (in rows) the line's travel over a fourth or more asks of a thumb, the right way. */
export let TRAVEL_MIN = 0.25;
export const setTravelMin = (v: number) => ((TRAVEL_MIN = v), (MECH.travelMin = v));
import { oneLine } from "../touch/one-line.ts";
import { chordOf, laneNotes, options, release, strike, strikeNext, sweep, windowOf, type LaneNote, type LaneOptions } from "../touch/lanes.ts";
import type { Keyboard } from "../touch/piano.ts";
import { holdValue, strengthOf, TOUCH_NEUTRAL, touchKind } from "../touch/touch-expr.ts";
import { follow, joins, phrase, phraseContext, ritard, styleOf, withHolds, withSpeed, type Shape, type Warp } from "../touch/phrasing.ts";
import { metricPlace, phraseArchDb, PLAYER_ACCENT_DB, slurShapeDb, wholeMarks, wholePlan, type WholePlan } from "../touch/whole-reading.ts";
import { wholeAsks, type BoxMark } from "../touch/whole-marks.ts";
import { dbToLevel } from "../touch/practice.ts";
import { ladderMove, slideWay } from "./ladder-rule.ts";
import { SLIDE, SLIDE_CUE, SLIDE_IN, slideReach, type SlideMiss } from "./slide-rule.ts";
import { BOWED_SAMPLES, GLISS, glissMs, slideGesture, slideSoundFor } from "./slide-sound.ts";
import { HARP_GLISS, harpDue, harpGliss, harpNow, harpPassed, harpSpread } from "./harp-gliss.ts";
import { fillsFor } from "../touch/jazz-drums.ts";
import { LATIN_SOUNDS, latinPlan } from "../touch/latin-drums.ts";
import { reveal } from "./reveal.ts";
import { arcOf, handsAt, liftAt, lineAt, pedalSpans, type Arc } from "./arc.ts";
import { BAND_GROWTH, PIECE_GROWTH, growthAt, lengthCaps, unisonAt, unisonLate, unisonSpans, type GrowthSpec, type MuteSpec, type UnisonSpan, type UnisonSpec } from "../touch/band-growth.ts";
import { givesWay, SPARE_DOUBLING } from "../touch/families.ts";
import { showFamilies } from "../touch/voice-inks.ts";
import { busoniReaches, doublingPatch, doublingSeat, expressiveAll, PATCHES, patchIdFor, pieceLineUp, preset, registerAll, setPieceLayout, toneAll } from "../touch/sound.ts";
import { bandTrimDb, entryGain, isSoloPiece, liftGain, playerToneDb, soloLiftDb, soloTrimDb } from "../touch/player-lift.ts";
import type { Side } from "../touch/thumbs.ts";
import { accompaniment, subjectMarks, type OtherNote } from "../touch/voice-mode.ts";
import { SubjectSound } from "../touch/subject-fx.ts";
import { TRIO_ID, continuoFor, trioLayout, type ContinuoScript } from "../touch/trio.ts";
import { stageFor, type StageScript } from "../touch/stage.ts";
import { busoniLeads, ColourPlan, colourPlanFor, coloursLoaded, loadColours } from "../touch/colour.ts";
import { FormLayer, withForm } from "../touch/fugue-form.ts";
import { pianoKey, pianoKeys } from "./placed.ts";
import type { Clock } from "./her-clock.ts";
import { BandTime, waitPoints, type BandEvent } from "./band-time.ts";
import type { ArtFlash, ArtStats } from "./articulation.ts";
import { CLEAN_INK, HELD_INK, holdBonus, LEGATO_INK, legatoGapMs, releaseVerdict, restAfter } from "./articulation.ts";
import { firstAtOrAfter } from "../touch/visible.ts";
import { afterCadence, artBonus, broadenClose, artRoom, dissonantAt, graceMs, heldBounds, holdOf, strongBeat, touchStyle, TouchSense, valueClass, type Grace } from "./intention.ts";
import { scaleFits, scaleKeys, keyPitch, SCALE_LANES, type ScaleKey } from "./scale-keys.ts";
import { lineKey, subjectLine, type LineEntry, type Stretto, type SubjectLine } from "./subject-line.ts";
import { BAR, barAcross, barDynamic, contourCue, contourOk, dynamic, HOME_LANES, keyPlace, planLanes, levelOf, moves, stepNear, stepPitch, type Move, type Options, type Proto, laneOk, isRepeat } from "./protos.ts";

export const PERFECT_MS = 70;
/** The multiplier's step (notes right in a row), and CON FUOCO's run. */
export const STEP_NOTES = 8;
export const FUOCO_NOTES = 24;
/** How far ahead the next note shows, in ms. */
export const APPROACH_MS = 1100;
const HOLD_MAX = 8;
/** D720: a muted take's note: nothing sounds. */
const SILENT_SOUND: Sounding = { stop() {}, bend() {} };
/** D319: the player's trill sounds its notes this far ahead of the clock (s), so that it can stop when the shaking does. */
const TRILL_AHEAD_S = 0.06;
/** The crowd's meter at a round's start. */
export const CROWD_START = 0.6;
/** D413: his demonstration's silent lead (s, at most a beat), instead of a count-in. */
const DEMO_LEAD_S = 0.6;
/** D491: the count after a pause: 3-2-1, the box still, each count a beat (or as many beats as make it RESUME_COUNT_MIN_S at least). */
export const RESUME_COUNTS = 3;
export const RESUME_COUNT_MIN_S = 0.45;
/** D353: the quickest leg a free ornament's room allows for (ms): a note shorter than two such legs and two ornament notes is not read. */
const FREE_LEG_MIN_MS = 50;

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
interface RepeatRun {
  from: number;
  to: number;
  opens: number;
  latched: boolean;
  pass: 1 | 2 | 3;
  seam: { te: number; at: number; tick: number } | null;
  /** The grade's counters as the first pass left them. */
  s1: Map<string, number> | null;
  /** The section's notes as the first pass left them (and the objects). */
  notes: { n: LaneNote; was: LaneNote }[];
  perf: Map<string, Performed> | null;
  levels: number;
}
/** D299: the player's own note in BLUETOOTH MODE, scheduled ahead ("track:onset"). */
interface Armed {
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
const TEMPO_WORD_S = 4;
/** D191: notes gone by are swept as missed this long (s) after their window closes: a frame's grace. */
export const SWEEP_GRACE_S = 0.035;
/** A thumb let go moving upwards at least this fast (px per ms), over this far (px): a swoosh. */
const SWOOSH_V = 0.7;
const SWOOSH_PX = 30;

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
function wasAt(trail: readonly { t: number; y: number }[]): number | undefined {
  const last = trail[trail.length - 1];
  if (!last || performance.now() - last.t > 200) return undefined;
  for (let i = trail.length - 2; i >= 0; i--) if (last.t - trail[i].t >= 120) return trail[i].y;
  return trail.length > 1 ? trail[0].y : undefined;
}

interface Held {
  side: Side;
  /** D1055 (MECH.bow): the thumb's bow on the notes it holds (bowing.ts). */
  bow?: BowHand;
  /** D1061 (MECH.guitar): the thumb's hands on the guitar notes it holds (guitaring.ts). */
  guitar?: GuitarHand;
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
interface Trace {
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
/** D239: a relative note's share of the points, and its sound's darkening (Play.bright). */
export const RELATIVE_SHARE = 0.5;
export const RELATIVE_DULL = 0.4;
/** D293: the dynamic a touch is heard at where touch dynamics are not asked for (the others' own, `feel`). */
export const NEUTRAL_D = 0.55;
/**
 * D339: the sampled piano's legato groups by the thumbs (dB by place: the first, the second, later ones):
 * a slurred pair 3 dB strong-weak (and darker: chip.ts velTone); a long legato line level after its second note.
 */
export const SLUR_DB = [1, -2, -0.5] as const;
/** D370: a reading's slur's last note, joined, on the sampled piano (dB): lighter than its second (Glenn's notes §1). */
export const SLUR_LAST_DB = -3;
/**
 * D370: inside a reading's slur the player joins, the note given way to rings this long past the new
 * strike (s): the harpsichord's and the lute's over-legato 70 ms, the piano's 35 ms; a sustained sound
 * keeps its 30 ms crossfade. The timing (the lean, the lift at the slur's end) stays the player's.
 */
export const SLUR_HANDOVER_S = { plucked: 0.07, piano: 0.035, other: 0.03 } as const;
export const slurHandoverS = (soundId: string) => (styleOf(soundId) === "harpsichord" ? SLUR_HANDOVER_S.plucked : styleOf(soundId) === "piano" ? SLUR_HANDOVER_S.piano : SLUR_HANDOVER_S.other);
/** D239: points as shown: a relative note's half point as ½ ("1½"). */
export function ptsText(p: number): string {
  const w = Math.floor(p);
  return p - w >= 0.5 ? `${w || ""}½` : String(w);
}
/** D239: the results' line: "LANE 72% · DIRECTION 28%" (empty with no lane-graded note). */
export function laneLine(t: { exact: number; relative: number }): string {
  const n = t.exact + t.relative;
  if (!n) return "";
  const e = Math.round((100 * t.exact) / n);
  return `LANE ${e}% · DIRECTION ${100 - e}%`;
}

/** D336: what THE LAB's DYNAMICS is told of a note about to sound (ProtoGame.noteDyn). */
export interface NoteDynAsk {
  k: number;
  i: number;
  /** The pitch sounding (the wrong one for a wrong note). */
  midi: number;
  side: Side;
  /** D311's landing across the bar (0 the soft side .. 1 the strong; the middle off the bars). */
  land: number;
  /** Where across its bar (0 by the box, 1 the phone's edge), on the bars. */
  across?: number;
  /** The landing's time stamp (the touch's; null for a key). */
  ts: number | null;
  /** How it sounded: a pull-off or a press has no strike of its own; a hammer-on lands while the other holds. */
  gesture?: "hammer-on" | "pull-off" | "press";
  ok: boolean;
}
export interface NoteDynAnswer {
  touch: number;
  level: number;
  /** The sounds made for it (and the audio time they began), for the late correction. */
  sounded?: (sounds: readonly Sounding[], at: number) => void;
}
type Verdict = { ok: boolean; wrong?: number; why?: "gesture" | "legato" | "hand" | "height" | "dynamic"; lane?: LaneGrade; at?: number };

/** A voice the player plays: its notes as judged, and their moves. */
export interface Track {
  voice: number;
  notes: LaneNote[];
  moves: Move[];
  /** D214, D217: the onsets that start a new contour (an entry's first note; a stretto's first lower-row note): free. */
  fresh?: Set<number>;
  /** D258: the onsets of its chords spread upward (SWEEP). */
  sweeps?: Set<number>;
  /** D262, THE LINE: each traced half bar's first note's onset, and the notes the slide sounds after it. */
  traces?: Map<number, { on: number; dur: number; midi: number }[]>;
}

/** D198: a slip cools the crowd by this much (of 1); D259: in a prelude by less. */
export const SLIP_CROWD = 0.045;
export const SLIP_CROWD_PRELUDE = 0.03;
/** What a run came to (the result screen). */
export interface RunResults {
  right: number;
  wrong: number;
  missed: number;
  stray: number;
  of: number;
  score: number;
  grade: string;
  captured: number;
  entries: number;
  maxStreak: number;
  failedBar: number | null;
  /** D268: the piece's last bar; how far the run went (0..1); the score sheet. */
  lastBar: number;
  progress: number;
  sheet: Sheet;
  /** D271: the tutorial's measures (ProtoGame.thumbs, levels, slides). */
  thumbs: { alt: number; of: number };
  levels: { on: number; d: number }[];
  slides: number;
  /** D278: the ornaments played by shaking, of those given. */
  shakes: { hit: number; of: number };
  /** D327: the player's own ornaments, each note once (no points). */
  free: FreeTally;
  art: ArtStats;
  lanes: { exact: number; relative: number };
  report: string;
  /** D342, THE MANUAL: the lesson's lens (manual/lens.ts), where one watches the run: figures only, never points. */
  lens?: LensStats;
}
/** D268: where a score's points came from. */
export type ScoreSource = "notes" | "articulation" | "held" | "subjects" | "cadences" | "bonus" | "reading";
/** D249: a slip costs the streak a quarter, at least this many notes. */
export const SLIP_LOSS_MIN = 4;
/** D249: a second slip within this many right notes of the one before costs a multiplier step. */
export const SLIP_NEAR = 8;
/** D249: the streak (or combo) after a slip: a quarter lost, at least SLIP_LOSS_MIN, never below 0. */
export function slipLoss(n: number): number {
  return Math.max(0, n - Math.max(SLIP_LOSS_MIN, Math.ceil(n / 4)));
}

/** D217: the two rows of pads meet this far (px) above the play area's foot (paint-proto.ts padRows; D257: the strike line 216 px up, pads 84 px tall). */
export const PAD_SPLIT = 136;
/** D262, THE LINE: a line mostly slid: its bonus (times the multiplier). */
export const TRACE_POINTS = 2;
/** D262: the second keyboard (the lower row): its level and its darkening against the first. */
export const ECHO_LEVEL = 0.55;
export const ECHO_DARK = 0.6;
/** D261: in a prelude a note shorter than this is a tap (no tail, its release not judged); longer, a hold with a tail its length. */
export const PRELUDE_TAP_MS = 400;
/** D258, SWEEP: a spread chord's notes this far apart when they sound by themselves (s). */
export const SWEEP_GAP_S = 0.06;
/** D258: a slide begun and stalled: the next note sounds by itself after this long (s). */
export const SWEEP_WAIT_S = 0.35;
/** D258: the thumb's travel (either way) that sounds the next note, in lanes. */
export const SWEEP_STEP = 0.4;
/** D258: a chord slid all the way up: its bonus (times the multiplier). */
export const SWEEP_POINTS = 2;
/** D257: the phone's strike line, this far (px) above the play area's foot (paint-proto.ts: the pads under it). */
export const PHONE_LINE = 216;

export class ProtoGame {
  readonly f: TouchFugue;
  /** The voices played: one, or two (TWO VOICES, one per thumb). The first's are also `voice`, `notes`, `moves`. */
  readonly tracks: Track[];
  readonly voice: number;
  readonly notes: LaneNote[];
  readonly moves: Move[];
  readonly others: OtherNote[];
  readonly start: number;
  readonly entry: number;
  readonly end: number;
  tps: number;
  opt: LaneOptions;
  readonly proto: Proto;
  readonly o: Options;
  /** The sideways PIANO's keyboard. */
  readonly kb: Keyboard;
  /** LADDER: the box's rows, as laid out now. */
  rows: Rows | null = null;
  now = 0;
  combo = 0;
  grade: Grade | null = null;
  /** EASY (computer): the keys down now (their codes), for the screen. */
  readonly keysDown = new Set<string>();
  /** EASY (computer): Shift held, the pedal: notes let go ring on until it is lifted. */
  private pedalled: Sounding[] = [];
  private pedalDown = false;
  /** LADDER: the touch that played the last note (its thumb, its height). */
  lastTouch: { side: Side; y: number } | null = null;
  /** D286: each thumb's own last touch and the staff step of the note it played. */
  lastBySide: Partial<Record<Side, { y: number; step: number; tick: number; moved?: boolean }>> = {};
  /** D379: where across its bar each thumb last landed (D311's strength, 0 the soft side .. 1 the strong), for THE TUTORIAL's colour lesson (lens.ts). */
  landNow: Partial<Record<Side, number>> = {};
  /** D296: each thumb's recent touches (the last first pushed last), for the line's travel. */
  trailBySide: Partial<Record<Side, { y: number; step: number; tick: number; moved?: boolean }[]>> = {};
  /** D296: a thumb's touch remembered (its last, and its recent ones). */
  private remember(side: Side, t: { y: number; step: number; tick: number }) {
    this.lastBySide[side] = t;
    const tr = (this.trailBySide[side] ??= []);
    tr.push(t);
    if (tr.length > 8) tr.shift();
  }
  /** The touches, for the music box. */
  readonly marks: Mark[] = [];
  /**
   * D181, the score (after Guitar Hero and Rock Band, Frequency, Hi-Fi Rush): a note right scores 2
   * (PERFECT) or 1 (GOOD) times the multiplier; the multiplier climbs ×1 to ×4, a step for every
   * STEP_NOTES right in a row, and falls a step (not to ×1) on a slip (D249: on a second slip close to
   * the one before). An entry of the subject played
   * through without a slip is captured: its ◆ turns gold, it scores a bonus, and ORGANO PLENO follows,
   * every note doubled in points and in sound (an octave above and below) until the next entry. A run
   * of FUOCO_NOTES right ignites CON FUOCO, the notes brighter and glowing, until a slip.
   */
  score = 0;
  mult = 1;
  streak = 0;
  maxStreak = 0;
  /** The entries of the voices played: when each starts (its ◆), whether captured, whether lost. */
  readonly entries: { voice: number; k: number; on: number; end: number; ons: number[]; state: "open" | "captured" | "lost"; paid?: number }[] = [];
  /** ORGANO PLENO: until this tick (none: -1). */
  plenoUntil = -1;
  get pleno() {
    return this.plenoUntil >= 0 && this.now < this.plenoUntil;
  }
  /** When a banner was raised (performance.now()), and which. */
  banner: { text: string; at: number } | null = null;
  private chip: Chip;
  /**
   * D487: the player's voice's lift (a gain, 1: none) for the run: to the loudest other voice of the piece on this sound,
   * and a little over (player-lift.ts). The game's owner applies it on the player's own bus (BenchApp: Chip.mine). A
   * constant of the piece, the voice and the sound: never of the play. None WITH KIMIKO, alone, or with two voices played.
   */
  readonly lift: number;
  /**
   * D508: the band's voices brought up where one stands more than BAND_SPREAD_DB under the loudest of the piece (a gain
   * per voice, player-lift.ts bandTrimDb), the player's tone (a bright voice shelved down a little: Play.tone dB). The
   * subject's entries forward note by note (entryGain): the player's own PLAYER_ENTRY_DB, the band's BAND_ENTRY_DB.
   */
  readonly trims: readonly number[];
  readonly tone: number;
  /**
   * D497, THE SOUND LAB (soundlab.html only; never set by the game): a gain per band voice over everything else
   * (its mixer and its solo/mute), read as each band note is scheduled. D720: also MY FUGUE's mixer (the band's voices). Null: no change.
   */
  labGain: readonly number[] | null = null;
  beat: number;
  private perBar: number;
  private anchorAt: number;
  private anchorTick: number;
  private nextBeat: number;
  private nextOther = 0;
  private readonly shapes: Shape[];
  private held = new Map<number, Held>();
  private readonly rit: ReturnType<typeof ritard> = { warp: (t: number) => t, unwarp: (w: number) => w };
  /**
   * D1083, THE TEMPO MAP (developer-only; null: one tempo, the game exactly as it was). The map is one more stretch of `rit`
   * (the clock, the band, the click, the drums, the count-in all follow it). Every window in milliseconds is turned into ticks
   * THROUGH the map's own line (`spanAt`: how many score ticks so much steady time reaches from a note, forward or back, across
   * any change), so it lasts the same real time wherever the music is: `ticksOf(ms, tick)`, `secT`, `earlyAt`, `lateAt`.
   * `rate(tick)` is the local speed (for what is timed by tempo, not by a span: `bpmAt`, `tpsNow`).
   */
  readonly tmap: TempoMap | null = null;
  rate(tick: number): number {
    return this.tmap ? this.tmap.rateAt(tick) : 1;
  }
  /** The map's own line (steady time against score ticks, without the final slowing and the fermatas), built when first asked. */
  private plainMap: Warp | null = null;
  private mapLine(): Warp {
    return (this.plainMap ??= this.tmap!.over({ warp: (t) => t, unwarp: (w) => w }, this.f.length));
  }
  /** Score ticks that `x` reference ticks of steady time reach from `tick`, after it (before it if `back`); no map: `x`. */
  spanAt(tick: number, x: number, back = false): number {
    if (!this.tmap) return x;
    const w = this.mapLine();
    const a = w.warp(tick);
    return back ? tick - w.unwarp(a - x) : w.unwarp(a + x) - tick;
  }
  /** Milliseconds as ticks from a tick (no map: exactly `(ms / 1000) * this.tps`). */
  ticksOf(ms: number, tick: number, back = false): number {
    return this.spanAt(tick, (ms / 1000) * this.tps, back);
  }
  /** Seconds as ticks from a tick (no map: exactly `seconds * this.tps`). */
  secT(seconds: number, tick: number): number {
    return this.spanAt(tick, seconds * this.tps);
  }
  /** Steady seconds at a tick on the tempo map's own line (no map: `tick / this.tps`): the axis a run's landings are fitted on. */
  secOf(tick: number): number {
    return this.tmap ? this.mapLine().warp(tick) / this.tps : tick / this.tps;
  }
  /** Ticks a second here, now: the reference's times the rate at the clock (what the box's fades and approach times are counted in). */
  get tpsNow(): number {
    return this.tps * this.rate(this.now);
  }
  /** The tempo at a tick, quarter notes a minute (no map: `bpm`). */
  bpmAt(tick: number): number {
    return this.bpm * this.rate(tick);
  }
  /** The window early / late of a note at a tick (this.opt's are at the reference tempo, a window's steady time). */
  earlyAt(tick: number): number {
    return this.spanAt(tick, this.opt.early, true);
  }
  lateAt(tick: number): number {
    return this.spanAt(tick, this.opt.late);
  }
  /** D1083: the printed word (Bach's own only: source "print") for a few seconds from the tick it stands at, else null. Never a word of an edition, of Busoni, or of a test. */
  tempoWord(): string | null {
    const w = this.tmap?.wordSince(this.now);
    return w && this.now - w.from <= this.secT(TEMPO_WORD_S, w.from) ? w.word : null;
  }
  /** D385: the whole-piece reading's plan (BUSONI), or null. */
  readonly whole: WholePlan | null = null;
  /** D216, KIMIKO (D219: WITH KIMIKO ISHIZAKA, a switch in LADDER and SUBJECT): her clock (her-clock.ts), the game on Kimiko Ishizaka's time. */
  readonly clock: Clock | null = null;
  /** D215: the notes played right and the slips, so far (counted only; the fade went with D216). */
  hits = 0;
  slips = 0;
  /** How the player has been playing, 0 (pp) to 1 (ff): the others follow, a little. */
  private feel = 0.55;
  /** D339: each track's place in its legato group now (the sampled piano's slurs: SLUR_DB). */
  private groupPos = new Map<number, number>();

  /**
   * D216, KIMIKO: `o.clock` puts the game on her time (her-clock.ts), in place of the steady tempo and
   * the final ritard: the windows (in ticks) at her mean tempo over the passage. D219: taken only WITH
   * KIMIKO ISHIZAKA (`o.her`); then the game sounds nothing but the player's voice: no other voices, no
   * band, no subject effects, no click past a quiet count-in.
   */
  constructor(f: TouchFugue, voices: number | number[], from: number, proto: Proto, o: Options & { bpm: number; clock?: Clock }, chip: Chip) {
    this.f = f;
    // D1096: a big chorus is drawn in its families' colours (voice-inks.ts); any other piece in the voices' own.
    showFamilies(f.families);
    chip.bigChorus = !!f.families;
    // D445: a prelude's crowd more patient (D259).
    this.listeners = new Crowd(f.kind === "prelude" ? CROWD_LEAVE_PRELUDE : CROWD_LEAVE);
    this.crowd = this.listeners.meter();
    this.proto = proto;
    this.startTick = from;
    this.ornaments = ornamentsOf(f);
    this.subj = new SubjectSound(f);
    this.o = o;
    this.chip = chip;
    const mine = Array.isArray(voices) ? voices : [voices];
    // D851: a soloist over an orchestra (the concertos, BWV 1043, BWV 54): its own balance (player-lift.ts soloLiftDb).
    const solo = isSoloPiece(f);
    const one = !(o.her || o.solo || mine.length !== 1);
    this.lift = !one ? 1 : solo ? 10 ** (soloLiftDb(f, preset().id, mine[0]) / 20) : liftGain(f.id, preset().id, mine[0], f.voices.length);
    this.trims = f.voices.map((_, u) => 10 ** ((solo ? soloTrimDb(f, preset().id, u) : bandTrimDb(f.id, preset().id, u, f.voices.length)) / 20));
    this.tone = !one || solo ? 0 : playerToneDb(f.id, preset().id, mine[0], f.voices.length);
    // D355: the piece's colour plan for the sound (the band's registration and effects by bar), once the plans are in.
    // D431: not where Busoni leads (colour.ts busoniLeads: his reading played, reaching the sound, with marks enough).
    // D602: the harpsichord's two manuals scripted for the piece (harpsi-manuals.ts: the entries on the brighter manual, the
    // stops by the form), in place of the plan and of Busoni's terraces for the band; the changes reported (music-events.ts).
    if (!o.her && hasManualScript(f.id, preset().id)) this.manuals = this.colour = new ColourPlan(f, manualScript(f), isPhone());
    else if (!o.her && !busoniLeads(o.reading?.whole, busoniReaches(preset().id))) {
      if (coloursLoaded()) this.colour = colourPlanFor(f, preset().id, isPhone());
      else void loadColours().then(() => (this.colour = colourPlanFor(f, preset().id, isPhone())), () => {});
    }
    // D513: the subjects and the episodes, the climax (fugue-form.ts: where the fugue's contrast is clear); D514: the drums' piece.
    if (!o.her && f.kind === "fugue") this.form = new FormLayer(f);
    chip.drumsFor?.(f);
    // D623: the pilot world's effects (world-sfx.ts): the piece whose world the box draws (the tutorial's box draws none:
    // its floor; Kimiko's recording plays alone).
    chip.worldFor?.(o.her || o.thumbsA || f.kind !== "fugue" ? null : f);
    // D593: the fugue's own level on the sound (Preset.levels: the whole mix, a constant of the piece and the sound).
    chip.pieceLevel?.(f);
    // D504: ZELENKA TRIO's layout for the piece (trio.ts trioLayout: the fewest notes out of compass) and its continuo script.
    // D578: or the piece's own line-up on the sound (Preset.pieces: JAZZ QUARTET's I/6 without the piano).
    const tl = preset().id === TRIO_ID ? trioLayout(f) : null;
    setPieceLayout(tl ? { preset: preset().id, count: tl.count, slots: tl.slots } : pieceLineUp(preset().id, f));
    this.continuo = o.her ? null : continuoFor(f, preset().id);
    // D590: a staged sound's stages (stage.ts: by the form alone): its doubling parts join the lines from theirs.
    this.stage = o.her ? null : stageFor(f, preset().id);
    // D576/D577: BACH BRASS's entries doubled in unison and its colour by the form (band-growth.ts), a fugue's only.
    const bg = o.her || f.kind !== "fugue" ? null : BAND_GROWTH[preset().id];
    this.unisons = bg?.unison ? unisonSpans(f, f.voices.map((_, v) => patchIdFor(v, f.voices.length)), bg.unison) : [];
    this.unisonSpec = bg?.unison ?? null;
    // D612: BACH BRASS's low brass articulated (its running quavers shorter: band-growth.ts lengthCaps).
    this.lengthCaps = bg?.lengths ? lengthCaps(f, f.voices.map((_, v) => patchIdFor(v, f.voices.length)), bg.lengths) : null;
    // D614: its episodes' trumpets muted (band-growth.ts BRASS_MUTE).
    this.mute = bg?.mute ?? null;
    // D607: or the fugue's own growth on the sound (II/22 on KRAUTROCK).
    this.growth = (o.her || f.kind !== "fugue" ? null : PIECE_GROWTH[f.id]?.[preset().id]) ?? bg?.growth ?? null;
    if (chip.coupling) chip.coupling = { up: 0, down: 0, split: 48 };
    const b = beatOf(f);
    this.beat = b.ticks;
    this.perBar = b.perBar;
    // D181: the tempo counts quarter notes, whatever the metre (in 2/2 the beat was a half note: twice as fast).
    this.tps = (f.tpq * o.bpm) / 60;
    // D385: a whole-piece reading (BUSONI): every voice's dynamics, marks and characters (whole-reading.ts).
    this.whole = wholePlan(f, o.reading);
    if (o.clock && o.her) (this.rit = o.clock), (this.tps = o.clock.tps), (this.clock = o.clock);
    else {
      // D385: the final slowing where the edition marks it (his words, his bars), else D181's automatic one;
      // and the fermatas it marks held (the only other place the time moves).
      const end = this.whole?.ending;
      // D710: none where the text breaks off (Contrapunctus 14).
      if ((o.until === undefined || o.until >= f.length) && !BREAKS_OFF.has(f.id)) this.rit = end ? ritard(f.length, f.barTicks, end.from, end.end) : ritard(f.length, f.barTicks);
      if (this.whole?.fermatas.length) this.rit = withHolds(this.rit, this.whole.fermatas);
      // D1083: the tempo map, one more stretch of the same clock (developer-only: o.tempoMap is set only with MECH.tempoMap).
      // D1129: a piece's own map (its metre changes) whatever the switch.
      if (o.tempoMap && (MECH.tempoMap || o.tempoMap.spec.own) && MECH.bandTime === "fixed" && !f.bandTime) {
        const m = buildTempoMap(f, o.tempoMap.spec, { refBpm: o.bpm, defaultBpm: o.tempoMap.defaultBpm });
        if (m.moves) {
          this.tmap = m;
          this.rit = m.over(this.rit, f.length);
        }
      }
    }
    // D250: a prelude's arc (arc.ts): its tempo rising subtly, its notes passing to the player by section.
    const arc = o.her || proto.id === "subject" ? undefined : arcOf(f);
    this.arc = arc;
    if (arc?.tempo && !(o.clock && o.her)) {
      const tempo = arc.tempo;
      this.rit = withSpeed(this.rit, (t) => lineAt(f, tempo, t), f.length, f.tpq / 4);
    }
    // D214, SUBJECT: one line, the subject's notes in every entry, whichever voice (subject-line.ts).
    const line = proto.id === "subject" ? subjectLine(f, from, o.until) : null;
    this.line = line;
    // D252, BOTH HANDS: where the arc gives the left hand to the left thumb (the right hand's game on a
    // phone's road or the computer's keys), it is a second track, its notes those of the sections it
    // plays (outside the pedals, which are the left thumb's).
    const spans = pedalSpans(f, arc);
    const inPedal = (on: number) => spans.some((p) => on >= p.on && on < p.end);
    const handsOn = !!arc?.hands && !line && (proto.id === "highway" || proto.id === "keys") && (Array.isArray(voices) ? voices : [voices]).join() === "0" && f.voices.length > 1;
    this.hands = handsOn;
    const lhMine = (on: number) => handsOn && handsAt(f, arc, on) !== null && !inPedal(on);
    const voiceList = handsOn ? [0, 1] : Array.isArray(voices) ? voices : [voices];
    // D258: the right hand's line handed to another voice for some bars (Prelude 4's climax: the bass).
    const tov = arc?.takeover && !handsOn && !line && f.kind === "prelude" && voiceList.join() === "0" ? arc.takeover : null;
    const take = tov ? { voice: tov.voice, on: barStart(f, tov.from), end: barStart(f, tov.to) } : null;
    this.take = take;
    const inTake = (on: number) => !!take && on >= take.on && on < take.end;
    // D258: the inner voice's notes taken into the right hand's spread chords (no longer the others').
    const sweepKeys = new Set<string>();
    // D261: the player's own voice's notes given to the others (each thumb only its top or bass notes).
    const movedOut = new Set<string>();
    // D442, THE REVEAL: on a phone, the prelude's plan picks the player's notes from both hands, bar by bar.
    const rv = !line && !handsOn && f.kind === "prelude" && arc?.reveal ? reveal(f, arc.reveal) : null;
    this.tracks = line ? this.lineTracks(line) : voiceList.map((v) => {
      if (rv && v === 0) {
        const inSpan = (on: number) => on >= from && (o.until === undefined || on < o.until);
        const mine0 = rv.mine.get(0)!.filter((n) => inSpan(n[0]));
        const mine1 = rv.mine.get(1)!.filter((n) => inSpan(n[0]));
        const notes = [...laneNotes(mine0, this.beat, 0), ...laneNotes(mine1, this.beat, 1)].sort((a, b) => a.on - b.on || b.midi - a.midi);
        for (const n of notes) n.ride = false;
        const taken = new Set(mine0.map((n) => lineKey(0, n[0], n[2])));
        const slid = new Set([...rv.traces.values()].flat().map((q) => lineKey(0, q.on, q.midi)));
        // The right hand's other notes are the game's (the slid ones the slide's, or sounding by themselves on time); the left's, but those taken and the pedals' repeats.
        for (const [on, , midi] of f.voices[0]) if (!taken.has(lineKey(0, on, midi)) && !slid.has(lineKey(0, on, midi))) movedOut.add(lineKey(0, on, midi));
        for (const [on, , midi] of mine1) sweepKeys.add(lineKey(1, on, midi));
        for (const k of rv.drop) sweepKeys.add(k);
        const traces = new Map([...rv.traces].filter(([on]) => inSpan(on)));
        return { voice: 0, notes, moves: moves(notes, this.beat), traces: traces.size ? traces : undefined };
      }
      const src = take && v === 0 ? [...f.voices[0].filter(([on]) => !inTake(on)), ...f.voices[take.voice].filter(([on]) => inTake(on))].sort((a, b) => a[0] - b[0] || b[2] - a[2]) : f.voices[v];
      const notes = laneNotes(
        src.filter(([on]) => on >= from && (o.until === undefined || on < o.until) && (!handsOn || v !== 1 || lhMine(on))),
        this.beat,
        v,
      );
      if (take && v === 0) for (const n of notes) if (inTake(n.on)) n.voice = take.voice;
      // D261: each thumb only its notes: the top of each half bar (right), the bass at its start (left).
      const pick = f.kind === "prelude" && !line ? (v === 0 ? arc?.strike?.rh : handsOn && v === 1 ? arc?.strike?.lh : undefined) : undefined;
      const traces = new Map<number, { on: number; dur: number; midi: number }[]>();
      if (pick) {
        const groups = new Map<number, LaneNote[]>();
        for (const n of notes) {
          const b = barAt(f, n.on);
          const key = b * 2 + Math.floor((n.on - barStart(f, b)) / (f.barTicks / 2));
          groups.set(key, [...(groups.get(key) ?? []), n]);
        }
        const keep = new Set<LaneNote>();
        const tr = v === 0 && arc?.trace ? arc.trace : null;
        const traced = new Set<LaneNote>();
        for (const g of groups.values()) {
          // D262, THE LINE: a traced half bar: its first note struck, the others the slide's.
          if (tr && barAt(f, g[0].on) >= tr[0] && barAt(f, g[0].on) < tr[1]) {
            const first = g.reduce((a, n) => (n.on < a.on ? n : a));
            keep.add(first);
            const rest = g.filter((n) => n !== first).sort((a, b) => a.on - b.on);
            traces.set(first.on, rest.map((n) => ({ on: n.on, dur: n.dur, midi: n.midi })));
            for (const n of rest) traced.add(n);
            continue;
          }
          if (pick === "tops") keep.add(g.reduce((a, n) => (n.midi > a.midi ? n : a)));
          else {
            const first = Math.min(...g.map((n) => n.on));
            keep.add(g.filter((n) => n.on === first).reduce((a, n) => (n.midi < a.midi ? n : a)));
          }
        }
        for (let i = notes.length - 1; i >= 0; i--) {
          if (keep.has(notes[i])) notes[i].ride = false;
          else if (traced.has(notes[i])) notes.splice(i, 1);
          else movedOut.add(lineKey(notes[i].voice ?? v, notes[i].on, notes[i].midi)), notes.splice(i, 1);
        }
      }
      // D490: no note rides (D191's quick notes, D229's prelude riders, D253's repeated bass): every note left is the player's to play.
      for (const n of notes) n.ride = false;
      // D456: one note per onset: the line's own note the player's, the others the game's (one-line.ts).
      {
        const { extra } = oneLine(notes, v === f.voices.length - 1);
        for (const n of extra) {
          movedOut.add(lineKey(n.voice ?? v, n.on, n.midi));
          notes.splice(notes.indexOf(n), 1);
        }
      }
      // D258, SWEEP: a note of a quarter or more begun with the inner voice under it becomes a chord, spread upward when struck.
      let sweeps: Set<number> | undefined;
      if (arc?.sweeps && f.kind === "prelude" && v === 0 && !handsOn) {
        sweeps = new Set();
        const inner = f.voices[1] ?? [];
        for (let i = notes.length - 1; i >= 0; i--) {
          const n = notes[i];
          if (n.ride || n.dur < f.tpq || n.voice !== 0 || notes[i - 1]?.on === n.on || notes[i + 1]?.on === n.on) continue;
          const under = inner.filter(([on, , m]) => on === n.on && m < n.midi);
          if (!under.length) continue;
          notes.splice(i + 1, 0, ...laneNotes(under, this.beat, 1));
          sweeps.add(n.on);
          for (const [on, , m] of under) sweepKeys.add(lineKey(1, on, m));
        }
      }
      // D258: the line handed over and back: each a new contour (free).
      const fresh = take && v === 0 ? new Set([notes.find((n) => n.on >= take.on)?.on, notes.find((n) => n.on >= take.end)?.on].filter((x): x is number => x !== undefined)) : undefined;
      const mv = moves(notes, this.beat);
      return { voice: v, notes, moves: mv, fresh, sweeps, traces: traces.size ? traces : undefined };
    });
    [{ voice: this.voice, notes: this.notes, moves: this.moves }] = this.tracks;
    const played = this.tracks.map((t) => t.voice);
    this.others = o.solo || o.her ? [] : line ? accompaniment(f, from, -1).filter((n) => !line.keys.has(lineKey(n.voice, n.on, n.midi)) && (o.until === undefined || n.on < o.until)) : handsOn ? accompaniment(f, from, -1).filter((n) => (movedOut.has(lineKey(n.voice, n.on, n.midi)) || (n.voice !== 0 && !(n.voice === 1 && lhMine(n.on)))) && (o.until === undefined || n.on < o.until)) : accompaniment(f, from, take || movedOut.size ? -1 : played[0]).filter((n) => (n.band || (take && inTake(n.on) ? n.voice !== take.voice : !played.includes(n.voice) || movedOut.has(lineKey(n.voice, n.on, n.midi)))) && !sweepKeys.has(lineKey(n.voice, n.on, n.midi)) && (o.until === undefined || n.on < o.until));
    // D302: the others joined and detached, the reading's marks on every entry of the subject.
    // D309: each instrument's table, the fugue's character, the piano's levels from the whole score (never the player's part).
    // D385: a whole-piece reading's marks on every voice (its slurs, dots, joins), its plan (dynamics, palettes) on the piano.
    // D1088: doubling instruments on the same instrument, note, onset, length and level (the Kyrie's flutes and oboe d'amore I,
    // all on the band's oboe with the soprano) sound as one note of their summed gain at their mean seat: the same sound,
    // fewer voices (a phone holds 18 sustained notes at once, chip.ts VOICE_CAP). A doubling the sound seats nowhere is left out.
    if (this.others.some((n) => n.as)) this.others = mergeDoublings(this.others, f.voices.length);
    const shapeOf = (ns: OtherNote[]) => phrase(ns, this.beat, (t) => inBar(f, t), subjectMarks(f).subject, undefined, phraseContext(f, this.bpm, this.whole ? wholeMarks(this.whole) : readingMarks(f.entries, o.reading ?? null), this.whole, this.tmap ? (t) => this.rate(t) : undefined));
    // D1088: a doubling instrument's notes (OtherNote.as) phrased as a line of their own, each instrument apart (with the voice
    // they double they would read as its chords and change its joins); every other note as before.
    if (this.others.some((n) => n.as)) {
      const groups = new Map<number, number[]>();
      this.others.forEach((n, i) => groups.set(n.as ? n.as.seat : -1, [...(groups.get(n.as ? n.as.seat : -1) ?? []), i]));
      this.shapes = new Array(this.others.length);
      for (const idx of groups.values()) shapeOf(idx.map((i) => this.others[i])).forEach((sh, k) => (this.shapes[idx[k]] = sh));
    } else this.shapes = shapeOf(this.others);
    // Waiting (the lessons): no count-in, the clock stops at each note until it is struck.
    // D338: the count-in by time (at most about 4 s, at least two beats), not whole bars.
    // D373: the tutorial's count-in in whole beats ("I count four, then you begin").
    // D413: his demonstration (a WATCH: Bach plays) counted in by nobody: a short silent lead, then he begins.
    // D1129: the entry first: the demonstration's lead (demoLead) is measured at it, on a tempo map's rate.
    this.entry = from;
    this.start = o.wait || o.waitFirst ? from - this.beat : o.demo ? from - this.demoLead() : o.countBeats ? from - o.countBeats * this.beat : countInStart(f, from, this.tps * this.rate(from));
    this.end = (o.until ?? f.length) + this.beat;
    this.opt = options(f.tpq, this.bpm, "easy");
    // D317: the windows the lab's (MECH; by default options' 250 ms either side).
    const perMs = (f.tpq * this.bpm) / 60000;
    // D329: RELATIVE timing (the lab's): the windows scaled by the passage's usual time between struck notes (its median).
    {
      const ons = [...new Set((this.tracks[0]?.notes ?? []).filter((n) => !n.ride).map((n) => n.on))].sort((a, b) => a - b);
      const gaps = ons.slice(1).map((o, j) => (o - ons[j]) / (perMs * this.rate(ons[j]))).sort((a, b) => a - b);
      this.ioiMedian = gaps.length ? gaps[gaps.length >> 1] : MECH.refIoiMs;
    }
    // D1083: these ticks are at the reference tempo; each note's window is them times the music's rate at its onset (lanes.ts LaneOptions.rate).
    this.opt = { ...this.opt, early: relMs(MECH.earlyMs, this.ioiMedian) * perMs, late: relMs(MECH.lateMs, this.ioiMedian) * perMs, ...(this.tmap ? { span: (on: number, x: number, back: boolean) => this.spanAt(on, x, back) } : {}) };
    // D290: on the phone's ladder each note's window stops halfway to its neighbours (60 ms at least).
    if (proto.id === "ladder") this.opt = { ...this.opt, split: MECH.splitHalfway, floor: (relMs(MECH.splitFloorMs, this.ioiMedian) / 60000) * f.tpq * this.bpm };
    // D373: THE TUTORIAL's lenient windows (Parts 1–2: twice the game's), the halfway split kept.
    if (o.widen && o.widen !== 1) this.opt = { ...this.opt, early: this.opt.early * o.widen, late: this.opt.late * o.widen, ...(this.opt.floor !== undefined ? { floor: this.opt.floor * o.widen } : {}) };
    // D223, D299: BLUETOOTH MODE (not while the music waits for each note): the window a little wider
    // both sides (the headphones' jitter; D290's halfway split and its floor kept, so close notes never
    // share a window); the clock as heard smoothed (chip.ts `smooth`).
    this.bt = !!o.bt && !o.wait;
    if (this.bt) this.opt = { ...this.opt, early: this.opt.early + (MECH.btEarlyMs / 1000) * this.tps, late: this.opt.late + (MECH.btLateMs / 1000) * this.tps };
    chip.smooth = this.bt;
    this.anchorAt = chip.ctx.currentTime + 0.15;
    this.anchorTick = this.start;
    // D413: the beats kept on the passage's grid under his shorter lead (one before the first sounding, unheard).
    this.nextBeat = o.demo && !o.wait ? this.entry - this.beat : this.start;
    // D328, THE LAB's BAND TIME (band-time.ts): the band waits for the player, or follows; never in the game (MECH.bandTime "fixed").
    // D340: a chorale's band WAITS (its own `bandTime`) after each fermata, as at a cadence, whatever MECH says.
    const bandMode = MECH.bandTime !== "fixed" ? MECH.bandTime : (f.bandTime ?? "fixed");
    if (bandMode !== "fixed" && !o.wait && !o.her && !this.bt && !o.solo && this.others.length && this.tracks[0]) {
      const until = o.until ?? f.length;
      const waits = waitPoints(this.tracks[0].notes, [...(f.cadences ?? []), ...(f.fermatas ?? []).map((on) => ({ on }))], { from, until, beat: this.beat, barTicks: f.barTicks, endsPiece: until >= f.length });
      const host = {
        warp: (t: number) => this.rit.warp(t),
        unwarp: (w: number) => this.rit.unwarp(w),
        beat: this.beat,
        start: this.start,
        entry: from,
        pendingAt: (tick: number) => this.tracks[0].notes.every((n) => n.on !== tick || n.state === "pending"),
        emit: (e: BandEvent) => this.tap?.({ kind: "band", track: 0, ...e }),
      };
      this.bandT = new BandTime(bandMode, host, waits, { t: this.anchorAt, tick: this.start, tps: this.tps });
    }
    // D1081: REPEAT (developer-only, MECH.repeat): one section that may be repeated once; not where the band waits, KIMIKO plays, the lessons wait, or a demonstration plays.
    // D1085: a piece may have several sections (a dance's two halves), offered one after another: each one's button once the one before it is over.
    const rps = o.repeat === undefined ? [] : Array.isArray(o.repeat) ? o.repeat : [o.repeat];
    const rpOk = MECH.repeat && !this.bandT && !o.her && !o.wait && !o.waitFirst && !o.demo ? rps.filter((rp) => rp.from >= from && rp.to > rp.from && rp.to + this.beat < this.end && (o.until === undefined || rp.to < o.until)).sort((a, b) => a.from - b.from) : [];
    this.repQueue = rpOk.slice(1).map((rp) => ({ from: rp.from, to: rp.to }));
    if (rpOk.length) this.rep = this.newRepeatRun(rpOk[0]);
    // D250: THE PEDAL (the right hand's game only): its own lane, the figure around it, free at both ends.
    // D252: several, one after another; with both hands each in its own lane of the left thumb's.
    if (spans.length && this.tracks[0]?.voice === 0 && !line && (handsOn || this.tracks.length === 1)) {
      this.pedalList = spans.map((ps) => ({ ...ps, lane: handsOn ? ps.lane : 0, id: null, from: null, held: 0, announced: false, done: false, share: 0, sounds: [] }));
      for (const t of this.tracks) {
        const fresh = new Set(t.fresh ?? []);
        for (const ps of spans) {
          const first = t.notes.find((n) => n.on >= ps.on);
          const after = t.notes.find((n) => n.on >= ps.end);
          if (first) fresh.add(first.on);
          if (after) fresh.add(after.on);
        }
        t.fresh = fresh;
      }
    }
    if (arc?.finalChord) this.finalOn = this.tracks[0]?.notes.at(-1)?.on;
    if (line) for (const e of line.entries) this.entries.push({ voice: e.voice, k: 0, on: e.on, end: e.end, ons: e.ons, state: "open" });
    else
      this.tracks.forEach((t, k) => {
        // D289: only the entries that begin in the passage (the tutorial's "0 of 20" counted the whole invention's).
        for (const e of f.entries) if (e.voice === t.voice && e.on >= from && (o.until === undefined || e.on < o.until)) this.entries.push({ voice: e.voice, k, on: e.on, end: e.end, ons: e.notes.map((x) => x[0]), state: "open" });
      });
    this.kb = pianoKeys(this.notes);
  }

  /** D258: the bars where the right hand plays another voice's line (Prelude 4's climax), or null. */
  readonly take: { voice: number; on: number; end: number } | null;
  /** D214, SUBJECT: the subject line (its entries, their labels), or null. */
  readonly line: SubjectLine | null;
  /**
   * D214: the line as a track: each note in its own voice; an entry's first note is free (any lane).
   * D217: and the second line (the older entry in a stretto, the lower row) as a second track; each
   * stretto's first note there is free. D490: every note of both is struck (none rides).
   */
  private lineTracks(line: SubjectLine): Track[] {
    const asNotes = (ns: SubjectLine["notes"]): LaneNote[] => ns.map(([on, dur, midi, step, voice]) => ({ on, dur, midi, step, long: dur >= this.beat, state: "pending", voice }));
    const notes = asNotes(line.notes);
    const heads = new Set(line.entries.map((e) => e.on));
    const second = asNotes(line.second);
    const fresh2 = new Set(line.secondHeads);
    return [
      { voice: line.entries[0]?.voice ?? 0, notes, moves: moves(notes, this.beat), fresh: heads },
      { voice: line.entries.find((e) => e.on === line.second[0]?.[0])?.voice ?? line.second[0]?.[4] ?? 0, notes: second, moves: moves(second, this.beat), fresh: fresh2 },
    ];
  }
  /** D217, SUBJECT: the stretto sounding now (or about to, within `ahead` ticks), if any. */
  strettoNow(ahead = 0): Stretto | null {
    return this.line?.strettos.find((s) => s.on - ahead <= this.now && this.now < s.end) ?? null;
  }
  /** D217: the row a touch is in (the pads' split, as painted: PAD_SPLIT above the screen's foot), and the track it plays. */
  private rowTrack(c: Contact, ts: number): number {
    if (!this.line || this.tracks.length < 2 || c.y < c.h - PAD_SPLIT) return 0;
    // The lower row plays the second line during a stretto; outside one, either row plays the single entry.
    const t = this.tickOf(ts);
    return this.inStretto(t) || this.nearestPending(1, t) >= 0 ? 1 : 0;
  }
  /** D217: within a stretto (from the newer entry's arrival until the second line's last note ends). */
  private inStretto(t: number): boolean {
    return !!this.line?.strettos.some((s) => s.on <= t && t < s.end);
  }
  /** D214: the entry sounding now and the next to come (SUBJECT's banner and count-in). */
  entryNow(): { current: LineEntry | null; next: LineEntry | null } {
    const es = this.line?.entries ?? [];
    const j = es.findIndex((e) => e.on > this.now);
    const current = (j < 0 ? es.at(-1) : es[j - 1]) ?? null;
    // D217: of two entries beginning together, the main line's (listed last).
    let k = j;
    while (k >= 0 && k + 1 < es.length && es[k + 1].on === es[j].on) k++;
    return { current: current && this.now < current.end ? current : null, next: k < 0 ? null : es[k] };
  }
  /** A note's own voice (D214: SUBJECT's line moves between voices; it sounds in each one's voicing). */
  private voiceOf(k: number, i: number): number {
    return this.tracks[k].notes[i]?.voice ?? this.tracks[k].voice;
  }
  /** HIGHWAY's road and lanes: HIGHWAY, and SUBJECT on it (D214). */
  get road(): boolean {
    return this.proto.id === "highway" || this.proto.id === "subject";
  }

  /** D328, THE LAB: the band's time when it waits for or follows the player (band-time.ts); null: the written clock. */
  readonly bandT: BandTime | null = null;
  /** D328: the timestamp of the touch being handled (null within a frame), for when a note was struck. */
  private evTs: number | null = null;
  /** The clock, with the last cadence held back (phrasing.ts ritard). D491: held at the pause point while the count after a pause runs. */
  private tickAt(t: number) {
    const v = this.runningTickAt(t);
    return this.holdTick !== null ? Math.max(this.holdTick, v) : v;
  }
  /** D491: the clock running behind the still box during the count after a pause (a touch is judged by it: the first note's early window whole). */
  private runningTickAt(t: number) {
    if (this.bandT) return this.rit.unwarp(this.bandT.wAt(t));
    // D1081: before a repeat's jump is reached, the clock as it was (the scheduler has already run on into the repeated section).
    const sm = this.rep?.seam;
    if (sm && t < sm.te) return this.rit.unwarp(this.rit.warp(sm.tick) + (t - sm.at) * this.tps);
    return this.rit.unwarp(this.rit.warp(this.anchorTick) + (t - this.anchorAt) * this.tps);
  }
  /** The tick sounding at a time on the audio clock (D216: KIMIKO paints its road by time). */
  tickAtTime(t: number) {
    return this.tickAt(t);
  }
  /** When a tick sounds, on the audio clock. */
  timeAt(tick: number) {
    if (this.bandT) return this.bandT.tAtW(this.rit.warp(tick));
    return this.anchorAt + (this.rit.warp(tick) - this.rit.warp(this.anchorTick)) / this.tps;
  }
  private tickOf(ts: number) {
    return this.runningTickAt(this.chip.heard() - (this.wall() - ts) / 1000);
  }
  /** D317: the clock the events' timestamps are on (performance.now; a replay injects its own, so judging is deterministic). */
  wall: () => number = () => performance.now();
  /** D317, THE LAB: told of every judgement as it is made (lab/events.ts); null in the game. */
  tap: ((e: LabEvent) => void) | null = null;
  /**
   * D336, THE LAB's DYNAMICS in PASSAGE (lab/passage-dyn.ts): asked as the player's own note is about to
   * sound (struck, a hammer-on, a pull-off or a press; never a slide, never in BLUETOOTH MODE), it may
   * set the note's onset (Play.touch, a factor on Play.level) and is handed the sounds made, to correct
   * them once the strike is read. The sound only: the verdict, the points and the events are the same
   * with it or without it (the game never sets it).
   */
  noteDyn: ((n: NoteDynAsk) => NoteDynAnswer | null) | null = null;
  /**
   * D425, THE HARD TAP: where each touchdown's strength is read from (the motion sensor: hard-tap.ts
   * motionStrikes; set by the page when the sensor answers). Null: none (a computer, refused): the accent
   * falls back on the strong zone.
   */
  strikes: StrikeSource | null = null;
  /** D317: how LADDER judged the last touch's height (for the tap). */
  private ladderWhy: LadderWhy | undefined;
  /** D317: the note nearest a stray touch (for the tap). */
  private nearOf(k: number, tick: number): { i: number; midi: number; offMs: number; taken?: string } | undefined {
    const notes = this.tracks[k]?.notes ?? [];
    let j = -1;
    notes.forEach((n, q) => {
      if (n.ride || (q > 0 && notes[q - 1].on === n.on)) return;
      if (j < 0 || Math.abs(n.on - tick) < Math.abs(notes[j].on - tick)) j = q;
    });
    const n = notes[j];
    if (!n) return undefined;
    const taken = n.state === "hit" && n.at !== undefined ? `${n.via ?? "touch"} ${Math.round(Math.abs(this.msOf(n.at, tick)))} ms ${n.at <= tick ? "before" : "after"}` : n.state === "miss" ? (n.wrong ? "wrong" : "missed") : undefined;
    return { i: j, midi: n.midi, offMs: this.msOf(n.on, tick), taken };
  }

  /** D223: the tick drawn now (the clock as heard, plus the screen's delay: Chip.visual). */
  viewNow = 0;
  /** D223: paints with `now` as drawn (the screen's delay taken in), the game's own clock kept. */
  view<T>(paint: () => T): T {
    const now = this.now;
    this.now = this.viewNow;
    try {
      return paint();
    } finally {
      this.now = now;
    }
  }

  /** D223, D299: BLUETOOTH MODE on for this game. */
  readonly bt: boolean;
  /** D299: each note struck right, how early (-) or late (+) it was as heard (ms), in BLUETOOTH MODE. */
  readonly btOffsets: number[] = [];
  /** D299: the player's notes put on the schedule ("track:onset"). D494: none any more (kept empty). */
  private armed = new Map<string, Armed>();
  /** D223, D299: the player's note scheduled at a track's onset, if any. D494: never any (nothing of the player's is scheduled ahead of a touch). */
  armedAt(k: number, on: number): { state: Armed["state"]; sounds: number } | undefined {
    const a = this.armed.get(`${k}:${on}`);
    return a && { state: a.state, sounds: a.sounds.length };
  }
  /** A touch's sound (D494: in BLUETOOTH MODE too: D299's silent touch over a scheduled note withdrawn). */
  private touchNote(...args: Parameters<Chip["note"]>): Sounding {
    // D1055 (MECH.bow): the player's note bowed (Play.bow); D1058: a join whose bow carries on enters as a slur under the note before.
    if (bowedNow()) {
      const p = args[4] ?? {};
      const nx = this.bowNext && this.bowNext.ev === this.evTs ? this.bowNext : null;
      args[4] = { ...p, bow: nx ? nx.colour : 0, ...(nx && p.legato ? { slur: true } : {}) };
    }
    // D1061-D1065 (MECH.guitar): the player's guitar note played by the guitarist's hands (Play.guitar: guitaring.ts guitarPlay).
    const gp = args[3]?.patch;
    if (guitarNow(gp)) {
      const p = args[4] ?? {};
      args[4] = { ...p, guitar: guitarPlay(gp, p.guitar) };
      // D1063: a fresh pick's time, for the left hand's joins after it (the string's ring).
      if (!p.guitar?.lh) this.gtrPickAt = Math.max(args[1], this.chip.ctx.currentTime);
    }
    const sd = this.chip.note(...args);
    // D457: a take being recorded keeps every sound of the player's voice as it is asked for.
    return this.takeRec ? this.takeRec.note(args[0], args[1], args[2], args[3], args[4] ?? {}, sd) : sd;
  }
  /** D457, RECORD YOUR FUGUE: the player's voice recorded as it is played (takes/take.ts); null: not recorded. */
  takeRec: TakeRecorder | null = null;
  /** D1063: when the player's guitar was last picked (the audio clock), for a join's left hand (lhSkip). */
  private gtrPickAt = -1;
  /** D1058: the join being sounded carries the bow on (its colour), for the event `ev` (touchNote). */
  private bowNext: { ev: number | null; colour: number } | null = null;
  /** D1055: the sounds a held thumb's bow reaches (its notes; in BLUETOOTH MODE the note it scored). */
  private bowSounds(h: Held): Sounding[] {
    return h.armed?.state === "hit" ? [...h.sounds, ...h.armed.own] : h.sounds;
  }
  /** D1058: each voice's bow as its thumb lifted (a handover's join), and when (ms, evMs). */
  private lastBow: (OutBow & { ms: number })[] = [];
  /** D457: a recorder on this game's clocks (the tick a time sounds at; the headphone delay). */
  takeRecorder(): TakeRecorder {
    const ch = this.chip;
    return new TakeRecorder({ tickAtTime: (t) => this.tickAtTime(t), current: () => ch.ctx.currentTime, behind: () => ch.ctx.currentTime - ch.heard() });
  }
  /**
   * D457: a take played back as the player's voice (LISTEN): its notes and what was done to them at
   * their times, the score's notes shown as the run judged them; nothing judged, no touch taken.
   */
  listen: TakePlayer | null = null;
  /**
   * D720, MY FUGUE: the player's own takes playing other voices (each the starred take of its voice), in
   * place of the band's (their voices muted in the band: Options.mute); with LISTEN or under a run.
   */
  backing: TakePlayer[] = [];
  /** D720: MY FUGUE's mixer, a level per voice (1 as recorded; 0 silent) for the takes; the band's through `labGain`. */
  mix: readonly number[] | null = null;
  /** A take's notes put on the schedule, and what was done to them, as their times come. */
  private playTake(l: TakePlayer, horizon: number, asBand = true) {
    const ch = this.chip;
    const t = l.take;
    const base = voicing(t.voice, this.f.voices.length, true);
    const level = this.mix?.[t.voice] ?? 1;
    l.step(horizon, this.tickAt(ch.ctx.currentTime), (tick) => this.timeAt(tick), (n, at, dur) => (level <= 0 ? SILENT_SOUND : ch.note(n[2], at, dur, { ...base, pan: n[4].pan, gain: n[4].gain * level, ...(n[4].bass ? { bass: true } : {}) }, { ...(n[5] as Play), ...(asBand ? { asBand: true } : {}) })));
  }
  private listenStep(horizon: number) {
    const l = this.listen!;
    const t = l.take;
    // A take heard alone sounds on the player's own bus, as it was played; with others (MY FUGUE), as theirs.
    this.playTake(l, horizon, this.backing.length > 0);
    // The box shows each note as the run judged it, as its time comes.
    this.tracks.forEach((tr, k) => {
      const row = t.out[k] ?? "";
      for (let i = 0; i < tr.notes.length; i++) {
        const n = tr.notes[i];
        if (n.state !== "pending" || n.on > this.now) continue;
        const o = row[i];
        if (o === "r") (n.state = "hit"), (n.at = n.on);
        else if (o === "w") (n.state = "miss"), (n.wrong = true), (n.at = n.on);
        else if (o === "m") (n.state = "miss"), (n.at = n.on);
      }
    });
  }

  /** One frame: the beat (or the band) and the others scheduled ahead; the window panned; notes gone by marked missed. True at the end. */
  step(): boolean {
    const ch = this.chip;
    // D308: paused: the clock held where it stopped, nothing scheduled, nothing judged.
    if (this.pausedAt !== null) return false;
    this.evTs = null;
    // D1055: a bow that stopped eases back (read on the clock: a still thumb sends nothing).
    for (const h of this.held.values()) if (h.bow && !h.passive) h.bow.tick(this.evMs(), this.bowSounds(h));
    // D1065: the tilt's lean on the held guitar notes (their feedback), read on the clock.
    for (const h of this.held.values()) if (h.guitar && !h.passive) h.guitar.tick(this.evMs(), this.bowSounds(h));
    // D376 (MECH.glenn): over-legato's ringing notes past their cap let go.
    if (this.rings.items.length) this.rings.frame(ch.ctx.currentTime);
    // D345: sounds past their own schedule let go even where the browser never reports their end.
    ch.sweep?.();
    this.bandT?.frame(ch.heard());
    // D491: the count after a pause over: the clock runs on from the pause point.
    if (this.goAt !== null && ch.heard() >= this.goAt) (this.holdTick = null), (this.goAt = null);
    // D1081, REPEAT: the clock reached the jump (the section's end, heard): the first pass is judged and set aside.
    if (this.rep?.seam && ch.heard() >= this.rep.seam.te) this.repeatLand();
    this.now = this.tickAt(ch.heard());
    // D1081: the second pass over: its notes judged, its points set aside (first pass only, D1079). An unpressed button is gone with the section's end.
    if (this.rep?.pass === 2 && this.now >= this.rep.to) this.repeatSettle(false);
    else if (this.rep?.pass === 1 && !this.rep.latched && this.now >= this.rep.to) this.rep.pass = 3;
    // D1085: the next section of the piece, once this one is over.
    if (this.rep?.pass === 3 && this.repQueue.length) this.rep = this.newRepeatRun(this.repQueue.shift()!);
    // D332: runs whose last note was struck: their trend told (RUN ✗ re-judges the run rule's notes).
    if (this.runDue.length) this.runsDue();
    this.slurWaits();
    this.pedalStep();
    this.arcCues();
    this.arcCues2();
    this.sweepStep();
    this.traceStep();
    this.glideStep();
    if (this.o.demo) this.demoRun();
    // D252, LIFT: the doublings as the music grows (a 4′ from a quarter of the way, a 16′ from two thirds).
    if (this.arc?.lift) {
      const l = this.liftNow(this.now + this.secT(0.5, this.now));
      ch.coupling = { up: l > 0.25 ? 0.18 + 0.27 * Math.min(1, (l - 0.25) / 0.75) : 0, down: l > 0.66 ? 0.4 * Math.min(1, (l - 0.66) / 0.34) : 0, split: 48 };
    }
    // D686: BASICS's ideas wait at their first note only (the notes before it struck: none), then the music flows.
    if (this.o.wait || (this.o.waitFirst && this.notes.length && this.notes[0].state === "pending")) {
      const nx = this.next();
      const on = nx >= 0 ? this.notes[nx].on : null;
      if (on !== null && on >= this.entry && this.now > on) {
        // Held at the note: time given, not the note.
        this.anchorTick = on;
        this.anchorAt = ch.heard();
        this.now = on;
      }
    }
    // D223: what is drawn runs the screen's own delay ahead of the clock as heard (none: the same).
    this.viewNow = ch.visual && !this.o.wait ? this.tickAt(ch.heard() + ch.visual) : this.now;
    // D211: a phone schedules further ahead (a frame held up by the screen or the collector must not leave the others late).
    let horizon = Math.min(this.tickAt(ch.ctx.currentTime + this.lookS()), this.end);
    // D1081, REPEAT pressed: the scheduler reaches the section's end: the clock goes back to its start, so the notes ahead are the repeated bars'.
    if (this.rep && this.rep.pass === 1 && !this.rep.seam && this.rep.latched && horizon >= this.rep.to) {
      this.repeatSeam();
      horizon = Math.min(this.tickAt(ch.ctx.currentTime + this.lookS()), this.end);
    }
    // D328: nothing scheduled past a point where the band may wait for the player (and FOLLOWS: each beat's tempo set as it is reached).
    if (this.bandT) horizon = this.bandT.plan(horizon, [...this.held.values()].some((h) => !h.wait));
    while (this.nextBeat <= horizon) {
      // D1129: in a piece that changes metre (the St Anne fugue), the beat and the bar's beats of the metre in force at this beat.
      const local = this.f.meters?.length ? beatOf(this.f, this.nextBeat) : null;
      const B = local?.ticks ?? this.beat;
      const PB = local?.perBar ?? this.perBar;
      // D491: the count after a pause clicked, the beats back on the bar's grid (the first at or after the pause point).
      if (this.snapBeat !== null && this.nextBeat >= this.snapBeat - 1e-6) {
        const base = local ? Math.max(this.start, this.f.meters!.filter((m) => m.on <= this.snapBeat!).at(-1)?.on ?? this.start) : this.start;
        const SB = local ? beatOf(this.f, this.snapBeat).ticks : this.beat;
        this.nextBeat = base + Math.ceil((this.snapBeat - base) / SB - 1e-6) * SB;
        this.snapBeat = null;
        continue;
      }
      // Beats gone by while the clock ran unwatched (a hidden tab): not played late in a burst.
      if (this.timeAt(this.nextBeat) < ch.ctx.currentTime - 0.03) {
        this.nextBeat += B;
        continue;
      }
      // The beat's place in its bar, by the bars as written (D184: counted from the count-in, a bar of
      // three put the downbeat on its last beat).
      const n = Math.round((this.nextBeat - this.start) / B);
      const inBarBeat = Math.round(inBar(this.f, this.nextBeat) / B) % PB;
      const accent = inBarBeat === 0;
      // D177: past the count-in, a band's rhythm section plays the beat instead of the click.
      const compound = B !== this.f.tpq * (4 / Number(meterAt(this.f, this.nextBeat).split("/")[1]));
      // D941: and no beat while BASICS waits at its first note: the player's first touch is beat one, the beat after it.
      if (this.o.wait || (this.o.waitFirst && (this.now < this.entry || this.notes[0]?.state === "pending"))) {
        this.nextBeat += B;
        continue;
      }
      // The beat's length as it sounds (D191: the final ritard included, the drums' off-beats with it).
      const beatS = this.timeAt(this.nextBeat + B) - this.timeAt(this.nextBeat);
      // D216, KIMIKO: her recording alone keeps the time: no band, no click past a quiet count-in.
      const kimiko = !!this.o.her;
      if (kimiko && this.nextBeat >= this.entry) {
        this.nextBeat += B;
        continue;
      }
      // D308: the bar of count-in after a pause clicks as the first count-in does (no band).
      const counting = this.nextBeat < this.entry || (this.resumeAt !== null && this.nextBeat < this.resumeAt);
      // D503: and what the rhythm section may follow: the tick and the beat (JAZZ QUARTET's scripted fills), the piece, Busoni's level here;
      // D521: the piece itself (BOSSA NOVA's drums read its form). D520/D522: SALSA's and CHORINHO's plan (latin-drums.ts: the pulse, the entries, the moments).
      const band = !counting && (!this.o.solo || !!this.o.band) && !kimiko && ch.groove?.(this.timeAt(this.nextBeat), beatS, inBarBeat, Math.floor(n / PB), PB, compound, { tick: this.nextBeat, beat: B, fills: fillsFor(this.f, B, PB), end: this.f.length, dynDb: this.bandDynAt(this.nextBeat), piece: this.f, ...(LATIN_SOUNDS[preset().id] ? { latin: latinPlan(this.f, B, PB) } : {}) });
      // D342: a drill's click (THE MANUAL), fading out where it asks.
      const ck = this.o.click;
      // D346: past the count-in, no click at all (the owner: "this metronome beating in every piece"); only a drill asks for one.
      // D369: the lessons' metronome (LESSON_CLICK) softer than the count-in, on every beat of the take.
      const ckGain = ck?.gain ?? 0.12;
      // D413: his demonstration clicks no count-in (nor the bar after a pause).
      const clickGain = counting && this.o.demo ? 0 : counting || !ck ? (counting ? (kimiko ? 0.05 : 0.12) : 0) : this.nextBeat < ck.full ? ckGain : this.nextBeat >= ck.gone ? 0 : ckGain * (1 - (this.nextBeat - ck.full) / Math.max(1, ck.gone - ck.full));
      if (!band && clickGain > 0.004) ch.tick(this.timeAt(this.nextBeat), accent, clickGain);
      this.nextBeat += B;
    }
    while (this.nextOther < this.others.length && this.others[this.nextOther].on <= horizon) {
      const n = this.others[this.nextOther++];
      if (!this.rep?.seam && n.on < this.now - this.beat) continue;
      // D326: a voice muted (TOOLS) is not sounded.
      if (this.o.mute?.includes(n.voice)) continue;
      // D1088: a doubling instrument's note on its seat in the piece's own line-up on this sound; none there, not sounded.
      const dseat = n.as ? doublingSeat(n.as.seat, this.f.voices.length) : null;
      if (n.as && !dseat) continue;
      // D250: the bass's pedal sounds only while the player holds it.
      const bp = this.bassPedal;
      if (bp && n.midi === bp.midi && n.on >= bp.on && n.on < bp.end && bp.id === null) continue;
      const sh0 = this.shapes[this.nextOther - 1];
      // D612: a low brass note's length capped (never a joined one: the reading's slurs and ties as they are).
      const cap = !n.band && sh0.art !== "join" && sh0.art !== "syllable" && !sh0.over ? this.lengthCaps?.get(`${n.voice}:${n.on}`) : undefined;
      const sh = cap !== undefined && cap < sh0.hold ? { ...sh0, hold: cap } : sh0;
      // D302: a joined note held over the next one's onset (sh.over), crossfaded into it.
      // D328: a sound held over a point where the band may wait, scheduled longer, stopped once it is settled.
      const hx = this.bandT ? this.bandT.crossing(n.on, n.on + n.dur * sh.hold) : -1;
      const ext = hx >= 0 ? this.bandT!.waitMaxS + 0.25 : 0;
      // D339: the band's shaped time (phrasing.ts RUBATO): a note let go before the next ends where it puts it.
      const len = this.timeAt(n.on + n.dur * sh.hold) - this.timeAt(n.on) + sh.over + sh.stretch;
      const at = Math.max(ch.ctx.currentTime, this.timeAt(n.on) + sh.nudge);
      // D213: the subject brighter and crisper, the others duller during an entry; the fugue's effect on the subject.
      const sv = this.subj.shape(n.voice, n.on, voicing(n.voice, this.f.voices.length, false));
      // D577: the sound's growth with the form (band-growth.ts: BACH BRASS veiled in the episodes, brighter and in a larger room toward the climax).
      const gw0 = this.growth ? growthAt(this.f, n.on, this.growth) : null;
      // D614: a veiled episode's trumpet on its mute (within the mute's recordings), the lowpass off it where the spec says.
      const mt = this.mute;
      const muted = !!(mt && gw0?.veiled && sv.v.patch === PATCHES[mt.from] && n.midi >= mt.compass[0] && n.midi <= mt.compass[1]);
      const vv0 = muted ? { ...sv.v, patch: PATCHES[mt!.to] } : sv.v;
      const { bass: _bass, ...vvd } = vv0;
      const vv = dseat ? { ...vvd, patch: doublingPatch(dseat[0]), pan: n.as!.pan ?? dseat[1], gain: dseat[2] ?? 1 } : vv0;
      // D508: the band's balance: the voice's trim, and its subject's entry a little forward (not where Busoni's palette brings it out).
      const bal = (this.trims[n.voice] ?? 1) * (sv.sn ? entryGain(false, this.whole?.paletteAt(n.voice, n.on).entryDb ?? 0) : 1) * (this.labGain?.[n.voice] ?? 1) * (n.as?.gain ?? 1);
      const prev = this.lastOther.get(n.voice);
      // D363: a band-only voice's note (a divisi) sounds as its parent but is not its line: no ornament of the line's, not its line's last note.
      if (!n.band) this.lastOther.set(n.voice, n.midi);
      // D205: an ornamented note sounds its ornament (its parts on the audio clock), its main note last.
      // D1102: a band-only note's own sign (BandVoice.orn: BWV 930's inner notes) played as a line's is.
      const orn = n.band ? (n.orn ? { signs: n.orn, graces: [] } : undefined) : this.ornaments.get(`${n.voice}:${n.on}`);
      let parts = orn ? realiseHeld(this.f, orn, n.on, n.dur, sh.hold, n.midi, prev, this.bpmAt(n.on)) : [[n.on, 0, n.midi] as [number, number, number]];
      // D385: on the piano a trill is a pianist's (piano-trill.ts): unsnapped, its upper notes lighter and uneven,
      // overlapped with the dampers half-seated, the two pitches from two recordings; from the main note where
      // a whole-piece reading plays it (Busoni's own realisation).
      const ptr = orn && /[TtODU]/.test(orn.signs) ? this.pianoTrillOf(parts, n.midi, this.whole ? "main" : "upper") : undefined;
      if (ptr) parts = ptr.parts;
      // D353: the band's ornaments drawn over their notes as they sound (fainter than the player's).
      if (orn && parts.length > 1) this.bandPerformed.push({ kind: /[TtODU]/.test(orn.signs) ? "trill" : /[Mm]/.test(orn.signs) ? "mordent" : /[S$J]/.test(orn.signs) ? "turn" : "short", free: false, band: true, voice: n.voice, step: n.step, midi: n.midi, on: n.on, end: n.on + n.dur, parts });
      const jn = joins(sh);
      // D429: a bowed band note (Patch.bow) joined as a string player joins: inside one of the reading's slurs the
      // same bow (a slur), any other join a new bow (bow change); its give-way to the next likewise.
      const bowed = !!vv.patch?.bow && MECH.glenn;
      const place = bowed && this.whole ? wholeAsks(this.whole).get(`${n.voice}:${n.on}`)?.slur : undefined;
      const bowIn: Play = bowed && jn.legato ? (place === "mid" || place === "last" ? { slur: true } : { bowChange: true }) : {};
      const bowOut: Play = bowed && jn.tie ? { give: place === "first" || place === "mid" ? "slur" : "bow" } : {};
      // D355: the band's colour where the note starts (colour.ts).
      // D513: and the form's (a subject zone, an episode, the climax): its shelf, room and registration, its level below.
      // D1136: a piece with its own organ line-up (Preset.pieces: the Orgelbüchlein, BWV 582) keeps each line's colour fixed for the piece, as
      // historically informed organists register it (D1118): the form's registration (flutes, principals, plenum by section) stands aside there.
      const fm0 = this.form?.at(preset().id, n.on) ?? null;
      const fm = fm0?.colour.reg && preset().id === "chamberOrgan" && preset().pieces?.[this.f.id] ? { ...fm0, colour: { ...fm0.colour, reg: undefined } } : fm0;
      const gw = gw0 && muted && !mt!.lp ? { ...gw0, colour: { tone: gw0.colour.tone } } : gw0;
      const cl = withForm(withForm(this.colour?.at(n.on, n.voice) ?? null, fm?.colour ?? null), gw?.colour ?? null);
      // D602: a manual's change in the script reported to the studio as it sounds (a voice to the other manual, a stop drawn).
      if (this.manuals && cl?.reg && musicLive()) {
        const key = cl.reg.join(" ");
        if (this.manualSeen[n.voice] !== key) {
          if (this.manualSeen[n.voice] !== undefined) emitMusic({ tick: n.on, kind: "registration", level: 0.6, voice: n.voice, piece: key || "8'" });
          this.manualSeen[n.voice] = key;
        }
      }
      // D1088 → D1096: what the phone's cap lets go first (chip.ts makeRoom): a doubling instrument's note, then an accompanying instrument's in a big chorus (never a sung voice's or the continuo's).
      const spare = n.as ? SPARE_DOUBLING : givesWay(this.f.families?.[n.voice]);
      const uni = n.as ? {} : this.unisonPlay(n.voice, n.on, vv.pan ?? 0);
      const fdb = fm ? 10 ** (fm.db / 20) : 1;
      // D504: the continuo on the bass's note where the piece's script has it (an ornamented note: the bass alone).
      const ct = parts.length === 1 && !n.band ? (this.continuo?.at(n.on, n.voice) ?? null) : null;
      const sg = this.stage ? this.stage.at(n.on) : null;
      for (const [q, [pon, pdur, pmidi]] of parts.entries()) {
        const pat = orn ? Math.max(ch.ctx.currentTime, this.timeAt(pon) + sh.nudge) : at;
        const last = q === parts.length - 1;
        const plen = orn ? this.timeAt(pon + pdur) - this.timeAt(pon) + (last ? sh.over : 0) : len;
        // D302: an ornament's first note joined from the note before as the note was; its last joined to the next.
        // D339: the piano's colour by its level (Play.vel) on every part.
        // D385: a whole-piece reading's palette (the dampers, the room) on every part.
        const art = { ...(q === 0 && jn.legato ? { legato: true, from: jn.from } : {}), ...(last && jn.tie ? { tie: jn.tie } : {}), ...(last && jn.final ? { final: true } : {}), ...(last && jn.apart ? { apart: true } : {}), ...(jn.vel !== undefined ? { vel: jn.vel } : {}), ...(jn.dampMul ? { dampMul: jn.dampMul } : {}), ...(jn.roomMul ? { roomMul: jn.roomMul } : {}) };
        const tdb = ptr?.db[q] ?? 0;
        const tr = ptr ? { vel: (jn.vel ?? 0) + tdb, dampMul: Math.max(PIANO_TRILL.dampMul, jn.dampMul ?? 1), altSample: ptr.partner[q] } : {};
        const sd = ch.note(pmidi, pat, plen + (last ? ext : 0) + (ptr?.over[q] ?? 0), vv, { ...sv.play, ...art, ...(q === 0 ? bowIn : {}), ...(last && !ext ? bowOut : {}), ...tr, level: follow(sh, this.feel) * (sv.play.level ?? 1) * 10 ** (tdb / 20) * bal * fdb, ...(cl ? { colour: cl } : {}), ...(ct ? { continuo: ct } : {}), ...(gw && gw.roomMul !== 1 ? { roomMul: (art.roomMul ?? 1) * gw.roomMul } : {}), ...(orn ? {} : uni), ...(sg ? { stage: sg } : {}), ...(spare ? { spare } : {}) });
        if (sd) this.band.push({ sd, until: pat + plen + (last ? ext : 0) + 0.6, end: pat + plen + (last ? ext : 0) });
        if (sd && last && ext) this.bandT!.hold(hx, sd, orn ? pon + pdur : n.on + n.dur * sh.hold, sh.over + sh.nudge);
      }
      for (const sd of n.as ? [] : this.subj.layers(ch, sv.sn, n.midi, at, len + ext, vv, follow(sh, this.feel) * (this.labGain?.[n.voice] ?? 1))) {
        this.band.push({ sd, until: at + len + ext + 0.8, end: at + len + ext });
        if (ext) this.bandT!.hold(hx, sd, n.on + n.dur * sh.hold, sh.over + sh.nudge);
      }
    }
    // D494: BLUETOOTH MODE no longer puts the player's notes on the schedule (arm): a note of the player's
    // voice sounds only from a touch, under any audio setting (the owner: "it was playing the first note of
    // the player's voice automatically even if I didn't tap").
    if (this.band.length > 64) this.band = this.band.filter((b) => b.until > ch.ctx.currentTime);
    if (this.bandPerformed.length > 32) this.bandPerformed = this.bandPerformed.filter((p) => p.end > this.now - this.secT(2, this.now));
    this.tieStep();
    this.trills();
    this.shakeFrames();
    // D364: a prepared note whose note before is still held past its PERFECT window: the hold-over armed.
    this.holdOvers();
    // D457: a take played back: shown as it was judged, nothing judged now.
    if (this.listen) this.listenStep(horizon);
    for (const b of this.backing) this.playTake(b, horizon);
    this.sweepMisses(this.now);
    this.judgeEntries();
    this.judgeStrettos();
    this.judgeCadences();
    this.sustain();
    // D218: a note held on into the rest written after it: judged (REST!) as soon as it overstays.
    for (const h of this.held.values()) if (h.open && this.overstays(h)) this.judgeEnd(h, this.now);
    // D198: the crowd lost: the run ends here (not in the lessons, nor with NO FAIL).
    if (this.o.fail && this.crowd <= 0 && this.failedAt === null) {
      // D1081: lost in a repeat's second pass: the grade is the first pass's, the rest of the piece unplayed.
      this.failedAt = this.rep?.pass === 2 ? this.repeatSettle(true) : this.now;
      this.stopAll();
      return true;
    }
    // D941 (BASICS): the take over the moment its last note is judged and no thumb holds one (no tail of silence).
    if (this.o.endAtLast && this.notes.length && this.notes.every((n) => n.ride || n.state !== "pending") && ![...this.held.values()].some((h) => h.open)) {
      this.stopAll();
      return true;
    }
    // D293: the zones are seen, not heard (the room, the drive: a change of sound earned by playing).
    if (this.now > this.end) {
      this.stopAll();
      return true;
    }
    return false;
  }

  /**
   * The notes gone by unplayed, missed (the step's sweep). D1081: `now` and `before` let REPEAT's jump finish the section's
   * notes at its end (the clock is then at the section's start): only notes starting before `before` are judged.
   */
  private sweepMisses(now: number, before = Infinity) {
    // Notes gone by unplayed: missed, a frame's grace late (D191: a tap at the window's very end,
    // handled after the frame, was refused); each one missed (a chord once) a slip.
    const grace = (on: number) => this.secT(SWEEP_GRACE_S, on);
    let missed = 0;
    // D334: MECH.prepLate "lift": a note a thumb is still prepared on waits for the other thumb's lift.
    const kept = new Set<LaneNote>();
    if (MECH.prepare && MECH.prepLate === "lift") for (const h of this.held.values()) if (h.wait?.prep) for (const j of chordOf(this.tracks[h.k].notes, h.wait.i)) kept.add(this.tracks[h.k].notes[j]);
    // D364: an armed hold-over waits for the lift until its share of the note (then missed, as without it).
    for (const h of this.held.values()) {
      const ho = h.wait?.prep?.hold;
      if (ho && ho.at >= 0 && this.now <= ho.until) kept.add(this.tracks[h.k].notes[h.wait!.i]);
    }
    // D491: a note already due when the game was paused keeps a whole late window from the pause point.
    const od = this.overdue;
    if (od && this.now > od.until) this.overdue = null;
    else if (od) for (const t of this.tracks) for (const n of t.notes) if (n.state === "pending" && n.on < od.at) kept.add(n);
    for (const t of this.listen ? [] : this.tracks) {
      const ons = new Set<number>();
      for (const n of t.notes) if (n.state === "pending" && !n.ride && !kept.has(n) && now - grace(n.on) > n.on + this.lateAt(n.on) && n.on < before) ons.add(n.on);
      if (!ons.size) continue;
      for (const on of ons) this.diagNote("MISS", this.tracks.indexOf(t), on, undefined, t.notes.findIndex((n) => n.on === on));
      for (const on of ons) this.runMissed(this.tracks.indexOf(t), t.notes.findIndex((n) => n.on === on));
      for (const on of ons) this.slideMissed(this.tracks.indexOf(t), t.notes.findIndex((n) => n.on === on));
      if (this.tap) for (const on of ons) this.tap({ kind: "miss", tick: on, track: this.tracks.indexOf(t), i: t.notes.findIndex((n) => n.on === on), midi: t.notes.find((n) => n.on === on)?.midi ?? 0 });
      // D262's traced line, its first note missed: D494, no longer played by itself (only touches sound the player's voice).
      sweep(t.notes.filter((n) => !kept.has(n) && n.on < before), this.tmap ? now : now - grace(0), this.opt, this.tmap ? grace : undefined);
      missed += ons.size;
    }
    if (missed) {
      for (let s = 0; s < missed; s++) this.slip(0);
      // D419 (the audit): MISS on the bar whose turn it was (it showed on the right bar always).
      this.grade = { text: "MISS", at: performance.now(), side: this.thumbNext() ?? undefined };
    }
  }

  /** D413: the silent moment before his demonstration begins (at most a beat, about half a second), in ticks. */
  private demoLead(): number {
    return Math.min(this.beat, this.secT(DEMO_LEAD_S, this.entry));
  }

  countIn(): number {
    // D413: no count-in over his demonstration (the owner: "We don't need a countdown for Bach when he's the one playing").
    if (this.o.demo) return 0;
    // D491: the count after a pause, 3-2-1, while the box stands still.
    if (this.goAt !== null) {
      const left = this.goAt - this.chip.heard();
      if (left > 0) return Math.min(RESUME_COUNTS, Math.max(1, Math.ceil(left / this.countEach - 1e-6)));
    }
    return this.now < this.entry ? Math.ceil((this.entry - this.now) / this.beat) : 0;
  }

  keyNow(): string {
    return keyAt(this.f, this.now);
  }

  /** The next note to play (index) in a voice (the first by default), if any. */
  next(k = 0): number {
    const notes = this.tracks[k].notes;
    // D345: from the first note not yet too late (the notes in time order), not from the piece's first each frame.
    for (let i = firstAtOrAfter(notes, this.now - this.opt.late * (this.tmap ? this.tmap.maxRate : 1)); i < notes.length; i++) {
      const n = notes[i];
      if (n.state === "pending" && !n.ride && n.on >= this.now - this.lateAt(n.on) && !(i > 0 && notes[i - 1].on === n.on)) return i;
    }
    return -1;
  }

  /** D217: a voice's pending struck note nearest a tick within the window (none: -1), not taken. */
  private nearestPending(k: number, t: number): number {
    let best = -1;
    this.tracks[k].notes.forEach((n, i) => {
      if (n.state !== "pending" || n.ride || t < n.on - this.earlyAt(n.on) || t > n.on + this.lateAt(n.on)) return;
      if (best < 0 || Math.abs(t - n.on) < Math.abs(t - this.tracks[k].notes[best].on)) best = i;
    });
    return best;
  }

  /** The voice a thumb plays. */
  private trackOf(side: Side): number {
    if (this.hands) return 0;
    return this.tracks.length > 1 && side === "right" ? 1 : 0;
  }

  /** The thumbs down: side, height; D311: where across its bar it is now and where it landed (0 inner .. 1 outer: D314, places, whichever side is strong), on the bars. */
  heldSides(): { side: Side; y: number; across?: number; land?: number; armed?: boolean }[] {
    return [...this.held.values()].map((h) => ({ side: h.side, y: h.ay, ...(h.wait?.prep ? { armed: true } : {}), ...(h.land !== undefined && h.across !== undefined && this.proto.layout === "bars" ? { across: barAcross(h.across * this.touchW, this.touchW), land: strengthOf(h.land) } : {}) }));
  }
  /** D280: the thumbs down now: side, height, where across (0..1 of the width), shaking. */
  thumbsDown(): { side: Side; y: number; fx: number; shaking: boolean; t0?: number; was?: number; hard?: boolean }[] {
    return [...this.held.values()].filter((h) => !h.passive).map((h) => ({ side: h.side, y: h.trail.at(-1)?.y ?? h.ay, fx: h.across ?? 0.1, shaking: !!h.orn && !h.orn.done, t0: h.t0, was: wasAt(h.trail), ...(hardForAccent(h.strike?.value ?? null) ? { hard: true } : {}) }));
  }

  /**
   * D280: the plan of the thumbs for the voice played (fingering.ts): each note's touch (D370: its thumb by the music's intent), the
   * ornaments shaken, the loudness the dynamics lesson asks (soft bar 1, loud bar 2), rising steps slid
   * where sliding is taught.
   */
  get plan(): Touch[] {
    if (this.planMemo) return this.planMemo;
    const notes = this.tracks[0].notes;
    const heads = notes.map((n, i) => ({ n, i })).filter(({ n, i }) => !n.ride && !(i > 0 && notes[i - 1].on === n.on));
    // D379 (THE TUTORIAL's 6.4, colour): his demonstration lands a bar firm by the box, the next soft by the rim (an echo); heard as D311's landing, never the old full dynamic.
    const loud = (on: number) => (this.o.coach === "dynamics" ? (on < this.f.barTicks ? 0.2 : 0.85) : this.o.coach === "colour" ? (Math.floor((on - this.startTick) / this.f.barTicks) % 2 ? 0.15 : 0.9) : 0.5);
    // D282: with a reading, its articulation, accents and level on the subject's notes.
    const rd = this.o.reading;
    // D379 (6.5): a falling step's first note firm, its second soft (the struck sigh).
    const sigh = (k: number) => {
      if (this.o.coach !== "sigh") return null;
      const fall = (a?: { n: { midi: number } }, b?: { n: { midi: number } }) => !!a && !!b && a.n.midi - b.n.midi >= 1 && a.n.midi - b.n.midi <= 2;
      return fall(heads[k], heads[k + 1]) ? 0.9 : fall(heads[k - 1], heads[k]) ? 0.15 : null;
    };
    const planNotes: PlanNote[] = heads.map(({ n, i }, k) => {
      const o = this.ornaments.get(`${this.voiceOf(0, i)}:${n.on}`);
      const place = rd ? this.readingIndex().get(`0:${n.on}`) : undefined;
      // D422: under a whole-piece reading (BUSONI) his demonstration asks of every note what the box draws
      // (wholeAsks: the countersubjects and free voices too), not only the subject's entries.
      const wa = this.wholeAsking() ? this.wholeAskOf(0, i) : undefined;
      const rn = wa ? { join: wa.portato || wa.tenuto ? false : wa.join, short: wa.short, accent: wa.accent } : rd && place !== undefined ? rd.notes[place] : undefined;
      const d = rn?.accent ? 0.9 : !wa && rd?.level && place !== undefined ? LEVEL_D[rd.level] : (sigh(k) ?? loud(n.on));
      return { at: n.on, dur: n.dur, step: n.step, d, join: rn?.join ?? null, short: rn?.short ?? null, accent: rn?.accent ?? null, shake: o ? shakeOf(o) : null };
    });
    // D370: the thumbs by the music's intent (fingering.ts planFingerings: the best plan).
    const touches = planTouches(planNotes, { overlap: this.f.tpq / 16, slides: this.o.coach === "slide", sec: 1 / (this.tps * this.rate(this.entry)) });
    const planned = touches.map((t) => ({ ...t, i: heads[t.i].i }));
    // D379 (6.7, over-legato): the thumbs taking turns, each note held on past the next strike (a third of the gap), so it rings (D376).
    if (this.o.coach === "ring")
      planned.forEach((t, p) => {
        t.side = p % 2 ? "right" : "left";
        t.slid = false;
        const next = planned[p + 1];
        if (next) t.off = Math.max(t.off, next.on + (next.on - t.on) / 3);
      });
    // D373: one thumb only (the tutorial's "left thumb alone"): every touch that side, each let go before the next.
    const one = this.o.side;
    if (one)
      planned.forEach((t, p) => {
        t.side = one;
        t.slid = false;
        const next = planned[p + 1];
        if (next) t.off = Math.min(t.off, next.on - Math.max(this.f.tpq / 16, this.secT(0.07, next.on)));
      });
    // D409: the plan's sparse marks (fingering.ts suggestionMarks), on the thumbs as finally given (6.7's turns), keyed by the track's note.
    this.marksMemo = new Map(suggestionMarks(planNotes, planned, { sec: 1 / (this.tps * this.rate(this.entry)) }).map((m) => [m.i, m]));
    return (this.planMemo = planned);
  }
  private planMemo: Touch[] | null = null;
  private marksMemo: Map<number, SuggestMark> | null = null;
  /** D409: the notes (the track's index) where the plan's suggestion is marked, one thumb ● (A) and the other ○ (B); elsewhere alternation is implied. */
  get planMarks(): Map<number, SuggestMark> {
    if (!this.marksMemo) void this.plan;
    return this.marksMemo!;
  }
  /** D280: the demonstration's actions still to come (tick, what), in time. */
  private demoQueue: { tick: number; act: () => void }[] | null = null;
  private demoRun() {
    if (!this.rows) return;
    if (!this.demoQueue) {
      const W = 1000;
      const H = 400;
      const bw = W * BAR;
      // D315: a loudness's place across follows the strong side (STRONG_SIDE: by the box now), as the bars read it.
      const xOf = (side: Side, d: number) => (side === "left" ? bw * (1 - strengthOf(acrossBar(d))) : W - bw + bw * strengthOf(acrossBar(d)));
      const q: { tick: number; act: () => void }[] = [];
      let parent = -1;
      let y = 0;
      const plan = this.demoPlan();
      const demoNotes = this.tracks[0].notes;
      plan.forEach((t, p) => {
        const id = 90000 + p;
        if (t.slid && parent >= 0) {
          const pid = 90000 + parent;
          const side = plan[parent].side;
          // D426: the slide a visible, gradual move from the departure row to the arrival row over the last
          // part of the time between the notes (from DEMO_SLIDE_FROM of it), a move about every frame
          // (DEMO_SLIDE_FPS: 3 to 24 of them), arriving on the note's time: the gesture seen, D424's
          // portamento heard (it was one jump to the note). D438 (D414, D486): to the next note's block as
          // drawn, in the thumb's own frame (its offset from the note it landed on kept); D486's rule sounds it
          // as the move passes halfway (in its phase, from the note's opening: slide-rule.ts), the move then
          // carried on to the block, never past it (no TOO FAR); the slide's sound by slideSoundFor (slideColour,
          // or D424's portamento along the move).
          const prevOn = plan[p - 1].on;
          const from = prevOn + DEMO_SLIDE_FROM * (t.on - prevOn);
          const steps = Math.max(3, Math.min(24, Math.round(((t.on - from) / (this.tps * this.rate(t.on))) * DEMO_SLIDE_FPS)));
          const way: { y0?: number } = {};
          for (let k = 1; k <= steps; k++)
            q.push({
              tick: k === steps ? t.on : from + ((t.on - from) * k) / steps,
              act: () => {
                // D289: a slide goes to the note's own height (at least SLIDE_MIN_PX), always the way the line goes (D271: one way).
                way.y0 ??= y;
                // D414: to the note's block as drawn (its shift included), the thumb's offset from the block it landed on kept (D486's frame).
                const prev = plan[p - 1];
                const off = way.y0 - this.drawnY({ step: prev.step, midi: demoNotes[prev.i]?.midi ?? 0 });
                const want = this.drawnY({ step: t.step, midi: demoNotes[t.i]?.midi ?? 0 }) + off;
                const dir = t.step > plan[p - 1].step ? -1 : 1;
                const to = way.y0 + dir * Math.max(SLIDE_MIN_PX, dir * (want - way.y0));
                y = way.y0 + ((to - way.y0) * k) / steps;
                this.move(pid, { side, x: xOf(side, t.d), y, w: W, h: H }, performance.now());
              },
            });
          return;
        }
        parent = p;
        // D425: his accents struck hard (a synthetic strength, as a phone would read it), the rest softly.
        // D506: only with the Lab's hard tap on; off (the game's), he lands them in the strong zone, as a player does.
        const strike = !MECH.hardTap ? undefined : this.asksAccent(0, t.i) ? 1 : 0.25;
        q.push({ tick: t.land ?? t.on, act: () => ((y = this.drawnY({ step: t.step, midi: demoNotes[t.i]?.midi ?? 0 })), this.down(id, { side: t.side, x: xOf(t.side, t.d), y, w: W, h: H, strike }, performance.now())) });
        if (t.shake) {
          const sh = t.shake;
          // D353: the legs as quick as the contour reader asks (each within half its mordent leg), from the landing.
          const span = Math.max(this.f.tpq / 8, (t.off - t.on) * 0.6);
          const leg = Math.min(span / (sh.need + 1), this.ticksOf(0.5 * this.shakeTh().Lm, t.on));
          for (let m = 1; m <= sh.need; m++)
            q.push({ tick: t.on + leg * m, act: () => this.move(id, { side: t.side, x: xOf(t.side, t.d), y: this.drawnY({ step: t.step, midi: demoNotes[t.i]?.midi ?? 0 }) - (m % 2 ? sh.first : 0) * this.ladderRow, w: W, h: H }, performance.now()) });
        }
        const offTick = Math.max(...plan.filter((x, j) => j >= p && (j === p || (x.slid && x.side === t.side && plan.slice(p + 1, j + 1).every((z) => z.slid)))).map((x) => x.off));
        q.push({ tick: offTick, act: () => this.up(id, performance.now()) });
      });
      this.demoQueue = q.sort((a, b) => a.tick - b.tick);
    }
    while (this.demoQueue.length && this.demoQueue[0].tick <= this.now) this.demoQueue.shift()!.act();
  }

  /**
   * D342, THE MANUAL's demonstrations (Options.demoStyle): the plan as Herr Bach plays it. "one-thumb":
   * every note by the right thumb, each let go a moment before the next; "prepared": where a note is
   * joined to the one before and taken by the other thumb, that thumb lands early, a third of the way
   * from the note before (resting PREPARED on it, D334), and the thumb holding the note before lifts
   * exactly at the note's time: the pull-off sounds it; "held": every note before a rest held to its end.
   */
  private demoPlan(): (Touch & { land?: number })[] {
    const plan = this.plan.map((t) => ({ ...t })) as (Touch & { land?: number })[];
    const style = this.o.demoStyle;
    if (style === "one-thumb")
      plan.forEach((t, p) => {
        t.side = "right";
        const next = plan[p + 1];
        if (next && !next.slid) t.off = Math.min(t.off, next.on - Math.max(this.f.tpq / 16, this.secT(0.07, next.on)));
      });
    // D364, "appoggiatura": prepared throughout (as "prepared"), and where a note takes the hold-over
    // (holdOverAt) the thumb on the note before holds it past the beat to the textbook half of the note
    // (C. P. E. Bach, I.2.2 §11) before it lifts: the appoggiatura, resolved by the pull-off.
    if (style === "appoggiatura") {
      const notes = this.tracks[0].notes;
      plan.forEach((t, p) => {
        const prev = plan[p - 1];
        if (!prev || t.slid || prev.slid || prev.side === t.side || prev.off < t.on || t.shake) return;
        // Down once this thumb has let go of its own last note (held over, it lifts late).
        const mine = plan.slice(0, p - 1).filter((x) => x.side === t.side && !x.slid).at(-1);
        t.land = Math.max(prev.on + (t.on - prev.on) / 20, mine ? mine.off + this.f.tpq / 16 : -Infinity);
        if (t.land >= t.on) t.land = undefined;
        prev.off = this.holdOverAt(0, t.i) && t.land !== undefined ? t.on + 0.5 * notes[t.i].dur : t.on;
        if (prev.off > t.on) t.off = Math.max(t.off, prev.off + this.f.tpq / 8);
      });
    }
    if (style === "prepared")
      plan.forEach((t, p) => {
        const prev = plan[p - 1];
        if (!prev || t.slid || prev.slid || prev.side === t.side || prev.off < t.on || t.shake) return;
        // As the owner's hands do (D334): down a moment after the other thumb's strike, resting till its lift.
        t.land = prev.on + (t.on - prev.on) / 20;
        prev.off = t.on;
      });
    if (style === "held") {
      const notes = this.tracks[0].notes;
      plan.forEach((t, p) => {
        const next = plan[p + 1];
        const end = t.on + notes[t.i].dur;
        if (!t.slid && (!next || next.on >= end)) t.off = Math.max(t.off, end - this.f.tpq / 32);
      });
    }
    // D359: the three touches at set holds, each note joined in the score let go at its share of the time to the next.
    const HOLD = { legato: 1.06, ordinary: 0.76, detached: 0.42 } as const;
    if (style === "legato" || style === "ordinary" || style === "detached") {
      const notes = this.tracks[0].notes;
      plan.forEach((t, p) => {
        const next = plan[p + 1];
        if (!next || t.slid || next.slid || next.on > t.on + notes[t.i].dur) return;
        t.off = style === "legato" ? Math.max(next.on + this.f.tpq / 32, t.on + HOLD.legato * (next.on - t.on)) : t.on + HOLD[style] * (next.on - t.on);
      });
    }
    // D359: the reading's accents made as they are judged. D385: weight on time: landed in the strong zone
    // (accent.ts accentWeighted), on the beat; no silence before, no lean (D338's way only under CLASSIC).
    if (style === "accent" && this.o.reading) {
      const idx = this.readingIndex();
      const rd = this.o.reading;
      const notes = this.tracks[0].notes;
      const gapAt = (on: number) => (0.04 * this.tps * this.rate(on)) | 0;
      plan.forEach((t, p) => {
        const gap = gapAt(t.on);
        const place = idx.get(`0:${notes[t.i].on}`);
        if (place === undefined || !rd.notes[place]?.accent || t.slid) return;
        if (MECH.glenn) {
          t.d = 0.9;
          return;
        }
        const prev = plan[p - 1];
        if (prev && prev.off > t.on - gap) prev.off = Math.max(prev.on + (t.on - prev.on) * 0.5, t.on - gap);
        const next = plan[p + 1];
        t.off = Math.max(t.off, Math.min(t.on + 0.92 * notes[t.i].dur, next ? next.on - gap : Infinity));
      });
    }
    // D359: expressive time as Herr Bach shows it: a strike late by the middle of what D325b allows
    // (PERFECT's reach to the grace's bound), where the grace is the manner's: a strong beat leaned on, a
    // breath after a rest or a cadence, the close broadened; the next note back on the pulse.
    if (style === "lean" || style === "breath" || style === "broaden") {
      const want = style === "lean" ? "agogic" : style;
      const tickPerMs = this.tps / 1000;
      const perMsAt = (on: number) => tickPerMs * this.rate(on);
      plan.forEach((t, p) => {
        if (t.slid || p === 0) return;
        const gr = this.graceFor(0, t.i);
        if (gr.why !== want || (style === "lean" && !strongBeat(this.f, t.on))) return;
        const perf = this.relAt(MECH.perfectMs, 0, t.i);
        if (gr.ms < perf + 20) return;
        const late = (perf + gr.ms) / 2;
        t.land = t.on + late * perMsAt(t.on);
        t.off = Math.max(t.off, t.land + this.f.tpq / 8);
        // The note before held on to the late strike where it was joined (the lean is in time, not a gap).
        const prev = plan[p - 1];
        if (style === "lean" && prev.off >= t.on) prev.off = t.land;
      });
    }
    return plan;
  }

  /** The places held now (columns, keys, rows). */
  heldCells(): number[] {
    return [...this.held.values()].flatMap((h) => (h.cell === undefined ? [] : [h.cell]));
  }

  holding(i: number, k = 0): boolean {
    for (const h of this.held.values()) if (h.k === k && h.chord.includes(i)) return true;
    return false;
  }

  /** The place under a touch: LADDER a row (a staff step), the PIANO a key. */
  cellAt(c: Contact): number | undefined {
    if (this.proto.id === "piano") return pianoKey(this.kb, c.x / c.w, c.y / c.h);
    if (this.proto.id === "ladder" && this.rows) return this.rows.stepAt(c.y);
    if (this.road) return this.laneOfX(c.x, c.w);
    return undefined;
  }

  /** D311: where across its bar a touch is, as strength, 0 the soft side to 1 the strong (D314: STRONG_SIDE; the bars only; elsewhere the middle). */
  landAt(c: Contact): number {
    return this.proto.layout === "bars" ? barDynamic(c.x, c.w) : TOUCH_NEUTRAL;
  }
  /** D311: each voice's latest landing (BLUETOOTH MODE schedules its next notes with it: their attack can no longer wait for the touch). */
  private lastLand: number[] = [];
  /**
   * D311: the touch a note of track k at `on` carries (Play.touch): the thumb's landing, unless the run's
   * own dynamics are heard there (the dynamics lesson, a reading's level: the old full dynamic, D293/D296).
   * Never the verdict's: right or wrong, the same sound.
   */
  private touchFor(land: number | undefined, k: number, on: number): number | undefined {
    // D385: on the piano the strip means the same everywhere: three zones about the reading's level (no second mapping on a reading's notes).
    const piano = styleOf(preset().id) === "piano";
    if (this.touchDynamics || (!piano && this.o.reading?.level && this.readingIndex().has(`${k}:${on}`))) return undefined;
    // D317: the lab may turn D311's expression off (every attack the bar's middle).
    if (!MECH.expression) return TOUCH_NEUTRAL;
    return land ?? TOUCH_NEUTRAL;
  }

  /** The dynamic of a touch, 0 (pp) to 1 (ff). */
  dynamicAt(c: Contact): number {
    if (this.proto.layout === "bars") return barDynamic(c.x, c.w);
    return 0.55;
  }
  /**
   * D293: the loudness a touch gives is heard only where the run asks for it (the dynamics lesson; D296: and a
   * reading's level, on the subject notes it marks: heardAt). Elsewhere the player's notes sound at the music's own level, wherever the thumb
   * lands (the owner: "the big volume changes when playing correctly and wrongly … kill the flow").
   * D311 revises this: elsewhere the landing still shapes the note, in a small range and by the instrument
   * (Play.touch: the piano ±4 dB, a stop, a colour; touchFor), never by the verdict, and the others never follow it.
   */
  get touchDynamics(): boolean {
    // D296: not every reading: play.html plays each fugue by a reading, which made all loudness the touch's.
    return this.o.coach === "dynamics";
  }
  private heard(d: number): number {
    return this.touchDynamics ? d : NEUTRAL_D;
  }
  /** D296: the loudness heard for note `on` of track k: the touch's where the dynamics lesson or the reading (a subject note it sets a level for) asks. */
  private heardAt(d: number, k: number, on: number): number {
    if (!this.touchDynamics && styleOf(preset().id) === "piano") return NEUTRAL_D;
    return this.touchDynamics || (this.o.reading?.level && this.readingIndex().has(`${k}:${on}`)) ? d : NEUTRAL_D;
  }

  /** The note struck before note i (the top of its chord; D191: the riding notes passed over), in a voice. */
  /**
   * D229, the computer's HIGHWAY: a repeated note (struck with SPACE) is drawn as a gem in the lane of
   * the note before, so the line goes on, marked SPACE (paint-proto.ts). The judging is as before.
   */
  spaceGem(i: number, k = 0): boolean {
    return this.proto.id === "keys" && this.before(i, k) >= 0 && isRepeat(this.tracks[k].moves[i]);
  }
  private before(i: number, k = 0): number {
    const notes = this.tracks[k].notes;
    let j = i - 1;
    while (j >= 0 && (notes[j].on === notes[i].on || notes[j].ride)) j--;
    return j;
  }

  /** D332: the runs of each track (runs.ts), for MECH.runMinNotes and MECH.runIoiMs as they are. */
  private runsMemo: { key: string; rule: Map<number, Run>[]; member: Map<number, Run>[] } | null = null;
  private runsOf(k: number): { rule: Map<number, Run>; member: Map<number, Run> } {
    const key = `${MECH.runMinNotes}:${MECH.runIoiMs}`;
    if (this.runsMemo?.key !== key) {
      const rule = this.tracks.map((t) => findRuns(t.notes, (a, b) => ((b - a) / (this.tps * this.rate((a + b) / 2))) * 1000, MECH.runMinNotes, MECH.runIoiMs));
      const member = rule.map((m) => {
        const all = new Map(m);
        for (const r of m.values()) all.set(r.notes[0], r);
        return all;
      });
      this.runsMemo = { key, rule, member };
    }
    return { rule: this.runsMemo.rule[k] ?? new Map(), member: this.runsMemo.member[k] ?? new Map() };
  }
  /** D332: the run note i of track k is judged under (RUNS "lenient", LADDER), if any. */
  runAt(k: number, i: number): Run | undefined {
    if (MECH.runs !== "lenient" || this.proto.id !== "ladder") return undefined;
    const notes = this.tracks[k]?.notes;
    if (!notes?.[i]) return undefined;
    const rule = this.runsOf(k).rule;
    return rule.get(i) ?? rule.get(chordOf(notes, i)[0]);
  }
  /** D332: each run's landings so far (t in s, y in px), and the runs already told. */
  private runPts = new Map<string, { t: number; y: number }[]>();
  private runTold = new Set<string>();
  /** D332: the last verdict passed a note by the run rule alone (the strict rule refused it). */
  private runOnly = false;
  /** D332: the notes right by the run rule alone ("k:i"): their points, should the run's trend fail. */
  private runAccepted = new Map<string, { pts: number; art: number; perfect: boolean; side: Side; legatoOf: boolean; legato: boolean; held: number; heldN: number; heldOfN: number; clean: number; cleanOf: number }>();
  /** D332: runs whose last note was just struck, told on the next frame (once that note is scored). */
  private runDue: { k: number; run: Run }[] = [];
  private runMember(k: number, i: number): Run | undefined {
    if (MECH.runs !== "lenient" || this.proto.id !== "ladder" || i < 0) return undefined;
    return this.runsOf(k).member.get(i);
  }
  /** D332: a thumb's landing on a run's note, remembered for the run's trend; at its last note the run is told. */
  private runLanding(k: number, i: number, y: number) {
    const run = this.runMember(k, i);
    if (!run) return;
    const key = `${k}:${run.id}`;
    if (i === run.notes[0]) {
      this.runPts.delete(key);
      this.runTold.delete(key);
      for (const j of run.notes) this.runAccepted.delete(`${k}:${j}`);
    }
    const pts = this.runPts.get(key) ?? [];
    pts.push({ t: this.secOf(this.now), y });
    this.runPts.set(key, pts);
    if (i === run.last) this.runDue.push({ k, run });
  }
  /** D332: a run's last note gone by unplayed: the run is told with the landings it had. */
  private runMissed(k: number, i: number) {
    const run = this.runMember(k, i);
    if (run && i === run.last) this.runEnd(k, run);
  }
  /** D332: the runs due (their last note scored by now). */
  private runsDue() {
    const due = this.runDue;
    this.runDue = [];
    for (const d of due) this.runEnd(d.k, d.run);
  }
  /**
   * D332: RUN ✓ / RUN ✗: the landings over the run must travel its way, by the least-squares fit, at
   * least RUN TRAVEL rows (drawn rows, a staff step each) per step of the run's span. On RUN ✗ every note
   * of the run right only by the run rule is re-judged WRONG: its points taken back, a slip, told.
   */
  private runEnd(k: number, run: Run) {
    const key = `${k}:${run.id}`;
    if (this.runTold.has(key)) return;
    this.runTold.add(key);
    const pts = this.runPts.get(key) ?? [];
    const notes = this.tracks[k].notes;
    const span = Math.abs(notes[run.last].step - notes[run.notes[0]].step);
    const row = this.rows?.rowH ?? MECH.ladderRowMin;
    const needPx = MECH.runTravelRows * span * row;
    const maxPx = MECH.runTravelMaxRows * span * row;
    const trend = runTrend(pts, run.dir, needPx, maxPx);
    // D369 (the owner: "we have made the game too easy with respect to fast passages … a little bit more
    // difficult … without simply reverting"): RUN ✓ also asks that at least RUN OWN SHARE of the run's notes
    // struck were right by the ladder's own rule (each thumb from its own last touch), not by the run's
    // leniency alone; otherwise RUN ✗ and the notes passed only by leniency are re-judged wrong.
    const struck = run.notes.filter((j) => notes[j].state === "hit").length;
    const lenient = run.notes.filter((j) => this.runAccepted.has(`${k}:${j}`)).length;
    const ownShare = struck ? (struck - lenient) / struck : 1;
    const tr = { ...trend, ok: trend.ok && ownShare >= MECH.runOwnShare - 1e-9 };
    this.tap?.({ kind: "run", tick: notes[run.last].on, track: k, i: run.last, dir: run.dir, notes: run.notes.length, touches: tr.n, slope: Number.isFinite(tr.slope) ? Math.round(tr.slope) : 0, travelPx: Math.round(tr.travelPx), needPx: Math.round(needPx), maxPx: Math.round(maxPx), ok: tr.ok, ownShare: Math.round(ownShare * 100) / 100 });
    const revoke = run.notes.filter((j) => this.runAccepted.has(`${k}:${j}`));
    for (const j of revoke) {
      const a = this.runAccepted.get(`${k}:${j}`)!;
      this.runAccepted.delete(`${k}:${j}`);
      if (tr.ok || notes[j].state !== "hit") continue;
      for (const q of chordOf(notes, j)) Object.assign(notes[q], { state: "miss", wrong: true });
      this.score -= a.pts + a.art + a.held;
      this.earned.notes -= a.pts;
      this.earned.articulation -= a.art;
      // Its legato counts and its HELD (and CLEAN) credit too.
      this.earned.held -= a.held;
      if (a.legatoOf) this.art.legatoOf--;
      if (a.legato) this.art.legato--;
      this.art.held -= a.heldN;
      this.art.heldOf -= a.heldOfN;
      this.art.clean -= a.clean;
      this.art.cleanOf -= a.cleanOf;
      if (a.perfect) this.perfects--;
      else this.goods--;
      this.hits--;
      this.slip(WRONG_WORTH, REVOKED_SPAN_S);
      // D445: the points taken back shown on the note (a run re-judged wrong).
      const back = Math.round(a.pts + a.art + a.held);
      if (back > 0) this.pops.push({ tick: notes[j].on, step: notes[j].step, text: `−${back}`, at: performance.now(), gold: false });
      this.tap?.({ kind: "revoked", tick: this.now, track: k, i: j, midi: notes[j].midi, side: a.side, pts: a.pts + a.art + a.held });
    }
  }

  /** Judges a touch or a key on note i: right, or what to sound instead. */
  private verdict(i: number, at: { c?: Contact; key?: KeyPress }, k = 0): Verdict {
    const { notes, moves } = this.tracks[k];
    const n = notes[i];
    const chord = chordOf(notes, i).map((j) => notes[j]);
    const prev = this.before(i, k);
    const m = moves[i];
    const asked = (steps: number) => (prev >= 0 ? stepPitch(notes[prev].step + steps, notes[prev]) : undefined);
    // EASY: the time, or (D187) the way along the keys too.
    if (this.proto.id === "keys") {
      const lvl = this.o.easy ?? "timing";
      const code = at.key?.code;
      // D230, SCALE KEYS: every note its own key (the level ignored but TIMING: any key on time).
      const sk = this.scale;
      if (sk && lvl !== "timing" && code) return this.scaleVerdict(sk, i, code, prev);
      if (lvl === "timing" || !code || this.isFree(i, k)) return { ok: true };
      // D208, EXACT LANES: the planned lane's key (in any row: the rows give the dynamic), or for a repeat the space bar.
      if (lvl === "exact") {
        if (code === "Space") return m.dir === 0 || m.steps === 0 ? { ok: true } : { ok: false, wrong: asked(0), why: "gesture" };
        return keyPlace(code)?.col === this.lanes[i] ? { ok: true } : { ok: false, wrong: asked(m.dir === 0 ? 0 : -m.steps), why: "gesture" };
      }
      // D239: right in the planned lane (SPACE on a repeat), or only the right way from the last key.
      const col = keyPlace(code)?.col;
      const exact = code === "Space" ? m.dir === 0 || m.steps === 0 : col === this.lanesOf(k)[i];
      const graded = (): Verdict => ({ ok: true, lane: exact ? "exact" : "relative", at: col ?? this.lanesOf(k)[i] });
      // D252: with both hands each judged from its own last key.
      const prevKey = this.hands ? this.keyBy[k] : this.lastKey;
      if (!prevKey || exact) return graded();
      return contourOk(m, prevKey, code, lvl === "leaps") ? graded() : { ok: false, wrong: asked(m.dir === 0 ? 0 : -m.steps), why: "gesture" };
    }
    if (at.key?.midi !== undefined) {
      const k = at.key.midi;
      const ok = this.proto.id === "piano" ? chord.some((x) => x.midi === k) : chord.some((x) => Math.abs(stepNear(k, x) - x.step) <= 1);
      return ok ? { ok } : { ok, wrong: k, why: "gesture" };
    }
    if (at.key?.move) {
      const mv = at.key.move;
      if (m.size < 0) return { ok: true };
      // A third takes the step or the leap (D184).
      const ok = mv.dir === m.dir && (m.dir === 0 || m.size === 2 || mv.big === m.size >= 3);
      return ok ? { ok } : { ok, wrong: asked(mv.dir * (mv.big ? 3 : 1)), why: "gesture" };
    }
    const c = at.c!;
    switch (this.proto.id) {
      case "ladder": {
        // D296: relative only (the owner: "the player is not expected to meet the narrow absolute coordinates
        // of the note … we need to allow the whole of the buttons to have more relevance"). Where a note is
        // drawn no longer bounds the touch (D181 had a window of five rows, at least 90 px, round it: under
        // half the bar, following the drawn tune). Each thumb is judged by its own moves:
        //  · from its last touch: a repeat about level; a step not clearly the wrong way (D289's row of
        //    leeway: a landing scatters as far as a step is drawn); a third or more a clear move the right way;
        //  · and the line's travel: from its latest touch a fourth or more away in the tune (within
        //    OWN_FRESH_S), a clear move the right way, so a run of steps must climb or fall with the hand;
        //  · against the bar's end (EDGE_SHARE of its height), a thumb that travelled there and can go no
        //    further may stay there.
        // A thumb's first touch, or its first after a pause or a slide, is free: it sets where it is.
        this.runOnly = false;
        if (!this.rows) return { ok: true };
        // D342, THE MANUAL's first lesson (I.1, the pulse): EASY "timing" on LADDER: the height not judged
        // (a lesson-only lens; the game never sets it: easyOf gives LADDER "direction").
        if (this.o.easy === "timing") {
          this.ladderWhy = { ref: "free", freeWhy: "first touch" };
          return { ok: true };
        }
        const R = this.ladderRow;
        const asked = stepPitch(this.rows.stepAt(c.y), n);
        // D317: the lab's parameters (MECH: by default D286's, D289's and D296's constants), and why (the tap).
        const fresh = (t?: { tick: number; moved?: boolean }) => !!t && !t.moved && this.now - t.tick <= ownFreshSeconds(this.beat / (this.tps * this.rate(t.tick))) * this.tps * this.rate(t.tick);
        const own = this.lastBySide[c.side];
        if (m.size < 0 || !own || !fresh(own)) {
          this.ladderWhy = { ref: "free", freeWhy: m.size < 0 ? "first note" : !own ? "first touch" : own.moved ? "moved since" : "too old" };
          return { ok: true };
        }
        const edge = MECH.edgeShare * c.h;
        const back = (this.trailBySide[c.side] ?? []).filter((t) => fresh(t) && t !== own);
        // At the end it climbed (or fell) to: a thumb that travelled there may stay (one that started there has no further to come from).
        const arrived = (dir: number) => back.some((t) => (dir > 0 ? t.y > edge + 2 * R : t.y < c.h - edge - 2 * R));
        const pinned = (from: number, dir: number) => arrived(dir) && (dir > 0 ? from <= edge && c.y <= edge : from >= c.h - edge && c.y >= c.h - edge);
        let why: LadderWhy = { ref: "own", rowPx: R };
        const clear = (from: { y: number; step: number }, travel = false) => {
          const steps = n.step - from.step;
          const done = (ok: boolean, rule: LadderWhy["rule"], needPx?: number) => {
            if (travel) why.travel = { steps, movedPx: from.y - c.y, needPx: needPx ?? 0, ok };
            else why = { ref: "own", steps, movedPx: from.y - c.y, rowPx: R, rule, needPx };
            return ok;
          };
          // D414: the rows as drawn (ladder-rule.ts): the same row, stay; a row or two, not clearly the wrong way.
          if (steps !== 0 && pinned(from.y, Math.sign(steps))) return done(true, "edge");
          // From the last touch a fourth or more, a clear move (half a row); the line's travel over a fourth
          // or more, a move the right way (a quarter row: drawn steps are 8 px apart and a landing scatters
          // about as much, so a third's travel cannot be told from the scatter).
          const r = ladderMove(steps, from.y - c.y, R, travel);
          return done(r.ok, r.rule, r.needPx);
        };
        let ok = clear(own);
        if (ok) {
          // The line's travel: from this thumb's latest touch a fourth or more away in the tune.
          const far = [...back].reverse().find((t) => Math.abs(n.step - t.step) >= 3);
          if (far) ok = clear(far, true);
        }
        // D318 (the lab's "either", off by default): in a slur the player may place the next thumb from the note
        // the other still holds ("up from the note I'm holding"): plainly the right way from where that thumb
        // struck it (no leeway the wrong way, a quarter row the right way; a repeat within a row). It lets a
        // random tap pass far more often (simulated: 40% right → 64%), so it is the owner's to try.
        if (!ok && MECH.directionRef === "either" && prev >= 0)
          for (const o of this.held.values()) {
            if (o.k !== k || o.side === c.side || !chordOf(notes, prev).includes(o.note)) continue;
            const steps = n.step - notes[o.note].step;
            const moved = o.ay - c.y;
            if (steps === 0 ? Math.abs(moved) <= R : moved * Math.sign(steps) >= 0.25 * R) (ok = true), (why = { ref: "held", steps, movedPx: moved, rowPx: R, rule: steps === 0 ? "repeat" : "leap", needPx: steps === 0 ? R : 0.25 * R });
          }
        // D332, RUNS "lenient" (the lab's; the game strict): inside a fast stepwise run a landing the strict
        // rule refuses is still right if it goes the run's way, or level within the step leeway, from EITHER
        // thumb's last touch (the own thumb's rule without the line's travel too). Such a note is the run's
        // to answer for: should the run's trend fail at its end (runEnd), it is re-judged wrong.
        const run = this.runAt(k, i);
        if (run && ok) why = { ...why, run: { dir: run.dir, from: "strict" } };
        else if (run) {
          const lee = MECH.stepLeewayRows * R;
          const wayOf = (from: { y: number }) => (from.y - c.y) * run.dir;
          const other = this.lastBySide[c.side === "left" ? "right" : "left"];
          const ownOk = clear(own) || wayOf(own) >= -lee;
          // D369: from the other thumb's last touch only where RUN: EITHER THUMB is on (off: the game's, from 1.77).
          const otherOk = MECH.runOtherThumb && !!other && fresh(other) && wayOf(other) >= -lee;
          ok = ownOk || otherOk;
          this.runOnly = ok;
          const from = ownOk ? own : otherOk ? other! : own;
          why = { ref: "own", steps: n.step - from.step, movedPx: from.y - c.y, rowPx: R, rule: "run", needPx: lee, run: { dir: run.dir, from: ownOk ? "own" : otherOk ? "other" : "none" } };
        }
        this.ladderWhy = why;
        return ok ? { ok } : { ok, wrong: asked, why: "gesture" };
      }
      case "piano": {
        const key = pianoKey(this.kb, c.x / c.w, c.y / c.h);
        return chord.some((x) => x.midi === key) ? { ok: true } : { ok: false, wrong: key, why: "gesture" };
      }
      case "arrows":
        // A click, not a key: the time only.
        return { ok: true };
      case "highway":
      case "subject": {
        // D207: EASY on a phone: the lane tapped, judged as the keys are (D187), by lanes.
        const lvl = this.o.easy ?? "timing";
        if (lvl === "timing" || this.isFree(i, k)) return { ok: true };
        // D254: with both hands a touch over the line counts as its hand's nearest lane.
        const r = this.hands ? this.laneRegion(k) : { from: 0, count: this.laneCount };
        const lane = this.handLane(k, this.laneOfX(c.x, c.w));
        if (lvl === "exact") return lane === this.lanesOf(k)[i] ? { ok: true } : { ok: false, wrong: asked(m.dir === 0 ? 0 : -m.steps), why: "gesture" };
        // D217: each row (SUBJECT's two lines in a stretto) judged from its own last lane.
        const last = this.line || this.hands ? this.laneBy[k] : this.lastLane;
        // D239: the planned lane, or only the right way from the last. D252: the row too, where the
        // arc asks for rows (the repeat on the lower row): the wrong row is only the right way.
        const rowRight = !this.arc?.rows || (c.y >= c.h - PAD_SPLIT ? 1 : 0) === this.rowOf(i, k);
        const graded: Verdict = { ok: true, lane: lane === this.lanesOf(k)[i] && rowRight ? "exact" : "relative", at: lane };
        // D252: the planned lane is always right (a hand's few lanes cannot always skip one for a leap).
        if (last < 0 || lane === this.lanesOf(k)[i]) return graded;
        // D260: a hand of three lanes or fewer (both hands on a phone): any of its lanes is right (only
        // the planned one fully); a neighbouring lane was a WRONG and a slip, too harsh for so few lanes.
        if (this.hands && r.count <= 3) return graded;
        return laneOk(m, last - r.from, lane - r.from, lvl === "leaps", r.count) ? graded : { ok: false, wrong: asked(m.dir === 0 ? 0 : -m.steps), why: "gesture" };
      }
    }
  }

  /**
   * D230, SCALE KEYS: the key of each of the line's notes (scale-keys.ts: the home row the home key's
   * scale, raised notes the row above, lowered below), or null when the layout is off.
   */
  get scale(): ScaleKey[] | null {
    if (!this.o.scale || this.proto.id !== "keys") return null;
    return (this.scaleMemo ??= scaleKeys(this.notes, this.f.key));
  }
  private scaleMemo?: ScaleKey[];
  /** D230: right if the key is a chord note's key (the tonic at home: A or K), or SPACE on a repeated pitch; a wrong key sounds its own pitch. */
  private scaleVerdict(sk: ScaleKey[], i: number, code: string, prev: number): Verdict {
    const notes = this.notes;
    const chord = chordOf(notes, i);
    const n = notes[i];
    if (code === "Space") {
      // A pitch of the chord before sounded again (a chord: any of its notes).
      const before = prev >= 0 ? chordOf(notes, prev).map((j) => notes[j].midi) : [];
      return chord.some((j) => before.includes(notes[j].midi)) ? { ok: true } : { ok: false, wrong: before[0], why: "gesture" };
    }
    if (chord.some((j) => sk[j] && scaleFits(sk[j], code))) return { ok: true };
    return { ok: false, wrong: keyPitch(code, n.midi, this.f.key), why: "gesture" };
  }

  /** D207, HIGHWAY: the lane a tap falls in, and the lane tapped last (-1: none yet). */
  lastLane = -1;
  /** D217: the lane tapped last in each line (SUBJECT's two rows in a stretto). */
  private readonly laneBy = [-1, -1];
  laneOfX(x: number, w: number): number {
    return Math.max(0, Math.min(this.laneCount - 1, Math.floor((x / Math.max(1, w)) * this.laneCount)));
  }
  get laneCount(): number {
    return this.road ? 5 : this.scale ? SCALE_LANES : HOME_LANES;
  }
  /** The lanes under the fingers now (HIGHWAY), and how far down each finger is (px; for the two rows of pads). */
  get heldLanes(): number[] {
    return [...this.held.values()].map((h) => h.cell ?? this.laneOfX(h.x0, this.touchW));
  }
  get heldPads(): { lane: number; y: number }[] {
    return [...this.held.values()].map((h) => ({ lane: h.cell ?? this.laneOfX(h.x0, this.touchW), y: h.trail.at(-1)?.y ?? h.ay }));
  }
  private touchW = 1;



  down(id: number, c: Contact, ts: number) {
    if (this.pausedAt !== null) return;
    this.evTs = ts;
    if (this.held.has(id)) this.up(id, ts);
    // D290: the play area's width, for the report (was set only on the road: "screen 1 px").
    this.touchW = c.w;
    if (this.road && this.pedalTake(id, this.laneOfX(c.x, c.w))) return;
    this.finalStrike(id, ts);
    c = { ...c, side: this.thumbSide(c) };
    const d = this.dynamicAt(c);
    const h: Held = { across: c.x / Math.max(1, c.w), side: c.side, k: this.line ? this.rowTrack(c, ts) : this.hands && this.road ? this.touchTrack(this.laneOfX(c.x, c.w), ts) : this.trackOf(c.side), x0: c.x, ax: c.x, ay: c.y, note: -1, chord: [], sounds: [], midi: 0, cell: this.cellAt(c), d0: d, trail: [{ t: ts, y: c.y }], t0: ts, row: c.y >= c.h - PAD_SPLIT ? 1 : 0 };
    // D311: where across it landed (the attack); BLUETOOTH MODE's next notes of the voice take it too.
    h.land = this.landAt(c);
    // D1055 (MECH.bow): the thumb's bow from its landing (its place along its own bar, in px).
    if (bowedNow() && this.proto.layout === "bars") h.bow = new BowHand(this.evMs(), h.land * c.w * BAR, c.w * BAR);
    // D1061 (MECH.guitar): the thumb's pick and bend from its landing (strength across its bar).
    if (MECH.guitar && this.proto.layout === "bars" && guitarNow(voicing(this.tracks[h.k].voice, this.f.voices.length, true).patch)) h.guitar = new GuitarHand(this.evMs(), h.land, c.w * BAR);
    this.lastLand[h.k] = h.land;
    this.landNow[c.side] = h.land;
    // D425: the strike's strength, given (the demonstration) or read from the motion sensor just after the touchdown.
    h.strike = new StrikeSlot(c.strike !== undefined ? Math.max(0, Math.min(1, c.strike)) : this.strikes ? undefined : null);
    if (h.strike.value === undefined) {
      const slot = h.strike;
      this.strikes!.read(ts, (s) => slot.set(s));
    }
    this.held.set(id, h);
    this.strikeWith(id, h, ts, { c }, d);
    // HIGHWAY: where the hand is now.
    if (this.road) (this.lastLane = this.laneBy[h.k] = this.handLane(h.k, this.laneOfX(c.x, c.w))), (this.touchW = c.w);
  }

  /**
   * D318: the thumb a touch is. A touch belongs to the half of the screen it lands in (thumbs.ts), but in
   * a slur the thumbs meet: the next thumb lands on the bar (or past the middle) where the other still
   * holds. On LADDER with one voice, a touch landing on a half whose thumb is down while the other half
   * has none is the other thumb (two thumbs, not two touches of one): it is judged and remembered as it.
   */
  private thumbSide(c: Contact): Side {
    if (!MECH.thumbCross || this.proto.id !== "ladder" || this.tracks.length !== 1 || this.line || this.rollOf(c)) return c.side;
    const sides = [...this.held.values()].map((o) => o.side);
    return sides.length && sides.every((s) => s === c.side) ? (c.side === "left" ? "right" : "left") : c.side;
  }
  /** D318: a contact landing on a thumb still down (within SAME_THUMB_PX of where it is now): that thumb rolling, a second contact of its own. */
  private rollOf(c: Contact, but?: Held): boolean {
    for (const o of this.held.values()) {
      if (o === but) continue;
      const y = o.trail.at(-1)?.y ?? o.ay;
      if (Math.abs(y - c.y) <= MECH.sameThumbPx && Math.abs((o.across ?? 0) * c.w - c.x) <= MECH.sameThumbPx) return true;
    }
    return false;
  }

  /** A computer key or a MIDI key goes down. */
  keyDown(id: number, k: KeyPress, ts: number) {
    if (this.pausedAt !== null) return;
    this.evTs = ts;
    // The same key again without its release (lost while the window was away): let the first go.
    if (this.held.has(id)) this.up(id, ts);
    if (this.pedalTake(id, keyPlace(k.code ?? "")?.col ?? -1)) return;
    this.finalStrike(id, ts);
    const d = k.velocity ?? 0.6;
    const struck = k.code;
    const h: Held = { side: k.side ?? "left", k: this.hands ? this.laneTrack(keyPlace(k.code ?? "")?.col ?? 8) : this.trackOf(k.side ?? "left"), x0: 0, ax: 0, ay: 0, note: -1, chord: [], sounds: [], midi: 0, cell: k.midi, d0: d, trail: [] };
    // D311: a MIDI key's velocity is the piano's touch; elsewhere (and the computer's keys) the bar's middle.
    h.land = k.touch !== undefined && touchKind(preset().id) === "piano" ? Math.max(0, Math.min(1, k.touch)) : TOUCH_NEUTRAL;
    this.held.set(id, h);
    this.strikeWith(id, h, ts, { key: k }, d);
    // Where the hand is now: the next key is judged from it.
    if (struck) (this.lastKey = struck), (this.keyBy[h.k] = struck);
  }

  /** EASY's DIRECTION: the key struck last. */
  lastKey: string | null = null;
  /** D252: each hand's last key (both hands). */
  private readonly keyBy: (string | null)[] = [null, null];
  /**
   * A note the hand may take anywhere (an open bar across the road): D217, only the first, a new
   * contour's start (SUBJECT: an entry's first note, a stretto's first lower-row note), and a note
   * after a real rest: a beat at least (half a bar where a beat passes in under half a second). A long
   * note no longer frees the next (D187 freed it, and after any rest of a quarter beat: crossbars
   * everywhere); there the lanes recentre silently (`soft`).
   */
  isFree(i: number, k = 0): boolean {
    const t = this.tracks[k];
    const n = t.notes[i];
    if (!n || t.fresh?.has(n.on) || t.traces?.has(n.on)) return true;
    // D261: where each thumb plays only its own notes (Prelude 1's tops and bass), the gaps between
    // them are not rests: only a line's first note is free; the rest follow its contour lane by lane.
    if (this.arc?.strike && this.f.kind === "prelude") return t.notes.findIndex((x) => !x.ride) === i;
    return this.restBefore(i, k) >= this.restMinAt(this.tracks[k].notes[i]?.on ?? this.now);
  }
  /** D217: the rest before note i (from the end of whatever sounded last, the riding notes included), in ticks; Infinity for the first. */
  private restBefore(i: number, k: number): number {
    const notes = this.tracks[k].notes;
    const j = this.before(i, k);
    if (j < 0) return Infinity;
    let end = -Infinity;
    for (let q = i - 1; q >= 0 && notes[q].on >= notes[j].on; q--) if (notes[q].on < notes[i].on) end = Math.max(end, notes[q].on + notes[q].dur);
    return notes[i].on - end;
  }
  private restMinAt(tick: number): number {
    return this.beat / (this.tps * this.rate(tick)) < 0.5 ? Math.max(this.beat, this.f.barTicks / 2) : this.beat;
  }
  /**
   * D217: a note where the lanes may recentre without an open bar: after a long note (a beat or more)
   * or a short rest (a quarter beat): the planner may take any lane the right way there (any lane
   * further right for a rise, further left for a fall), which DIRECTION accepts as it is.
   */
  private soft(i: number, k: number): boolean {
    const j = this.before(i, k);
    if (j < 0) return false;
    // D261: no rests between a thumb's own notes there (see isFree): no recentring either.
    if (this.arc?.strike && this.f.kind === "prelude") return false;
    return this.tracks[k].notes[j].dur >= this.beat || this.restBefore(i, k) >= this.beat / 4;
  }
  /** What the box draws over each note in DIRECTION (none in TIMING). */
  get cues(): Arrow[] | undefined {
    const lvl = this.o.easy ?? "timing";
    if (this.proto.id !== "keys" || lvl === "timing" || this.scale) return undefined;
    return (this.cuesMemo ??= this.notes.map((_, i) => contourCue(this.moves[i], this.isFree(i), lvl === "leaps")));
  }
  private cuesMemo?: Arrow[];

  keyUp(id: number, ts: number) {
    this.up(id, ts);
  }

  /**
   * D318: a slur's second thumb landing early. D290 stops each note's window halfway to the note before
   * (at least 60 ms), and took a contact within DOUBLE_MS of a note just struck for that strike doubled:
   * so a second thumb rolling into a slur while the first still holds (the owner's II/18 report: MISS 79,
   * DOUBLE 30, STRAY 10 of 494, the slurred pairs' second notes) struck nothing, ignored or a stray, and
   * its note then went by missed. While the voice's note before is struck and still held by another thumb
   * (or just let go, within the legato window: a touch iOS took back), a contact that is not that thumb's
   * own (rollOf) can mean only the next note: it strikes it from SLUR_EARLY_SHARE of the way early (at most
   * SLUR_EARLY_MAX_MS); landed earlier, it waits, down, and strikes it then (slurWaits). Alone, or on a
   * note not yet struck, the windows are as they were.
   */
  private slurNext(id: number, h: Held, c: Contact, tk: number): { i: number; open: number } | null {
    const notes = this.tracks[h.k].notes;
    if (this.rollOf(c, h)) return null;
    // The note held by another thumb (the latest), or the one just let go within the legato window.
    let prev = -1;
    for (const [hid, o] of this.held) if (hid !== id && o.k === h.k && o.open && o.note > prev && notes[o.note]?.state === "hit") prev = o.note;
    const lo = this.lastOff;
    if (prev < 0 && lo && lo.k === h.k && notes[lo.i]?.state === "hit") {
      const q = notes[lo.i];
      if (this.msOf(lo.tick, tk) <= legatoGapMs(this.msOf(q.on, q.on + q.dur))) prev = lo.i;
    }
    if (prev < 0) return null;
    // Its next note, still to strike (an earlier one left behind is not this thumb's to take).
    const chord = chordOf(notes, prev);
    let next = Math.max(...chord) + 1;
    while (next < notes.length && notes[next].ride) next++;
    if (next >= notes.length || notes[next].state !== "pending" || !chord.includes(this.before(next, h.k)) || tk > notes[next].on) return null;
    const p = notes[prev];
    // Two thumbs down together are a chord pressed, not a slur.
    if (p.at !== undefined && this.msOf(Math.min(p.at, tk), Math.max(p.at, tk)) < MECH.slurRollMinMs) return null;
    // D329: RELATIVE, the share alone (no cap in ms).
    const share = MECH.slurEarlyShare * (notes[next].on - p.on);
    const reach = MECH.timing === "relative" ? share : Math.min(this.ticksOf(MECH.slurEarlyMaxMs, notes[next].on), share);
    return { i: next, open: notes[next].on - reach };
  }
  /** D318: thumbs waiting, down, for the note they landed early for (slurNext): each strikes it as its time comes. */
  private slurWaits() {
    for (const [id, h] of this.held) {
      const w = h.wait;
      if (!w) continue;
      const notes = this.tracks[h.k].notes;
      if (notes[w.i].state !== "pending") {
        h.wait = undefined;
        continue;
      }
      // D334: a prepared note never sounds by itself (only the other's lift or a press sounds it).
      if (w.prep) continue;
      // While the other thumb holds the note before, on the note's time (a touch of its own, landing in its
      // window first, takes it: the waiting one was no slur); once that thumb lets go, from the slur's early
      // window on (no silence between the two).
      // D329: WHEN THE OTHER THUMB LIFTS: let go before the note's own early window, it sounds as that opens.
      const holding = [...this.held.values()].some((o) => o !== h && o.k === h.k && !o.wait && o.sounds.length);
      const open = MECH.waitSounds === "lift" ? Math.min(w.open, w.lift) : w.open;
      if (this.now < (holding ? notes[w.i].on : open)) continue;
      this.strikeWaiting(id, h);
    }
  }
  /**
   * D329, WHEN THE OTHER THUMB LIFTS (MECH.waitSounds "lift"): the thumb holding the note before lets go
   * at tick `tk`; a thumb resting early on the next note sounds it now, from that note's own early window
   * on (as a fresh strike could take it), judged at this moment: the connection made by the release.
   */
  private liftSounds(h: Held, tk: number) {
    if (!h.sounds.length) return;
    for (const [wid, w] of this.held) {
      if (w === h || !w.wait || w.wait.prep || w.k !== h.k) continue;
      if ([...this.held.values()].some((o) => o !== w && o.k === w.k && !o.wait && o.sounds.length)) continue;
      if (this.tracks[w.k].notes[w.wait.i]?.state !== "pending" || tk < w.wait.lift) continue;
      this.strikeWaiting(wid, w, true, tk);
    }
  }
  /**
   * D318: a waiting thumb strikes its note now: on its time (`takeable`: a touch landing for it after all,
   * by its time and a little after, takes it over, slideTaken), or as the other thumb lands for what follows.
   */
  private strikeWaiting(id: number, h: Held, takeable = true, at = this.now) {
    const w = h.wait;
    if (!w) return;
    const notes = this.tracks[h.k].notes;
    h.wait = undefined;
    if (notes[w.i].state !== "pending") return;
    for (const j of chordOf(notes, w.i)) if (notes[j].state === "pending") Object.assign(notes[j], { state: "hit", at, via: "touch" });
    const v = this.verdict(w.i, { c: w.c }, h.k);
    if (!v.ok) this.diagNote(`WRONG(${v.why ?? "?"})`, h.k, this.now, w.c, w.i);
    const own = this.lastBySide[h.side];
    const trail = this.trailBySide[h.side]?.length ?? 0;
    const chain = this.chain;
    // The thumb that played the note before: its next touch is for what follows, never this note.
    const prevSide = this.lastTouch?.side;
    this.play(id, h, w.i, v, false, h.d0);
    // D329: its own takeover window (D318 read the double contact's), RELATIVE scaled by the note's time between notes.
    if (v.ok && takeable) this.slid = { kind: "wait", k: h.k, i: w.i, id, holder: h, tick: at, until: notes[w.i].on + this.ticksOf(this.relAt(MECH.waitTakeMs, h.k, w.i), notes[w.i].on), own, trail, chain, prevSide };
  }

  /**
   * D334, PREPARED (MECH.prepare; THE LAB's B+): the owner's hands play like a guitarist's hammer-on and
   * pull-off. As one thumb strikes note n, the other leaves n−1 and comes down on n+1, about a note early,
   * and rests there. B took that landing for a stray. Here, when no note's window holds it, a landing
   * while the other thumb holds the voice's note before (not that thumb rolling) and from MECH.prepShare
   * of the gap early (or from the other's strike) rests PREPARED on the next note: no sound, no strike.
   * Returns that note, or -1.
   */
  private prepareFor(id: number, h: Held, c: Contact, tk: number): number {
    const notes = this.tracks[h.k].notes;
    if (this.rollOf(c, h)) return -1;
    let prev = -1;
    for (const [hid, o] of this.held) if (hid !== id && o.k === h.k && o.open && !o.wait && o.note > prev && notes[o.note]?.state === "hit") prev = o.note;
    if (prev < 0) return -1;
    const chord = chordOf(notes, prev);
    let next = Math.max(...chord) + 1;
    while (next < notes.length && notes[next].ride) next++;
    if (next >= notes.length || notes[next].state !== "pending" || !chord.includes(this.before(next, h.k)) || tk > notes[next].on) return -1;
    // Another thumb already resting on it: this one is no preparation.
    for (const o of this.held.values()) if (o !== h && o.wait?.i === next && o.k === h.k) return -1;
    const p = notes[prev];
    if (p.at !== undefined && this.msOf(Math.min(p.at, tk), Math.max(p.at, tk)) < MECH.slurRollMinMs) return -1;
    // From prepShare of the way from the other thumb's strike (or the note before's onset, if earlier) to
    // the note: 1, from that strike, less a frame (the two thumbs in the same frame: the owner's 0–9 ms).
    const from = Math.min(p.on, p.at ?? p.on);
    const open = notes[next].on - MECH.prepShare * (notes[next].on - from) - this.ticksOf(PREP_FRAME_MS, notes[next].on, true);
    return tk >= open ? next : -1;
  }
  /** D334: how the prepared note now sounding was sounded ("pull-off", "press"); a landing while the other holds is a "hammer-on". */
  private gesture: "pull-off" | "press" | null = null;
  /**
   * D334, PULL-OFF: the thumb holding the note before lets go at tick `tk`: a thumb prepared on the next
   * note sounds it now, judged at this moment (from the note's own early window on; let go before that, it
   * stays prepared and silent). MECH.prepLate "lift": the note waits past its late window for this.
   */
  private prepLift(h: Held, tk: number): boolean {
    let sounded = false;
    if (h.overFrom) {
      const n = this.tracks[h.k].notes[h.overFrom.i];
      this.tap?.({ kind: "prep", what: "overlap", tick: tk, track: h.k, i: h.overFrom.i, midi: n?.midi ?? 0, side: h.side, ms: this.msOf(h.overFrom.tick, tk) });
      h.overFrom = undefined;
    }
    if (h.wait || h.note < 0) return false;
    for (const [wid, w] of this.held) {
      const p = w.wait;
      if (!p?.prep || w.k !== h.k) continue;
      const notes = this.tracks[w.k].notes;
      const b = this.before(p.i, w.k);
      if (b < 0 || !chordOf(notes, b).includes(h.note) || notes[p.i].state !== "pending") continue;
      const base = { tick: tk, track: w.k, i: p.i, midi: notes[p.i].midi, side: w.side };
      if (tk < p.lift) {
        this.tap?.({ kind: "prep", what: "early-lift", ...base, earlyMs: this.msOf(tk, p.lift) });
        continue;
      }
      // D364: lifted while the hold-over is armed: the appoggiatura resolves, the note sounding now, unjudged for time.
      const ho = p.prep.hold;
      if (ho && ho.at >= 0 && tk <= ho.until) {
        const n = notes[p.i];
        const short = this.msOf(ho.perfect, tk) < MECH.holdOverShortMs;
        const share = (tk - n.on) / n.dur;
        this.tap?.({ kind: "prep", what: "appoggiatura", ...base, grace: ho.grace, ms: this.msOf(n.on, tk), share, short });
        this.appo = { grace: ho.grace, short };
      } else this.tap?.({ kind: "prep", what: "pull-off", ...base });
      this.gesture = "pull-off";
      sounded = true;
      try {
        this.strikeWaiting(wid, w, false, tk);
      } finally {
        this.gesture = null;
        this.appo = null;
      }
    }
    return sounded;
  }
  /** D364: the appoggiatura sounding now by the lift (prepLift → play): the held note's MIDI, short or long. */
  private appo: { grace: number; short: boolean } | null = null;
  /**
   * D364: whether note i of track k may take the hold-over appoggiatura: where C. P. E. Bach's long
   * appoggiatura goes (Versuch I.2.2 §9; the ornament report's table): a single note on a strong beat,
   * a beat or more long, the note before (single) joined to it and a diatonic step away.
   */
  holdOverAt(k: number, i: number): boolean {
    const notes = this.tracks[k].notes;
    const n = notes[i];
    if (!n || n.ride || chordOf(notes, i).length > 1 || !strongBeat(this.f, n.on) || n.dur < this.beat) return false;
    const b = this.before(i, k);
    const p = notes[b];
    return !!p && chordOf(notes, b).length === 1 && p.on + p.dur === n.on && Math.abs(p.step - n.step) === 1 && p.midi !== n.midi;
  }
  /** D364: whether thumb h, lifting at tick tk, is holding the note before an armed hold-over (its lift the appoggiatura's resolution). */
  private holdingOver(h: Held, tk: number): boolean {
    if (h.note < 0 || h.wait) return false;
    for (const w of this.held.values()) {
      const ho = w.wait?.prep?.hold;
      if (!ho || ho.at < 0 || tk > ho.until || w.k !== h.k || this.tracks[w.k].notes[w.wait!.i]?.state !== "pending") continue;
      const b = this.before(w.wait!.i, w.k);
      if (b >= 0 && chordOf(this.tracks[w.k].notes, b).includes(h.note)) return true;
    }
    return false;
  }
  /** D364: whether a note ends on a fermata (the chorales' pauses, or the piece's last note). */
  private onFermata(n: LaneNote): boolean {
    return n.on + n.dur >= this.f.length || (this.f.fermatas ?? []).includes(n.on + n.dur);
  }
  /**
   * D364, THE HOLD-OVER ARMED: a thumb resting PREPARED on a note while the other still holds the note
   * before, once the note's PERFECT window has passed: where the note may take it (holdOverAt), the held
   * note goes on sounding over the beat as the appoggiatura (MECH.holdOverSound "struck": struck again
   * now), and the note is not missed while the lift may still come (MECH.holdOverShare of it, more on a
   * fermata). The owner's logs: 177 prepared rests, 0 lifted late (the report): never by accident.
   */
  private holdOvers() {
    if (!MECH.prepare || this.o.wait || this.proto.id !== "ladder") return;
    for (const w of this.held.values()) {
      const p = w.wait?.prep;
      if (!p || p.hold) continue;
      const notes = this.tracks[w.k].notes;
      const i = w.wait!.i;
      const n = notes[i];
      if (n?.state !== "pending") continue;
      const perfect = n.on + this.ticksOf(this.relAt(MECH.perfectMs, w.k, i), n.on);
      if (this.now < perfect) continue;
      const b = this.before(i, w.k);
      const holder = [...this.held.values()].find((o) => o !== w && o.k === w.k && !o.wait && o.sounds.length && b >= 0 && chordOf(notes, b).includes(o.note));
      if (!MECH.holdOver || !holder || !this.holdOverAt(w.k, i)) {
        p.hold = { at: -1, grace: 0, until: 0, perfect };
        continue;
      }
      const until = n.on + (this.onFermata(n) ? MECH.holdOverFermataShare : MECH.holdOverShare) * n.dur;
      p.hold = { at: this.now, grace: holder.midi, until, perfect };
      this.tap?.({ kind: "prep", what: "hold-over", tick: this.now, track: w.k, i, midi: n.midi, side: w.side, grace: holder.midi });
      // "struck": the grace struck again on the beat's window (a re-attack of the held note).
      if (MECH.holdOverSound === "struck" && holder.tone) {
        for (const sd of holder.sounds) sd.stop(this.chip.ctx.currentTime + 0.01);
        holder.sounds = [this.touchNote(holder.midi, this.chip.ctx.currentTime, HOLD_MAX, holder.tone.v, { ...holder.tone.play, legato: false })];
      }
    }
  }
  /**
   * D334, PRESS (MECH.prepPress, off: B+ rests on the hammer-on and the pull-off): the resting thumb
   * pressed, read as a small move down or inward (more than pressMovePx from where it settled,
   * pressSettleMs after landing). Not by the contact's size: the owner's SENSOR log (iOS 18.7, 146 taps)
   * shows it in steps of about 24 px, no softer or harder by it (AUC 0.56), and almost never changing
   * while a thumb rests still (8 size-only moves of 818). In the note's window it sounds now, the other
   * thumb still down (over-legato: both sound); before it, the press is spent (press once more).
   */
  private prepPress(id: number, h: Held, c: Contact, ts: number) {
    const w = h.wait;
    const p = w?.prep;
    if (!w || !p || !MECH.prepPress) return;
    const tk = this.tickOf(ts);
    if (this.msOf(p.tick, tk) <= MECH.pressSettleMs) return void Object.assign(p, { x0: c.x, y0: c.y });
    const notes = this.tracks[h.k].notes;
    if (notes[w.i].state !== "pending") return;
    const mid = c.w / 2;
    const moved = Math.max(c.y - p.y0, Math.abs(p.x0 - mid) - Math.abs(c.x - mid));
    if (moved <= MECH.pressMovePx) return;
    const base = { tick: tk, track: h.k, i: w.i, midi: notes[w.i].midi, side: h.side, px: moved };
    if (tk < w.lift) {
      this.tap?.({ kind: "prep", what: "early-press", ...base, earlyMs: this.msOf(tk, w.lift) });
      Object.assign(p, { x0: c.x, y0: c.y });
      return;
    }
    const b = this.before(w.i, h.k);
    const holder = [...this.held.values()].find((o) => o !== h && o.k === h.k && !o.wait && b >= 0 && chordOf(notes, b).includes(o.note) && o.sounds.length);
    this.tap?.({ kind: "prep", what: "press", ...base, holding: !!holder });
    if (holder) holder.overFrom = { tick: tk, i: w.i };
    this.gesture = "press";
    try {
      this.strikeWaiting(id, h, false, tk);
    } finally {
      this.gesture = null;
    }
  }

  private trillNext = false;
  private strikeWith(id: number, h: Held, ts: number, at: { c?: Contact; key?: KeyPress }, d: number) {
    this.trillNext = !!at.key?.trill;
    const notesK = this.tracks[h.k].notes;
    const tk = this.tickOf(ts);
    // A pitched key (PIANO, MIDI): the note of that pitch in the window first, else the nearest in time
    // (D184: a right key a little late took the next note, and both were lost).
    const key = at.key?.midi;
    // D318: the other thumb lands while one waits for its note: that note's moment has come (it is struck
    // first, and this touch is for what follows).
    if (at.c && this.proto.id === "ladder") for (const [wid, w] of this.held) if (w !== h && w.wait && !w.wait.prep && w.k === h.k && w.side !== h.side) this.strikeWaiting(wid, w, false);
    // D325b: a strong beat's or a dissonance's window leans late (an agogic delay), the next note's giving way.
    const wo = this.leanOpt(h.k);
    // D488: a landing far from the coming note's row, inside its early window after a rest, may be a slide-in's (it waits; struck from its landing if it does not slide).
    if (key === undefined && at.c && this.slideInStart(h, at.c, tk, true)) return;
    // D491: a note already due when the game was paused is judged from the pause point.
    const tj = this.overdueTick(h.k, tk);
    let i = key !== undefined ? strike(notesK, tj, wo, (j) => chordOf(notesK, j).some((x) => notesK[x].midi === key)) : -1;
    if (i < 0) i = strike(notesK, tj, wo);
    if (i < 0 && at.c && this.slideTaken(id, h, at.c, tk)) return;
    if (i < 0 && MECH.slurNext && this.proto.id === "ladder" && at.c) {
      const sl = this.slurNext(id, h, at.c, tk);
      if (sl && tk >= sl.open) {
        i = sl.i;
        for (const j of chordOf(notesK, i)) if (notesK[j].state === "pending") Object.assign(notesK[j], { state: "hit", at: tk });
      } else if (sl) {
        // Down early: it waits for its note; the thumb holding gives way already (no slide, no shake).
        h.wait = { i: sl.i, open: sl.open, lift: notesK[sl.i].on - windowOf(notesK, notesK[sl.i], wo).early, c: at.c };
        for (const [hid, o] of this.held) if (hid !== id && o.k === h.k) o.handed = true;
        this.diagCounts.WAIT = (this.diagCounts.WAIT ?? 0) + 1;
        this.tap?.({ kind: "wait", tick: tk, track: h.k, i: sl.i, side: h.side, earlyMs: Math.round(this.msOf(tk, this.tracks[h.k].notes[sl.i].on)) });
        return;
      }
    }
    if (i >= 0) for (const j of chordOf(notesK, i)) notesK[j].via ??= "touch";
    // D217: in a stretto, a note is right only in its row: the other row's note, struck here, is wrong.
    if (i < 0 && this.line && this.tracks.length > 1) {
      const o = 1 - h.k;
      const j = this.nearestPending(o, tk);
      if (j >= 0) {
        h.k = o;
        this.play(id, h, j, { ok: false, why: "hand" }, false, d);
        return;
      }
    }
    // D290: a second contact on a note just struck (a rolling thumb, a re-land): ignored, not a slip.
    // D329: MECH.doubleSameThumb: only the thumb that struck it (a rolling or re-landing contact is the same thumb's).
    if (i < 0 && this.proto.id === "ladder" && notesK.some((n) => n.state === "hit" && n.at !== undefined && Math.abs(this.msOf(Math.min(n.at, tk), Math.max(n.at, tk))) <= MECH.doubleMs && (!MECH.doubleSameThumb || this.struckBy.get(n) === h.side))) {
      this.diagCounts.DOUBLE = (this.diagCounts.DOUBLE ?? 0) + 1;
      this.tap?.({ kind: "double", tick: tk, track: h.k, side: h.side });
      return;
    }
    // D331: the next note, when this touch fell on the near side of the halfway line of one already struck
    // (not while the same thumb's earlier contact is still down: a roll).
    if (i < 0 && at.c && ![...this.held.values()].some((o) => o !== h && o.side === h.side && o.k === h.k)) {
      i = strikeNext(notesK, tk, wo, this.ticksOf(MECH.doubleMs, tk));
      if (i >= 0) for (const j of chordOf(notesK, i)) notesK[j].via ??= "touch";
    }
    // D334, PREPARED (B+): a landing B would call a stray, while the other thumb holds the note before,
    // rests on the next note, silent, until the other lifts (a pull-off) or (prepPress) it is pressed.
    if (i < 0 && MECH.prepare && this.proto.id === "ladder" && at.c) {
      const pi = this.prepareFor(id, h, at.c, tk);
      if (pi >= 0) {
        h.wait = { i: pi, open: Infinity, lift: notesK[pi].on - windowOf(notesK, notesK[pi], wo).early, c: at.c, prep: { tick: tk, x0: at.c.x, y0: at.c.y } };
        for (const [hid, o] of this.held) if (hid !== id && o.k === h.k) o.handed = true;
        this.diagCounts.PREPARED = (this.diagCounts.PREPARED ?? 0) + 1;
        this.tap?.({ kind: "prep", what: "rest", tick: tk, track: h.k, i: pi, midi: notesK[pi].midi, side: h.side, earlyMs: this.msOf(tk, notesK[pi].on) });
        return;
      }
    }
    // D488: in a rest, before the coming note's window and away from its row: a slide-in begins (silent, no stray).
    if (i < 0 && at.c && this.slideInStart(h, at.c, tk)) return;
    if (i < 0) {
      this.diagNote("STRAY", h.k, tk, at.c, -1);
      if (this.tap) this.tap({ kind: "stray", tick: tk, track: h.k, side: h.side, near: this.nearOf(h.k, tk) });
      this.grade = { text: "✕", at: performance.now(), side: h.side, why: "time" };
      // A strike on no note is a slip, and counts against the accuracy (mashing scores nothing).
      this.stray++;
      this.slip(STRAY_WORTH, STRAY_SPAN_S);
      // A keyboard: the key struck is heard all the same. Elsewhere a touch on no note is silent (D293: it
      // sounded the nearest note, soft and muffled: on a phone's speaker a hole in the voice, then a jolt).
      const key = at.key?.midi ?? (this.proto.id === "piano" ? h.cell : undefined);
      if (key !== undefined) {
        h.midi = key;
        h.sounds = [this.touchNote(key, this.chip.ctx.currentTime, HOLD_MAX, voicing(this.tracks[h.k].voice, this.f.voices.length, true), { ...dynamic(this.heard(d)), lead: true, envelope: this.proto.id === "piano" ? "piano" : "synth", touch: this.touchDynamics ? undefined : (h.land ?? TOUCH_NEUTRAL) })];
      }
      return;
    }
    this.ladderWhy = undefined;
    let v = this.verdict(i, at, h.k);
    if (!v.ok) this.diagNote(`WRONG(${v.why ?? "?"})`, h.k, tk, at.c, i);
    else if (v.lane === "relative") this.diagNote("DIRECTION", h.k, tk, at.c, i);
    this.play(id, h, i, v, false, d);
  }

  move(id: number, c: Contact, ts: number) {
    this.evTs = ts;
    const h = this.held.get(id);
    if (!h) return;
    // The thumb is the one that went down (D184: slides were all judged as the left's).
    c = { ...c, side: h.side };
    h.across = c.x / Math.max(1, c.w);
    // D321: a drag's length: from the last moment the thumb was still where it last played.
    if (h.still === undefined || (this.road ? Math.abs(c.x - h.ax) : Math.abs(c.y - h.ay)) < 3) (h.still = ts), MECH.glenn && ((h.gStillMs = this.evMs()), (h.gStillLegs = h.free?.note === h.note ? h.free.r.count : 0));
    h.dragMs = ts - h.still;
    h.trail.push({ t: ts, y: c.y });
    while (h.trail.length > 2 && ts - h.trail[0].t > 120) h.trail.shift();
    // D353: where it is and how fast it goes along the bar (the audio clock's ms: a replay's own).
    const ms = this.evMs();
    h.mv = h.mv ? { ms, y: c.y, v: Math.abs(c.y - h.mv.y) / Math.max(1, ms - h.mv.ms) } : { ms, y: c.y, v: 0 };
    h.lastY = c.y;
    // D486: its recent heights on the audio clock (the settle test).
    if (MECH.glenn) {
      (h.ys ??= []).push({ ms, y: c.y });
      while (h.ys.length > 2 && ms - h.ys[0].ms > 150) h.ys.shift();
    }
    // D286: a thumb that travelled while down (a slide, a line, a big shake) is no longer where it struck.
    const own = this.lastBySide[h.side];
    if (own && Math.abs(c.y - own.y) > 1.5 * this.ladderRow) own.moved = true;
    // Across the dynamic axis while it sounds: a swell or a diminuendo (the dynamics lesson).
    const d = this.dynamicAt(c);
    if (this.touchDynamics) for (const s of h.sounds) s.dyn?.(levelOf(d) / levelOf(h.d0));
    // D311: elsewhere the sustain the player's (touch-expr.ts): sideways from where it landed, by the
    // instrument (a swell, a vibrato, a wah, the tremolo's speed; a struck note nothing). In BLUETOOTH
    // MODE the note it scored (scheduled ahead) answers it.
    else if (MECH.expression && h.land !== undefined && this.proto.layout === "bars") {
      const sv = holdValue(this.landAt(c) - h.land);
      for (const s of h.sounds) s.shape?.(sv);
      if (h.armed?.state === "hit") for (const s of h.armed.own) s.shape?.(sv);
    }
    // D1055: the bow (MECH.bow): the thumb's motion along its own bar.
    if (h.bow && !h.passive && this.proto.layout === "bars") h.bow.move(this.evMs(), this.landAt(c) * c.w * BAR, this.bowSounds(h));
    // D1061, D1062: the guitar's hard pick and bend (MECH.guitar): the thumb across its own bar from its landing.
    if (h.guitar && !h.passive && this.proto.layout === "bars") h.guitar.move(this.evMs(), this.landAt(c), this.bowSounds(h));
    const t = this.tickOf(ts);
    // D318: down early for its note: where it is now judges it; it slides nowhere meanwhile.
    if (h.wait) {
      h.wait.c = c;
      // D334: a prepared thumb pressed (MECH.prepPress) sounds its note. D353: its shake read (the
      // contour reader on the resting thumb), it is shaking, not pressing: PRESS disabled for it.
      const p = h.wait.prep;
      if (p) {
        if (MECH.ornGestures && this.proto.platform === "mobile") (p.read ??= new ShakeReader({ x: p.x0, y: p.y0, t: ms }, this.shakeTh())).feed(c.x, c.y, ms);
        if (!p.read?.kind) this.prepPress(id, h, c, ts);
      }
      return;
    }
    if (h.passive) return;
    // D488: a slide-in on its way to its note.
    if (h.slideIn) return this.slideInMove(id, h, c, t);
    // D278: a note with an ornament to play: the thumb's moves are its notes, not a slide.
    // D319: and while its trill goes on (each leg keeps it going), after the shake was judged.
    if (h.orn && h.open && (!h.orn.done || (h.trill && t <= h.orn.by))) return this.ornamentShake(h, c, t);
    // D376 (MECH.glenn): Glenn's slide (glennSlide). D378: the shake read all the same (D376's "no ornament
    // once a slide in its phase has gone half a row" starved the reader: the owner's legs are 2–7 rows).
    const gl = MECH.glenn && this.proto.id === "ladder" && this.rows ? this.glennLead(h, ms) : null;
    // D486: just after a slide sounded, the thumb's follow-through (an overshoot settling on the note) is no
    // shake: the reader starts afresh from where it is once that is over.
    if (MECH.glenn && this.proto.id === "ladder" && this.rows) {
      if (h.slFollow !== undefined && ms < h.slFollow) {
        if (h.note >= 0) h.free = { r: new ShakeReader({ x: c.x, y: c.y, t: ms }, this.shakeTh()), note: h.note, legs: 0 };
        return this.glennSlide(id, h, c, t, ms, gl);
      }
    }
    // D314: any other held note: a shake along the bar is a free ornament (and, once begun, no slide).
    if (this.freeShake(h, c, t)) return void (this.slideTrack(h, null), this.couleTrack(h, null), this.harpTrack(h, null), (h.slidePend = undefined), (h.gNear = undefined), (h.gWait = undefined));
    if (MECH.glenn && this.proto.id === "ladder" && this.rows) return void (this.slideTrack(h, gl && c.y), this.couleTrack(h, gl && c.y), this.harpTrack(h, gl && c.y), this.glennSlide(id, h, c, t, ms, gl));
    if (this.proto.id === "ladder" && this.rows) {
      // D208: a slide plays on only after a deliberate travel: a thumb's contact point wanders as it rolls
      // and lifts, and that wander took the next note from the other thumb. D289: the travel is the
      // notes' own, not a fixed row and a half (27 px, where a step is drawn 8 px apart: no slide could
      // follow the notes): at least SLIDE_MIN_PX, and the thumb at the next note's drawn height (within
      // half a judging row), on the way to it.
      // D353: a slide waiting to be confirmed: dropped if the thumb turns back by the reach (a shake's leg), else tried.
      const pend = h.slidePend;
      if (pend) {
        pend.ext = pend.dir === 1 ? Math.min(pend.ext, c.y) : Math.max(pend.ext, c.y);
        if (Math.abs(c.y - pend.ext) < this.shakeTh().reach) return this.trySlide(id, h, ms);
        h.slidePend = undefined;
      }
      if (!MECH.slides || h.handed || Math.abs(c.y - h.ay) < MECH.slideMinPx) return;
      const nextN = this.tracks[h.k].notes.find((n) => n.state === "pending" && !n.ride);
      if (!nextN) return;
      const target = this.drawnY(nextN);
      const want = slideWay(h.ay, target);
      if ((c.y < h.ay ? 1 : -1) !== want || want * (c.y - target) > MECH.slideReachRows * this.ladderRow) return;
      // D271: one way only (the owner: "to avoid players being able to complete levels by dragging"):
      // a slide back the other way plays nothing; the thumb lifts and strikes again.
      const dir = c.y < h.ay ? 1 : -1;
      if (h.slideDir && dir !== h.slideDir) return;
      // D353: where a shake could be under way, the slide waits to be confirmed (judged as it reached the note).
      if (this.slideGuarded()) {
        h.slidePend = { c, t, ms, ext: c.y, dir };
        return this.trySlide(id, h, ms);
      }
      if (this.slideTo(id, h, c, t)) h.slideDir = dir;
    } else if (this.road && h.trace?.queue.length) {
      // D262: tracing: each part of a lane travelled sounds the line's next note, when it is near (no earlier
      // than half a sixteenth before it is written); no slides meanwhile.
      if (Math.abs(c.x - h.trace.x) < (c.w / this.laneCount) * SWEEP_STEP) return;
      const nx = h.trace.queue[0];
      if (this.now < nx.on - this.f.tpq / 8) return;
      h.trace.x = c.x;
      h.trace.slid++;
      this.traceNext(h.trace);
    } else if (this.road && h.sweep?.queue.length) {
      // D258: sweeping: each part of a lane travelled (either way: a chord in an edge lane has room only
      // one way) sounds the chord's next note, still upward; no slides meanwhile.
      if (Math.abs(c.x - h.sweep.x) < (c.w / this.laneCount) * SWEEP_STEP) return;
      h.sweep.x = c.x;
      h.sweep.slid++;
      this.sweepNext(h);
      if (!h.sweep.queue.length) {
        // The thumb's lane now its own: a slide from here needs a lane's travel of its own.
        h.cell = this.laneOfX(c.x, c.w);
        h.ax = c.x;
      }
    } else if (this.road) {
      // D208: a held thumb slid into another lane plays the next note there, joined (legato): only
      // once it has crossed most of a lane's width, so a rolling thumb does not slide by itself.
      const lane = this.laneOfX(c.x, c.w);
      if (h.handed || lane === h.cell || Math.abs(c.x - h.ax) < (c.w / this.laneCount) * 0.75) return;
      // D253: with both hands the lanes are narrow and a held thumb holds: a slide stays in its own hand's
      // lanes and needs a whole lane's travel (a held left thumb drifting took the next bass note early).
      if (this.hands && (this.laneTrack(lane) !== h.k || Math.abs(c.x - h.ax) < c.w / this.laneCount)) return;
      // D271: one way only, as LADDER's.
      const dir = c.x > h.ax ? 1 : -1;
      if (h.slideDir && dir !== h.slideDir) return;
      h.cell = lane;
      h.ax = c.x;
      if (this.slideTo(id, h, c, t)) (this.lastLane = this.laneBy[h.k] = lane), (h.slideDir = dir);
    } else if (this.proto.id === "piano") {
      // Only the thumb's own travel counts.
      const unit = c.w / this.kb.whites / 2;
      if (Math.abs(c.x - h.ax) < unit * 0.6) return;
      const cell = this.cellAt(c);
      if (cell === h.cell) return;
      h.cell = cell;
      h.ax = c.x;
      this.slideTo(id, h, c, t);
    }
  }

  /**
   * D278: a thumb shaken on an ornamented note. D353: read by the contour reader (free-ornament.ts
   * ShakeReader, its thresholds by the tempo): the sign decides what sounds, the thumb only has to make a
   * quick contour along the bar, either way first (D289). Its notes begin once a quick leg has turned back
   * (D319: a trill at the gesture's first leg), realised from then to the note's end (ornament-play.ts
   * freeOrnamentParts: a trill from the note above, going on while the legs keep coming, settling or
   * closing with the Nachschlag by MECH.trillEnding); done with `need` legs before the note's end: TRILL ✓
   * (MORDENT, TURN), counted but unscored (D338). Not done: the plain note, nothing lost. The thumb's moves
   * stay the ornament's to the note's written end (no slide meanwhile). BLUETOOTH MODE: the note sounds
   * from the schedule (arm), the whole default trill whatever the shaking.
   */
  private ornamentShake(h: Held, c: Contact, t: number) {
    const o = h.orn!;
    if (t > o.by) return void (o.done = true);
    o.read.feed(c.x, c.y, this.evMs());
    this.ornamentLegs(h, t);
  }
  /** D278/D353: the written ornament's legs read so far: its notes begun, a trill kept going, done at `need`. */
  private ornamentLegs(h: Held, t: number, lift = false) {
    const o = h.orn!;
    const r = o.read;
    const more = r.count > o.moves;
    o.moves = r.count;
    const n = this.tracks[h.k].notes[h.note];
    if (!n) return;
    // Begun once a quick leg has turned back, or one quick leg has stopped after a clear travel (D289's
    // 0.4 of a row: a settling roll of a few px is not the ornament begun).
    if (!lift && !o.sounded && (r.turns > 0 || r.count >= 2 || (r.count >= 1 && r.lastAmp >= Math.max(6, 0.4 * this.ladderRow)))) {
      o.sounded = true;
      h.ornRead = true;
      if (o.kind === "trill") {
        const nachschlag = !o.signs.includes("R") && nachschlagAt(this.f, n.on, o.main, n.dur, this.bpmAt(n.on));
        const parts = freeOrnamentParts(this.f, "trill", n.on, o.main, t, o.by, this.bpmAt(n.on), o.signs, { nachschlag });
        if (parts.length) this.startTrill(h, parts, t, o.main, o.v, o.play, this.perform(h, "trill", false), nachschlag);
      } else {
        const kind: FreeKind = o.kind === "mordent" ? "mordent" : o.kind === "turn" ? "turn" : "short";
        const parts = freeOrnamentParts(this.f, kind, n.on, o.main, t, o.by, this.bpmAt(n.on), o.signs, { prevMidi: o.prevMidi });
        if (parts.length) this.soundParts(h, parts, t, o.v, o.play, this.perform(h, kind, false));
      }
    } else if (more && o.kind === "trill" && h.trill) this.trillOn(h, t);
    if (!o.done && (o.sounded || lift) && o.moves >= o.need) {
      o.done = true;
      this.shakes.hit++;
      // D338: a written ornament earns nothing (nor costs): counted, shown, as a free one.
      this.flash = { text: `${o.word} ✓`, at: performance.now(), good: true, kind: "legato" };
      this.tap?.({ kind: "shake", tick: t, track: h.k, i: h.note, side: h.side, ornament: o.word, free: false });
    }
  }
  /** D353: the time of the event being handled (ms on the audio clock: a replay's own). */
  private evMs(): number {
    return (this.evTs !== null ? this.chip.heard() - (this.wall() - this.evTs) / 1000 : this.chip.heard()) * 1000;
  }
  /** D353: the contour reader's thresholds at the tempo played (the beat of the metre, MECH's ORNAMENTS). */
  private shakeTh(): ShakeThresholds {
    return shakeThresholds(this.beat / (this.tps * this.rate(this.now)), this.ladderRow);
  }
  /**
   * D314, FREE ORNAMENTS: on LADDER a held note struck right, alone, still due and without a written
   * ornament takes the player's own when the thumb mirrors one (D353's contour reader: two quick legs down
   * first a mordent; up first a Pralltriller, a Schneller or Bach's short Trillo, named by the music;
   * three legs or more a trill, from the note above, or a turn where the note has no room for it; a late
   * two-leg shake on a long note, the turn after the note). Its notes sound from now to the note's
   * written end, realised at the tempo (ornament-play.ts freeOrnamentParts); the note's judging is
   * untouched, nothing is earned: a small sign rises from the note. Not read on a run's notes (but its
   * last), on a note riders follow, on a chord, a sweep or a traced line, or on a note too short for a
   * gesture and its ornament. Not in BLUETOOTH MODE (the note sounds from the schedule) nor on a
   * computer's keys. True while a shake owns the thumb (no slide meanwhile).
   */
  private freeShake(h: Held, c: Contact, t: number): boolean {
    if (!this.freeReadable(h)) return false;
    const i = h.note;
    const n = this.tracks[h.k].notes[i];
    if (!h.free || h.free.note !== i) h.free = { r: new ShakeReader({ x: h.ax, y: h.ay, t: h.strikeMs ?? this.evMs() }, this.shakeTh()), note: i, legs: 0 };
    if (t >= n.on + n.dur) return !!h.free.r.kind;
    this.freeGesture(h, h.free.r.feed(c.x, c.y, this.evMs()), t);
    return !!h.free.r.kind;
  }
  /** D314/D353: a held note a free ornament may be read on (see freeShake). */
  private freeReadable(h: Held): boolean {
    if (!MECH.ornGestures || !MECH.freeOrnaments || this.proto.id !== "ladder" || this.proto.platform !== "mobile" || !this.rows) return false;
    // D369: none in THE MANUAL's practice room but Part V's (Options.quiet without `ornaments`). The owner:
    // "Why is TUTORIAL predicting my notes and playing them even if i don't? … one, sometimes even two
    // notes": at the lessons' slow tempi nearly every note is long enough for one, and a thumb's settling
    // roll of a few px (6 px, 70 ms each way) read as a mordent on every note (I.1's drill 16 of 16, I.4's
    // 19 of 19): two notes he never played. At the game's tempi the same roll on its shorter notes reads
    // far less; the lessons now sound only what is struck.
    if (this.o.quiet && !this.o.quiet.ornaments) return false;
    const i = h.note;
    const notes = this.tracks[h.k].notes;
    const n = notes[i];
    if (!n || !h.open || h.orn || h.passive || h.chord.length !== 1 || h.sweep || h.trace || !h.tone || n.state !== "hit" || n.ride) return false;
    // D369: handed over only to a thumb that sounds: one resting PREPARED on the next note (the owner's
    // habit: it lands about a note early) leaves the held note his to ornament (V.4: "i couldn't perform
    // any ornaments": every held note was handed by the time the shake began).
    if (h.handed && [...this.held.values()].some((o) => o !== h && o.k === h.k && !o.wait && o.sounds.length)) return false;
    // D353: no reading on a run's notes (its last may be long), nor on a note riders follow (D191: they sound after it).
    const run = this.runsOf(h.k).member.get(i);
    if (run && run.last !== i) return false;
    let j = i + 1;
    while (j < notes.length && notes[j].on === n.on) j++;
    if (notes[j]?.ride) return false;
    // Room for the quickest two-leg gesture and a mordent's two notes (I.2.1 §19: the more notes, the longer the note).
    const bpmHere = this.bpmAt(n.on);
    const unitMs = (60000 / bpmHere) * ornamentUnit(bpmHere / 2);
    return this.msOf(n.on, n.on + n.dur) >= 2 * FREE_LEG_MIN_MS + 2 * unitMs;
  }
  /** D353: what the free reader read: a two-leg form named (or the turn after the note), a trill; a further leg keeps a trill going. */
  private freeGesture(h: Held, g: Gesture | null, t: number) {
    const fr = h.free!;
    const r = fr.r;
    const more = r.count > fr.legs;
    fr.legs = r.count;
    const n = this.tracks[h.k].notes[h.note];
    if (g === "trill") return this.freeOrnament(h, "trill", t);
    if (g && r.form) {
      let kind = twoLegKind(this.f, n.on, n.midi, n.dur, r.form);
      let after = false;
      if (g === "late") {
        // Late in a long note (a beat or more, long enough), not before a falling second: the turn after the note (I.2.4 §§21–22).
        const noteMs = this.msOf(n.on, n.on + n.dur);
        const into = (r.formAt - (h.strikeMs ?? r.start.t)) / Math.max(1, noteMs);
        if (n.dur >= this.beat && noteMs >= MECH.turnAfterMinMs && into >= MECH.turnAfterShare && !fallingSecondAfter(this.f, n.on, n.midi)) (kind = "turn"), (after = true);
      }
      return this.freeOrnament(h, kind, t, after);
    }
    if (more && r.kind === "trill") this.trillOn(h, t);
  }
  private freeOrnament(h: Held, asked: FreeKind, t: number, after = false) {
    const notes = this.tracks[h.k].notes;
    const n = notes[h.note];
    const end = n.on + n.dur;
    let kind = asked;
    let nachschlag = false;
    if (kind === "trill") {
      // D353: no room for four trill notes and the Nachschlag: the turn, "when time is short" (I.2.4 §9).
      if (end - t < 6 * trillUnit(60 / this.bpmAt(n.on), MECH.trillPerSecond) * this.f.tpq) kind = "turn";
      else nachschlag = nachschlagAt(this.f, n.on, n.midi, n.dur, this.bpmAt(n.on));
    }
    const parts = freeOrnamentParts(this.f, kind, n.on, n.midi, t, end, this.bpmAt(n.on), undefined, { nachschlag });
    if (!parts.length) return;
    const tone = h.tone!;
    h.ornRead = true;
    const rec = this.perform(h, kind, true);
    // D319: a free trill as a written one: on while the thumb shakes, settling when it stops.
    if (kind === "trill") this.startTrill(h, parts, t, n.midi, tone.v, tone.play, rec, nachschlag);
    else this.soundParts(h, parts, t, tone.v, tone.play, rec, kind === "schneller");
    if (kind === "trill") this.freeOrns.trills++;
    else if (kind === "mordent") this.freeOrns.mordents++;
    else if (kind === "turn") this.freeOrns.turns++;
    else this.freeOrns.shorts++;
    // A flourish only: the sign rising from the note, faint gold (no points, no streak, no flash over the verdict).
    this.pops.push({ tick: n.on, step: n.step, text: kind === "mordent" ? "~|" : kind === "trill" ? "TR" : kind === "turn" ? "S" : "~", at: performance.now(), gold: true, ink: FREE_INK });
    this.tap?.({ kind: "shake", tick: t, track: h.k, i: h.note, side: h.side, ornament: after ? "turn after the note" : kind, free: true });
  }
  /** D353: an ornament's notes from `t` (the last held), its main note's sound giving way; drawn as they sound (the overlay). */
  private soundParts(h: Held, parts: [number, number, number][], t: number, v: ReturnType<typeof voicing>, play: Play, rec: Performed, detachLast = false) {
    const now = this.chip.ctx.currentTime;
    if (h.trill) h.trill.settled = true;
    play = ornamentPlay(v, play);
    // D1040 draft: the shake's own voice (shake-voice.ts): one note carrying the ornament's pitches (a slur), or each its own attack.
    const sv = shakeVoice(preset().id, v.patch);
    const carrier = sv?.kind === "slur" ? h.sounds.find((x) => x.glide) : undefined;
    if (sv?.kind === "slur" && carrier) {
      for (const sd of h.sounds) if (sd !== carrier) sd.stop(now + 0.02);
      for (const [pon, , pm] of parts) carrier.glide!(pm, sv.tau, now + Math.max(0, this.timeAt(pon) - this.timeAt(t)));
      h.sounds = [carrier];
      rec.parts.push(...parts);
      return;
    }
    for (const sd of h.sounds) sd.stop(now + 0.02);
    h.sounds = parts.map(([pon, pdur, pm], k) => {
      const at = now + Math.max(0, this.timeAt(pon) - this.timeAt(t));
      const last = k === parts.length - 1;
      // The Schneller's last note detached (I.2.8 §3: "never tied and never slurred").
      const hammer = sv?.kind === "hammer" && k > 0 ? { level: (play.level ?? 1) * sv.level, lp: Math.min(play.lp ?? Infinity, sv.lp) } : {};
      return this.touchNote(pm, at, last ? HOLD_MAX : Math.max(0.03, this.timeAt(pon + pdur) - this.timeAt(pon)), v, { ...play, ...hammer, legato: !(last && detachLast) });
    });
    rec.parts.push(...parts);
  }
  /** D353: the performed ornament of the player's note (the overlay, the score sheet's count), anew. */
  private perform(h: Held, kind: FreeKind, free: boolean): Performed {
    const n = this.tracks[h.k].notes[h.note];
    const rec: Performed = { kind, free, band: false, voice: this.voiceOf(h.k, h.note), step: n.step, midi: n.midi, on: n.on, end: n.on + n.dur, parts: [] };
    this.performed.set(`${h.k}:${h.note}`, rec);
    return rec;
  }
  /**
   * D319, THE PLAYER'S TRILL: started by the first leg (written, D278) or the third (free, D314), its
   * notes the realisation's from then to the note's end (from the note above, at the trill's speed:
   * MECH.trillPerSecond on the beat's grid), sounded a moment ahead as they come (trillStep), so that
   * it can stop: with MECH.trillFollowsShake, when no leg has come for MECH.trillStopMs the trill
   * settles on the main note, held (D353: with the Nachschlag where MECH.trillEnding's rule gives it one);
   * shaken through the whole note, it lasts the whole note.
   */
  private startTrill(h: Held, parts: [number, number, number][], t: number, main: number, v: ReturnType<typeof voicing>, play: Play, rec?: Performed, nachschlag = false) {
    const now = this.chip.ctx.currentTime;
    // D385: on the piano a pianist's trill (piano-trill.ts); begun after the landing struck its upper note
    // (upperStruck), it goes on from the main note, and the upper note rings into it (no dry cut).
    const ptr = this.pianoTrillOf(parts, main, h.upperStruck || this.whole ? "main" : "upper", nachschlag);
    // D1040 draft: the shake's own voice (shake-voice.ts): a slur keeps the sounding note and moves its pitch.
    const sv = ptr ? null : shakeVoice(preset().id, v.patch);
    const carrier = sv?.kind === "slur" ? h.sounds.find((x) => x.glide) : undefined;
    for (const sd of h.sounds) if (sd !== carrier) sd.stop(now + (ptr ? PIANO_TRILL.overlap : 0.02));
    h.sounds = carrier ? [carrier] : [];
    h.upperStruck = false;
    h.trill = { parts: ptr?.parts ?? parts, next: 0, last: t, main, v, play: ornamentPlay(v, play), settled: false, live: carrier ? [{ sd: carrier, end: Infinity }] : [], nachschlag, rec, ...(ptr ? { piano: ptr } : {}), ...(carrier && sv?.kind === "slur" ? { carrier, tau: sv.tau } : {}), ...(sv?.kind === "hammer" ? { hammer: { level: sv.level, lp: sv.lp } } : {}) };
    this.trillStep(h, t);
  }
  /** D385: a trill's realisation as a pianist plays it, on the piano only (undefined elsewhere, or no room). */
  private pianoTrillOf(parts: [number, number, number][], main: number, start: "upper" | "main", nachschlag?: boolean): PianoTrill | undefined {
    if (styleOf(preset().id) !== "piano" || parts.length < 4) return undefined;
    const tpsHere = this.tps * this.rate(parts[0][0]);
    return pianoTrill(parts, main, tpsHere, { start, nachschlag: nachschlag ?? parts.some((x) => x[2] < main), character: trillCharacter(this.beat / tpsHere) });
  }
  /** D385: a trill note's Play on the piano: its dB, the dampers half-seated, the other recording for its pitch. */
  private trillPlay(r: NonNullable<Held["trill"]>, i: number, play: Play): Play {
    const p = r.piano;
    if (!p || i >= p.db.length) return play;
    return { ...play, level: (play.level ?? 1) * 10 ** (p.db[i] / 20), dampMul: PIANO_TRILL.dampMul, altSample: p.partner[i] };
  }
  /** D1040 draft: a hammered trill note's Play (shake-voice.ts "hammer"): softer and darker than the pluck. */
  private hammerPlay(r: NonNullable<Held["trill"]>): Partial<Play> {
    return r.hammer ? { level: (r.play.level ?? 1) * r.hammer.level, lp: Math.min(r.play.lp ?? Infinity, r.hammer.lp) } : {};
  }
  /** D319: a leg of the shake: the trill goes on. */
  private trillOn(h: Held, t: number) {
    if (h.trill && !h.trill.settled) h.trill.last = Math.max(h.trill.last, t);
  }
  /** D319: each frame, the trills under way: their next notes sounded, or settled once the shaking stopped. */
  private trills() {
    for (const h of this.held.values()) if (h.trill && !h.trill.settled) this.trillStep(h, this.now);
  }
  private trillStep(h: Held, now: number) {
    const r = h.trill!;
    if (h.passive) return void (r.settled = true);
    const t0 = this.chip.ctx.currentTime;
    const audioAt = (tick: number) => t0 + Math.max(0, this.timeAt(tick) - this.timeAt(now));
    const keep = (sd: Sounding, end: number) => {
      r.live = r.live.filter((x) => x.end > t0);
      r.live.push({ sd, end });
      h.sounds = r.live.map((x) => x.sd);
    };
    // Settled when the shaking stopped (or the note was judged ended under the thumb).
    if (r.next < r.parts.length && (!h.open || (MECH.trillFollowsShake && now - r.last > this.ticksOf(MECH.trillStopMs, now)))) {
      // The shaking stopped: the main note, held, from the end of the trill's note now sounding.
      const prev = r.parts[r.next - 1];
      let from = prev ? Math.max(now, prev[0] + prev[1]) : now;
      const last = r.parts[r.parts.length - 1];
      const end = last[0] + last[1];
      this.tap?.({ kind: "shake", tick: now, track: h.k, i: h.note, side: h.side, ornament: `settled: ${r.next} trill notes`, free: !h.orn });
      // D353: C. P. E. Bach's Nachschlag where the rule gives it: (the main note,) the step below, then the main note.
      const lower = r.parts.find((p) => p[2] < r.main)?.[2];
      if (r.nachschlag && prev && lower !== undefined && h.open) {
        const g = r.parts[0][1];
        for (const pm of prev[2] > r.main ? [r.main, lower] : [lower]) {
          if (from + g >= end) break;
          const at = audioAt(from);
          const len = Math.max(0.03, this.timeAt(from + g) - this.timeAt(from));
          const ov = r.piano ? PIANO_TRILL.overlap : 0;
          if (r.carrier) {
            r.carrier.glide!(pm, r.tau, at);
            r.rec?.parts.push([from, g, pm]);
            from += g;
            continue;
          }
          keep(this.touchNote(pm, at, len + ov, r.v, r.piano ? { ...r.play, legato: true, dampMul: PIANO_TRILL.dampMul, level: (r.play.level ?? 1) * 10 ** (PIANO_TRILL.auxDb / 20) } : { ...r.play, legato: true }), at + len + ov);
          r.rec?.parts.push([from, g, pm]);
          from += g;
        }
      }
      const at = audioAt(from);
      if (r.carrier) r.carrier.glide!(r.main, r.tau, at);
      else keep(this.touchNote(r.main, at, HOLD_MAX, r.v, { ...r.play, ...this.hammerPlay(r), legato: true }), at + HOLD_MAX);
      r.rec?.parts.push([from, Math.max(1, end - from), r.main]);
      r.next = r.parts.length;
      r.settled = true;
      return;
    }
    const ahead = now + this.secT(TRILL_AHEAD_S, now);
    while (r.next < r.parts.length && r.parts[r.next][0] <= ahead) {
      const [pon, pdur, pm] = r.parts[r.next];
      const last = r.next === r.parts.length - 1;
      const at = audioAt(pon);
      const len = (last ? HOLD_MAX : Math.max(0.03, this.timeAt(pon + pdur) - this.timeAt(pon))) + (r.piano?.over[r.next] ?? 0);
      if (r.carrier) r.carrier.glide!(pm, r.tau, at);
      else keep(this.touchNote(pm, at, len, r.v, this.trillPlay(r, r.next, { ...r.play, ...(r.next > 0 ? this.hammerPlay(r) : {}), legato: true })), at + len);
      r.rec?.parts.push([pon, pdur, pm]);
      r.next++;
    }
    if (r.next >= r.parts.length) r.settled = true;
  }
  /**
   * D353: each frame, the shakes read on the game's clock (touches stop coming when a thumb is still: a
   * leg that stopped ends at rest), and the slides waiting to be confirmed.
   */
  private shakeFrames() {
    const ms = this.chip.heard() * 1000;
    for (const [id, h] of this.held) {
      if (h.orn && h.open && (!h.orn.done || (h.trill && this.now <= h.orn.by))) {
        if (this.now <= h.orn.by) (h.orn.read.tick(ms), this.ornamentLegs(h, this.now));
      } else if (h.free && h.free.note === h.note && this.freeReadable(h)) {
        const n = this.tracks[h.k].notes[h.note];
        if (this.now < n.on + n.dur) this.freeGesture(h, h.free.r.tick(ms), this.now);
      }
      if (h.wait?.prep?.read) h.wait.prep.read.tick(ms);
      if (h.slidePend) this.trySlide(id, h, ms);
    }
    if (MECH.glenn) (this.glennFrames(ms), this.couleFrames(), this.harpFrames());
  }
  /** D353: slides wait for confirmation where a shake is read (LADDER on a phone, the gestures on, not BLUETOOTH MODE). */
  private slideGuarded(): boolean {
    return MECH.slideConfirmMs > 0 && MECH.ornGestures && this.proto.platform === "mobile";
  }
  /**
   * D353, THE SLIDE GUARD: a slide that reached its note fires only once the thumb has not turned back
   * for MECH.slideConfirmMs and no leg is under way faster than reach / Lm (a large shake's first leg can
   * reach the next note's height: it is not a slide). Judged at the moment and place it reached the note.
   */
  private trySlide(id: number, h: Held, ms: number) {
    const p = h.slidePend;
    if (!p) return;
    if (h.passive || h.handed || !this.held.has(id)) return void (h.slidePend = undefined);
    if (h.free?.r.kind) return void (h.slidePend = undefined);
    if (ms - p.ms < (MECH.glenn ? GLENN.slideConfirmMs : MECH.slideConfirmMs)) return;
    const th = this.shakeTh();
    // D486 (MECH.glenn): settled by its net movement (the sensor's jitter read as speed held a resting thumb's slide back forever).
    if (MECH.glenn ? !this.settled(h, ms) : h.mv && ms - h.mv.ms < 50 && h.mv.v > th.reach / th.Lm) return;
    if (MECH.glenn && this.rows && this.proto.id === "ladder") {
      const gl = this.glennLead(h, ms);
      h.slidePend = undefined;
      if (gl) this.glennFire(id, h, p.c, Math.max(p.t, this.tickAt(ms / 1000)), p.dir, gl);
      return;
    }
    h.slidePend = undefined;
    // D376 (MECH.glenn): judged where it sounds (the confirmation's moment), not where it reached the note.
    if (this.slideTo(id, h, p.c, MECH.glenn ? Math.max(p.t, this.tickAt(ms / 1000)) : p.t)) h.slideDir = p.dir;
  }
  /** D376 (MECH.glenn): over-legato's ringing notes (glenn.ts RingList). */
  private readonly rings = new RingList();
  /** D486: why the last slide failed, shown at the thumb (paint-proto.ts slideCue): its words, when, which bar, at what height. */
  slideCue: { text: string; why: SlideMiss; at: number; side: Side; y: number } | null = null;
  /** D486: the failed slides by why (the tests, the lab). */
  readonly slideMisses: Partial<Record<SlideMiss, number>> = {};
  /** D486: thumbs lifted on the way to a slide's note (or waiting on it): told at the note's miss, unless another thumb plays it. */
  private slLifted: { h: Held; k: number; on: number; why: SlideMiss }[] = [];
  /** D486: a failed slide told at the thumb (once a note). */
  private slideMiss(h: Held, why: SlideMiss, on: number) {
    if (h.slCued === on) return;
    h.slCued = on;
    this.slideMisses[why] = (this.slideMisses[why] ?? 0) + 1;
    this.slideCue = { text: SLIDE_CUE[why], why, at: performance.now(), side: h.side, y: h.lastY ?? h.ay };
    this.tap?.({ kind: "slideMiss", tick: this.now, track: h.k, side: h.side, why, on });
  }
  /** D486: note i of track k went by unplayed: a slide that set off toward it and fell short is told so; one hardly begun may yet arrive late. */
  private slideMissed(k: number, i: number) {
    if (!MECH.glenn || !this.rows || this.proto.id !== "ladder") return;
    const notes = this.tracks[k].notes;
    const n = notes[i];
    if (!n) return;
    for (const h of this.held.values()) {
      // D488: a slide-in whose note went by: arrived after its window (TOO LATE), or not far enough (FURTHER).
      if (h.slideIn && h.k === k && h.slideIn.on === n.on) {
        this.slideMiss(h, h.slideIn.best >= h.slideIn.need ? "late" : "short", n.on);
        h.slideIn = undefined;
        continue;
      }
      if (h.k !== k || h.passive || h.handed || h.wait) continue;
      const st = h.slTry;
      const tried = !!st && st.on === n.on && st.best >= SLIDE.tryShare * st.need;
      // Stopped short (settled): FURTHER now; still on its way: TOO LATE if it arrives soon, else FURTHER.
      if (tried && st.best >= st.need) this.slideMiss(h, "late", n.on);
      else if (tried && this.settled(h, this.evMs())) this.slideMiss(h, "short", n.on);
      else if (h.note >= 0 && h.note === this.before(i, k) && h.slOff !== undefined) h.slLate = { on: n.on, curY: this.drawnY(notes[h.note]), nextY: this.drawnY(n), off: h.slOff, until: this.evMs() + SLIDE.lateMs, short: tried ? this.evMs() + 2 * SLIDE.settleMs + 120 : undefined };
    }
    this.slLifted = this.slLifted.filter((r) => {
      if (r.k !== k || r.on !== n.on) return this.tracks[r.k].notes.some((x) => x.on === r.on && x.state === "pending");
      this.slideMiss(r.h, r.why, r.on);
      return false;
    });
  }
  /** D376: each voice's slide-slur (glenn.ts SlideSlur). */
  private readonly slideSlurs = new Map<number, SlideSlur>();
  private slideSlurOf(k: number): SlideSlur {
    let s = this.slideSlurs.get(k);
    if (!s) this.slideSlurs.set(k, (s = new SlideSlur((tk) => nextStrongBeat(this.f, tk))));
    return s;
  }
  /** D376 (MECH.glenn): the next note a slide would take, its drawn height and the note slid from's, and whether the move began in the slide phase. */
  private glennLead(h: Held, ms: number): { n: LaneNote; target: number; curY: number; want: 1 | -1; phase: boolean } | null {
    const notes = this.tracks[h.k].notes;
    const n = notes.find((x) => x.state === "pending" && !x.ride);
    const cur = h.note >= 0 ? notes[h.note] : undefined;
    if (!n || !cur || !this.rows || h.passive || h.handed) return null;
    const target = this.drawnY(n);
    const want = slideWay(h.ay, target);
    const startTick = this.tickAt((h.gStillMs ?? ms) / 1000);
    const phase = slidePhase(this.msOf(cur.on, startTick), 0, this.msOf(cur.on, n.on));
    return { n, target, curY: this.drawnY(cur), want, phase };
  }
  /** D486: where the thumb at `y` stands for its slide (slide-rule.ts slideReach), in its own frame. */
  private reachOf(h: Held, y: number, gl: { target: number; curY: number }) {
    return slideReach({ y, curY: gl.curY, nextY: gl.target, off: h.slOff ?? h.ay - gl.curY, row: this.ladderRow });
  }
  /**
   * D486 (on D376's Glenn's slide, §4.4): one way; arrived once the thumb, in its own frame (its offset from
   * the note it landed on kept), has come at least halfway to the next note (SLIDE.share of the drawn
   * interval, at least SLIDE.minPx): an overshoot is no fault, a stop short past halfway arrives; begun in
   * the slide phase it sounds as it arrives, else it is confirmed once settled (40 ms, net movement under
   * the shake's reach) and judged then; arrived early, it waits for its note through pauses and jitter,
   * dropped only if the thumb comes back (SLIDE.backShare). A failed slide is told at the thumb (slideMiss).
   */
  private glennSlide(id: number, h: Held, c: Contact, t: number, ms: number, gl: ReturnType<ProtoGame["glennLead"]>) {
    // D486: a note gone by unplayed while the thumb had hardly set off: arriving soon after is TOO LATE.
    const late = h.slLate;
    if (late) {
      if (ms > late.until) h.slLate = undefined;
      else if (slideReach({ y: c.y, curY: late.curY, nextY: late.nextY, off: late.off, row: this.ladderRow }).arrived) {
        h.slLate = undefined;
        this.slideMiss(h, "late", late.on);
      }
    }
    if (!MECH.slides || !gl) return void ((h.gWait = undefined), (h.slidePend = undefined));
    const r = this.reachOf(h, c.y, gl);
    if (!h.slTry || h.slTry.on !== gl.n.on) h.slTry = { on: gl.n.on, i: this.tracks[h.k].notes.indexOf(gl.n), need: r.need, best: 0, curY: gl.curY, nextY: gl.target, off: h.slOff ?? h.ay - gl.curY };
    h.slTry.best = Math.max(h.slTry.best, r.travel);
    if (h.gWait) {
      if (h.gWait.on === gl.n.on && !r.back) {
        h.gWait.c = c;
        if (r.tooFar) this.slideMiss(h, "far", gl.n.on);
        return;
      }
      h.gWait = undefined;
    }
    const pend = h.slidePend;
    if (pend) {
      if (!r.back) {
        pend.c = c;
        return this.trySlide(id, h, ms);
      }
      h.slidePend = undefined;
    }
    if (!r.arrived) return;
    // D271: one way only (the owner: "to avoid players being able to complete levels by dragging").
    if (h.slideDir && r.way !== h.slideDir) {
      // Told only when the thumb has really come back that far from where it last slid (not a stop short of the note before).
      if (r.way * (h.ay - c.y) >= r.need) this.slideMiss(h, "oneway", gl.n.on);
      return;
    }
    this.glennArrive(id, h, c, t, ms, r.way, gl);
  }
  private glennArrive(id: number, h: Held, c: Contact, t: number, ms: number, dir: 1 | -1, gl: NonNullable<ReturnType<ProtoGame["glennLead"]>>) {
    if (t < this.glennOpen(h.k, gl.n)) return void (h.gWait = { c, dir, on: gl.n.on });
    // D378: begun in its phase it sounds at once, unless a shake's leg was counted on the note before the slide set off: then confirmed (D353's guard).
    const shaking = h.free?.note === h.note && (h.gStillLegs ?? 0) > 0;
    if ((!gl.phase || shaking) && this.slideGuarded()) {
      h.slidePend = { c, t, ms, ext: c.y, dir };
      return this.trySlide(id, h, ms);
    }
    this.glennFire(id, h, c, t, dir, gl);
  }
  /** D486: the slide sounds, unless the thumb is too far past its note (told so; it sounds once the thumb comes back). */
  private glennFire(id: number, h: Held, c: Contact, t: number, dir: 1 | -1, gl: NonNullable<ReturnType<ProtoGame["glennLead"]>>): boolean {
    if (this.reachOf(h, c.y, gl).tooFar) {
      this.slideMiss(h, "far", gl.n.on);
      return false;
    }
    if (!this.slideTo(id, h, c, t)) {
      // Arrived after its window closed (D290: halfway to the next note on LADDER): TOO LATE.
      if (t > gl.n.on) this.slideMiss(h, "late", gl.n.on);
      return false;
    }
    h.slideDir = dir;
    return true;
  }
  /** D486: the thumb has moved less than the shake's reach over the last SLIDE.settleMs (the sensor's jitter is not movement). */
  private settled(h: Held, ms: number): boolean {
    const ys = h.ys ?? [];
    const y = ys.at(-1)?.y ?? h.lastY;
    if (y === undefined) return true;
    const reach = this.shakeTh().reach;
    return ys.every((p) => ms - p.ms > SLIDE.settleMs || Math.abs(p.y - y) < reach);
  }
  /**
   * D424, THE SLIDE'S PORTAMENTO (strings, voices, synths; under MECH.glenn): while a thumb travels toward
   * the next note, the note it holds follows it (fretless: the thumb's height between the departure row
   * and the arrival row as pitch, glenn.ts slidePitch, smoothed SLIDE_TRACK_TAU), landing on the note as
   * the slide arrives (play). Only the sound: the slide's judging (D376/D378) is unchanged. `y` null (a
   * shake took the thumb, no slide to make): back to the note held. Keyboards, the lute: never (touchFamily null).
   */
  /** D1072: the track's voice a bowed string (the consort's recorded violin, viola, cello: STRING CONSORT, BAROQUE BAND, ORCHESTRA & ORGAN). */
  private bowedString(k: number): boolean {
    const pt = voicing(this.tracks[k].voice, this.f.voices.length, true).patch;
    return !!pt?.bow && BOWED_SAMPLES.has(pt.sample ?? "");
  }
  private slideTrack(h: Held, y: number | null | undefined) {
    const sd = h.sounds.length === 1 ? h.sounds[0] : undefined;
    // D438, D501: only where the slide sound is "instruments" (the strings', the voices', the lute's under "auto"; "d486" sounds the gesture at arrival: slideColour).
    if (slideSoundFor(preset().id) !== "instruments") return void (h.bent = undefined);
    if (!sd?.glide || !touchFamily(preset().id) || h.note < 0) return void (h.bent = undefined);
    // D1072 (MECH.slideGlide "speed"): a bowed string's note slid from stays in tune while the thumb travels (the glide is the arriving note's).
    if (MECH.slideGlide === "speed" && this.bowedString(h.k)) return void (h.bent = undefined);
    let m = h.midi;
    const notes = this.tracks[h.k].notes;
    const gl = typeof y === "number" && MECH.slides && !h.orn && !h.wait && h.chord.length === 1 ? this.glennLead(h, this.evMs()) : null;
    // In the slide phase (D376: where slides travel), or else once the move has gone on for D376's
    // confirmation (40 ms: a quick shake's leg is not bent toward the next note); never once a shake has
    // turned on the note (its second leg counted, or a shake read: the pitch back to the note held).
    const shaking = h.free?.note === h.note && (h.free.r.count > 1 || !!h.free.r.kind);
    const going = !!gl && (gl.phase || (h.gStillMs !== undefined && this.evMs() - h.gStillMs >= GLENN.slideConfirmMs));
    if (gl && going && !shaking && typeof y === "number" && chordOf(notes, notes.indexOf(gl.n)).length === 1 && !(h.slideDir && gl.want !== h.slideDir))
      m = slidePitch(h.midi, gl.n.midi, h.ay, gl.target, y, MECH.slideMinPx, GLENN.slideReachRows * this.ladderRow);
    const was = h.bent ?? h.midi;
    if (Math.abs(m - was) < 0.01) return;
    sd.glide(m, SLIDE_TRACK_TAU);
    h.bent = m === h.midi ? undefined : m;
  }
  /**
   * D426, THE COULÉ (harpsichord, organ; under MECH.glenn): a slide toward a note a third or more away fills
   * in the scale steps between (glenn.ts couleFill: the key at the arrival, the accidentals in force in its
   * bar), quickly, just before the arrival, so that the arrival note stays on time (couleTiming: the
   * thumb's travel shared out, each no longer than Quantz's ornament unit, none before the departure note's
   * half; no time, no fill). Planned once the slide is seen going (as D424's portamento: in the slide
   * phase, or after D376's confirmation; not while a shake turns on the note), sounded each frame as each
   * is due (couleFrames). Only the sound: free, never judged; the arrival is struck and judged as before
   * (D376). A step: nothing here (the plain join). `y` null: a shake took the thumb, no fill.
   */
  private couleTrack(h: Held, y: number | null | undefined) {
    // D438, D501: only where the slide sound is "instruments" (forced: under "auto" the keyboards play "d486", slideColour's coulé, mordent, Pralltriller...).
    if (slideSoundFor(preset().id) !== "instruments" || keyboardSlide(preset().id) !== "coule" || h.note < 0) return void (h.coule = undefined);
    const notes = this.tracks[h.k].notes;
    const gl = typeof y === "number" && MECH.slides && !h.orn && !h.wait && h.chord.length === 1 ? this.glennLead(h, this.evMs()) : null;
    const shaking = h.free?.note === h.note && (h.free.r.count > 1 || !!h.free.r.kind);
    const going = !!gl && (gl.phase || (h.gStillMs !== undefined && this.evMs() - h.gStillMs >= GLENN.slideConfirmMs));
    const toward = !!gl && typeof y === "number" && gl.want * (h.ay - y) > MECH.slideMinPx;
    if (!gl || !going || shaking || !toward || chordOf(notes, notes.indexOf(gl.n)).length !== 1 || (h.slideDir && gl.want !== h.slideDir)) {
      if (h.coule) h.coule.next ? (h.coule.dead = true) : (h.coule = undefined);
      return;
    }
    const i = notes.indexOf(gl.n);
    if (h.coule) return void (h.coule.i !== i && (h.coule.dead = true));
    const cur = notes[h.note];
    const fill = couleFill(cur, gl.n, (l) => this.alterAt(gl.n.on, l));
    const bpmHere = this.bpmAt(gl.n.on);
    const unit = (60 / bpmHere) * ornamentUnit(bpmHere / 2);
    const at = couleTiming(fill.length, { now: this.timeAt(this.now), departOn: this.timeAt(cur.on), arriveOn: this.timeAt(gl.n.on), unit });
    if (!at || !h.tone) return;
    h.coule = { i, notes: fill, at, next: 0, v: h.tone.v, play: { ...h.tone.play, legato: true } };
    this.tap?.({ kind: "drag", tick: this.now, track: h.k, i, side: h.side, from: h.midi, to: gl.n.midi, how: "coule", fill, ms: at.length > 1 ? (at[1] - at[0]) * 1000 : (this.timeAt(gl.n.on) - at[0]) * 1000, dragMs: h.dragMs ?? 0 });
  }
  /** D426: each frame, a coulé's notes as they come due: each takes over from the one before (which rings into it, the slur's ring). */
  private couleFrames() {
    const nowS = this.timeAt(this.now);
    for (const h of this.held.values()) {
      const c = h.coule;
      if (!c) continue;
      if (this.tracks[h.k].notes[c.i]?.state !== "pending" || h.passive || h.handed) {
        h.coule = undefined;
        continue;
      }
      while (!c.dead && c.next < c.at.length && nowS >= c.at[c.next]) {
        const t = this.chip.ctx.currentTime;
        for (const sd of h.sounds) sd.stop(t + slurRingS(preset().id));
        h.sounds = [this.touchNote(c.notes[c.next], t, HOLD_MAX, c.v, c.play)];
        c.next++;
      }
    }
  }
  /**
   * D1124, THE HARP'S GLISSANDO (MECH.harpGliss; FLUTE & HARP's harp): while the thumb slides toward a note a fourth or more away,
   * the strings between (harp-gliss.ts harpGliss: one per letter, as the pedals stand at the arrival) sound as the thumb passes
   * each on its way to where the slide arrives (slideReach: the strings evenly over the first HARP_GLISS.by of it), but none
   * before its time (harpSound: the sweep spread over the time left before the note is due), spread over the time between frames, each HARP_GLISS.db under the note slid from's level, left to its own decay (never stopped by the strikes after it). Seen going as
   * the coulé is (in the slide phase, or after D376's confirmation; not while a shake turns on the note). Only the sound: never
   * judged; the arrival is plucked and judged as before (slideTo). `y` null: a shake took the thumb, no more strings.
   */
  private harpTrack(h: Held, y: number | null | undefined) {
    if (!h.tone || !harpNow(h.tone.v.patch) || h.note < 0) return void (h.harp = undefined);
    const notes = this.tracks[h.k].notes;
    const gl = typeof y === "number" && MECH.slides && !h.orn && !h.wait && h.chord.length === 1 ? this.glennLead(h, this.evMs()) : null;
    const shaking = h.free?.note === h.note && (h.free.r.count > 1 || !!h.free.r.kind);
    const going = !!gl && (gl.phase || (h.gStillMs !== undefined && this.evMs() - h.gStillMs >= GLENN.slideConfirmMs));
    if (!gl || !going || shaking || typeof y !== "number" || chordOf(notes, notes.indexOf(gl.n)).length !== 1 || (h.slideDir && gl.want !== h.slideDir)) return;
    const i = notes.indexOf(gl.n);
    // Kept while the slide from this note to that one lasts (a string sounded once is not sounded again if the thumb pauses or turns).
    if (!h.harp || h.harp.i !== i || h.harp.from !== h.note) {
      const t0 = this.timeAt(this.now);
      h.harp = { i, from: h.note, notes: harpGliss(notes[h.note], gl.n, (l) => this.alterAt(gl.n.on, l, true)), done: 0, reach: 0, last: this.chip.ctx.currentTime, t0, end: Math.max(t0, Math.min(this.timeAt(gl.n.on), this.timeAt(this.glennOpen(h.k, gl.n))) - HARP_GLISS.leadS) };
    }
    if (!h.harp.notes.length) return;
    // The thumb's way to where the game takes the slide as arrived and plucks the note (slide-rule.ts slideReach), a resting
    // thumb's wander aside: every string passed before it.
    const r = this.reachOf(h, y, gl);
    const dead = MECH.slideMinPx / 2;
    h.harp.reach = Math.max(h.harp.reach, harpPassed(h.harp.notes.length, (r.travel - dead) / Math.max(1, r.need - dead)));
    this.harpSound(h);
  }
  /** D1124: each frame, a glissando under way kept on as its time comes (harpSound). */
  private harpFrames() {
    for (const h of this.held.values()) {
      const hg = h.harp;
      if (!hg) continue;
      if (this.tracks[h.k].notes[hg.i]?.state !== "pending" || h.passive || h.handed || h.note !== hg.from) {
        h.harp = undefined;
        continue;
      }
      this.harpSound(h);
    }
  }
  /**
   * D1124: the glissando's strings the thumb has passed, but none before its time (harp-gliss.ts harpDue: the sweep spread from
   * its start to just before the note is due, so a slow drag sweeps slowly and the sweep ends as the note comes), sounded now,
   * spread over the time since the last (harpSpread), each HARP_GLISS.db under the note slid from.
   */
  private harpSound(h: Held) {
    const hg = h.harp;
    if (!hg || !h.tone) return;
    const passed = Math.min(hg.reach, harpDue(hg.notes.length, hg.t0, hg.end, this.timeAt(this.now)));
    const now = this.chip.ctx.currentTime;
    if (passed > hg.done) {
      const offs = harpSpread(passed - hg.done, now - hg.last);
      const play: Play = { ...h.tone.play, legato: false, accent: 0, level: (h.tone.play.level ?? 1) * 10 ** (HARP_GLISS.db / 20) };
      for (let k = 0; k < offs.length; k++) this.touchNote(hg.notes[hg.done + k], now + offs[k], HARP_GLISS.stringS, h.tone.v, play);
      hg.done = passed;
    }
    hg.last = now;
  }
  /**
   * D426: a letter's alteration (semitones; 0 C … 6 B) at tick `on`: the latest note on it in its bar, in any voice, else the key
   * signature. D1124 (`local`): else the signature of the key at that moment (fugue.ts keyAt: a harp's pedals set for it).
   */
  private alterAt(on: number, letter: number, local = false): number {
    const barOn = [...this.f.bars].reverse().find((b) => b.on <= on)?.on ?? 0;
    let best: [number, number] | null = null;
    for (const v of this.f.voices) for (const n of v) if (n[0] >= barOn && n[0] <= on && ((n[3] % 7) + 7) % 7 === letter && (!best || n[0] >= best[0])) best = [n[0], n[2]];
    const nat = [0, 2, 4, 5, 7, 9, 11][letter];
    if (best) return ((((best[1] % 12) + 12) % 12) - nat + 18) % 12 - 6;
    return keySignature(local ? keyAt(this.f, on) : this.f.key)["CDEFGAB"[letter]] ?? 0;
  }
  /** D376: a slide arrived early sounds from here: half the note's PERFECT window before it. */
  private glennOpen(k: number, n: LaneNote): number {
    const i = this.tracks[k].notes.indexOf(n);
    return this.tickAt(this.timeAt(n.on) - this.relAt(MECH.perfectMs, k, i) / 2000);
  }
  /** D376: each frame, a slide waiting for its note sounds when it opens. */
  private glennFrames(ms: number) {
    for (const [id, h] of this.held) {
      // D488: a slide-in arrived early sounds when its note opens; one whose note another thumb played is over.
      if (h.slideIn) {
        const si = h.slideIn;
        const n = this.tracks[h.k].notes[si.i];
        if (!n || n.state !== "pending" || h.passive) h.slideIn = undefined;
        else if (si.wait && this.now >= this.glennOpen(h.k, n)) this.slideInFire(id, h, si.c, this.now);
        // Landed inside the window and not arrived by the note's time: struck from its landing, as it always was.
        // (A still thumb waits half its late window for a slide begun late; one already on its way, until just before it closes.)
        else if (si.inWin && !si.wait && this.now >= n.on + (si.best < SLIDE.tryShare * si.need ? 0.5 : 0.9) * windowOf(this.tracks[h.k].notes, n, this.leanOpt(h.k)).late) this.slideInPlain(id, h);
        continue;
      }
      // D486: on its way when its note went by, and not arrived since: FURTHER.
      const late = h.slLate;
      if (late?.short !== undefined && ms > late.short) (h.slLate = undefined), this.slideMiss(h, "short", late.on);
      else if (late && ms > late.until) h.slLate = undefined;
      // D378: a shake read on the note owns the thumb (its last leg is often read at rest, after the last
      // move): a slide that waited for its note was that shake's leg.
      if (h.gWait && h.free?.note === h.note && h.free.r.kind) h.gWait = undefined;
      if (!h.gWait) continue;
      const n = this.tracks[h.k].notes.find((x) => x.state === "pending" && !x.ride);
      if (!n || n.on !== h.gWait.on || h.passive || h.handed) {
        h.gWait = undefined;
        continue;
      }
      if (this.now < this.glennOpen(h.k, n)) continue;
      const w = h.gWait;
      const gl = this.glennLead(h, ms);
      if (!gl) {
        h.gWait = undefined;
        continue;
      }
      // D486: too far past it: it waits on (told), and sounds once the thumb comes back within reach.
      if (this.reachOf(h, w.c.y, gl).tooFar) {
        this.slideMiss(h, "far", n.on);
        continue;
      }
      h.gWait = undefined;
      // D378: a shake under way before the slide set off: confirmed first (D353's guard).
      if ((h.gStillLegs ?? 0) > 0 && h.free?.note === h.note && this.slideGuarded()) {
        h.slidePend = { c: w.c, t: this.now, ms, ext: w.c.y, dir: w.dir };
        this.trySlide(id, h, ms);
      } else this.glennFire(id, h, w.c, this.now, w.dir, gl);
    }
  }
  /** D314: the free ornaments played this run (counted for the tests; they score nothing). D353: turns too; shorts the up-down forms. */
  readonly freeOrns = { mordents: 0, shorts: 0, trills: 0, turns: 0 };
  /** D353 (D327): the ornaments the player performed ("track:note"), written or free, their notes as sounded: the box's overlay and the score sheet's count. */
  readonly performed = new Map<string, Performed>();
  /** D353: the band's ornaments as they are sounded (the overlay, fainter), the recent ones. */
  bandPerformed: Performed[] = [];
  /** D353: the ornaments the box draws now (the overlay): the band's and the player's, until faded (a second after their note). */
  overlay(): Performed[] {
    const gone = this.now - this.secT(1.2, this.now);
    const out: Performed[] = this.bandPerformed.filter((p) => p.end > gone && p.parts[0][0] <= this.now);
    for (const p of this.performed.values()) if (p.end > gone && p.parts.length && p.parts[0][0] <= this.now) out.push(p);
    return out;
  }
  /** D278: the ornaments a phone's player was given to play, and those played. */
  readonly shakes = { hit: 0, of: 0 };
  /** D314: the tick the run starts at (the bars' soft/strong hints fade out after it). */
  readonly startTick: number;
  /** D314: the ornament hint is shown (asked for, and no ornament shaken yet this run). */
  get ornHintOn(): boolean {
    return !!this.o.ornHint && this.shakes.hit === 0 && this.proto.platform === "mobile";
  }
  /** D314: an ornament of the player's to shake coming within `beats` beats (or one being shaken now). */
  ornamentNear(beats = 3): boolean {
    if ([...this.held.values()].some((h) => h.orn && !h.orn.done)) return true;
    const notes = this.tracks[0]?.notes ?? [];
    const until = this.now + beats * this.beat;
    for (let i = Math.max(0, this.next(0)); i < notes.length && notes[i].on <= until; i++) if (notes[i].state === "pending" && this.shakeAt(0, i)) return true;
    return false;
  }
  /** D314: the ornament to shake on track k's note i, if any (its kind, first way, moves). */
  shakeAt(k: number, i: number): Shake | null {
    const n = this.tracks[k]?.notes[i];
    const o = n ? this.ornaments.get(`${this.voiceOf(k, i)}:${n.on}`) : undefined;
    return o ? shakeOf(o) : null;
  }
  /** D278: the word for the ornament on track k's note i ("TR", "~|"…), or "". */
  ornamentAt(k: number, i: number): string {
    const n = this.tracks[k]?.notes[i];
    const o = n ? this.ornaments.get(`${this.voiceOf(k, i)}:${n.on}`) : undefined;
    return o && shakeOf(o) ? ornamentMark(o) : "";
  }

  /** D488: the slide-ins played (the tests). */
  slideIns = 0;
  /**
   * D488, THE SLIDE-IN (the owner: "slide TO A NOTE while not starting from a previous note … from downwards or
   * from upwards to the note that starts the melody"): a touch in a rest of the player's voice (or before its
   * first note), within SLIDE_IN.leadBeats beats (at least SLIDE_IN.leadMs) of the coming note, before that
   * note's window opens and at least SLIDE_IN.minRows judging rows from its drawn block, would be a STRAY: it
   * is a slide-in instead, silent and costing nothing. It sounds the note as a slide does (slideInMove).
   */
  private slideInStart(h: Held, c: Contact, tk: number, inWin = false): boolean {
    if (!MECH.glenn || !MECH.slides || this.proto.id !== "ladder" || this.proto.platform !== "mobile" || !this.rows) return false;
    const notes = this.tracks[h.k].notes;
    const i = notes.findIndex((n) => n.state === "pending" && !n.ride);
    if (i < 0 || chordOf(notes, i).length !== 1 || tk >= notes[i].on) return false;
    const n = notes[i];
    // In the rest before it (after whatever sounded last), and not too long before it.
    const rest = this.restBefore(i, h.k);
    if (rest <= 0 || tk < n.on - rest) return false;
    const lead = Math.max(SLIDE_IN.leadMs, (SLIDE_IN.leadBeats * this.beat * 1000) / (this.tps * this.rate(n.on)));
    if (this.msOf(tk, n.on) > lead) return false;
    if ([...this.held.values()].some((o) => o !== h && o.slideIn?.i === i)) return false;
    const target = this.drawnY(n);
    // Before the note's window: what would have been a STRAY. Inside it: only a landing well off the note's row.
    const early = tk >= n.on - windowOf(notes, n, this.leanOpt(h.k)).early;
    if (early !== inWin) return false;
    if (Math.abs(c.y - target) < (inWin ? SLIDE_IN.inWindowRows : SLIDE_IN.minRows) * this.ladderRow) return false;
    const r = slideReach({ y: c.y, curY: c.y, nextY: target, off: 0, row: this.ladderRow });
    h.slideIn = { i, on: n.on, y0: c.y, tLand: tk, best: 0, need: r.need, c, c0: c, wait: false, inWin };
    this.diagCounts.SLIDEIN = (this.diagCounts.SLIDEIN ?? 0) + 1;
    return true;
  }
  /** D488: a landing inside the note's window that did not slide in: the note struck from the landing (its time and place), as without D488. */
  private slideInPlain(id: number, h: Held) {
    const si = h.slideIn!;
    const notes = this.tracks[h.k].notes;
    h.slideIn = undefined;
    const i = strike(notes, si.tLand, this.leanOpt(h.k), (j) => j === si.i);
    if (i < 0) return;
    notes[i].via ??= "touch";
    this.play(id, h, i, this.verdict(i, { c: si.c0 }, h.k), false, this.dynamicAt(si.c0));
    // On its way toward the note when struck: its frame the note's block, so the rest of the way is no slide on.
    if (si.best >= SLIDE.tryShare * si.need) h.slOff = 0;
  }
  /** D488: a slide-in's thumb moves: arrived halfway (or on the block) as a slide does, it sounds its note at its time; early, it waits. */
  private slideInMove(id: number, h: Held, c: Contact, t: number) {
    const si = h.slideIn!;
    const notes = this.tracks[h.k].notes;
    const n = notes[si.i];
    if (!n || n.state !== "pending") return void (h.slideIn = undefined);
    const r = slideReach({ y: c.y, curY: si.y0, nextY: this.drawnY(n), off: 0, row: this.ladderRow });
    si.best = Math.max(si.best, r.travel);
    si.c = c;
    if (si.wait) {
      if (!r.back) return void (r.tooFar && this.slideMiss(h, "far", n.on));
      si.wait = false;
    }
    if (!r.arrived) return;
    if (r.tooFar) return this.slideMiss(h, "far", n.on);
    if (t < this.glennOpen(h.k, n)) return void (si.wait = true);
    this.slideInFire(id, h, c, t);
  }
  /** D488: the slide-in sounds its note (judged as a strike at this moment), its gesture entering from where the thumb is, about halfway. */
  private slideInFire(id: number, h: Held, c: Contact, t: number) {
    const si = h.slideIn!;
    const notes = this.tracks[h.k].notes;
    const n = notes[si.i];
    if (slideReach({ y: c.y, curY: si.y0, nextY: this.drawnY(n), off: 0, row: this.ladderRow }).tooFar) return this.slideMiss(h, "far", n.on);
    const i = strike(notes, t, this.leanOpt(h.k), (j) => j === si.i);
    if (i < 0) {
      if (t > n.on) this.slideMiss(h, "late", n.on);
      return;
    }
    h.slideIn = undefined;
    notes[i].via = "slide";
    // D469: where the slide-in set off (its staff step as drawn), for the box's slide.
    notes[i].slideFrom = this.rows ? this.rows.stepAt(si.y0) : undefined;
    // The pitch where the thumb is (its staff step as drawn), or a semitone the approach's side when it is on the note's own row.
    const way = c.y < si.y0 ? 1 : -1;
    const at = stepPitch(this.rows!.stepAt(c.y), n);
    h.midi = at !== n.midi && Math.sign(n.midi - at) === way ? at : n.midi - way;
    h.slideInFrom = h.midi;
    h.ay = c.y;
    h.ax = c.x;
    this.tap?.({ kind: "slide", tick: t, track: h.k, i, side: h.side, movedPx: si.y0 - c.y });
    this.slideIns++;
    this.play(id, h, i, { ok: true }, false, this.dynamicAt(c));
    h.slideInFrom = undefined;
    // Its frame for a slide on from here: the note's own block (it sounded halfway; the rest of the way is no slide on),
    // and its follow-through no shake.
    h.slOff = 0;
    h.slFollow = this.evMs() + SLIDE.followMs;
  }
  /** A held thumb reaches another place: the next note there, if it is there and due. */
  private slideTo(id: number, h: Held, c: Contact, t: number): boolean {
    // D208: only onto the next note still to play, and not before its time is near (half the early window).
    const notes = this.tracks[h.k].notes;
    const next = notes.findIndex((n) => n.state === "pending" && !n.ride);
    if (next < 0 || t < notes[next].on - this.earlyAt(notes[next].on) / 2) return false;
    const i = strike(notes, t, this.leanOpt(h.k), (j) => chordOf(notes, next).includes(j) && !h.chord.includes(j) && this.verdict(j, { c }, h.k).ok);
    if (i < 0) return false;
    // D318: as it was before the slide, should the other thumb land on the note at once (slideTaken).
    const own = this.lastBySide[h.side];
    const trail = this.trailBySide[h.side]?.length ?? 0;
    const chain = this.chain;
    this.tap?.({ kind: "slide", tick: t, track: h.k, i, side: h.side, movedPx: h.ay - c.y });
    h.slidRows = Math.abs(h.ay - c.y) / Math.max(1, this.ladderRow);
    // (On the audio clock, D376's still moment: a replay's and a render's own.)
    h.slidMs = h.gStillMs !== undefined ? this.evMs() - h.gStillMs : h.dragMs;
    h.ay = c.y;
    notes[i].via = "slide";
    // D426, THE PIANO'S HAIRPIN: the slid note's loudness from where the thumb is across the strip now (play: Play.hairpin).
    if (MECH.glenn && keyboardSlide(preset().id) === "hairpin") h.land = this.landAt(c);
    this.play(id, h, i, { ok: true }, true, this.dynamicAt(c));
    this.slides++;
    // D286: the thumb is where it slid to, on the note it slid onto.
    this.remember(h.side, { y: c.y, step: notes[i].step, tick: this.now });
    this.slid = { kind: "slide", k: h.k, i, id, holder: h, tick: this.now, own, trail, chain };
    // D486: its follow-through is no shake; its next slide counts afresh.
    if (MECH.glenn) (h.slFollow = this.evMs() + SLIDE.followMs), (h.slTry = undefined), (h.gStillLegs = 0), (h.slLate = undefined);
    return true;
  }
  /**
   * D321, MECH.dragMeaning "connect": a slide sounds the instrument's own connection (drag.ts). A sound
   * that bends glides from the note held to the new one, as long as the drag took (capped by a share of
   * the note: glideMs), the pitch carried on each frame (glideStep); a keyboard plays the coulé or the
   * Schleifer (dragFill) and then the note, joined; a step on a keyboard is a plain joined note. False:
   * nothing to connect with (a chord, a sound that cannot glide: the slide sounds as before).
   */
  private dragConnect(h: Held, i: number, to: number, expr: Play, v: ReturnType<typeof voicing>): boolean {
    const notes = this.tracks[h.k].notes;
    const n = notes[i];
    const noteMs = this.msOf(n.on, n.on + n.dur);
    const dragMs = h.dragMs ?? 0;
    const tick = n.at ?? this.now;
    const t0 = this.chip.ctx.currentTime;
    const g = h.glider;
    const from = g ? between(g.from, g.to, glideAt(0, 1, (t0 - g.t0) * 1000, g.ms)) : h.midi;
    if (dragFamily(preset().id) === "glide") {
      const one = h.sounds.length === 1 ? h.sounds[0] : null;
      if (!one?.glide || this.proto.id === "piano") return false;
      const ms = glideMs(dragMs, noteMs);
      h.glider = { sd: one, from, to, t0, ms };
      this.tap?.({ kind: "drag", tick, track: h.k, i, side: h.side, from: h.midi, to, how: "glide", ms, dragMs });
      return true;
    }
    h.glider = undefined;
    const fill = dragFill(h.midi, to, scaleOfKey(keyAt(this.f, n.on)));
    const each = fillNoteMs(fill.notes.length, dragMs, noteMs) / 1000;
    for (const sd of h.sounds) sd.stop(t0 + 0.02);
    const play: Play = { ...expr, legato: true };
    const fills = fill.notes.map((m, k) => this.touchNote(m, t0 + k * each, each, v, play));
    h.sounds = [...fills, this.touchNote(to, t0 + fill.notes.length * each, HOLD_MAX, v, play)];
    h.tone = { v, play };
    this.tap?.({ kind: "drag", tick, track: h.k, i, side: h.side, from: h.midi, to, how: fill.kind, fill: fill.notes, ms: each * 1000, dragMs });
    return true;
  }
  /** D486: the gestures the slides sounded (the tests; the last 64). */
  readonly slideGestures: { i: number; name: string; from: number; to: number }[] = [];
  /**
   * D486: a slide's own sound, by instrument (slide-sound.ts slideGesture): a glide timed by the interval on
   * a sound that bends, or quick notes into the written note (the harpsichord's Pralltriller and Schleifer,
   * the piano's acciaccatura and turn, the organ's coulé and mordent, the flute's appoggiatura, the chip's
   * arpeggio), the written note then held, all of it from the moment the slide arrived. False: a plain
   * legato (the keyboard's struck note, the glide as before), or a note with its own written ornament.
   */
  private slideColour(h: Held, i: number, to: number, expr: Play, v: ReturnType<typeof voicing>, fresh = false): boolean {
    const n = this.tracks[h.k].notes[i];
    if (!n || this.ornaments.has(`${this.voiceOf(h.k, i)}:${n.on}`)) return false;
    // D1064 (MECH.guitar): a guitar's slide a quick glide, settled early in the note, up to a fifth (guitaring.ts guitarSlide).
    const g = guitarNow(v.patch) ? guitarSlide(h.midi, to, this.msOf(n.on, n.on + n.dur)) : slideGesture(preset().id, h.midi, to, this.msOf(n.on, n.on + n.dur), scaleOfKey(keyAt(this.f, n.on)), MECH.upThird, v.patch);
    this.slideGestures.push({ i, name: g.name, from: h.midi, to });
    if (this.slideGestures.length > 64) this.slideGestures.shift();
    if (g.kind === "plain") return false;
    const t0 = this.chip.ctx.currentTime;
    if (g.kind === "glide") {
      // D488: a slide-in enters from about halfway: a fresh sound there, gliding on (the silent first half not heard).
      if (fresh) {
        const sd = this.touchNote(h.midi, t0, HOLD_MAX, v, { ...expr, legato: false });
        if (!sd.glide) {
          sd.stop(t0);
          return false;
        }
        sd.glide(to, g.tau);
        h.sounds = [sd];
        h.tone = { v, play: { ...expr, legato: true } };
        return true;
      }
      const one = h.sounds.length === 1 ? h.sounds[0] : null;
      if (!one?.glide) return false;
      one.glide(to, g.tau);
      return true;
    }
    const play: Play = { ...expr, legato: true };
    for (const sd of h.sounds) sd.stop(t0 + 0.02);
    // D488: a slide-in's first grace a fresh attack (nothing sounded before it).
    const graces = g.notes.map((m, k) => this.touchNote(m, t0 + k * g.eachS, g.eachS + 0.012, v, fresh && k === 0 ? { ...expr, legato: false } : play));
    h.sounds = [...graces, this.touchNote(to, t0 + g.notes.length * g.eachS, HOLD_MAX, v, play)];
    for (const [, o] of this.held) {
      if (o === h || o.k !== h.k) continue;
      o.passive = true;
      for (const sd of o.sounds) sd.stop(t0 + 0.03);
      o.sounds = [];
    }
    h.tone = { v, play };
    return true;
  }
  /** D321: each frame, the glides under way carried on (the pitch between the two notes, on a log scale). */
  private glideStep() {
    const t = this.chip.ctx.currentTime;
    for (const h of this.held.values()) {
      const g = h.glider;
      if (!g) continue;
      const el = (t - g.t0) * 1000;
      if (!h.sounds.includes(g.sd)) h.glider = undefined;
      else if (el >= g.ms) (g.sd.glide?.(g.to), (h.glider = undefined));
      else g.sd.glide?.(between(g.from, g.to, glideAt(0, 1, el, g.ms)));
    }
  }
  /** D318: the last slide (its voice, note, touch, tick), and the thumb's memory and the chain before it. */
  private slid: { kind: "slide" | "wait"; until?: number; prevSide?: Side; k: number; i: number; id: number; holder: Held; tick: number; own?: { y: number; step: number; tick: number; moved?: boolean }; trail: number; chain: number } | null = null;

  /**
   * D318: a slide the slur's own drift made. A thumb giving way rolls and drifts toward the next note as
   * the other comes down (0 to 30 px in simulation), and reaching that note's drawn height a moment before
   * the other thumb lands it slid onto it: the note taken early as a slide (no legato, the chain broken),
   * the landing then ignored as a second contact. A thumb landing on the note just slid onto, within
   * SLIDE_TAKE_MS and right by its own moves, while the sliding thumb still holds it, takes the note over:
   * its strike, joined (the sound the slide made goes on: no new attack), scored as the legato it was; the
   * drifting thumb only holds (handed), its memory back where it struck.
   */
  private slideTaken(id: number, h: Held, c: Contact, tk: number): boolean {
    const st = this.slid;
    if (!MECH.slideTakeover || !st || st.k !== h.k || this.proto.id !== "ladder") return false;
    const notes = this.tracks[h.k].notes;
    const n = notes[st.i];
    const o = st.holder;
    // Still holding it, or let go (or taken back by iOS) within the legato window: the slur's gap.
    const holding = this.held.get(st.id) === o;
    const lo = this.lastOff;
    const gap = lo ? this.msOf(lo.tick, tk) : Infinity;
    const window = legatoGapMs(this.msOf(n.on, n.on + n.dur));
    const gone = !holding && !!lo && lo.k === h.k && lo.i === st.i && (MECH.glenn ? joinedByEar(gap, !!lo.cancel, window) : gap <= window);
    const slide = st.kind === "slide";
    // A waiting thumb's note: by a touch nearer its time than the next note's, not the thumb that played the note before.
    const nx = notes.findIndex((x, j) => j > st.i && !x.ride && x.on > n.on);
    const nearer = nx < 0 || Math.abs(tk - n.on) < Math.abs(notes[nx].on - tk);
    const soon = slide ? n.via === "slide" && this.msOf(st.tick, tk) <= this.relAt(MECH.slideTakeMs, h.k, st.i) : tk <= (st.until ?? 0) && nearer && h.side !== st.prevSide;
    if (o === h || o.note !== st.i || !soon || !(holding || gone)) return false;
    if (notes.some((x, j) => j > st.i && x.state === "hit" && !x.ride && notes[j - 1].on !== x.on)) return false;
    if (!this.verdict(st.i, { c }, h.k).ok) return false;
    this.slid = null;
    this.tap?.({ kind: "takeover", tick: tk, track: h.k, i: st.i, side: h.side });
    for (const j of o.chord) notes[j].via = "touch";
    if (slide) this.slides--;
    if (st.own) this.lastBySide[o.side] = st.own;
    else delete this.lastBySide[o.side];
    this.trailBySide[o.side]?.splice(st.trail);
    Object.assign(h, { note: o.note, chord: o.chord, midi: o.midi, d0: o.d0, sounds: o.sounds, fx: o.fx, tone: o.tone, pts: o.pts, open: o.open, wantShort: o.wantShort, wantAccent: o.wantAccent, armed: o.armed });
    Object.assign(o, { sounds: [], fx: [], open: false, passive: true, handed: true, pts: undefined, armed: undefined, wantShort: undefined, wantAccent: undefined });
    // Let go already (its end judged there): the note sounds on from this thumb, joined.
    if (!holding) {
      const tone = h.tone;
      h.sounds = tone ? h.chord.map((j) => this.touchNote(notes[j].midi, this.chip.ctx.currentTime, HOLD_MAX, tone.v, { ...tone.play, legato: this.proto.id !== "piano" })) : [];
      h.fx = [];
      h.open = false;
    }
    this.lastTouch = { side: h.side, y: c.y };
    this.remember(h.side, { y: c.y, step: n.step, tick: this.now });
    // The legato the slide broke: credited as a strike's (the reading asking it detached: as before).
    const rd = this.o.reading;
    const whole = !!rd && this.wholeAsking();
    const place = rd && !whole ? this.readingIndex().get(`${h.k}:${n.on}`) : undefined;
    const askJoin = whole ? this.wholeJoinInto(h.k, st.i) : rd && place !== undefined && place > 0 ? rd.notes[place - 1]?.join : null;
    const p = this.before(st.i, h.k);
    const at = performance.now();
    // D321: a "connect" drag was credited as joined already: that credit gives way to the strike's.
    // D376 (MECH.glenn): so was a slide's slur.
    if (slide && (MECH.dragMeaning === "connect" || MECH.glenn) && this.joinedAt(st.i, h.k) && p >= 0 && notes[p].state === "hit") this.art.legato--;
    if (slide && this.joinedAt(st.i, h.k) && askJoin !== false && p >= 0 && notes[p].state === "hit" && h.pts !== undefined) {
      this.chain = st.chain + 1;
      this.art.legato++;
      this.art.chain = Math.max(this.art.chain, this.chain);
      // D325: the join judged by intention as a strike's, joined (a hold of 1).
      let text = this.chain > 1 ? `LEGATO ×${this.chain}` : "LEGATO";
      if (!this.breathAt(st.i, h.k)) {
        const ok = askJoin === true || this.sense.judge(valueClass(notes[p].dur, this.beat), 1);
        this.art.touchOf = (this.art.touchOf ?? 0) + 1;
        if (ok) {
          this.art.touchOk = (this.art.touchOk ?? 0) + 1;
          this.artChain++;
          const bonus = artRoom(artBonus(h.pts, this.artChain), this.score, this.earned.articulation);
          h.pts += bonus;
          this.earn("articulation", bonus);
          text = this.artChain > 1 ? `SAME TOUCH ×${this.artChain}` : "LEGATO";
        } else this.artChain = 0;
      }
      this.flash = { text, at, good: true, kind: "legato" };
      this.ties.push({ k: h.k, a: p, b: st.i, at });
      if (this.ties.length > 12) this.ties.splice(0, 6);
      this.pops.push({ tick: n.on, step: n.step, text, at, gold: false, from: { tick: notes[p].on, step: notes[p].step }, ink: LEGATO_INK });
    }
    this.thumbNote(h.side, n.on, h.d0);
    return true;
  }

  /**
   * A touch or key let go. D249: `cancelled` when the system took the touch back (pointercancel: an
   * edge gesture, a sixth finger): its sound stops, but it is no release, so its end is not judged.
   */
  /**
   * D342, THE MANUAL's lens (never judged from here): every lift of a thumb that played a note: which note,
   * which thumb, when (ticks). The lessons' hold fill, touch meter and gap before a repeat read it.
   */
  readonly lifts: { k: number; i: number; side: Side; tick: number }[] = [];
  /** D342: THE MANUAL's lens watching this run (manual/lens.ts LensTally), its figures added to the results. */
  lens: { stats(r: Pick<RunResults, "right" | "of" | "stray" | "art" | "thumbs">): LensStats } | null = null;
  /** D342: the notes held now (a thumb down on a note it played), for THE MANUAL's hold fill. */
  heldNotes(): { k: number; i: number; side: Side }[] {
    return [...this.held.values()].filter((h) => h.note >= 0 && !h.passive && !h.wait).map((h) => ({ k: h.k, i: h.note, side: h.side }));
  }
  up(id: number, ts: number, cancelled = false) {
    this.evTs = ts;
    if (this.pedalLeave(id, ts)) return;
    const h = this.held.get(id);
    if (!h) return;
    // D488: a landing inside the window lifted before its note without sliding in: struck from its landing.
    if (h.slideIn?.inWin && !h.slideIn.wait && this.tracks[h.k].notes[h.slideIn.i]?.state === "pending" && h.slideIn.best < SLIDE.tryShare * h.slideIn.need) this.slideInPlain(id, h);
    this.held.delete(id);
    // D1057: a flick lifted at once ends on the spiccato (the stops after it then do nothing); D1058: its bow kept for a handover's join.
    if (h.bow && !h.passive && !cancelled) {
      const ms = this.evMs();
      h.bow.lift(ms, this.bowSounds(h));
      const out = h.bow.out(ms);
      if (out) this.lastBow[h.k] = { ...out, ms };
    }
    // D1062: a bent string let back as it is let go.
    if (h.guitar && !h.passive && !cancelled) h.guitar.lift(this.bowSounds(h));
    // D486: lifted on its way to a slide's note (or waiting on it, early): told if the note then goes by unplayed.
    const si = h.slideIn;
    if (si && !cancelled && this.tracks[h.k].notes[si.i]?.state === "pending" && (si.wait || si.best >= SLIDE.tryShare * si.need)) this.slLifted.push({ h, k: h.k, on: si.on, why: si.wait ? "early" : "lifted" });
    const st = h.slTry;
    if (MECH.glenn && st && !cancelled && !h.passive && !h.handed && st.best >= SLIDE.tryShare * st.need && this.tracks[h.k].notes[st.i]?.state === "pending") this.slLifted.push({ h, k: h.k, on: st.on, why: h.gWait ? "early" : "lifted" });
    // D376 (MECH.glenn): the note it gave way to, ringing on (over-legato), stops as it lifts.
    if (MECH.glenn) this.rings.lifted(h, this.chip.ctx.currentTime);
    // D353: after an ornament read on it, the thumb's reference for its next note returns to its landing
    // when it ended within a row of it (D286's "moved" was its shake; a final drift must not change a verdict).
    // D353: the lift ends a written ornament's last leg (a mordent on a short note: the thumb lifts as it comes back): counted, not sounded.
    if (h.orn && h.open && !h.orn.done && this.tickOf(ts) <= h.orn.by) (h.orn.read.tick(this.evMs(), true), this.ornamentLegs(h, this.tickOf(ts), true));
    const ownRef = this.lastBySide[h.side];
    if (h.ornRead && ownRef?.moved && ownRef.y === h.ay && h.lastY !== undefined && Math.abs(h.lastY - h.ay) < this.ladderRow) ownRef.moved = false;
    if (h.note >= 0 && !h.wait) {
      this.lifts.push({ k: h.k, i: h.note, side: h.side, tick: this.tickOf(ts) });
      if (this.lifts.length > 600) this.lifts.splice(0, 200);
    }
    // D262: a line not finished goes on by itself.
    if (h.trace?.queue.length) this.loose.push(h.trace);
    // D334: a prepared thumb let go before its note sounded: unprepared, silent.
    const pw = h.wait?.prep ? h.wait : undefined;
    if (pw && this.tracks[h.k].notes[pw.i]?.state === "pending") this.tap?.({ kind: "prep", what: "let-go", tick: this.tickOf(ts), track: h.k, i: pw.i, midi: this.tracks[h.k].notes[pw.i].midi, side: h.side });
    // D317: the lab may judge a touch taken back as a plain lift (MECH.cancel "lift").
    if (cancelled && MECH.cancel === "lift") (this.cancels++, this.tap?.({ kind: "cancel", tick: this.tickOf(ts), track: h.k, side: h.side, ringsOn: false, mode: "lift" }));
    if (cancelled && MECH.cancel !== "lift") {
      this.cancels++;
      // D289: the system took the touch back (iOS may, when the other thumb lands): no release judged,
      // but for the join the note ended here, so the next note can still be legato.
      // D293: iOS takes a touch back most often when the other thumb lands on it (thumbs overlapping): the
      // note rings on to its written end (or the next note's strike), and the join is judged from there.
      // D308: only while another thumb is down (the overlap that made iOS take it back); a touch taken back
      // alone is let go there, as a lift (it rang on to its written end: a staccato lost).
      const n = this.tracks[h.k].notes[h.note];
      const overlap = MECH.cancel === "always" || this.held.size > 0;
      this.tap?.({ kind: "cancel", tick: this.tickOf(ts), track: h.k, side: h.side, ringsOn: !!(h.open && n?.state === "hit" && overlap), mode: MECH.cancel });
      if (h.open && n?.state === "hit" && overlap) {
        const end = Math.max(this.tickOf(ts), n.on + n.dur);
        this.lastOff = { k: h.k, i: h.note, tick: end, ...(MECH.glenn ? { cancel: true } : {}) };
        const until = this.timeAt(end);
        for (const sd of [...h.sounds, ...(h.fx ?? [])]) sd.stop(Math.max(this.chip.ctx.currentTime, until));
      } else {
        // D318: taken back alone, the note ends here, and for the join too (D289: a cancel counts as a lift):
        // iOS takes the first thumb back a moment before the second lands, and the slur was lost.
        if (MECH.cancelJoins && h.open && n?.state === "hit") this.lastOff = { k: h.k, i: h.note, tick: this.tickOf(ts), ...(MECH.glenn ? { cancel: true } : {}) };
        for (const sd of [...h.sounds, ...(h.fx ?? [])]) sd.stop();
      }
      // D334: a touch taken back counts as the lift for a pull-off.
      if (MECH.prepare && this.proto.id === "ladder") this.prepLift(h, this.tickOf(ts));
      h.open = false;
      return;
    }
    // D218: the note's end judged as it is let go. D364: the note held over as an appoggiatura judged as
    // ending at its written end (the hold past it is the grace); the join into the note from the lift.
    const heldOver = h.open && this.holdingOver(h, this.tickOf(ts));
    if (h.open && heldOver) {
      const n = this.tracks[h.k].notes[h.note];
      this.judgeEnd(h, Math.min(this.tickOf(ts), n.on + n.dur));
      this.lastOff = { k: h.k, i: h.note, tick: this.tickOf(ts) };
    } else if (h.open) this.judgeEnd(h, this.tickOf(ts));
    // D318: a note taken over after its first thumb let go (slideTaken) ends, for the join, as this thumb lets go.
    else if (h.note >= 0 && h.sounds.length && !h.passive && this.tracks[h.k].notes[h.note]?.state === "hit") this.lastOff = { k: h.k, i: h.note, tick: this.tickOf(ts) };
    // D329: WHEN THE OTHER THUMB LIFTS: this release sounds a thumb resting early on the next note.
    if (MECH.waitSounds === "lift" && this.proto.id === "ladder") this.liftSounds(h, this.tickOf(ts));
    // D334, PULL-OFF: this release sounds a thumb prepared on the next note. D427: on a bowed string the
    // note let go then gives way as a slur (held to the new onset, crossing into it: chip.ts giveWay).
    const pulled = MECH.prepare && this.proto.id === "ladder" && this.prepLift(h, this.tickOf(ts));
    const giveWay = pulled && MECH.glenn && touchFamily(preset().id) ? ("slur" as const) : undefined;
    // Flicked upwards as it let go: the swoosh.
    const tr = h.trail;
    if (h.sounds.length && tr.length >= 2) {
      const a = tr[0];
      const b = tr[tr.length - 1];
      const dy = b.y - a.y;
      const dt = Math.max(1, b.t - a.t);
      if (-dy >= SWOOSH_PX && -dy / dt >= SWOOSH_V) {
        for (const sd of h.sounds) sd.stop(this.chip.ctx.currentTime + 0.02);
        for (const sd of h.armed?.own ?? []) sd.stop(Math.max(this.chip.ctx.currentTime + 0.02, (h.armed?.at ?? 0) + 0.05));
        this.chip.swoosh(h.midi, voicing(h.note >= 0 ? this.voiceOf(h.k, h.note) : this.tracks[h.k].voice, this.f.voices.length, true), levelOf(this.heard(h.d0)));
        return;
      }
    }
    // D306: BLUETOOTH MODE: the note scheduled at its written length is cut as the touch lets go (never
    // before it has sounded a moment): the release heard, as on the speaker, a headphones' delay late.
    const a = h.armed;
    const own = a ? a.own.map((sd) => ({ stop: (when?: number) => sd.stop(Math.max(when ?? this.chip.ctx.currentTime, a.at + 0.05)), bend() {} })) : [];
    if (this.pedalDown) this.pedalled.push(...h.sounds, ...(h.fx ?? []), ...own);
    else {
      for (const sd of h.sounds) sd.stop(undefined, giveWay);
      for (const sd of [...(h.fx ?? []), ...own]) sd.stop();
    }
  }

  /** Sounds note i (or what was asked for instead) and grades it. A slide glides on; the piano strikes again. */
  private play(id: number, h: Held, i: number, v: Verdict, slide: boolean, d: number) {
    const notes = this.tracks[h.k].notes;
    // D426: a coulé under way ends with the note struck (its notes ring into it as the slide's slur does).
    h.coule = undefined;
    if (notes[i]) for (const j of chordOf(notes, i)) this.struckBy.set(notes[j], h.side);
    // D218: struck by a new touch or key while the note before still sounds (held by another thumb or
    // key, or let go no more than legatoGapMs before: D289, a smooth handover, not a simultaneity): legato. A slide is
    // not (the owner: "slide is cheap"): it sounds joined but earns nothing and breaks the chain. The
    // notes giving way end here (judged).
    const tk = notes[i].at ?? this.now;
    let over = false;
    for (const [hid, o] of this.held) if (hid !== id && o.k === h.k && o.sounds.length && !o.passive && o.note >= 0) over = true;
    const lo = this.lastOff;
    const lw: LegatoWhy = { judged: false, holding: over, ok: false };
    if (lo && lo.k === h.k && lo.i === this.before(i, h.k)) {
      const p = notes[lo.i];
      lw.gapMs = this.msOf(lo.tick, tk);
      lw.allowedMs = legatoGapMs(this.msOf(p.on, p.on + p.dur));
      // D376 (MECH.glenn): joined as heard, a gap of 25 ms or less (a touch iOS took back: the old window).
      if (MECH.glenn) {
        lw.allowedMs = lo.cancel ? Math.max(lw.allowedMs, GLENN.joinGapMs) : GLENN.joinGapMs;
        if (joinedByEar(lw.gapMs, !!lo.cancel, legatoGapMs(this.msOf(p.on, p.on + p.dur)))) over = true;
      } else if (this.msOf(lo.tick, tk) <= legatoGapMs(this.msOf(p.on, p.on + p.dur))) over = true;
    }
    // D419: the join as judged, for the box's drawing (MusicBox: the blocks meet where the judge heard them joined).
    if (!slide) notes[i].joinedIn = over;
    // D325: the note before's hold, as the player let it go (still down: held to this strike), before its end is judged here.
    const pv = this.before(i, h.k);
    let hold: { sounded: number; toNext: number; gap: number } | null = null;
    const pa = pv >= 0 && notes[pv].state === "hit" ? notes[pv].at : undefined;
    if (pa !== undefined && !slide) {
      let still = false;
      for (const [hid, o] of this.held) if (hid !== id && o.k === h.k && o.note === pv && o.sounds.length) still = true;
      if (still) hold = { sounded: this.msOf(pa, tk), toNext: this.msOf(pa, tk), gap: 0 };
      else if (lo && lo.k === h.k && lo.i === pv) hold = { sounded: this.msOf(pa, lo.tick), toNext: this.msOf(pa, tk), gap: this.msOf(lo.tick, tk) };
    }
    if (h.open) this.judgeEnd(h, tk);
    for (const [hid, o] of this.held) if (hid !== id && o.k === h.k && o.open) this.judgeEnd(o, tk);
    // D293: the thumbs overlapping is a legato as good as a handover; the thumb still down only holds: its
    // glide toward its next note as it lifts took that note early (a slide), and its touch there was a slip.
    if (!slide) for (const [hid, o] of this.held) if (hid !== id && o.k === h.k) o.handed = true;
    const voiceV = voicing(this.voiceOf(h.k, i), this.f.voices.length, true);
    const piano = this.proto.id === "piano";
    const chord = chordOf(notes, i);
    // D293: the note sounds alike however it was struck: no duller for a note right only by its direction
    // (D239), no brighter in CON FUOCO, no octaves in ORGANO PLENO (D181; their points stay).
    const base = dynamic(this.heardAt(d, h.k, notes[i].on));
    // D311: where the thumb landed across its bar shapes the attack (Play.touch), right or wrong alike.
    let expr: Play = { ...base, trill: this.trillNext, muffleable: true, lead: true, envelope: piano ? "piano" : "synth", touch: this.touchFor(h.land, h.k, notes[i].on) };
    // D504: the continuo on the player's bass note where the script has it (by the note's place in the piece alone, right or wrong alike).
    const ct = this.continuo?.at(notes[i].on, this.voiceOf(h.k, i));
    if (ct) expr = { ...expr, continuo: ct };
    // D590: the stage where the player's note falls (by its place in the piece alone, right or wrong alike).
    const sg = this.stage?.at(notes[i].on);
    if (sg) expr = { ...expr, stage: sg };
    // D576: the entry's unison double on the player's note too (by the note's place in the piece alone, right or wrong alike).
    expr = { ...expr, ...this.unisonPlay(this.voiceOf(h.k, i), notes[i].on, voiceV.pan ?? 0) };
    // D577: and the sound's growth with the form on the player's note as on the band's (its shelf and its room; the
    // episodes' veil, a lowpass, the band's alone: the player's held note keeps its own expression stage).
    if (this.growth) {
      const gw = growthAt(this.f, notes[i].on, this.growth);
      expr = { ...expr, tone: (expr.tone ?? 0) + (gw.colour.tone ?? 0), ...(gw.roomMul !== 1 ? { roomMul: (expr.roomMul ?? 1) * gw.roomMul } : {}) };
    }
    // D336: the lab's DYNAMICS (its own touch, never with a reading's level or the dynamics lesson).
    const dynAns =
      this.noteDyn && !slide && expr.touch !== undefined
        ? this.noteDyn({ k: h.k, i, midi: v.ok || v.wrong === undefined ? notes[i].midi : v.wrong, side: h.side, land: h.land ?? TOUCH_NEUTRAL, across: h.across !== undefined && this.proto.layout === "bars" ? barAcross(h.across * this.touchW, this.touchW) : undefined, ts: h.t0 ?? null, gesture: this.gesture ?? (MECH.prepare && lw.holding ? "hammer-on" : undefined), ok: v.ok })
        : null;
    if (dynAns) expr = { ...expr, touch: dynAns.touch, level: (expr.level ?? 1) * dynAns.level };
    // D364: the note after a long appoggiatura softer (the Abzug, Versuch I.2.2 §7) where the instrument has dynamics.
    const appo = this.appo;
    if (appo && !appo.short && !["harpsichord", "organ"].includes(touchKind(preset().id) ?? "")) expr = { ...expr, level: (expr.level ?? 1) * MECH.holdOverSoft };
    // D213: the player's voice as the others: its subject brighter (and its effect), duller during another's entry.
    // D219: WITH KIMIKO ISHIZAKA the player's voice is plain (no subject effects over her piano).
    const sv = v.ok && !this.o.her ? this.subj.shape(this.voiceOf(h.k, i), notes[i].on, voiceV) : null;
    if (sv) expr = { ...expr, ...sv.play, level: (expr.level ?? 1) * (sv.play.level ?? 1) };
    // D508: the player's own subject entries forward, its tone matched (by the note's place in the score, right or wrong alike).
    if (!this.o.her) expr = this.balanced(expr, this.voiceOf(h.k, i), notes[i].on);
    // D262, THE TWO KEYBOARDS: the lower row sounds on the quieter one (the row touched, on a phone; the
    // note's own on a computer); the echo played there, a small bonus.
    if (this.arc?.echo && h.k === 0) {
      const row = this.road ? (h.row ?? 0) : this.rowOf(i, 0);
      if (row === 1) expr = { ...expr, level: (expr.level ?? 1) * ECHO_LEVEL, bright: (expr.bright ?? 0) - ECHO_DARK };
      if (v.ok && this.road && row === 1 && this.rowOf(i, 0) === 1) {
        this.earn("bonus", this.mult);
        this.flash = { text: "ECHO", at: performance.now(), good: true, kind: "legato" };
      }
    }
    // D339, the sampled piano's slurs: the group's first a shade firmer, its second lighter, later ones a
    // little under the first (SLUR_DB): a two-note slur is strong-weak, as Türk and C. P. E. Bach teach it;
    // let go early, its second note ends as a hand lifts (chip.ts damper `slur`). D370 (Glenn's notes §1):
    // only on the notes a reading slurs (slurHere: its first struck, the rest joined from the note before
    // as the thumbs play them), its last lighter still (SLUR_LAST_DB); a legato line the reading does not
    // slur, or with no reading, level. Loudness never tied to right or wrong (the place, not the verdict).
    const slurAt = this.slurHere(h.k, notes[i].on);
    // D376 (MECH.glenn): a slide on a keyboard opens a slur at the note slid from; the joins after it carry it
    // to a detach, the next strong beat (included) or eight notes; on the piano it tapers (only lower, by place).
    const pid = preset().id;
    const fam = exprFamily(pid);
    const kbSlide = MECH.glenn && slide && isKeyboard(pid);
    // D424: the owner's touches, each its own sound on strings, voices and synths (glenn.ts touchFamily,
    // joinedSound): SET-AND-RELEASE (a pull-off, a hold-over's resolution) and a SLIDE the slur (the same
    // bow, one vowel, the mono-synth legato); a JOIN, HANDOFF or OVERLAP a new bow, a soft new syllable, a
    // retrigger. Keyboards and the lute (null) as before. Only the sound: the verdicts are untouched.
    const touchFam = MECH.glenn ? touchFamily(pid) : null;
    const setRelease = this.gesture === "pull-off";
    const joinPlay = (e: Play, joined: boolean): Play => {
      if (piano) return { ...e, legato: false };
      const js = joinedSound(touchFam, joined, setRelease ? "set-release" : slide ? "slide" : "join");
      return { ...e, legato: js.legato, ...(js.slur ? { slur: true } : {}) };
    };
    let gPos = 0;
    if (MECH.glenn) {
      const ss = this.slideSlurOf(h.k);
      if (kbSlide) gPos = ss.slide(pv >= 0 ? notes[pv].on : notes[i].on, notes[i].on);
      else if (!slide) gPos = ss.next(notes[i].on, over);
      else ss.end();
    }
    if (gPos > 0 && fam === "piano") {
      // D426 (replacing D376's taper): a slid note's level continuous across the strip where the thumb is as it
      // sounds (touch-expr.ts pianoHairpinDb, about the line's level: a hairpin over the group); a note joined
      // inside the slur by the other thumb is a landing, its zone its own.
      expr = { ...expr, group: gPos, ...(slide ? { hairpin: true } : {}) };
    } else if (styleOf(preset().id) === "piano" && !slide) {
      const pos = !slurAt ? 0 : slurAt === "first" || !over ? 0 : Math.min(SLUR_DB.length - 1, (this.groupPos.get(h.k) ?? 0) + 1);
      this.groupPos.set(h.k, pos);
      // D385 (the report §3): the slur's shape by its place in the bar (whole-reading.ts slurShapeDb), its first as struck.
      const db = !slurAt ? 0 : slurShapeDb(slurAt === "first" || pos === 0 ? "first" : slurAt, metricPlace((t) => inBar(this.f, t), notes[i].on, this.beat) < 2);
      if (slurAt) expr = { ...expr, group: pos, level: (expr.level ?? 1) * dbToLevel(db) };
    }
    // D385: the piano's line: the reading's level (a whole-piece reading's printed dynamics, its phrase arcs and
    // palette), the thumb's zone about it (touch-expr.ts pianoDb), a reading's accent weighted in the strong zone.
    // D425: the touch's strike (the hard tap), given to the first note it sounds (a slide or a lift strikes nothing).
    const strike = !slide && !h.strikeUsed && this.gesture !== "pull-off" && this.gesture !== "press" ? h.strike : undefined;
    if (strike) h.strikeUsed = true;
    const byTap = !!strike && strike.value !== null && !dynAns;
    // TRIAL (sound.ts EXPRESSIVE_ALL): and on a sustaining sound that can make dynamics (chip.ts landed: Play.lineDb as its level).
    const line = (styleOf(preset().id) === "piano" || expressiveAll(preset().id) || toneAll(preset().id) || registerAll(preset().id)) && expr.touch !== undefined ? this.lineAt(h.k, i) : null;
    // D425: with the hard tap the strong zone no longer gives the accent's weight (the strike does, below); the three zones stay.
    if (line) expr = { ...expr, ...line, ...(byTap ? { accentDb: undefined } : {}) };
    const hardFam: HardFamily = fam;
    const markDb = this.markDbAt(h.k, i);
    let hardLate = false;
    if (byTap && strike.value !== undefined) {
      // Read already (given, or a thumb that landed early and waited): struck at the whole level.
      const db = hardDb(hardFam, strike.value, markDb);
      if (db) expr = { ...expr, level: (expr.level ?? 1) * dbToLevel(db), ...(hardFam === "bowed" || hardFam === "sung" ? { accent: Math.max(expr.accent ?? 0, 0.3) } : {}) };
    } else if (byTap) hardLate = true;
    const pitches = v.ok || v.wrong === undefined ? chord.map((j) => notes[j].midi) : [v.wrong];
    // D1072: a bowed string's slide under MECH.slideGlide "enter" or "speed": the arriving note's own (below), not the sound going on.
    const strSlide = slide && MECH.glenn && MECH.slideGlide !== "follow" && !piano && h.sounds.length === 1 && pitches.length === 1 && this.bowedString(h.k);
    // D1124 (MECH.harpGliss): the harp's slide a fresh pluck (after the glissando's strings, harpTrack), never a glide or a grace.
    const harpSlide = slide && harpNow((sv?.v ?? voiceV).patch) && pitches.length === 1 && !(v.ok && this.ornaments.has(`${this.voiceOf(h.k, i)}:${notes[i].on}`));
    // D213: the subject's effect under the note (the note's own sound below, its last made).
    for (const sd of h.fx ?? []) sd.stop();
    const n1 = notes[i];
    h.fx = sv ? this.subj.layers(this.chip, sv.sn, pitches[0], this.chip.ctx.currentTime, this.timeAt(n1.on + n1.dur) - this.timeAt(n1.on), sv.v, expr.level ?? 1, true) : [];
    // D494: in BLUETOOTH MODE too the touch sounds its note (nothing is on the schedule ahead of it).
    // D321, "connect": the drag's own connection, by the instrument: a glide as long as the drag took, or
    // on a keyboard the coulé or the Schleifer into the note (dragConnect); else the slide glides on as before.
    // D376 (MECH.glenn): over-legato's notes given way to before the last ring no further (never past the next note but one).
    if (MECH.glenn) this.rings.strike(h.k, this.chip.ctx.currentTime);
    if (harpSlide) {
      // D1124 (MECH.harpGliss), THE HARP'S SLIDE: the note slid on to plucked afresh (no pitch slide, no slur: a harpist's), the
      // string slid from left ringing; over a fourth or more the glissando's strings have sounded on the way (harpTrack).
      const now = this.chip.ctx.currentTime;
      for (const sd of h.sounds) sd.stop(now + HARP_GLISS.ringS);
      for (const [, o] of this.held) {
        if (o === h || o.k !== h.k) continue;
        o.passive = true;
        for (const sd of o.sounds) sd.stop(now + HARP_GLISS.ringS);
        o.sounds = [];
      }
      const play: Play = { ...expr, legato: true };
      h.sounds = [this.touchNote(pitches[0], now, HOLD_MAX, sv?.v ?? voiceV, play)];
      h.tone = { v: sv?.v ?? voiceV, play };
      this.tap?.({ kind: "drag", tick: this.now, track: h.k, i, side: h.side, from: h.midi, to: pitches[0], how: h.harp?.done ? "gliss" : "pluck", ...(h.harp?.done ? { fill: h.harp.notes.slice(0, h.harp.done) } : {}), dragMs: h.dragMs ?? 0 });
      h.harp = undefined;
    } else if (slide && !kbSlide && MECH.dragMeaning === "connect" && pitches.length === 1 && this.dragConnect(h, i, pitches[0], expr, sv?.v ?? voiceV)) {
      /* sounded */
    } else if (((slide && slideSoundFor(pid) === "d486") || (!slide && h.slideInFrom !== undefined)) && MECH.glenn && !piano && v.ok && pitches.length === 1 && this.slideColour(h, i, pitches[0], expr, sv?.v ?? voiceV, !slide)) {
      /* D486: the slide's own gesture, by instrument (slide-sound.ts; D501: where the slide sound is "d486"). D488's slide-in from
         silence has no counterpart in the instruments session's sounds: its gesture in both modes. */
    } else if (slide && !piano && !kbSlide && h.sounds.length === 1 && pitches.length === 1 && !strSlide) {
      // D376 (MECH.glenn): the glide timed by the slide (a quarter of its time, 10–90 ms). D424: on strings,
      // voices and synths the portamento has followed the thumb (slideTrack): it lands on the note now (a
      // slide begun before its phase, not followed, glides over its own travel as before).
      if (MECH.glenn && touchFam && h.bent !== undefined) (h.sounds[0].glide?.(pitches[0], SLIDE_TRACK_TAU), (h.bent = undefined));
      else if (MECH.glenn) h.sounds[0].glide?.(pitches[0], slideGlideTau(h.gStillMs !== undefined ? this.evMs() - h.gStillMs : 0));
      else h.sounds[0].glide?.(pitches[0]);
    } else {
      // D376 (MECH.glenn): a keyboard's slide strikes the next note (no bend); the note slid from rings into it (the slur's ring).
      const ownRing = kbSlide ? this.chip.ctx.currentTime + slurRingS(pid) : undefined;
      for (const sd of h.sounds) if (ownRing !== undefined) sd.stop(ownRing);
      else sd.stop();
      // Joined to the note the other thumb still holds: that one gives way. D318: and to the note let go
      // within the legato window (a handover with a hair's gap, or a touch iOS took back): joined as it is
      // judged, the sound too (no fresh attack where the instrument can join; a plucked one plucks).
      let legato = slide || (MECH.joinedSound && over && !piano && v.ok);
      // D427: a JOIN, HANDOFF or OVERLAP on the strings: a new bow (glenn.ts joinedSound), its change heard.
      const bowChange = touchFam === "strings" && !setRelease && !slide;
      // D1058 (MECH.bow): the bow giving way, moving: the new note enters under it as a slur and is decided after (bowing.ts).
      let bowCarry: OutBow | null = null;
      const bowing = bowChange && bowedNow() && !!h.bow;
      // D1063 (MECH.guitar): a join on a guitar is the left hand's (no pick): going up a hammer-on, down a pull-off, a set-and-release
      // a pull-off (guitar.ts lhOf); the note given way to stops at once (one string), not ringing on. Not a slide, a chord or an ornament.
      const gJoin = guitarNow((sv?.v ?? voiceV).patch) && !slide && pitches.length === 1 && !(v.ok && this.ornaments.has(`${this.voiceOf(h.k, i)}:${notes[i].on}`));
      let gFrom: number | undefined;
      for (const [hid, o] of this.held) {
        if (hid === id || o.k !== h.k) continue;
        o.passive = true;
        o.sweep = undefined;
        if (!o.sounds.length) continue;
        legato = true;
        // D334: a PRESS while the other thumb holds: over-legato, both sound until it lifts.
        if (this.gesture === "press") continue;
        if (gJoin && lhOf(o.midi, pitches[0], setRelease)) {
          gFrom = o.midi;
          for (const sd of o.sounds) sd.stop(this.chip.ctx.currentTime + LEFT_HAND.stopS);
          o.sounds = [];
          continue;
        }
        // D376 (MECH.glenn): over-legato: on harpsichord, lute and piano the note given way to rings until its
        // thumb lifts (at least the old join, or inside a slide's slur its ring; at most the cap).
        // D1124 (MECH.harpGliss): a join on the harp a fresh pluck, the string given way to left ringing (a harp's strings ring on).
        if (harpNow((sv?.v ?? voiceV).patch)) {
          for (const sd of o.sounds) sd.stop(this.chip.ctx.currentTime + HARP_GLISS.ringS);
          o.sounds = [];
          continue;
        }
        if (MECH.glenn) {
          const now = this.chip.ctx.currentTime;
          const cap = overHoldS(pid);
          const min = gPos > 1 && cap > 0 ? slurRingS(pid) : GLENN.minRingS;
          if (cap > 0) this.rings.add({ k: h.k, holder: o, stops: o.sounds, min: now + min, max: now + Math.max(cap, min) });
          // D427: on a bowed string a two-thumb join is a bow change: the note given way to stops at the change (chip.ts giveWay).
          else if (bowChange) {
            const out = bowing ? (o.bow?.out(this.evMs()) ?? null) : null;
            const carry = !!out && joinOf(out, 0, 0).kind === "pending";
            if (carry) bowCarry = out;
            for (const sd of o.sounds) sd.stop(now, carry ? "slur" : "bow");
          }
          else for (const sd of o.sounds) sd.stop(now + min);
          o.sounds = [];
          continue;
        }
        // D370: joined inside a reading's slur, the note given way to rings on a little longer (SLUR_HANDOVER_S).
        for (const sd of o.sounds) sd.stop(this.chip.ctx.currentTime + (slurAt === "mid" || slurAt === "last" ? slurHandoverS(preset().id) : 0.03));
        o.sounds = [];
      }
      // D1058: a handover (the bow lifted a moment ago, within the legato gap): its bow as it lifted.
      if (bowing && !bowCarry && legato) {
        const lb = this.lastBow[h.k];
        if (lb && this.evMs() - lb.ms <= 250 && joinOf(lb, 0, 0).kind === "pending") bowCarry = lb;
      }
      if (bowCarry && h.bow) {
        h.bow.joined(bowCarry, this.evMs());
        this.bowNext = { ev: this.evTs, colour: bowCarry.colour };
      } else this.bowNext = null;
      // D205: an ornamented note, struck right, plays its ornament from the moment it is struck, then holds its main note.
      const n0 = notes[i];
      const orn = v.ok && pitches.length === 1 ? this.ornaments.get(`${this.voiceOf(h.k, i)}:${n0.on}`) : undefined;
      // D353: MECH.ornGestures off, the written ornament plays itself (as on a computer's keys).
      const shake = orn && this.proto.platform === "mobile" && MECH.ornGestures ? shakeOf(orn) : null;
      if (orn && shake) {
        // D278: on a phone the ornament is the player's: the main note now, its other notes as the thumb shakes
        // (D353: read by the contour reader from the landing).
        const prev = this.before(i, h.k);
        const v = sv?.v ?? voiceV;
        const play = joinPlay(expr, legato);
        const now = this.chip.ctx.currentTime;
        if (shake.kind === "trill" && styleOf(preset().id) === "piano" && !this.whole) {
          // D385: on the piano a landing on a written trill strikes its upper note at once (Bach's start: no main
          // note first while the shake is read), leaned, then the main note; the shake's trill goes on from there.
          const up = n0.midi + contextSteps(this.f, n0.on, n0.midi, orn.signs).stepAbove(n0.midi);
          const lean = PIANO_TRILL.lean / TRILL_CHARACTERS[trillCharacter(this.beat / (this.tps * this.rate(n0.on)))].rate0;
          const leanS = Math.min(lean, Math.max(0.05, (this.timeAt(n0.on + n0.dur) - this.timeAt(n0.on)) / 3));
          h.sounds = [this.touchNote(up, now, leanS + PIANO_TRILL.overlap, v, { ...play, level: (play.level ?? 1) * 10 ** (PIANO_TRILL.leanDb / 20), dampMul: PIANO_TRILL.dampMul, altSample: n0.midi }), this.touchNote(n0.midi, now + leanS, HOLD_MAX, v, { ...play, legato: true, dampMul: PIANO_TRILL.dampMul, altSample: up })];
          h.upperStruck = true;
        } else h.sounds = [this.touchNote(n0.midi, now, HOLD_MAX, v, play)];
        const read = new ShakeReader({ x: h.ax, y: h.ay, t: this.evMs() }, this.shakeTh());
        h.orn = { ...shake, main: n0.midi, read, moves: 0, v, play, by: n0.on + n0.dur, done: false, sounded: false, signs: orn.signs, prevMidi: prev >= 0 ? notes[prev].midi : undefined };
        this.shakes.of++;
      } else if (orn) {
        const t0 = this.chip.ctx.currentTime;
        const prev = this.before(i, h.k);
        const parts = realiseNote(this.f, orn, n0.on, n0.dur, n0.midi, prev >= 0 ? notes[prev].midi : undefined, this.bpmAt(n0.on));
        // D353: the overlay draws it as it sounds (the player's, written).
        this.performed.set(`${h.k}:${i}`, { kind: /[TtODU]/.test(orn.signs) ? "trill" : /[Mm]/.test(orn.signs) ? "mordent" : /[S$J]/.test(orn.signs) ? "turn" : "short", free: false, band: false, voice: this.voiceOf(h.k, i), step: n0.step, midi: n0.midi, on: n0.on, end: n0.on + n0.dur, parts: parts.map(([pon, pdur, pm]) => [pon - n0.on + this.now, pdur, pm] as [number, number, number]) });
        h.sounds = parts.map(([pon, pdur, pmidi], k) => {
          const at = t0 + (this.timeAt(pon) - this.timeAt(n0.on));
          const last = k === parts.length - 1;
          return this.touchNote(pmidi, at, last ? HOLD_MAX : this.timeAt(pon + pdur) - this.timeAt(pon), sv?.v ?? voiceV, { ...expr, legato: k > 0 || (legato && !piano) });
        });
      } else if (v.ok && pitches.length > 1 && this.tracks[h.k].sweeps?.has(n0.on)) {
        // D258, SWEEP: the lowest now, the rest as the thumb slides up, or by themselves a moment apart.
        const up = [...pitches].sort((a, b) => a - b);
        const play = { ...expr, legato: false };
        h.sounds = [this.touchNote(up[0], this.chip.ctx.currentTime, HOLD_MAX, sv?.v ?? voiceV, play)];
        h.sweep = { queue: up.slice(1), next: this.chip.ctx.currentTime + SWEEP_GAP_S, x: h.ax, slid: 0, voice: sv?.v ?? voiceV, play };
      } else if (v.ok && this.tracks[h.k].traces?.has(n0.on)) {
        // D262, THE LINE: the first note now; the rest as the thumb slides on along the path (or on time by themselves).
        const q = this.tracks[h.k].traces!.get(n0.on)!;
        h.sounds = pitches.map((m) => this.touchNote(m, this.chip.ctx.currentTime, HOLD_MAX, sv?.v ?? voiceV, { ...expr, legato: false }));
        h.trace = { queue: q.map((x) => ({ ...x })), x: h.ax, slid: 0, count: q.length, voice: sv?.v ?? voiceV, play: { ...expr, legato: false } };
      } else {
        // D376 (MECH.glenn): on a voice or a wind, two thumbs re-articulate (a soft new syllable or tongue); a slide glides.
        // D424: not on a SET-AND-RELEASE (the slur on one vowel: no consonant, no new onset).
        const rearticulate = MECH.glenn && fam === "sung" && !slide && legato && !piano && !(touchFam && setRelease);
        const play: Play = rearticulate ? { ...expr, legato: false, soft: Math.max(expr.soft ?? 0, GLENN.rearticSoft) } : joinPlay(expr, legato);
        // D1063: the guitar's left hand on a join (the note before held by the other thumb, or let go within the legato gap).
        const gLh = gJoin && legato ? lhOf(gFrom ?? (pv >= 0 && notes[pv].state === "hit" ? notes[pv].midi : undefined), pitches[0], setRelease) : null;
        const now = this.chip.ctx.currentTime;
        let gPlay: Play = gLh ? { ...play, legato: true, guitar: { lh: gLh, skip: lhSkip(this.gtrPickAt >= 0 ? now - this.gtrPickAt : 0) } } : play;
        // D1072 (MECH.slideGlide): a bowed string's slide: the arriving note entered as a slur with its own sound and level, from
        // the pitch the sound has reached ("enter": the portamento that followed the thumb) or from the note slid from ("speed": the
        // glide into the note timed by the thumb's speed, slide-sound.ts glissMs).
        if (strSlide) {
          const n = notes[i];
          const fromM = MECH.slideGlide === "speed" ? h.midi : (h.bent ?? h.midi);
          const ms = MECH.slideGlide === "speed" ? glissMs((h.slidRows ?? 1) / Math.max(0.01, (h.slidMs ?? 100) / 1000), this.msOf(n.on, n.on + n.dur)) : SLIDE_TRACK_TAU * 1000 * 3.5;
          gPlay = { ...gPlay, legato: true, slur: true, ...(fromM !== pitches[0] ? { glideIn: { cents: (fromM - pitches[0]) * 100, tau: (ms * GLISS.tauPer) / 1000 } } : {}) };
          this.tap?.({ kind: "drag", tick: this.now, track: h.k, i, side: h.side, from: h.midi, to: pitches[0], how: "glide", ms, dragMs: h.slidMs ?? 0 });
          h.bent = undefined;
        }
        h.sounds = pitches.map((m) => this.touchNote(m, now, HOLD_MAX, sv?.v ?? voiceV, gPlay));
      }
      h.tone = { v: sv?.v ?? voiceV, play: { ...expr, legato: !piano } };
      dynAns?.sounded?.(h.sounds, this.chip.ctx.currentTime);
      // D425: the strike read after the onset (the note began at once at its zone's level: no latency): a hard
      // one weighs the note by a 12 ms ramp (chip.ts Sounding.trim, rampTrim), as the Lab's DYNAMICS does.
      if (hardLate && strike) {
        const struck = h.sounds;
        strike.on((s) => {
          const db = hardDb(hardFam, s, markDb);
          if (!db) return;
          const at = this.chip.ctx.currentTime;
          for (const sd of struck) sd.trim?.(dbToLevel(db), at, at + HARD_RAMP_MS / 1000);
        });
      }
      // D293: a note judged wrong sounds as written, at its level: the verdict is seen (it was muffled:
      // darkened to 600 Hz and flattened, which on a phone's speaker all but silenced it).
    }
    // A touch on the screen (not a key) is the next note's reference.
    if (h.trail.length) (this.lastTouch = { side: h.side, y: h.ay }), this.remember(h.side, { y: h.ay, step: this.tracks[h.k].notes[i].step, tick: this.now }), this.runLanding(h.k, i, h.ay);
    h.midi = pitches[0];
    h.note = i;
    h.chord = chord;
    // D486: the thumb's own frame for its slides: its landing's offset from the note it landed on.
    if (!slide && this.rows && this.proto.id === "ladder") (h.slOff = h.ay - this.drawnY(notes[i])), (h.slTry = undefined), (h.slFollow = undefined);
    // D353: the shake's landing (a free ornament's reader starts from here).
    h.strikeMs = this.evMs();
    h.d0 = d;
    const n = notes[i];
    const at = performance.now();
    this.marks.push({ tick: this.now, step: v.ok || v.wrong === undefined ? n.step : stepNear(v.wrong, n), ok: v.ok });
    if (this.marks.length > 400) this.marks.splice(0, 100);
    // D317: the verdict told to the lab, with why (LADDER's height, the join).
    // D328: the band told when the player struck (a wait ends; FOLLOWS: the lateness relative to the band).
    if (this.bandT && !slide) this.bandT.struck(n.on, this.evTs !== null ? this.chip.heard() - (this.wall() - this.evTs) / 1000 : this.chip.heard(), v.ok);
    // D334 (B+): how the note was sounded: a landing while the other thumb holds is a hammer-on.
    const gesture = !MECH.prepare || slide ? undefined : (this.gesture ?? (lw.holding ? "hammer-on" : undefined));
    const tapNote = (ok: boolean, perfect: boolean, offMs: number) =>
      this.tap?.({ kind: "note", tick: n.at ?? this.now, track: h.k, i, midi: n.midi, side: h.side, ok, why: v.why, wrongMidi: v.wrong, offMs, perfect, slide, lane: v.lane, ladder: slide ? undefined : this.ladderWhy, legato: slide && !lw.drag && !MECH.glenn ? undefined : lw, ...(gesture ? { gesture } : {}) });
    if (!v.ok) {
      tapNote(false, false, (this.timeAt(n.at ?? this.now) - this.timeAt(n.on)) * 1000);
      for (const j of chord) Object.assign(notes[j], { state: "miss", wrong: true });
      this.slip(WRONG_WORTH);
      this.grade = { text: "✕", at, side: h.side, why: v.why ?? "gesture" };
      return;
    }
    // D293: the others follow the player's loudness only where it is heard.
    if (this.touchDynamics) this.feel += (d - this.feel) * 0.25;
    // As heard (D191: the final ritard included; the steady tempo made PERFECT up to 22% wider there).
    const offMs = (this.timeAt(n.at ?? n.on) - this.timeAt(n.on)) * 1000;
    // D299: how early or late each struck note was, as heard (BLUETOOTH MODE's delay retuned after the run: headphones.ts driftOf).
    if (this.bt && !slide) this.btOffsets.push(offMs);
    // D325b: expressive time: a late strike where a musician delays on purpose is still PERFECT (intention.ts).
    let grace: Grace | null = null;
    // D329: RELATIVE, PERFECT scaled by the note's own time between notes.
    const perfMs = this.relAt(MECH.perfectMs, h.k, i);
    if (Math.abs(offMs) > perfMs && offMs > 0 && !slide) {
      const g = this.graceFor(h.k, i);
      if (g.why && offMs <= g.ms) grace = g.why;
    }
    // An agogic delay before: this strike back on the pulse keeps it PERFECT, else it was GOOD after all.
    const due = this.agogicDue;
    if (due && due.k === h.k && !slide) {
      this.agogicDue = null;
      if (Math.abs(offMs) > perfMs && grace !== "breath" && grace !== "broaden") {
        this.perfects--;
        this.goods++;
        this.graces.agogic--;
        this.graces.revoked++;
        this.score -= due.refund;
        // D445: every change to the score shown: the half taken back where it went.
        this.pops.push({ tick: n.on, step: n.step, text: `−${Math.round(due.refund)}`, at: performance.now(), gold: false });
        this.earned.notes -= due.refund;
      }
    }
    // D364: sounded by an appoggiatura's lift: unjudged for time (its moment the player's).
    const perfect = Math.abs(offMs) <= perfMs || grace !== null || !!appo;
    if (grace) this.graces[grace]++;
    this.combo++;
    this.hits++;
    this.streak++;
    this.sinceSlip++;
    this.maxStreak = Math.max(this.maxStreak, this.streak);
    // D198: the crowd warms; a long run called out, every fifty.
    // D445: the crowd hears a right note (a GOOD a little less than a PERFECT).
    this.hearCrowd(perfect ? 1 : GOOD_WORTH);
    this.flames.push({ i, at, k: h.k, lane: v.at, grade: v.lane });
    if (this.flames.length > 24) this.flames.splice(0, 12);
    if (this.streak % 50 === 0) this.banner = { text: `${this.streak} NOTE STREAK!`, at };
    // D445: the streak bonus: +10% every STREAK_STEP_NOTES right notes in a row, up to +50%.
    if (++this.stepRun >= STREAK_STEP_NOTES && this.streakLevel < STREAK_STEPS) (this.streakLevel++, (this.stepRun = 0), (this.mult = streakFactor(this.streakLevel)));
    if (this.streak === FUOCO_NOTES) this.banner = { text: "CON FUOCO!", at };
    // D445: ORGANO PLENO is light and sound only (no doubling).
    h.pts = (perfect ? 2 : 1) * this.mult;
    // D239: the planned lane scores in full; the right direction in another lane half (the streak and
    // the multiplier kept). D482: its chime gone (a sound added for a right grade is a loudness tied to right).
    if (v.lane === "relative") (h.pts *= RELATIVE_SHARE), this.laneTally.relative++;
    if (grace === "agogic") this.agogicDue = { k: h.k, refund: h.pts / 2 };
    if (v.lane === "exact") this.laneTally.exact++;
    h.open = true;
    // D218: a note joined in the score, struck legato: counted (the lessons, the LEGATO CHAIN feat, the
    // slur drawn), along an unbroken chain. D325: it no longer scores more (intention.ts, below).
    const step = Math.max(...chord.map((j) => notes[j].step));
    let artAdd = 0;
    // D272: the reading: what it asks of this subject note (its place in the subject), and of the join into it.
    const rd = v.ok && !slide ? this.o.reading : null;
    // D391: a whole-piece reading asks every note of the line as the box draws it (whole-marks.ts wholeAsk), the subject's too.
    const whole = !!rd && this.wholeAsking();
    const place = rd && !whole ? this.readingIndex().get(`${h.k}:${n.on}`) : undefined;
    const ask = whole ? this.wholeAskOf(h.k, i) : rd && place !== undefined ? rd.notes[place] : undefined;
    const askJoin = whole ? this.wholeJoinInto(h.k, i) : rd && place !== undefined && place > 0 ? rd.notes[place - 1]?.join : null;
    // D325b: a breath (after a written rest, or after a cadence's arrival): the lift before it is never
    // judged (never NOT JOINED); joined there all the same, the legato is counted.
    const breath = this.breathAt(i, h.k);
    let legatoNow = false;
    if (this.joinedAt(i, h.k) && askJoin !== false && (!breath || (!slide && over && pv >= 0 && notes[pv].state === "hit"))) {
      this.art.legatoOf++;
      const p = this.before(i, h.k);
      lw.judged = true;
      lw.ok = !slide && over && p >= 0 && notes[p].state === "hit";
      lw.prevRight = p >= 0 && notes[p].state === "hit";
      // D321, "connect": a drag counts as joined (the legato credited, the chain kept as it is) and earns nothing more.
      const connected = slide && !MECH.glenn && MECH.dragMeaning === "connect" && p >= 0 && notes[p].state === "hit";
      // D376 (MECH.glenn): a slide makes a slur: joined, the chain kept going (it earns nothing more).
      const slurred = MECH.glenn && slide && p >= 0 && notes[p].state === "hit";
      if (slurred) lw.ok = true;
      if (connected) {
        lw.ok = true;
        lw.drag = true;
        this.art.legato++;
      } else if (((!slide && over) || slurred) && p >= 0 && notes[p].state === "hit") {
        this.chain++;
        this.art.legato++;
        this.art.chain = Math.max(this.art.chain, this.chain);
        legatoNow = true;
        this.ties.push({ k: h.k, a: p, b: i, at });
        if (this.ties.length > 12) this.ties.splice(0, 6);
      } else this.chain = 0;
    }
    // D325: ARTICULATION by intention: the join into this note as the reading marks it, else consistent
    // with the player's own touch on notes of that value; a bonus the same for every touch, capped.
    if (this.joinedAt(i, h.k) && !breath && !slide && pv >= 0 && notes[pv].state === "hit" && !notes[i - 1]?.ride) {
      let ok: boolean | null = null;
      let word = "";
      if (askJoin === true) (ok = over), (word = "LEGATO");
      else if (askJoin === false) (ok = !over), (word = "DETACHED");
      else if (hold) {
        const raw = holdOf(hold.sounded, hold.toNext, hold.gap);
        const eff = holdOf(hold.sounded, hold.toNext, hold.gap, true);
        ok = this.sense.judge(valueClass(notes[pv].dur, this.beat), eff, raw);
        word = touchStyle(eff);
      }
      if (ok !== null) {
        this.art.touchOf = (this.art.touchOf ?? 0) + 1;
        if (ok) {
          this.art.touchOk = (this.art.touchOk ?? 0) + 1;
          this.artChain++;
          artAdd = artRoom(artBonus(h.pts, this.artChain), this.score + h.pts, this.earned.articulation);
          h.pts += artAdd;
          // D419 (the audit): the streak of one touch kept is SAME TOUCH ×n; LEGATO ×n is the legato chain alone (the left bar).
          const text = this.artChain > 1 ? `SAME TOUCH ×${this.artChain}` : word;
          this.flash = { text, at, good: true, kind: "legato" };
          this.pops.push({ tick: n.on, step, text, at, gold: false, from: { tick: notes[pv].on, step: notes[pv].step }, ink: LEGATO_INK });
        } else this.artChain = 0;
      }
    } else if (legatoNow) {
      const text = this.chain > 1 ? `LEGATO ×${this.chain}` : "LEGATO";
      this.flash = { text, at, good: true, kind: "legato" };
    }
    // D268: the score sheet: the note's own points and its articulation's apart; its timing counted.
    this.earn("notes", h.pts - artAdd);
    this.earn("articulation", artAdd);
    if (perfect) this.perfects++;
    else this.goods++;
    // D332: a note right only by the run rule: its points kept aside, should the run's trend fail.
    if (!slide && this.runOnly) this.runAccepted.set(`${h.k}:${i}`, { pts: h.pts - artAdd, art: artAdd, perfect, side: h.side, legatoOf: lw.judged, legato: legatoNow, held: 0, heldN: 0, heldOfN: 0, clean: 0, cleanOf: 0 });
    this.runOnly = false;
    if (!slide) this.thumbNote(h.side, n.on, d);
    if (rd) {
      if (place !== undefined || whole) {
        // Joined or detached into it as the reading says; its accent. D338: loudness is never judged
        // (the subject's level and the reading's dynamics sound, they are not asked of the thumbs).
        if (askJoin === true) this.styled(legatoNow, at);
        // D419 (the audit): DETACHED asked only where the score has no rest already (a free ✓ before).
        if (askJoin === false && this.joinedAt(i, h.k)) this.styled(!over, at, "DETACHED ✓");
        // D338: the accent by time (accent.ts): on time or leaned, the note before let go; held, judged at its end.
        if (ask?.accent) {
          const joinedBefore = this.joinedAt(i, h.k) && pv >= 0 && notes[pv].state === "hit";
          const gap = !joinedBefore ? null : lw.holding ? "held" : (lw.gapMs ?? null);
          // D385: weight on time (accent.ts accentWeighted): struck in the strong zone, within PERFECT; D338's
          // lean and silence only under the Lab's CLASSIC mechanics.
          // D425: the hard tap, within the GOOD window, anywhere across the strip; no strength read: the strong zone, within GOOD.
          // D419 (the audit): Glenn's accent judged at the strike, ACCENT ✓ shown there (a strength still being read, 3-36 ms
          // after the touch: shown as it comes).
          if (MECH.glenn) {
            if (slide) this.styled(false, at, "ACCENT ✓");
            else {
              const win = this.goodWinMs(h.k, i);
              const by = (hard: boolean | null): AccentBy => (hard !== null ? { hard } : this.strengthAsked() ? { zone: h.land ?? TOUCH_NEUTRAL } : null);
              const read = strike?.value;
              if (strike && read === undefined) strike.on((sv) => this.styled(accentWeighted(offMs, win, by(sv === null ? null : hardForAccent(sv))) === null, at, "ACCENT ✓"));
              else this.styled(accentWeighted(offMs, win, by(strike && read !== null && read !== undefined ? hardForAccent(read) : null)) === null, at, "ACCENT ✓");
            }
          } else {
            const why = slide ? "joined" : (accentTimely(offMs, perfMs, this.msOf(n.on, n.on + this.beat)) ?? accentSeparated(gap));
            h.wantAccent = { why };
          }
        }
        if (ask?.short) h.wantShort = true;
      }
    }
    // D385: a whole-piece reading's accents and marcatos on the player's other notes too (every bar, not only the
    // subject's). D391: asked above with its other marks (wholeAsk: ">", "^", sfz), the subject's included.
    // D186: the points rise from the note.
    this.pops.push({ tick: n.on, step, text: `+${ptsText(h.pts)}`, at, gold: perfect });
    if (this.pops.length > 40) this.pops.splice(0, 20);
    this.grade = perfect ? { text: "PERFECT", at, side: h.side } : { text: "GOOD", lean: offMs < 0 ? -1 : 1, at, side: h.side };
    if (appo) this.flash = { text: "APPOGGIATURA", at, good: true, kind: "legato" };
    // D364: the appoggiatura drawn over its note (D353's overlay): the held note on its row from the beat, then the note from the lift.
    if (appo) this.performed.set(`${h.k}:${i}`, { kind: "appoggiatura", free: true, band: false, voice: this.voiceOf(h.k, i), step: n.step, midi: n.midi, on: n.on, end: n.on + n.dur, parts: [[n.on, Math.max(1, tk - n.on), appo.grace], [tk, Math.max(1, n.on + n.dur - tk), n.midi]] });
    tapNote(true, perfect, offMs);
  }

  /**
   * A slip. D249 (small mistakes don't cost the whole run): the streak and the combo lose a quarter (at
   * least SLIP_LOSS_MIN), and the multiplier falls a step only on a slip within SLIP_NEAR notes (right
   * ones) of the slip before. CON FUOCO lasts while the streak holds FUOCO_NOTES. The feats that mean
   * "no mistakes" count the slips themselves (`slips`, the wrong and missed notes), never the streak.
   */
  private slip(worth = 0, span?: number) {
    this.slips++;
    this.chain = 0;
    // D445: the crowd hears it (a wrong note less badly than one let go by). D860: a tap on no note for STRAY_SPAN_S.
    this.hearCrowd(worth, span, true);
    const fuoco = this.streak >= FUOCO_NOTES;
    this.streak = slipLoss(this.streak);
    this.combo = slipLoss(this.combo);
    if (fuoco && this.streak < FUOCO_NOTES) this.banner = null;
    // D445: the streak bonus a step down (never to nothing at once), its next step counted afresh.
    this.streakLevel = Math.max(0, this.streakLevel - 1);
    this.stepRun = 0;
    this.mult = streakFactor(this.streakLevel);
    this.sinceSlip = 0;
  }
  /** D249: the right notes since the last slip (none yet: Infinity). */
  private sinceSlip = Infinity;

  /** The entries of the subject in the voices played: captured once every note of one is played right; lost at a slip. */
  private judgeEntries() {
    // D445: every entry pays by the share of its notes right, once all of them are judged (no all-or-nothing).
    for (const e of this.entries) {
      if (e.paid !== undefined) continue;
      const ns = (this.line ? this.tracks.flatMap((t) => t.notes.filter((n) => n.voice === e.voice)) : this.tracks[e.k].notes).filter((n) => !n.ride && e.ons.includes(n.on));
      if (!ns.length || ns.some((n) => n.state === "pending")) continue;
      e.paid = ns.filter((n) => n.state === "hit").length / ns.length;
      const pts = Math.round(ENTRY_POINTS * e.paid * this.mult);
      if (pts > 0) this.earn("subjects", pts), this.pops.push({ tick: e.on, step: ns[0].step, text: `+${pts}`, at: performance.now(), gold: e.paid === 1 });
    }
    for (const e of this.entries) {
      if (e.state !== "open") continue;
      // D191: the riding notes are not the player's to capture.
      // D217: SUBJECT's entry over both lines (its older part may go on in the lower row).
      const notes = (this.line ? this.tracks.flatMap((t) => t.notes.filter((n) => n.voice === e.voice)) : this.tracks[e.k].notes).filter((n) => !n.ride && e.ons.includes(n.on));
      if (notes.some((n) => n.state === "miss")) {
        e.state = "lost";
        if (this.isBoss(e)) this.banner = { text: "THE BOSS GOT AWAY", at: performance.now() };
        continue;
      }
      if (notes.length && notes.every((n) => n.state === "hit")) {
        e.state = "captured";
        // D445: its points paid above, by its share (the whole of them here).
        // D186: it bursts; the voice's last entry is its BOSS.
        const boss = this.isBoss(e);
        this.bursts.push({ at: performance.now(), points: notes.map((n) => ({ tick: n.on, step: n.step })), boss });
        if (this.bursts.length > 8) this.bursts.shift();
        // ORGANO PLENO until the next entry, in any voice.
        // (the first entry still to come: the next has often begun before this one ends)
        const next = this.f.entries.map((x) => x.on).filter((on) => on > this.now).sort((a, b) => a - b)[0];
        this.plenoUntil = next ?? this.f.length;
        this.banner = { text: boss ? "BOSS DEFEATED!" : "ORGANO PLENO!", at: performance.now() };
      }
    }
  }

  /**
   * D217, SUBJECT: each stretto announced a beat before it begins (STRETTO!, the painter's two-row
   * cue), and cleared when every struck note of both lines within it is right: a bonus twice an
   * entry's (STRETTO ×2); its entries are captured as usual.
   */
  readonly strettoState: ("coming" | "open" | "cleared" | "lost")[] = [];
  private judgeStrettos() {
    const ss = this.line?.strettos ?? [];
    ss.forEach((s, j) => {
      const st = this.strettoState[j] ?? "coming";
      if (st === "coming" && this.now >= s.on - this.beat && this.now < s.end) {
        this.strettoState[j] = "open";
        this.banner = { text: "STRETTO!", at: performance.now() };
      }
      if (this.strettoState[j] !== "open") return;
      const notes = this.tracks.flatMap((t) => t.notes.filter((n) => !n.ride && n.on >= s.on && n.on < s.end));
      if (notes.some((n) => n.state === "miss")) this.strettoState[j] = "lost";
      else if (notes.length && notes.every((n) => n.state === "hit")) {
        this.strettoState[j] = "cleared";
        this.earn("subjects", 40 * this.mult);
        this.banner = { text: "STRETTO ×2!", at: performance.now() };
      }
    });
  }

  /**
   * D194: a cadence reached while the player's run holds (no slip since the last one) is a small
   * bonus, named: the music's own punctuation, rewarded.
   */
  private cadenceAt = 0;
  private judgeCadences() {
    const cads = this.f.cadences ?? [];
    while (this.cadenceAt < cads.length && cads[this.cadenceAt].on <= this.now) {
      const c = cads[this.cadenceAt++];
      // D249: the run held, four right notes at least since the last slip (the streak no longer falls to 0).
      if (c.on < this.entry || c.on > this.end || this.streak < 4 || this.sinceSlip < 4) continue;
      this.earn("cadences", 10 * this.mult);
      this.banner = { text: cadenceName(c), at: performance.now() };
    }
  }

  /**
   * D198, after Guitar Hero: the crowd (0 to 1; D445: the meter of the crowd listening to the last dozen
   * notes, scoring.ts Crowd; empty, the run fails); the hits' flames; the sustain (a long note held after it
   * is struck: D445, marked held, no points of its own: HELD pays it once at its release).
   */
  crowd = CROWD_START;
  /** D445: the crowd listening (scoring.ts Crowd); `crowd` is its meter, 0 the crowd leaving. */
  private listeners = new Crowd();
  /** D860: heard on the music's clock; `span`, the seconds a fault between the notes stands for (a note's own: the time since the last, scoring.ts Crowd). */
  private hearCrowd(worth: number, span?: number, fault = false) {
    // A fault always cools the crowd, however cold it already is (never above half its level).
    this.listeners.hear(fault ? Math.min(worth, this.listeners.level / 2) : worth, this.timeAt(this.now), span);
    this.crowd = this.listeners.meter();
  }
  /** D445: the streak bonus's level (0..STREAK_STEPS) and the right notes toward its next step. */
  streakLevel = 0;
  private stepRun = 0;
  failedAt: number | null = null;
  /** D239: lane: the lane struck (HIGHWAY), grade: its note's lane grade. */
  readonly flames: { i: number; at: number; k?: number; lane?: number; grade?: LaneGrade }[] = [];
  /** D239: the notes right in their planned lane, and right only by their direction. */
  readonly laneTally = { exact: 0, relative: 0 };
  private sustainAt = 0;
  private sustain() {
    const dt = this.now - this.sustainAt;
    this.sustainAt = this.now;
    if (dt <= 0 || dt > this.beat) return;
    for (const h of this.held.values()) {
      if (h.note < 0 || !h.sounds.length) continue;
      const n = this.tracks[h.k].notes[h.note];
      if (n.state !== "hit" || n.dur < this.beat || this.now >= n.on + n.dur || this.now < n.on) continue;
      n.held = true;
      // D445: a held note is paid once, by HELD at its release (D218); the sustain earns nothing.
    }
  }
  /**
   * D218, articulation: legato where the score joins the notes (a bonus growing along an unbroken
   * chain), a note held its written length (HELD) or let go far too soon (SHORT), a rest respected
   * (CLEAN) or held through (REST!). Counted for the result screen.
   */
  readonly art: ArtStats = { legato: 0, legatoOf: 0, chain: 0, held: 0, heldOf: 0, clean: 0, cleanOf: 0 };
  /** The legato chain now (legato strikes in a row). */
  chain = 0;
  /** D325: the player's touch, inferred; the run of joins consistent with it (or with the reading's marks). */
  readonly sense = new TouchSense();
  artChain = 0;
  /** D325b: the strikes PERFECT by expressive time, by grace; agogic delays taken back (the next note not back on the pulse). */
  readonly graces = { agogic: 0, breath: 0, broaden: 0, revoked: 0 };
  /** D325b: an agogic delay waiting for the next strike in its voice to come back on the pulse (its points' PERFECT half, to take back). */
  private agogicDue: { k: number; refund: number } | null = null;
  /** D325b: how late note i of track k may be struck and be PERFECT, and why (intention.ts graceMs). */
  private graceFor(k: number, i: number): { ms: number; why: Grace | null } {
    const n = this.tracks[k].notes[i];
    const strong = strongBeat(this.f, n.on);
    return graceMs({
      beatMs: this.msOf(n.on, n.on + this.beat),
      strong,
      dissonant: !strong && dissonantAt(this.f, this.voiceOf(k, i), n.on, n.midi),
      breath: this.breathAt(i, k),
      toEndBars: this.closeAt === null ? Infinity : (this.closeAt - n.on) / this.f.barTicks,
    });
  }
  /** D384: the tick this run broadens toward (the piece's end, a cadence closing it), or null (intention.ts broadenClose). */
  private closeMemo: number | null | undefined;
  private get closeAt(): number | null {
    if (this.closeMemo === undefined) this.closeMemo = broadenClose({ from: this.entry, until: this.end - this.beat, length: this.f.length, barTicks: this.f.barTicks, cadences: this.f.cadences, fermatas: this.f.fermatas });
    return this.closeMemo;
  }
  /** D325b: the window options for track k, an agogic note's late side leaning (lanes.ts LaneOptions.lean); on LADDER's split windows only. */
  private leanMemo: (LaneOptions | undefined)[] = [];
  private leanOpt(k: number): LaneOptions {
    if (!this.opt.split || !MECH.agogicShare) return this.opt;
    const memo = this.leanMemo[k];
    if (memo && memo.early === this.opt.early && memo.late === this.opt.late) return memo;
    const notes = this.tracks[k]?.notes ?? [];
    const lean = new Map<number, number>();
    notes.forEach((n, i) => {
      if (n.ride || lean.has(n.on)) return;
      if (strongBeat(this.f, n.on) || dissonantAt(this.f, this.voiceOf(k, i), n.on, n.midi)) lean.set(n.on, MECH.agogicShare * this.beat);
    });
    return (this.leanMemo[k] = { ...this.opt, lean: (on: number) => lean.get(on) ?? 0 });
  }
  /** D325b: note i comes after a breath: a written rest before it (the run's first note too), or a cadence's arrival in the note before. */
  breathAt(i: number, k = 0): boolean {
    const notes = this.tracks[k].notes;
    if (this.restBefore(i, k) > 0) return true;
    const p = this.before(i, k);
    return p >= 0 && afterCadence(this.f, notes[p].on, notes[i].on);
  }
  /** The last articulation called (a short word under the verdict). */
  flash: ArtFlash | null = null;
  /** D384 (Mario 1): the last reading verdict (DETACHED ✓, ACCENT ✓, SHORT ✓), drawn over the articulation's word. */
  readingWord: ArtFlash | null = null;
  /** The legato strikes, for the slur drawn between the two notes (note a to note b of track k). */
  readonly ties: { k: number; a: number; b: number; at: number }[] = [];
  /** The last note let go (its track, index and tick): a strike just after it is still legato. */
  /** D376: `cancel`, ended by a touch the system took back (joined by the old window under MECH.glenn). */
  private lastOff: { k: number; i: number; tick: number; cancel?: boolean } | null = null;
  /** Milliseconds between two ticks, as heard. */
  /** D261: a note drawn with a tail and held (a prelude's: PRELUDE_TAP_MS or more; elsewhere a beat or more). */
  tailed(n: { on: number; dur: number }): boolean {
    return this.f.kind === "prelude" ? this.msOf(n.on, n.on + n.dur) >= PRELUDE_TAP_MS : n.dur >= this.beat;
  }
  private msOf(a: number, b: number) {
    return (this.timeAt(b) - this.timeAt(a)) * 1000;
  }
  /** D329: the passage's usual time between struck notes (ms, the median; track 0), RELATIVE's measure for the windows. */
  private ioiMedian = 360;
  /** D329: the thumb that struck each note (the double contact the same thumb's only: MECH.doubleSameThumb). */
  private struckBy = new WeakMap<LaneNote, Side>();
  /** D329: the time (ms) from note i to its nearer struck neighbour in its track, RELATIVE's measure for a note's own windows. */
  private ioiOf(k: number, i: number): number {
    const notes = this.tracks[k]?.notes;
    const n = notes?.[i];
    if (!notes || !n) return this.ioiMedian;
    let prev = -Infinity;
    let next = Infinity;
    for (const x of notes) {
      if (x.ride) continue;
      if (x.on < n.on && x.on > prev) prev = x.on;
      if (x.on > n.on && x.on < next) next = x.on;
    }
    const a = prev > -Infinity ? this.msOf(prev, n.on) : Infinity;
    const b = next < Infinity ? this.msOf(n.on, next) : Infinity;
    const g = Math.min(a, b);
    return Number.isFinite(g) ? g : this.ioiMedian;
  }
  /** D329: a note's window (ms as set): ABSOLUTE as set, RELATIVE scaled by its own time between notes. */
  private relAt(ms: number, k: number, i: number): number {
    return MECH.timing === "relative" ? relMs(ms, this.ioiOf(k, i)) : ms;
  }
  /** D370: note i joined from the note before inside one of the reading's slurs (the road's ⌒ only there). */
  slurredInto(i: number, k = 0): boolean {
    const n = this.tracks[k].notes[i];
    const role = n ? this.slurHere(k, n.on) : null;
    return role === "mid" || role === "last";
  }
  /** D218: note i joined in the score to the note before it (any note, the riders too; no rest between). */
  joinedAt(i: number, k = 0): boolean {
    const notes = this.tracks[k].notes;
    const n = notes[i];
    if (!n || n.ride || (i > 0 && notes[i - 1].on === n.on) || this.before(i, k) < 0) return false;
    // The note just before by onset (a chord by its longest).
    let end = -Infinity;
    let j = i - 1;
    while (j >= 0 && notes[j].on === n.on) j--;
    if (j < 0) return false;
    for (let q = j; q >= 0 && notes[q].on === notes[j].on; q--) end = Math.max(end, notes[q].on + notes[q].dur);
    return n.on - end < this.beat / 4;
  }
  /** The note after note i: whether it rides (D191: then the end of note i is not the player's), and the rest before it. */
  private after(i: number, k: number): { riders: boolean; rest: number } {
    const notes = this.tracks[k].notes;
    let j = i + 1;
    while (j < notes.length && notes[j].on === notes[i].on) j++;
    if (j >= notes.length) return { riders: false, rest: 0 };
    return { riders: !!notes[j].ride, rest: restAfter(notes, i) };
  }
  /** D218: a held note gone on past the rest written after it (its tolerance included). */
  private overstays(h: Held): boolean {
    const n = this.tracks[h.k].notes[h.note];
    if (!n) return false;
    const { riders, rest } = this.after(h.note, h.k);
    if (riders || rest < this.beat / 4) return false;
    const len = this.msOf(n.on, n.on + n.dur);
    const restMs = this.msOf(n.on + n.dur, n.on + n.dur + rest);
    return this.msOf(n.on, this.now) > releaseVerdict(len, len, restMs).deadline;
  }
  /** D218: the end of a note struck right (let go, given way to the next, or held into a rest), judged once. */
  private judgeEnd(h: Held, off: number) {
    h.open = false;
    const notes = this.tracks[h.k].notes;
    const i = h.note;
    const n = notes[i];
    if (!n || n.state !== "hit") return;
    release(notes, i, off);
    this.lastOff = { k: h.k, i, tick: off };
    const { riders, rest } = this.after(i, h.k);
    const len = this.msOf(n.on, n.on + n.dur);
    // D338: the reading's accent: struck on time or leaned, not joined from the note before, and held.
    if (h.wantAccent) {
      const wa = h.wantAccent;
      const held = MECH.glenn ? null : accentHeld(this.msOf(n.on, off), len, { riders, short: h.wantShort });
      h.wantAccent = undefined;
      const settle = () => this.styled((wa.why ?? held) === null, performance.now(), "ACCENT ✓");
      // D425: a strike still being read (a note let go within a few ms): its verdict once read.
      if (wa.pending) wa.then = settle;
      else settle();
    }
    if (riders) return;
    // D261: a prelude's tap (no tail) is not judged for its release.
    if (this.f.kind === "prelude" && len < PRELUDE_TAP_MS) return;
    const restMs = rest >= this.beat / 4 ? this.msOf(n.on + n.dur, n.on + n.dur + rest) : 0;
    // D325: HELD's bounds by the player's touch on notes of this value.
    const r = releaseVerdict(len, this.msOf(n.on, off), restMs, heldBounds(this.sense.touchFor(valueClass(n.dur, this.beat)) ?? this.sense.touch));
    const at = performance.now();
    // D272: a note the reading wants short: let go early it is right (no SHORT), held it is not.
    if (h.wantShort) {
      h.wantShort = false;
      const short = this.msOf(n.on, off) < len * 0.6;
      this.styled(short, at, "SHORT ✓");
      if (short) return;
    }
    const step = Math.max(...chordOf(notes, i).map((j) => notes[j].step));
    if (r.rest === "over") {
      // Held through the rest: the crowd cools, the chain is broken (no slip: the note was right).
      this.art.cleanOf++;
      this.chain = 0;
      this.hearCrowd(0.5, STRAY_SPAN_S, true);
      this.flash = { text: "REST!", at, good: false, kind: "rest" };
      return;
    }
    let pts = 0;
    let word: ArtFlash | null = null;
    // D332: a note right by the run rule alone: its end's credit kept aside too, should the run fail.
    const ra = this.runAccepted.get(`${h.k}:${i}`);
    const art0 = { held: this.art.held, heldOf: this.art.heldOf, clean: this.art.clean, cleanOf: this.art.cleanOf };
    if (r.hold !== "none") this.art.heldOf++;
    if (r.hold === "short") {
      /* D445: TOO SOON: no cost to the crowd (the note was right). */
      // D419 (the audit): the fault is TOO SOON, so SHORT means one thing (the dot, lift early, done right: SHORT ✓).
      word = { text: "TOO SOON", at, good: false, kind: "short" };
    } else if (r.hold === "held") {
      this.art.held++;
      pts += holdBonus(n.dur / this.beat) * this.mult;
      word = { text: "HELD", at, good: true, kind: "held" };
    }
    if (r.rest !== "none") {
      this.art.cleanOf++;
      this.art.clean++;
      if (r.rest === "clean" && r.hold !== "short") {
        pts += this.mult;
        word = { text: word ? "HELD · CLEAN" : "CLEAN", at, good: true, kind: "clean" };
      }
    }
    if (ra) {
      ra.held += pts;
      ra.heldN += this.art.held - art0.held;
      ra.heldOfN += this.art.heldOf - art0.heldOf;
      ra.clean += this.art.clean - art0.clean;
      ra.cleanOf += this.art.cleanOf - art0.cleanOf;
    }
    if (pts) {
      this.earn("held", pts);
      this.pops.push({ tick: n.on + n.dur, step, text: `+${pts}`, at, gold: false, ink: word?.kind === "clean" ? CLEAN_INK : HELD_INK });
    }
    if (word) this.flash = word;
    if (this.tap && word) this.tap({ kind: "release", tick: off, track: h.k, i, side: h.side, word: word.text, heldMs: this.msOf(n.on, off), lenMs: len });
  }
  /** The tempo, quarter notes a minute. */
  get bpm(): number {
    return (this.tps * 60) / this.f.tpq;
  }

  /**
   * HIGHWAY's lanes (D198; D208): the lane each note comes down, a fingering of the line planned over
   * the whole passage (protos.ts planLanes): on a computer the nine home-row keys, no finger twice
   * running; on a phone five lanes.
   */
  get lanes(): number[] {
    return this.lanesOf(0);
  }
  /** D217: a track's lanes (SUBJECT's second line has its own). */
  lanesOf(k: number): number[] {
    if (this.lanesMemo[k]) return this.lanesMemo[k];
    // D230, SCALE KEYS: the lane is the key's place (a raised or lowered note between two home lanes).
    const sk = k === 0 ? this.scale : null;
    if (sk) return (this.lanesMemo[k] = sk.map((x) => x.pos));
    const { notes, moves: mv } = this.tracks[k];
    const heads = notes.map((n, i) => !n.ride && !(i > 0 && notes[i - 1].on === n.on));
    // D252, BOTH HANDS: each hand planned in its own lanes (laneRegion), then placed there.
    if (this.hands) {
      const r = this.laneRegion(k);
      const freeH = notes.map((_, i) => this.isFree(i, k) && !this.spaceGem(i, k));
      const softH = notes.map((_, i) => this.soft(i, k));
      const local = planLanes(mv, heads, freeH, r.count, this.proto.id === "keys", softH);
      const plainH = notes.map((_, i) => heads[i] && !this.isFree(i, k) && !this.spaceGem(i, k));
      this.echoMemo[k] = echoHalves(this.f, notes, mv, heads, plainH, local, r.count);
      return (this.lanesMemo[k] = local.map((l) => l + r.from));
    }
    // D229: on a computer a repeat goes on in the lane of the note before (a SPACE gem), even after a rest (where any key still answers it).
    const free = notes.map((_, i) => this.isFree(i, k) && !this.spaceGem(i, k));
    const soft = notes.map((_, i) => this.soft(i, k));
    const lanes = planLanes(mv, heads, free, this.laneCount, this.proto.id === "keys", soft);
    // D244: a figure stated twice in a prelude's bar keeps its lanes the second time.
    const plain = notes.map((_, i) => heads[i] && !this.isFree(i, k) && !this.spaceGem(i, k));
    this.echoMemo[k] = echoHalves(this.f, notes, mv, heads, plain, lanes, this.laneCount);
    // D250: while the pedal is held in the first lane, the figure is laid in the others.
    const pl = k === 0 ? this.pedalList : [];
    if (pl.length) {
      const sub = planLanes(mv, heads, free, this.laneCount - 1, this.proto.id === "keys", soft);
      const echoSub = echoHalves(this.f, notes, mv, heads, plain, sub, this.laneCount - 1);
      const inSpan = (i: number) => pl.some((bp) => notes[i].on >= bp.on && notes[i].on < bp.end);
      notes.forEach((_, i) => {
        if (inSpan(i)) lanes[i] = sub[i] + 1;
      });
      this.echoMemo[k] = new Set([...this.echoMemo[k]].filter((i) => !inSpan(i)).concat([...echoSub].filter(inSpan)));
    }
    // D258: a line handed to a lower voice (Prelude 4's bass going down to its lowest note) laid by pitch
    // across the road, its highest note in the top lane and its lowest in the bottom: the descent travels
    // the road's width (planned step by step it piled up in the bottom lane).
    const tk = k === 0 && this.take && !this.scale ? this.take : null;
    if (tk) {
      const span = notes.map((n, i) => (n.on >= tk.on && n.on < tk.end ? i : -1)).filter((i) => i >= 0);
      const ms = span.map((i) => notes[i].midi);
      const lo = Math.min(...ms);
      const hi = Math.max(...ms);
      for (const i of span) lanes[i] = hi > lo ? Math.round(((notes[i].midi - lo) / (hi - lo)) * (this.laneCount - 1)) : 2;
      // A chord keeps its head's lane.
      for (const i of span) if (i > 0 && notes[i - 1].on === notes[i].on) lanes[i] = lanes[i - 1];
    }
    // D262, THE LINE: its first notes in the lanes of their pitch (the path drawn through its notes the same way).
    const tr = this.tracks[k].traces;
    if (tr) notes.forEach((n, i) => {
      if (tr.has(n.on)) lanes[i] = this.traceLane(n.midi, k);
    });
    this.lanesMemo[k] = lanes;
    return lanes;
  }
  /** D262: a traced line's note's lane: its pitch across the hand's lanes (the line's lowest the first, its highest the last). */
  traceLane(midi: number, k = 0): number {
    const tr = this.tracks[k]?.traces;
    if (!tr) return 0;
    if (!this.traceSpan[k]) {
      const ms = [...tr.entries()].flatMap(([on, q]) => [this.tracks[k].notes.find((n) => n.on === on)?.midi ?? q[0]?.midi ?? 60, ...q.map((x) => x.midi)]);
      this.traceSpan[k] = { lo: Math.min(...ms), hi: Math.max(...ms) };
    }
    const { lo, hi } = this.traceSpan[k];
    const r = this.hands ? this.laneRegion(k) : { from: 0, count: this.laneCount };
    return r.from + (hi > lo ? Math.round(((midi - lo) / (hi - lo)) * (r.count - 1)) : Math.floor(r.count / 2));
  }
  private traceSpan: { lo: number; hi: number }[] = [];
  private lanesMemo: number[][] = [];
  private echoMemo: Set<number>[] = [];
  /** D250: the prelude's arc (arc.ts), if it has one. */
  readonly arc: Arc | undefined;
  /** D252: both hands played (the right hand track 0, the left track 1), each in its own lanes. */
  readonly hands: boolean = false;
  /** D252: a hand's lanes: the left hand the leftmost (two on a phone, four on the computer's keys), the right the rest. */
  laneRegion(k: number): { from: number; count: number } {
    const split = this.road ? 2 : 4;
    return k === 1 ? { from: 0, count: split } : { from: split, count: this.laneCount - split };
  }
  /** D252: the hand a lane belongs to (both hands), else the first track. */
  private laneTrack(lane: number): number {
    return this.hands && lane < this.laneRegion(0).from ? 1 : 0;
  }
  /**
   * D254: the hand a touch plays (both hands, a phone): its lane's hand, but a touch in either lane by
   * the line between the hands goes to the other hand where only that one has a note due (the right
   * thumb beside the held pedal, a thumb a little over the line: a stray ✕ before, the owner's "errors"
   * tapping "at the right place").
   */
  private touchTrack(lane: number, ts: number): number {
    const k = this.laneTrack(lane);
    const split = this.laneRegion(0).from;
    if (lane !== split - 1 && lane !== split) return k;
    return !this.dueAt(k, ts) && this.dueAt(1 - k, ts) ? 1 - k : k;
  }
  /** D254: a lane as a hand plays it (both hands: its own nearest lane). */
  private handLane(k: number, lane: number): number {
    if (!this.hands) return lane;
    const r = this.laneRegion(k);
    return Math.min(r.from + r.count - 1, Math.max(r.from, lane));
  }
  /** D254: a hand has a note to strike within the window about now. */
  private dueAt(k: number, ts: number): boolean {
    const tk = this.tickOf(ts);
    return !!this.tracks[k]?.notes.some((n) => n.state === "pending" && !n.ride && tk >= n.on - this.earlyAt(n.on) && tk <= n.on + this.lateAt(n.on));
  }
  /** D252: the row a note asks for (rows: the repeat of a figure within its bar on the lower row, 1), else 0. */
  rowOf(i: number, k = 0): 0 | 1 {
    // D262: the echo: the right hand's note again in the same bar, on the lower row (the second keyboard).
    if (this.arc?.echo) {
      const notes = this.tracks[k]?.notes;
      const n = notes?.[i];
      const p = notes?.[i - 1];
      if (k !== 0 || !this.road || !n || !p || n.ride) return 0;
      return p.midi === n.midi && barAt(this.f, p.on) === barAt(this.f, n.on) ? 1 : 0;
    }
    if (!this.arc?.rows || !this.road || !this.tracks[k]) return 0;
    const t = this.tracks[k];
    this.repeatMemo[k] ??= repeatHalves(this.f, t.notes, t.notes.map((n, j) => !n.ride && !(j > 0 && t.notes[j - 1].on === n.on)));
    return this.repeatMemo[k].has(i) ? 1 : 0;
  }
  private repeatMemo: Set<number>[] = [];
  /**
   * D250, THE PEDAL: the bass's long note held by the player in its own lane (the touch or key holding
   * it, from when, how long held so far, the share held at its end).
   */
  private pedalList: { on: number; end: number; midi: number; name: string; lane: number; id: number | null; from: number | null; held: number; announced: boolean; done: boolean; share: number; sounds: Sounding[] }[] = [];
  /** The pedal now or next (D252: the first not yet over), or null. */
  get bassPedal() {
    return this.pedalList.find((p) => !p.done) ?? null;
  }
  /** D252: every pedal (the painter's and the tests'). */
  get pedals() {
    return this.pedalList;
  }
  /** D250: the final chord's onset (both thumbs together: a bonus), and the touches on it. */
  private finalOn: number | undefined;
  private finalTouches: { id: number; ts: number }[] = [];
  /** D250: the final chord's onset while its bonus is still to win (the painter's cue). */
  get finalCue(): number | undefined {
    return this.finalDone ? undefined : this.finalOn;
  }
  private finalDone = false;
  /** D250: a touch (key) on the pedal's lane takes the pedal: true if it did. */
  private pedalTake(id: number, lane: number) {
    // D262, THE ARRIVAL: near the first pedal's end a left touch takes the pedal that follows (not the one ending).
    const cur = this.bassPedal;
    const nx = cur ? this.pedalList.find((q) => !q.done && q !== cur) : undefined;
    if (this.arc?.charge && cur && nx && nx.on === cur.end && nx.id === null && this.now >= cur.end - this.beat && lane >= 0 && (this.hands ? this.laneTrack(lane) === 1 : lane === nx.lane)) {
      this.startPedal(nx, id);
      this.arrive();
      return true;
    }
    const p = this.bassPedal;
    // D253: with both hands any of the left hand's lanes takes the pedal (its own lane is only shown).
    // D254: or the right hand's first lane, by the line, while no right-hand note is due.
    const onIt = this.hands ? lane >= 0 && lane <= this.laneRegion(0).from : lane === p?.lane;
    // D254: a second touch on the left hand's lanes while the pedal is held takes it over (the thumb moved
    // down to C): in the far lane, or by the line where the right hand has nothing due (else it is the right thumb's).
    if (p && this.hands && p.id !== null && lane >= 0 && this.laneTrack(lane) === 1 && (lane < this.laneRegion(0).from - 1 || !this.dueAt(0, this.wall()))) {
      p.id = id;
      return true;
    }
    if (!p || p.done || p.id !== null || !onIt || this.now < p.on - this.beat) return false;
    // Not while a note is due in that lane (the last before the pedal; D254: the right hand's, in any lane).
    const k = this.laneTrack(lane);
    const lanes = this.lanesOf(k);
    const due = this.tracks[k].notes.some((n, i) => n.state === "pending" && !n.ride && (k === 0 && this.hands ? true : lanes[i] === lane) && n.on <= this.now + this.earlyAt(n.on) && n.on >= this.now - this.lateAt(n.on));
    if (due) return false;
    this.startPedal(p, id);
    if (this.arc?.charge && p !== this.pedalList[0]) this.arrive();
    return true;
  }
  /** D262: the arrival: the charge released (a bonus by it), the light's bloom from here. */
  private arrive() {
    if (this.arrivedAt !== null) return;
    this.arrivedAt = this.now;
    const bonus = Math.round(40 * this.charge) * this.mult;
    this.earn("bonus", bonus);
    this.pops.push({ tick: this.now, step: 0, text: `HOME${bonus ? ` +${bonus}` : ""}`, at: performance.now(), gold: true });
  }
  /** D252: the pedal taken by a touch (key): the big pedal begins to sound, a 16′ and 8′ bourdon under the bass, to its end. */
  private startPedal(p: NonNullable<ProtoGame["bassPedal"]>, id: number) {
    p.id = id;
    p.from = Math.max(this.now, p.on);
    const at = Math.max(this.chip.ctx.currentTime, this.timeAt(p.from));
    const until = this.timeAt(p.end);
    const v = { timbre: "triangle" as const, pan: 0, gain: 1, patch: PATCHES.pedalBourdon };
    if (until > at) p.sounds = [this.touchNote(p.midi, at, until - at, v, { level: 1.2, lead: true }), this.touchNote(p.midi - 12, at, until - at, v, { level: 0.9, lead: true })];
  }
  /** D250: the pedal let go: true if this touch (key) held it. */
  private pedalLeave(id: number, ts: number) {
    const p = this.pedalList.find((x) => x.id === id);
    if (!p) return false;
    for (const sd of p.sounds) sd.stop();
    p.sounds = [];
    if (p.from !== null && !p.done) p.held += Math.max(0, Math.min(this.tickOf(ts), p.end) - p.from);
    p.id = null;
    p.from = null;
    return true;
  }
  /**
   * D252: each new thing announced as it first comes (one new mechanic at a time, taught where it
   * begins): the lower row, a beat before its first note; the left hand, a bar before it joins.
   */
  private arcCues() {
    if (!this.arc || this.o.wait) return;
    const ahead = (on: number, by: number) => on - this.now <= by && on >= this.now;
    if (!this.cued.has("row") && this.arc.rows && this.road) {
      const i = this.notes.findIndex((n, j) => !n.ride && this.rowOf(j, 0) === 1);
      if (i >= 0 && ahead(this.notes[i].on, 2 * this.beat)) {
        this.cued.add("row");
        this.banner = { text: "THE FIGURE AGAIN: THE LOWER ROW", at: performance.now() };
      }
    }
    if (!this.cued.has("hands") && this.hands) {
      const first = this.tracks[1].notes.find((n) => !n.ride);
      if (first && ahead(first.on, this.f.barTicks)) {
        this.cued.add("hands");
        // D261: where the left thumb holds the bass, the banner says so (a tail: hold until it ends).
        const holds = this.arc.strike?.lh === "bass";
        this.banner = { text: holds ? (this.road ? "LEFT THUMB: HOLD EACH BASS AS LONG AS ITS TAIL" : "LEFT KEYS: HOLD EACH BASS AS LONG AS ITS TAIL") : this.road ? "LEFT THUMB: THE LEFT HAND" : "LEFT KEYS: THE LEFT HAND", at: performance.now() };
      }
    }
  }
  private cued = new Set<string>();
  /** D258: the sweep (two beats before the first spread chord) and the line handed over (a bar ahead). */
  private arcCues2() {
    if (!this.arc || this.o.wait) return;
    const ahead = (on: number, by: number) => on - this.now <= by && on >= this.now;
    // D261: the right thumb's taps named as they begin.
    if (this.arc.strike?.rh === "tops" && !this.cued.has("tops")) {
      const first = this.tracks[0]?.notes.find((n) => !n.ride);
      if (first && ahead(first.on, 2 * this.beat)) {
        this.cued.add("tops");
        this.banner = { text: this.road ? (this.arc.echo ? "RIGHT THUMB: THE TOP NOTE · ITS ECHO ON THE LOWER ROW" : "RIGHT THUMB: TAP THE TOP NOTE OF EACH FIGURE") : "TAP THE TOP NOTE OF EACH FIGURE", at: performance.now() };
      }
    }
    const sw = this.tracks[0]?.sweeps;
    if (sw?.size && !this.cued.has("sweep")) {
      const first = Math.min(...sw);
      if (ahead(first, 2 * this.beat)) {
        this.cued.add("sweep");
        this.banner = { text: this.road ? "A CHORD: SLIDE YOUR THUMB ACROSS IT" : "A CHORD: IT SPREADS UPWARD", at: performance.now() };
      }
    }
    const trc = this.arc.trace;
    if (trc && !this.cued.has("trace") && ahead(barStart(this.f, trc[0]), this.f.barTicks)) {
      this.cued.add("trace");
      this.banner = { text: this.road ? "THE FREE LINE: STRIKE ITS FIRST NOTE, THEN SLIDE ALONG IT" : "THE FREE LINE: IT PLAYS ON FROM ITS FIRST NOTE", at: performance.now() };
    }
    const tk = this.arc.takeover;
    if (tk && this.take && !this.cued.has("take") && ahead(this.take.on, this.f.barTicks)) {
      this.cued.add("take");
      this.banner = { text: tk.cue, at: performance.now() };
    }
  }
  /**
   * D261: a held thumb still on the same note when that note comes again (Prelude 1's bass, struck
   * again each half bar) has played it, tied: the first judged held, the second its own.
   */
  private tieStep() {
    if (!this.arc?.strike) return;
    for (const h of this.held.values()) {
      if (h.passive || h.note < 0) continue;
      const notes = this.tracks[h.k].notes;
      const j = notes.findIndex((n, q) => q > h.note && n.state === "pending" && !n.ride);
      const n = notes[j];
      // Only when the window to strike it again has gone by (a thumb lifting late and striking it again is not tied).
      if (!n || n.midi !== notes[h.note].midi || this.now < n.on + this.lateAt(n.on)) continue;
      if (h.open) this.judgeEnd(h, n.on);
      Object.assign(n, { state: "hit", at: n.on });
      h.note = j;
      h.open = true;
    }
  }
  /**
   * D262, THE CHARGE: the share of the first pedal held so far (0 to 1): it rises while the pedal is held
   * and stands still while it is let go.
   */
  get charge(): number {
    const p = this.arc?.charge ? this.pedalList[0] : undefined;
    if (!p) return 0;
    const now = p.from !== null && !p.done ? Math.max(0, Math.min(this.now, p.end) - p.from) : 0;
    return Math.min(1, (p.held + now) / Math.max(1, p.end - p.on));
  }
  /** D262: the tick the second pedal was pressed (the arrival), or null. */
  arrivedAt: number | null = null;
  /**
   * D262: the doublings now: the arc's lift, but from the first pedal to the arrival the charge drives
   * them (from the lift where the pedal begins up to the full), and after the arrival they bloom.
   */
  private liftNow(tick: number): number {
    const base = liftAt(this.f, this.arc, tick);
    const p = this.arc?.charge ? this.pedalList[0] : undefined;
    if (!p || tick < p.on) return base;
    if (this.arrivedAt === null) {
      const from = liftAt(this.f, this.arc, p.on);
      return from + (1 - from) * this.charge;
    }
    return Math.max(base, 1 - 0.3 * Math.min(1, (tick - this.arrivedAt) / this.f.barTicks));
  }
  /** D262: the journey as the player drives it (the climb by the charge, the summit from the arrival), or nothing to change. */
  get journeyLive(): { climb?: number; summit?: number } | undefined {
    const p = this.arc?.charge ? this.pedalList[0] : undefined;
    if (!p || this.now < p.on) return undefined;
    if (this.arrivedAt === null) return { climb: this.charge, summit: 0 };
    const u = Math.min(1, (this.now - this.arrivedAt) / this.f.barTicks);
    return { climb: 0, summit: 1 - 0.3 * u };
  }
  /** D262: lines still sounding after the thumb let go (or their first note missed): they go on by themselves. */
  private loose: Trace[] = [];
  /** D262: the line's next note sounds (for its written length); the last of a line mostly slid scores LINE. */
  private traceNext(tr: Trace) {
    const q = tr.queue.shift();
    if (!q) return;
    const len = Math.max(0.12, this.timeAt(q.on + q.dur) - this.timeAt(q.on));
    const sd = this.touchNote(q.midi, this.chip.ctx.currentTime, len, tr.voice, tr.play);
    if (sd) this.band.push({ sd, until: this.chip.ctx.currentTime + len + 0.6 });
    if (tr.queue.length || tr.count === 0) return;
    if (tr.slid >= Math.ceil(tr.count * 0.75)) {
      this.earn("bonus", TRACE_POINTS * this.mult);
      this.flash = { text: "LINE", at: performance.now(), good: true, kind: "legato" };
    }
  }
  /** D262: a line's notes not slid sound by themselves, half a sixteenth after they are written at the latest. */
  private traceStep() {
    const due = (tr: Trace) => {
      while (tr.queue.length && this.now >= tr.queue[0].on + this.f.tpq / 8) this.traceNext(tr);
    };
    for (const h of this.held.values()) if (h.trace?.queue.length) due(h.trace);
    for (const tr of this.loose) due(tr);
    this.loose = this.loose.filter((tr) => tr.queue.length);
  }
  /** D258: the chord's next note sounds (a slide's, or by itself); the last of a chord all slid scores SWEEP. */
  private sweepNext(h: Held) {
    const sw = h.sweep;
    const m = sw?.queue.shift();
    if (!sw || m === undefined) return;
    const t = this.chip.ctx.currentTime;
    h.sounds.push(this.touchNote(m, t, HOLD_MAX, sw.voice, sw.play));
    sw.next = t + SWEEP_GAP_S;
    if (sw.queue.length) return;
    if (sw.slid >= h.sounds.length - 1) {
      const pts = SWEEP_POINTS * this.mult;
      this.earn("bonus", pts);
      this.flash = { text: "SWEEP", at: performance.now(), good: true, kind: "legato" };
    }
  }
  /** D258: a chord not slid sounds by itself, a note every SWEEP_GAP_S (a slide begun and stalled: SWEEP_WAIT_S). */
  private sweepStep() {
    const t = this.chip.ctx.currentTime;
    for (const h of this.held.values()) {
      const sw = h.sweep;
      if (!sw?.queue.length) continue;
      if (t >= sw.next + (sw.slid ? SWEEP_WAIT_S - SWEEP_GAP_S : 0)) this.sweepNext(h);
    }
  }
  /** D250: the pedal's announcement two bars ahead, its end scored (a bonus by the share held). */
  private pedalStep() {
    const p = this.bassPedal;
    if (!p || p.done) return;
    if (!p.announced && this.now >= p.on - 2 * this.f.barTicks) {
      p.announced = true;
      const key = "ASDF"[p.lane] ?? "A";
      this.banner = { text: this.road ? (this.arc?.charge && p === this.pedalList[0] ? `LEFT THUMB: HOLD THE ${p.name} PEDAL · HOLDING BUILDS THE MUSIC` : `LEFT THUMB: HOLD THE ${p.name} PEDAL`) : `HOLD ${key}: THE ${p.name} PEDAL`, at: performance.now() };
    }
    // D262: the arrival announced a bar ahead (lift, and press the next).
    const after = this.arc?.charge ? this.pedalList.find((q) => !q.done && q !== p) : undefined;
    if (after && !after.announced && after.on === p.end && this.now >= after.on - this.f.barTicks) {
      after.announced = true;
      this.banner = { text: this.road ? `HOME: LIFT, THEN PRESS ${after.name}` : `HOME: LET GO, THEN PRESS ${after.name}`, at: performance.now() };
    }
    // D253: a left thumb already down when the pedal begins (held from the bar before) becomes the pedal.
    if (this.hands && p.id === null && this.now >= p.on && !(this.arc?.charge && p !== this.pedalList[0])) {
      const lh = [...this.held.entries()].find(([, h]) => h.k === 1);
      if (lh) {
        const [hid, h] = lh;
        this.held.delete(hid);
        for (const sd of [...h.sounds, ...(h.fx ?? [])]) sd.stop();
        this.startPedal(p, hid);
      }
    }
    if (this.now < p.end) return;
    if (p.from !== null) p.held += Math.max(0, p.end - p.from);
    const carry = p.id;
    p.from = p.id !== null ? p.end : null;
    p.done = true;
    // D253: a pedal held to its end goes on into the next if it follows at once (G into C), the thumb unmoved.
    // D262: not where the next is the arrival (pressed anew).
    const nx = this.bassPedal;
    if (carry !== null && nx && nx.on === p.end && nx.id === null && !this.arc?.charge) {
      p.id = null;
      p.sounds = [];
      this.startPedal(nx, carry);
    }
    p.share = Math.min(1, p.held / Math.max(1, p.end - p.on));
    const bonus = Math.round(40 * p.share) * this.mult;
    this.earn("bonus", bonus);
    this.pops.push({ tick: p.end, step: 0, text: `PEDAL ${Math.round(p.share * 100)}%${bonus ? ` +${bonus}` : ""}`, at: performance.now(), gold: p.share >= 0.9 });
  }
  /** D250: a strike near the final chord: two touches (keys) together score its bonus. */
  private finalStrike(id: number, ts: number) {
    if (this.finalOn === undefined || this.finalDone || Math.abs(this.now - this.finalOn) > this.beat) return;
    this.finalTouches = this.finalTouches.filter((x) => ts - x.ts < 150 && x.id !== id);
    this.finalTouches.push({ id, ts });
    if (this.finalTouches.length < 2) return;
    this.finalDone = true;
    const bonus = 20 * this.mult;
    this.earn("bonus", bonus);
    this.pops.push({ tick: this.finalOn, step: 0, text: `BOTH HANDS +${bonus}`, at: performance.now(), gold: true });
  }
  /** D414: where the box draws a note (its block's middle, D332's shift included): a slide aims there. */
  drawnY(n: { step: number; midi: number }): number {
    const rows = this.rows!;
    return rows.yOf(n.step) - (rows.lift?.(n.step, n.midi) ?? 0);
  }
  /** D247: LADDER's row for judging a touch: the box's, but no smaller than LADDER_ROW_MIN (the whole piece in the box). */
  get ladderRow(): number {
    return Math.max(this.rows?.rowH ?? MECH.ladderRowMin, MECH.ladderRowMin);
  }
  /** D244: the notes of a track that repeat the first half of their bar (their lanes the first half's). */
  echoOf(k = 0): Set<number> {
    this.lanesOf(k);
    return this.echoMemo[k] ?? new Set();
  }

  /** D213: the subject's sound (the cues, the fugue's effect, the LAB switches as the game began). */
  readonly subj: SubjectSound;
  /** D355: the piece's colour plan for the sound playing (colour.ts), null where it has none. */
  colour: ColourPlan | null = null;
  /** D602: the harpsichord's scripted manuals (the colour plan it plays), and each voice's registration last reported. */
  manuals: ColourPlan | null = null;
  private manualSeen: (string | undefined)[] = [];
  /** D513: the fugue's subjects and episodes in the band's playing (fugue-form.ts), null for KIMIKO's recording. */
  form: FormLayer | null = null;
  /** D504: ZELENKA TRIO's continuo script for the piece (trio.ts: by its structure alone), null on any other sound. */
  continuo: ContinuoScript | null = null;
  /** D590: a staged sound's stages for the piece (stage.ts: by its form alone), null on any other sound. */
  stage: StageScript | null = null;
  /** D576: the entries' unison doubles (band-growth.ts unisonSpans), their spec; D577: the colour's growth with the form. */
  unisons: UnisonSpan[] = [];
  unisonSpec: UnisonSpec | null = null;
  growth: GrowthSpec | null = null;
  /** D614: the sound's episode mutes, null on any other sound. */
  mute: MuteSpec | null = null;
  /** D612: the low brass's length caps by note ("voice:onset"), null on any other sound. */
  lengthCaps: Map<string, number> | null = null;
  /** D576: a note's unison double (Play.unison), where its voice's entry is sounding. */
  unisonPlay(voice: number, tick: number, pan: number): Play {
    const u = this.unisonSpec ? unisonAt(this.unisons, voice, tick) : null;
    if (!u || !this.unisonSpec) return {};
    const k = this.unisonSpec;
    // D616: in its own instrument's seat (the full choir's, a phone's or a computer's), else beside the voice toward the middle.
    const seat = k.seat?.[u.patch];
    const to = seat !== undefined ? voicing(seat, k.seatCount ?? 5).pan : Math.max(-0.35, Math.min(0.35, pan + (pan > 0 ? -k.pan : k.pan)));
    return { unison: { patch: PATCHES[u.patch], level: k.level, late: unisonLate(k, voice, tick), pan: to, ...(k.detune ? { detune: k.detune } : {}) } };
  }
  /** D205: the piece's ornaments ("voice:onset"), and each other voice's last note (for the snapped trill). */
  readonly ornaments: Map<string, Ornament>;
  private lastOther = new Map<number, number>();

  /** D186: what the box draws of the player's playing: points, bursts, the zone. */
  readonly pops: Pop[] = [];
  readonly bursts: Burst[] = [];
  get zone(): "pleno" | "fuoco" | null {
    return this.streak >= FUOCO_NOTES ? "fuoco" : this.pleno ? "pleno" : null;
  }
  /** The voice's last entry (D208: no bosses in LADDER for now). */
  private isBoss(e: { voice: number; on: number }) {
    if (this.proto.id === "ladder") return false;
    return e.on === Math.max(...this.entries.filter((x) => x.voice === e.voice).map((x) => x.on));
  }

  /** D445: the grade is the performance's (scoring.ts gradeFor, from the score sheet in `results`). */

  /** EASY (computer): the pedal down or up (up: what rang on stops). */
  pedal(down: boolean) {
    this.pedalDown = down;
    if (!down) {
      for (const sd of this.pedalled) sd.stop();
      this.pedalled = [];
    }
  }
  get pedalOn() {
    return this.pedalDown;
  }

  /** EASY (computer): Space flings the note sounding now off, with the swoosh. */
  swooshNow() {
    for (const h of [...this.held.values()].reverse()) {
      if (!h.sounds.length) continue;
      for (const sd of h.sounds) sd.stop(this.chip.ctx.currentTime + 0.02);
      h.sounds = [];
      this.chip.swoosh(h.midi, voicing(this.tracks[h.k].voice, this.f.voices.length, true), levelOf(this.heard(h.d0)));
      return;
    }
  }

  /** EASY (computer): the held notes bent (cents). */
  bendHeld(cents: number) {
    for (const h of this.held.values()) for (const sd of h.sounds) sd.bend(cents);
  }

  /** The window lost (blur, a hidden tab): every key and the pedal let go, as if released now. */
  /** D308: the tick where the game was paused (null: not paused). */
  private pausedAt: number | null = null;
  /** D308: where the music takes up again after a pause (D491: the pause point itself). */
  private resumeAt: number | null = null;
  /** D491: the tick the box stands still at during the count after a pause (null: the clock runs). */
  private holdTick: number | null = null;
  /** D491: when (audio clock) the count after a pause ends and the music goes on; each count's length (s). */
  private goAt: number | null = null;
  private countEach = 1;
  /** D491: the count's clicks done at this tick, the beats return to the bar's grid. */
  private snapBeat: number | null = null;
  /** D491: the notes already due at the pause point (onsets before it) keep a late window from it, until this tick. */
  private overdue: { at: number; until: number } | null = null;
  /**
   * D491: a touch soon after the pause point, for a note already due when the game was paused: judged as if
   * that note had come at the pause point (its whole late window from there). Otherwise the touch's own tick.
   */
  private overdueTick(k: number, tk: number): number {
    const od = this.overdue;
    if (!od || tk > od.until) return tk;
    const n = this.tracks[k].notes.find((x) => x.state === "pending" && !x.ride && x.on < od.at && x.on >= od.at - this.lateAt(x.on) - this.secT(SWEEP_GRACE_S, x.on));
    if (!n) return tk;
    const shifted = n.on + (tk - od.at);
    return shifted >= n.on - this.earlyAt(n.on) && shifted <= n.on + this.lateAt(n.on) ? shifted : tk;
  }
  get paused(): boolean {
    return this.pausedAt !== null;
  }
  /** D308: the bar's beats (the count-in after a pause is one bar). */
  get beatsPerBar(): number {
    return this.perBar;
  }
  get pausedTick(): number | null {
    return this.pausedAt;
  }
  /**
   * D308, PAUSE (the owner: "add pause button to rounds"; and the page hidden): the clock held where it
   * is; every touch let go unjudged, every sound stopped, nothing left on the schedule (the band's notes
   * ahead, BLUETOOTH MODE's), so nothing sounds or drifts while paused; no note goes by missed.
   */
  pause() {
    if (this.pausedAt !== null || this.failedAt !== null || this.now > this.end) return;
    // D1081: paused between the scheduler's jump and the clock's: the jump is made now (the pause point is the section's start).
    const landed = this.rep?.seam ? this.rep.from : null;
    if (landed !== null) this.repeatLand();
    this.now = landed ?? this.tickAt(this.chip.heard());
    this.pausedAt = Math.max(this.now, this.start);
    // D491: a count under way (paused again during it) starts afresh on the next resume.
    this.goAt = null;
    for (const p of this.pedalList) ((p.id = null), (p.from = null));
    this.pedalDown = false;
    this.keysDown.clear();
    this.stopAll();
  }
  /**
   * D308: on again after a pause. D491 (the owner: "Pausing and then playing again should not lead to a
   * moving countdown. The countdown should happen statically, with the music stopped exactly where the
   * player paused."): the box stands still at the pause point while 3-2-1 is counted (clicked, a beat
   * each, or more beats where a beat is quick), then the music goes on from exactly there: no rewind,
   * nothing scrolls during the count. The clock runs behind the still box, so a touch just before the
   * "go" is early for the first note, as at the start; a note already due at the pause keeps a whole late
   * window from the pause point. D413: his demonstration after its short silent lead (no count).
   */
  resume() {
    const at = this.pausedAt;
    if (at === null) return;
    this.pausedAt = null;
    const beatS = (this.rit.warp(at + this.beat) - this.rit.warp(at)) / this.tps;
    const per = Math.max(1, Math.ceil(RESUME_COUNT_MIN_S / Math.max(1e-3, beatS) - 1e-6)) * this.beat;
    const lead = this.o.demo ? this.demoLead() : RESUME_COUNTS * per;
    const from = at - lead;
    this.resumeAt = at;
    this.holdTick = at;
    this.snapBeat = at;
    this.anchorTick = from;
    this.anchorAt = this.chip.ctx.currentTime + 0.15;
    this.bandT?.reset(this.anchorAt, from);
    this.goAt = this.timeAt(at);
    this.countEach = (this.rit.warp(at) - this.rit.warp(at - per)) / this.tps;
    this.nextBeat = from;
    this.overdue = { at, until: at + this.lateAt(at) };
    this.now = this.tickAt(this.chip.heard());
    const firstAt = <T extends { on: number }>(xs: T[]) => {
      const i = xs.findIndex((n) => n.on >= at);
      return i < 0 ? xs.length : i;
    };
    this.nextOther = firstAt(this.others);
  }

  // ---- D1081, REPEAT (developer-only; the design: docs/research/TEMPO-AND-REPEAT-DESIGN.md) -----------------------------------
  /** The repeat in hand, or null (the flag off, or no section: the game is exactly as it was). */
  private rep: RepeatRun | null = null;
  /** D1085: the sections after the one in hand. */
  private repQueue: { from: number; to: number }[] = [];
  private newRepeatRun(rp: { from: number; to: number }): RepeatRun {
    return { from: rp.from, to: rp.to, opens: repeatOpensAt(this.f, rp), latched: false, pass: 1, seam: null, s1: null, notes: [], perf: null, levels: 0 };
  }
  /** The scheduler's look-ahead (s). */
  private lookS(): number {
    return isPhone() ? 0.5 : 0.25;
  }
  /** The tick after which REPEAT can no longer be pressed or cancelled: a beat before the section's end, or the look-ahead (plus a frame) before it if that is sooner. */
  repeatClosesAt(): number {
    const r = this.rep;
    if (!r) return -Infinity;
    return Math.min(r.to - this.beat, this.tickAt(this.timeAt(r.to) - this.lookS() - 0.05));
  }
  /** Which pass the repeat is in: 1 the first (or no repeat taken), 2 the repeated, 3 over (taken or not). 0: no repeat in this game. */
  get repeatPass(): number {
    return this.rep?.pass ?? 0;
  }
  /** The section as ticks, or null. */
  get repeatSection(): { from: number; to: number } | null {
    return this.rep ? { from: this.rep.from, to: this.rep.to } : null;
  }
  /** What the button shows: offered from the second-last bar to the closing beat, lit once pressed, else nothing. */
  repeatView(): RepeatView {
    const r = this.rep;
    if (!r || r.pass !== 1 || r.seam || this.pausedAt !== null) return "none";
    const t = this.tickAt(this.chip.heard());
    if (t < r.opens || t >= this.repeatClosesAt()) return "none";
    return r.latched ? "latched" : "offered";
  }
  /** The button pressed: lights; pressed again before the closing beat it cancels. Returns whether it counted. */
  pressRepeat(): boolean {
    const r = this.rep;
    if (!r || this.repeatView() === "none") return false;
    r.latched = !r.latched;
    return true;
  }
  /**
   * Stage one of the jump, when the scheduler's horizon reaches the section's end: from there the clock runs from the section's start (the
   * seam keeps the clock as it was until the end is heard), the band's notes still sounding past the end are cut at it, the beat, the band's
   * notes and the ornaments drawn go on from the start. Nothing past the end was scheduled; nothing of the first pass is scheduled twice.
   */
  private repeatSeam() {
    const r = this.rep!;
    const te = this.timeAt(r.to);
    r.seam = { te, at: this.anchorAt, tick: this.anchorTick };
    this.anchorAt = te;
    this.anchorTick = r.from;
    for (const b of this.band) if (b.end !== undefined && b.end > te + 1e-3) b.sd.stop(te);
    const i = this.others.findIndex((n) => n.on >= r.from);
    this.nextOther = i < 0 ? this.others.length : i;
    this.nextBeat = this.start + Math.ceil((r.from - this.start) / this.beat - 1e-6) * this.beat;
    // The line each voice came from at the section's start, as the first time.
    this.lastOther.clear();
    for (const n of this.others) if (n.on < r.from && !n.band) this.lastOther.set(n.voice, n.midi);
    this.bandPerformed = this.bandPerformed.filter((p) => p.on < r.from);
  }
  /**
   * Stage two, when the section's end is heard: the thumbs let go (at the end), the first pass finished and judged (its entries, its
   * strettos, the notes not yet struck missed), its score kept, and the section's notes made ready to be played again.
   */
  private repeatLand() {
    const r = this.rep!;
    const sm = r.seam!;
    this.now = r.to;
    const ts = this.wall() - (this.chip.heard() - sm.te) * 1000 - 1;
    for (const id of [...this.held.keys()]) this.up(id, ts);
    this.sweepMisses(Infinity, r.to);
    this.judgeEntries();
    this.judgeStrettos();
    this.judgeCadences();
    r.s1 = this.gradeCounters();
    r.perf = new Map(this.performed);
    r.levels = this.levels.length;
    r.notes = [];
    for (const t of this.tracks)
      for (const n of t.notes)
        if (n.on >= r.from && n.on < r.to) {
          r.notes.push({ n, was: { ...n } });
          for (const k of ["at", "via", "off", "up", "joinedIn", "slideFrom", "held", "wrong"] as const) delete n[k];
          n.state = "pending";
        }
    for (const [k, p] of [...this.performed]) if (p.on >= r.from && p.on < r.to) this.performed.delete(k);
    this.slLifted = [];
    this.runDue = [];
    r.seam = null;
    r.pass = 2;
    this.now = this.tickAt(this.chip.heard());
  }
  /**
   * Stage three, when the second pass reaches the section's end (or the run is lost in it): its notes judged, then everything it earned
   * taken back (score, points, timing, touch, thumbs, ornaments) and the section's notes given back as the first pass left them, so
   * that the grade is the first pass's alone (D1079). Returns the tick a lost run counts as failed at: the section's end.
   */
  private repeatSettle(failed: boolean): number {
    const r = this.rep!;
    if (!failed) {
      this.sweepMisses(Infinity, r.to);
      this.judgeEntries();
      this.judgeStrettos();
    }
    const first = r.s1 ?? new Map<string, number>();
    const groups = this.counterGroups();
    for (const path of new Set([...first.keys(), ...this.gradeCounters().keys()])) {
      const [g, k] = path.split("|");
      (groups[g] as Record<string, number>)[k] = first.get(path) ?? 0;
    }
    for (const { n, was: w } of r.notes) {
      for (const k of Object.keys(n) as (keyof LaneNote)[]) if (!(k in w)) delete (n as Partial<LaneNote>)[k];
      Object.assign(n, w);
    }
    for (const [k, p] of [...this.performed]) if (p.on >= r.from && p.on < r.to) this.performed.delete(k);
    for (const [k, p] of r.perf ?? []) if (p.on >= r.from && p.on < r.to) this.performed.set(k, p);
    const keep = this.levels.filter((e, i) => i < r.levels || e.on < r.from || e.on >= r.to);
    this.levels.length = 0;
    this.levels.push(...keep);
    r.pass = 3;
    return r.to;
  }
  /** The counters the grade is made of, by name ("group|key"). */
  private counterGroups(): Record<string, Record<string, unknown>> {
    const self = this as unknown as Record<string, unknown>;
    return { self, earned: this.earned, style: this.style, graces: this.graces, art: this.art as unknown as Record<string, unknown>, laneTally: this.laneTally, thumbs: this.thumbs, shakes: this.shakes, joined: this.styleBy.joined, apart: this.styleBy.apart, short: this.styleBy.short, accent: this.styleBy.accent };
  }
  private gradeCounters(): Map<string, number> {
    const m = new Map<string, number>();
    const groups = this.counterGroups();
    for (const k of ["score", "perfects", "goods", "stray", "slides"]) m.set(`self|${k}`, Number(groups.self[k]) || 0);
    for (const [g, box] of Object.entries(groups)) if (g !== "self") for (const [k, v] of Object.entries(box)) if (typeof v === "number") m.set(`${g}|${k}`, v);
    return m;
  }

  releaseAll(ts: number) {
    for (const id of [...this.held.keys()]) this.up(id, ts);
    this.pedal(false);
    this.keysDown.clear();
  }

  /** The others' notes sounding or to sound (stopped on quitting; D184). */
  private band: { sd: Sounding; until: number; end?: number }[] = [];

  stopAll() {
    // D457: a take played back stopped with the rest.
    this.listen?.stopAll(this.chip.ctx.currentTime);
    for (const b of this.backing) b.stopAll(this.chip.ctx.currentTime);
    // D262: no line left to play on.
    this.loose = [];
    // D252: no coupling left on for the next game; the pedals' bourdons stopped.
    if (this.chip.coupling) this.chip.coupling = { up: 0, down: 0, split: 48 };
    for (const p of this.pedalList) for (const sd of p.sounds) sd.stop();
    for (const b of this.band) b.sd.stop();
    this.band = [];
    for (const sd of this.pedalled) sd.stop();
    this.pedalled = [];
    for (const h of this.held.values()) for (const sd of [...h.sounds, ...(h.fx ?? [])]) sd.stop();
    this.held.clear();
    this.rings.clear();
    // D299: the player's notes on the schedule (BLUETOOTH MODE).
    for (const a of this.armed.values()) for (const sd of a.sounds) sd.stop();
    this.armed.clear();
  }

  /** The notes (a chord once): played right, played wrong, missed; the score, the entries captured. */
  /** Strikes on no note. */
  stray = 0;
  /** D445: each entry of the voices played that has begun (before a failed run's end), by the share of its notes right. */
  entryShares(): number[] {
    const out: number[] = [];
    for (const e of this.entries) {
      if (this.failedAt !== null && e.on > this.failedAt) continue;
      const ns = (this.line ? this.tracks.flatMap((t) => t.notes.filter((n) => n.voice === e.voice)) : this.tracks[e.k].notes).filter((n) => !n.ride && e.ons.includes(n.on) && (this.failedAt === null || n.on <= this.failedAt));
      if (ns.length) out.push(ns.filter((n) => n.state === "hit").length / ns.length);
    }
    return out;
  }
  results(): RunResults {
    const r = { right: 0, wrong: 0, missed: 0, stray: this.stray, of: 0, score: Math.floor(this.score), grade: "", captured: this.entries.filter((e) => e.state === "captured").length, entries: this.entries.length, maxStreak: this.maxStreak };
    for (const { notes } of this.tracks)
      notes.forEach((n, i) => {
        // D191: the riding notes are not counted.
        if ((i > 0 && notes[i - 1].on === n.on) || n.ride) return;
        // A failed run: only the notes before the end count.
        if (this.failedAt !== null && n.on > this.failedAt) return;
        r.of++;
        if (n.state === "hit") r.right++;
        else if (n.wrong) r.wrong++;
        else r.missed++;
      });
    const failed = this.failedAt !== null;
    const art = { ...this.art, touch: this.sense.touch };
    const progress = failed ? this.progressAt(this.failedAt as number) : 1;
    const sheet = scoreSheet({ ...r, art, earned: { ...this.earned }, perfects: this.perfects, goods: this.goods, failed, progress, style: { ...this.style }, graces: { ...this.graces }, entryShares: this.entryShares() });
    // D445: the grade follows from the performance alone.
    r.grade = sheet.grade;
    const lens = this.lens?.stats({ ...r, art, thumbs: this.thumbs });
    return { ...r, ...(lens ? { lens } : {}), art, lanes: { ...this.laneTally }, failedBar: failed ? barAt(this.f, this.failedAt as number) : null, lastBar: barAt(this.f, this.span().end - 1), progress, sheet, thumbs: { ...this.thumbs }, levels: [...this.levels], slides: this.slides, shakes: { ...this.shakes }, free: freeTally([...this.performed.values()].filter((p) => p.free).map((p) => p.kind)), report: this.report(r) };
  }
  /** D268: the played notes' first onset and last end (ticks). */
  private span(): { start: number; end: number } {
    let start = Infinity;
    let end = 0;
    for (const { notes } of this.tracks)
      for (const n of notes) {
        start = Math.min(start, n.on);
        end = Math.max(end, n.on + n.dur);
      }
    return start < end ? { start, end } : { start: 0, end: 1 };
  }
  /** D268: how far through the played notes a tick is, 0..1. */
  progressAt(tick: number): number {
    const { start, end } = this.span();
    return Math.max(0, Math.min(1, (tick - start) / (end - start)));
  }
  /**
   * D445: the PERFORMANCE so far (0..100, as the sheet weighs it: notes, timing, touch, the entries judged),
   * shown live on the right bar; null before any note is judged.
   */
  livePerformance(): number | null {
    const acc = this.liveAccuracy();
    if (acc === null) return null;
    const W = PERFORMANCE_WEIGHTS;
    const a = this.art;
    const byTouch = a.touchOf !== undefined;
    const tHit = (byTouch ? (a.touchOk ?? 0) : a.legato) + a.held + a.clean + this.style.hit;
    const tOf = (byTouch ? (a.touchOf ?? 0) : a.legatoOf) + a.heldOf + a.cleanOf + this.style.of;
    const paid = this.entries.filter((e) => e.paid !== undefined).map((e) => e.paid as number);
    const parts: [number, number | null][] = [
      [W.notes, acc],
      [W.timing, this.perfects + this.goods ? (this.perfects + GOOD_TIMING * this.goods) / (this.perfects + this.goods) : null],
      [W.touch, tOf ? tHit / tOf : null],
      [W.entries, paid.length ? paid.reduce((x, y) => x + y, 0) / paid.length : null],
    ];
    const on = parts.filter(([, v]) => v !== null) as [number, number][];
    const ws = on.reduce((x, [w]) => x + w, 0);
    return Math.round((100 * on.reduce((x, [w, v]) => x + w * v, 0)) / ws);
  }
  /** D445: the streak bonus's progress toward its next step, 0..1 (1 at the top). */
  get streakProgress(): number {
    return this.streakLevel >= STREAK_STEPS ? 1 : this.stepRun / STREAK_STEP_NOTES;
  }
  /** D268: the share of the notes judged so far that were right (the right bar's live ACCURACY); null before any. */
  liveAccuracy(): number | null {
    let right = 0;
    let judged = 0;
    for (const { notes } of this.tracks)
      notes.forEach((n, i) => {
        if ((i > 0 && notes[i - 1].on === n.on) || n.ride) return;
        if (n.state === "hit") right++, judged++;
        else if (n.state === "miss") judged++;
      });
    judged += this.stray / 2;
    return judged > 0 ? right / judged : null;
  }

  /** D268: the points by where they came from (the score sheet), and the right notes' timing. */
  readonly earned: Record<ScoreSource, number> = { notes: 0, articulation: 0, held: 0, subjects: 0, cadences: 0, bonus: 0, reading: 0 };
  /** D272: the reading's asks met, of those judged (the score sheet's READING). */
  readonly style = { hit: 0, of: 0 };
  /** D359: the reading's asks by mark: ⌒ joined, | apart, the dot short, > the accent (each met, of judged). */
  readonly styleBy = { joined: { hit: 0, of: 0 }, apart: { hit: 0, of: 0 }, short: { hit: 0, of: 0 }, accent: { hit: 0, of: 0 } };
  private readingMemo: Map<string, number> | null = null;
  /** D272: each of the player's subject notes (track:onset) to its place in the subject (the reading's note). */
  private readingIndex(): Map<string, number> {
    if (this.readingMemo) return this.readingMemo;
    const m = new Map<string, number>();
    // D373: a lesson's own marks, placed on the voice played's onsets.
    if (this.o.reading && this.o.readingAt) this.o.readingAt.forEach((on, j) => m.set(`0:${on}`, j));
    else if (this.o.reading) for (const e of this.entries) e.ons.forEach((on, j) => m.set(`${e.k}:${on}`, j));
    return (this.readingMemo = m);
  }
  /** D391: a whole-piece reading is asked note by note (not a lesson's own marks placed on its passage). */
  private wholeAsking(): boolean {
    return !!this.whole && !this.o.readingAt;
  }
  /** D391: a whole-piece reading's asks of track k's note i (whole-marks.ts wholeAsks: as the box draws them). */
  private wholeAskOf(k: number, i: number): BoxMark | undefined {
    const n = this.tracks[k].notes[i];
    return n && this.whole ? wholeAsks(this.whole).get(`${this.voiceOf(k, i)}:${n.on}`) : undefined;
  }
  /** D391: the join a whole-piece reading asks into track k's note i (the note before's way to it). */
  private wholeJoinInto(k: number, i: number): boolean | null {
    const p = this.before(i, k);
    return p >= 0 ? (this.wholeAskOf(k, p)?.join ?? null) : null;
  }
  /** D425: the GOOD window about track k's note i (ms early, late): how far from its time a right note may be struck. */
  private goodWinMs(k: number, i: number): { early: number; late: number } {
    const notes = this.tracks[k].notes;
    const n = notes[i];
    const w = windowOf(notes, n, this.leanOpt(k));
    return { early: this.msOf(n.on - w.early, n.on), late: this.msOf(n.on, n.on + w.late) };
  }
  /** D425: the reading asks an accent of track k's note i (">", "^", sfz, marcato; a subject reading's accent). */
  asksAccent(k: number, i: number): boolean {
    const n = this.tracks[k]?.notes[i];
    if (!n || !this.o.reading) return false;
    if (this.wholeAsking()) return !!this.wholeAskOf(k, i)?.accent;
    const place = this.readingIndex().get(`${k}:${n.on}`);
    return place !== undefined && !!this.o.reading.notes[place]?.accent;
  }
  /** D425: the run asks an accent somewhere (the calibration offered at its start). */
  asksAccents(): boolean {
    return this.tracks.some((t, k) => t.notes.some((_, i) => this.asksAccent(k, i)));
  }
  /** D425: the reading's accent weight on track k's note i on the piano (PLAYER_ACCENT_DB: ">" +4, "^" +6), where marked. */
  private markDbAt(k: number, i: number): number | undefined {
    const own = styleOf(preset().id) === "piano" || expressiveAll(preset().id) ? this.lineAt(k, i).accentDb : undefined;
    return own ?? (this.asksAccent(k, i) ? PLAYER_ACCENT_DB.accent : undefined);
  }
  /** D385: a landing's strength is asked of an accent where the thumbs land on bars (a computer's keys cannot weigh a note). */
  private strengthAsked(): boolean {
    return this.proto.layout === "bars";
  }
  /**
   * D503: Busoni's printed level at a tick, the voices' mean (dB; 0 without a whole-piece reading, or where Busoni does
   * not reach the sound): the brushes quieter in his p, a little busier in his f. The reading's place, never a verdict.
   */
  bandDynAt(tick: number): number {
    const W = this.whole;
    if (!W || !busoniReaches(preset().id)) return 0;
    const n = this.f.voices.length;
    let sum = 0;
    for (let v = 0; v < n; v++) sum += W.dynAt(v, tick);
    return n ? sum / n : 0;
  }
  /** D508: a note of the player's: its subject entry forward (PLAYER_ENTRY_DB), its tone (Play.tone) matched to the band's. */
  private balanced(e: Play, voice: number, on: number): Play {
    const sn = this.subj.cues.note(voice, on);
    const lv = sn ? entryGain(true) : 1;
    if (lv === 1 && !this.tone) return e;
    return { ...e, ...(lv !== 1 ? { level: (e.level ?? 1) * lv } : {}), ...(this.tone ? { tone: (e.tone ?? 0) + this.tone } : {}) };
  }
  /**
   * D385: the piano's line at track k's note i (chip.ts Play.lineDb, accentDb, dampMul, roomMul): a whole-piece
   * reading's printed level, its phrase arch, its palette's weight, colour, dampers and room; a reading's accent
   * (">" +4, "^" +6 dB) given by the strong zone. Never by the verdict: the place in the music, not right or wrong.
   */
  lineAt(k: number, i: number): { lineDb?: number; accentDb?: number; dampMul?: number; roomMul?: number; terrace?: number; swell?: number } {
    const n = this.tracks[k].notes[i];
    if (!n) return {};
    const v = this.voiceOf(k, i);
    const W = this.whole;
    const out: { lineDb?: number; accentDb?: number; dampMul?: number; roomMul?: number; terrace?: number; swell?: number } = {};
    if (W) {
      const g = W.notes.get(`${v}:${n.on}`);
      const pal = W.paletteAt(v, n.on);
      const place = metricPlace((t) => inBar(this.f, t), n.on, this.beat);
      // TRIAL (sound.ts registerAll): the harpsichord's and the organ's terrace and swell (chip.ts noteNow).
      if (W.levelAt && W.swellAt && registerAll(preset().id)) (out.terrace = W.levelAt(v, n.on)), (out.swell = W.swellAt(v, n.on) + pal.weight[place]);
      out.lineDb = W.lineDynAt(v, n.on) + pal.weight[place] + (g?.phrase ? phraseArchDb(g.phrase.x) : 0) + (v === this.f.voices.length - 1 ? pal.bassDb : 0) + (W.subject.has(`${v}:${n.on}`) ? pal.entryDb : pal.othersDb);
      if (pal.dampMul !== 1) out.dampMul = pal.dampMul;
      if (pal.roomMul !== 1) out.roomMul = pal.roomMul;
      if (g?.arts.has("marcato")) out.accentDb = PLAYER_ACCENT_DB.marcato;
      else if (g?.arts.has("accent")) out.accentDb = PLAYER_ACCENT_DB.accent;
    } else if (this.o.reading) {
      const place = this.readingIndex().get(`${k}:${n.on}`);
      if (place !== undefined && this.o.reading.notes[place]?.accent) out.accentDb = PLAYER_ACCENT_DB.accent;
    }
    return out;
  }
  private slurHere(k: number, on: number): SlurRole | null {
    const place = this.o.reading ? this.readingIndex().get(`${k}:${on}`) : undefined;
    return place === undefined ? null : slurRole(this.o.reading, place);
  }
  /** D272: one of the reading's asks judged (met or not). */
  private styled(met: boolean, at: number, word?: string) {
    this.style.of++;
    // D359: the same asks by the mark they answer (THE MANUAL's lessons on articulation read them apart).
    const by = this.styleBy[word === "DETACHED ✓" ? "apart" : word === "ACCENT ✓" ? "accent" : word === "SHORT ✓" ? "short" : "joined"];
    by.of++;
    if (met) by.hit++;
    if (!met) return;
    this.style.hit++;
    this.earn("reading", this.mult);
    // D384 (Mario 1): the reading's verdict has a slot of its own, so HELD or LEGATO coming at the same moment never hides it.
    if (word) this.readingWord = { text: word, at, good: true, kind: "legato" };
  }
  perfects = 0;
  goods = 0;
  /**
   * D271, THE TUTORIAL's measures: the thumbs (a quick note, an eighth or shorter after the one before,
   * struck by the other thumb than that one's: alternated) and each right strike's dynamic (0 pp to 1 ff).
   */
  readonly thumbs = { alt: 0, of: 0 };
  /** D271: notes played by a held thumb sliding on. */
  slides = 0;
  readonly levels: { on: number; d: number }[] = [];
  private lastStrike: { side: Side; on: number } | null = null;
  /** D370: the onsets the plan's same thumb takes after its note before (thumbNote). */
  private planSame: Set<number> | null = null;
  private thumbNote(side: Side, on: number, d: number) {
    const last = this.lastStrike;
    // D370: a quick note the plan gives to the same thumb (detached, by the music's intent: fingering.ts) is not asked to alternate.
    this.planSame ??= new Set(this.plan.filter((t, p, a) => p > 0 && !t.slid && t.side === a[p - 1].side).map((t) => this.tracks[0].notes[t.i].on));
    if (last && on > last.on && on - last.on <= this.f.tpq / 2 && !this.planSame.has(on)) {
      this.thumbs.of++;
      if (side !== last.side) this.thumbs.alt++;
    }
    this.lastStrike = { side, on };
    this.levels.push({ on, d });
  }
  /** D271: the side the next quick note asks for (the other thumb than the last strike's), or null. */
  thumbNext(): Side | null {
    return this.lastStrike ? (this.lastStrike.side === "left" ? "right" : "left") : null;
  }
  private earn(src: ScoreSource, pts: number) {
    if (!pts) return;
    this.score += pts;
    this.earned[src] += pts;
  }
  /**
   * D259, THE REPORT: every note not played exactly (a tap on no note, a wrong one, one only the right
   * way, a miss) where it came, which hand, the lane (and row) touched and asked, how early or late;
   * copied from the result for the owner to send ("I keep failing. Something is not working").
   */
  private diag: string[] = [];
  private diagCounts: Record<string, number> = {};
  /** D290: touches the system took back (pointercancel), for the report. */
  private cancels = 0;
  private diagNote(kind: string, k: number, tick: number, c: Contact | undefined, i: number) {
    this.diagCounts[kind] = (this.diagCounts[kind] ?? 0) + 1;
    if (this.diag.length >= 400) return;
    const f = this.f;
    const bar = barAt(f, tick);
    const beat = (tick - barStart(f, bar)) / this.beat + 1;
    const notes = this.tracks[k]?.notes ?? [];
    let j = i;
    if (j < 0) {
      // A tap on no note: the nearest note to strike, how far off.
      let best = Infinity;
      notes.forEach((n, q) => {
        if (n.ride || (q > 0 && notes[q - 1].on === n.on)) return;
        if (Math.abs(n.on - tick) < best) (best = Math.abs(n.on - tick)), (j = q);
      });
    }
    const n = notes[j];
    const off = n ? Math.round(this.msOf(n.on, tick) * (tick < n.on ? -1 : 1)) : 0;
    // D290: a tap whose note was already taken: by what, and how long before.
    const taken = i < 0 && n?.state === "hit" && n.at !== undefined ? ` · note taken by ${n.via ?? "?"} ${Math.round(this.msOf(Math.min(n.at, tick), Math.max(n.at, tick)))} ms ${n.at <= tick ? "before" : "after"}` : "";
    const touched = c && this.road ? `L${this.laneOfX(c.x, c.w)}${this.arc?.rows ? (c.y >= c.h - PAD_SPLIT ? "lo" : "up") : ""}` : "";
    const asked = n && j >= 0 ? `L${this.lanesOf(k)[j]}${this.arc?.rows ? (this.rowOf(j, k) ? "lo" : "up") : ""}` : "";
    const hand = this.hands ? (k ? " LH" : " RH") : "";
    this.diag.push(`${bar}.${beat.toFixed(1)}${hand} ${kind}${touched ? ` touched ${touched}` : ""}${asked ? ` asked ${asked}` : ""}${n ? ` ${off >= 0 ? "+" : ""}${off}ms` : ""}${taken}`);
  }
  private report(r: { right: number; of: number; score: number }): string {
    const counts = Object.entries(this.diagCounts).map(([k, v]) => `${k} ${v}`).join(", ") || "none";
    const head = [
      `${this.f.id} ${this.proto.id} ${this.o.easy ?? "timing"} ${Math.round(this.bpm)} bpm${this.hands ? " both hands" : ""} · sound delay ${this.chip.lag == null ? "as reported" : `${Math.round(this.chip.lag * 1000)} ms`}${this.bt ? " · BLUETOOTH MODE" : ""}`,
      `right ${r.right}/${r.of} score ${r.score}${this.failedAt !== null ? ` crowd left at bar ${barAt(this.f, this.failedAt)}` : ""} · slips ${this.slips} · screen ${Math.round(this.touchW)} px · touches cancelled ${this.cancels}`,
      this.pedalList.length ? `pedals held ${this.pedalList.map((p) => `${p.name} ${Math.round(p.share * 100)}%`).join(", ")}` : "",
      `not exact: ${counts}`,
    ].filter(Boolean);
    return [...head, ...this.diag].join("\n");
  }
}

/** D1088: the doubling instruments' notes (OtherNote.as) on one instrument, note, onset, length and seat level merged into one (gains summed, seats' pans averaged); those seated nowhere on this sound dropped; the rest as they are. */
export function mergeDoublings(others: OtherNote[], count: number): OtherNote[] {
  const out: OtherNote[] = [];
  const at = new Map<string, { n: OtherNote; pans: number[] }>();
  for (const n of others) {
    if (!n.as) {
      out.push(n);
      continue;
    }
    const seat = doublingSeat(n.as.seat, count);
    if (!seat) continue;
    const k = `${seat[0]}:${seat[2] ?? 1}:${n.on}:${n.dur}:${n.midi}`;
    const m = at.get(k);
    if (m) {
      m.pans.push(seat[1]);
      m.n.as = { ...m.n.as!, gain: m.n.as!.gain + n.as.gain, pan: m.pans.reduce((a, b) => a + b, 0) / m.pans.length };
      continue;
    }
    const c: OtherNote = { ...n, as: { ...n.as, pan: seat[1] } };
    at.set(k, { n: c, pans: [seat[1]] });
    out.push(c);
  }
  return out;
}
