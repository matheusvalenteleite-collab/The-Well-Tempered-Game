// D2027: adding or removing a layer in LISTEN never lets the playing band read a mix whose samples are not yet loaded.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { swapMix } from "../src/workshop/atlas-listen/mix-swap.ts";

test("the old mix sounds while the new instruments load; the new one is set only after", async () => {
  let mix = "old";
  const seen: string[] = []; // what a note scheduled at each moment would read
  let release!: () => void;
  const load = () => {
    seen.push(`plan:${mix}`); // the load is planned under the new mix
    return new Promise<void>((r) => (release = r)).then(() => seen.push("loaded"));
  };
  const done = swapMix({ get: () => mix, set: (m) => (mix = m) }, "new", load, () => true);
  seen.push(`during:${mix}`); // the playing game's scheduler runs while the files arrive
  await Promise.resolve();
  seen.push(`during2:${mix}`);
  release();
  assert.equal(await done, true);
  seen.push(`after:${mix}`);
  assert.deepEqual(seen, ["plan:new", "during:old", "during2:old", "loaded", "after:new"]);
});

test("a later change takes over; a failed load still ends on a mix, never a half state", async () => {
  let mix = "a";
  const port = { get: () => mix, set: (m: string) => (mix = m) };
  assert.equal(await swapMix(port, "b", () => Promise.resolve(), () => false), false);
  assert.equal(mix, "a", "a superseded change leaves the mix alone");
  assert.equal(await swapMix(port, "c", () => Promise.reject(new Error("net")), () => true), true);
  assert.equal(mix, "c");
  const threw = await swapMix(port, "d", () => { throw new Error("plan"); }, () => true).catch(() => "threw");
  assert.equal(threw, "threw");
  assert.equal(mix, "c", "a plan that throws puts the old mix back");
});

test("the engine sets the mix only through swapMix (no setVoiceMix before the await)", () => {
  const s = readFileSync(new URL("../src/workshop/atlas-listen/engine.ts", import.meta.url), "utf8");
  const body = s.slice(s.indexOf("async setMix("), s.indexOf("/** Each voice's instrument now"));
  assert.match(body, /swapMix\(/);
  assert.doesNotMatch(body, /\bsetVoiceMix\(\s*voices/);
});
