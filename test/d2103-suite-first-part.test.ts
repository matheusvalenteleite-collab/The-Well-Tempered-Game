/** D2103: English Suites 3 and 4 offer the tune first; the rule is for the suites taken up by hand and changes no other piece. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadExtras, MORE_BACH } from "../src/touch/fugue.ts";
import { defaultVoice } from "../src/bench/flow.ts";

await loadExtras();
const of = (id: string) => MORE_BACH.find((f) => f.id === id)!;
const all = (id: string) => of(id).playable ?? of(id).voices.map((_, v) => v);

test("every movement of BWV 808 and 809 offers its top line first", () => {
  for (const id of ["bwv808-1", "bwv808-2", "bwv808-3", "bwv808-4", "bwv808-5", "bwv808-7", "bwv809-1", "bwv809-2", "bwv809-3", "bwv809-4", "bwv809-5", "bwv809-7"]) assert.equal(defaultVoice(of(id), all(id)), 0, id);
});
test("only suites with a part named by hand are touched", () => {
  assert.deepEqual([...new Set(MORE_BACH.filter((f) => f.collection === "suite" && f.defaultVoice !== undefined).map((f) => f.id.split("-")[0]))], ["bwv808", "bwv809"]);
});
