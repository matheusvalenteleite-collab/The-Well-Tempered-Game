/** D1175: BWV 543's fugue at its own tempo (dotted crotchet 72), the runs too quick for the player shared with the band; the organ fugues' trills, a long one growing, a short one even. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fugueById, loadExtras } from "../src/touch/fugue.ts";
import type { Chip } from "../src/touch/chip.ts";
import { ProtoGame } from "../src/bench/proto-game.ts";
import { protoById } from "../src/bench/protos.ts";
import { sharedRunNotes, SHARED_RUNS } from "../src/bench/shared-runs.ts";
import { ORGAN_TRILL_PIECES } from "../src/touch/ornament-play.ts";
import { MECH } from "../src/bench/mechanics.ts";

await loadExtras();
const TEMPI = JSON.parse(readFileSync(new URL("../data/tempi/more-bach.json", import.meta.url), "utf8"));

test("D1175: 543's fugue never slowed for playability: dotted crotchet 72", () => {
  assert.equal(TEMPI["bwv543-2"].normal, 108);
  assert.equal(TEMPI["bwv543-2"].unitBpm.normal, 72);
  assert.equal(SHARED_RUNS["bwv543-2"], 5.5);
});

test("D1175: a run of semiquavers shared every other note; slower notes all the player's", () => {
  const tpq = 1920;
  const sixteenths = Array.from({ length: 8 }, (_, i) => ({ on: (i * tpq) / 4 }));
  // at crotchet 108 a semiquaver is 0.14 s (7.2 a second): every other note the band's
  assert.deepEqual(sharedRunNotes(sixteenths, tpq, 108, 5.5).map((n) => n.on / (tpq / 4)), [1, 3, 5, 7]);
  // at crotchet 48 (0.31 s): none
  assert.equal(sharedRunNotes(sixteenths, tpq, 48, 5.5).length, 0);
});

function game(voice: number, bpm: number) {
  const f = fugueById("bwv543-2");
  const chip = { ctx: { currentTime: 0 }, heard: () => 0, note: () => ({ stop() {}, bend() {}, glide() {}, muffle() {}, dyn() {} }), swoosh() {}, tick() {}, groove: () => false, chime() {} } as unknown as Chip;
  return { f, g: new ProtoGame(f, voice, 0, protoById("ladder"), { bpm, legato: false, easy: "leaps" }, chip) };
}

test("D1175: in the game, the player's soprano at dotted crotchet 72 at most 5.5 strikes a second; every note of the line sounds (the player's or the band's)", () => {
  const { f, g } = game(0, 108);
  const mine = g.notes.map((n) => n.on);
  const gapS = (a: number, b: number) => ((b - a) / f.tpq) * (60 / 108);
  const ons = [...new Set(mine)].sort((a, b) => a - b);
  for (let i = 1; i < ons.length; i++) assert.ok(gapS(ons[i - 1], ons[i]) >= 1 / 5.5 - 1e-9, `strikes too close at ${ons[i]}`);
  const band = new Set(g.others.filter((n) => n.voice === 0).map((n) => `${n.on}:${n.midi}`));
  const line = new Set(g.notes.map((n) => `${n.on}:${n.midi}`));
  for (const [on, , midi] of f.voices[0]) assert.ok(line.has(`${on}:${midi}`) || band.has(`${on}:${midi}`), `soprano ${midi} at ${on} sounds`);
  assert.ok(g.notes.length < f.voices[0].length && g.notes.length > f.voices[0].length / 2);
});

test("D1175: the organ fugues' trills: the two pipes by default, a long trill growing (2 s or more), a short one even", () => {
  for (const id of ["bwv537", "bwv542", "bwv543-2", "bwv544", "bwv578"]) assert.ok(ORGAN_TRILL_PIECES.has(id));
  assert.equal(MECH.organTrill, "now");
  assert.equal(MECH.trillGrowMinS, 2);
  assert.equal(MECH.organTrillGrowTo, 8);
  assert.equal(MECH.organTrillPerSecond, 7.5);
});

test("D1179: their brass trills likewise: the lip trill, a long one growing to 7.5 a second, a short one even at 7", () => {
  assert.equal(MECH.brassTrill, "now");
  assert.equal(MECH.brassTrillGrowTo, 7.5);
  assert.equal(MECH.brassTrillPerSecond, 7);
});

test("D1201: the organ works the busiest rule had slowed play at their own tempo, their quick runs shared", () => {
  for (const id of ["bwv607", "bwv612", "bwv616", "bwv617", "bwv650", "bwv675", "bwv676"]) {
    assert.equal(TEMPI[id].normal, TEMPI[id].median, id);
    assert.equal(SHARED_RUNS[id], 5.5, id);
  }
});
