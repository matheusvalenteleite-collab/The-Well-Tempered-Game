// The listening assortment (docs/design/LISTENING-ASSORTMENT.md): render.cjs's clips (stereo f32, 32 kHz) as mono MP3 64 kbps,
// matched to -20 LUFS integrated as data/sources/schuebler/listening/encode.cjs does (ebur128, a limiter at -1 dBFS, a 1.5 s fade-out),
// measured again as encoded. Mono halves the size: ~580 clips must fit in three pages.
// usage: node encode-mono.cjs <render dir> <out dir> [name ...]   (no names: every .f32 in the render dir not yet encoded)
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const [inDir, outDir, ...given] = process.argv.slice(2);
const raw = ['-f', 'f32le', '-ar', '32000', '-ac', '2'];
const lufs = (args) => +/I:\s+(-?[\d.]+) LUFS/.exec(spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...args, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.split('Summary:').pop())[1];
fs.mkdirSync(outDir, { recursive: true });
const names = given.length ? given : fs.readdirSync(inDir).filter((f) => f.endsWith('.f32')).map((f) => f.slice(0, -4)).filter((n) => !fs.existsSync(`${outDir}/${n}.mp3`));
for (const n of names) {
  const src = `${inDir}/${n}.f32`, out = `${outDir}/${n}.mp3`;
  const secs = fs.statSync(src).size / 8 / 32000;
  let g = -20 - lufs([...raw, '-i', src]);
  let m;
  for (let pass = 0; pass < 3; pass++) {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...raw, '-i', src, '-af', `pan=mono|c0=0.5*c0+0.5*c1,volume=${g.toFixed(2)}dB,alimiter=limit=0.891:attack=1:release=40:level=false,afade=t=out:st=${Math.max(0, secs - 1.5).toFixed(2)}:d=1.5`, '-c:a', 'libmp3lame', '-b:a', '64k', '-ac', '1', '-map_metadata', '-1', out]);
    m = lufs(['-i', out]);
    if (Math.abs(m + 20) <= 0.2) break;
    g += -20 - m;
  }
  console.log(n, `${m} LUFS`, `${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
}
