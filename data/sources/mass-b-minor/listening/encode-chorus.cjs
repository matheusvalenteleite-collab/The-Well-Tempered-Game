// D1121, ROUND 4: render-chorus.cjs's passages encoded as the page's clips: each matched to -20 LUFS integrated (ffmpeg ebur128, full band,
// stereo; measured again as decoded and corrected, up to four passes, to within 0.3 LU), a limiter at -1 dBFS, a 1.5 s fade-out,
// MP3 96 kbps stereo (lame, 32 kHz). Also the bass band's share: the power under 200 Hz against the whole, before the matching (dB).
// usage: node encode-chorus.cjs <render dir> <out dir> <prefix> <sound:tag> ...   e.g. K analog:K1 sid64:K2 chip:K3 orchestraOrgan:K4
const fs = require('fs');
const { spawnSync, execFileSync } = require('child_process');
const [inDir, outDir, ...pairs] = process.argv.slice(2);
const SR = 32000, TARGET = -20, FADE = 1.5, KBPS = 96;
const raw = ['-f', 'f32le', '-ar', String(SR), '-ac', '2'];
const run = (args) => spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...args], { encoding: 'utf8', maxBuffer: 1 << 26 }).stderr;
const lufs = (input, inArgs = []) => { const s = run([...inArgs, '-i', input, '-af', 'ebur128=peak=sample', '-f', 'null', '-']); const t = s.slice(s.lastIndexOf('Summary:')); return { lufs: +/I:\s+(-?[\d.]+) LUFS/.exec(t)[1], peak: +/Peak:\s+(-?[\d.]+|-inf) dBFS/.exec(t)[1] }; };
const rms = (input, af) => +(/RMS level dB: (-?[\d.]+)/.exec(run([...raw, '-i', input, '-af', `${af}astats=metadata=0`, '-f', 'null', '-']).split('Overall')[1] ?? '')?.[1] ?? NaN);
fs.mkdirSync(outDir, { recursive: true });
const out = {};
for (const pair of pairs) {
  const [sound, tag] = pair.split(':');
  const info = JSON.parse(fs.readFileSync(`${inDir}/${sound}.json`, 'utf8'));
  const src = `${inDir}/${sound}.f32`;
  const secs = info.passage + 1;           // the passage and a second of the last chord's ring, then the fade
  const whole = rms(src, ''), low = rms(src, 'lowpass=f=200,lowpass=f=200,');
  let gainDb = TARGET - lufs(src, raw).lufs, m = null;
  const mp3 = `${outDir}/${tag}.mp3`;
  for (let pass = 0; pass < 4; pass++) {
    const af = `volume=${gainDb.toFixed(2)}dB,alimiter=limit=0.891:attack=1:release=40:level=false:latency=1,atrim=0:${secs.toFixed(3)},afade=t=out:st=${(secs - FADE).toFixed(3)}:d=${FADE}`;
    execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...raw, '-i', src, '-af', af, '-c:a', 'libmp3lame', '-b:a', `${KBPS}k`, '-ar', String(SR), '-ac', '2', '-map_metadata', '-1', mp3]);
    m = lufs(mp3);
    if (Math.abs(m.lufs - TARGET) <= 0.3) break;
    gainDb += TARGET - m.lufs;
  }
  out[tag] = { sound, lufs: m.lufs, peakDb: m.peak, gainDb: +gainDb.toFixed(2), bassShareDb: +(low - whole).toFixed(1), stolen: info.stolen, stolenOwn: info.stolenOwn, failed: info.failed, cap: info.cap, bpm: info.bpm, bytes: fs.statSync(mp3).size };
  console.log(tag, JSON.stringify(out[tag]));
}
fs.writeFileSync(`${outDir}/clips-${pairs[0].split(':')[1][0]}.json`, JSON.stringify(out, null, 1));
