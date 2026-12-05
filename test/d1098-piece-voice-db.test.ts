/**
 * D1098-D1099: a voice measured weak on its sound in one piece (PIECE_VOICE_DB: an alto or tenor, D1098; the bass, D1099)
 * raised there by its seat's level, never more than 6 dB; every other piece and sound as before.
 */
import { before, test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras } from "../src/touch/fugue.ts";
import { PIECE_VOICE_DB, pieceLineUp, presetById } from "../src/touch/sound.ts";

before(async () => {
  await loadExtras();
});

test("D1098: the trims are raises of at most 6 dB, on real presets and pieces", () => {
  for (const [sound, pieces] of Object.entries(PIECE_VOICE_DB)) {
    assert.equal(presetById(sound).id, sound, sound);
    for (const [id, voices] of Object.entries(pieces)) {
      // D1600: the one prelude entry (I/2 FLUTE & HARP's cello, +12 dB, measured by the masking check) is a rule fix of its own; the cap of 6 is for the fugues
      const f = fugueById(id) ?? (id === "wtc1p02" ? { voices: [0, 1] } : undefined);
      assert.ok(f, id);
      for (const [v, db] of Object.entries(voices)) {
        assert.ok(db > 0 && db <= (id === "wtc1p02" ? 12 : 6), `${sound} ${id} ${v}`);
        assert.ok(Number(v) >= 1 && Number(v) < f!.voices.length, `${id}: voice ${v}`);
      }
    }
  }
});

test("D1098: the trimmed seat's level is its own times the trim; the others untouched", () => {
  for (const [sound, pieces] of Object.entries(PIECE_VOICE_DB)) {
    for (const [id, voices] of Object.entries(pieces)) {
      const f = fugueById(id)!;
      const l = pieceLineUp(sound, f);
      assert.ok(l, `${sound} ${id}: a line-up`);
      const base = presetById(sound).pieces?.[id]?.[f.voices.length] ?? presetById(sound).by?.[f.voices.length];
      assert.ok(base);
      f.voices.forEach((_, v) => {
        const want = (base![v][2] ?? 1) * 10 ** ((voices[v] ?? 0) / 20);
        assert.ok(Math.abs((l!.slots[v][2] ?? 1) - want) < 1e-9, `${sound} ${id} voice ${v}`);
        assert.equal(l!.slots[v][0], base![v][0]);
      });
    }
  }
});
