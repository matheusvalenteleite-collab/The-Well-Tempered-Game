/**
 * D1470-D1474, THE FREE BOW (MECH.freeBow, the developer view's STRING CONSORT): the bow's speed the loudness and colour on one rising
 * curve, a still thumb holding then settling softer, the vibrato following the thumb's rock, a lifted line's level relaxing, and the
 * glue (bowing.ts BowHand): a handover carries the level (a slur), level and vibrato sent to the note. MECH.freeBow off: nothing changes.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { BOW, colourOfDb, FREE_BOW, FreeBowLevel, levelDbOf, relaxDb, VibFollow } from "../src/touch/bow.ts";
import { BowHand, freeBowNow } from "../src/bench/bowing.ts";
import { MECH } from "../src/bench/mechanics.ts";
import { setPreset } from "../src/touch/sound.ts";
import type { BowCmd } from "../src/touch/chip/damping.ts";

test("D1470: one rising curve: faster is louder, from a still bow's floor to the top's ceiling (about 18 dB)", () => {
  let last = -Infinity;
  for (const s of [0, BOW.still, 0.1, BOW.slow, 0.3, BOW.normal, 1, BOW.full, 3, FREE_BOW.top, 9]) {
    const d = levelDbOf(s);
    assert.ok(d >= last - 1e-9, `monotone at ${s}`);
    last = d;
  }
  assert.equal(levelDbOf(0), FREE_BOW.dbStill);
  assert.ok(Math.abs(levelDbOf(BOW.normal)) < 1e-9, "an ordinary bow is today's level");
  assert.equal(levelDbOf(99), FREE_BOW.dbTop);
  assert.ok(FREE_BOW.dbTop - FREE_BOW.dbStill >= 15);
  assert.equal(colourOfDb(FREE_BOW.dbStill), -1);
  assert.equal(colourOfDb(FREE_BOW.dbFull), 1);
  assert.equal(colourOfDb(0), 0);
});

test("D1470: a still thumb holds its level REST_AFTER_S, then settles softer; a fast bow rises quickly", () => {
  const f = new FreeBowLevel(0, 0);
  for (let t = 0; t <= 400; t += 16) f.step(t, 0, true);
  assert.ok(Math.abs(f.db) < 1e-9, "held while still under REST_AFTER_S");
  for (let t = 416; t <= 3000; t += 16) f.step(t, 0, true);
  assert.ok(f.db < -5 && f.db > FREE_BOW.dbStill - 0.01, `settled softer: ${f.db}`);
  const g = new FreeBowLevel(0, 0);
  for (let t = 0; t <= 400; t += 16) g.step(t, BOW.full, true);
  assert.ok(g.db > FREE_BOW.dbFull - 0.5, `rose to full: ${g.db}`);
  const h = new FreeBowLevel(0, 3);
  h.step(50, BOW.full, false);
  assert.equal(h.db, 3, "nothing before MIN_HOLD_S");
});

test("D1471: the vibrato follows the thumb's rock, within ±vibMax; a slow drift and a jitter give none", () => {
  const v = new VibFollow();
  let peak = 0;
  for (let t = 0; t <= 2000; t += 8) peak = Math.max(peak, Math.abs(v.push(t, 200 + 5 * Math.sin((2 * Math.PI * 5.5 * t) / 1000))));
  assert.ok(peak > 8 && peak <= FREE_BOW.vibMax, `a ±5 px rock at 5.5 Hz: ${peak} cents`);
  const w = new VibFollow();
  let drift = 0;
  for (let t = 0; t <= 3000; t += 8) drift = Math.max(drift, Math.abs(w.push(t, 200 + (t / 1000) * 3)));
  assert.equal(drift, 0, "a slow drift (3 px/s) is no vibrato");
  const j = new VibFollow();
  let jit = 0;
  for (let t = 0; t <= 1000; t += 8) jit = Math.max(jit, Math.abs(j.push(t, 200 + (t % 16 ? 0.3 : -0.3))));
  assert.equal(jit, 0);
});

test("D1470: a lifted line relaxes back toward today's", () => {
  assert.equal(relaxDb(6, 0), 6);
  assert.ok(relaxDb(6, 3000) < 1);
});

test("D1472-D1474: the glue: off by default; a free hand sends level and vibrato; a handover carries the level", () => {
  assert.equal(MECH.freeBow, false);
  setPreset("stringConsort");
  assert.equal(freeBowNow(), false);
  const cmds: BowCmd[] = [];
  const sd = { bow: (c: BowCmd) => cmds.push(c) } as never;
  const a = new BowHand(0, 0, 200, null, 0);
  for (let t = 16, x = 0; t <= 600; t += 16) a.move(t, (x += 8), [sd], undefined, 300 + (t % 64 < 32 ? 4 : -4));
  const lv = cmds.filter((c) => c.kind === "level") as { db: number }[];
  assert.ok(lv.length && lv[lv.length - 1].db > 3, `a quick bow (0.5 bar widths a second … faster) louder: ${lv.at(-1)?.db}`);
  assert.ok(cmds.some((c) => c.kind === "vib" && Math.abs(c.cents) > 3), "the rock a vibrato");
  const out = a.out(600)!;
  assert.ok((out.db ?? 0) > 3);
  const b = new BowHand(600, 0, 200, null, 0);
  b.joined(out, 600);
  assert.equal(b.startDb, out.db, "the slur carries the level on");
  const old = new BowHand(0, 0, 200);
  assert.equal(old.startDb, undefined, "the bow as before without THE FREE BOW");
});
