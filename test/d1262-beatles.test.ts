/**
 * D1262: BEATLES is a sound of its own beside ABBEY ROAD (which is untouched): George's guitar, John's, the rock piano, Paul's bass,
 * the trumpet on five voices; one player a voice, every lane its patches name in its chain, seats derived from ABBEY ROAD's with the
 * same players.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { PATCHES, presetById } from "../src/touch/sound.ts";
import { BAND_CHAINS } from "../src/touch/band-fx.ts";
import { loadExtraSeats } from "../src/touch/extra-seats.ts";

test("D1262: BEATLES' line-up: one player a voice, no Moog, no Hammond and no piano (D1266: the third guitar), ABBEY ROAD's own untouched", () => {
  const b = presetById("beatles"), a = presetById("abbeyRoad");
  for (const [n, slots0] of Object.entries(b.by ?? {})) {
    const slots = slots0 ?? [];
    assert.equal(slots.length, Number(n));
    for (const sl of slots) assert.ok(PATCHES[sl[0]], sl[0]);
    assert.ok(!slots.some((sl) => sl[0] === "a2Moog" || sl[0] === "a2Hammond" || sl[0] === "a3Keys" || sl[0] === "a2Trumpet"));
  }
  assert.equal(a.by?.[4]?.[2]?.[0], "a2Hammond");
  assert.equal(a.by?.[3]?.[0]?.[0], "a2Moog");
  assert.deepEqual(b.by?.[4]?.map((s) => s[0]), ["a2Guitar", "a3John", "a3Hofner", "a3Bass"]);
});
test("D1262: every lane BEATLES' patches name is in its chain; the held bass is its Paul's", () => {
  const b = presetById("beatles");
  const lanes = BAND_CHAINS.beatles.lanes as Record<string, unknown>;
  for (const slots of Object.values(b.by ?? {})) for (const sl of slots ?? []) {
    const lane = (PATCHES[sl[0]] as { lane?: string }).lane;
    if (lane) assert.ok(lane in lanes, `${sl[0]} lane ${lane}`);
  }
  assert.equal((PATCHES.a3Bass as { sample?: string }).sample, "rockBassHeld");
});
test("D1262: the seats of the pieces with seats of their own are ABBEY ROAD's with the same players", async () => {
  await loadExtraSeats();
  const b = presetById("beatles");
  const seat = b.pieces?.["bwv1052-1"]?.[7];
  assert.ok(seat, "the concerto's seats derived");
  assert.ok(!seat.some((sl) => sl[0] === "a2Moog" || sl[0] === "a2Hammond"));
  assert.equal(b.pieces?.wtc1f04?.[5]?.[1]?.[0], "a3John"); // D1266: I/4's own seats: George, John (louder), the third guitar, the rock voice, Paul
});
