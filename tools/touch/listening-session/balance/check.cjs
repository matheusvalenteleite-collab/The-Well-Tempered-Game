// Dnew-balance-candidates: the machine checks of the balance listening page (CLAUDE.md: sessions cannot hear).
// usage: node check.cjs <render dir> > report.json   (render dir: render.sh's output, c1..c4/<piece>-<A|B>[-s<k>].{json,f32})
// (1) note counts: A and B send the same notes, the mix holds exactly the lines' notes, every written note of the passage sounds.
// (2) each line alone sounds as notes: a clear fundamental at the written pitch (or its octave), not silent, little hiss.
// (3) B differs from A where it claims to (the changed lines' sound, level or notes) and nowhere else.
// (4) no line masks the others: at each note's fundamental the line's own energy against the other lines', B no worse than A;
//     the bass stays audible on a phone (D645: bass alone within 6 LU of the loudest other line, 2 x 600 Hz high-pass, LUFS).
const fs = require('fs');
const { spawnSync } = require('child_process');
const [dir] = process.argv.slice(2);
const SR = 32000;
const P = JSON.parse(fs.readFileSync(`${__dirname}/../../../../data/touch/pieces.json`));
const CLIPS = [
  { c: 'c1', id: 'wtc1f01', name: 'SOLO VOICES, Fugue I/1: the tenor 2 dB under', claim: [2], claimWhat: 'level' },
  { c: 'c2', id: 'wtc1f06', name: 'BACH BRASS, Fugue I/6: the horn (alto) 2 dB under', claim: [1], claimWhat: 'level' },
  { c: 'c3', id: 'wtc1f20', name: 'PSYCH, Fugue I/20: the fuzz tenor 3 dB under, Mellotron and synth 1 dB over', claim: [0, 1, 2], claimWhat: 'level' },
  { c: 'c4', id: 'wtc1f20', name: 'GUITAR QUARTET, Fugue I/20: the alto without the A4 recording', claim: [1], claimWhat: 'sample' },
];
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const db = (v) => 20 * Math.log10(Math.max(v, 1e-12));
const gz = (x, i0, n, f) => { const w = 2 * Math.PI * f / SR, c = 2 * Math.cos(w); let a = 0, b = 0; for (let i = 0; i < n; i++) { const v = (x[i0 + i] ?? 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1))); const t = v + c * a - b; b = a; a = t; } return Math.sqrt(Math.max(a * a + b * b - c * a * b, 0)) / n; };
const rms = (x, i0, n) => { let s = 0; for (let i = 0; i < n; i++) s += (x[i0 + i] ?? 0) ** 2; return Math.sqrt(s / n); };
const load = (c, id, k) => {
  const p = `${dir}/${c}/${id}-${k}`;
  if (!fs.existsSync(p + '.json') || !fs.existsSync(p + '.f32')) return null;
  const j = JSON.parse(fs.readFileSync(p + '.json')); const b = fs.readFileSync(p + '.f32');
  const f = new Float32Array(b.buffer, b.byteOffset, b.length / 4); j.m = new Float32Array(f.length / 2);
  for (let i = 0; i < j.m.length; i++) j.m[i] = (f[2 * i] + f[2 * i + 1]) / 2;
  j.file = p + '.f32'; return j;
};
// the phone model's loudness (2 x 600 Hz high-pass, mono, LUFS) of one render
const phoneLufs = (file) => {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-f', 'f32le', '-ar', '32000', '-ac', '2', '-i', file, '-af', 'pan=mono|c0=0.5*c0+0.5*c1,highpass=f=600,highpass=f=600,ebur128', '-f', 'null', '-'], { encoding: 'utf8' });
  return +/I:\s+(-?[\d.]+) LUFS/.exec(r.stderr.split('Summary:').pop())[1];
};
const report = { ok: true, clips: [] };
for (const C of CLIPS) {
  const r = { clip: C.c, name: C.name, fails: [] };
  const fail = (w) => { r.fails.push(w); report.ok = false; };
  const f = P.find((p) => p.id === C.id), nv = f.voices.length;
  const R = {};
  for (const V of ['A', 'B']) { R[V] = { mix: load(C.c, C.id, V), s: [...Array(nv)].map((_, k) => load(C.c, C.id, `${V}-s${k}`)) }; if (!R[V].mix || R[V].s.some((s) => !s)) fail(`renders missing (${V})`); }
  if (r.fails.length) { report.clips.push(r); continue; }
  const fromBar = R.A.mix.fromBar, toBar = R.A.mix.toBar;
  const t0 = f.bars.find((b) => b.n === fromBar).on, t1 = (f.bars.find((b) => b.n === toBar + 1) ?? { on: f.length }).on;
  const written = f.voices.map((v) => v.filter((n) => n[0] >= t0 && n[0] < t1).length);
  r.secs = +(R.A.mix.m.length / SR).toFixed(1);
  // (1)
  r.check1 = { bars: `${fromBar}-${toBar}`, written, A: R.A.s.map((s) => s.notes.length), B: R.B.s.map((s) => s.notes.length), mixA: R.A.mix.notes.length, mixB: R.B.mix.notes.length };
  const sum = (V) => R[V].s.reduce((a, s) => a + s.notes.length, 0);
  if (r.check1.mixA !== r.check1.mixB || sum('A') !== r.check1.mixA || sum('B') !== r.check1.mixB) fail('check 1: A, B and the lines do not hold the same notes');
  const pitchesOf = (V) => R[V].s.map((s) => s.notes.map((n) => n.midi).sort((a, b) => a - b).join());
  if (pitchesOf('A').join('|') !== pitchesOf('B').join('|')) fail('check 1: B plays other pitches than A');
  // every written note present: the logged notes cover the written pitches (a printed ornament adds notes, never removes one)
  r.check1.missing = [];
  f.voices.forEach((v, k) => { const have = new Map(); for (const n of R.A.s[k].notes) have.set(n.midi, (have.get(n.midi) ?? 0) + 1); for (const n of v.filter((n) => n[0] >= t0 && n[0] < t1)) { const c = have.get(n[2]) ?? 0; if (!c) r.check1.missing.push(`v${k} ${n[2]}`); else have.set(n[2], c - 1); } });
  if (r.check1.missing.length) fail(`check 1: written notes not sounded: ${r.check1.missing.slice(0, 5).join(' ')}`);
  // (2)
  r.check2 = {};
  for (const V of ['A', 'B']) for (let k = 0; k < nv; k++) {
    const S = R[V].s[k], off = S.first - (S.preroll ?? 0), x = S.m;
    let n = 0, ok = 0, silent = 0, hissy = 0; const bad = [];
    for (const s of S.notes) {
      const i0 = Math.round((s.at - off + 0.04) * SR), len = Math.round(Math.min(0.2, Math.max(0.08, s.dur * 0.8)) * SR);
      if (i0 + len > x.length || i0 < 0) continue; n++;
      if (db(rms(x, i0, len)) < -55) { silent++; bad.push(`${s.midi}@${s.at.toFixed(2)} silent`); continue; }
      // harmonic salience: a pitch's first five partials summed (a sung or bowed tone may have a weak fundamental)
      const sal = (m) => { let t = 0; for (let h = 1; h <= 5; h++) t += gz(x, i0, len, hz(m) * h) / h ** 0.5; return t; };
      const pw = []; for (let m = s.midi - 12; m <= s.midi + 12; m++) pw.push([m, sal(m)]);
      pw.sort((a, b) => b[1] - a[1]);
      const rank = pw.findIndex((p) => p[0] === s.midi);
      const hi = gz(x, i0, len, 7000) + gz(x, i0, len, 9000) + gz(x, i0, len, 11000), tone = gz(x, i0, len, hz(s.midi));
      if (hi > tone) hissy++;
      if (rank === 0) ok++; else bad.push(`${s.midi}@${s.at.toFixed(2)} rank ${rank} (top ${pw[0][0]})`);
    }
    r.check2[`${V} voice ${k}`] = { notes: n, clear: ok, silent, hissy, bad: bad.slice(0, 3) };
    if (!n || ok / n < 0.75 || silent || hissy / n > 0.05) fail(`check 2: ${V} voice ${k} alone`);
  }
  // (3)
  const diffDb = (a, b) => { const l = Math.min(a.length, b.length); let s = 0, t = 0; for (let i = 0; i < l; i++) { s += (a[i] - b[i]) ** 2; t += a[i] ** 2; } return s > 0 ? +(10 * Math.log10(s / t)).toFixed(1) : -Infinity; };
  r.check3 = { mixDiffDb: diffDb(R.A.mix.m, R.B.mix.m), voices: [] };
  if (!(r.check3.mixDiffDb > -80)) fail('check 3: B sounds identical to A');
  for (let k = 0; k < nv; k++) {
    const a = R.A.s[k], b = R.B.s[k], claimed = C.claim.includes(k);
    const fields = new Set(); let nd = 0;
    a.notes.forEach((n, i) => { const m = b.notes[i]; for (const key of Object.keys(n)) if (JSON.stringify(n[key]) !== JSON.stringify(m?.[key]) && !(typeof n[key] === 'number' && Math.abs(n[key] - m?.[key]) < 1e-6)) { fields.add(key); nd++; } });
    const d = { voice: k, claimed, audioDiffDb: diffDb(a.m, b.m), changedFields: [...fields], lufsA: +phoneLufs(a.file).toFixed(1), lufsB: +phoneLufs(b.file).toFixed(1) };
    d.lu = +(d.lufsB - d.lufsA).toFixed(1); r.check3.voices.push(d);
    if (claimed && !(d.audioDiffDb > -60)) fail(`check 3: voice ${k} claims a change but sounds the same`);
    if (!claimed && (d.changedFields.length || d.audioDiffDb > -60)) fail(`check 3: voice ${k} changed though B does not claim it`);
    if (claimed && C.claimWhat === 'level' && !fields.has('gain')) fail(`check 3: voice ${k} changed but not in its level`);
    if (fields.size && [...fields].some((x) => !['gain', 'sample', 'at', 'dur', 'level', 'hz'].includes(x))) fail(`check 3: voice ${k} changed fields ${[...fields]}`);
  }
  // (4) masking
  r.check4 = {};
  for (const V of ['A', 'B']) {
    const per = [];
    for (let k = 0; k < nv; k++) {
      const S = R[V].s[k], off = S.first - (S.preroll ?? 0); let n = 0, masked = 0; const sep = [];
      for (const s of S.notes) {
        const i0 = Math.round((s.at - off + 0.012) * SR), len = Math.round(Math.min(0.08, Math.max(0.04, s.dur * 0.8)) * SR);
        if (i0 + len > S.m.length || i0 < 0) continue;
        const f0 = hz(s.midi), a = gz(S.m, i0, len, f0);
        let o = 0; for (let j = 0; j < nv; j++) if (j !== k) { const O = R[V].s[j].m; o += Math.max(gz(O, i0, len, f0), gz(O, i0, len, f0 * 2 ** (1 / 24)), gz(O, i0, len, f0 * 2 ** (-1 / 24))) ** 2; }
        const d = db(a) - db(Math.sqrt(o)); sep.push(d); n++; if (d < 0) masked++;
      }
      sep.sort((a, b) => a - b); per.push({ voice: k, notes: n, masked, share: +(masked / Math.max(n, 1)).toFixed(2), medianSepDb: +(sep[sep.length >> 1] ?? 0).toFixed(1) });
    }
    const lu = R[V].s.map((s) => phoneLufs(s.file)), bass = lu[nv - 1], loud = Math.max(...lu.slice(0, nv - 1));
    r.check4[V] = { voices: per, phoneLufs: lu.map((x) => +x.toFixed(1)), bassGapLU: +(loud - bass).toFixed(1) };
  }
  for (let k = 0; k < nv; k++) { const a = r.check4.A.voices[k], b = r.check4.B.voices[k]; const down = C.claimWhat === 'level' && C.claim.includes(k) && r.check3.voices[k].lu < 0;
    if (down ? (b.medianSepDb < 0 || b.share > 0.5) : b.share > a.share + 0.05) fail(`check 4: voice ${k} masked more in B (${b.share}) than in A (${a.share})`); }
  if (r.check4.B.bassGapLU > 6) { if (r.check4.A.bassGapLU > 6) r.note = `bass gap ${r.check4.A.bassGapLU} LU in A already (this phone model, this passage); B leaves it as it is`; else fail(`check 4: bass gap ${r.check4.B.bassGapLU} LU in B (limit 6)`); }
  if (r.check4.B.bassGapLU > r.check4.A.bassGapLU + 1.5) fail(`check 4: B widens the bass gap by more than 1.5 LU (${r.check4.A.bassGapLU} to ${r.check4.B.bassGapLU})`);
  report.clips.push(r);
}
console.log(JSON.stringify(report, null, 1));
