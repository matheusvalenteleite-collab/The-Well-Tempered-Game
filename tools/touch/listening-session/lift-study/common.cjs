// Shared by carve.cjs, lift-check.cjs and build-page.cjs (LIFT STUDY).
const fs = require('fs');
const SR = 32000;
const P = JSON.parse(fs.readFileSync(`${__dirname}/../../../../data/touch/pieces.json`));
const FUGUES = JSON.parse(fs.readFileSync(`${__dirname}/fugues.json`, 'utf8'));
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const db = (v) => 20 * Math.log10(Math.max(v, 1e-12));
const piece = (id) => P.find((p) => p.id === id);
/** A render (.json + .f32 stereo): its note log and score, and `m` the mono sum, `L` and `R` the channels. */
const load = (dir, key) => {
  const p = `${dir}/${key}`;
  if (!fs.existsSync(p + '.json')) return null;
  const j = JSON.parse(fs.readFileSync(p + '.json'));
  const b = fs.readFileSync(p + '.f32'), f = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  j.L = new Float32Array(f.length / 2); j.R = new Float32Array(f.length / 2); j.m = new Float32Array(f.length / 2);
  for (let i = 0; i < j.m.length; i++) { j.L[i] = f[2 * i]; j.R[i] = f[2 * i + 1]; j.m[i] = 0.5 * (f[2 * i] + f[2 * i + 1]); }
  return j;
};
/** The written notes of the passage: [{v, tick, midi, s, e}] with s,e the score's seconds (the audio clock is s + j.first). */
const written = (j, id) => {
  const f = piece(id), out = [];
  j.score.forEach((sv, v) => {
    const from = j.fromBar ? f.bars.find((b) => b.n === j.fromBar).on : -1;
    const toB = j.toBar ? f.bars.find((b) => b.n === j.toBar + 1) : null, until = toB ? toB.on : Infinity;
    const ns = (f.voices[v] ?? []).filter((n) => n[0] >= from && n[0] < until).slice().sort((a, b) => a[0] - b[0] || a[2] - b[2]);
    const ss = sv.filter((s) => s[1] - s[0] > 0.002).sort((a, b) => a[0] - b[0] || a[2] - b[2]);
    if (!ss.length) return;
    const L = Array.from({ length: ss.length + 1 }, () => new Int32Array(ns.length + 1));
    for (let a = ss.length - 1; a >= 0; a--) for (let b = ns.length - 1; b >= 0; b--) L[a][b] = ss[a][2] === ns[b][2] ? L[a + 1][b + 1] + 1 : Math.max(L[a + 1][b], L[a][b + 1]);
    for (let a = 0, b = 0; a < ss.length; ) {
      const s = ss[a];
      if (b < ns.length && s[2] === ns[b][2] && L[a][b] === L[a + 1][b + 1] + 1) { out.push({ v, tick: ns[b][0], midi: s[2], s: s[0], e: s[1] }); a++; b++; }
      else if (b < ns.length && L[a][b + 1] >= L[a + 1][b]) b++;
      else { out.push({ v, tick: undefined, orn: true, midi: s[2], s: s[0], e: s[1] }); a++; }
    }
  });
  return out;
};
/** The subject entries of the passage and their notes in the clip's audio seconds: [{v, form, bar, head, notes:[{midi, s, e}]}]. */
const entriesOf = (j, id) => {
  const f = piece(id), ws = written(j, id).filter((w) => w.tick !== undefined);
  const from = f.bars.find((b) => b.n === j.fromBar).on, toB = f.bars.find((b) => b.n === j.toBar + 1), until = toB ? toB.on : Infinity;
  const out = [];
  for (const e of f.entries) {
    const notes = [];
    for (const [tick, , midi] of e.notes) {
      if (tick < from || tick >= until) continue;
      const w = ws.find((w) => w.v === e.voice && w.tick === tick && w.midi === midi);
      if (w) notes.push({ tick, midi, s: w.s + j.first, e: w.e + j.first });
    }
    if (notes.length) out.push({ v: e.voice, form: e.form, bar: e.bar, whole: notes.length === e.notes.length, headIn: notes[0].tick === e.notes[0][0], notes });
  }
  return out;
};
/** A render's notes matched to the written notes (same pitch, nearest start within 60 ms). */
const match = (j, ws) => {
  const off = j.first - (j.preroll ?? 0);
  const free = ws.map(() => true), out = [];
  for (const n of j.notes) {
    let best = -1, bd = 0.06;
    ws.forEach((w, i) => { if (free[i] && w.midi === n.midi && Math.abs(n.at - off - w.s) < bd) { bd = Math.abs(n.at - off - w.s); best = i; } });
    if (best >= 0) free[best] = false;
    out.push({ n, w: best >= 0 ? ws[best] : null, i: best });
  }
  return { out, missing: ws.filter((_, i) => free[i]) };
};
/** Goertzel power (Hann window) at frequency f over n samples from i0. */
const gz = (x, i0, n, f) => { const w = 2 * Math.PI * f / SR, c = 2 * Math.cos(w); let a = 0, b = 0; for (let i = 0; i < n; i++) { const v = (x[i0 + i] ?? 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / Math.max(1, n - 1))); const t = v + c * a - b; b = a; a = t; } return Math.sqrt(Math.max(0, a * a + b * b - c * a * b)) / n; };
const rms = (x, i0, n) => { let s = 0; for (let i = 0; i < n; i++) s += (x[i0 + i] ?? 0) ** 2; return Math.sqrt(s / n); };
module.exports = { SR, P, FUGUES, hz, db, piece, load, written, entriesOf, match, gz, rms };
