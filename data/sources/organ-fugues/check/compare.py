# The score's (onset, pitch) against one or more MIDI files: each MIDI aligned at its best offset and octave;
# reports per MIDI the share matched, the share confirmed by at least one, and the notes every MIDI agrees on
# against the score (candidate errors in the score), with their bars (4/4 assumed unless a bar length is given).
import json,sys
from collections import Counter
args=sys.argv[1:]
barq=float(args.pop(0)[4:]) if args[0].startswith('bar=') else 4.0
a=[tuple(x) for x in json.load(open(args[0]))]
r=lambda x: round(x*48)
S=set((r(o),p) for o,p in a)
Ms=[]
for f in args[1:]:
    b=[tuple(x) for x in json.load(open(f))]
    B=set((r(o),p) for o,p in b)
    cands=Counter()
    for o,p in a[:60]:
        for o2,p2 in b:
            for sh in (0,12,-12,24,-24):
                if p2==p+sh: cands[(r(o2)-r(o),sh)]+=1
    best=(0,(0,0))
    for (off,sh),_ in cands.most_common(80):
        m=sum(1 for x in S if (x[0]+off,x[1]+sh) in B)
        if m>best[0]: best=(m,(off,sh))
    m,(off,sh)=best
    lo,hi=min(S)[0],max(S)[0]
    M=set((o-off,p-sh) for o,p in B if lo<=o-off<=hi)
    Ms.append(M)
    print(f"  {f.split('/')[-1]}: {100*m/len(S):.1f}% of the score's {len(S)} notes; {100*len(M&S)/max(1,len(M)):.1f}% of its {len(M)} in the score (offset {off/48} q, octave {sh})")
if len(Ms)>1:
    conf=set().union(*[S&M for M in Ms])
    allm=set.intersection(*Ms)-S
    print(f"  confirmed by at least one MIDI: {100*len(conf)/len(S):.1f}%; notes all MIDIs agree on that the score lacks: {len(allm)}, bars {sorted(set(int(o/48//barq)+1 for o,_ in allm))[:30]}")
