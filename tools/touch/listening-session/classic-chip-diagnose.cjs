// Dnew-classic-chip-gentler-1: why CLASSIC CHIP sounds harsh, by measurement. usage: node classic-chip-diagnose.cjs <raw dir> <sound,...>
// Per sound and piece (voices alone, kit off): share of energy above 4 / 6 / 8 kHz, spectral centroid, share of energy off the written
// pitch's harmonics (aliasing / inharmonic buzz), the attack click (first 6 ms against the next 60 ms, above 4 kHz), mix loudness and peak.
const fs = require('fs'); const [dir, list] = process.argv.slice(2), SR = 32000;
const rd = (k) => { const p = `${dir}/${k}`; if (!fs.existsSync(p + '.json')) return null; const j = JSON.parse(fs.readFileSync(p + '.json')); const b = fs.readFileSync(p + '.f32'); const f = new Float32Array(b.buffer, b.byteOffset, b.length / 4); const m = new Float32Array(f.length / 2); for (let i = 0; i < m.length; i++) m[i] = (f[2 * i] + f[2 * i + 1]) / 2; return { ...j, m }; };
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const gz = (x, i0, n, f) => { const w = 2 * Math.PI * f / SR, c = 2 * Math.cos(w); let a = 0, b = 0; for (let i = 0; i < n; i++) { const v = x[i0 + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1))); const t = v + c * a - b; b = a; a = t; } return a * a + b * b - c * a * b; };
const rms = (x, i0 = 0, n = x.length) => { let s = 0; for (let i = 0; i < n; i++) s += x[i0 + i] ** 2; return Math.sqrt(s / n); };
const db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const band = (x, i0, n, lo, hi, step = 40) => { let s = 0; for (let f = lo; f < hi; f += step) s += gz(x, i0, n, f); return s; };
// one-pole highpass at 4 kHz, for the attack click
const hp = (x, fc = 4000) => { const a = Math.exp(-2 * Math.PI * fc / SR), o = new Float32Array(x.length); let y = 0, xp = 0; for (let i = 0; i < x.length; i++) { y = a * (y + x[i] - xp); xp = x[i]; o[i] = y; } return o; };
const out = {};
for (const sound of list.split(',')) for (const piece of ['bwv772', 'wtc1f02', 'wtc1f01']) {
  const M = rd(`${sound}--${piece}`); if (!M) continue;
  let e2 = 0, e24 = 0, e4 = 0, e6 = 0, e8 = 0, perV = {}, cs = 0, offH = 0, click = [], n = 0;
  for (let v = 0; v < M.score.length; v++) {
    const S = rd(`${sound}--${piece}-s${v}`); if (!S) continue; const x = S.m, h = hp(x);
    for (const [on, end, midi] of M.score[v]) {
      const i0 = Math.round((on + 0.06) * SR), N = 2048; if (end - on < 0.14 || i0 + N > x.length) continue;
      const f0 = hz(midi); let t = 0, a2 = 0, a24 = 0, a4 = 0, a6 = 0, a8 = 0, c = 0, oh = 0;
      for (let f = 80; f < 15000; f += 30) { const p = gz(x, i0, N, f); t += p; c += f * p; if (f >= 2000) a2 += p; if (f >= 2000 && f < 4000) a24 += p; if (f >= 4000) a4 += p; if (f >= 6000) a6 += p; if (f >= 8000) a8 += p; const hh = f / f0; if (Math.abs(hh - Math.round(hh)) * f0 > 0.08 * f0 || Math.round(hh) < 1) oh += p; }
      if (t <= 0) continue;
      e2 += a2 / t; e24 += a24 / t; (perV[v] ??= []).push(a2 / t); e4 += a4 / t; e6 += a6 / t; e8 += a8 / t; cs += c / t; offH += oh / t; n++;
      const j0 = Math.round(on * SR), a = rms(h, j0, Math.round(0.006 * SR)), b = rms(h, j0 + Math.round(0.02 * SR), Math.round(0.06 * SR)); if (b > 1e-6) click.push(a / b);
    }
  }
  const mono = M.m; let pk = 0; for (let i = 0; i < mono.length; i++) pk = Math.max(pk, Math.abs(mono[i]));
  const mid = Math.floor(mono.length / 2);
  out[`${sound}--${piece}`] = { notes: n, above2k: +(100 * e2 / n).toFixed(1), from2to4k: +(100 * e24 / n).toFixed(1), perVoiceAbove2k: Object.values(perV).map((a) => +(100 * a.reduce((p, q) => p + q, 0) / a.length).toFixed(1)), above4k: +(100 * e4 / n).toFixed(2), above6k: +(100 * e6 / n).toFixed(2), above8k: +(100 * e8 / n).toFixed(3), centroidHz: Math.round(cs / n), offHarmonicPct: +(100 * offH / n).toFixed(1), attackClick_hf_ratio: +(click.reduce((p, q) => p + q, 0) / click.length).toFixed(2), mixRmsDb: +db(rms(mono)).toFixed(1), mixPeak: +pk.toFixed(2), mixHf4kDbRel: +(10 * Math.log10(band(mono, mid, 4096, 4000, 15000, 60) / band(mono, mid, 4096, 80, 4000, 60))).toFixed(1) };
}
console.log(JSON.stringify(out, null, 1));
