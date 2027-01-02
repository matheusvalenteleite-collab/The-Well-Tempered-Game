/** Atlas LISTEN's folder browser (src/workshop/atlas-listen/browse.ts): every piece once in the tree, the works folded, paths that lead back. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildTree, leaves, pathOf, walk } from "../src/workshop/atlas-listen/browse.ts";
import { listenGroups } from "../src/workshop/atlas-listen/pieces.ts";

const groups = listenGroups();
const root = buildTree(groups, (id) => id.toUpperCase());

test("browse: every piece the list holds stands once in the tree", () => {
  const ids = leaves(root).map((l) => l.id).sort();
  assert.deepEqual(ids, groups.flatMap((g) => g.ids).sort());
  assert.equal(new Set(ids).size, ids.length);
});

test("browse: a prelude and its fugue are one work; the collections are the game's tabs", () => {
  const book = root.kids!.find((k) => k.name === "WTC BOOK I")!;
  const one = book.kids![0];
  assert.deepEqual(one.kids!.map((k) => k.id), ["wtc1p01", "wtc1f01"]);
  assert.deepEqual(one.kids!.map((k) => k.name), ["Prelude", "Fugue"]);
  assert.ok(root.kids!.some((k) => k.name === "MORE BACH"));
});

test("browse: a path leads to the piece's folder and back", () => {
  for (const id of ["wtc2f09", "bwv582", "chor01"]) {
    const p = pathOf(root, id);
    if (!p) continue;
    const trail = walk(root, p);
    assert.equal(trail.length, p.length + 1, `${id}: the whole path walks`);
    assert.ok(trail.at(-1)!.kids!.some((k) => k.id === id || k.kids?.some((m) => m.id === id)), `${id} is in the folder its path ends at`);
  }
  assert.equal(walk(root, ["nope"]).length, 1, "an unknown path stays at the root");
});

test("browse: ORGAN is a sub-folder of MORE BACH", () => {
  const more = root.kids!.find((k) => k.name === "MORE BACH")!;
  const organ = more.kids!.find((k) => k.name === "ORGAN");
  if (groups.some((g) => g.area)) assert.ok(organ?.kids?.length, "the organ sections sit under ORGAN");
});
