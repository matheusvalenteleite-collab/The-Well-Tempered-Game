/**
 * D1405-D1406 (night revamp; D1108: classical instruments play only as their players can): every voice of every offered
 * sound has a slide of its own instrument's kind, and over-legato (the note given way ringing on) only on a plucked or struck voice.
 * The four per-sound tables (touch-expr, glenn, slide-sound) had drifted: a trumpet and a singer slid like a bass
 * guitar, a bossa flute and sax took the piano's grace notes, the singers of CAPELLA and POP CHOIR the chip's glide.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { PRESETS, presetById } from "../src/touch/sound.ts";
import { PATCHES } from "../src/touch/sound/patches.ts";
import { slideFamily } from "../src/bench/slide-sound.ts";
import { overHoldS } from "../src/bench/glenn.ts";

const SYNTHETIC = new Set(["chip", "chipSoft", "chipSofter", "gameboy", "super16", "sid64", "analog", "berlinSchool", "tomita", "vocalSynth"]);
const offeredIds = [...PRESETS.map((p) => p.id), "capella", "capellaChoir", "capellaRec", "popChoir", "ddspStrings", "ddspYou"];
const voices = (id: string) => ((presetById(id) as { slots?: string[] }).slots ?? []).map((s) => [s, (PATCHES as Record<string, any>)[s]] as const);

test("D1406: no offered acoustic sound falls to the chip's slide", () => {
  for (const id of offeredIds) {
    if (SYNTHETIC.has(id)) continue;
    for (const [slot, pt] of voices(id)) assert.notEqual(slideFamily(id, pt), "chip", `${id} ${slot}`);
  }
});

test("D1405: a tongued, blown, held or sung band voice never slides like a string or rings on", () => {
  for (const id of offeredIds) {
    for (const [slot, pt] of voices(id)) {
      if (!pt) continue;
      const held = pt.bow || (pt.sample ?? "").startsWith("voice");
      if (!held) continue;
      assert.equal(overHoldS(id, pt), 0, `${id} ${slot} rings on`);
      if (!SYNTHETIC.has(id)) assert.notEqual(slideFamily(id, pt), "bass", `${id} ${slot} slides like a bass`);
    }
  }
});

test("D1405: the plucked and struck band voices keep their over-legato", () => {
  for (const [id, slot] of [["jazzQuartet", "jqPiano"], ["chorinho", "c27"], ["bossaNova", "b2Guitar"], ["abbeyRoad", "a2Guitar"]] as const) {
    assert.ok(overHoldS(id, (PATCHES as Record<string, any>)[slot]) > 0, `${id} ${slot}`);
  }
});
