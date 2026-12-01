/**
 * PROTOTYPE (MECH.choroFlute, off by default; D1174): CHORINHO's flute played as a choro flautist plays it (choro-flute.ts).
 * Off, nothing is read; on, only CHORINHO's flute: tongued on the eighths' places, slurred between, every tongued note
 * entered where its recording speaks (after a silence a little before, in a joined line a little after).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { MECH, MECH_DEFAULTS, MECH_SPEC } from "../src/bench/mechanics.ts";
import { CHORO_FLUTE, choroFluteOn, choroSkip, choroTongued } from "../src/touch/choro-flute.ts";
import { PATCHES } from "../src/touch/sound.ts";

test("the switch is off by default, and off no patch is the prototype's", () => {
  assert.equal(MECH_DEFAULTS.choroFlute, "off");
  assert.equal(MECH.choroFlute, "off");
  for (const pt of Object.values(PATCHES)) assert.equal(choroFluteOn(pt), false);
  assert.ok(MECH_SPEC.some((r) => r.key === "choroFlute"));
});

test("on: only CHORINHO's flute (not PSYCH's, not the other flutes on the same recordings)", () => {
  const was = MECH.choroFlute;
  try {
    MECH.choroFlute = "choro";
    const on = Object.entries(PATCHES).filter(([, pt]) => choroFluteOn(pt)).map(([k]) => k);
    assert.deepEqual(on, ["c2Flute"]);
  } finally {
    MECH.choroFlute = was;
  }
});

test("the tongue on the eighths' places, the sixteenths between slurred", () => {
  const tpq = 480;
  assert.equal(choroTongued(0, tpq), true);
  assert.equal(choroTongued(120, tpq), false);
  assert.equal(choroTongued(240, tpq), true);
  assert.equal(choroTongued(360, tpq), false);
});

test("a tongued note enters where its recording speaks, never in its swell from silence, never past a slur's entry", () => {
  // The recordings E4 and C4 speak at 155 and 215 ms (measured, D1174).
  assert.ok(Math.abs(choroSkip(0.155) - (0.155 - CHORO_FLUTE.before)) < 1e-9);
  assert.ok(Math.abs(choroSkip(0.155, true) - (0.155 + CHORO_FLUTE.after)) < 1e-9);
  assert.ok(choroSkip(0.4, true) <= CHORO_FLUTE.maxSkip);
  assert.equal(choroSkip(0.005), 0);
  assert.equal(choroSkip(undefined), 0);
});
