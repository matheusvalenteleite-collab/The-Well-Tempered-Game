// Dnew-abbey-road-psych-1/2: the ABBEY ROAD page's clips as mp3. Each piece gets ONE gain (its A matched to -20 LUFS), so
// a level difference between today, the three drummers and the three basses is real.
// usage: node abbey-psych-encode.cjs <render dir> <out dir>
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const [inDir, outDir] = process.argv.slice(2);
const raw = ['-f', 'f32le', '-ar', '32000', '-ac', '2'];
const lufs = (args) => +/I:\s+(-?[\d.]+) LUFS/.exec(spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...args, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.split('Summary:').pop())[1];
fs.mkdirSync(outDir, { recursive: true });
for (const id of ['wtc1f16', 'wtc2f07', 'bwv790', 'bwv794']) {
  const g = -20 - lufs([...raw, '-i', `${inDir}/${id}-A.f32`]);
  for (const v of ['A', 'B', 'C', 'D', 'Pt', 'Pd', 'Pp']) {
    const src = `${inDir}/${id}-${v}.f32`, secs = fs.statSync(src).size / 8 / 32000;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...raw, '-i', src, '-af', `volume=${g.toFixed(2)}dB,alimiter=limit=0.891:attack=1:release=40:level=false,afade=t=out:st=${(secs - 1.2).toFixed(2)}:d=1.2`, '-b:a', '96k', `${outDir}/${id}-${v}.mp3`]);
  }
  console.log(id, 'gain', g.toFixed(2), 'dB');
}
