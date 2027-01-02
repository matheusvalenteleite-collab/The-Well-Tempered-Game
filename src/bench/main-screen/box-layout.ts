/** The main screen's sizes and times for the music box (rows, notes, strips, how long the legend stands). */

/** D314: how long (s, from the start of play) the reading's marks are explained in the box. */
export const LEGEND_S = 6;

/** D686: a beginner (BASICS's card glows): no piece finished with a B or better yet. */
/** D691: BASICS's play screen: no verdict words, no score, no accuracy, no crowd (the aids speak instead). */
export const BASICS_DRESS: readonly string[] = ["voices", "bar", "marks", "subjects"];

/** D375: a lesson's box holds at least this many staff steps (a passage of a few notes still reads as a tune). */
export const ZOOM_ROWS = 10;

/** D375: a lesson's box shows at most this many of the passage's typical notes across. */
export const ZOOM_NOTES = 16;

/** D375: the share of the box's height under the tutorial's speech bubble. */
export const TUT_FLOOR = 0.3;

/** D941: BASICS's strip at the box's foot (a share of its height), the stage's line in it, the legend under it. */
export const BASICS_STRIP = 0.2;

/** D941: and, in a piece with cadences, the room their names take at the strip's foot (box-fx cadenceMarks). */
export const CADENCE_ROOM = 18;
