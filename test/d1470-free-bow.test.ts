/**
 * D1470-D1474, THE FREE BOW (MECH.freeBow, the developer view's STRING CONSORT): the bow's speed the loudness and colour on one rising
 * curve, a still thumb holding then settling softer, the vibrato following the thumb's rock, a lifted line's level relaxing, and the
 * glue (bowing.ts BowHand): a handover carries the level (a slur), level and vibrato sent to the note. MECH.freeBow off: nothing changes.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { AUDIBLE_BOW, BOW, colourOfDb, FREE_BOW, FreeBowLevel, levelDbOf, PASS, passOf, passWindowMs, relaxDb, STROKE, StrokeReader, strokeDb, VibFollow } from "../src/touch/bow.ts";
import { BowHand, freeBowNow } from "../src/bench/bowing.ts";
import { MECH } from "../src/bench/mechanics.ts";
import { setPreset } from "../src/touch/sound.ts";
import type { BowCmd } from "../src/touch/chip/damping.ts";
import { gameSource } from "./game-src.ts";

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
  for (let t = 416; t <= 6000; t += 16) f.step(t, 0, true);
  // D1562: a still upper bow settles to the floor too (AUDIBLE_BOW.topFloor); D1525 (topFloor off): it rings off (ringDb).
  assert.ok(Math.abs(f.db - AUDIBLE_BOW.floorDb) < 0.01, `upper line at the floor: ${f.db}`);
  (AUDIBLE_BOW as { topFloor: boolean }).topFloor = false;
  try {
    const r = new FreeBowLevel(0, 0);
    for (let t = 0; t <= 3000; t += 16) r.step(t, 0, true);
    assert.ok(r.db <= -AUDIBLE_BOW.ringDb + 0.01, `rang off: ${r.db}`);
  } finally { (AUDIBLE_BOW as { topFloor: boolean }).topFloor = true; }
  const b = new FreeBowLevel(0, 0, true);
  for (let t = 0; t <= 6000; t += 16) b.step(t, 0, true);
  assert.ok(Math.abs(b.db - AUDIBLE_BOW.floorDb) < 0.01, `bass held at its floor: ${b.db}`);
  (AUDIBLE_BOW as { on: boolean }).on = false;
  try {
    const o = new FreeBowLevel(0, 0);
    for (let t = 0; t <= 3000; t += 16) o.step(t, 0, true);
    assert.ok(o.db < -5 && o.db > FREE_BOW.dbStill - 0.01, `old: settled softer: ${o.db}`);
  } finally { (AUDIBLE_BOW as { on: boolean }).on = true; }
  const g = new FreeBowLevel(0, 0);
  for (let t = 0; t <= 400; t += 16) g.step(t, BOW.full, true);
  assert.ok(g.db > FREE_BOW.dbFull - 0.5, `rose to full: ${g.db}`);
  const h = new FreeBowLevel(0, 3);
  h.step(50, BOW.full, false);
  assert.equal(h.db, 3, "nothing before MIN_HOLD_S");
});

test("D1527, D1529: a ringing note darkens (ringK 0 to 1, upper lines only); a moving bow clears it; a rested bow is marked", () => {
  (AUDIBLE_BOW as { topFloor: boolean }).topFloor = false;
  try { ring(); } finally { (AUDIBLE_BOW as { topFloor: boolean }).topFloor = true; }
  // D1562: at the upper line's floor, darkened only to stillDarkK.
  const u = new FreeBowLevel(0, 0);
  for (let t = 0; t <= 6000; t += 16) u.step(t, 0, true);
  assert.ok(Math.abs(u.ringK - AUDIBLE_BOW.stillDarkK) < 0.01 && u.resting, `floor darkened to stillDarkK: ${u.ringK}`);
});
function ring() {
  const f = new FreeBowLevel(0, 0);
  for (let t = 0; t <= 400; t += 16) f.step(t, 0, true);
  assert.equal(f.ringK, 0, "no darkening while the stroke holds");
  for (let t = 416; t <= 3000; t += 16) f.step(t, 0, true);
  assert.ok(f.ringK > 0.95, `rung off fully dark: ${f.ringK}`);
  assert.equal(f.resting, true, "the bow is resting");
  f.step(3016, BOW.full, true);
  assert.equal(f.ringK, 0, "a moving bow clears the darkening");
  assert.equal(f.resting, false, "and is no longer resting");
  const b = new FreeBowLevel(0, 0, true);
  for (let t = 0; t <= 6000; t += 16) b.step(t, 0, true);
  assert.equal(b.ringK, 0, "the bass's floor is bowed, never darkened");
}

test("D1561: a turn's momentary slowness does not drop the level; a real slowing does, after levelHoldS", () => {
  const f = new FreeBowLevel(0, 0);
  for (let t = 0; t <= 600; t += 16) f.step(t, BOW.full, true);
  const top = f.db;
  for (let t = 616; t <= 600 + AUDIBLE_BOW.levelHoldS * 1000 - 20; t += 16) f.step(t, 0.02, true);
  assert.equal(f.db, top, "held through the turn");
  for (let t = 800; t <= 1400; t += 16) f.step(t, BOW.slow * 0.9, true);
  assert.ok(f.db < top - 3, `then falls: ${f.db}`);
});

test("D1560: a sway's turn within a held note is sent as a seamless change (inNote)", () => {
  const b = new BowHand(0, 110, 200, null, 0);
  const cmds: BowCmd[] = [];
  const sd = { bow: (c: BowCmd) => cmds.push(c) } as never;
  let x = 110;
  for (let t = 0; t <= 400; t += 16) b.move(t, (x += 6), [sd]);
  for (let t = 416; t <= 800; t += 16) b.move(t, (x -= 6), [sd]);
  const ch = cmds.filter((c) => c.kind === "change");
  assert.ok(ch.length >= 1 && ch.every((c) => c.kind === "change" && c.inNote), JSON.stringify(ch));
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
  assert.equal(b.startDb, out.db, "the slur carries the level on (no side: no stroke character)");
  const old = new BowHand(0, 0, 200);
  assert.equal(old.startDb, undefined, "the bow as before without THE FREE BOW");
});

test("D1478, D1495: the pass classifier: the same way one bow carried on (whichever thumb hands to which); Toward an on-string change, Away a lifted one", () => {
  // left thumb to right (path +1)
  assert.equal(passOf(1, 1, 1), "flow", "→ → along the path: one down-bow, seamless");
  assert.equal(passOf(1, -1, -1), "flow", "Both<, left to right: one up-bow, seamless (D1495: no louré)");
  assert.equal(passOf(1, 1, -1), "change", "→ ← converging: a bow change on the string");
  assert.equal(passOf(1, -1, 1), "lifted", "← → diverging: a lifted bow change");
  // right thumb to left (path -1)
  assert.equal(passOf(-1, -1, -1), "flow", "← ← along the path: one up-bow, seamless");
  assert.equal(passOf(-1, 1, 1), "flow", "Both>, right to left: one down-bow, seamless");
  assert.equal(passOf(-1, -1, 1), "change", "the right thumb ←, the left →: converging");
  assert.equal(passOf(-1, 1, -1), "lifted", "diverging");
  // no stroke: a slur
  assert.equal(passOf(1, 1, 0), "flow");
  assert.equal(passOf(-1, 0, 1), "flow");
  assert.ok(Math.abs(passWindowMs(0.3) - 100) < 1e-9);
  assert.equal(passWindowMs(3), PASS.maxS * 1000);
  assert.equal(passWindowMs(), PASS.maxS * 1000);
});

test("D1478 (fix C): a direction counts after about 1 mm of travel; a smaller wobble is no stroke and no turn", () => {
  const r = new StrokeReader(0, 100);
  let turns = 0;
  for (let t = 0; t < 1000; t += 16) if (r.push(t, 100 + (t % 32 ? 2.5 : -2.5))) turns++;
  assert.equal(r.first, 0, "a ±2.5 px wobble: no stroke");
  assert.equal(turns, 0);
  const s = new StrokeReader(0, 100);
  s.push(48, 100 + STROKE.minPx - 1);
  assert.equal(s.first, 0);
  s.push(64, 100 + STROKE.minPx);
  assert.equal(s.first, 1);
  s.push(80, 140);
  assert.equal(s.push(96, 140 - STROKE.minPx + 1), null, "back under 1 mm: no turn");
  assert.ok(s.push(112, 140 - STROKE.minPx), "back 1 mm: a turn");
  assert.equal(s.dir, -1);
  assert.equal(s.first, 1);
  // a thumb landing on the move (a brush): its first stroke at once
  const b = new StrokeReader(0, 100);
  b.push(16, 100 - STROKE.brushPx);
  assert.equal(b.first, -1);
  const late = new StrokeReader(0, 100);
  late.push(STROKE.brushMs + 16, 100 - STROKE.brushPx);
  assert.equal(late.first, 0, "a slow settle after the landing is no brush");
});

test("D1478: a stroke's character: down-bow heavier at the start and easing, up-bow lighter and growing; small", () => {
  assert.ok(strokeDb(1, 0) > 1 && strokeDb(-1, 0) < -1);
  assert.ok(strokeDb(1, 3) < 0 && strokeDb(-1, 3) > 0);
  for (const e of [0, 0.1, 0.5, 1, 3, 10]) assert.ok(Math.abs(strokeDb(1, e)) <= 2 && Math.abs(strokeDb(-1, e)) <= 2);
  assert.equal(strokeDb(0, 1), 0);
  // D1495: a long seamless bow settles back: the two directions level with each other
  assert.ok(Math.abs(strokeDb(1, 10)) < 0.2 && Math.abs(strokeDb(-1, 10)) < 0.2);
});

test("D1478 (fix B): the vibrato only near the resting height: a slide's note keeps its pitch", () => {
  const v = new VibFollow();
  let peak = 0;
  for (let t = 0; t <= 600; t += 8) v.push(t, 200 + 5 * Math.sin((2 * Math.PI * 5.5 * t) / 1000));
  for (let t = 608; t <= 900; t += 8) peak = Math.max(peak, Math.abs(v.push(t, 200 + 5 * Math.sin((2 * Math.PI * 5.5 * t) / 1000))));
  assert.ok(peak > 8, `a rock in place still a vibrato: ${peak}`);
  const w = new VibFollow();
  let last = 0;
  for (let t = 0; t <= 400; t += 8) last = w.push(t, 200 + Math.min(60, (t / 1000) * 400));
  assert.ok(Math.abs(last) < 1, `a slide of 60 px: the pitch back to the written note (${last} cents)`);
});

/** A free hand on the `side` thumb stroking `dir` on the screen (+1 →) at `pxS` from tMs for `ms`, recording what its sounds hear. */
const stroke = (h: BowHand, side: "left" | "right", dir: 1 | -1, t0: number, ms: number, cmds: BowCmd[], from = 110) => {
  const sd = { bow: (c: BowCmd) => cmds.push(c), stop: () => {} } as never;
  const sg = side === "left" ? 1 : -1;
  for (let t = t0 + 16, x = from; t <= t0 + ms; t += 16) h.move(t, (x += sg * dir * 4), [sd], undefined, 300);
};

