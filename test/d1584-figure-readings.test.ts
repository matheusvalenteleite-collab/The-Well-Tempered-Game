/**
 * D1584 (trial, the developer view): FIGURE RULES, the thin-texture figure engine's readings (D1581), in the game. Lengths only:
 * every mark, slur and breath lands on a written note of its voice; no level field (dyn, hairpins, level words); the band adds no
 * mark or slur loudness for them (bandDb). Chosen per device in the piece's card, offered only when unlocked; each family its
 * values (D1583; D1188: never the period values on PIANO or STRING CONSORT). The game's other readings unchanged.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const store = new Map<string, string>();
(globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, String(v)), removeItem: (k: string) => void store.delete(k) };
const DATA = JSON.parse(readFileSync(new URL("../data/touch/figure-readings.json", import.meta.url), "utf8")) as Record<string, Record<string, { whole: { marks: { v: number; on: number; art: string }[]; slurs: { v: number; from: number; to: number }[]; breaths: { v: number; on: number }[]; dyn: unknown[]; hairpins: unknown[]; text: unknown[]; lengthsOnly?: boolean }; basis: string }>>;

test("D1584: the pieces, the three values, lengths only, every mark on a written note", async () => {
  const { FIGURE_PIECES } = await import("../src/touch/figure-readings.ts");
  const { fugueById, loadExtras } = await import("../src/touch/fugue.ts");
  await loadExtras();
  assert.deepEqual(Object.keys(DATA).sort(), [...FIGURE_PIECES].sort());
  for (const [id, byValues] of Object.entries(DATA)) {
    assert.deepEqual(Object.keys(byValues).sort(), ["figures", "figuresModern", "figuresPlucked"], id);
    const f = fugueById(id);
    assert.equal(f.id, id, `${id}: a piece`);
    const ons = f.voices.map((vs) => new Set(vs.map((n) => (Array.isArray(n) ? n[0] : (n as { on: number }).on))));
    for (const [values, r] of Object.entries(byValues)) {
      const W = r.whole;
      assert.equal(r.basis, "rule");
      assert.equal(W.lengthsOnly, true, `${id} ${values}`);
      assert.equal(W.dyn.length + W.hairpins.length + W.text.length, 0, `${id} ${values}: no level, no words`);
      for (const m of W.marks) assert.ok(ons[m.v]?.has(m.on), `${id} ${values}: mark v${m.v} @${m.on} on a note`);
      for (const s of W.slurs) assert.ok(ons[s.v]?.has(s.from) && ons[s.v]?.has(s.to) && s.to > s.from, `${id} ${values}: slur v${s.v} ${s.from}-${s.to}`);
      for (const b of W.breaths) assert.ok([...(ons[b.v] ?? [])].some((o) => o < b.on), `${id} ${values}: breath v${b.v} @${b.on} after a note`);
      for (const m of W.marks) assert.ok(!/accent|marcato|fermata/.test(m.art), `${id} ${values}: ${m.art} is not a length`);
      if (values === "figuresPlucked") assert.equal(W.slurs.length, 0, `${id}: a fresh pluck per note`);
    }
  }
});

test("D1584: the players' default (D1650), stored per device, each family its values", async () => {
  const { figuresChosen, chooseFigures, loadFigureReadings, figuresFor } = await import("../src/touch/figure-readings.ts");
  const { wholeReadingOf, periodSound } = await import("../src/touch/readings.ts");
  await loadFigureReadings();
  store.clear();
  const before = (s: string) => wholeReadingOf("bwv772", s)?.id ?? null;
  chooseFigures(false);
  const plain = { h: before("harpsichordSampled"), p: before("pianoSampled") };
  assert.equal(figuresChosen(), false);
  chooseFigures(true);
  assert.equal(wholeReadingOf("bwv772", "harpsichordSampled")?.whole?.lengthsOnly, true);
  assert.equal(figuresFor("pianoSampled", (s) => !periodSound(s)), "figuresModern", "D1188");
  assert.equal(figuresFor("stringConsort", (s) => !periodSound(s)), "figuresModern", "D1188");
  assert.equal(figuresFor("guitarQuartet", (s) => !periodSound(s)), "figuresPlucked");
  assert.equal(figuresFor("harpsichordSampled", (s) => !periodSound(s)), "figures");
  assert.equal(wholeReadingOf("bwv772", "pianoSampled"), DATA.bwv772 && wholeReadingOf("bwv772", "pianoSampled"));
  assert.equal(wholeReadingOf("wtc1f01", "harpsichordSampled")?.id, "busoni", "a fugue keeps BUSONI");
  chooseFigures(false);
  assert.equal(before("harpsichordSampled"), plain.h);
  assert.equal(before("pianoSampled"), plain.p);
});

test("D1584: a lengths-only plan adds no mark or slur loudness (bandDb), and the chip sits in the piece's card", async () => {
  const src = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
  const wr = src("src/touch/whole-reading.ts");
  assert.match(wr, /lengths \? 0 : \(g\?\.markDb \?\? 0\)/);
  assert.match(wr, /g\?\.slur && !lengths/);
  const pop = src("src/bench/PlayPop.tsx");
  assert.match(pop, /id="pop-figures"/);
  assert.match(pop, /!plain && hasFigures\(id\)/);
  assert.doesNotMatch(src("src/bench/settings-logic.ts"), /figures/i, "never behind a settings switch");
});

test("D1780: each piece its own default by sound family (figure-defaults.ts); the chip's choice is kept per piece", async () => {
  const { figuresOn, figuresDefault, chooseFigures } = await import("../src/touch/figure-readings.ts");
  const { GAME_DEFAULT } = await import("../src/touch/figure-defaults.ts");
  const { periodSound } = await import("../src/touch/readings.ts");
  const np = (s?: string | null) => !periodSound(s);
  chooseFigures(true); // every piece its own default again
  assert.equal(figuresOn("bwv772", "pianoSampled", np), true);
  assert.equal(figuresOn("bwv774", "harpsichordSampled", np), false, "flagged in both families");
  assert.equal(figuresOn("bwv777", "pianoSampled", np), false, "modern flag");
  assert.equal(figuresOn("bwv777", "harpsichordSampled", np), true, "period values unflagged");
  assert.equal(figuresOn("wtc1p18", "guitarQuartet", np), false);
  for (const id of "wtc2p07 wtc2p09 wtc2p10 wtc2p18 bwv774 bwv775 bwv777 bwv781 bwv794 bwv802 bwv805".split(" ")) assert.ok(GAME_DEFAULT[id]?.includes("figuresModern"), `${id}: a density flag defaults to THE GAME'S`);
  chooseFigures(true, "bwv777");
  assert.equal(figuresOn("bwv777", "pianoSampled", np), true, "the chip's choice for the piece wins");
  assert.equal(figuresDefault("bwv777", "pianoSampled", np), false, "and the default stays the default");
  assert.equal(figuresOn("bwv772", "pianoSampled", np), true);
  chooseFigures(false);
  assert.equal(figuresOn("bwv772", "pianoSampled", np), false, "an all-pieces choice of THE GAME'S");
  chooseFigures(true);
});
