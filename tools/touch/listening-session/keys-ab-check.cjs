// D1453: the machine checks of THE THUMB'S KEYS listening page (sessions cannot hear). usage: node keys-ab-check.cjs <dir of keys-ab.cjs output>
// For each clip, before and after: (1) every sounded note has a clear fundamental at its pitch, is not silent, little hiss; (2) the
// ornament is there (note counts against the plain clip); (3) after answers sooner than before; the trill follows the thumb's own timing;
// slides stay plain; (4) the ornament notes are neither buried nor jarring. One solo line: masking between lines is N/A.
const fs = require('fs');
const dir = process.argv[2], SR = 32000;
const KEYS = ['mordent', 'trill', 'stop', 'plain', 'fast'];
const rd = (k, l) => { const j = JSON.parse(fs.readFileSync(`${dir}/${k}-${l}.json`)); const b = fs.readFileSync(`${dir}/${k}-${l}.f32`); const f = new Float32Array(b.buffer, b.byteOffset, b.length / 4); const m = new Float32Array(f.length / 2); for (let i = 0; i < m.length; i++) m[i] = (f[2 * i] + f[2 * i + 1]) / 2; return { ...j, m }; };
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const gz = (x, i0, n, f) => { const w = 2 * Math.PI * f / SR, c = 2 * Math.cos(w); let a = 0, b = 0; for (let i = 0; i < n; i++) { const v = x[i0 + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1))); const t = v + c * a - b; b = a; a = t; } return a * a + b * b - c * a * b; };
const rms = (x, i0, n) => { let s = 0; for (let i = 0; i < n; i++) s += x[i0 + i] ** 2; return Math.sqrt(s / n); };
const db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const res = {}; let allOk = true;
const say = (k, name, ok, detail) => { (res[k] ??= []).push({ name, ok, detail }); if (!ok) allOk = false; };
const D = {}; for (const l of ['before', 'after']) for (const k of KEYS) D[k + l] = rd(k, l);
for (const l of ['before', 'after']) for (const k of KEYS) {
  const c = D[k + l], x = c.m, plainN = D['plain' + l].sounded.length;
  const bad = [];
  for (const s of c.sounded) {
    const i0 = Math.round((s.at + 0.012) * SR), n = Math.round(0.09 * SR);
    if (i0 + n > x.length) continue;
    const pw = []; for (let m = 45; m <= 90; m++) pw.push([m, gz(x, i0, n, hz(m))]);
    pw.sort((a, b) => b[1] - a[1]);
    const rank = pw.findIndex((p) => p[0] === s.midi || p[0] === s.midi + 12 || p[0] === s.midi - 12);
    const level = db(rms(x, i0, n));
    if (rank > 3 || level < -55) bad.push(`${s.midi}@${s.at.toFixed(2)} rank${rank} ${level.toFixed(0)}dB`);
  }
  say(k + ' ' + l, 'each note has a clear fundamental at the written pitch, and is not silent', bad.length === 0, bad.length ? bad.join('; ') : `${c.sounded.length} notes`);
  let hf = 0, tot = 0, pk = 0; const N = 2048;
  for (let i0 = 0; i0 + N <= x.length; i0 += N * 4) for (let b = 1; b < N / 2; b += 8) { const p = gz(x, i0, N, b * SR / N); tot += p; if (b * SR / N > 6000) hf += p; }
  for (let i = 0; i < x.length; i++) pk = Math.max(pk, Math.abs(x[i]));
  say(k + ' ' + l, 'little hiss (above 6 kHz under 5% of the energy), no clipping', hf / tot < 0.05 && pk < 0.99, `hf ${(100 * hf / tot).toFixed(2)}% peak ${pk.toFixed(2)}`);
  c.extra = c.sounded.length - plainN;
}
const E = (k, l) => D[k + l].extra;
say('plain', 'plain taps and the slow slide stay plain, before and after', E('plain', 'before') === 0 && E('plain', 'after') === 0, `before +${E('plain', 'before')} after +${E('plain', 'after')}`);
say('fast', 'a quick slide leaves no ornament after (at most the slide itself)', E('fast', 'after') <= E('fast', 'before') && !D.fastafter.performed.length, `before +${E('fast', 'before')} after +${E('fast', 'after')}, recorded ${D.fastafter.performed.length}`);
say('mordent', 'three mordents after (6 extra notes)', E('mordent', 'after') >= 6, `+${E('mordent', 'after')} (before +${E('mordent', 'before')})`);
say('trill', 'the trill after: one note per thumb leg (8)', D.trillafter.performed[0]?.n === 8, `after ${D.trillafter.performed[0]?.n} notes, before ${D.trillbefore.performed[0]?.n}`);
// How soon the first ornament note answers the thumb's move (the gesture begins `at` ms after the landing).
const first = (c, i, atMs) => { const [on, , midi] = c.written[i]; const g0 = on + atMs / 1000; const s = c.sounded.find((q) => q.at >= g0 - 0.005 && q.midi !== midi); return s ? s.at - g0 : NaN; };
for (const [k, i, at] of [['mordent', 1, 30], ['mordent', 3, 30], ['mordent', 6, 30], ['trill', 3, 30]]) {
  const bf = first(D[k + 'before'], i, at), af = first(D[k + 'after'], i, at);
  say(k, `note ${i}: the first ornament note answers sooner after (under 40 ms, and sooner than before)`, af < 0.04 && af < bf, `after ${(1000 * af).toFixed(0)} ms, before ${(1000 * bf).toFixed(0)} ms`);
}
{ // The trill follows the thumb: its notes' spacing grows as the legs lengthen (35 ms to 95 ms).
  const c = D.trillafter, [on, end, midi] = c.written[3]; const ns = c.sounded.filter((q) => q.at >= on - 0.002 && q.at < end);
  const gaps = ns.slice(1).map((q, j) => q.at - ns[j].at).slice(1);
  say('trill', 'the trill follows the thumb (its last notes at least twice as far apart as its first)', gaps.length >= 6 && gaps[gaps.length - 1] > 1.8 * gaps[0], gaps.map((g) => (1000 * g).toFixed(0)).join(' ') + ' ms');
}
{ // Stopped on the upper note: the main note returns, and the note ends on it.
  const c = D.stopafter, [on, end, midi] = c.written[3]; const ns = c.sounded.filter((q) => q.at >= on - 0.002 && q.at < end);
  const last = ns[ns.length - 1];
  say('stop', 'stopped on the upper note: it settles on the main note', !!last && last.midi === midi && ns.length === 5, `${ns.map((q) => q.midi).join(' ')} (main ${midi})`);
}
for (const k of ['mordent', 'trill', 'stop']) {
  const c = D[k + 'after'], plainT = D.plainafter.sounded.map((s) => s.at.toFixed(2));
  const lv = (s) => db(rms(c.m, Math.round((s.at + 0.012) * SR), Math.round(0.03 * SR)));
  const mainL = c.sounded.filter((s) => plainT.includes(s.at.toFixed(2))).map(lv), orn = c.sounded.filter((s) => !plainT.includes(s.at.toFixed(2))).map(lv);
  const avg = (a) => a.reduce((p, q) => p + q, 0) / (a.length || 1);
  say(k, 'ornament notes are not buried or jarring (within 9 dB of the main notes)', Math.abs(avg(orn) - avg(mainL)) <= 9, `ornament ${avg(orn).toFixed(1)} dB, main ${avg(mainL).toFixed(1)} dB`);
}
say('all', 'masking between lines: N/A (one solo line)', true, "only the player's line is rendered");
fs.writeFileSync(`${dir}/check.json`, JSON.stringify({ allOk, res }, null, 1));
for (const [k, a] of Object.entries(res)) for (const r of a) console.log(r.ok ? 'PASS' : 'FAIL', k, '-', r.name, '|', r.detail);
console.log(allOk ? 'ALL PASS' : 'SOME FAIL');
