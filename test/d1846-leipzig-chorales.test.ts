/**
 * D1846: the Leipzig Chorales (BWV 651-668; 653b not imported), Mutopia LilyPond, developer MORE tab only (ORGAN area, section
 * "leipzig"), no note added and none lost (note totals as imported; written-out repeats are played twice where `unfold` is set).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf } from "../src/bench/lite.ts";

await loadExtras();
const NOTES: Record<string, number> = {
  bwv651: 2865, bwv652: 2164, bwv653: 1051, bwv654: 1586, bwv655: 1913, bwv656: 2670, bwv657: 1445, bwv658: 1159, bwv659: 924,
  bwv660: 933, bwv661: 1316, bwv662: 1679, bwv663: 2300, bwv664: 2426, bwv665: 1347, bwv666: 1061, bwv667: 964, bwv668: 832,
};
const IDS = Object.keys(NOTES);
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);

test("D1846: 18 chorales, MORE tab only, in their own section, in order", () => {
  assert.deepEqual(MORE_BACH.filter((f) => f.collection === "leipzig").map((f) => f.id), IDS);
  for (const id of IDS) assert.equal(liteTabOf(id), "MORE", id);
});

test("D1846: no note added and none lost", () => {
  for (const id of IDS) assert.equal(total(fugueById(id)), NOTES[id], id);
});

test("D1846: every chorale has a credit naming its source and licence", () => {
  for (const id of IDS) assert.match(fugueById(id).credit!, /PUBLIC DOMAIN|CC BY-SA/, id);
});

test("D1846: the source folder carries its licence table and says provisional", () => {
  const p = new URL("../data/sources/orgel-leipzig/SOURCE.md", import.meta.url);
  assert.ok(existsSync(p));
  const t = readFileSync(p, "utf8");
  assert.match(t, /CC BY-SA/);
  assert.match(t, /provisional/i);
});
