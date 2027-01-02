/** D2103: English Suites 3 and 4 offer the tune first; the rule is for the suites taken up by hand and changes no other piece. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadExtras, MORE_BACH } from "../src/touch/fugue.ts";
import { defaultVoice } from "../src/bench/flow.ts";

await loadExtras();
const of = (id: string) => MORE_BACH.find((f) => f.id === id)!;
const all = (id: string) => of(id).playable ?? of(id).voices.map((_, v) => v);

test("every movement of BWV 806 to 811 offers its top line first", () => {
  for (const id of ["bwv806-1", "bwv806-2", "bwv806-3", "bwv806-4", "bwv806-5", "bwv806-6", "bwv806-7", "bwv806-8", "bwv806-10", "bwv807-1", "bwv807-2", "bwv807-3", "bwv807-4", "bwv807-5", "bwv807-7", "bwv808-1", "bwv808-2", "bwv808-3", "bwv808-4", "bwv808-5", "bwv808-7", "bwv809-1", "bwv809-2", "bwv809-3", "bwv809-4", "bwv809-5", "bwv809-7", "bwv810-1", "bwv810-2", "bwv810-3", "bwv810-4", "bwv810-5", "bwv810-7", "bwv811-1", "bwv811-2", "bwv811-3", "bwv811-4", "bwv811-5", "bwv811-6", "bwv811-8", "bwv812-1", "bwv812-2", "bwv812-3", "bwv812-4", "bwv812-6", "bwv813-1", "bwv813-2", "bwv813-3", "bwv813-4", "bwv813-5", "bwv813-6", "bwv814-1", "bwv814-2", "bwv814-3", "bwv814-4", "bwv814-5", "bwv814-7", "bwv815-1", "bwv815-2", "bwv815-3", "bwv815-4", "bwv815-5", "bwv815-6", "bwv815-7", "bwv816-1", "bwv816-2", "bwv816-3", "bwv816-4", "bwv816-5", "bwv816-6", "bwv816-7", "bwv817-1", "bwv817-2", "bwv817-3", "bwv817-4", "bwv817-5", "bwv817-6", "bwv817-7", "bwv817-8", "bwv825-1", "bwv825-2", "bwv825-3", "bwv825-4", "bwv825-5", "bwv825-7", "bwv826-1", "bwv826-2", "bwv826-3", "bwv826-4", "bwv826-5", "bwv826-6", "bwv827-1", "bwv827-2", "bwv827-3", "bwv827-4", "bwv827-5", "bwv827-6", "bwv827-7", "bwv828-1", "bwv828-2", "bwv828-3", "bwv828-4", "bwv828-5", "bwv828-6", "bwv828-7", "bwv829-1", "bwv829-2", "bwv829-3", "bwv829-4", "bwv829-5", "bwv829-6", "bwv829-7", "bwv830-1", "bwv830-2", "bwv830-3", "bwv830-4", "bwv830-5", "bwv830-6", "bwv830-7", "bwv831-1", "bwv831-2", "bwv831-3", "bwv831-5", "bwv831-7", "bwv831-8", "bwv831-10", "bwv831-11"]) assert.equal(defaultVoice(of(id), all(id)), 0, id);
});
test("only suites with a part named by hand are touched", () => {
  assert.deepEqual([...new Set(MORE_BACH.filter((f) => f.collection === "suite" && f.defaultVoice !== undefined).map((f) => f.id.split("-")[0]))], ["bwv806", "bwv807", "bwv808", "bwv809", "bwv810", "bwv811", "bwv812", "bwv813", "bwv814", "bwv815", "bwv816", "bwv817", "bwv825", "bwv826", "bwv827", "bwv828", "bwv829", "bwv830", "bwv831"]);
});
