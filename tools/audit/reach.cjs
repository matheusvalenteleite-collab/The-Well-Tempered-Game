// Run from the repository root: node tools/audit/<name>. See README.md here.
const fs=require('fs'),P=require('path'),cp=require('child_process');
const files=cp.execSync("git ls-files src").toString().trim().split('\n').filter(f=>/\.tsx?$/.test(f)&&!/\.d\./.test(f));const L=f=>fs.readFileSync(f,'utf8').split('\n').length;
const deps=f=>{const s=fs.readFileSync(f,'utf8');const o=[];for(const m of s.matchAll(/(?:from\s*|import\s*\(?\s*)["'](\.[^"']+)["']/g)){let t=P.join(P.dirname(f),m[1]);for(const c of [t,t+'.ts',t+'.tsx',t+'/index.ts'])if(fs.existsSync(c)&&fs.statSync(c).isFile()){o.push(c);break}}return o};
const reach=e=>{const S=new Set(),q=[...e];while(q.length){const f=q.pop();if(S.has(f)||!/\.tsx?$/.test(f))continue;S.add(f);q.push(...deps(f))}return S};
const ent={};for(const h of cp.execSync('git ls-files "*.html"').toString().trim().split('\n').filter(h=>!/^(docs|public)/.test(h))){const t=fs.readFileSync(h,'utf8');ent[h]=[...t.matchAll(/src="([^"]+\.tsx?)"/g)].map(m=>P.normalize(P.join(P.dirname(h),m[1].replace(/^\//,'')).replace(/^lab\/src/,'src'))).filter(f=>fs.existsSync(f))}
const sum=S=>[...S].reduce((a,f)=>a+L(f),0);const R={};for(const h in ent){R[h]=reach(ent[h]);console.log(h,ent[h].join(),R[h].size+'f',sum(R[h])+'l')}
const play=R['play.html'];const any=new Set(Object.values(R).flatMap(s=>[...s]));const np=files.filter(f=>!play.has(f));
console.log('total',files.length,sum(files),'not in play',np.length,sum(np),'in none',files.filter(f=>!any.has(f)).length);
const g={};for(const f of np){const d=f.split('/').slice(0,2).join('/');g[d]=(g[d]||0)+L(f)}console.log(g);
const p={};for(const f of play){const d=f.split('/').slice(0,2).join('/');p[d]=(p[d]||0)+L(f)}console.log('play',p)
