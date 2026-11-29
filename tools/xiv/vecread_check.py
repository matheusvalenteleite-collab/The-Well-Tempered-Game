"""
XIV: check a vecread.py reading against the fragment (data/touch/pieces.json, bwv1080-14) in bars [from, to):
per voice, the notes (onset, MIDI) found in both, missing, extra, and duration mismatches.
usage: python3 tools/xiv/vecread_check.py notes.json [from_bar] [to_bar] [--map 0,1,2,3]
"""
import json, sys
from collections import Counter
args = [a for a in sys.argv[1:] if not a.startswith("--")]
read = json.load(open(args[0]))
fb = int(args[1]) if len(args) > 1 else 1
tb = int(args[2]) if len(args) > 2 else 240
vmap = [int(x) for x in next((a.split("=")[1] for a in sys.argv if a.startswith("--map=")), "0,1,2,3").split(",")]
p = [x for x in json.load(open("data/touch/pieces.json")) if x["id"] == "bwv1080-14"][0]
T = 1920
lo, hi = (fb - 1) * 4, (tb - 1) * 4
tot = Counter()
for v in range(4):
    bach = {(round(n[0] / T, 3), n[2]): n[1] / T for n in p["voices"][v] if lo <= n[0] / T < hi}
    mine = {(round(n[1], 3), n[3]): n[2] for n in read["notes"] if n[0] == vmap[v] and lo <= n[1] < hi}
    both = set(bach) & set(mine)
    miss = sorted(set(bach) - set(mine)); extra = sorted(set(mine) - set(bach))
    durx = [k for k in both if abs(bach[k] - mine[k]) > 1e-6]
    tot.update(bach=len(bach), both=len(both), miss=len(miss), extra=len(extra), dur=len(durx))
    print(f"voice {v}: Bach {len(bach)}, matched {len(both)}, missing {len(miss)}, extra {len(extra)}, duration differs {len(durx)}")
    for k in miss[:6]: print("   missing", f"bar {int(k[0]//4)+1}:{k[0]%4+1}", k[1])
    for k in extra[:6]: print("   extra  ", f"bar {int(k[0]//4)+1}:{k[0]%4+1}", k[1])
    for k in sorted(durx)[:4]: print("   dur    ", f"bar {int(k[0]//4)+1}:{k[0]%4+1}", k[1], bach[k], mine[k])
print("TOTAL", dict(tot), f"match {tot['both']/max(tot['bach'],1):.1%}")
# Voice-blind: the notes (onset, MIDI) found anywhere, whatever voice the reader gave them.
bach_all = Counter((round(n[0] / T, 3), n[2]) for v in range(4) for n in p["voices"][v] if lo <= n[0] / T < hi)
mine_all = Counter((round(n[1], 3), n[3]) for n in read["notes"] if lo <= n[1] < hi)
both_all = sum((bach_all & mine_all).values())
print(f"VOICE-BLIND match {both_all}/{sum(bach_all.values())} = {both_all/max(sum(bach_all.values()),1):.1%}; extra {sum((mine_all - bach_all).values())}")
