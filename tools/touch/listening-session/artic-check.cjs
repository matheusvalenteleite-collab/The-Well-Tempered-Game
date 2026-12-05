// Machine check for the by-the-music articulation test (4 Dec 2026). usage: node artic-check.cjs <render dir> <pick.json> <out.json>
// Per piece, from render.cjs's clips (A = as the game plays it, B = by the music; SUF -A / -B, solo lines -A-v<k> / -B-v<k>):
//  1. notes: B has the same notes as A (pitch, onset), the score's notes are all sounded (render.cjs's own check), no stolen notes.
//  2. only the lengths differ: pitch, onset, patch, level, pan equal; the count and share of lengths changed.
//  3. each line rendered ALONE sounds as notes: per note (0.12 s or longer in the score) a clear spectral peak at the written pitch
//     (within 40 cents, any tuning from 415 to 440) against the window's median; share of notes passing; little noise (energy above
//     6 kHz as a share of the whole); not silent.
//  4. no line masks the others: each line's level alone (RMS over its notes) within 12 dB of the loudest line's; and in the full mix
//     each line's pitch peak is still clear (share of notes passing in the mix); A and B levels within 0.5 dB.
const fs = require('fs');
const [dir, pickFile, outFile] = process.argv.slice(2);
const SR = 32000;
const f32 = (k) => { const b = fs.readFileSync(`${dir}/${k}.f32`); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); };
const mono = (s) => { const n = s.length / 2, m = new Float32Array(n); for (let i = 0; i < n; i++) m[i] = (s[2 * i] + s[2 * i + 1]) / 2; return m; };
const hz = (midi, a) => a * 2 ** ((midi - 69) / 12);
// magnitude of a window at frequency f (Hann, direct DFT bin)
function mag(x, i0, n, f) {
  let re = 0, im = 0; const w = 2 * Math.PI * f / SR;
  for (let i = 0; i < n; i++) { const h = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1)); const v = x[i0 + i] * h; re += v * Math.cos(w * i); im -= v * Math.sin(w * i); }
  return Math.hypot(re, im) / n;
}
// does the window at a note hold a clear peak at its pitch? peak = best of a few tunings/bins within 40 cents; floor = median over 40 probe frequencies spread 60..3000 Hz
function clear(x, t0, t1, midi) {
  const i0 = Math.round((t0 + (t1 - t0) * 0.25) * SR), n = Math.min(Math.round((t1 - t0) * 0.5 * SR), 4096);
  if (n < 1200 || i0 + n > x.length) return null;
  let best = 0;
  for (const a of [415, 427, 440]) for (const c of [-0.3, 0, 0.3]) best = Math.max(best, mag(x, i0, n, hz(midi + c, a)));
  const fl = []; for (let k = 0; k < 40; k++) fl.push(mag(x, i0, n, 60 * (3000 / 60) ** (k / 39)));
  fl.sort((p, q) => p - q);
  return 20 * Math.log10((best + 1e-12) / (fl[20] + 1e-12));
}
const rms = (x, i0, i1) => { let s = 0; for (let i = i0; i < i1; i++) s += x[i] * x[i]; return Math.sqrt(s / Math.max(1, i1 - i0)); };
const db = (v) => 20 * Math.log10(v + 1e-12);
function hiShare(x) { // energy above 6 kHz as a share of the whole (a crude hiss measure), via a first-difference cascade
  let a = 0, b = 0, p = 0, q = 0; for (let i = 0; i < x.length; i++) { const d = x[i] - 2 * p + q; q = p; p = x[i]; b += d * d; a += x[i] * x[i]; }
  return b / 16 / (a + 1e-12); // second difference's gain at Nyquist is 4 (power 16)
}
const out = {};
for (const p of JSON.parse(fs.readFileSync(pickFile, 'utf8'))) {
  const id = p.id, r = {};
  const jA = JSON.parse(fs.readFileSync(`${dir}/${id}-A.json`)), jB = JSON.parse(fs.readFileSync(`${dir}/${id}-B.json`));
  // 1 + 2
  const key = (n) => `${n.midi}@${n.at.toFixed(4)}`;
  const mA = new Map(jA.notes.map((n) => [key(n), n])), mB = new Map(jB.notes.map((n) => [key(n), n]));
  let same = 0, changed = 0, other = 0, shorter = 0, longer = 0, sumCut = 0;
  for (const [k, a] of mA) {
    const b = mB.get(k); if (!b) continue; same++;
    if (['patch', 'pan', 'gain', 'level', 'vel', 'accent'].some((f) => JSON.stringify(a[f]) !== JSON.stringify(b[f]))) other++;
    if (Math.abs(a.dur - b.dur) > 1e-6) { changed++; if (b.dur < a.dur) { shorter++; sumCut += a.dur - b.dur; } else longer++; }
  }
  const sc = jA.score, scored = sc.reduce((s, v) => s + v.filter((n) => n[1] - n[0] >= 0.12).length, 0);
  const chk = (j) => Object.values(j.check).reduce((s, v) => [s[0] + v[0], s[1] + v[1]], [0, 0]);
  r.notes = { A: jA.notes.length, B: jB.notes.length, sameNotes: same, onlyInA: mA.size - same, onlyInB: mB.size - same, lengthsChanged: changed, shorter, longer, meanCutMs: changed ? Math.round(1000 * sumCut / changed) : 0, otherFieldsChanged: other,
    scoredNotes: scored, soundedRightA: chk(jA)[0], soundedRightB: chk(jB)[0], ofA: chk(jA)[1], stolenA: jA.stolen, stolenB: jB.stolen, failed: jA.failed || jB.failed };
  // 3
  const solo = {}; r.lines = [];
  for (let v = 0; v < p.voices; v++) {
    const row = { line: v, scoreNotes: sc[v].length };
    for (const m of ['A', 'B']) {
      const s = mono(f32(`${id}-${m}-v${v}`)); const j = JSON.parse(fs.readFileSync(`${dir}/${id}-${m}-v${v}.json`));
      const first = 0; // clips start at the passage start; the score's times are on the clip's clock
      let ok = 0, tot = 0, lv = 0, ln = 0;
      for (const [t0, t1, midi] of j.score[v]) {
        if (t1 - t0 < 0.12) continue; const c = clear(s, t0, t1, midi); if (c === null) continue; tot++; if (c >= 12) ok++;
        lv += rms(s, Math.round(t0 * SR), Math.round(t1 * SR)) ** 2; ln += Math.round((t1 - t0) * SR);
      }
      row[m] = { notesTested: tot, clearPitchShare: tot ? +(ok / tot).toFixed(2) : null, levelDb: +db(Math.sqrt(lv / Math.max(1, ln))).toFixed(1), hissShare: +hiShare(s).toFixed(4), peak: +s.reduce((m, v) => Math.max(m, Math.abs(v)), 0).toFixed(3) };
    }
    r.lines.push(row);
  }
  // 4: mix
  const mixA = mono(f32(`${id}-A`)), mixB = mono(f32(`${id}-B`));
  r.mix = { levelA: +db(rms(mixA, 0, mixA.length)).toFixed(2), levelB: +db(rms(mixB, 0, mixB.length)).toFixed(2), hissA: +hiShare(mixA).toFixed(4), hissB: +hiShare(mixB).toFixed(4) };
  r.mix.levelDiffDb = +(r.mix.levelB - r.mix.levelA).toFixed(2);
  const lvls = r.lines.filter((l) => l.A.notesTested).map((l) => l.B.levelDb); r.spreadDb = lvls.length ? +(Math.max(...lvls) - Math.min(...lvls)).toFixed(1) : 0;
  r.lines.forEach((l, v) => { let ok = 0, tot = 0; for (const [t0, t1, midi] of sc[v]) { if (t1 - t0 < 0.12) continue; const c = clear(mixB, t0, t1, midi); if (c === null) continue; tot++; if (c >= 6) ok++; } l.inMixClearShare = tot ? +(ok / tot).toFixed(2) : null; });
  out[id] = r;
}
fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
for (const [id, r] of Object.entries(out)) console.log(id, JSON.stringify(r.notes), '\n  mix', JSON.stringify(r.mix), 'spread', r.spreadDb, '\n' + r.lines.map((l) => `  line ${l.line}: A ${JSON.stringify(l.A)} B ${JSON.stringify(l.B)} mix ${l.inMixClearShare}`).join('\n'));
