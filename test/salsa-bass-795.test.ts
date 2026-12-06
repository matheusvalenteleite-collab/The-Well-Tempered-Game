/**
 * Dnew-claude-salsa-bass-refit-1: BWV 795 (Sinfonia 9) on SALSA, the bass fell too far back (owner). Measured on the phone model
 * (tools/touch/bass-phone/render.cjs, measure.py; real engine, offline): the bass 4.3 LU under the alto before; with +3 dB 1.5 under
 * (computer bass 4 LU over the voices), so +2.5 dB. This fails if the bass seat's raise is dropped or the top voices' seats are touched
 * (the brass duet the owner liked), and if the bass seat falls under the standing 6 LU rule's equivalent in dB.
 */
import { before, test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras } from "../src/touch/fugue.ts";
import { PIECE_VOICE_DB, pieceLineUp, presetById } from "../src/touch/sound.ts";

before(async () => {
  await loadExtras();
});

test("SALSA BWV 795: the bass seat is raised at least 2 dB, the brass duet's seats untouched", () => {
  const f = fugueById("bwv795")!;
  const l = pieceLineUp("salsa", f)!;
  assert.ok(l, "a line-up");
  const base = presetById("salsa").by![3]!;
  assert.ok((PIECE_VOICE_DB.salsa?.bwv795?.[2] ?? 0) >= 2, "bass trim");
  assert.ok((l.slots[2][2] ?? 1) >= (base[2][2] ?? 1) * 10 ** (2 / 20) - 1e-9, "bass seat level");
  assert.equal(l.slots[2][0], "s2Bass");
  for (const v of [0, 1]) assert.equal(l.slots[v][2] ?? 1, base[v][2] ?? 1, `voice ${v} untouched`);
  assert.equal(PIECE_VOICE_DB.salsa?.bwv795?.[0], undefined);
  assert.equal(PIECE_VOICE_DB.salsa?.bwv795?.[1], undefined);
});
