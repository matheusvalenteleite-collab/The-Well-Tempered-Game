import { PIECES, TUTORIAL_PIECES, MORE_BACH, CHORALES, loadExtras } from "../../src/touch/fugue.ts";
await loadExtras();const PC:any={c:0,d:2,e:4,f:5,g:7,a:9,b:11};const odd:string[]=[];let nn=0;
for(const p of [...PIECES,...MORE_BACH,...CHORALES] as any[]){const all=[...p.voices.flat(),...(p.bandVoices??[]).flatMap((b:any)=>b.notes)];const end=Math.max(...all.map((x:any)=>x[0]+x[1]));
 const fin=all.filter((x:any)=>x[0]+x[1]>=end-p.tpq*.3&&x[0]<end);const low=Math.min(...fin.map((x:any)=>x[2]));const lastOn=Math.max(...all.map((x:any)=>x[0]));const k=String(p.key);const t=(PC[k[0].toLowerCase()]+(k.slice(1).match(/#|♯|s$/)?1:0)-(k.slice(1).match(/b|♭/)?1:0)+12)%12;nn++;
 const rel=(low%12-t+12)%12;const spread=new Set(fin.map((x:any)=>(x[2]%12-t+12)%12));
 if(rel!==0||[...spread].some(x=>![0,3,4,7].includes(x as number)))odd.push(`${p.id}[${k}] bass+${rel} chord ${[...spread].join("/")} tail ${((p.length-end)/p.tpq).toFixed(1)}`)}
const main=odd.filter(x=>!/^(bwv2[5-9]\d|bwv3|bwv4[0-3]\d|chorale)/.test(x));console.log(nn,"odd ends",odd.length,"non-chorale",main.length);console.log(main.join("\n"));
