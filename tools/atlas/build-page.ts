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
  const pc = JSON.parse(readFileSync(join(DIR, "pieces.json"), "utf8"));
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
    collections: pc.collections, lineups: pc.lineups, works: pc.works,
    pieces: pc.pieces.map((p: any) => ({
      id: p.id, t: p.title, n: p.name, b: p.bwv, c: p.col, g: p.group, x: p.texture, v: p.voices, k: p.key, m: p.meter,
      r: p.bars, l: p.live ? 1 : 0, s: p.sound, u: p.lineup, p: p.play, ck: p.checked, a: p.art, o: p.orn, li: p.licence,
      ev: p.evidence,
    })),
  };
  try {
    const rv = JSON.parse(readFileSync(join(DIR, "review.json"), "utf8"));
    (slim as any).review = rv;
  } catch { /* review.json missing: the Review tab shows a note */ }
  try {
    (slim as any).mech = JSON.parse(readFileSync(join(DIR, "mechanics.json"), "utf8"));
  } catch { /* mechanics.json missing: the tab shows a note */ }
  try {
    (slim as any).coll = JSON.parse(readFileSync(join(DIR, "collections.json"), "utf8"));
  } catch { /* collections.json missing: the tab shows a note */ }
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
.row[hidden]{display:none}
.empty{color:var(--muted);padding:1.5rem 0;text-align:center}
table.sum{width:100%;border-collapse:collapse;font-size:.82rem}
table.sum th,table.sum td{padding:.3rem .45rem;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
table.sum td.n,table.sum th.n{text-align:right;white-space:nowrap}
.tw{overflow-x:auto;max-width:100%;background:var(--surface);border:1px solid var(--line);border-radius:.6rem;padding:.4rem}
.blank{border:1px dashed var(--line);border-radius:.4rem;min-height:2.2rem;padding:.3rem .5rem;color:var(--muted);font-size:.82rem}
details.fold{border-top:1px solid var(--line);padding-top:.35rem}
details.fold>summary{cursor:pointer;font-size:.85rem}
.tag{display:inline-block;font-size:.78rem;padding:.05rem .45rem;border:1px solid var(--line);border-radius:.4rem;margin:.1rem .15rem .1rem 0}
@media (prefers-reduced-motion:no-preference){details.card{transition:border-color .15s}details.card[open]{border-color:var(--accent)}}
</style>
<div class="wrap">
  <h1>Game Atlas</h1>
  <p class="sub" id="sub"></p>
  <div class="bar">
    <input type="search" id="q" placeholder="Search an instrument, sound, recording or piece (try: oboe, BWV 846)" aria-label="Search">
    <div class="row tabs" role="group" aria-label="View">
      <button class="chip" data-tab="families" aria-pressed="true">By family</button>
      <button class="chip" data-tab="sounds" aria-pressed="false">Sounds</button>
      <button class="chip" data-tab="recordings" aria-pressed="false">Recordings</button>
      <button class="chip" data-tab="pieces" aria-pressed="false">Pieces</button>
      <button class="chip" data-tab="review" aria-pressed="false">Review</button>
      <button class="chip" data-tab="mech" aria-pressed="false">Mechanics and rules</button>
      <button class="chip" data-tab="coll" aria-pressed="false">Collections and modes</button>
    </div>
    <div class="row" id="prow" role="group" aria-label="Piece filter" hidden>
      <button class="chip" data-pst="all" aria-pressed="true">All</button>
      <button class="chip" data-pst="live" aria-pressed="false">In the game</button>
      <button class="chip" data-pst="dev" aria-pressed="false">Developer view only</button>
      <select id="col" aria-label="Collection"></select>
    </div>
    <div class="row" id="mrow" role="group" aria-label="Mechanics filter" hidden>
      <button class="chip" data-mk="all" aria-pressed="true">All</button>
      <button class="chip" data-mk="rules" aria-pressed="false">Rules</button>
      <button class="chip" data-mk="controls" aria-pressed="false">Controls</button>
      <select id="mgrp" aria-label="Control group"></select>
    </div>
    <div class="row" id="crow" role="group" aria-label="Collections filter" hidden>
      <button class="chip" data-ck="all" aria-pressed="true">All</button>
      <button class="chip" data-ck="tabs" aria-pressed="false">Tabs</button>
      <button class="chip" data-ck="collections" aria-pressed="false">Collections</button>
      <button class="chip" data-ck="modes" aria-pressed="false">Modes</button>
    </div>
    <div class="row" id="rrow" role="group" aria-label="Review filter" hidden>
      <button class="chip" data-rk="all" aria-pressed="true">All</button>
      <button class="chip" data-rk="recorded" aria-pressed="false">Recorded</button>
      <button class="chip" data-rk="synthesized" aria-pressed="false">Synthesized</button>
      <button class="chip" data-rk="used" aria-pressed="false">Used by a piece</button>
    </div>
    <div class="row" id="irow" role="group" aria-label="Filter">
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
var S={tab:'families',st:'all',fam:'',q:'',pst:'all',col:'',rk:'all',mk:'all',mg:'',ck:'all',lim:60};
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

var KEYN={C:'C',D:'D',E:'E',F:'F',G:'G',A:'A',B:'B'};
function keyName(k){if(!k)return '';var m=k.charAt(0)===k.charAt(0).toUpperCase()?'major':'minor';var r=k.charAt(0).toUpperCase()+k.slice(1).replace('#','\u266f').replace(/b$/,'\u266d');return r+' '+m;}
function pieces(){
  var out=[];
  D.pieces.forEach(function(p){
    if(S.pst==='live'&&!p.l)return;
    if(S.pst==='dev'&&p.l)return;
    if(S.col&&p.c!==S.col)return;
    var snd=soundById[p.s];
    var hay=p.t+' '+(p.n||'')+' BWV '+p.b+' '+p.g+' '+p.x+' '+keyName(p.k)+' '+(snd?snd.name:p.s)+' '+(D.collections[p.c]?D.collections[p.c].name:'');
    if(!hit(hay))return;
    var li=p.u?D.lineups[p.u]:null;
    var sn=snd?snd.name:lab(p.s);
    var meta='BWV '+esc(p.b)+' \u00b7 '+esc(p.g)+' \u00b7 '+p.v+' voice'+(p.v>1?'s':'')+' \u00b7 '+esc(keyName(p.k))+' \u00b7 '+p.r+' bars';
    var pill2='<span class="pill'+(p.l?'':' off')+'">'+(p.l?'In the game':'Developer view only')+'</span>';
    var det='<div class="kv"><div><strong>Meter:</strong> '+esc(p.m)+'</div><div><strong>Kind:</strong> '+esc(p.x.replace(/-/g,' '))+'</div><div><strong>Collection:</strong> '+esc(D.collections[p.c]?D.collections[p.c].name:p.c)+'</div></div>'
      +'<div><h3>Opens with</h3><p>'+esc(sn)+(snd?' \u00b7 '+pill(snd).replace(/<[^>]+>/g,'')+'':'')+'</p>'+(li?'<p class="small">'+(/\/slots$/.test(p.u)?'Synthesized channels: ':'With '+p.v+' voice'+(p.v>1?'s':'')+' it plays: ')+esc(/\/slots$/.test(p.u)?li.map(lab).join(', '):group(li))+'</p>':(snd?'<p class="small">No fixed line-up is recorded for '+p.v+' voices.</p>':''))+'</div>'
      +'<div><h3>State of the score</h3><p>'+esc(p.p)+'. '+esc(p.ck)+'.</p><p class="small">Ornaments in the score: '+(p.o?p.o:'none')+'. Articulation: '+esc(p.a)+'. Licence: '+esc(p.li||'unknown')+'.</p></div>'
      +(p.ev&&p.ev.length?'<p class="small">Records: '+esc(p.ev.join(', '))+'</p>':'');
    out.push('<details class="card"><summary><div class="head"><span class="name">'+esc(p.t)+(p.n?' \u2014 \u201c'+esc(p.n)+'\u201d':'')+'</span>'+pill2+'</div><div class="meta">'+meta+'</div></summary><div class="body">'+det+'</div></details>');
  });
  return out;
}
var SEATN={lead:'lead',inner:'inner',bass:'bass'};
function pname(id){return (D.review&&D.review.pieceNames&&D.review.pieceNames[id])||id;}
function plist(ids){
  if(!ids||!ids.length)return '<p class="small">None.</p>';
  return '<details class="fold"><summary>'+ids.length+' piece'+(ids.length>1?'s':'')+' (show list)</summary><p class="small">'+ids.map(function(i){return esc(pname(i));}).join(' \u00b7 ')+'</p></details>';
}
function reviewList(){
  var R=D.review;if(!R)return ['<div class="empty">The review data is missing. Run npm run atlas.</div>'];
  var rows=R.rows.filter(function(r){
    if(S.rk==='recorded'&&r.kind!=='recorded')return false;
    if(S.rk==='synthesized'&&r.kind!=='synthesized')return false;
    if(S.rk==='used'&&!r.prominence.pieces)return false;
    return hit(r.id+' '+r.name+' '+r.family+' '+(r.provenance.source||'')+' '+r.provenance.licence);
  });
  var w=R.about.seatWeight;
  var out=[];
  out.push('<p class="small">One row per sound source: a recording (a folder of real notes) or a synthesized voice. Prominence counts every piece whose default line-up uses it, weighted by seat: lead '+w.lead+', bass '+w.bass+', inner '+w.inner+'. '+esc(R.about.voice)+' Justification and quality columns are left blank for the reviewer.</p>');
  var t='<div class="tw"><table class="sum"><thead><tr><th>#</th><th>Source</th><th>Kind</th><th class="n">Pieces</th><th class="n">Weight</th><th class="n">Own voice</th><th>Licence</th></tr></thead><tbody>';
  rows.forEach(function(r,i){t+='<tr><td class="n">'+(i+1)+'</td><td>'+esc(r.name)+'</td><td>'+(r.kind==='recorded'?'recorded':'synth')+'</td><td class="n">'+r.prominence.pieces+'</td><td class="n">'+r.prominence.weight+'</td><td class="n">'+r.ownVoiceIn.length+'</td><td>'+esc(r.provenance.licence)+'</td></tr>';});
  out.push(t+'</tbody></table></div>');
  rows.forEach(function(r){
    var sp=r.specs,pv=r.provenance,pr=r.prominence;
    var spec;
    if(r.kind==='recorded'){
      spec=[['Sampled pitches',sp.sampledPitches+(sp.range?' ('+sp.range+')':'')],['Velocity layers',sp.velocityLayers],['Round robins',sp.roundRobins||'none'],['Files',sp.files],['Longest sample',sp.longestSampleSeconds+' s'],['On disk',sp.onDisk+(sp.onDiskAllFormats?' (all formats '+sp.onDiskAllFormats+')':'')],['File format',sp.fileFormat],['In the game',sp.inGame||'\u2014']];
    }else{
      spec=[['Method',sp.method],['Level',sp.level]];
    }
    var specH='<div class="kv">'+spec.map(function(x){return '<div><strong>'+esc(x[0])+':</strong> '+esc(x[1])+'</div>';}).join('')+'</div>';
    var snd=r.sounds.length?r.sounds.map(function(s){return '<div>'+esc(s.name)+' <span class="small">\u00b7 '+esc(s.seats.join(', '))+'</span></div>';}).join(''):'<p class="small">No sound uses it.</p>';
    var why=r.reasons&&r.reasons.length?'<div><h3>Reasons on record</h3>'+r.reasons.map(function(x){return '<p class="small">'+esc(x.what)+' ('+esc([].concat(x.d||[]).join(', '))+')</p>';}).join('')+'</div>':'';
    out.push('<details class="card"><summary><div class="head"><span class="name">'+esc(r.name)+'</span><span class="pill'+(pr.pieces?'':' off')+'">'+(pr.pieces?pr.pieces+' pieces':'unused by default')+'</span></div><div class="meta">'+(r.kind==='recorded'?'Recording':'Synthesized')+' \u00b7 '+esc(r.family||'')+' \u00b7 weight '+pr.weight+' (lead '+pr.lead+', inner '+pr.inner+', bass '+pr.bass+')</div></summary><div class="body">'
      +'<div><h3>Provenance</h3><div class="kv"><div>'+esc(pv.source)+'</div><div><strong>Licence:</strong> '+esc(pv.licence)+'</div><div><strong>Where:</strong> <span class="mono">'+esc(pv.where||pv.code||'')+'</span></div>'+(pv.where&&pv.code?'<div class="small">Code: '+esc(pv.code)+'</div>':'')+'</div></div>'
      +'<div><h3>Tech specs</h3>'+specH+'</div>'
      +'<div><h3>Used by these sounds, and in which seat</h3>'+snd+'</div>'
      +'<div><h3>Plays by default in</h3>'+plist(r.defaultIn)+'</div>'
      +'<div><h3>Is the player\u2019s own voice by default in</h3>'+plist(r.ownVoiceIn)+'</div>'
      +why
      +'<div><h3>Justification</h3><div class="blank">'+esc(r.justification||'')+'</div></div>'
      +'<div><h3>Quality / merits improvement</h3><div class="blank">'+esc(r.improvement||'')+'</div></div>'
      +'</div></details>');
  });
  return out;
}
function mechList(){
  var M=D.mech;if(!M)return ['<div class="empty">The mechanics data is missing. Run npm run atlas.</div>'];
  var out=[];
  if(S.mk!=='controls'&&!S.mg){
    var rs=M.rules.filter(function(r){return hit(r.title+' '+r.text);});
    if(rs.length)out.push('<p class="small">Standing rules the owner set. Each lists the automated test that guards it; a rule with none is held by review alone.</p>');
    rs.forEach(function(r){
      var t=r.tests.length?r.tests.map(function(x){return '<div class="mono">'+esc(x.file)+(x.ok?'':' (not found: check the test)')+'</div>';}).join(''):'<p class="small">'+(r.tool?'No automated test. Checked by a script before each release: <span class="mono">'+esc(r.tool)+'</span>.':'No automated test. Held by review.')+'</p>';
      out.push('<details class="card"><summary><div class="head"><span class="name">'+esc(r.title)+'</span><span class="pill'+(r.tests.length?'':' off')+'">'+(r.tests.length?r.tests.length+' test'+(r.tests.length>1?'s':''):'no test')+'</span></div><div class="meta">Rule</div></summary><div class="body"><p>'+esc(r.text)+'</p><div><h3>Guarded by</h3>'+t+'</div>'+(r.d.length?'<div><h3>Decisions</h3><div class="small">'+esc(r.d.join(', '))+'</div></div>':'')+'</div></details>');
    });
  }
  if(S.mk!=='rules'){
    var cs=M.mechanics.filter(function(m){return(!S.mg||m.group===S.mg)&&hit(m.label+' '+m.text+' '+m.group+' '+m.key);});
    if(cs.length)out.push('<p class="small">One card per control in the developer lab. Each shows what it changes, the game\u2019s value, the earlier game\u2019s value, its range and where it lives in the code.</p>');
    cs.forEach(function(m){
      var rng=m.kind==='number'?m.min+' to '+m.max+(m.unit?' '+m.unit:'')+' in steps of '+m.step:m.kind==='bool'?'on or off':(m.options||[]).map(function(o){return o.label;}).join(' / ');
      out.push('<details class="card"><summary><div class="head"><span class="name">'+esc(m.label)+'</span><span class="pill">'+esc(m.default+(m.unit?' '+m.unit:''))+'</span></div><div class="meta">'+esc(m.group.toLowerCase())+(m.groupText?' \u00b7 '+esc(m.groupText):'')+'</div></summary><div class="body"><p>'+esc(m.text)+'</p><div class="kv"><div><strong>Game\u2019s value:</strong> '+esc(m.default)+'</div><div><strong>Earlier game\u2019s value:</strong> '+esc(m.classic)+'</div><div><strong>Range:</strong> '+esc(rng)+'</div><div><strong>In the code:</strong> <span class="mono">'+esc(m.file)+':'+m.line+'</span></div>'+(m.onPage?'<div>Also offered in the game\u2019s own settings.</div>':'')+'</div>'+(m.d.length?'<div><h3>Decisions</h3><div class="small">'+esc(m.d.join(', '))+'</div></div>':'')+'</div></details>');
    });
  }
  return out.length?out:[];
}
function collList(){
  var C=D.coll;if(!C)return ['<div class="empty">The collections data is missing. Run npm run atlas.</div>'];
  var out=[];
  if(S.ck==='all'||S.ck==='tabs'){
    var ts=C.tabs.filter(function(t){return hit(t.name+' '+t.text+' '+t.access);});
    if(ts.length)out.push('<p class="small">The tabs across the top of the game\u2019s piece screen. \u201cEveryone\u201d means any player sees the tab; \u201cPassphrase\u201d means only after the secret word.</p>');
    ts.forEach(function(t){
      out.push('<details class="card"><summary><div class="head"><span class="name">'+esc(t.name)+'</span><span class="pill'+(t.access==='everyone'?'':' off')+'">'+(t.access==='everyone'?'everyone':'passphrase')+'</span></div><div class="meta">'+t.pieces+' pieces'+(t.playable<t.pieces?' \u00b7 '+t.playable+' playable':'')+'</div></summary><div class="body"><p>'+esc(t.text)+'</p><div><h3>Contains</h3><div class="small">'+t.groups.map(function(g){return esc(g.name)+' ('+g.count+')';}).join(' \u00b7 ')+'</div></div><div><h3>For example</h3><div class="small">'+t.sample.map(esc).join(' \u00b7 ')+'</div></div></div></details>');
    });
  }
  if(S.ck==='all'||S.ck==='collections'){
    var cs=C.collections.filter(function(c){return hit(c.name+' '+c.tab);});
    if(cs.length)out.push('<p class="small">The collections the catalogue groups works into, and the tab each is shown in.</p>');
    cs.forEach(function(c){
      out.push('<details class="card"><summary><div class="head"><span class="name">'+esc(c.name)+'</span><span class="pill'+(c.access==='everyone'?'':' off')+'">'+c.count+' pieces</span></div><div class="meta">Shown in '+esc(c.tab||'no tab')+' \u00b7 '+(c.access==='everyone'?'everyone':'passphrase')+'</div></summary><div class="body"><div class="kv"><div><strong>Playable now:</strong> '+c.playable+' of '+c.count+'</div>'+(c.hiddenPreludes?'<div><strong>Preludes:</strong> '+c.hiddenPreludes+' of these are the preludes, shown in the developer view only</div>':'')+'</div></div></details>');
    });
  }
  if(S.ck==='all'||S.ck==='modes'){
    var ms=C.modes.filter(function(m){return hit(m.name+' '+m.text+' '+m.platform);});
    if(ms.length)out.push('<p class="small">The ways of playing the game offers: one family for a phone, one for a computer.</p>');
    ms.forEach(function(m){
      out.push('<details class="card"><summary><div class="head"><span class="name">'+esc(m.name)+'</span><span class="pill">'+esc(m.platform)+'</span></div><div class="meta">'+esc(m.short.toLowerCase())+'</div></summary><div class="body"><p>'+esc(m.text)+'</p><ul>'+m.how.map(function(h){return '<li>'+esc(h)+'</li>';}).join('')+'</ul></div></details>');
    });
    var tr=C.tiers.filter(function(t){return hit('tier difficulty '+t.id+' '+t.opens);});
    if(tr.length)out.push('<details class="card"><summary><div class="head"><span class="name">Difficulty groups in Book I</span><span class="pill">'+tr.length+' groups</span></div><div class="meta">How Book I\u2019s fugues are sorted</div></summary><div class="body"><p class="small">In the code a group opens as shown, unless the passphrase has unlocked everything.</p><div class="kv">'+tr.map(function(t){return '<div><strong>'+esc(t.id.toLowerCase())+':</strong> '+t.fugues+' fugue'+(t.fugues===1?'':'s')+', '+esc(t.opens)+'</div>';}).join('')+'</div></div></details>');
    if(hit('how to play rules levels basics intermediate advanced'))out.push('<details class="card"><summary><div class="head"><span class="name">How-to-play levels</span><span class="pill">3 levels</span></div><div class="meta">Basics, intermediate, advanced</div></summary><div class="body"><p class="small">The help screen gives each mode\u2019s rules in three levels. Number of lines at each level:</p><div class="kv">'+C.levels.map(function(l){return '<div><strong>'+esc(l.text)+':</strong> basics '+l.basics+', intermediate '+l.intermediate+', advanced '+l.advanced+'</div>';}).join('')+'</div></div></details>');
  }
  return out;
}
function render(){
  var P=S.tab==='pieces',RV=S.tab==='review',MC=S.tab==='mech',CL=S.tab==='coll';
  document.getElementById('rrow').hidden=!RV;document.getElementById('mrow').hidden=!MC;document.getElementById('crow').hidden=!CL;
  document.getElementById('prow').hidden=!P;document.getElementById('irow').hidden=P||RV||MC||CL;
  var items=S.tab==='families'?families():S.tab==='sounds'?sounds():P?pieces():RV?reviewList():MC?mechList():CL?collList():recordings();
  var noun=CL?'cards (tabs, collections, then modes)':S.tab==='families'?'families':S.tab==='sounds'?'sounds':P?'pieces':RV?'instruments (summary table, then a card each)':MC?'cards (rules, then controls)':'recordings';
  var shown=P?items.slice(0,S.lim):items;
  document.getElementById('count').textContent=(RV?Math.max(0,items.length-2):MC||CL?items.filter(function(x){return x.indexOf('<details')===0;}).length:items.length)+' '+noun+(P&&items.length>shown.length?' (showing '+shown.length+')':'');
  var more=P&&items.length>shown.length?'<button class="chip" id="more">Show '+Math.min(60,items.length-shown.length)+' more</button>':'';
  var intro=P&&!S.q&&S.pst==='all'&&!S.col?'<p class="small">'+D.works.total+' works were considered from Bach\u2019s catalogue: '+D.works.coverage.whole+' are in the game whole, '+D.works.coverage.part+' in part, '+D.works.coverage.underway+' are underway and '+D.works.coverage.none+' are not in the game.</p>':'';
  document.getElementById('list').innerHTML=items.length?intro+shown.join('')+more:'<div class="empty">Nothing matches. Clear the search or the filters.</div>';
  var mb=document.getElementById('more');if(mb)mb.onclick=function(){S.lim+=60;render();};
}
function setPressed(sel,attr,val){Array.prototype.forEach.call(document.querySelectorAll(sel),function(b){b.setAttribute('aria-pressed',b.getAttribute(attr)===val?'true':'false');});}
document.querySelectorAll('[data-pst]').forEach(function(b){b.onclick=function(){S.pst=b.getAttribute('data-pst');S.lim=60;setPressed('[data-pst]','data-pst',S.pst);render();};});
document.querySelectorAll('[data-rk]').forEach(function(b){b.onclick=function(){S.rk=b.getAttribute('data-rk');setPressed('[data-rk]','data-rk',S.rk);render();};});
document.querySelectorAll('[data-ck]').forEach(function(b){b.onclick=function(){S.ck=b.getAttribute('data-ck');setPressed('[data-ck]','data-ck',S.ck);render();};});
document.querySelectorAll('[data-mk]').forEach(function(b){b.onclick=function(){S.mk=b.getAttribute('data-mk');setPressed('[data-mk]','data-mk',S.mk);render();};});
document.querySelectorAll('[data-tab]').forEach(function(b){b.onclick=function(){S.tab=b.getAttribute('data-tab');S.lim=60;setPressed('[data-tab]','data-tab',S.tab);render();};});
document.querySelectorAll('[data-st]').forEach(function(b){b.onclick=function(){S.st=b.getAttribute('data-st');setPressed('[data-st]','data-st',S.st);render();};});
document.getElementById('q').addEventListener('input',function(e){S.q=e.target.value.trim();S.lim=60;render();});
var csel=document.getElementById('col');
csel.innerHTML='<option value="">All collections</option>'+Object.keys(D.collections).map(function(k){return '<option value="'+esc(k)+'">'+esc(D.collections[k].name)+' ('+D.collections[k].count+')</option>';}).join('');
csel.onchange=function(){S.col=csel.value;S.lim=60;render();};
var msel=document.getElementById('mgrp');
if(D.mech){msel.innerHTML='<option value="">All control groups</option>'+D.mech.groups.map(function(g){return '<option value="'+esc(g.group)+'">'+esc(g.group.toLowerCase())+'</option>';}).join('');}
msel.onchange=function(){S.mg=msel.value;render();};
var sel=document.getElementById('fam');
var fn=Object.keys(D.families).sort();
sel.innerHTML='<option value="">All families</option>'+fn.map(function(n){return '<option value="'+esc(n)+'">'+esc(n)+'</option>';}).join('');
sel.onchange=function(){S.fam=sel.value;render();};
var nrec=Object.keys(D.recordings).length;
document.getElementById('sub').textContent=D.sounds.length+' sounds · '+Object.keys(D.instruments).length+' instrument settings · '+nrec+' real recordings · '+D.pieces.length+' pieces. Generated from the game’s source.';
render();
})();
</script>
`;

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const html = buildPage();
  writeFileSync(PAGE_OUT, html);
  console.log(`atlas page: ${(html.length / 1024).toFixed(0)} KB → ${PAGE_OUT}`);
}
