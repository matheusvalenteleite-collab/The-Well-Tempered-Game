// D2172 (step 6.5 of the plan): a fault in a loop reaches the error screen; the screen's light is asked for and let go.
import assert from "node:assert/strict";
import { test } from "node:test";
import { fatal, onFatal, safely } from "../src/touch/fatal.ts";

test("a loop's fault is told to the error screen, and thrown on where there is none", () => {
  const told: unknown[] = [];
  const fault = new Error("x");
  const turn = safely(() => {
    throw fault;
  });
  assert.throws(turn, /x/);
  const log = console.error;
  console.error = () => {};
  onFatal((e) => told.push(e));
  try {
    turn();
    fatal(fault);
  } finally {
    onFatal(null);
    console.error = log;
  }
  assert.deepEqual(told, [fault, fault]);
  assert.throws(turn, /x/);
});
