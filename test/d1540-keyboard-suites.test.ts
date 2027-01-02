/**
 * D1540: the keyboard suites as whole suites (English 806-811, French 812-815 and 817, Partitas 825-830; French Suite 5 is D1085) in the
 * developer view's MORE tab only: every movement, MuseScore CC0 notes, each labelled "provisional until ornament check", none in the
 * main game, no note added.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import { liteTabOf, MORE_SECTIONS } from "../src/bench/lite.ts";
import { readMusicXml } from "../tools/touch/musicxml.ts";
import { FOLDED, SPECS } from "../tools/touch/more-bach.ts";

await loadExtras();
const ROOT = new URL("../", import.meta.url);
const COUNTS: Record<string, number> = { "806": 9 /* D2117: the Bourrées one piece */, "807": 6 /* D2114: the Bourrées one piece */, "808": 6 /* D2100: the Gavottes one piece */, "809": 6 /* D2112: the Menuets one piece */, "810": 6 /* D2120: the Passepieds one piece */, "811": 7 /* D2123: the Gavottes one piece */, "812": 5 /* D2126: the Menuets one piece */, "813": 6, "814": 6 /* D2132: the Menuet and Trio one piece */, "815": 7, "817": 8, "825": 6 /* D2144: the Menuets one piece */, "826": 6, "827": 7, "828": 7, "829": 7, "830": 7 };
/** D2096: BWV 808 is read against the print, note by note (test/d2096-print-edits.test.ts): no longer provisional, and its notes differ from the file's where the print does. */
const READ = new Set(["830", "829", "828", "827", "826", "825", "817", "816", "815", "814", "813", "812", "806", "807", "808", "809", "810", "811"]);
const read = (id: string) => READ.has(id.slice(3, 6));
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);

test("D1540, D2100: 112 pieces (121 movements, nine pairs of dances joined) in 17 suites, each its own MORE section, the movements in order", () => {
  assert.equal(Object.values(COUNTS).reduce((a, b) => a + b, 0), 112);
  for (const [bwv, n] of Object.entries(COUNTS)) {
    const ids = MORE_BACH.filter((f) => f.id.startsWith(`bwv${bwv}-`)).map((f) => f.id);
    assert.deepEqual(ids, Array.from({ length: n + [...FOLDED.keys()].filter((id) => id.startsWith(`bwv${bwv}-`)).length }, (_, i) => `bwv${bwv}-${i + 1}`).filter((id) => !FOLDED.has(id)), bwv);
    const sec = MORE_SECTIONS.find((s) => s.id === `suite${bwv}`)!;
    assert.ok(sec, `section for ${bwv}`);
    assert.deepEqual(sec.ids, ids);
  }
});

test("D1540: every movement is MORE-only, real name, provisional label in the credit, never in the main game", () => {
  // D1684: BWV 831 (PDMX) is checked by test/d1684-bwv831.test.ts, as 816 is by its own: its ranges skip and cut label bars, so a whole-range count of the source does not apply.
  for (const s of SPECS.filter((q) => !FOLDED.has(q.id) && q.collection === "suite" && !q.id.startsWith("bwv816-") && !q.id.startsWith("bwv831-"))) {
    const f = fugueById(s.id);
    assert.equal(liteTabOf(s.id), "MORE", s.id);
    assert.match(f.credit!, read(s.id) ? /READ AGAINST THE BACH-GESELLSCHAFT PRINT/ : /CC0 · PROVISIONAL UNTIL ORNAMENT CHECK/, s.id);
    if (read(s.id)) assert.doesNotMatch(f.credit!, /PROVISIONAL/, s.id);
    assert.match(f.title, /^(English Suite|French Suite|Partita) No\. \d in /, s.id);
    assert.ok(f.bars.length > 0 && f.length > 0, s.id);
  }
});

test("D1540: no note added: the game holds at most the source's notes, losing only unisons of layers struck together", () => {
  const cache = new Map<string, ReturnType<typeof readMusicXml>>();
  for (const s of SPECS.filter((q) => !FOLDED.has(q.id) && q.collection === "suite" && !q.id.startsWith("bwv816-") && !q.id.startsWith("bwv831-") && !read(q.id))) {
    const path = new URL(`data/sources/${s.dir}/pdmx/${s.xml}`, ROOT).pathname;
    const x = cache.get(path) ?? readMusicXml(path);
    cache.set(path, x);
    const notes = x.parts.flatMap((p) => p.notes);
    let source = 0;
    const seen = new Set<string>();
    for (const [fb, tb, skip] of s.xmlRanges!) {
      const a = x.measures[fb - 1].on + (skip ?? 0);
      const z = x.measures[tb]?.on ?? x.length;
      for (const n of notes) if (n[0] >= a && n[0] < z) { source++; seen.add(`${n[0]}|${n[2]}`); }
    }
    // The only notes not kept: the unison of two layers struck together (D363's rule); so between the distinct (onset, pitch) pairs and all.
    const got = total(fugueById(s.id));
    assert.ok(got <= source && got >= seen.size, `${s.id}: ${got} in the game, ${source} in the source (${seen.size} distinct)`);
  }
});

test("D1540: each suite's SOURCE.md carries the provisional label", () => {
  for (const bwv of Object.keys(COUNTS)) {
    const t = readFileSync(new URL(`data/sources/bach-${bwv}/SOURCE.md`, ROOT), "utf8");
    if (READ.has(bwv)) assert.doesNotMatch(t, /PROVISIONAL UNTIL ORNAMENT CHECK/, bwv);
    else assert.match(t, /PROVISIONAL UNTIL ORNAMENT CHECK/, bwv);
  }
});
