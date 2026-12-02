/**
 * D1268: an imported pitched sample set must be PITCHED. The first import of the black Hofner Club (D1266) was noise: the source repository's
 * .gitattributes (`* text eol=crlf`) corrupts WAVs on a plain checkout, the clips' note counts were right and the seat was hiss. Each note of the
 * newly imported sets (and the Gretsch, which proves the detector) decoded by ffmpeg must show a clear periodicity at its pitch: the normalized
 * autocorrelation peak within 10% of the note's period at least 0.6 (noise scores 0.02-0.1, these 0.9+). Skipped where ffmpeg is not installed.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";

const SR = 44100;
const NAMES: Record<string, number> = { C: 0, Cs: 1, D: 2, Ds: 3, E: 4, F: 5, Fs: 6, G: 7, Gs: 8, A: 9, As: 10, B: 11 };
const midiOf = (n: string): number => {
  const m = /^([A-G]s?)(-?\d)$/.exec(n)!;
  return NAMES[m[1]] + 12 * (Number(m[2]) + 1);
};
const have = spawnSync("ffmpeg", ["-version"]).status === 0;

function periodicity(file: string, midi: number): number {
  const r = spawnSync("ffmpeg", ["-loglevel", "error", "-i", file, "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 28 });
  const f = new Float32Array(r.stdout.buffer, r.stdout.byteOffset, Math.floor(r.stdout.byteLength / 4));
  const T = SR / (440 * 2 ** ((midi - 69) / 12));
  const x = Array.from(f.subarray(Math.floor(0.2 * SR), Math.floor(0.6 * SR)));
  const mean = x.reduce((a, b) => a + b, 0) / x.length;
  for (let i = 0; i < x.length; i++) x[i] -= mean;
  const ac = (lag: number) => {
    let s = 0;
    for (let i = 0; i + lag < x.length; i++) s += x[i] * x[i + lag];
    return s / (x.length - lag);
  };
  const a0 = ac(0);
  let best = 0;
  for (let lag = Math.floor(T * 0.9); lag <= Math.ceil(T * 1.1); lag++) best = Math.max(best, ac(lag) / a0);
  return best;
}

for (const set of ["hofnerGuitar", "hofnerBass", "rhodes3d", "cleanGuitar"]) {
  test(`D1268: every note of ${set} is pitched (not noise)`, { skip: !have && "ffmpeg not installed" }, () => {
    const notes = readdirSync(`public/samples/${set}`).filter((f) => f.endsWith(".mp3") && f !== "pack.mp3").map((f) => f.replace(".mp3", ""));
    assert.ok(notes.length >= 10, `${set}: ${notes.length} notes`);
    for (const n of notes) {
      const p = periodicity(`public/samples/${set}/${n}.mp3`, midiOf(n));
      assert.ok(p > 0.6, `${set}/${n}.mp3: periodicity ${p.toFixed(2)}`);
    }
  });
}
