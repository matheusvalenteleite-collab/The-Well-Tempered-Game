import os, json, re, subprocess, csv, sys
from concurrent.futures import ThreadPoolExecutor
D='out'; cf='lufs.json'
cache=json.load(open(cf)) if os.path.exists(cf) else {}
def lufs(path):
    out=subprocess.run(['ffmpeg','-nostats','-i',path,'-af','highpass=f=600,highpass=f=600,ebur128','-f','null','-'],capture_output=True,text=True).stderr
    m=re.findall(r'I:\s+(-?[\d.]+|-inf) LUFS',out)
    return float(m[-1]) if m and m[-1]!='-inf' else -99.0
names=sorted(f[:-4] for f in os.listdir(D) if f.endswith('.wav'))
todo=[]
for n in names:
    st=os.stat(f'{D}/{n}.wav'); k=f'{st.st_size}:{int(st.st_mtime)}'
    if cache.get(n,{}).get('k')!=k: todo.append((n,k))
with ThreadPoolExecutor(4) as ex:
    for (n,k),v in zip(todo,ex.map(lambda t:lufs(f'{D}/{t[0]}.wav'),todo)): cache[n]={'k':k,'ph':v}
json.dump(cache,open(cf,'w'))
pcs={x['id']:x for x in json.load(open('pcs.json'))}
runs={}
for n,v in cache.items():
    m=re.match(r'(.+)-(own|neu)-p0-s(\d)$',n)
    if m: runs.setdefault((m.group(1),m.group(2)),{})[int(m.group(3))]=v['ph']
rows=[]
ROLE={3:['soprano','alto','bass'],4:['soprano','alto','tenor','bass'],5:['soprano','alto','tenor','tenor2','bass']}
for pid,x in pcs.items():
    nv=x['nv']
    o=runs.get((pid,'own'),{}); u=runs.get((pid,'neu'),{})
    if len(o)<nv: continue
    def gaps(r):
        top=max(r.values()); return {v:round(top-r[v],1) for v in r}
    go=gaps(o); gu=gaps(u) if len(u)==nv else {}
    for v in range(1,nv-1):
        role=ROLE.get(nv,[f'v{i}' for i in range(nv)])[v] if nv<=5 else f'inner{v}'
        rows.append(dict(piece=pid,sound=x['sound'],nv=nv,voice=v,role=role,gap_own=go[v],gap_neutral=gu.get(v),excess=round(go[v]-gu[v],1) if v in gu else None,
            top_own=max(o,key=o.get),ph_own=o[v],bass_gap_own=go[nv-1],bass_gap_neu=gu.get(nv-1),win=x['win']))
with open('results.csv','w',newline='') as f:
    w=csv.DictWriter(f,fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
print(len(rows),'rows')
