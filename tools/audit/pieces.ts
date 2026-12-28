import { PIECES, TUTORIAL_PIECES, MORE_BACH, CHORALES, loadExtras, inBar } from "../../src/touch/fugue.ts";
import { TEMPO, MORE_TEMPO, PRELUDE_TEMPO, tempoOf } from "../../src/touch/tempi.ts";
import { PIECE_SOUND, ownSoundFor } from "../../src/touch/piece-sound.ts";
import { playReading } from "../../src/touch/readings.ts";
import { writeFileSync } from "node:fs";
await loadExtras();
const out:any[]=[];
for (const f of [...PIECES,...TUTORIAL_PIECES,...MORE_BACH,...CHORALES]) {
  const w:string[]=[]; const col=f.collection??(f.book? f.kind:"other");
  const all=f.voices.flat();
  if(f.voices.length!==f.voiceNames.length) w.push(`names ${f.voiceNames.length} for ${f.voices.length} voices`);
  f.voices.forEach((v,i)=>{ if(!v.length) w.push(`voice ${i} empty`);
    let ov=0,maxov=0,un=0,dup=0,bad=0,ch=0; for(let k=0;k<v.length;k++){const n=v[k]; if(!(n[1]>0)||n[0]<0||!Number.isInteger(n[2])||n[2]<21||n[2]>108) bad++; if(k){const p=v[k-1]; if(n[0]<p[0])un++; else if(n[0]===p[0]) {ch++; if(n[2]===p[2])dup++;} else if(p[0]+p[1]>n[0]+1){ov++;maxov=Math.max(maxov,(p[0]+p[1]-n[0])/f.tpq);}}}
    if(bad)w.push(`v${i} bad notes ${bad}`); if(un)w.push(`v${i} unsorted ${un}`); if(dup)w.push(`v${i} duplicate ${dup}`); if(ch)w.push(`v${i} chords-in-line ${ch}`); if(ov)w.push(`v${i} overlaps ${ov} (max ${maxov.toFixed(2)}q)`);});
  const end=Math.max(...all.map(n=>n[0]+n[1]));
  if(end>f.length+1) w.push(`notes past end ${((end-f.length)/f.tpq).toFixed(2)}q`);
  if(f.length-end>f.barTicks) w.push(`silent end ${((f.length-end)/f.barTicks).toFixed(1)} bars`);
  // whole-texture silence longer than a bar
  const all2=[...all,...(f.bandVoices??[]).flatMap(b=>b.notes)].sort((a,b)=>a[0]-b[0]); let e=0,gap=0,ga=0; for(const n of all2){if(n[0]-e>gap){gap=n[0]-e;ga=e;} e=Math.max(e,n[0]+n[1]);}
  if(gap>=f.barTicks) w.push(`silence ${(gap/f.barTicks).toFixed(1)} bars at bar ${f.bars.filter(b=>b.on<=ga).at(-1)?.n}`);
  let br=0,nb=0; for(let k=1;k<f.bars.length;k++){ if(f.bars[k].on<=f.bars[k-1].on) nb++; else if(!f.meters&&f.bars[k].on-f.bars[k-1].on!==f.barTicks) br++; }
  if(nb) w.push(`bars out of order ${nb}`); if(br) w.push(`irregular bars ${br}`);
  if(f.bars.some((b,k)=>k&&b.n<=f.bars[k-1].n)) w.push("bar numbers repeat or fall");
  const s=f.sections; if(!s.length) w.push("no sections"); else { if(s[0].from>0) w.push("sections start late"); if(Math.abs(s.at(-1)!.to-f.length)>f.barTicks) w.push("sections end early"); for(let k=1;k<s.length;k++) if(s[k].from!==s[k-1].to) w.push(`section gap at ${s[k].name}`);}
  const sp=new Set(Object.keys(f.spell)); const miss=new Set(all.map(n=>n[2]).filter(m=>!sp.has(String(m)))); if(miss.size) w.push(`unspelled pitches ${miss.size}`);
  for(const e2 of f.entries){ if(e2.voice>=f.voices.length||e2.end>f.length+1) {w.push("entry outside piece");break;} }
  if(!(tempoOf(f.id)>20&&tempoOf(f.id)<400)) w.push(`tempo ${tempoOf(f.id)}`);
  const ownTempo=!!(TEMPO[f.id]||MORE_TEMPO[f.id]||PRELUDE_TEMPO[f.id]);
  try{ playReading(f.id);}catch(x:any){w.push("reading fails "+x.message)}
  if(f.collection&&!f.credit) w.push("no credit"); if(f.collection&&!f.source) w.push("no source"); if(!f.title) w.push("no title"); if(f.collection&&!f.bwv) w.push("no bwv");
  const lic=/CC0|PUBLIC DOMAIN|\bPD\b|CC BY-SA|CC BY-NC|CC BY|KERN|HUMDRUM/i.exec(f.credit??"")?.[0]??null;
  const pl=f.playable??f.voices.map((_,i)=>i);
  // player's line load: median & 95pct notes/s, max leap
  const tps=f.tpq*tempoOf(f.id)/60;
  const lines=pl.map(i=>{const v=f.voices[i]; const secs=(v.at(-1)?.[0]??0)/tps||1; const g:number[]=[];let big=0;for(let k=1;k<v.length;k++){g.push((v[k][0]-v[k-1][0])/tps); if(Math.abs(v[k][2]-v[k-1][2])>16)big++;} g.sort((a,b)=>a-b); let rest=0;for(let k=1;k<v.length;k++)rest=Math.max(rest,(v[k][0]-v[k-1][0]-v[k-1][1])/tps); const first=(v[0]?.[0]??0)/tps; return {v:i,n:v.length,first:+first.toFixed(1),p5:+(g[Math.floor(g.length*.05)]??9).toFixed(3),big,rest:+rest.toFixed(1)}});
  out.push({id:f.id,col,title:f.title,bwv:f.bwv,voices:f.voices.length,band:(f.bandVoices??[]).length,bandNotes:(f.bandVoices??[]).reduce((a,b)=>a+b.notes.length,0),notes:all.length,secs:+(f.length/tps).toFixed(0),orn:(f.ornaments??[]).length,credit:f.credit,lic,prov:/PROVISIONAL/i.test(f.credit??""),recon:!!f.reconstruction,ownTempo,sound:PIECE_SOUND[f.id]??null,playSound:ownSoundFor(f.id)??null,def:f.defaultVoice??0,playable:pl,lines,repeats:(f.repeats??[]).length,entries:f.entries.length,w});
}
writeFileSync(process.argv[2],JSON.stringify(out,null,0));
const cnt:any={}; for(const o of out) for(const x of o.w){const k=x.replace(/v\d+ |voice \d+/,"").replace(/[\d.]+.*/,"").trim(); (cnt[k]??={})[o.col]=((cnt[k]??={})[o.col]??0)+1;}
console.log(out.length); console.log(JSON.stringify(cnt,null,1));
