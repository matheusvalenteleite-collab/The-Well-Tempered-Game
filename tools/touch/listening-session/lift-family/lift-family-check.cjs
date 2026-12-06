// LIFT FAMILY STUDY machine checks (D1967; sessions cannot hear). usage: node lift-family-check.cjs <render dir> [out CHECK.md]
// Clips per family: A no lift, B the family's means (entries 0/0 dB), C = B + 1.5 dB on the player's own subject entries. Stems: sA<v>, sB<v> (voice v alone).
// Writes CHECK.md, CHECK.json and <dir>/gains.json (one overall gain per family for A, one for B and C: B's RMS equals A's).
const fs = require('fs');
const C = require('../lift-study/common.cjs');
const { SR, hz, db, load, written, match, gz, rms } = C;
const FAMS = require('./families.json'), FUGUES = require('../lift-study/fugues.json');
const dir = process.argv[2], outMd = process.argv[3] || `${__dirname}/CHECK.md`;
const report = { ok: true, families: [] }, gains = {};
const med = (a) => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; };
const r2 = (x) => (Number.isFinite(x) ? +x.toFixed(2) : null);
const peak = (j) => { let p = 0; for (let i = 0; i < j.L.length; i++) p = Math.max(p, Math.abs(j.L[i]), Math.abs(j.R[i])); return p; };
const meanRms = (j, from) => rms(j.m, from, j.m.length - from);
// a note's window in a stem: [s, e) seconds of the PCM clock (the score's seconds, as match() uses)
const seg = (x, s, e) => [Math.max(0, Math.round(s * SR)), Math.max(0, Math.round((e - s) * SR))];
/** Spectral centroid (Hz, 150-9000, power-weighted) of the note's first 0.25 s after the attack, by Goertzel on a 1/6-octave grid. */
const centroid = (x, s, e) => { const [i0, n0] = seg(x, s + 0.02, Math.min(e, s + 0.27)); const n = Math.min(n0, 8000); if (n < 800 || i0 + n > x.length) return NaN; let a = 0, b = 0; for (let f = 150; f < 9000; f *= 2 ** (1 / 6)) { const p = gz(x, i0, n, f); a += p * f; b += p; } return b > 0 ? a / b : NaN; };
/** Spectral centroid of the note's first 60 ms (the 'bite': a crisp attack is a brief lift of the high shelf). */
const bite = (x, s, e) => { const [i0, n] = seg(x, s, Math.min(e, s + 0.06)); if (n < 800 || i0 + n > x.length) return NaN; let a = 0, b = 0; for (let f = 150; f < 9000; f *= 2 ** (1 / 6)) { const p = gz(x, i0, n, f); a += p * f; b += p; } return b > 0 ? a / b : NaN; };
/** Attack time (ms): from 10% to 90% of the peak of the 2-ms-smoothed envelope in the note's first 0.2 s. */
const attack = (x, s, e) => { const [i0, n] = seg(x, s - 0.005, Math.min(e, s + 0.2)); if (n < 400 || i0 + n > x.length) return NaN; const w = 64, env = []; for (let i = 0; i + w < n; i += 16) { let t = 0; for (let k = 0; k < w; k++) t += Math.abs(x[i0 + i + k]); env.push(t / w); } const mx = Math.max(...env); if (mx < 1e-4) return NaN; const a = env.findIndex((v) => v >= 0.1 * mx), b = env.findIndex((v) => v >= 0.9 * mx); return (b - a) * 16 / SR * 1000; };
/** Pitch wobble (cents, standard deviation) of a sustained note by Goertzel pitch tracking of the fundamental, 60-ms frames each 20 ms from 0.15 s in. */
const wobble = (x, s, e, midi) => { const f0 = hz(midi), tr = []; for (let t = s + 0.15; t + 0.06 < e; t += 0.02) { const [i0, n] = seg(x, t, t + 0.06); if (i0 + n > x.length) break; let best = 0, bp = -1; const cs = []; for (let c = -60; c <= 60; c += 5) { const p = gz(x, i0, n, f0 * 2 ** (c / 1200)); cs.push([c, p]); if (p > bp) { bp = p; best = c; } } tr.push(best); } if (tr.length < 12) return NaN; const m = tr.reduce((a, b) => a + b) / tr.length; return Math.sqrt(tr.reduce((a, b) => a + (b - m) ** 2, 0) / tr.length); };
const checks6 = (J, F, ws, pre, r, fail) => {
  const off = (j) => j.first - (j.preroll ?? 0);
  for (let v = 0; v < F.voices; v++) {
    const S = J[`${pre}${v}`], x = S.m, o = off(S); let n = 0, ok = 0, silent = 0, hissy = 0; const bad = [];
    const chords = new Map(); for (const w of ws.filter((w) => w.v === v)) chords.set(w.tick, [...(chords.get(w.tick) ?? []), w.midi]);
    for (const s of S.notes) { const w = ws.find((w) => w.v === v && w.midi === s.midi && Math.abs(s.at - o - w.s) < 0.06); if (!w) continue;
      const i0 = Math.round((s.at - o + 0.012) * SR), len = Math.round(Math.min(0.08, Math.max(0.04, s.dur * 0.8)) * SR); if (i0 + len > x.length) continue; n++;
      if (db(rms(x, i0, len)) < -55) { silent++; continue; }
      const pw = []; for (let m = s.midi - 19; m <= s.midi + 19; m++) pw.push([m, gz(x, i0, len, hz(m))]); pw.sort((a, b) => b[1] - a[1]);
      const own = chords.get(w.tick) ?? [s.midi], rank = pw.findIndex((p) => own.includes(p[0]) || own.includes(p[0] - 12) || own.includes(p[0] + 12) || own.includes(p[0] - 19)); /* the note, its octave, or its twelfth (a bowed string's third partial can beat the fundamental) */
      if (gz(x, i0, len, 7000) + gz(x, i0, len, 9000) + gz(x, i0, len, 11000) > gz(x, i0, len, hz(s.midi))) hissy++;
      if (rank <= 2) ok++; else bad.push(`${s.midi}@${s.at.toFixed(2)} rank ${rank}`); }
    r.check6[`${pre}${v}`] = { notes: n, clear: ok, silent, hissy, bad: bad.slice(0, 3) };
    if (!n || ok / n < 0.9 || silent || hissy / n > 0.05) fail(`check 6: ${pre}${v} alone (${ok}/${n} clear, ${silent} silent, ${hissy} hissy)`);
  }
};
for (const fam of FAMS) {
  const F = FUGUES.find((x) => x.id === fam.fugue);
  const r = { key: fam.key, sound: fam.sound, fugue: F.id, name: F.name, player: F.player, fails: [], check6: {}, check7: {}, means: {} };
  const fail = (w) => { r.fails.push(w); report.ok = false; };
  const J = {}; const keys = ['A', 'B', 'C']; for (let v = 0; v < F.voices; v++) keys.push('sA' + v, 'sB' + v);
  for (const k of keys) J[k] = load(dir, `${F.id}-${k}`);
  if (Object.values(J).some((x) => !x)) { fail('renders missing'); report.families.push(r); continue; }
  const A = J.A, ws = written(A, F.id), off = (j) => j.first - (j.preroll ?? 0);
  r.secs = +(A.m.length / SR - A.first).toFixed(1);
  if (r.secs < 28 || r.secs > 38) fail(`clip length ${r.secs} s outside 28-38`);
  // (1) note counts
  r.check1 = {};
  for (const k of 'ABC') {
    const m = match(J[k], ws), o = off(J[k]), un = m.out.filter((x) => !x.w);
    const orn = un.filter((x) => ws.some((w) => x.n.at - o >= w.s - 0.02 && x.n.at - o <= w.e && Math.abs(x.n.midi - w.midi) <= 2));
    const trilled = m.missing.filter((w) => un.filter((x) => x.n.at - o >= w.s - 0.02 && x.n.at - o < w.e && Math.abs(x.n.midi - w.midi) <= 2).length >= 3);
    r.check1[k] = { written: ws.length, sent: J[k].notes.length, ornamentExtras: orn.length, stray: un.length - orn.length, missing: m.missing.length - trilled.length, playedAsTrill: trilled.length };
    if (r.check1[k].missing || un.length - orn.length) fail(`check 1: ${k} notes missing or stray`);
    if (J[k].notes.length !== A.notes.length) fail(`check 1: ${k} sends ${J[k].notes.length} notes, A ${A.notes.length}`);
  }
  // classes of the notes (from B's log: subject-side "subj", others-side "other", unchanged "plain"; band or player)
  const cls = new Map(); for (let v = 0; v < F.voices; v++) for (const x of J['sB' + v].fam ?? []) cls.set(x.v + ':' + x.on, x);
  // (2) per voice, B against A note by note: timing from the logs, sound from the stems
  const pairs = [];
  for (let v = 0; v < F.voices; v++) {
    const a = J['sA' + v], b = J['sB' + v], ma = match(a, ws.filter((w) => w.v === v)), mb = match(b, ws.filter((w) => w.v === v)), wv = ws.filter((w) => w.v === v);
    const na = new Map(), nb = new Map(); ma.out.forEach((x) => x.w && na.set(x.w, x.n)); mb.out.forEach((x) => x.w && nb.set(x.w, x.n));
    for (const w of wv) { const x = na.get(w), y = nb.get(w), c = cls.get(w.v + ':' + w.tick); if (x && y && c) pairs.push({ w, a: x, b: y, c, v, player: v === F.player }); }
  }
  const sel = (f) => pairs.filter(f), ms = (x) => x * 1000;
  // joined/entry facts from the score
  const piece = C.piece(F.id);
  const heads = piece.entries.filter((e) => e.notes.length).map((e) => ({ v: e.voice, on: e.notes[0][0], end: e.end }));
  const isHead = (p) => heads.some((h) => h.v === p.v && h.on === p.w.tick);
  const sound = (p, which, f) => { const j = J[(which === 'a' ? 'sA' : 'sB') + p.v], n = which === 'a' ? p.a : p.b, o = off(j); return f(j.m, n.at - o, n.at - o + n.dur, n.midi); };
  const both = (ps, f, sub) => { const d = ps.map((p) => { const a = sound(p, 'a', f), b = sound(p, 'b', f); return sub ? b - a : b / a; }); return { n: d.filter(Number.isFinite).length, median: r2(med(d)) }; };
  // (c) level by class (RMS over the notes' windows, B against A, each voice alone): reported, and the harpsichord's must be flat
  const lvl = (ps) => { let ea = 0, eb = 0, sa = 0, sb = 0; for (const p of ps) { const wa = [p.w.s, p.w.e]; const ja = J['sA' + p.v], jb = J['sB' + p.v]; const wb = written(jb, F.id).find((x) => x.v === p.v && x.tick === p.w.tick) ?? p.w;
    const en = (j, w) => { const [i0, n] = seg(j.m, w.s, w.e); let e = 0; for (let i = 0; i < n; i++) e += (j.m[i0 + i] ?? 0) ** 2; return [e, n / SR]; }; const [x1, y1] = en(ja, p.w), [x2, y2] = en(jb, wb); ea += x1; sa += y1; eb += x2; sb += y2; } return sa && sb && ea > 0 && eb > 0 ? r2(10 * Math.log10((eb / sb) / (ea / sa))) : null; };
  r.levelDb = { subj: lvl(sel((p) => p.c.cls === 'subj')), other: lvl(sel((p) => p.c.cls === 'other')) };
  const band = (f) => sel((p) => !p.player && f(p)), play = (f) => sel((p) => p.player && f(p));
  // The player's timing and articulation are never touched (coordinator condition 3)
  const pt = sel((p) => p.player).map((p) => Math.max(Math.abs(ms(p.b.at - p.a.at)), Math.abs(ms(p.b.dur - p.a.dur))));
  r.means.playerTimingMaxChangeMs = r2(Math.max(0, ...pt));
  if (pt.length && Math.max(...pt) > 0.6) fail(`condition 3: the player's own timing or length changes (${r.means.playerTimingMaxChangeMs} ms)`);
  const dAt = (ps) => r2(med(ps.map((p) => ms(p.b.at - p.a.at)))), dDur = (ps) => r2(med(ps.map((p) => ms(p.b.dur - p.a.dur))));
  const expect = (name, got, ok, why) => { r.means[name] = got; if (!ok) fail(`means: ${name} not shown (${JSON.stringify(got)}; wanted ${why})`); };
  const bandSubj = band((p) => p.c.cls === 'subj'), bandOther = band((p) => p.c.cls === 'other');
  if (fam.key === 'harpsichord') {
    expect('leanMs (band subject first notes start later)', { n: band(isHead).length, medianMs: dAt(band(isHead)) }, band(isHead).length && dAt(band(isHead)) >= 30 && dAt(band(isHead)) <= 50, '30-50 ms');
    const joined = bandSubj.filter((p) => !isHead(p) || true).filter((p) => p.b.dur - p.a.dur > 0.01);
    expect('fuller legato (band subject notes held longer)', { n: joined.length, medianMs: dDur(joined) }, joined.length >= 3 && dDur(joined) >= 20, '>= 20 ms');
    const det = bandOther.filter((p) => p.b.dur - p.a.dur < -0.005);
    expect('detached touch / released before the entry (others shorter)', { n: det.length, of: bandOther.length, medianMs: dDur(det) }, det.length >= 3 && dDur(det) <= -10, '>= 3 notes, median <= -10 ms');
    expect('no level change (touch and timing only)', r.levelDb, [r.levelDb.subj, r.levelDb.other].every((x) => x === null || Math.abs(x) <= 0.5), '|dB| <= 0.5');
  } else if (fam.key === 'piano') {
    const hs = both(bandSubj, centroid, false), ho = both(bandOther, centroid, false);
    expect('firm touch: band subject notes brighter (centroid B/A)', hs, hs.n >= 3 && hs.median >= 1.08, '>= 1.08');
    expect('soft touch: band others rounder (centroid B/A)', ho, ho.n >= 3 && ho.median <= 0.95, '<= 0.95');
    const ph = both(play((p) => p.c.cls === 'subj'), centroid, false);
    expect('the player\'s subject voiced firmer (centroid B/A)', ph, ph.n >= 2 && ph.median >= 1.08, '>= 1.08');
    expect('melody lead (band subject notes early)', { n: bandSubj.length, medianMs: dAt(bandSubj) }, dAt(bandSubj) <= -12 && dAt(bandSubj) >= -20, '-20..-12 ms');
    expect('pedal: not modelled in this sound, so none is lifted', 'by omission', true, '');
  } else if (fam.key === 'strings') {
    const hs = both(bandSubj, centroid, false), ho = both(bandOther, centroid, false);
    expect('subject nearer the bridge (centroid B/A)', hs, hs.n >= 3 && hs.median >= 1.08, '>= 1.08');
    expect('others sul tasto (centroid B/A)', ho, ho.n >= 3 && ho.median <= 0.95, '<= 0.95');
    const ba = both(bandSubj, bite, false);
    expect('bite at the start (centroid of the first 60 ms, B/A)', ba, ba.n >= 3 && ba.median >= 1.05, '>= 1.05');
    const longS = band((p) => p.c.cls === 'subj' && p.b.dur >= 0.45), vw = both(longS, (x, s, e, m) => wobble(x, s, e, m), true);
    expect('warm vibrato on long subject notes (pitch wobble, cents B-A)', vw, vw.n >= 1 && vw.median >= 3, '>= 3 cents');
    const cut = band((p) => p.c.cls !== 'subj').filter((p) => p.b.dur - p.a.dur < -0.01);
    expect('bow change before the entry (others cut)', { n: cut.length, medianMs: dDur(cut) }, cut.length >= 2 && dDur(cut) <= -10, '>= 2 notes, <= -10 ms');
    const pl = both(play((p) => p.c.cls === 'subj'), centroid, false);
    expect('the player\'s subject nearer the bridge (colour only)', pl, pl.n >= 2 && pl.median >= 1.08, '>= 1.08');
  } else if (fam.key === 'oboe') {
    const ba = both(band(isHead), bite, false);
    expect('clear tongued start (centroid of the first 60 ms, B/A)', ba, ba.n >= 2 && ba.median >= 1.05, '>= 1.05');
    const cut = band((p) => p.c.cls !== 'subj').filter((p) => p.b.dur - p.a.dur < -0.02);
    expect('others breathe (gap at the end of a long note under the entry)', { n: cut.length, medianMs: dDur(cut) }, cut.length >= 2 && dDur(cut) <= -30, '>= 2 notes, <= -30 ms');
    const pa = both(play(isHead), bite, false);
    expect('the player\'s first note tongued (centroid of the first 60 ms, B/A)', pa, pa.n >= 1 && pa.median >= 1.05, '>= 1.05');
  } else if (fam.key === 'organ') {
    const reed = pairs.filter((p) => cls.get(p.v + ':' + p.w.tick).cls === 'subj'), flute = pairs.filter((p) => cls.get(p.v + ':' + p.w.tick).cls === 'other');
    const hs = both(reed, centroid, false), ho = both(flute, centroid, false);
    expect('solo colour: reed stretches brighter than the principal (centroid B/A)', hs, hs.n >= 3 && hs.median >= 1.08, '>= 1.08');
    expect('others on the gentler flute (centroid B/A)', ho, ho.n >= 3 && ho.median <= 0.95, '<= 0.95');
    const det = bandOther.filter((p) => p.b.dur - p.a.dur < -0.005);
    expect('articulated touch of the others during an entry (shorter notes)', { n: det.length, medianMs: dDur(det) }, det.length >= 3 && dDur(det) <= -10, '>= 3 notes, <= -10 ms');
    // one registration per stretch: consecutive notes of a voice with no rest between share a class
    let breaks = 0; for (let v = 0; v < F.voices; v++) { let end = -1, c0 = null; for (const w of ws.filter((w) => w.v === v).sort((a, b) => a.s - b.s)) { const c = cls.get(v + ':' + w.tick); if (!c) continue; if (end < 0 || w.s > end + 0.02) c0 = c.cls; else if (c.cls !== c0) breaks++; end = Math.max(end, w.e); } }
    expect('one registration for a whole stretch (changes in mid-line)', { changes: breaks }, breaks === 0, '0');
    // a reed stretch sounding while another voice's entry begins
    const over = []; for (const h of heads) for (let v = 0; v < F.voices; v++) { if (v === h.v) continue; const w = ws.find((w) => w.v === v && w.s < ws.find((x) => x.v === h.v && x.tick === h.on)?.s && w.e > ws.find((x) => x.v === h.v && x.tick === h.on)?.s); if (w && cls.get(v + ':' + w.tick)?.cls === 'subj') over.push(`voice ${v} bar-time ${w.s.toFixed(1)}s`); }
    r.means.reedStretchesSoundingAtAnotherEntry = over.length;
  }
  // (3) levels: one overall gain per clip, B's RMS equals A's (within 0.5 dB); C keeps B's gain
  const first = Math.round(A.first * SR), rA = meanRms(A, first), rB = meanRms(J.B, first), rC = meanRms(J.C, first);
    const gA = 10 ** (-22 / 20) / rA, gB = gA * rA / rB;
  const fin = { A: peak(A) * gA, B: peak(J.B) * gB, C: peak(J.C) * gB };
  const sc = Math.min(1, 10 ** (-1.2 / 20) / Math.max(fin.A, fin.B, fin.C)); // keep every peak below -1 dBFS
  gains[fam.key] = { A: gA * sc, B: gB * sc, C: gB * sc };
  r.levels = { rawRmsDbBvsA: r2(db(rB / rA)), rawRmsDbCvsA: r2(db(rC / rA)), gainDbA: r2(db(gains[fam.key].A)), gainDbB: r2(db(gains[fam.key].B)),
    finalRmsDb: { A: r2(db(rA * gains[fam.key].A)), B: r2(db(rB * gains[fam.key].B)), C: r2(db(rC * gains[fam.key].C)) }, finalPeakDbfs: { A: r2(db(peak(A) * gains[fam.key].A)), B: r2(db(peak(J.B) * gains[fam.key].B)), C: r2(db(peak(J.C) * gains[fam.key].C)) } };
  if (Math.abs(r.levels.finalRmsDb.B - r.levels.finalRmsDb.A) > 0.5) fail('check: B total RMS differs from A by more than 0.5 dB');
  if (Math.max(...Object.values(r.levels.finalPeakDbfs)) > -1) fail('check: a peak above -1 dBFS');
  // C against B: +1.5 dB on the player's own subject notes, nothing else
  { const mb = match(J.B, ws), mc = match(J.C, ws), nb = new Map(), nc = new Map(); mb.out.forEach((x) => x.w && nb.set(x.w, x.n)); mc.out.forEach((x) => x.w && nc.set(x.w, x.n));
    const d = { subj: [], rest: [] }; let tim = 0;
    for (const w of ws) { const b = nb.get(w), c = nc.get(w); if (!b || !c) continue; if (ws.some((x) => x !== w && x.midi === w.midi && Math.abs(x.s - w.s) < 0.03)) continue; /* a unison of two voices cannot be told apart by the matcher */ const isSubj = w.v === F.player && heads.some((h) => h.v === w.v && w.tick >= h.on && w.tick < h.end); (isSubj ? d.subj : d.rest).push(20 * Math.log10((c.level ?? 1) / (b.level ?? 1))); if (Math.abs(c.at - b.at) > 1e-6 || Math.abs(c.dur - b.dur) > 1e-6) tim++; }
    r.cVsB = { playerSubject: { n: d.subj.length, min: r2(Math.min(...d.subj)), max: r2(Math.max(...d.subj)) }, others: { n: d.rest.length, min: r2(Math.min(0, ...d.rest)), max: r2(Math.max(0, ...d.rest)) }, timingChanges: tim };
    if (!d.subj.length || Math.abs(r.cVsB.playerSubject.min - 1.5) > 0.1 || Math.abs(r.cVsB.playerSubject.max - 1.5) > 0.1) fail(`check: C is not +1.5 dB on the player's subject notes (${r.cVsB.playerSubject.min}..${r.cVsB.playerSubject.max})`);
    if (Math.abs(r.cVsB.others.min) > 0.05 || Math.abs(r.cVsB.others.max) > 0.05 || tim) fail('check: C differs from B outside the player\'s subject notes'); }
  // (6) each voice alone sounds as notes: A and B stems
  checks6(J, F, ws, 'sA', r, fail); checks6(J, F, ws, 'sB', r, fail);
  // (7) masking: each B voice's own fundamental against the sum of the other B stems; the bass (lowest voice) audible
  for (const pre of ['sA', 'sB']) for (let v = 0; v < F.voices; v++) {
    const S = J[pre + v], sn = S, o = off(S), O = new Float32Array(S.m.length); for (let u = 0; u < F.voices; u++) if (u !== v) for (let i = 0; i < O.length; i++) O[i] += J[pre + u].m[i];
    const all = []; let unis = 0;
    for (const s of sn.notes) { const wi = ws.findIndex((w) => w.v === v && w.midi === s.midi && Math.abs(s.at - o - w.s) < 0.06); if (wi < 0) continue;
      const i0 = Math.round((s.at - o + 0.012) * SR), len = Math.round(Math.min(0.08, Math.max(0.04, s.dur * 0.8)) * SR); if (i0 + len > S.m.length) continue;
      const f0 = hz(s.midi); let a = 0, q = 0; for (const h of [1, 2, 3]) { a += gz(S.m, i0, len, f0 * h); q += Math.max(gz(O, i0, len, f0 * h), gz(O, i0, len, f0 * h * 2 ** (1 / 24)), gz(O, i0, len, f0 * h * 2 ** (-1 / 24))); } /* the voice's first three partials against the others at the same places (a reed's weak fundamental still counts) */
      const wn = ws[wi]; if (ws.some((x) => x.v !== v && x.midi === wn.midi && x.s < wn.e && x.e > wn.s)) { unis++; continue; } all.push(db(a) - db(q)); }
    r.check7[pre + v] = { notes: all.length, masked: all.filter((d) => d < 0).length, medianSepDb: r2(med(all)), unisonsLeftOut: unis };
    const fr = all.filter((d) => d < 0).length / Math.max(1, all.length); (r.maskFrac ??= {})[pre + v] = fr;
    // no line may mask the others: the voice must be no more masked in B than in A (the plain A already has its own unisons and doublings), and its median separation above 6 dB
    if (!all.length || (pre === 'sB' ? fr > r.maskFrac['sA' + v] + 0.05 : fr > 0.25) || med(all) < 6) fail(`check 7: ${pre}${v} masked`);
  }
  const bass = F.voices - 1; if (r.check7['sB' + bass] && r.check7['sB' + bass].medianSepDb < 0) fail('the bass is not audible (B)');
  report.families.push(r);
}
fs.writeFileSync(outMd.replace(/\.md$/, '.json'), JSON.stringify(report, null, 1));
fs.writeFileSync(`${dir}/gains.json`, JSON.stringify(gains, null, 1));
const L = ['# Lift family study: machine checks', '', `Result: **${report.ok ? 'ALL PASS' : 'FAILURES (see below)'}**. Produced by \`lift-family-check.cjs\`; full numbers in CHECK.json. Sessions cannot hear: these checks only show that each clip holds what it claims.`, '',
  'A no lift. B the instrument\'s own means (entries 0/0 dB). C = B plus +1.5 dB on the player\'s own subject entries. Stems are each voice alone.', ''];
