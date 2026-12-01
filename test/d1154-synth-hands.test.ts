/**
 * D1158-D1159, THE SYNTHESIZERS' AND CHIPS' HANDS (Batch 3; MECH.synth, developer view only): the reader that tells a flick, a push and
 * a shake apart (src/touch/synth-hands.ts HandsTracker), the push's level trims (D508), the engine on the fake context (each built
 * sound's note with and without Play.hands: SWITCHED-ON, CLASSIC CHIP, SID 64, VOCAL SYNTH), and the flag (off for every player).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { FakeAudioContext, type FakeNode, installFakeAudio } from "./fake-audio.ts";
import { CLASSIC_DUTY_TRIM, HANDS, HANDS_BUILT, HANDS_OF, HANDS_RELEASED, HANDS_SCOPE, handsOf, HandsTracker, PUSH_TRIM, pushOf, pushTrimDb } from "../src/touch/synth-hands.ts";
import { Chip, voicing } from "../src/touch/chip.ts";
import { setPreset } from "../src/touch/sound.ts";
import { MECH, MECH_DEFAULTS, PAGE_MECH, lockMech, resetMech } from "../src/bench/mechanics.ts";
import { handsNow, handsPlay, SynthHand } from "../src/bench/synthing.ts";
import { vowelAt } from "../src/touch/chip/hands.ts";

const BAR = 200;
const run = (tr: HandsTracker, from: number, to: number, ms: number, each = 8, x0 = 0.5, x1 = 0.5) => {
  let last = { flick: false, push: 0, shake: 0 };
  let flicks = 0;
  for (let t = from; t <= to; t += each) {
    const x = x0 + ((x1 - x0) * (t - from)) / Math.max(1, to - from);
    last = tr.move(t, x);
    flicks += last.flick ? 1 : 0;
  }
  void ms;
  return { ...last, flicks };
};

// ---- the reader ----

test("D1158: the reader: a flick in the first 40 ms is told once and is neither a push nor a shake; a still landing none", () => {
  const f = new HandsTracker(0, 0.5, BAR);
  let flicks = 0;
  let x = 0.5;
  for (let t = 8; t <= 30; t += 8) {
    x += 3 * 0.008;
    flicks += f.move(t, x).flick ? 1 : 0;
  }
  const after = run(f, 38, 600, 0, 8, x, x);
  flicks += after.flicks;
  assert.equal(flicks, 1);
  assert.ok(f.wasFlick);
  assert.equal(after.push, 0, "the flick's own stroke is no push");
  assert.ok(after.shake < 0.1, "nor a shake");
  const still = new HandsTracker(0, 0.5, BAR);
  assert.equal(run(still, 8, 400, 0).flicks, 0);
  const slow = new HandsTracker(0, 0.5, BAR);
  assert.equal(run(slow, 8, 400, 0, 8, 0.5, 0.6).flicks, 0, "a slow move is no flick");
});

test("D1158: the reader: a push (one way, then staying) is a push toward its side and no shake; a shake (to and fro) a shake and no push", () => {
  const pushed = new HandsTracker(0, 0.5, BAR);
  const r = run(pushed, 8, 1500, 0, 8, 0.5, 0.5);
  assert.equal(r.push, 0);
  // out to +0.3 over 300 ms (a deliberate push), held 1.2 s
  const p2 = new HandsTracker(0, 0.5, BAR);
  run(p2, 8, 300, 0, 8, 0.5, 0.8);
  const held = run(p2, 308, 1600, 0, 8, 0.8, 0.8);
  assert.ok(held.push > 0.5, `pushed toward the strong side: ${held.push}`);
  assert.ok(held.shake < 0.15, `a push is no shake: ${held.shake}`);
  const p3 = new HandsTracker(0, 0.5, BAR);
  run(p3, 8, 300, 0, 8, 0.5, 0.2);
  assert.ok(run(p3, 308, 1600, 0, 8, 0.2, 0.2).push < -0.5, "toward the soft side");
  // a steady 4.5 Hz shake of 0.1 of the bar either way
  const sh = new HandsTracker(0, 0.5, BAR);
  let last = { push: 0, shake: 0 };
  let peakPush = 0;
  for (let t = 8; t <= 2000; t += 8) {
    last = sh.move(t, 0.5 + 0.1 * Math.sin(2 * Math.PI * 4.5 * (t / 1000)));
    if (t > 800) peakPush = Math.max(peakPush, Math.abs(last.push));
  }
  assert.ok(last.shake > 0.7, `a steady shake reads near 1: ${last.shake}`);
  assert.ok(peakPush < 0.25, `a shake does not move the push: ${peakPush}`);
  // the thumb stops: the shake falls away within a second and a half
  let quiet = last;
  for (let t = 2008; t <= 3600; t += 16) quiet = sh.tick(t) as typeof last;
  assert.ok(quiet.shake < 0.02, `a stopped thumb: ${quiet.shake}`);
  // a jitter of a pixel or two is no shake
  const jit = new HandsTracker(0, 0.5, BAR);
  let j = { push: 0, shake: 0 };
  for (let t = 8; t <= 1500; t += 8) j = jit.move(t, 0.5 + (((t / 8) % 2) - 0.5) * (1.2 / BAR));
  assert.ok(j.shake < 0.05 && Math.abs(j.push) < 0.05, `${j.shake} ${j.push}`);
});

test("D1158: the push: nothing within 2% of the bar, then evenly to full at half the bar, either way", () => {
  assert.equal(pushOf(0), 0);
  assert.equal(pushOf(HANDS.dead), 0);
  assert.ok(pushOf(0.1) > 0 && pushOf(0.1) < 0.3);
  assert.equal(pushOf(HANDS.span), 1);
  assert.equal(pushOf(-HANDS.span), -1);
  assert.equal(pushOf(0.9), 1);
  assert.equal(pushOf(NaN), 0);
});

test("D1158/D1170/D1190: the sounds: only the six built ones have hands, the players only the released three; every Batch 3 preset is mapped", () => {
  assert.deepEqual([...HANDS_BUILT].sort(), ["classic", "gameboy", "sid", "switchedOn", "tomita", "vocal"]);
  assert.deepEqual([...HANDS_RELEASED].sort(), ["gameboy", "switchedOn", "tomita"]);
  for (const id of ["analog", "gameboy", "tomita"]) assert.ok(handsOf(id), id);
  for (const id of ["chip", "sid64", "vocalSynth"]) assert.equal(handsOf(id), undefined, `${id}: the lab's only`);
  HANDS_SCOPE.all = true;
  for (const id of ["analog", "chip", "sid64", "vocalSynth", "gameboy", "tomita"]) assert.ok(handsOf(id), id);
  for (const id of ["berlinSchool", "super16", "pianoSampled", "krautrock"]) assert.equal(handsOf(id), undefined, id);
  HANDS_SCOPE.all = false;
  assert.equal(Object.keys(HANDS_OF).length, 8);
});

// ---- the push's level (D508) ----

test("D508/D1158: the push's trims: nothing at rest, linear between the pairs, defined for every design, class and listener", () => {
  const t = PUSH_TRIM.switchedOn.lead.phone;
  assert.equal(pushTrimDb(0, t), 0);
  assert.equal(pushTrimDb(0.5, t), t.strong[0]);
  assert.equal(pushTrimDb(1, t), t.strong[1]);
  assert.equal(pushTrimDb(-1, t), t.soft[1]);
  assert.ok(Math.abs(pushTrimDb(0.75, t) - (t.strong[0] + t.strong[1]) / 2) < 1e-9);
  for (const k of ["switchedOn", "sid"] as const) for (const c of ["lead", "bass"] as const) for (const l of ["phone", "full"] as const) {
    const s = PUSH_TRIM[k][c][l];
    for (const x of [-1, -0.5, 0.5, 1]) assert.ok(Number.isFinite(pushTrimDb(x, s)) && Math.abs(pushTrimDb(x, s)) <= 14, `${k} ${c} ${l} ${x}`);
  }
  assert.equal(CLASSIC_DUTY_TRIM.phone.pulse25, 0);
  assert.equal(CLASSIC_DUTY_TRIM.full.pulse25, 0);
});

test("D1158: VOCAL SYNTH's vowel morph: its own vowel at rest; toward the strong side e then i, the soft side o then u, formants moving smoothly", () => {
  const own = vowelAt("soprano", "a", 0, 0);
  assert.deepEqual(own, [800, 0, 80]);
  assert.equal(vowelAt("soprano", "a", 0, 0.5)[0], 350);
  assert.equal(vowelAt("soprano", "a", 0, 1)[0], 270);
  assert.equal(vowelAt("soprano", "a", 0, -0.5)[0], 450);
  assert.equal(vowelAt("soprano", "a", 0, -1)[0], 325);
  let prev = vowelAt("soprano", "a", 1, 0)[0];
  for (let v = 0.05; v <= 1; v += 0.05) {
    const f = vowelAt("soprano", "a", 1, v)[0];
    assert.ok(Math.abs(f - prev) < 200, `smooth at ${v}`);
    prev = f;
  }
});

// ---- the flag ----

test("D1158: MECH.synth is off by default and kept by the page; nothing answers when off", () => {
  assert.equal(MECH_DEFAULTS.synth, false);
  assert.ok(PAGE_MECH.includes("synth"));
  setPreset("analog");
  resetMech();
  assert.equal(handsNow(), undefined);
  assert.equal(handsPlay(), undefined);
  lockMech({ synth: true });
  assert.equal(handsNow(), "switchedOn");
  assert.deepEqual(handsPlay(), { kind: "switchedOn" });
  setPreset("super16");
  assert.equal(handsNow(), undefined, "SUPER 16-BIT not built yet");
  lockMech({ synth: false });
  resetMech();
  assert.equal(MECH.synth, false);
});

test("D1158: SynthHand: a flick waits for its note to sound (150 ms), the push and the shake sent as they change, a new note takes them as they stand", () => {
  const got: unknown[] = [];
  const mk = (): { synth: (c: unknown) => void; stop: () => void; bend: () => void } => ({ synth: (c) => got.push(c), stop() {}, bend() {} });
  const h = new SynthHand(0, 0.5, BAR);
  let x = 0.5;
  const silent: never[] = [];
  for (let t = 8; t <= 30; t += 8) (x += 0.024), h.move(t, x, silent);
  const s = mk();
  h.move(60, x, [s as never]);
  assert.deepEqual(got.filter((c) => (c as { kind: string }).kind === "flick"), [{ kind: "flick", dir: 1 }]);
  got.length = 0;
  for (let t = 68; t <= 140; t += 8) h.move(t, x, [s as never]);
  for (let t = 148; t <= 900; t += 8) h.move(t, x + 0.3 * Math.min(1, (t - 148) / 300), [s as never]);
  assert.ok(got.some((c) => (c as { kind: string; v?: number }).kind === "push" && (c as { v: number }).v > 0.5));
  const s2 = mk();
  got.length = 0;
  h.tick(1000, [s2 as never]);
  assert.ok(got.some((c) => (c as { kind: string }).kind === "push"), "the new note takes the push as it stands");
});

// ---- the engine (the fake context) ----

const ctxOf = installFakeAudio(5, true);
FakeAudioContext.prototype.decodeAudioData = function (this: FakeAudioContext) {
  const b = this.createBuffer(1, 4 * this.sampleRate, this.sampleRate);
  b.getChannelData(0)[100] = 0.5;
  return Promise.resolve(b);
} as never;
async function note(preset: string, voice: number, play: Record<string, unknown>) {
  setPreset(preset);
  const chip = new Chip();
  await chip.prepare([64, 60], [64]);
  const ctx = ctxOf();
  chip.note(60, 0, 0.05, voicing(voice, 5, true));
  const before = new Set(ctx.nodes);
  const sd = chip.note(64, 1, 2, voicing(voice, 5, true), { lead: true, touch: 0.5, ...play });
  const made = [...ctx.nodes].filter((x) => !before.has(x));
  return { sd, made };
}
const kinds = (made: FakeNode[]) => made.map((x) => x.kind).sort();

for (const [preset, kind, voices] of [["analog", "switchedOn", [0, 4]], ["chip", "classic", [0, 4]], ["sid64", "sid", [0, 4]], ["vocalSynth", "vocal", [0, 4]]] as const) {
  test(`D1158: ${preset}: without Play.hands the note is as before (no answer); with it the note answers the flick, the push and the shake`, async () => {
    for (const v of voices) {
      const off = await note(preset, v, {});
      assert.equal(off.sd.synth, undefined, `${preset} ${v}`);
      const on = await note(preset, v, { hands: { kind } });
      assert.ok(on.sd.synth, `${preset} ${v} answers the hands`);
      for (const c of [{ kind: "flick" }, { kind: "push", v: 1 }, { kind: "push", v: -1 }, { kind: "push", v: 0 }, { kind: "shake", e: 1 }, { kind: "shake", e: 0 }] as const) {
        assert.doesNotThrow(() => on.sd.synth!(c), `${preset} ${v} ${JSON.stringify(c)}`);
      }
      const again = await note(preset, v, {});
      assert.deepEqual(kinds(off.made), kinds(again.made), "the note without hands is the same every time");
    }
  });
}

// ---- the measured loudness (D508) ----

test("D508/D1158: the measured loudness: every gesture within 1.5 LU of today's note on the phone model (and on a computer), the flick and the shake audible", async () => {
  const { readFileSync } = await import("node:fs");
  const F = JSON.parse(readFileSync(new URL("./fixtures/d1154-synth-levels.json", import.meta.url), "utf8")) as Record<string, { phone: number; desk: number; start25k: number; start5k: number; wobCents: number | null; wobToday: number | null }>;
  assert.ok(Object.keys(F).length > 60, "the fixture is the calibration's (tools/touch/gesture/calib-synth.cjs)");
  for (const [k, v] of Object.entries(F)) {
    assert.ok(Math.abs(v.phone) <= 1.5, `${k}: ${v.phone} LU on the phone model`);
    assert.ok(Math.abs(v.desk) <= 1.7, `${k}: ${v.desk} LU on a computer`);
  }
  // audible: SWITCHED-ON's, SID 64's and VOCAL SYNTH's flicks add bright energy to the attack (the high band); the shakes move the pitch
  for (const k of ["son0-flick", "son4-flick", "sonhi0-flick", "sid0-flick", "sid4-flick", "voc0-flick", "voc4-flick"]) assert.ok(F[k].start5k >= 5, `${k}: +${F[k].start5k} dB above 5 kHz`);
  for (const k of ["sid0-flick", "sid4-flick", "voc0-flick", "voc4-flick", "son0-flick"]) assert.ok(F[k].start25k >= 2.5, `${k}: +${F[k].start25k} dB in 2-5 kHz`);
  for (const k of ["son0-shake", "son4-shake", "chip0-shake", "chip4-shake", "voc0-shake", "voc4-shake", "sid4-shake"]) assert.ok((F[k].wobCents ?? 0) >= (F[k].wobToday ?? 0) + 25, `${k}: ${F[k].wobCents} cents against today's ${F[k].wobToday}`);
});

test("D1069/D1158: TEST SCENES for each sound built: a scene with the switch (MECH.synth) on the sound's own piece", async () => {
  const { TEST_SCENES } = await import("../src/bench/test-scenes.ts");
  const synth = TEST_SCENES.filter((s) => s.mech === "synth");
  assert.deepEqual(synth.map((s) => s.sound).sort(), ["analog", "chip", "gameboy", "sid64", "tomita", "vocalSynth"]);
  HANDS_SCOPE.all = true;
  for (const s of synth) assert.ok(handsOf(s.sound), `${s.id}: a built sound`);
  HANDS_SCOPE.all = false;
});
