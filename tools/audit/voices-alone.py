import numpy as np,json,glob,sys
D=sys.argv[1];SR=44100;bad=[];lev={}
for mf in glob.glob(D+'/meta*.json'):
  for m in json.load(open(mf)):
    if 'err' in m: print('ERR',m);continue
    x=np.fromfile(f"{D}/{m['sound']}-{m['count']}.raw",'<i2')/32768
    for v,ns in enumerate(m['ms']):
      for k,n in enumerate(ns):
        t=.4+(v*3+k)*1.3; seg=x[int((t+.08)*SR):int((t+.6)*SR)]; rms=20*np.log10(np.sqrt((seg**2).mean())+1e-9); pk=np.abs(x[int(t*SR):int((t+1.2)*SR)]).max()
        lev.setdefault((m['sound'],m['count']),{}).setdefault(v,[]).append(rms)
        S=np.abs(np.fft.rfft(seg*np.hanning(len(seg)),1<<18))**2; fr=np.fft.rfftfreq(1<<18,1/SR); f0=440*2**((n-69)/12)
        def har(f,c=35):
          e=0
          for h in range(1,13):
            if f*h>9000:break
            e+=S[(fr>f*h*2**(-c/1200))&(fr<f*h*2**(c/1200))].sum()
          return e
        tot=S[(fr>40)&(fr<9000)].sum(); r=har(f0)/tot
        # best semitone & octave by harmonic share with odd-harmonic test
        sub=har(f0/2)/tot-r
        cand=[(har(f0*2**(s/12))/tot,s) for s in range(-7,8)]
        b=max(cand); 
        # tuning of strongest near-partial
        w=(fr>f0*.94)&(fr<f0*1.06); pkf=fr[w][S[w].argmax()]; c=1200*np.log2(pkf/f0)
        fl=[]
        if rms<-55: fl.append('SILENT')
        else:
          if r<.6: fl.append(f'pitch share {r:.2f} best {b[1]:+d} ({b[0]:.2f})')
          if sub>.3: fl.append(f'octave below {sub:.2f}')
        if pk>=.999: fl.append('CLIP')
        if fl: bad.append((m['sound'],m['count'],v,m['patch'][v],n,round(rms),fl))
for b in sorted(bad): print(*b)
print('spread of level between voices >9 dB:')
for k,vs in sorted(lev.items()):
  md=[np.median(a) for a in vs.values()]
  if max(md)-min(md)>9: print(k,[round(float(a)) for a in md])
