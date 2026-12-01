/**
 * D1261: ABBEY ROAD as the Beatles is developer-only and off: a player's page leaves the preset as it was; every lane and patch the
 * line-up names exists; no seat adds a voice.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { PATCHES, presetById } from "../src/touch/sound.ts";
import { BAND_CHAINS } from "../src/touch/band-fx.ts";
import { BEATLES_BY, applyBeatles } from "../src/bench/beatles.ts";

test("D1261: with no unlock and no switch the Beatles line-up is not applied", () => {
  const before = presetById("abbeyRoad").by;
  assert.equal(applyBeatles(), false);
  assert.equal(presetById("abbeyRoad").by, before);
  assert.equal(before?.[4]?.[2]?.[0], "a2Hammond");
});
test("D1261: every patch and lane of the line-up exists, one player a voice", () => {
  for (const [n, slots] of Object.entries(BEATLES_BY)) {
    assert.equal(slots.length, Number(n));
    for (const sl of slots) {
      assert.ok(PATCHES[sl[0]], sl[0]);
      const lane = (PATCHES[sl[0]] as { lane?: string }).lane;
      if (lane) assert.ok(lane in (BAND_CHAINS.abbeyRoad.lanes ?? {}), `${sl[0]} lane ${lane}`);
    }
  }
});
