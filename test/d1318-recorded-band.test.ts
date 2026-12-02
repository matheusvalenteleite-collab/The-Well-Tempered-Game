/**
 * D1318-D1319, THE RECORDED GLORIA (the pilot of D1312): CAPELLA · RECORDED is a sound every player may choose on the Gloria (and only
 * there), kept through playerSound/soundFor (the D1311 lesson); its files chosen by tempo step and voice; its articulation much less
 * detached than CAPELLA's; every file the game can ask for is in public/recorded with its length.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { playerSound } from "../src/touch/sound.ts";
import { soundFor } from "../src/touch/piece-sound.ts";
import { RECORDED_BANDS, recordedSeconds, recordedStep, recordedUrl, encoderLead } from "../src/bench/game/recorded-band.ts";
import { stepTempi } from "../src/bench/tempo-steps.ts";
import { articulationFor, musicLengths } from "../src/touch/music-articulation.ts";
import type { TouchFugue } from "../src/touch/fugue.ts";

const G = "bwv232-04";
const MORE = JSON.parse(readFileSync(new URL("../data/touch/more-bach.json", import.meta.url), "utf8")) as TouchFugue[];

test("D1318: CAPELLA · RECORDED offered on the Gloria only, and kept once chosen", () => {
  assert.equal(playerSound("capellaRec"), "capellaRec");
  assert.equal(soundFor(G, { [G]: "capellaRec" }, "chip"), "capellaRec");
  // capella-sounds.ts (read as text: it imports the pop-up's .tsx): offered where a recording is, the Gloria alone.
  const src = readFileSync(new URL("../src/bench/capella-sounds.ts", import.meta.url), "utf8");
  assert.match(src, /RECORDED_PIECES: ReadonlySet<string> = new Set\(\["bwv232-04"\]\)/);
  assert.match(src, /RECORDED_SOUND: \[id: string, name: string\] = \["capellaRec", "CAPELLA · RECORDED"\]/);
  assert.match(src, /\[\.\.\.CAPELLA_SOUNDS, \.\.\.\(RECORDED_PIECES\.has\(piece\) \? \[RECORDED_SOUND\] : \[\]\), \.\.\.pop\]/);
});

test("D1318: the file for a run: its step, its voice, the live band otherwise", () => {
  const st = stepTempi(G)!;
  assert.deepEqual(st, { slow: 62, default: 83, fast: 113 });
  assert.equal(recordedStep(G, 83), "default");
  assert.equal(recordedUrl(G, "capellaRec", 62, [11], false), `recorded/${G}/slow-v11-computer.mp3`);
  assert.equal(recordedUrl(G, "capellaRec", 113, null, true), `recorded/${G}/fast-all-phone.mp3`, "LISTEN: the whole band");
  assert.equal(recordedUrl(G, "capellaRec", 70, [11], false), null, "a practice speed: the live band");
  assert.equal(recordedUrl(G, "capellaChoir", 83, [11], false), null, "another sound");
  assert.equal(recordedUrl(G, "capellaRec", 83, [3], false), null, "the timpani are never the player's");
  assert.equal(recordedUrl(G, "capellaRec", 83, [9, 10], false), null, "two voices");
  assert.equal(recordedUrl(G, "capellaRec", 83, [11], false, { mute: [6] }), null, "a voice muted");
});

test("D1318: every file the game can ask for is there, with its length", () => {
  const r = RECORDED_BANDS[G];
  const index = JSON.parse(readFileSync(`public/recorded/${G}/index.json`, "utf8"));
  for (const step of ["slow", "default", "fast"] as const) {
    const bpm = stepTempi(G)![step];
    assert.ok(Math.abs(recordedSeconds(G, bpm) - index[step].len) < 1e-3, `${step}'s length as written`);
    for (const who of [null, ...r.voices.map((v) => [v])])
      for (const phone of [false, true]) {
        const u = recordedUrl(G, "capellaRec", bpm, who, phone)!;
        assert.ok(existsSync(`public/${u}`), u);
      }
  }
  assert.ok(existsSync("public/recorded/ir/license.txt"), "the church's licence beside it (Voxengo's terms)");
});

test("D1318: an untrimmed encoder lead is read from the length", () => {
  const b = (d: number) => ({ duration: d }) as AudioBuffer;
  assert.equal(encoderLead(b(100), 100), 0);
  assert.ok(Math.abs(encoderLead(b(100.06), 100) - 1105 / 48000) < 1e-9);
  assert.equal(encoderLead(b(100.06), 0), 0, "no length known: none read");
});

test("D1318: the recorded Gloria much less detached than CAPELLA's", () => {
  const f = MORE.find((x) => x.id === G)!;
  const rec = articulationFor(G, "capellaRec")!;
  const cap = articulationFor(G, "capellaChoir")!;
  assert.equal(rec.subject, false);
  assert.equal(rec.short, undefined);
  const lost = (m: Map<string, number>) => f.voices.reduce((a, v, vi) => a + v.reduce((b, [on, dur]) => b + dur - (m.get(`${vi}:${on}`) ?? dur), 0), 0);
  const a = lost(musicLengths(f, rec)), b = lost(musicLengths(f, cap));
  assert.ok(a < b * 0.4, `the time let go: ${a} against CAPELLA's ${b}`);
});
