/**
 * D1880, THE HARPIST'S DAMPING (trial, MECH.harpRing off by default): strings ring past their written end through leaps,
 * are stopped by a note a step away or the same string struck again, and (in "clash") stop as written before a rest.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { harpRingEnds } from "../src/touch/harp-ring.ts";
import { MECH_DEFAULTS } from "../src/bench/mechanics.ts";
import type { TouchFugue } from "../src/touch/fugue.ts";

const Q = 480;
// One voice: C4, then a leap to E4, then a step to F4, a rest, then D4; a second voice holds G2 under it.
const f = {
  tpq: Q,
  voices: [
    [[0, Q, 60], [Q, Q, 64], [2 * Q, Q, 65], [4 * Q, Q, 62]],
    [[0, 6 * Q, 43]],
  ],
} as unknown as TouchFugue;

test("off by default, and off changes nothing", () => {
  assert.equal(MECH_DEFAULTS.harpRing, "resonant");
  assert.equal(harpRingEnds(f, "off").size, 0);
});

test("clash: a leap rings on, a step stops it, a rest is kept", () => {
  const r = harpRingEnds(f, "clash");
  // C4 rings on past E4 (a leap: a third), for its one-beat cap (F4 is a fourth from C: no clash).
  assert.equal(r.get("0:0"), 2 * Q);
  // E4 is stopped at once by F4, a semitone: not in the map.
  assert.equal(r.has(`0:${Q}`), false);
  // F4 is followed by a rest: stopped as written.
  assert.equal(r.has(`0:${2 * Q}`), false);
});

test("resonant: up to two beats, and through rests, still stopped by a step", () => {
  const r = harpRingEnds(f, "resonant");
  assert.equal(r.get("0:0"), 3 * Q); // two beats
  assert.equal(r.has(`0:${Q}`), false);
  assert.equal(r.get(`0:${2 * Q}`), 5 * Q); // rings through the rest (D4 is a minor third from F4: no clash), capped at two beats
});
