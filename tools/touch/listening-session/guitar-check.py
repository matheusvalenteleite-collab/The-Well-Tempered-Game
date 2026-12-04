"""GUITAR QUARTET machine check (D1390): FAILS a clip whose parts do not sound like plucked guitars.
Usage: python3 guitar-check.py 'dir/*-only*.f32'   (each voice rendered ALONE: MUTE=<the other voices>, MAXS=45)
Per voice it needs: (1) a clear re-attack on most notes (median attack jump >= 6 dB: a plucked string starts again,
a pad or a pedalled piano does not), (2) a plucked decay (<= -6 dB, 300 ms after the peak), (3) >= 60% of the written
notes found as separate onsets (pass the written count as WRITTEN_<index> via env, or --written n,n,..).
Exit 1 if any voice fails. Pitch and noise are NOT enough (D1390: the piano-like line-up A passed those)."""
import os, sys
import numpy as np, glob
SR=32000
def load(p): return np.fromfile(p,dtype='<f4').reshape(-1,2).mean(1)
def stats(x):
    hop=160; n=len(x)//hop
    e=np.sqrt((x[:n*hop].reshape(n,hop)**2).mean(1))+1e-9; db=20*np.log10(e)
    pk=db.max(); 
    # onset: energy jump >=3 dB over previous 30 ms, above -40 dB re peak
    on=[]; 
    for i in range(6,n-80):
        if db[i]-db[i-6:i].min()>=3 and db[i]>pk-40 and db[i]>=db[i-1] and (not on or i-on[-1]>10): on.append(i)
    d=[];a=[]
    for i in on:
        seg=db[i:i+80]; p=seg[:10].max()
        j=i+int(np.argmax(seg[:10])); 
        d.append(db[min(j+60,n-1)]-db[j])   # 300 ms later (hop 5ms)
        a.append(db[j]-db[max(i-6,0)])      # attack jump
    return len(on),np.median(d) if d else 0,np.median(a) if a else 0
bad=0
for k,p in enumerate(sorted(glob.glob(sys.argv[1]))):
    n,d,a=stats(load(p)); w=os.environ.get(f"WRITTEN_{k}")
    why=[]
    if a<6: why.append("no re-attack (pad-like)")
    if d>-6: why.append("rings on (piano/pedal-like)")
    if w and n<0.6*int(w): why.append(f"only {n} of {w} notes separate")
    bad+=bool(why)
    print(f"{p.split('/')[-1]:44s} onsets {n:3d}  decay@300ms {d:6.1f} dB  attack {a:5.1f} dB  {'FAIL: '+', '.join(why) if why else 'ok'}")
sys.exit(1 if bad else 0)
