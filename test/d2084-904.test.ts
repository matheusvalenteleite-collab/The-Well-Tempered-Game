/** D2084: the Fantasia and Fugue in A minor, BWV 904, whole (111 and 80 bars), in place of the fragment of D1683. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fugueById, loadExtras } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";

await loadExtras();
const F = fugueById("bwv904"), G = fugueById("bwv904-2");
const all = (f: typeof F) => [...f.voices.flat(), ...(f.bandVoices ?? []).flatMap((b) => b.notes)];

test("D2084: whole: bars, metres and every note of the source, sounding to the end", () => {
  assert.deepEqual([F.bars.length, F.meter, all(F).length], [111, "2/2", 1267 + 2 - 1]);
  assert.deepEqual([G.bars.length, G.meter, all(G).length], [80, "4/4", 1812]);
  for (const f of [F, G]) {
    assert.equal(f.voices.length, 4);
    assert.equal(Math.max(...all(f).map((n) => n[0] + n[1])), f.length, f.id);
    for (let b = 0; b < f.bars.length; b++) assert.ok(all(f).some((n) => n[0] < (b + 1) * f.barTicks && n[0] + n[1] > b * f.barTicks), `${f.id} bar ${b + 1} silent`);
  }
});

test("D2084: the Fantasia's opening returns at bar 100, bar 5's inner E3s as in bar 104", () => {
  const bar = (n: number) => new Set(all(F).filter((x) => x[0] >= (n - 1) * F.barTicks && x[0] < n * F.barTicks).map((x) => `${x[0] % F.barTicks}:${x[2]}`));
  for (let b = 1; b <= 10; b++) assert.deepEqual([...bar(b)].sort(), [...bar(b + 99)].sort(), `bar ${b}`);
  assert.ok(bar(5).has("0:52") && bar(5).has(`${F.barTicks / 2}:52`));
});

test("D2084: the Fugue's two subjects, apart and then together", () => {
  const at = (s: 1 | 2) => G.entries.filter((e) => (e.theme === 2 ? 2 : 1) === s).map((e) => e.on / G.barTicks + 1);
  assert.deepEqual([at(1).length, at(2).length], [10, 14]);
  assert.equal(Math.min(...at(2)), 36.75);
  assert.equal(at(1).filter((b) => b > 36 && b < 61).length, 0);
  assert.deepEqual(at(1).filter((b) => b >= 61), [61, 68, 74.5]);
});

test("D2084: side by side in MORE, credited, its licence with it", () => {
  const ids = MORE_SECTIONS.find((s) => s.ids.includes("bwv904"))!.ids;
  assert.equal(ids[ids.indexOf("bwv904") + 1], "bwv904-2");
  for (const f of [F, G]) {
    assert.equal(liteTabOf(f.id), "MORE");
    assert.match(f.credit!, /MADRISAN.*CC BY-NC-SA 4\.0.*PROVISIONAL UNTIL ORNAMENT CHECK/);
  }
  assert.match(readFileSync(new URL("../src/bench/LiteGrid.tsx", import.meta.url), "utf8"), /BWV 904: DAVIDE MADRISAN.*CC BY-NC-SA 4\.0/);
  assert.match(readFileSync(new URL("../data/sources/bach-904/SOURCE.md", import.meta.url), "utf8"), /provisional/i);
});
