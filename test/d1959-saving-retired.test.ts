/** D1959: saving retired for now. The save controls are gated behind SAVING_ENABLED (false); the code and stored data stay. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SAVING_ENABLED } from "../src/bench/saving.ts";

const bench = readFileSync(new URL("../src/bench/BenchApp.tsx", import.meta.url), "utf8");

test("D1959: saving is off", () => {
  assert.equal(SAVING_ENABLED, false);
});

test("D1959: every save entry point in BenchApp sits behind SAVING_ENABLED", () => {
  const gated = (needle: string) => {
    const at = bench.indexOf(needle);
    assert.ok(at > 0, needle);
    return bench.slice(Math.max(0, at - 400), at).includes("SAVING_ENABLED");
  };
  assert.ok(gated('id="take-save-box"'), "SAVE THIS PERFORMANCE");
  assert.ok(gated('id="pop-takes"'), "pop-up SAVED PERFORMANCES");
  assert.ok(gated("<TakesPanel"), "the panel");
  assert.match(bench, /takes=\{SAVING_ENABLED \?/, "piece card SAVED PERFORMANCES");
});
