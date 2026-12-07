// D-listening-checker: detectors for the shared listening-page checker (pure functions over Float32Array mono audio).
export const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
export const db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
export const rms = (x, i0, n) => { let s = 0; const e = Math.min(x.length, i0 + n); for (let i = Math.max(0, i0); i < e; i++) s += x[i] ** 2; return Math.sqrt(s / Math.max(1, e - Math.max(0, i0))); };
// Hann-windowed Goertzel power at one frequency.
export function goertzel(x, i0, n, f, sr) {
  const w = 2 * Math.PI * f / sr, c = 2 * Math.cos(w); let a = 0, b = 0;
  for (let i = 0; i < n; i++) { const v = x[i0 + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1))); const t = v + c * a - b; b = a; a = t; }
  return a * a + b * b - c * a * b;
}
// Energy at the first K harmonics of midi (each +-40 cents is approximated by the exact bin; fine for 90 ms+ windows).
export function combEnergy(x, i0, n, midi, sr, K = 6) { let e = 0; for (let k = 1; k <= K; k++) { const f = hz(midi) * k; if (f < sr / 2 - 100) e += goertzel(x, i0, n, f, sr); } return e; }
// Spectrum power over a coarse grid: total energy 40 Hz..8 kHz and above 6 kHz.
export function bandEnergy(x, i0, n, sr) {
  let tot = 0, hf = 0;
  for (let f = 60; f < Math.min(8000, sr / 2 - 100); f += 40) { const p = goertzel(x, i0, n, f, sr); tot += p; if (f > 6000) hf += p; }
  return { tot: tot + 1e-20, hf };
}
// One note, judged on a window of its solo render. Returns metrics and a list of failure reasons.
export function judgeNote(x, at, midi, sr, o = {}) {
  const i0 = Math.round((at + (o.skip ?? 0.03)) * sr), n = Math.round((o.win ?? 0.12) * sr), why = [];
  if (i0 + n > x.length) return { why: ['past the end of the clip'], level: -Infinity };
  const level = db(rms(x, i0, n));
  if (level < (o.silentDb ?? -60)) why.push(`silent (${level.toFixed(0)} dB)`);
  // fundamental: among candidate pitches, the written pitch (or its octave) must be in the top ranks
  const pw = []; for (let m = 28; m <= 100; m++) pw.push([m, goertzel(x, i0, n, hz(m), sr)]);
  pw.sort((a, b) => b[1] - a[1]);
  const rank = pw.findIndex((p) => p[0] === midi || p[0] === midi + 12 || p[0] === midi - 12);
  if (rank > (o.maxRank ?? 3)) why.push(`no clear fundamental at the written pitch (midi ${midi}, rank ${rank}; loudest is midi ${pw[0][0]})`);
  const { tot, hf } = bandEnergy(x, i0, n, sr);
  const hiss = hf / tot, comb = combEnergy(x, i0, n, midi, sr) / tot;
  if (hiss > (o.maxHiss ?? 0.05)) why.push(`hiss (${(100 * hiss).toFixed(1)}% above 6 kHz)`);
  // distortion / noise: the share of energy on the written harmonics; a clean note keeps most of it there
  if (level >= (o.silentDb ?? -60) && comb < (o.minComb ?? 0.3)) why.push(`noisy or distorted (${(100 * comb).toFixed(0)}% of energy on the written harmonics)`);
  return { level, rank, hiss, comb, why };
}
// Onsets of an envelope: frame RMS (10 ms), a rise of >= riseDb over the previous 30 ms and above floor; merged within 80 ms.
export function onsets(x, sr, o = {}) {
  const hop = Math.round(0.01 * sr), env = []; for (let i = 0; i + hop <= x.length; i += hop) env.push(db(rms(x, i, hop)));
  const floor = o.floorDb ?? -55, rise = o.riseDb ?? 8, out = [];
  for (let k = 3; k < env.length; k++) {
    const prev = Math.min(env[k - 1], env[k - 2], env[k - 3]);
    if (env[k] > floor && env[k] - prev >= rise && (!out.length || (k - out[out.length - 1]) * 0.01 > (o.mergeS ?? 0.08))) out.push(k);
  }
  return out.map((k) => k * 0.01);
}
// Wrong-content guard for a SOLO clip: sound where no expected note sits (a stray instrument, drums, hiss in the gaps).
export function strayEnergy(x, sr, notes, o = {}) {
  const tail = o.tailS ?? 0.35, step = Math.round(0.05 * sr), covered = (t) => notes.some((q) => t >= q.at - 0.03 && t <= q.at + (q.dur ?? 0.6) + tail);
  const levels = []; let stray = 0, strayMax = -Infinity, total = 0;
  for (let i = 0; i + step <= x.length; i += step) { const t = i / sr, l = db(rms(x, i, step)); levels.push(l); if (!covered(t)) { total++; if (l > (o.strayDb ?? -50)) { stray++; strayMax = Math.max(strayMax, l); } } }
  return { stray, total, strayMax, peak: Math.max(...levels) };
}
// Masking: at each note's window, the part's energy at its written pitch vs the rest alone at that pitch. Returns the share masked.
export function maskedShare(solo, rest, notes, sr, o = {}) {
  let masked = 0, n = 0;
  for (const q of notes) {
    const i0 = Math.round((q.at + 0.03) * sr), w = Math.round(0.12 * sr);
    if (i0 + w > solo.length || i0 + w > rest.length) continue;
    n++; if (combEnergy(rest, i0, w, q.midi, sr, 4) * (o.margin ?? 1) > combEnergy(solo, i0, w, q.midi, sr, 4)) masked++;
  }
  return { masked, n, share: n ? masked / n : 0 };
}
export const peak = (x) => { let p = 0; for (let i = 0; i < x.length; i++) p = Math.max(p, Math.abs(x[i])); return p; };
// Difference of two clips in dB relative to b (-Infinity-ish = identical).
export function diffDb(a, b) { const n = Math.min(a.length, b.length); let d = 0, e = 0; for (let i = 0; i < n; i++) { d += (a[i] - b[i]) ** 2; e += b[i] ** 2; } return db(Math.sqrt(d / n) / (Math.sqrt(e / n) + 1e-12)); }
