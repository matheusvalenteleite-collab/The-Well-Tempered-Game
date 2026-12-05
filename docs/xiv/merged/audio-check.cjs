const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:900}});
const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('pageerror',e=>errs.push(String(e)));
await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>window.__ready,null,{timeout:20000});
const res=await p.evaluate(async(mode)=>{
 const S=window.__synth,D=S.DATA(),SPQ=S.SPQ(),SR=32000;
 async function render(clip,on){const [a,b]=S.lo(clip);const len=Math.ceil(((b-a)*SPQ+0.6)*SR);const ctx=new OfflineAudioContext(1,len,SR);S.schedule(ctx,ctx.destination,clip,new Set(on),0.05,a);return (await ctx.startRendering()).getChannelData(0)}
 const rms=(x,i,j)=>{let s=0;for(let k=i;k<j;k++)s+=x[k]*x[k];return Math.sqrt(s/Math.max(1,j-i))};
 const db=v=>20*Math.log10(Math.max(v,1e-9));
 function yin(x,i,N){const tmax=Math.floor(SR/50),tmin=Math.floor(SR/2200);const d=new Float32Array(tmax+1);for(let t=1;t<=tmax;t++){let s=0;for(let k=0;k<N;k++){const u=x[i+k]-x[i+k+t];s+=u*u}d[t]=s}let run=0;const c=new Float32Array(tmax+1);c[0]=1;for(let t=1;t<=tmax;t++){run+=d[t];c[t]=d[t]*t/(run||1)}
  for(let t=tmin;t<tmax;t++)if(c[t]<0.15){while(t+1<tmax&&c[t+1]<c[t])t++;const a=c[t-1],bb=c[t],cc=c[t+1];const sh=(a-cc)/(2*(a-2*bb+cc)||1);return SR/(t+sh)}
  let bt=tmin;for(let t=tmin;t<tmax;t++)if(c[t]<c[bt])bt=t;return SR/bt}
 function hf(x,i){const N=1024;let re=new Float32Array(N),im=new Float32Array(N);for(let k=0;k<N;k++)re[k]=x[i+k]*(0.5-0.5*Math.cos(2*Math.PI*k/N));
  for(let k=1,j=0;k<N;k++){let bit=N>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(k<j){[re[k],re[j]]=[re[j],re[k]];[im[k],im[j]]=[im[j],im[k]]}}
  for(let len=2;len<=N;len<<=1){const ang=-2*Math.PI/len;for(let s=0;s<N;s+=len)for(let k=0;k<len/2;k++){const wr=Math.cos(ang*k),wi=Math.sin(ang*k);const ur=re[s+k],ui=im[s+k],vr=re[s+k+len/2]*wr-im[s+k+len/2]*wi,vi=re[s+k+len/2]*wi+im[s+k+len/2]*wr;re[s+k]=ur+vr;im[s+k]=ui+vi;re[s+k+len/2]=ur-vr;im[s+k+len/2]=ui-vi}}
  let tot=0,hi=0;for(let k=1;k<N/2;k++){const e=re[k]*re[k]+im[k]*im[k];tot+=e;if(k*SR/N>8000)hi+=e}return hi/(tot||1)}
 if(mode==='cal'){const out={};for(const s of ['S1','S2','S3','M','free']){const r={};for(const m of [38,50,62,74]){const cl={notes:[['S',s,m,0,3]]};const x=await render(cl,[s]);r[m]=+db(rms(x,Math.floor(0.4*SR),Math.floor(1.6*SR))).toFixed(1)}out[s]=r}return out}
 const out=[];
 for(const c of D.clips){
  const [a]=S.lo(c);const subs=Object.keys(c.subjects);const row={id:c.id,subj:{}};
  for(const s of subs){
   const x=await render(c,[s]);const ns=c.notes.filter(n=>n[1]===s);
   let lv=[],bad=[],checked=0,silent=0,hfmax=0,peak=0;for(let k=0;k<x.length;k++)peak=Math.max(peak,Math.abs(x[k]));
   for(const n of ns){const t0=0.05+(n[3]-a)*SPQ,t1=t0+n[4]*SPQ-0.03;const i=Math.floor((t0+0.06)*SR),j=Math.floor((t1-0.06)*SR);if(j-i<SR*0.05)continue;
    const r=rms(x,i,j);lv.push(r);if(db(r)<-50)silent++;
    const over=ns.some(o=>o!==n&&o[3]<n[3]+n[4]&&n[3]<o[3]+o[4]);
    if(!over&&j-i>=2048+SR/50){const mid=Math.floor((i+j)/2)-1300;const f=yin(x,mid,1024);const cents=1200*Math.log2(f/(440*Math.pow(2,(n[2]-69)/12)));checked++;if(Math.abs(cents)>40)bad.push([n[0],n[2],n[3],Math.round(cents)]);if(mid+1024<x.length)hfmax=Math.max(hfmax,hf(x,mid))}}
   const mean=Math.sqrt(lv.reduce((p,q)=>p+q*q,0)/Math.max(1,lv.length));
   row.subj[s]={n:ns.length,levelDb:+db(mean).toFixed(1),pitchChecked:checked,pitchBad:bad.slice(0,5),nBad:bad.length,silent,hf:+hfmax.toFixed(5),peak:+peak.toFixed(2)};
  }
  const x=await render(c,subs);let pk=0;for(const v of x)pk=Math.max(pk,Math.abs(v));row.mixPeak=+pk.toFixed(2);
  out.push(row)}
 return out},process.argv[2]||'all');
console.log(JSON.stringify({errs,res},null,0));await b.close()})();