test("D1478: a pass through the glue: decided by the new thumb's first stroke; the notes given way to let go as the pass asks", () => {
  for (const [lDir, rDir, want, how] of [
    [1, 1, "flow", "slur"],
    [-1, -1, "flow", "slur"],
    [1, -1, "change", "bow"],
    [-1, 1, "lifted", "bow"],
  ] as const) {
    const a = new BowHand(0, 110, 200, null, 0, "left");
    stroke(a, "left", lDir, 0, 400, []);
    const out = a.out(400)!;
    assert.equal(out.sdir, lDir);
    assert.equal(out.side, "left");
    const stops: (string | undefined)[] = [];
    const give = [{ stop: (_: unknown, h?: string) => stops.push(h) }] as never[];
    const b = new BowHand(400, 110, 200, null, 0, "right");
    b.joined(out, 400, give, 0.25);
    assert.equal(stops.length, 0, "the note given way to sounds on while undecided");
    const cmds: BowCmd[] = [];
    stroke(b, "right", rDir, 400, 64, cmds);
    assert.equal(b.passKind, want, `${lDir} ${rDir}`);
    assert.deepEqual(stops, [how]);
    if (want === "change") assert.ok(cmds.some((c) => c.kind === "change" && c.aud === 1));
    if (want === "lifted") assert.ok(cmds.some((c) => c.kind === "lifted" && c.spicc), "a short note bounced");
    if (want === "flow") assert.ok(!cmds.some((c) => c.kind === "change" || c.kind === "loure" || c.kind === "lifted"));
  }
});

