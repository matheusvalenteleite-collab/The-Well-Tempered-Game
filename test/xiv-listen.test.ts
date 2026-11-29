/**
 * XIV P5a (docs/xiv/LISTEN-1.md): the listening page's clips, checked without ears. Each clip's notes, as written to
 * data/xiv/listen/clips.json (what the render plays) and re-read from its MIDI file, are exactly C1's placements in
 * data/xiv/combinations.json (forms, levels, octaves, onsets) placed at Bach's triple, or Bach's own text for clip 0;
 * the context is the fragment's 228:1-233:2 unchanged; every take's MP3 is there.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { CLIP_FROM, CONTEXT_FROM, DEFS, OUT, fragmentNotes, loadBest, notesOf, readMidi, searchM14TopOrder, takesOf, type Clip, type LNote, type Placed } from "../tools/xiv/listen.ts";
import { forms } from "../tools/xiv/subjects.ts";

const saved = JSON.parse(readFileSync(`${OUT}/clips.json`, "utf8")).clips as Clip[];
const best = loadBest();
const key = (n: { voice: string; midi: number; at: number; dur: number }) => `${n.voice} ${n.midi} ${n.at.toFixed(4)} ${n.dur.toFixed(4)}`;
const keys = (ns: { voice: string; midi: number; at: number; dur: number }[]) => ns.map(key).sort();

test("the clip list is the plan's: fifteen clips, the groups in order", () => {
  assert.equal(saved.length, DEFS.length);
  assert.equal(saved.length, 15);
  assert.deepEqual(saved.map((c) => c.group), DEFS.map((d) => d.group));
});

test("every combination clip is C1's placement exactly, and its notes are those placements' notes", () => {
  let m14: ReturnType<typeof searchM14TopOrder> | null = null;
  for (const [i, d] of DEFS.entries()) {
    if (d.group === "ref") continue;
    const c = saved[i];
    const src = d.search ? (m14 ??= searchM14TopOrder()) : best[d.list!][d.index!];
    assert.deepEqual(c.data!.placements, src.placements, `clip ${i}: placements`);
    assert.equal(c.data!.order, src.order, `clip ${i}: order`);
    assert.deepEqual(keys(c.notes), keys(notesOf(src.placements as Placed[])), `clip ${i}: notes`);
    // Each subject complete: as many notes as its form, nothing else.
    for (const p of src.placements) {
      const f = forms().find((x) => x.name === p.form)!;
      assert.equal(c.notes.filter((n) => n.voice === p.voice).length, f.notes.length, `clip ${i}: ${p.form} complete`);
    }
    assert.equal(c.notes.length, src.placements.reduce((s, p) => s + forms().find((x) => x.name === p.form)!.notes.length, 0), `clip ${i}: no added note`);
    assert.ok(c.notes.every((n) => n.subject !== "free"), `clip ${i}: no free voice`);
    assert.equal(c.from, CLIP_FROM, `clip ${i} starts with S2 at 233:2`);
  }
});

test("the theme-form clips (D) keep the triple unchanged and differ only in the theme", () => {
  const d = saved.filter((c) => c.group === "d");
  const triple = (c: Clip) => c.data!.placements.filter((p) => !p.form.startsWith("M"));
  assert.deepEqual(triple(d[0]), triple(d[1]));
  assert.deepEqual(triple(d[1]), triple(d[2]));
  assert.deepEqual(d.map((c) => c.data!.placements.find((p) => p.form.startsWith("M"))!.form.split(" ")[0]), ["M14", "M12", "M12syn"]);
});

test("clip 0 is Bach's text from 233:2 to the fragment's end, its subjects where F1 has them", () => {
  const c = saved[0];
  assert.deepEqual(keys(c.notes), keys(fragmentNotes(CLIP_FROM, Infinity)));
  const s2 = c.notes.filter((n) => n.subject === "S2"), s1 = c.notes.filter((n) => n.subject === "S1"), s3 = c.notes.filter((n) => n.subject === "S3");
  assert.ok(s2.every((n) => n.voice === "A") && s1.every((n) => n.voice === "B") && s3.every((n) => n.voice === "T"));
  // The alto from 233:2 to the end is S2 throughout (41 notes here: the 114 statement has 42; the fragment stops at 239:1).
  assert.equal(s2.length, c.notes.filter((n) => n.voice === "A").length);
  assert.equal(s1.length, 7);
  assert.equal(s3.length, 10);
  assert.ok(c.notes.some((n) => n.voice === "S") && c.notes.filter((n) => n.voice === "S").every((n) => n.subject === "free"));
});

test("the context is the fragment's 228:1-233:2, as written, and nothing of it sounds past 233:2", () => {
  const ctx = fragmentNotes(CONTEXT_FROM, CLIP_FROM);
  for (const c of saved) {
    assert.deepEqual(keys(c.context), keys(ctx));
    assert.ok(c.context.every((n: LNote) => n.at + n.dur <= CLIP_FROM + 1e-9), "no context note held into the clip");
  }
});

test("each clip's MIDI file reads back to its note list", () => {
  for (const c of saved) {
    const m = readMidi(readFileSync(`${OUT}/midi/clip-${String(c.n).padStart(2, "0")}.mid`));
    assert.deepEqual(keys(m), keys(c.notes.map((n) => ({ ...n, at: n.at - c.from }))), `clip ${c.n}`);
  }
});

test("every take's MP3 is there and the page inlines the same clips", () => {
  const page = readFileSync(`${OUT}/index.html`, "utf8");
  for (const c of saved) {
    for (const t of takesOf(c)) {
      assert.ok(existsSync(`${OUT}/${t.file}`), t.file);
      assert.ok(page.includes(`"${t.file}"`), `page: ${t.file}`);
    }
  }
  assert.ok(!page.includes("/*CLIPS*/"));
});
