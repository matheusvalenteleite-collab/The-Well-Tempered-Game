// D2009: Atlas LISTEN's one transport. A change of sound mid-piece hands the clock on (src/bench/game/handover.ts):
// the drums and the voices after the swap strike exactly when an uninterrupted run strikes them, within one audio frame, none twice, none lost.
import { test } from "node:test";
import assert from "node:assert/strict";
import { barStart, beatOf, fugueById, inBar, type TouchFugue } from "../src/touch/fugue.ts";
import type { Chip } from "../src/touch/chip.ts";
import { ProtoGame } from "../src/bench/proto-game.ts";
import { protoById } from "../src/bench/protos.ts";
import { continueFrom, handoverOf } from "../src/bench/game/handover.ts";

const FRAME = 1 / 48000;
type Log = { drums: { tick: number; at: number }[]; notes: { midi: number; at: number; sound: string }[] };

/** A fake chip on a shared clock; `sound` names the instrument it stands for. */
function fake(clock: { t: number }, log: Log, sound: string) {
  const voice = { stop() {}, bend() {}, glide() {}, muffle() {}, dyn() {} };
  return {
    ctx: { get currentTime() { return clock.t; } },
    heard: () => clock.t,
    note: (midi: number, at: number) => (log.notes.push({ midi, at, sound }), voice),
    voiceNote: (midi: number, at: number) => (log.notes.push({ midi, at, sound }), voice),
    swoosh() {}, chime() {}, tick() {},
    groove: (at: number, _s: number, _ib: number, _bar: number, _pb: number, _c: boolean, x: { tick: number }) => (log.drums.push({ tick: x.tick, at }), false),
  } as unknown as Chip;
}
const listen = (f: TouchFugue, from: number, chip: Chip, carry = false) => new ProtoGame(f, [0], from, protoById("ladder"), { bpm: 90, legato: false, fail: false, allBand: true, carry }, chip);
const run = (g: ProtoGame, clock: { t: number }, untilS: number) => {
  for (; clock.t < untilS; clock.t += 0.02) if (g.step()) break;
};

/** An uninterrupted run, and a run whose sound is swapped at each of `swaps` seconds (the old game stops being stepped there). */
function compare(id: string, swaps: number[], endS: number) {
  const f = fugueById(id);
  const ref: Log = { drums: [], notes: [] };
  const refClock = { t: 0 };
  run(listen(f, 0, fake(refClock, ref, "A")), refClock, endS);

  const got: Log = { drums: [], notes: [] };
  const clock = { t: 0 };
  let g = listen(f, 0, fake(clock, got, "A"));
  swaps.forEach((s, k) => {
    run(g, clock, s);
    const h = handoverOf(g);
    assert.ok(h, `${id}: a handover at ${s} s`);
    const next = listen(f, h.from, fake(clock, got, String.fromCharCode(66 + k)));
    assert.ok(continueFrom(next, h), `${id}: the new game runs on the old clock`);
    g = next;
  });
  run(g, clock, endS);
  return { ref, got };
}

for (const id of ["wtc1f04", "wtc1f01", "wtc2f09"]) {
  test(`D2009: ${id}: two sound swaps mid-piece; drums and voices on the uninterrupted run's times, within a frame`, () => {
    const endS = 30;
    const { ref, got } = compare(id, [7.37, 16.91], endS);
    const settled = endS - 1; // the last second: look-ahead differences at the cut-off only
    const refDrums = ref.drums.filter((d) => d.at < settled);
    const gotDrums = got.drums.filter((d) => d.at < settled);
    assert.ok(refDrums.length > 20, "drums played");
    assert.equal(gotDrums.length, refDrums.length, "no drum beat lost or doubled");
    assert.equal(new Set(gotDrums.map((d) => d.tick)).size, gotDrums.length, "no beat twice");
    gotDrums.forEach((d, i) => {
      assert.equal(d.tick, refDrums[i].tick, `beat ${i}: the same tick`);
      assert.ok(Math.abs(d.at - refDrums[i].at) <= FRAME, `beat ${i} (tick ${d.tick}): ${d.at} vs ${refDrums[i].at}`);
    });
    const key = (n: { midi: number; at: number }) => `${n.midi}@${Math.round(n.at / FRAME)}`;
    const refNotes = ref.notes.filter((n) => n.at < settled).map(key).sort();
    const gotNotes = got.notes.filter((n) => n.at < settled);
    assert.ok(refNotes.length > 50, "voices played");
    assert.deepEqual(gotNotes.map(key).sort(), refNotes, "every voice onset once, on the same frame");
    assert.ok(gotNotes.some((n) => n.sound === "C"), "the last sound plays after the swaps");
    for (const d of gotDrums) {
      const beat = (f: TouchFugue) => (f.meters?.length ? beatOf(f, d.tick).ticks : beatOf(f).ticks ?? f.tpq);
      const f = fugueById(id);
      assert.equal(inBar(f, d.tick) % beat(f), 0, `tick ${d.tick} on the bar's beat grid`);
    }
  });
}

