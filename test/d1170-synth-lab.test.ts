/**
 * D1170, BATCH 3 ROUND TWO: the candidates (src/touch/synth-lab.ts), the flick's direction, the round-two trims (nothing at rest), and the
 * engine on the fake context: every candidate of SWITCHED-ON, GAME BOY and TOMITA answers the flick, the push and the shake without
 * throwing, and a note without Play.hands is as before.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { FakeAudioContext, installFakeAudio } from "./fake-audio.ts";
import { HandsTracker } from "../src/touch/synth-hands.ts";
import { LAB_DEFAULTS, setLab, SYNTH_LAB, seeded } from "../src/touch/synth-lab.ts";
import { BOLD_TRIM, boldTrimDb } from "../src/touch/chip/hands-bold.ts";
import { Chip, voicing } from "../src/touch/chip.ts";
import { setPreset } from "../src/touch/sound.ts";

test("D1170: the lab: setLab sets a candidate and puts the rest back to the defaults", () => {
  assert.deepEqual(LAB_DEFAULTS, { son: { flick: "scoop", push: "ladder", shake: "graded2", big: false }, gb: { flick: "echo", push: "dutyCrush", shake: "arp" }, tom: { flick: "swoop", push: "throw", shake: "rotary" } }, "D1178: the owner's picks and round three's designs the defaults");
  setLab({ son: { push: "phaser" } });
  assert.equal(SYNTH_LAB.son.push, "phaser");
  assert.equal(SYNTH_LAB.son.flick, LAB_DEFAULTS.son.flick);
  setLab({ gb: { shake: "chord" } });
  assert.equal(SYNTH_LAB.son.push, LAB_DEFAULTS.son.push, "a later setLab resets what it does not name");
  assert.equal(SYNTH_LAB.gb.shake, "chord");
  setLab({});
  assert.deepEqual(SYNTH_LAB, LAB_DEFAULTS);
});

test("D1170: the sample-and-hold's random is the same every time", () => {
  const a = seeded(42), b = seeded(42);
  for (let i = 0; i < 10; i++) {
    const x = a();
    assert.equal(x, b());
    assert.ok(x >= 0 && x < 1);
  }
});

test("D1170: the flick's direction: toward the strong side +1, toward the soft side -1", () => {
  for (const [sign, want] of [[1, 1], [-1, -1]] as const) {
    const tr = new HandsTracker(0, 0.5, 200);
    let dir: number | undefined;
    for (let t = 8, x = 0.5; t <= 40; t += 8) {
      x += sign * 0.06;
      const r = tr.move(t, x);
      if (r.flick) dir = r.dir;
    }
    assert.equal(dir, want);
  }
});

test("D508/D1170: the round-two trims: nothing at rest, linear to half, within 6 dB", () => {
  for (const k of Object.keys(BOLD_TRIM)) for (const phone of [true, false]) {
    assert.equal(boldTrimDb(k, 0, phone, false), 0, k);
    const t = BOLD_TRIM[k][phone ? "phone" : "full"];
    assert.equal(boldTrimDb(k, 0.25, phone, false), t.strong[0] / 2);
    assert.equal(boldTrimDb(k, -1, phone, false), t.soft[1]);
    for (const v of [...t.strong, ...t.soft]) assert.ok(Math.abs(v) <= 6, `${k}: ${v}`);
  }
  assert.equal(boldTrimDb("biquad", 1, true, false), 0, "a candidate without a table: none");
});

installFakeAudio(5, true);
FakeAudioContext.prototype.decodeAudioData = function (this: FakeAudioContext) {
  const b = this.createBuffer(1, 4 * this.sampleRate, this.sampleRate);
  b.getChannelData(0)[100] = 0.5;
  return Promise.resolve(b);
} as never;
async function note(preset: string, voice: number, play: Record<string, unknown>) {
  setPreset(preset);
  const chip = new Chip();
  await chip.prepare([64, 60], [64]);
  chip.note(60, 0, 0.05, voicing(voice, 5, true));
  return chip.note(64, 1, 2, voicing(voice, 5, true), { lead: true, touch: 0.5, ...play });
}
const CMDS = [{ kind: "flick", dir: 1 }, { kind: "flick", dir: -1 }, { kind: "push", v: 1 }, { kind: "push", v: -1 }, { kind: "push", v: 0.4 }, { kind: "push", v: 0 }, { kind: "shake", e: 0.3 }, { kind: "shake", e: 0.6 }, { kind: "shake", e: 1 }, { kind: "shake", e: 0 }] as const;
const LABS: [string, string, Parameters<typeof setLab>[0]][] = [
  ["analog", "switchedOn", { son: { push: "biquad", flick: "spit", shake: "wheel" } }],
  ["analog", "switchedOn", { son: { push: "ladder", flick: "twoWay", shake: "graded" } }],
  ["analog", "switchedOn", { son: { push: "morph", flick: "bloom", shake: "ring", big: true } }],
  ["analog", "switchedOn", { son: { push: "phaser", flick: "scoop" } }],
  ["gameboy", "gameboy", { gb: { flick: "sweep", shake: "same" } }],
  ["gameboy", "gameboy", { gb: { flick: "echo", shake: "chord" } }],
  ["gameboy", "gameboy", { gb: { flick: "blip", shake: "auto" } }],
  ["tomita", "tomita", {}],
  ["tomita", "tomita", { tom: { flick: "scoop", push: "echo", shake: "wheel" } }],
  ["analog", "switchedOn", { son: { shake: "graded2" } }],
  ["gameboy", "gameboy", { gb: { shake: "arp" } }],
];
for (const [preset, kind, lab] of LABS) {
  test(`D1170: ${preset} ${JSON.stringify(lab)}: without Play.hands no answer; with it every gesture answered`, async () => {
    setLab(lab);
    for (const v of [0, 4]) {
      const off = await note(preset, v, {});
      assert.equal(off.synth, undefined);
      const on = await note(preset, v, { hands: { kind, beat: 0.5, fugue: false, chord: [{ at: 0, m: [60, 67] }, { at: 0.5, m: [62, 65] }] } });
      assert.ok(on.synth, `${preset} ${v}`);
      for (const c of CMDS) assert.doesNotThrow(() => on.synth!(c), `${preset} ${v} ${JSON.stringify(c)}`);
    }
    setLab({});
  });
}

test("D1178: the breath's air: a listening-page switch, off by default", async () => {
  const { BREATH_LAB } = await import("../src/touch/synth-lab.ts");
  assert.equal(BREATH_LAB.air, false);
  for (const air of [false, true]) {
    BREATH_LAB.air = air;
    const sd = await note("tomita", 0, {});
    assert.ok(sd.stop);
  }
  BREATH_LAB.air = false;
});

test("D1180: the smooth stop: a listening-page switch, off by default; a stopped note with it on still stops", async () => {
  const { STOP_LAB } = await import("../src/touch/synth-lab.ts");
  assert.equal(STOP_LAB.smooth, false);
  STOP_LAB.smooth = true;
  for (const preset of ["tomita", "analog", "gameboy"]) {
    const sd = await note(preset, 0, {});
    assert.doesNotThrow(() => sd.stop(1.5));
  }
  STOP_LAB.smooth = false;
});

test("D1190: released to players: the hands' mode is the players' three unless a device says otherwise; applySynth turns MECH.synth on", async () => {
  const { synthMode, applySynth } = await import("../src/bench/new-mech.ts");
  const { MECH, resetMech } = await import("../src/bench/mechanics.ts");
  const { HANDS_SCOPE, handsOf } = await import("../src/touch/synth-hands.ts");
  assert.equal(synthMode(), "players");
  resetMech();
  assert.equal(applySynth(), true);
  assert.equal(MECH.synth, true);
  assert.equal(HANDS_SCOPE.all, false);
  assert.equal(handsOf("analog"), "switchedOn");
  assert.equal(handsOf("chip"), undefined);
  resetMech();
});
