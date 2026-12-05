// D1480: builds the full-tempo listening page. usage: node build-tempo-page.cjs <mp3 dir> <check.json> <out.html>
const fs = require('fs');
const [mp3, checkFile, out] = process.argv.slice(2);
const chk = JSON.parse(fs.readFileSync(checkFile, 'utf8'));
const src = (k) => `data:audio/mpeg;base64,${fs.readFileSync(`${mp3}/${k}.mp3`).toString('base64')}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const P = [
  { id: 'wtc1f16', name: 'WTC I/16, Fugue in G minor', sound: 'ABBEY ROAD, rock drums', note: 'Largest change: the fills are re-planned for the played tempo.' },
  { id: 'wtc1f02', name: 'WTC I/2, Fugue in C minor', sound: 'BERLIN SCHOOL, score drums', note: 'Small change at 60%, clear at 150%.' },
  { id: 'wtc2f22', name: 'WTC II/22, Fugue in B-flat minor', sound: 'KRAUTROCK, loop drums', note: 'Smallest change: the loop is steady by nature.' },
];
const info = (id, t) => chk.res.find((r) => r.id === id && r.t === t && r.name === 'info').detail;
const clip = (l, d, k) => `<div class="clip"><b>${l}</b><span>${d}</span><audio controls preload="none" src="${src(k)}"></audio></div>`;
const cards = P.map((p) => `<section><h2>${p.name}</h2><p class="m">${p.sound}. Bars 9 to 12. ${p.note}</p>${[60, 150].map((t) => { const i = info(p.id, t); return `<h3>${t}% of today's tempo (quarter note ${Math.round(i.bpm)}), drums ${i.drumDiffPct}% different</h3>${clip('A', 'today: the drummer thinks in the default tempo', `${p.id}-A${t}`)}${clip('B', 'new: the drummer follows the tempo played', `${p.id}-B${t}`)}`; }).join('')}</section>`).join('');
const ok = chk.res.filter((r) => r.name !== 'info');
const html = `<title>Tempo Listening</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
:root{--bg:#fbfaf8;--fg:#1c1b1f;--mut:#615d68;--line:#d9d5de;--card:#f1eff4;--acc:#3d3a8c}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#15141a;--fg:#ebe9ee;--mut:#a29eac;--line:#34323c;--card:#1e1c25;--acc:#a9a6ff;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#15141a;--fg:#ebe9ee;--mut:#a29eac;--line:#34323c;--card:#1e1c25;--acc:#a9a6ff;color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{background:var(--bg);color:var(--fg);font:16px/1.55 system-ui,sans-serif;padding-block:28px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
.w{max-width:760px;margin:0 auto;display:grid;gap:18px}h1{font-size:28px;line-height:1.15;margin:0;text-wrap:balance}h2{font-size:20px;margin:0}h3{font-size:14px;color:var(--mut);margin:12px 0 4px}p{margin:0}.m{color:var(--mut);font-size:14px}
.ask{border-left:3px solid var(--acc);background:var(--card);padding:10px 14px}section{border-top:1px solid var(--line);padding-top:16px;display:grid;gap:4px}
.clip{display:grid;grid-template-columns:1.6em minmax(0,1fr);gap:2px 10px;align-items:center;background:var(--card);padding:8px 10px;margin-bottom:6px}.clip b{color:var(--acc);font-size:18px}.clip span{font-size:14px}.clip audio{grid-column:1/-1;width:100%;height:38px}
details{border:1px solid var(--line);padding:8px 12px}summary{cursor:pointer;font-weight:600}li{font-size:13px;margin:2px 0}li span{color:var(--mut)}.bad{color:#c0392b}
</style>
<div class="w"><h1>What changes when you slow or speed a piece</h1>
<p>The TEMPO slider plays any piece from 40% to up to 200% of today's tempo. The notes are the same at every setting. What changes is the accompaniment: today the drummer, the texture and the effects keep counting in the piece's default tempo, so at 60% or 150% they plan their fills for the wrong speed. In B they follow the tempo played.</p>
<div class="ask"><b>The one question.</b> Does B sound right at the slow and the fast setting (drum fills sit where the music is going, nothing stiff or crowded), and is it at least as good as A? If yes, the follow-the-tempo change ships with the slider. Listen to drums and fills; the pitches are identical. At the default tempo A and B are identical, so players who never touch the slider hear no change. Each pair has one volume setting, so a loudness difference between A and B is real.</div>
${cards}
<details><summary>Machine check: ${ok.filter((r) => r.ok).length} of ${ok.length} passed</summary><ul>${ok.map((r) => `<li class="${r.ok ? '' : 'bad'}">${r.ok ? 'Pass' : 'FAIL'}: ${esc(r.id)} ${r.t}%: ${esc(r.name)} <span>${esc(r.detail)}</span></li>`).join('')}</ul></details>
<p class="m">Not tested here: trills and ornaments at fast tempi (checked by machine: no note added or lost, none shorter than 25 ms) and the pre-made sounds, which keep SLOW, NORMAL and FAST.</p></div>`;
fs.writeFileSync(out, html);
console.log(out, (html.length / 1e6).toFixed(1) + ' MB');