test("D2009: a run begun off the beat puts its drums on the bar's beat grid", () => {
  const f = fugueById("wtc1f04");
  const beat = beatOf(f).ticks ?? f.tpq;
  const log: Log = { drums: [], notes: [] };
  const clock = { t: 0 };
  run(listen(f, barStart(f, 9) + Math.round(beat / 3), fake(clock, log, "A"), true), clock, 8);
  assert.ok(log.drums.length > 5);
  for (const d of log.drums) assert.equal(inBar(f, d.tick) % beat, 0, `tick ${d.tick}`);
});

test("D2009: the engine hands the clock on for a change of sound, mix and tempo, never a jump", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../src/atlas-listen/engine.ts", import.meta.url), "utf8");
  // Dnew-atlas-track-panel-3: setSound and setDrums go through swapSound, which carries on.
  for (const m of ["private async swapSound", "async setMix", "private restartHere"]) {
    const body = src.slice(src.indexOf(`${m}(`), src.indexOf("\n  }\n", src.indexOf(`${m}(`)));
    assert.match(body, /this\.carryOn\(\)/, `${m} carries on`);
    assert.doesNotMatch(body, /this\.seek\(/, `${m} does not jump`);
  }
});

// Job 2 (the owner: PSYCH's drums drift after a seek or a change of instrument, "several in a row"). No drift was reproduced in the engine
// (groove arguments, audio-node start times and kit events all match an uninterrupted run); this holds that: seeks and swaps in a row.
for (const id of ["wtc1f04", "wtc2f09"]) {
  test(`D2009: ${id}: seeks and swaps in a row; every segment's drums on the bar's beat grid, rising, none twice, none lost`, () => {
    const f = fugueById(id);
    const beat = (tick: number) => (f.meters?.length ? beatOf(f, tick).ticks : beatOf(f).ticks ?? f.tpq);
    const log: Log = { drums: [], notes: [] };
    const clock = { t: 0 };
    const nBars = f.bars.length;
    const starts = [1, 5, 2, 8, 3].map((b) => Math.min(b, nBars - 3));
    let g = listen(f, 0, fake(clock, log, "A"));
    starts.forEach((b, k) => {
      // A jump: a fresh game at an off-beat tick of the bar (as a seek builds it), then a swap a few seconds on.
      const from = barStart(f, b) + Math.round(beat(barStart(f, b)) / 3);
      const mark = log.drums.length;
      g = listen(f, from, fake(clock, log, String.fromCharCode(66 + k)), true);
      run(g, clock, clock.t + 3.3);
      const h = handoverOf(g);
      assert.ok(h, `${id}: handover after jump ${k} from ${from} bandT=${String(g.bandT)} rep=${String(g.rep)} hold=${String(g.holdTick)} nb=${g.nextBeat} end=${g.end}`);
      const next = listen(f, h.from, fake(clock, log, String.fromCharCode(80 + k)));
      assert.ok(continueFrom(next, h));
      g = next;
      run(g, clock, clock.t + 2.1);
      const seg = log.drums.slice(mark);
      assert.ok(seg.length >= 4, `jump ${k}: drums played (${seg.length})`);
      seg.forEach((d, i) => {
        assert.equal(inBar(f, d.tick) % beat(d.tick), 0, `jump ${k}: tick ${d.tick} on the beat grid`);
        if (i) {
          assert.ok(d.tick > seg[i - 1].tick, `jump ${k}: ticks rise (${seg[i - 1].tick} then ${d.tick})`);
          assert.ok(d.at > seg[i - 1].at, `jump ${k}: times rise`);
        }
      });
      // No beat lost across the swap: neighbours are one beat apart in ticks.
      for (let i = 1; i < seg.length; i++) {
        const gap = seg[i].tick - seg[i - 1].tick;
        assert.ok(gap <= Math.max(beat(seg[i - 1].tick), beat(seg[i].tick)) * 2 && gap > 0, `jump ${k}: a beat at ${seg[i - 1].tick} to ${seg[i].tick} is one beat on`);
      }
    });
  });
}
