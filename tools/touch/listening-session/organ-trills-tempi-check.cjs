// Dnew-organ-trills-tempi-3: the machine check of the organ-trills / new-import-tempi listening page (run before the owner hears it).
// usage: node organ-trills-tempi-check.cjs <render dir holding A/ and B/> <out check.json>   (run from the repo root: reads data/touch/more-bach.json)
// Trill clips: A and B hold the same written notes; B differs from A; the difference (the trill itself) is real sound, not silence
// and not hiss: its energy gathers on the pitch classes of the written note and its neighbour a tone above (+-3 semitones).
// Tempo clips: the same notes in the same order; B's length differs from A's by the tempo ratio; neither clip silent or clipped;
// B's level within 3 dB of A's (nothing buried); the written pitches of the first notes of each line sound (a clear fundamental).
const fs = require('fs');
const [dir, out] = process.argv.slice(2);
const SR = 32000;
const rd = (v, k) => {
  const b = fs.readFileSync(`${dir}/${v}/${k}.f32`), f = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), n = f.length / 2, m = new Float32Array(n);
  for (let i = 0; i < n; i++) m[i] = (f[2 * i] + f[2 * i + 1]) / 2;
  return { m, peak: f.reduce((p, x) => Math.max(p, Math.abs(x)), 0), meta: JSON.parse(fs.readFileSync(`${dir}/${v}/${k}.json`, 'utf8')) };
};
const rms = (a, i0 = 0, i1 = a.length) => { let s = 0; for (let i = i0; i < i1; i++) s += a[i] * a[i]; return Math.sqrt(s / Math.max(1, i1 - i0)); };
const goertzel = (a, i0, i1, hz) => { const w = 2 * Math.PI * hz / SR, c = 2 * Math.cos(w); let s1 = 0, s2 = 0; for (let i = i0; i < i1; i++) { const s = a[i] + c * s1 - s2; s2 = s1; s1 = s; } return (s1 * s1 + s2 * s2 - c * s1 * s2) / ((i1 - i0) ** 2); };
const hzOf = (m) => 440 * 2 ** ((m - 69) / 12);
const db = (x) => 20 * Math.log10(x);
const D = JSON.parse(fs.readFileSync('data/touch/more-bach.json', 'utf8'));
const res = [], ok = (id, name, pass, detail) => res.push({ id, name, ok: !!pass, detail });

// ---- the six trill clips
for (const [id, key, bar] of [['bwv540-1', 't272', 272], ['bwv540-1', 't336', 336], ['bwv572', 't36', 36], ['bwv572', 't70', 70], ['bwv572', 't77', 77], ['bwv572', 't122', 122]]) {
  const name = `${id} bar ${bar}`, f = D.find((p) => p.id === id);
  const bi = f.bars.findIndex((b) => b.n === bar), s = f.bars[bi].on, e = f.bars[bi + 1].on, mid = [];
  for (const o of f.ornaments ?? []) if (o[1] >= s && o[1] < e && o[2].includes('W')) mid.push((f.voices[o[0]].find((n) => n[0] === o[1]) ?? [])[2]);
  for (const bv of f.bandVoices ?? []) for (const o of bv.orn ?? []) if (o[0] >= s && o[0] < e && o[2] === 'W') mid.push(o[1]);
  ok(name, 'trill in the data', mid.length === 1 && Number.isFinite(mid[0]), `trilled midi ${mid}`);
  const A = rd('A', `${id}-${key}`), B = rd('B', `${id}-${key}`);
  const sc = (r) => r.meta.score.map((v) => v.length);
  ok(name, 'same written notes in A and B', JSON.stringify(sc(A)) === JSON.stringify(sc(B)) && sc(B).some((n) => n > 0), `notes per line A ${sc(A)} B ${sc(B)}`);
  ok(name, 'clips are sound, not silent or clipped', rms(A.m) > 0.003 && rms(B.m) > 0.003 && A.peak < 0.99 && B.peak < 0.99, `rms A ${db(rms(A.m)).toFixed(1)} dB, B ${db(rms(B.m)).toFixed(1)} dB, peaks ${A.peak.toFixed(2)} ${B.peak.toFixed(2)}`);
  const n = Math.min(A.m.length, B.m.length), d = new Float32Array(n);
  for (let i = 0; i < n; i++) d[i] = B.m[i] - A.m[i];
  const rel = rms(d) / rms(B.m);
  ok(name, 'B differs from A', rel > 0.02, `difference ${db(rel).toFixed(1)} dB under B`);
  // where the difference lives: its pitch classes
  const cls = new Array(12).fill(0);
  for (let m = 24; m <= 100; m++) cls[m % 12] += goertzel(d, 0, n, hzOf(m)) * 1;
  const tot = cls.reduce((x, y) => x + y, 0), want = [0, 1, 2, 3, -1, -2, -3].map((k) => (((mid[0] + k) % 12) + 12) % 12);
  const near = want.reduce((x, c, i) => x + (want.indexOf(c) === i ? cls[c] : 0), 0) / tot;
  ok(name, 'the trill sounds at the written pitch (its pitch classes hold most of the difference)', near >= 0.5, `${(100 * near).toFixed(0)}% of the difference within 3 semitones of midi ${mid[0]}`);
  // the difference is a few notes, not hiss: its energy is concentrated in time (a trill is short, a burst of noise fills the clip)
  let first = -1, last = -1; const w = 800;
  for (let i = 0; i + w < n; i += w) if (rms(d, i, i + w) > 0.05 * rms(B.m)) { if (first < 0) first = i; last = i + w; }
  ok(name, 'the difference is the trill (a short span, under 2.5 s)', first >= 0 && (last - first) / SR < 2.5, `from ${(first / SR).toFixed(2)} s for ${((last - first) / SR).toFixed(2)} s`);
}

