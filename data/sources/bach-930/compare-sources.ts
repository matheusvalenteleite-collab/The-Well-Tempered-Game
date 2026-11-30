import { readMusicXml } from "../../../tools/touch/musicxml.ts";
const A=readMusicXml(process.argv[2]), B=readMusicXml(process.argv[3]);
const bl=5760;
const amap=(b:number)=>b<=16?b:(b>=33&&b<=58?b-16:0);
const nm=(u:number)=>u/240;
const aN=A.parts[0].notes.map(n=>({bar:amap(Math.floor(n[0]/bl)+1),pos:n[0]%bl,pitch:n[2],dur:n[1],lay:n[3]+":"+n[4]})).filter(n=>n.bar);
const bN=B.parts.flatMap((p,pi)=>p.notes.map(n=>({bar:Math.floor(n[0]/bl)+1,pos:n[0]%bl,pitch:n[2],dur:n[1],lay:"P"+(pi+1)})));
const k=(n:any)=>n.bar+"@"+n.pos+" "+n.pitch;
const real=aN.filter(n=>n.dur>240), short=aN.filter(n=>n.dur<=240);
console.log("A once-through notes",aN.length,"of which 32nd-length (realised ornaments)",short.length,"; B notes",bN.length);
// bag compare of real A vs B
const bag=(l:any[])=>{const m=new Map<string,any[]>();l.forEach(n=>(m.get(k(n))??m.set(k(n),[]).get(k(n))!).push(n));return m};
const ba=bag(real), bb=bag(bN);
let agree=0;const aOnly:any[]=[],bOnly:any[]=[];
for(const [x,v] of ba){const w=bb.get(x)?.length??0;agree+=Math.min(v.length,w);for(let i=w;i<v.length;i++)aOnly.push(v[i])}
for(const [x,v] of bb){const w=ba.get(x)?.length??0;for(let i=w;i<v.length;i++)bOnly.push(v[i])}
console.log("agree (onset+pitch, A long notes)",agree,"A-only",aOnly.length,"B-only",bOnly.length);
const f=(n:any)=>`${n.bar}.${nm(n.pos)}(${nm(n.dur)})${n.pitch}[${n.lay}]`;
console.log("A-only:",aOnly.sort((x,y)=>x.bar*1e5+x.pos-(y.bar*1e5+y.pos)).map(f).join("  "));
console.log("B-only:",bOnly.sort((x,y)=>x.bar*1e5+x.pos-(y.bar*1e5+y.pos)).map(f).join("  "));
// durations for agreeing onsets
let durdiff:string[]=[];
for(const [x,v] of ba){const w=bb.get(x);if(w){ if(v[0].dur!==w[0].dur) durdiff.push(`${f(v[0])} vs ${nm(w[0].dur)}`)}}
console.log("agreeing onsets with different length (A vs B):",durdiff.length);
console.log(durdiff.slice(0,60).join("; "));
