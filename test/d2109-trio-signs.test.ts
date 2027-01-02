/**
 * D2109: the organ trio sonatas' ornaments, read against the Bach-Gesellschaft print (vol. 15): every row of data/sources/bach-52x/print-signs.tsv
 * marked "changed to follow the print" is in the game as the print has it, on a note of that pitch; the three small notes the print lacks are gone.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fugueById, loadExtras } from "../src/touch/fugue.ts";

await loadExtras();
const TPQ = 1920;
const STEP: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = (p: string) => {
  const m = p.match(/^([A-G])([#b]?)(\d)$/)!;
  return STEP[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12 * (Number(m[3]) + 1);
};
const COUNTS: Record<string, number> = { 525: 8, 526: 10, 527: 20, 528: 5, 529: 1, 530: 5 };

for (const [bwv, count] of Object.entries(COUNTS)) {
  test(`D2109: BWV ${bwv}'s signs as the print has them`, () => {
    const rows = readFileSync(new URL(`../data/sources/bach-${bwv}/print-signs.tsv`, import.meta.url), "utf8").trim().split("\n").slice(2).map((l) => l.split("\t"));
    const read = rows.filter((r) => r[3]);
    assert.equal(read.length, count);
    for (const [mv, bar, hand, at, note, has] of read) {
      const f = fugueById(`bwv${bwv}-${mv}`);
      const where = `${bwv}/${mv} bar ${bar} ${hand} ${at} ${note}`;
      // 527-I: the print's bars are half the game's.
      const half = bwv === "527" && mv === "1";
      const n = half ? (Number(bar) + 1) / 2 : Number(bar);
      const [a, b = "1"] = at.split("/");
      const on = f.bars!.find((x) => x.n === n)!.on + (Number(a) / Number(b)) * 4 * TPQ;
      const v = "RLP".indexOf(hand);
      assert.ok(f.voices[v].some((x) => x[0] === on && x[2] === midi(note)), `${where}: the note`);
      const o = f.ornaments!.find((x) => x[0] === v && x[1] === on);
      if (has === "no sign") assert.equal(o, undefined, where);
      else if (has === "no small note") assert.ok(!o?.[4]?.length, where);
      else if (has.startsWith("small note")) assert.deepEqual(o?.[4], [`Q${has.slice(11)}`], where);
      else assert.equal(o?.[2], has, where);
    }
  });
}
