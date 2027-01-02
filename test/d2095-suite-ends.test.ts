/**
 * D2095: every movement of the keyboard suites is whole: it opens on the source's first measure, ends on its last sounding one, and has as many bars
 * as the source says (each half written twice, the upbeat once). Eight dances had opened on a cadence and lost their last bar, the sources pass having
 * taken the upbeat for bar 1 (tools/suites/make_suite_specs.py, upbeat_first).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fugueById, loadExtras, type TouchFugue } from "../src/touch/fugue.ts";
import { parsePitch } from "../src/music/pitch.ts";
import { readPrintEdits } from "../tools/touch/print-edits.ts";
import { build, FOLDED, SPECS } from "../tools/touch/more-bach.ts";
import { rebar, type Rebar } from "../tools/touch/rebar.ts";
import { readMusicXml, type XmlScore } from "../tools/touch/musicxml.ts";

await loadExtras();
const QUARTER = 1920;
const ROOT = new URL("../", import.meta.url);
type Row = { id: string; bwv: string; number: number; xml: string; ranges: [number, number, number?][]; P: number; bar: number; bars: number; repeats: unknown[]; rebar?: Rebar };
type Movement = { name: string; file_measures: [number, number] };
// D2162: not the French Overture: its source has no manifest, and its dances share a measure with the next one's upbeat; test/d1684-bwv831 holds its bars and notes.
const ROWS: Row[] = (JSON.parse(readFileSync(new URL("tools/touch/suite-specs.json", ROOT), "utf8")) as Row[]).filter((r) => r.bwv !== "831");

/** D2100: two dances joined into one piece are checked each by itself, as built before the joining (test/d2100-da-capo.test.ts checks the joined piece). */
const joined = new Set([...FOLDED].flat());
const danceOf = (id: string) => (joined.has(id) ? (build(SPECS.find((s) => s.id === id)!).f as unknown as TouchFugue) : fugueById(id));

/** Opened on the second playing's first bar, which differs from the first playing's: to settle against the print when their suite is done (BACKLOG). */
const OPENS_ON_REPEAT = new Set(["bwv815-4"]);

