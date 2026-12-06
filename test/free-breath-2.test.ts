/**
 * FREE BREATH 2 (MECH.freeBreath2, off, not on the developer page until the owner has heard it): the oboe's breath crosses into
 * its other recorded layer, the flute darkens, flattens and loses its crest vibrato as the breath fades.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { FREE_BREATH2, breathLayerMix, flute2Cents, flute2Cutoff, flute2Vib } from "../src/touch/touch-expr.ts";
import { MECH_DEFAULTS, PAGE_MECH } from "../src/bench/mechanics.ts";
import { readFileSync } from "node:fs";

test("free breath 2 is off and not offered until heard", () => {
  assert.equal(MECH_DEFAULTS.freeBreath2, false);
  assert.ok(!PAGE_MECH.includes("freeBreath2"));
});

test("the reed crossfade keeps equal power and is whole by the reach", () => {
  for (const s of [-1, -0.5, -0.2, 0, 0.3, 1]) for (const up of [true, false]) {
    const m = breathLayerMix(up, s);
    assert.ok(Math.abs(m.own ** 2 + m.other ** 2 - 1) < 1e-9);
  }
  assert.equal(breathLayerMix(false, 0).other, 0);
  assert.ok(breathLayerMix(false, -FREE_BREATH2.reedReach).other > 0.999);
  assert.equal(breathLayerMix(false, 0.8).other, 0, "a softer layer is not reached by blowing harder");
  assert.ok(breathLayerMix(true, FREE_BREATH2.reedReach).other > 0.999);
});

test("the flute darkens as the breath fades and opens as it grows; pitch and crest vibrato follow", () => {
  const f0 = 440, F = FREE_BREATH2.flute;
  const lo = flute2Cutoff(f0, -1), edge = flute2Cutoff(f0, -0.5), rest = flute2Cutoff(f0, 0), top = flute2Cutoff(f0, 1);
  assert.ok(Math.abs(edge - f0 * F.darkMult) < 1e-6 && Math.abs(lo - edge) < 1e-6, "darkest by the reach");
  assert.ok(edge < rest && rest < top && top <= F.openHz + 1e-6);
  assert.ok(flute2Cents(-1) < 0 && flute2Cents(1) > 0 && flute2Cents(1) <= F.cents);
  assert.equal(flute2Vib(F.vibFrom), 0);
  assert.ok(Math.abs(flute2Vib(1) - F.vibCents) < 1e-9);
});

test("the slim band keeps the oboe's other layer loaded when free breath 2 is on", () => {
  const src = readFileSync(new URL("../src/touch/chip/plans.ts", import.meta.url), "utf8");
  assert.match(src, /MECH\.freeBreath && MECH\.freeBreath2/);
  assert.match(src, /!breathKeep\.includes\(set\)/);
});
