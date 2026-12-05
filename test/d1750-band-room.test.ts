/**
 * D1750, THE BAND MAKES ROOM (MECH.bandRoom) and D1751, THE FREE BREATH (MECH.freeBreath): the automatic balance under the
 * player's free loudness (nearby band lines lifted, the bass always somewhat, the player's presence dipped; nothing at a normal
 * level), and the winds' messa di voce per instrument and register. Both off for every player (developer view only).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { BandRoom, ROOM_MAKE, roomDipDb, roomLiftDb } from "../src/touch/room-make.ts";
import { BREATH_DB, breathRangeOf, freeBreathDb, freeBreathTone } from "../src/touch/touch-expr.ts";
import { MECH_DEFAULTS, PAGE_MECH } from "../src/bench/mechanics.ts";
import { readFileSync } from "node:fs";

test("D1750: at the player's normal level (and a mezzo swell) the band is untouched", () => {
  for (const rise of [-6, 0, ROOM_MAKE.startDb]) for (const m of [36, 60, 72]) assert.equal(roomLiftDb(rise, m, 66), 0);
  assert.equal(roomDipDb(0), -0);
});

test("D1750: a loud line lifts the band lines near it, fewer far away, capped; the bass always somewhat", () => {
  const near = roomLiftDb(12, 64, 67), mid = roomLiftDb(12, 54, 67), far = roomLiftDb(12, 90, 67);
  assert.ok(near > mid && mid > far, `${near} > ${mid} > ${far}`);
  assert.equal(far, 0);
  assert.ok(roomLiftDb(30, 66, 66) <= ROOM_MAKE.capDb);
  assert.ok(roomLiftDb(12, 40, 79) > 0, "the bass is lifted though two octaves away");
  assert.ok(roomDipDb(12) < 0 && roomDipDb(40) >= -ROOM_MAKE.dipMaxDb);
});

test("D1750: the room follows the loudest live note and forgets it when let go or past its end", () => {
  let now = 0;
  const gains: { value: number; target?: number }[] = [];
  const ctx = {
    get currentTime() {
      return now;
    },
    createGain: () => {
      const g = { value: 1, target: undefined as number | undefined, setTargetAtTime(v: number) { g.target = v; } };
      gains.push(g);
      return { gain: g, connect: () => {} };
    },
    createBiquadFilter: () => ({ gain: { value: 0, setTargetAtTime() {} }, frequency: { value: 0 }, Q: { value: 0 }, type: "", connect: () => {} }),
  } as unknown as BaseAudioContext;
  const room = new BandRoom(ctx);
  const dest = {} as AudioNode;
  room.band(dest, 64);
  const a = {}, b = {};
  room.report(a, 10, 66, 5);
  assert.ok((gains[0].target ?? 1) > 1, "lifted");
  assert.equal(room.now().rise, 10);
  room.report(b, 4, 66, 5);
  assert.equal(room.now().rise, 10, "the loudest counts");
  room.clear(a);
  assert.equal(room.now().rise, 4);
  now = 6;
  assert.equal(room.now().rise, 0, "past its end");
});

test("D1751: the free breath is a real messa di voce, as each instrument's players can", () => {
  const fl = breathRangeOf("flute16", 76);
  assert.ok(fl.up + fl.down >= 16, "about 18 dB in a flute's middle register");
  assert.ok(fl.up > BREATH_DB);
  assert.ok(breathRangeOf("flute16", 62).up < fl.up, "a flute cannot be loud low");
  assert.ok(breathRangeOf("flute16", 86).down < fl.down, "nor very soft high");
  assert.ok(breathRangeOf("bossaAltoFlute", 58).up < breathRangeOf("bossaAltoFlute", 64).up, "an alto flute's low register");
  assert.ok(breathRangeOf("bossaAltoFlute", 64).up > breathRangeOf("flute16", 64).up, "a fourth lower than a flute's");
  assert.ok(breathRangeOf("baroqueOboe", 60).down < breathRangeOf("baroqueOboe", 70).down, "an oboe's lowest notes not very soft");
  assert.equal(freeBreathDb(fl, 0), 0);
  assert.equal(freeBreathDb(fl, 1), fl.up);
  assert.equal(freeBreathDb(fl, -1), -fl.down);
  assert.ok(freeBreathTone(fl, 1) > 0 && freeBreathTone(fl, -1) < 0, "louder brighter, softer rounder");
});

test("D1750-D1751: off for every player, on in the developer view only, the band's notes routed only when on", () => {
  assert.equal(MECH_DEFAULTS.bandRoom, false);
  assert.equal(MECH_DEFAULTS.freeBreath, false);
  assert.ok(PAGE_MECH.includes("bandRoom") && PAGE_MECH.includes("freeBreath"));
  const nm = readFileSync(new URL("../src/bench/new-mech.ts", import.meta.url), "utf8");
  assert.match(nm, /unlocked\(\) \? \{[^}]*bandRoom: true, freeBreath: true/);
  const chip = readFileSync(new URL("../src/touch/chip.ts", import.meta.url), "utf8");
  assert.match(chip, /if \(MECH\.bandRoom && midi !== undefined\)/);
});
