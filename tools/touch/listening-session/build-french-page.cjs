// D1450: builds the French harpsichord listening page (Goldberg Aria, Sinfonia 5; A today, B French ornaments, C B + spread chords and tenues).
// usage: node build-french-page.cjs <mp3 dir> <check.json> <orn.json> <trill.json> <out.html>
// orn.json: the printed ornaments of each passage ({bar, voice, note, sign, len, french}); trill.json: the Aria's bar-11 trill as A and B sound it.
const fs = require('fs');
const [mp3, checkFile, ornFile, trillFile, out] = process.argv.slice(2);
const chk = JSON.parse(fs.readFileSync(checkFile, 'utf8'));
const ORN = JSON.parse(fs.readFileSync(ornFile, 'utf8'));
const TR = JSON.parse(fs.readFileSync(trillFile, 'utf8'));
const src = (k) => `data:audio/mpeg;base64,${fs.readFileSync(`${mp3}/${k}.mp3`).toString('base64')}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const P = [
  { id: 'bwv988-00', name: 'Goldberg Variations, Aria', bwv: 'BWV 988', bars: 'bars 1 to 16 (the first half)', parts: ['melody', 'middle voice', 'bass'],
    listen: 'Bar 3 and bars 11 and 12: the three long trills. In A they shake evenly from the start; in B the upper note leans first, the shake starts slowly and speeds up, then stops cleanly on the main note. Bars 1, 3, 5 and 9: the mordents, a single flick in A, a double one in B.',
    c: 'In C the chords that start together are spread from the bass upward by a few hundredths of a second, and the short accompanying notes left by a leap keep ringing.' },
  { id: 'bwv791', name: 'Sinfonia 5 in E flat', bwv: 'BWV 791', bars: 'bars 9 to 17', parts: ['upper voice', 'second voice', 'bass'],
    listen: 'Bars 9, 10, 13 and 17: the mordents on long notes become double mordents (two or three flicks). Bar 17: the trill on A flat leans on the upper note first. Most of the printed signs here are grace notes, which are already played on the beat, so A and B are close: listen for the mordents.',
    c: 'In C the broken-chord bass lets each note ring until the line moves on by step (the harpsichordist\'s way of sustaining, style brisé), and the chords struck together are spread.' },
];
const row = (label, note, k) => `<div class="clip"><div class="lab"><b>${label}</b><span>${note}</span></div><audio controls preload="none" src="${src(k)}"></audio></div>`;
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
  const rows = orn.map((o) => `<tr${o.french ? ' class="on"' : ''}><td>${o.bar}</td><td>${esc(p.parts[o.voice])}</td><td>${esc(o.note)}</td><td>${esc(o.sign)}</td><td>${what(o)}</td></tr>`).join('');
  return `<section class="piece" id="${p.id}">
