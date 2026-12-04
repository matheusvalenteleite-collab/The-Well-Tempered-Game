/** The game's timing and touch constants. Moved from proto-game.ts (code audit, Phase 2, D1145); move only. */
import { MECH } from "../mechanics.ts";
import type { Sounding } from "../../touch/chip.ts";

// D317, THE LAB: the judging parameters (defaults the constants below) and the event tap.
/** D445: an entry's points, whole (paid by the share of its notes right). */
export const ENTRY_POINTS = 20;
/** D247: the smallest row (CSS px) LADDER judges a touch by (the voice's range filled rows of about 18 to 24). */
export const LADDER_ROW_MIN = 18;
/** D314: a free ornament's sign rising from its note (a pale gold: a flourish, not a score). */
export const FREE_INK = "#f3d78a";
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

export const PERFECT_MS = 70;
/** The multiplier's step (notes right in a row), and CON FUOCO's run. */
export const STEP_NOTES = 8;
export const FUOCO_NOTES = 24;
/** How far ahead the next note shows, in ms. */
export const APPROACH_MS = 1100;
export const HOLD_MAX = 8;
/** D720: a muted take's note: nothing sounds. */
export const SILENT_SOUND: Sounding = { stop() {}, bend() {} };
/** D319: the player's trill sounds its notes this far ahead of the clock (s), so that it can stop when the shaking does. */
export const TRILL_AHEAD_S = 0.06;
/** The crowd's meter at a round's start. */
export const CROWD_START = 0.6;
/** D413: his demonstration's silent lead (s, at most a beat), instead of a count-in. */
export const DEMO_LEAD_S = 0.6;
/** D491: the count after a pause: 3-2-1, the box still, each count a beat (or as many beats as make it RESUME_COUNT_MIN_S at least). */
export const RESUME_COUNTS = 3;
export const RESUME_COUNT_MIN_S = 0.45;
/** D353: the quickest leg a free ornament's room allows for (ms): a note shorter than two such legs and two ornament notes is not read. */
/** D1396: the rest (ms) after a free ornament before the same held note is read for another; after a trill's settling. */
export const REARM_MS = 60;
export const REARM_TRILL_MS = 120;
export const FREE_LEG_MIN_MS = 50;
