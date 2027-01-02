/**
 * D1188: the PERIOD RULES reading (D1187, WTC II prelude 1) by the sound. The owner (1 Dec 2026): "period rules should not
 * apply to piano … i also say no to string consort, which to my ears is more like a modern string quartet". On the sounds in
 * NOT_PERIOD the piece plays as before D1187 (no reading: no marks drawn or asked, the band's own tables); on the period's
 * keyboards, the bands built on period instruments, the popular bands (CHORINHO approved on it), the consoles and the
 * synthesizers it plays by the rules. BUSONI and THE PRINT stay on every sound; the fugues unchanged.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { benchSource } from "./bench-src.ts";

const store = new Map<string, string>();
(globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, String(v)), removeItem: (k: string) => void store.delete(k) };

const ID = "wtc2p01";
const src = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("D1188: the period reading withheld on PIANO and STRING CONSORT (and the modern concert sounds), taken on the rest", async () => {
  const { playReading, wholeReadingOf, NOT_PERIOD, periodSound } = await import("../src/touch/readings.ts");
  const { PRESETS, TRIALS } = await import("../src/touch/sound/presets.ts");
  store.clear();
  assert.deepEqual([...NOT_PERIOD].sort(), ["bachBrass", "ddspStrings", "ddspYou", "fluteHarp", "orchestraOrgan", "pianoSampled", "stringConsort", "trialWinds"]);
  const { PROTOTYPES } = await import("../src/touch/sound/presets.ts"); // D1376: DDSP STRINGS are prototypes offered on Fugue I/2
  const ids = new Set([...PRESETS, ...TRIALS, ...PROTOTYPES].map((p) => p.id));
  for (const s of NOT_PERIOD) assert.ok(ids.has(s), `${s}: a sound`);
  for (const s of ["pianoSampled", "stringConsort"]) {
    assert.equal(playReading(ID, s), null, `${s}: no reading`);
    assert.equal(wholeReadingOf(ID, s), null, `${s}: no whole reading`);
  }
  for (const s of ["harpsichordSampled", "chamberOrgan", "chorinho", "baroqueBand", "oboeTrio", "traverso", "chip", "analog"]) assert.equal(playReading(ID, s)?.id, "period", `${s}: the period reading`);
  for (const s of ids) assert.equal(playReading(ID, s)?.id ?? null, periodSound(s) ? "period" : null, s);
  // No sound named: as D1187.
  assert.equal(playReading(ID)?.id, "period");
  // BUSONI and THE PRINT on every sound, no switch (D1255).
  for (const s of ids) {
    assert.equal(playReading("wtc1f01", s)?.id, "busoni", `I/1 on ${s}`);
    for (const id of ["wtc1f01", "wtc2f22", "bwv1080-01"]) assert.equal(wholeReadingOf(id, s)?.id ?? null, wholeReadingOf(id)?.id ?? null, `${id} on ${s}`);
  }
  store.set("tb-busoni-v1", "off");
  assert.equal(playReading(ID, "harpsichordSampled")?.id, "period", "an old stored off is ignored (D1255)");
  store.clear();
});

test("D1188: every caller that plays names the sound (the play page, the Sound Lab, the render harness, the probe)", () => {
  assert.match(benchSource(), /playReading\(f\.id, soundNow\)/);
  assert.match(src("src/workshop/soundlab/lab-engine.ts"), /this\.s\.busoni \? wholeReadingOf\(f\.id, soundOf\(this\.s\)\) : null/);
  assert.match(src("tools/touch/listening-session/render.cjs"), /const reading = playReading\(f\.id, sound\);/);
  assert.match(src("tools/playback/cpu/probe.ts"), /reading: playReading\(f\.id, o\.sound\)/);
});

/** The band's notes as the game schedules them, the whole piece played by Herr Bach (demo) on a recording chip. */
async function played(reading: unknown): Promise<string[]> {
  const { fugueById } = await import("../src/touch/fugue.ts");
  const { ProtoGame } = await import("../src/bench/proto-game.ts");
  const { protoById } = await import("../src/bench/protos.ts");
  const clock = { t: 0 };
  const out: string[] = [];
  const voice = { stop() {}, bend() {}, glide() {}, muffle() {}, dyn() {} };
  const chip = {
    ctx: { get currentTime() { return clock.t; } },
    heard: () => clock.t,
    note: (...a: unknown[]) => (out.push(JSON.stringify(a, (_k, v) => (typeof v === "function" ? undefined : typeof v === "number" ? Math.round(v * 1e4) / 1e4 : v))), voice),
    swoosh() {},
    tick() {},
    chime() {},
    groove: () => true,
    lag: 0,
    visual: 0,
    smooth: false,
  };
  const f = fugueById(ID);
  const g = new ProtoGame(f, 0, 0, protoById("ladder"), { bpm: 60, legato: false, fail: false, demo: true, reading, ornHint: false, scale: false } as never, chip as never);
  g.wall = () => 0;
  const base = g.timeAt(g.start);
  for (let i = 0; i < 20000; i++) {
    clock.t = base + i * 0.02;
    if (g.step()) break;
  }
  return out;
}

test("D1188: on PIANO and STRING CONSORT II/1 plays exactly as before D1187 (no reading); on the harpsichord by the rules", async () => {
  const { playReading } = await import("../src/touch/readings.ts");
  store.clear();
  (await import("../src/touch/figure-readings.ts")).chooseFigures(false); // D1650: these test THE GAME's reading; FIGURE RULES is the players' default now
  const before = await played(null);
  assert.ok(before.length > 200, `notes ${before.length}`);
  for (const s of ["pianoSampled", "stringConsort"]) assert.deepEqual(await played(playReading(ID, s)), before, s);
  // The check has teeth: the harpsichord's (by the rules) differs.
  assert.notDeepEqual(await played(playReading(ID, "harpsichordSampled")), before);
});
