/** Dynamics asks and answers, tracks, verdicts, run results, slips and sweeps. Moved from proto-game.ts (code audit, Phase 2, D1145); move only. */
import { styleOf } from "../../touch/phrasing.ts";
import type { Side } from "../../touch/thumbs.ts";
import type { Sounding } from "../../touch/chip.ts";
import type { LaneNote } from "../../touch/lanes.ts";
import type { Move } from "../protos.ts";
import type { Sheet } from "../score-sheet.ts";
import type { FreeTally } from "../free-summary.ts";
import type { ArtStats } from "../articulation.ts";
import type { LensStats } from "../basics/lens.ts";
import type { LaneGrade } from "./held.ts";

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
export type Verdict = { ok: boolean; wrong?: number; why?: "gesture" | "legato" | "hand" | "height" | "dynamic"; lane?: LaneGrade; at?: number };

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
