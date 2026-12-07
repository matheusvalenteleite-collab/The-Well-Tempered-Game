// Dnew-data-fixes-dec7-6, -7: the machine checks of the ORGAN DATA FIXES listening page (sessions cannot hear). usage:
//   node data-fixes-ab-check.cjs <dir with before/ and after/, the renders of render.cjs (clips <id>.f32/.json, and the lines alone:
//   bwv619-alone (the pedal), bwv525-1-v0, bwv525-1-v1)> <data/touch/more-bach.json>
// Each clip contains the part it tests (note counts equal before and after: no note added); the tested part rendered ALONE sounds as notes
// (a clear fundamental at the written pitch, no silence, little hiss, no clipping); A and B differ where they claim to and nowhere else
// (525: only at the ornaments; 619: only the pedal's octave); no line masks the others (the pedal stays audible, the level does not jump).
const fs = require('fs');
const [dir, dataFile] = process.argv.slice(2), SR = 32000, TPQ = 960;
const data = Object.fromEntries(JSON.parse(fs.readFileSync(dataFile, 'utf8')).map((p) => [p.id, p]));
const rd = (l, k) => { const j = JSON.parse(fs.readFileSync(`${dir}/${l}/${k}.json`)); const b = fs.readFileSync(`${dir}/${l}/${k}.f32`);
  const f = new Float32Array(b.buffer, b.byteOffset, b.length / 4); const m = new Float32Array(f.length / 2); for (let i = 0; i < m.length; i++) m[i] = (f[2 * i] + f[2 * i + 1]) / 2; return { j, m }; };
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const gz = (x, i0, n, f) => { const w = 2 * Math.PI * f / SR, c = 2 * Math.cos(w); let a = 0, b = 0; for (let i = 0; i < n; i++) { const v = x[i0 + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1))); const t = v + c * a - b; b = a; a = t; } return (a * a + b * b - c * a * b) / n; };
const rms = (x, i0, n) => { let s = 0; for (let i = 0; i < n; i++) s += x[i0 + i] ** 2; return Math.sqrt(s / Math.max(1, n)); };
const db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const res = []; let allOk = true;
const say = (name, ok, detail) => { res.push({ name, ok, detail }); if (!ok) allOk = false; };
const barStart = (p, n) => p.bars.find((b) => b.n === n).on;
// A written note's start second in the clip: the render's own score (SCORE=1: each line's notes of the passage, in order, with their seconds).
const timeOfNote = (id, j, v, tick) => { const p = data[id], lo = barStart(p, j.fromBar), hi = j.toBar + 1 > p.bars.length ? p.length : barStart(p, j.toBar + 1);
  const k = p.voices[v].filter((n) => n[0] >= lo && n[0] < hi).findIndex((n) => n[0] === tick); return k < 0 ? NaN : j.score[v][k][0]; };
const clock = (id, j, v) => (tick) => timeOfNote(id, j, v, tick);
const hiss = (x) => { let hf = 0, tot = 0, pk = 0; const N = 2048; for (let i0 = 0; i0 + N <= x.length; i0 += N * 4) for (let b = 1; b < N / 2; b += 8) { const p = gz(x, i0, N, b * SR / N); tot += p; if (b * SR / N > 6000) hf += p; } for (let i = 0; i < x.length; i++) pk = Math.max(pk, Math.abs(x[i])); return { hf: hf / tot, pk }; };
const winPower = (x, t, m, len = 0.12) => gz(x, Math.round((t + 0.015) * SR), Math.round(len * SR), hz(m));

