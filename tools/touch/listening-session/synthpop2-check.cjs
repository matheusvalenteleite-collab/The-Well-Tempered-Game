// Dnew-synthpop-bands-2..5: the round-2 A/B page's machine check (SYNTH POP, DARKWAVE, BERLIN SCHOOL's drums), after
// synthpop-check.cjs. usage: ITEMS='[[sound,piece,fb,tb,drums], ...]' node synthpop2-check.cjs <dirA> <dirB> <out.json>
// (renders: synthpop2-render.cjs; A MODE=full, B MODE=all). Per item, B against A:
// (1) notes: the game's own found-count per voice and the written counts equal A's, more than 20 notes;
// (2) each B voice alone: the written pitch among the top 3 of 36..100 for >=80% of its notes, none silent; little hiss
//     (>6 kHz under 5%), no clipping; not distorted into noise (energy off the written pitch's harmonics under 60%);
// (3) B differs from A: the full mix (relative difference >0.5, band profile L1 >0.05), or for a drums-only change
//     (BERLIN SCHOOL) the drum stems (relative difference >0.5) while the music alone stays as it was;
// (4b) the voices' solo levels within 12 dB (a drums-only item: reported only, the voicing being the live one), mix peak <0.99;
// (4c) NO LINE MASKED (echoes, reverb, the other voices and the drums together): the rest of the mix = the full mix minus
//      the voice alone; for >=70% of the voice's notes the voice is louder than the rest at one of its own first three
//      harmonics (Goertzel over the note's first 200 ms);
// (5) the drum stem (full mix minus the kit-off render) 3 dB or more under the quietest voice; (5b) under it in >=90% of
//     the 250 ms windows where that voice sounds.
const fs = require('fs');
const [dA, dB, out] = process.argv.slice(2), SR = 32000;
const ITEMS = JSON.parse(process.env.ITEMS);
const rd = (dir, k) => { const p = `${dir}/${k}`; if (!fs.existsSync(p + '.json') || !fs.existsSync(p + '.f32')) return null; const j = JSON.parse(fs.readFileSync(p + '.json')); const b = fs.readFileSync(p + '.f32'); const f = new Float32Array(b.buffer, b.byteOffset, b.length / 4); const m = new Float32Array(f.length / 2); for (let i = 0; i < m.length; i++) m[i] = (f[2 * i] + f[2 * i + 1]) / 2; return { ...j, f, m }; };
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const gz = (x, i0, n, f) => { const w = 2 * Math.PI * f / SR, c = 2 * Math.cos(w); let a = 0, b = 0; for (let i = 0; i < n; i++) { const v = (x[i0 + i] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1))); const t = v + c * a - b; b = a; a = t; } return a * a + b * b - c * a * b; };
const rms = (x, i0 = 0, n = x.length) => { let s = 0; for (let i = 0; i < n; i++) s += (x[i0 + i] || 0) ** 2; return Math.sqrt(s / Math.max(1, n)); };
const db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const peak = (x) => { let p = 0; for (let i = 0; i < x.length; i++) p = Math.max(p, Math.abs(x[i])); return p; };
const sub = (a, b) => { const n = Math.min(a.length, b.length), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = a[i] - b[i]; return o; };
const profile = (x) => { const N = 2048, ed = [150, 300, 600, 1200, 2400, 4800, 9600, 16000], P = new Float64Array(8); for (let i0 = 0; i0 + N <= x.length; i0 += N * 4) for (let b = 1; b < N / 2; b += 2) { const f = b * SR / N; const k = ed.findIndex((e) => f < e); if (k >= 0) P[k] += gz(x, i0, N, f); } const t = P.reduce((a, b) => a + b, 0); return P.map((v) => v / t); };
const res = []; let allOk = true;
const say = (item, voice, name, ok, detail) => { res.push({ item, voice, name, ok, detail }); if (!ok) allOk = false; };
const summary = {};
for (const [sound, piece, , , drums] of ITEMS) {
  const key = `${sound}--${piece}`, item = key;
  const A = rd(dA, key), AN = rd(dA, key + '-nd'), M = rd(dB, key), ND = rd(dB, key + '-nd');
  if (!A || !AN || !M || !ND) { say(item, '-', 'rendered', false, 'missing render'); continue; }
  const nv = Object.keys(M.check).length;
  const counts = Object.values(M.check).map((v) => v[1]), countsA = Object.values(A.check).map((v) => v[1]);
  const found = Object.values(M.check).map((v) => v[0]), foundA = Object.values(A.check).map((v) => v[0]);
  say(item, 'all', '1 notes: found and written counts per voice equal A\'s, >20 notes', JSON.stringify(found) === JSON.stringify(foundA) && JSON.stringify(counts) === JSON.stringify(countsA) && counts.reduce((a, b) => a + b, 0) > 20, `written ${counts} (A ${countsA}); found ${found} (A ${foundA})`);
  const solo = [];
  for (let v = 0; v < nv; v++) {
    const S = rd(dB, `${key}-s${v}`); if (!S) { say(item, v, '2 solo rendered', false, 'missing'); continue; }
    const sc = M.score[v], x = S.m, rest = sub(M.m, x);
    let ok = 0, tot = 0, silent = 0, clear = 0, ctot = 0; const bad = [], masked = [];
    for (const [on, end, midi] of sc) {
      const n = Math.min(Math.round(Math.min(end - on - 0.03, 0.2) * SR), 6400); if (n < 0.04 * SR) continue; const i0 = Math.round((on + 0.02) * SR); if (i0 + n > x.length) continue;
      tot++; if (db(rms(x, i0, n)) < -60) { silent++; bad.push(`${midi}@${on.toFixed(1)} silent`); continue; }
      const pw = []; for (let m = 36; m <= 100; m++) pw.push([m, gz(x, i0, n, hz(m))]); pw.sort((a, b) => b[1] - a[1]);
      const rank = pw.findIndex((p) => p[0] === midi); if (rank >= 0 && rank <= 2) ok++; else bad.push(`${midi}@${on.toFixed(1)} rank${rank} top${pw[0][0]}`);
      ctot++; let wins = false; const f0 = hz(midi);
      for (let h = 1; h <= 3 && !wins; h++) { const f = f0 * h; if (f > 7000) break; if (gz(x, i0, n, f) > gz(rest, i0, n, f)) wins = true; }
      if (wins) clear++; else masked.push(`${midi}@${on.toFixed(1)}`);
    }
    let hf = 0, tot2 = 0; const N = 2048; for (let i0 = 0; i0 + N <= x.length; i0 += N * 4) for (let b = 1; b < N / 2; b += 8) { const p = gz(x, i0, N, b * SR / N); tot2 += p; if (b * SR / N > 6000) hf += p; }
    let nh = 0, nt = 0; for (const [on, end, midi] of sc) { const i0 = Math.round((on + 0.05) * SR), n = 4096; if (end - on < 0.18 || i0 + n > x.length) continue; const f0 = hz(midi); let tp = 0, hp = 0; for (let f = 100; f < 7000; f += 25) { const p = gz(x, i0, n, f), h = f / f0, near = Math.abs(h - Math.round(h)) * f0 < 0.06 * f0 && Math.round(h) >= 1; tp += p; if (near) hp += p; } nh += tp - hp; nt += tp; }
    const nonHarm = nt ? nh / nt : 0, pk = peak(x);
    solo.push({ v, x, db: db(rms(x)), clear: ctot ? clear / ctot : 0 });
    say(item, v, '2 plays as notes alone: written pitch in top 3 for >=80% of notes, none silent', tot >= 3 && ok / tot >= 0.8 && silent === 0, `${ok}/${tot} (${(100 * ok / Math.max(1, tot)).toFixed(0)}%), silent ${silent}${bad.length ? '; e.g. ' + bad.slice(0, 4).join(', ') : ''}`);
    say(item, v, '2b little hiss (>6 kHz under 5%), no clipping', hf / tot2 < 0.05 && pk < 0.99, `hf ${(100 * hf / tot2).toFixed(2)}% peak ${pk.toFixed(2)}`);
    say(item, v, '2c not distorted into noise: off-harmonic energy under 60%', nonHarm < 0.6, `off-harmonic ${(100 * nonHarm).toFixed(0)}%`);
    say(item, v, '4c not masked: louder than the rest of the mix (other voices, echoes, reverb, drums) at one of its first 3 harmonics for >=70% of notes', ctot >= 3 && clear / ctot >= 0.7, `${clear}/${ctot} (${(100 * clear / Math.max(1, ctot)).toFixed(0)}%)${masked.length ? '; masked e.g. ' + masked.slice(0, 4).join(', ') : ''}`);
  }
  const stemA = sub(A.m, AN.m), stemB = sub(M.m, ND.m);
  if (drums) {
    const ds = rms(sub(stemA, stemB)) / Math.max(rms(stemA), rms(stemB)), dm = rms(sub(AN.m, ND.m)) / rms(AN.m);
    say(item, 'all', '3 differs from A: the drum stems differ (>0.5), the music alone unchanged (<0.05)', ds > 0.5 && dm < 0.05, `drum stem diff ${ds.toFixed(2)}, music-alone diff ${dm.toFixed(3)}`);
  } else {
    const d = rms(sub(A.m, M.m)) / rms(A.m), pa = profile(A.m), pm = profile(M.m), l1 = pa.reduce((s, v, i) => s + Math.abs(v - pm[i]), 0);
    say(item, 'all', '3 differs from A (relative difference >0.5, band profile L1 >0.05)', d > 0.5 && l1 > 0.05, `diff ${d.toFixed(2)}, L1 ${l1.toFixed(2)}`);
  }
  if (solo.length) {
    const lv = solo.map((s) => s.db), mx = Math.max(...lv), mn = Math.min(...lv);
    // a drums-only item (BERLIN SCHOOL) leaves the band's voicing as it is live (music-alone diff 0): its spread is
    // reported, not judged; 4c still judges every voice unmasked.
    const musicSame = drums && rms(sub(AN.m, ND.m)) / rms(AN.m) < 0.05;
    say(item, 'all', musicSame ? '4b mix peak <0.99 (voice levels as live, unchanged: reported only)' : '4b voice levels (solo) within 12 dB, mix peak <0.99', (musicSame || mx - mn <= 12) && peak(M.f) < 0.99, `solo dB ${lv.map((v) => v.toFixed(1))}; spread ${(mx - mn).toFixed(1)}; peak ${peak(M.f).toFixed(2)}`);
    // Dnew-synthpop-bands-5 (the genre review: a 1 dB margin is too thin): at least 3 dB under the quietest voice.
    say(item, 'all', '5 drums under the band: drum stem 3 dB or more under the quietest voice', rms(stemB) < 10 ** ((mn - 3) / 20), `drum stem ${db(rms(stemB)).toFixed(1)} dB (A ${db(rms(stemA)).toFixed(1)}), quietest voice ${mn.toFixed(1)}, margin ${(mn - db(rms(stemB))).toFixed(1)}, music ${db(rms(ND.m)).toFixed(1)}`);
    // 5b: moment by moment (250 ms): where the quietest voice sounds, the drums under it in at least 90% of the windows.
    const q = solo.find((s) => s.db === mn), W = SR / 4; let under = 0, n5 = 0, worst = -99;
    for (let i0 = 0; i0 + W <= Math.min(q.x.length, stemB.length); i0 += W) {
      const vq = db(rms(q.x, i0, W)); if (vq < mn - 12) continue;
      const vd = db(rms(stemB, i0, W)); n5++; if (vd < vq) under++; worst = Math.max(worst, vd - vq);
    }
    say(item, 'all', '5b drums under the quietest voice while it sounds (250 ms windows, >=90%)', n5 > 0 && under / n5 >= 0.9, `${under}/${n5} windows under; worst drum excess ${worst.toFixed(1)} dB`);
  }
  summary[item] = { notes: counts.reduce((a, b) => a + b, 0), stemA: +db(rms(stemA)).toFixed(1), stemB: +db(rms(stemB)).toFixed(1), clear: solo.map((s) => Math.round(100 * s.clear)) };
}
for (const r of res) console.log(r.ok ? 'PASS' : 'FAIL', r.item, r.voice, r.name, '|', r.detail);
console.log(allOk ? 'ALL PASS' : 'SOME FAIL', res.filter((r) => !r.ok).length, 'fail of', res.length);
fs.writeFileSync(out, JSON.stringify({ allOk, summary, res }, null, 1));
