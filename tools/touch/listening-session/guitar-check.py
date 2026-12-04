"""GUITAR QUARTET machine check (D1390, round 2): FAILS a clip whose parts do not sound like plucked guitars,
or whose players sound like one player.
Usage: python3 guitar-check.py 'dir/*-only*.f32'   (each voice rendered ALONE: MUTE=<the other voices>, MAXS=45)
Per voice (note count = the solo render's own json (check[voice][0]), or env WRITTEN_<index>):
 (1) re-attack: >= 60% of the written notes start as separate onsets (>= 3 dB over the previous 30 ms) and the
     median jump of the strongest (= played count) is >= 5 dB (a pad or a pedalled piano blurs its note starts);
 (2) plucked decay: on notes with >= 450 ms before the next onset, the median level 300 ms after the peak is <= -4 dB
     (the Vaquero low string itself measures -4.6 dB, so -4 separates a plucked tail from a held pad).
Across voices (CHECK_SPECTRA=1, default when >= 2 voices have sound): the brightness (centroid / strongest partial) of the voices
 must not all lie within 12% of each other (one recording heard through several seats fails).
Exit 1 on any failure. Pitch and noise are NOT enough (D1390: the piano-like line-up A passed those)."""
import os, sys, glob, re, json
import numpy as np
SR=32000
def load(p): return np.fromfile(p,dtype='<f4').reshape(-1,2).mean(1)
def stats(x,w=None):
    """Candidates = local rises >= 3 dB over the previous 30 ms. With the written count w, judge the w strongest
    (vibrato wobble ranks below real note starts); returns (found, median jump of those, median decay of isolated notes)."""
    hop=160; n=len(x)//hop
    db=20*np.log10(np.sqrt((x[:n*hop].reshape(n,hop)**2).mean(1))+1e-9)
    pk=db.max(); on=[]
    for i in range(6,n-80):
        j=db[i]-db[i-6:i].min()
        if j>=3 and db[i]>pk-40 and db[i]>=db[i-1] and (not on or i-on[-1][0]>10): on.append((i,j))
    top=sorted(on,key=lambda t:-t[1])[:w] if w else on
    top=sorted(top)
    jumps=[j for _,j in top]; d=[]
    for k,(i,_) in enumerate(top):
        nxt=top[k+1][0] if k+1<len(top) else n
        if nxt-i>=90:
            q=i+int(np.argmax(db[i:i+10])); d.append(db[min(q+60,n-1)]-db[q])
    return len(on),(np.median(jumps) if jumps else 0),(np.median(d) if d else None),len(d)
def centroid(x):
    # energy-weighted spectral centroid / strongest partial, of the loud parts (timbre, not register)
    fr=4096; n=len(x)//fr; c=[];w=[]
    for i in range(n):
        s=x[i*fr:(i+1)*fr]; e=(s**2).sum()
        if e<1e-9: continue
        m=np.abs(np.fft.rfft(s*np.hanning(fr)))**2; f=np.fft.rfftfreq(fr,1/SR)
        pk=f[1+int(np.argmax(m[1:]))]          # strongest partial, the note's own register
        c.append(((m*f).sum()/m.sum())/max(pk,50.0)); w.append(e)   # brightness relative to the note: register-free
    return float(np.average(c,weights=w)) if c else 0.0
bad=0; cents=[]
files=sorted(glob.glob(sys.argv[1]))
for k,p in enumerate(files):
    x=load(p); w=os.environ.get(f"WRITTEN_{k}"); w=int(w) if w else None
    jp=p[:-4]+".json"; m=re.search(r"-only(\d+)\.f32$",p)
    if w is None and m and os.path.exists(jp):   # the notes this solo render actually played (MAXS cuts long pieces)
        try: w=int(json.load(open(jp))["check"][m.group(1)][0])
        except Exception: pass
    n,a,d,nd=stats(x,w); why=[]
    if w and n<0.6*w: why.append(f"only {n} of {w} notes start separately (pad-like)")
    if a<5: why.append(f"note starts blur (median attack {a:.1f} dB < 5): pad-like")
    if d is not None and d>-4: why.append("rings on (piano/pedal-like)")
    bad+=bool(why); cn=centroid(x); cents.append(cn)
    print(f"{p.split('/')[-1]:44s} found {n:3d}  attack {a:4.1f} dB  decay@300ms {('%.1f'%d) if d is not None else ' n/a':>6s} dB ({nd} isolated)  brightness {cn:4.2f}x  {'FAIL: '+', '.join(why) if why else 'ok'}")
cs=[c for c in cents if c>0]
if len(cs)>=2 and os.environ.get("CHECK_SPECTRA","1")=="1":
    spread=(max(cs)-min(cs))/np.mean(cs)
    ok=spread>=0.12
    print(f"players' spectra: brightness spread {spread*100:.0f}% (needs >= 12%)  {'ok' if ok else 'FAIL: the players sound like one recording'}")
    bad+=(not ok)
sys.exit(1 if bad else 0)
