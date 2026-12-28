// every piece, listened through and played by nobody (all band), on a fake instrument: does it start, end, and strike every note?
import { PIECES, TUTORIAL_PIECES, MORE_BACH, CHORALES, loadExtras } from "../../src/touch/fugue.ts";
import { ProtoGame } from "../../src/bench/proto-game.ts";
import { protoById } from "../../src/bench/protos.ts";
import { tempoOf } from "../../src/touch/tempi.ts";
import { writeFileSync } from "node:fs";
const [,,out,shard,of]=process.argv; await loadExtras();
const list=[...PIECES,...TUTORIAL_PIECES,...MORE_BACH,...CHORALES].filter((_,i)=>i%+of===+shard); const res:any[]=[];
for(const f of list){ const r:any={id:f.id}; const c={t:0}; let n=0; const got:Record<string,number>={};
 const voice={stop(){},bend(){},glide(){},muffle(){},dyn(){}};
 const base:any={ctx:{get currentTime(){return c.t}},heard:()=>c.t,note:(m:number,at:number)=>{n++;got[m]=(got[m]??0)+1;if(!Number.isFinite(at)||!Number.isFinite(m))r.nan=true;return voice},voiceNote:(m:number,at:number)=>{n++;got[m]=(got[m]??0)+1;if(!Number.isFinite(at)||!Number.isFinite(m))r.nan=true;return voice},groove:()=>false};
 const chip=new Proxy(base,{get:(o,k)=>k in o?o[k]:()=>undefined});
 try{ const bpm=tempoOf(f.id); const g=new ProtoGame(f,[f.defaultVoice??0],0,protoById("ladder"),{bpm,legato:false,fail:false,allBand:true} as any,chip as any);
  const want=f.length/f.tpq*60/bpm; let fin=false; const t0=Date.now();
  for(;c.t<want*3+60;c.t+=0.05){ if(g.step()){fin=true;break;} if(Date.now()-t0>20000){r.slow=true;break;} }
  r.end=fin; r.t=+c.t.toFixed(1); r.want=+want.toFixed(1); r.struck=n; r.written=f.voices.flat().length+(f.bandVoices??[]).reduce((a,b)=>a+b.notes.length,0);
  const need=new Set(f.voices.flat().map(x=>x[2])); r.missing=[...need].filter(m=>!got[m]).length;
 }catch(e:any){r.err=String(e.stack).split("\n").slice(0,3).join(" | ")} res.push(r);}
writeFileSync(out,JSON.stringify(res));
