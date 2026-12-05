// D1497: the drums-tempo page's clips as mp3: each pair (A, B) gets ONE gain (A matched to -20 LUFS), so a level difference between them is real.
// usage: node drums-ab-encode.cjs <render dir> <out dir>
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const [inDir, outDir] = process.argv.slice(2);
const raw = ['-f', 'f32le', '-ar', '32000', '-ac', '2'];
const lufs = (args) => +/I:\s+(-?[\d.]+) LUFS/.exec(spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...args, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.split('Summary:').pop())[1];
fs.mkdirSync(outDir, { recursive: true });
for (const [id, t] of [['wtc1f02', '0.6'], ['wtc1f02', '1.5'], ['wtc2f22', '1.5']]) {
  const g = -20 - lufs([...raw, '-i', `${inDir}/${id}-A${t}.f32`]);
  for (const v of ['A', 'B']) {
    const src = `${inDir}/${id}-${v}${t}.f32`, secs = fs.statSync(src).size / 8 / 32000;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...raw, '-i', src, '-af', `volume=${g.toFixed(2)}dB,alimiter=limit=0.891:attack=1:release=40:level=false,afade=t=out:st=${(secs - 1.2).toFixed(2)}:d=1.2`, '-b:a', '96k', `${outDir}/${id}-${v}${t}.mp3`]);
  }
  console.log(id, t, 'gain', g.toFixed(2), 'dB');
}
