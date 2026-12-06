// usage: node cap.cjs <outdir> <tileId> <seconds> [startBarClicks]
const { chromium } = require('playwright'); const fs=require('fs');
const [,, out, tile, secs] = process.argv;
(async()=>{
 const b = await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 const c = await b.newContext({viewport:{width:932,height:430}, hasTouch:true});
 await c.addInitScript(()=>{
  localStorage.setItem('tb-unlock-all','1'); Element.prototype.requestFullscreen=()=>Promise.resolve(); try{screen.orientation.lock=()=>Promise.resolve();}catch(e){} 
  const proto = BaseAudioContext.prototype;
  const d = Object.getOwnPropertyDescriptor(proto,'destination');
  const cache = new WeakMap();
  Object.defineProperty(proto,'destination',{configurable:true,get(){
    if(!cache.has(this)){
      const real = d.get.call(this);
      const g = this.createGain(); g.connect(real);
      const md = this.createMediaStreamDestination(); g.connect(md);
      window.__md = md; window.__ctx=this;
      // proxy the real destination's properties
      const prox = new Proxy(g,{get:(t,k)=> k==='maxChannelCount'||k==='channelCount'&&false ? real[k] : (typeof t[k]==='function'? t[k].bind(t): t[k])});
      cache.set(this,g);
    }
    return cache.get(this);
  }});
  window.__rec = ()=>{ const r=new MediaRecorder(window.__md.stream,{mimeType:'audio/webm;codecs=opus'}); window.__chunks=[]; r.ondataavailable=e=>window.__chunks.push(e.data); r.start(200); window.__r=r; window.__t0=performance.now(); return Date.now(); };
  window.__stop = ()=> new Promise(res=>{ window.__r.onstop=async()=>{ const bl=new Blob(window.__chunks); const ab=new Uint8Array(await bl.arrayBuffer()); let s=''; for(let i=0;i<ab.length;i+=32768) s+=String.fromCharCode.apply(null,ab.subarray(i,i+32768)); res(btoa(s)); }; window.__r.stop(); });
 });
 const p = await c.newPage(); const cdp=await c.newCDPSession(p); const frames=[]; let fi=0; fs.mkdirSync(out+'/fr',{recursive:true});
 cdp.on('Page.screencastFrame',async f=>{ const n=fi++; fs.writeFileSync(out+'/fr/'+String(n).padStart(6,'0')+'.jpg',Buffer.from(f.data,'base64')); frames.push([n,f.metadata.timestamp]); try{await cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId});}catch(e){} });
 const tPage0 = Date.now();
 p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,150)));
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:90,maxWidth:932,maxHeight:430,everyNthFrame:2});
 await p.goto('http://localhost:5310/play.html');
 await p.waitForTimeout(2500);
 await p.mouse.click(466,215); await p.waitForTimeout(2500);
 if(process.env.TAB){await p.click('#tab-book-'+process.env.TAB);await p.waitForTimeout(2500);}
 await p.click('#tile-'+tile); await p.waitForTimeout(1000);
 await p.click('#sel-listen');
 await p.waitForTimeout(300);
 const ok = await p.evaluate(()=>!!window.__md);
 console.log('md exists',ok);
 const ta = await p.evaluate(()=>window.__rec());
 console.log('audio start offset into video ~', (ta-tPage0)/1000);
 const log=[]; const tEnd=Date.now()+Number(secs)*1000;
 let N=0,lastBar=0,tLast=0,tAtN=null;
 while(Date.now()<tEnd){ const m=await p.evaluate(()=>{const m=document.body.innerText.match(/BAR (\d+) \/ (\d+)/);return m?[+m[1],+m[2]]:null}); const el=(Date.now()-ta)/1000; log.push([el,m?m[0]:null]); if(m){N=m[1]; if(m[0]===m[1]&&tAtN===null)tAtN=el;} if(tAtN!==null&&el-tAtN>Number(process.env.TAIL||6))break; await p.waitForTimeout(200);}
 console.log('total bars',N,'end at',(Date.now()-ta)/1000);
 fs.writeFileSync(out+'/bars.json',JSON.stringify({offset:(ta-tPage0)/1000,log})); fs.writeFileSync(out+'/frames.json',JSON.stringify({ta,frames})); await cdp.send('Page.stopScreencast');
 await p.screenshot({path:out+'/end.png'});
 const b64 = await p.evaluate(()=>window.__stop());
 fs.writeFileSync(out+'/audio.webm', Buffer.from(b64,'base64'));
 await c.close(); await b.close();
})();
