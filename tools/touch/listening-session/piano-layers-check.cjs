// Dnew-piano-layers-release-1: the machine check of the PIANO B1 / B2 trial's listening clips (after thin-check.cjs, D1587).
// usage: node piano-layers-check.cjs <render dir from piano-layers-render.sh> > report.json
// For each clip (slow, fugue) and each version A (the live piano), B1 (four layers), B2 (four layers + key release):
// (1) note counts: every written note of the passage sent to the engine once, and all three versions send the same notes;
// (2) each line alone sounds as notes: a clear fundamental at the written pitch, not silent, little hiss;
// (3) no masking: at each note's fundamental the line's own energy stands above the other lines' (spectral separation);
// (4) B1 and B2 differ from A (and B2 from B1); the bass stays audible: its level against the upper lines no more than 3 dB under A's;
// (5) B2's key-release noises stay under the lines: B2 minus B1 (the noises alone) at least 20 dB under the clip.
const fs = require('fs');
const [dir] = process.argv.slice(2);
const SR = 32000;
const MB = JSON.parse(fs.readFileSync(`${__dirname}/../../../data/touch/more-bach.json`));
const P = [...JSON.parse(fs.readFileSync(`${__dirname}/../../../data/touch/pieces.json`)), ...(MB.pieces ?? MB)];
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
    const ns = (f.voices[v] ?? []).filter((n) => n[0] >= from && n[0] < until).slice().sort((a, b) => a[0] - b[0] || a[2] - b[2]);
    const ss = sv.filter((s) => s[1] - s[0] > 0.002).sort((a, b) => a[0] - b[0] || a[2] - b[2]);
    if (!ss.length) return;
    const L = Array.from({ length: ss.length + 1 }, () => new Int32Array(ns.length + 1));
    for (let a = ss.length - 1; a >= 0; a--) for (let b = ns.length - 1; b >= 0; b--) L[a][b] = ss[a][2] === ns[b][2] ? L[a + 1][b + 1] + 1 : Math.max(L[a + 1][b], L[a][b + 1]);
    for (let a = 0, b = 0; a < ss.length; ) {
      const s = ss[a];
      if (b < ns.length && s[2] === ns[b][2] && L[a][b] === L[a + 1][b + 1] + 1) { out.push({ v, tick: ns[b][0], midi: s[2], s: s[0], e: s[1], wdur: s[1] - s[0] }); a++; b++; }
      else if (b < ns.length && L[a][b + 1] >= L[a + 1][b]) b++;
      else { out.push({ v, tick: undefined, orn: true, midi: s[2], s: s[0], e: s[1], wdur: s[1] - s[0] }); a++; }
    }
  });
  return out.filter((w) => w.wdur > 0.002);
};
const CLIPS = [{ c: 'slow', id: 'wtc2p08', NV: 2 }, { c: 'fugue', id: 'wtc1f08', NV: 3 }];
const report = { clips: [], ok: true };
const fail = (r, what) => { r.fails.push(what); report.ok = false; };
for (const C of CLIPS) {
  const r = { clip: C.c, id: C.id, fails: [], versions: {} };
  const V = {};
  for (const L of ['A', 'B1', 'B2']) V[L] = load(C.c, `${C.id}-${L}`);
  if (!V.A || !V.B1 || !V.B2) { fail(r, 'renders missing'); report.clips.push(r); continue; }
  const ws = written(V.A, C.id);
  // (1)
  r.written = ws.length;
  const noteKey = (j) => j.notes.map((n) => `${n.midi}@${n.at.toFixed(3)}`).join();
  r.sent = { A: V.A.notes.length, B1: V.B1.notes.length, B2: V.B2.notes.length };
  if (V.A.notes.length < ws.length || V.A.notes.length !== V.B1.notes.length || V.A.notes.length !== V.B2.notes.length || noteKey(V.A) !== noteKey(V.B1) || noteKey(V.A) !== noteKey(V.B2)) fail(r, 'check 1: the notes sent differ or are fewer than written');
  const solo = {}, soloRms = {};
  for (const L of ['A', 'B1', 'B2']) {
    const rv = (r.versions[L] = { lines: {}, masking: {} });
    solo[L] = Array.from({ length: C.NV }, (_, v) => load(C.c, `${C.id}-${L}-s${v}`));
    if (solo[L].some((x) => !x)) { fail(r, `${L}: solos missing`); continue; }
    // (2)
    for (let v = 0; v < C.NV; v++) {
      const S = solo[L][v], off = S.first - (S.preroll ?? 0), x = S.m;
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
        if (hi > tone) hissy++;
        if (rank <= 2) ok++; else bad.push(`${s.midi}@${s.at.toFixed(2)} rank ${rank} (top ${pw[0][0]})`);
      }
      rv.lines[`voice ${v}`] = { notes: n, clear: ok, silent, hissy, bad: bad.slice(0, 4) };
      if (!n || ok / n < 0.9 || silent || hissy / Math.max(n, 1) > 0.05) fail(r, `check 2: ${L} voice ${v}`);
    }
    // (3)
    for (let v = 0; v < C.NV; v++) {
      const me = solo[L][v], off = me.first - (me.preroll ?? 0), oth = new Float32Array(me.m.length);
      for (let u = 0; u < C.NV; u++) if (u !== v) { const o = solo[L][u]; for (let i = 0; i < oth.length; i++) oth[i] += o.m[i] ?? 0; }
      let n = 0, masked = 0; const sep = [];
      for (const s of me.notes) {
        const w = ws.find((w) => w.v === v && w.midi === s.midi && Math.abs(s.at - off - w.s) < 0.06); if (!w) continue;
        const i0 = Math.round((s.at - off + 0.012) * SR), len = Math.round(Math.min(0.08, Math.max(0.04, s.dur * 0.8)) * SR);
        if (i0 + len > me.m.length) continue;
        const f0 = hz(s.midi);
        const a = gz(me.m, i0, len, f0), o = Math.max(gz(oth, i0, len, f0), gz(oth, i0, len, f0 * 2 ** (1 / 24)), gz(oth, i0, len, f0 * 2 ** (-1 / 24)));
        const d = db(a) - db(o); sep.push(d); n++; if (d < 0) masked++;
      }
      sep.sort((a, b) => a - b);
      rv.masking[`voice ${v}`] = { notes: n, masked, medianSepDb: +(sep[sep.length >> 1] ?? 0).toFixed(1) };
      if (!n || masked / n > 0.1) fail(r, `check 3: ${L} voice ${v} masked`);
    }
    // bass: the lowest line's level against the others', whole clip
    const lvl = solo[L].map((S) => rms(S.m, 0, S.m.length));
    const lowV = ws.reduce((a, w) => (w.midi < a.midi ? w : a), ws[0]).v;
    soloRms[L] = { bassDb: db(lvl[lowV]), othersDb: db(Math.sqrt(lvl.reduce((s, x, i) => (i === lowV ? s : s + x * x), 0))) };
    rv.bassVsOthersDb = +(soloRms[L].bassDb - soloRms[L].othersDb).toFixed(1);
  }
  // (4)
  const diff = (a, b) => { const len = Math.min(a.length, b.length); let s = 0, t = 0; for (let i = 0; i < len; i++) { s += (a[i] - b[i]) ** 2; t += a[i] ** 2; } return +(10 * Math.log10(Math.max(s, 1e-30) / t)).toFixed(1); };
  r.diffDb = { B1vsA: diff(V.A.m, V.B1.m), B2vsA: diff(V.A.m, V.B2.m), B2vsB1: diff(V.B1.m, V.B2.m) };
  if (!(r.diffDb.B1vsA > -60) || !(r.diffDb.B2vsA > -60)) fail(r, 'check 4: B1 or B2 sounds the same as A');
  if (!(r.diffDb.B2vsB1 > -60)) fail(r, 'check 4: B2 sounds the same as B1 (no release noise)');
  for (const L of ['B1', 'B2']) if (r.versions[L].bassVsOthersDb < r.versions.A.bassVsOthersDb - 3) fail(r, `check 4: ${L} bass more than 3 dB under A's against the upper lines`);
  // (5) the noises alone (B2 - B1), against the clip
  const len = Math.min(V.B1.m.length, V.B2.m.length), res = new Float32Array(len); for (let i = 0; i < len; i++) res[i] = V.B2.m[i] - V.B1.m[i];
  r.releaseNoiseDbUnderClip = +(db(rms(V.B1.m, 0, len)) - db(rms(res, 0, len))).toFixed(1);
  if (r.releaseNoiseDbUnderClip < 20) fail(r, `check 5: the release noises only ${r.releaseNoiseDbUnderClip} dB under the clip (want 20)`);
  r.levelsDb = Object.fromEntries(['A', 'B1', 'B2'].map((L) => [L, +db(rms(V[L].m, 0, V[L].m.length)).toFixed(1)]));
  report.clips.push(r);
}
console.log(JSON.stringify(report, null, 1));
