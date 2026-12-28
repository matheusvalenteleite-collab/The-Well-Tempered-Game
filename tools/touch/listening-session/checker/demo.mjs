#!/usr/bin/env node
// Self-contained proof: writes a good and a bad synthetic page under <dir> and runs the checker on both.
// usage: node demo.mjs <dir>   (the bad page must FAIL: exit 0 only if the good passes and every bad clip fails)
import { mkdirSync, writeFileSync } from 'node:fs';
import { checkPage } from './check-page.mjs';
const dir = process.argv[2] ?? '/tmp/lc-demo', SR = 32000; mkdirSync(dir, { recursive: true });
export const tone = (notes, len, o = {}) => { const x = new Float32Array(Math.round(len * SR)); let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5;
  for (const q of notes) { const f = 440 * 2 ** ((q.midi - 69) / 12), i0 = Math.round(q.at * SR), n = Math.round(q.dur * SR);
    for (let i = 0; i < n && i0 + i < x.length; i++) { const t = i / SR, env = Math.min(1, i / 200) * Math.exp(-t * 3); let v = 0; for (let k = 1; k <= 5; k++) v += Math.sin(2 * Math.PI * f * k * t) / k; x[i0 + i] += 0.2 * (o.gain ?? 1) * env * (o.noise ? rnd() * 6 : v); } } return x; };
export const wav = (f, x) => { const b = Buffer.alloc(44 + x.length * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40); for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), 44 + 2 * i); writeFileSync(f, b); };
const mk = (m, s) => m.map((midi, i) => ({ at: 0.2 + i * 0.5, dur: 0.45, midi })), mel = mk([72, 74, 76, 77, 79, 77, 76, 74]), bass = mk([48, 43, 45, 41, 48, 43, 45, 41]), L = 4.5;
const add = (...a) => { const o = new Float32Array(a[0].length); for (const x of a) for (let i = 0; i < o.length; i++) o[i] += x[i]; return o; };
const mel1 = tone(mel, L), bas1 = tone(bass, L);
// drums: noise bursts in the gaps
const drums = tone(mel.map((q) => ({ ...q, at: q.at + 0.3, dur: 0.1 })), L, { noise: 1 });
const files = { 'A-mix': add(mel1, bas1), 'A-solo': mel1, 'A-rest': bas1, 'B-mix': add(mel1, bas1, tone(mel, L, { gain: 0.5 })), 'B-solo': add(tone(mel, L, { gain: 0.5 }), mel1), 'good-diff': add(tone(mel.map((q) => ({ ...q, midi: q.midi })), L, { gain: 1.4 }), bas1),
  'bad-octave': tone(mel.map((q) => ({ ...q, midi: q.midi - 12 })), L), 'bad-solo-with-drums': add(mel1, drums), 'bad-solo-silent': new Float32Array(L * SR), 'bad-masked': tone(mel, L, { gain: 0.02 }), 'bad-rest-loud': tone(bass, L, { gain: 6 }) };
for (const [k, x] of Object.entries(files)) wav(`${dir}/${k}.wav`, x);
const part = (solo, rest) => ({ name: 'trumpet', notes: mel, solo, rest });
const man = { sampleRate: SR, a: 'A', clips: [
  { id: 'A', label: 'good: trumpet alone', file: 'A-solo.wav', parts: [part('A-solo.wav', 'A-rest.wav')] },
  { id: 'B', label: 'good variant, louder (differs from A)', file: 'good-diff.wav', differsFromA: true, parts: [part('A-solo.wav', 'A-rest.wav')] },
  { id: 'X1', label: 'BAD: trumpet solo that also has drums', file: 'bad-solo-with-drums.wav', parts: [part('bad-solo-with-drums.wav')] },
  { id: 'X2', label: 'BAD: silent solo', file: 'bad-solo-silent.wav', parts: [part('bad-solo-silent.wav')] },
  { id: 'X3', label: 'BAD: trumpet buried under the rest', file: 'A-mix.wav', parts: [part('bad-masked.wav', 'bad-rest-loud.wav')] },
  { id: 'X4', label: 'BAD: claims to differ from A, is A', file: 'A-solo.wav', differsFromA: true, parts: [part('A-solo.wav', 'A-rest.wav')] },
  { id: 'X5', label: 'BAD: the trumpet plays an octave low', file: 'bad-octave.wav', parts: [part('bad-octave.wav')] },
  { id: 'X6', label: 'BAD: the bass is in the trumpet solo too', file: 'A-mix.wav', parts: [{ ...part('A-mix.wav'), others: bass }] },
  { id: 'X7', label: 'BAD: the clip has no trumpet', file: 'A-rest.wav', parts: [part('A-solo.wav')] } ] };
writeFileSync(`${dir}/manifest.json`, JSON.stringify(man, null, 1));
const res = checkPage(man, dir); let right = true;
for (const r of res) { const want = !r.id.startsWith('X'); if (r.pass !== want) right = false; console.log(r.pass ? 'PASS' : 'FAIL', r.id, r.label, r.fail.join('; ')); }
console.log(right ? 'demo OK: good clips pass, every bad clip fails' : 'demo WRONG'); process.exit(right ? 0 : 1);
