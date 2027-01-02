const { chromium } = require('playwright'); const fs=require('fs');const [,,port,shard,of]=process.argv;
const PC=[['wtc1f01',4],['wtc1f02',3],['wtc1f22',5]];
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});let ids;
{const p=await b.newPage();await p.goto(`http://localhost:${port}/bench.html`,{waitUntil:'commit'});await p.waitForTimeout(2500);ids=await p.evaluate(async()=>(await import('/src/touch/sound.ts')).PRESETS.map(x=>x.id));await p.close()}
const meta=[];
for(let i=+shard;i<ids.length;i+=+of){const c=await b.newContext({viewport:{width:932,height:430},hasTouch:true,isMobile:true});const p=await c.newPage();let w={};p.on('response',r=>{const u=r.url();if(/samples\//.test(u)&&r.ok())r.body().then(x=>w[u]=x.length).catch(()=>{})});
 await p.goto(`http://localhost:${port}/bench.html`,{waitUntil:'commit'});await p.waitForTimeout(1500);w={};
 for(const [pc,n] of PC){try{const r=await p.evaluate(async([sound,piece])=>{const SR=32000,LEN=15;const {fugueById}=await import('/src/touch/fugue.ts');const cm=await import('/src/touch/chip.ts');const snd=await import('/src/touch/sound.ts');const trio=await import('/src/touch/trio.ts');
  for(let k=0;k<40&&!fugueById(piece);k++)await new Promise(r=>setTimeout(r,500));const f=fugueById(piece);snd.setPreset(sound);snd.setBacking(false);const tl=sound==='oboeTrio'?trio.trioLayout(f):null;snd.setPieceLayout(tl?{preset:sound,count:tl.count,slots:tl.slots}:snd.pieceLineUp(sound,f));
  const n=f.voices.length,spq=60/ (f.tempo||f.bpm||72),q=f.tpq;let from=Math.max(...f.voices.map(v=>v[0][0]))+4*q;const out=[],notes=[];
  for(let v=0;v<n;v++){const Real=window.AudioContext;let ac;window.AudioContext=function(){ac=new OfflineAudioContext(2,SR*LEN,SR);return ac};const ch=new cm.Chip();window.AudioContext=Real;ch.lag=0;await ch.prepare(f.voices.flat().map(n=>n[2]),f.voices[0].map(n=>n[2]),cm.openingOf(f));ch.pieceLevel?.(f);
   const ns=f.voices[v].map(x=>[(x[0]-from)/q*spq+.4,Math.max(.09,x[1]/q*spq*.95),x[2]]).filter(x=>x[0]>=.4&&x[0]+x[1]<LEN-.5);ns.forEach(([t,d,m])=>ch.note(m,t,d,cm.voicing(v,n),{}));notes.push(ns);
   const buf=await ac.startRendering();const L=buf.getChannelData(0),R=buf.getChannelData(1);const a=new Float32Array(L.length);for(let i=0;i<L.length;i++)a[i]=(L[i]+R[i])/2;let s='';const u=new Uint8Array(a.buffer);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));out.push(btoa(s))}
  return{out,notes,patch:notes.map((_,v)=>snd.patchIdFor(v,n))}},[ids[i],pc]);r.out.forEach((x,v)=>fs.writeFileSync(`mix/${ids[i]}-${n}-${v}.f32`,Buffer.from(x,'base64')));
 await p.waitForTimeout(100);meta.push({s:ids[i],n,notes:r.notes,patch:r.patch,kb:Math.round(Object.values(w).reduce((a,b)=>a+b,0)/1e3),files:Object.keys(w).length})}catch(e){meta.push({s:ids[i],n,err:e.message.slice(0,160)})}}
 await c.close()}
fs.writeFileSync(`mix/meta${shard}.json`,JSON.stringify(meta));await b.close()})();
