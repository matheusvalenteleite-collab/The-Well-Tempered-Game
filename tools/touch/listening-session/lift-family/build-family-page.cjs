// LIFT FAMILY STUDY: encodes the 15 clips (mono mp3, 32 kHz, 64 kbps) and builds the self-contained listening page lift-family.html.
// usage: node build-family-page.cjs <render dir (with gains.json)> [out dir = this folder]   (needs ffmpeg; CHECK.json must say ok)
const fs = require('fs');
const { spawnSync } = require('child_process');
const C = require('../lift-study/common.cjs');
const FAMS = require('./families.json'), FUGUES = require('../lift-study/fugues.json');
const [dir, out0] = process.argv.slice(2), out = out0 || __dirname;
const rep = JSON.parse(fs.readFileSync(`${__dirname}/CHECK.json`, 'utf8'));
if (!rep.ok) throw new Error('the checks did not pass: no page');
const gains = JSON.parse(fs.readFileSync(`${dir}/gains.json`, 'utf8'));
const SR = C.SR, mp3dir = `${dir}/mp3`; fs.mkdirSync(mp3dir, { recursive: true });
const TEXT = {
  harpsichord: ['Harpsichord', 'The harpsichord cannot play louder, so the player lifts the subject with his hands. He lets the subject’s first note arrive a hair late (40 ms), as a player leans into a theme; he joins the subject’s notes a little closer, and he plays the accompanying voices lighter and more detached, letting go of the note that is sounding just before a new entry comes in. Nothing is louder or softer.', 'the middle voice, which takes the answer'],
  strings: ['String consort', 'The players bow the subject nearer the bridge: a brighter, firmer sound, a little bite at the start of each phrase and a warm vibrato on its long notes. The others play over the fingerboard, softer in colour and almost without vibrato, and change bow just before a new voice enters, so the entry is heard.', 'the middle voice, which takes the answer'],
  oboe: ['Oboe trio', 'The oboist tongues the first note of the subject clearly, with a brighter start. The others breathe: a short gap at the end of a long note under an entry, and just before one. Everything else is as the game plays it. No swell is added on long notes (the sound does not allow one).', 'the middle voice, which takes the answer'],
  organ: ['Chamber organ', 'An organist cannot play louder either; he changes the stop. The subject is played on a second manual with a reed stop, and the other voices on a gentler flute stop with a more articulated touch. A voice stays on one registration from the moment it enters until it rests: no stop is changed in the middle of a line.', 'the third voice from the top (the tenor)'],
  piano: ['Piano', 'The pianist gives the subject a fuller, firmer touch and lets it sound a hair ahead of the accompaniment (15 ms: the melody lead). The other voices are played lighter and rounder. The pedal is not used for any of this.', 'the third voice from the top (the tenor)'],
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
  .replace('<title>Thin Textures Trial</title>', '<title>Each instrument lifts the subject its own way</title>').replace(/thinTrial/g, 'liftFamily')
  .replace(/<h1>.*?<\/h1>/, '<h1>Each instrument lifts the subject its own way</h1>')
  .replace(/<p class="lead">.*?\n/, '<p class="lead">Five instruments, each with one fugue passage in three versions. A has no lift. B lifts the subject the way a player of that instrument can: by touch, timing, registration or bowing, never by loudness and never by adding a note. C is B, and your own subject entries 1.5 dB forward as well.</p>\n')
  .replace(/<p class="lead s">Every clip.*?\n/, '<p class="lead s">A and B have the same total loudness. Tap a row to choose a version; your picks show at the bottom.</p>\n')
  .replace('<p class="lead s">Afterwards, one line: does the music now carry?</p>', '<p class="lead s">Afterwards, one line: for which instruments does B (or C) beat A, and would you want the player’s own 1.5 dB as well?</p>')
  .replace('<!--CLIPS-->', cards.join('\n')).replace('[1, 2, 3, 4]', '[1, 2, 3, 4, 5]');
fs.writeFileSync(`${out}/lift-family.html`, T);
fs.writeFileSync(`${dir}/clips.json`, JSON.stringify(notes, null, 1));
console.log(`${out}/lift-family.html`, (fs.statSync(`${out}/lift-family.html`).size / 1048576).toFixed(1), 'MB'); console.log(JSON.stringify(notes));
