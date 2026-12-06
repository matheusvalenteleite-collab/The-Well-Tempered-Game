/**
 * D1095: A PLUCKED STRING'S LONG NOTE HELD (a player: "the bass line diminishes when playing long notes"). The double bass
 * pizzicato (JAZZ QUARTET, BOSSA NOVA, SALSA) holds a note of half a second or more past its pluck on a loop of its own
 * ringing tone (sampled.ts sustainLoop), falling slowly; shorter notes are the recording alone. Only that recording.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { HELD_BASS, JAZZ_BASS_SUSTAIN, SAMPLED } from "../src/touch/sampled.ts";

test("D1095: the double bass pizzicato holds its long notes, and only it", () => {
  assert.equal(SAMPLED.jazzBass.sustain, HELD_BASS ? JAZZ_BASS_SUSTAIN : undefined);
  // D1261: and the picked bass of the BEATLES switch (developer view only, off), which holds as Paul plays.
  const held = Object.entries(SAMPLED).filter(([, s]) => s.sustain).map(([id]) => id);
  assert.deepEqual(held, HELD_BASS ? ["jazzBass", "paulBass", "rockBassHeld"] : ["paulBass", "rockBassHeld"]);
  assert.ok(SAMPLED.jazzBass.plucked);
});

test("D1095: short notes untouched, the hold a slow fall, entered after the pluck", () => {
  const s = JAZZ_BASS_SUSTAIN;
  assert.ok(s.min >= 0.5, "a quarter note at a quick tempo stays the recording alone");
  assert.ok(s.earliest >= 0.15 && s.at >= 3, "the pluck's attack and first fall are the recording's");
  assert.ok(s.dbPerS > 0 && s.dbPerS <= 12, "it still dies away, slower than the recording (15-25 dB a second)");
  assert.ok(s.xf >= 0.05 && s.xf <= 0.3);
});
