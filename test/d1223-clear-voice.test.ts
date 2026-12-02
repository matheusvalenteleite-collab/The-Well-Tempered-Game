/**
 * D1223-D1224, CLEAR VOICE: the player's own line a little more distinct in the many-voiced pieces, by its colour (a presence
 * peak, a lighter bottom, a little nearer the middle), its loudness kept (each path's makeup), never the band's.
 *   - the measure (tools/touch/player-clear: render.cjs through the real engine on a phone, measure.py; fixtures/d1223-clear-voice.json):
 *     the chosen treatment holds the player's loudness on a phone and the mix's within 1 LU, and moves the line's colour away
 *     from the band's;
 *   - the switch: offered from three lines, on by default from five, the player's choice kept by piece;
 *   - the engine (the fake context): off, the player's bus exactly as before; on, the chain between it and the master's way
 *     in; the low shelf never on the lowest line; the makeup never a raise over CLEAR_MAX_DB.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FakeNode, installFakeAudio } from "./fake-audio.ts";

const store = new Map<string, string>();
(globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, String(v)), removeItem: (k: string) => void store.delete(k) };

type Row = { pFull: number; pPhone: number; mFull: number; mPhone: number; mLow: number; gEar: number; gPhone: number; tAll: [number, number]; tPhone: [number, number] };
const M: Record<string, Row> = JSON.parse(readFileSync(new URL("./fixtures/d1223-clear-voice.json", import.meta.url), "utf8"));
const CASES = ["k1alt", "k1cont", "et5ten", "k2alt", "f22alt", "f04ten", "f01alt"];

test("D1223: the measure: C holds the player's loudness on a phone and the mix's, and moves the line's colour from the band's", () => {
  for (const c of CASES) for (const k of ["off", "A", "B", "C"]) assert.ok(M[`${c}-${k}`], `${c}-${k} measured`);
  const d = (k: string, f: (r: Row) => number) => CASES.map((c) => f(M[`${c}-${k}`]) - f(M[`${c}-off`]));
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  // The player's line alone on the phone model: the mean within 0.25 LU, no seat up by more than 1.2 LU (the subtle rule,
  // D508) nor down by more than 1.5 (Kyrie I's alto on SWITCHED-ON, -1.3: its bright band leaves it the least to gain).
  assert.ok(Math.abs(mean(d("C", (r) => r.pPhone))) <= 0.25);
  for (const x of d("C", (r) => r.pPhone)) assert.ok(x <= 1.2 && x >= -1.5, `player ${x}`);
  // The mix: within 1 LU on both measures, every seat.
  for (const x of [...d("C", (r) => r.mPhone), ...d("C", (r) => r.mFull)]) assert.ok(Math.abs(x) <= 1, `mix ${x}`);
  // The colour: the line's centroid moved up from the band's (octaves, full range and through the phone), C more than A and B.
  const cen = (k: string) => mean(d(k, (r) => r.tAll[1]));
  const cenPhone = (k: string) => mean(d(k, (r) => r.tPhone[1]));
  assert.ok(cen("C") > 0.3 && cenPhone("C") > 0.1, `${cen("C")} ${cenPhone("C")}`);
  assert.ok(cen("C") > cen("B") && cen("B") > cen("A"));
  assert.ok(mean(d("C", (r) => r.tAll[0])) > mean(d("A", (r) => r.tAll[0])));
});

test("D1223, D1335: the switch: offered from five lines (where it is on), the player's choice kept by piece the player's choice kept by piece", async () => {
  const { clearOffered, clearDefault, clearOn, setClearOn, CLEAR_FROM, CLEAR_OFFERED_FROM } = await import("../src/touch/chip/player-clear.ts");
  store.clear();
  assert.equal(CLEAR_FROM, 5);
  assert.equal(CLEAR_OFFERED_FROM, 5);
  assert.equal(clearOffered(2), false);
  assert.equal(clearOffered(4), false, "D1335: not on a four-line piece");
  assert.equal(clearOffered(5), true);
  assert.equal(clearDefault(4), false);
  assert.equal(clearDefault(5), true);
  assert.equal(clearOn("bwv232-01", 13), true);
  assert.equal(clearOn("wtc1f01", 4), false);
  assert.equal(clearOn("wtc1f02", 2), false);
  setClearOn("bwv232-01", false);
  setClearOn("wtc1f01", true);
  setClearOn("wtc1f02", true);
  assert.equal(clearOn("bwv232-01", 13), false);
  assert.equal(clearOn("wtc1f01", 4), false, "D1335: never below five lines");
  assert.equal(clearOn("wtc1f02", 2), false, "never with two lines");
  assert.equal(clearOn("bwv232-05", 16), true, "another piece keeps its default");
});

test("D1223: the treatment: C chosen; the lowest line keeps its bottom; the makeup never a raise past CLEAR_MAX_DB", async () => {
  const { CLEAR, CLEAR_CANDIDATES, CLEAR_MAX_DB, CLEAR_MAX_CUT_DB, clearFor } = await import("../src/touch/chip/player-clear.ts");
  assert.deepEqual(CLEAR.spec, CLEAR_CANDIDATES.C);
  for (const s of Object.values(CLEAR_CANDIDATES)) {
    assert.ok(s.presDb > 0 && s.presDb <= 6 && s.lowDb <= 0 && s.width > 0 && s.width <= 1);
    for (const phone of [true, false]) {
      const x = clearFor({ ...s, db: 4, dbPhone: 4 }, false, phone);
      assert.equal(x.db, CLEAR_MAX_DB);
      assert.ok(clearFor({ ...s, db: -9, dbPhone: -9 }, false, phone).db >= -CLEAR_MAX_CUT_DB);
    }
    assert.equal(clearFor(s, true, true).lowDb, 0);
    assert.equal(clearFor(s, false, true).lowDb, s.lowDb);
    assert.equal(clearFor(s, false, true).db, s.dbPhone);
    assert.equal(clearFor(s, false, false).db, s.db);
  }
});

test("D1223: the engine: off, the player's bus as before; on, through the chain; off again, straight back", async () => {
  installFakeAudio(5);
  const { Chip } = await import("../src/touch/chip.ts");
  const { CLEAR } = await import("../src/touch/chip/player-clear.ts");
  const ch = new Chip();
  const mine = ch.mine as unknown as FakeNode;
  assert.deepEqual(mine.targets, [ch.bandIn]);
  assert.equal(ch.clearNow, null);
  ch.setClear(CLEAR.spec, false);
  assert.equal(mine.targets.length, 1);
  assert.notEqual(mine.targets[0], ch.bandIn);
  const g = mine.targets[0] as unknown as FakeNode;
  assert.equal(g.kind, "gain");
  const pres = g.targets[0] as FakeNode;
  const low = pres.targets[0] as FakeNode;
  assert.equal(pres.type, "peaking");
  assert.equal(low.type, "lowshelf");
  assert.equal((pres.gain as { value: number }).value, CLEAR.spec.presDb);
  assert.equal((low.gain as { value: number }).value, CLEAR.spec.lowDb);
  assert.ok(Math.abs((g.gain as { value: number }).value - 10 ** (CLEAR.spec.dbPhone / 20)) < 1e-9, "the phone's makeup on a phone");
  // the lowest line: the shelf flat, set in place
  ch.setClear(CLEAR.spec, true);
  assert.equal((low.gain as { value: number }).value, 0);
  assert.equal(mine.targets[0], g);
  ch.setClear(null);
  assert.deepEqual(mine.targets, [ch.bandIn]);
  assert.equal(ch.clearNow, null);
});

test("D1223: the switch is in the selection's right column, MORE BACH's pop-up and the pause, worded in every language", () => {
  const app = readFileSync(new URL("../src/bench/BenchApp.tsx", import.meta.url), "utf8");
  const sel = readFileSync(new URL("../src/bench/Selection.tsx", import.meta.url), "utf8");
  assert.match(app, /id="pause-clear"/);
  assert.match(app, /id="pop-clear"/);
  assert.match(app, /clear=\{clearKnob\}/);
  assert.match(app, /ch\.setClear\(!kimiko && clearOn\(f\.id, f\.voices\.length\) \? CLEAR\.spec : null/);
  assert.match(app, /ch\.setClear\(null\)/);
  assert.match(sel, /id="sel-clear-on"/);
  for (const l of ["es", "pt"]) assert.match(readFileSync(new URL(`../src/i18n/${l}.ts`, import.meta.url), "utf8"), /"CLEAR VOICE": "VOZ CLARA"/);
});
