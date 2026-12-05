/** D1775: the band picker's rules (D1773): who gets a picker, the register order, FIFO picks, the remembered choice, and `by[n]` untouched without picks. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { PRESETS } from "../src/touch/sound/presets.ts";
import { PICKABLE_BANDS, bandBy, byRegister, needsPicker, pickedBy, picksOf, resetPicks, rosterOf, setPicks, togglePick } from "../src/touch/band/picks.ts";
import { BAND_PLAYERS } from "../src/touch/band/roster.ts";
import { spriteSvg } from "../src/touch/band/sprite.ts";

const band = (id: string) => PRESETS.find((p) => p.id === id)!;

test("every pickable band has a figure for each of its players, and a bigger roster than 2 voices", () => {
  for (const id of PICKABLE_BANDS) {
    const pr = band(id);
    assert.ok(pr, id);
    const r = rosterOf(pr);
    assert.ok(r.length >= 3, `${id} roster ${r}`);
    for (const p of r) {
      assert.ok(BAND_PLAYERS[p], `${id}: no figure for ${p}`);
      assert.match(spriteSvg(BAND_PLAYERS[p]!.sprite), /^<svg/);
    }
  }
});

test("PSYCH: picker for 2-4 voices, none for 5; the other bands' fixed line-ups skip it", () => {
  const psych = band("krautrock");
  assert.equal(rosterOf(psych).length, 5);
  for (const n of [2, 3, 4]) assert.ok(needsPicker(psych, n), String(n));
  assert.equal(needsPicker(psych, 5), false);
  assert.equal(needsPicker(psych, 1), false);
  for (const id of ["jazz", "jazzQuartet", "salsa", "chorinho"]) {
    const b = PRESETS.find((p) => p.id === id);
    if (b) assert.equal(needsPicker(b, 3), false, id);
  }
});

test("a piece with its own line-up for that many voices skips the picker", () => {
  const beatles = band("beatles");
  assert.ok(needsPicker(beatles, 3));
  assert.equal(needsPicker(beatles, 5, "wtc1f04"), false);
});

test("register order, FIFO, and the choice remembered per band and voice count", () => {
  resetPicks();
  const psych = band("krautrock");
  const r = rosterOf(psych);
  assert.deepEqual(byRegister(psych, [r[3]!, r[0]!]), [r[0], r[3]]);
  let p: string[] = [];
  p = togglePick(p, r[4]!, 2);
  p = togglePick(p, r[1]!, 2);
  p = togglePick(p, r[0]!, 2);
  assert.deepEqual(p, [r[1], r[0]], "the oldest pick leaves");
  assert.deepEqual(togglePick(p, r[1]!, 2), [r[0]], "a tap on a pick unpicks it");
  assert.equal(pickedBy(psych, 2), null);
  assert.equal(bandBy(psych, 2), psych.by![2]);
  setPicks(psych, 2, p);
  assert.deepEqual(picksOf(psych, 2), p);
  const seats = bandBy(psych, 2)!;
  assert.deepEqual(seats.map(([id]) => id), [r[0], r[1]], "high to low, whatever the pick order");
  assert.equal(bandBy(psych, 3), psych.by![3], "another voice count keeps its own");
  setPicks(psych, 2, []);
  assert.equal(bandBy(psych, 2), psych.by![2], "BAND'S CHOICE forgets");
  resetPicks();
});