for (const r of report.families) {
  L.push(`## ${r.key}: ${r.name} (${r.sound})`, '', `Clip ${r.secs} s. Player voice ${r.player} (0 = top). ${r.fails.length ? '**FAILS: ' + r.fails.join('; ') + '**' : 'All checks pass.'}`, '');
  if (!r.check1) continue;
  L.push('1. Notes written / sent / ornament extras / stray / missing: ' + 'ABC'.split('').map((k) => { const c = r.check1[k]; return `${k} ${c.written}/${c.sent}/${c.ornamentExtras}/${c.stray}/${c.missing}`; }).join(', '), '');
  L.push('2. The means, measured on the voices alone (B against A; the player\'s timing change at most ' + r.means.playerTimingMaxChangeMs + ' ms): ' + Object.entries(r.means).filter(([k]) => k !== 'playerTimingMaxChangeMs').map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join('; '), '');
  L.push(`   Level of the changed notes, B against A (dB, RMS over the notes): subject side ${r.levelDb.subj}, others ${r.levelDb.other}.`, '');
  const v = r.levels; L.push(`3. Level: B is ${v.rawRmsDbBvsA} dB against A before the one overall gain (C ${v.rawRmsDbCvsA}); gains A ${v.gainDbA} dB, B and C ${v.gainDbB} dB; final RMS A ${v.finalRmsDb.A}, B ${v.finalRmsDb.B}, C ${v.finalRmsDb.C} dBFS; peaks ${v.finalPeakDbfs.A} / ${v.finalPeakDbfs.B} / ${v.finalPeakDbfs.C} dBFS. C against B: player's subject notes ${r.cVsB.playerSubject.min}..${r.cVsB.playerSubject.max} dB, other notes ${r.cVsB.others.min}..${r.cVsB.others.max} dB, ${r.cVsB.timingChanges} timing changes.`, '');
  L.push('6. Each voice alone sounds as notes (clear fundamental / notes; sA = A, sB = B): ' + Object.entries(r.check6).map(([k, c]) => `${k} ${c.clear}/${c.notes}${c.silent ? ' silent ' + c.silent : ''}${c.hissy ? ' hissy ' + c.hissy : ''}`).join(', '), '');
  L.push('7. No masking (masked / notes, median separation dB): ' + Object.entries(r.check7).map(([k, c]) => `${k} ${c.masked}/${c.notes} ${c.medianSepDb}`).join(', '), '');
}
fs.writeFileSync(outMd, L.join('\n') + '\n');
console.log(L.join('\n'));
process.exitCode = report.ok ? 0 : 1;
