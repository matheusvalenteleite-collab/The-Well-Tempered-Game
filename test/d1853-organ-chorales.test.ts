/**
 * D1853: ORGAN CHORALES, a new MORE section inside ORGAN (collection "ochorale"): BWV 720, 723, 724 (Mutopia 716, 700, 701,
 * Urs Metzger from the Peters Bach-Album, public domain), MORE tab only, provisional, no note added (unisons of two layers merged, D363).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);
const PIECES: Record<string, { n: number; meter: string; voices: number }> = {
  bwv693: { n: 455, meter: "4/4", voices: 4 },
  bwv720: { n: 1222, meter: "4/4", voices: 3 },
  bwv721: { n: 966, meter: "2/2", voices: 4 },
  bwv727: { n: 365, meter: "4/4", voices: 4 },
  bwv734: { n: 924, meter: "4/4", voices: 3 },
  bwv735: { n: 1597, meter: "4/4", voices: 4 },
  bwv751: { n: 518, meter: "3/2", voices: 3 },
  bwv723: { n: 518, meter: "4/4", voices: 4 },
  bwv724: { n: 420, meter: "3/4", voices: 4 },
};

test("D1853: the section ORGAN CHORALES holds them, MORE only", () => {
  const sec = MORE_SECTIONS.find((s) => s.id === "ochorale")!;
  assert.equal(sec.title, "ORGAN CHORALES");
  // D2168: 693, 723 and 751 set aside.
  assert.deepEqual(sec.ids, ["bwv720", "bwv721", "bwv724", "bwv727", "bwv734", "bwv735"]);
  for (const id of sec.ids) {
    assert.equal(liteTabOf(id), "MORE");
    assert.equal(fugueById(id).collection, "ochorale");
  }
});

test("D1853: note totals (lines plus band), voices and metre", () => {
  for (const [id, want] of Object.entries(PIECES)) {
    const f = fugueById(id);
    assert.equal(total(f), want.n, id);
    assert.equal(f.voices.length, want.voices, id);
    assert.equal(f.meter, want.meter, id);
    assert.match(f.credit ?? "", /(PUBLIC DOMAIN|CC BY-SA 2\.5).*PROVISIONAL/i, id);
  }
});

test("D1853: SOURCE.md names the licence and says provisional", () => {
  for (const n of ["693", "720", "721", "723", "724", "727"]) {
    const p = `data/sources/bach-${n}/SOURCE.md`;
    assert.ok(existsSync(p), p);
    const s = readFileSync(p, "utf8");
    assert.match(s, /Public Domain|CC BY-SA 2\.5/);
    assert.match(s, /provisional/i);
  }
});
