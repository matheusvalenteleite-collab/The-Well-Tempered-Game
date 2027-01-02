import test from "node:test";
import assert from "node:assert/strict";
import { MORE_BACH, PIECES, loadExtras } from "../src/touch/fugue.ts";
import { barTitle } from "../src/bench/more-browse.ts";

await loadExtras();

test("D2105: a suite's movement is titled in play by its work and its dance, without the key; every other piece by its own title", () => {
  const suites = MORE_BACH.filter((f) => f.collection === "suite");
  assert.ok(suites.length > 100);
  for (const f of suites) {
    assert.doesNotMatch(barTitle(f), / (major|minor)/, f.id);
    assert.ok(barTitle(f).endsWith(f.title.split(", ").at(-1)!), f.id);
  }
  assert.equal(barTitle(suites.find((f) => f.id === "bwv806-8")!), "English Suite No. 1, Bourrées I and II");
  assert.equal(barTitle(suites.find((f) => f.id === "bwv810-5")!), "English Suite No. 5, Passepieds I and II");
  assert.equal(barTitle(suites.find((f) => f.id === "bwv811-6")!), "English Suite No. 6, Gavottes I and II");
  assert.equal(barTitle(suites.find((f) => f.id === "bwv825-5")!), "Partita No. 1, Menuets I and II");
  assert.equal(barTitle(suites.find((f) => f.id === "bwv814-5")!), "French Suite No. 3, Menuet and Trio");
  assert.equal(barTitle(suites.find((f) => f.id === "bwv812-4")!), "French Suite No. 1, Menuets I and II");
  assert.equal(barTitle(suites.find((f) => f.id === "bwv807-5")!), "English Suite No. 2, Bourrées I and II");
  assert.equal(barTitle(suites.find((f) => f.id === "bwv808-5")!), "English Suite No. 3, Gavottes I and II");
  assert.equal(barTitle(suites.find((f) => f.id === "bwv809-5")!), "English Suite No. 4, Menuets I and II");
  for (const f of [...PIECES, ...MORE_BACH.filter((x) => x.collection !== "suite")]) assert.equal(barTitle(f), f.title);
});