<header><h2>${p.name}</h2><p class="meta">${p.bwv} · ${p.bars} · the game's harpsichord (sampled, as now) · ${orn.length} printed ornaments, ${changed} played differently in B</p></header>
<div class="main">${row('A', 'as the game plays it today', p.id + '-A')}${row('B', 'French manner of the same signs', p.id + '-B')}${row('C', 'B, plus chords spread and broken chords ringing', p.id + '-C')}</div>
<p class="listen"><b>Listen for.</b> ${p.listen} ${p.c}</p>
<div class="pair"><h3>The melody alone, to hear the ornaments clearly</h3>${row('A', 'today', p.id + '-Amel')}${row('B', 'French', p.id + '-Bmel')}</div>
<div class="pair"><h3>The accompaniment alone, to hear what C changes</h3>${row('B', 'together, as written', p.id + '-Bacc')}${row('C', 'spread and ringing', p.id + '-Cacc')}</div>
<details><summary>Where the printed ornaments are (${orn.length})</summary><div class="scroll"><table><thead><tr><th>Bar</th><th>Part</th><th>Note</th><th>Printed sign</th><th>In B</th></tr></thead><tbody>${rows}</tbody></table></div></details>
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
.fig{position:relative;height:320px;border:1px solid var(--line);background:var(--card)}
.fig>svg{position:absolute;inset:0;width:100%;height:100%}
svg text{font:13px system-ui,sans-serif;fill:var(--ink);paint-order:stroke;stroke:var(--card);stroke-width:4px}
.cap{font:14px/1.5 system-ui,sans-serif;color:var(--mut)}
.vers{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(14em,1fr))}
.ver{border-top:3px solid var(--a);padding-top:8px}.ver.b{border-color:var(--b)}.ver.c{border-color:var(--c)}
.ver b{font:600 15px system-ui,sans-serif}
.piece{border-top:1px solid var(--line);padding-top:24px;display:grid;gap:14px}
.main,.pair{display:grid;gap:8px}
.pair{grid-template-columns:repeat(auto-fit,minmax(min(100%,28em),1fr));gap:8px 16px}.pair h3{grid-column:1/-1}
.clip{display:grid;grid-template-columns:minmax(0,15em) minmax(0,1fr);gap:4px 12px;align-items:center;padding:8px 10px;background:var(--card);border:1px solid var(--line)}
.pair .clip{grid-template-columns:minmax(0,8em) minmax(0,1fr)}
.lab{display:flex;gap:8px;align-items:baseline;font:14px/1.35 system-ui,sans-serif}.lab b{font-size:18px;width:1.2em}
.main .clip:nth-child(2) .lab b,.pair .clip .lab b{color:var(--b)}.main .clip:nth-child(3) .lab b{color:var(--c)}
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
<p class="lede">Two passages on the game's harpsichord, each three ways. Every clip has exactly the notes Bach printed: nothing is added. Only the way his own trills, mordents and grace notes are timed changes, following Couperin (1716) and the French table Bach learned his ornaments from.</p>
<div class="ask"><b>The one question</b><p>Should B (the French ornaments) become the harpsichord's way of playing Bach's printed ornaments, and should C's spread chords and ringing bass come with it? My recommendation: B yes; C only if you like it in both pieces.</p></div>
</div>
<div style="display:grid;gap:8px"><div class="fig" id="fig" role="img" aria-label="The trill in bar 11 of the Aria, as the game plays it today and in the French manner"></div>
<p class="cap">The trill on G in bar 11 of the Aria, note by note as the two versions play it (1.6 seconds). Today the upper note A is struck as briefly as the rest. In the French manner it leans for half a second, the shake begins slowly and quickens, and the main note G is held at the end.</p></div>
</div>
<div class="vers">
<div class="ver"><b>A · today</b><p>Bach's own ornament table as the game plays it now: even trills from the upper note, quick single mordents, grace notes on the beat.</p></div>
<div class="ver b"><b>B · French manner</b><p>The same signs: trills on long notes lean on the upper note, start slowly and speed up, stop cleanly on the main note; mordents on long notes repeated; grace notes unchanged (already on the beat). Short ornaments stay as in A.</p></div>
<div class="ver c"><b>C · B plus the accompaniment</b><p>Chords struck together are spread from the bass upward (2 to 3 hundredths of a second a note); short accompanying notes left by a leap ring on until their line moves by step or the bar ends.</p></div>
</div>
${cards}
<p class="foot">Why Sinfonia 5 and not French Suite 5: the game's copy of French Suite 5 has almost none of Bach's printed signs (one trill in the Allemande, one grace note in the Sarabande), so B would sound like A there; it needs its signs read in from the print first. Sinfonia 5 is the most ornamented slow piece in the game outside the Goldberg, with a broken-chord bass that shows C. Nothing on this page is in the game: it was rendered offline with switches the game never turns on. Sources: docs/research/FRENCH-ORNAMENTS-HARPSICHORD.md.</p>
</div></div>
<script>
{
const T=${JSON.stringify(TR)};
const s=document.getElementById('fig');
const name={81:'A',79:'G',78:'F♯'};
const lanes=[81,79,78];
const draw=()=>{const W=s.clientWidth,H=s.clientHeight;const L=46,R=16,top=26,gap=24;const rowH=(H-top-gap-58)/2;const x=(t)=>L+(W-L-R)*t/1.62;
let g='';
[['A','Today',T.A,'var(--a)'],['B','French manner',T.B,'var(--b)']].forEach(([k,lab,notes,col],r)=>{const y0=top+r*(rowH+gap);const lh=rowH/3;
g+='<text x="'+L+'" y="'+(y0-8)+'" style="font-weight:600">'+k+' · '+lab+'</text>';
lanes.forEach((m,i)=>{g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+(y0+lh*(i+.5))+'" y2="'+(y0+lh*(i+.5))+'" stroke="var(--line)"/><text x="'+(L-8)+'" y="'+(y0+lh*(i+.5)+4)+'" text-anchor="end">'+name[m]+'</text>';});
notes.forEach(([m,t,d])=>{const i=lanes.indexOf(m);if(i<0)return;const w=Math.max(2,x(Math.min(1.62,t+d))-x(t)-1.5);g+='<rect x="'+x(t).toFixed(1)+'" y="'+(y0+lh*i+lh*.18).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+(lh*.64).toFixed(1)+'" rx="2" fill="'+col+'"/>';});
if(k==='B'&&W>520){const yb=y0+rowH+16;g+='<text x="'+x(0.02)+'" y="'+yb+'">lean on the upper note</text><text x="'+x(0.78)+'" y="'+yb+'">beats quicken</text><text x="'+x(1.62)+'" y="'+yb+'" text-anchor="end">clean stop</text>';}
});
const yA=H-8;[0,0.4,0.8,1.2,1.6].forEach(t=>{if(W<520&&(t===0.4||t===1.2))return;g+='<text x="'+x(t)+'" y="'+yA+'" text-anchor="middle" fill="var(--mut)">'+t.toFixed(1)+' s</text>';});
s.innerHTML='<svg viewBox="0 0 '+W+' '+H+'">'+g+'</svg>';};
const ro=new ResizeObserver(draw);ro.observe(s);
}
</script>`;
fs.writeFileSync(out, html);
console.log(out, (html.length / 1e6).toFixed(1) + ' MB');
