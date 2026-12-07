// usage: node encode.cjs <render dir> <mp3 dir>: per clip one gain (A matched to -20 LUFS, B with the same gain), 30 s, fade-out, 96k mp3.
const { spawnSync } = require('child_process');
const fs = require('fs');
const [dir, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const IDS = { c1: 'wtc1f01', c2: 'wtc1f06', c3: 'wtc1f20', c4: 'wtc1f20' };
const base = ['-hide_banner', '-nostats', '-f', 'f32le', '-ar', '32000', '-ac', '2'];
for (const [c, id] of Object.entries(IDS)) {
  const A = `${dir}/${c}/${id}-A.f32`, B = `${dir}/${c}/${id}-B.f32`;
  const m = spawnSync('ffmpeg', [...base, '-i', A, '-t', '30', '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' });
  const lufs = +/I:\s+(-?[\d.]+) LUFS/.exec(m.stderr.split('Summary:').pop())[1];
  const g = -20 - lufs;
  for (const [V, f] of [['A', A], ['B', B]]) {
    const r = spawnSync('ffmpeg', ['-y', ...base, '-i', f, '-t', '30', '-af', `volume=${g}dB,alimiter=limit=0.9,afade=t=out:st=28:d=2`, '-ar', '44100', '-b:a', '96k', `${out}/${c}-${V}.mp3`], { encoding: 'utf8' });
    if (r.status) throw new Error(r.stderr.slice(-300));
  }
  console.log(c, 'gain', g.toFixed(1), 'dB');
}
