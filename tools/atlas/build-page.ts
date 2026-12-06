// Game Atlas, page generator. Reads docs/catalogue/atlas/instruments.json and notes.json and
// writes docs/catalogue/atlas/index.html: one phone-first page (published as an artifact).
// Run with `npm run atlas`. Plain English on the face; decision numbers only in each card's details.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const DIR = join(here, "..", "..", "docs", "catalogue", "atlas");
export const PAGE_OUT = join(DIR, "index.html");

export function buildPage(): string {
  const data = JSON.parse(readFileSync(join(DIR, "instruments.json"), "utf8"));
  const notes = JSON.parse(readFileSync(join(DIR, "notes.json"), "utf8"));
  const slim = {
    sounds: data.sounds.map((s: any) => {
      const by: Record<string, string[]> = {};
      let pieces = 0;
      for (const [k, v] of Object.entries<string[]>(s.lineups || {})) {
        if (/^by\d+$/.test(k)) by[k.slice(2)] = v;
        else if (k.startsWith("piece:")) pieces++;
      }
      return {
        id: s.id, name: s.name, status: s.status, chip: s.chip, by, pieces,
        instruments: s.instruments, credit: s.credit, tuning: s.tuning,
        notes: notes.sounds?.[s.id] || [],
      };
    }),
    instruments: Object.fromEntries(Object.entries<any>(data.instruments).map(([id, i]) => [id, {
      kind: i.kind, main: i.main, family: i.family, sample: i.sample, usedBy: i.usedBy,
      notes: notes.instruments?.[id] || [],
    }])),
    recordings: data.recordings,
    families: data.families,
  };
  const json = JSON.stringify(slim).replace(/</g, "\\u003c");
  return HTML.replace("__DATA__", () => json);
}

