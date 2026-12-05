// D1497: builds the drums-and-tempo listening page (clips from drums-ab-encode.cjs). usage: node build-tempo-page.cjs <mp3 dir> <check.json> <out.html>
const fs = require('fs');
const [mp3, checkFile, out] = process.argv.slice(2);
const chk = JSON.parse(fs.readFileSync(checkFile, 'utf8'));
const src = (k) => `data:audio/mpeg;base64,${fs.readFileSync(`${mp3}/${k}.mp3`).toString('base64')}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const P = [
  { id: 'wtc1f02', name: 'WTC I/2, Fugue in C minor', sound: 'BERLIN SCHOOL, score drums', ts: ['0.6', '1.5'], note: 'Today the drummer plays as if the piece were still at its normal speed. In B it plays what a drummer would at the speed you set.' },
  { id: 'wtc2f22', name: 'WTC II/22, Fugue in B-flat minor', sound: 'KRAUTROCK, motorik drums', ts: ['1.5'], note: 'Fast setting only. At 60% the two are the same, so there is nothing to compare.' },
];
const info = (id, t) => chk.res.find((r) => r.id === id && r.t === t && r.name === 'info').detail;
const clip = (l, d, k) => `<div class="clip"><b>${l}</b><span>${d}</span><audio controls preload="none" src="${src(k)}"></audio></div>`;
const cards = P.map((p) => `<section><h2>${p.name}</h2><p class="m">${p.sound}. Bars 9 to 12. ${p.note}</p>${p.ts.map((t) => { const i = info(p.id, t); return `<h3>${Math.round(t * 100)}% of the piece's normal tempo (quarter note ${Math.round(i.bpm)})</h3>${clip('A', 'today', `${p.id}-A${t}`)}${clip('B', 'new: the drums follow the tempo you set', `${p.id}-B${t}`)}`; }).join('')}</section>`).join('');
const ok = chk.res.filter((r) => r.name !== 'info');
const html = `<title>Drums and Tempo</title>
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
<div class="w"><h1>Drums and the tempo slider</h1>
<p>You reported that the drums sound out of time when you move the slider. They do not drift. They keep roughly the same number of strokes per second whatever the slider says, so at a slow setting the pattern is too busy for the beat and at a fast setting too sparse. In B the pattern is built for the tempo you set, so it keeps its character: the same groove, slower or faster, as a drummer would play it.</p>
<div class="ask"><b>The one question.</b> At the slow and fast settings, does B sit in time with the music, and is it better than A? The notes are identical in A and B. Each pair shares one volume setting, so a loudness difference is real. At the normal tempo A and B are the same, so nobody who leaves the slider alone hears a change. Where a clip is missing, B and A came out identical and there was nothing to compare.</div>
${cards}
<details><summary>Machine check: ${ok.filter((r) => r.ok).length} of ${ok.length} passed</summary><ul>${ok.map((r) => `<li class="${r.ok ? '' : 'bad'}">${r.ok ? 'Pass' : 'FAIL'}: ${esc(r.id)} ${r.t}: ${esc(r.name)} <span>${esc(r.detail)}</span></li>`).join('')}</ul></details>
<p class="m">Other sounds and pieces were checked by test, not by ear: the drummer plays the same pattern per beat at 50%, 100% and 200%.</p></div>`;
fs.writeFileSync(out, html);
console.log(out, (html.length / 1e6).toFixed(1) + ' MB');
