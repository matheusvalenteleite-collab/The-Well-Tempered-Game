// D1396: the machine checks of the ornaments-at-will listening page (sessions cannot hear). usage: node ornament-ab-check.cjs <dir with the renderer's output>
// For each clip, before and after: (1) the ornament it claims is there (note counts against the plain clip); (2) the line rendered ALONE sounds as notes
// (a clear fundamental at the written pitch, no silence under a note, little hiss, no clipping); (3) after differs from before where it claims (earlier,
// or more notes); (4) the ornament notes are not buried under, or jarringly above, the main notes (level). One solo line: masking between lines is N/A.
const fs = require('fs');
const dir = process.argv[2], SR = 32000;
const KEYS = ['start', 'middle', 'reland', 'twice', 'trill', 'plain'];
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
const claim = { start: 6, middle: 6, reland: 5, twice: 4, trill: 6 };
for (const k of KEYS) {
  if (k === 'plain') { say(k, 'plain taps and the slow slide stay plain, before and after (no extra notes)', E(k, 'before') === 0 && E(k, 'after') === 0, `before +${E(k, 'before')} after +${E(k, 'after')}`); continue; }
  say(k, `the ornament is there after (at least ${claim[k]} extra notes)`, E(k, 'after') >= claim[k], `+${E(k, 'after')} (before +${E(k, 'before')})`);
}
const t2 = (k, l) => D[k + l].sounded[2].at;
say('start', 'the mordent begins earlier after than before', t2('start', 'after') < t2('start', 'before') - 0.03, `after ${t2('start', 'after').toFixed(3)} s, before ${t2('start', 'before').toFixed(3)} s`);
say('middle', 'the mordent in the middle also begins earlier', t2('middle', 'after') < t2('middle', 'before') - 0.03, `after ${t2('middle', 'after').toFixed(3)} s, before ${t2('middle', 'before').toFixed(3)} s`);
say('reland', 'after has the second ornament, before does not', E('reland', 'after') >= E('reland', 'before') + 3, `+${E('reland', 'after')} against +${E('reland', 'before')}`);
say('twice', 'after has the second ornament, before does not', E('twice', 'after') >= E('twice', 'before') + 2, `+${E('twice', 'after')} against +${E('twice', 'before')}`);
say('trill', 'the trill is there in both (not worse)', E('trill', 'after') >= E('trill', 'before') - 1, `+${E('trill', 'after')} against +${E('trill', 'before')}`);
for (const k of ['start', 'middle', 'reland', 'twice']) {
  const c = D[k + 'after'], plainT = D.plainafter.sounded.map((s) => s.at.toFixed(2));
  const lv = (s) => db(rms(c.m, Math.round((s.at + 0.012) * SR), Math.round(0.04 * SR)));
  const mainL = c.sounded.filter((s) => plainT.includes(s.at.toFixed(2))).map(lv), orn = c.sounded.filter((s) => !plainT.includes(s.at.toFixed(2))).map(lv);
  const avg = (a) => a.reduce((p, q) => p + q, 0) / (a.length || 1);
  say(k, 'ornament notes are not buried or jarring (within 9 dB of the main notes)', Math.abs(avg(orn) - avg(mainL)) <= 9, `ornament ${avg(orn).toFixed(1)} dB, main ${avg(mainL).toFixed(1)} dB`);
}
say('all', 'masking between lines: N/A (one solo line)', true, "only the player's line is rendered");
fs.writeFileSync(`${dir}/check.json`, JSON.stringify({ allOk, res }, null, 1));
for (const [k, a] of Object.entries(res)) for (const r of a) console.log(r.ok ? 'PASS' : 'FAIL', k, '-', r.name, '|', r.detail);
console.log(allOk ? 'ALL PASS' : 'SOME FAIL');
