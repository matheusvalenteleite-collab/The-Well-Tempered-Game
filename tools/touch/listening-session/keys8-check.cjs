// D1453-D1459, D1500: the machine checks of THE THUMB'S KEYS eight-gesture page (sessions cannot hear).
// usage: node keys8-check.cjs <dir of keys8-ab.cjs output>. Per clip, before and after: every sounded note a clear fundamental at its
// pitch, not silent, little hiss, no clipping; then each gesture's own test (note counts, names, the cut's silence, the verdicts);
// the variants differ where they claim to (the plain control does not). One solo line: masking between lines is N/A.
const fs = require('fs');
const dir = process.argv[2], SR = 32000;
const KEYS = ['trill', 'stop', 'mordent', 'turn', 'port', 'coule', 'coupe', 'suspend', 'inegal', 'lift', 'plain'];
const rd = (k, l) => { const j = JSON.parse(fs.readFileSync(`${dir}/${k}-${l}.json`)); const b = fs.readFileSync(`${dir}/${k}-${l}.f32`); const f = new Float32Array(b.buffer, b.byteOffset, b.length / 4); const m = new Float32Array(f.length / 2); for (let i = 0; i < m.length; i++) m[i] = (f[2 * i] + f[2 * i + 1]) / 2; return { ...j, m }; };
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const gz = (x, i0, n, f) => { const w = 2 * Math.PI * f / SR, c = 2 * Math.cos(w); let a = 0, b = 0; for (let i = 0; i < n; i++) { const v = x[i0 + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1))); const t = v + c * a - b; b = a; a = t; } return a * a + b * b - c * a * b; };
const rms = (x, i0, n) => { let s = 0; for (let i = 0; i < n; i++) s += (x[i0 + i] ?? 0) ** 2; return Math.sqrt(s / Math.max(1, n)); };
const db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const res = {}; let allOk = true;
const say = (k, name, ok, detail) => { (res[k] ??= []).push({ name, ok, detail }); if (!ok) allOk = false; };
const D = {}; for (const l of ['before', 'after']) for (const k of KEYS) D[k + l] = rd(k, l);
const inNote = (c, i) => { const [on, end] = c.written[i]; return c.sounded.filter((q) => q.at >= on - 0.03 && q.at < end - 0.01); };
for (const l of ['before', 'after']) for (const k of KEYS) {
  const c = D[k + l], x = c.m, bad = [];
  for (const s of c.sounded) {
    const i0 = Math.round((s.at + 0.012) * SR), n = Math.round(0.06 * SR);
    if (i0 + n > x.length) continue;
    const pw = []; for (let m = 45; m <= 90; m++) pw.push([m, gz(x, i0, n, hz(m))]);
    pw.sort((a, b) => b[1] - a[1]);
    const rank = pw.findIndex((p) => p[0] === s.midi || p[0] === s.midi + 12 || p[0] === s.midi - 12);
    const level = db(rms(x, i0, n));
    if (rank > 3 || level < -55) bad.push(`${s.midi}@${s.at.toFixed(2)} rank${rank} ${level.toFixed(0)}dB`);
  }
  say(k + ' ' + l, 'each note has a clear fundamental at its pitch, and is not silent', bad.length === 0, bad.length ? bad.join('; ') : `${c.sounded.length} notes`);
  let hf = 0, tot = 0, pk = 0; const N = 2048;
  for (let i0 = 0; i0 + N <= x.length; i0 += N * 4) for (let b = 1; b < N / 2; b += 8) { const p = gz(x, i0, N, b * SR / N); tot += p; if (b * SR / N > 6000) hf += p; }
  for (let i = 0; i < x.length; i++) pk = Math.max(pk, Math.abs(x[i]));
  say(k + ' ' + l, 'little hiss (above 6 kHz under 5% of the energy), no clipping', hf / tot < 0.05 && pk < 0.99, `hf ${(100 * hf / tot).toFixed(2)}% peak ${pk.toFixed(2)}`);
  const written = c.written.length;
  say(k + ' ' + l, 'every written note sounds (none dropped, none added by the game)', c.perfects + c.goods === written && !c.diag.MISS && !c.diag.STRAY, `${c.perfects + c.goods} of ${written} struck; diag ${JSON.stringify(c.diag)}`);
}
const seq = (c, i) => inNote(c, i).map((q) => q.midi);
// 1. trill: one note per thumb leg; follows the thumb's own timing.
{ const ns = inNote(D.trillafter, 3); const gaps = ns.slice(1).map((q, j) => q.at - ns[j].at).slice(1);
  say('trill', 'after: one note per thumb leg (8 after the strike)', D.trillafter.performed[0]?.n === 8, `after ${D.trillafter.performed[0]?.n}, before ${D.trillbefore.performed[0]?.n}`);
  say('trill', 'after: the trill follows the thumb (last notes at least twice as far apart as the first)', gaps.length >= 6 && gaps[gaps.length - 1] > 1.8 * gaps[0], gaps.map((g) => (1000 * g).toFixed(0)).join(' ') + ' ms'); }
{ const s = seq(D.stopafter, 3), main = D.stopafter.written[3][2];
  say('stop', 'after: stopped on the upper note, it settles on the main note', s[s.length - 1] === main && s.length === 5, `${s.join(' ')} (main ${main})`); }
// 2. mordent: three, each main-lower-main.
{ const ok = [1, 3, 6].every((i) => { const s = seq(D.mordentafter, i), m = D.mordentafter.written[i][2]; return s.length === 3 && s[0] === m && s[1] < m && s[2] === m; });
  say('mordent', 'after: three mordents, each main, the note below, main', ok, [1, 3, 6].map((i) => seq(D.mordentafter, i).join(' ')).join(' | ')); }
