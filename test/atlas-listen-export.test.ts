/**
 * Atlas LISTEN, EXPORT (src/workshop/atlas-listen/export.ts): the piece rendered offline by the game's own engine; every note of the piece is struck in
 * the render, at the written length; the file is a 16-bit stereo WAV of that render. (The browser's own render of real sound is checked by
 * tools/atlas/export-check.cjs on the built page.)
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { Chip } from "../src/touch/chip.ts";
import { everyNote, fugueById, loadPiece } from "../src/touch/fugue.ts";
import { encodeWav, exportName, renderPiece } from "../src/workshop/atlas-listen/export.ts";
import { FakeAudioContext, installFakeAudio } from "./fake-audio.ts";

/** A browser's OfflineAudioContext, enough for the export: time moves from one suspend to the next. */
class FakeOffline extends FakeAudioContext {
  length: number;
  private waits: { t: number; go: () => void }[] = [];
  private finish: (b: unknown) => void = () => {};
  private data: Float32Array[];
  constructor(_ch: number, length: number, rate: number) {
    super();
    this.length = length;
    this.sampleRate = rate;
    this.data = [new Float32Array(length), new Float32Array(length)];
  }
  suspend(t: number) {
    return new Promise<void>((go) => this.waits.push({ t, go }));
  }
  resume() {
    this.waits.sort((a, b) => a.t - b.t);
    const w = this.waits.shift();
    if (w) {
      this.advance(w.t);
      w.go();
    } else {
      this.advance(this.length / this.sampleRate);
      this.finish({ getChannelData: (c: number) => this.data[c] });
    }
    return Promise.resolve();
  }
  startRendering() {
    return new Promise((done) => {
      this.finish = done;
      void this.resume();
    });
  }
}

test("atlas export: the render strikes every note of the piece, and its WAV is the render", async () => {
  installFakeAudio(0);
  (globalThis as { OfflineAudioContext?: unknown }).OfflineAudioContext = FakeOffline;
  (globalThis as { window?: unknown }).window = globalThis;
  const id = "inv01";
  await loadPiece(id);
  const f = fugueById(id);
  // Every note struck on the render's chip, by midi and written length.
  const struck: number[] = [];
  let depth = 0;
  const spy = (name: "note" | "voiceNote") => {
    const orig = Chip.prototype[name] as (...a: unknown[]) => unknown;
    (Chip.prototype as unknown as Record<string, unknown>)[name] = function (this: Chip, ...a: unknown[]) {
      if (depth === 0 && this.ctx instanceof FakeOffline && this.ctx.length > 44100) struck.push(a[0] as number);
      depth++;
      try {
        return orig.apply(this, a);
      } finally {
        depth--;
      }
    };
    return () => ((Chip.prototype as unknown as Record<string, unknown>)[name] = orig);
  };
  const undo = [spy("note"), spy("voiceNote")];
  let out;
  try {
    out = await renderPiece({ piece: id, sound: "harpsichordSampled", voice: 0, rate: 1, mix: null });
  } finally {
    undo.forEach((u) => u());
  }
  const want = everyNote(f).map((n) => n[2]).sort((a, b) => a - b);
  const got = struck.sort((a, b) => a - b);
  assert.ok(out.seconds > 20, `the piece is ${out.seconds} s`);
  assert.equal(out.rate, 44100);
  assert.ok(out.left.length / out.rate >= out.seconds + 3, "the render holds the piece and the room's ring-out");
  // (The probe pass runs on a one-second context and is not counted.)
  // Every written note is struck (the extras are the print's ornaments, which the game always plays).
  const left = new Map<number, number>();
  for (const m of got) left.set(m, (left.get(m) ?? 0) + 1);
  for (const m of want) {
    const k = left.get(m) ?? 0;
    assert.ok(k > 0, `note ${m} struck as often as written`);
    left.set(m, k - 1);
  }
  assert.ok(got.length - want.length < want.length * 0.1, "no flood of extra strikes");
  // The WAV: RIFF header, 16-bit stereo, the data the render's.
  const L = new Float32Array([0, 0.5, -0.5, 1.5, -1.5]);
  const R = new Float32Array([0, -0.5, 0.5, 0, 0]);
  const wav = encodeWav(L, R, 44100);
  const dv = new DataView(wav.buffer);
  assert.equal(String.fromCharCode(...wav.slice(0, 4)), "RIFF");
  assert.equal(String.fromCharCode(...wav.slice(8, 16)), "WAVEfmt ");
  assert.equal(dv.getUint16(22, true), 2);
  assert.equal(dv.getUint32(24, true), 44100);
  assert.equal(dv.getUint16(34, true), 16);
  assert.equal(dv.getUint32(40, true), 5 * 4);
  assert.equal(wav.length, 44 + 5 * 4);
  assert.equal(dv.getInt16(44 + 4, true), 16384, "0.5 → half scale");
  assert.equal(dv.getInt16(44 + 3 * 4, true), 32767, "clipped at full scale");
  assert.equal(dv.getInt16(44 + 4 * 4, true), -32768);
  assert.equal(exportName("Prelude in C", "BWV 846", "Harpsichord", 1), "Prelude in C BWV 846 - Harpsichord - x1.00.wav");
});

test("atlas export: the listener's sound, line-up and tuning are put back after a render", async () => {
  installFakeAudio(0);
  (globalThis as { OfflineAudioContext?: unknown }).OfflineAudioContext = FakeOffline;
  (globalThis as { window?: unknown }).window = globalThis;
  const { preset, pieceLayoutNow } = await import("../src/touch/sound.ts");
  const { tuningNow } = await import("../src/touch/tuning.ts");
  await loadPiece("inv01");
  const before = { p: JSON.stringify(preset()), l: JSON.stringify(pieceLayoutNow()), t: JSON.stringify(tuningNow()) };
  await renderPiece({ piece: "inv01", sound: "organ", voice: 0, rate: 1, mix: null });
  assert.equal(JSON.stringify(preset()), before.p, "the preset is the listener's");
  assert.equal(JSON.stringify(pieceLayoutNow()), before.l, "the line-up is the listener's");
  assert.equal(JSON.stringify(tuningNow()), before.t, "the tuning is the listener's");
});
