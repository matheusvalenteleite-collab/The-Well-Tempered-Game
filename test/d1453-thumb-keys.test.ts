/**
 * D1453, THE THUMB'S KEYS (src/touch/thumb-keys.ts): the neighbour sounds at once on a quick steep first leg, each turn of the
 * thumb plucks the next note, a stop on the neighbour settles on the main note, a slow drift stays plain, and a long first leg is
 * a slide (abort), not an ornament.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { ThumbKeys, type KeyEvent } from "../src/touch/thumb-keys.ts";

const TH = { reach: 4, quickMs: 50, steep: 1.5, settleMs: 25, rowPx: 40, slideRows: 0.7, stopMs: 250, turnRows: 0.5 };
const start = () => new ThumbKeys({ x: 100, y: 200, t: 0 }, TH);

/** Feed points every `dt` ms from (x, y0) to (x, y1); the events returned. */
function leg(k: ThumbKeys, t0: number, y0: number, y1: number, ms: number, dt = 8): { evs: KeyEvent[]; t: number } {
  const evs: KeyEvent[] = [];
  const n = Math.max(1, Math.round(ms / dt));
  for (let i = 1; i <= n; i++) {
    const e = k.feed(100, y0 + ((y1 - y0) * i) / n, t0 + (ms * i) / n);
    if (e) evs.push(e);
  }
  return { evs, t: t0 + ms };
}

test("a quick steep first leg plucks the neighbour at once (up: the note above)", () => {
  const k = start();
  const a = leg(k, 40, 200, 192, 24);
  assert.deepEqual(a.evs, ["aux"]);
  assert.equal(k.dir, 1);
  assert.equal(k.started, true);
});

test("each turn of the thumb plucks the next note; a trill alternates", () => {
  const k = start();
  const evs: KeyEvent[] = [];
  let t = 40;
  let y = 200;
  for (let i = 0; i < 6; i++) {
    const to = i % 2 ? 200 : 193;
    const r = leg(k, t, y, to, 30);
    evs.push(...r.evs);
    t = r.t;
    y = to;
  }
  assert.deepEqual(evs, ["aux", "main", "aux", "main", "aux", "main"]);
  assert.equal(k.notes, 6);
});

test("stopped on the neighbour, the main note after stopMs", () => {
  const k = start();
  const r = leg(k, 40, 200, 193, 24);
  assert.deepEqual(r.evs, ["aux"]);
  assert.equal(k.tick(r.t + 100), null);
  assert.equal(k.tick(r.t + 260), "main");
  assert.equal(k.started, false);
  assert.equal(k.finished, 2);
});

test("a slow drift stays plain", () => {
  const k = start();
  const r = leg(k, 40, 200, 192, 400, 16);
  assert.deepEqual(r.evs, []);
  assert.equal(k.started, false);
});

test("the landing's roll (within settleMs) starts nothing", () => {
  const k = start();
  assert.equal(k.feed(100, 193, 10), null);
  assert.equal(k.started, false);
});

test("a sideways sway is no ornament", () => {
  const k = start();
  assert.equal(k.feed(110, 196, 40), null);
  assert.equal(k.feed(120, 192, 60), null);
  assert.equal(k.started, false);
});

test("a first leg running on past slideRows is a slide: abort, then nothing", () => {
  const k = start();
  const r = leg(k, 40, 200, 160, 60, 6);
  assert.deepEqual(r.evs, ["aux", "abort"]);
  assert.equal(k.dead, true);
  assert.equal(k.started, false, "no longer under way: the slide's moves pass on to the slide");
  assert.equal(k.feed(100, 200, r.t + 20), null);
});

test("after an ornament and a rest, the same note takes another", () => {
  const k = start();
  let r = leg(k, 40, 200, 193, 24);
  r = leg(k, r.t, 193, 200, 24);
  assert.deepEqual(r.evs, ["main"]);
  assert.equal(k.tick(r.t + 80), null);
  assert.equal(k.started, false);
  const again = leg(k, r.t + 100, 200, 207, 24);
  assert.deepEqual(again.evs, ["aux"]);
  assert.equal(k.dir, -1);
  assert.equal(k.ornaments, 2);
});

test("D1455: up, down past the note, back: upper, main, lower, main (a turn)", () => {
  const k = start();
  const evs: KeyEvent[] = [];
  let r = leg(k, 40, 200, 193, 24);
  evs.push(...r.evs);
  r = leg(k, r.t, 193, 222, 60);
  evs.push(...r.evs);
  r = leg(k, r.t, 222, 200, 40);
  evs.push(...r.evs);
  assert.deepEqual(evs, ["aux", "main", "other", "main"]);
  assert.equal(k.notes, 4);
});

test("D1455: stopped on the lower note, the main note after stopMs", () => {
  const k = start();
  let r = leg(k, 40, 200, 193, 24);
  r = leg(k, r.t, 193, 222, 60);
  assert.deepEqual(r.evs, ["main", "other"]);
  assert.equal(k.tick(r.t + 260), "main");
  assert.equal(k.finished, 4);
});

test("D1455: a trill's turn back short of the far side stays a trill", () => {
  const k = start();
  let r = leg(k, 40, 200, 193, 24);
  r = leg(k, r.t, 193, 205, 30);
  assert.deepEqual(r.evs, ["main"]);
  r = leg(k, r.t, 205, 193, 30);
  assert.deepEqual(r.evs, ["aux"]);
});
