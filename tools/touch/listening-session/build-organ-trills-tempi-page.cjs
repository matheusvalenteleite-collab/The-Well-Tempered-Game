// Dnew-organ-trills-tempi-3: builds the organ-trills / new-import-tempi listening page.
// usage: node build-organ-trills-tempi-page.cjs <mp3 dir> <check.json> <out.html>
const fs = require('fs');
const [mp3, checkFile, out] = process.argv.slice(2);
const chk = JSON.parse(fs.readFileSync(checkFile, 'utf8'));
const src = (k) => `data:audio/mpeg;base64,${fs.readFileSync(`${mp3}/${k}.mp3`).toString('base64')}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const clip = (l, d, k) => `<div class="clip"><b>${l}</b><span>${d}</span><audio controls preload="none" src="${src(k)}"></audio></div>`;
const trills = [
  ['bwv540-1-t272', 'Toccata in F, BWV 540, bar 272', 'Pedal. Printed short trill on the pedal note of bar 272.'],
  ['bwv540-1-t336', 'Toccata in F, BWV 540, bar 336', 'Pedal. Printed short trill in bar 336.'],
  ['bwv572-t36', 'Fantasia in G, BWV 572, bar 36', 'Left hand, inner voice.'],
  ['bwv572-t70', 'Fantasia in G, BWV 572, bar 70', 'Left hand, inner voice.'],
  ['bwv572-t77', 'Fantasia in G, BWV 572, bar 77', 'Left hand, inner voice.'],
  ['bwv572-t122', 'Fantasia in G, BWV 572, bar 122', 'Left hand, inner voice.'],
];
const tempi = [
  ['bwv999-tempo', 'Prelude in C minor, BWV 999', 'lute, slower: quarter 76 to 66', 'bwv999'],
  ['bwv1042-1-tempo', 'Violin Concerto in E, BWV 1042, I', 'faster: quarter 76 to 99 (the busy-passage cap holds it under the proposed 132)', 'bwv1042-1'],
  ['bwv1047-1-tempo', 'Brandenburg 2, BWV 1047, I', 'faster: quarter 76 to 90 (cap; proposal 120)', 'bwv1047-1'],
  ['bwv1014-2-tempo', 'Violin Sonata in B minor, BWV 1014, II (Allegro)', 'faster: quarter 73 to 84 (cap; proposal 112)', 'bwv1014-2'],
  ['bwv1015-1-tempo', 'Violin Sonata in A, BWV 1015, I', 'faster: dotted quarter 52 to 78', 'bwv1015-1'],
];
const tc = trills.map(([k, n, d]) => `<section><h2>${n}</h2><p class="m">${d} Three bars, the trill in the middle one.</p>${clip('A', 'Before: the trill is missing', `${k}-A`)}${clip('B', 'After: the printed trill plays', `${k}-B`)}</section>`).join('');
const info = (id) => chk.info[id];
const tt = tempi.map(([k, n, d, id]) => `<section><h2>${n}</h2><p class="m">${d}. About 14 seconds from bar 1. Measured: B plays ${(info(id).speedBvsA * 100).toFixed(0)}% of A's speed.</p>${clip('A', 'Before', `${k}-A`)}${clip('B', 'After', `${k}-B`)}</section>`).join('');
const ok = chk.res;
const html = `<title>Organ Trills And Tempi</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
:root{--bg:#fbfaf8;--fg:#1c1b1f;--mut:#615d68;--line:#d9d5de;--card:#f1eff4;--acc:#3d3a8c}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#15141a;--fg:#ebe9ee;--mut:#a29eac;--line:#34323c;--card:#1e1c25;--acc:#a9a6ff;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#15141a;--fg:#ebe9ee;--mut:#a29eac;--line:#34323c;--card:#1e1c25;--acc:#a9a6ff;color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{background:var(--bg);color:var(--fg);font:16px/1.55 system-ui,sans-serif;padding-block:28px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));margin:0}
.w{max-width:760px;margin:0 auto;display:grid;gap:18px}h1{font-size:28px;line-height:1.15;margin:0;text-wrap:balance}h2{font-size:18px;margin:0}h3{font-size:20px;margin:12px 0 0}p{margin:0}.m{color:var(--mut);font-size:14px}
.ask{border-left:3px solid var(--acc);background:var(--card);padding:10px 14px}section{border-top:1px solid var(--line);padding-top:14px;display:grid;gap:6px}
.clip{display:grid;grid-template-columns:1.6em minmax(0,1fr);gap:2px 10px;align-items:center;background:var(--card);padding:8px 10px}.clip b{color:var(--acc);font-size:18px;grid-row:span 2}.clip span{font-size:13px;color:var(--mut)}.clip audio{width:100%}
details{border:1px solid var(--line);padding:8px 12px}summary{cursor:pointer;font-weight:600}li{font-size:13px;margin:2px 0}li span{color:var(--mut)}.bad{color:#c0392b}
</style>
<div class="w"><h1>Organ trills and the new imports' tempi</h1>
<p>Two changes to hear. First, six printed short trills that were missing from the organ pieces (the Toccata in F's pedal, the Fantasia in G's left hand) now play. Second, the five newest imports (BWV 999, 1042, 1047, 1014, 1015) get the tempi of the research notes, and the tempo table's unit is now documented as quarter notes a minute for every piece. No existing piece changes speed.</p>
<div class="ask"><b>Two questions.</b> 1. Does each B trill sound like the short, quick trill the print asks for, in the right place, without disturbing the line? 2. Is each B tempo right for its piece? A tempo is capped where a movement is busy (a note rate that stays playable), so 1042, 1047 and 1014 play below the proposed figures. Say if you want that cap lifted for them.</div>
<h3>Trills</h3>${tc}
<h3>Tempi</h3>${tt}
<details><summary>Machine check: ${ok.filter((r) => r.ok).length} of ${ok.length} passed</summary><ul>${ok.map((r) => `<li class="${r.ok ? '' : 'bad'}">${r.ok ? 'Pass' : 'FAIL'}: ${esc(r.id)}, ${esc(r.name)} <span>${esc(r.detail)}</span></li>`).join('')}</ul></details></div>`;
fs.writeFileSync(out, html);
console.log(out, (html.length / 1e6).toFixed(1) + ' MB');
