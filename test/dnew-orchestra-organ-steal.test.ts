// Dnew-orchestra-organ-steal-1: on a phone ORCHESTRA & ORGAN no longer cuts a note that is still sounding (the voice cap counted notes
// scheduled ahead, so a phantom full cap stole sounding notes); every other sound keeps the old count. Whole fugue 24, both players.
import { test } from "node:test";
import assert from "node:assert/strict";
import { installFakeAudio } from "./fake-audio.ts";

const ctxOf = installFakeAudio(5, true);
const { Chip } = await import("../src/touch/chip.ts");
const { fugueById, loadExtras } = await import("../src/touch/fugue.ts");
const { setPreset } = await import("../src/touch/sound.ts");
const { startTick } = await import("../src/touch/voice-mode.ts");
const { protoById } = await import("../src/bench/protos.ts");
const { ProtoGame } = await import("../src/bench/proto-game.ts");
await loadExtras();

async function run(sound: string, pid: string, top: boolean) {
  setPreset(sound);
  const chip: any = new Chip();
  const ctx = ctxOf();
  const f = fugueById(pid);
  await chip.prepare(f.voices.flat().map((n: any) => n[2]));
  const g: any = new ProtoGame(f, [top ? 0 : f.voices.length - 1], startTick(f, 0), protoById("ladder"), { bpm: 80, legato: false }, chip);
  for (let t = ctx.currentTime; t < 400; t += 1 / 30) { ctx.advance(t); g.mult = 4; if (g.step()) break; }
  return chip;
}

test("Dnew-orchestra-organ-steal-1: ORCHESTRA & ORGAN cuts no sounding note in fugue 24, on the phone profile", async () => {
  for (const top of [true, false]) {
    const chip = await run("orchestraOrgan", "wtc1f24", top);
    assert.equal(chip.startedCap, true, "the staged sound counts started notes");
    assert.equal(chip.stolenSounding, 0, `${top ? "top" : "bass"}: no note cut while it sounds`);
  }
});

test("Dnew-orchestra-organ-steal-1: another sound keeps the old cap count (the fix is for the staged sound alone)", async () => {
  const chip = await run("organ", "wtc1f24", true);
  assert.equal(chip.startedCap, false);
});