/** D2096: the closing bar as the print has it: a trill the file writes out is one note with its sign, a drone already sounding is not struck again. */
function asPrinted(r: Row, bar: number, ns: { at: number; midi: number }[]) {
  const table = new URL(`data/sources/bach-${r.bwv}/signs/print/edits.tsv`, ROOT);
  if (!existsSync(table)) return ns;
  let out = ns;
  for (const e of readPrintEdits(readFileSync(table, "utf8")).filter((e) => e.id === r.id && e.bar === bar)) {
    for (const t of e.out) {
      const [when, what] = t.split(":");
      const [a, z] = when.split("..").map((q) => Number(q) * QUARTER);
      const gone = what.replace("(g)", "").split(",").map((q) => parsePitch(q).midi);
      out = out.filter((n) => !(gone.includes(n.midi) && (z === undefined ? n.at === a : n.at >= a && n.at < z)));
    }
    for (const t of e.in) {
      const m = /^([\d.]+):([A-G][#b]*\d)(?!.*\(g\))/.exec(t);
      if (m) out = [...out, { at: Number(m[1]) * QUARTER, midi: parsePitch(m[2]).midi }];
    }
  }
  return out;
}

/** French Suite 5 came in before the sources pass and has no manifest (D1085): its movements in the file, read from the file's own bars. */
const NO_MANIFEST_816: Movement[] = [0, 49, 115, 196, 245, 306, 339].map((from, i, a) => ({ name: `${i + 1}`, file_measures: [from, a[i + 1] ?? 452] }));

const files = new Map<string, { x: XmlScore; movements: Movement[] }>();
const source = (r: Row) => {
  if (!files.has(r.bwv))
    files.set(r.bwv, {
      x: readMusicXml(new URL(`data/sources/bach-${r.bwv}/pdmx/${r.xml}`, ROOT).pathname),
      movements: (r.bwv === "816" ? NO_MANIFEST_816 : (JSON.parse(readFileSync(new URL(`data/sources/bach-${r.bwv}/manifest.json`, ROOT), "utf8")).movements as Movement[])).filter((m) => !/da capo/i.test(m.name)),
    });
  const { x: file, movements } = files.get(r.bwv)!;
  const x = r.rebar ? rebar(file, r.rebar) : file; // D2129: barred as the print has it
  const notesOf = (i: number) => {
    const a = x.measures[i].on, z = x.measures[i + 1]?.on ?? x.length;
    return x.parts[0].notes.filter((n) => n[0] >= a && n[0] < z).map((n) => ({ at: n[0] - a, midi: parsePitch(n[2]).midi }));
  };
  const [first, end] = r.rebar ? [r.rebar.from, r.rebar.to + x.measures.length - file.measures.length] : movements[r.number - 1].file_measures;
  let last = end - 1;
  while (last > first && !notesOf(last).length) last--; // a last measure of rests, or of tied-over notes only, strikes nothing
  return { notesOf, first, last, end };
};
const key = (ns: { at: number; midi: number }[]) => [...new Set(ns.map((n) => `${n.at}:${n.midi}`))].sort().join(" ");

test("D2095: each suite movement opens on the source's first measure and ends on its last sounding one", () => {
  for (const r of ROWS) {
    const { notesOf, first, last, end } = source(r);
    const from = r.ranges[0][0] - 1, to = r.ranges.at(-1)![1] - 1;
    if (!OPENS_ON_REPEAT.has(r.id)) assert.equal(key(notesOf(from)), key(notesOf(first)), `${r.id}: opens on measure ${from + 1}, the source on ${first + 1}`);
    // The end: the last sounding measure, or that same bar in the half's other playing; a source file may add an empty measure after it.
    const silent = to > last && to < end;
    assert.ok(silent || key(notesOf(to)) === key(notesOf(last)), `${r.id}: ends on measure ${to + 1}, the source on ${last + 1}`);
    const f = danceOf(r.id);
    const all = [...f.voices.flat(), ...(f.bandVoices ?? []).flatMap((b) => b.notes)] as readonly (readonly number[])[];
    const on = f.bars.at(silent ? -1 - (to - last) : -1)!.on;
    const struck = all.filter((n) => n[0] >= on).map((n) => ({ at: n[0] - on, midi: n[2] }));
    const want = asPrinted(r, f.bars.at(silent ? -1 - (to - last) : -1)!.n, notesOf(last));
    assert.equal(key(struck), key(want), `${r.id}: the closing bar in the game`);
  }
});

test("D2095: the number of bars and the bar's length are the source's", () => {
  for (const r of ROWS) {
    const { first, end } = source(r);
    const f = danceOf(r.id);
    assert.equal(f.bars.length, r.bars, r.id);
    assert.equal(f.barTicks, r.bar, `${r.id}: the bar's length`);
    if (r.repeats.length !== 2) continue; // written once, or its repeats only partly found
    const upbeat = r.P > 0 ? 1 : 0;
    // BWV 807's Gigue is played once more, without its repeats, after both halves twice (the print's "Da Capo dal Segno (senza repetizione) al Fine"): that return is written once (D2114).
    const again = r.id === "bwv807-7" ? 74 : 0;
    // BWV 825's Corrente: the file writes its first half out twice more and breaks off and restarts the second; the print has 28 and 32 bars, each twice (D2144).
    // BWV 830's Air: the last four bars and their upbeat are the second ending the print writes out, after the repeat sign: played once (D2159).
    const loose = r.id === "bwv825-3" ? 29 : r.id === "bwv830-4" ? -4 : 0;
    const twice = 2 * (r.bars - upbeat - again) + again + upbeat + loose;
    assert.ok(end - first === twice || end - first === twice + 1, `${r.id}: ${r.bars} bars, upbeat ${upbeat}: ${twice} measures written out, ${end - first} in the source`);
  }
});
