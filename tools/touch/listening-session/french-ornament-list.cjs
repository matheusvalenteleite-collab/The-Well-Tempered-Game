const fs=require('fs');const R='/home/user/The-Well-Tempered-Game/';
const m=require(R+'data/touch/more-bach.json');const arr=Array.isArray(m)?m:(m.pieces||Object.values(m));
const ow=require(R+'data/wtc/ornaments.json');
const chk=JSON.parse(fs.readFileSync('check.json'));
const NAMES=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const nm=x=>NAMES[x%12]+(Math.floor(x/12)-1);
const kind=(s,g)=>{ if(/U/.test(s))return 'trill with a turn from above (Doppelt-Cadence)'; if(/D/.test(s))return 'trill with a turn from below (Doppelt-Cadence)'; if(/[Tt]/.test(s))return 'trill'; if(/[Mm]J/.test(s))return 'mordent, then a turn after the dot'; if(/[Mm]/.test(s))return g?'grace note + mordent (port de voix et pincé)':'mordent'; if(/[Ww]/.test(s))return 'short trill (wavy sign)'; if(/S/.test(s))return 'turn'; if(/L/.test(s))return 'slide (Schleifer)'; return 'grace note (appoggiatura)';};
const out={};
for (const [id,ali,b0,b1,bpm] of [['bwv988-00',null,1,16,56],['bwv791','sinfo05',9,17,50]]) {
  const p=arr.find(p=>p.id===id); const spq=60/bpm/p.tpq;
  const from=p.bars.find(b=>b.n===b0).on, to=(p.bars.find(b=>b.n===b1+1)||{on:p.length}).on;
  const rows=ali? ow[ali].map(r=>[r[0],r[1],r[3],r[4]]) : p.ornaments.map(r=>[r[0],r[1],r[2],r[4]]);
  const changed=chk.pieces[id].changed;
  const list=[];
  for (const [v,on,s,g] of rows) { if(on<from||on>=to) continue; const n=p.voices[v].find(n=>n[0]===on); if(!n) continue;
    const t=(on-from)*spq; const len=n[1]*spq; const i=p.voices[v].indexOf(n); const prev=i>0?p.voices[v][i-1][2]:null; const ss=s||''; const fromAbove=prev!==null&&prev-n[2]>0&&prev-n[2]<=2;
    const ch=len>=0.45&&((/[TtODU]/.test(ss)&&!(g&&g.length))||(/[Ww]/.test(ss)&&!fromAbove)||(/[Mm]/.test(ss)&&!/J/.test(ss)&&!(g&&g.length)));
    const seen=changed.some(c=>c[0]<=t+0.01&&c[1]>t);
    const bar=p.bars.filter(b=>b.on<=on).at(-1).n;
    list.push({bar,voice:v,midi:n[2],note:nm(n[2]),sign:kind(s||'',g&&g.length),len:+(n[1]*spq).toFixed(2),french:ch,seen,at:+t.toFixed(1)}); }
  list.sort((a,b)=>a.at-b.at||a.voice-b.voice); out[id]=list;
  console.log(id, list.length, 'changed', list.filter(x=>x.french).length);
  for(const x of list) console.log(' bar',x.bar,'v',x.voice,x.note,x.sign,x.len+'s',x.french?'FRENCH':'', x.french&&!x.seen?'NOT SEEN':'', x.at);
}
fs.writeFileSync('orn.json',JSON.stringify(out));
