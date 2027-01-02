import fs from "fs";import { fugueById, loadExtras } from "../../src/touch/fugue.ts";
await loadExtras();
for(const d of fs.readdirSync("data/sources").filter(x=>/^bach-8(0[6-9]|1[0-7]|2[5-9]|30|31)$/.test(x))){const f=`data/sources/${d}/SOURCE.md`;if(!fs.existsSync(f))continue;const w=d.slice(5);
 const rows=fs.readFileSync(f,"utf8").split("\n").filter(l=>/^\| [^|]+ \| \d+-\d+ \| \d+ \|/.test(l)).map(l=>l.split("|").map(s=>s.trim()));
 rows.forEach((r,i)=>{const nm=r[1],written=+r[3],once=r[4];const m=once.match(/^(\d+)( \+ upbeat)?/);const n=+m![1]+(m![2]?1:0);
  const g:any[]=[];for(let k=1;k<=12;k++){const p:any=fugueById(`bwv${w}-${k}`);if(p)g.push(p)}
  const plain=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/courante|corrente/,"cour").trim();
  const p=g.find(p=>plain(p.title.split(",").pop()).startsWith(plain(nm))&&plain(p.title.split(",").pop()).length<=plain(nm).length+2);
  console.log(w,nm.padEnd(22),"written",written,"once",once,"| game",p?`${p.id} ${p.bars.length}`:"-",p&&p.bars.length!==n?"  <<<":"")})}
