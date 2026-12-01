/**
 * D1174, D1177: CHORINHO's flute played as a choro flautist plays it, by the piece (choro-flute.ts), the game's; PSYCH's flute's
 * detached notes entered where they speak. MECH.choroFlute "off" (the developer view) gives the old sound back.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { MECH, MECH_DEFAULTS, MECH_SPEC } from "../src/bench/mechanics.ts";
import { CHORO_FLUTE, TONGUE, VIB, choroFluteOn, choroPace, choroSkip, choroStyleOf, choroTongue, choroTongued, choroVib, speaksOn } from "../src/touch/choro-flute.ts";
import { PATCHES } from "../src/touch/sound.ts";
import { beatOf, fugueById, inBar, loadExtras } from "../src/touch/fugue.ts";
import { tempoOf } from "../src/touch/tempi.ts";

const withMech = <T>(v: typeof MECH.choroFlute, f: () => T): T => {
  const was = MECH.choroFlute;
  try {
    MECH.choroFlute = v;
    return f();
  } finally {
    MECH.choroFlute = was;
  }
};

test("the game's default: by the piece; the developer view's OFF turns both off", () => {
  assert.equal(MECH_DEFAULTS.choroFlute, "piece");
  assert.equal(MECH.choroFlute, "piece");
  const row = MECH_SPEC.find((r) => r.key === "choroFlute");
  assert.ok(row && JSON.stringify(row).includes('"off"'));
  const on = Object.entries(PATCHES).filter(([, pt]) => choroFluteOn(pt)).map(([k]) => k);
  assert.deepEqual(on, ["c2Flute"]);
  const speaks = Object.entries(PATCHES).filter(([, pt]) => speaksOn(pt)).map(([k]) => k);
  assert.deepEqual(speaks, ["k2Tron"]);
  withMech("off", () => {
    for (const pt of Object.values(PATCHES)) assert.equal(choroFluteOn(pt) || speaksOn(pt), false);
  });
});

test("the piece's style by its pace at its own tempo and its character (CHORINHO's pieces)", async () => {
  await loadExtras();
  const style = (id: string) => choroStyleOf(fugueById(id), tempoOf(id));
  assert.equal(style("wtc2p01"), "moderate");
  assert.equal(style("wtc2f01"), "fast");
  assert.equal(style("bwv988-12"), "fast");
  assert.equal(style("bwv792"), "moderate");
  assert.equal(style("bwv1079-9"), "slow");
  assert.equal(style("bwv988-09"), "slow");
  const p = choroPace(fugueById("wtc2p01"), tempoOf("wtc2p01"));
  assert.ok(p > CHORO_FLUTE.pace.fast && p < CHORO_FLUTE.pace.slow);
});

test("Carrilho's patterns on four running sixteenths of a 4/4 beat (tpq 480)", () => {
  const T = (s: "fast" | "moderate" | "slow") => [0, 120, 240, 360].map((pos) => choroTongued(pos, 120, 480, 480, s));
  assert.deepEqual(T("fast"), [true, false, true, true]); // slur two, tongue two
  assert.deepEqual(T("moderate"), [true, false, false, true]); // slur three, tongue one
  assert.deepEqual(T("slow"), [true, false, false, false]); // the group slurred
  // A compound beat's three eighths (beat 720): fast T s T, moderate and slow T s s.
  const C = (s: "fast" | "moderate" | "slow") => [0, 240, 480].map((pos) => choroTongued(pos, 240, 720, 480, s));
  assert.deepEqual(C("fast"), [true, false, true]);
  assert.deepEqual(C("moderate"), [true, false, false]);
  // Half a beat or more: always tongued (a legato "d"); thirty-seconds grouped by four too.
  for (const s of ["fast", "moderate", "slow"] as const) assert.equal(choroTongued(240, 240, 480, 480, s), true);
  assert.deepEqual([0, 60, 120, 180, 240].map((pos) => choroTongued(pos, 60, 480, 480, "moderate")), [true, false, false, true, true]);
});

test("the prototype's B and C kept for comparison: tongued on every eighth's place", () => {
  withMech("choro", () => {
    assert.deepEqual([0, 120, 240, 360].map((pos) => choroTongued(pos, 120, 480, 480, "slow")), [true, false, true, false]);
    assert.equal(choroVib(2, 1), null);
    assert.deepEqual(choroTongue("fast"), TONGUE.moderate);
  });
  withMech("choroVib", () => assert.equal(choroVib(0.6, 1)?.cents, 9));
});

test("vibrato only on notes long enough, more in slow pieces, a little varied note to note", () => {
  assert.equal(choroVib(0.3, 1, "moderate"), null);
  assert.equal(choroVib(0.8, 1, "fast"), null);
  assert.ok(choroVib(0.45, 1, "slow"));
  const many = Array.from({ length: 40 }, (_, k) => choroVib(1.2, 1000 + k * 37, "moderate")!);
  const cents = many.map((v) => v.cents);
  assert.ok(Math.max(...cents) - Math.min(...cents) > 0.5);
  for (const v of many) {
    assert.ok(Math.abs(v.cents / VIB.moderate.cents - 1) <= 0.1500001);
    assert.ok(v.delay >= VIB.moderate.delay);
  }
  assert.deepEqual(choroVib(1.2, 42, "moderate"), choroVib(1.2, 42, "moderate"));
  assert.ok(VIB.slow.cents > VIB.moderate.cents && VIB.moderate.cents > VIB.fast.cents);
  assert.ok(TONGUE.fast.floor < TONGUE.moderate.floor && TONGUE.moderate.floor < TONGUE.slow.floor);
});

test("a tongued note enters where its recording speaks, never in its swell from silence, never past a slur's entry", () => {
  // The recordings E4 and C4 speak at 155 and 215 ms (measured, D1174).
  assert.ok(Math.abs(choroSkip(0.155) - (0.155 - CHORO_FLUTE.before)) < 1e-9);
  assert.ok(Math.abs(choroSkip(0.155, true) - (0.155 + CHORO_FLUTE.after)) < 1e-9);
  assert.ok(choroSkip(0.4, true) <= CHORO_FLUTE.maxSkip);
  assert.equal(choroSkip(0.005), 0);
  assert.equal(choroSkip(undefined), 0);
});

test("II/1's flute line: in the moderate style the tongue falls on the beat and the fourth sixteenth", async () => {
  await loadExtras();
  const f = fugueById("wtc2p01");
  const top = f.voices[0].slice(0, 40);
  const t = top.map((n) => choroTongued(inBar(f, n[0]), n[1], beatOf(f, n[0]).ticks, f.tpq, "moderate"));
  assert.ok(t.some((x) => x) && t.some((x) => !x));
});
