// D1295: LISTEN's pure helpers (phase 1): sections for every piece, the scrubber's round trips, the previous section, PLAY FROM HERE's start.
import { test } from "node:test";
import assert from "node:assert/strict";
import { barAt, barStart, beatOf, loadExtras, PIECES, MORE_BACH, CHORALES, type TouchFugue } from "../src/touch/fugue.ts";
import { mapOf, nextSectionTick, playFrom, prevSectionTick, scrubTick, scrubX, sectionAt, sectionsOf } from "../src/bench/listen.ts";

await loadExtras();
const ALL: TouchFugue[] = [...PIECES, ...MORE_BACH, ...CHORALES];

test("D1295: sections of every piece: in order, within the piece, none empty, the first at the start; a fugue always has them", () => {
  let fugues = 0;
  for (const f of ALL) {
    const s = sectionsOf(f);
    if (f.kind === "fugue" && f.entries.length > 0) {
      fugues++;
      assert.ok(s.length > 1, `${f.id}: a fugue with entries has sections`);
    }
    if (!s.length) continue;
    assert.equal(s[0].from, f.bars[0]?.on ?? 0, `${f.id}: the first section at the start`);
    for (let i = 0; i < s.length; i++) {
      assert.ok(s[i].to > s[i].from, `${f.id}: section ${i} not empty`);
      assert.ok(s[i].from >= 0 && s[i].to <= f.length, `${f.id}: within the piece`);
      if (i) assert.equal(s[i].from, s[i - 1].to, `${f.id}: in order, no gap`);
      assert.equal(barStart(f, s[i].bar), s[i].from, `${f.id}: begins at a bar's start`);
      assert.ok(s[i].name.length > 0);
    }
    assert.equal(s.at(-1)!.to, f.length);
  }
  assert.ok(fugues > 50, "many fugues checked");
});

test("D1295: the scrubber and bars round-trip; a drag snaps to a bar; the ends hold", () => {
  for (const f of ALL) {
    for (const b of f.bars) {
      const t = scrubTick(f, scrubX(f, b.on));
      assert.equal(t, barStart(f, barAt(f, b.on)), `${f.id}: bar ${b.n}`);
      assert.equal(barAt(f, t), barAt(f, b.on));
    }
    assert.equal(scrubTick(f, 0), barStart(f, barAt(f, 0)));
    assert.ok(scrubTick(f, 1) < f.length);
    assert.ok(scrubTick(f, -3) === scrubTick(f, 0) && scrubTick(f, 9) === scrubTick(f, 1));
  }
});

test("D1295: previous section: within two seconds of a start the one before, else this one's start; next section; none past the last", () => {
  const f = ALL.find((p) => p.id === "wtc1f01")!;
  const s = sectionsOf(f);
  const tps = 4;
  assert.ok(s.length >= 3);
  assert.equal(prevSectionTick(f, s, s[2].from + 3 * tps, tps), s[2].from, "well into a section: its start");
  assert.equal(prevSectionTick(f, s, s[2].from + 1 * tps, tps), s[1].from, "within 2 s: the one before");
  assert.equal(prevSectionTick(f, s, s[0].from + 1, tps), s[0].from, "the first: the piece's start");
  assert.equal(nextSectionTick(s, s[1].from + 1), s[2].from);
  assert.equal(nextSectionTick(s, s.at(-1)!.from + 1), null);
  assert.equal(sectionAt(s, s[1].from)!.from, s[1].from);
});

test("D1295: PLAY FROM HERE: the current bar's start; one bar back within its first beat; scored only from bar 1", () => {
  const f = ALL.find((p) => p.id === "wtc1f01")!;
  const beat = beatOf(f).ticks;
  const b5 = barStart(f, 5);
  assert.deepEqual(playFrom(f, b5 + beat * 1.5), { from: b5, bar: 5, scored: false });
  assert.deepEqual(playFrom(f, b5 + 1), { from: barStart(f, 4), bar: 4, scored: false });
  assert.equal(playFrom(f, barStart(f, 2) + 1).scored, true, "within bar 2's first beat: bar 1: the ordinary PLAY");
  assert.equal(playFrom(f, 0).scored, true);
  assert.equal(playFrom(f, 0).from, f.bars[0].on);
});

test("D1295: the map: a line per voice, entries marked", () => {
  const f = ALL.find((p) => p.id === "wtc1f01")!;
  const m = mapOf(f, 100);
  assert.equal(m.lines.length, f.voices.length);
  assert.ok(m.lines.some((l) => l.includes(2)), "entries brighter");
  assert.ok(m.sections.every((x) => x >= 0 && x < 1));
});

