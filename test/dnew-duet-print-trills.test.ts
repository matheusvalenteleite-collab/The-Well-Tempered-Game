/**
 * Dnew-duet-print-trills-1: THE FOUR DUETS' PRINTED ORNAMENTS (BWV 802-805). The Mutopia LilyPond (Peters for 803,
 * Bach-Gesellschaft for the rest) and the Bach-Gesellschaft plates (Band 3, Duets on PDF pp. 258-269) carry trills, mordents,
 * turns and appoggiaturas that the data had dropped. They are kept as signs on the printed notes (more-bach.ts
 * `keepOrnaments`); no note is added. Pinned: each Duet's signs by bar and hand (u upper, l lower; "+" = appoggiatura),
 * and the note counts.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

type P = { id: string; bars: { n: number; on: number }[]; voices: unknown[][]; ornaments?: [number, number, string, null, string[]?][] };
const all = JSON.parse(readFileSync(new URL("../data/touch/more-bach.json", import.meta.url), "utf8")) as P[];
const where = (p: P) =>
  (p.ornaments ?? []).map((o) => {
    let bar = 0;
    for (const b of p.bars) if (b.on <= o[1]) bar = b.n;
    return `${bar}${o[0] ? "l" : "u"}${o[4] ? "+" : ""}`;
  });

const WANT: Record<string, { notes: string; signs: number; graces: number; at: string }> = {
  bwv802: { notes: "498/491", signs: 1, graces: 0, at: "72u" },
  bwv803: {
    notes: "719/683", signs: 16, graces: 6,
    at: "7u 36u 44u 45l 51u+ 52u 52l+ 52u 59l 60u 66l+ 88l 89u 95l+ 103u 104l 110u+ 111u 111l+ 111u 119u 148u",
  },
  bwv804: { notes: "715/649", signs: 3, graces: 0, at: "20u 21u 38u" },
  bwv805: {
    notes: "526/548", signs: 32, graces: 0,
    at: "14l 16l 18u 19u 20u 22u 23u 24u 38l 40l 46u 48u 50l 51l 52l 54l 55l 56l 69u 75l 77l 79l 80l 81l 83u 84u 85u 92l 95l 101u 103u 107u",
  },
};

for (const [id, w] of Object.entries(WANT))
  test(`${id}: printed ornaments kept, no note added`, () => {
    const p = all.find((x) => x.id === id)!;
    assert.equal(p.voices.map((v) => v.length).join("/"), w.notes, "the notes are the file's, none added");
    const o = p.ornaments ?? [];
    assert.equal(o.filter((x) => x[2]).length, w.signs);
    assert.equal(o.filter((x) => x[4]).length, w.graces);
    assert.equal(where(p).join(" "), w.at);
  });
