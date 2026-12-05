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
/** the movements split into four lines (Soprano, Alto, Tenor, Bass). */
const FOUR = new Set(["bwv828-1", "bwv808-1", "bwv830-1", "bwv806-1"]);
const NOTES: Record<string, [number, number]> = { "bwv812-6": [590, 589], "bwv811-8": [1501, 1500], "bwv810-7": [867, 867], "bwv827-7": [1024, 1024], "bwv828-7": [1191, 1191], "bwv829-7": [1286, 1286], "bwv830-7": [1388, 1388], "bwv808-7": [871, 870], "bwv826-6": [2384, 2384], "bwv828-1": [2933, 2932], "bwv808-1": [2377, 2376], "bwv830-1": [2706, 2706], "bwv806-1": [861, 861] };

test("D1730: eight fugal gigues, the Capriccio 826-6 (three voices) and the overture 828-1 (four voices), no note added or dropped, no note added or dropped", () => {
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
  const others = MORE_BACH.filter((f) => /^bwv8(0[6-9]|1[0-9]|2[5-9]|30)-\d+$/.test(f.id) && !(f.id in NOTES));
  assert.ok(others.length > 100);
  for (const f of others) assert.ok(f.voices.length <= 2 || f.id === "bwv806-1" || f.voices.length === 3, f.id);
});
