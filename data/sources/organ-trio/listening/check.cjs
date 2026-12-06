// Dnew-claude-organ-trio-colours-1: the machine checks of the organ trio page (sessions cannot hear), on render.cjs's clips (make-clips.cjs).
// usage: node check.cjs <render dir> <phone measure json (measure.py's, optional)> <out.json>
//  1. note counts: every clip holds every line it tests (written notes of each line in the excerpt); the renderer failed and stole no notes.
//  2. each line ALONE sounds as notes: per written note (0.12 s or longer) a clear peak at the written pitch against the window's median
//     (>= 10 dB) on 90% of the notes; never silent under a note; little hiss (above 6 kHz under 5%); no clipping.
//  3. the variants differ from A where they claim to. Today (A) the family lift (D2008) puts every manual on the flutes (a reed at subject
//     entries) and the pedal follows them to the soft pedal; so B's right hand alone (now the Principal) and B's pedal alone (Subbass and
//     Principal) must differ from A's (centroid >= 10% or level >= 1 dB), C's pedal alone from B's; the big preludes' B wider (side/mid energy) and brighter in the mix than A.
//  4. nothing masked: in each full mix every line keeps a clear pitch (share >= 60% and within 10 points of the line alone).
//  5. the bass audible on the phone model (measure.py: the pedal alone at most 6 LU under the loudest other line alone, D645).
const fs = require('fs');
const path = require('path');
const [dir, phoneJson, outFile] = process.argv.slice(2);
const { EX, TRIO, BIG } = require('./make-clips.cjs');
const all = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../touch/more-bach.json'), 'utf8'));
const SR = 32000;
const load = (k) => {
  const j = JSON.parse(fs.readFileSync(`${dir}/${k}.json`));
  const b = fs.readFileSync(`${dir}/${k}.f32`); const s = new Float32Array(b.buffer, b.byteOffset, b.length / 4);
  const m = new Float32Array(s.length / 2), side = new Float32Array(s.length / 2); let pk = 0;
  for (let i = 0; i < m.length; i++) { m[i] = (s[2 * i] + s[2 * i + 1]) / 2; side[i] = (s[2 * i] - s[2 * i + 1]) / 2; pk = Math.max(pk, Math.abs(s[2 * i]), Math.abs(s[2 * i + 1])); }
  j.x = m; j.side = side; j.peak = pk; return j;
};
function mag(x, i0, n, f) {
  let re = 0, im = 0; const w = 2 * Math.PI * f / SR;
  for (let i = 0; i < n; i++) { const h = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1)); const v = x[i0 + i] * h; re += v * Math.cos(w * i); im -= v * Math.sin(w * i); }
  return Math.hypot(re, im) / n;
}
const rms = (x, t0, t1) => { const i0 = Math.max(0, Math.round(t0 * SR)), i1 = Math.min(x.length, Math.round(t1 * SR)); let s = 0; for (let i = i0; i < i1; i++) s += x[i] ** 2; return Math.sqrt(s / Math.max(1, i1 - i0)); };
const db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
let A4 = 415;
const hz = (midi) => A4 * 2 ** ((midi - 69) / 12);
function clear(x, t0, t1, midi) {
  const i0 = Math.round((t0 + (t1 - t0) * 0.25) * SR), n = Math.min(Math.round((t1 - t0) * 0.5 * SR), 4096);
  if (n < 1200 || i0 + n > x.length) return null;
  let best = 0; for (const c of [-0.25, 0, 0.25]) best = Math.max(best, mag(x, i0, n, hz(midi + c)));
  const fl = []; for (let k = 0; k < 40; k++) fl.push(mag(x, i0, n, 60 * (3000 / 60) ** (k / 39)));
  fl.sort((p, q) => p - q);
  return 20 * Math.log10((best + 1e-12) / (fl[20] + 1e-12));
}
const share = (x, notes) => { const r = notes.map((n) => clear(x, n[0], n[1], n[2])).filter((v) => v !== null); return { n: r.length, ok: r.filter((v) => v >= 10).length / Math.max(1, r.length) }; };
const hiss = (x) => { let hf = 0, tot = 0; const N = 2048; for (let i0 = 0; i0 + N <= x.length; i0 += N * 4) for (let b = 1; b < N / 2; b += 8) { const p = mag(x, i0, N, b * SR / N) ** 2; tot += p; if (b * SR / N > 6000) hf += p; } return hf / tot; };
const centroid = (x) => { let num = 0, den = 0; const N = 2048; for (let i0 = 0; i0 + N <= x.length; i0 += N * 8) for (let b = 1; b < N / 2; b += 4) { const f = b * SR / N, p = mag(x, i0, N, f) ** 2; num += f * p; den += p; } return num / den; };
const energy = (x) => { let s = 0; for (let i = 0; i < x.length; i++) s += x[i] ** 2; return s; };
const phone = phoneJson && fs.existsSync(phoneJson) ? JSON.parse(fs.readFileSync(phoneJson, 'utf8')) : null;
const out = { allOk: true, pieces: {} };
for (const e of EX) {
  const res = []; const say = (name, ok, detail) => { res.push({ name, ok, detail }); if (!ok) out.allOk = false; };
  const f = all.find((p) => p.id === e.id);
  const bar = (n) => f.bars.find((b) => b.n === n).on;
  const t0 = bar(e.from), t1 = bar(e.to + 1), sec = (t) => (t - t0) / f.tpq * 60 / e.bpm;
  // each line's written notes in the excerpt (its band chord notes on the same seat included), seconds from the excerpt's start
  const score = f.voices.map((v, vi) => [...v, ...(f.bandVoices ?? []).filter((b) => b.of === vi && !b.as).flatMap((b) => b.notes)]
    .filter((n) => n[0] >= t0 && n[0] < t1).map((n) => [sec(n[0]), sec(Math.min(n[0] + n[1], t1)), n[2]]).filter((n) => n[1] - n[0] >= 0.12 || true));
  const vs = e.kind === 'trio' ? ['A', 'B', 'C'] : ['A', 'B'];
  const lines = f.voices.length;
  const C = {};
  for (const v of vs) { C[v] = load(`${e.id}-${v}`); for (let i = 0; i < lines; i++) C[`${v}${i}`] = load(`${e.id}-${v}-solo${i}`); }
  // 1. note counts
  const counts = score.map((s) => s.length);
  say('every clip holds every line (written notes per line in the excerpt)', counts.every((n) => n > 0), `${f.voiceNames.join(' / ')}: ${counts.join(' / ')} notes, ${Math.round(sec(t1))} s`);
  const bad = Object.entries(C).filter(([, c]) => c.failed || c.stolen);
  say('the renderer failed and stole no notes', bad.length === 0, bad.length ? bad.map(([k, c]) => `${k} failed ${c.failed} stolen ${c.stolen}`).join('; ') : `${Object.keys(C).length} renders`);
  // 2. each line alone
  for (const v of vs) {
    A4 = e.kind === 'big' && v === 'B' ? 465 : 415;
    for (let i = 0; i < lines; i++) {
      const x = C[`${v}${i}`];
      const long = score[i].filter((n) => n[1] - n[0] >= 0.12);
      const sh = share(x.x, long), hs = hiss(x.x);
      const silent = long.filter(([s, en]) => db(rms(x.x, s + 0.01, Math.min(en, s + 0.15))) < -50).length;
      say(`${v}: line ${i} (${f.voiceNames[i]}) alone, a clear pitch at the written notes`, sh.ok >= 0.9, `${(100 * sh.ok).toFixed(0)}% of ${sh.n} notes`);
      say(`${v}: line ${i} alone not silent, little hiss, no clipping`, silent === 0 && hs < 0.05 && x.peak < 0.99, `${silent} silent, hf ${(100 * hs).toFixed(2)}%, peak ${x.peak.toFixed(2)}`);
    }
  }
  // 3. variants differ
  if (e.kind === 'trio') {
    const differs = (a, b) => { const ca = centroid(a), cb = centroid(b), la = db(rms(a, 0, 1e9)), lb = db(rms(b, 0, 1e9)); return [Math.abs(cb / ca - 1) >= 0.1 || Math.abs(lb - la) >= 1, `centroid ${ca.toFixed(0)} -> ${cb.toFixed(0)} Hz; level ${la.toFixed(1)} -> ${lb.toFixed(1)} dB`]; };
    say('B: the right hand alone a different colour from A (flutes to the Principal: centroid or level)', ...differs(C.A0.x, C.B0.x));
    say('B: the pedal alone different from A (soft pedal to Subbass and Principal: centroid or level)', ...differs(C.A2.x, C.B2.x));
    const pB = centroid(C.B2.x), pC = centroid(C.C2.x), lB = db(rms(C.B2.x, 0, 1e9)), lC = db(rms(C.C2.x, 0, 1e9));
    say('C: the pedal alone differs from B\'s (orgPedalSoft: centroid or level)', Math.abs(pC / pB - 1) >= 0.1 || Math.abs(lC - lB) >= 1, `centroid B ${pB.toFixed(0)} Hz, C ${pC.toFixed(0)} Hz; level B ${lB.toFixed(1)}, C ${lC.toFixed(1)} dB`);
    const mA = centroid(C.A.x), mB = centroid(C.B.x), mC = centroid(C.C.x);
    const dB_ = differs(C.A.x, C.B.x), dC_ = (() => { const ca = mA, cc = mC, la = db(rms(C.A.x, 0, 1e9)), lc = db(rms(C.C.x, 0, 1e9)); return [Math.abs(cc / ca - 1) >= 0.05 || Math.abs(lc - la) >= 1, `C: centroid ${ca.toFixed(0)} -> ${cc.toFixed(0)} Hz; level ${la.toFixed(1)} -> ${lc.toFixed(1)} dB`]; })();
    say('B and C: the whole differs from A (mix centroid >= 5% or level >= 1 dB)', (Math.abs(mB / mA - 1) >= 0.05 || dB_[0]) && dC_[0], `A ${mA.toFixed(0)}, B ${mB.toFixed(0)} Hz; ${dB_[1]}; ${dC_[1]}`);
  } else {
    const wA = energy(C.A.side) / energy(C.A.x), wB = energy(C.B.side) / energy(C.B.x), mA = centroid(C.A.x), mB = centroid(C.B.x);
    say('B: the lines placed apart (side/mid energy at least twice A\'s) and the full organ brighter (centroid >= 10% up)', wB >= 2 * wA && mB >= 1.1 * mA, `side/mid A ${wA.toFixed(3)}, B ${wB.toFixed(3)}; centroid A ${mA.toFixed(0)}, B ${mB.toFixed(0)} Hz`);
  }
  // 4. masking
  for (const v of vs) {
    A4 = e.kind === 'big' && v === 'B' ? 465 : 415;
    for (let i = 0; i < lines; i++) {
      const long = score[i].filter((n) => n[1] - n[0] >= 0.12);
      const alone = share(C[`${v}${i}`].x, long).ok, mix = share(C[v].x, long).ok;
      say(`${v} mix: line ${i} (${f.voiceNames[i]}) keeps a clear pitch (not masked)`, mix >= 0.6 && mix >= alone - 0.1, `${(100 * mix).toFixed(0)}% in the mix, ${(100 * alone).toFixed(0)}% alone`);
    }
  }
  // 5. the bass on the phone model
  if (phone) for (const v of vs) {
    const ph = (i) => phone[`${e.id}-${v}-solo${i}`].phone;
    const others = Array.from({ length: lines - 1 }, (_, i) => ph(i)), gap = Math.max(...others) - ph(lines - 1);
    say(`${v}: the pedal audible on the phone model (gap <= 6 LU)`, gap <= 6, `${gap.toFixed(1)} LU (lines alone ${[...others, ph(lines - 1)].map((l) => l.toFixed(1)).join(' / ')} LUFS)`);
    out.pieces[e.id] = { ...(out.pieces[e.id] ?? {}), [`${v}phone`]: { full: phone[`${e.id}-${v}`].full, phone: phone[`${e.id}-${v}`].phone } };
  }
  out.pieces[e.id] = { ...(out.pieces[e.id] ?? {}), res };
  for (const r of res) console.log(r.ok ? 'PASS' : 'FAIL', e.id, '-', r.name, '|', r.detail);
}
void TRIO; void BIG;
fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
console.log(out.allOk ? 'ALL PASS' : 'SOME FAIL');
