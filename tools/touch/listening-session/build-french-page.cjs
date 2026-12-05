// D1450, D1452: builds the French harpsichord listening page (Goldberg Aria, Sinfonia 5). Round two (D1452): A today, B round one's one French
// template, B2 each ornament a performance shaped by its place, C = B2 + spread chords and tenues.
// usage: node build-french-page.cjs <mp3 dir> <check.json> <orn.json> <trill.json> <out.html>
// orn.json: the printed ornaments of each passage ({bar, voice, note, sign, len, french}); trill.json: the Aria's three long trills as B and B2
// sound them ({B: [notes...] x3, B2: [...] x3}, notes [midi, s from the note's start, length s]).
const fs = require('fs');
const [mp3, checkFile, ornFile, trillFile, out] = process.argv.slice(2);
const chk = JSON.parse(fs.readFileSync(checkFile, 'utf8'));
const ORN = JSON.parse(fs.readFileSync(ornFile, 'utf8'));
const TR = JSON.parse(fs.readFileSync(trillFile, 'utf8'));
const src = (k) => `data:audio/mpeg;base64,${fs.readFileSync(`${mp3}/${k}.mp3`).toString('base64')}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const P = [
  { id: 'bwv988-00', name: 'Goldberg Variations, Aria', bwv: 'BWV 988', bars: 'bars 1 to 16 (the first half)', parts: ['melody', 'middle voice', 'bass'],
    listen: 'The three long trills (bars 3, 11 and 12). In A they shake evenly; in B all three are the same French template; in B2 each is its own: bar 3 leans longest, bar 11 leans least and shakes longest, bar 12 (leading into the cadence of bar 13) slows into the longest stop. The mordents (bars 1, 3, 5, 8 and 9) and the grace notes also differ from one another in B2.',
    c: 'In C the chords that start together are spread from the bass upward by a few hundredths of a second, and the short accompanying notes left by a leap keep ringing.' },
  { id: 'bwv791', name: 'Sinfonia 5 in E flat', bwv: 'BWV 791', bars: 'bars 9 to 17', parts: ['upper voice', 'second voice', 'bass'],
    listen: 'The mordents in bars 9, 10, 13 and 17: in B all double alike; in B2 two or three flicks, each at its own speed. Bar 17: the trill on A flat. The grace notes and turns, identical every time in A and B, are each timed a little differently in B2 (same notes).',
    c: 'In C the broken-chord bass lets each note ring until the line moves on by step (the harpsichordist\'s way of sustaining, style brisé), and the chords struck together are spread.' },
];
const row = (label, note, k) => `<div class="clip"><div class="lab"><b>${label}</b><span>${note}</span></div><audio controls preload="none" src="${src(k)}"></audio></div>`;
const what2 = (o) => {
  if (o.french && /mordent/.test(o.sign)) return '<b>its own mordent</b>: one to three flicks, its own speed';
  if (o.french) return '<b>its own trill</b>: lean, speed and stop by its place';
  return 'same notes, timed its own way';
};
const what = (o) => {
  if (!o.french) {
    if (/grace|appoggiatura/.test(o.sign) && !/mordent/.test(o.sign)) return 'same: already on the beat';
    if (/port de voix/.test(o.sign)) return 'same';
    if (o.len < 0.45) return 'same: too short to lean';
    if (/turn|slide/.test(o.sign) && !/trill/.test(o.sign)) return 'same';
    return 'same: too short after its grace notes';
  }
  if (/mordent/.test(o.sign)) return `<b>double mordent</b> (${o.len >= 1.2 ? 'three' : 'two'} flicks)`;
  return '<b>leaning trill</b>: upper note held, beats quicken, clean stop';
};
const cards = P.map((p) => {
  const res = chk.pieces[p.id].res, n = res.length, ok = res.filter((r) => r.ok).length;
  const orn = ORN[p.id];
  const changed = orn.filter((o) => o.french).length;
  const rows = orn.map((o) => `<tr${o.french ? ' class="on"' : ''}><td>${o.bar}</td><td>${esc(p.parts[o.voice])}</td><td>${esc(o.note)}</td><td>${esc(o.sign)}</td><td>${what(o)}</td><td>${what2(o)}</td></tr>`).join('');
  return `<section class="piece" id="${p.id}">
