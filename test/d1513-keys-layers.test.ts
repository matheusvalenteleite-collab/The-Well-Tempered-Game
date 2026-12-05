/**
 * D1513: the thumb's keys in layers. Step 1 (trill, mordent: MECH.thumbKeys) can reach players alone; gestures 3-8 and REPEAT's
 * three ways stay behind MECH.keysMore (the developer view only) till each is approved by ear.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { MECH_DEFAULTS } from "../src/bench/mechanics.ts";
import { ThumbKeys, type KeyEvent } from "../src/touch/thumb-keys.ts";

const src = (p: string) => readFileSync(new URL(`../src/bench/${p}`, import.meta.url), "utf8");

test("both off by default (the page switches step 1 on for players)", () => {
  assert.equal(MECH_DEFAULTS.thumbKeys, false);
  assert.equal(MECH_DEFAULTS.keysMore, false);
});

test("D1530: players get step 1 (thumbKeys); keysMore stays in the developer view", () => {
  const nm = src("new-mech.ts");
  assert.match(nm, /lockMech\(\{ bow: true, thumbKeys: true, \.\.\.\(unlocked\(\) \? \{[^}]*keysMore: true/);
  assert.doesNotMatch(nm, /lockMech\(\{[^)]*\} : \{\}\)[^;]*\);[\s\S]{0,0}keysMore: true, thumbKeys/);
});

test("the later layers read keysMoreNow: the son coupé and lean, the slides' ornaments, the repeat's ways", () => {
  assert.match(src("game/touch-input.ts"), /keys && keysMoreNow\(\) && keysSide\(/);
  assert.match(src("game/slides.ts"), /const kg = keysMoreNow\(\) \?/);
  const pg = src("proto-game.ts");
  assert.match(pg, /return keysMoreNow\(\) \? this\.repOrn : 0;/);
  assert.equal((pg.match(/return keysMoreNow\(\) && this\.repeatPass === 2/g) ?? []).length, 2);
  assert.match(src("game/thumb-keys-play.ts"), /turnRows: MECH\.keysMore \? MECH\.keysTurnRows : Infinity/);
});

test("without the turn (turnRows Infinity), up, down past, back stays a trill's notes: no other neighbour", () => {
  const k = new ThumbKeys({ x: 100, y: 200, t: 0 }, { reach: 4, quickMs: 50, steep: 1.5, settleMs: 25, rowPx: 40, slideRows: 0.7, stopMs: 250, turnRows: Infinity });
  const evs: KeyEvent[] = [];
  let t = 40;
  const leg = (y0: number, y1: number, ms: number) => {
    const n = Math.round(ms / 8);
    for (let i = 1; i <= n; i++) {
      const e = k.feed(100, y0 + ((y1 - y0) * i) / n, t + (ms * i) / n);
      if (e) evs.push(e);
    }
    t += ms;
  };
  leg(200, 193, 24);
  leg(193, 222, 60);
  leg(222, 200, 40);
  assert.ok(!evs.includes("other"), evs.join(","));
});