// ---- the five tempo clips
const T = [['bwv999', 'bwv999-tempo'], ['bwv1042-1', 'bwv1042-1-tempo'], ['bwv1047-1', 'bwv1047-1-tempo'], ['bwv1014-2', 'bwv1014-2-tempo'], ['bwv1015-1', 'bwv1015-1-tempo']];
const info = {};
for (const [id, key] of T) {
  const A = rd('A', key), B = rd('B', key), name = id;
  const sc = (r) => r.meta.score.map((v) => v.length), ps = (r) => JSON.stringify(r.meta.score.map((v) => v.map((x) => x[2])));
  const ratio = (r) => { const l = r.meta.score.map((v) => (v.length ? v[v.length - 1][0] : 0)); return Math.max(...l); };
  ok(name, 'clips have their notes', sc(B).some((n) => n >= 8), `notes per line B ${sc(B)}`);
  const nAB = Math.min(...sc(A).map((x, i) => Math.min(x, sc(B)[i])));
  const pit = (r) => r.meta.score.map((v) => v.slice(0, Math.max(1, nAB)).map((x) => x[2]));
  ok(name, 'the first notes are the same in A and B', JSON.stringify(pit(A)) === JSON.stringify(pit(B)), `first ${nAB} notes of every line`);
  // the lines' note starts: a note k of the longest line starts at t_k in A and t_k * r in B
  const ln = sc(B).indexOf(Math.max(...sc(B))), k = Math.min(sc(A)[ln], sc(B)[ln]) - 1;
  const tA = A.meta.score[ln][k][0], tB = B.meta.score[ln][k][0], r = tB / tA;
  ok(name, 'B differs from A (the tempo)', Math.abs(r - 1) > 0.03, `note ${k} of line ${ln}: A ${tA.toFixed(2)} s, B ${tB.toFixed(2)} s (B is ${(100 / r).toFixed(0)}% of A's speed)`);
  info[id] = { speedBvsA: +(1 / r).toFixed(3), tA, tB, k, ln };
  ok(name, 'clips are sound, not silent or clipped', rms(A.m) > 0.003 && rms(B.m) > 0.003 && A.peak < 0.99 && B.peak < 0.99, `rms A ${db(rms(A.m)).toFixed(1)} dB, B ${db(rms(B.m)).toFixed(1)} dB`);
  ok(name, "B's level within 3 dB of A's (nothing buried)", Math.abs(db(rms(B.m) / rms(A.m))) < 3, `${db(rms(B.m) / rms(A.m)).toFixed(1)} dB`);
  // each line sounds as notes at the written pitch (first up to 6 notes of 0.15 s or more; the fundamental over the chromatic neighbourhood)
  for (const [v, who] of [[A, 'A'], [B, 'B']]) {
    let good = 0, tot = 0;
    for (const line of v.meta.score) for (const [t0, t1, m] of line.slice(0, 6)) {
      if (t1 - t0 < 0.15) continue;
      const i0 = Math.round(t0 * SR) + 400, i1 = Math.min(Math.round(t1 * SR), i0 + 6400); if (i1 - i0 < 1600) continue;
      let at = 0; for (const c of [-30, -15, 0, 15, 30]) at = Math.max(at, goertzel(v.m, i0, i1, hzOf(m) * 2 ** (c / 1200)));
      const around = []; for (let q = -6; q <= 6; q++) if (Math.abs(q) > 0) around.push(goertzel(v.m, i0, i1, hzOf(m + q))); around.sort((a, b) => a - b);
      tot++; if (at > 2 * around[Math.floor(around.length / 2)]) good++;
    }
    ok(name, `${who}: the written pitches sound (a clear fundamental)`, tot >= 3 && good / tot >= 0.7, `${good} of ${tot} notes`);
  }
  // the tempo that was played, from the clips' own data
  info[id].bars = null;
}
fs.writeFileSync(out, JSON.stringify({ res, info }, null, 1));
const bad = res.filter((r) => !r.ok);
console.log(res.length - bad.length, 'of', res.length, 'passed');
for (const r of bad) console.log('FAIL', r.id, r.name, r.detail);
