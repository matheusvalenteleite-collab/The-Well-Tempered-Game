import sys,wave,numpy as np,os
def rd(f):
    w=wave.open(f); return np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(float)
a,b=sys.argv[1],sys.argv[2]
for n in sorted(os.listdir(a)):
    x,y=rd(f"{a}/{n}"),rd(f"{b}/{n}"); m=min(len(x),len(y))
    d=x[:m]-y[:m]; r=np.sqrt((x[:m]**2).mean())+1e-9
    print(f"{n:24s} rel-rms-diff {np.sqrt((d**2).mean())/r:.4f}  maxabs {abs(d).max():.0f} len {len(x)} {len(y)}")
