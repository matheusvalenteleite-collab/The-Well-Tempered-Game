import { test } from "node:test";
import assert from "node:assert/strict";

test("D126: the library: all 48 from the corpus, each fugue with its voices as encoded, its subject and entries (the first at the start, the answer next in another voice)", async () => {
  const { LIBRARY } = await import("../src/wtc/library.ts");
  assert.equal(LIBRARY.length, 48);
  assert.equal(new Set(LIBRARY.map((l) => l.key)).size, 24);
  for (const l of LIBRARY) {
    const f = l.fugue();
    assert.ok(f.count >= 2 && f.count <= 5, l.id);
    assert.ok(f.entries.length >= 3, `${l.id}: ${f.entries.length} entries`);
    const [a, b] = f.entries;
    assert.notEqual(f.voice[a.notes[0]], f.voice[b.notes[0]], `${l.id}: the answer in another voice`);
    assert.ok(f.entries.every((e) => e.notes.length >= 3 && new Set(e.notes.map((i) => f.voice[i])).size === 1), l.id);
    const p = l.prelude();
    assert.ok(p.notes.length > 200 && p.count >= 1, l.id);
  }
  // Book I no. 8: the prelude in E flat minor, the fugue in D sharp minor.
  const eight = LIBRARY.find((l) => l.id === "wtc1.08")!;
  assert.deepEqual([eight.preludeKey, eight.key], ["eb", "d#"]);
});

test("D128/D131: a recording of every prelude and fugue (Ishizaka, Book I; Loesser, Book II), its bar lines in order, every bar played", async () => {
  const { LIBRARY } = await import("../src/wtc/library.ts");
  const { trackOf, secondsAt, barAt } = await import("../src/audio/recording.ts");
  for (const l of LIBRARY) {
    for (const prelude of [true, false]) {
      const p = prelude ? l.prelude() : l.fugue();
      const tr = trackOf(l.id, prelude);
      assert.ok(tr, `${l.id}${prelude ? "p" : "f"}`);
      assert.equal(tr!.performer, l.book === 1 ? "Kimiko Ishizaka" : "Arthur Loesser");
      assert.equal(tr!.t.length, tr!.b.length + 1, l.id);
      assert.ok(tr!.t.every((x, i) => i === 0 || x >= tr!.t[i - 1]), `${l.id}: times in order`);
      const bars = Math.ceil(Math.max(...p.notes.map((n) => n.at + n.dur)) / p.barQuarters - 1e-6);
      assert.deepEqual([...new Set(tr!.b)].sort((a, b) => a - b), Array.from({ length: bars }, (_, i) => i), `${l.id}: every bar played`);
      const s = secondsAt(tr!, 1.5 * p.barQuarters, p.barQuarters);
      assert.equal(barAt(tr!, s), 1, l.id);
    }
  }
  // Book II no. 2: Loesser takes both repeats of the prelude.
  const two = trackOf("wtc2.02", true)!;
  assert.equal(two.b.length, 2 * new Set(two.b).size);
});
