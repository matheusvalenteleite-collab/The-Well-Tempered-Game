/**
 * XIV C2 (tools/xiv/combine2.ts, docs/xiv/COMBINATIONS-2.md): the frame is read from Bach's text, no subject is altered,
 * every voicing keeps the frame and the fragment's compass; the harmony judge reads chords as it should; and the
 * calibration pieces (Nottebohm's N1, Riemann's 255 and 269, Bach's own triple) rank where the report says.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parsePitch } from "../src/music/pitch.ts";
import { forms } from "../tools/xiv/subjects.ts";
import { RANGE } from "../tools/xiv/combine.ts";
import { analyse, augmented, bachDistances, dissonant, generate, idOf, LEVELS, partNotes, run, S2_AFTER } from "../tools/xiv/combine2.ts";

const m = (p: string) => parsePitch(p).midi;
const { ranked, report } = run();

test("the frame: Bach's distances from S2 at 233-235, the theme first on the bar line", () => {
  const d = bachDistances();
  assert.deepEqual([d.S1, d.S3], [5, 9]);
  for (const r of ranked) {
    const on = Object.fromEntries(r.cand.parts.map((p) => [p.subj, p.on]));
    assert.equal(on.M, 0);
    assert.ok(S2_AFTER.includes(on.S2));
    assert.equal(on.S1 - on.S2, 5);
    assert.equal(on.S3 - on.S2, 9);
    assert.deepEqual(r.cand.parts.map((p) => p.voice).sort(), [0, 1, 2, 3]);
  }
  assert.equal(new Set(ranked.map((r) => idOf(r.cand))).size, ranked.length);
});

test("no subject altered: every line is a form moved by whole octaves, inside its voice's compass", () => {
  const read = new Map(forms().map((f) => [f.name, f]));
  for (const L of LEVELS()) for (const f of [L.s2, L.s3, ...L.s1.map((x) => x.form), ...L.themes]) {
    const base = read.get(f.name.replace(/aug/, "")) ?? null;
    if (base && !f.name.includes("aug")) assert.deepEqual(f.notes, base.notes, f.name);
  }
  const m12 = read.get("M12 on D")!, a = augmented(m12);
  assert.deepEqual(a.notes.map((n) => [m(n.pitch), n.at, n.dur]), m12.notes.map((n) => [m(n.pitch), n.at * 2, n.dur * 2]));
  for (const r of ranked.slice(0, 300)) for (const p of r.cand.parts) {
    const ns = partNotes(p);
    assert.equal(ns.length, p.form.notes.length);
    ns.forEach((n, i) => { assert.equal(m(n.pitch) - m(p.form.notes[i].pitch), 12 * p.k); assert.equal(n.dur, p.form.notes[i].dur); });
    assert.ok(Math.min(...ns.map((n) => m(n.pitch))) >= RANGE[p.voice][0] && Math.max(...ns.map((n) => m(n.pitch))) <= RANGE[p.voice][1]);
  }
  // Derived levels are real transpositions of Bach's own forms (pitch classes moved by one interval throughout).
  const g = LEVELS().find((l) => l.key === "g")!;
  assert.deepEqual(g.s3.notes.map((n) => (m(n.pitch) - 5) % 12), read.get("S3 on Bb")!.notes.map((n) => m(n.pitch) % 12));
});

test("the harmony judge reads chords and dissonances", () => {
  assert.deepEqual([analyse([50, 53, 57]).role, analyse([50, 53, 57]).complete], [0, true]);
  assert.equal(analyse([53, 57, 62]).role, 1);
  assert.equal(analyse([57, 62, 65]).role, 2);
  assert.equal(analyse([50, 53, 57, 60]).seventh, true);
  assert.equal(analyse([50, 51, 52]).kind, "nonchord");
  assert.equal(dissonant([50, 57, 62]), false);
  assert.equal(dissonant([50, 55, 59]), true); // a fourth over the bass
  assert.equal(dissonant([50, 57, 60]), true); // a seventh
});

test("calibration: Nottebohm's N1, Riemann's 255 and 269, and Bach's own triple rank near the top", () => {
  const cal = Object.fromEntries(report.calibration.inFrame.map((c) => [c.id, c]));
  const n = ranked.length;
  assert.ok(cal.N1.rank <= n * 0.02, `N1 ${cal.N1.rank}`);
  assert.ok(cal.R255.rank <= n * 0.02, `R255 ${cal.R255.rank}`);
  assert.ok(cal.R269.rank <= n * 0.05, `R269 ${cal.R269.rank}`);
  const t = report.calibration.bachTriple;
  assert.ok(t.rank <= t.of * 0.05, `triple ${t.rank}/${t.of}`);
  // The search's count and the data file agree.
  const file = JSON.parse(readFileSync(new URL("../data/xiv/combinations2.json", import.meta.url), "utf8"));
  assert.equal(file.counts.voicings, n);
  assert.equal(generate().length, n);
  assert.deepEqual(file.calibration.inFrame.map((c: { id: string; rank: number }) => [c.id, c.rank]), report.calibration.inFrame.map((c) => [c.id, c.rank]));
  assert.equal(file.calibration.bachTriple.rank, t.rank);
  assert.deepEqual(file.top.slice(0, 10).map((x: { score: number }) => x.score), ranked.slice(0, 10).map((r) => r.verdict.score));
});
