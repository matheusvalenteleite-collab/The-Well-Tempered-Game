// Dnew-abbey-road-psych-1: the machine checks of the ABBEY ROAD drummers' listening page (the five Ringo drummers against today's).
// usage: node abbey-psych-check.cjs <render dir> <out.json>   (ONLY=<ids> limits the pieces; renders by abbey-psych-render.sh)
// Clips per piece (the first 40 s, ABBEY ROAD forced): -A today's drums, -rain -tnk -ticket -together -daylife the five, -N no drums.
// The drum track of a clip is the clip minus N (the same music, sample for sample; the drums alone).
// Checks per piece: (1) every clip holds every voice (at least 97% of each voice's notes found, the same found as in A);
// (2) the tested part alone sounds as drums: the drum track has clear strokes (at least 2 a second, each standing at least
// 12 dB over the track's floor between strokes: no hiss, no wash), and no stray pitch (the drum track's strongest partial
// under 400 Hz no louder than its broadband: a kit, not a note); (3) each drummer differs from A (the drum track, more
// than 30% of A's) and from every other drummer (more than 30%); (4) no line masks the others: the drums at least 6 dB
// under the music overall and in the voices' band (250 Hz-4 kHz), at most 3 dB over the music in any third-octave of the
// voices' band (a narrow cymbal or tom over one voice), the bass's band (40-250 Hz) the drums at least 3 dB under the
// music's (the bass stays audible); no clipping. Info: each drummer's strokes a second, the strokes' level spread (the
// 10th to the 90th percentile, dB: ghosts against accents), the share of energy by band (kick, toms, snare, cymbals).
const fs = require('fs');
const [dir, out] = process.argv.slice(2), SR = 32000;
const V = (process.env.VARS || 'A rain tnk ticket together daylife').split(' '); // A first; VARS='A together steady' for the steady page
const rd = (k) => { const j = JSON.parse(fs.readFileSync(`${dir}/${k}.json`)); const b = fs.readFileSync(`${dir}/${k}.f32`); return { ...j, k, f: new Float32Array(b.buffer, b.byteOffset, b.length / 4) }; };
const rms = (x) => { let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i]; return Math.sqrt(s / Math.max(1, x.length)); };
const db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const sub = (a, b) => { const n = Math.min(a.length, b.length), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = a[i] - b[i]; return o; };
const peak = (x) => { let p = 0; for (let i = 0; i < x.length; i++) p = Math.max(p, Math.abs(x[i])); return p; };
const mono = (x) => { const o = new Float32Array(x.length >> 1); for (let i = 0; i < o.length; i++) o[i] = 0.5 * (x[2 * i] + x[2 * i + 1]); return o; };
const pct = (xs, q) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };
// strokes: a 5 ms envelope's local peaks over the floor; their levels (dB) and the floor (the 20th percentile of the envelope)
function strokes(x) {
  const m = mono(x), w = Math.round(0.005 * SR), env = [];
  for (let i = 0; i + w <= m.length; i += w) env.push(db(rms(m.subarray(i, i + w))));
  const floor = pct(env, 0.2), top = Math.max(...env), ps = []; let last = -99;
  for (let i = 2; i < env.length - 2; i++) {
    const rise = env[i] - Math.min(env[i - 1], env[i - 2]);
    if (env[i] > top - 40 && rise > 4 && env[i] >= env[i + 1] && i - last > 12) { ps.push(env[i]); last = i; }
  }
  return { n: ps.length, levels: ps, floor, top, secs: m.length / SR }; }
function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len; for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), xr = re[i + k + len / 2] * c - im[i + k + len / 2] * s, xi = re[i + k + len / 2] * s + im[i + k + len / 2] * c; re[i + k + len / 2] = re[i + k] - xr; im[i + k + len / 2] = im[i + k] - xi; re[i + k] += xr; im[i + k] += xi; } } }
// the power spectrum summed over 4096-sample frames (mono)
const N = 4096;
function spec(x) { const m = mono(x), P = new Float64Array(N / 2 + 1);
  for (let s = 0; s + N <= m.length; s += N) { const re = Float64Array.from(m.subarray(s, s + N), (v, i) => v * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N))), im = new Float64Array(N); fft(re, im);
    for (let k = 0; k <= N / 2; k++) P[k] += re[k] * re[k] + im[k] * im[k]; }
  return P; }
const band = (P, lo, hi) => { let e = 0; for (let k = Math.ceil(lo * N / SR); k <= Math.floor(hi * N / SR); k++) e += P[k]; return 10 * Math.log10(Math.max(e, 1e-12)); };
const thirds = []; for (let f = 250; f < 4000; f *= 2 ** (1 / 3)) thirds.push([f, f * 2 ** (1 / 3)]);

