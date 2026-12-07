// Dnew-organ-trills-tempi-3: the clips as mp3, each pair (A, B) with ONE gain (A matched to -20 LUFS), so a level difference between them is real.
// usage: node organ-trills-tempi-encode.cjs <render dir (A/, B/)> <out dir>
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const [inDir, outDir] = process.argv.slice(2);
const raw = ['-f', 'f32le', '-ar', '32000', '-ac', '2'];
const lufs = (args) => +/I:\s+(-?[\d.]+) LUFS/.exec(spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...args, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.split('Summary:').pop())[1];
fs.mkdirSync(outDir, { recursive: true });
const keys = fs.readdirSync(`${inDir}/A`).filter((f) => f.endsWith('.f32')).map((f) => f.slice(0, -4));
for (const k of keys) {
  const g = -20 - lufs([...raw, '-i', `${inDir}/A/${k}.f32`]);
  for (const v of ['A', 'B']) {
    const src = `${inDir}/${v}/${k}.f32`, secs = fs.statSync(src).size / 8 / 32000;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...raw, '-i', src, '-af', `volume=${g.toFixed(2)}dB,alimiter=limit=0.891:attack=1:release=40:level=false,afade=t=out:st=${Math.max(0, secs - 1.2).toFixed(2)}:d=1.2`, '-b:a', '96k', `${outDir}/${k}-${v}.mp3`]);
  }
  console.log(k, 'gain', g.toFixed(2), 'dB');
}
