// Dnew-synthpop-bands-1: NEW WAVE, SYNTH POP and DARKWAVE machine check (copied from minimal-check, D1979).
// Lead designer, four new sounds listening page: machine checks. usage: node four-sounds-check.cjs <raw dir (four-sounds-render.cjs)> <out.json>
// Per clip (piece x sound): (1) the notes: the game's own check (every written note found, per voice) and the same written counts as A;
// (2) each voice alone: pitch tracking (Goertzel, written MIDI or its octave within the top 3 of 40..96, not the wrong octave: fundamental octave exact) for >=80% of notes, not silent, little hiss;
// (3) differs from A (relative rms difference > 0.1, spectral-centroid or band-energy shift); (4) masking: each voice's audibility in the mix = its solo
// energy in the mix windows is not buried: per-voice level (solo rms) within 12 dB of the loudest voice; mix peak < 0.99; and the 303's distortion: crest factor
// and THD proxy (energy outside harmonics of written pitch) per solo; (5) drums (mix minus the kit-off render) rms below the quietest voice's solo rms.
const fs = require('fs');
const [dir, out] = process.argv.slice(2), SR = 32000;
const PIECES = [['wtc1f02', 'berlinSchool', 1, 9], ['wtc1p02', 'berlinSchool', 1, 9], ['bwv816-4', 'harpsichordSampled', 1, 9], ['wtc1f01', 'pianoSampled', 1, 9], ['wtc1f04', 'stringConsort', 94, 101]], NEW = (process.env.NEW || 'newWave,synthPop,darkWave').split(',');
if (process.env.ONLY) PIECES.splice(0, PIECES.length, ...PIECES.filter((p) => process.env.ONLY.split(',').includes(p[0])));
const rd = (k) => { const p = `${dir}/${k}`; if (!fs.existsSync(p + '.json')) return null; const j = JSON.parse(fs.readFileSync(p + '.json')); const b = fs.readFileSync(p + '.f32'); const f = new Float32Array(b.buffer, b.byteOffset, b.length / 4); const m = new Float32Array(f.length / 2); for (let i = 0; i < m.length; i++) m[i] = (f[2 * i] + f[2 * i + 1]) / 2; return { ...j, f, m }; };
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const gz = (x, i0, n, f) => { const w = 2 * Math.PI * f / SR, c = 2 * Math.cos(w); let a = 0, b = 0; for (let i = 0; i < n; i++) { const v = x[i0 + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1))); const t = v + c * a - b; b = a; a = t; } return a * a + b * b - c * a * b; };
const rms = (x, i0 = 0, n = x.length) => { let s = 0; for (let i = 0; i < n; i++) s += x[i0 + i] ** 2; return Math.sqrt(s / n); };
const db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const peak = (x) => { let p = 0; for (let i = 0; i < x.length; i++) p = Math.max(p, Math.abs(x[i])); return p; };
const res = []; let allOk = true;
const say = (piece, sound, voice, name, ok, detail) => { res.push({ piece, sound, voice, name, ok, detail }); if (!ok) allOk = false; };
// band-energy profile (8 bands, log) of the mono mix, for "differs from A"
const profile = (x) => { const N = 2048, ed = [150, 300, 600, 1200, 2400, 4800, 9600, 16000], P = new Float64Array(8); for (let i0 = 0; i0 + N <= x.length; i0 += N * 4) for (let b = 1; b < N / 2; b += 2) { const f = b * SR / N; const k = ed.findIndex((e) => f < e); if (k >= 0) P[k] += gz(x, i0, N, f); } const t = P.reduce((a, b) => a + b, 0); return P.map((v) => v / t); };
const centroid = (x) => { const N = 2048; let s = 0, t = 0; for (let i0 = 0; i0 + N <= x.length; i0 += N * 4) for (let b = 1; b < N / 2; b += 2) { const f = b * SR / N, p = gz(x, i0, N, f); s += f * p; t += p; } return s / t; };
const sub = (a, b) => { const n = Math.min(a.length, b.length), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = a[i] - b[i]; return o; };
const info = {};
for (const [piece, def, fb, tb] of PIECES) {
  const A = rd(`${def}--${piece}`); let nA = null, foundA = null;
  for (const [sound, label] of [[def, 'A'], ...NEW.map((s) => [s, s])]) {
    const key = `${sound}--${piece}`, M = rd(key), ND = rd(key + '-nd');
    if (!M || !ND) { say(piece, label, '-', 'clip rendered', false, 'missing render'); continue; }
    const nv = Object.keys(M.check).length;
    // (1) notes
    const counts = Object.values(M.check).map((v) => v[1]), found = Object.values(M.check).every((v) => v[0] === v[1]);
    if (label === 'A') { nA = counts; foundA = Object.values(M.check).map((v) => v[0]); }
    say(piece, label, 'all', '1 notes: the game\'s own found-count per voice equals A\'s (a note the game itself misses in A is not a sound fault), written counts equal A, >20 notes', JSON.stringify(Object.values(M.check).map((v) => v[0])) === JSON.stringify(foundA) && JSON.stringify(counts) === JSON.stringify(nA) && counts.reduce((a, b) => a + b, 0) > 20, `voices ${counts} (A ${nA}); found ${JSON.stringify(M.check)}`);
    // (2) each voice alone
    const solo = [];
    for (let v = 0; v < nv; v++) {
      const S = rd(`${key}-s${v}`); if (!S) { say(piece, label, v, '2 solo rendered', false, 'missing'); continue; }
      const sc = M.score[v], x = S.m; let ok = 0, tot = 0, octBad = 0, silent = 0; const bad = [];
      for (const [on, end, midi] of sc) {
        const s0 = on + 0.02, n = Math.min(Math.round(Math.min(end - on - 0.03, 0.2) * SR), 6400); if (n < 0.04 * SR) continue; const i0 = Math.round(s0 * SR); if (i0 + n > x.length) continue;
        tot++; const lv = db(rms(x, i0, n)); if (lv < -60) { silent++; bad.push(`${midi}@${on.toFixed(1)} silent`); continue; }
        const pw = []; for (let m = 36; m <= 100; m++) pw.push([m, gz(x, i0, n, hz(m))]); pw.sort((a, b) => b[1] - a[1]);
        const rank = pw.findIndex((p) => p[0] === midi), top = pw[0][0];
        // pass: the written pitch is among the top 3 (spectral peaks incl. harmonics may lead, as keys-ab-check lets +-12 pass; here exact pitch class and the written octave required in the top 3)
        const hit = rank >= 0 && rank <= 2; if (hit) ok++; else { bad.push(`${midi}@${on.toFixed(1)} rank${rank} top${top}`); if (top % 12 === midi % 12) octBad++; }
      }
      // hiss: energy above 6 kHz share; THD proxy: share of energy not within 4% of a harmonic of the written note, over sustained windows
      let hf = 0, tot2 = 0; const N = 2048; for (let i0 = 0; i0 + N <= x.length; i0 += N * 4) for (let b = 1; b < N / 2; b += 8) { const p = gz(x, i0, N, b * SR / N); tot2 += p; if (b * SR / N > 6000) hf += p; }
      let nh = 0, nt = 0; for (const [on, end, midi] of sc) { const i0 = Math.round((on + 0.05) * SR), n = 4096; if (end - on < 0.18 || i0 + n > x.length) continue; const f0 = hz(midi); let tp = 0, hp = 0; for (let f = 100; f < 7000; f += 25) { const p = gz(x, i0, n, f), h = f / f0, near = Math.abs(h - Math.round(h)) * f0 < 0.06 * f0 && Math.round(h) >= 1; tp += p; if (near) hp += p; } nh += tp - hp; nt += tp; }
      const nonHarm = nt ? nh / nt : 0, pk = peak(x), cr = pk / Math.max(1e-9, rms(x));
      solo.push({ v, rms: rms(x), db: db(rms(x)), nonHarm });
      say(piece, label, v, '2 plays as notes alone: written pitch in top 3 for >=80% of notes, none silent', tot > 8 && ok / tot >= 0.8 && silent === 0, `${ok}/${tot} (${(100 * ok / Math.max(1, tot)).toFixed(0)}%), silent ${silent}, same-class-wrong-octave ${octBad}${bad.length ? '; e.g. ' + bad.slice(0, 5).join(', ') : ''}`);
      say(piece, label, v, '2b little hiss (>6 kHz under 5%), no clipping', hf / tot2 < 0.05 && pk < 0.99, `hf ${(100 * hf / tot2).toFixed(2)}% peak ${pk.toFixed(2)}`);
      say(piece, label, v, '4a not distorted into noise: energy off the harmonics of the written pitch under 60%', nonHarm < 0.6, `off-harmonic ${(100 * nonHarm).toFixed(0)}%, crest ${cr.toFixed(1)}`);
    }
    // (3) differs from A
    if (label !== 'A') {
      const n = Math.min(A.m.length, M.m.length), d = rms(sub(A.m, M.m)) / rms(A.m), pa = profile(A.m), pm = profile(M.m); const l1 = pa.reduce((s, v, i) => s + Math.abs(v - pm[i]), 0);
      say(piece, label, 'all', '3 differs from A (relative waveform difference >0.5 and band-profile shift >0.05)', d > 0.5 && l1 > 0.05, `diff ${d.toFixed(2)}, band L1 ${l1.toFixed(2)}, centroid A ${centroid(A.m).toFixed(0)} this ${centroid(M.m).toFixed(0)} Hz`);
    }
    // (4) masking: per-voice audibility and spread; mix peak
    if (solo.length) {
      const lv = solo.map((s) => s.db), mx = Math.max(...lv), mn = Math.min(...lv);
      say(piece, label, 'all', '4b no line masks the others: voice levels (solo) within 12 dB of each other, mix peak <0.99', mx - mn <= 12 && peak(M.f) < 0.99, `solo dB ${lv.map((v) => v.toFixed(1))}; spread ${(mx - mn).toFixed(1)} dB; mix peak ${peak(M.f).toFixed(2)}`);
      // (5) drums under the band: drum stem = mix - kit-off mix, vs quietest voice's solo level (kit-off, same gains)
      const dn = Math.min(M.m.length, ND.m.length), stem = sub(M.m, ND.m), dr = rms(stem), mixND = rms(ND.m);
      say(piece, label, 'all', '5 drums under the band: drum stem quieter than the quietest voice (solo)', dr < Math.pow(10, mn / 20), `drum stem ${db(dr).toFixed(1)} dB, quietest voice ${mn.toFixed(1)} dB, music alone ${db(mixND).toFixed(1)} dB; drum hits present: ${db(dr) > -70}`);
    }
  }
}
for (const r of res) console.log(r.ok ? 'PASS' : 'FAIL', r.piece, r.sound, r.voice, r.name, '|', r.detail);
console.log(allOk ? 'ALL PASS' : 'SOME FAIL', res.filter((r) => !r.ok).length, 'fail of', res.length);
fs.writeFileSync(out, JSON.stringify({ allOk, res }, null, 1));