test("D1478: a thumb landing still: the pass a slur (the quick taps slurred); the note given way to slurs out after PASS.holdS", () => {
  const a = new BowHand(0, 110, 200, null, 0, "left");
  stroke(a, "left", 1, 0, 300, []);
  const stops: (string | undefined)[] = [];
  const b = new BowHand(300, 110, 200, null, 0, "right");
  b.joined(a.out(300)!, 300, [{ stop: (_: unknown, h?: string) => stops.push(h) }] as never[], 0.2);
  const cmds: BowCmd[] = [];
  const sd = { bow: (c: BowCmd) => cmds.push(c) } as never;
  b.tick(300 + PASS.holdS * 1000 + 1, [sd]);
  assert.deepEqual(stops, ["slur"]);
  assert.equal(b.passKind, null);
  b.tick(300 + passWindowMs(0.2) + 1, [sd]);
  assert.equal(b.passKind, "flow");
  assert.ok(!cmds.some((c) => c.kind === "change" || c.kind === "lifted"));
  // the same thumb again (lift and land): no pass
  const c = new BowHand(600, 110, 200, null, 0, "right");
  const st2: (string | undefined)[] = [];
  c.joined(b.out(600)!, 600, [{ stop: (_: unknown, h?: string) => st2.push(h) }] as never[]);
  assert.deepEqual(st2, ["slur"]);
});

