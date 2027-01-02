/**
 * D1125: THE BIG CHORUSES ON THE TWO SYNTHESIZED SOUNDS (a listening page, workshop/listening/mass-chorus-sound/; no default changes): SWITCHED-ON
 * ("analog") and SID 64 seat every line of the Mass's ten-to-twenty-line choruses on a simple timbre of its family (sound.ts anaVoice… and
 * sidVoice…, tools/touch/octaves/family-seats.ts FAMILY_SEATS and FAMILY_PLACES), in an orderly spread: the voices in the middle, the strings
 * left, the winds right, the brass (and the timpani) behind on the right, the continuo in the middle. Nothing else uses the new patches.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras } from "../src/touch/fugue.ts";
import { PATCHES, presetById, setPreset, type PatchId } from "../src/touch/sound.ts";
import { SEATS } from "../src/touch/seats/more-bach.ts";
import { Chip, VOICE_CAP } from "../src/touch/chip.ts";
import { installFakeAudio } from "./fake-audio.ts";
import { FAMILY_PLACES, familyPlace } from "../tools/touch/octaves/family-seats.ts";

await loadExtras();
const MASS = ["bwv232-01", "bwv232-04", "bwv232-05", "bwv232-09", "bwv232-12", "bwv232-14", "bwv232-17", "bwv232-18", "bwv232-21", "bwv232-22", "bwv232-22b", "bwv232-23"];
const NEW: Record<string, Record<string, PatchId>> = {
  analog: { voice: "anaVoice", wood: "anaWind", strings: "anaString", brass: "anaBrass", timp: "anaTimp", continuo: "anaBass" },
  sid64: { voice: "sidVoice", wood: "sidWind", strings: "sidString", brass: "sidBrass", timp: "sidTimp", continuo: "sidFloor" },
};

test("D1125: the family timbres are synthesized (no recordings), dry, and used by no preset's own slots", () => {
  for (const ids of Object.values(NEW))
    for (const id of Object.values(ids)) {
      assert.ok(PATCHES[id], id);
      assert.equal(PATCHES[id].sample, undefined, `${id}: synthesized`);
      assert.equal(PATCHES[id].send, undefined, `${id}: dry`);
    }
  const own = new Set(Object.values(NEW).flatMap((x) => Object.values(x)));
  for (const [sound, rows] of Object.entries(SEATS))
    for (const [piece, byCount] of Object.entries(rows))
      for (const slots of Object.values(byCount))
        if (!NEW[sound]) for (const [id] of slots!) assert.ok(!own.has(id), `${sound} ${piece}: ${id}`);
  for (const p of ["analog", "sid64"]) for (const id of presetById(p).slots!) assert.ok(!own.has(id), `${p}'s slots`);
});

test("D1125: every line of the twelve big choruses seated on its family's timbre; the spread: voices middle, strings left, winds right, brass behind right, continuo middle", () => {
  for (const sound of ["analog", "sid64"]) {
    const ids = NEW[sound];
    for (const id of MASS) {
      const f = fugueById(id);
      const n = f.voices.length;
      assert.ok(f.families && f.families.length === n && n >= 10, id);
      const row = SEATS[sound]?.[id]?.[n];
      assert.ok(row, `${sound} ${id}`);
      assert.equal(row.length, n);
      f.families.forEach((fam, v) => {
        const [patch, pan, gain] = row[v];
        const timp = fam === "brass" && /^timpani/i.test(f.voiceNames[v]);
        assert.equal(patch, ids[timp ? "timp" : fam], `${sound} ${id} ${f.voiceNames[v]}`);
        if (fam === "voice") assert.ok(Math.abs(pan) <= 0.14 + 1e-9, "voices in the middle");
        if (fam === "strings") assert.ok(pan < 0, "strings left");
        if (fam === "wood") assert.ok(pan > 0, "winds right");
        if (fam === "brass") (assert.ok(pan >= 0.6), assert.equal(gain, FAMILY_PLACES[sound].rear, "brass behind"));
        if (fam === "continuo") assert.equal(pan, 0);
      });
    }
  }
  // Only the big choruses: no other piece has a row for these sounds.
  for (const sound of ["analog", "sid64"]) assert.deepEqual(Object.keys(SEATS[sound]).sort(), [...MASS].sort());
  assert.equal(familyPlace("orchestraOrgan", "wood", 0, 3), null, "the other sounds keep their own voicing");
});

test("D1125: on a phone the synthesized sounds hold the larger cap (VOICE_CAP.phone, 32) even for a big chorus; the sustained recordings' chorus cap stays 28", () => {
  installFakeAudio(5, true);
  const chip = new Chip();
  chip.bigChorus = true;
  for (const s of ["analog", "sid64", "chip"]) {
    setPreset(s);
    assert.equal(chip.cap, VOICE_CAP.phone, s);
  }
  setPreset("orchestraOrgan");
  assert.equal(chip.cap, VOICE_CAP.phoneChorus);
  assert.equal(VOICE_CAP.phone, 32);
});
