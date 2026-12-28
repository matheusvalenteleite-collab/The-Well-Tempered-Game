# share of each voice's own strong bands that stand clear of all other voices together, median over its notes. Control: same voice turned down 12 and 20 dB.
import numpy as np,json,glob
from multiprocessing import Pool
SR=32000;N=32768;fr=np.fft.rfftfreq(N,1/SR);ed=[60.]
while ed[-1]<9000: ed.append(ed[-1]+24.7*(4.37*ed[-1]/1000+1))
ix=np.searchsorted(fr,ed)
def job(m):
  X=[np.fromfile(f"mix/{m['s']}-{m['n']}-{v}.f32",'<f4') for v in range(m['n'])];o=[]
  for v,ns in enumerate(m['notes']):
    q={0:[],12:[],20:[]}
    for t,d,n in ns:
      a=int((t+.01)*SR);b=int((t+min(max(d,.12),.45))*SR);w=np.hanning(b-a)
      E=np.array([np.add.reduceat(np.abs(np.fft.rfft(x[a:b]*w,N))**2,ix[:-1]) for x in X]);me=E[v];ot=E.sum(0)-me;k=me>me.max()*.03
      for g in q: q[g].append((me[k]*10**(-g/10)>ot[k]*.4).mean())
    o.append([(round(100*np.mean(q[g]))) for g in q]+[round(100*np.mean(np.array(q[0])<.34))])
  return m['s'],m['n'],o,m['patch']
if __name__=='__main__':
  M=[m for f in glob.glob('mix/meta*.json') for m in json.load(open(f)) if 'err' not in m]
  R=sorted(Pool(4).map(job,M),key=lambda r:r[:2]);json.dump(R,open('mix/result.json','w'))
  A=np.array([v for r in R for v in r[2]]);print('mean clear share as is / -12 / -20 dB',A[:,:3].mean(0),' notes mostly covered, mean%',A[:,3].mean())
  for s,n,o,p in R:
    w=[f"v{i+1} {p[i]} clear {x[0]}% covered notes {x[3]}%" for i,x in enumerate(o) if x[3]>=30]
    if w: print(s,n,'|',' ; '.join(w))
