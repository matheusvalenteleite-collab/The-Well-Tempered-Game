/**
 * D1730: THE SUITE MOVEMENTS SPLIT INTO THEIR VOICES. The suites of batch 1 (D1540) were imported as two hands, one voice per staff; a fugal gigue or a
 * chordal allemande writes three or four lines there. This tool reads each chosen movement's notes (every layer of the file, through more-bach.ts's
 * VOICE_PROBE) and gives each note a line by a beam search over the notes alone (the St Anne prelude's, tools/touch/st-anne-prelude-voices.ts, for N
 * lines; the file's layers only a mild prior, since PDMX also writes ornaments, chord tones and cross-staff passages into them). A chord tone no line
 * can take becomes a band-only note of the nearest line (10 + v, D1144); no note is left out or added, and the multiset of notes before and after is
 * checked here. Writes data/sources/bach-<bwv>/pdmx/<id>-voices.json and tools/touch/suite-voices.json (the movements split, read by more-bach.ts).
 * Run: `node tools/touch/suite-voices.ts [id…]`.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parsePitch } from "../../src/music/pitch.ts";
import type { XmlPart } from "./musicxml.ts";
import { AOF_TABLE, SPECS, build, VOICE_MAP_ORDER, VOICE_PROBE } from "./more-bach.ts";

type XNote = XmlPart["notes"][number];
const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const BAND = 10;

/** The movements split, with the number of lines, their names and the lines a player takes (the others sound as the band). */
const THREE = ["Soprano", "Middle voice", "Bass"];
const FOUR = ["Soprano", "Alto", "Tenor", "Bass"];
export const SPLIT: Record<string, { n: number; names: string[]; playable?: number[] }> = {
  "bwv812-6": { n: 3, names: THREE },
  "bwv811-8": { n: 3, names: THREE },
  "bwv810-7": { n: 3, names: THREE },
  "bwv827-7": { n: 3, names: THREE },
  "bwv828-7": { n: 3, names: THREE },
  "bwv829-7": { n: 3, names: THREE },
  "bwv830-7": { n: 3, names: THREE },
  "bwv831-1": { n: 3, names: THREE, playable: [0, 2] },
  "bwv831-2": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv831-3": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv831-4": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv831-5": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv831-6": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv831-7": { n: 4, names: FOUR },
  "bwv831-8": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv831-9": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv831-10": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv831-11": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv808-7": { n: 3, names: THREE },
  "bwv826-6": { n: 3, names: THREE },
  "bwv826-1": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv828-1": { n: 3, names: THREE },
  "bwv806-1": { n: 4, names: FOUR, playable: [0, 3] },
  "bwv830-1": { n: 3, names: THREE, playable: [0, 2] },
  "bwv808-1": { n: 4, names: FOUR },
  "bwv809-1": { n: 4, names: FOUR },
  // D1733: chordal dances, decided per piece (an inner line is playable when it moves on its own beats; lockstep chord fill is band-only)
  "bwv809-4": { n: 4, names: FOUR, playable: [0, 3] },
  "bwv811-4": { n: 4, names: FOUR, playable: [0, 3] },
  // D2096: English Suite 3's Allemande and Courante, three lines in the print too.
  "bwv808-2": { n: 3, names: THREE, playable: [0, 1, 2] },
  "bwv808-3": { n: 3, names: THREE, playable: [0, 2] }, // the middle voice sounds in 18 of 33 bars (D2104)
  "bwv809-2": { n: 3, names: THREE, playable: [0, 1, 2] },
  "bwv809-3": { n: 3, names: THREE, playable: [0, 2] },
  "bwv809-6": { n: 3, names: THREE, playable: [0, 2] },
  "bwv809-7": { n: 3, names: THREE, playable: [0, 2] },
  // D2114: English Suite 2. The middle lines sound in part of the bars only; the Gigue's left hand is written in the right hand's stave for a few bars.
  "bwv807-1": { n: 4, names: FOUR, playable: [0, 3] },
  "bwv807-2": { n: 4, names: FOUR, playable: [0, 3] },
  "bwv807-3": { n: 3, names: THREE, playable: [0, 2] },
  "bwv807-7": { n: 2, names: ["Soprano", "Bass"] },
  "bwv807-4": { n: 4, names: FOUR, playable: [0, 1, 2, 3] },
  "bwv828-3": { n: 3, names: THREE, playable: [0, 1, 2] },
  "bwv811-1": { n: 3, names: THREE, playable: [0, 1, 2] },
  "bwv811-2": { n: 3, names: THREE, playable: [0, 1, 2] },
  "bwv811-3": { n: 3, names: THREE, playable: [0, 2] },
  "bwv812-1": { n: 3, names: THREE, playable: [0, 1, 2] },
  "bwv815-3": { n: 3, names: THREE, playable: [0, 1, 2] },
  "bwv827-2": { n: 3, names: THREE, playable: [0, 1, 2] },
  "bwv813-1": { n: 3, names: THREE, playable: [0, 1, 2] },
  "bwv828-6": { n: 3, names: THREE, playable: [0, 1, 2] },
  "bwv825-1": { n: 3, names: THREE, playable: [0, 1, 2] },
  "bwv827-4": { n: 3, names: THREE, playable: [0, 1, 2] },
  "bwv815-1": { n: 3, names: THREE, playable: [0, 1, 2] },
  "bwv816-1": { n: 3, names: THREE, playable: [0, 2] },
  "bwv816-3": { n: 3, names: THREE, playable: [0, 2] },
  "bwv816-4": { n: 3, names: THREE, playable: [0] },
  "bwv816-6": { n: 3, names: THREE, playable: [0] },
  "bwv816-7": { n: 3, names: THREE, playable: [0, 1, 2] },
  "bwv812-2": { n: 3, names: THREE, playable: [0, 1, 2] },
  "bwv806-4": { n: 3, names: THREE, playable: [0, 2] },
  "bwv828-2": { n: 3, names: THREE, playable: [0, 1, 2] },
  "bwv829-4": { n: 3, names: THREE, playable: [0, 1, 2] },
  "bwv806-3": { n: 3, names: THREE, playable: [0, 1, 2] },
  "bwv826-2": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv826-4": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv826-5": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv826-3": { n: 4, names: FOUR, playable: [0, 1, 3] },
  "bwv830-5": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv830-2": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv830-3": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv830-4": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv830-6": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv811-5": { n: 4, names: FOUR, playable: [0, 1, 2, 3] },
  "bwv806-2": { n: 4, names: FOUR, playable: [0, 3] },
  "bwv806-7": { n: 4, names: FOUR, playable: [0, 1, 3] },
  "bwv806-5": { n: 3, names: THREE, playable: [0, 2] },
  "bwv806-6": { n: 3, names: THREE, playable: [0, 2] },
  "bwv813-3": { n: 3, names: THREE, playable: [0, 2] },
  "bwv817-4": { n: 3, names: THREE, playable: [0, 2] },
  "bwv817-3": { n: 4, names: FOUR, playable: [0, 3] },
  "bwv817-2": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv817-6": { n: 3, names: THREE, playable: [0, 2] },
  "bwv812-5": { n: 3, names: THREE, playable: [0, 2] },
  "bwv810-1": { n: 3, names: THREE, playable: [0, 1, 2] },
  "bwv810-2": { n: 3, names: THREE, playable: [0, 2] },
  "bwv810-3": { n: 3, names: THREE, playable: [0, 2] },
  "bwv810-4": { n: 3, names: THREE, playable: [0, 2] },
  "bwv814-6": { n: 3, names: THREE, playable: [0, 2] },
  "bwv814-3": { n: 3, names: THREE, playable: [0, 1, 2] },
  "bwv808-4": { n: 4, names: FOUR, playable: [0, 2, 3] },
  "bwv808-6": { n: 3, names: THREE, playable: [0, 1] }, // a musette: the lowest line is one held G (D2095)
  "bwv812-4": { n: 3, names: THREE, playable: [0, 1, 2] },
  "bwv825-6": { n: 4, names: FOUR, playable: [0, 3] },
  "bwv825-4": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv825-7": { n: 2, names: ["Crossing hand", "Triplets"] },
  "bwv811-6": { n: 3, names: THREE, playable: [0, 1, 2] },
  "bwv807-6": { n: 3, names: THREE, playable: [0, 2] },
  "bwv810-6": { n: 3, names: THREE, playable: [0, 1, 2] },
  "bwv812-3": { n: 4, names: FOUR, playable: [0, 3] },
  "bwv827-1": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv827-3": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv827-5": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv827-6": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv829-1": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv829-5": { n: 2, names: ["Right hand", "Left hand"], playable: [0] },
  "bwv829-2": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv829-6": { n: 3, names: THREE, playable: [0, 1, 2] },
  "bwv828-4": { n: 2, names: ["Right hand", "Left hand"] },
  "bwv828-5": { n: 2, names: ["Right hand", "Left hand"] },
};

/**
 * D2104: THE VOICES READ FROM THE PRINT, where the search over the notes alone goes against it. Each row: from bar and place, to bar and place (the end
 * not included), the file's layers it covers ("*" all), the line. A place is counted in sixteenths from the bar's start (the upbeat bar 0 from its own).
 * Later rows win over earlier ones; doubled noteheads and chord tones (-1, 10 + v) keep what the search gave them, except where a row says "!1:1" (that
 * layer's note belongs to the line whatever the search said: of two noteheads on one key, the outer line, which the player may have, keeps its own; D2117).
 */