test("D1529: a note given way from a rung-off bow starts afresh (0 dB), not at the dying level; only with AUDIBLE_BOW on", () => {
  assert.match(gameSource(), /lb\?\.rested && AUDIBLE_BOW\.on \? 0 : relaxDb\(/);
});

test("D1563: a join's bow change read late (a slow start) is seamless; read at once it stays a real change", () => {
  const run = (step: number) => {
    const cmds: BowCmd[] = [];
    const sd = { bow: (c: BowCmd) => cmds.push(c) } as never;
    const a = new BowHand(0, 0, 200, null, 0);
    for (let t = 16, x = 0; t <= 400; t += 16) a.move(t, (x += 8), [sd]);
    const b = new BowHand(400, 180, 200, null, 0);
    b.joined(a.out(400)!, 400);
    for (let t = 416, x = 180; t <= 900; t += 16) b.move(t, (x -= step), [sd]);
    return cmds.filter((c) => c.kind === "change") as { aud: number; inNote?: boolean }[];
  };
  const quick = run(8), slow = run(0.6);
  assert.ok(quick.length && !quick[0].inNote, `the other way at once: a real change ${JSON.stringify(quick)}`);
  assert.ok(slow.length && slow[0].inNote, `the other way only slowly: seamless ${JSON.stringify(slow)}`);
});
