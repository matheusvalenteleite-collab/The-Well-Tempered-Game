// D1572: the thin-texture trial's listening page (TRIAL-PROPOSAL.md, D1550). usage: node build-thin-trial-page.cjs <mp3 dir> <report.json> <out.html>
// The clips are embedded; the machine checks' figures are read from thin-trial-check.cjs's report, so the page says what was checked.
const fs = require('fs');
const [mp3, repFile, out] = process.argv.slice(2);
const rep = JSON.parse(fs.readFileSync(repFile, 'utf8'));
if (!rep.ok) throw new Error('the checks did not pass: no page');
const src = (k) => `data:audio/mpeg;base64,${fs.readFileSync(`${mp3}/${k}.mp3`).toString('base64')}`;
const C = [
  { k: 'c1', piece: 'Prelude in A minor, WTC I/20', where: 'bars 1 to 9', sound: 'harpsichord',
    B: 'period lengths: slurs over the little groups, the second note of a pair short, eighths detached (shorter on a leap)',
    ask: 'Should the game play these lengths on the harpsichord?' },
  { k: 'c2', piece: 'Prelude in A minor, WTC I/20', where: 'bars 1 to 9', sound: 'piano',
    B: 'modern lengths: the same slurs, all eighths lightly detached, no period pairing',
    ask: 'Do the modern lengths hold up on the piano?' },
  { k: 'c3', piece: 'Prelude in F minor, WTC II/12', where: 'bars 24 to 37', sound: 'harpsichord',
    B: 'the sighs slurred, the second note short; small turns slurred into their note; a breath at bars 28 and 35',
    ask: 'Should the game play these lengths on the harpsichord?' },
  { k: 'c4', piece: 'Prelude in C minor, WTC I/2', where: 'bars 25 to 38', sound: 'harp over cello (FLUTE & HARP)',
    B: 'a short breath before the Presto, the Adagio, the Allegro and the last bar; every note otherwise as now',
    C: 'B in the sound’s own hall',
    note: 'The cello is raised 6 dB in A, B and C alike: at the game\u2019s own balance the harp covers it in bars 29 to 33.',
    ask: 'Does the instrument alone carry this passage (B), or does it need the room (C)?' },
];
const r = (k) => rep.clips.find((c) => c.clip === k);
const card = (c, i) => {
  const x = r(c.k), n = x.check1.written, m4 = x.check4['B voice 1'];
  const opt = (l, d) => `<label class="pick"><input type="radio" name="p${i + 1}" id="p${i + 1}${l}" value="${l}"><b>${l}</b><span>${d}</span><audio controls preload="none" src="${src(`${c.k}-${l}`)}"></audio></label>`;
  return `<section class="clip"><div class="num">${i + 1}</div><div class="body"><h2>${c.piece}</h2><p class="meta">${c.sound}, ${c.where}, ${n} notes</p>
<div class="opts">${opt('A', 'the game now')}${opt('B', c.B)}${c.C ? opt('C', c.C) : ''}</div>
${c.note ? `<p class="note">${c.note}</p>` : ''}<p class="ask">${c.ask}</p>
<p class="chk">Checked: every note present in each clip; each hand alone sounds at its written pitches; B differs from A only in the notes the rules touch (${x.check3.changed} notes)${c.C ? '; C differs from B only by the room' : ''}; neither hand covers the other (lower hand clear in ${m4.notes - m4.masked} of ${m4.notes} notes).</p></div></section>`;
};
const html = fs.readFileSync(__dirname + '/thin-trial-template.html', 'utf8').replace('<!--CLIPS-->', C.map(card).join('\n'));
fs.writeFileSync(out, html);
console.log(out, (fs.statSync(out).size / 1048576).toFixed(1), 'MB');
