/** Dnew-claude-organ-trio-colours-1: the organ trio sonatas a colour for each hand; the big preludes on D1173's full organ, lines apart. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { register } from "node:module";
import { TRIO_B, TRIO_C, TRIO_SONATA_IDS, PLENO_APART_IDS } from "../src/touch/sound/presets.ts";
import { PIECE_SOUND } from "../src/touch/piece-sound.ts";
import { resolveTuning } from "../src/touch/instrument-tuning.ts";

register("./tsx-hooks.mjs", import.meta.url);

const MORE = JSON.parse(readFileSync(new URL("../data/touch/more-bach.json", import.meta.url), "utf8")) as { id: string; voices: number[][][]; bandVoices?: { of: number; notes: number[][]; as?: { seat: number } }[] }[];
const PLANS = JSON.parse(readFileSync(new URL("../data/touch/colour-plans.json", import.meta.url), "utf8")) as Record<string, unknown>;

test("the trio sonatas: the right hand on the Principal, the left hand on the flutes, the pedal on Subbass and Principal (B); C ready with the soft pedal", async () => {
  const { presetById, pieceLineUp } = await import("../src/touch/sound.ts");
  const organ = presetById("chamberOrgan");
  assert.equal(TRIO_SONATA_IDS.length, 18);
  assert.deepEqual(TRIO_B.map((s) => s[0]), ["orgPrincipal", "orgFlute", "orgPedal"]);
  assert.deepEqual(TRIO_C.map((s) => s[0]), ["orgPrincipal", "orgFlute", "orgPedalSoft"]);
  for (const id of TRIO_SONATA_IDS) {
    const f = MORE.find((x) => x.id === id)!;
    assert.equal(f.voices.length, 3, id);
    assert.equal(PIECE_SOUND[id], "chamberOrgan", id);
    assert.deepEqual(pieceLineUp("chamberOrgan", f)?.slots, organ.pieces![id]![3], id);
    assert.deepEqual(organ.pieces![id]![3]!.map((s) => s[0]), ["orgPrincipal", "orgFlute", "orgPedal"], id);
    // No colour plan: the stops never change in the piece (the bar-by-bar plans are not this change's).
    assert.equal(PLANS[id], undefined, id);
  }
});

test("the form's registration and the printed level's terraces stand aside in the trio sonatas on the organ (each hand keeps its stop), and only there", async () => {
  const { FormLayer, OWN_HAND_STOPS } = await import("../src/touch/fugue-form.ts");
  const { fugueById, registerPieces } = await import("../src/touch/fugue.ts");
  assert.deepEqual([...OWN_HAND_STOPS].sort(), [...TRIO_SONATA_IDS].sort());
  const regs = (id: string, preset: string) => {
    const raw = MORE.find((x) => x.id === id)!;
    registerPieces([raw as never]);
    const f = fugueById(id)!;
    const layer = new FormLayer(f);
    const end = Math.max(...f.voices.flat().map((n) => n[0] + n[1]));
    let n = 0;
    for (let t = 0; t < end; t += f.tpq) if (layer.at(preset, t)?.colour.reg) n++;
    return n;
  };
  for (const id of TRIO_SONATA_IDS) assert.equal(regs(id, "chamberOrgan"), 0, id);
  // Elsewhere the form still registers the organ (a fugue of the big ones).
  assert.ok(regs("bwv540-2", "chamberOrgan") > 0);
  // Nor does the printed level terrace their stops (phrasing.ts: the swell's brightness stays).
  const { phraseContext } = await import("../src/touch/phrasing.ts");
  for (const id of TRIO_SONATA_IDS) assert.equal(phraseContext(fugueById(id)!, 100).ownStops, true, id);
  assert.equal(phraseContext(fugueById("bwv540-2")!, 100).ownStops, undefined);
});

test("the player's line starts on its own colour: the left hand on the flute piston, the right hand on the principal's, the pedal on its own", async () => {
  const { PATCHES } = await import("../src/touch/sound.ts");
  const { startPiston } = await import("../src/touch/RegistrationStops.tsx");
  const { defaultPistons } = await import("../src/touch/registration.ts");
  const pistons = defaultPistons("chamberOrgan");
  for (const id of TRIO_SONATA_IDS) {
    assert.equal(startPiston(id, "chamberOrgan", 0, pistons, PATCHES.orgPrincipal), 1, id);
    assert.equal(startPiston(id, "chamberOrgan", 1, pistons, PATCHES.orgFlute), 0, id);
    assert.equal(startPiston(id, "chamberOrgan", 2, pistons, PATCHES.orgPedal), 1, id);
  }
  for (const id of PLENO_APART_IDS) assert.equal(startPiston(id, "chamberOrgan", 0, pistons, PATCHES.orgPleno), 2, id);
});

test("the big preludes, toccatas and fugues: the plenum, the lines apart, the pedal lighter with a Posaune 16′ on its own seat, at Chorton", async () => {
  const { presetById, pieceLineUp } = await import("../src/touch/sound.ts");
  const organ = presetById("chamberOrgan");
  assert.equal(PLENO_APART_IDS.length, 14);
  for (const id of PLENO_APART_IDS) {
    const f = MORE.find((x) => x.id === id)!;
    const n = f.voices.length;
    const l = organ.pieces?.[id]?.[n];
    assert.ok(l, id);
    assert.deepEqual(l!.map((s) => s[0]), [...Array(n - 1).fill("orgPleno"), "orgPedalPleno", "orgPosaune16"], id);
    assert.equal(new Set(l!.slice(0, n - 1).map((s) => s[1])).size, n - 1, `${id}: the manual lines placed apart`);
    const reed = f.bandVoices!.find((b) => b.as?.seat === n)!;
    assert.equal(reed.of, n - 1, `${id}: the reed doubles the pedal`);
    // An octave under the pedal, note for note, within the stop's compass (no note moved, none added).
    const ped = f.voices[n - 1].filter((p) => p[2] - 12 >= 24);
    assert.deepEqual(reed.notes.map((x) => [x[0], x[1], x[2]]), ped.map((p) => [p[0], p[1], p[2] - 12]), id);
    assert.ok(pieceLineUp("chamberOrgan", f), id);
    assert.deepEqual(resolveTuning("instrument", "chamberOrgan", id), { id: "werckmeister", a: 465 }, id);
  }
});
