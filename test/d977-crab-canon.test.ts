/**
 * D977, D2087: the crab canon (bwv1079-3a) has its ribbon in play ("I like the crab canon suggestion, build A"): each segment
 * appears in the leader's order, then turns back to front as it drops, landing exactly on the second line's notes.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fugueById, loadExtras } from "../src/touch/fugue.ts";
import { echoPairs } from "../src/touch/canon-echo.ts";
import { ribbonShapes } from "../src/touch/canon-ribbon.ts";

test("a true crab canon: every note is answered backwards at the same pitch, and every segment turns", async () => {
  await loadExtras();
  const f = fugueById("bwv1079-3a"), [A] = f.voices;
  const pairs = echoPairs(f);
  assert.equal(pairs.length, A.length);
  for (const { a, b } of pairs) assert.ok(a.on + a.dur + b.on === f.length && a.midi === b.midi && a.dur === b.dur);
  const shapes = ribbonShapes(f);
  assert.ok(shapes.length > 1 && shapes.every((s) => s.retro));
  assert.equal(shapes.reduce((n, s) => n + s.T.length, 0), pairs.length);
  // no words in play, and no address flag left
  const e = readFileSync(new URL("../src/touch/canon-ribbon.ts", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  assert.ok(!/k\.text\(|fillText|crabmid/.test(e));
});
