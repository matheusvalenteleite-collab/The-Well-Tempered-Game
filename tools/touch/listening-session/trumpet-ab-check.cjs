// Dnew-brandenburg2-trumpet-3: the machine checks of the Brandenburg 2 trumpet octave page (sessions cannot hear).
// usage: node trumpet-ab-check.cjs <render dir> <out.json>
// Renders (render.cjs with SCORE=1, bwv1047-1 bars 1-14, SUPER 16): tr-A-band / tr-B-band (the whole band; A = the trumpet an octave low as the import first had it, F3-G5;
// B = F4-G6), tr-A-alone / tr-B-alone (MUTE=1..8: the trumpet by itself). Checks: (1) each clip holds the part it tests (the trumpet's notes the same in A and B, B's pitches
// exactly 12 semitones over A's, every line of the band there), (2) no clipping, (3) B differs from A (the trumpet alone differs; the band without the trumpet, band minus
// alone, is the same in A and B), (4) the trumpet alone is a clear tone at the written pitch (each long note: the strongest partial on the written pitch's harmonic series,
// most of the energy on the harmonic comb: no hiss), (5) the trumpet does not mask the band (at most 3 dB over the rest of the band in A and B, B within 3 dB of A).
const fs = require('fs');
const [dir, out] = process.argv.slice(2), SR = 32000;
const rd = (k) => { const j = JSON.parse(fs.readFileSync(`${dir}/${k}/bwv1047-1.json`)); const b = fs.readFileSync(`${dir}/${k}/bwv1047-1.f32`); return { ...j, f: new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)) }; };
const rms = (x) => { let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i]; return Math.sqrt(s / Math.max(1, x.length)); };
const db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const peak = (x) => { let p = 0; for (let i = 0; i < x.length; i++) p = Math.max(p, Math.abs(x[i])); return p; };
const sub = (a, b) => { const n = Math.min(a.length, b.length), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = a[i] - b[i]; return o; };
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const res = []; let allOk = true;
const say = (name, ok, detail) => { res.push({ name, ok, detail }); if (!ok) allOk = false; };
// a Hann-windowed single-frequency magnitude over a mono window
const mag = (x, f) => { let re = 0, im = 0; const n = x.length, k = 2 * Math.PI * f / SR; for (let i = 0; i < n; i++) { const w = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / n); re += x[i] * w * Math.cos(k * i); im -= x[i] * w * Math.sin(k * i); } return 2 * Math.hypot(re, im) / n; };
const A = rd('tr-A-alone'), B = rd('tr-B-alone'), Ab = rd('tr-A-band'), Bb = rd('tr-B-band');
const nA = Object.values(A.check).map((v) => v[1]), nB = Object.values(B.check).map((v) => v[1]);
const tA0 = (A.score && A.score[0]) || [], tB0 = (B.score && B.score[0]) || [];
say('the trumpet holds its notes in A and B alone (same count, at least 20)', tA0.length === tB0.length && tA0.length >= 20, `A ${tA0.length} B ${tB0.length} notes`);
const cA = Object.values(Ab.check).map((v) => v[1]), cB = Object.values(Bb.check).map((v) => v[1]);
say('the band clips hold every line, the same notes in A and B, and all nine lines of the score', JSON.stringify(cA) === JSON.stringify(cB) && cA.length >= 9 && cA.reduce((x, y) => x + y, 0) > 100, `A ${cA} B ${cB}`);
say('every note found where the game puts it (right = all), band A and B', Object.values(Ab.check).every((v) => v[0] === v[1]) && Object.values(Bb.check).every((v) => v[0] === v[1]), '');
say('no clipping (peak under 0.99)', [A, B, Ab, Bb].every((c) => peak(c.f) < 0.99), [A, B, Ab, Bb].map((c) => peak(c.f).toFixed(2)).join(' '));
const dAB = sub(A.f, B.f);
say('B differs from A (the trumpet alone differs by at least 10% of its level)', rms(dAB) / rms(A.f) > 0.1, `difference ${(100 * rms(dAB) / rms(A.f)).toFixed(0)}% of A`);
const restA = sub(Ab.f, A.f), restB = sub(Bb.f, B.f);
const rd2 = rms(sub(restA, restB)) / Math.max(1e-9, rms(restA));
say('the band without the trumpet is the same in A and B (to -35 dB)', rd2 < 0.018, `difference ${db(rd2).toFixed(0)} dB`);
const tA = db(rms(A.f)) - db(rms(restA)), tB = db(rms(B.f)) - db(rms(restB));
say('the trumpet does not mask the band (at most 3 dB over the rest of the band), A and B', tA <= 3 && tB <= 3, `trumpet over band: A ${tA.toFixed(1)} dB, B ${tB.toFixed(1)} dB`);
say("B's trumpet level within 3 dB of A's", Math.abs(db(rms(B.f)) - db(rms(A.f))) <= 3, `${(db(rms(B.f)) - db(rms(A.f))).toFixed(1)} dB`);
// clear tone at the written pitch (the harp-check's rule, D-numbers of the listening pages): for every trumpet note of 0.35 s or more, in the trumpet-alone clip,
// 0.12 s to 0.06 s before its end: (a) PITCHED = the written fundamental (within 40 cents) or its octave is within 15 dB of the strongest peak of the spectrum;
// at least 80% of the notes must be pitched; (b) NOISE = the median spectral flatness (geometric over arithmetic mean of the power spectrum, 100 Hz-8 kHz) at most 0.2.
const fft = (re, im) => { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) { const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const a = i + k, b = i + k + len / 2, tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr; re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti; const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } } } };
const spectrum = (w) => { const N = 16384, re = new Float64Array(N), im = new Float64Array(N); const n = Math.min(w.length, N); for (let i = 0; i < n; i++) re[i] = w[i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / n)); fft(re, im); const p = new Float64Array(N / 2); for (let i = 0; i < N / 2; i++) p[i] = re[i] * re[i] + im[i] * im[i] + 1e-18; return { p, df: SR / N }; };
const tone = (r, lab, lo, hi) => {
  const sc = (r.score && r.score[0]) || []; let n = 0, pitched = 0; const flats = [], missed = [];
  const mono = new Float32Array(r.f.length / 2); for (let i = 0; i < mono.length; i++) mono[i] = 0.5 * (r.f[2 * i] + r.f[2 * i + 1]);
  for (const [t0, t1, m] of sc) {
    if (t1 - t0 < 0.35) continue;
    const a = Math.round((t0 + 0.12) * SR), b = Math.round((t1 - 0.06) * SR), w = mono.subarray(a, b);
    if (w.length < 2000) continue; n++;
    const { p, df } = spectrum(w), f0 = hz(m);
    const at = (f) => { let mx = 0; for (let k = Math.floor(f * 2 ** (-40 / 1200) / df); k <= Math.ceil(f * 2 ** (40 / 1200) / df); k++) mx = Math.max(mx, p[k] || 0); return mx; };
    let top = 0; for (let k = 3; k < p.length; k++) top = Math.max(top, p[k]);
    const ok = Math.max(at(f0), at(2 * f0)) >= top * 10 ** (-15 / 10);
    if (ok) pitched++; else missed.push(`${m}@${t0.toFixed(1)}s`);
    const k0 = Math.round(100 / df), k1 = Math.round(8000 / df); let lg = 0, sm = 0; for (let k = k0; k < k1; k++) { lg += Math.log(p[k]); sm += p[k]; } flats.push(Math.exp(lg / (k1 - k0)) / (sm / (k1 - k0)));
  }
  flats.sort((x, y) => x - y); const med = flats[Math.floor(flats.length / 2)];
  say(`${lab}: a clear fundamental at the written pitches (${n} long notes; the written pitch or its octave within 15 dB of the strongest peak, in at least 80%)`, n >= 8 && pitched / n >= 0.8, `${pitched}/${n} pitched${missed.length ? ', not: ' + missed.slice(0, 6).join(' ') : ''}`);
  say(`${lab}: little noise (median spectral flatness at most 0.2)`, med <= 0.2, `median flatness ${med.toFixed(3)}`);
  const ps = sc.map((x) => x[2]);
  say(`${lab}: the written range is ${lo}-${hi}`, ps.length > 0 && Math.min(...ps) >= lo && Math.max(...ps) <= hi, `lowest ${Math.min(...ps)}, highest ${Math.max(...ps)} of ${ps.length} notes`);
};
tone(A, 'A (octave low, as imported)', 53, 79); tone(B, 'B (octave up, the clarino)', 65, 91);
say('B is exactly A up an octave (same notes and times, every pitch +12)', tA0.length === tB0.length && tA0.length > 20 && tA0.every((x, i) => Math.abs(x[0] - tB0[i][0]) < 1e-6 && tB0[i][2] - x[2] === 12), `${tA0.length} notes in A, ${tB0.length} in B`);
for (const r of res) console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.name}: ${r.detail}`);
fs.writeFileSync(out, JSON.stringify({ ok: allOk, res }, null, 1));
console.log(allOk ? 'ALL CHECKS PASSED' : 'SOME CHECKS FAILED');
