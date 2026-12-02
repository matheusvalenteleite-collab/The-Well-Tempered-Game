# Where a reference score and other witnesses disagree: per bar, notes in the reference that no other has ("only ref"),
# and notes every other has but the reference lacks ("others"). Onsets in quarters; bar = 4 quarters unless given.
import json,sys
from collections import Counter,defaultdict
args=sys.argv[1:]
barq=float(args.pop(0)[4:]) if args[0].startswith('bar=') else 4.0
names='C C# D Eb E F F# G G# A Bb B'.split()
nm=lambda p: f"{names[p%12]}{p//12-1}"
r=lambda x: round(x*48)
a=[tuple(x) for x in json.load(open(args[0]))]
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
    best=max(((sum(1 for x in S if (x[0]+off,x[1]+sh) in B),(off,sh)) for (off,sh),_ in cands.most_common(80)))
    off,sh=best[1]
    lo,hi=min(S)[0],max(S)[0]
    Ms.append(set((o-off,p-sh) for o,p in B if lo<=o-off<=hi+48))
only=S-set().union(*Ms)
others=set.intersection(*Ms)-S
# an octave doubling the others add (the same onset, the reference's pitch an octave or two away) is not a disagreement
others={(o,p) for o,p in others if not any((o,p+k) in S for k in (12,24,36,-12,-24))}
d=defaultdict(lambda:[[],[]])
bar=lambda o: int(o/48//barq)+1
for o,p in only: d[bar(o)][0].append((o,p))
for o,p in others: d[bar(o)][1].append((o,p))
fmt=lambda L: ' '.join(f"{nm(p)}@{(o/48-(bar(o)-1)*barq)+1:g}" for o,p in sorted(L))
print(f"only in the reference: {len(only)}; in every other but not the reference: {len(others)}")
for b in sorted(d):
    x,y=d[b]
    print(f"  b{b}: ref only [{fmt(x)}]  others only [{fmt(y)}]")
