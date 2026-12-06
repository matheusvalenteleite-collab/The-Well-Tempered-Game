/**
 * The Atlas LISTEN level mixer: a strip per voice and for the drums (level, pan, mute, solo). Default: nothing routed through a strip, the
 * game's own sound; mute and solo silence the right voices; the drums have their own strip.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { Chip } from "../src/touch/chip.ts";
import { DRUMS, effectiveGain, mixerActive, resetMixer, setStrip, stripOf } from "../src/touch/chip/mixer.ts";
import { installFakeAudio, type FakeNode, type FakeParam } from "./fake-audio.ts";

const gainOf = (chip: Chip, ctxNow: number, v: number): number => {
  const node = chip.busOf({ mixVoice: v }) as unknown as FakeNode;
  return Math.round((node.gain as FakeParam).valueAt(ctxNow + 1) * 1e6) / 1e6;
};

test("atlas strips: the default routes nothing through a strip", () => {
  resetMixer();
  installFakeAudio(0);
  const chip = new Chip();
  assert.equal(mixerActive(), false);
  const plain = chip.busOf({});
  assert.equal(chip.busOf({ mixVoice: 0 }), plain, "a voice note, mixer off: the game's own bus");
  assert.equal(chip.strips.size, 0);
  assert.equal(chip.drumOut(), chip.master);
  // Moving a strip and putting it back is the default again.
  setStrip(0, { level: 0.5 });
  assert.equal(mixerActive(), true);
  setStrip(0, { level: 1 });
  assert.equal(mixerActive(), false);
  assert.equal(chip.busOf({ mixVoice: 0 }), plain);
});

test("atlas strips: mute and solo silence the right voices", () => {
  resetMixer();
  const ctxOf = installFakeAudio(0);
  const chip = new Chip();
  const now = ctxOf().currentTime;
  setStrip(1, { mute: true });
  assert.equal(gainOf(chip, now, 0), 1, "a voice not touched is heard once another is muted");
  assert.equal(gainOf(chip, now, 1), 0, "a muted voice is silent");
  assert.equal(gainOf(chip, now, 2), 1);
  // Solo voice 2: the others (even unmuted) go silent; the muted stays silent.
  setStrip(2, { solo: true });
  assert.equal(gainOf(chip, now, 0), 0);
  assert.equal(gainOf(chip, now, 1), 0);
  assert.equal(gainOf(chip, now, 2), 1);
  // Two solos are both heard; a solo that is also muted is not.
  setStrip(0, { solo: true });
  assert.equal(gainOf(chip, now, 0), 1);
  assert.equal(gainOf(chip, now, 2), 1);
  setStrip(2, { mute: true });
  assert.equal(effectiveGain(2), 0);
  assert.equal(gainOf(chip, now, 2), 0);
  // The drums have their strip, silenced by another's solo, and they join it.
  assert.equal(effectiveGain(DRUMS), 0, "drums not soloed while a voice is");
  setStrip(DRUMS, { solo: true });
  assert.equal(effectiveGain(DRUMS), 1);
  assert.notEqual(chip.drumOut(), chip.master);
  // Back to the default.
  resetMixer();
  assert.equal(mixerActive(), false);
  assert.equal(chip.busOf({ mixVoice: 0 }), chip.busOf({}), "the game's own bus again");
  assert.equal(chip.drumOut(), chip.master);
});

test("atlas strips: level and pan reach the strip, the level up to +6 dB", () => {
  resetMixer();
  const ctxOf = installFakeAudio(0);
  const chip = new Chip();
  const now = ctxOf().currentTime;
  setStrip(3, { level: 0.5, pan: -0.75 });
  assert.equal(gainOf(chip, now, 3), 0.5);
  const st = chip.stripFor(3, [...chip.strips.get(3)!.keys()][0]);
  assert.ok(Math.abs((st as unknown as { pan: { pan: FakeParam } }).pan.pan.valueAt(now + 1) + 0.75) < 1e-6);
  setStrip(3, { level: 2 });
  assert.equal(gainOf(chip, now, 3), 2);
  assert.equal(stripOf(3).level, 2);
  resetMixer();
});