// 3. turn: main, upper, main, lower, main.
{ const s = seq(D.turnafter, 3), m = D.turnafter.written[3][2], sb = seq(D.turnbefore, 3);
  say('turn', 'after: a turn: main, the note above, main, the note below, main', s.length === 5 && s[0] === m && s[1] > m && s[2] === m && s[3] < m && s[4] === m && D.turnafter.performed[0]?.kind === 'turn', `after ${s.join(' ')}; before ${sb.join(' ')} (${D.turnbefore.performed[0]?.kind})`); }
// 4. port de voix and cheute: named, and each grace a neighbour of its note.
{ const a = D.portafter, names = a.slides.map((q) => `${q.i}:${q.name}`).join(', '), bn = D.portbefore.slides.map((q) => `${q.i}:${q.name}`).join(', ');
  const graces = (c, i) => inNote(c, i).slice(0, -1).map((q) => q.midi);
  const g1 = graces(a, 1), g6 = graces(a, 6);
  say('port', 'after: the slide up a step is a port de voix, the slide down a step a cheute', names === '1:port de voix, 6:cheute', `after ${names}; before ${bn}`);
  say('port', 'after: each grace is the note itself or a step from it (nothing foreign)', [...g1.map((m) => Math.abs(m - 62)), ...g6.map((m) => Math.abs(m - 64))].every((d) => d <= 2) && g1.length + g6.length > 0, `note 1: ${g1.join(' ')} then 62; note 6: ${g6.join(' ')} then 64`); }
// 5. coulé: the passing note between 68 and 72.
{ const a = D.couleafter, s = seq(a, 3), names = a.slides.map((q) => q.name).join(', ');
  say('coule', "after: the slide across a third is a coulé, its passing note between (the player's own)", names === 'coulé' && s.some((m) => m > 68 && m < 72) && s[s.length - 1] === 72, `after ${names}: ${s.join(' ')}; before ${D.coulebefore.slides.map((q) => q.name).join(', ')}: ${seq(D.coulebefore, 3).join(' ')}`); }
// 6. son coupé: the flick stops the note as a key let go does (the harpsichord has no other way to stop a string): from just after
// the flick, its own pitch as quiet as the lifted control's (within 3 dB) and well under the note left ringing (before: 6 dB or more).
{ const [on, end] = D.coupeafter.written[3], t0 = on + 0.36, n = Math.round((end - 0.03 - t0) * SR), i0 = Math.round(t0 * SR), f0 = hz(D.coupeafter.written[3][2]);
  const lv = (c) => { let s = 0, k = 0; for (let j = i0; j + 1600 <= i0 + n; j += 800, k++) s += gz(c.m, j, 1600, f0) + gz(c.m, j, 1600, 2 * f0); return 10 * Math.log10(s / k + 1e-12); };
  const la = lv(D.coupeafter), lb = lv(D.coupebefore), ll = lv(D.liftafter);
  say('coupe', 'after: the flick stops the note like a key let go (within 3 dB of the lifted control, 6 dB or more under the ringing note)', D.coupeafter.sides.cuts === 1 && Math.abs(la - ll) <= 3 && lb - la >= 6, `flick ${la.toFixed(1)}, lifted ${ll.toFixed(1)}, ringing ${lb.toFixed(1)} dB; cuts ${D.coupeafter.sides.cuts}`); }
// 7. suspension and 8. inégalité: the same notes; the late notes now PERFECT.
for (const [k, n] of [['suspend', 1], ['inegal', 3]]) {
  const a = D[k + 'after'], b = D[k + 'before'];
  say(k, `after: the ${n} late note${n > 1 ? 's' : ''} after the lean count PERFECT (before: not all)`, a.sides.relieved === n && a.perfects === a.written.length && b.perfects < a.perfects, `after ${a.perfects} perfect (${a.sides.relieved} by the lean); before ${b.perfects} perfect, ${b.goods} good`);
  say(k, 'the same notes sound before and after (the lean changes the verdict, not the notes)', a.sounded.length === b.sounded.length && a.sounded.every((q, j) => q.midi === b.sounded[j].midi), `${a.sounded.length} and ${b.sounded.length}`);
}
// Variants differ where they claim to; the plain control does not.
const sig = (c) => JSON.stringify([c.sounded.map((q) => [q.midi, Math.round(q.at * 50)]), c.perfects, c.slides.map((q) => q.name), c.sides]);
for (const k of KEYS.filter((k) => !['plain', 'mordent', 'lift'].includes(k))) say(k, 'after differs from before', sig(D[k + 'after']) !== sig(D[k + 'before']), '');
{ const p = (c) => c.sounded.map((q) => q.midi).join(' ');
  say('plain', 'plain taps and a slow slide: the same before and after, no ornament', p(D.plainafter) === p(D.plainbefore) && !D.plainafter.performed.length, p(D.plainafter)); }
say('mordent', 'mordent: the same notes before and after (step 1 only made it answer sooner)', seq(D.mordentbefore, 3).join() === seq(D.mordentafter, 3).join(), '');
say('all', 'masking between lines: N/A (one solo line)', true, "only the player's line is rendered");
fs.writeFileSync(`${dir}/check.json`, JSON.stringify({ allOk, res }, null, 1));
for (const [k, a] of Object.entries(res)) for (const r of a) if (!r.ok || process.env.V) console.log(r.ok ? 'PASS' : 'FAIL', k, '-', r.name, '|', r.detail);
console.log(allOk ? 'ALL PASS' : 'SOME FAIL', Object.values(res).flat().length, 'checks');
