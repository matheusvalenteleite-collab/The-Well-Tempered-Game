// The detectors for the shared listening-page checker (pure functions over Float32Array mono audio).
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
// Power spectrum of a Hann window (zero-padded, radix-2), and the strongest bin within 1.5% of a frequency.
export function spectrum(x, i0, n, size = 16384) {
  const re = new Float64Array(size), im = new Float64Array(size), P = new Float64Array(size / 2);
  for (let i = 0; i < n; i++) re[i] = (x[i0 + i] ?? 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1)));
  for (let i = 1, j = 0; i < size; i++) { let b = size >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { const t = re[i]; re[i] = re[j]; re[j] = t; } }
  for (let len = 2; len <= size; len <<= 1) {
    const h = len >> 1;
    for (let k = 0; k < h; k++) {
      const wr = Math.cos(-2 * Math.PI * k / len), wi = Math.sin(-2 * Math.PI * k / len);
      for (let i = k; i < size; i += len) { const j = i + h, r = re[j] * wr - im[j] * wi, q = re[j] * wi + im[j] * wr; re[j] = re[i] - r; im[j] = im[i] - q; re[i] += r; im[i] += q; }
    }
  }
  for (let i = 0; i < P.length; i++) P[i] = re[i] ** 2 + im[i] ** 2;
  return P;
}
const near = (P, f, sr) => { const b = f * 2 * P.length / sr, hi = Math.min(P.length - 1, Math.ceil(b * 1.015)); let m = 0; for (let i = Math.floor(b * 0.985); i <= hi; i++) m = Math.max(m, P[i]); return m; };
// How strongly a pitch is heard: its first 8 harmonics, compressed, so that a low note whose fundamental is weak (brass, a phone's bass) still counts.
export const salience = (P, midi, sr) => { let s = 0; for (let k = 1; k <= 8; k++) s += 0.8 ** (k - 1) * near(P, hz(midi) * k, sr) ** 0.25; return s; };
const pitchPower = (P, midi, sr) => { let s = 0; for (let k = 1; k <= 4; k++) s += near(P, hz(midi) * k, sr); return s; };
const WIN_S = 0.12, SKIP_S = 0.03;
// One note, judged on a window of its solo render: `sounds` = its pitch is among the 3 most salient AND newly starts at its written time
// (its power up by riseDb on the moment before: a joined note has no jump in loudness, but its pitch is new).
// `octave` = it is more salient than the same note an octave up or down (one note may be ambiguous; a whole part may not).
export function judgeNote(x, at, midi, sr, o = {}) {
  const skip = o.skip ?? SKIP_S, i0 = Math.round((at + skip) * sr), n = Math.round((o.win ?? WIN_S) * sr), why = [];
  if (i0 + n > x.length) return { why: ['past the end of the clip'], level: -Infinity, sounds: false, octave: false };
  const level = db(rms(x, i0, n)), silent = level < (o.silentDb ?? -60);
  if (silent) why.push(`silent (${level.toFixed(0)} dB)`);
  const P = spectrum(x, i0, n), own = salience(P, midi, sr); let rank = 0, best = midi, bestS = own;
  for (let m = 28; m <= 100; m++) { const s = salience(P, m, sr); if (m !== midi && s > own) rank++; if (s > bestS) { best = m; bestS = s; } }
  if (rank > (o.maxRank ?? 2)) why.push(`the written pitch is not heard (midi ${midi}, rank ${rank}; loudest is midi ${best})`);
  const before = Math.round((at - 0.01) * sr) - n, rise = 10 * Math.log10((pitchPower(P, midi, sr) + 1e-9) / (pitchPower(spectrum(x, before, n), midi, sr) + 1e-9));
  if (rise < (o.riseDb ?? 3)) why.push(`does not start at its written time (${rise.toFixed(1)} dB)`);
  const sounds = why.length === 0, octave = own >= salience(P, midi + 12, sr) && own >= salience(P, midi - 12, sr);
  const { tot, hf } = bandEnergy(x, i0, n, sr);
  const hiss = hf / tot, comb = combEnergy(x, i0, n, midi, sr) / tot;
  if (hiss > (o.maxHiss ?? 0.05)) why.push(`hiss (${(100 * hiss).toFixed(1)}% above 6 kHz)`);
  // distortion / noise: the share of energy on the written harmonics; a clean note keeps most of it there
  if (!silent && comb < (o.minComb ?? 0.3)) why.push(`noisy or distorted (${(100 * comb).toFixed(0)}% of energy on the written harmonics)`);
  return { level, rank, rise, hiss, comb, sounds, octave, why };
}
// Sounds that start where no note is written (drums, a second instrument): loudness onsets further than tolS from every written start.
export const extraOnsets = (x, sr, notes, o = {}) => onsets(x, sr, o).filter((t) => !notes.some((q) => Math.abs(q.at - t) <= (o.tolS ?? 0.08)));
// The share of other lines' notes heard in a solo (their pitch newly starting at their time): another line has leaked in.
export function leakShare(solo, others, notes, sr, o = {}) {
  const own = others.filter((q) => !notes.some((p) => Math.abs(p.at - q.at) < 0.15 && (p.midi - q.midi) % 12 === 0)); // a doubling cannot be told apart
  const heard = own.filter((q) => judgeNote(solo, q.at, q.midi, sr, o).sounds).length;
  return { heard, n: own.length, share: own.length ? heard / own.length : 0 };
}
// Is the part in the mix? The share of its notes whose pitch is at least as strong in the mix as in the solo, less 6 dB.
export function inMixShare(solo, mix, notes, sr) {
  let ok = 0, n = 0; const w = Math.round(WIN_S * sr);
  for (const q of notes) { const i0 = Math.round((q.at + SKIP_S) * sr); if (i0 + w > solo.length || i0 + w > mix.length) continue; n++; if (4 * combEnergy(mix, i0, w, q.midi, sr, 4) >= combEnergy(solo, i0, w, q.midi, sr, 4)) ok++; }
  return n ? ok / n : 0;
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
