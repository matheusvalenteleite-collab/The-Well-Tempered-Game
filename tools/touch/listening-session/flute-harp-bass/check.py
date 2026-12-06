import numpy as np, json
SR=32000
P=[('wtc2f18','A fugue: WTC II fugue 18 in G-sharp minor, bars 12-26 (three voices; the bass enters at bar 13)',2),
   ('bwv772','A two-part texture: Invention 1 (BWV 772), bars 1-8',1),
   ('wtc1p08','A slow piece: WTC I prelude 8 in E-flat minor, bars 1-4 (60 bpm)',2)]
def load(n):
    x=np.fromfile(f'out/{n}.f32',dtype=np.float32).reshape(-1,2); return x.mean(1)
def comb(spec,fr,f0,ks=range(1,9),cents=40):
    e=0
    for k in ks:
        lo=f0*k*2**(-cents/1200); hi=f0*k*2**(cents/1200)
        e+=spec[(fr>=lo)&(fr<=hi)].sum()
    return e
def analyze(seg,midi,prev=None):
    f0=440*2**((midi-69)/12)
    w=np.hanning(len(seg)); N=1<<int(np.ceil(np.log2(max(len(seg),8192))))*1
    S=np.abs(np.fft.rfft(seg*w,N))**2; fr=np.fft.rfftfreq(N,1/SR)
    tot=S[(fr>=40)&(fr<=8000)].sum()+1e-20
    c=comb(S,fr,f0)
    band=(fr>=40)&(fr<=2500); pk=fr[band][np.argmax(S[band])]; ratio=pk/f0; peak_ok=(abs(ratio-round(ratio))*f0/ (pk) < 0.026) and 1<=round(ratio)<=10
    rms=np.sqrt((seg**2).mean()); hiss=S[(fr>=6000)].sum()/tot
    pe=comb(S,fr,440*2**((prev-69)/12)) if (prev is not None and prev!=midi) else 0.0
    pitched=(c+pe)/tot; speaks=bool(c>=pe)
    fund=comb(S,fr,f0,ks=[1,2,3]) # energy at the written pitch (first 3 partials)
    return dict(clarity=c/tot,pitched=pitched,speaks=speaks,beats_wrong=bool(peak_ok),rmsdb=20*np.log10(rms+1e-12),hiss=hiss,e=comb(S,fr,f0,ks=[1,2,3,4]),cent=float((S[(fr>=40)&(fr<=8000)]*fr[(fr>=40)&(fr<=8000)]).sum()/tot))
def segs(score,bv,x):
    out=[]
    for s,e,m in score[bv]:
        if e-s<0.2: continue
        a=int((s+0.06)*SR); b=int(min(e-0.03,s+0.5)*SR)
        if b-a<2048 or b>len(x): continue
        out.append((a,b,m))
    return out
res={}
for pid,title,bv in P:
    res[pid]={'title':title,'variants':{}}
    A_mix=load(f'{pid}-A'); A_rest=load(f'{pid}-A-rest')
    sc=json.load(open(f'out/{pid}-A.json'))['score']
    for v in 'ABC':
        j=json.load(open(f'out/{pid}-{v}.json')); jb=json.load(open(f'out/{pid}-{v}-bass.json'))
        mix=load(f'{pid}-{v}'); bass=load(f'{pid}-{v}-bass'); rest=load(f'{pid}-{v}-rest')
        n=min(len(mix),len(A_mix),len(bass),len(rest),len(A_rest))
        sg=segs(sc,bv,bass)
        rows=[analyze(bass[a:b],m,sg[i-1][2] if i else None) for i,(a,b,m) in enumerate(sg)]
        rest_rows=[analyze(rest[a:b],m) for a,b,m in sg]
        # masking: bass energy at its written pitch vs everything else in the same window (rest rendered alone)
        masked=sum(1 for r,q in zip(rows,rest_rows) if q['e']>r['e'])
        okc=sum(1 for r in rows if r['pitched']>=0.5 and r['speaks'] and r['rmsdb']>-75 and r['hiss']<0.02)
        d=lambda a,b:20*np.log10(np.sqrt(((a[:n]-b[:n])**2).mean())/(np.sqrt((b[:n]**2).mean())+1e-12)+1e-12)
        res[pid]['variants'][v]=dict(
            written=len(sg), sounded_mix=j['check'][str(bv)], sounded_bass_alone=jb['check'][str(bv)],
            notes_ok=okc, clarity_med=float(np.median([r['pitched'] for r in rows])), hiss_max=float(max(r['hiss'] for r in rows)),
            centroid_hz=float(np.median([r['cent'] for r in rows])),
            bass_db=float(20*np.log10(np.sqrt((bass[:n]**2).mean()))), rest_db=float(20*np.log10(np.sqrt((rest[:n]**2).mean()))),
            masked=masked, masked_pct=100*masked/len(rows),
            diff_mix_vs_A_db=float(d(mix,A_mix)), diff_rest_vs_A_db=float(d(rest,A_rest)))
json.dump(res,open('checks.json','w'),indent=1)
for pid in res:
    print(pid)
    for v,r in res[pid]['variants'].items():
        print(' ',v,{k:(round(x,2) if isinstance(x,float) else x) for k,x in r.items()})
