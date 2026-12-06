// Dnew-synthpop-bands-2: the round-2 A/B renders (SYNTH POP, DARKWAVE, BERLIN SCHOOL's drums). usage:
//   ITEMS='[["synthPop","wtc1f02",13,20,""], ...]' MODE=full|all PORT=5311 node synthpop2-render.cjs <outdir>
// Each item: [sound, piece, fromBar, toBar, drums ("" = the sound's home drums)]. Files per <sound>--<piece>:
//   .f32/json the full mix (SCORE=1 NOTES=1); -nd the same, the kit's strokes off; MODE=all adds -s<v>: voice v alone (kit off).
const { spawn } = require('child_process'); const fs = require('fs');
const out = process.argv[2], PORT = process.env.PORT || '5311', CONC = +(process.env.CONC || 2);
const ITEMS = JSON.parse(process.env.ITEMS), ALL = process.env.MODE === 'all';
const NODRUM = 'const C=(await import("/src/touch/chip.ts")).Chip; C.prototype.scheduleKitHit=function(){};';
fs.mkdirSync(out, { recursive: true });
const run = (sound, piece, fb, tb, drums, env) => new Promise((res) => {
  if (fs.existsSync(`${out}/${sound}--${piece}${env.SUF}.f32`)) return res();
  const lf = `${out}/list-${sound}-${piece}-${env.SUF}.json`; fs.writeFileSync(lf, JSON.stringify([[sound, piece, true]]));
  const p = spawn('node', [__dirname + '/render.cjs', out], { env: { ...process.env, PORT, LIST: lf, BY_SOUND: '1', FROM_BAR: String(fb), TO_BAR: String(tb), DRUMS: drums || '', ...env }, stdio: 'ignore' });
  p.on('exit', res);
});
const pool = async (jobs) => { let i = 0; await Promise.all(Array.from({ length: CONC }, async () => { while (i < jobs.length) await jobs[i++](); })); };
(async () => {
  const j1 = [];
  for (const [s, piece, fb, tb, dr] of ITEMS) {
    j1.push(() => run(s, piece, fb, tb, dr, { SUF: '', SCORE: '1', NOTES: '1' }));
    j1.push(() => run(s, piece, fb, tb, dr, { SUF: '-nd', SCORE: '1', PRE: NODRUM }));
  }
  await pool(j1);
  if (ALL) {
    const j2 = [];
    for (const [s, piece, fb, tb, dr] of ITEMS) {
      const f = `${out}/${s}--${piece}.json`; if (!fs.existsSync(f)) { console.log('MISSING', f); continue; }
      const n = JSON.parse(fs.readFileSync(f)).score.length;
      for (let v = 0; v < n; v++) j2.push(() => run(s, piece, fb, tb, dr, { SUF: `-s${v}`, SCORE: '1', NOTES: '1', PRE: NODRUM, MUTE: [...Array(n).keys()].filter((k) => k !== v).join(',') }));
    }
    await pool(j2);
  }
  console.log('done', fs.readdirSync(out).filter((x) => x.endsWith('.f32')).length, 'f32');
})();
