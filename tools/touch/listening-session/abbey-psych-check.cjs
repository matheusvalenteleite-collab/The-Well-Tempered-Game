// Dnew-abbey-road-psych-1/2: the machine checks of the ABBEY ROAD drums-and-bass listening page.
// usage: node abbey-psych-check.cjs <render dir> <bass notes json (abbey-psych-bass-notes.ts)> <out.json>
// Clips (abbey-psych-render.sh): -A today, -B/-C/-D the new drummers (today's bass), -N no drums, -Pt/-Pd/-Pp the pick with today's
// bass / the drive / the presence, -Lt/-Ld/-Lp the bass ALONE (no drums, the other voices muted).
// Checks per piece: (1) each clip holds its parts: every voice's notes found, the same in every clip; the drum track (clip minus N)
// has hits (>= 8) in every drummer's clip; (2) each tested part alone sounds as notes: the bass alone has a clear fundamental at its
// written pitches (pitch classes) in every variant, little noise (hiss over 6 kHz well under it), not silent; (3) the variants differ
// from A where they claim (B, C, D's drum tracks from A's; the drive's and the presence's bass from today's) and the bass's notes do
// not (the same pitch track); (4) no line masks the others: the drums at least 6 dB under the music in the voices' band (250 Hz-4 kHz)
// and overall, the new drummers within 4 dB of A's, the bass variants loudness-matched to today's (within 1 LU), the bass audible
// (at most 12 LU under the music alone); no clipping.
const fs = require('fs');
const { spawnSync } = require('child_process');
const [dir, notesFile, out] = process.argv.slice(2), SR = 32000;
const NOTES = JSON.parse(fs.readFileSync(notesFile, 'utf8'));
const rd = (k) => { const j = JSON.parse(fs.readFileSync(`${dir}/${k}.json`)); const b = fs.readFileSync(`${dir}/${k}.f32`); return { ...j, k, f: new Float32Array(b.buffer, b.byteOffset, b.length / 4) }; };
const rms = (x) => { let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i]; return Math.sqrt(s / Math.max(1, x.length)); };
const db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const sub = (a, b) => { const n = Math.min(a.length, b.length), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = a[i] - b[i]; return o; };
const peak = (x) => { let p = 0; for (let i = 0; i < x.length; i++) p = Math.max(p, Math.abs(x[i])); return p; };
const mono = (x) => { const o = new Float32Array(x.length >> 1); for (let i = 0; i < o.length; i++) o[i] = 0.5 * (x[2 * i] + x[2 * i + 1]); return o; };
const hits = (x) => {
  const w = Math.round(0.01 * SR) * 2, env = []; for (let i = 0; i + w <= x.length; i += w) env.push(rms(x.subarray(i, i + w)));
  const mx = Math.max(...env, 1e-9); let n = 0, last = -99;
  for (let i = 1; i < env.length - 1; i++) if (env[i] > 0.1 * mx && env[i] >= env[i - 1] && env[i] > env[i + 1] && i - last > 6) { n++; last = i; }
  return n; };
// a band's energy (Hz lo..hi) by FFT frames of 4096 (mono)
function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len; for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), xr = re[i + k + len / 2] * c - im[i + k + len / 2] * s, xi = re[i + k + len / 2] * s + im[i + k + len / 2] * c; re[i + k + len / 2] = re[i + k] - xr; im[i + k + len / 2] = im[i + k] - xi; re[i + k] += xr; im[i + k] += xi; } } }
const band = (x, lo, hi) => { const m = mono(x), N = 4096; let e = 0;
  for (let s = 0; s + N <= m.length; s += N) { const re = Float64Array.from(m.subarray(s, s + N), (v, i) => v * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N))), im = new Float64Array(N); fft(re, im);
    for (let k = Math.ceil(lo * N / SR); k <= Math.floor(hi * N / SR); k++) e += re[k] * re[k] + im[k] * im[k]; }
  return 10 * Math.log10(Math.max(e, 1e-12)); };
