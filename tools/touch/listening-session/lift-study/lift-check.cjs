// LIFT STUDY machine checks (modelled on ../thin-trial-check.cjs; sessions cannot hear). usage: node lift-check.cjs <render dir> [out CHECK.md]
// Versions: A no lift, B as now (player +2 dB, band +1), C player only (+2/0), D performer's lift (time and touch, no dB),
// E engineer's carve (offline, from A's stems). Stems: <id>-s<v> (voice v alone, entries 0 dB), <id>-Es<v> (same stem, carved).
const fs = require('fs');
const C = require('./common.cjs');
const { SR, FUGUES, hz, db, load, written, entriesOf, match, gz, rms } = C;
const dir = process.argv[2], outMd = process.argv[3] || `${__dirname}/CHECK.md`;
const report = { ok: true, fugues: [] };
const med = (a) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; };
const f1 = (x) => (Number.isFinite(x) ? (+x.toFixed(2)).toString() : 'n/a');
for (const F of FUGUES) {
  const r = { id: F.id, name: F.name, player: F.player, fails: [], notes: [] };
  const fail = (w) => { r.fails.push(w); report.ok = false; };
  const J = {}; for (const k of 'ABCDE') J[k] = load(dir, `${F.id}-${k}`);
  if (Object.values(J).some((x) => !x)) { fail('renders missing'); report.fugues.push(r); continue; }
  const A = J.A, ws = written(A, F.id), ent = entriesOf(A, F.id), off = (j) => j.first - (j.preroll ?? 0);
  r.secs = +(A.m.length / SR - A.first).toFixed(1);
  r.entries = ent.map((e) => ({ voice: e.v, form: e.form, bar: e.bar, player: e.v === F.player, whole: e.whole, headIn: e.headIn, headAt: +e.notes[0].s.toFixed(2), notes: e.notes.length }));
  if (r.secs < 25 || r.secs > 40) fail(`clip length ${r.secs} s outside 25-40`);
  if (ent.length < 2 || !ent.some((e) => e.v === F.player)) fail('needs >= 2 entries and one in the player voice');
  // note key per written note: which entry (player / band) it belongs to
  const kind = new Array(ws.length).fill('other'), entryOf = new Array(ws.length).fill(-1);
  ent.forEach((e, ei) => e.notes.forEach((n) => { const i = ws.findIndex((w) => w.v === e.v && w.tick === n.tick && w.midi === n.midi); if (i >= 0) { kind[i] = e.v === F.player ? 'player' : 'band'; entryOf[i] = ei; } }));
  // (1) note counts, once each, every version A-D (E is A's note log: it is built from A's stems)
  const M = {}; r.check1 = {};
  for (const k of 'ABCD') {
    const m = M[k] = match(J[k], ws), o = off(J[k]);
    const un = m.out.filter((x) => !x.w);
    const orn = un.filter((x) => ws.some((w) => x.n.at - o >= w.s - 0.02 && x.n.at - o <= w.e && Math.abs(x.n.midi - w.midi) <= 2));
    // A written trill (printed, always played) sounds as its alternating notes in place of the one long written note: that note is not missing.
    const trilled = m.missing.filter((w) => un.filter((x) => x.n.at - o >= w.s - 0.02 && x.n.at - o < w.e && Math.abs(x.n.midi - w.midi) <= 2).length >= 3);
    r.check1[k] = { written: ws.length, sent: J[k].notes.length, ornamentExtras: orn.length, stray: un.length - orn.length, missing: m.missing.length - trilled.length, playedAsTrill: trilled.length };
    if (r.check1[k].missing || un.length - orn.length) fail(`check 1: ${k} notes missing or stray`);
    if (J[k].notes.length !== A.notes.length) fail(`check 1: ${k} sends ${J[k].notes.length} notes, A ${A.notes.length}`);
  }
  const byW = (m) => { const o = new Array(ws.length).fill(null), un = []; m.out.forEach((x) => (x.w ? (o[x.i] = x.n) : un.push(x.n))); return { o, un }; };
  const mA = byW(M.A);
  // (2) levels: per category, B/C/D vs A in dB (from the note log's level)
  const lv = (n) => n.level ?? 1, dBn = (a, b) => 20 * Math.log10(lv(b) / lv(a));
  r.levels = {};
  for (const k of 'BCD') {
    const mk = byW(M[k]), g = { player: [], band: [], other: [] }; let otherField = 0;
    const dd = ws.map((w, i) => (mA.o[i] && mk.o[i] ? dBn(mA.o[i], mk.o[i]) : null));
    // Two voices sounding the very same pitch at the same moment (a written unison) cannot be told apart in a log: pair the group's changes with its kinds by size.
    const used = new Set(); ws.forEach((w, i) => { if (used.has(i)) return; const grp = ws.map((x, j) => j).filter((j) => ws[j].midi === w.midi && Math.abs(ws[j].s - w.s) < 0.06 && !used.has(j)); grp.forEach((j) => used.add(j));
      if (grp.length > 1) { const vals = grp.map((j) => dd[j]).filter((x) => x !== null).sort((x, y) => y - x), ks = grp.slice().sort((x, y) => ({ player: 2, band: 1, other: 0 }[kind[y]] - { player: 2, band: 1, other: 0 }[kind[x]])); ks.forEach((j, n) => { if (vals[n] !== undefined) dd[j] = vals[n]; }); } });
    ws.forEach((w, i) => { const a = mA.o[i], b = mk.o[i]; if (!a || !b) return; g[kind[i]].push(dd[i]);
      for (const f of ['midi', 'patch', 'sample', 'pan', 'gain', 'vel']) if (JSON.stringify(a[f]) !== JSON.stringify(b[f])) otherField++; });
    const st = (x) => ({ n: x.length, median: +med(x).toFixed(2), min: +Math.min(...x).toFixed(2), max: +Math.max(...x).toFixed(2) });
    r.levels[k] = { player: st(g.player), band: st(g.band), other: st(g.other), otherFieldDiffs: otherField };
    const want = { B: [2, 1, 0], C: [2, 0, 0], D: [0, 0, 0] }[k];
    ['player', 'band', 'other'].forEach((c, ci) => { const x = r.levels[k][c]; if (x.n && (Math.abs(x.min - want[ci]) > 0.15 || Math.abs(x.max - want[ci]) > 0.15)) fail(`check 3: ${k} ${c} notes ${x.min}..${x.max} dB, expected ${want[ci]}`); });
    if (otherField) fail(`check 3: ${k} changes a field other than level/time`);
  }
  // per-entry level B-A and C-A, and D's time changes
  r.perEntry = ent.map((e, ei) => { const row = { voice: e.v, bar: e.bar, form: e.form, player: e.v === F.player }; for (const k of 'BC') { const x = []; const mk = byW(M[k]); ws.forEach((w, i) => { if (entryOf[i] === ei && mA.o[i] && mk.o[i]) x.push(dBn(mA.o[i], mk.o[i])); }); x.sort((p, q) => p - q); row[k] = +med(x).toFixed(2); } return row; });
  // C differs from A only on player entries: covered by levels (band/other = 0 exactly)
  // (4) D vs A: only onset/offset times, only near entries
  {
    const mk = byW(M.D), sec = (w) => w, headS = ent.map((e) => e.notes[0].s - A.first);
    const barEnd = ent.map((e) => { const f = C.piece(F.id), b = f.bars.findIndex((x) => x.on <= e.notes[0].tick && (f.bars[f.bars.indexOf(x) + 1]?.on ?? Infinity) > e.notes[0].tick); const nt = f.bars[b + 1]?.on; if (nt === undefined) return Infinity; const t = ws.filter((w) => w.tick >= nt).map((w) => w.s); return t.length ? Math.min(...t) : Infinity; });
    let changed = 0, far = [], early = [], cut = [], other = 0;
    ws.forEach((w, i) => { const a = mA.o[i], b = mk.o[i]; if (!a || !b) return;
      const dAt = b.at - a.at, dDur = b.dur - a.dur, tieD = (b.tie ?? 0) - (a.tie ?? 0);
      if (Math.abs(dAt) < 1e-6 && Math.abs(dDur) < 1e-6) return;
      changed++;
      const near = headS.some((h, ei) => w.s < barEnd[ei] + 1e-3 && w.e > h - 1e-3 && w.s > h - 4);
      if (!near) far.push(`${w.midi}@${w.s.toFixed(2)}`);
      if (dAt < -1e-6) early.push(-dAt * 1000); if (dDur < -1e-6) cut.push(-dDur * 1000); });
    r.check4 = { changedNotes: changed, farFromEntries: far.slice(0, 6), farN: far.length, earlyMs: { n: early.length, max: +Math.max(0, ...early).toFixed(1) }, shortenedMs: { n: cut.length, max: +Math.max(0, ...cut).toFixed(1) } };
    if (!changed) fail('check 4: D changes nothing (the lift is not in the clip)');
    if (far.length) fail(`check 4: D changes ${far.length} notes away from entries`);
    if (r.check4.earlyMs.max > 25.5) fail('check 4: D early start above 25 ms');
  }
  // (5) E vs A: identical outside the carve windows; cut depth inside
  {
    const cuts = J.E.cuts, N = A.m.length, ins = new Uint8Array(N);
    for (const c of cuts) for (let i = Math.max(0, Math.floor((c.s - 0.12) * SR)); i < Math.min(N, Math.ceil((c.e + 0.2) * SR)); i++) ins[i] = 1;
    let mx = 0, d2 = 0, a2 = 0, inN = 0; for (let i = 0; i < N; i++) { const d = Math.abs(J.E.L[i] - A.L[i]) + Math.abs(J.E.R[i] - A.R[i]); if (!ins[i]) mx = Math.max(mx, d); else { d2 += (J.E.m[i] - A.m[i]) ** 2; a2 += A.m[i] ** 2; inN++; } }
    const depths = [], off9 = [];
    const low = J.E.method.lowestVoiceUncut;
    for (const c of cuts) { if (c.u === low) { fail('check 5: lowest voice was cut'); continue; }
      const s = load(dir, `${F.id}-s${c.u}`), es = load(dir, `${F.id}-Es${c.u}`); if (!s || !es) continue;
      const i0 = Math.round((c.s + 0.09) * SR), n = Math.round(Math.min(0.25, c.e - c.s - 0.12) * SR); if (n < 0.03 * SR) continue;
      const p = gz(s.m, i0, n, hz(c.midi)); if (db(p) < -85) continue; depths.push(db(gz(es.m, i0, n, hz(c.midi))) - db(p));
      const q = gz(s.m, i0, n, hz(c.midi + 18)); if (db(q) > -80) off9.push(db(gz(es.m, i0, n, hz(c.midi + 18))) - db(q)); }
    r.check5 = { cuts: cuts.length, outsideMaxAbsDiff: mx, changedRmsDbRelA: +(10 * Math.log10(d2 / a2)).toFixed(1), cutDepthDb: { n: depths.length, median: +med(depths).toFixed(2), min: +Math.min(...depths).toFixed(2), max: +Math.max(...depths).toFixed(2) }, octaveAndHalfAwayDb: +med(off9).toFixed(2), lowestVoiceUncut: low };
    if (mx > 1e-6) fail('check 5: E differs from A outside the carve windows');
    if (!(r.check5.cutDepthDb.n >= 3) || Math.abs(r.check5.cutDepthDb.median + 2) > 0.3) fail(`check 5: carve depth median ${r.check5.cutDepthDb.median} dB, expected about -2`);
  }
  // (6) each tested voice alone sounds as notes: A stems and carved stems
  r.check6 = {};
  for (const pre of ['s', 'Es']) for (let v = 0; v < F.voices; v++) {
    const S = load(dir, `${F.id}-${pre}${v}`); if (!S) { fail(`check 6: ${pre}${v} missing`); continue; }
    const x = S.m, o = off(S); let n = 0, ok = 0, silent = 0, hissy = 0; const bad = [];
    const chords = new Map(); for (const w of ws.filter((w) => w.v === v)) chords.set(w.tick, [...(chords.get(w.tick) ?? []), w.midi]);
    const sn = pre === 'Es' ? load(dir, `${F.id}-s${v}`) : S;
    for (const s of sn.notes) { const w = ws.find((w) => w.v === v && w.midi === s.midi && Math.abs(s.at - o - w.s) < 0.06); if (!w) continue;
      const i0 = Math.round((s.at - o + 0.012) * SR), len = Math.round(Math.min(0.08, Math.max(0.04, s.dur * 0.8)) * SR); if (i0 + len > x.length) continue; n++;
      if (db(rms(x, i0, len)) < -55) { silent++; continue; }
      const pw = []; for (let m = s.midi - 19; m <= s.midi + 19; m++) pw.push([m, gz(x, i0, len, hz(m))]); pw.sort((a, b) => b[1] - a[1]);
      const own = chords.get(w.tick) ?? [s.midi], rank = pw.findIndex((p) => own.includes(p[0]) || own.includes(p[0] - 12) || own.includes(p[0] + 12));
      if (gz(x, i0, len, 7000) + gz(x, i0, len, 9000) + gz(x, i0, len, 11000) > gz(x, i0, len, hz(s.midi))) hissy++;
      if (rank <= 2) ok++; else bad.push(`${s.midi}@${s.at.toFixed(2)} rank ${rank}`); }
    r.check6[`${pre}${v}`] = { notes: n, clear: ok, silent, hissy, bad: bad.slice(0, 3) };
    if (!n || ok / n < 0.9 || silent || hissy / n > 0.05) fail(`check 6: ${pre}${v} alone`);
  }
  // (7) masking: each voice's own fundamental in its own stem against the sum of the other stems, A and E, all notes and subject notes
  r.check7 = {};
  const sumOf = (pre, skip) => { const m = new Float32Array(A.m.length); for (let v = 0; v < F.voices; v++) if (v !== skip) { const S = load(dir, `${F.id}-${pre}${v}`); if (S) for (let i = 0; i < m.length; i++) m[i] += S.m[i]; } return m; };
  const subjectNote = new Set(ws.map((w, i) => (entryOf[i] >= 0 ? i : -1)).filter((i) => i >= 0));
  for (const pre of ['s', 'Es']) for (let v = 0; v < F.voices; v++) {
    const S = load(dir, `${F.id}-${pre}${v}`), O = sumOf(pre, v), sn = load(dir, `${F.id}-s${v}`), o = off(sn), all = [], sub = []; let unis = 0;
    for (const s of sn.notes) { const wi = ws.findIndex((w) => w.v === v && w.midi === s.midi && Math.abs(s.at - o - w.s) < 0.06); if (wi < 0) continue;
      const i0 = Math.round((s.at - o + 0.012) * SR), len = Math.round(Math.min(0.08, Math.max(0.04, s.dur * 0.8)) * SR); if (i0 + len > S.m.length) continue;
      const f0 = hz(s.midi), a = gz(S.m, i0, len, f0), q = Math.max(gz(O, i0, len, f0), gz(O, i0, len, f0 * 2 ** (1 / 24)), gz(O, i0, len, f0 * 2 ** (-1 / 24)));
      const d = db(a) - db(q); const wn = ws[wi], uni = ws.some((x) => x.v !== v && x.midi === wn.midi && x.s < wn.e && x.e > wn.s); if (uni) { unis++; continue; } all.push(d); if (subjectNote.has(wi)) sub.push(d); }
    const pc = (x) => ({ notes: x.length, masked: x.filter((d) => d < 0).length, medianSepDb: +med(x).toFixed(1) });
    r.check7[`${pre}${v}`] = { all: pc(all), subjectNotes: pc(sub), unisonsLeftOut: unis };
    if (!all.length || all.filter((d) => d < 0).length / all.length > 0.1) fail(`check 7: ${pre}${v} masked`);
    if (pre === 'Es' && sub.length && sub.filter((d) => d < 0).length / sub.length > 0.1) fail(`check 7: ${pre}${v} subject notes masked`);
  }
  report.fugues.push(r);
}
fs.writeFileSync(outMd.replace(/\.md$/, '.json'), JSON.stringify(report, null, 1));
// ---- CHECK.md
const L = ['# Lift study: machine checks', '', `Result: **${report.ok ? 'ALL PASS' : 'FAILURES (see below)'}**. Produced by \`lift-check.cjs\` (modelled on thin-trial-check.cjs), full numbers in CHECK.json.`, '',
  'A no lift. B as now (player +2 dB, band +1 dB). C your voice only (+2 / 0). D performer\'s lift (time and touch, no dB). E engineer\'s lift (2 dB carve, offline). Method of E: METHOD.md.', ''];
