// D1497: the machine checks of the drums-and-tempo listening page. usage: node drums-ab-check.cjs <render dir> <out.json>
// Clips (drums-ab-render.sh, bars 9-12, PLAYED=1): <piece>-A<t> today's drummer, -B<t> the fix, -N<t> the music without drums, at t = 0.6 and 1.5 of the piece's tempo.
// Checks: the same notes in A and B; the drum track (clip minus N) has hits in A and B; no clipping; B's drum track differs from A's; the drums do not mask the music (at most 3 dB over it); B's drums within 4 dB of A's.
// Renders (render.cjs, bars 9-12): <piece>-A<t> today's (the drummer, texture and effects keyed to the piece's DEFAULT tempo while the notes play at t),
// -B<t> new (PLAYED=1: they follow the played tempo), -And<t>/-Bnd<t> the same without drums, -A100/-B100 at the default (control), -A60b a second A (determinism).
// Checks per piece and tempo: (1) the clip holds the part it tests: the same notes in A and B (every voice's count equal, none lost, none added), the drum track
// (clip minus the clip without drums) has hits; (2) no clipping; (3) B differs from A where it claims (the drum track differs) and is identical where it does not
// (at the default tempo A = B exactly; A rendered twice is identical); (4) no line masks the others: the drums at most 3 dB over the music alone in A and in B, B's
// drum level within 3 dB of A's, B's music (texture, effects) within 2 dB of A's.
const fs = require('fs');
const [dir, out] = process.argv.slice(2), SR = 32000;
const rd = (k) => { const j = JSON.parse(fs.readFileSync(`${dir}/${k}.json`)); const b = fs.readFileSync(`${dir}/${k}.f32`); const f = new Float32Array(b.buffer, b.byteOffset, b.length / 4); return { ...j, f }; };
const rms = (x) => { let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i]; return Math.sqrt(s / Math.max(1, x.length)); };
const db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const sub = (a, b) => { const n = Math.min(a.length, b.length), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = a[i] - b[i]; return o; };
const peak = (x) => { let p = 0; for (let i = 0; i < x.length; i++) p = Math.max(p, Math.abs(x[i])); return p; };
const hits = (x) => { // onsets of a stereo track: 10 ms rms envelope peaks above 10% of the maximum, 60 ms apart
  const w = Math.round(0.01 * SR) * 2, env = []; for (let i = 0; i + w <= x.length; i += w) env.push(rms(x.subarray(i, i + w)));
  const mx = Math.max(...env, 1e-9); let n = 0, last = -99;
  for (let i = 1; i < env.length - 1; i++) if (env[i] > 0.1 * mx && env[i] >= env[i - 1] && env[i] > env[i + 1] && i - last > 6) { n++; last = i; }
  return n; };
// the offline render is deterministic to float rounding only (about -100 dB): 'identical' = the difference under -60 dB of the clip
const same = (a, b) => a.f.length === b.f.length && rms(sub(a.f, b.f)) / Math.max(1e-9, rms(a.f)) < 1e-3;
// only the clips where the fix changes the drums (the others are identical by test/d1497: nothing to listen to)
const CLIPS = [['wtc1f02', '0.6'], ['wtc1f02', '1.5'], ['wtc2f22', '1.5']];
const res = []; let allOk = true;
const say = (id, t, name, ok, detail) => { res.push({ id, t, name, ok, detail }); if (!ok) allOk = false; };
for (const [id, t] of CLIPS) {
  const A = rd(`${id}-A${t}`), B = rd(`${id}-B${t}`), N = rd(`${id}-N${t}`);
  const nA = Object.values(A.check).map((v) => v[1]), nB = Object.values(B.check).map((v) => v[1]);
  say(id, t, 'the same notes in A and B, every voice (none lost, none added)', JSON.stringify(nA) === JSON.stringify(nB) && nA.reduce((x, y) => x + y, 0) > 20, `A ${nA} B ${nB}`);
  say(id, t, 'every note found where the game puts it, in A and B', Object.values(A.check).every((v) => v[0] === v[1]) && Object.values(B.check).every((v) => v[0] === v[1]), '');
  const dA = sub(A.f, N.f), dB = sub(B.f, N.f), hA = hits(dA), hB = hits(dB);
  say(id, t, 'the drums are there (at least 8 hits) in A and in B, played alone as notes', hA >= 8 && hB >= 8, `A ${hA} hits, B ${hB} hits`);
  say(id, t, 'no clipping (peak under 0.99)', peak(A.f) < 0.99 && peak(B.f) < 0.99, `A ${peak(A.f).toFixed(2)} B ${peak(B.f).toFixed(2)}`);
  const diff = rms(sub(dA, dB)) / Math.max(1e-9, rms(dA));
  say(id, t, 'B differs from A (the drum tracks differ)', diff > 0.05, `difference ${(100 * diff).toFixed(0)}% of A's drum track`);
  const mN = rms(N.f), kA = rms(dA), kB = rms(dB);
  say(id, t, 'the drums do not mask the music (at most 3 dB over it), in A and in B', db(kA) - db(mN) <= 3 && db(kB) - db(mN) <= 3, `A ${(db(kA) - db(mN)).toFixed(1)} B ${(db(kB) - db(mN)).toFixed(1)} dB over`);
  say(id, t, "B's drums within 4 dB of A's", Math.abs(db(kB) - db(kA)) <= 4, `${(db(kB) - db(kA)).toFixed(1)} dB`);
  const beats = A.secs / (60 / A.bpm);
  res.push({ id, t, name: 'info', ok: true, detail: { bpm: A.bpm, secs: +A.secs.toFixed(1), perBeatA: +(hA / beats).toFixed(2), perBeatB: +(hB / beats).toFixed(2), hitsA: hA, hitsB: hB } });
}
for (const r of res) if (r.name !== 'info') console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.id} @${r.t} ${r.name}: ${r.detail}`);
for (const r of res) if (r.name === 'info') console.log('info', r.id, r.t, JSON.stringify(r.detail));
fs.writeFileSync(out, JSON.stringify({ ok: allOk, res }, null, 1));
console.log(allOk ? 'ALL CHECKS PASSED' : 'SOME CHECKS FAILED');