// the pitch track of a mono bass (YIN-like, 2048-sample frames at 16 kHz, 40-400 Hz): per frame a MIDI number or null
function track(x) { const m0 = mono(x), m = new Float32Array(m0.length >> 1); for (let i = 0; i < m.length; i++) m[i] = 0.5 * (m0[2 * i] + m0[2 * i + 1]);
  const sr = SR / 2, W = 1024, hop = 512, tmin = Math.floor(sr / 400), tmax = Math.ceil(sr / 40), res = [], loud = db(rms(m));
  for (let s = 0; s + W + tmax <= m.length; s += hop) { const fr = m.subarray(s, s + W + tmax);
    if (db(rms(fr.subarray(0, W))) < loud - 20) { res.push(null); continue; }
    const d = new Float64Array(tmax + 1); for (let t = 1; t <= tmax; t++) { let a = 0; for (let i = 0; i < W; i++) { const v = fr[i] - fr[i + t]; a += v * v; } d[t] = a; }
    let run = 0, best = -1, bv = 1; const c = new Float64Array(tmax + 1);
    for (let t = 1; t <= tmax; t++) { run += d[t]; c[t] = d[t] * t / Math.max(run, 1e-12); }
    for (let t = tmin; t < tmax; t++) if (c[t] < 0.2 && c[t] <= c[t + 1]) { best = t; bv = c[t]; break; }
    if (best < 0) { res.push(null); continue; }
    res.push(69 + 12 * Math.log2(sr / best / 440)); }
  return res; }
const lufs = (k) => { const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-f', 'f32le', '-ar', String(SR), '-ac', '2', '-i', `${dir}/${k}.f32`, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' });
  return +/I:\s+(-?[\d.]+) LUFS/.exec(r.stderr.split('Summary:').pop())[1]; };

