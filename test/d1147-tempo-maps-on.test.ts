/**
 * D1147: tempo changes are on for every player wherever the piece's text requires them (the owner: "tempo changes can be turned on
 * in the game, since they only occur in pieces which Bach explicitly required"). Every map is the piece's own (`own`), played with
 * the developer switch off; only the invented test map (WTC I no. 2) stays behind it, and an own map never carries a test entry.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { TEMPO_MAPS } from "../src/touch/tempo-map.ts";
import { tempoMapSpecOf } from "../src/bench/tempo-map-flag.ts";
import { MECH } from "../src/bench/mechanics.ts";

test("D1147: every real tempo map plays with the developer switch off; the test map does not", () => {
  assert.equal(MECH.tempoMap, false, "the developer switch is off by default");
  for (const [id, m] of Object.entries(TEMPO_MAPS)) {
    const test = m.entries.some((e) => e.source === "dev-test");
    if (test) {
      assert.ok(!m.own, `${id}: a map with invented test entries is never a player's`);
      assert.equal(tempoMapSpecOf(id), undefined, `${id}: off for players`);
    } else {
      assert.equal(m.own, true, `${id}: a tempo change the piece requires is on for every player`);
      assert.ok(tempoMapSpecOf(id), `${id}: played with the switch off`);
    }
  }
});
