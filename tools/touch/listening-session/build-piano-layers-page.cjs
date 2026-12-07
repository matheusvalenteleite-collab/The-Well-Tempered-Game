// Dnew-piano-layers-release-1: the PIANO B1 / B2 trial's listening page (clips A / B1 / B2 of two passages), on thin-trial-template.html's look.
// usage: node build-piano-layers-page.cjs <mp3 dir> <report.json> <out.html>      (refuses to build unless the machine checks passed)
const fs = require('fs');
const [mp3, repFile, out] = process.argv.slice(2);
const rep = JSON.parse(fs.readFileSync(repFile, 'utf8'));
if (!rep.ok) throw new Error('the checks did not pass: no page');
const src = (k) => `data:audio/mpeg;base64,${fs.readFileSync(`${mp3}/${k}.mp3`).toString('base64')}`;
const C = [
  { k: 'wtc2p08', c: 'slow', piece: 'Prelude in D♯ minor, WTC II/8 (BWV 877)', where: 'bars 1 to 5, two voices, slow',
    ask: 'Which piano do you want to keep playing?' },
  { k: 'wtc1f08', c: 'fugue', piece: 'The Pilgrim, Fugue in D♯ minor, WTC I/8 (BWV 853)', where: 'bars 1 to 9, three voices entering one by one',
    ask: 'Which piano keeps the three voices clearest?' },
];
const D = {
  A: 'the piano as it is in the game now',
  B1: 'four recorded strengths of every key, blended by how hard the note is played. Listen for the soft notes sounding rounder and the strong ones brighter than in A.',
  B2: 'B1 plus the faint sound of each key letting go. Listen at the end of each note for a small, quiet wooden touch; the music itself should not change.',
};
const card = (c, i) => {
  const x = rep.clips.find((r) => r.clip === c.c);
  const opt = (l) => `<label class="pick"><input type="radio" name="p${i + 1}" id="p${i + 1}${l}" value="${l}"><b>${l}</b><span>${D[l]}</span><audio controls preload="none" src="${src(`${c.k}-${l}`)}"></audio></label>`;
  const bass = ['A', 'B1', 'B2'].map((l) => x.versions[l].bassVsOthersDb);
  return `<section class="clip"><div class="num">${i + 1}</div><div class="body"><h2>${c.piece}</h2><p class="meta">${c.where}, ${x.written} notes</p>
<div class="opts">${opt('A')}${opt('B1')}${opt('B2')}</div><p class="ask">${c.ask}</p>
<p class="chk">Checked by machine: all ${x.written} notes present in all three; each line alone sounds at its written pitches; no line buries another; B1 and B2 differ from A; the lowest line is no quieter against the others than in A (${bass[0]} dB in A, ${bass[1]} in B1, ${bass[2]} in B2); the key noises in B2 sit ${x.releaseNoiseDbUnderClip} dB under the music.</p></div></section>`;
};
let html = fs.readFileSync(__dirname + '/thin-trial-template.html', 'utf8');
const rep2 = (a, b) => { if (!html.includes(a)) throw new Error('template changed: ' + a); html = html.replace(a, b); };
rep2('<title>Thin Textures Trial</title>', '<title>Piano Layers Trial</title>');
rep2('<h1>Thin textures: note lengths</h1>', '<h1>A better piano, two tries</h1>');
rep2(/<p class="lead">[^]*?<\/p>/.exec(html)[0], '<p class="lead">Two passages, each on three pianos. A is the piano in the game now. B1 and B2 are trials made from more of the same recordings. Every note and every length is the same in all three; only the piano differs.</p>');
rep2('<p class="lead s">Every clip is at the same loudness. Tap a row to choose it; your picks show at the bottom.</p>', '<p class="lead s">Every clip is at the same loudness. Tap a row to choose it; your picks show at the bottom. To try them yourself in the game: the sound picker, under INSTRUMENTS, lists PIANO B1 (TRIAL) and PIANO B2 (TRIAL); so does the PLAY list.</p>');
rep2('<!--CLIPS-->', C.map(card).join('\n'));
rep2('Afterwards, one line: does the music now carry?', 'Afterwards, one line: B1, B2 or the piano as it is? Nothing changes in the game until you say.');
rep2("[1, 2, 3, 4].map", "[1, 2].map");
html = html.replace(/thinTrial/g, 'pianoLayersTrial');
fs.writeFileSync(out, html);
console.log(out, (fs.statSync(out).size / 1048576).toFixed(1), 'MB');
