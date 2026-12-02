/**
 * D1182: every wind played as its players play it, by the piece (src/touch/wind-art.ts), behind MECH.windArt ("piece", the
 * game's since D1183, the owner having listened; "off" still the old sound). CHORINHO's flute keeps its own (choro-flute.ts).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { MECH, MECH_DEFAULTS, MECH_SPEC } from "../src/bench/mechanics.ts";
import { PATTERNS, SOFT, WINDS, windJoin, windOf, windTongue, windVib } from "../src/touch/wind-art.ts";
import { TONGUE } from "../src/touch/choro-flute.ts";
import { PATCHES } from "../src/touch/sound.ts";
import { WIND_TONGUE } from "../src/touch/sound/patch-tuning.ts";

const withArt = <T>(v: typeof MECH.windArt, f: () => T): T => {
  const was = MECH.windArt;
  try {
    MECH.windArt = v;
    return f();
  } finally {
    MECH.windArt = was;
  }
};

test("D1183: by the piece is the game's; \"off\" in the developer view is the old sound (no wind's row read)", () => {
  assert.equal(MECH_DEFAULTS.windArt, "piece");
  assert.equal(MECH.windArt, "piece");
  const row = MECH_SPEC.find((r) => r.key === "windArt");
  assert.ok(row && JSON.stringify(row).includes('"piece"') && JSON.stringify(row).includes('"off"'));
  withArt("off", () => {
    for (const pt of Object.values(PATCHES)) assert.equal(windOf(pt), null);
  });
});

test("every patch tongued as a wind (WIND_TONGUE) that players can hear has its row, CHORINHO's flute excepted", () => {
  const want = ["bandOboe", "jqSax", "b2Flute", "b2Sax", "c2Clarinet", "vdClarinet", "seaFlute", "trialOboe", "trialFlute", "trialClarinet", "trialHorn", "trialBassoon", "trialTrumpet", "trialBrassHorn", "trialTrombone"];
  withArt("piece", () => {
    for (const k of want) assert.ok(windOf(PATCHES[k as keyof typeof PATCHES]), k);
    assert.equal(windOf(PATCHES.c2Flute), null);
    assert.equal(windOf(PATCHES.trioOboe2), null); // ZELENKA TRIO keeps its own join (TRIO_JOIN)
  });
  for (const k of want) assert.equal((PATCHES[k as keyof typeof PATCHES] as { bow?: unknown }).bow, WIND_TONGUE, k);
});

test("the running notes' patterns by the family and the piece's style (four sixteenths of a 4/4 beat, tpq 480)", () => {
  const J = (w: keyof typeof WINDS, s: "fast" | "moderate" | "slow") => [0, 120, 240, 360].map((pos) => windJoin(WINDS[w], pos, 120, 480, undefined, s)).join("");
  assert.equal(J("choroClarinet", "fast"), "TsTT"); // Carrilho, Abel Ferreira: slur two, tongue two
  assert.equal(J("choroClarinet", "moderate"), "TssT");
  assert.equal(J("baroqueOboe", "fast"), "TdTd"); // tu ru / did'll
  assert.equal(J("baroqueOboe", "moderate"), "TsTs"); // pairs slurred
  assert.equal(J("jazzSax", "moderate"), "sTsT"); // off-beat tongued, slurred into the beat
  assert.equal(J("classicalTrombone", "slow"), "Tddd");
  // A compound beat's three eighths read the first three; half a beat or more always tongued.
  assert.equal([0, 240, 480].map((pos) => windJoin(WINDS.baroqueOboe, pos, 240, 720, undefined, "moderate")).join(""), "TsT");
  for (const w of Object.values(WINDS)) assert.equal(windJoin(w, 240, 240, 480, undefined, "slow"), "T");
  // The classical family follows the print's slurs; the trombone never slurs on its slide.
  assert.equal(windJoin(WINDS.classicalClarinet, 120, 120, 480, "mid", "fast"), "s");
  assert.equal(windJoin(WINDS.classicalTrombone, 120, 120, 480, "mid", "fast"), "d");
  for (const fam of Object.values(PATTERNS)) for (const p of Object.values(fam)) assert.match(p, /^[Tds]{4}$/);
});

test("the tongues: a reed's and a flute's the flute's, a brass player's firmer, the soft one hardly a dip", () => {
  assert.deepEqual(windTongue(WINDS.bossaSax, false, "moderate"), TONGUE.moderate);
  const b = windTongue(WINDS.classicalHorn, false, "moderate");
  assert.ok(b.floor < TONGUE.moderate.floor && b.still > TONGUE.moderate.still);
  assert.deepEqual(windTongue(WINDS.baroqueOboe, true), SOFT);
  assert.ok(SOFT.floor > TONGUE.slow.floor);
});

test("vibrato as each tradition asks: none on the clarinets of choro and the classical winds, a flattement on the oboe's long notes", () => {
  for (const w of ["choroClarinet", "classicalClarinet", "classicalHorn", "classicalTrombone"] as const) for (const s of ["fast", "moderate", "slow"] as const) assert.equal(windVib(WINDS[w], 3, 1, s), null);
  assert.equal(windVib(WINDS.baroqueOboe, 3, 1, "fast"), null);
  const fl = windVib(WINDS.baroqueOboe, 1.5, 1, "slow");
  assert.ok(fl && fl.air === 0);
  assert.equal(windVib(WINDS.bossaSax, 0.5, 1, "moderate"), null); // Getz: late and only on long notes
  assert.ok(windVib(WINDS.ragtimeClarinet, 0.6, 1, "moderate")!.cents > windVib(WINDS.bossaSax, 1.5, 1, "moderate")!.cents);
  assert.deepEqual(windVib(WINDS.jazzSax, 1, 7, "slow"), windVib(WINDS.jazzSax, 1, 7, "slow"));
});
