// D1453-D1459, D1500: builds THE THUMB'S KEYS page for all eight gestures. usage: node build-keys8-page.cjs <dir of keys8-ab.cjs output (with mp3/ and check.json)> <out.html>
// Each clip: A today, B the thumb's keys; a drawing of the scripted thumb on the focus note and where each version plucks.
const fs = require('fs');
const { CLIPS } = require('./keys8-ab.cjs');
const [dir, out] = process.argv.slice(2);
const chk = JSON.parse(fs.readFileSync(`${dir}/check.json`, 'utf8'));
const src = (k) => `data:audio/mpeg;base64,${fs.readFileSync(`${dir}/mp3/${k}.mp3`).toString('base64')}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const LISTEN = {
  trill: 'Thumb up first, quick then slower. In B the trill starts on the note above at once and slows with your thumb; in A it waits, then runs at its own speed.',
  stop: 'Two quick shakes, then the thumb rests up high. B holds the upper note, then falls back to the main note.',
  mordent: 'Thumb down and back, on three notes. The note below should come the instant the thumb dips.',
  turn: 'Thumb up, then down past where it started, then back: B plays upper, main, lower, main. A hears it as a trill.',
  port: 'The thumb slides up one step onto the next note (a port de voix), and later down one step (a cheute). B names them as the French do and leaves nothing stray; A called both a Pralltriller.',
  coule: 'The thumb slides up a third. B plays the step in between as you pass it, as a coulé; A filled in its own Schleifer.',
  coupe: 'A quick sideways flick in the middle of a long note: B stops the string there, as a key let go would; A lets it ring.',
  suspend: 'A slow lean sideways on a long note, and the next note comes a little late. The sound is the same in A and B: what changes is the game. B counts the late note as perfect, because you leaned (A marked it down).',
  inegal: 'A sway through an even run, so the notes go long-short. Again the sound is the same: B counts the late notes as perfect, A marked them down.',
  lift: 'A control for the flick: the same note simply let go at the same moment. It should sound like the flick in B.',
  plain: 'Nothing should change: plain notes and a slow slide stay plain in both.',
};
const clips = Object.entries(CLIPS).map(([k, c]) => {
  const i = c.focus;
  const J = (l) => JSON.parse(fs.readFileSync(`${dir}/${k}-${l}.json`, 'utf8'));
  const b = J('before'), a = J('after');
  const [on, end, midi] = a.written[i];
  const span = Math.min(end - on, 0.9);
  const path = [[0, 0]];
  let t = 0, y = 0;
  for (const part of c.per?.[i] ?? []) { if (!part.steps) continue; t = Math.max(t, part.at); path.push([t, y]); for (const s of part.steps) { t += s.ms; y -= s.dy || s.dx / 3; path.push([t, y]); } }
  path.push([span * 1000, y]);
  const plucks = (j) => j.sounded.filter((q) => q.at >= on - 0.003 && q.at < on + span).map((q) => [Math.round((q.at - on) * 1000), Math.sign(q.midi - midi)]);
  return { k, title: c.title, listen: LISTEN[k], span: Math.round(span * 1000), path, A: plucks(b), B: plucks(a) };
});
const checks = Object.entries(chk.res).flatMap(([k, rs]) => rs.map((r) => `<tr><td>${r.ok ? 'pass' : '<b>FAIL</b>'}</td><td>${esc(k)}</td><td>${esc(r.name)}</td><td>${esc(r.detail)}</td></tr>`)).join('');
const html = `<title>Thumb's Keys</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&family=Source+Sans+3:wght@400;600&display=swap" rel="stylesheet">
<style>
/* VOICE everyday: a listening sheet for one player
   IDEA a harpsichord's jack rail: each pluck a mark under the thumb's path
   PICTURE per clip, the thumb's path over the note, with A's and B's plucks beneath it
   COLOUR walnut ground band, ivory paper, red-brown quill accent for B, grey for A
   TYPE Cormorant Garamond 600 + Source Sans 3
   LAYOUT title band, then one card per clip: text and players left, drawing right; stacked on phone */