import { readFileSync } from "node:fs";
import { practiceOptions } from "../src/bench/practice.ts";
const read = (p: string) => readFileSync(p, "utf8");

test("D1295: LISTEN records nothing: its end returns before any best, seal, take or lite record; no take is recorded; it is a developer-view entry only", () => {
  const app = read("src/bench/BenchApp.tsx");
  const loop = app.slice(app.indexOf("const loop = () => {\n      rec?.frame();"));
  const end = loop.indexOf("// D1295: LISTEN to its end");
  assert.ok(end > 0, "LISTEN's own end");
  for (const rec of ["recordLite(", "recordBest(", "recordSeal(", "recordFugue(", "recordPrelude(", "recordLiteBest(", "recordLesson(", "setTakeSaved(", "draftTake.current ="]) {
    assert.ok(loop.indexOf(rec) > end, `${rec} comes only after LISTEN's end (which returns)`);
  }
  assert.match(loop.slice(end, end + 400), /return;/);
  assert.match(app, /const takeable = [^;]*&& !ls;/, "no take recorded in LISTEN");
  assert.match(app, /\{\.\.\.\(full \? \{ listen:/, "the entry only in the developer view");
  assert.match(read("src/bench/Selection.tsx"), /\{p\.listen && \(/, "an optional button only");
});

test("D1295: no words on LISTEN's roll: the YOU label is skipped in its frame; the transport's words are DOM, in the columns", () => {
  const box = read("src/touch/MusicBox.tsx");
  assert.match(box, /if \(!fr\.listen\) \{\n\s+let n: LaneNote/);
  assert.match(read("src/bench/BenchApp.tsx"), /\.\.\.\(ls \? \{ listen: true as const \} : \{\}\)/);
});

test("D1295: PLAY FROM HERE's unscored run: from the bar, to the end, the same tempo, no failing, no crowd, nobody listening-only", () => {
  const f = ALL.find((p) => p.id === "wtc1f01")!;
  const pf = playFrom(f, barStart(f, 9) + 3 * beatOf(f).ticks);
  const run = { piece: f.id, from: pf.from, until: f.length, bpm: 72, loop: false, wait: false, listen: false, mute: [], bars: "9–27", fromListen: true as const };
  const o = practiceOptions(run);
  assert.equal(o.bpm, 72);
  assert.equal(o.until, f.length);
  assert.equal(o.fail, false);
  assert.equal(o.demo, false);
  assert.equal(pf.from, barStart(f, 9));
  assert.equal(pf.scored, false);
  const app = read("src/bench/BenchApp.tsx");
  assert.match(app, /practice\.current = \{ piece: f\.id, from: pf\.from, until: f\.length, bpm: rateBpm\(bpm, ls\.rate\),/, "the tempo heard in LISTEN (D1336)");
  assert.match(app, /if \(pf\.scored\) \{\n\s+setPick\(\{ share: 0, voice: v \}\);\n\s+return start\(true\);/, "bar 1: the ordinary scored PLAY");
});

import { hearFrom, rateAt, rateBpm, xOfRate, stepRates, RATE_MIN, RATE_MAX, RECORDED_SOUNDS } from "../src/bench/listen.ts";
import { stepTempi } from "../src/bench/tempo-steps.ts";

test("D1336: the tempo slider: the centre is the game's tempo (a little snap), the left runs to STUDY (half), the right to 1.6×; the maps are inverses", () => {
  assert.equal(rateAt(0), RATE_MIN);
  assert.equal(rateAt(1), RATE_MAX);
  assert.equal(rateAt(0.5), 1);
  assert.equal(rateAt(0.48), 1, "snaps to the game's tempo near the middle");
  let last = 0;
  for (let i = 0; i <= 100; i++) {
    const r = rateAt(i / 100);
    assert.ok(r >= last && r >= RATE_MIN && r <= RATE_MAX, `monotone at ${i}`);
    last = r;
  }
  for (const r of [0.5, 0.62, 0.8, 1, 1.2, 1.45, 1.6]) assert.ok(Math.abs(rateAt(xOfRate(r)) - r) < 0.02, `round trip ${r}`);
  assert.equal(rateBpm(80, 0.5), 40);
  assert.equal(rateBpm(80, 1), 80);
  assert.equal(rateBpm(80, 1.6), 128);
  const st = stepRates("wtc1f01", 80);
  assert.ok(st.slow < st.normal && st.fast >= st.normal);
  // D1318: over whichever step was chosen, each rate lands on its step's own tempo (a recording exists at exactly those).
  const g = stepTempi("bwv232-04")!;
  for (const base of [g.slow, g.default, g.fast]) {
    const r = stepRates("bwv232-04", base);
    assert.deepEqual([rateBpm(base, r.slow), rateBpm(base, r.normal), rateBpm(base, r.fast)], [g.slow, g.default, g.fast]);
  }
  assert.deepEqual([...RECORDED_SOUNDS], ["capellaRec", "popChoir", "ddspStrings", "ddspYou"], "the CAPELLA recorded pilot's sound; D1360: POP CHOIR's; D1376: DDSP STRINGS and DDSP STRINGS + YOU");
});

test("D1300: HEAR IT FROM BAR n: two bars before the failing bar", () => {
  const f = ALL.find((p) => p.id === "wtc1f01")!;
  assert.equal(hearFrom(f, 9), barStart(f, 7));
  assert.equal(hearFrom(f, 2), f.bars[0].on);
  assert.equal(hearFrom(f, 1), f.bars[0].on);
});

test("D1300, D1336: LISTEN's tempo, the result card's HEAR IT FROM BAR n, the pop-up's and the pair's buttons: developer view only, in the sources", () => {
  const app = read("src/bench/BenchApp.tsx");
  assert.match(app, /full && phase\.failedBar !== null && \(/, "HEAR IT FROM BAR n: after the crowd left, the developer view");
  assert.match(app, /startListen\(\{ tick: hearFrom\(f, phase\.failedBar!\)/);
  assert.match(app, /\.\.\.\(full \? \{ listen: \(\) => startListen\(\) \} : \{\}\)/, "the MORE BACH pop-up's LISTEN");
  assert.match(app, /bpm: rateBpm\(bpm, ls\.rate\)/, "the slider's rate is the run's tempo");
  assert.match(read("src/bench/PlayPop.tsx"), /\{listen && \(/);
  assert.match(read("src/bench/Selection.tsx"), /sel-listen-prelude[\s\S]*sel-listen-fugue/);
});

test("D1302-D1304: LISTEN has no LOOP; the selection's actions stand in a reserved footer; the overlap check over every piece card exists", () => {
  const app = read("src/bench/BenchApp.tsx");
  assert.doesNotMatch(app, /lsLoop|ls\.loop/, "LOOP is gone");
  assert.doesNotMatch(read("src/bench/ListenTransport.tsx"), /ls-loop/);
  const sel = read("src/bench/Selection.tsx");
  assert.match(sel, /className="sel-actions" id="sel-actions"/);
  assert.ok(sel.indexOf('id="sel-actions"') < sel.indexOf('id="sel-play"') && sel.indexOf('id="sel-play"') < sel.indexOf('id="sel-listen"'), "PLAY then LISTEN, both in the footer");
  assert.match(read("src/bench/selection.css"), /\.sel-actions \{ flex: none;/);
  assert.match(read("src/bench/selection.css"), /\.sel-actions \.sel-listen \{ min-height: 26px;/);
  const tool = read("tools/touch/selection-overlap.cjs");
  assert.match(tool, /\[932, 430\], \[667, 375\]/);
  assert.match(tool, /querySelectorAll\('\.sel-tab'\)/, "every collection");
  assert.match(read("CLAUDE.md"), /selection-overlap\.cjs/);
});

import { liteLevel, measuredLevel } from "../src/bench/lite.ts";
test("D1337: a stub piece (the browser build's notes-not-yet-loaded WTC prelude) gets a level without reading its voices: no blank desktop page", () => {
  const stub = { id: "wtc1p03", kind: "prelude" } as { voices?: unknown };
  assert.equal(measuredLevel(stub, "wtc1p03"), null, "no notes: no measured stars, no throw");
  const loaded = ALL.find((p) => p.id === "wtc1p03")!;
  assert.ok(measuredLevel(loaded, "wtc1p03"), "with its notes: its own stars");
  for (const p of ALL.filter((x) => x.kind === "prelude")) assert.ok(liteLevel(p.id).label);
  const grid = read("src/bench/LiteGrid.tsx");
  assert.match(grid, /pieceReady\(id\)\)\n\s+\.map/, "a card is drawn once its notes are in");
  assert.match(grid, /ids\.map\(loadPiece\)/, "the computer's grid brings the tab's notes in");
});