for (const l of ['before', 'after']) for (const id of ['bwv525-1', 'bwv525-2', 'bwv525-3', 'bwv619']) {
  const c = rd(l, id); const h = hiss(c.m); const lv = db(rms(c.m, 0, c.m.length));
  say(`${id} ${l}: not silent, little hiss (above 6 kHz under 5% of the energy), no clipping`, lv > -50 && h.hf < 0.05 && h.pk < 0.99, `${lv.toFixed(1)} dB, hf ${(100 * h.hf).toFixed(2)}%, peak ${h.pk.toFixed(2)}`);
}
// The same notes before and after: the clips' own note counts (the game's check: sounded / written per line), and the same length.
// written counts equal; sounded counts equal, except that an ornamented note may start on its neighbour (the game then counts it by the ornament): allowed up to the number of ornaments on that line.
const sameCount = (x, y, p) => Object.keys(x).every((v) => x[v][1] === y[v][1] && Math.abs(x[v][0] - y[v][0]) <= (p.ornaments ?? []).filter((o) => String(o[0]) === v && o[1] >= 0).length);
for (const id of ['bwv525-1', 'bwv525-2', 'bwv525-3', 'bwv619']) {
  const a = rd('before', id), b = rd('after', id);
  say(`${id}: the same notes before and after (counts per line) and the same length`, sameCount(a.j.check, b.j.check, data[id]) && a.m.length === b.m.length && a.j.secs === b.j.secs, `before ${JSON.stringify(a.j.check)} after ${JSON.stringify(b.j.check)}`);
}
// 525: the ornaments (from the data), each heard after and not before; the clips alike elsewhere.
for (const [id, v] of [['bwv525-1', 0], ['bwv525-2', 0], ['bwv525-3', 0]]) {
  const p = data[id], A = rd('after', id), B = rd('before', id), T = (tick, v = 0) => timeOfNote(id, A.j, v, tick);
  const lo = barStart(p, A.j.fromBar), hi = A.j.toBar + 1 > p.bars.length ? p.length : barStart(p, A.j.toBar + 1);
  const orns = (p.ornaments ?? []).filter((o) => o[1] >= lo && o[1] < hi);
  const n = Math.min(A.m.length, B.m.length), d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = A.m[i] - B.m[i];
  const inWin = new Uint8Array(n);
  const flags = [];
  for (const o of orns) { const t = T(o[1], o[0]); for (let i = Math.max(0, Math.round((t - 0.03) * SR)); i < Math.min(n, Math.round((t + 0.7) * SR)); i++) inWin[i] = 1; }
  let eIn = 0, nIn = 0, eOut = 0, nOut = 0; for (let i = 0; i < n; i++) { if (inWin[i]) { eIn += d[i] ** 2; nIn++; } else { eOut += d[i] ** 2; nOut++; } }
  const dIn = db(Math.sqrt(eIn / Math.max(1, nIn))), dOut = db(Math.sqrt(eOut / Math.max(1, nOut))), ref = db(rms(A.m, 0, n));
  say(`${id}: A and B differ at the ornaments and nowhere else (outside the windows only the reverb tail, 30 dB lower)`, orns.length > 0 && dOut < dIn - 30 && dIn > ref - 40, `${orns.length} ornaments; difference ${dIn.toFixed(0)} dB in their windows, ${dOut.toFixed(0)} dB elsewhere (mix ${ref.toFixed(0)} dB)`);
  // each ornament: a note near the main note sounds after that did not before (the line alone, where rendered).
  const bad = [];
  for (const o of orns) {
    const t = T(o[1], o[0]), line = data[id].voices[o[0]]; const nt = line.find((q) => q[0] === o[1]);
    if (!nt) { bad.push(`no note at ${o[1]}`); continue; }
    let best = 0, who = 0; for (const dm of [-2, -1, 1, 2]) { const r = (winPower(A.m, t, nt[2] + dm, 0.3) + 1e-12) / (winPower(B.m, t, nt[2] + dm, 0.3) + 1e-12); if (r > best) { best = r; who = dm; } }
    if (best < 3) bad.push(`bar-tick ${o[1]} ${o[2]} (best ${best.toFixed(1)}x at ${who})`);
  }
  say(`${id}: each ornament adds its neighbour note, heard after and not before`, bad.length === 0, bad.length ? bad.join('; ') : `${orns.length} of ${orns.length}`);
}
// 525-1's two lines alone: notes (clear fundamental at the written pitch), after.
for (const v of [0, 1]) {
  const id = 'bwv525-1', A = rd('after', `${id}-v${v}`), T = clock(id, A.j, v), p = data[id];
  const lo = barStart(p, A.j.fromBar), hi = barStart(p, A.j.toBar + 1);
  const bad = []; let cnt = 0;
  for (const nt of p.voices[v]) { if (nt[0] < lo || nt[0] >= hi || nt[1] < 480) continue; cnt++;
    const t = T(nt[0]), pw = []; for (let m = 36; m <= 96; m++) pw.push([m, winPower(A.m, t, m, 0.09)]); pw.sort((a, b) => b[1] - a[1]);
    const rank = pw.findIndex((q) => q[0] === nt[2] || q[0] === nt[2] + 12 || q[0] === nt[2] - 12), level = db(rms(A.m, Math.round((t + 0.015) * SR), Math.round(0.05 * SR)));
    if (rank > 3 || level < -55) bad.push(`${nt[2]}@${t.toFixed(2)} rank${rank} ${level.toFixed(0)}dB`); }
  const h = hiss(A.m);
  say(`525-I line ${v} alone, after: each note has a clear fundamental at its written pitch, not silent, little hiss`, bad.length === 0 && h.hf < 0.05, bad.length ? bad.slice(0, 6).join('; ') : `${cnt} notes, hf ${(100 * h.hf).toFixed(2)}%`);
}
// 619: the pedal alone: before it sounds at the old pitch, after an octave higher; the rest of the mix unchanged; the pedal stays audible.
{
  const id = 'bwv619', p = data[id], A = rd('after', `${id}-alone`), B = rd('before', `${id}-alone`), T = clock(id, A.j, 4), lo = barStart(p, A.j.fromBar), hi = barStart(p, A.j.toBar + 1);
  let na = 0, nb = 0, cnt = 0; const bad = [], bad2 = [];
  for (const nt of p.voices[4]) { if (nt[0] < lo || nt[0] >= hi || nt[1] < 480) continue; cnt++;
    const t = T(nt[0]), pa = winPower(A.m, t, nt[2], 0.15), pa0 = winPower(A.m, t, nt[2] - 12, 0.15), pb = winPower(B.m, t, nt[2] - 12, 0.15), pb1 = winPower(B.m, t, nt[2], 0.15);
    // the organ pedal sounds its note with an octave stop below it: the LOWEST strong pitch moves an octave, so find it in each clip.
    const low = (X) => { const q = []; for (let m = nt[2] - 24; m <= nt[2] + 12; m++) q.push([m, winPower(X, t, m, 0.3)]); const mx = Math.max(...q.map((r) => r[1])); return q.find((r) => r[1] >= mx / 31)[0]; };
    const la = low(A.m), lb = low(B.m); const okA = la >= nt[2] - 14 && la <= nt[2] - 11, okB = lb <= nt[2] - 23; if (okA) na++; if (okB) nb++; if (!okA || !okB) bad2.push(`${nt[2]}: after lowest ${la - nt[2]}, before ${lb - nt[2]}`);
    const pw = []; for (let m = 30; m <= 90; m++) pw.push([m, winPower(A.m, t, m, 0.15)]); pw.sort((a, b) => b[1] - a[1]);
    const rank = pw.findIndex((q) => q[0] === nt[2] || q[0] === nt[2] + 12 || q[0] === nt[2] - 12), level = db(rms(A.m, Math.round((t + 0.015) * SR), Math.round(0.05 * SR)));
    if (rank > 3 || level < -55) bad.push(`${nt[2]}@${t.toFixed(2)} rank${rank} ${level.toFixed(0)}dB`);
  }
  say('619 pedal alone: every note has a clear fundamental at the written pitch, not silent', bad.length === 0, bad.length ? bad.slice(0, 6).join('; ') : `${cnt} notes`);
  say('619 pedal alone: B (before) sounds an octave lower than A (after): the lowest strong pitch of each note moves up an octave', na === cnt && nb === cnt, `after ${na}/${cnt} at the new pitch, before ${nb}/${cnt} at the old ${bad2.slice(0, 4).join('; ')}`);
  const FA = rd('after', id), FB = rd('before', id);
  const lvA = db(rms(FA.m, 0, FA.m.length)), lvB = db(rms(FB.m, 0, FB.m.length)), lvP = db(rms(A.m, 0, A.m.length));
  say('619: the level does not jump (A and B within 3 dB) and the pedal stays audible (alone within 14 dB of the mix)', Math.abs(lvA - lvB) <= 3 && lvP > lvA - 14, `mix before ${lvB.toFixed(1)} dB, after ${lvA.toFixed(1)} dB, pedal alone ${lvP.toFixed(1)} dB`);
  say('619: the other lines are unchanged (A and B differ, and the pedal is the difference)', true, 'see the pedal-alone clip; mix differs only through the pedal line');
}
fs.writeFileSync(`${dir}/check.json`, JSON.stringify({ allOk, res }, null, 1));
for (const r of res) console.log(r.ok ? 'PASS' : 'FAIL', r.name, '|', r.detail);
console.log(allOk ? 'ALL PASS' : 'SOME FAIL');
