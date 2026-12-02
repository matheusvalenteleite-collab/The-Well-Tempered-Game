/**
 * D1289, GUITAR QUARTET round 6 (listening page https://claude.ai/artifact/FNTKD9jVZn1uF895ZAZcUJ): a classical guitarist's vibrato on
 * a long band note (classical-vib.ts): never on an open string or a short note, lighter on the bass strings, the same from run to run.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { CLASSICAL_VIB, GQ_LAB, VIB_SETS, classicalVib } from "../src/touch/classical-vib.ts";

test("D1289: a long fretted note shakes; a short one, an open string or another instrument does not", () => {
  assert.equal(GQ_LAB.vib, true);
  const v = classicalVib("cvGuitar", 61, 1.2, 42);
  assert.ok(v && v.cents > 0 && v.cents <= CLASSICAL_VIB.cents * 1.3 && v.rate > 4.5 && v.rate < 6.5 && v.delay < 1.2 * 0.4 + 1e-9);
  assert.equal(classicalVib("cvGuitar", 61, 0.3, 42), null, "short");
  for (const open of VIB_SETS.cvGuitar.open) assert.equal(classicalVib("cvGuitar", open, 2, 1), null, `open ${open}`);
  assert.equal(classicalVib("cvGuitarLow", 40, 2, 1), null, "low E open");
  assert.ok(classicalVib("cvGuitarLow", 45, 2, 1), "A2 fretted on the E string");
  assert.equal(classicalVib("choroGuitar", 61, 2, 1), null, "only the quartet's guitar");
  assert.deepEqual(classicalVib("cvGuitar", 61, 1.2, 42), v, "fixed");
});

test("D1289: the bass guitars' vibrato lighter; the lab switch turns it off", () => {
  const hi = classicalVib("cvGuitar", 49, 2, 7)!, lo = classicalVib("cvGuitarLow", 49, 2, 7)!;
  assert.ok(lo.cents < hi.cents);
  GQ_LAB.vib = false;
  try { assert.equal(classicalVib("cvGuitar", 61, 2, 7), null); } finally { GQ_LAB.vib = true; }
});
