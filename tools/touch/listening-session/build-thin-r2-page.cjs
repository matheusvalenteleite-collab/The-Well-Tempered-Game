// D1588: thin textures round 2's listening page (ROUND-2-PLAN.md §5). usage: node build-thin-r2-page.cjs <mp3 dir> <report.json> <clips.json> <out.html>
// The trial page's design (thin-trial-template.html); refuses to build unless thin-check.cjs passed every clip. clips.json: [{c, sound, where, B, ask}].
const fs = require('fs');
const [mp3, repFile, clipsFile, out] = process.argv.slice(2);
const rep = JSON.parse(fs.readFileSync(repFile, 'utf8'));
if (!rep.ok) throw new Error('the checks did not pass: no page');
const C = JSON.parse(fs.readFileSync(clipsFile, 'utf8'));
const src = (k) => `data:audio/mpeg;base64,${fs.readFileSync(`${mp3}/${k}.mp3`).toString('base64')}`;
const card = (c, i) => {
  const x = rep.clips.find((r) => r.clip === c.c), n = x.check1.written;
  const bv = Object.entries(x.check4).filter(([k]) => k.startsWith('B voice'));
  const clear = bv.map(([, m]) => m.notes - m.masked).reduce((a, b) => a + b, 0), all = bv.map(([, m]) => m.notes).reduce((a, b) => a + b, 0);
  const opt = (l, d) => `<label class="pick"><input type="radio" name="p${i + 1}" id="p${i + 1}${l}" value="${l}"><b>${l}</b><span>${d}</span><audio controls preload="none" src="${src(`${c.c}-${l}`)}"></audio></label>`;
  return `<section class="clip"><div class="num">${i + 1}</div><div class="body"><h2>${c.name}</h2><p class="meta">${c.sound}, ${c.where}, ${n} notes</p>
<div class="opts">${opt('A', 'the game now')}${opt('B', c.B)}</div><p class="ask">${c.ask}</p>
<p class="chk">Checked: every note present in each clip; each voice alone sounds at its written pitches; B differs from A only in the notes the rules touch (${x.check3.changed} notes); no voice covers another (${clear} of ${all} notes clear).</p></div></section>`;
};
let html = fs.readFileSync(__dirname + '/thin-trial-template.html', 'utf8')
  .replace('<title>Thin Textures Trial</title>', '<title>Thin Textures Round 2</title>')
  .replace('<h1>Thin textures: note lengths</h1>', '<h1>Thin textures, round 2: the figure rules</h1>')
  .replace(/<p class="lead">Four passages in two voices\.[^<]*<\/p>/, `<p class="lead">${C.length} passages: Inventions, a Sinfonia, a Duet, a prelude. A is the game as it is. B is the new FIGURE RULES: the trial's rules made general and deeper (the subject's touch kept on every entry, slurs by threes, runs into a goal note, held suspensions), each instrument family with its own values. Only note lengths change: nothing louder or softer, no note added.</p>`)
  .replace('[1, 2, 3, 4]', JSON.stringify(C.map((_, i) => i + 1)))
  .replace(/'thinTrial'/g, "'thinRound2'")
  .replace('<!--CLIPS-->', C.map(card).join('\n'));
if (/Four passages|thinTrial/.test(html)) throw new Error('template text not replaced');
fs.writeFileSync(out, html);
console.log(out, (fs.statSync(out).size / 1048576).toFixed(1), 'MB');
