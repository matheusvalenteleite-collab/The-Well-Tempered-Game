/**
 * D1309 (trial): CAPELLA plays the Mass by its print and its words (articulation C) and the detached quick notes, on its own sounds only:
 * every movement has a reading (data/touch/capella-readings.json), each slur and mark on a note of the game's line; no other sound
 * is given the reading or the articulation. A slur covers at least two notes of its line.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadExtras, fugueById } from "../src/touch/fugue.ts";
import { CAPELLA_READINGS, capellaReading, loadCapellaReadings, setCapellaSoundNow } from "../src/touch/capella-readings.ts";
import { wholeReadingOf } from "../src/touch/readings.ts";
import { MUSIC_ARTICULATION } from "../src/touch/music-articulation.ts";

const MASS = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20", "21", "22", "22b", "23", "24", "26", "27"].map((n) => `bwv232-${n}`);

test("D1309: every movement of the Mass has CAPELLA's reading, its marks on the game's notes", async () => {
  await loadExtras();
  const data = JSON.parse(readFileSync("data/touch/capella-readings.json", "utf8"));
  for (const id of MASS) {
    const r = data[id];
    assert.ok(r?.whole, id);
    const f = fugueById(id);
    const on = f.voices.map((v) => new Set(v.map((n) => n[0])));
    // A slur covers at least two notes of the line (one may begin on a note the game plays tied: mass-print.py's rule).
    for (const s of r.whole.slurs) assert.ok([...on[s.v]].filter((o) => o >= s.from && o <= s.to).length >= 2, `${id} slur v${s.v} ${s.from}`);
    for (const m of r.whole.marks) assert.ok(on[m.v].has(m.on), `${id} mark v${m.v} ${m.on}`);
    for (const x of r.whole.rules) assert.equal(x.art, "legato");
  }
});

test("D1309: the reading and the articulation on CAPELLA's sounds alone", async () => {
  await loadCapellaReadings();
  assert.equal(CAPELLA_READINGS.size, MASS.length);
  for (const id of MASS) {
    assert.ok(capellaReading(id, "capella") && capellaReading(id, "capellaChoir"));
    for (const other of ["orchestraOrgan", "chip", "soloVoices", "analog"]) {
      assert.equal(capellaReading(id, other), null);
      assert.notEqual(wholeReadingOf(id, other)?.id, "capella");
    }
    assert.deepEqual([...MUSIC_ARTICULATION[id].sounds].sort(), ["capella", "capella440", "capellaChoir"]);
  }
  // No sound named: the sound now chosen decides (the score's events).
  setCapellaSoundNow("chip");
  assert.equal(capellaReading("bwv232-04"), null);
  setCapellaSoundNow("capella");
  assert.ok(capellaReading("bwv232-04"));
  setCapellaSoundNow("chip");
});
