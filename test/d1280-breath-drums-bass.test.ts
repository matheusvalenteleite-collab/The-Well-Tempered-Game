/**
 * D1280-D1282, the instrument project's round 3 (listening page https://claude.ai/artifact/LNUnJBTMUf6dennhD3AjSW): the unused
 * patches gone (D1280); the bossa drums' prelude switch (D1282) and the double bass's hold modes (D1281), both off by default.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { PATCHES } from "../src/touch/sound/patches.ts";
import { BOSSA_LAB, NO_FORM_LEVEL, bossaBeat, type BossaPlan } from "../src/touch/bossa-drums.ts";
import { BASS_LAB, NATURAL_BASS, SAMPLED } from "../src/touch/sampled.ts";
import { SAMPLE_MANIFEST } from "../src/audio/sample-manifest.ts";

test("D1280: the seven patches no sound used are gone", () => {
  for (const id of ["recorder", "altoSax", "softFlute", "cornetto", "oboeDamore", "bassetHorn", "orgCornet"]) assert.ok(!(id in PATCHES), id);
  assert.ok("traverso" in PATCHES && "orgPrincipal" in PATCHES);
});

test("D1281, D1282, D1286: the held bass as it was; the prelude drums' fix on", () => {
  assert.equal(BASS_LAB.mode, "held");
  assert.equal(BOSSA_LAB.noEntries, true, "D1286: the owner's B");
  assert.ok(NATURAL_BASS.at > 6 && NATURAL_BASS.fastDbPerS > NATURAL_BASS.dbPerS && NATURAL_BASS.lpTo < NATURAL_BASS.lpFrom);
});

test("D1282: a plan's level scales the whole pattern; the quiet pattern stirs, the full one taps", () => {
  const plan = (quiet: [number, number][], level?: number): BossaPlan => ({ moments: [], quiet, bars: [0], end: 1e9, ...(level ? { level } : {}) });
  const q = bossaBeat(0, 4, false, 960, 960, 960, plan([[0, 1e9]]), 0, 0.5);
  assert.ok(q.sweeps.some((s) => s.piece === "stir") && !q.hits.some((h) => h.piece === "tap"));
  const full = bossaBeat(0, 4, false, 960, 960, 960, plan([]), 0, 0.5);
  const low = bossaBeat(0, 4, false, 960, 960, 960, plan([], NO_FORM_LEVEL), 0, 0.5);
  assert.ok(full.hits.some((h) => h.piece === "tap") && full.sweeps.length === 0);
  assert.equal(low.hits.length, full.hits.length);
  for (const [i, h] of low.hits.entries()) assert.ok(Math.abs(h.vel - full.hits[i].vel * NO_FORM_LEVEL) < 1e-9);
});


test("D1285: GUITAR QUARTET's guitar: every semitone B1-B5 (the bright set) and B1-A4 (the bass strings' set), plucked, no held loop", () => {
  const names = (set: string) => SAMPLE_MANIFEST[set].notes.length;
  assert.equal(names("cvGuitar"), 46);
  assert.equal(names("cvGuitarLow"), 32);
  for (const k of ["cvGuitar", "cvGuitarLow"] as const) assert.ok(SAMPLED[k].plucked && !SAMPLED[k].sustain, k);
});

test("D1286: TRAVERSO's breath as air, 40% of it (the owner's C)", () => {
  assert.ok(PATCHES.traverso.breathAir && Math.abs((PATCHES.traverso.breath ?? 0) - 0.072) < 1e-9);
  assert.ok(PATCHES.organFlute.breathAir && Math.abs((PATCHES.organFlute.breath ?? 0) - 0.012) < 1e-9);
});
