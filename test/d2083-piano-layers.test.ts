// D2083: PIANO plays the grand's four recorded strengths, crossfaded by touch, with the key-release noises; the bands' pianos stay as they were.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { decodedBytes, noteInfo, planFor, SAMPLED, sampledMidis } from "../src/touch/sampled.ts";
import { PATCHES, PRESETS } from "../src/touch/sound.ts";
import { landing } from "../src/touch/touch-expr.ts";

const G = SAMPLED.pianoGrand;

test("D2083: PIANO is one instrument with four layers and a release; no trial sounds, the bands' pianos unchanged", () => {
  assert.equal(PATCHES.pianoSampled.sample, "pianoGrand");
  assert.deepEqual(PRESETS.filter((p) => /piano/i.test(p.id)).map((p) => p.id), ["pianoSampled"]);
  for (const id of ["jqPiano", "salPiano", "choPiano", "abPiano", "bnPiano"] as const) assert.equal(PATCHES[id].sample, "piano", id);
  assert.deepEqual(G.layers!.map((l) => l.set), ["grandV3", "grandSoftB", "grand", "grandV15"]);
  for (let i = 1; i < G.layers!.length; i++) assert.ok(G.layers![i].at > G.layers![i - 1].at, "ascending");
  assert.equal(G.release, "grandRel");
});

test("D2083: every layer and release has each of the grand's 22 keys, trimmed in order of strength", () => {
  const keys = sampledMidis("grand");
  assert.equal(keys.length, 22);
  for (const set of ["grandV3", "grandSoftB", "grandV15", "grandRel"]) assert.deepEqual(sampledMidis(set), keys, set);
  for (const k of keys) {
    const [a, b, d] = ["grandV3", "grandSoftB", "grandV15"].map((s) => noteInfo(s, k)!.db!);
    assert.ok(a > b && b > 0 && d < 0, `key ${k}: ${a} ${b} ${d}`);
  }
});

test("D2083: all of it fits the phone's memory (D540: 25 MB), every key wanted", () => {
  const slim = PRESETS.find((p) => p.id === "pianoSampled")!.slim!;
  const all = Array.from({ length: 73 }, (_, i) => 28 + i);
  const mb = decodedBytes(planFor(G, all, []).map((e) => ({ ...e, slim: { rate: slim.rate, maxS: slim.pluckedS } }))) / 1e6;
  assert.ok(mb > 10 && mb < 25, `${mb.toFixed(1)} MB`);
});

test("D2083: a soft touch asks for its own level (the layers are trimmed alike); the bands' two-layer grand still makes up its 2 dB", () => {
  const l = landing("piano", 0.05, 60, PATCHES.pianoSampled, false);
  assert.equal(l.layer, "soft");
  assert.ok(Math.abs(20 * Math.log10(l.level!) - l.vel!) < 1e-9);
  const b = landing("piano", 0.05, 60, PATCHES.jqPiano, false);
  assert.ok(20 * Math.log10(b.level!) - b.vel! > 0.5);
});

test("D2083: another sound lets the piano's layers go", () => {
  assert.match(readFileSync(new URL("../src/touch/chip/plans.ts", import.meta.url), "utf8"), /inst\.layers \?\? \[\]\)\.map\(\(l\) => l\.set\)/);
});