export type VoiceRow = [fromBar: number, from: number, toBar: number, to: number, layers: string, line: number];
export const VOICES_READ: Record<string, VoiceRow[]> = {
  // English Suite 3's Prelude (vol. 13, pp. 30-33). The print writes four voices only where several lines meet. A right hand written as one line is the
  // soprano, a left hand written as one line the bass (also in the treble clef: layer 1:5), except where printed rests show an inner entry (bars 3, 69, 110).
  "bwv808-1": [
    [17, 0, 22, 0, "2:5", 3], [21, 0, 22, 0, "2:2", 1], [22, 0, 23, 0, "2:5", 3],
    [35, 0, 60, 0, "1:5", 3], [40, 0, 60, 0, "2:5", 3], [53, 0, 54, 0, "2:2", 1],
    [55, 0, 64, 0, "1:2", 1], [61, 0, 63, 0, "1:1", 0],
    [75, 0, 76, 2, "1:1", 0],
    [82, 0, 89, 0, "2:5", 3], [86, 0, 89, 0, "1:2", 1],
    [100, 0, 101, 0, "1:5", 3], [101, 0, 109, 0, "1:1", 0], [109, 0, 110, 0, "1:5", 3],
    [111, 0, 112, 0, "2:5", 2],
    [123, 0, 138, 0, "1:1", 0], [123, 0, 126, 0, "1:2", 1], [127, 0, 137, 0, "2:5", 3],
    [141, 0, 148, 0, "1:1", 0], [147, 0, 149, 0, "2:5", 3], [151, 0, 157, 0, "1:1", 0],
    [161, 0, 184, 0, "2:5", 3], [161, 0, 184, 0, "1:5", 3], [173, 0, 184, 0, "1:1", 0],
    [197, 0, 202, 0, "2:5", 3], [201, 0, 202, 0, "2:2", 1], [202, 0, 203, 0, "2:5", 3],
  ],
  // The Allemande (pp. 34-35), by the same rule. Bars 10-11: the run that falls into the left hand is the middle voice's (the soprano's rests are printed)
  // and hands over to the bass at the second beat of bar 11 (a judgement: one line in the print).
  "bwv808-2": [
    [11, 0, 12, 0, "1:1", 0], [11, 4, 12, 0, "2:5", 2],
    [14, 0, 17, 0, "2:5", 2], [17, 0, 18, 0, "1:1", 0], [18, 0, 18, 8, "2:5", 2], [23, 0, 24, 0, "1:1", 0],
  ],
  // The Courante (pp. 35-36), by the same rule; bars 5 and 32 keep the middle voice's printed entry over the bass's long G.
  "bwv808-3": [
    [6, 0, 9, 0, "2:5", 2], [9, 0, 10, 0, "1:1", 0], [17, 0, 18, 0, "1:5", 2], [19, 0, 19, 16, "2:5", 2], [24, 0, 25, 0, "2:5", 2],
  ],
  // English Suite 4 (vol. 13, pp. 41-52), by the same rule. The Prelude: two parts, and up to four where the print stacks them; the alto is the right hand's
  // lower line, the tenor the left hand's upper one. Bar 44: the scale falling into the left hand is the tenor's (the print breaks the beam at the stave).
  // Bar 64: the sixteenths under the soprano's held E-flat are the alto's, as the soprano's printed rests in bar 65 show.
  "bwv809-1": [
    [1, 0, 109, 0, "2:5", 3], [1, 0, 109, 0, "1:5", 3], [1, 0, 109, 0, "2:6", 3], [1, 0, 15, 12, "1:1", 0], [17, 0, 103, 12, "1:1", 0],
    [105, 0, 109, 0, "1:1", 0], [1, 0, 109, 0, "2:1", 0], [1, 0, 109, 0, "2:2", 2], [18, 0, 25, 0, "1:2", 1], [28, 0, 57, 0, "1:2", 1],
    [63, 0, 67, 0, "1:2", 1], [70, 0, 71, 0, "1:2", 1], [75, 0, 78, 0, "1:2", 1], [88, 0, 90, 0, "1:2", 1], [106, 0, 108, 0, "1:2", 1],
    [19, 0, 20, 0, "2:6", 2], [107, 0, 108, 0, "2:6", 2], [21, 0, 22, 0, "2:5", 2], [22, 0, 22, 5, "2:5", 2], [24, 0, 25, 0, "2:6", 2],
    [34, 0, 35, 0, "2:6", 2], [35, 8, 36, 13, "2:5", 2], [74, 14, 75, 13, "2:5", 2], [40, 4, 42, 0, "2:5", 2], [41, 14, 42, 0, "2:5", 3],
    [44, 0, 46, 0, "2:6", 2], [54, 0, 54, 4, "1:2", 2], [54, 0, 56, 0, "1:3", 2], [61, 0, 63, 0, "2:5", 2], [64, 5, 64, 8, "1:2", 2],
    [64, 8, 64, 9, "1:1", 2], [64, 9, 65, 0, "1:1", 1],
  ],
  // The Allemande (pp. 46-47): the left hand's single line in bars 1-2 and 21 is the bass; the line over the bass's C in bar 16 is the middle voice's to its end.
  "bwv809-2": [[1, 0, 3, 0, "2:5", 2], [16, 15, 17, 0, "2:5", 1], [16, 15, 17, 0, "2:6", 1], [21, 0, 22, 0, "2:5", 2]],
  // The Courante (p. 48): an inner line in bars 1 and 9 over the bass's long note, and in bars 10-13 and 19; the closing chords keep the search's reading.
  "bwv809-3": [
    [0, 0, 21, 0, "1:1", 0], [9, 0, 20, 0, "1:2", 1], [0, 0, 8, 0, "2:5", 2], [1, 0, 2, 0, "2:5", 1], [1, 0, 2, 0, "2:6", 2],
    [9, 0, 20, 0, "2:5", 2], [9, 0, 10, 0, "2:5", 1], [9, 0, 10, 0, "2:6", 2],
  ],
  // The second Menuet (p. 50): the inner line is written in the left hand in bars 6, 10-11, 13-16 and 23, in the right in 7-9, 19-20, 29 and 31.
  "bwv809-6": [
    [1, 0, 33, 0, "1:1", 0], [1, 0, 33, 0, "1:2", 1], [1, 0, 33, 0, "2:5", 2], [1, 0, 33, 0, "2:6", 2], [6, 0, 7, 0, "2:5", 1],
    [10, 0, 12, 0, "2:5", 1], [13, 0, 17, 0, "2:5", 1], [23, 0, 24, 0, "2:5", 1], [29, 0, 30, 0, "2:5", 1],
  ],
  // The Gigue (pp. 50-52), a fugue: the middle voice enters in bar 3 and is written until bar 8; after that the print has two parts.
  "bwv809-7": [
    [0, 0, 53, 0, "1:1", 0], [0, 0, 53, 0, "1:2", 1], [0, 0, 53, 0, "2:5", 2], [3, 0, 5, 0, "1:5", 1], [20, 0, 53, 0, "1:5", 2],
  ],
  // English Suite 2 (vol. 13, pp. 16-29), by the same rule. The Prelude: two parts, and three or four where the print stacks them. The middle line that takes
  // up the subject's beginning (bars 31, 140, 143) or beats with the soprano (62-66) is the alto's whichever stave it stands in; so are bars 88-90, which
  // answer 48-50 a fourth lower. Bars 47, 50 and 128: the left hand's upper line is the tenor's, over the bass's own stems.
  "bwv807-1": [
    [1, 0, 165, 0, "1:1", 0], [1, 0, 165, 0, "2:1", 0], [1, 0, 165, 0, "1:2", 1], [1, 0, 165, 0, "1:3", 2], [1, 0, 165, 0, "1:5", 3], [1, 0, 165, 0, "2:5", 3],
    [1, 0, 165, 0, "2:2", 2], [1, 0, 165, 0, "2:6", 2], [31, 0, 32, 0, "2:6", 1], [140, 0, 141, 0, "2:6", 1], [143, 0, 144, 0, "2:2", 1],
    [62, 0, 67, 0, "2:2", 1], [88, 6, 91, 0, "2:2", 1], [47, 0, 48, 0, "2:5", 2], [47, 0, 48, 0, "2:6", 3], [50, 4, 51, 0, "2:5", 2], [50, 4, 51, 0, "2:6", 3],
    [128, 0, 129, 0, "2:5", 2], [128, 0, 129, 0, "2:6", 3],
  ],
  // The Allemande (pp. 22-23).
  "bwv807-2": [
    [0, 0, 25, 0, "1:1", 0], [0, 0, 25, 0, "1:2", 1], [0, 0, 25, 0, "1:3", 2], [0, 0, 25, 0, "1:5", 3], [0, 0, 25, 0, "2:5", 3], [0, 0, 25, 0, "2:2", 2],
    [0, 0, 25, 0, "2:3", 2], [2, 0, 3, 0, "2:6", 2], [9, 8, 10, 0, "2:5", 2], [9, 8, 10, 0, "2:6", 3],
  ],
  // The Courante (p. 24): an inner line in bar 9 over the bass's dotted C.
  "bwv807-3": [
    [0, 0, 25, 0, "1:1", 0], [0, 0, 25, 0, "1:2", 1], [0, 0, 25, 0, "2:5", 2], [9, 0, 9, 8, "2:5", 1], [9, 0, 10, 0, "2:6", 2],
  ],
  // The Gigue (pp. 27-29), two parts throughout.
  "bwv807-7": [[0, 0, 150, 0, "1:1", 0], [0, 0, 150, 0, "1:5", 1], [0, 0, 150, 0, "2:5", 1]],
  // English Suite 3's Gigue, a fugue in three voices (Bach-Gesellschaft vol. 13, pp. 39-40, all 44 bars). Where the print writes one line in a hand,
  // it is one voice here. Bars 14-18: the treble line is the middle voice's, the soprano resting before it brings the subject at the end of bar 18 (a
  // judgement: the print writes one line there). Bars 20-26: the second half's first entry is the middle voice's, as the soprano's printed rests in bar 26 show.
  "bwv808-7": [
    [0, 0, 45, 0, "1:1", 0],
    [0, 0, 45, 0, "2:1", 0],
    [0, 0, 45, 0, "1:2", 1],
    [0, 0, 45, 0, "1:5", 1],
    [0, 0, 45, 0, "2:2", 1],
    [0, 0, 45, 0, "2:5", 2],
    [3, 0, 5, 0, "2:5", 1],
    [14, 0, 18, 21, "1:1", 1],
    [20, 21, 26, 21, "*", 1],
    [20, 21, 26, 21, "2:5", 2],
  ],
  // English Suite 1's Prelude (vol. 13, pp. 3-4). The answer that falls from the right hand into the left (bars 10, 14, 17, 31) is the alto as far as the
  // middle of the bar, where the tenor takes it over; bars 5-6: the held A is the alto's, the notes under it the tenor's; bar 37's thirds: the upper note.
  "bwv806-1": [
    [1, 0, 38, 0, "1:1", 0], [1, 0, 2, 0, "1:5", 0], [2, 0, 38, 0, "1:2", 1], [2, 0, 37, 0, "1:3", 1], [1, 0, 38, 0, "2:5", 3], [1, 0, 38, 0, "2:6", 3],
    [5, 0, 6, 0, "1:2", 2], [6, 0, 7, 0, "2:5", 2], [8, 0, 10, 4, "2:5", 2],
    [10, 0, 10, 12, "2:2", 1], [10, 12, 12, 0, "2:2", 2], [14, 12, 15, 0, "1:2", 2], [15, 0, 16, 0, "2:2", 2],
    [16, 0, 18, 0, "2:5", 2], [17, 6, 17, 12, "2:5", 1], [23, 0, 24, 0, "2:2", 2], [23, 22, 24, 0, "1:2", 2], [24, 0, 27, 0, "2:5", 2],
    [31, 0, 31, 12, "2:2", 1], [31, 12, 32, 0, "2:2", 2], [32, 0, 33, 0, "2:5", 2], [34, 0, 38, 0, "2:5", 2],
    [37, 0, 38, 0, "!1:5", 2], [37, 0, 38, 0, "1:3", 1], [37, 0, 38, 0, "1:2", 11],
    // Held tones of a chord, and two noteheads on one key.
    [2, 0, 3, 0, "1:3", 11], [3, 0, 4, 0, "!2:5", 3], [4, 12, 5, 0, "!2:5", 3], [4, 12, 4, 13, "!1:2", 11], [22, 18, 22, 19, "!1:1", 0], [22, 18, 22, 19, "!1:2", 11],
    [23, 18, 23, 19, "!1:3", 1], [36, 0, 37, 0, "!1:1", 0], [36, 0, 36, 1, "!1:2", 11], [36, 18, 36, 19, "!1:3", 11],
  ],
  // The Allemande (pp. 5-6), four voices in broken style. A tone the file writes twice (once in the arpeggio, once held) is one voice's; the held chord
  // tones no voice takes are the band's. Bar 11: the run the print stems upwards is the soprano's.
  "bwv806-2": [
    [0, 0, 33, 0, "1:1", 0], [0, 0, 33, 0, "1:2", 1], [0, 0, 33, 0, "1:3", 11], [0, 0, 33, 0, "1:4", 11], [0, 0, 33, 0, "1:5", 2], [0, 0, 33, 0, "2:2", 2], [0, 0, 33, 0, "2:3", 2], [0, 0, 33, 0, "2:5", 2], [0, 0, 33, 0, "2:6", 3], [0, 0, 33, 0, "2:7", 13], [0, 0, 33, 0, "2:8", 13],
    [1, 3, 1, 4, "1:3", 1], [1, 8, 1, 9, "1:3", 2], [2, 0, 3, 0, "1:4", 1], [2, 0, 3, 0, "2:2", 12], [4, 0, 4, 1, "!2:6", 3], [4, 0, 4, 1, "!2:5", 12], [5, 0, 6, 0, "2:5", 3], [5, 0, 6, 0, "2:6", 13],
    [6, 0, 7, 0, "1:3", 1], [6, 0, 6, 12, "2:5", 3], [6, 8, 6, 9, "2:6", 13], [7, 0, 8, 0, "1:3", 1], [7, 0, 7, 12, "2:5", 3], [7, 8, 7, 9, "2:6", 13], [8, 0, 9, 0, "2:7", 2], [8, 12, 8, 13, "!2:6", 3], [8, 12, 8, 13, "!2:5", 12],
    [9, 0, 10, 0, "2:5", 3], [10, 0, 11, 0, "1:3", 1], [10, 0, 10, 8, "2:5", 3], [10, 8, 10, 9, "!2:6", 3], [10, 8, 10, 9, "!2:5", 12], [11, 4, 11, 8, "1:2", 0], [11, 12, 11, 13, "!2:6", 3], [11, 12, 11, 13, "2:5", 12],
    [13, 4, 13, 5, "!1:1", 0], [13, 0, 13, 1, "2:5", 3], [13, 2, 13, 3, "!2:5", 3], [13, 3, 13, 4, "!2:5", 2], [13, 0, 15, 0, "2:7", 12], [14, 0, 15, 0, "1:3", 1], [15, 0, 16, 0, "2:7", 12],
    [16, 7, 16, 8, "2:7", 2], [16, 8, 16, 16, "2:7", 3], [17, 8, 17, 9, "1:2", 2], [17, 8, 17, 9, "1:3", 1], [18, 0, 18, 1, "!2:6", 3], [18, 12, 18, 13, "!2:6", 3], [18, 0, 19, 0, "2:7", 12], [18, 0, 18, 4, "1:3", 1],
    [19, 0, 20, 0, "1:3", 2], [19, 0, 20, 0, "2:5", 3], [20, 0, 20, 1, "1:2", 11], [20, 0, 20, 1, "1:3", 1], [20, 0, 20, 1, "!2:6", 3], [20, 0, 20, 1, "!2:5", 12], [20, 8, 20, 16, "2:5", 3], [21, 0, 29, 0, "2:5", 3], [23, 5, 23, 16, "2:5", 2], [23, 0, 23, 1, "!2:6", 3], [23, 12, 23, 13, "!2:6", 3],
    [29, 0, 29, 1, "!2:6", 3], [29, 0, 30, 0, "2:7", 12], [30, 0, 31, 0, "1:3", 1], [31, 0, 32, 0, "2:7", 12], [32, 0, 33, 0, "1:3", 2], [32, 8, 32, 16, "2:5", 3],
    [0, 0, 33, 0, "!1:1", 0], [1, 2, 1, 3, "!2:5", 2], [1, 3, 1, 4, "1:3", 11], [4, 1, 4, 4, "!2:6", 3], [5, 4, 5, 16, "!2:5", 3], [6, 8, 6, 12, "!2:5", 3], [7, 8, 7, 12, "!2:5", 3], [8, 0, 9, 0, "!2:7", 2], [10, 9, 10, 12, "!2:6", 3], [10, 13, 10, 14, "!2:5", 2], [12, 11, 12, 12, "!2:2", 2],
    [15, 1, 15, 2, "!2:5", 2], [16, 7, 16, 8, "!2:7", 2], [16, 9, 16, 12, "!2:7", 3], [17, 2, 17, 4, "!2:5", 2], [18, 1, 18, 2, "!2:5", 2], [18, 4, 18, 5, "!2:5", 2], [20, 1, 20, 8, "!2:5", 2], [20, 1, 20, 8, "2:5", 2], [29, 1, 29, 4, "!2:5", 2], [31, 1, 31, 2, "!2:5", 2], [32, 9, 32, 12, "!2:6", 3],
    [32, 12, 32, 13, "!2:5", 2], [32, 12, 32, 13, "2:5", 2],
  ],
  // The first Courante (p. 7), three voices: where the left hand is printed with stems both ways, the upper stems are the middle voice and the
  // lower the bass; a fourth part under a middle voice that is already moving is held chord, the band's.
  "bwv806-3": [
    [0, 0, 21, 0, "1:1", 0], [0, 0, 21, 0, "!1:1", 0], [0, 0, 21, 0, "1:2", 1], [0, 0, 21, 0, "1:3", 11], [0, 0, 21, 0, "2:2", 1], [0, 0, 21, 0, "2:5", 2], [0, 0, 21, 0, "2:6", 2], [0, 0, 21, 0, "!2:6", 2], [1, 0, 10, 0, "2:5", 1],
    [1, 0, 2, 0, "1:2", 11], [2, 0, 3, 0, "2:2", 11], [3, 0, 4, 0, "2:5", 12], [4, 0, 5, 0, "2:5", 12], [5, 8, 5, 16, "2:5", 2], [5, 0, 6, 0, "1:2", 11], [6, 0, 6, 16, "2:5", 2], [7, 0, 8, 0, "2:5", 12], [8, 0, 9, 0, "2:5", 12], [9, 0, 9, 16, "2:5", 2], [9, 16, 9, 17, "2:5", 12],
    [10, 8, 10, 24, "2:5", 12], [11, 0, 13, 0, "2:5", 1], [11, 0, 12, 0, "1:2", 11], [13, 16, 13, 24, "2:5", 1], [15, 0, 16, 0, "2:5", 1], [15, 0, 16, 0, "1:2", 11], [16, 16, 16, 24, "2:5", 1], [17, 0, 17, 6, "2:5", 1], [18, 16, 18, 17, "2:5", 12], [19, 16, 19, 17, "2:5", 12], [20, 8, 20, 24, "2:5", 12], [20, 4, 20, 5, "2:6", 2],
    [3, 0, 4, 0, "!2:2", 1], [7, 0, 8, 0, "!2:2", 1], [4, 0, 5, 0, "!1:2", 1], [8, 0, 9, 0, "!1:2", 1], [9, 0, 10, 0, "!1:2", 1], [13, 0, 14, 0, "!1:2", 1], [14, 0, 15, 0, "!1:2", 1], [18, 0, 19, 0, "!1:2", 1], [2, 0, 3, 0, "!2:5", 1],
  ],
  // The second Courante (p. 8), three voices: the stems-down notes under the melody are the middle voice, wherever they are written; chord tones below it are the band's.
  "bwv806-4": [
    [0, 0, 25, 0, "1:1", 0], [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "1:2", 1], [0, 0, 25, 0, "!1:2", 1], [0, 0, 25, 0, "1:3", 11], [0, 0, 25, 0, "1:4", 11], [0, 0, 25, 0, "1:6", 11], [0, 0, 25, 0, "2:2", 1], [0, 0, 25, 0, "2:5", 2], [0, 0, 25, 0, "!2:5", 2], [0, 0, 25, 0, "2:6", 2], [0, 0, 25, 0, "!2:6", 2],
    [4, 12, 4, 24, "!2:5", 1], [5, 0, 6, 0, "2:2", 11], [7, 16, 7, 17, "!2:5", 2], [8, 12, 8, 13, "!2:5", 12], [14, 0, 14, 24, "!2:5", 1], [18, 16, 18, 17, "!2:5", 12], [23, 16, 23, 17, "!2:5", 12], [24, 12, 24, 13, "!2:5", 12],
    [8, 4, 8, 24, "!2:5", 12], [24, 4, 24, 24, "!2:5", 12], [24, 12, 24, 13, "!1:2v", 11],
  ],
  // The first Double (p. 9), three voices like the Courante it varies: the held chords the left hand's figure runs under are the band's.
  "bwv806-5": [
    [0, 0, 25, 0, "1:1", 0], [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!1:2", 1], [0, 0, 25, 0, "1:2", 1], [0, 0, 25, 0, "1:3", 11], [0, 0, 25, 0, "1:4", 11], [0, 0, 25, 0, "2:2", 11], [0, 0, 25, 0, "2:5", 2], [0, 0, 25, 0, "!2:5", 2], [0, 0, 25, 0, "2:6", 2], [0, 0, 25, 0, "!2:6", 2],
    [8, 0, 9, 0, "!2:5", 12], [13, 0, 14, 0, "!2:5", 1], [14, 16, 14, 17, "!2:5", 12], [17, 0, 18, 0, "!2:5", 1], [21, 0, 21, 16, "!2:5", 1], [22, 0, 23, 0, "!2:5", 1], [24, 0, 25, 0, "!2:5", 12],
  ],
  // The second Double (p. 10), "avec la basse simple": the left hand is one running line, bars 5 and 6 written on the upper staff.
  "bwv806-6": [
    [0, 0, 25, 0, "1:1", 0], [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!1:2", 1], [0, 0, 25, 0, "1:2", 1], [0, 0, 25, 0, "1:3", 11], [0, 0, 25, 0, "!1:5", 2], [0, 0, 25, 0, "1:5", 2], [0, 0, 25, 0, "!2:5", 2], [0, 0, 25, 0, "2:5", 2], [0, 0, 25, 0, "!2:6", 12],
    [12, 16, 12, 17, "!1:1v", 11], [13, 12, 13, 13, "!1:1v", 11], [20, 16, 20, 17, "!1:1v", 11], [20, 16, 20, 17, "!1:2v", 11], [22, 12, 22, 13, "!1:1v", 11], [13, 10, 13, 12, "!1:1", 1], [13, 8, 13, 9, "!1:2", 11],
  ],
  // The Sarabande (p. 11), four voices where the print writes four parts, fewer where it writes fewer.
  "bwv806-7": [
    [0, 0, 34, 0, "!1:1", 0], [0, 0, 34, 0, "1:1", 0], [0, 0, 34, 0, "!1:2", 1], [0, 0, 34, 0, "1:2", 1], [0, 0, 34, 0, "1:3", 2], [0, 0, 34, 0, "2:3", 2], [0, 0, 34, 0, "!2:6", 3], [0, 0, 34, 0, "2:6", 3], [0, 0, 34, 0, "!2:7", 3], [0, 0, 34, 0, "!2:5", 3],
    [1, 0, 2, 0, "!2:5", 12], [1, 0, 2, 0, "!2:6", 12], [2, 0, 3, 0, "!2:5", 12], [2, 0, 3, 0, "!2:6", 12], [3, 0, 6, 0, "!2:5", 2], [9, 0, 10, 0, "!2:5", 2], [10, 0, 10, 1, "!2:5", 2], [11, 0, 12, 0, "!2:5", 2], [12, 0, 13, 0, "!2:5", 2], [19, 0, 20, 0, "!2:5", 2], [8, 0, 8, 4, "!2:5", 2], [8, 4, 8, 5, "!2:5", 2],
    [3, 0, 3, 8, "!1:2v", 11], [32, 4, 32, 5, "!1:1v", 11], [32, 4, 32, 5, "!1:2v", 11], [32, 0, 33, 0, "!2:5", 2],
  ],
  // English Suite 5 (vol. 13, pp. 53-67), D2120, by the same rule. The Prelude, a fugue in three voices: a left hand written as one line is the bass, also on the
  // upper staff; where printed stems part it (bars 8, 13), the upper stems are the middle voice. The chords struck against a running hand are the band's, bar their outer note.
  "bwv810-1": [
    [0, 0, 156, 0, "!1:1", 0], [0, 0, 156, 0, "!1:2", 1], [0, 0, 156, 0, "!1:3", 11], [0, 0, 156, 0, "!1:4", 11], [0, 0, 156, 0, "!1:6", 11], [0, 0, 156, 0, "!2:2", 1], [0, 0, 156, 0, "!2:5", 2], [0, 0, 156, 0, "!1:5", 2],
    [0, 0, 51, 0, "!2:6", 2], [51, 0, 52, 0, "2:6", 2], [52, 0, 156, 0, "!2:6", 2],
    [8, 0, 9, 0, "!2:5", 1], [8, 0, 9, 0, "!2:5v", 11], [124, 0, 125, 0, "!2:5", 1], [124, 0, 125, 0, "!2:5v", 11], [13, 0, 14, 0, "!2:5", 1], [13, 0, 14, 0, "!1:5", 1], [13, 0, 14, 0, "!1:1v", 11], [129, 0, 130, 0, "!1:1v", 11],
    [20, 0, 22, 0, "!1:2v", 11], [136, 0, 138, 0, "!1:2v", 11], [25, 0, 27, 0, "!1:1v", 11], [141, 0, 143, 0, "!1:1v", 11],
    [34, 0, 36, 0, "!2:5", 12], [34, 0, 35, 0, "!2:2", 12], [36, 0, 36, 2, "!2:5", 12], [150, 0, 152, 0, "!2:5", 12], [150, 0, 151, 0, "!2:2", 12], [152, 0, 152, 2, "!2:5", 12],
    [40, 0, 49, 0, "!1:2", 11], [40, 0, 42, 0, "!2:2", 12], [42, 0, 44, 0, "!1:1v", 11], [46, 0, 48, 0, "!1:1v", 11], [44, 0, 46, 0, "!2:5", 12], [48, 0, 52, 0, "!2:5", 12], [48, 0, 49, 0, "!2:6", 12], [48, 0, 49, 0, "!2:6v", 2],
    [52, 0, 54, 0, "!1:2v", 11], [52, 0, 53, 0, "!2:3", 12],
    [81, 0, 86, 0, "!1:2", 11], [81, 0, 82, 0, "!1:1v", 11], [84, 0, 86, 0, "!1:1v", 11], [82, 0, 84, 0, "!2:5", 12], [86, 0, 88, 0, "!2:5", 12], [92, 0, 93, 0, "!1:2", 11], [117, 0, 118, 0, "!1:2", 11],
  ],
  // The Allemande (pp. 58-59): in the two closing bars the long bass note is the band's, the line that runs up from it the left hand's.
  "bwv810-2": [
    [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!1:2", 1], [0, 0, 25, 0, "!1:3", 11], [0, 0, 25, 0, "!1:4", 11], [0, 0, 25, 0, "!1:6", 11], [0, 0, 25, 0, "!2:2", 1], [0, 0, 25, 0, "!2:5", 2], [0, 0, 25, 0, "!1:5", 2],
    [0, 0, 25, 0, "!2:6", 12], [0, 0, 25, 0, "!2:7", 12],
  ],
  // The Courante (pp. 59-60): where two left-hand lines are stemmed apart, the lower is the bass, the upper the band's; the notes it holds under a run are the band's.
  "bwv810-3": [
    [0, 0, 29, 0, "!1:1", 0], [0, 0, 29, 0, "!1:2", 1], [0, 0, 29, 0, "!1:3", 11], [0, 0, 29, 0, "!1:4", 11], [0, 0, 29, 0, "!1:6", 11], [0, 0, 29, 0, "!2:2", 1], [0, 0, 29, 0, "!2:5", 2], [0, 0, 29, 0, "!1:5", 2],
    [0, 0, 29, 0, "!2:6", 2], [4, 0, 5, 0, "!2:2", 12], [3, 0, 4, 0, "!2:6", 12], [5, 0, 6, 0, "!2:6", 12], [13, 0, 14, 0, "!2:6", 12], [28, 0, 29, 0, "!2:6", 12],
    [10, 20, 10, 24, "!2:5", 12], [11, 0, 13, 0, "!2:5", 12], [14, 20, 14, 24, "!2:5", 12], [15, 0, 16, 0, "!2:5", 12], [18, 18, 18, 24, "!2:5", 12], [19, 0, 19, 6, "!2:5", 12], [19, 18, 19, 24, "!2:5", 12], [20, 0, 21, 0, "!2:5", 12], [21, 0, 21, 6, "!2:5", 12],
    [21, 0, 22, 0, "!1:2v", 11], [25, 0, 26, 0, "!1:2v", 11],
    [20, 0, 21, 0, "!2:5", 1], [20, 16, 21, 0, "!1:2", 11],
  ],
  // The Sarabande (p. 61): where the left hand has two lines (bars 8, 11-14, 24) the lower is the bass.
  "bwv810-4": [
    [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!1:2", 1], [0, 0, 25, 0, "!1:3", 11], [0, 0, 25, 0, "!1:4", 11], [0, 0, 25, 0, "!1:6", 11], [0, 0, 25, 0, "!2:2", 1], [0, 0, 25, 0, "!2:5", 2], [0, 0, 25, 0, "!1:5", 2],
    [0, 0, 25, 0, "!2:6", 2], [8, 8, 8, 12, "!2:5", 12], [11, 4, 11, 12, "!2:5", 12], [12, 0, 12, 4, "!2:5", 12], [13, 0, 15, 0, "!2:5", 12], [24, 8, 24, 12, "!2:5", 12],
    [23, 0, 23, 1, "!1:2v", 11],
  ],
  // Passepied II (p. 63): three voices throughout, as stemmed.
  "bwv810-6": [
    [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!1:2", 1], [0, 0, 25, 0, "!2:5", 2],
  ],
  // The Gigue (pp. 64-65), a fugue in three voices: where the left hand has two lines (bars 44-46, 54-56, 60-69, 74-78) the upper is the middle voice.
  "bwv810-7": [
    [0, 0, 97, 0, "!1:1", 0], [0, 0, 97, 0, "!1:2", 1], [0, 0, 97, 0, "!1:3", 11], [0, 0, 97, 0, "!1:4", 11], [0, 0, 97, 0, "!1:6", 11], [0, 0, 97, 0, "!2:2", 1], [0, 0, 97, 0, "!2:5", 2], [0, 0, 97, 0, "!1:5", 2],
    [0, 0, 97, 0, "!2:6", 2], [44, 0, 47, 0, "!2:5", 1], [45, 0, 47, 0, "!2:6", 12], [45, 0, 47, 0, "!2:6v", 2], [61, 0, 69, 0, "!2:5", 1], [92, 0, 95, 0, "!1:2v", 11],
   
  ],
  // The Prelude (pp. 66-71): in the slow opening the held notes of the broken chords are the band's; in the fugue the right hand's lower line, or the upper of two in the left, is the middle voice, and a fourth part is the band's.
  "bwv811-1": [
    [0, 0, 195, 0, "!1:1", 0], [0, 0, 195, 0, "!1:2", 1], [0, 0, 195, 0, "!1:3", 11], [0, 0, 195, 0, "!1:4", 11], [0, 0, 195, 0, "!1:7", 11], [0, 0, 195, 0, "!1:5", 2], [0, 0, 195, 0, "!2:1", 0], [0, 0, 195, 0, "!2:2", 1], [0, 0, 195, 0, "!2:3", 12], [0, 0, 195, 0, "!2:5", 2], [0, 0, 195, 0, "!2:6", 2], [0, 0, 195, 0, "!2:7", 12], [0, 0, 195, 0, "!2:8", 12],
    [1, 0, 6, 0, "!2:5", 1], [1, 0, 6, 0, "!1:2", 11], [6, 0, 7, 0, "!2:5", 12], [8, 0, 11, 0, "!2:5", 1], [12, 0, 15, 0, "!2:5", 1], [13, 0, 15, 0, "!1:2", 11], [15, 0, 15, 6, "!2:5", 12], [19, 0, 24, 0, "!2:5", 1],
    [19, 0, 24, 0, "!1:2", 11], [24, 0, 25, 0, "!2:5", 12], [26, 0, 27, 0, "!1:2", 11], [37, 0, 38, 0, "!1:2v", 11], [37, 0, 38, 2, "!2:5", 12], [42, 0, 46, 4, "!2:5", 1], [47, 0, 48, 2, "!2:5", 12], [48, 0, 49, 0, "!1:2v", 11],
    [49, 0, 50, 0, "!2:5", 1], [50, 0, 52, 7, "!2:5", 12], [53, 0, 57, 0, "!2:5", 1], [84, 0, 85, 10, "!2:5", 1], [85, 10, 86, 10, "!2:5", 12], [88, 0, 89, 16, "!2:5", 1], [89, 16, 90, 2, "!2:5", 12], [89, 16, 90, 0, "!1:1", 1],
    [89, 0, 90, 0, "!1:2", 0], [96, 0, 98, 6, "!2:5", 12], [103, 0, 104, 0, "!2:6", 1], [104, 0, 105, 0, "!2:5", 1], [106, 0, 108, 0, "!2:6", 12], [106, 0, 107, 0, "!1:2v", 11], [109, 10, 110, 0, "!2:5", 12],
    [113, 0, 113, 7, "!2:5", 12], [113, 7, 114, 0, "!2:5", 1], [113, 10, 114, 0, "!1:2", 11], [115, 0, 116, 0, "!2:5", 1], [115, 10, 116, 0, "!1:2", 11], [141, 0, 144, 0, "!2:5", 1], [143, 0, 145, 0, "!2:5v", 12],
    [144, 0, 145, 0, "!2:5", 12], [145, 0, 147, 0, "!2:5", 1], [151, 0, 155, 4, "!2:5", 1], [156, 0, 157, 2, "!2:5", 12], [157, 0, 158, 0, "!1:2v", 11], [158, 0, 159, 0, "!2:5", 1], [159, 0, 161, 7, "!2:5", 12],
    [162, 0, 166, 0, "!2:5", 1], [193, 0, 194, 10, "!2:5", 1], [194, 10, 196, 0, "!2:5", 12],
  ],
  // The Allemande (pp. 72-73): three voices; the held notes of the broken chords are the band's; where the left hand is written as two lines the lower is the bass.
  "bwv811-2": [
    [0, 0, 24, 0, "!1:1", 0], [0, 0, 24, 0, "!1:2", 1], [0, 0, 24, 0, "!1:3", 11], [0, 0, 24, 0, "!1:4", 11], [0, 0, 24, 0, "!1:5", 1], [0, 0, 24, 0, "!2:2", 1], [0, 0, 24, 0, "!2:3", 12], [0, 0, 24, 0, "!2:5", 2], [0, 0, 24, 0, "!2:6", 2],
    [1, 0, 2, 0, "!2:6", 12], [4, 6, 4, 12, "!2:5", 12], [5, 10, 6, 0, "!2:5", 1], [6, 0, 7, 0, "!2:5", 12], [7, 8, 7, 12, "!2:5", 12], [10, 0, 11, 0, "!2:2", 12], [11, 0, 12, 0, "!2:6", 12], [12, 0, 12, 15, "!2:5", 1],
    [12, 8, 13, 0, "!2:6", 12], [15, 8, 16, 0, "!2:5", 1], [18, 0, 19, 0, "!2:5", 1], [20, 0, 21, 0, "!2:2", 12], [21, 0, 23, 12, "!1:2", 11], [21, 0, 24, 0, "!2:5", 1], [24, 0, 25, 0, "!1:1v", 11],
  ],
  // The Courante (pp. 72-73): two lines, the left hand's in the upper staff for a bar and a half; the notes added at the chords are the band's.
  "bwv811-3": [
    [0, 0, 33, 0, "!1:1", 0], [0, 0, 33, 0, "!1:2", 1], [0, 0, 33, 0, "!1:3", 11], [0, 0, 33, 0, "!1:5", 2], [0, 0, 33, 0, "!2:5", 2],
    [16, 0, 17, 0, "!1:1v", 11], [32, 0, 33, 0, "!1:1v", 11],
  ],
  // The Sarabande (pp. 74-75): four voices, the fifth note of a chord the band's.
  "bwv811-4": [
    [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!1:2", 1], [0, 0, 25, 0, "!1:3", 11], [0, 0, 25, 0, "!2:5", 2], [0, 0, 25, 0, "!2:6", 3],
    [3, 8, 4, 0, "!1:3", 2], [3, 8, 4, 0, "!2:5", 3],
  ],
  // The Double (pp. 74-75): the Sarabande's four voices broken into quavers; the moving notes are the voice, the notes held under them the band's.
  "bwv811-5": [
    [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!1:2", 1], [0, 0, 25, 0, "!1:3", 11], [0, 0, 25, 0, "!1:4", 11], [0, 0, 25, 0, "!1:5", 11], [0, 0, 25, 0, "!1:6", 11], [0, 0, 25, 0, "!2:2", 12], [0, 0, 25, 0, "!2:3", 12], [0, 0, 25, 0, "!2:5", 2], [0, 0, 25, 0, "!2:6", 3], [0, 0, 25, 0, "!2:7", 12], [0, 0, 25, 0, "!2:8", 12],
    [1, 0, 2, 0, "!1:2", 11], [1, 0, 2, 0, "!1:3", 1], [3, 0, 4, 0, "!2:5", 3], [3, 8, 4, 0, "!1:2", 11], [3, 0, 4, 0, "!1:3", 1], [3, 0, 4, 0, "!2:3", 1], [6, 8, 7, 0, "!2:5", 3], [7, 20, 8, 0, "!2:5", 3], [13, 0, 14, 0, "!2:5", 3],
    [16, 0, 16, 16, "!2:5", 3], [16, 0, 17, 0, "!1:2", 11], [16, 0, 17, 0, "!1:4", 1], [17, 0, 18, 0, "!2:5", 3], [17, 0, 18, 0, "!2:2", 2], [20, 16, 21, 0, "!2:5", 3],
  ],
  // Gavotte I (p. 76): two voices in the right hand over the bass.
  "bwv811-6": [
    [0, 0, 33, 0, "!1:1", 0], [0, 0, 33, 0, "!1:2", 1], [0, 0, 33, 0, "!2:5", 2],
  ],
  // The Gigue (pp. 78-79): a fugue in three voices; the middle one passes between the hands.
  "bwv811-8": [
    [0, 0, 57, 0, "!1:1", 0], [0, 0, 57, 0, "!1:2", 1], [0, 0, 57, 0, "!1:3", 11], [0, 0, 57, 0, "!1:4", 11], [0, 0, 57, 0, "!1:5", 1], [0, 0, 57, 0, "!2:2", 1], [0, 0, 57, 0, "!2:3", 12], [0, 0, 57, 0, "!2:5", 2], [0, 0, 57, 0, "!2:6", 2],
    [23, 0, 25, 0, "!2:5", 1], [24, 0, 25, 0, "!1:2", 11], [44, 0, 48, 0, "!2:5", 1], [44, 0, 45, 0, "!1:2", 11], [51, 0, 52, 0, "!1:2", 11], [52, 0, 53, 0, "!1:5", 11],
  ],
  // BWV 812 Allemande (D2126): three voices, read against the print (BG 13.2, p. 89). Fourth parts, chord notes and the held last chords by the band.
  "bwv812-1": [
    [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!1:2", 1], [0, 0, 25, 0, "!1:3", 11], [0, 0, 25, 0, "!1:4", 11], [0, 0, 25, 0, "!2:5", 2], [0, 0, 25, 0, "!2:6", 2],
    [10, 14, 10, 15, "!1:2", 11], [11, 0, 12, 0, "!2:5", 12], [12, 0, 13, 0, "!1:1v", 10], [13, 0, 15, 0, "!2:5", 1], [13, 0, 15, 0, "!1:2", 11], [16, 0, 17, 12, "!2:5", 1], [16, 0, 17, 0, "!1:2", 11], [18, 0, 18, 12, "!2:5", 1],
    [20, 0, 21, 0, "!2:5", 12], [23, 9, 24, 0, "!2:5", 1], [24, 0, 25, 0, "!2:5", 12], [24, 11, 24, 12, "!1:1", 10], [24, 0, 25, 0, "!1:2v", 11],
  ],
  // BWV 812 Courante (D2126): three voices, read against the print (BG 13.2, p. 90); fourth and fifth parts by the band.
  "bwv812-2": [
    [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!1:2", 1], [0, 0, 25, 0, "!1:3", 11], [0, 0, 25, 0, "!1:5", 11], [0, 0, 25, 0, "!2:2", 1], [0, 0, 25, 0, "!2:5", 2], [0, 0, 25, 0, "!2:6", 2], [0, 0, 25, 0, "!2:7", 2],
    [1, 0, 2, 0, "!2:6", 12], [1, 0, 2, 0, "!1:3", 1], [1, 0, 2, 0, "!1:2", 11], [3, 0, 3, 20, "!2:5", 1], [3, 0, 3, 20, "!1:2", 11], [6, 0, 7, 22, "!2:5", 12], [9, 0, 12, 0, "!2:5", 12], [11, 18, 12, 0, "!2:6", 12],
    [12, 18, 13, 8, "!2:5", 12], [17, 0, 17, 16, "!1:2", 11], [17, 0, 17, 16, "!2:5", 1], [19, 0, 20, 6, "!2:5", 1], [20, 16, 21, 0, "!2:5", 1], [24, 0, 25, 0, "!2:5", 12], [24, 10, 24, 12, "!1:1", 10],
  ],
  // BWV 812 Sarabande (D2126): four voices, read against the print (BG 13.2, p. 91): the bass alone in the left hand in bars 9 to 16.
  "bwv812-3": [
    [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!1:2", 1], [0, 0, 25, 0, "!1:3", 2], [0, 0, 25, 0, "!1:5", 2], [0, 0, 25, 0, "!2:3", 2], [0, 0, 25, 0, "!2:5", 2], [0, 0, 25, 0, "!2:6", 3], [0, 0, 25, 0, "!2:7", 13],
    [8, 0, 9, 0, "!1:3", 11], [9, 0, 17, 0, "!2:5", 3], [9, 0, 10, 0, "!1:2v", 11], [12, 0, 13, 0, "!2:3v", 13], [23, 0, 24, 0, "!2:3", 12], [24, 0, 25, 0, "!2:5", 12],
  ],
  // BWV 812 Menuet I (D2126): three voices; the middle one passes from the right hand to the left, as printed.
  "bwv812-4": [
    [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!1:2", 1], [0, 0, 25, 0, "!2:2", 1], [0, 0, 25, 0, "!2:5", 2], [0, 0, 25, 0, "!2:6", 2],
    [24, 0, 25, 0, "!2:5", 12],
  ],
  // BWV 812 Menuet II (D2126): three voices; in bars 18 to 20 the middle one is the left hand's upper part.
  "bwv812-5": [
    [0, 0, 41, 0, "!1:1", 0], [0, 0, 41, 0, "!1:2", 1], [0, 0, 41, 0, "!2:5", 2], [0, 0, 41, 0, "!2:6", 1],
  ],
  // BWV 812 Gigue (D2126): a fugue in three voices; the middle voice opens both halves (bars 1 and 13), as its line runs on in the print.
  "bwv812-6": [
    [0, 0, 29, 0, "!1:1", 0], [0, 0, 29, 0, "!1:2", 1], [0, 0, 29, 0, "!2:2", 1], [0, 0, 29, 0, "!2:5", 2], [0, 0, 29, 0, "!2:6", 2],
    [1, 0, 2, 0, "!1:1", 1], [12, 0, 13, 0, "!2:5", 12], [13, 0, 15, 0, "!1:1", 1], [28, 0, 29, 0, "!2:5", 12],
  ],
  // BWV 813 Allemande (D2129): three voices, read against the print (BG 45.1, p. 94); where the right hand's middle voice rests, the left hand's upper part goes on with it (bars 2, 12, 17). Chord notes by the band.
  "bwv813-1": [
    [0, 0, 19, 0, "!1:1", 0], [0, 0, 19, 0, "!1:2", 1], [0, 0, 19, 0, "!1:3", 11], [0, 0, 19, 0, "!2:5", 12], [0, 0, 19, 0, "!2:6", 2],
    [2, 0, 2, 12, "!2:5", 1], [2, 12, 8, 0, "!2:5", 2], [9, 14, 11, 0, "!2:5", 2], [12, 0, 13, 0, "!2:5", 1], [14, 0, 17, 0, "!2:5", 2], [17, 0, 18, 0, "!2:5", 1],
  ],
  // BWV 813 Sarabande (D2129): three voices, as the print writes them (BG 45.1, p. 96).
  "bwv813-3": [
    [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!2:5", 1], [0, 0, 25, 0, "!2:6", 2],
  ],
  // BWV 814 Sarabande (D2132): three voices, read against the print (BG 45.1, pp. 101-102); the middle voice passes between the hands. Where the print has four, the fourth is the band's.
  "bwv814-3": [
    [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!1:2", 1], [0, 0, 25, 0, "!1:3", 10], [0, 0, 25, 0, "!1:5", 11], [0, 0, 25, 0, "!2:2", 1], [0, 0, 25, 0, "!2:5", 2], [0, 0, 25, 0, "!2:6", 2], [0, 0, 25, 0, "!2:7", 11],
    [8, 0, 11, 0, "!2:5", 1], [12, 0, 13, 0, "!1:1v", 10], [16, 0, 17, 0, "!1:2", 10], [16, 0, 19, 0, "!2:5", 1], [18, 0, 19, 0, "!1:2", 10], [20, 0, 20, 4, "!2:6", 12], [20, 3, 25, 0, "!2:5", 1], [20, 0, 21, 0, "!1:2", 10],
    [24, 0, 25, 0, "!1:2", 10],
  ],
  // BWV 814 Trio (D2132): three voices as the print stems them (p. 103); the middle voice passes from the left hand to the right.
  "bwv814-6": [
    [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!1:2", 1], [0, 0, 25, 0, "!2:2", 1], [0, 0, 25, 0, "!2:5", 2],
  ],
  // BWV 815 Allemande (D2135): three voices, read against the print (BG 45.1, pp. 106-111): in bars 1 to 5 the middle voice is the left hand's upper one, from bar 6 the right hand's lower one. What the broken chords hold beyond three is the band's.
  "bwv815-1": [
    [0, 0, 21, 0, "!1:1", 0], [0, 0, 21, 0, "!1:2", 1], [0, 0, 21, 0, "!1:3", 11], [0, 0, 21, 0, "!1:4", 11], [0, 0, 21, 0, "!2:2", 1], [0, 0, 21, 0, "!2:5", 2], [0, 0, 21, 0, "!2:6", 2], [0, 0, 21, 0, "!2:8", 12],
    [1, 0, 6, 0, "!2:5", 1], [6, 0, 7, 0, "!2:5", 11], [10, 12, 11, 0, "!2:5", 12], [20, 0, 21, 0, "!2:6", 12],
  ],
  // BWV 815 Sarabande (D2135): three voices, read against the print (BG 45.1, pp. 106-111); the middle voice is the right hand's lower one, or the left hand's upper one where the right hand has one. Full chords' other notes are the band's.
  "bwv815-3": [
    [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!1:2", 1], [0, 0, 25, 0, "!1:3", 11], [0, 0, 25, 0, "!2:5", 2], [0, 0, 25, 0, "!2:6", 2], [0, 0, 25, 0, "!2:7", 2],
    [3, 4, 4, 0, "!2:5", 1], [3, 0, 5, 0, "!2:6", 12], [4, 4, 5, 0, "!2:5", 1], [8, 0, 9, 0, "!2:6", 12], [8, 0, 9, 0, "!2:5", 12], [13, 0, 15, 0, "!2:5", 1], [16, 0, 17, 0, "!2:6", 12], [16, 0, 17, 0, "!2:5", 12],
    [17, 0, 18, 0, "!2:5", 1], [18, 0, 19, 0, "!2:6", 12], [19, 0, 20, 0, "!2:6", 1], [24, 0, 25, 0, "!2:6", 12], [24, 0, 25, 0, "!2:5", 12],
  ],
  // BWV 816 Allemande (D2138): three voices, read against the print (BG 45.1, pp. 112-119); the middle voice passes between the hands. What sounds beyond three is the band's.
  "bwv816-1": [
    [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!1:2", 1], [0, 0, 25, 0, "!1:3", 11], [0, 0, 25, 0, "!2:2", 1], [0, 0, 25, 0, "!2:3", 1], [0, 0, 25, 0, "!2:5", 2], [0, 0, 25, 0, "!2:6", 2],
    [8, 0, 9, 0, "!2:5", 1], [11, 0, 12, 0, "!1:2", 10], [11, 0, 12, 0, "!1:3", 1], [12, 0, 13, 0, "!2:5", 12], [13, 0, 14, 0, "!1:2", 10], [14, 0, 14, 13, "!2:5", 1], [17, 5, 18, 0, "!2:5", 1], [17, 0, 18, 0, "!1:2", 11],
    [18, 0, 18, 12, "!2:5", 12], [21, 0, 22, 0, "!2:6", 12], [23, 0, 24, 0, "!1:2", 10], [24, 0, 25, 0, "!2:5", 12],
  ],
  // BWV 816 Sarabande (D2138): three voices, as the print writes them, read against the print (BG 45.1, pp. 112-119): the left hand has two.
  "bwv816-3": [
    [0, 0, 41, 0, "!1:1", 0], [0, 0, 41, 0, "!2:5", 1], [0, 0, 41, 0, "!2:6", 2],
    [21, 0, 22, 0, "!2:5v", 11],
  ],
  // BWV 816 Gavotte (D2138): three voices, as the print writes them, read against the print (BG 45.1, pp. 112-119).
  "bwv816-4": [
    [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!1:2", 1], [0, 0, 25, 0, "!2:5", 2],
    [8, 0, 11, 0, "!1:1v", 10],
  ],
  // BWV 816 Loure (D2138): three voices, read against the print (BG 45.1, pp. 112-119); the middle voice passes to the left hand in bars 10 to 12. Broken and full chords' other notes are the band's.
  "bwv816-6": [
    [0, 0, 17, 0, "!1:1", 0], [0, 0, 17, 0, "!1:2", 1], [0, 0, 17, 0, "!1:3", 11], [0, 0, 17, 0, "!1:4", 11], [0, 0, 17, 0, "!1:5", 11], [0, 0, 17, 0, "!2:2", 1], [0, 0, 17, 0, "!2:5", 2], [0, 0, 17, 0, "!2:6", 2],
    [4, 0, 6, 0, "!1:2v", 11], [7, 0, 8, 0, "!2:6", 12], [8, 0, 9, 0, "!1:2v", 11], [10, 0, 10, 18, "!2:5", 12], [10, 18, 12, 12, "!2:5", 1], [11, 0, 13, 0, "!1:2", 11], [15, 0, 16, 0, "!2:5", 12],
  ],
  // BWV 816 Gigue (D2138): a fugue in three voices, read against the print (BG 45.1, pp. 112-119). In the second half the bass enters first, then the middle voice (bar 27), then the soprano (bar 32).
  "bwv816-7": [
    [0, 0, 57, 0, "!1:1", 0], [0, 0, 57, 0, "!1:2", 1], [0, 0, 57, 0, "!1:3", 11], [0, 0, 57, 0, "!1:4", 11], [0, 0, 57, 0, "!1:5", 1], [0, 0, 57, 0, "!2:1", 1], [0, 0, 57, 0, "!2:2", 1], [0, 0, 57, 0, "!2:5", 2], [0, 0, 57, 0, "!2:6", 2],
    [22, 0, 23, 0, "!2:5", 1], [24, 0, 25, 0, "!2:6", 12], [24, 9, 25, 0, "!1:2", 11], [27, 0, 32, 0, "!1:1", 1], [32, 0, 34, 0, "!2:5", 1], [34, 0, 35, 0, "!2:6", 12], [56, 0, 57, 0, "!2:6", 12],
  ],
  // BWV 817 Courante (D2141): two lines, read against the print (BG 45.1, pp. 120-127); the left hand plays on the upper staff in bars 1 to 4, 7 to 10, 17 and 18. The held notes of broken chords are the band's.
  "bwv817-2": [
    [0, 0, 33, 0, "!1:1", 0], [0, 0, 33, 0, "!1:2", 0], [0, 0, 33, 0, "!1:5", 1], [0, 0, 33, 0, "!2:2", 1], [0, 0, 33, 0, "!2:5", 1],
    [10, 0, 12, 0, "!1:2", 10], [11, 0, 11, 5, "!2:5", 11], [16, 0, 17, 0, "!1:2", 10], [18, 0, 18, 1, "!1:2", 10], [32, 0, 33, 0, "!1:2", 10],
  ],
  // BWV 817 Sarabande (D2141): four voices, read against the print (BG 45.1, pp. 120-127); the tenor is in the left hand, then the right, and is silent in bars 15 and 17 to 20. Full chords' other notes are the band's.
  "bwv817-3": [
    [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!1:2", 1], [0, 0, 25, 0, "!1:3", 2], [0, 0, 25, 0, "!1:5", 2], [0, 0, 25, 0, "!2:2", 2], [0, 0, 25, 0, "!2:5", 2], [0, 0, 25, 0, "!2:6", 3],
    [1, 0, 2, 0, "!2:5v", 12], [1, 4, 2, 0, "!2:5", 12], [2, 0, 3, 0, "!1:1v", 10], [3, 0, 4, 0, "!2:5v", 12], [8, 0, 9, 0, "!1:3", 11], [9, 0, 11, 0, "!1:2v", 11], [12, 0, 13, 0, "!1:2v", 11], [13, 0, 23, 0, "!2:5", 3],
    [16, 0, 17, 0, "!1:2v", 2], [18, 0, 19, 0, "!1:1v", 10], [21, 0, 23, 0, "!1:2v", 2], [24, 0, 25, 0, "!1:1v", 1], [24, 0, 25, 0, "!1:2", 12],
  ],
  // BWV 817 Gavotte (D2141): three voices, as the print writes them, read against the print (BG 45.1, pp. 120-127).
  "bwv817-4": [
    [0, 0, 21, 0, "!1:1", 0], [0, 0, 21, 0, "!1:2", 1], [0, 0, 21, 0, "!2:5", 2],
  ],
  // BWV 817 Menuet (D2141): three voices, as the print writes them, read against the print (BG 45.1, pp. 120-127); the middle one sounds in ten bars of 24.
  "bwv817-6": [
    [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!1:2", 1], [0, 0, 25, 0, "!2:5", 2],
  ],
  // BWV 825 Sarabande (D2144): a melody over a bass, read against the print (BG 3, pp. 46-55); the chords' other notes and the inner line of a few bars are the band's.
  "bwv825-4": [
    [0, 0, 29, 0, "!1:1", 0], [0, 0, 29, 0, "!1:2", 10], [0, 0, 29, 0, "!1:3", 10], [0, 0, 29, 0, "!1:4", 10], [0, 0, 29, 0, "!2:2", 11], [0, 0, 29, 0, "!2:5", 1], [0, 0, 29, 0, "!2:6", 11],
    [1, 0, 3, 0, "!1:2v", 10], [1, 0, 3, 0, "!2:5", 11], [1, 0, 3, 0, "!2:5v", 1], [4, 0, 5, 0, "!2:2v", 11], [5, 0, 7, 8, "!2:5", 11], [5, 0, 9, 0, "!2:5v", 1], [8, 0, 9, 0, "!2:5", 11], [8, 0, 9, 0, "!1:2v", 10],
    [12, 0, 13, 0, "!1:1v", 10], [13, 0, 15, 0, "!2:5", 11], [13, 0, 15, 0, "!2:5v", 1], [16, 0, 17, 0, "!1:2v", 10], [16, 4, 19, 4, "!2:5", 11], [16, 0, 21, 0, "!2:5v", 1], [19, 8, 20, 0, "!2:5", 11], [20, 0, 21, 0, "!1:2v", 10],
    [20, 4, 21, 0, "!2:5", 11], [21, 0, 22, 0, "!1:1v", 10], [28, 0, 29, 0, "!1:1v", 10],
  ],
  // BWV 825 Menuet II (D2144): four voices, as the print stems them, read against the print (BG 3, pp. 46-55).
  "bwv825-6": [
    [0, 0, 17, 0, "!1:1", 0], [0, 0, 17, 0, "!1:2", 1], [0, 0, 17, 0, "!2:5", 2], [0, 0, 17, 0, "!2:6", 3],
    [16, 0, 17, 0, "!2:6v", 13],
  ],
  // BWV 825 Giga (D2144): two lines, read against the print (BG 3, pp. 46-55): one hand leaps over the other, from the treble to the bass and back; the other plays the triplets in between.
  "bwv825-7": [
    [0, 0, 49, 0, "!1:1", 0], [0, 0, 49, 0, "!2:1", 0], [0, 0, 49, 0, "!1:5", 1], [0, 0, 49, 0, "!2:5", 1],
  ],
  // BWV 826 Sinfonia (D2147): a melody over a bass, then a fugue in two parts, read against the print (BG 3, pp. 56-69); the chords of the opening and of the last bars are the band's but for their outer notes.
  "bwv826-1": [
    [0, 0, 92, 0, "!1:1", 0], [0, 0, 92, 0, "!1:2", 10], [0, 0, 92, 0, "!1:3", 10], [0, 0, 92, 0, "!1:5", 1], [0, 0, 92, 0, "!2:5", 1], [0, 0, 92, 0, "!2:6", 11], [0, 0, 92, 0, "!2:7", 11],
    [1, 0, 5, 0, "!2:6", 1], [1, 0, 8, 0, "!2:5", 11], [1, 0, 5, 0, "!2:5v", 11], [1, 0, 3, 0, "!1:2v", 10], [4, 0, 5, 0, "!1:2v", 10], [5, 0, 7, 0, "!2:7", 1], [5, 13, 6, 4, "!2:6", 1], [6, 7, 6, 9.5, "!1:2", 0],
    [6, 0, 7, 0, "!1:1v", 10], [7, 0, 8, 0, "!2:6", 1], [7, 0, 8, 0, "!2:5v", 11], [7, 0, 8, 0, "!1:3v", 10], [28, 0, 29, 0, "!2:6", 1], [28, 0, 29, 0, "!2:5", 11], [28, 0, 29, 0, "!2:5v", 11], [29, 13, 31, 0, "!2:5", 11],
    [30, 0, 31, 0, "!2:6", 1], [30, 0, 31, 0, "!2:5v", 11], [59, 0, 60, 0, "!1:2", 1], [90, 0, 92, 0, "!1:2v", 10],
  ],
  // BWV 826 Allemande (D2147): a voice in each hand, read against the print (BG 3, pp. 56-69); the second line of the right hand in a few bars is the band's.
  "bwv826-2": [
    [0, 0, 34, 0, "!1:1", 0], [0, 0, 34, 0, "!1:2", 10], [0, 0, 34, 0, "!1:3", 10], [0, 0, 34, 0, "!1:6", 10], [0, 0, 34, 0, "!2:5", 1], [0, 0, 34, 0, "!2:6", 11],
    [15, 0, 16, 0, "!2:5v", 11], [32, 0, 33, 0, "!1:2v", 10], [32, 0, 33, 0, "!2:5v", 11],
  ],
  // BWV 826 Courante (D2147): four voices, as the print stems them, read against the print (BG 3, pp. 56-69).
  "bwv826-3": [
    [0, 0, 26, 0, "!1:1", 0], [0, 0, 26, 0, "!1:2", 1], [0, 0, 26, 0, "!1:3", 11], [0, 0, 26, 0, "!1:5", 1], [0, 0, 26, 0, "!2:2", 2], [0, 0, 26, 0, "!2:5", 3], [0, 0, 26, 0, "!2:6", 3], [0, 0, 26, 0, "!2:7", 2],
    [1, 0, 2, 0, "!2:5", 2], [5, 0, 6, 12, "!2:5", 2], [7, 0, 8, 0, "!1:2v", 11], [7, 0, 8, 5, "!2:5", 2], [9, 0, 11, 4, "!2:5", 2], [11, 0, 12, 0, "!1:1v", 10], [11, 16, 13, 0, "!2:5", 2], [12, 0, 13, 0, "!2:7", 3],
    [12, 0, 13, 0, "!2:6", 12], [12, 0, 13, 0, "!1:2v", 11], [13, 0, 14, 0, "!2:6", 2], [14, 0, 15, 0, "!1:1v", 10], [14, 0, 15, 0, "!2:2", 3], [15, 0, 16, 0, "!2:6", 2], [21, 0, 25, 0, "!2:5", 2], [24, 0, 25, 0, "!2:7", 12],
    [24, 0, 25, 0, "!1:2v", 11],
  ],
  // BWV 826 Sarabande (D2147): a voice in each hand, read against the print (BG 3, pp. 56-69); the chords' lower notes are the band's.
  "bwv826-4": [
    [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!1:2", 10], [0, 0, 25, 0, "!2:5", 1],
    [7, 0, 9, 0, "!1:1v", 10], [24, 0, 25, 0, "!1:1v", 10],
  ],
  // BWV 826 Rondeaux (D2147): a voice in each hand, read against the print (BG 3, pp. 56-69), also where a hand plays on the other's staff.
  "bwv826-5": [
    [0, 0, 113, 0, "!1:1", 0], [0, 0, 113, 0, "!2:1", 0], [0, 0, 113, 0, "!1:2", 10], [0, 0, 113, 0, "!1:5", 1], [0, 0, 113, 0, "!2:5", 1],
    [111, 0, 113, 0, "!2:1v", 10],
  ],
  // BWV 826 Capriccio (D2147): three voices, as the print stems them, read against the print (BG 3, pp. 56-69); the middle one moves between the hands.
  "bwv826-6": [
    [0, 0, 97, 0, "!1:1", 0], [0, 0, 97, 0, "!1:2", 1], [0, 0, 97, 0, "!1:5", 1], [0, 0, 97, 0, "!2:2", 1], [0, 0, 97, 0, "!2:5", 2], [0, 0, 97, 0, "!2:6", 2],
    [1, 0, 5, 0, "!2:5", 1], [28, 0, 35, 0, "!2:5", 1], [54, 0, 55, 0, "!1:2", 11], [55, 0, 56, 0, "!1:5", 11], [94, 0, 97, 0, "!1:1v", 10], [96, 0, 97, 0, "!2:5v", 12],
  ],
  // BWV 827 Fantasia (D2150): two voices, read against the print (BG 3, pp. 70-81).
  "bwv827-1": [
    [0, 0, 121, 0, "!1:1", 0], [0, 0, 121, 0, "!2:5", 1],
  ],
  // BWV 827 Allemande (D2150): three voices, read against the print (BG 3, pp. 70-81); the upper notes of the left hand, where it has two lines, are the band's.
  "bwv827-2": [
    [0, 0, 18, 0, "!1:1", 0], [0, 0, 18, 0, "!1:2", 1], [0, 0, 18, 0, "!1:3", 11], [0, 0, 18, 0, "!1:4", 11], [0, 0, 18, 0, "!2:2", 12], [0, 0, 18, 0, "!2:5", 2], [0, 0, 18, 0, "!2:6", 2], [0, 0, 18, 0, "!2:7", 2],
    [3, 12, 3, 14, "!2:5", 12], [4, 0, 4, 4, "!2:5", 12], [4, 2, 4, 6, "!2:6", 12], [4, 6, 6, 0, "!2:5", 12], [7, 0, 7, 12, "!2:5", 12], [8, 4, 8, 13, "!2:5", 12], [9, 0, 9, 8, "!2:5", 12], [9, 0, 10, 0, "!1:3", 0],
    [9, 10, 9, 12.5, "!1:1", 10], [10, 0, 10, 8, "!2:5", 12], [10, 8, 10, 10.5, "!2:6", 12], [10, 10, 10, 12.5, "!1:1", 10], [11, 0, 12, 0, "!1:3", 1], [11, 0, 11, 4.5, "!1:2", 11], [11, 4.5, 11, 13.5, "!1:2", 0],
    [11, 0, 11, 10, "!1:1", 1], [11, 10, 11, 12.5, "!1:1", 11], [12, 4, 12, 12, "!2:5", 12], [13, 0, 13, 13.5, "!2:5", 12], [14, 0, 15, 0, "!2:6", 12], [14, 8.5, 14, 10, "!2:5", 12], [14, 12, 15, 14, "!2:5", 12],
    [15, 0, 16, 0, "!2:5v", 12], [16, 0, 17, 0, "!2:5", 12], [16, 0, 16, 4, "!2:6", 12],
  ],
  // BWV 827 Corrente (D2150): two voices, read against the print (BG 3, pp. 70-81); the chords at the closes are the band's but for their outer notes.
  "bwv827-3": [
    [0, 0, 58, 0, "!1:1", 0], [0, 0, 58, 0, "!1:2", 10], [0, 0, 58, 0, "!1:3", 10], [0, 0, 58, 0, "!2:5", 1], [0, 0, 58, 0, "!2:6", 11],
  ],
  // BWV 827 Sarabande (D2150): three voices, read against the print (BG 3, pp. 70-81).
  "bwv827-4": [
    [0, 0, 30, 0, "!1:1", 0], [0, 0, 30, 0, "!1:2", 1], [0, 0, 30, 0, "!1:5", 11], [0, 0, 30, 0, "!2:2", 1], [0, 0, 30, 0, "!2:5", 2], [0, 0, 30, 0, "!2:6", 12],
    [3, 0, 4, 0, "!1:1v", 10],
  ],
  // BWV 827 Burlesca (D2150): a voice in each hand, read against the print (BG 3, pp. 70-81); the second line that a hand has in some bars is the band's.
  "bwv827-5": [
    [0, 0, 41, 0, "!1:1", 0], [0, 0, 41, 0, "!1:2", 10], [0, 0, 41, 0, "!1:5", 1], [0, 0, 41, 0, "!2:2", 11], [0, 0, 41, 0, "!2:5", 1], [0, 0, 41, 0, "!2:6", 11],
    [1, 0, 2, 0, "!2:5v", 11], [5, 3, 5, 4, "!1:1", 10], [5, 0, 7, 0, "!1:1v", 10], [6, 3, 6, 4, "!1:1", 10], [12, 0, 13, 0, "!1:5", 11], [19, 0, 20, 0, "!1:5", 11], [22, 3, 22, 4, "!1:1", 10], [22, 0, 23, 0, "!1:1v", 10],
    [38, 0, 38, 2, "!2:2", 1],
  ],
  // BWV 827 Scherzo (D2150): a voice in each hand, read against the print (BG 3, pp. 70-81).
  "bwv827-6": [
    [0, 0, 34, 0, "!1:1", 0], [0, 0, 34, 0, "!2:5", 1],
    [0, 0, 4, 0, "!2:5v", 11], [12, 0, 17, 0, "!2:5v", 11], [28, 0, 31, 0, "!2:5v", 11],
  ],
  // BWV 827 Gigue (D2150): three voices, read against the print (BG 3, pp. 70-81); the left hand brings in the middle voice in the first half, the bass in the second.
  "bwv827-7": [
    [0, 0, 52, 0, "!1:1", 0], [0, 0, 52, 0, "!1:2", 1], [0, 0, 52, 0, "!1:5", 2], [0, 0, 52, 0, "!2:1", 1], [0, 0, 52, 0, "!2:2", 1], [0, 0, 52, 0, "!2:5", 2],
    [2, 0, 5, 0, "!2:5", 1], [4, 0, 7, 0, "!1:5", 1], [6, 0, 7, 0, "!2:5", 1], [26, 0, 29, 0, "!1:1", 1], [46, 0, 47, 0, "!1:5", 1],
  ],
  // BWV 828 Ouverture (D2153): three voices, read against the print (BG 3, pp. 82-101); what fills the chords is the band's.
  "bwv828-1": [
    [0, 0, 113, 0, "!1:1", 0], [0, 0, 113, 0, "!1:2", 1], [0, 0, 113, 0, "!1:3", 11], [0, 0, 113, 0, "!1:5", 1], [0, 0, 113, 0, "!1:6", 11], [0, 0, 113, 0, "!2:2", 1], [0, 0, 113, 0, "!2:5", 2], [0, 0, 113, 0, "!2:6", 2], [0, 0, 113, 0, "!1:1m", 10], [0, 0, 113, 0, "!1:2m", 11], [0, 0, 113, 0, "!2:5m", 12],
    [1, 0, 1, 4.5, "!2:5", 12], [1, 0, 2, 0, "!2:5v", 2], [3, 0, 4, 0, "!1:3", 1], [8, 0, 9, 0, "!1:3v", 1], [10, 0, 10, 12, "!1:2", 0], [10, 0, 11, 0, "!1:2v", 1], [15, 0, 17, 0, "!1:5", 2], [17, 4, 19, 0, "!2:5", 12],
    [24, 0, 25, 0, "!1:2", 11], [33, 0, 34, 0, "!2:5", 1], [33, 0, 34, 0, "!2:5v", 12], [33, 0, 34, 0, "!1:1v", 10], [34, 0, 34, 6, "!2:5", 12], [34, 0, 36, 0, "!2:5v", 2], [35, 0, 35, 6, "!2:5", 12], [37, 0, 38, 0, "!2:6", 12],
    [38, 0, 40, 0, "!2:5", 12], [38, 0, 39, 0, "!2:2v", 11], [41, 0, 44, 4, "!2:5", 1], [44, 6, 44, 10, "!2:5", 1], [44, 12, 44, 16, "!2:5", 1], [45, 0, 46, 0, "!2:5", 1], [47, 0, 48, 0, "!1:5", 11], [62, 0, 63, 0, "!2:6", 12],
    [62, 12, 63, 0, "!1:2", 11], [62, 0, 63, 0, "!1:2v", 1], [66, 0, 67, 0, "!2:6", 12], [66, 12, 67, 0, "!1:2", 11], [66, 0, 67, 0, "!1:2v", 1], [68, 0, 69, 0, "!1:1v", 10], [69, 0, 69, 6, "!2:5", 12], [72, 12, 73, 6, "!2:5", 1],
    [73, 12, 75, 4, "!2:5", 1], [73, 0, 77, 0, "!2:5v", 12], [75, 12, 78, 6, "!2:5", 1], [78, 0, 79, 0, "!2:6", 12], [87, 12, 91, 0, "!2:5", 1], [91, 0, 92, 0, "!1:5", 11], [91, 0, 92, 0, "!1:5v", 11], [92, 0, 94, 0, "!1:2", 11],
    [92, 0, 94, 0, "!1:2v", 1], [97, 0, 100, 0, "!2:5", 1], [98, 0, 100, 0, "!2:5v", 12], [111, 12, 112, 0, "!1:2", 11], [111, 0, 112, 0, "!1:2v", 1], [112, 0, 113, 0, "!2:5", 12], [112, 0, 113, 0, "!2:5v", 2],
    [112, 0, 113, 0, "!1:1v", 10],
  ],
  // BWV 828 Allemande (D2153): three voices, read against the print (BG 3, pp. 82-101); the lower staff has two of them where it has two lines.
  "bwv828-2": [
    [0, 0, 58, 0, "!1:1", 0], [0, 0, 58, 0, "!1:2", 1], [0, 0, 58, 0, "!1:5", 1], [0, 0, 58, 0, "!2:2", 1], [0, 0, 58, 0, "!2:5", 2], [0, 0, 58, 0, "!2:6", 2], [0, 0, 58, 0, "!2:7", 12], [0, 0, 58, 0, "!1:1m", 10],
    [1, 0, 2, 0, "!1:1v", 10], [1, 0, 4, 0, "!2:5", 1], [2, 0, 3, 0, "!1:2", 11], [5, 0, 6, 0, "!1:2", 11], [5, 0, 5, 12, "!2:5", 1], [6, 0, 7, 12, "!2:5", 1], [8, 0, 24, 0, "!2:5", 1], [14, 0, 15, 0, "!2:2", 11],
    [16, 0, 17, 0, "!2:2", 11], [17, 0, 18, 0, "!1:2", 11], [20, 0, 21, 0, "!1:1v", 10], [25, 0, 27, 0, "!1:1v", 10], [25, 0, 37, 0, "!2:5", 1], [30, 2, 30, 10, "!2:6", 1], [33, 0, 34, 0, "!2:2", 11], [40, 4, 41, 0, "!1:2", 11],
    [40, 0, 40, 8, "!2:5", 1], [42, 6, 43, 0, "!1:2", 11], [42, 0, 50, 0, "!2:5", 1], [54, 0, 56, 0, "!2:5", 1], [55, 0, 56, 0, "!1:5", 11], [56, 0, 56, 2, "!2:5", 12], [56, 2, 57, 0, "!2:6", 12],
  ],
  // BWV 828 Courante (D2153): three voices, read against the print (BG 3, pp. 82-101).
  "bwv828-3": [
    [0, 0, 41, 0, "!1:1", 0], [0, 0, 41, 0, "!1:2", 1], [0, 0, 41, 0, "!1:3", 11], [0, 0, 41, 0, "!1:5", 1], [0, 0, 41, 0, "!2:2", 1], [0, 0, 41, 0, "!2:5", 2], [0, 0, 41, 0, "!2:6", 2], [0, 0, 41, 0, "!2:7", 12], [0, 0, 41, 0, "!1:1m", 10], [0, 0, 41, 0, "!1:2m", 11],
    [1, 0, 3, 0, "!1:1v", 10], [1, 0, 1, 12, "!2:5", 1], [2, 0, 2, 6, "!2:5", 12], [2, 0, 3, 0, "!2:5v", 2], [4, 0, 6, 0, "!2:5", 1], [10, 22, 11, 0, "!2:5", 12], [11, 0, 12, 4, "!2:5", 1], [11, 0, 12, 0, "!1:2", 11],
    [12, 4, 12, 12, "!2:5", 12], [12, 12, 13, 4, "!2:5", 1], [13, 4, 13, 12, "!2:5", 12], [13, 12, 17, 12, "!2:5", 1], [16, 0, 17, 0, "!1:2", 11], [16, 0, 17, 0, "!1:2v", 11], [17, 0, 18, 0, "!1:1v", 10], [18, 0, 19, 0, "!1:2", 11],
    [20, 0, 21, 0, "!1:2", 11], [25, 0, 25, 6, "!2:5", 12], [34, 0, 35, 0, "!2:2", 11], [34, 22, 35, 0, "!2:5", 12], [35, 0, 36, 4, "!2:5", 1], [35, 0, 36, 0, "!1:2", 11], [36, 4, 36, 12, "!2:5", 12], [36, 12, 37, 4, "!2:5", 1],
    [37, 4, 37, 12, "!2:5", 12], [37, 12, 39, 0, "!2:5", 1], [39, 4, 39, 16, "!2:5", 12], [39, 0, 41, 0, "!2:5v", 2], [39, 20, 41, 0, "!2:5", 12], [40, 0, 41, 0, "!1:2", 11], [40, 8, 41, 0, "!2:6", 12],
  ],
  // BWV 828 Aria (D2153): a voice in each hand, read against the print (BG 3, pp. 82-101); the notes that fill the chords are the band's.
  "bwv828-4": [
    [0, 0, 53, 0, "!1:1", 0], [0, 0, 53, 0, "!1:2", 10], [0, 0, 53, 0, "!1:5", 1], [0, 0, 53, 0, "!2:2", 11], [0, 0, 53, 0, "!2:5", 1], [0, 0, 53, 0, "!2:6", 11], [0, 0, 53, 0, "!1:1m", 10], [0, 0, 53, 0, "!2:5m", 11],
    [1, 0, 3, 0, "!2:5v", 11], [3, 0, 4, 0, "!2:5", 11], [3, 0, 4, 0, "!2:6", 1], [4, 0, 7, 0, "!2:5v", 11], [7, 0, 8, 0, "!1:2v", 10], [8, 0, 9, 0, "!2:5v", 11], [17, 0, 19, 0, "!2:5v", 11], [41, 0, 43, 0, "!1:5v", 11],
    [43, 0, 46, 0, "!2:5v", 11], [51, 0, 52, 0, "!1:2v", 10], [52, 0, 53, 0, "!1:1v", 10],
  ],
  // BWV 828 Sarabande (D2153): a voice in each hand, read against the print (BG 3, pp. 82-101).
  "bwv828-5": [
    [0, 0, 39, 0, "!1:1", 0], [0, 0, 39, 0, "!1:2", 10], [0, 0, 39, 0, "!1:3", 10], [0, 0, 39, 0, "!1:5", 1], [0, 0, 39, 0, "!2:5", 1], [0, 0, 39, 0, "!2:6", 11],
    [1, 0, 2, 0, "!2:5v", 11], [12, 0, 13, 0, "!1:2v", 10], [12, 0, 13, 0, "!1:1v", 10], [13, 0, 14, 0, "!2:5v", 11], [29, 0, 30, 0, "!2:5v", 11],
  ],
  // BWV 828 Menuet (D2153): three voices, read against the print (BG 3, pp. 82-101).
  "bwv828-6": [
    [0, 0, 29, 0, "!1:1", 0], [0, 0, 29, 0, "!1:2", 1], [0, 0, 29, 0, "!2:2", 1], [0, 0, 29, 0, "!2:5", 2], [0, 0, 29, 0, "!2:6", 2], [0, 0, 29, 0, "!2:5m", 12], [0, 0, 29, 0, "!2:6m", 12],
    [1, 0, 7, 0, "!2:5", 1], [3, 0, 4, 0, "!2:6", 12], [3, 0, 4, 0, "!2:6v", 2], [7, 0, 7, 2.667, "!2:5", 12], [7, 2.667, 7, 4, "!2:5", 1], [7, 4, 7, 6.667, "!2:5", 12], [7, 6.667, 7, 8, "!2:5", 1], [7, 8, 7, 10.667, "!2:5", 12],
    [7, 10.667, 9, 0, "!2:5", 1], [13, 0, 20, 0, "!2:5", 1], [13, 0, 14, 0, "!2:5v", 12], [15, 0, 19, 0, "!2:5v", 12], [18, 8, 19, 0, "!2:6", 12], [18, 0, 19, 0, "!2:6v", 2], [22, 0, 23, 0, "!1:1v", 10], [25, 4, 25, 8, "!2:5", 12],
    [25, 0, 26, 0, "!2:5v", 2], [26, 0, 27, 0, "!1:1v", 10], [27, 0, 29, 0, "!2:5", 1], [27, 0, 28, 0, "!2:5v", 12], [27, 8, 28, 0, "!2:6", 12], [27, 0, 28, 0, "!2:6v", 2],
  ],
  // BWV 828 Gigue (D2153): three voices, read against the print (BG 3, pp. 82-101). The second brings in the answer in the left hand (bar 7) and the third follows in the bass (bar 16); after the double bar they come in from the bass up.
  "bwv828-7": [
    [0, 0, 97, 0, "!1:1", 0], [0, 0, 97, 0, "!1:2", 1], [0, 0, 97, 0, "!1:3", 11], [0, 0, 97, 0, "!1:5", 1], [0, 0, 97, 0, "!2:1", 0], [0, 0, 97, 0, "!2:2", 1], [0, 0, 97, 0, "!2:5", 2], [0, 0, 97, 0, "!2:6", 12],
    [7, 0, 16, 0, "!2:5", 1], [16, 0, 17, 0, "!1:1v", 10], [29, 0, 31, 0, "!1:2v", 11], [31, 3, 32, 0, "!2:5", 12], [31, 0, 33, 0, "!2:5v", 2], [32, 0, 33, 0, "!1:1", 10], [32, 0, 34, 0, "!1:2", 0], [32, 3, 33, 0, "!2:5", 12],
    [41, 0, 45, 0, "!1:1", 10], [41, 0, 41, 3, "!1:2", 0], [42, 0, 42, 3, "!1:2", 0], [43, 0, 43, 3, "!1:2", 0], [44, 0, 44, 3, "!1:2", 0], [55, 0, 65, 0, "!1:1", 1], [64, 0, 65, 0, "!1:2", 0], [89, 0, 93, 0, "!1:1", 10],
    [89, 0, 93, 0, "!1:2", 0], [89, 0, 93, 0, "!1:3", 1],
  ],
  // BWV 829 Allemande (D2156): a voice for each hand, read against the print (BG 3, pp. 102-115); the held and filling notes are the band's.
  "bwv829-2": [
    [0, 0, 29, 0, "!1:1", 0], [0, 0, 29, 0, "!1:2", 10], [0, 0, 29, 0, "!1:5", 10], [0, 0, 29, 0, "!2:2", 11], [0, 0, 29, 0, "!2:5", 1], [0, 0, 29, 0, "!2:6", 1], [0, 0, 29, 0, "!1:1m", 10],
    [1, 0, 2, 0, "!1:1v", 10], [1, 0, 2, 0, "!2:5v", 11], [6, 0, 7, 0, "!2:5v", 11], [10, 0, 11, 0, "!1:5", 1], [11, 0, 13, 11, "!2:5", 11], [12, 0, 13, 0, "!1:5v", 10], [12, 0, 13, 0, "!2:5v", 11], [13, 0, 14, 0, "!1:1v", 10],
    [20, 0, 21, 0, "!1:1v", 10], [28, 0, 29, 0, "!1:2v", 10],
  ],
  // BWV 829 Sarabande (D2156): three voices, read against the print (BG 3, pp. 102-115).
  "bwv829-4": [
    [0, 0, 41, 0, "!1:1", 0], [0, 0, 41, 0, "!1:2", 1], [0, 0, 41, 0, "!2:2", 1], [0, 0, 41, 0, "!2:5", 2],
    [32, 0, 35, 0, "!1:2v", 11], [38, 0, 40, 0, "!1:1v", 10], [39, 0, 41, 0, "!1:2v", 11], [40, 0, 41, 0, "!2:5", 12], [40, 0, 41, 0, "!2:5v", 2],
  ],
  // BWV 829 Passepied (D2156): three voices, read against the print (BG 3, pp. 102-115); the middle one rests in bars 21-24 and 33-40.
  "bwv829-6": [
    [0, 0, 49, 0, "!1:1", 0], [0, 0, 49, 0, "!1:2", 1], [0, 0, 49, 0, "!2:2", 1], [0, 0, 49, 0, "!2:5", 2],
  ],
  // BWV 829 Gigue (D2156): three voices, read against the print (BG 3, pp. 102-115). The second voice opens alone and the third comes in at the end of bar 6; after the double bar the lowest begins, then the middle (end of bar 34) and the highest (end of bar 37), with the middle one passing between the staves.
  "bwv829-7": [
    [0, 0, 65, 0, "!1:1", 0], [0, 0, 65, 0, "!1:2", 1], [0, 0, 65, 0, "!1:5", 1], [0, 0, 65, 0, "!2:1", 1], [0, 0, 65, 0, "!2:2", 1], [0, 0, 65, 0, "!2:5", 2],
    [0, 0, 2, 0, "!1:1", 1], [34, 0, 35, 0, "!1:1", 1], [42, 0, 44, 0, "!2:5", 1], [64, 2, 65, 0, "!2:5", 12], [64, 0, 65, 0, "!2:5v", 2],
  ],
  // BWV 829 Praeambulum (D2156): a voice for each hand, read against the print (BG 3, pp. 102-115); each hand keeps its running notes (bars 39-41, 94).
  "bwv829-1": [
    [0, 0, 96, 0, "!1:1", 0], [0, 0, 96, 0, "!1:2", 0], [0, 0, 96, 0, "!2:1", 1], [0, 0, 96, 0, "!2:2", 1], [0, 0, 96, 0, "!2:5", 1], [0, 0, 96, 0, "!2:6", 1], [0, 0, 96, 0, "!1:1m", 10], [0, 0, 96, 0, "!2:5m", 11],
    [1, 0, 3, 0, "!1:1v", 10], [4, 0, 5, 0, "!1:1v", 10], [4, 0, 5, 0, "!2:5v", 11], [17, 0, 19, 0, "!1:1v", 10], [20, 0, 21, 0, "!1:1v", 10], [20, 0, 21, 0, "!2:5v", 11], [33, 0, 38, 0, "!1:1v", 10], [37, 0, 39, 0, "!2:5v", 11],
    [39, 0, 39, 8, "!2:5", 11], [41, 0, 42, 0, "!2:5v", 11], [41, 0, 42, 0, "!1:2", 10], [42, 0, 43, 0, "!1:1v", 10], [44, 0, 45, 0, "!1:1v", 10], [44, 0, 45, 0, "!2:5v", 11], [65, 0, 67, 0, "!1:1v", 10], [68, 0, 69, 0, "!1:1v", 10],
    [68, 0, 69, 0, "!2:5v", 11], [74, 0, 80, 0, "!2:5v", 11], [86, 0, 87, 0, "!1:1v", 10], [94, 4, 96, 0, "!2:5", 11],
  ],
  // BWV 829 Tempo di Minuetto (D2156): a voice for each hand, read against the print (BG 3, pp. 102-115); the broken line stays with the right hand wherever the print lays it, and the left comes in where the print gives the bass its own notes.
  "bwv829-5": [
    [0, 0, 53, 0, "!1:1", 0], [0, 0, 53, 0, "!1:5", 0], [0, 0, 53, 0, "!1:2", 10], [0, 0, 53, 0, "!2:1", 0], [0, 0, 53, 0, "!2:5", 1], [0, 0, 53, 0, "!2:6", 1],
    [4, 8, 5, 0, "!1:5", 10], [11, 0, 13, 0, "!1:1v", 10], [13, 0, 14, 0, "!2:5", 0], [16, 0, 17, 0, "!1:5", 10], [17, 0, 18, 0, "!2:5", 0], [19, 10, 21, 0, "!1:5", 10], [31, 0, 33, 0, "!1:1v", 10], [33, 0, 34, 0, "!2:5", 0],
    [44, 0, 45, 0, "!1:5", 1], [47, 0, 51, 0, "!2:5", 0], [51, 0, 53, 0, "!1:1v", 10],
  ],
  // BWV 830 Toccata (D2159): three voices, read against the print (BG 3, pp. 116-136). The fugue opens in the lowest voice (bar 27), the middle one answers (end of bar 29), the highest comes in in bar 34; in the free opening and close the runs stay with the highest voice where the hands share them, and the filling notes of the chords are the band's.
  "bwv830-1": [
    [0, 0, 109, 0, "!1:1", 0], [0, 0, 109, 0, "!1:2", 1], [0, 0, 109, 0, "!1:3", 10], [0, 0, 109, 0, "!1:4", 10], [0, 0, 109, 0, "!1:5", 1], [0, 0, 109, 0, "!2:1", 0], [0, 0, 109, 0, "!2:2", 1], [0, 0, 109, 0, "!2:5", 2], [0, 0, 109, 0, "!2:6", 2], [0, 0, 109, 0, "!2:7", 2], [0, 0, 109, 0, "!1:1m", 10], [0, 0, 109, 0, "!1:2m", 10], [0, 0, 109, 0, "!2:5m", 12],
    [1, 8, 2, 0, "!2:5", 12], [1, 0, 2, 0, "!2:5v", 2], [1, 0, 2, 0, "!1:2", 10], [1, 0, 2, 0, "!1:2v", 10], [2, 0, 3, 0, "!1:1v", 10], [5, 8, 6, 0, "!2:5", 12], [5, 0, 7, 0, "!2:5v", 2], [5, 0, 7, 0, "!1:2", 10],
    [5, 0, 7, 0, "!1:2v", 10], [6, 8, 7, 0, "!2:5", 12], [8, 0, 9, 0, "!1:1v", 10], [8, 0, 9, 0, "!1:2", 10], [8, 0, 9, 0, "!1:2v", 10], [8, 8, 9, 0, "!2:5", 12], [13, 0, 15, 0, "!1:1v", 10], [13, 8, 14, 0, "!2:5", 12],
    [13, 0, 15, 0, "!2:5v", 2], [14, 8, 15, 0, "!2:5", 12], [17, 8, 18, 0, "!2:5", 12], [17, 0, 19, 0, "!2:5v", 2], [17, 0, 19, 0, "!1:2", 10], [17, 0, 19, 0, "!1:2v", 10], [18, 8, 19, 0, "!2:5", 12], [20, 0, 21, 0, "!1:5", 10],
    [20, 0, 21, 0, "!1:1v", 10], [20, 0, 21, 0, "!1:2", 10], [20, 0, 21, 0, "!1:2v", 10], [25, 8, 27, 0, "!2:5", 12], [25, 0, 27, 0, "!1:2", 10], [25, 0, 26, 0, "!1:2v", 10], [26, 8, 27, 0, "!2:6", 12], [29, 0, 34, 0, "!1:1", 1],
    [41, 0, 42, 0, "!1:2", 10], [69, 0, 70, 0, "!2:6", 12], [72, 0, 73, 0, "!1:5", 2], [78, 0, 78, 14, "!1:5", 2], [89, 8, 90, 0, "!2:5", 12], [89, 0, 90, 0, "!2:5v", 2], [89, 0, 90, 0, "!1:2", 10], [89, 0, 90, 0, "!1:2v", 10],
    [90, 8, 91, 0, "!2:5", 12], [90, 0, 91, 0, "!1:1v", 10], [93, 8, 94, 0, "!2:5", 12], [93, 0, 95, 0, "!2:5v", 2], [93, 0, 95, 0, "!1:2", 10], [94, 0, 95, 0, "!1:1v", 10], [94, 8, 95, 0, "!2:5", 12], [97, 0, 99, 0, "!1:1v", 10],
    [97, 0, 99, 0, "!1:2", 10], [97, 8, 98, 0, "!2:5", 12], [97, 0, 99, 0, "!2:5v", 2], [97, 0, 98, 0, "!1:2v", 10], [98, 8, 99, 0, "!2:5", 12], [101, 8, 103, 0, "!2:5", 12], [101, 0, 103, 0, "!2:5v", 2], [101, 0, 103, 0, "!1:2", 10],
    [101, 0, 103, 0, "!1:2v", 10], [102, 0, 103, 0, "!1:1v", 10], [104, 0, 105, 0, "!1:1v", 10], [104, 0, 105, 0, "!1:2", 10], [104, 8, 105, 0, "!2:5", 12], [104, 0, 105, 0, "!2:5v", 12], [108, 0, 109, 0, "!1:5", 10],
    [108, 4, 109, 0, "!2:5", 12], [108, 0, 109, 0, "!1:2", 10], [108, 0, 109, 0, "!1:1v", 10], [108, 0, 109, 0, "!1:2v", 10],
  ],
  // BWV 830 Allemanda (D2159): a voice for each hand, read against the print (BG 3, pp. 116-136); the held and filling notes are the band's.
  "bwv830-2": [
    [0, 0, 21, 0, "!1:1", 0], [0, 0, 21, 0, "!1:2", 10], [0, 0, 21, 0, "!2:2", 11], [0, 0, 21, 0, "!2:5", 1], [0, 0, 21, 0, "!2:6", 11], [0, 0, 21, 0, "!1:1m", 10], [0, 0, 21, 0, "!2:5m", 11],
    [1, 0, 5, 0, "!1:1v", 10], [2, 8, 2, 10.5, "!2:5", 11], [2, 0, 5, 0, "!2:5v", 1], [3, 0, 3, 2.5, "!2:5", 11], [3, 8, 3, 10.5, "!2:5", 11], [4, 0, 4, 6.5, "!2:5", 11], [9, 0, 10, 0, "!1:1v", 10],
  ],
  // BWV 830 Corrente (D2159): a voice for each hand, read against the print (BG 3, pp. 116-136).
  "bwv830-3": [
    [0, 0, 117, 0, "!1:1", 0], [0, 0, 117, 0, "!1:5", 10], [0, 0, 117, 0, "!2:5", 1], [0, 0, 117, 0, "!1:1m", 10],
    [53, 0, 55, 0, "!1:1v", 10], [54, 0, 55, 0, "!2:5", 11], [54, 0, 55, 0, "!2:5v", 1], [115, 0, 117, 0, "!1:1v", 10],
  ],
  // BWV 830 Air (D2159): a voice for each hand, read against the print (BG 3, pp. 116-136); the held notes of bars 12-16 are the band's.
  "bwv830-4": [
    [0, 0, 33, 0, "!1:1", 0], [0, 0, 33, 0, "!1:2", 10], [0, 0, 33, 0, "!2:5", 1], [0, 0, 33, 0, "!2:5m", 11],
    [0, 0, 2, 8, "!2:5", 11], [0, 0, 3, 0, "!2:5v", 1], [11, 0, 12, 0, "!1:1v", 10], [14, 0, 15, 0, "!1:2v", 10], [16, 0, 17, 0, "!1:2v", 10],
  ],
  // BWV 830 Tempo di Gavotta (D2159): a voice for each hand, read against the print (BG 3, pp. 116-136).
  "bwv830-6": [
    [0, 0, 33, 0, "!1:1", 0], [0, 0, 33, 0, "!1:5", 10], [0, 0, 33, 0, "!2:5", 1],
  ],
  // BWV 830 Sarabande (D2159): a voice for each hand, read against the print (BG 3, pp. 116-136); each hand keeps its moving line (the falling figure of bars 13-14 passes from the right to the left), and the chords under and over it are the band's.
  "bwv830-5": [
    [0, 0, 37, 0, "!1:1", 0], [0, 0, 37, 0, "!1:2", 10], [0, 0, 37, 0, "!1:3", 10], [0, 0, 37, 0, "!1:4", 10], [0, 0, 37, 0, "!1:5", 10], [0, 0, 37, 0, "!2:2", 11], [0, 0, 37, 0, "!2:3", 11], [0, 0, 37, 0, "!2:5", 1], [0, 0, 37, 0, "!2:6", 1], [0, 0, 37, 0, "!2:7", 11], [0, 0, 37, 0, "!2:8", 11], [0, 0, 37, 0, "!1:1m", 10], [0, 0, 37, 0, "!1:2m", 10], [0, 0, 37, 0, "!2:5m", 11], [0, 0, 37, 0, "!2:6m", 11],
    [0, 0, 2, 0, "!1:2v", 10], [0, 0, 6, 0, "!2:5", 11], [1, 0, 2, 0, "!2:5v", 11], [3, 0, 4, 0, "!2:5v", 11], [4, 0, 5, 0, "!1:2v", 10], [5, 0, 6, 0, "!1:1v", 10], [6, 0, 7, 0, "!1:2v", 10], [7, 0, 8, 0, "!1:1v", 10],
    [7, 0, 8, 7, "!2:5", 11], [8, 0, 11, 0, "!1:2v", 10], [8, 0, 9, 0, "!2:5v", 1], [10, 0, 14, 0, "!2:5", 11], [10, 0, 11, 0, "!2:5v", 11], [12, 0, 12, 8, "!2:6", 11], [12, 0, 13, 0, "!2:6v", 1], [12, 0, 14, 0, "!1:2v", 10],
    [12, 0, 13, 0, "!2:5v", 11], [13, 9, 14, 0, "!1:2", 0], [14, 0, 15, 0, "!1:5", 0], [15, 0, 17, 0, "!2:5", 11], [16, 0, 17, 0, "!1:2v", 10], [17, 0, 18, 0, "!1:1v", 10], [17, 10, 19, 0, "!2:5", 11], [18, 0, 19, 0, "!1:2v", 10],
    [18, 0, 19, 0, "!2:5v", 11], [19, 0, 20, 0, "!1:1v", 10], [19, 10, 24, 0, "!2:5", 11], [24, 0, 25, 0, "!1:2v", 10], [24, 8, 24, 11, "!2:6", 11], [24, 0, 25, 0, "!2:6v", 1], [24, 8, 25, 0, "!2:5", 11], [26, 0, 27, 0, "!1:2v", 10],
    [26, 0, 29, 0, "!2:5", 11], [26, 0, 28, 0, "!2:5v", 1], [27, 0, 28, 0, "!2:6", 11], [28, 0, 29, 0, "!2:5v", 11], [30, 11, 33, 0, "!2:5", 11], [33, 0, 34, 0, "!2:6", 11], [34, 0, 35, 0, "!2:5", 11], [36, 0, 37, 0, "!2:5", 11],
    [36, 0, 37, 0, "!2:5v", 1],
  ],
  // BWV 830 Gigue (D2159): three voices, read against the print (BG 3, pp. 116-136). The middle one opens alone; after the double bar it brings the answer (bars 27-30) before the highest returns in bar 31.
  "bwv830-7": [
    [0, 0, 53, 0, "!1:1", 0], [0, 0, 53, 0, "!1:2", 1], [0, 0, 53, 0, "!1:5", 1], [0, 0, 53, 0, "!2:1", 1], [0, 0, 53, 0, "!2:2", 1], [0, 0, 53, 0, "!2:5", 2], [0, 0, 53, 0, "!1:1m", 10],
    [21, 0, 22, 0, "!1:1v", 10], [27, 0, 31, 0, "!1:1", 1], [47, 18, 48, 0, "!1:2", 11], [48, 18, 49, 0, "!1:2", 11], [51, 0, 53, 0, "!1:1v", 10],
  ],
  // BWV 831 Ouverture (D2162): three voices, read against the print (BG 3, pp. 154-170). The middle one has long rests and is the game's; where the left hand holds a bass note under moving ones, the slow parts give the bass its lowest notes, the fast part its moving line.
  "bwv831-1": [
    [0, 0, 164, 0, "!1:1", 0], [0, 0, 164, 0, "!1:2", 1], [0, 0, 164, 0, "!1:5", 10], [0, 0, 164, 0, "!1:6", 1], [0, 0, 164, 0, "!2:1", 2], [0, 0, 164, 0, "!2:2", 1], [0, 0, 164, 0, "!2:5", 2], [0, 0, 164, 0, "!2:6", 2], [0, 0, 164, 0, "!2:8", 12], [0, 0, 164, 0, "!1:1m", 10], [0, 0, 164, 0, "!1:2m", 11], [0, 0, 164, 0, "!2:5m", 12],
    [1, 0, 1, 8, "!2:5", 12], [1, 0, 2, 0, "!2:5v", 2], [2, 0, 4, 0, "!1:2v", 11], [5, 0, 7, 0, "!2:5", 12], [6, 0, 7, 0, "!1:2v", 11], [7, 0, 8, 0, "!1:1v", 10], [9, 0, 14, 0, "!2:5", 12], [12, 0, 13, 0, "!1:2v", 11],
    [14, 0, 16, 0, "!1:2v", 11], [17, 0, 19, 0, "!2:5", 12], [18, 0, 19, 0, "!2:5v", 12], [19, 12, 20, 0, "!2:6", 12], [28, 0, 32, 0, "!2:6", 12], [43, 0, 45, 0, "!2:6", 12], [44, 0, 45, 0, "!1:1v", 10], [46, 0, 47, 0, "!2:5", 12],
    [47, 0, 48, 0, "!1:1v", 10], [49, 0, 49, 6, "!2:2", 2], [49, 6, 50, 0, "!2:2", 12], [50, 6, 51, 0, "!2:5", 12], [50, 0, 51, 0, "!2:5v", 2], [52, 0, 54, 0, "!2:2", 2], [55, 0, 57, 0, "!2:2", 12], [63, 0, 65, 0, "!2:2v", 1],
    [65, 0, 67, 0, "!2:6", 12], [66, 0, 67, 0, "!1:1v", 10], [73, 0, 75, 0, "!2:6", 12], [77, 0, 78, 0, "!1:1v", 10], [79, 0, 79, 6, "!2:2", 2], [79, 6, 79, 8, "!2:2", 12], [79, 8, 80, 0, "!2:2", 2], [80, 0, 80, 2, "!2:2", 12],
    [80, 2, 80, 6, "!2:2", 2], [80, 6, 80, 9, "!2:2", 12], [80, 9, 81, 0, "!2:2", 2], [85, 0, 87, 0, "!2:6", 12], [91, 0, 92, 0, "!2:2", 2], [93, 0, 95, 0, "!2:2", 2], [95, 0, 96, 0, "!1:5", 1], [114, 0, 114, 6, "!2:2", 2],
    [114, 6, 116, 0, "!2:2", 12], [120, 0, 122, 0, "!2:1", 0], [123, 0, 129, 0, "!2:6", 12], [126, 0, 127, 0, "!1:1v", 10], [131, 0, 132, 0, "!2:6", 12], [133, 0, 134, 0, "!2:6", 12], [140, 0, 142, 0, "!2:6", 12],
    [141, 0, 142, 0, "!1:1v", 10], [143, 8, 145, 0, "!2:5", 12], [144, 0, 145, 0, "!2:5v", 2], [144, 0, 146, 0, "!1:1v", 10], [148, 0, 150, 0, "!1:1v", 10], [148, 0, 149, 0, "!1:2v", 11], [149, 4, 152, 0, "!2:5", 12],
    [151, 0, 152, 0, "!1:1v", 10], [152, 0, 154, 0, "!1:2v", 11], [153, 0, 154, 0, "!2:5", 12], [159, 0, 160, 0, "!1:2v", 11], [159, 0, 160, 0, "!2:5", 12], [161, 0, 162, 0, "!1:1v", 10], [163, 0, 164, 0, "!2:5", 12],
    [163, 0, 164, 0, "!2:5v", 2], [163, 0, 164, 0, "!1:1v", 10],
  ],
  // BWV 831 Courante (D2162): a voice for each hand, read against the print (BG 3, pp. 154-170).
  "bwv831-2": [
    [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!1:2", 10], [0, 0, 25, 0, "!2:5", 1], [0, 0, 25, 0, "!2:6", 1], [0, 0, 25, 0, "!2:7", 11], [0, 0, 25, 0, "!1:1m", 10],
    [1, 0, 2, 0, "!1:1v", 10], [3, 0, 4, 4, "!2:5", 11], [4, 0, 5, 0, "!2:5v", 1], [5, 0, 7, 0, "!1:1v", 10], [8, 16, 8, 22, "!2:5", 11], [8, 0, 9, 0, "!2:5v", 1], [9, 0, 12, 0, "!1:1v", 10], [11, 0, 12, 0, "!2:6", 11],
    [12, 0, 13, 0, "!2:5", 11], [12, 0, 13, 0, "!2:5v", 11], [13, 0, 14, 0, "!1:1v", 10], [14, 0, 14, 12, "!2:5", 11], [14, 16, 15, 16, "!2:5", 11], [14, 0, 16, 0, "!2:5v", 1], [15, 20, 16, 16, "!2:5", 11], [15, 0, 16, 0, "!1:1v", 10],
    [17, 0, 19, 0, "!1:2v", 10], [22, 0, 24, 0, "!1:1v", 10], [24, 0, 25, 0, "!2:6", 11], [24, 0, 25, 0, "!1:2v", 10],
  ],
  // BWV 831 Gavotte I (D2162): a voice for each hand, read against the print (BG 3, pp. 154-170).
  "bwv831-3": [
    [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!1:2", 10], [0, 0, 25, 0, "!2:5", 1], [0, 0, 25, 0, "!2:6", 1], [0, 0, 25, 0, "!2:7", 11],
    [0, 0, 2, 0, "!1:1v", 10], [3, 0, 4, 0, "!2:6", 11], [4, 0, 6, 0, "!1:1v", 10], [6, 0, 7, 4, "!2:6", 11], [7, 0, 8, 8, "!2:5", 11], [7, 0, 8, 0, "!2:6v", 1], [8, 0, 10, 0, "!2:5v", 1], [9, 12, 10, 0, "!2:5", 11],
    [10, 0, 11, 0, "!1:1v", 10], [11, 0, 12, 4, "!2:5", 11], [12, 8, 13, 0, "!2:6", 11], [12, 12, 13, 4, "!2:5", 11], [14, 0, 16, 0, "!1:1v", 10], [14, 0, 15, 4, "!2:5", 11], [15, 0, 16, 0, "!2:5v", 1], [16, 8, 18, 0, "!2:5", 11],
    [18, 0, 21, 0, "!2:6", 11], [19, 12, 20, 4, "!2:5", 11], [19, 0, 22, 0, "!2:5v", 1], [21, 0, 21, 4, "!2:5", 11], [21, 12, 22, 0, "!2:5", 11], [24, 0, 25, 0, "!1:1v", 10],
  ],
  // BWV 831 Gavotte II (D2162): a voice for each hand, read against the print (BG 3, pp. 154-170).
  "bwv831-4": [
    [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!2:5", 1],
  ],
  // BWV 831 Passepied I (D2162): a voice for each hand, read against the print (BG 3, pp. 154-170).
  "bwv831-5": [
    [0, 0, 33, 0, "!1:1", 0], [0, 0, 33, 0, "!1:2", 10], [0, 0, 33, 0, "!2:5", 1], [0, 0, 33, 0, "!2:6", 1], [0, 0, 33, 0, "!2:7", 11], [0, 0, 33, 0, "!1:1m", 10], [0, 0, 33, 0, "!2:5m", 11],
    [0, 0, 1, 0, "!1:1v", 10], [0, 0, 2, 2, "!2:5", 11], [0, 0, 4, 0, "!2:5v", 1], [3, 0, 3, 2, "!2:5", 11], [3, 4, 4, 0, "!2:5", 11], [4, 0, 5, 0, "!1:1v", 10], [5, 0, 8, 4, "!2:5", 11], [8, 0, 9, 0, "!1:1v", 10],
    [8, 0, 10, 0, "!2:5v", 1], [9, 0, 9, 2, "!2:5", 11], [10, 0, 11, 0, "!2:5", 11], [11, 4, 12, 0, "!2:5", 11], [11, 0, 12, 0, "!2:5v", 1], [16, 0, 17, 0, "!2:6", 11], [19, 0, 20, 1, "!2:5", 11], [19, 0, 21, 0, "!2:5v", 1],
    [21, 0, 22, 0, "!2:6", 11], [22, 0, 26, 2, "!2:5", 11], [26, 0, 27, 0, "!2:5v", 1], [27, 0, 28, 0, "!2:5", 11], [27, 0, 27, 2, "!2:6", 11], [27, 0, 28, 0, "!2:6v", 1], [28, 0, 29, 0, "!1:1v", 10], [29, 0, 31, 0, "!2:5", 11],
    [32, 0, 33, 0, "!2:5", 11], [32, 0, 33, 0, "!2:5v", 1],
  ],
  // BWV 831 Passepied II (D2162): a voice for each hand, read against the print (BG 3, pp. 154-170).
  "bwv831-6": [
    [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!1:2", 10], [0, 0, 25, 0, "!2:5", 1], [0, 0, 25, 0, "!2:6", 1],
    [1, 0, 2, 0, "!2:6", 11], [2, 0, 5, 0, "!2:5", 11], [5, 0, 6, 0, "!2:6", 11], [6, 0, 7, 2, "!2:5", 11], [7, 0, 9, 0, "!2:5v", 1], [8, 0, 8, 4, "!2:5", 11], [9, 0, 10, 0, "!2:6", 11], [10, 0, 11, 0, "!2:5", 11],
    [11, 0, 12, 0, "!2:6", 11], [12, 0, 14, 0, "!2:5", 11], [17, 0, 18, 0, "!2:6", 11], [18, 0, 25, 0, "!2:5", 11],
  ],
  // BWV 831 Bourrée I (D2162): a voice for each hand, read against the print (BG 3, pp. 154-170).
  "bwv831-8": [
    [0, 0, 25, 0, "!1:1", 0], [0, 0, 25, 0, "!2:5", 1],
  ],
  // BWV 831 Bourrée II (D2162): a voice for each hand, read against the print (BG 3, pp. 154-170).
  "bwv831-9": [
    [0, 0, 29, 0, "!1:1", 0], [0, 0, 29, 0, "!1:2", 10], [0, 0, 29, 0, "!2:5", 1], [0, 0, 29, 0, "!2:6", 1],
  ],
  // BWV 831 Gigue (D2162): a voice for each hand, read against the print (BG 3, pp. 154-170).
  "bwv831-10": [
    [0, 0, 49, 0, "!1:1", 0], [0, 0, 49, 0, "!1:2", 10], [0, 0, 49, 0, "!2:5", 1],
    [42, 0, 43, 0, "!1:1v", 10], [46, 0, 47, 0, "!1:1v", 10],
  ],
  // BWV 831 Echo (D2162): a voice for each hand, read against the print (BG 3, pp. 154-170); in bars 45-48 the right hand's line is the moving one under the held D.
  "bwv831-11": [
    [0, 0, 73, 0, "!1:1", 0], [0, 0, 73, 0, "!1:2", 10], [0, 0, 73, 0, "!2:5", 1], [0, 0, 73, 0, "!2:6", 1], [0, 0, 73, 0, "!1:1m", 10], [0, 0, 73, 0, "!1:2m", 10], [0, 0, 73, 0, "!2:5m", 11],
    [1, 0, 2, 0, "!2:5", 11], [2, 0, 3, 0, "!1:2v", 10], [4, 0, 5, 0, "!2:6", 11], [4, 4, 4, 6, "!2:5", 11], [4, 0, 10, 0, "!2:5v", 1], [4, 0, 5, 0, "!1:2v", 10], [5, 0, 5, 6, "!2:5", 11], [6, 0, 6, 2, "!2:5", 11],
    [6, 0, 7, 0, "!1:1v", 10], [7, 0, 7, 6, "!2:5", 11], [8, 0, 8, 2, "!2:5", 11], [8, 4, 8, 6, "!2:5", 11], [8, 0, 9, 0, "!1:1v", 10], [9, 0, 9, 2, "!2:5", 11], [9, 4, 9, 6, "!2:5", 11], [13, 0, 13, 2, "!2:5", 11],
    [14, 0, 15, 0, "!1:1v", 10], [20, 6, 26, 2, "!2:5", 11], [20, 0, 21, 0, "!2:5v", 11], [21, 0, 22, 0, "!2:5v", 1], [22, 0, 23, 0, "!2:5v", 11], [22, 0, 23, 0, "!1:2v", 10], [24, 0, 27, 0, "!2:5v", 1], [24, 0, 25, 0, "!1:2v", 10],
    [29, 0, 30, 0, "!1:1v", 10], [29, 6, 31, 2, "!2:5", 11], [29, 0, 32, 0, "!2:5v", 1], [33, 0, 35, 0, "!1:1v", 10], [33, 0, 34, 0, "!1:2v", 10], [36, 0, 37, 0, "!1:2v", 10], [37, 0, 38, 0, "!2:6", 11], [38, 0, 38, 6, "!2:5", 11],
    [38, 0, 39, 0, "!2:5v", 1], [38, 0, 39, 0, "!1:2v", 10], [40, 0, 41, 6, "!2:5", 11], [40, 0, 41, 0, "!2:5v", 1], [40, 0, 41, 0, "!1:1v", 10], [42, 0, 42, 2, "!2:5", 11], [42, 4, 43, 0, "!2:5", 11], [45, 0, 49, 0, "!1:2", 0],
    [45, 0, 46, 0, "!1:2v", 0], [45, 0, 46, 0, "!1:1", 10], [52, 0, 53, 0, "!2:6", 11], [52, 6, 58, 0, "!2:5", 11], [52, 0, 58, 0, "!2:5v", 1], [54, 0, 55, 0, "!1:2v", 10], [56, 0, 57, 0, "!1:2v", 10], [58, 0, 59, 0, "!1:2v", 10],
    [60, 0, 61, 0, "!1:2v", 10], [62, 0, 63, 0, "!2:5", 11], [62, 0, 63, 0, "!2:5v", 1], [63, 0, 64, 0, "!2:6", 11], [64, 0, 65, 5, "!2:5", 11], [65, 0, 66, 0, "!2:5v", 1], [69, 6, 71, 2, "!2:5", 11], [69, 0, 72, 0, "!2:5v", 1],
  ],
  // BWV 831 Sarabande (D2162): four voices, read against the print (BG 3, pp. 154-170).
  "bwv831-7": [
    [0, 0, 29, 0, "!1:1", 0], [0, 0, 29, 0, "!1:2", 1], [0, 0, 29, 0, "!2:5", 2], [0, 0, 29, 0, "!2:6", 3], [0, 0, 29, 0, "!2:8", 13], [0, 0, 29, 0, "!2:5m", 12],
    [12, 0, 13, 0, "!2:5v", 3], [12, 0, 13, 0, "!1:1v", 10], [14, 0, 16, 0, "!2:5v", 3], [15, 0, 15, 4, "!2:5", 3], [15, 8, 16, 0, "!2:5", 3], [26, 10, 27, 4, "!2:6", 13], [26, 0, 28, 0, "!2:6v", 3], [28, 0, 29, 0, "!2:5v", 3],
  ],
};
/** The line read for a note at `place` sixteenths into its bar, or undefined where nothing was read. */
export const readLine = (rows: VoiceRow[], bar: number, place: number, layer: string): number | undefined =>
  [...rows].reverse().find(([b0, p0, b1, p1, l]) => (l === "*" || l === layer) && (bar > b0 || (bar === b0 && place >= p0)) && (bar < b1 || (bar === b1 && place < p1)))?.[5];

const W_BAND = 30, W_OUTER = 45, W_CROSS = 10, W_RECENT = 4, W_UNISON = 3, W_LAYER = 1.5, W_CHAIN = 9, BEAM = 300;

type Line = { p: number; e: number; l: string };
type Node = { cost: number; lines: Line[]; prev: Node | null; put: [XNote, number][]; chain: Map<XNote, number> };

/** The lines of one movement's notes (onsets running on through the whole movement): N lines, -1 never; 10 + v a chord tone band-only. */
export function assign(notes: XNote[], N: number, barTicks: number, hand: (n: XNote) => number = () => 0): Map<XNote, number> {
  const out = new Map<XNote, number>();
  const midi = (n: XNote) => parsePitch(n[2]).midi;
  const sortedP = notes.map(midi).sort((a, b) => a - b);
  const HOME = Array.from({ length: N }, (_, v) => sortedP[Math.floor(((N - v - 0.5) / N) * (sortedP.length - 1))]);
  // A second notehead of the same pitch at the same onset (the file's doubled notes): kept, as a band-only note of its twin's line below.
  // The twin kept in the lines is the one that continues a layer's line (the other layer's lone notehead is then the twin).
  const endsAt = new Set(notes.map((n) => `${n[3]}:${n[4]}@${n[0] + n[1]}`));
  const seen = new Map<string, XNote>();
  const twins = new Map<XNote, XNote>();
  const score = (n: XNote) => (endsAt.has(`${n[3]}:${n[4]}@${n[0]}`) ? 2 : 0) + (notes.some((o) => o !== n && o[3] === n[3] && o[4] === n[4] && o[0] === n[0] + n[1]) ? 1 : 0);
  for (const n of [...notes].sort((p, q) => q[1] - p[1] || score(q) - score(p) || VOICE_MAP_ORDER(p, q))) {
    const k = `${n[0]}:${midi(n)}`;
    if (seen.has(k)) twins.set(n, seen.get(k)!);
    else seen.set(k, n);
  }
  const live = notes.filter((n) => !twins.has(n));
  const onsets = [...new Set(live.map((n) => n[0]))].sort((a, b) => a - b);
  const at = new Map<number, XNote[]>();
  for (const n of live) (at.get(n[0]) ?? at.set(n[0], []).get(n[0])!).push(n);
  const layer = (n: XNote) => `${n[3]}:${n[4]}`;
  const pred = new Map<XNote, XNote>();
  const byLayerEnd = new Map<string, XNote[]>();
  const byLayerOn = new Map<string, XNote[]>();
  for (const n of live) {
    const a = `${layer(n)}@${n[0] + n[1]}`, b = `${layer(n)}@${n[0]}`;
    (byLayerEnd.get(a) ?? byLayerEnd.set(a, []).get(a)!).push(n);
    (byLayerOn.get(b) ?? byLayerOn.set(b, []).get(b)!).push(n);
  }
  for (const n of live) {
    const before = byLayerEnd.get(`${layer(n)}@${n[0]}`) ?? [];
    const with_ = byLayerOn.get(`${layer(n)}@${n[0]}`) ?? [];
    if (before.length === 1 && with_.length === 1) pred.set(n, before[0]);
  }
  const preds = new Set(pred.values());
  let beam: Node[] = [{ cost: 0, lines: HOME.map(() => ({ p: -1, e: 0, l: "" })), prev: null, put: [], chain: new Map() }];
  // The notes sounding at each onset, for the outer-voice test: a sweep over the sorted onsets.
  const byOn = [...live].sort((a, b) => a[0] - b[0]);
  for (const t of onsets) {
    const fresh = at.get(t)!.sort((p, q) => midi(q) - midi(p));
    const sounding = byOn.filter((n) => n[0] <= t && n[0] + n[1] > t).map(midi);
    const top = Math.max(...sounding), bottom = Math.min(...sounding);
    const next = new Map<string, Node>();
    for (const s of beam) {
      const free = s.lines.map((ln, v) => (ln.e <= t ? v : -1)).filter((v) => v >= 0);
      const pick: number[] = new Array(fresh.length).fill(-1);
      const used = new Set<number>();
      const rec = (i: number) => {
        if (i < fresh.length) {
          pick[i] = -1;
          rec(i + 1);
          for (const v of free) {
            if (used.has(v)) continue;
            used.add(v);
            pick[i] = v;
            rec(i + 1);
            used.delete(v);
          }
          pick[i] = -1;
          return;
        }
        let cost = s.cost;
        const lines = s.lines.slice();
        const pitchAt: number[] = s.lines.map((ln) => (ln.e > t ? ln.p : -1));
        fresh.forEach((n, j) => {
          const m = midi(n);
          const v = pick[j];
          if (v < 0) {
            cost += W_BAND + (m === top || m === bottom ? W_OUTER : 0);
            return;
          }
          const ln = s.lines[v];
          const from = ln.p < 0 ? HOME[v] : ln.p;
          const leap = Math.abs(m - from);
          const rest = ln.p < 0 ? 0 : t - ln.e;
          cost += (leap + Math.max(0, leap - 7)) * (rest >= barTicks ? 0.3 : rest >= barTicks / 2 ? 0.6 : 1);
          if (ln.l && ln.l !== layer(n)) cost += W_LAYER;
          const pr = pred.get(n);
          if (pr && s.chain.get(pr) !== v) cost += W_CHAIN;
          lines[v] = { p: m, e: n[0] + n[1], l: layer(n) };
          pitchAt[v] = m;
        });
        for (let a = 0; a < N; a++)
          for (let b = a + 1; b < N; b++) {
            if (pitchAt[a] < 0 || pitchAt[b] < 0) continue;
            if (pitchAt[a] < pitchAt[b]) cost += W_CROSS;
            else if (pitchAt[a] === pitchAt[b]) cost += W_UNISON;
          }
        const recent = s.lines.map((ln) => (ln.p >= 0 && ln.e <= t && t - ln.e < barTicks / 2 ? ln.p : -1));
        fresh.forEach((n, j) => {
          const v = pick[j];
          if (v < 0) return;
          const m = midi(n);
          for (let w = 0; w < N; w++) {
            if (w === v || recent[w] < 0 || pitchAt[w] >= 0) continue;
            if ((w < v && m > recent[w]) || (w > v && m < recent[w])) cost += W_RECENT;
          }
        });
        const key = lines.map((ln) => `${ln.p}.${ln.e}`).join(",");
        const old = next.get(key);
        if (!old || old.cost > cost) {
          const chain = new Map([...s.chain].filter(([n]) => n[0] + n[1] > t));
          fresh.forEach((n, j) => preds.has(n) && chain.set(n, pick[j]));
          next.set(key, { cost, lines, prev: s, put: fresh.map((n, j) => [n, pick[j]] as [XNote, number]), chain });
        }
      };
      rec(0);
    }
    beam = [...next.values()].sort((a, b) => a.cost - b.cost).slice(0, BEAM);
  }
  for (let s: Node | null = beam[0]; s; s = s.prev) for (const [n, v] of s.put) out.set(n, v);
  // A chord tone no line takes: the band-only note of the nearest line among those sounding with it.
  const lineNotes = live.filter((n) => out.get(n)! >= 0);
  for (const n of live.filter((n) => out.get(n)! < 0)) {
    const m = midi(n);
    const near = lineNotes
      .filter((o) => o[0] < n[0] + n[1] && o[0] + o[1] > n[0])
      .sort((p, q) => Math.abs(midi(p) - m) - Math.abs(midi(q) - m) || Math.abs(p[0] - n[0]) - Math.abs(q[0] - n[0]) || midi(q) - midi(p))[0];
    out.set(n, BAND + (near ? out.get(near)! : 1 - 1));
  }
  // An exact twin (the same onset, length and pitch) written twice in one hand is left out as D1129's -1, as the two-hand build already merges it; one in the other hand (which the two-hand build sounds twice), or of another length, is its twin's line's band-only note.
  for (const [n, tw] of twins) out.set(n, n[1] === tw[1] && hand(n) === hand(tw) ? -1 : BAND + (out.get(tw)! >= BAND ? out.get(tw)! - BAND : out.get(tw)!));
  return out;
}

type Built = { voices: readonly (readonly (readonly number[])[])[]; bandVoices?: readonly { notes: readonly (readonly number[])[] }[] };
/** Every note of a built piece, the band-only ones too, as a sorted multiset key. */
const key = (f: Built) => [...f.voices.flat(), ...(f.bandVoices ?? []).flatMap((b) => b.notes)].map((n) => `${n[0]}:${n[1]}:${n[2]}`).sort().join("|");

if (import.meta.url === `file://${process.argv[1]}`) {
  const only = process.argv.slice(2);
  const ids = Object.keys(SPLIT).filter((i) => !only.length || only.includes(i));
  for (const id of ids) {
    const row = JSON.parse(readFileSync(new URL("./suite-specs.json", import.meta.url), "utf8")).find((r: { id: string }) => r.id === id);
    const s = { ...SPECS.find((x) => x.id === id)!, xmlVoiceMap: undefined, xmlVoices: row.voices as string[], voiceNames: row.voiceNames as string[] }; // the two-hand baseline, whatever the config now says
    const cfg = SPLIT[id];
    // An entries table (D1835) names the lines the split makes: the two-hand baseline is built without it.
    const table = AOF_TABLE.get(id);
    AOF_TABLE.delete(id);
    const plain = { ...s, firstEndings: undefined };
    const readBars = (spec: typeof s) => {
      VOICE_PROBE.on = true;
      VOICE_PROBE.rows.length = 0;
      const before = build({ ...spec }).f as Built;
      const rows = VOICE_PROBE.rows.filter((r) => r.id === id).slice();
      VOICE_PROBE.on = false;
      // The notes of every range, onsets shifted onto the movement's own ticks, each tied to its original.
      const shifted: XNote[] = [];
      const orig = new Map<XNote, XNote>();
      const barOf = new Map<XNote, number>();
      for (const r of rows)
        for (const n of r.notes) {
          const c = [n[0] + r.shift, Math.min(n[1], r.end - n[0] - r.shift), ...n.slice(2)] as XNote; // a note running past its range's end is cut there, as the build cuts it
          shifted.push(c);
          orig.set(c, n);
          barOf.set(n, r.bar(n));
        }
      const barTicks = (before as unknown as { barTicks: number }).barTicks;
      const mixed = (s as { meters?: unknown[] }).meters ? (before as unknown as { bars: { n: number; on: number }[] }).bars : undefined;
      const handOf = (n: XNote) => s.xmlVoices!.findIndex((v) => v.split("|").some((l) => l.split("@")[0] === `${n[3]}:${n[4]}`));
      const voice = assign(shifted, cfg.n, barTicks, handOf);
      if (VOICES_READ[id])
        for (const [n, v] of voice) {
          if (v < 0) continue;
          const b = barOf.get(orig.get(n)!)!, P = row.P as number;
          const own0 = mixed?.find((q) => q.n === b)?.on; // D2153: a movement in two metres has bars of two lengths
          const start = own0 ?? (P ? (b ? P + (b - 1) * barTicks : 0) : (b - 1) * barTicks);
          const at = (n[0] - start) / 480;
          const forced = VOICES_READ[id].filter((r) => r[4].startsWith("!"));
          // "!1:1v" (D2117): the lower note where two of one layer start together, as in a chord written on one stem.
          const lower = shifted.some((o) => o[0] === n[0] && o[3] === n[3] && o[4] === n[4] && parsePitch(o[2]).midi > parsePitch(n[2]).midi);
          // "!2:5m" (D2153): a note inside a chord of three or more on one stem, neither its top nor its foot.
          const inner = lower && shifted.some((o) => o[0] === n[0] && o[3] === n[3] && o[4] === n[4] && parsePitch(o[2]).midi < parsePitch(n[2]).midi);
          const own = (inner ? readLine(forced, b, at, `!${n[3]}:${n[4]}m`) : undefined) ?? (lower ? readLine(forced, b, at, `!${n[3]}:${n[4]}v`) : undefined) ?? readLine(forced, b, at, `!${n[3]}:${n[4]}`);
          voice.set(n, own ?? (v >= BAND ? v : (readLine(VOICES_READ[id], b, at, `${n[3]}:${n[4]}`) ?? v)));
        }
      const bars: Record<string, number[]> = {};
      const byBar = new Map<number, XNote[]>();
      for (const c of shifted) {
        const n = orig.get(c)!;
        (byBar.get(barOf.get(n)!) ?? byBar.set(barOf.get(n)!, []).get(barOf.get(n)!)!).push(n);
      }
      const voiceOf = new Map<XNote, number>([...orig].map(([c, n]) => [n, voice.get(c)!]));
      for (const [b, ns] of [...byBar].sort((a, c) => a[0] - c[0])) bars[String(b)] = ns.sort(VOICE_MAP_ORDER).map((n) => voiceOf.get(n)!);
      return { before, shifted, orig, barOf, voice, bars };
    };
    const { before, shifted, orig, barOf, voice, bars } = readBars(plain);
    // D2110: a first ending written otherwise than the second (Spec.firstEndings) has its own bar of notes, kept under its measure in the file.
    const first: Record<string, Record<string, number[]>> = {};
    for (const e of s.firstEndings ?? []) {
      const r = s.repeats![e.repeat];
      const other = readBars({ ...plain, xmlSplice: { use: e.use, of: e.of, upbeat: r.upbeat ?? 0 } } as typeof s).bars;
      first[String(e.use)] = { [String(r.toBar)]: other[String(r.toBar)] };
    }
    if (table) AOF_TABLE.set(id, table);
    const file = `${ROOT}data/sources/${s.dir}/pdmx/${id}-voices.json`;
    const about = `D1730: the line of each note of ${id}, by bar: ${cfg.names.map((n, i) => `${i} ${n}`).join(", ")}; 10 + a line: a chord tone (or a second notehead of one key) sounding as that line's band-only note (D363, D1144). In each bar the notes in more-bach.ts VOICE_MAP_ORDER. Written by tools/touch/suite-voices.ts; -1: an exact second notehead of one key (the two-hand build merges it too).`;
    writeFileSync(file, JSON.stringify({ about, bars, ...(s.firstEndings ? { first } : {}) }).replace(/\],"/g, '],\n"') + "\n");
    const after = build({ ...s, xmlVoices: undefined, xmlVoiceMap: `${id}-voices.json`, voiceNames: cfg.names, playable: cfg.playable ?? cfg.names.map((_, i) => i) }).f as Built;
    const raw = shifted.filter((n) => voice.get(n)! >= 0).map((n) => `${n[0]}:${n[1]}:${parsePitch(n[2]).midi}`).sort().join("|");
    const same = key(after) === raw;
    const merged = [...voice.values()].filter((v) => v < 0).length;
    const count = (f: (v: number) => boolean) => [...voice.values()].filter(f).length;
    console.log(`${id}: ${shifted.length} notes; lines ${cfg.names.map((_, v) => count((x) => x === v)).join("/")}, band-only ${count((x) => x >= BAND)}; multiset of the file's notes ${same ? "IDENTICAL" : "DIFFERS"} (${merged} exact doubled noteheads left out as D1129's -1, the two-hand build merges them too; the two-hand build holds ${key(before).split("|").length}, this ${key(after).split("|").length})`);
    // The part-writing check: a line's leaps of an octave or more with less than a beat between, and the bars where lines cross.
    const leaps: string[] = [];
    cfg.names.forEach((_, v) => {
      const ln = shifted.filter((n) => voice.get(n) === v).sort((a, b) => a[0] - b[0]);
      for (let i = 1; i < ln.length; i++) {
        const d = Math.abs(parsePitch(ln[i][2]).midi - parsePitch(ln[i - 1][2]).midi);
        if (d >= 12 && ln[i][0] - (ln[i - 1][0] + ln[i - 1][1]) < 1920) leaps.push(`${v}@${barOf.get(orig.get(ln[i])!)}`);
      }
    });
    const crossBars = new Set<number>();
    for (const a of shifted) for (const b of shifted) {
      const va = voice.get(a)!, vb = voice.get(b)!;
      if (va < 0 || vb < 0 || va >= vb || va >= BAND || vb >= BAND || a === b) continue;
      if (a[0] < b[0] + b[1] && b[0] < a[0] + a[1] && parsePitch(a[2]).midi < parsePitch(b[2]).midi) crossBars.add(barOf.get(orig.get(a)!)!);
    }
    console.log(`   octave+ leaps within a beat: ${leaps.length}${leaps.length ? " (" + leaps.slice(0, 12).join(" ") + ")" : ""}; bars with a crossing: ${crossBars.size}`);
    if (!same) process.exitCode = 1;
  }
  if (!only.length) writeFileSync(new URL("./suite-voices.json", import.meta.url), JSON.stringify(Object.fromEntries(Object.entries(SPLIT).map(([k, v]) => [k, { names: v.names, ...(v.playable ? { playable: v.playable } : {}) }])), null, 1) + "\n");
}