for (const r of report.fugues) {
  L.push(`## ${r.id}: ${r.name}`, '', `Clip ${r.secs} s. Player voice ${r.player} (0 = top). ${r.fails.length ? '**FAILS: ' + r.fails.join('; ') + '**' : 'All checks pass.'}`, '');
  if (!r.entries) continue;
  L.push('Entries in the clip: ' + r.entries.map((e) => `voice ${e.voice}${e.player ? ' (player)' : ''} ${e.form} bar ${e.bar} at ${e.headAt}s${e.whole ? '' : ' partial'}`).join('; '), '');
  L.push('1. Every written note sent exactly once (written / sent / ornament extras from the print / stray / missing): ' + 'ABCD'.split('').map((k) => { const c = r.check1[k]; return `${k} ${c.written}/${c.sent}/${c.ornamentExtras}/${c.stray}/${c.missing}`; }).join(', '), '');
  L.push('2-3. Level change against A in dB, per note kind (min..max over all notes): ' + 'BCD'.split('').map((k) => ['player', 'band', 'other'].map((c) => { const x = r.levels[k][c]; return x.n ? `${k} ${c} ${x.min}..${x.max}` : null; }).filter(Boolean).join(', ')).join('; '), '');
  L.push('Per entry, level change (median dB) B / C: ' + r.perEntry.map((e) => `${e.player ? 'player' : 'band'} v${e.voice} bar ${e.bar}: B ${e.B} C ${e.C}`).join('; '), '');
  const d = r.check4; L.push(`4. D against A: ${d.changedNotes} notes change in time only, ${d.farN} away from entries; earliest start up to ${d.earlyMs.max} ms (${d.earlyMs.n} notes); shortened up to ${d.shortenedMs.max} ms (${d.shortenedMs.n} notes). Levels and note counts identical to A.`, '');
  const e = r.check5; L.push(`5. E against A: ${e.cuts} carve windows; outside them E equals A (largest sample difference ${e.outsideMaxAbsDiff}); cut depth at the subject pitch median ${e.cutDepthDb.median} dB (range ${e.cutDepthDb.min}..${e.cutDepthDb.max}, ${e.cutDepthDb.n} cuts), a note-and-a-half higher ${e.octaveAndHalfAwayDb} dB; lowest voice (${e.lowestVoiceUncut}) never cut.`, '');
  L.push('6. Each voice alone sounds as notes (clear fundamental / notes; stems s = A, Es = carved): ' + Object.entries(r.check6).map(([k, c]) => `${k} ${c.clear}/${c.notes}${c.silent ? ' silent ' + c.silent : ''}${c.hissy ? ' hissy ' + c.hissy : ''}`).join(', '), '');
  L.push('7. No masking (own fundamental against the sum of the other voices; masked / notes, median separation dB; subject notes only in brackets): ' + Object.entries(r.check7).map(([k, c]) => `${k} ${c.all.masked}/${c.all.notes} ${c.all.medianSepDb} [${c.subjectNotes.masked}/${c.subjectNotes.notes} ${c.subjectNotes.medianSepDb}]`).join(', '), '');
}
fs.writeFileSync(outMd, L.join('\n') + '\n');
console.log(L.join('\n'));
process.exitCode = report.ok ? 0 : 1;
