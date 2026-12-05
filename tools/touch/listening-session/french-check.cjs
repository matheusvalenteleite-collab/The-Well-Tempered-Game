// D1450: the machine checks of the French harpsichord listening page (sessions cannot hear). usage: node french-check.cjs <render dir> <out.json> <piece> [<piece> …]
// From render.cjs's clips with NOTES=1 SCORE=1 (SUF -A today, -B the French ornaments, -C B + the band's spread chords and tenues; -Amel/-Bmel the
// melody alone, -Bacc/-Cacc the accompaniment alone):
// D1452 round two: B below is B2 (each ornament a performance); C is B2 plus the band's manner; round one's B is checked as 'B (round one)'.
//  1. notes: every written note of the passage is sounded in every clip that has its line; B sounds no pitch A does not sound at that point
//     (nothing added: only the signs' own notes, re-timed); B differs from A only inside ornamented notes; C has exactly B's notes, onsets moved
//     at most 0.1 s and lengths held longer.
//  2. each tested line ALONE sounds as notes: per written note (0.12 s or longer) a clear peak at the written pitch against the window's median
//     (>= 10 dB; 90% of notes), not silent, little hiss (above 6 kHz under 5% of the energy), no clipping.
//  3. the tenues ring: in C's accompaniment alone, a held note's pitch at its written end + 0.12 s is louder than in B's (>= 6 dB on 70% of them).
//  4. nothing masked: in each full mix every line's notes keep a clear pitch peak (share within 10 points of the line alone, and >= 60%);
//     the melody in C as clear as in B (within 5 points); levels of A, B, C within 1.5 dB.
const fs = require('fs');
const [dir, outFile, ...pieces] = process.argv.slice(2);
const SR = 32000;
const load = (k) => {
  const j = JSON.parse(fs.readFileSync(`${dir}/${k}.json`));
  const b = fs.readFileSync(`${dir}/${k}.f32`); const s = new Float32Array(b.buffer, b.byteOffset, b.length / 4);
  const m = new Float32Array(s.length / 2); let pk = 0;
  for (let i = 0; i < m.length; i++) { m[i] = (s[2 * i] + s[2 * i + 1]) / 2; pk = Math.max(pk, Math.abs(s[2 * i]), Math.abs(s[2 * i + 1])); }
  j.x = m; j.peak = pk; j.log = j.notes.map((n) => ({ midi: n.midi, at: n.at - j.first, dur: n.dur })); return j;
};
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
function mag(x, i0, n, f) {
  let re = 0, im = 0; const w = 2 * Math.PI * f / SR;
  for (let i = 0; i < n; i++) { const h = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1)); const v = x[i0 + i] * h; re += v * Math.cos(w * i); im -= v * Math.sin(w * i); }
  return Math.hypot(re, im) / n;
}
const rms = (x, t0, t1) => { const i0 = Math.max(0, Math.round(t0 * SR)), i1 = Math.min(x.length, Math.round(t1 * SR)); let s = 0; for (let i = i0; i < i1; i++) s += x[i] ** 2; return Math.sqrt(s / Math.max(1, i1 - i0)); };
const db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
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
const out = { allOk: true, pieces: {} };
for (const id of pieces) {
  const res = []; const say = (name, ok, detail) => { res.push({ name, ok, detail }); if (!ok) out.allOk = false; };
  const C = {}; for (const k of ['A', 'B', 'B2', 'C', 'Amel', 'Bmel', 'B2mel', 'B2acc', 'Cacc']) C[k] = load(`${id}-${k}`);
  C.Bacc = C.B2acc; // D1452: C is B2 plus the band's manner; its baseline is B2
  const Bfull = C.B; C.B = C.B2;
  const score = C.A.score, mel = [0], acc = score.map((_, v) => v).filter((v) => !C.Amel.score || v !== 0);
  const melV = id === 'bwv791' ? [0, 1] : [0], accV = id === 'bwv791' ? [2] : [1, 2];
  const written = (vs) => vs.flatMap((v) => score[v]);
  // 1. notes
  for (const [k, vs] of [['A', [...melV, ...accV]], ['B', [...melV, ...accV]], ['C', [...melV, ...accV]], ['Amel', melV], ['Bmel', melV], ['B2mel', melV], ['Bacc', accV], ['Cacc', accV]]) {
    const miss = written(vs).filter(([s, e, m]) => !C[k].log.some((n) => n.midi === m && n.at >= s - 0.01 && n.at < e));
    say(`${k}: every written note of its lines sounds`, miss.length === 0, miss.length ? miss.slice(0, 6).map((w) => `${w[2]}@${w[0].toFixed(2)}`).join(' ') : `${written(vs).length} written notes`);
  }
  const barOf = (t) => Math.floor(t / C.A.secs * C.A.toBar * 1000) ; // only used as a key, refined below
  const bars = [...new Set(score.flat().map((n) => n[0]))].sort((a, b) => a - b);
  const winOf = (t) => { let w = 0; for (const b of bars) if (b <= t + 1e-6) w = b; return w; };
  const pitchSets = (log, shift) => { const m = new Map(); for (const n of log) { const w = winOf(n.at - shift); (m.get(w) ?? m.set(w, new Set()).get(w)).add(n.midi); } return m; };
  const PA = pitchSets(C.A.log, 0);
  for (const k of ['B']) {
    const P = pitchSets(C[k].log, k === 'C' ? 0.1 : 0);
    const added = []; for (const n of C[k].log) { const w = winOf(n.at - (k === 'C' ? 0.1 : 0)); const near = [...PA.entries()].filter(([t]) => Math.abs(t - w) < 0.6).some(([, s]) => s.has(n.midi)); if (!near) added.push(`${n.midi}@${n.at.toFixed(2)}`); }
    say(`${k}: no pitch that A does not sound at that point (nothing added)`, added.length === 0, added.length ? added.slice(0, 6).join(' ') : 'none added');
    void P;
  }
  const key = (n) => `${n.midi}@${n.at.toFixed(3)}`;
  const inA = new Set(C.A.log.map(key));
  const diffB = C.B.log.filter((n) => !inA.has(key(n)));
  // ornamented spans: written notes during which A sounds more than one note starting inside them at a pitch other than the written one
  // the printed ornaments (french-ornament-list.cjs's orn.json, ORN=<file>): each written note that carries a sign, by its voice; else guessed
  // from A (a note with a neighbour starting inside it).
  const ORNF = process.env.ORN ? JSON.parse(fs.readFileSync(process.env.ORN, 'utf8'))[id] : null;
  const orn = ORNF ? ORNF.map((o) => score[o.voice].find((w) => Math.abs(w[0] - o.at) < 0.06 && w[2] === o.midi)).filter(Boolean)
    : written([...melV, ...accV]).filter(([s, e, m]) => C.A.log.some((n) => n.at > s - 0.005 && n.at < e - 0.01 && n.midi !== m && Math.abs(n.midi - m) <= 2));
  const outside = diffB.filter((n) => !orn.some(([s, e]) => n.at >= s - 0.005 && n.at < e));
  const changed = orn.filter(([s, e]) => diffB.some((n) => n.at >= s - 0.005 && n.at < e));
  say('B differs from A only inside ornamented notes', outside.length === 0 && changed.length > 0, `${changed.length} of ${orn.length} ornamented notes re-timed; ${outside.length} changes elsewhere; notes A ${C.A.log.length}, B ${C.B.log.length}`);
  // and drops none: every pitch A sounds inside an ornamented note, B sounds there too (the sign's own notes, all of them)
  const dropped = orn.filter(([s, e, m]) => { const ps = (log) => new Set(log.filter((n) => n.at >= s - 0.005 && n.at < e - 0.005).map((n) => n.midi)); const a = ps(C.A.log.filter((n) => Math.abs(n.midi - m) <= 4)), b = ps(C.B.log.filter((n) => Math.abs(n.midi - m) <= 4)); return [...a].some((m) => !b.has(m)); });
  say('B keeps every note of each ornament (none dropped)', dropped.length === 0, dropped.length ? dropped.map(([s, , m]) => `${m}@${s.toFixed(2)}`).join(' ') : `all ${orn.length} ornamented notes keep their pitches`);
  out.pieces[id] = { changed: changed.map(([s, e, m]) => [+s.toFixed(2), +e.toFixed(2), m]) };
  // C vs B: onsets moved at most 0.1 s, lengths only longer
  const bl = [...C.B.log].sort((a, b) => a.at - b.at || a.midi - b.midi), cl = [...C.C.log].sort((a, b) => a.at - b.at || a.midi - b.midi);
  let moved = 0, held = 0, bad = 0; const used = new Set();
  for (const n of bl) {
    const j = cl.findIndex((c, i) => !used.has(i) && c.midi === n.midi && c.at >= n.at - 0.001 && c.at <= n.at + 0.1);
    if (j < 0) { bad++; continue; } used.add(j);
    if (cl[j].at > n.at + 0.002) moved++;
    if (cl[j].dur > n.dur + 0.02) held++; else if (cl[j].dur < n.dur - 0.02 && cl[j].at - n.at < 0.002) bad++;
  }
  // (every B note found in C at its pitch, and as many notes: C adds nothing to B, which adds nothing to A)
  say('C differs from B only by onsets spread (<= 0.1 s) and lengths held longer (same notes)', bad === 0 && cl.length === bl.length && moved > 0 && held > 0, `${moved} notes spread, ${held} held as tenues, ${bad} other changes; notes B ${bl.length}, C ${cl.length}`);
  // 2. lines alone sound as notes
  for (const [k, vs] of [['Amel', melV], ['Bmel', melV], ['B2mel', melV], ['Bacc', accV], ['Cacc', accV]]) {
    const sh = share(C[k].x, written(vs)), hs = hiss(C[k].x);
    const silent = written(vs).filter(([s, e]) => db(rms(C[k].x, s + 0.01, Math.min(e, s + 0.15))) < -50).length;
    say(`${k} alone: a clear fundamental at the written pitch`, sh.ok >= 0.9, `${(100 * sh.ok).toFixed(0)}% of ${sh.n} notes`);
    say(`${k} alone: not silent under notes, little hiss, no clipping`, silent === 0 && hs < 0.05 && C[k].peak < 0.99, `${silent} silent, hf ${(100 * hs).toFixed(2)}%, peak ${C[k].peak.toFixed(2)}`);
    out.pieces[id][k] = +(100 * sh.ok).toFixed(0);
  }
  // 3. tenues ring
  // (a held note paired with B's same note: same pitch, C's onset 0 to 0.1 s later, B's at least 0.15 s long: never an ornament's quick part)
  const pairB = (c) => C.B.log.find((n) => n.midi === c.midi && c.at - n.at >= -0.001 && c.at - n.at <= 0.1 && n.dur >= 0.15);
  const ten = C.C.log.map((c) => ({ c, b: pairB(c) })).filter(({ c, b }) => b && c.dur > b.dur + 0.15);
  const ring = ten.filter(({ c, b }) => { const t = b.at + b.dur + 0.12; if (t + 0.1 > c.at + c.dur) return false; const i0 = Math.round(t * SR), n = 2048; return 20 * Math.log10((mag(C.Cacc.x, i0, n, hz(c.midi)) + 1e-12) / (mag(C.Bacc.x, i0, n, hz(c.midi)) + 1e-12)) >= 6; });
  const testable = ten.filter(({ c, b }) => b.at + b.dur + 0.22 <= c.at + c.dur);
  say('C: the held notes ring on past their written end (accompaniment alone, against B)', testable.length > 0 && ring.length / testable.length >= 0.7, `${ring.length} of ${testable.length} measurable tenues >= 6 dB louder after the written end`);
  // 4. masking
  for (const k of ['A', 'B', 'C']) for (const v of [...melV, ...accV]) {
    const alone = share((melV.includes(v) ? C[k === 'A' ? 'Amel' : 'B2mel'] : C[k === 'C' ? 'Cacc' : 'Bacc']).x, score[v]).ok;
    const mix = share(C[k].x, score[v]).ok;
    say(`${k} mix: line ${v} keeps a clear pitch (not masked)`, mix >= 0.6 && mix >= alone - 0.1, `${(100 * mix).toFixed(0)}% in the mix, ${(100 * alone).toFixed(0)}% alone`);
  }
  const mB = share(C.B.x, written(melV)).ok, mC = share(C.C.x, written(melV)).ok;
  say('C: the melody as clear as in B (the spread chords do not smear it)', mC >= mB - 0.05, `C ${(100 * mC).toFixed(0)}%, B ${(100 * mB).toFixed(0)}%`);
  // D1452: no two ornaments of a kind played alike in B2 (lean, count, every beat's length to 5 ms); B (round one) counted for comparison.
  const melW = written(melV);
  const sig = (log, [s0, e0, m]) => { const ps = log.filter((n) => n.at >= s0 - 0.005 && n.at < e0 - 0.005 && Math.abs(n.midi - m) <= 2).sort((a, b) => a.at - b.at); return ps.length < 3 ? null : ps.length + ':' + ps.slice(0, -1).map((n) => Math.round(n.dur * 200)).join(','); };
  const seenSpan = new Set(); const uniq = (w) => { const k = w[0].toFixed(2) + ':' + w[2]; if (seenSpan.has(k)) return false; seenSpan.add(k); return true; }; // a unison of two voices is one ornament heard
  const trillSpans = orn.filter((w) => melW.includes(w) && C.A.log.filter((n) => n.at >= w[0] - 0.005 && n.at < w[1] - 0.005 && Math.abs(n.midi - w[2]) <= 2).length >= 6);
  const mordSpans = orn.filter((w) => melW.includes(w) && !trillSpans.includes(w));
  seenSpan.clear(); const tS = trillSpans.filter(uniq); seenSpan.clear(); const mS = mordSpans.filter(uniq);
  const dup = (log, spans) => { const seen = new Map(); let d = 0; for (const w of spans) { const g = sig(log, w); if (!g) continue; if (seen.has(g)) d++; else seen.set(g, 1); } return { d, n: spans.length }; };
  for (const [what, spans] of [['trills', tS], ['other ornaments', mS]]) {
    const b2 = dup(C.B2.log, spans), b1 = dup(Bfull.log, spans);
    say(`B2: no two ${what} played alike`, b2.d === 0, `${b2.n} ${what}: ${b2.d} repeats in B2 (round one's B: ${b1.d} repeats)`);
  }
  const lean = (log, w) => { const ps = log.filter((n) => n.at >= w[0] - 0.005 && n.at < w[1] - 0.005 && n.midi > w[2] && n.midi - w[2] <= 2).sort((a, b) => b.dur - a.dur); return ps[0] ? Math.round(ps[0].dur * 1000) : 0; };
  out.pieces[id].trills = trillSpans.map((w) => ({ at: +w[0].toFixed(2), len: +(w[1] - w[0]).toFixed(2), leanA: lean(C.A.log, w), leanB: lean(Bfull.log, w), leanB2: lean(C.B2.log, w), countA: sig(C.A.log, w)?.split(':')[0], countB: sig(Bfull.log, w)?.split(':')[0], countB2: sig(C.B2.log, w)?.split(':')[0] }));
  const diffB2B = C.B2.log.filter((n) => !new Set(Bfull.log.map(key)).has(key(n))).length;
  say('B2 differs from round one\'s B (a new performance, not the same template)', diffB2B > 0, `${diffB2B} notes timed differently from B`);
  for (const [k, kk] of [['B (round one)', Bfull]]) { const added = kk.log.filter((n) => ![...PA.entries()].filter(([t]) => Math.abs(t - winOf(n.at)) < 0.6).some(([, ss]) => ss.has(n.midi))); say(`${k}: nothing added`, added.length === 0, `${added.length} added`); }
  const L = ['A', 'B', 'C'].map((k) => db(rms(C[k].x, 0, C[k].x.length / SR)));
  say('A, B2, C at the same level (within 1.5 dB)', Math.max(...L) - Math.min(...L) <= 1.5, L.map((l) => l.toFixed(1)).join(' / ') + ' dB');
  void barOf; void mel; void acc;
  out.pieces[id].res = res;
  for (const r of res) console.log(r.ok ? 'PASS' : 'FAIL', id, '-', r.name, '|', r.detail);
}
fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
console.log(out.allOk ? 'ALL PASS' : 'SOME FAIL');