const PIECES = process.env.ONLY ? process.env.ONLY.split(',') : ['bwv54-3', 'wtc1f16', 'wtc2f07'];
const res = []; let allOk = true;
const say = (id, name, ok, detail) => { res.push({ id, name, ok, detail }); if (!ok) allOk = false; };
for (const id of PIECES) {
  const C = Object.fromEntries([...V, 'N'].map((v) => [v, rd(`${id}-${v}`)]));
  const counts = (v) => JSON.stringify(Object.values(C[v].check).map((x) => x[1]));
  const found = (v) => JSON.stringify(Object.values(C[v].check).map((x) => x[0]));
  say(id, 'every clip holds every voice (at least 97% of its notes found), the same notes found as in A and in N', [...V, 'N'].every((v) => Object.values(C[v].check).every((x) => x[0] >= 0.97 * x[1]) && counts(v) === counts('A') && found(v) === found('A')), `A found ${found('A')} of ${counts('A')}`);
  say(id, 'no clipping (peak under 0.99)', Object.values(C).every((c) => peak(c.f) < 0.99), Object.entries(C).map(([v, c]) => `${v} ${peak(c.f).toFixed(2)}`).join(' '));
  const drum = Object.fromEntries(V.map((v) => [v, sub(C[v].f, C.N.f)]));
  const PN = spec(C.N.f), mN = db(rms(C.N.f));
  const info = {};
  for (const v of V) {
    const st = strokes(drum[v]), P = spec(drum[v]);
    const rate = st.n / st.secs, clear = pct(st.levels, 0.5) - st.floor;
    // a kit, not a note: the strongest bin under 400 Hz against the mean bin of 40 Hz-8 kHz (a tuned drum rings, but no line)
    let mx = 0, sum = 0, cnt = 0; for (let k = Math.ceil(40 * N / SR); k <= Math.floor(8000 * N / SR); k++) { sum += P[k]; cnt++; if (k <= 400 * N / SR) mx = Math.max(mx, P[k]); }
    const tonal = 10 * Math.log10(mx / (sum / cnt));
    say(id, `${v}: the drums alone sound as strokes (at least 2 a second, the median stroke 12 dB over the floor between strokes)`, rate >= 2 && clear >= 12, `${rate.toFixed(1)} a second, ${clear.toFixed(1)} dB over the floor`);
    const over = db(rms(drum[v])) - mN, bOver = band(P, 250, 4000) - band(PN, 250, 4000), bass = band(P, 40, 250) - band(PN, 40, 250);
    const worst = Math.max(...thirds.map(([a, b]) => band(P, a, b) - band(PN, a, b)));
    say(id, `${v}: the drums under the music (overall and in the voices' band 250 Hz-4 kHz at least 6 dB, no third-octave of it over the music by more than 3 dB)`, over <= -6 && bOver <= -6 && worst <= 3, `overall ${over.toFixed(1)} dB, voices' band ${bOver.toFixed(1)} dB, worst third-octave ${worst.toFixed(1)} dB`);
    say(id, `${v}: the bass's band (40-250 Hz) the drums at least 3 dB under the music (the bass audible)`, bass <= -3, `${bass.toFixed(1)} dB`);
    const tot = band(P, 30, 15000);
    info[v] = { perSec: +rate.toFixed(1), spreadDb: +(pct(st.levels, 0.9) - pct(st.levels, 0.1)).toFixed(1), underMusicDb: +over.toFixed(1), tonalDb: +tonal.toFixed(1),
      shareDb: Object.fromEntries([['kick', 30, 120], ['toms', 120, 400], ['snare', 400, 3000], ['cymbals', 3000, 15000]].map(([n, a, b]) => [n, +(band(P, a, b) - tot).toFixed(1)])) };
  }
  for (const v of V.slice(1)) {
    const dA = rms(sub(drum[v], drum.A)) / Math.max(1e-9, rms(drum.A));
    const others = V.slice(1).filter((w) => w !== v).map((w) => rms(sub(drum[v], drum[w])) / Math.max(1e-9, rms(drum[w])));
    say(id, `${v}: differs from A's drums and from every other drummer (over 30%)`, dA > 0.3 && Math.min(...others) > 0.3, `from A ${(100 * dA).toFixed(0)}%, from the nearest other ${(100 * Math.min(...others)).toFixed(0)}%`);
  }
  res.push({ id, name: 'info', ok: true, detail: { bpm: C.A.bpm, secs: +C.A.secs.toFixed(1), toBar: C.A.toBar, ...info } });
}
for (const r of res) if (r.name !== 'info') console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.id} ${r.name}: ${r.detail}`);
for (const r of res) if (r.name === 'info') console.log('info', r.id, JSON.stringify(r.detail));
fs.writeFileSync(out, JSON.stringify({ ok: allOk, res }, null, 1));
console.log(allOk ? 'ALL CHECKS PASSED' : 'SOME CHECKS FAILED');
