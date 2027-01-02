const { chromium } = require('playwright'); const fs=require('fs');
const [,,port,out,shard,of]=process.argv; fs.mkdirSync(out,{recursive:true});
const PC={1:'bwv1007-1',2:'wtc1f10',3:'wtc1f21',4:'wtc1f01',5:'wtc1f22'};
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const p=await(await b.newContext({viewport:{width:932,height:430},hasTouch:true,isMobile:true})).newPage();
p.on('pageerror',e=>console.error('pageerror',e.message)); await p.goto(`http://localhost:${port}/bench.html`,{waitUntil:'commit'}); await p.waitForTimeout(2500);
const ids=await p.evaluate(async()=>{const s=await import('/src/touch/sound.ts');return s.PRESETS.map(x=>x.id)});
if(shard==='0') console.log(ids.join(' '));
const jobs=[];for(const s of ids)for(const c of [1,2,3,4,5])jobs.push([s,c,PC[c]]);
const meta=[];
for(let i=+shard;i<jobs.length;i+=+of){const [s,c,pc]=jobs[i];try{
 const r=await p.evaluate(async([sound,piece])=>{const SR=44100;const {fugueById,loadExtras}=await import('/src/touch/fugue.ts');await loadExtras();const cm=await import('/src/touch/chip.ts');const snd=await import('/src/touch/sound.ts');const trio=await import('/src/touch/trio.ts');
  const f=fugueById(piece);snd.setPreset(sound);snd.setBacking(false);const tl=sound==='oboeTrio'?trio.trioLayout(f):null;snd.setPieceLayout(tl?{preset:sound,count:tl.count,slots:tl.slots}:snd.pieceLineUp(sound,f));
  const n=f.voices.length;const ms=f.voices.map(v=>{const a=v.map(x=>x[2]).sort((x,y)=>x-y);return [.05,.5,.95].map(q=>a[Math.floor(q*(a.length-1))])});
  const dur=n*3*1.3+1.5;const Real=window.AudioContext;let ac=null;window.AudioContext=function(){ac=new OfflineAudioContext(2,Math.ceil(SR*dur),SR);return ac};const ch=new cm.Chip();window.AudioContext=Real;ch.lag=0;
  await ch.prepare(f.voices.flat().map(n=>n[2]),f.voices[0].map(n=>n[2]),cm.openingOf(f));ch.pieceLevel?.(f);
  ms.forEach((m,v)=>m.forEach((x,k)=>ch.note(x,.4+(v*3+k)*1.3,.7,cm.voicing(v,n),{})));
  const buf=await ac.startRendering();const L=buf.getChannelData(0),R=buf.getChannelData(1);const pcm=new Int16Array(L.length);for(let i=0;i<L.length;i++)pcm[i]=Math.max(-1,Math.min(1,(L[i]+R[i])/2))*32767;
  let s='';const u=new Uint8Array(pcm.buffer);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));
  return{b:btoa(s),ms,patch:ms.map((_,v)=>snd.patchIdFor(v,n))}},[s,pc]);
 fs.writeFileSync(`${out}/${s}-${c}.raw`,Buffer.from(r.b,'base64'));meta.push({sound:s,count:c,piece:pc,ms:r.ms,patch:r.patch});}catch(e){meta.push({sound:s,count:c,err:e.message.slice(0,200)})}}
fs.writeFileSync(`${out}/meta${shard}.json`,JSON.stringify(meta));await b.close()})();
