/** D2168: pieces probably not by Bach are set aside: listed nowhere, their notes kept (taken off SET_ASIDE, they return). */
import { test } from "node:test";
import assert from "node:assert/strict";
import { browseMore, findWorks } from "../src/bench/more-browse.ts";
import { liteExtra, liteNextOrder, MORE_SECTIONS, SET_ASIDE } from "../src/bench/lite.ts";
import { fugueById, loadExtras, MORE_INDEX } from "../src/touch/fugue.ts";
await loadExtras();

test("D2168: the six are in no list, no search and no NEXT; the disputed 565 stays", () => {
  assert.deepEqual([...SET_ASIDE].sort(), ["bwv568", "bwv693", "bwv723", "bwv751", "bwv925", "bwv931"]);
  const listed = MORE_SECTIONS.flatMap((s) => s.ids);
  const fams = browseMore((id) => ({ ...fugueById(id), voices: 2 }));
  for (const id of SET_ASIDE) {
    assert.ok(!listed.includes(id), id);
    assert.equal(liteExtra(id), false, id);
    assert.equal(findWorks(fams, id.slice(3)).filter((h) => h.work.movements.some((m) => m.id === id)).length, 0, id);
  }
  for (const id of ["bwv565", "bwv720", "bwv930"]) for (const n of liteNextOrder(id)) assert.ok(!SET_ASIDE.includes(n), n);
  assert.ok(listed.includes("bwv565"));
});

test("D2168: their notes are still in the data", () => {
  const have = new Map(MORE_INDEX);
  for (const id of SET_ASIDE) assert.ok(have.has(id) && fugueById(id).voices.length > 1, id);
});
