// Dnew-orchestra-organ-steal-2: builds the A/B page (one html, the four mp3s inline). usage: node build-page.cjs <mp3 dir> <out.html>
const fs = require('fs');
const [dir, out] = process.argv.slice(2);
const b = (n) => 'data:audio/mpeg;base64,' + fs.readFileSync(`${dir}/${n}.mp3`).toString('base64');
const clip = (e, title, note) => `<section><h2>${title}</h2><p class="note">${note}</p><div class="pair">
<div class="clip"><h3>A <span>as it plays now</span></h3><audio controls preload="none" src="${b(e + '-A')}"></audio></div>
<div class="clip"><h3>B <span>with the fix</span></h3><audio controls preload="none" src="${b(e + '-B')}"></audio></div></div></section>`;
fs.writeFileSync(out, `<title>Organ Steal A/B</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
/* layout: one column of two clip cards per excerpt; the pipe-organ's brass and ivory as the only two accents */
:root{--bg:#f5f3ee;--fg:#23201b;--mute:#6b645a;--card:#fffdf8;--line:#d9d3c6;--a:#8a5a1f;--b:#1f5f7a;--serif:"Newsreader",Georgia,serif;--sans:"Inter",system-ui,sans-serif}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#1b1916;--fg:#ece7dc;--mute:#a39b8c;--card:#25221e;--line:#3a352e;--a:#d9a45a;--b:#6fb6d4;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#1b1916;--fg:#ece7dc;--mute:#a39b8c;--card:#25221e;--line:#3a352e;--a:#d9a45a;--b:#6fb6d4;color-scheme:dark}
body{background:var(--bg);color:var(--fg);font:16px/1.55 var(--sans);padding-block:28px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
main{max-width:46rem;margin:0 auto;display:grid;gap:22px}
h1{font:600 1.9rem/1.15 var(--serif);margin:0;text-wrap:balance}
h2{font:600 1.25rem/1.2 var(--serif);margin:0 0 4px}
p{margin:0}.lead{color:var(--mute);max-width:65ch}.note{color:var(--mute);font-size:.92rem;margin-bottom:10px;max-width:65ch}
section{display:grid;gap:4px}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.clip{background:var(--card);border:1px solid var(--line);border-radius:6px;padding:12px;min-width:0}
.clip h3{margin:0 0 8px;font:600 .8rem var(--sans);letter-spacing:.08em;text-transform:uppercase}
.clip:first-child h3{color:var(--a)}.clip:last-child h3{color:var(--b)}
.clip h3 span{font-weight:400;letter-spacing:0;text-transform:none;color:var(--mute);margin-left:.4em}
audio{width:100%}
.ask{border-top:1px solid var(--line);padding-top:14px;color:var(--mute);font-size:.92rem;max-width:65ch}
@media (max-width:520px){.pair{grid-template-columns:1fr}}
</style>
<main>
<header><h1>Orchestra &amp; Organ, notes cut short</h1>
<p class="lead">On a phone, ORCHESTRA &amp; ORGAN used to cut some notes before their written end in the busy parts of the fugues. The fix lets every note sound its full length. Fugue in B minor (WTC I, No. 24), phone sound, the band playing every line. A is the old behaviour, B the fix.</p></header>
${clip('e1', 'Excerpt 1, bars 41 to 48', 'The old code cuts 12 notes while they still sound. The fix cuts none.')}
${clip('e2', 'Excerpt 2, bars 49 to 56', 'The old code cuts 4 notes while they still sound. The fix cuts none.')}
<p class="ask">What to listen for: in B every note should ring to its written end where A lets a few drop out early. Everything else should sound the same. Does B sound right, and is any difference an improvement? If it is, the fix can ship.</p>
</main>`);
console.log(out, (fs.statSync(out).size / 1024).toFixed(0) + ' KB');
