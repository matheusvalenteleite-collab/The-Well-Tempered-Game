// LIFT STUDY: encodes the 25 clips (mono mp3) and builds the self-contained listening page.
// usage: node build-page.cjs <render dir> <out dir (mp3 + html)>      (needs ffmpeg; run lift-check.cjs first: it must pass)
const fs = require('fs');
const { spawnSync } = require('child_process');
const C = require('./common.cjs');
const [dir, out] = process.argv.slice(2);
const rep = JSON.parse(fs.readFileSync(`${__dirname}/CHECK.json`, 'utf8'));
if (!rep.ok) throw new Error('the checks did not pass: no page');
fs.mkdirSync(out, { recursive: true });
const SR = C.SR, VERS = [['A', 'no lift'], ['B', 'as now'], ['C', 'your voice only'], ['D', 'performer’s lift (time and touch)'], ['E', 'engineer’s lift (carve)']];
const DESC = {
  wtc2f18: ['The subject enters in the top voice, the answer in the middle voice, then the subject again in the bass.', 'the middle voice (the answer, bar 5)'],
  wtc1f02: ['The subject enters in the top voice at bar 11 and the answer follows in the middle voice at bar 15, over the bass.', 'the middle voice (the answer, bar 15)'],
  wtc1f06: ['The subject enters in the top voice, the answer in the middle voice at bar 3, the subject in the bass at bar 6, and again in the top voice at bar 8.', 'the middle voice (the answer, bar 3)'],
  wtc1f01: ['Four voices enter one by one: alto, soprano, tenor, bass; the soprano and the tenor take the subject up again at bar 7.', 'the tenor, the third voice from the top (bars 4 and 7)'],
  wtc1f20: ['Four voices: the bass finishes its subject, the tenor answers at bar 11, the soprano has the subject at bar 14, the alto at bar 17, the tenor again at bar 18.', 'the tenor, the third voice from the top (bars 11 and 18)'],
};
const cards = [];
for (const [fi, F] of C.FUGUES.entries()) {
  const J = {}; for (const [k] of VERS) J[k] = C.load(dir, `${F.id}-${k}`);
  const t0 = Math.max(0, J.A.first - 0.1), i0 = Math.round(t0 * SR), n = J.A.m.length - i0;
  // one shared gain per fugue (A's loudness to -22 dBFS RMS, never a peak over -1 dBFS in any version), so the 1-2 dB steps survive
  let r2 = 0, pk = 0; for (let i = 0; i < n; i++) r2 += J.A.m[i0 + i] ** 2;
  for (const [k] of VERS) for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(J[k].m[i0 + i]));
  const g = Math.min(10 ** (-22 / 20) / Math.sqrt(r2 / n), 10 ** (-1 / 20) / pk);
  const src = {};
  for (const [k] of VERS) {
    const x = new Float32Array(n); for (let i = 0; i < n; i++) { let v = J[k].m[i0 + i] * g; const fi2 = Math.min(1, i / (0.02 * SR)), fo = Math.min(1, (n - 1 - i) / (0.4 * SR)); x[i] = v * fi2 * fo; }
    const raw = `${out}/${F.id}-${k}.f32`; fs.writeFileSync(raw, Buffer.from(x.buffer));
    const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'f32le', '-ar', String(SR), '-ac', '1', '-i', raw, '-ar', '32000', '-ac', '1', '-codec:a', 'libmp3lame', '-b:a', '64k', `${out}/${F.id}-${k}.mp3`]);
    if (r.status) throw new Error(String(r.stderr)); fs.unlinkSync(raw);
    src[k] = `data:audio/mpeg;base64,${fs.readFileSync(`${out}/${F.id}-${k}.mp3`).toString('base64')}`;
  }
  const rr = rep.fugues[fi], secs = (n / SR).toFixed(0);
  const opt = ([k, d]) => `<label class="pick"><input type="radio" name="p${fi + 1}" id="p${fi + 1}${k}" value="${k}"><b>${k}</b><span>${d}</span><audio controls preload="none" src="${src[k]}"></audio></label>`;
  cards.push(`<section class="clip"><div class="num">${fi + 1}</div><div class="body"><h2>${F.name.replace(/^WTC (I+), /, 'WTC $1: ')}</h2>
<p class="meta">Harpsichord, bars ${F.from} to ${F.to}, ${secs} s. ${DESC[F.id][0]}</p><p class="meta"><strong>Your voice:</strong> ${DESC[F.id][1]}.</p>
<div class="opts">${VERS.map(([k, d]) => opt([k, d])).join('')}</div>
<p class="ask">In which version do you hear the subject entries best, without the other voices suffering?</p>
<p class="chk">Checked by machine: all ${rr.check1.A.written} written notes sent once in every version; each voice alone sounds at its written pitches; B and C change only the level of entry notes (${rr.levels.B.player.min} dB your entries, ${rr.levels.B.band.min} dB the band’s in B); D changes only start and end times of ${rr.check4.changedNotes} notes at the entries; E cuts about ${Math.abs(rr.check5.cutDepthDb.median)} dB from the other voices at the subject’s pitch while it sounds (${rr.check5.cuts} cuts), and is otherwise the same as A; no voice is masked.</p></div></section>`);
}
const T = fs.readFileSync(`${__dirname}/../thin-trial-template.html`, 'utf8')
  .replace('<title>Thin Textures Trial</title>', '<title>Lift Study</title>').replace(/thinTrial/g, 'liftStudy')
  .replace(/<h1>.*?<\/h1>/, '<h1>Lifting the subject</h1>')
  .replace(/<p class="lead">.*?\n/, '<p class="lead">Five fugue passages, each in five versions. A has no lift. B is the game as it is now (your own entries 2 dB forward, the band’s 1 dB). C lifts only your own voice. D does what a performer does: the other notes let go a hair early, the entering voice starts a hair early, no louder at all. E dips the other voices 2 dB around the subject’s pitch while it sounds. Nothing is added or dropped, and every version of a fugue is at the same loudness.</p>\n')
  .replace(/<p class="lead s">Every clip.*?\n/, '<p class="lead s">Listen to the entries of the subject. Tap a row to choose the version that serves them best; your picks show at the bottom.</p>\n')
  .replace('<p class="lead s">Afterwards, one line: does the music now carry?</p>', '<p class="lead s">Afterwards, one line: which kind of lift (level, time and touch, or carve) do you want, and for whose entries?</p>')
  .replace('<!--CLIPS-->', cards.join('\n')).replace('[1, 2, 3, 4]', '[1, 2, 3, 4, 5]');
fs.writeFileSync(`${out}/lift-study.html`, T);
console.log(`${out}/lift-study.html`, (fs.statSync(`${out}/lift-study.html`).size / 1048576).toFixed(1), 'MB');
