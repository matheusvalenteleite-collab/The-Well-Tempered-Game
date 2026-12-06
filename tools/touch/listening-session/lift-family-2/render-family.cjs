// LIFT FAMILY STUDY (D1967): renders each family's mixes A (no lift), B (the family's means), C (B + 1.5 dB on the player's own subject entries)
// and the per-voice stems of A and B, with ../render.cjs.   usage: PORT=<vite port> node render-family.cjs <out dir> [family key ...]
// The level factors (lv.json, written by calibrate.cjs) are read if present.
const { spawnSync } = require('child_process');
const fs = require('fs');
const out = process.argv[2];
const only = process.argv.slice(3);
const FAMS = require('./families2.json');
const FUGUES = require('../lift-study/fugues.json');
const R = `${__dirname}/../render.cjs`;
const LV = fs.existsSync(`${out}/lv.json`) ? JSON.parse(fs.readFileSync(`${out}/lv.json`)) : {};
const run = (fam, F, env, tag, pre, tries = 3) => {
  if (fs.existsSync(`${out}/${F.id}-${tag}.f32`)) return;
  const lf = `${out}/list-${F.id}.json`;
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(lf, JSON.stringify([[fam.sound, F.id, 1]]));
  const r = spawnSync('node', [R, out], { env: { ...process.env, LIST: lf, NOTES: '1', SCORE: '1', DRUMS: 'none', SUF: '-' + tag, LIFT_MODE: 'none', FROM_BAR: String(F.from), TO_BAR: String(F.to), PRE: pre, ...env }, encoding: 'utf8' });
  const line = (r.stdout + r.stderr).split('\n').find((l) => l.startsWith(F.id)) || r.stderr.slice(-300);
  console.log(fam.key, tag, line.slice(0, 90));
  if (/ERROR/.test(line) && tries > 0) run(fam, F, env, tag, pre, tries - 1);
};
for (const fam of FAMS) {
  if (only.length && !only.includes(fam.key)) continue;
  const F = FUGUES.find((x) => x.id === fam.fugue);
  const lv = LV[fam.key] ?? { subj: 1, other: 1 };
  const on = `window.__famlog = []; const FM = await import('/src/touch/lift-family.ts'); FM.FAMILY.on = ${JSON.stringify(fam.key)}; FM.FAMILY.lv.subj = ${lv.subj}; FM.FAMILY.lv.other = ${lv.other};`;
  const c = `const PL2 = await import('/src/touch/player-lift.ts'); PL2.ENTRY.player = 1.5; PL2.ENTRY.band = 0;`;
  const all = Array.from({ length: F.voices }, (_, i) => i);
  const mix = { PLAYLINE: String(F.player), MUTE: String(F.player) };
  run(fam, F, mix, 'A', '');
  run(fam, F, mix, 'B', on);
  run(fam, F, mix, 'C', on + c);
  for (const [t, pre] of [['sA', ''], ['sB', on]]) for (const v of all) {
    if (v === F.player) run(fam, F, { PLAYLINE: String(v), MUTE: all.join(',') }, t + v, pre);
    else run(fam, F, { MUTE: all.filter((x) => x !== v).join(',') }, t + v, pre);
  }
}
