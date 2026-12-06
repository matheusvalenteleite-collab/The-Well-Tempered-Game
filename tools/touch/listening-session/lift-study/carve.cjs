// LIFT STUDY, version E (the engineer's lift: a carve), made offline from the A stems (entries at 0 dB).
// usage: node carve.cjs <render dir> <fugue id>   ->  writes <dir>/<id>-E.f32 (stereo, 32 kHz) and <dir>/<id>-E.json {cuts}
// Method (see METHOD.md): the subject voice and every other voice rendered alone (MUTE) at 0 dB entries; for each subject note
// a peaking cut of -2 dB, half an octave wide (Q = 2.87), centred on that note's pitch, laid on every other voice but the lowest;
// weighted by a gate that ramps 80 ms in and out and is open only while the subject note sounds (joined notes crossfade); summed.
const fs = require('fs');
const C = require('./common.cjs');
const [dir, id] = process.argv.slice(2);
const F = C.FUGUES.find((x) => x.id === id);
const CUT_DB = -2, BW_OCT = 0.5, RAMP = 0.08;
const Q = 1 / (2 * Math.sinh((Math.LN2 / 2) * BW_OCT));
const bq = (f0, gdb) => { const A = 10 ** (gdb / 40), w = 2 * Math.PI * f0 / C.SR, al = Math.sin(w) / (2 * Q), c = Math.cos(w);
  const b0 = 1 + al * A, b1 = -2 * c, b2 = 1 - al * A, a0 = 1 + al / A, a1 = -2 * c, a2 = 1 - al / A; return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0]; };
const run = (x, [b0, b1, b2, a1, a2], i0, i1) => { const y = new Float32Array(i1 - i0); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = i0, k = 0; i < i1; i++, k++) { const v = x[i], o = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = o; y[k] = o; } return y; };
const A = C.load(dir, `${id}-A`);
const stems = Array.from({ length: F.voices }, (_, v) => C.load(dir, `${id}-s${v}`));
const n = Math.min(A.m.length, ...stems.map((s) => s.m.length)), lowest = F.voices - 1;
// the subject notes in order, with their gate (a function of time) and whether joined to the next
const subj = [];
for (const e of C.entriesOf(A, id)) e.notes.forEach((nt, i) => subj.push({ v: e.v, ...nt, prev: i > 0 && Math.abs(e.notes[i - 1].e - nt.s) < 0.03 ? e.notes[i - 1] : null, next: i + 1 < e.notes.length && Math.abs(e.notes[i + 1].s - nt.e) < 0.03 }));
const gate = (t, k) => { // 0..1
  const d = k.e - k.s, r = Math.min(RAMP, d / 2), h = Math.min(RAMP / 2, d / 2);
  const up = k.prev ? Math.min(1, Math.max(0, (t - (k.s - h)) / (2 * h))) : Math.min(1, Math.max(0, (t - k.s) / r));
  const dn = k.next ? 1 - Math.min(1, Math.max(0, (t - (k.e - h)) / (2 * h))) : 1 - Math.min(1, Math.max(0, (t - (k.e - r)) / r));
  return Math.min(up, dn);
};
// E = A + the change the carve makes to each stem (so the clip is the A mix itself, plus the cuts and nothing else).
const outL = Float32Array.from(A.L), outR = Float32Array.from(A.R), cuts = [];
const save = (key, L, R, json) => { const o = new Float32Array(L.length * 2); for (let i = 0; i < L.length; i++) { o[2 * i] = L[i]; o[2 * i + 1] = R[i]; } fs.writeFileSync(`${dir}/${key}.f32`, Buffer.from(o.buffer)); fs.writeFileSync(`${dir}/${key}.json`, JSON.stringify(json)); };
stems.forEach((S, u) => {
  const cL = Float32Array.from(S.L), cR = Float32Array.from(S.R); // this stem, carved
  if (u !== lowest) for (const k of subj) {
    if (k.v === u) continue;
    const pad = RAMP / 2;
    const i0 = Math.max(0, Math.floor((k.s - (k.prev ? pad : 0)) * C.SR)), i1 = Math.min(n, Math.ceil((k.e + (k.next ? pad : 0) + 0.02) * C.SR));
    const w0 = Math.max(0, i0 - 4800), co = bq(C.hz(k.midi), CUT_DB); // the filter starts 150 ms early so its state is settled
    for (const [X, O] of [[S.L, cL], [S.R, cR]]) {
      const y = run(X, co, w0, i1);
      for (let i = i0; i < i1; i++) { const g = gate(i / C.SR, k); if (g > 0) O[i] += g * (y[i - w0] - X[i]); }
    }
    cuts.push({ u, subjectVoice: k.v, midi: k.midi, s: +k.s.toFixed(3), e: +k.e.toFixed(3) });
  }
  for (let i = 0; i < n; i++) { outL[i] += cL[i] - S.L[i]; outR[i] += cR[i] - S.R[i]; }
  save(`${id}-Es${u}`, cL, cR, { ...S, L: undefined, R: undefined, m: undefined, carved: u !== lowest });
});
const buf = new Float32Array(n * 2); for (let i = 0; i < n; i++) { buf[2 * i] = outL[i]; buf[2 * i + 1] = outR[i]; }
fs.writeFileSync(`${dir}/${id}-E.f32`, Buffer.from(buf.buffer));
fs.writeFileSync(`${dir}/${id}-E.json`, JSON.stringify({ ...A, notes: A.notes, cuts, method: { CUT_DB, BW_OCT, Q, RAMP_S: RAMP, lowestVoiceUncut: lowest } }));
console.log(id, 'E carved:', subj.length, 'subject notes,', cuts.length, 'cuts, Q', Q.toFixed(2));
