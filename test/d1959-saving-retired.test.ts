/** D1959, then D1977: saving retired. The flag stays false; the save controls are gone from the UI (the takes library stays as inert code). */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SAVING_ENABLED } from "../src/bench/saving.ts";

const bench = readFileSync(new URL("../src/bench/BenchApp.tsx", import.meta.url), "utf8");

test("D1959: saving is off", () => {
  assert.equal(SAVING_ENABLED, false);
});

test("D1977: no save entry point is left in BenchApp", () => {
  for (const needle of ['id="take-save-box"', 'id="pop-takes"', "<TakesPanel", "SAVE THIS PERFORMANCE"]) {
    assert.ok(!bench.includes(needle), `${needle} is gone`);
  }
});
