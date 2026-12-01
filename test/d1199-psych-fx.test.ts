/**
 * D1199, PSYCH'S GUITAR PLAIN AT THE TAP, ITS EFFECTS BY GESTURE (PSYCH_FX.on, off for every player): the pure model
 * (src/touch/psych-fx.ts: the echo by the hold, the fuzz by the push, latched, the wah's pedal from the swing), who gets it
 * (guitaring.ts fxNow, guitarPlay), and the engine on the fake context (the pedalboard built only on the player's fuzz guitar with
 * Play.guitar.fx, in the lane "guitarFx"; without it every note as before).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { FakeAudioContext, type FakeNode, installFakeAudio } from "./fake-audio.ts";
import { CRUNCH, ECHO, echoAt, FUZZ, FxHand, fuzzOf, PSYCH_FX, WAH, wahHz } from "../src/touch/psych-fx.ts";
import { BAND_CHAINS, KRAUT2_FUZZ_DB, KRAUT2_FUZZ_DRIVE, KRAUT2_FUZZ_IN_DB } from "../src/touch/band-fx.ts";
import { Chip, voicing } from "../src/touch/chip.ts";
import { setPreset } from "../src/touch/sound.ts";
import { lockMech, resetMech } from "../src/bench/mechanics.ts";
import { fxNow, GuitarHand, guitarPlay } from "../src/bench/guitaring.ts";

test("D1199: the echo: none for a tap, opening from ECHO.startS to full at ECHO.fullS; a join's carry at once", () => {
  assert.equal(echoAt(0), 0);
  assert.equal(echoAt(0.25), 0);
  assert.equal(echoAt(ECHO.startS), 0);
  assert.ok(echoAt((ECHO.startS + ECHO.fullS) / 2) > 0.4 && echoAt((ECHO.startS + ECHO.fullS) / 2) < 0.6);
  assert.equal(echoAt(ECHO.fullS), 1);
  assert.equal(echoAt(10), 1);
  assert.equal(echoAt(0, 0.7), 0.7);
  for (let s = 0; s < 3; s += 0.01) assert.ok(echoAt(s + 0.01) >= echoAt(s));
});

test("D1199: the fuzz by the push (either way), full at FUZZ_STEP.full; the wah's pedal from heel to toe", () => {
  assert.equal(fuzzOf(0), 0);
  assert.equal(fuzzOf(-0.3), fuzzOf(0.3));
  assert.equal(fuzzOf(1), 1);
  assert.equal(wahHz(0), WAH.heel);
  assert.ok(Math.abs(wahHz(1) - WAH.toe) < 1e-6);
  assert.ok(wahHz(0.5) > WAH.heel && wahHz(0.5) < WAH.toe);
});

test("D1199: the plain tap is the band lane's own crunch (today's tap without the echo); the fuzz the same pedal driven harder", () => {
  assert.equal(CRUNCH.inDb, KRAUT2_FUZZ_IN_DB);
  assert.equal(CRUNCH.drive, KRAUT2_FUZZ_DRIVE);
  assert.ok(Math.abs(CRUNCH.outDb - KRAUT2_FUZZ_DB) <= 1, "the tap's level as today's (its echo taken away)");
  assert.ok(FUZZ.inDb >= CRUNCH.inDb + 20);
  const lane = BAND_CHAINS.krautrock.lanes.guitarFx;
  assert.ok(lane && lane.every((s) => s.kind === "place"), "the pedalboard's lane: its place only");
});

test("D1199: the thumb's reading: a still thumb plain; a push steps on the fuzz and it stays as the thumb comes back; a to-and-fro rocks the wah", () => {
  const f = new FxHand(0, 0.5);
  let r = f.read(500, 0.5, 0, 0);
  assert.deepEqual(r, { fuzz: 0, wah: 0, pos: 0.5 });
  r = f.read(600, 0.7, 0.5, 0);
  assert.ok(r.fuzz > 0.8);
  r = f.read(2000, 0.5, 0, 0);
  assert.ok(r.fuzz > 0.8, "latched");
  // the pedal follows the swing about the average
  const g = new FxHand(0, 0.5);
  let lo = 1;
  let hi = 0;
  for (let t = 10; t < 2000; t += 10) {
    const p = g.read(t, 0.5 + 0.05 * Math.sin((2 * Math.PI * 5 * t) / 1000), 0, 0.8).pos;
    if (t > 500) (lo = Math.min(lo, p)), (hi = Math.max(hi, p));
  }
  assert.ok(lo < 0.2 && hi > 0.8, `${lo} ${hi}`);
});

test("D1199: who has it: PSYCH's fuzz guitar with the guitarist's hands and PSYCH_FX on; nothing else", () => {
  setPreset("krautrock");
  const fuzz = voicing(3, 5, true).patch;
  const clean = voicing(2, 5, true).patch;
  try {
    lockMech({ guitar: true });
    PSYCH_FX.on = false;
    assert.equal(fxNow(fuzz), false);
    assert.equal(guitarPlay(fuzz).fx, undefined);
    PSYCH_FX.on = true;
    assert.equal(fxNow(fuzz), true);
    assert.ok(guitarPlay(fuzz).fx);
    assert.equal(fxNow(clean), false);
    setPreset("abbeyRoad");
    assert.equal(fxNow(fuzz), false);
    setPreset("krautrock");
    lockMech({ guitar: false });
    assert.equal(fxNow(fuzz), false);
  } finally {
    PSYCH_FX.on = false;
    resetMech();
  }
});

test("D1199: the GuitarHand sends the pedalboard's reading only when asked (fx), the bend as before", () => {
  const got: unknown[] = [];
  const bends: number[] = [];
  const sd = { guitar: (c: unknown) => void got.push(c), bend: (c: number) => void bends.push(c) } as never;
  const plain = new GuitarHand(0, 0.5, 250);
  for (let t = 10; t < 800; t += 10) plain.move(t, 0.5 + Math.min(0.2, t / 2000), [sd]);
  assert.equal(got.length, 0);
  assert.ok(bends.length > 0);
  const fx = new GuitarHand(0, 0.5, 250, true);
  for (let t = 10; t < 800; t += 10) fx.move(t, 0.5 + Math.min(0.2, t / 2000), [sd]);
  assert.ok(got.length > 0 && (got.at(-1) as { kind: string; fuzz: number }).kind === "fx");
  assert.ok((got.at(-1) as { fuzz: number }).fuzz > 0.3);
});

const ctxOf = installFakeAudio(5, true);
FakeAudioContext.prototype.decodeAudioData = function (this: FakeAudioContext) {
  const b = this.createBuffer(1, 4 * this.sampleRate, this.sampleRate);
  b.getChannelData(0)[100] = 0.5;
  return Promise.resolve(b);
} as never;
async function fuzzNote(play: Record<string, unknown>) {
  setPreset("krautrock");
  const chip = new Chip();
  await chip.prepare([64, 60], [64]);
  const ctx = ctxOf();
  chip.note(60, 0, 0.05, voicing(3, 5, true));
  const before = new Set(ctx.nodes);
  const sd = chip.note(64, 1, 2, voicing(3, 5, true), { lead: true, touch: 0.5, ...play });
  const made = [...ctx.nodes].filter((x) => !before.has(x));
  return { sd, made };
}
const kinds = (made: FakeNode[]) => made.map((x) => x.kind + ("type" in x ? `:${(x as unknown as { type: string }).type}` : "")).sort();

test("D1199: the engine: the pedalboard (two clips, a wah, a ping-pong echo) only with Play.guitar.fx; without it the note as before; the commands answered", async () => {
  const a = await fuzzNote({ guitar: {} });
  const b = await fuzzNote({ guitar: {} });
  assert.deepEqual(kinds(a.made), kinds(b.made));
  const on = await fuzzNote({ guitar: { fx: { beat: 0.5 } } });
  const count = (m: FakeNode[], f: (k: string) => boolean) => kinds(m).filter(f).length;
  assert.equal(count(on.made, (k) => k.includes("shaper")) - count(a.made, (k) => k.includes("shaper")), 2);
  assert.equal(count(on.made, (k) => k.toLowerCase().includes("delay")) - count(a.made, (k) => k.toLowerCase().includes("delay")), 2);
  assert.equal(count(on.made, (k) => k.endsWith(":bandpass")) - count(a.made, (k) => k.endsWith(":bandpass")), 1);
  on.sd.guitar!({ kind: "fx", fuzz: 1, wah: 1, pos: 0.3 });
  on.sd.guitar!({ kind: "hard" });
  on.sd.stop(1.5);
  on.sd.guitar!({ kind: "fx", fuzz: 0, wah: 0, pos: 0.5 });
  // a band note (not the player's) never has it, even if asked
  const band = await fuzzNote({ lead: false, guitar: { fx: { beat: 0.5 } } });
  assert.equal(count(band.made, (k) => k.includes("shaper")), count(a.made, (k) => k.includes("shaper")));
});

test("D1241: released: play.html's load (applyGuitarTilt) turns PSYCH's pedalboard on with the guitarist's hands", async () => {
  const store = new Map<string, string>();
  (globalThis as unknown as { localStorage: Storage }).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) } as Storage;
  const { applyGuitarTilt } = await import("../src/bench/new-mech.ts");
  try {
    PSYCH_FX.on = false;
    assert.equal(applyGuitarTilt(), true);
    assert.equal(PSYCH_FX.on, true);
  } finally {
    PSYCH_FX.on = false;
    resetMech();
  }
});

test("D1240: the shake is the boldest gesture: a modest shake is the whole wah (GAIN), the band a resonant one swept over three octaves", () => {
  assert.ok(WAH.gain >= 2);
  assert.ok(Math.log2(WAH.toe / WAH.heel) >= 2.8);
  assert.ok(WAH.q >= 4);
  const f = new FxHand(0, 0.5);
  assert.equal(f.read(100, 0.5, 0, 0.4).wah, Math.min(1, 0.4 * WAH.gain));
});
