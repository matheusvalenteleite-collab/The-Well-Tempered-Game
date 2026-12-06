/** D1131: one ORGAN area in MORE BACH, its contents folders (a second level); NEXT stays within the sub-folder. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { areaOf, foldsOf, liteNextOrder, MORE_AREAS, MORE_SECTIONS, moreSectionOf } from "../src/bench/lite.ts";

test("D1131: ORGAN holds the organ collections as sub-folders; the Four Duets stay outside it (D751)", () => {
  const organ = MORE_AREAS.find((a) => a.id === "organ")!;
  assert.equal(organ.title, "ORGAN");
  assert.deepEqual(organ.sections, ["cu3", "schuebler", "orgel", "leipzig", "ochorale", "organpf", "ofugue"]);
  // D1155: the organ fugues, in BWV order.
  assert.deepEqual(MORE_SECTIONS.find((s) => s.id === "ofugue")!.ids, ["bwv537", "bwv542", "bwv543-2", "bwv544", "bwv578", "bwv533-1", "bwv533-2", "bwv536-1", "bwv536-2", "bwv565", "bwv568", "bwv531-1", "bwv531-2", "bwv540-1", "bwv540-2", "bwv549-1", "bwv549-2", "bwv569", "bwv572"]);
  // D1144, D1143: the prelude, the "Allein Gott" trio and fughetta, the fugue, in the 1739 book's order.
  assert.deepEqual(MORE_SECTIONS.find((s) => s.id === "cu3")!.ids, ["bwv552-1", "bwv669", "bwv670", "bwv671", "bwv672", "bwv673", "bwv674", "bwv675", "bwv676", "bwv677", "bwv678", "bwv679", "bwv680", "bwv681", "bwv682", "bwv683", "bwv684", "bwv685", "bwv686", "bwv687", "bwv688", "bwv689", "bwv552-2"]);
  assert.equal(areaOf("duet"), null);
  assert.equal(areaOf("keyboard"), null);
  for (const id of organ.sections) assert.equal(areaOf(id)?.id, "organ");
});

test("D1131: a piece in a sub-folder opens its area and its folder; NEXT stays within the sub-folder", () => {
  const orgel = MORE_SECTIONS.find((s) => s.id === "orgel")!.ids;
  assert.deepEqual(foldsOf(orgel[0]), ["area-organ", "more-orgel"]);
  assert.deepEqual(liteNextOrder(orgel[0]), orgel);
  assert.deepEqual(liteNextOrder("bwv582"), ["bwv582"]);
  assert.equal(moreSectionOf("bwv582")?.id, "organpf");
  // outside an area, the whole MORE tab as before
  const duet = MORE_SECTIONS.find((s) => s.id === "duet")!.ids[0];
  assert.deepEqual(foldsOf(duet), ["more-duet"]);
  assert.ok(liteNextOrder(duet).length > 4);
});
