/**
 * XIV P5a'' (docs/xiv/LISTEN-3.md): the other completers' clips, checked without ears. Riemann's file is not committed
 * (X2), so the test reads the committed note lists: each quadruple-combination clip has the voice layout of
 * data/xiv/completions/riemann.json (read earlier from his file and checked against Kolneder), the MIDI files read
 * back to the note lists, and every MP3 is there.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { readMidi, type LNote } from "../tools/xiv/listen.ts";
import { OUT3, takesOf3, type Clip3 } from "../tools/xiv/listen3.ts";
import { q } from "../tools/xiv/combine.ts";

const clips = JSON.parse(readFileSync(`${OUT3}/clips.json`, "utf8")).clips as Clip3[];
const riemann = JSON.parse(readFileSync(new URL("../data/xiv/completions/riemann.json", import.meta.url), "utf8"));

test("each Riemann combination clip has his voice layout (riemann.json, Kolneder)", () => {
  for (const [label, bar] of [["R1", 255], ["R2", 261], ["R3", 269], ["R4", 279]] as const) {
    const c = clips.find((x) => x.label === label)!;
    const combo = riemann.combinations.find((x: { bar: number }) => x.bar === bar);
    for (const [voice, subject] of Object.entries(combo.voices) as [string, number][]) {
      const tag = subject === 4 ? "M" : `S${subject}`;
      const ns = c.notes.filter((n: LNote) => n.voice === voice && n.subject === tag);
      assert.ok(ns.length >= 6, `${label}: ${voice} has ${tag} (${ns.length} notes)`);
    }
    assert.ok(c.from >= q(bar, 1) - 1e-9 && c.from < q(bar + 1, 1), `${label} starts in bar ${bar}`);
  }
});

test("the whole ending runs from 240 to Riemann's last bar; contexts end where clips begin", () => {
  const r0 = clips.find((x) => x.label === "R0")!;
  assert.equal(r0.from, q(240, 1));
  assert.ok(r0.to > q(288, 1));
  for (const c of clips) assert.ok(c.context.every((n) => n.at + n.dur <= c.from + 1e-9), c.label);
});

test("the MIDI files read back and every MP3 is there", () => {
  const sig = (ns: { midi: number; at: number; dur: number }[]) => ns.map((n) => `${n.midi} ${n.at.toFixed(4)} ${n.dur.toFixed(4)}`).sort();
  const page = readFileSync(`${OUT3}/index.html`, "utf8");
  for (const c of clips) {
    assert.deepEqual(sig(readMidi(readFileSync(`${OUT3}/midi/${c.label}.mid`))), sig(c.notes.map((n) => ({ ...n, at: n.at - c.from }))), c.label);
    for (const t of takesOf3(c)) { assert.ok(existsSync(`${OUT3}/${t.file}`), t.file); assert.ok(page.includes(`"${t.file}"`)); }
  }
});
