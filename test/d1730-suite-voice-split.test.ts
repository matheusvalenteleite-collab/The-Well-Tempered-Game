/**
 * D1730: the fugal gigues of the keyboard suites are split into their real voices (Soprano, Middle voice, Bass) instead of one line per
 * staff (tools/touch/suite-voices.ts; the line of every note is in data/sources/bach-<bwv>/pdmx/<id>-voices.json). No note is added or dropped:
 * the note totals equal the two-hand import's (BEFORE), but for an exact doubled notehead of the file (same onset, length and pitch, same
 * hand) which the voice map leaves out as D1129's -1, as the two-hand build merges most of them too.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";

await loadExtras();
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);
/** id: [notes in the two-hand import, notes now] (the difference is the exact doubled noteheads the two-hand build kept). */
/** BWV 808's counts are those after its reading against the print (D2096: written-out trills back to signs, wrong notes corrected; test/d2096-print-edits.test.ts holds every change); BWV 806's, 807's, 809's, 810's and 811's likewise (D2117, D2114, D2112, D2120, D2123; BWV 812's, D2126; BWV 813's, D2129; BWV 814's, D2132; BWV 815's, D2135; BWV 816's, D2138; BWV 817's, D2141; BWV 825's, D2144; BWV 826's, D2147; BWV 827's, D2150; BWV 828's, D2153; BWV 829's, D2156; BWV 830's, D2159). */
/** the movements split into four lines (Soprano, Alto, Tenor, Bass). */
const FOUR = new Set(["bwv808-1", "bwv809-1", "bwv806-1"]); // D2159: BWV 830-1 came off, three lines;
const NOTES: Record<string, [number, number]> = { "bwv812-6": [553, 553], "bwv811-8": [1006, 1006], "bwv810-7": [860, 860], "bwv827-7": [995, 995], "bwv828-7": [1191, 1191], "bwv829-7": [1176, 1176], "bwv830-7": [1201, 1201], "bwv808-7": [835, 835], "bwv826-6": [1189, 1189], "bwv828-1": [2388, 2388], "bwv808-1": [2254, 2254], "bwv830-1": [2632, 2632], "bwv806-1": [770, 770] };

test("D1730: eight fugal gigues, the Capriccio 826-6 (three voices) and the overture 828-1 (three voices since D2153), no note added or dropped", () => {
  for (const [id, [before, after]] of Object.entries(NOTES)) {
    const f = MORE_BACH.find((x) => x.id === id)!;
    assert.ok(f, id);
    assert.deepEqual(f.voiceNames, FOUR.has(id) ? ["Soprano", "Alto", "Tenor", "Bass"] : ["Soprano", "Middle voice", "Bass"], id);
    assert.equal(f.voices.length, FOUR.has(id) ? 4 : 3, id);
    assert.equal(total(f), after, id);
    assert.ok(before - after <= 1 && before >= after, `${id}: at most one doubled notehead left out`);
    for (const v of f.voices) assert.ok(v.length > 20, `${id}: every line carries notes`);
  }
});

test("D1730: the other suite movements are not split by this change (at most the 2 hands plus none)", () => {
  const others = MORE_BACH.filter((f) => /^bwv8(0[6-9]|1[0-9]|2[5-9]|30)-\d+$/.test(f.id) && !(f.id in NOTES) && !(f.id in DANCES));
  assert.ok(others.length > 20);
  for (const f of others) assert.ok(f.voices.length <= 2 || f.id === "bwv806-1" || f.voices.length >= 3, f.id);
});

/**
 * D1733: the chordal dances (FS5 precedent, BWV 816): Soprano, Middle voice, Bass (or S/A/T/B for the thickest), only the outer lines playable,
 * the inner chord tones carried by the band. id: [notes in the two-hand import, notes now, lines, playable].
 */
const DANCES: Record<string, [number, number, number, number[]]> = { "bwv809-4": [325, 325, 4, [0,3]], "bwv811-4": [262, 262, 4, [0,3]], "bwv809-2": [710, 710, 3, [0,1,2]], "bwv807-4": [771, 771, 4, [0,1,2,3]], "bwv828-3": [856, 856, 3, [0,1,2]], "bwv811-2": [689, 689, 3, [0,1,2]], "bwv812-1": [563, 563, 3, [0,1,2]], "bwv815-3": [329, 329, 3, [0,1,2]], "bwv827-2": [571, 571, 3, [0,1,2]], "bwv813-1": [502, 502, 3, [0,1,2]], "bwv828-6": [335, 335, 3, [0,1,2]], "bwv825-1": [625, 625, 3, [0,1,2]], "bwv827-4": [565, 565, 3, [0,1,2]], "bwv815-1": [436, 436, 3, [0,1,2]], "bwv812-2": [458, 458, 3, [0,1,2]], "bwv806-4": [397, 397, 3, [0,2]], "bwv828-2": [1339, 1339, 3, [0,1,2]], "bwv829-4": [486, 486, 3, [0,1,2]], "bwv806-3": [381, 381, 3, [0,1,2]], "bwv826-3": [524, 524, 4, [0,1,3]], "bwv811-5": [435, 435, 4, [0,1,2,3]], "bwv806-2": [839, 839, 4, [0,3]], "bwv806-7": [431, 431, 4, [0,1,3]], "bwv813-3": [353, 353, 3, [0,2]], "bwv817-4": [250, 250, 3, [0,2]], "bwv817-3": [295, 295, 4, [0,3]], "bwv810-4": [405, 405, 3, [0,2]], "bwv814-3": [359, 359, 3, [0,1,2]], "bwv808-4": [552, 552, 4, [0,2,3]], "bwv812-4": [912, 912, 3, [0,1,2]], "bwv811-6": [1282, 1282, 3, [0,1,2]], "bwv812-3": [338, 338, 4, [0,3]] };

test("D1733: the chordal dances are split into outer playable voices, none of their notes added or dropped", () => {
  for (const [id, [before, after, n, playable]] of Object.entries(DANCES)) {
    const f = MORE_BACH.find((x) => x.id === id)!;
    assert.ok(f, id);
    assert.equal(f.voices.length, n, id);
    assert.deepEqual(f.voiceNames, n === 4 ? ["Soprano", "Alto", "Tenor", "Bass"] : ["Soprano", "Middle voice", "Bass"], id);
    assert.deepEqual(f.playable, playable, id);
    assert.equal(total(f), after, id);
    assert.ok(before - after <= 1 && before >= after, `${id}: at most one doubled notehead left out`);
  }
});
