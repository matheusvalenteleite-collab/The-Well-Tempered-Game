/** D1959, then D1977: saving retired. The save controls are gone from the UI (its leftover code went with D2167). */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const bench = readFileSync(new URL("../src/bench/BenchApp.tsx", import.meta.url), "utf8");

test("D1977: no save entry point is left in BenchApp", () => {
  for (const needle of ['id="take-save-box"', 'id="pop-takes"', "<TakesPanel", "SAVE THIS PERFORMANCE"]) {
    assert.ok(!bench.includes(needle), `${needle} is gone`);
  }
});
