// D1134: render.cjs's clips (stereo f32, 32 kHz) as workshop/listening/schuebler-organ/<name>.mp3: matched to -20 LUFS integrated (full range,
// ffmpeg ebur128; the mass-kyrie page's way), a limiter at -1 dBFS, a 1.5 s fade-out, MP3 96 kbps stereo; measured again as encoded.
// usage: node encode.cjs <render dir> <out dir> <name>...
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const [inDir, outDir, ...names] = process.argv.slice(2);
const raw = ['-f', 'f32le', '-ar', '32000', '-ac', '2'];
const lufs = (args) => +/I:\s+(-?[\d.]+) LUFS/.exec(spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...args, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.split('Summary:').pop())[1];
fs.mkdirSync(outDir, { recursive: true });
for (const n of names) {
  const src = `${inDir}/${n}.f32`, out = `${outDir}/${n}.mp3`;
  const secs = fs.statSync(src).size / 8 / 32000;
  let g = -20 - lufs([...raw, '-i', src]);
  let m;
  for (let pass = 0; pass < 3; pass++) {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...raw, '-i', src, '-af', `volume=${g.toFixed(2)}dB,alimiter=limit=0.891:attack=1:release=40:level=false,afade=t=out:st=${(secs - 1.5).toFixed(2)}:d=1.5`, '-c:a', 'libmp3lame', '-b:a', '96k', '-map_metadata', '-1', out]);
    m = lufs(['-i', out]);
    if (Math.abs(m + 20) <= 0.2) break;
    g += -20 - m;
  }
  console.log(n, `${m} LUFS`, `${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
}