<header><h2>${p.name}</h2><p class="meta">${p.bwv} · ${p.bars} · the game's harpsichord (sampled, as now) · ${orn.length} printed ornaments</p></header>
<div class="main">${row('A', 'as the game plays it today', p.id + '-A')}${row('B', 'round one: one French template', p.id + '-B')}${row('B2', 'new: each ornament its own performance', p.id + '-B2')}${row('C', 'B2, plus chords spread and broken chords ringing', p.id + '-C')}</div>
<p class="listen"><b>Listen for.</b> ${p.listen} ${p.c}</p>
<div class="pair"><h3>The melody alone, to hear the ornaments clearly</h3>${row('A', 'today', p.id + '-Amel')}${row('B', 'round one', p.id + '-Bmel')}${row('B2', 'new', p.id + '-B2mel')}</div>
<div class="pair"><h3>The accompaniment alone, to hear what C changes</h3>${row('B2', 'together, as written', p.id + '-B2acc')}${row('C', 'spread and ringing', p.id + '-Cacc')}</div>
<details><summary>Where the printed ornaments are (${orn.length})</summary><div class="scroll"><table><thead><tr><th>Bar</th><th>Part</th><th>Note</th><th>Printed sign</th><th>In B (round one)</th><th>In B2</th></tr></thead><tbody>${rows}</tbody></table></div></details>
<details><summary>Machine check: ${ok} of ${n} passed</summary><ul class="chk">${res.map((r) => `<li class="${r.ok ? 'ok' : 'bad'}">${r.ok ? 'Pass' : 'FAIL'}: ${esc(r.name)} <span>${esc(r.detail)}</span></li>`).join('')}</ul></details>
</section>`;
}).join('\n');
const html = `<title>French Harpsichord Ornaments</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&display=swap" rel="stylesheet">
<style>
/* VOICE work: a listening sheet for one person deciding
   IDEA an engraved table of ornaments (Couperin's, d'Anglebert's) set beside the sound
   PICTURE the Aria's bar-11 trill drawn as it sounds, today against the French manner
   COLOUR white, engraving ink, French blue for B, gilt for C
   TYPE Cormorant Garamond + Source Serif 4
   LAYOUT title and question above the trill drawing; then one band per piece */
