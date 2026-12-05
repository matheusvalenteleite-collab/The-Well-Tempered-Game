// D1587: thin-trial-check.cjs (D1571) generalised for round 2: the clip list from a file, any number of voices, the WTC and MORE BACH.
// usage: node thin-check.cjs <render dir> <readings dir> <clips.json> > report.json
// clips.json: [{c, id, reading, name}]. The render dir holds render.cjs output (NOTES=1 SCORE=1): <c>/<id>-A|B and, for each
// voice v, <c>/<id>-A|B-s<v> (every other voice muted: that line alone).
// (1) note counts: every written note of the passage is sent to the engine once, A and B alike.
// (2) each line alone (the other muted) sounds as notes: a clear fundamental at the written pitch, not silent, little hiss.
// (3) B differs from A only in length, and only at the notes the trial's rules touch (its slurs, marks and breaths).
// (4) no masking: at each note's fundamental the line's own energy stands above the other line's (spectral separation).
// (5) C differs from B by the room only: the same notes, the same lengths; the room's tail is there.
const fs = require('fs');
const [dir, rdir, clipFile] = process.argv.slice(2);
const SR = 32000;
const MB = JSON.parse(fs.readFileSync(`${__dirname}/../../../data/touch/more-bach.json`));
const P = [...JSON.parse(fs.readFileSync(`${__dirname}/../../../data/touch/pieces.json`)), ...(MB.pieces ?? MB)];
const CLIPS = JSON.parse(fs.readFileSync(clipFile, 'utf8'));
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const db = (v) => 20 * Math.log10(Math.max(v, 1e-12));
const gz = (x, i0, n, f) => { const w = 2 * Math.PI * f / SR, c = 2 * Math.cos(w); let a = 0, b = 0; for (let i = 0; i < n; i++) { const v = (x[i0 + i] ?? 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1))); const t = v + c * a - b; b = a; a = t; } return Math.sqrt(Math.max(0, a * a + b * b - c * a * b)) / n; };
const rms = (x, i0, n) => { let s = 0; for (let i = 0; i < n; i++) s += (x[i0 + i] ?? 0) ** 2; return Math.sqrt(s / n); };
const load = (c, k) => {
  const p = `${dir}/${c}/${k}`;
  if (!fs.existsSync(p + '.json')) return null;
  const j = JSON.parse(fs.readFileSync(p + '.json'));
  if (fs.existsSync(p + '.f32')) { const b = fs.readFileSync(p + '.f32'); const f = new Float32Array(b.buffer, b.byteOffset, b.length / 4); j.m = new Float32Array(f.length / 2); for (let i = 0; i < j.m.length; i++) j.m[i] = (f[2 * i] + f[2 * i + 1]) / 2; }
  return j;
};
// The written notes of the passage, as the render saw them: [voice, tick, midi, start s (clip clock)].
const written = (j, id) => {
  const f = P.find((p) => p.id === id);
  const out = [];
  j.score.forEach((sv, v) => {
    const from = j.fromBar ? f.bars.find((b) => b.n === j.fromBar).on : -1;
    const toB = j.toBar ? f.bars.find((b) => b.n === j.toBar + 1) : null, until = toB ? toB.on : Infinity;
    // Paired by onset order, then pitch (the data's own order is not the score's where a voice holds thirds).
    const ns = (f.voices[v] ?? []).filter((n) => n[0] >= from && n[0] < until).slice().sort((a, b) => a[0] - b[0] || a[2] - b[2]);
    const ss = sv.filter((s) => s[1] - s[0] > 0.002).sort((a, b) => a[0] - b[0] || a[2] - b[2]); // a zero-length stub (I/20's third "voice") sounds nothing
    if (!ss.length) return;
    // Aligned by pitch sequence (LCS): a printed ornament written out in the score has no tick of its own.
    const L = Array.from({ length: ss.length + 1 }, () => new Int32Array(ns.length + 1));
    for (let a = ss.length - 1; a >= 0; a--) for (let b = ns.length - 1; b >= 0; b--) L[a][b] = ss[a][2] === ns[b][2] ? L[a + 1][b + 1] + 1 : Math.max(L[a + 1][b], L[a][b + 1]);
    for (let a = 0, b = 0; a < ss.length; ) {
      const s = ss[a];
      if (b < ns.length && s[2] === ns[b][2] && L[a][b] === L[a + 1][b + 1] + 1) { out.push({ v, tick: ns[b][0], midi: s[2], s: s[0], e: s[1], wdur: s[1] - s[0] }); a++; b++; }
      else if (b < ns.length && L[a][b + 1] >= L[a + 1][b]) b++;
      else { out.push({ v, tick: undefined, orn: true, midi: s[2], s: s[0], e: s[1], wdur: s[1] - s[0] }); a++; }
    }
  });
  return out.filter((w) => w.wdur > 0.002); // a zero-length stub in the data (I/20's third "voice") sounds nothing
};
// Each logged note matched to its written note (same pitch, nearest start).
const match = (j, ws) => {
  const off = j.first - (j.preroll ?? 0);
  const free = ws.map(() => true), out = [];
  for (const n of j.notes) {
    let best = -1, bd = 0.06;
    ws.forEach((w, i) => { if (free[i] && w.midi === n.midi && Math.abs(n.at - off - w.s) < bd) { bd = Math.abs(n.at - off - w.s); best = i; } });
    if (best >= 0) free[best] = false;
    out.push({ n, w: best >= 0 ? ws[best] : null });
  }
  return { out, missing: ws.filter((_, i) => free[i]) };
};
// The notes the trial's rules may lengthen or shorten: every note under a slur, every marked note, the note before a breath.
const touched = (id, reading) => {
  const f = P.find((p) => p.id === id), R = JSON.parse(fs.readFileSync(`${rdir}/${reading}.json`));
  const T = new Map(), add = (v, on, why) => T.set(`${v}:${on}`, why);
  T.slurred = new Set(); // D1587: under a reading slur, a bowed or wind sound's join flag ('slur': one bow, one breath) may change too
  for (const s of R.slurs) for (const n of f.voices[s.v]) if (n[0] > s.from && n[0] <= s.to) T.slurred.add(`${s.v}:${n[0]}`);
  for (const s of R.slurs) for (const n of f.voices[s.v]) if (n[0] >= s.from && n[0] <= s.to) add(s.v, n[0], s.role ?? 'slur');
  for (const m of R.marks) add(m.v, m.on, m.art);
  for (const b of R.breaths) { const before = f.voices[b.v].filter((n) => n[0] < b.on); if (before.length) add(b.v, Math.max(...before.map((n) => n[0])), 'breath'); }
  return T;
};
// The note right after a touched one (same voice): its 'legato' flag says whether it is joined FROM that note, so when the
// touched note is shortened the join goes. That is the touched note's release, not a change to this note: allowed, legato only.
const after = (id, T) => {
  const f = P.find((p) => p.id === id), J = new Set();
  f.voices.forEach((ns, v) => { const ons = [...new Set(ns.map((n) => n[0]))].sort((a, b) => a - b); ons.forEach((on, i) => { if (i && T.has(`${v}:${ons[i - 1]}`)) J.add(`${v}:${on}`); }); });
  return J;
};
// 'apart' (a detached note's quicker release, phrasing.ts joins D304) and 'legato' (joined from the one before: no fresh attack) are length, compared as length.
const KEYS = ['midi', 'at', 'patch', 'sample', 'pan', 'gain', 'level', 'slur', 'accent', 'vel', 'final', 'soft', 'bright'];
const report = { clips: [], ok: true };
const fail = (r, what) => { r.fails.push(what); report.ok = false; };
for (const C of CLIPS) {
  const r = { clip: C.c, name: C.name, fails: [] };
  const A = load(C.c, `${C.id}-A`), B = load(C.c, `${C.id}-B`);
  if (!A || !B) { fail(r, 'renders missing'); report.clips.push(r); continue; }
  const ws = written(A, C.id);
  // (1)
  const mA = match(A, ws), mB = match(B, ws);
  // A printed ornament (a mordent or trill from the print, D: ornaments come from the print) is sent as several notes for one
  // written note: an extra note inside a written note's span, within a tone of it, counts as that ornament, not a stray note.
  const orn = (j, m) => { const off = j.first - (j.preroll ?? 0); return m.out.filter((x) => !x.w).filter((x) => ws.some((w) => n0(x.n, off, w))).map((x) => `${x.n.midi}@${x.n.at.toFixed(3)}`); };
  const n0 = (n, off, w) => n.at - off >= w.s - 0.02 && n.at - off <= w.e && Math.abs(n.midi - w.midi) <= 2;
  const oA = orn(A, mA), oB = orn(B, mB);
  // A written note played as its printed trill (begun on the upper note) has its own pitch among the ornament's notes, so the
  // pitch alignment can leave the written note itself 'missing': it is there, as the ornament (A and B alike).
  const realised = (j, m) => { const off = j.first - (j.preroll ?? 0); const un = m.out.filter((x) => !x.w); m.missing = m.missing.filter((w) => !un.some((x) => n0(x.n, off, w))); };
  realised(A, mA); realised(B, mB);
  r.check1 = { written: ws.length, sentA: A.notes.length, sentB: B.notes.length, ornamentA: oA.length, ornamentB: oB.length, ornDiff: oA.filter((x, i) => x !== oB[i]).slice(0, 4).concat(oB.filter((x, i) => x !== oA[i]).slice(0, 4)), unmatchedA: mA.out.filter((x) => !x.w).length - oA.length, unmatchedB: mB.out.filter((x) => !x.w).length - oB.length, missingA: mA.missing.length, missingB: mB.missing.length, missingEx: mA.missing.slice(0, 4).map((w) => `v${w.v} ${w.midi}@${w.s.toFixed(3)} tick ${w.tick}`), unmatchedEx: mA.out.filter((x) => !x.w).slice(0, 6).map((x) => `${x.n.midi}@${x.n.at.toFixed(3)}+${x.n.dur.toFixed(3)}`) };
  // B may shorten a note that carries a printed trill, so the trill runs a little quicker: same pitches, onsets within 60 ms.
  if (r.check1.missingA || r.check1.missingB || r.check1.unmatchedA || r.check1.unmatchedB || A.notes.length !== B.notes.length || oA.map((x) => x.split('@')[0]).join() !== oB.map((x) => x.split('@')[0]).join() || oA.some((x, i) => Math.abs(+x.split('@')[1] - +oB[i].split('@')[1]) > 0.06)) fail(r, 'check 1: note counts');
  // (3)
  const T = touched(C.id, C.reading), J = after(C.id, T);
  let junction = 0;
  const byKey = (m) => new Map(m.out.filter((x) => x.w).map((x) => [`${x.w.v}:${x.w.tick}:${x.w.midi}`, x]));
  const kA = byKey(mA), kB = byKey(mB);
  let changed = 0, changedTouched = 0, untouchedChanged = [], otherDiff = [], touchedInClip = 0;
  const why = {};
  for (const [k, a] of kA) {
    const b = kB.get(k); if (!b) { otherDiff.push(k + ' absent in B'); continue; }
    const [v, tick] = k.split(':'), t = T.get(`${v}:${tick}`);
    if (t) touchedInClip++;
    const val = (n, f) => (f === 'vel' ? (n.vel ?? 0) : n[f]); // no vel = 0 dB (sampled-note.ts: p.vel ?? 0)
    for (const f of KEYS) if (!(f === 'slur' && T.slurred.has(`${v}:${tick}`))) if (JSON.stringify(val(a.n, f)) !== JSON.stringify(val(b.n, f)) && !(typeof a.n[f] === 'number' && Math.abs(a.n[f] - b.n[f]) < 1e-6)) otherDiff.push(`${k} ${f} ${a.n[f]}→${b.n[f]}`);
    const lenFlags = ['legato', 'apart', 'tie'].some((f) => JSON.stringify(a.n[f]) !== JSON.stringify(b.n[f]));
    const onlyJoin = Math.abs(a.n.dur - b.n.dur) <= 1e-4 && ['apart', 'tie'].every((f) => JSON.stringify(a.n[f]) === JSON.stringify(b.n[f]));
    if (!t && lenFlags && onlyJoin && J.has(`${v}:${tick}`)) { junction++; continue; }
    if (Math.abs(a.n.dur - b.n.dur) > 1e-4 || lenFlags) { changed++; if (t) { changedTouched++; why[t] = (why[t] ?? 0) + 1; } else untouchedChanged.push(`${k} ${a.n.dur.toFixed(3)}→${b.n.dur.toFixed(3)}${["legato", "apart", "tie"].filter((f) => JSON.stringify(a.n[f]) !== JSON.stringify(b.n[f])).map((f) => ` ${f} ${a.n[f]}→${b.n[f]}`).join("")}`); }
  }
  r.check3 = { touchedInClip, changed, junction, changedTouched, byRule: why, untouchedChanged: untouchedChanged.slice(0, 8), untouchedChangedN: untouchedChanged.length, otherDiff: otherDiff.slice(0, 8), otherDiffN: otherDiff.length };
  if (untouchedChanged.length || otherDiff.length || !changed) fail(r, 'check 3: B differs from A beyond the touched notes');
  if (!C.logOnly) {
    // (2) each line alone, A and B
    r.check2 = {};
    const NV = P.find((p) => p.id === C.id).voices.length;
    for (const L of ['A', 'B']) for (let v = 0; v < NV; v++) {
      const S = load(C.c, `${C.id}-${L}-s${v}`);
      if (!S) { fail(r, `check 2: ${L} solo of voice ${v} missing`); continue; }
      const off = S.first - (S.preroll ?? 0), x = S.m;
      let n = 0, ok = 0, silent = 0, hissy = 0; const bad = [];
      const chords = new Map(); for (const w of ws.filter((w) => w.v === v)) chords.set(w.tick, [...(chords.get(w.tick) ?? []), w.midi]);
      for (const s of S.notes) {
        const w = ws.find((w) => w.v === v && w.midi === s.midi && Math.abs(s.at - off - w.s) < 0.06); if (!w) continue;
        const i0 = Math.round((s.at - off + 0.012) * SR), len = Math.round(Math.min(0.08, Math.max(0.04, s.dur * 0.8)) * SR);
        if (i0 + len > x.length) continue;
        n++;
        const lv = db(rms(x, i0, len)); if (lv < -55) { silent++; bad.push(`${s.midi}@${s.at.toFixed(2)} silent`); continue; }
        const pw = []; for (let m = s.midi - 19; m <= s.midi + 19; m++) pw.push([m, gz(x, i0, len, hz(m))]);
        pw.sort((a, b) => b[1] - a[1]);
        const own = chords.get(w.tick) ?? [s.midi];
        const rank = pw.findIndex((p) => own.includes(p[0]) || own.includes(p[0] - 12) || own.includes(p[0] + 12));
        const hi = gz(x, i0, len, 7000) + gz(x, i0, len, 9000) + gz(x, i0, len, 11000), tone = gz(x, i0, len, hz(s.midi));
        if (hi > tone) { hissy++; }
        if (rank <= 2) ok++; else bad.push(`${s.midi}@${s.at.toFixed(2)} rank ${rank} (top ${pw[0][0]})`);
      }
      r.check2[`${L} voice ${v}`] = { notes: n, clear: ok, silent, hissy, bad: bad.slice(0, 4) };
      if (!n || ok / n < 0.9 || silent || hissy / Math.max(n, 1) > 0.05) fail(r, `check 2: ${L} voice ${v}`);
    }
    // (4) masking: each note's fundamental in its own solo render against the other line's solo render, same window.
    r.check4 = {};
    for (const L of ['A', 'B']) {
      const S = Array.from({ length: NV }, (_, v) => load(C.c, `${C.id}-${L}-s${v}`));
      if (S.some((x) => !x)) continue;
      // the other lines together: their solo renders summed (sample 0 of every render is the clip's start)
      for (let v = 0; v < NV; v++) {
        const me = S[v], off = me.first - (me.preroll ?? 0);
        const oth = { m: new Float32Array(me.m.length) };
        for (let u = 0; u < NV; u++) if (u !== v) { const o = S[u]; for (let i = 0; i < oth.m.length; i++) oth.m[i] += o.m[i] ?? 0; }
        let n = 0, masked = 0, sep = [];
        for (const s of me.notes) {
          const w = ws.find((w) => w.v === v && w.midi === s.midi && Math.abs(s.at - off - w.s) < 0.06); if (!w) continue;
          const i0 = Math.round((s.at - off + 0.012) * SR), len = Math.round(Math.min(0.08, Math.max(0.04, s.dur * 0.8)) * SR);
          if (i0 + len > me.m.length) continue;
          const f0 = hz(s.midi);
          const a = gz(me.m, i0, len, f0), o = Math.max(gz(oth.m, i0, len, f0), gz(oth.m, i0, len, f0 * 2 ** (1 / 24)), gz(oth.m, i0, len, f0 * 2 ** (-1 / 24)));
          const d = db(a) - db(o); sep.push(d); n++; if (d < 0) masked++;
        }
        sep.sort((a, b) => a - b);
        r.check4[`${L} voice ${v}`] = { notes: n, masked, medianSepDb: +(sep[sep.length >> 1] ?? 0).toFixed(1) };
        if (!n || masked / n > 0.1) fail(r, `check 4: ${L} voice ${v} masked`);
      }
    }
    // variants differ from A where they claim to
    const d = []; const len = Math.min(A.m.length, B.m.length); let s = 0, t = 0; for (let i = 0; i < len; i++) { s += (A.m[i] - B.m[i]) ** 2; t += A.m[i] ** 2; }
    r.abDiffDb = +(10 * Math.log10(s / t)).toFixed(1);
    if (!(s > 0)) fail(r, 'B sounds identical to A');
  }
  if (C.C) {
    // (5)
    const Cc = load(C.c, `${C.id}-C`);
    if (!Cc) { fail(r, 'check 5: C missing'); } else {
      let diff = 0; const ex = [];
      if (Cc.notes.length !== B.notes.length) diff++;
      B.notes.forEach((b, i) => { const c = Cc.notes[i]; for (const f of [...KEYS, 'dur']) if (JSON.stringify(b[f]) !== JSON.stringify(c?.[f])) { diff++; if (ex.length < 4) ex.push(`${i} ${f}`); } });
      const tail = (j) => { const n = Math.round(0.4 * SR); return db(rms(j.m, j.m.length - n, n)); };
      const len = Math.min(B.m.length, Cc.m.length); let s = 0, t = 0; for (let i = 0; i < len; i++) { s += (B.m[i] - Cc.m[i]) ** 2; t += B.m[i] ** 2; }
      r.check5 = { notesB: B.notes.length, notesC: Cc.notes.length, fieldDiffs: diff, ex, tailDbB: +tail(B).toFixed(1), tailDbC: +tail(Cc).toFixed(1), bcDiffDb: +(10 * Math.log10(s / t)).toFixed(1) };
      if (diff || !(s > 0)) fail(r, 'check 5: C differs from B beyond the room');
    }
  }
  report.clips.push(r);
}
console.log(JSON.stringify(report, null, 1));
