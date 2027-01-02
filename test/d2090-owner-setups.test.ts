/**
 * D2090, D2091, D2093 (the owner's set-ups of 6 Dec, made in Atlas LISTEN): BWV 887's fugue on BOSSA NOVA, BWV 862's on CHORINHO, and the
 * BEATLES line-up of BWV 54/3; D2094: the mixer's guests.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras } from "../src/touch/fugue.ts";
import { PIECE_SOUND } from "../src/touch/piece-sound.ts";
import { JOINED, PATCHES, PRESETS, patchFor, pieceLineUp, presetById, setPreset, setVoiceMix, type PatchId } from "../src/touch/sound.ts";
import { GUESTS, guestGain, guestsOf } from "../src/touch/sound/guests.ts";
import { compassOf, fitFor, rosterOf, shortName } from "../src/workshop/atlas-listen/ranges.ts";

await loadExtras();
const seats = (sound: string, id: string) => {
  const f = fugueById(id);
  return { f, ids: pieceLineUp(sound, f)!.slots.map((s) => s[0] as PatchId) };
};
const inRange = (id: PatchId, notes: readonly (readonly number[])[]) => {
  const c = compassOf(id);
  return !c || notes.every((n) => n[2] >= c[0] && n[2] <= c[1]);
};

test("D2090: BWV 887's fugue opens on BOSSA NOVA with his instruments, joined exactly as the Atlas mixer joins them", () => {
  assert.equal(PIECE_SOUND.wtc2f18, "bossaNova");
  const { f, ids } = seats("bossaNova", "wtc2f18");
  assert.deepEqual(ids, ["b2FluteGuitar", "b2Sax", "b2BassRhodes"]);
  setPreset("bossaNova");
  for (const [id, two] of Object.entries(JOINED)) {
    setVoiceMix({ preset: "bossaNova", count: 3, voices: [[...two], null, null] });
    const mix = patchFor(0, 3)!;
    assert.deepEqual(PATCHES[id as PatchId].continuo, mix.continuo, id);
    assert.equal(PATCHES[id as PatchId].sample, mix.sample, id);
    assert.equal(PATCHES[id as PatchId].level, mix.level, id);
  }
  setVoiceMix(null);
  // As he heard it: the flute is a semitone short on one note of the soprano (A♯3), which the guitar has with it.
  assert.equal(f.voices[0].filter((n) => n[2] < compassOf("b2Flute")![0]).length, 1);
  assert.ok(inRange("b2Guitar", f.voices[0]) && inRange("b2Sax", f.voices[1]) && inRange("b2Rhodes", f.voices[2]));
});

test("D2091: BWV 862's fugue opens on CHORINHO: flute, clarinet, cavaquinho, seven-string guitar", () => {
  assert.equal(PIECE_SOUND.wtc1f17, "chorinho");
  assert.deepEqual(seats("chorinho", "wtc1f17").ids, ["c2Flute", "c2Clarinet", "c2Cavaco", "c27"]);
});

test("D2093: BWV 54/3 on BEATLES: voice, two guitars, the Höfner; its opening sound unchanged; the names tell the twelve-string from the Höfner", () => {
  const { f, ids } = seats("beatles", "bwv54-3");
  assert.deepEqual(ids, ["a3Vox", "a3John", "a2Guitar", "a3Bass"]);
  ids.forEach((id, v) => assert.ok(inRange(id, f.voices[v]), `${id} plays voice ${v}`));
  assert.notEqual(PIECE_SOUND["bwv54-3"], "beatles");
  assert.equal(shortName("a3Bass"), "Höfner bass");
  assert.equal(shortName("a3Hofner"), "Twelve-string guitar");
  assert.equal(PATCHES.a3Bass.sample, "paulBass");
});

test("D2094: the mixer shows a joined seat as its two instruments and offers each band's guests in their compass", () => {
  assert.ok(!rosterOf("bossaNova").some((id) => id in JOINED));
  assert.deepEqual(fitFor("bossaNova", "b2BassRhodes", [40, 50]).slice(0, 2), ["b2Bass", "b2Rhodes"]);
  for (const s of Object.keys(GUESTS)) {
    assert.equal(presetById(s).id, s);
    for (const g of guestsOf(s)) {
      assert.ok(PATCHES[g].sample, `${g} is recorded`);
      assert.ok(compassOf(g), `${g} has a compass, so it is never offered a line it cannot play`);
      assert.ok(!rosterOf(s).includes(g), `${g} is a guest on ${s}`);
    }
  }
  assert.ok(PRESETS.length > 0);
  // A trimmed guest is the same instrument at another level; at home it is untouched.
  setPreset("bachBrass");
  setVoiceMix({ preset: "bachBrass", count: 4, voices: [null, null, null, ["trioBassoon"]] });
  assert.equal(patchFor(3, 4)!.level, PATCHES.trioBassoon.level * guestGain("bachBrass", "trioBassoon"));
  assert.equal(patchFor(3, 4)!.sample, "trioBassoon");
  setVoiceMix(null);
  assert.equal(guestGain("oboeTrio", "trioBassoon"), 1);
  // The tenor and the bass of CHORINHO: the clarinet for the one, a second choice for the other.
  assert.ok(fitFor("chorinho", "c2Cavaco", [50, 68]).includes("c2Clarinet"));
  assert.ok(fitFor("chorinho", "c27", [40, 58]).length >= 2);
});
