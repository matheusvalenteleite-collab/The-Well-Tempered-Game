/**
 * D1117: THE PASSACAGLIA AND FUGUE IN C MINOR, BWV 582, one piece in FANTASIAS AND FUGUES: four voices from Metzger's Mutopia file, 292 bars of 3/4 after
 * the upbeat; the ground's statements marked as subject 1 wherever it is (none in variation 15), and the fugue as a double fugue: the subject (the ground's
 * first half from its second note, 7 notes) with the first countersubject as subject 2; the second countersubject not marked.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras } from "../src/touch/fugue.ts";
import { MORE_SECTIONS } from "../src/bench/lite.ts";
import { PIECE_SOUND } from "../src/touch/piece-sound.ts";
import { pieceWord } from "../src/bench/piece-word.ts";

await loadExtras();
const f = fugueById("bwv582");
const barOf = (on: number) => f.bars.filter((b) => b.on <= on).at(-1)!.n;

test("D1117: one piece, in ORGAN › PRELUDES AND FUGUES (D1131; before, the last of FANTASIAS AND FUGUES), four voices, 292 bars, on PIPE ORGAN", () => {
  assert.deepEqual(MORE_SECTIONS.find((s) => s.id === "organpf")!.ids, ["bwv582"]);
  assert.ok(!MORE_SECTIONS.find((s) => s.id === "keyboard")!.ids.includes("bwv582"));
  assert.equal(f.voices.length, 4);
  assert.equal(f.bars.at(-1)!.n, 292);
  assert.equal(f.bars[0].n, 0);
  assert.equal(pieceWord(f), "PASSACAGLIA");
  assert.equal(PIECE_SOUND.bwv582, "chamberOrgan");
});

test("D1117: the ground's twenty statements in the passacaglia (not in variation 15), in the pedal but for variations 11-14", () => {
  const ground = f.entries.filter((e) => (e.theme ?? 1) === 1 && barOf(e.on) < 169);
  assert.equal(ground.length, 20);
  const voiceAt = (v: number) => ground.find((e) => barOf(e.on) === 8 * v)!.voice;
  assert.deepEqual([11, 12, 13, 14].map(voiceAt), [0, 0, 1, 2]);
  assert.ok(!ground.some((e) => barOf(e.on) === 120));
  assert.ok([1, 2, 3, 10, 16, 20].every((v) => voiceAt(v) === 3));
});

test("D1117: the fugue a double fugue: twelve subjects of seven notes, each from its bar's first beat, and the first countersubject ten times as subject 2", () => {
  const fugue = f.entries.filter((e) => barOf(e.on) >= 169);
  const s1 = fugue.filter((e) => (e.theme ?? 1) === 1);
  const s2 = fugue.filter((e) => e.theme === 2);
  assert.deepEqual(s1.map((e) => barOf(e.on)), [169, 174, 181, 186, 192, 198, 209, 221, 234, 246, 256, 272]);
  for (const e of s1) {
    assert.equal(e.notes.length, 7);
    assert.equal(f.bars.find((b) => b.n === barOf(e.on))!.on, e.on);
  }
  assert.equal(s2.length, 10);
  assert.ok(!f.entries.some((e) => e.theme === 3), "the second countersubject not marked");
});

test("D1139: on the full organ throughout (the owner's B): the manuals on the plenum, the pedal the plenum's; the player starts on piston III", async () => {
  const { register } = await import("node:module");
  register("./tsx-hooks.mjs", import.meta.url);
  const { presetById, PATCHES } = await import("../src/touch/sound.ts");
  assert.deepEqual(presetById("chamberOrgan").pieces!.bwv582![4]!.map(([p]) => p), ["orgPleno", "orgPleno", "orgPleno", "orgPedalPleno"]);
  const { startPiston } = await import("../src/touch/RegistrationStops.tsx");
  const { defaultPistons } = await import("../src/touch/registration.ts");
  assert.equal(startPiston("bwv582", "chamberOrgan", 0, defaultPistons("chamberOrgan"), PATCHES.orgPleno), 2);
});
