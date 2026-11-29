/**
 * XIV P5a''' (docs/xiv/LISTEN-4.md): C2's clips, checked without ears. Each clip's notes are exactly the picked
 * voicing's subjects (combine2.ts, the forms moved by octaves only), the theme entering at 233:1; no free note sounds
 * after a clip begins; the context ends where the clip begins; the MIDI files read back; every MP3 is there.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { parsePitch } from "../src/music/pitch.ts";
import { q } from "../tools/xiv/combine.ts";
import { linesOf, partNotes, ZERO } from "../tools/xiv/combine2.ts";
import { readMidi, fragmentNotes } from "../tools/xiv/listen.ts";
import { buildClips4, picks, takesOf4, OUT4, PICKS } from "../tools/xiv/listen4.ts";

const clips = buildClips4();
const sig = (ns: { midi: number; at: number; dur: number }[]) => ns.map((n) => `${n.midi} ${n.at.toFixed(4)} ${n.dur.toFixed(4)}`).sort();

test("each clip is a picked voicing's subjects, unchanged, the theme at 233:1", () => {
  const { picked } = picks();
  assert.equal(clips.length, PICKS + 1);
  const c2 = clips.filter((c) => c.group !== "ref");
  for (const r of picked) {
    const want = sig(linesOf(r.cand).flatMap((p) => partNotes(p).map((n) => ({ midi: parsePitch(n.pitch).midi, at: ZERO + n.at, dur: n.dur }))));
    assert.ok(c2.some((c) => c.rank === r.rank && JSON.stringify(sig(c.notes)) === JSON.stringify(want)), `rank ${r.rank}`);
  }
  for (const c of c2) {
    assert.equal(c.from, q(233, 1), c.label);
    assert.ok(c.notes.every((n) => n.subject !== "free"), c.label);
    assert.ok(c.notes.some((n) => n.subject === "M" && n.at === q(233, 1)), c.label);
  }
  assert.ok(c2.some((c) => c.group === "bass") && c2.some((c) => c.group === "aug"));
});

test("contexts end where the clips begin, and are the fragment's 228:1 onwards", () => {
  for (const c of clips) {
    assert.ok(c.context.every((n) => n.at + n.dur <= c.from + 1e-9), c.label);
    assert.equal(c.context.length, fragmentNotes(q(228, 1), c.from).length, c.label);
  }
});

test("the MIDI files read back and every MP3 is there", () => {
  const page = readFileSync(`${OUT4}/index.html`, "utf8");
  for (const c of clips) {
    assert.deepEqual(sig(readMidi(readFileSync(`${OUT4}/midi/${c.label}.mid`))), sig(c.notes.map((n) => ({ ...n, at: n.at - c.from }))), c.label);
    for (const t of takesOf4(c)) { assert.ok(existsSync(`${OUT4}/${t.file}`), t.file); assert.ok(page.includes(`"${t.file}"`)); }
  }
});
