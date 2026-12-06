// Builds ornament-study.html (self-contained: the clips as data URIs) from clips/*.mp3. usage: node build-page.cjs
const fs = require('fs');
const mp3 = (n) => 'data:audio/mpeg;base64,' + fs.readFileSync(`${__dirname}/clips/${n}.mp3`).toString('base64');
const SECTIONS = [
  ['1. A tired thumb', 'The thumb starts a trill as usual, then rocks slowly, once every third of a second or so, as a tired thumb does. Listen for whether the trill keeps going (B) or falls away to the plain note after a moment (A).',
    [['tired_free', 'On a long note with no trill written'], ['tired_print', 'On a trill the score prints']]],
  ['2. Shake, rest, shake again', 'The thumb shakes, stops for about half a second, then shakes again on the same held note. Listen for the trill starting again cleanly the second time (B). On the printed trill, today it does not start again. On the free note, today it starts again, but with a small flourish in front.',
    [['again_free', 'On a long note with no trill written'], ['again_print', 'On a trill the score prints']]],
  ['3. The trill shaped', 'The thumb shakes steadily the whole way. Listen to the first moments of the trill: in B the upper note is held a little longer and the trill gathers speed to its usual rate, as a player does; in A it runs at the same rate from the first note. The notes and the ending are the same.',
    [['shaped_free', 'On a long note with no trill written'], ['shaped_print', 'On a trill the score prints']]],
  ['4. A flick for the turn', 'A held note on the harpsichord. In A the thumb gives a quick little wag up and down late in the note, which is how a turn is asked for today. In B the thumb gives a quick sideways flick instead, without moving up or down. The turn sounds the same by design: what changes is the gesture. (C: the same sideways flick on today\'s game, which does nothing.)',
    [['flick', 'Long note, harpsichord', true]]],
];
const player = (n, label, sub) => `<div class="p"><b>${label}</b> <span>${sub}</span><audio controls preload="none" src="${mp3(n)}"></audio></div>`;
const body = SECTIONS.map(([h, line, clips]) => `<section><h2>${h}</h2><p>${line}</p>${clips.map(([k, t, c]) => `<h3>${t}</h3><div class="row">${player(k + '-A', 'A', 'today')}${player(k + '-B', 'B', 'proposal')}${c ? player(k + '-C', 'C', 'flick on today') : ''}</div>`).join('')}</section>`).join('\n');
fs.writeFileSync(`${__dirname}/ornament-study.html`, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ornament study</title>
<style>:root{--bg:#fff;--fg:#1c1c1c;--mu:#666;--bd:#ddd;--ac:#7a2e12}@media(prefers-color-scheme:dark){:root{--bg:#161616;--fg:#e8e8e8;--mu:#999;--bd:#333;--ac:#e49a72}}
body{background:var(--bg);color:var(--fg);font:16px/1.5 system-ui,sans-serif;max-width:46rem;margin:0 auto;padding:1rem 16px 3rem}h1{font-size:1.4rem}h2{font-size:1.15rem;color:var(--ac);margin-top:2rem}h3{font-size:1rem;margin:1rem 0 .3rem}
.row{display:flex;flex-wrap:wrap;gap:.6rem}.p{flex:1 1 15rem;border:1px solid var(--bd);border-radius:8px;padding:.5rem .6rem}.p span{color:var(--mu)}audio{width:100%;margin-top:.3rem}p{margin:.3rem 0}.note{color:var(--mu);font-size:.9rem}</style></head><body>
<h1>Ornament study: four ideas for the trill</h1>
<p class="note">Harpsichord, Prelude 9 in E major (WTC II), the bass line only. In each pair, A is the game today and B is the proposal; the thumb does exactly the same thing in both (except in 4). Prototype for listening only: nothing here is in the game.</p>
${body}
</body></html>`);