:root{color-scheme:light dark;--bg:light-dark(#fbf8f1,#17130f);--ink:light-dark(#22180f,#efe6d6);--soft:light-dark(#6d6256,#b3a795);--line:light-dark(#e2d9c8,#3a3128);--card:light-dark(#fff,#211b15);--b:light-dark(#a2361c,#f08a62);--a:light-dark(#8a8276,#8f8678);--band:light-dark(#3b2414,#2a1a0e)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{background:var(--bg);color:var(--ink);font:16px/1.55 "Source Sans 3",system-ui,sans-serif;overflow-x:clip;margin:0}
.band{padding-block:clamp(24px,4vw,48px);padding-left:max(5vw,16px,env(safe-area-inset-left,0px));padding-right:max(5vw,16px,env(safe-area-inset-right,0px))}
.top{background:var(--band);color:#f6ecdc;margin-top:calc(-1*env(safe-area-inset-top,0px));padding-top:calc(env(safe-area-inset-top,0px) + 2.5rem)}
.wrap{max-width:1100px;margin:0 auto}
h1{font:600 clamp(34px,5vw,50px)/1.05 "Cormorant Garamond",Georgia,serif;letter-spacing:-.02em;margin:0 0 .4em}
.top p{max-width:62ch;margin:.3em 0;color:#e9dcc6}
.top b{color:#fff}
.path{display:inline-block;background:rgba(255,255,255,.1);padding:2px 8px;border-radius:4px}
.card{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:24px;background:var(--card);border:1px solid var(--line);border-radius:8px;padding:20px;margin-bottom:18px}
h2{font:600 26px/1.1 "Cormorant Garamond",Georgia,serif;margin:0 0 6px}
.listen{color:var(--soft);margin:0 0 12px}
.ab{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px 10px;align-items:center}
.ab span{font-weight:600;white-space:nowrap}
.ab .bl{color:var(--b)}
audio{width:100%;height:36px}
.fig{position:relative;min-height:190px}
.fig svg{position:absolute;inset:0;width:100%;height:100%}
svg text{font:13px "Source Sans 3",system-ui,sans-serif;fill:var(--soft);paint-order:stroke;stroke:var(--card);stroke-width:4px}
.key{font-size:14px;color:var(--soft);margin:6px 0 0}
details{margin-top:8px}
summary{cursor:pointer;font-weight:600}
.scroll{overflow-x:auto}
table{border-collapse:collapse;font-size:14px;width:100%}
td{border-top:1px solid var(--line);padding:5px 6px;vertical-align:top}
@media(max-width:700px){.card{grid-template-columns:minmax(0,1fr)}}
</style>
<header class="band top"><div class="wrap">
<h1>The thumb's keys</h1>
<p>All eight harpsichord gestures. Up and down the bar, the ornaments sound <b>as your thumb moves</b>: trill, mordent, turn, and the slides (port de voix, cheute, coulé). Sideways, the thumb shapes time: a flick cuts a note short, a lean lets the next note come late without penalty (suspension, inégalité). The game never adds a note; every ornament is yours.</p>
<p>A is today, B is the new response. Same scripted thumb in both, harpsichord alone, the openings of the first two fugues of Book I.</p>
<p>To try it: the developer view, <span class="path">play.html → HARPSICHORD</span>, then hold a note and move your thumb.</p>
</div></header>
<main class="band"><div class="wrap" id="clips"></div>
<details><summary>Machine checks (${chk.allOk ? 'all pass' : 'some fail'})</summary><div class="scroll"><table>${checks}</table></div></details>
</main>
<script>
{
const C = ${JSON.stringify(clips)};
const SRC = {${clips.flatMap((c) => ['before', 'after'].map((l) => `"${c.k}-${l}":"${src(`${c.k}-${l}`)}"`)).join(',')}};
const host = document.getElementById('clips');
host.innerHTML = C.map((c) => '<section class="card"><div><h2></h2><p class="listen"></p><div class="ab"><span>A</span><audio controls preload="none" data-k="' + c.k + '-before"></audio><span class="bl">B</span><audio controls preload="none" data-k="' + c.k + '-after"></audio></div></div><div><div class="fig" data-k="' + c.k + '"></div><p class="key">Line: your thumb on the note (up is up; a sideways move drawn as a step). Marks: each pluck, high the note above, low the note below, middle the note itself.</p></div></section>').join('');
host.querySelectorAll('.card').forEach((el, i) => { el.querySelector('h2').textContent = C[i].title; el.querySelector('.listen').textContent = C[i].listen; });
host.querySelectorAll('audio').forEach((a) => { a.src = SRC[a.dataset.k]; a.addEventListener('play', () => host.querySelectorAll('audio').forEach((o) => o !== a && o.pause())); });
const figs = [...host.querySelectorAll('.fig')];
const draw = (s) => {
  const c = C.find((q) => q.k === s.dataset.k), W = s.clientWidth, H = s.clientHeight;
  const L = 22, R = W - 10, top = 12, pathH = H * 0.42, row = (H - pathH - top - 30) / 2;
  const ys = c.path.map((p) => p[1]), lo = Math.min(-8, ...ys), hi = Math.max(8, ...ys);
  const X = (ms) => L + (R - L) * ms / c.span, Y = (v) => top + pathH * (hi - v) / (hi - lo);
  const line = c.path.map((p, j) => (j ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ');
  const marks = (arr, y0, col) => arr.map(([ms, d]) => '<line x1="' + X(ms) + '" x2="' + X(ms) + '" y1="' + (y0 + row / 2 - d * row * 0.32 - row * 0.16) + '" y2="' + (y0 + row / 2 - d * row * 0.32 + row * 0.16) + '" stroke="' + col + '" stroke-width="3" stroke-linecap="round"/>').join('');
  const yA = top + pathH + 8, yB = yA + row;
  s.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '"><line x1="' + L + '" x2="' + R + '" y1="' + Y(0) + '" y2="' + Y(0) + '" stroke="var(--line)"/><path d="' + line + '" fill="none" stroke="var(--ink)" stroke-width="2"/>'
    + '<line x1="' + L + '" x2="' + R + '" y1="' + (yB) + '" y2="' + (yB) + '" stroke="var(--line)"/>'
    + '<text x="2" y="' + (yA + row / 2 + 4) + '">A</text><text x="2" y="' + (yB + row / 2 + 4) + '" style="fill:var(--b)">B</text>'
    + marks(c.A, yA, 'var(--a)') + marks(c.B, yB, 'var(--b)')
    + '<text x="' + R + '" y="' + (H - 4) + '" text-anchor="end">' + 'the note\\'s end</text><text x="' + L + '" y="' + (H - 4) + '">the strike</text></svg>';
};
const ro = new ResizeObserver((es) => es.forEach((e) => draw(e.target)));
figs.forEach((f) => ro.observe(f));
}
</script>`;
fs.writeFileSync(out, html);
console.log('wrote', out, (html.length / 1e6).toFixed(2), 'MB');
