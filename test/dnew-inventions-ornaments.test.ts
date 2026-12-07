/**
 * Dnew-claude-inventions-ornaments-1: the Inventions and Sinfonias (BWV 772-801) already play the print's ornaments, through
 * ornament-play.ts's ORNAMENT_ALIAS (bwv772.. to inven01.., bwv787.. to sinfo01..) onto data/wtc/ornaments.json, so the MORE BACH specs
 * need no keepOrnaments. This locks the per-piece counts (none in Inventions 6, 8, 13, 14 and Sinfonias 3, 10, 12: none in the print).
 * Sinfonia 7's bar 43 and Sinfonia 13's bars 3 and 7 are Mutopia-only signs the Bach-Gesellschaft does not print (D874, ADDED): kept out.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ORNAMENT_ALIAS } from "../src/touch/ornament-play.ts";

const rows = JSON.parse(readFileSync(new URL("../data/wtc/ornaments.json", import.meta.url), "utf8")) as Record<string, unknown[]>;
const COUNTS = [6, 22, 11, 2, 43, 0, 18, 0, 5, 25, 25, 18, 0, 0, 24, 4, 3, 0, 1, 93, 1, 0, 4, 1, 0, 3, 0, 2, 2, 1];

test("Inventions and Sinfonias: ornaments played per piece", () => {
  for (let i = 0; i < 30; i++) {
    const id = `bwv${772 + i}`, key = ORNAMENT_ALIAS[id];
    assert.ok(key, `${id} has an alias`);
    assert.equal((rows[key] ?? []).length, COUNTS[i], id);
  }
});
