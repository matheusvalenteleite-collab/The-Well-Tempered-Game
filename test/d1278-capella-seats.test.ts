// D1278: CAPELLA's line-up by movement: every movement of the Mass seated, each line and each doubling seat on a real patch.
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras, loadPiece } from "../src/touch/fugue.ts";
import { capellaPieces } from "../src/touch/sound/capella-seats.ts";
import { PATCHES } from "../src/touch/sound/patches.ts";

const MASS = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20", "21", "22", "22b", "23", "24", "26", "27"].map((n) => `bwv232-${n}`);

test("D1278: every movement of the Mass has CAPELLA's line-up, a seat for each line and each doubling", async () => {
  await loadExtras();
  const pieces = capellaPieces("capSop", "capAlt", "capTen", "capBas");
  for (const id of MASS) {
    await loadPiece(id);
    const f = fugueById(id);
    assert.ok(f, id);
    const n = f.voices.length;
    const seats = pieces[id]?.[n];
    assert.ok(seats, `${id}: a line-up for ${n} lines`);
    const extra = Math.max(0, ...(f.bandVoices ?? []).map((b) => (b.as ? b.as.seat + 1 : 0)));
    assert.equal(seats.length, Math.max(n, extra), `${id}: ${n} lines and the doubling seats`);
    for (const [pid, pan] of seats) {
      assert.ok(PATCHES[pid], `${id}: ${pid} is a patch`);
      assert.ok(Math.abs(pan) <= 0.45, `${id}: ${pid} seated within ±0.45`);
    }
  }
});
