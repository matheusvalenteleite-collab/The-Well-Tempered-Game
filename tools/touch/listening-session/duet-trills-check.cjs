// Dnew-duet-print-trills-1: machine checks of the Duet print-trills listening page (sessions cannot hear). usage: node duet-trills-check.cjs <dir>
// The renderer's output in <dir>: <piece>-A / -B (whole passage, A = print ornaments stripped, B = as the branch has them) and
// <piece>-A-solo0/-solo1, -B-solo0/-solo1 (each line rendered ALONE). Checks: (1) note counts (B = A + ornament notes, solos add up to the mix);
// (2) each line alone sounds as notes (clear fundamental at the written pitch, little hiss, no clipping); (3) B differs from A;
// (4) ornament notes are within 9 dB of the main notes; (5) no line masks the other (its fundamental in the mix keeps within 10 dB of alone).
const fs = require('fs');
const dir = process.argv[2], SR = 32000;
const rd = (k) => { const j = JSON.parse(fs.readFileSync(`${dir}/${k}.json`)); const b = fs.readFileSync(`${dir}/${k}.f32`); const f = new Float32Array(b.buffer, b.byteOffset, b.length / 4); const m = new Float32Array(f.length / 2); for (let i = 0; i < m.length; i++) m[i] = (f[2 * i] + f[2 * i + 1]) / 2; const sh = j.first ?? 0; return { ...j, m, notes: j.notes.map((n) => ({ ...n, at: n.at - sh })) }; };
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const gz = (x, i0, n, f) => { const w = 2 * Math.PI * f / SR, c = 2 * Math.cos(w); let a = 0, b = 0; for (let i = 0; i < n; i++) { const v = x[i0 + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1))); const t = v + c * a - b; b = a; a = t; } return a * a + b * b - c * a * b; };
const rms = (x, i0, n) => { let s = 0; for (let i = 0; i < n; i++) s += x[i0 + i] ** 2; return Math.sqrt(s / n); };
const db = (v) => 20 * Math.log10(Math.max(v, 1e-12));
let allOk = true; const out = [];
const say = (ok, name, detail) => { if (!ok) allOk = false; out.push(`${ok ? 'PASS' : 'FAIL'} ${name} | ${detail}`); };
// a note's window: from 12 ms in, up to 90 ms, cut at the note's own length and the next note of the same line
const win = (s, next) => { const len = Math.min(0.09, s.dur - 0.012, next ? next.at - s.at - 0.012 : 1); return len >= 0.03 ? [Math.round((s.at + 0.012) * SR), Math.round(len * SR)] : null; };
for (const id of ['bwv803', 'bwv805']) {
  const A = rd(`${id}-A`), B = rd(`${id}-B`);
  const sol = {}; for (const l of ['A', 'B']) for (const v of [0, 1]) sol[l + v] = rd(`${id}-${l}-solo${v}`);
  say(B.notes.length > A.notes.length, `${id} B has the ornament notes`, `A ${A.notes.length} notes, B ${B.notes.length} notes (+${B.notes.length - A.notes.length})`);
  say(sol.B0.notes.length + sol.B1.notes.length === B.notes.length && sol.A0.notes.length + sol.A1.notes.length === A.notes.length, `${id} the two lines alone add up to the mix`, `B ${sol.B0.notes.length}+${sol.B1.notes.length}, A ${sol.A0.notes.length}+${sol.A1.notes.length}`);
  let d = 0; const n = Math.min(A.m.length, B.m.length); for (let i = 0; i < n; i++) d += Math.abs(A.m[i] - B.m[i]);
  say(d / n > 1e-3, `${id} B differs from A`, `mean abs difference ${(d / n).toFixed(5)}, lengths ${A.m.length}/${B.m.length}`);
  for (const k of ['B0', 'B1']) {
    const c = sol[k], x = c.m, ns = [...c.notes].sort((a, b) => a.at - b.at), bad = []; let tested = 0;
    ns.forEach((s, i) => {
      const w = win(s, ns[i + 1]); if (!w || w[0] + w[1] > x.length) return; tested++;
      const pw = []; for (let m = 40; m <= 95; m++) pw.push([m, gz(x, w[0], w[1], hz(m))]); pw.sort((a, b) => b[1] - a[1]);
      const rank = pw.findIndex((p) => p[0] === s.midi || p[0] === s.midi + 12 || p[0] === s.midi - 12 || p[0] === s.midi + 19 || p[0] === s.midi - 19);
      const level = db(rms(x, w[0], w[1]));
      if (rank > 3 || level < -55) bad.push(`${s.midi}@${s.at.toFixed(2)} rank${rank} ${level.toFixed(0)}dB`);
    });
    let hf = 0, tot = 0, pk = 0; const N = 2048;
    for (let i0 = 0; i0 + N <= x.length; i0 += N * 4) for (let b = 1; b < N / 2; b += 8) { const p = gz(x, i0, N, b * SR / N); tot += p; if (b * SR / N > 6000) hf += p; }
    for (let i = 0; i < x.length; i++) pk = Math.max(pk, Math.abs(x[i]));
    say(bad.length === 0, `${id} line ${k.slice(1)} alone: every note has a clear fundamental at the written pitch, none silent`, bad.length ? bad.join('; ') : `${tested} of ${ns.length} notes tested (the rest too short to window)`);
    say(hf / tot < 0.05 && pk < 0.99, `${id} line ${k.slice(1)} alone: little hiss (above 6 kHz under 5%), no clipping`, `hf ${(100 * hf / tot).toFixed(2)}%, peak ${pk.toFixed(2)}`);
  }
  // ornament notes (in B, not in A: no A note of the same pitch within 20 ms) against the main notes, in the mix
  const key = (s) => A.notes.some((a) => a.midi === s.midi && Math.abs(a.at - s.at) < 0.02);
  const lv = (s) => db(rms(B.m, Math.round((s.at + 0.012) * SR), Math.min(Math.round(0.04 * SR), B.m.length - Math.round((s.at + 0.012) * SR) - 1)));
  const main = B.notes.filter(key).map(lv), orn = B.notes.filter((s) => !key(s)).map(lv), avg = (a) => a.reduce((p, q) => p + q, 0) / (a.length || 1);
  say(orn.length >= 6 && Math.abs(avg(orn) - avg(main)) <= 9, `${id} the ornament notes (${orn.length}) are not buried or jarring (within 9 dB of the main notes)`, `ornament ${avg(orn).toFixed(1)} dB, main ${avg(main).toFixed(1)} dB`);
  // masking: each line's fundamentals in the mix against alone
  for (const v of [0, 1]) {
    const c = sol['B' + v], ns = [...c.notes].sort((a, b) => a.at - b.at), drops = [];
    ns.forEach((s, i) => { const w = win(s, ns[i + 1]); if (!w || w[0] + w[1] > B.m.length) return; const a = gz(c.m, w[0], w[1], hz(s.midi)), m = gz(B.m, w[0], w[1], hz(s.midi)); if (a > 1e-9) drops.push(10 * Math.log10(Math.max(m, 1e-12) / a)); });
    drops.sort((p, q) => p - q); const med = drops[Math.floor(drops.length / 2)], p10 = drops[Math.floor(drops.length * 0.1)];
    say(med > -10 && p10 > -25, `${id} line ${v} is not masked in the mix (its fundamental keeps within 10 dB of alone, median)`, `median ${med.toFixed(1)} dB, 10th percentile ${p10.toFixed(1)} dB over ${drops.length} notes`);
  }
}
fs.writeFileSync(`${dir}/check.json`, JSON.stringify({ allOk, out }, null, 1));
console.log(out.join('\n')); console.log(allOk ? 'ALL PASS' : 'SOME FAIL');
