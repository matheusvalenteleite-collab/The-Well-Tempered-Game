// LIFT FAMILY STUDY: encodes the 12 clips (mono mp3, 32 kHz, 64 kbps) and builds the self-contained listening page lift-family-2.html.
// usage: node build-family-page.cjs <render dir (with gains.json)> [out dir = this folder]   (needs ffmpeg; CHECK.json must say ok)
const fs = require('fs');
const { spawnSync } = require('child_process');
const C = require('../lift-study/common.cjs');
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const FAMS = require('./families2.json').filter((f) => !ONLY.length || ONLY.includes(f.key)), FUGUES = require('../lift-study/fugues.json');
const [dir, out0] = process.argv.slice(2), out = out0 || __dirname;
const rep = JSON.parse(fs.readFileSync(`${__dirname}/CHECK.json`, 'utf8'));
if (ONLY.length ? FAMS.some((f) => (rep.families.find((x) => x.key === f.key)?.fails ?? ['missing']).length) : !rep.ok) throw new Error('the checks did not pass: no page'); // ONLY=chip: a page of the families that pass
const gains = JSON.parse(fs.readFileSync(`${dir}/gains.json`, 'utf8'));
const SR = C.SR, mp3dir = `${dir}/mp3`; fs.mkdirSync(mp3dir, { recursive: true });
const TEXT = {
  plucked: ['Guitar quartet', 'The players pluck the subject nearer the bridge: a brighter, firmer sound with a little bite at the start of each phrase. The others pluck over the soundhole, rounder and softer in colour, and let the string go just before an entry so it does not cloud it. Nothing is played louder.', 'the third voice from the top (the tenor)'],
  voices: ['Solo voices', 'The singer of the subject sings with a brighter, more forward tone, a clear start to the phrase and a warm vibrato on its long notes. The others sing rounder and straighter, without vibrato, and take a quick breath just before an entry. The vowel itself cannot be changed in these recorded voices, so a brighter and a rounder tone stand in for it. Nothing is sung louder.', 'the third voice from the top (the tenor)'],
  brass: ['Bach brass', 'The player of the subject attacks the first note with a clear, firm start and a brighter tone. The others play rounder and softer in colour and breathe briefly before an entry. Nothing is played louder.', 'the middle voice'],
  chip: ['Classic chip', 'The chip voice carrying the subject gets a brighter tone, a sharper start on its first note and a slow vibrato on its long notes; the others are rounder and plain. The chip’s pulse width cannot be changed per note, so brightness stands in for it. Nothing is made louder.', 'the middle voice'],
};
const VERS = [['A', 'no lift'], ['B', 'the instrument’s own way'], ['C', 'the same, plus your own entries 1.5 dB forward']];
const cards = []; const notes = {};
for (const [fi, F] of FAMS.entries()) {
  const fg = FUGUES.find((x) => x.id === F.fugue), rr = rep.families.find((x) => x.key === F.key), g = gains[F.key];
  const J = {}; for (const k of 'ABC') J[k] = C.load(dir, `${F.fugue}-${k}`);
  const t0 = Math.max(0, J.A.first - 0.1), i0 = Math.round(t0 * SR), n = J.A.m.length - i0;
  const src = {}; let secs = 0;
  for (const k of 'ABC') {
    const x = new Float32Array(n); for (let i = 0; i < n; i++) { const fi2 = Math.min(1, i / (0.02 * SR)), fo = Math.min(1, (n - 1 - i) / (0.4 * SR)); x[i] = J[k].m[i0 + i] * g[k] * fi2 * fo; }
    const raw = `${mp3dir}/${F.fugue}-${k}.f32`, mp3 = `${mp3dir}/${F.key}-${k}.mp3`; fs.writeFileSync(raw, Buffer.from(x.buffer));
    const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'f32le', '-ar', String(SR), '-ac', '1', '-i', raw, '-ar', '32000', '-ac', '1', '-codec:a', 'libmp3lame', '-b:a', '64k', mp3]);
    if (r.status) throw new Error(String(r.stderr)); fs.unlinkSync(raw);
    // the clip as the listener gets it: decoded again, peak and length measured
    const d = spawnSync('ffmpeg', ['-loglevel', 'error', '-i', mp3, '-f', 'f32le', '-ac', '1', '-ar', '32000', '-'], { maxBuffer: 1 << 28 }), buf = d.stdout, y = new Float32Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length - (buf.length % 4)));
    let pk = 0; for (const v of y) pk = Math.max(pk, Math.abs(v)); secs = y.length / 32000;
    (notes[F.key] ??= {})[k] = { secs: +secs.toFixed(1), peakDbfs: +(20 * Math.log10(pk)).toFixed(2), kB: Math.round(fs.statSync(mp3).size / 1024) };
    src[k] = `data:audio/mpeg;base64,${fs.readFileSync(mp3).toString('base64')}`;
  }
  const opt = ([k, d]) => `<label class="pick"><input type="radio" name="p${fi + 1}" id="p${fi + 1}${k}" value="${k}"><b>${k}</b><span>${d}</span><audio controls preload="none" src="${src[k]}"></audio></label>`;
  const [title, desc, who] = TEXT[F.key];
  cards.push(`<section class="clip"><div class="num">${fi + 1}</div><div class="body"><h2>${title}</h2>
<p class="meta">${fg.name.replace(/^WTC (I+), /, 'WTC $1: ')}, bars ${fg.from} to ${fg.to}, ${secs.toFixed(0)} s. <strong>Your voice:</strong> ${who}.</p>
<p class="meta">${desc}</p>
<div class="opts">${VERS.map(opt).join('')}</div>
<p class="ask">Which version lets the subject’s entries speak best, as this instrument would play them?</p>
<p class="chk">Checked by machine: the same ${rr.check1.A.written} written notes in A, B and C, none added or dropped; each voice alone sounds at its written pitches; B has the same total loudness as A (one overall gain); C only brings your own subject entries 1.5 dB forward.</p></div></section>`);
}
const T = fs.readFileSync(`${__dirname}/../thin-trial-template.html`, 'utf8')
  .replace('<title>Thin Textures Trial</title>', FAMS.length === 1 ? '<title>Chip Lift Trial</title>' : '<title>More instruments lift the subject their own way</title>').replace(/thinTrial/g, 'liftFamily2')
  .replace(/<h1>.*?<\/h1>/, '<h1>More instruments lift the subject their own way</h1>')
  .replace(/<p class="lead">.*?\n/, '<p class="lead">' + (FAMS.length === 1 ? 'One more instrument, one fugue passage in three versions.' : 'Four more instruments, each with one fugue passage in three versions.') + ' A has no lift. B lifts the subject the way a player of that instrument can: by touch, timing, registration or bowing, never by loudness and never by adding a note. C is B, and your own subject entries 1.5 dB forward as well.</p>\n')
  .replace(/<p class="lead s">Every clip.*?\n/, '<p class="lead s">A and B have the same total loudness. Tap a row to choose a version; your picks show at the bottom.</p>\n')
  .replace('<p class="lead s">Afterwards, one line: does the music now carry?</p>', '<p class="lead s">Afterwards, one line: for which instruments does B (or C) beat A, and would you want the player’s own 1.5 dB as well?</p>')
  .replace('<!--CLIPS-->', cards.join('\n')).replace('[1, 2, 3, 4]', JSON.stringify(FAMS.map((_, i) => i + 1)).replace(/,/g, ', '));
fs.writeFileSync(`${out}/lift-family-2.html`, T);
fs.writeFileSync(`${dir}/clips.json`, JSON.stringify(notes, null, 1));
console.log(`${out}/lift-family-2.html`, (fs.statSync(`${out}/lift-family-2.html`).size / 1048576).toFixed(1), 'MB'); console.log(JSON.stringify(notes));
