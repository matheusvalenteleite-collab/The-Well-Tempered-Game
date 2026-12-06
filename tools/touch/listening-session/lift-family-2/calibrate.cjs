// LIFT FAMILY STUDY: measures, per family and per class of note (subject-side / others-side), the level a family's colour changes as a side effect
// (each voice's stem alone, B against A, over the notes' own windows) and writes lv.json: the factors that undo it. The level is never the means.
// usage: node calibrate.cjs <dir>   (renders from render-family.cjs; run it with lv.json absent for the first pass, then render again)
const fs = require('fs');
const { load, written } = require('../lift-study/common.cjs');
const FAMS = require('./families2.json'), FUGUES = require('../lift-study/fugues.json');
const dir = process.argv[2];
const NO_LEVEL = ['harpsichord']; // the harpsichord's means are touch and timing only (never level): measured, never corrected
const out = {}, report = {};
const prev = fs.existsSync(`${dir}/lv.json`) ? JSON.parse(fs.readFileSync(`${dir}/lv.json`)) : {};
for (const fam of FAMS) {
  const F = FUGUES.find((x) => x.id === fam.fugue);
  const acc = { subj: [0, 0, 0, 0], other: [0, 0, 0, 0] }; // energy A, energy B, seconds A, seconds B
  for (let v = 0; v < F.voices; v++) {
    const a = load(dir, `${F.id}-sA${v}`), b = load(dir, `${F.id}-sB${v}`);
    if (!a || !b) continue;
    const cls = new Map((b.fam ?? []).map((x) => [x.v + ':' + x.on, x.cls]));
    const en = (j, w) => { const i0 = Math.max(0, Math.floor(w.s * 32000)), i1 = Math.min(j.m.length, Math.ceil(w.e * 32000)); let e = 0; for (let i = i0; i < i1; i++) e += j.m[i] * j.m[i]; return [e, Math.max(0, i1 - i0) / 32000]; };
    const wa = written(a, F.id).filter((w) => w.tick !== undefined), wb = written(b, F.id).filter((w) => w.tick !== undefined);
    for (const w of wb) {
      const c = cls.get(w.v + ':' + w.tick);
      if (c !== 'subj' && c !== 'other') continue;
      const x = wa.find((y) => y.v === w.v && y.tick === w.tick); if (!x) continue;
      const [ea, sa] = en(a, x), [eb, sb] = en(b, w);
      acc[c][0] += ea; acc[c][1] += eb; acc[c][2] += sa; acc[c][3] += sb;
    }
  }
  const d = (c) => { const [ea, eb, sa, sb] = acc[c]; return sa && sb && ea > 0 && eb > 0 ? 10 * Math.log10((eb / sb) / (ea / sa)) : 0; };
  const dbS = d('subj'), dbO = d('other');
  const p = prev[fam.key] ?? { subj: 1, other: 1 };
  const nxt = NO_LEVEL.includes(fam.key) ? { subj: 1, other: 1 } : { subj: Math.min(4, Math.max(0.25, p.subj * 10 ** (-dbS / 20))), other: Math.min(4, Math.max(0.25, p.other * 10 ** (-dbO / 20))) };
  out[fam.key] = nxt; report[fam.key] = { remainingDb: { subj: +dbS.toFixed(2), other: +dbO.toFixed(2) }, applied: p, next: nxt };
}
console.log(JSON.stringify(report, null, 1));
if (process.argv[3] === 'write') fs.writeFileSync(`${dir}/lv.json`, JSON.stringify(out, null, 1));
