/**
 * D1187: WTC II prelude 1 played by its PERIOD RULES reading (C.P.E. Bach's and Türk's rules applied to the notes, D1166,
 * approved by the owner, D1186): a third whole-piece edition after BUSONI and THE PRINT. A prelude has no first entry: the
 * reading's subject marks are empty, its whole marks played and asked note by note; the switch (BUSONI'S MARKINGS) off, none.
 * The 48 fugues' and the Art of Fugue's readings unchanged (data/touch/readings.json byte-identical apart from the new piece).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const store = new Map<string, string>();
(globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, String(v)), removeItem: (k: string) => void store.delete(k) };

const ID = "wtc2p01";

function silentChip() {
  return {
    ctx: { currentTime: 0 },
    heard: () => 0,
    note: () => ({ stop: () => {}, bend: () => {}, glide: () => {}, muffle: () => {}, dyn: () => {} }),
    swoosh: () => {},
    tick: () => {},
    groove: () => true,
  };
}

test("D1187: II/1 has a PERIOD RULES reading, played by default, with no subject marks; off with the switch", async () => {
  const { playReading, readingsOf, setBusoniOn, wholeReadingOf, WHOLE_PERIOD, readingMarks, markOf } = await import("../src/touch/readings.ts");
  const { fugueById } = await import("../src/touch/fugue.ts");
  store.clear();
  const r = wholeReadingOf(ID)!;
  assert.equal(r?.id, WHOLE_PERIOD);
  assert.equal(r.author, "PERIOD RULES");
  assert.match(r.work, /C\.P\.E\. Bach \(1753\) and Türk \(1789\)/);
  assert.equal(r.year, 1789);
  assert.equal(r.basis, "rule");
  assert.deepEqual(readingsOf(ID).map((x) => x.id), ["period"]);
  // No first entry: nothing for HEAR THE SUBJECT or the subject's judge.
  assert.deepEqual(r.notes, []);
  assert.deepEqual(r.slurs, []);
  const f = fugueById(ID);
  assert.equal(f.kind, "prelude");
  assert.equal(readingMarks(f.entries, r).size, 0);
  assert.equal(markOf(r, 0), undefined);
  assert.equal(playReading(ID)?.id, "period");
  setBusoniOn(false);
  assert.equal(playReading(ID), null, "the switch off: no reading");
  setBusoniOn(true);
  // Every other prelude still has none.
  const { PRELUDES } = await import("../src/touch/fugue.ts");
  assert.deepEqual(PRELUDES.filter((p) => wholeReadingOf(p.id)).map((p) => p.id), [ID]);
  store.clear();
});

test("D1187: every mark and slur of the reading is on a note of its voice; the plan, the box and the game's asks have them", async () => {
  const { wholeReadingOf } = await import("../src/touch/readings.ts");
  const { fugueById } = await import("../src/touch/fugue.ts");
  const { wholePlan } = await import("../src/touch/whole-reading.ts");
  const { wholeAsks, wholeBox } = await import("../src/touch/whole-marks.ts");
  const { ProtoGame } = await import("../src/bench/proto-game.ts");
  const { protoById } = await import("../src/bench/protos.ts");
  const f = fugueById(ID);
  const r = wholeReadingOf(ID)!;
  const W = r.whole!;
  assert.equal(W.heading, "leggiero");
  assert.equal(W.marks.length, 94);
  assert.equal(W.slurs.length, 77);
  const at = (v: number, on: number) => (f.voices[v] ?? []).some((n) => n[0] === on);
  for (const m of W.marks) assert.ok(at(m.v, m.on) && /^(portato|staccato)$/.test(m.art), `mark ${m.v}:${m.on} ${m.art}`);
  for (const s of W.slurs) assert.ok(s.kind === "slur" && at(s.v, s.from) && at(s.v, s.to) && s.to > s.from, `slur ${s.v}:${s.from}-${s.to}`);
  const plan = wholePlan(f, r)!;
  assert.ok(plan, "a plan");
  assert.equal(plan.ending, null, "no printed slowing");
  assert.equal(plan.paletteAt(0, 0).name, "light", "leggiero: the light palette");
  const asks = wholeAsks(plan);
  assert.ok(asks.size >= W.marks.length, `asks ${asks.size}`);
  for (const k of asks.keys()) {
    const [v, on] = k.split(":").map(Number);
    assert.ok(at(v, on), `ask on a note: ${k}`);
  }
  const box = wholeBox(f, r, f.voices.map((_, i) => i))!;
  assert.ok(box.marks.size > 100, `the box's marks: ${box.marks.size}`);
  assert.ok(box.lines.some((l) => l.spans.some((s) => s.kind === "slur")), "slurs drawn");
  // The game reads the same asks, voice by voice, as the box draws them.
  for (let v = 0; v < f.voices.length; v++) {
    const g = new ProtoGame(f, v, 0, protoById("ladder"), { bpm: 60, legato: false, reading: r }, silentChip() as never);
    const gg = g as unknown as { wholeAsking(): boolean; wholeAskOf(k: number, i: number): unknown; tracks: { notes: { on: number }[] }[] };
    assert.equal(gg.wholeAsking(), true);
    const vb = wholeBox(f, r, [v])!;
    let seen = 0;
    gg.tracks[0].notes.forEach((n, i) => {
      const mk = vb.marks.get(`${v}:${n.on}`);
      if (mk) seen++;
      assert.equal(gg.wholeAskOf(0, i), mk);
    });
    assert.ok(seen > 10, `voice ${v}: ${seen} asks`);
  }
});

test("D1187: the fugues' and the Art of Fugue's readings unchanged (readings.json byte-identical apart from II/1)", () => {
  const d = JSON.parse(readFileSync(new URL("../data/touch/readings.json", import.meta.url), "utf8")) as Record<string, unknown>;
  assert.ok(d[ID]);
  delete d[ID];
  // The file as it stood before D1187 (68 pieces less II/1). A fugue's reading changed on purpose: update this hash.
  assert.equal(createHash("sha256").update(JSON.stringify(d)).digest("hex"), "b984b123029d5b14291e2a865758684c7a90008823b49ca8b2c8eb3c09f77457");
  assert.equal(Object.keys(d).length, 67);
});
