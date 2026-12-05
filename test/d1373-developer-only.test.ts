/**
 * D1373, D1408: DDSP STRINGS, DDSP STRINGS + YOU and SID 64 are the developer view's only. A player's picker has none of them; a stored choice
 * of one opens on the piece's own sound; a piece whose own was SID 64 opens on CLASSIC CHIP; the unlocked device has them all as before.
 */
import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { soundFor, ownSoundFor, PIECE_SOUND } from "../src/touch/piece-sound.ts";
import { offered } from "../src/touch/sound.ts";
import { forceUnlocked } from "../src/bench/unlock.ts";

afterEach(() => forceUnlocked(false));
import { visibleSounds } from "../src/bench/visible-sounds.ts";

// (capella-sounds.ts imports a .tsx the test runner cannot load: the wiring is read as source, as d1360's and d1376's tests do)
const src = (f: string) => readFileSync(new URL(`../src/bench/${f}`, import.meta.url), "utf8");
const picker: readonly (readonly [string, string])[] = [["chip", "CLASSIC CHIP"], ["sid64", "SID 64"], ["ddspStrings", "DDSP STRINGS"], ["ddspYou", "DDSP STRINGS + YOU"], ["analog", "MOOG"]];
const ids = (l: readonly (readonly [string, string])[]) => l.map(([id]) => id);
const sidPieces = Object.keys(PIECE_SOUND).filter((p) => PIECE_SOUND[p] === "sid64");

test("D1373: a player's picker shows none of the three; the unlocked device has them", () => {
  assert.ok(sidPieces.length > 5, "pieces with SID 64 as their own exist");
  assert.deepEqual(ids(visibleSounds(picker)), ["chip", "analog"]);
  forceUnlocked(true);
  assert.deepEqual(ids(visibleSounds(picker)), ids(picker));
  forceUnlocked(false);
  // every picker's list goes through it (the play page's grid and pop-up: soundsFor; ⚙ SOUND: SoundFold; the pop-up row: popSounds; Fugue I/2's pair)
  assert.match(src("capella-sounds.ts"), /return visibleSounds\(extra\.length/);
  assert.match(src("capella-sounds.ts"), /return visibleSounds\(\[\.\.\.pop, \.\.\.DDSP_SOUNDS\]\)/);
  assert.match(src("SoundFold.tsx"), /sounds=\{visibleSounds\(/);
  assert.match(src("PlayPop.tsx"), /visibleSounds\(POP_SOUNDS\)/);
});

test("D1373: a piece whose own was SID 64 opens on CLASSIC CHIP; a stored choice of a developer sound opens on the piece's own", () => {
  for (const p of sidPieces) {
    assert.equal(ownSoundFor(p), "chip", p);
    assert.equal(soundFor(p, {}, "chip"), "chip", p);
    assert.equal(soundFor(p, { [p]: "sid64" }, "chip"), "chip", p);
  }
  const own = PIECE_SOUND["wtc1f02"];
  for (const id of ["ddspStrings", "ddspYou", "sid64"]) {
    assert.ok(offered(id), `${id}'s file is kept, the preset still resolves`);
    assert.equal(soundFor("wtc1f02", { wtc1f02: id }, "chip"), own === "sid64" ? "chip" : own);
  }
  // a choice that is not developer-only is kept
  assert.equal(soundFor("wtc1f02", { wtc1f02: "analog" }, "chip"), "analog");
});

test("D1373: the unlocked device (developer view) keeps SID 64 as the own sound, and a stored choice", () => {
  forceUnlocked(true);
  for (const p of sidPieces) assert.equal(soundFor(p, {}, "chip"), "sid64", p);
  for (const id of ["ddspStrings", "ddspYou"]) assert.equal(soundFor("wtc1f02", { wtc1f02: id }, "chip"), id);
});
