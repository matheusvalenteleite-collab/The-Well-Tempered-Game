// Lead designer, four new sounds (MINIMAL, EDM, SYNTH POP, FORRO) listening page: renders (bars 1-9) for three pieces, A = the piece's default sound.
// usage: PORT=5311 node four-sounds-render.cjs <outdir>   (dev server on PORT). Files per <sound>--<piece>:
//   <key>.f32/json  full mix (SCORE=1 NOTES=1);  <key>-nd  same, the kit's strokes off (music alone; mix minus this = the drum stem);
//   <key>-s<v>      voice v alone (all other voices muted, kit off), for the pitch check.
const { spawn } = require('child_process'); const fs = require('fs');
const out = process.argv[2], PORT = process.env.PORT || '5311', CONC = +(process.env.CONC || 3);
const PIECES = [['bwv772', 'gameboy'], ['wtc1f02', 'berlinSchool'], ['wtc1f01', 'pianoSampled']];
const NEW = ['minimal', 'edm', 'synthPop', 'forro'];
const NODRUM = 'const C=(await import("/src/touch/chip.ts")).Chip; C.prototype.scheduleKitHit=function(){};';
fs.mkdirSync(out, { recursive: true });
const run = (sound, piece, def, env) => new Promise((res) => {
  const lf = `${out}/list-${sound}-${piece}-${env.SUF}.json`; fs.writeFileSync(lf, JSON.stringify([[sound, piece, sound !== def]]));
  const p = spawn('node', [__dirname + '/render.cjs', out], { env: { ...process.env, PORT, LIST: lf, BY_SOUND: '1', FROM_BAR: '1', TO_BAR: '9', ...env }, stdio: 'ignore' });
  p.on('exit', res);
});
const pool = async (jobs) => { let i = 0; await Promise.all(Array.from({ length: CONC }, async () => { while (i < jobs.length) await jobs[i++](); })); };
(async () => {
  const sounds = (def) => [def, ...NEW];
  // phase 1: full mixes and drum-less mixes
  const j1 = [];
  for (const [piece, def] of PIECES) for (const s of sounds(def)) {
    j1.push(() => run(s, piece, def, { SUF: '', SCORE: '1', NOTES: '1' }));
    j1.push(() => run(s, piece, def, { SUF: '-nd', SCORE: '1', PRE: NODRUM }));
  }
  await pool(j1);
  // phase 2: each voice alone
  const j2 = [];
  for (const [piece, def] of PIECES) for (const s of sounds(def)) {
    const f = `${out}/${s}--${piece}.json`; if (!fs.existsSync(f)) { console.log('MISSING', f); continue; }
    const n = JSON.parse(fs.readFileSync(f)).score.length;
    for (let v = 0; v < n; v++) j2.push(() => run(s, piece, def, { SUF: `-s${v}`, SCORE: '1', NOTES: '1', PRE: NODRUM, MUTE: [...Array(n).keys()].filter((k) => k !== v).join(',') }));
  }
  await pool(j2);
  console.log('done', fs.readdirSync(out).filter((x) => x.endsWith('.f32')).length, 'f32');
})();
