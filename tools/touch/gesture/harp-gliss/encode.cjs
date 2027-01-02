// D1124, THE HARP'S SLIDE: render.cjs's clips (jobs.json: A today, B the harpist's glissando, each with the band and the harp alone)
// encoded for workshop/listening/harp-gliss/: each matched to -20 LUFS integrated (ffmpeg ebur128; measured again as decoded and corrected,
// up to four passes, to within 0.3 LU), a limiter at -1 dBFS, a 1.5 s fade-out, MP3 96 kbps mono. Writes <out>/clips.json too
// (the measured loudness and the seconds where the thumb slid).
// usage: PORT=<port> node tools/touch/gesture/render.cjs <wav dir> tools/touch/gesture/harp-gliss/jobs.json
//        node tools/touch/gesture/harp-gliss/encode.cjs <wav dir> workshop/listening/harp-gliss
const fs = require('fs');
const { spawnSync, execFileSync } = require('child_process');
const [inDir, outDir] = process.argv.slice(2);
const TARGET = -20, FADE = 1.5, KBPS = 96;
const run = (args) => spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...args], { encoding: 'utf8', maxBuffer: 1 << 26 }).stderr;
const lufs = (input) => { const s = run(['-i', input, '-af', 'ebur128=peak=sample', '-f', 'null', '-']); const t = s.slice(s.lastIndexOf('Summary:')); return { lufs: +/I:\s+(-?[\d.]+) LUFS/.exec(t)[1], peak: +/Peak:\s+(-?[\d.]+|-inf) dBFS/.exec(t)[1] }; };
fs.mkdirSync(outDir, { recursive: true });
const out = {};
for (const f of fs.readdirSync(inDir).filter((x) => x.endsWith('.wav')).sort()) {
  const name = f.slice(0, -4);
  const info = JSON.parse(fs.readFileSync(`${inDir}/${name}.json`, 'utf8'));
  const src = `${inDir}/${f}`;
  const secs = info.job.secs + 1.2;
  let gainDb = TARGET - lufs(src).lufs, m = null;
  const mp3 = `${outDir}/${name}.mp3`;
  for (let pass = 0; pass < 4; pass++) {
    const af = `volume=${gainDb.toFixed(2)}dB,alimiter=limit=0.891:attack=1:release=40:level=false:latency=1,atrim=0:${secs.toFixed(3)},afade=t=out:st=${(secs - FADE).toFixed(3)}:d=${FADE}`;
    execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', src, '-af', af, '-c:a', 'libmp3lame', '-b:a', `${KBPS}k`, '-ac', '1', '-map_metadata', '-1', mp3]);
    m = lufs(mp3);
    if (Math.abs(m.lufs - TARGET) <= 0.3) break;
    gainDb += TARGET - m.lufs;
  }
  out[name] = { piece: info.piece, player: info.player, lufs: m.lufs, peakDb: m.peak, gainDb: +gainDb.toFixed(2), slid: info.slid, bytes: fs.statSync(mp3).size };
  console.log(name, JSON.stringify(out[name]));
}
fs.writeFileSync(`${outDir}/clips.json`, JSON.stringify(out, null, 1));
