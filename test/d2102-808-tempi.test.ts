/** D2102: English Suite 3's speeds are the medians of the recordings listed in data/tempi/808-recordings.csv, not numbers from memory. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const J = JSON.parse(read("data/tempi/more-bach.json")) as Record<string, { normal: number; median: number }>;
const rows = read("data/tempi/808-recordings.csv").trim().split("\n").slice(1).map((l) => l.split(","));

test("each movement of BWV 808 opens at the median of its recordings", () => {
  for (const id of ["bwv808-1", "bwv808-2", "bwv808-3", "bwv808-4", "bwv808-5", "bwv808-7"]) {
    const bpm = rows
      .filter((r) => r[0] === id && r[7] === "yes")
      .map((r) => (Number(r[5]) * 60) / (Number(r[4].split(":")[0]) * 60 + Number(r[4].split(":")[1])))
      .sort((a, b) => a - b);
    assert.ok(bpm.length >= 5, `${id}: ${bpm.length} recordings`);
    const mid = bpm.length >> 1;
    const median = bpm.length % 2 ? bpm[mid] : (bpm[mid - 1] + bpm[mid]) / 2;
    assert.equal(J[id].normal, Math.round(median), id);
    assert.equal(J[id].median, Math.round(median), id);
  }
});