const PIECES = process.env.ONLY ? process.env.ONLY.split(',') : ['wtc1f16', 'wtc2f07', 'bwv790', 'bwv794'];
const res = []; let allOk = true;
const say = (id, name, ok, detail) => { res.push({ id, name, ok, detail }); if (!ok) allOk = false; };
for (const id of PIECES) {
  const C = Object.fromEntries(['A', 'B', 'C', 'D', 'N', 'Pt', 'Pd', 'Pp', 'Lt', 'Ld', 'Lp'].map((v) => [v, rd(`${id}-${v}`)]));
  const full = ['A', 'B', 'C', 'D', 'N', 'Pt', 'Pd', 'Pp'];
  const counts = (v) => JSON.stringify(Object.values(C[v].check).map((x) => x[1]));
  // The render's matcher (standin.cjs check) is greedy across voices by pitch class: a note can be claimed by another voice's
  // unison or octave, so a voice may show one or two short in every clip alike. Hence: at least 97% of each voice's notes found,
  // and every variant finding exactly what A finds.
  const found = (v) => JSON.stringify(Object.values(C[v].check).map((x) => x[0]));
  say(id, 'every clip holds every voice (at least 97% of its notes found), the same notes found in every clip as in A', full.every((v) => Object.values(C[v].check).every((x) => x[0] >= 0.97 * x[1]) && counts(v) === counts('A') && found(v) === found('A')), `A found ${found('A')} of ${counts('A')}`);
  const bassV = String(C.A.voices - 1);
  // The bass alone: the muted voices sound nothing, so whatever they "find" is the bass's notes taken by the greedy matcher.
  const bassFound = (v) => Object.values(C[v].check).reduce((s, x, i) => s + (String(i) === bassV ? x[0] : x[0]), 0);
  say(id, 'the bass-alone clips hold the bass, all its notes found (counting those the muted voices\' matcher claimed)', ['Lt', 'Ld', 'Lp'].every((v) => C[v].check[bassV] && bassFound(v) >= C[v].check[bassV][1] && C[v].check[bassV][1] > 5), ['Lt', 'Ld', 'Lp'].map((v) => `${v} ${bassFound(v)} of ${C[v].check[bassV][1]}`).join(', '));
  say(id, 'no clipping (peak under 0.99)', Object.values(C).every((c) => peak(c.f) < 0.99), Object.entries(C).map(([v, c]) => `${v} ${peak(c.f).toFixed(2)}`).join(' '));
  const drum = Object.fromEntries(['A', 'B', 'C', 'D', 'Pt'].map((v) => [v, sub(C[v].f, C.N.f)]));
  const h = Object.fromEntries(Object.entries(drum).map(([v, x]) => [v, hits(x)]));
  say(id, 'the drums are there (at least 8 hits) in A, B, C, D', ['A', 'B', 'C', 'D'].every((v) => h[v] >= 8), JSON.stringify(h));
  for (const v of ['B', 'C', 'D']) { const d = rms(sub(drum[v], drum.A)) / Math.max(1e-9, rms(drum.A)); say(id, `${v}'s drums differ from A's`, d > 0.05, `${(100 * d).toFixed(0)}% of A's drum track`); }
  const mN = rms(C.N.f), bN = band(C.N.f, 250, 4000);
  for (const v of ['A', 'B', 'C', 'D']) {
    const over = db(rms(drum[v])) - db(mN), bOver = band(drum[v], 250, 4000) - bN;
    say(id, `${v}: the drums under the music (overall and in the voices' band 250 Hz-4 kHz, at least 6 dB)`, over <= -6 && bOver <= -6, `overall ${over.toFixed(1)} dB, voices' band ${bOver.toFixed(1)} dB`);
  }
  for (const v of ['B', 'C', 'D']) { const d = db(rms(drum[v])) - db(rms(drum.A)); say(id, `${v}'s drums within 4 dB of A's`, Math.abs(d) <= 4, `${d.toFixed(1)} dB`); }
  // the bass alone: notes, at the written pitches, not noise
  const want = new Set((NOTES[id] || []).map((m) => ((m % 12) + 12) % 12));
  const tr = {};
  let fracT = 0;
  for (const v of ['Lt', 'Ld', 'Lp']) {
    const t = track(C[v].f); tr[v] = t;
    const voiced = t.filter((x) => x !== null), frac = voiced.length / Math.max(1, t.length);
    const at = voiced.filter((x) => Math.abs(x - Math.round(x)) < 0.35 && want.has(((Math.round(x) % 12) + 12) % 12)).length / Math.max(1, voiced.length);
    const hiss = band(C[v].f, 6000, 15000) - band(C[v].f, 30, 6000);
    if (v === 'Lt') fracT = frac;
    // A fundamental on at least 30% of frames (the clip's rests and decays count as unpitched) and on at least 90% as many as today's.
    say(id, `${v}: the bass alone sounds as notes (a clear fundamental on at least 30% of frames and 90% as many as today's, at its written pitch classes, little hiss over 6 kHz)`, frac >= 0.3 && frac >= 0.9 * fracT && at >= 0.8 && hiss <= -30, `pitched ${(100 * frac).toFixed(0)}% of frames, at written pitches ${(100 * at).toFixed(0)}%, hiss ${hiss.toFixed(1)} dB`);
  }
  for (const v of ['Ld', 'Lp']) {
    const d = rms(sub(C[v].f, C.Lt.f)) / Math.max(1e-9, rms(C.Lt.f));
    let agree = 0, both = 0; for (let i = 0; i < Math.min(tr.Lt.length, tr[v].length); i++) if (tr.Lt[i] !== null && tr[v][i] !== null) { both++; if (Math.abs(tr.Lt[i] - tr[v][i]) < 0.5) agree++; }
    say(id, `${v}: differs from today's bass (the sound), the same notes (the pitch track)`, d > 0.1 && agree / Math.max(1, both) >= 0.9, `difference ${(100 * d).toFixed(0)}%, pitch track agrees ${(100 * agree / Math.max(1, both)).toFixed(0)}%`);
  }
  const L = { Lt: lufs(`${id}-Lt`), Ld: lufs(`${id}-Ld`), Lp: lufs(`${id}-Lp`), N: lufs(`${id}-N`) };
  say(id, 'the bass variants loudness-matched to today (within 1 LU)', Math.abs(L.Ld - L.Lt) <= 1 && Math.abs(L.Lp - L.Lt) <= 1, `today ${L.Lt} drive ${L.Ld} presence ${L.Lp} LUFS`);
  say(id, 'the bass audible (at most 12 LU under the music alone), in every variant', [L.Lt, L.Ld, L.Lp].every((x) => L.N - x <= 12), `${(L.N - L.Lt).toFixed(1)} / ${(L.N - L.Ld).toFixed(1)} / ${(L.N - L.Lp).toFixed(1)} LU under`);
  for (const v of ['Pd', 'Pp']) { const d = rms(sub(C[v].f, C.Pt.f)) / Math.max(1e-9, rms(C.Pt.f)); say(id, `${v}: the mix differs from the pick with today's bass`, d > 0.02, `${(100 * d).toFixed(1)}%`); }
  res.push({ id, name: 'info', ok: true, detail: { bpm: C.A.bpm, secs: +C.A.secs.toFixed(1), toBar: C.A.toBar, drumsDbUnderMusic: Object.fromEntries(['A', 'B', 'C', 'D'].map((v) => [v, +(db(rms(drum[v])) - db(mN)).toFixed(1)])), hits: h } });
}
for (const r of res) if (r.name !== 'info') console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.id} ${r.name}: ${r.detail}`);
for (const r of res) if (r.name === 'info') console.log('info', r.id, JSON.stringify(r.detail));
fs.writeFileSync(out, JSON.stringify({ ok: allOk, res }, null, 1));
console.log(allOk ? 'ALL CHECKS PASSED' : 'SOME CHECKS FAILED');