:root{color-scheme:light dark;--bg:light-dark(#ffffff,#121417);--ink:light-dark(#17140f,#ece8df);--mut:light-dark(#5b564c,#a9a397);--line:light-dark(#dcd6ca,#33363b);--a:light-dark(#8a857b,#8d887e);--b:light-dark(#1d3f8f,#8fb0ff);--c:light-dark(#9a6a12,#e2b25a);--tint:light-dark(#eef2fb,#1a2233);--card:light-dark(#fbfaf7,#181a1e)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{background:var(--bg);color:var(--ink);font:16px/1.55 'Source Serif 4',Georgia,serif;margin:0;overflow-x:clip}
.band{padding-block:clamp(24px,4vw,52px);padding-left:max(5vw,16px,env(safe-area-inset-left,0px));padding-right:max(5vw,16px,env(safe-area-inset-right,0px))}
.wrap{max-width:1040px;margin:0 auto;display:grid;gap:20px}
h1{font:700 clamp(34px,5vw,50px)/1.05 'Cormorant Garamond',Georgia,serif;letter-spacing:-.02em;margin:0}
h2{font:700 clamp(26px,3.4vw,34px)/1.1 'Cormorant Garamond',Georgia,serif;margin:0}
h3{font:600 15px/1.3 system-ui,sans-serif;margin:0 0 4px;color:var(--mut)}
p{margin:0}.meta{font:14px/1.5 system-ui,sans-serif;color:var(--mut)}
.lede{font-size:17px;max-width:68ch}
.ask{border-left:3px solid var(--b);background:var(--tint);padding:12px 16px;display:grid;gap:6px}
.top{display:grid;gap:20px}
@media(min-width:900px){.top{grid-template-columns:minmax(0,5fr) minmax(0,6fr);align-items:start}}
.figs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}@media(max-width:600px){.figs{grid-template-columns:1fr}}
.fig{position:relative;height:250px;border:1px solid var(--line);background:var(--card)}
.fig>svg{position:absolute;inset:0;width:100%;height:100%}
svg text{font:13px system-ui,sans-serif;fill:var(--ink);paint-order:stroke;stroke:var(--card);stroke-width:4px}
.cap{font:14px/1.5 system-ui,sans-serif;color:var(--mut)}
.vers{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(13em,1fr))}
.ver{border-top:3px solid var(--a);padding-top:8px}.ver.b{border-color:var(--b)}.ver.c{border-color:var(--c)}
.ver b{font:600 15px system-ui,sans-serif}
.piece{border-top:1px solid var(--line);padding-top:24px;display:grid;gap:14px}
.main,.pair{display:grid;gap:8px}
.pair{grid-template-columns:repeat(auto-fit,minmax(min(100%,19em),1fr));gap:8px 16px}.pair h3{grid-column:1/-1}
.clip{display:grid;grid-template-columns:minmax(0,15em) minmax(0,1fr);gap:4px 12px;align-items:center;padding:8px 10px;background:var(--card);border:1px solid var(--line)}
.pair .clip{grid-template-columns:minmax(0,8em) minmax(0,1fr)}
.lab{display:flex;gap:8px;align-items:baseline;font:14px/1.35 system-ui,sans-serif}.lab b{font-size:18px;min-width:1.6em}
.main .clip:nth-child(2) .lab b,.pair .clip .lab b{color:var(--a)}.main .clip:nth-child(3) .lab b,.pair .clip:last-child .lab b{color:var(--b)}.main .clip:nth-child(4) .lab b{color:var(--c)}
.main .clip:nth-child(1) .lab b{color:var(--a)}
audio{width:100%;height:40px}
@media(max-width:600px){.clip,.pair .clip{grid-template-columns:1fr}}
details{border:1px solid var(--line);padding:8px 12px;background:var(--card)}
summary{cursor:pointer;font:600 15px system-ui,sans-serif}
.scroll{overflow-x:auto}
table{border-collapse:collapse;width:100%;margin-top:8px;font:14px/1.4 system-ui,sans-serif}
th,td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--line);vertical-align:top}
td:first-child{font-variant-numeric:tabular-nums;white-space:nowrap}
tr.on td{background:var(--tint)}
.chk{margin:8px 0 0;padding-left:18px;font:13px/1.5 system-ui,sans-serif}.chk span{color:var(--mut)}.chk .bad{color:#c0392b}
.foot{font:14px/1.5 system-ui,sans-serif;color:var(--mut);max-width:75ch}
</style>
<div class="band"><div class="wrap">
<div class="top">
<div style="display:grid;gap:14px">
<h1>Bach's ornaments, played like a French harpsichordist</h1>
<p class="lede">Round two. You heard round one as robotic and too identical: every trill was the same machine. In B2 no two trills or mordents are alike. Each one's lean, starting speed, quickening, stop and unevenness depend on where it falls in the music, as a player's would. Nothing is added: every clip has exactly the notes Bach printed.</p>
<div class="ask"><b>The one question</b><p>Is B2 human enough to become the harpsichord's way of playing Bach's printed ornaments, or still mechanical? If it is, should C's spread chords and ringing bass come with it? My recommendation: B2; C if you like it in both pieces.</p></div>
</div>
<div style="display:grid;gap:8px"><div class="figs"><div class="fig" data-i="0" data-t="Bar 3, on G"></div><div class="fig" data-i="1" data-t="Bar 11, on G"></div><div class="fig" data-i="2" data-t="Bar 12, on C♯ (cadence)"></div></div>
<p class="cap">The Aria's three long trills, note by note (1.6 seconds each). Grey, round one: the same template three times. Blue, B2: each its own. Upper-note lean 0.54, 0.33 and 0.45 s; 8, 10 and 8 notes; the bar-12 trill, leading into the cadence, slows into the longest stop (0.35 s).</p></div>
</div>
<div class="vers">
<div class="ver"><b>A · today</b><p>Bach's own ornament table as the game plays it now: even trills from the upper note, quick single mordents, grace notes on the beat.</p></div>
<div class="ver"><b>B · round one</b><p>The French manner as one template: every long trill leans the same half second, quickens the same way and stops the same; every long mordent doubled alike.</p></div>
<div class="ver b"><b>B2 · each one its own</b><p>A trill before a cadence leans longest, starts slowest and slows into its stop; one on a beat leans less; a passing one hardly leans. Speeds from 4.5 up to 8.6-12 notes a second. The two notes of a trill alternate unevenly, as fingers do. Mordents take one to three flicks at their own speed. Grace notes and turns each get a slightly different timing.</p></div>
<div class="ver c"><b>C · B2 plus the accompaniment</b><p>Chords struck together are spread from the bass upward (2 to 3 hundredths of a second a note); short accompanying notes left by a leap ring on until their line moves by step or the bar ends.</p></div>
</div>
${cards}
<p class="foot">Why Sinfonia 5 and not French Suite 5: the game's copy of French Suite 5 has almost none of Bach's printed signs (one trill in the Allemande, one grace note in the Sarabande), so B would sound like A there; it needs its signs read in from the print first. Sinfonia 5 is the most ornamented slow piece in the game outside the Goldberg, with a broken-chord bass that shows C. Nothing on this page is in the game: it was rendered offline with switches the game never turns on. Grounding for B2: trill speeds in recorded piano performances run 8.6 to 12.1 notes a second (MERL TR2004-078), and pianists on a Disklavier average 10.1 ± 1.5 ("Performance of Piano Trills", on academia.edu); Couperin (1716) asks trills to begin slower than they end. No measurement of harpsichordists' leans or quickening was found, so those ranges are my judgement, and the speeds come from pianists. Loudness is left alone: a harpsichord's quill gives every note nearly the same strength. Sources: docs/research/FRENCH-ORNAMENTS-HARPSICHORD.md; docs/reports/FRENCH-HARPSICHORD-PAGE.md.</p>
</div></div>
<script>
{
const T=${JSON.stringify(TR)};
const NM=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
document.querySelectorAll('.fig').forEach((s)=>{const i=+s.dataset.i;
const draw=()=>{const W=s.clientWidth,H=s.clientHeight;const L=30,R=8,top=40,gap=22;const rowH=(H-top-gap-26)/2;const x=(t)=>L+(W-L-R)*t/1.6;
const lanes=[...new Set([...T.B[i],...T.B2[i]].map(n=>n[0]))].sort((a,b)=>b-a);
let g='<text x="'+L+'" y="16" style="font-weight:600">'+s.dataset.t+'</text>';
[['round one',T.B[i],'var(--a)'],['B2',T.B2[i],'var(--b)']].forEach(([lab,notes,col],r)=>{const y0=top+r*(rowH+gap);const lh=rowH/lanes.length;
g+='<text x="'+L+'" y="'+(y0-5)+'" fill="var(--mut)">'+lab+'</text>';
lanes.forEach((m,k)=>{g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+(y0+lh*(k+.5))+'" y2="'+(y0+lh*(k+.5))+'" stroke="var(--line)"/><text x="'+(L-5)+'" y="'+(y0+lh*(k+.5)+4)+'" text-anchor="end">'+NM[m%12]+'</text>';});
notes.forEach(([m,t,d])=>{const k=lanes.indexOf(m);const w=Math.max(2,x(Math.min(1.6,t+d))-x(t)-1.5);g+='<rect x="'+x(t).toFixed(1)+'" y="'+(y0+lh*k+lh*.15).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+(lh*.7).toFixed(1)+'" rx="2" fill="'+col+'"/>';});
});
[0,0.8,1.6].forEach(t=>{g+='<text x="'+x(t)+'" y="'+(H-6)+'" text-anchor="'+(t===0?'start':t===1.6?'end':'middle')+'" fill="var(--mut)">'+t.toFixed(1)+' s</text>';});
s.innerHTML='<svg viewBox="0 0 '+W+' '+H+'">'+g+'</svg>';};
new ResizeObserver(draw).observe(s);});
}
</script>`;
fs.writeFileSync(out, html);
console.log(out, (html.length / 1e6).toFixed(1) + ' MB');
