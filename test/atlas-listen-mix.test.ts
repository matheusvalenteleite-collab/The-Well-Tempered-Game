/**
 * The Atlas LISTEN mixer (Dnew-claude-atlas-listen-1): the game's sound untouched with no mix; a mix gives a voice its instruments
 * (the first in its seat, the others joined in unison); the choices are the sound's own instruments that can play the voice.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { MIX_DOUBLE_LEVEL, PATCHES, PRESETS, ownPatchIdFor, patchFor, patchIdFor, sampledNow, setPreset, setVoiceMix, type PatchId } from "../src/touch/sound.ts";
import { compassOf, fitFor, rosterOf, shortName } from "../src/atlas-listen/ranges.ts";

test("atlas mixer: no mix, every sound's voices as before", () => {
  setVoiceMix(null);
  for (const p of PRESETS) {
    setPreset(p.id);
    for (const n of [1, 2, 3, 4, 5])
      for (let v = 0; v < n; v++) assert.equal(patchIdFor(v, n), ownPatchIdFor(v, n), `${p.id} ${v}/${n}`);
  }
});

test("atlas mixer: a voice's instruments, the first in its seat and the others joined", () => {
  setPreset("chorinho");
  const own = [0, 1, 2, 3].map((v) => ownPatchIdFor(v, 4)!);
  const before = patchFor(1, 4);
  setVoiceMix({ preset: "chorinho", count: 4, voices: [null, [own[1], own[0]], null, null] });
  assert.equal(patchIdFor(1, 4), own[1]);
  const p = patchFor(1, 4)!;
  assert.equal(p.continuo?.length, 1);
  assert.equal(p.continuo![0].from, -1);
  assert.equal(p.continuo![0].level, MIX_DOUBLE_LEVEL);
  assert.ok(!p.sub && !p.under && !p.double, "the joined instruments take the continuo's way only");
  assert.equal(patchIdFor(0, 4), own[0], "a voice not mixed keeps its own");
  assert.equal(patchIdFor(1, 3), ownPatchIdFor(1, 3), "the mix holds for its number of voices only");
  // Swapped: the other instrument alone.
  setVoiceMix({ preset: "chorinho", count: 4, voices: [null, [own[0]], null, null] });
  assert.equal(patchIdFor(1, 4), own[0]);
  setVoiceMix(null);
  assert.equal(patchFor(1, 4), before);
});

test("atlas mixer: a mixed instrument's samples load", () => {
  // Any sampled instrument put on a voice is loaded with the sound (sampledNow), wherever it came from.
  const sampled = (Object.keys(PATCHES) as PatchId[]).filter((id) => PATCHES[id].sample);
  setPreset("chorinho");
  const foreign = sampled.find((id) => !sampledNow().includes(PATCHES[id].sample!))!;
  setVoiceMix({ preset: "chorinho", count: 4, voices: [[ownPatchIdFor(0, 4)!, foreign], null, null, null] });
  assert.ok(sampledNow().includes(PATCHES[foreign].sample!), foreign);
  setVoiceMix(null);
  assert.ok(!sampledNow().includes(PATCHES[foreign].sample!));
});

test("atlas mixer: choices fit the voice's notes", () => {
  for (const p of PRESETS) {
    const roster = rosterOf(p.id);
    for (const id of roster) assert.ok(shortName(id).length > 0, id);
    const own = roster[0];
    if (!own) continue;
    const low = [30, 40, 50];
    const out = fitFor(p.id, own, low);
    assert.equal(out[0], own, "the voice's own instrument first, always");
    for (const id of out.slice(1)) {
      const c = compassOf(id);
      assert.ok(!c || (c[0] <= 30 && c[1] >= 50), `${p.id}: ${id} cannot play 30–50`);
    }
  }
  assert.deepEqual(compassOf("c2Flute" as PatchId), [59, 96]);
  assert.ok(!fitFor("chorinho", "c27" as PatchId, [40, 50]).includes("c2Flute" as PatchId), "a flute never takes a bass line");
});
