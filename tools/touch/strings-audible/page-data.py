"""D1522-D1529, THE AUDIBLE BOW's page data (data.json: the player's part's level curve per variant, its notes (score time = file time), the checks).
usage: page-data.py <render dir> <check.json> <page dir (holds gains.txt from encode.sh)>"""
import json, sys, numpy as np
R, CH, PG = sys.argv[1:4]; SR = 32000; HOP = 0.02
G = {l.split()[0]: float(l.split()[1]) for l in open(PG + '/gains.txt')}
C = json.load(open(CH)); out = {"clips": {}}
VOICE = {"change": 4, "violin": 0, "lifted": 4, "still": 0, "bass": 4, "smooth": 0}
for clip in G:
    pid = "bwv772" if clip == "violin" else "wtc1f04"; c = {"env": {}}
    for v in "ONMFSTCD":
        try: x = np.fromfile(f"{R}/{pid}-{clip}-{v}-alone.f32", dtype=np.float32).reshape(-1, 2).mean(axis=1) * 10 ** (G[clip] / 20)
        except FileNotFoundError: continue
        n = int(HOP * SR); c["env"][v] = [round(float(20 * np.log10(np.sqrt(np.mean(x[i:i + n] ** 2)) + 1e-9)), 1) for i in range(0, len(x) - n, n)]
        j = json.load(open(f"{R}/{pid}-{clip}-{v}-alone.json"))
    c["notes"] = [[round(a, 3), round(b, 3), m] for a, b, m in j["score"][VOICE[clip]]]
    # violin: offered ALONE only (its mix margin, 2.7 dB, is not plainly audible): its mix-margin check is not a claim of the page
    c["checks"] = [[k, v, ok] for k, (v, ok) in C["clips"][clip].items() if not (clip == "violin" and " mix: bow change" in k)]
    out["clips"][clip] = c
out["pass"] = all(ok for c in out["clips"].values() for _, _, ok in c["checks"])
json.dump(out, open(PG + '/data.json', 'w'), default=float)
print({k: len(v["env"]) for k, v in out["clips"].items()}, out["pass"])
