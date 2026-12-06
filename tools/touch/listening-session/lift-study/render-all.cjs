// LIFT STUDY: renders every clip's mixes (A-D) and per-voice stems (A, entries 0 dB) with ../render.cjs.
// usage: PORT=<vite port> node render-all.cjs <out dir>      (E is made offline from the stems: carve.cjs)
const { spawnSync } = require('child_process');
const fs = require('fs');
const out = process.argv[2];
const FUGUES = require('./fugues.json');
const R = `${__dirname}/../render.cjs`;
const run = (env, id, tag) => {
  if (fs.existsSync(`${out}/${id}-${tag}.f32`)) return;
  const lf = `${out}/list-${id}.json`;
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(lf, JSON.stringify([['harpsichordSampled', id, 1]]));
  const r = spawnSync('node', [R, out], { env: { ...process.env, LIST: lf, NOTES: '1', SCORE: '1', DRUMS: 'none', SUF: '-' + tag, ...env }, encoding: 'utf8' });
  const line = (r.stdout + r.stderr).split('\n').find((l) => l.startsWith(id)) || r.stderr.slice(-300);
  console.log(id, tag, line.slice(0, 90));
  if (/ERROR/.test(line)) run(env, id, tag);
};
const MODES = { A: 'none', B: 'now', C: 'player', D: 'perf' };
for (const F of FUGUES) {
  const base = { FROM_BAR: String(F.from), TO_BAR: String(F.to) };
  const all = Array.from({ length: F.voices }, (_, i) => i);
  for (const [k, m] of Object.entries(MODES)) run({ ...base, LIFT_MODE: m, PLAYLINE: String(F.player), MUTE: String(F.player) }, F.id, k);
  for (const v of all) {
    if (v === F.player) run({ ...base, LIFT_MODE: 'none', PLAYLINE: String(v), MUTE: all.join(',') }, F.id, 's' + v);
    else run({ ...base, LIFT_MODE: 'none', MUTE: all.filter((x) => x !== v).join(',') }, F.id, 's' + v);
  }
}
