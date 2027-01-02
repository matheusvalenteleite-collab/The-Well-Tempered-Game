/** D2102, D2113, D2116, D2119, D2122, D2125, D2128, D2131, D2134, D2137, D2140, D2143: the speeds of English Suites 1 to 6 and French Suites 1 to 6 are the medians of the recordings listed in data/tempi/806- to 817-recordings.csv, not numbers from memory. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const J = JSON.parse(read("data/tempi/more-bach.json")) as Record<string, { normal: number; median: number }>;
const rows = ["806", "807", "808", "809", "810", "811", "812", "813", "814", "815", "816", "817", "825", "826", "827", "828", "829", "830", "831"].flatMap((s) => read(`data/tempi/${s}-recordings.csv`).trim().split("\n").slice(1).map((l) => l.split(",")));

test("each movement of BWV 806 to 817 opens at the median of its recordings", () => {
  for (const id of ["bwv806-1", "bwv806-2", "bwv806-3", "bwv806-4", "bwv806-5", "bwv806-6", "bwv806-7", "bwv806-8", "bwv806-10", "bwv807-1", "bwv807-2", "bwv807-3", "bwv807-4", "bwv807-5", "bwv807-7", "bwv808-1", "bwv808-2", "bwv808-3", "bwv808-4", "bwv808-5", "bwv808-7", "bwv809-1", "bwv809-2", "bwv809-3", "bwv809-4", "bwv809-5", "bwv809-7", "bwv810-1", "bwv810-2", "bwv810-3", "bwv810-4", "bwv810-5", "bwv810-7", "bwv811-1", "bwv811-2", "bwv811-3", "bwv811-6", "bwv811-8", "bwv812-1", "bwv812-2", "bwv812-3", "bwv812-4", "bwv812-6", "bwv813-1", "bwv813-2", "bwv813-3", "bwv813-4", "bwv813-5", "bwv813-6", "bwv814-1", "bwv814-2", "bwv814-3", "bwv814-4", "bwv814-5", "bwv814-7", "bwv815-1", "bwv815-2", "bwv815-3", "bwv815-4", "bwv815-5", "bwv815-6", "bwv815-7", "bwv816-1", "bwv816-2", "bwv816-3", "bwv816-4", "bwv816-5", "bwv816-6", "bwv816-7", "bwv817-1", "bwv817-2", "bwv817-3", "bwv817-4", "bwv817-5", "bwv817-6", "bwv817-7", "bwv817-8", "bwv825-1", "bwv825-2", "bwv825-3", "bwv825-4", "bwv825-5", "bwv825-7", "bwv826-1", "bwv826-2", "bwv826-3", "bwv826-4", "bwv826-5", "bwv826-6", "bwv827-1", "bwv827-2", "bwv827-3", "bwv827-4", "bwv827-5", "bwv827-6", "bwv827-7", "bwv828-1", "bwv828-2", "bwv828-3", "bwv828-4", "bwv828-5", "bwv828-6", "bwv828-7", "bwv829-1", "bwv829-2", "bwv829-3", "bwv829-4", "bwv829-5", "bwv829-6", "bwv829-7", "bwv830-1", "bwv830-2", "bwv830-3", "bwv830-4", "bwv830-5", "bwv830-6", "bwv830-7", "bwv831-1", "bwv831-2", "bwv831-3", "bwv831-5", "bwv831-7", "bwv831-8", "bwv831-10", "bwv831-11"]) {
    const bpm = rows
      .filter((r) => r[0] === id && r[7] === "yes")
      .map((r) => (Number(r[5]) * 60) / r[4].split("+").reduce((t, d) => t + Number(d.split(":")[0]) * 60 + Number(d.split(":")[1]), 0))
      .sort((a, b) => a - b);
    assert.ok(bpm.length >= 5, `${id}: ${bpm.length} recordings`);
    const mid = bpm.length >> 1;
    const median = bpm.length % 2 ? bpm[mid] : (bpm[mid - 1] + bpm[mid]) / 2;
    assert.equal(J[id].normal, Math.round(median), id);
    assert.equal(J[id].median, Math.round(median), id);
  }
});

test("D2125: the Sarabande and Double of BWV 811 keep one speed, the median over the two together of the four recordings that can be measured", () => {
  const sum = new Map<string, [number, number]>();
  for (const r of rows.filter((r) => ["bwv811-4", "bwv811-5"].includes(r[0]) && r[7] === "yes")) {
    const [q, t] = sum.get(r[1]) ?? [0, 0];
    sum.set(r[1], [q + Number(r[5]), t + Number(r[4].split(":")[0]) * 60 + Number(r[4].split(":")[1])]);
  }
  const bpm = [...sum.values()].map(([q, t]) => (q * 60) / t).sort((a, b) => a - b);
  assert.equal(bpm.length, 4);
  for (const id of ["bwv811-4", "bwv811-5"]) assert.equal(J[id].normal, Math.round((bpm[1] + bpm[2]) / 2), id);
});