const HTML = String.raw`<title>Game Atlas</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;700&display=swap">
<style>
/* Layout: one narrow column; sticky search and tabs on top; a list of cards that open for details. */
:root{
  --bg:#f3f4f1; --surface:#ffffff; --fg:#1c2421; --muted:#5d6a64; --line:#d9ddd8;
  --accent:#1f6f5c; --accent-soft:#dcefe9; --warn:#8a5a00; --warn-soft:#f6ead0;
  --font-head:"Space Grotesk","Helvetica Neue",Arial,sans-serif;
  --font-body:"Inter",system-ui,-apple-system,"Segoe UI",sans-serif;
  --font-mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace;
}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){
  --bg:#141a18; --surface:#1d2522; --fg:#e6ece8; --muted:#97a69e; --line:#2c3732;
  --accent:#6fcdb2; --accent-soft:#1f3a33; --warn:#e8bd6a; --warn-soft:#3a2f17; color-scheme:dark}}
:root[data-theme="dark"]{
  --bg:#141a18; --surface:#1d2522; --fg:#e6ece8; --muted:#97a69e; --line:#2c3732;
  --accent:#6fcdb2; --accent-soft:#1f3a33; --warn:#e8bd6a; --warn-soft:#3a2f17; color-scheme:dark}
body{background:var(--bg);color:var(--fg);font-family:var(--font-body);font-size:15px;line-height:1.5}
*{box-sizing:border-box}
.wrap{max-width:46rem;margin:0 auto;padding-block:1rem 3rem;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
h1{font-family:var(--font-head);font-size:1.7rem;margin:0;letter-spacing:-.01em}
.sub{color:var(--muted);margin:.25rem 0 0;font-size:.9rem}
.bar{position:sticky;top:env(safe-area-inset-top,0px);z-index:5;background:var(--bg);padding-block:.75rem .5rem;display:grid;gap:.6rem}
body::before{content:"";position:fixed;inset:0 0 auto;height:env(safe-area-inset-top,0px);z-index:10;background:var(--bg)}
input[type=search]{width:100%;font:inherit;padding:.65rem .8rem;border:1px solid var(--line);border-radius:.5rem;background:var(--surface);color:var(--fg)}
.row{display:flex;flex-wrap:wrap;gap:.4rem}
button.chip{font:inherit;font-size:.85rem;padding:.4rem .75rem;border:1px solid var(--line);border-radius:2rem;background:var(--surface);color:var(--fg);cursor:pointer}
button.chip[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:var(--bg);font-weight:600}
button.chip:focus-visible,input:focus-visible,summary:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.tabs button.chip{font-weight:500}
select{font:inherit;font-size:.85rem;padding:.4rem .6rem;border:1px solid var(--line);border-radius:.5rem;background:var(--surface);color:var(--fg);max-width:100%}
.count{color:var(--muted);font-size:.85rem;margin:.6rem 0}
.list{display:grid;gap:.6rem}
details.card{background:var(--surface);border:1px solid var(--line);border-radius:.6rem;min-width:0}
details.card>summary{list-style:none;cursor:pointer;padding:.8rem .9rem;display:grid;gap:.25rem}
details.card>summary::-webkit-details-marker{display:none}
.head{display:flex;flex-wrap:wrap;gap:.4rem .6rem;align-items:baseline;justify-content:space-between}
.name{font-family:var(--font-head);font-weight:700;font-size:1.05rem;overflow-wrap:anywhere}
.meta{color:var(--muted);font-size:.85rem;overflow-wrap:anywhere}
.pill{font-size:.72rem;font-weight:600;letter-spacing:.04em;text-transform:uppercase;padding:.12rem .5rem;border-radius:2rem;background:var(--accent-soft);color:var(--accent);white-space:nowrap}
.pill.off{background:var(--warn-soft);color:var(--warn)}
.body{padding:0 .9rem .9rem;display:grid;gap:.7rem;min-width:0}
.body h3{font-size:.72rem;letter-spacing:.07em;text-transform:uppercase;color:var(--muted);margin:0 0 .2rem;font-weight:600}
.body p{margin:0}
.kv{display:grid;gap:.15rem}
.kv div{overflow-wrap:anywhere}
.sub2{margin:.35rem 0 0 .2rem;padding-left:.8rem;border-left:2px solid var(--line);display:grid;gap:.25rem}
.mono{font-family:var(--font-mono);font-size:.82rem}
.small{font-size:.82rem;color:var(--muted);overflow-wrap:anywhere}
.callout{background:var(--accent-soft);border-radius:.6rem;padding:.7rem .9rem;font-size:.92rem}
.empty{color:var(--muted);padding:1.5rem 0;text-align:center}
.tag{display:inline-block;font-size:.78rem;padding:.05rem .45rem;border:1px solid var(--line);border-radius:.4rem;margin:.1rem .15rem .1rem 0}
@media (prefers-reduced-motion:no-preference){details.card{transition:border-color .15s}details.card[open]{border-color:var(--accent)}}
</style>
<div class="wrap">
  <h1>Game Atlas</h1>
  <p class="sub" id="sub"></p>
  <div class="bar">
    <input type="search" id="q" placeholder="Search an instrument, sound or recording (try: oboe)" aria-label="Search">
    <div class="row tabs" role="group" aria-label="View">
      <button class="chip" data-tab="families" aria-pressed="true">By family</button>
      <button class="chip" data-tab="sounds" aria-pressed="false">Sounds</button>
      <button class="chip" data-tab="recordings" aria-pressed="false">Recordings</button>
    </div>
    <div class="row" role="group" aria-label="Filter">
      <button class="chip" data-st="all" aria-pressed="true">All</button>
      <button class="chip" data-st="in" aria-pressed="false">In the picker</button>
      <button class="chip" data-st="out" aria-pressed="false">Not in the picker</button>
      <select id="fam" aria-label="Instrument family"></select>
    </div>
  </div>
  <div class="count" id="count"></div>
  <div class="list" id="list"></div>
</div>
<script id="data" type="application/json">__DATA__</script>
<script>
(function(){
var D=JSON.parse(document.getElementById('data').textContent);
var S={tab:'families',st:'all',fam:'',q:''};
function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function lab(id){return id.replace(/([a-z])([A-Z0-9])/g,'$1 $2').replace(/([A-Z])([A-Z][a-z])/g,'$1 $2').toLowerCase();}
function inPicker(s){return s.status==='picker'||s.status==='offered-on-some-pieces';}
var STATUS={'picker':['In the picker',0],'offered-on-some-pieces':['Offered on some pieces',0],'developer-only':['Not in the picker (developer only)',1],'hidden':['Not in the picker',1]};
function stat(s){var t=STATUS[s.status];if(t)return t;return [s.status.indexOf('hidden')===0?'Not in the picker ('+s.status.replace(/^hidden\s*/,'').replace(/[()]/g,'')+')':s.status,1];}
function pill(s){var t=stat(s);return '<span class="pill'+(t[1]?' off':'')+'">'+esc(t[0])+'</span>';}
var soundById={};D.sounds.forEach(function(s){soundById[s.id]=s;});
function soundNames(ids){return ids.map(function(i){return soundById[i]?soundById[i].name:i;});}
function passSt(soundIds){
  if(S.st==='all')return true;
  var any=soundIds.some(function(i){var s=soundById[i];return s&&inPicker(s);});
  return S.st==='in'?any:!any;
}
function hit(txt){return !S.q||txt.toLowerCase().indexOf(S.q.toLowerCase())>=0;}
function notesHtml(ns){
  if(!ns||!ns.length)return '';
  return '<div><h3>Owner verdicts and history</h3>'+ns.map(function(n){return '<p>'+esc(n.text)+' <span class="small">('+esc(n.d.join(', '))+')</span></p>';}).join('')+'</div>';
}
function group(ids){var c={},o=[];ids.forEach(function(i){if(!c[i]){c[i]=0;o.push(i);}c[i]++;});return o.map(function(i){return lab(i)+(c[i]>1?' ×'+c[i]:'');}).join(' + ');}

function families(){
  var names=Object.keys(D.families).sort(function(a,b){
    if(a==='oboe')return -1;if(b==='oboe')return 1;
    if(/no recording/.test(a))return 1;if(/no recording/.test(b))return -1;
    return a<b?-1:1;});
  var out=[];
  names.forEach(function(n){
    if(S.fam&&S.fam!==n)return;
    var f=D.families[n];
    if(!passSt(f.sounds))return;
    var hay=n+' '+f.recordings.join(' ')+' '+f.instruments.map(lab).join(' ')+' '+soundNames(f.sounds).join(' ');
    if(!hit(hay))return;
    var recs=f.recordings.map(function(r){
      var R=D.recordings[r];
      var ins=R.instruments.map(lab).join(', ');
      var arts=R.articulations.length?'<div class="small">Also its softer or shorter takes: '+R.articulations.map(esc).join(', ')+'</div>':'';
      return '<div><strong class="mono">'+esc(r)+'</strong><div class="sub2"><div>Plays as: '+esc(ins)+'</div><div>Heard in: '+esc(soundNames(R.sounds).join(', '))+'</div>'+arts+'</div></div>';
    }).join('');
    var synth=f.synthesized&&f.synthesized.length?'<div><h3>Synthesized, no recording</h3><p>'+f.synthesized.map(function(i){return '<span class="tag">'+esc(lab(i))+'</span>';}).join('')+'</p></div>':'';
    var nr=f.recordings.length;
    var line=nr?(nr+' different recording'+(nr>1?'s':'')+' · '+f.instruments.length+' instrument settings · '+f.sounds.length+' sounds'):(f.instruments.length+' synthesized instruments · '+f.sounds.length+' sounds');
    var call='';
    if(n==='oboe'){call='<div class="callout">The game has '+nr+' different recorded oboes: '+f.recordings.map(function(r){return '<span class="mono">'+esc(r)+'</span>';}).join(', ')+'. Different instrument settings can share one recording, so the list below is by recording first.</div>';}
    out.push('<details class="card"'+(n==='oboe'&&!S.q&&!S.fam?' open':'')+'><summary><div class="head"><span class="name">'+esc(n)+'</span></div><div class="meta">'+esc(line)+'</div></summary><div class="body">'+call+(recs?'<div><h3>Recordings</h3>'+recs+'</div>':'')+synth+notesHtml([].concat.apply([],f.instruments.map(function(i){return (D.instruments[i]||{}).notes||[];})))+'</div></details>');
  });
  return out;
}

function lineupHtml(s){
  if(s.chip)return '<p>Synthesized chip voices; no per-instrument line-up.</p>';
  var ks=Object.keys(s.by).sort(function(a,b){return a-b;});
  if(!ks.length)return '<p class="small">No fixed line-up by number of voices.</p>';
  return '<div class="kv">'+ks.map(function(k){return '<div><strong>'+k+' voice'+(k>1?'s':'')+':</strong> '+esc(group(s.by[k]))+'</div>';}).join('')+'</div>'+(s.pieces?'<p class="small">'+s.pieces+' pieces have their own line-up.</p>':'');
}
function sounds(){
  var out=[];
  D.sounds.forEach(function(s){
    if(S.st==='in'&&!inPicker(s))return;
    if(S.st==='out'&&inPicker(s))return;
    if(S.fam&&!s.instruments.some(function(i){return D.instruments[i]&&D.instruments[i].family===S.fam;}))return;
    var hay=s.name+' '+s.id+' '+s.instruments.map(lab).join(' ');
    if(!hit(hay))return;
    var recs={};s.instruments.forEach(function(i){var m=D.instruments[i]&&D.instruments[i].main;if(m)recs[m]=1;});
    var tun=s.tuning?'<div><h3>Tuning</h3><p>'+esc(s.tuning.id)+', A = '+esc(s.tuning.a)+' Hz</p></div>':'';
    var cr=s.credit?'<div><h3>Credit</h3><p class="small">'+esc(s.credit)+'</p></div>':'';
    var inst=s.instruments.length?'<div><h3>Every instrument it can use</h3><p>'+s.instruments.map(function(i){var m=D.instruments[i]&&D.instruments[i].main;return '<span class="tag">'+esc(lab(i))+(m?' · '+esc(m):'')+'</span>';}).join('')+'</p></div>':'';
    out.push('<details class="card"><summary><div class="head"><span class="name">'+esc(s.name)+'</span>'+pill(s)+'</div><div class="meta">'+(s.chip?'Synthesized':Object.keys(recs).length+' recording'+(Object.keys(recs).length===1?'':'s')+' · '+s.instruments.length+' instrument settings')+'</div></summary><div class="body"><div><h3>Line-up by number of voices</h3>'+lineupHtml(s)+'</div>'+inst+notesHtml(s.notes)+tun+cr+'</div></details>');
  });
  return out;
}

function recordings(){
  var out=[];
  Object.keys(D.recordings).sort().forEach(function(r){
    var R=D.recordings[r];
    if(S.fam&&R.family!==S.fam)return;
    if(!passSt(R.sounds))return;
    var hay=r+' '+R.family+' '+R.instruments.map(lab).join(' ')+' '+soundNames(R.sounds).join(' ');
    if(!hit(hay))return;
    var arts=R.articulations.length?'<div><h3>Softer or shorter takes</h3><p class="mono">'+R.articulations.map(esc).join(', ')+'</p></div>':'';
    out.push('<details class="card"><summary><div class="head"><span class="name mono">'+esc(r)+'</span><span class="pill">'+esc(R.family)+'</span></div><div class="meta">'+R.instruments.length+' instrument settings · '+R.sounds.length+' sounds</div></summary><div class="body"><div><h3>Plays as</h3><p>'+R.instruments.map(function(i){return '<span class="tag">'+esc(lab(i))+'</span>';}).join('')+'</p></div><div><h3>Heard in</h3><p>'+esc(soundNames(R.sounds).join(', '))+'</p></div>'+arts+'</div></details>');
  });
  return out;
}

function render(){
  var items=S.tab==='families'?families():S.tab==='sounds'?sounds():recordings();
  var noun=S.tab==='families'?'families':S.tab==='sounds'?'sounds':'recordings';
  document.getElementById('count').textContent=items.length+' '+noun;
  document.getElementById('list').innerHTML=items.length?items.join(''):'<div class="empty">Nothing matches. Clear the search or the filters.</div>';
}
function setPressed(sel,attr,val){Array.prototype.forEach.call(document.querySelectorAll(sel),function(b){b.setAttribute('aria-pressed',b.getAttribute(attr)===val?'true':'false');});}
document.querySelectorAll('[data-tab]').forEach(function(b){b.onclick=function(){S.tab=b.getAttribute('data-tab');setPressed('[data-tab]','data-tab',S.tab);render();};});
document.querySelectorAll('[data-st]').forEach(function(b){b.onclick=function(){S.st=b.getAttribute('data-st');setPressed('[data-st]','data-st',S.st);render();};});
document.getElementById('q').addEventListener('input',function(e){S.q=e.target.value.trim();render();});
var sel=document.getElementById('fam');
var fn=Object.keys(D.families).sort();
sel.innerHTML='<option value="">All families</option>'+fn.map(function(n){return '<option value="'+esc(n)+'">'+esc(n)+'</option>';}).join('');
sel.onchange=function(){S.fam=sel.value;render();};
var nrec=Object.keys(D.recordings).length;
document.getElementById('sub').textContent=D.sounds.length+' sounds · '+Object.keys(D.instruments).length+' instrument settings · '+nrec+' real recordings. Generated from the game’s source.';
render();
})();
</script>
`;

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const html = buildPage();
  writeFileSync(PAGE_OUT, html);
  console.log(`atlas page: ${(html.length / 1024).toFixed(0)} KB → ${PAGE_OUT}`);
}
