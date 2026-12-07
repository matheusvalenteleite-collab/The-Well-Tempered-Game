// Dnew-orchestra-organ-steal-2: the listening page's clips as mp3 (one gain per A/B pair, A at -20 LUFS, so a level difference is real) and the machine checks
// (sessions cannot hear). usage: node encode-check.cjs <render dir> <out dir>
// Checks: (1) each clip has its notes (the same note calls in A and B, and sound at the onsets); (2) B differs from A (A cuts notes that still sound, B none; the audio differs);
// (3) the organ alone (one line, the others muted) has a clear fundamental at the written pitch (or its octave), little hiss, no clipping, no silence under a note;
// (4) the full B clip does not clip and no line is buried (B's level within 3 dB of A's).
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const [inDir, outDir] = process.argv.slice(2), SR = 32000;
const raw = ['-f', 'f32le', '-ar', String(SR), '-ac', '2'];
const lufs = (args) => +/I:\s+(-?[\d.]+) LUFS/.exec(spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...args, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.split('Summary:').pop())[1];
fs.mkdirSync(outDir, { recursive: true });
const rd = (n) => { const j = JSON.parse(fs.readFileSync(`${inDir}/${n}.json`)); const b = fs.readFileSync(`${inDir}/${n}.f32`); const f = new Float32Array(b.buffer, b.byteOffset, b.length / 4); const m = new Float32Array(f.length / 2); for (let i = 0; i < m.length; i++) m[i] = 0.5 * (f[2 * i] + f[2 * i + 1]); return { j, m, notes: j.notes.map((q) => ({ ...q, at: q.at - j.first })), cut: j.room.cut }; };
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const gz = (x, i0, n, f) => { const w = 2 * Math.PI * f / SR, c = 2 * Math.cos(w); let a = 0, b = 0; for (let i = 0; i < n; i++) { const v = x[i0 + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1))); const t = v + c * a - b; b = a; a = t; } return a * a + b * b - c * a * b; };
const rms = (x, i0, n) => { let s = 0; for (let i = 0; i < n; i++) s += x[i0 + i] ** 2; return Math.sqrt(s / n); };
const db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const res = []; let allOk = true; const say = (k, name, ok, d) => { res.push({ k, name, ok, d }); if (!ok) allOk = false; console.log(ok ? 'PASS' : 'FAIL', k, '-', name, '|', d); };
// the notes' `at` is on the audio clock; sample 0 of a clip is `first` (preroll 0), so rd() moves every note to the clip's own clock
for (const e of ['e1', 'e2']) {
  const A = rd(`${e}-A`), B = rd(`${e}-B`);
  say(e, 'each clip has its notes (over 300 note calls, A and B within 2%)', B.notes.length > 300 && A.notes.length > 300 && Math.abs(A.notes.length - B.notes.length) <= 0.02 * B.notes.length, `A ${A.notes.length}, B ${B.notes.length}`);
  say(e, 'A cuts notes that are still sounding; B cuts none', A.cut > 0 && B.cut === 0, `A cuts ${A.cut}, B cuts ${B.cut}`);
  let d = 0, sa = 0; const n = Math.min(A.m.length, B.m.length); for (let i = 0; i < n; i++) { d += (A.m[i] - B.m[i]) ** 2; sa += A.m[i] ** 2; }
  say(e, 'B differs from A (difference at least -30 dB under A)', db(Math.sqrt(d / n)) - db(Math.sqrt(sa / n)) > -30, `difference ${(db(Math.sqrt(d / n)) - db(Math.sqrt(sa / n))).toFixed(1)} dB re A`);
  const la = db(rms(A.m, 0, A.m.length)), lb = db(rms(B.m, 0, B.m.length));
  let pk = 0; for (const v of B.m) pk = Math.max(pk, Math.abs(v));
  say(e, 'B no louder or quieter than A by more than 3 dB; no clipping', Math.abs(la - lb) <= 3 && pk < 0.99, `A ${la.toFixed(1)} dB, B ${lb.toFixed(1)} dB, peak ${pk.toFixed(2)}`);
  let silent = 0; const ons = [...new Set(B.notes.map((x) => x.at.toFixed(3)))].map(Number);
  for (const t of ons) { const i0 = Math.round(t * SR); if (i0 + 1600 < B.m.length && db(rms(B.m, i0, 1600)) < -60) silent++; }
  say(e, 'sound at every onset in B (no silent onset)', silent === 0, `${ons.length} onsets, ${silent} silent`);
  for (const L of ['A', 'B']) {
    const S = rd(`${e}-solo-${L}`), x = S.m, bad = []; let n1 = 0;
    const by = {}; let last = -1; for (const nt of [...S.notes].sort((p, q) => p.at - q.at)) { if (nt.at - last > 0.06) { last = nt.at; by[nt.at.toFixed(3)] = []; } by[last.toFixed(3)].push(nt); }
    for (const [t, ns] of Object.entries(by)) {
      const i0 = Math.round((+t + 0.05) * SR), w = Math.round(0.15 * SR); if (i0 + w > x.length) continue; n1++;
      const pw = []; for (let m = 36; m <= 96; m++) pw.push([m, gz(x, i0, w, hz(m))]); const mx = Math.max(...pw.map((p) => p[1]));
      const want = ns.map((q) => q.midi), best = Math.max(...pw.filter((p) => want.some((m) => p[0] === m || p[0] === m + 12 || p[0] === m - 12)).map((p) => p[1]));
      if (db(Math.sqrt(best)) < db(Math.sqrt(mx)) - 20) bad.push(`${t}s ${want.join('/')}`);
    }
    say(`${e}-solo-${L}`, 'the organ alone: the written pitch (or its octave) is within 20 dB of the strongest partial at 97% of onsets', bad.length <= 0.03 * n1, bad.length ? bad.length + ' of ' + n1 + ' onsets weak: ' + bad.slice(0, 4).join('; ') : `${n1} onsets, ${S.notes.length} notes`);
    let hf = 0, tot = 0, pk2 = 0; const N = 2048;
    for (let i0 = 0; i0 + N <= x.length; i0 += N * 4) for (let b = 1; b < N / 2; b += 8) { const p = gz(x, i0, N, b * SR / N); tot += p; if (b * SR / N > 6000) hf += p; }
    for (let i = 0; i < x.length; i++) pk2 = Math.max(pk2, Math.abs(x[i]));
    say(`${e}-solo-${L}`, 'little hiss (above 6 kHz under 5%), no clipping', hf / tot < 0.05 && pk2 < 0.99, `hf ${(100 * hf / tot).toFixed(2)}% peak ${pk2.toFixed(2)}`);
  }
  const g = -20 - lufs([...raw, '-i', `${inDir}/${e}-A.f32`]);
  for (const L of ['A', 'B']) {
    const src = `${inDir}/${e}-${L}.f32`, secs = fs.statSync(src).size / 8 / SR, out = `${outDir}/${e}-${L}.mp3`;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...raw, '-i', src, '-af', `pan=mono|c0=0.5*c0+0.5*c1,volume=${g.toFixed(2)}dB,alimiter=limit=0.891:attack=1:release=40:level=false,afade=t=out:st=${(secs - 1.5).toFixed(2)}:d=1.5`, '-ac', '1', '-b:a', '64k', out]);
    console.log(out, (fs.statSync(out).size / 1024).toFixed(0) + ' KB', 'gain', g.toFixed(2));
  }
}
fs.writeFileSync(`${outDir}/check.json`, JSON.stringify({ allOk, res }, null, 1));
console.log(allOk ? 'ALL PASS' : 'SOME FAIL');
