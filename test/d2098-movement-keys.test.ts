/**
 * D2098: a movement in another key than its work's carries its own key (a suite's second dance in the major, a sonata's middle movement).
 * The key is shown on the screen and gives a trill or mordent its neighbour note where the bar itself does not show it.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { TouchFugue } from "../src/touch/fugue.ts";
import { contextSteps, keySignature } from "../src/touch/ornament-play.ts";

const all = JSON.parse(readFileSync(new URL("../data/touch/more-bach.json", import.meta.url), "utf8")) as TouchFugue[];
const piece = (id: string) => all.find((f) => f.id === id)!;

const PC = [0, 2, 4, 5, 7, 9, 11];
/** The share of the piece's sounding time on notes of the key's signature. */
const fit = (f: TouchFugue, key: string) => {
  const pcs = new Set("CDEFGAB".split("").map((l, i) => (PC[i] + keySignature(key)[l] + 12) % 12));
  let on = 0;
  let sum = 0;
  for (const n of f.voices.flat()) {
    sum += n[1];
    if (pcs.has(n[2] % 12)) on += n[1];
  }
  return on / sum;
};
const KEYS = ["C", "G", "D", "A", "E", "B", "F#", "F", "Bb", "Eb", "Ab", "Db", "Gb"];

test("the second dances and middle movements carry their own key", () => {
  const want: Record<string, string> = {
    "bwv806-9": "a", "bwv807-6": "A", "bwv808-5": "g", "bwv808-6": "G", "bwv809-6": "d", "bwv810-6": "E", "bwv811-7": "D",
    "bwv831-4": "D", "bwv831-6": "B", "bwv831-9": "b", "bwv1001-3": "Bb", "bwv1005-1": "C", "bwv1005-3": "F", "bwv1006-1": "E", "bwv1007-6": "g",
    "bwv1014-3": "D", "bwv1015-3": "f#", "bwv925": "D", "bwv651": "F",
  };
  for (const [id, key] of Object.entries(want)) assert.equal(piece(id).key, key, id);
  assert.match(piece("bwv925").title, /D major/);
});

test("no suite, sonata or partita movement uses the notes of another signature clearly better than its own", () => {
  const ids = all.filter((f) => /^bwv(80[6-9]|81\d|82[5-9]|83[01]|100[1-9]|101\d|102\d|52[5-9]|530)-/.test(f.id));
  assert.ok(ids.length > 150, `${ids.length}`);
  for (const f of ids) {
    const own = fit(f, f.key);
    const best = Math.max(...KEYS.map((k) => fit(f, k)));
    assert.ok(best - own <= 0.05, `${f.id} in ${f.key}: ${own.toFixed(3)}, another signature ${best.toFixed(3)}`);
  }
});

test("a trill takes its neighbour from that key: the French Overture's Passepied II, bar 19, G sharp to A sharp", () => {
  const f = piece("bwv831-6");
  const bar = f.bars.find((b) => b.n === 19)!;
  const next = f.bars.find((b) => b.on > bar.on)!;
  const o = f.ornaments!.find(([, on]) => on >= bar.on && on < next.on)!;
  const n = f.voices[o[0]].find((x) => x[0] === o[1])!;
  assert.equal(n[2], 68);
  assert.equal(contextSteps(f, o[1], n[2], o[2]).stepAbove(n[2]), 2);
});
