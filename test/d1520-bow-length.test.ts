/**
 * D1520, THE BOW'S LENGTH (the developer view's free bow): a held Both>/Both< runs out of bow (faster when loud) and turns it on the
 * next written note; mode "b" waits for a natural spot (a leap of a fourth, after a longer note, on a beat) once most is used.
 * The turn never adds or re-strikes a note: it only changes the bow on a note the player takes anyway.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { BOW_LENGTH, bowRunsOut, bowSpotOf, bowUseRate } from "../src/touch/bow.ts";

test("D1520: a bow lasts longer when soft, shorter when loud, within its limits", () => {
  assert.equal(1 / bowUseRate(0), BOW_LENGTH.midS);
  assert.ok(1 / bowUseRate(-6) > 1 / bowUseRate(0) && 1 / bowUseRate(6) < 1 / bowUseRate(0));
  assert.equal(1 / bowUseRate(60), BOW_LENGTH.minS);
  assert.equal(1 / bowUseRate(-60), BOW_LENGTH.maxS);
});

test("D1520: the natural spots, in order: a leap, after a longer note, on a beat", () => {
  assert.equal(bowSpotOf({ beat: false, prevMidi: 60, midi: 65 }), "leap");
  assert.equal(bowSpotOf({ beat: false, prevMidi: 60, midi: 64 }), null);
  assert.equal(bowSpotOf({ beat: true, prevS: 0.5, noteS: 0.25, prevMidi: 60, midi: 62 }), "long");
  assert.equal(bowSpotOf({ beat: true, prevS: 0.25, noteS: 0.25, prevMidi: 60, midi: 62 }), "beat");
  assert.equal(bowSpotOf(undefined), null);
});

test("D1520: endless never turns; A turns when used up; B turns early only at a spot", () => {
  const spot = { beat: true }, plain = { beat: false };
  assert.equal(bowRunsOut("endless", 5, spot), false);
  assert.equal(bowRunsOut("a", 0.9, spot), false);
  assert.equal(bowRunsOut("a", 1, plain), true);
  assert.equal(bowRunsOut("b", 0.5, spot), false);
  assert.equal(bowRunsOut("b", 0.7, spot), true);
  assert.equal(bowRunsOut("b", 0.7, plain), false);
  assert.equal(bowRunsOut("b", 1, plain), true);
});
