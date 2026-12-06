// Machine checks of the ornament study page (sessions cannot hear). usage: node check.cjs <render dir>   -> prints PASS/FAIL, writes <dir>/check.json
// (1) ornament notes sit at the written pitches (the main note and its neighbours, +-2 semitones, nothing else); (2) A and B differ where claimed;
// (3) each clip's audio: a clear fundamental at every sounded note, no silence, little hiss, no clipping. One solo line: masking N/A.
const fs = require('fs'); const { CLIPS } = require('./clips.cjs');
const dir = process.argv[2], SR = 32000;
const rd = (k, l) => { const j = JSON.parse(fs.readFileSync(`${dir}/${k}-${l}.json`)); const b = fs.readFileSync(`${dir}/${k}-${l}.f32`); const f = new Float32Array(b.buffer, b.byteOffset, b.length / 4); const m = new Float32Array(f.length / 2); for (let i = 0; i < m.length; i++) m[i] = (f[2 * i] + f[2 * i + 1]) / 2; return { ...j, m }; };
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const gz = (x, i0, n, f) => { const w = 2 * Math.PI * f / SR, c = 2 * Math.cos(w); let a = 0, b = 0; for (let i = 0; i < n; i++) { const v = x[i0 + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1))); const t = v + c * a - b; b = a; a = t; } return a * a + b * b - c * a * b; };
const rms = (x, i0, n) => { let s = 0; for (let i = 0; i < n; i++) s += x[i0 + i] ** 2; return Math.sqrt(s / n); };
const db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const res = {}; let allOk = true;
const say = (k, name, ok, detail) => { (res[k] ??= []).push({ name, ok, detail }); if (!ok) allOk = false; };
const D = {};
for (const [k, c] of Object.entries(CLIPS)) for (const l of c.perB ? ['A', 'B', 'C'] : ['A', 'B']) D[k + l] = rd(k, l);
const target = (k) => (CLIPS[k].per ? Object.keys(CLIPS[k].per)[0] : Object.keys(CLIPS[k].perA)[0]) | 0;
// the sounded notes inside the target note, after the strike (the strike itself is the first one)
const inNote = (c, k) => { const w = c.written[target(k)]; return c.sounded.filter((s) => s.at >= w[0] - 0.005 && s.at < w[1] - 0.01); };
for (const [name, c] of Object.entries(D)) {
  const k = name.slice(0, -1), x = c.m;
  // 1. pitches
  const foreign = c.sounded.filter((s) => { const w = c.written.filter((q) => s.at >= q[0] - 0.005).at(-1); return !w || Math.abs(s.midi - w[2]) > 2; });
  say(name, 'every sounded note is the written note or its neighbour (+-2 semitones): no foreign pitch', foreign.length === 0, foreign.length ? foreign.map((s) => s.midi + '@' + s.at.toFixed(2)).join(' ') : `${c.sounded.length} notes`);
  // 3. audio
  const bad = [];
  for (const s of c.sounded) {
    const i0 = Math.round((s.at + 0.012) * SR), n = Math.round(0.09 * SR);
    if (i0 + n > x.length) continue;
    const pw = []; for (let m = 40; m <= 90; m++) pw.push([m, gz(x, i0, n, hz(m))]);
    pw.sort((a, b) => b[1] - a[1]);
    const rank = pw.findIndex((p) => p[0] === s.midi || p[0] === s.midi + 12 || p[0] === s.midi - 12);
    const level = db(rms(x, i0, n));
    if (rank > 3 || level < -55) bad.push(`${s.midi}@${s.at.toFixed(2)} rank${rank} ${level.toFixed(0)}dB`);
  }
  say(name, 'each note has a clear fundamental at its pitch, and is not silent', bad.length === 0, bad.length ? bad.join('; ') : `${c.sounded.length} notes`);
  let hf = 0, tot = 0, pk = 0; const N = 2048;
  for (let i0 = 0; i0 + N <= x.length; i0 += N * 4) for (let b = 1; b < N / 2; b += 8) { const p = gz(x, i0, N, b * SR / N); tot += p; if (b * SR / N > 6000) hf += p; }
  for (let i = 0; i < x.length; i++) pk = Math.max(pk, Math.abs(x[i]));
  say(name, 'little hiss (above 6 kHz under 5% of the energy), no clipping', hf / tot < 0.05 && pk < 0.99, `hf ${(100 * hf / tot).toFixed(2)}% peak ${pk.toFixed(2)}`);
}
// 2. A and B differ where claimed. Ornament notes: the sounded ones in the target note after its strike.
const orn = (name) => { const k = name.slice(0, -1); return inNote(D[name], k).slice(1); };
const runs = (ns, gap) => { const r = [[]]; ns.forEach((s, i) => { if (i && s.at - ns[i - 1].at > gap) r.push([]); r.at(-1).push(s); }); return r.filter((q) => q.length); };
for (const k of ['tired_free', 'tired_print']) {
  const a = orn(k + 'A'), b = orn(k + 'B'), endA = a.length ? a.at(-1).at : 0;
  const after = b.filter((s) => s.at > endA + 0.1);
  say(k, 'P1: B has trill notes after the point where A went plain (at least 5, and no pause over 0.2 s between its notes)', after.length >= 5 && runs(b, 0.2).length === 1, `A's trill ends at ${endA.toFixed(2)} s with ${a.length} notes; B has ${b.length} notes, ${after.length} after`);
}
for (const k of ['again_free', 'again_print']) {
  const a = orn(k + 'A'), b = orn(k + 'B'), rb = runs(b, 0.13), ra = runs(a, 0.13);
  const second = rb[1] || [];
  say(k, 'P2: B has a second trill run after the rest (at least 6 notes alternating two pitches)', rb.length >= 2 && second.length >= 6 && new Set(second.map((s) => s.midi)).size <= 3, `B runs: ${rb.map((q) => q.length).join('+')}; A runs: ${ra.map((q) => q.length).join('+')}`);
  if (k === 'again_print') say(k, 'P2: A (today) has only the first run', ra.length === 1, `A runs ${ra.map((q) => q.length).join('+')}`);
}
for (const k of ['shaped_free', 'shaped_print']) {
  const gaps = (ns) => ns.slice(1).map((s, i) => s.at - ns[i].at);
  const a = orn(k + 'A'), b = orn(k + 'B'), ga = gaps(a), gb = gaps(b);
  const avg = (v) => v.reduce((p, q) => p + q, 0) / (v.length || 1);
  // skip the notes of the quick start (the first three gaps are the reader's own start), then the next gaps, against the ones after the half beat
  const i0 = k === 'shaped_free' ? 3 : 1;
  const early = avg(gb.slice(i0, i0 + 3)), late = avg(gb.slice(i0 + 7, i0 + 12));
  say(k, 'P3: B onset intervals accelerate (first three gaps at least 25% longer than the later ones) and A does not', early > 1.25 * late && avg(ga.slice(i0, i0 + 3)) < 1.15 * avg(ga.slice(i0 + 7, i0 + 12)), `B ${(1000 * early).toFixed(0)} ms then ${(1000 * late).toFixed(0)} ms; A ${(1000 * avg(ga.slice(i0, i0 + 3))).toFixed(0)} then ${(1000 * avg(ga.slice(i0 + 7, i0 + 12))).toFixed(0)}`);
  say(k, 'P3: same pitches, no extra notes (B has no more ornament notes than A, and the same pitch set)', b.length <= a.length && [...new Set(b.map((s) => s.midi))].every((m) => a.some((s) => s.midi === m)), `A ${a.length} notes, B ${b.length}; pitches B ${[...new Set(b.map((s) => s.midi))].join(',')}`);
  const lastA = a.at(-1), lastB = b.at(-1);
  say(k, 'P3: the end is clean (B ends on the main note, as A)', lastB && lastB.midi === lastA.midi, `A ends on ${lastA.midi}, B on ${lastB.midi}`);
}
{
  const a = orn('flickA'), b = orn('flickB'), c = orn('flickC');
  say('flick', 'P4: the flick gives the turn (four notes: upper, main, lower, main)', b.length === 4 && b[0].midi > b[1].midi && b[2].midi < b[1].midi && b[3].midi === b[1].midi, `B notes ${b.map((s) => s.midi).join(' ')}`);
  say('flick', 'P4: the same flick on today\'s code gives nothing', c.length === 0, `${c.length} ornament notes`);
  say('flick', "P4: today's nearest equivalent (a late vertical wag) also gives a turn, so the two sound alike by design", a.length === 4, `A notes ${a.map((s) => s.midi).join(' ')}`);
}
fs.writeFileSync(`${dir}/check.json`, JSON.stringify({ allOk, res }, null, 1));
for (const [k, a] of Object.entries(res)) for (const r of a) console.log(r.ok ? 'PASS' : 'FAIL', k, '-', r.name, '|', r.detail);
console.log(allOk ? 'ALL PASS' : 'SOME FAIL');
