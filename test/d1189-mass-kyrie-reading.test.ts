/**
 * D1189: Kyrie I's print and words readings (docs/wtc/readings/mass/, for the listening page only) and the band's words layer
 * (music-articulation.ts `words`, asked by no piece in the game).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { MUSIC_ARTICULATION, latinStress, musicLengths } from "../src/touch/music-articulation.ts";
import type { TouchFugue } from "../src/touch/fugue.ts";
import { unpackLyrics } from "../src/touch/lyrics.ts";

const MORE = JSON.parse(readFileSync(new URL("../data/touch/more-bach.json", import.meta.url), "utf8")) as (TouchFugue & { lyrics: (number | string)[][] })[];
const F = MORE.find((x) => x.id === "bwv232-01")!;
type R = { slurs: { v: number; from: number; to: number }[]; marks: { v: number; on: number; art: string }[]; dyn: { on: number; voices: number[]; mark: string }[]; rules: { scope: { voices: number[]; from: number; to: number }; art: string }[] };
const read = (n: string) => JSON.parse(readFileSync(new URL(`../docs/wtc/readings/mass/${n}`, import.meta.url), "utf8")) as R;
const P = read("bwv232-01-print.json");
const W = read("bwv232-01-words.json");
const onsets = (v: number) => new Set(F.voices[v].map((n) => n[0]));

// D1309: the words layer and the readings now played by CAPELLA's sounds alone (test d1309); never by another sound.
test("D1189, D1309: the Mass's readings are not where the readings tool looks, and only CAPELLA's sounds ask for the words layer", () => {
  for (const d of ["print", "busoni", "period"]) assert.ok(!readdirSync(new URL(`../docs/wtc/readings/${d}/`, import.meta.url)).some((f) => f.startsWith("bwv232")), d);
  for (const m of Object.values(MUSIC_ARTICULATION)) if (m.words) assert.ok(m.sounds.every((s) => s.startsWith("capella")), m.sounds.join());
});

test("D1189: the print's marks lie on the game's notes (every slur over two notes or more of its voice; levels only where both witnesses print them)", () => {
  assert.equal(P.slurs.length, 618);
  for (const s of P.slurs) assert.ok(F.voices[s.v].filter((n) => n[0] >= s.from && n[0] <= s.to).length >= 2, `${s.v}:${s.from}`);
  for (const m of P.marks) assert.ok(onsets(m.v).has(m.on));
  assert.deepEqual(P.dyn.map((d) => `${d.voices[0]}:${d.on / F.barTicks + 1}:${d.mark}`).sort(), ["1:30.25:p", "1:50.5:f", "2:30.25:p", "2:48.125:f", "4:50.5:f", "5:48:f"].sort());
  assert.equal(P.slurs.filter((s) => s.v >= 7 && s.v <= 11).length, 9, "nine slurs in the voices, the rest the instruments'");
});

test("D1189: the words reading joins each melisma but its last note, on the sung lines only", () => {
  assert.deepEqual(W.slurs, P.slurs);
  assert.ok(W.rules.length > 300);
  for (const r of W.rules) {
    assert.equal(r.art, "legato");
    const v = r.scope.voices[0];
    assert.ok(v >= 7 && v <= 11);
    assert.ok(onsets(v).has(r.scope.from) && onsets(v).has(r.scope.to) && r.scope.to > r.scope.from);
  }
});

test("D1189: Latin stress, by rule: KY-ri-e, e-LE-i-son, e-LEI-son", () => {
  const syl = (t: string) => t.split(" ").map((w, i, a) => ({ text: w.replace(/-$/, ""), joined: w.endsWith("-") || false, i, a }));
  assert.deepEqual([...latinStress(syl("Ky- ri- e e- le- i- son"))], [0, 4]);
  assert.deepEqual([...latinStress(syl("e- lei- son"))], [1]);
  assert.deepEqual([...latinStress(syl("Ky- ri- e,"))], [0]);
});

test("D1189: the words layer: a melisma as written, a new syllable a fresh start, a stressed syllable's let go half as much; shorter only", () => {
  const plain = musicLengths(F, { subject: true, metre: true });
  const words = musicLengths(F, { subject: true, metre: true, words: true });
  // the instruments as before
  for (const [k, d] of plain) if (+k.split(":")[0] < 7 || +k.split(":")[0] > 11) assert.equal(words.get(k), d, k);
  for (const [k, d] of words) {
    const [v, on] = k.split(":").map(Number);
    const n = F.voices[v].find((x) => x[0] === on)!;
    assert.ok(d < n[1] && d >= n[1] / 2, k);
  }
  // the tenor's first entry (bar 30): "Ky-ri-e e-le-i-son": the long melisma on "le" untouched inside, its last note released
  const ten = unpackLyrics(F.lyrics[10]);
  const le = ten.find((s) => s.text === "le" && s.on >= 29 * F.barTicks)!;
  const inside = F.voices[10].filter((n) => n[0] >= le.on && n[0] < le.end);
  assert.ok(inside.length >= 4);
  for (const n of inside.slice(0, -1)) assert.equal(words.get(`10:${n[0]}`), undefined, "a melisma's notes as written");
  const st = latinStress(ten);
  const lastLe = inside[inside.length - 1];
  const unstressedEnds = ten.filter((s, i) => !st.has(i) && s.on >= 29 * F.barTicks && s.on < 40 * F.barTicks);
  assert.ok(unstressedEnds.length > 5);
  // a stressed syllable's last note is held longer than the same note would be unstressed
  const free = (dur: number, m: number) => dur - Math.min(Math.round(dur * 0.15 * m), Math.round(F.tpq * 0.25 * m));
  const got = words.get(`10:${lastLe[0]}`) ?? lastLe[1];
  assert.ok(got > free(lastLe[1], 1.3), `${got} vs ${free(lastLe[1], 1.3)}`);
  // counts for the record (bars 28-40)
  const inBars = (k: string) => {
    const on = +k.split(":")[1];
    return on >= 27 * F.barTicks && on < 40 * F.barTicks;
  };
  const sung = [...words.keys()].filter((k) => +k.split(":")[0] >= 7 && +k.split(":")[0] <= 11);
  console.log(`D1189 words layer: ${sung.length} sung notes released (${sung.filter(inBars).length} in bars 28-40); SM: ${[...words.keys()].length - sung.length} instrument notes`);
});
