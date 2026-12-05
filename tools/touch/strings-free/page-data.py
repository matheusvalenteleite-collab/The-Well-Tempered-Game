"""D1479, D1495: the two-thumb bow page's data (passes.json: level curves, pass marks, score, checks).
usage: page-data.py <render dir> <check.json> <page dir (holds gains.txt from encode-passes.sh)>"""
import json, sys, numpy as np
R, CH, PG = sys.argv[1:4]; SR = 32000
G = {l.split()[0]: float(l.split()[1]) for l in open(PG + '/gains.txt')}
C = json.load(open(CH))
out = {"pass": C["pass"], "clips": {}, "checks": []}
for clip, P in (("cello", 4), ("violin", 0)):
    c = {"env": {}, "passes": {}}
    for v in "TRLCD":
        for a in ("", "-alone"):
            x = np.fromfile(f"{R}/wtc1f04-{clip}-{v}{a}.f32", dtype=np.float32).reshape(-1, 2).mean(axis=1) * 10 ** (G[clip] / 20)
            n = int(0.05 * SR); c["env"][v + a] = [round(float(20 * np.log10(np.sqrt(np.mean(x[i:i + n] ** 2)) + 1e-9)), 1) for i in range(0, len(x) - n, n)]
        j = json.load(open(f"{R}/wtc1f04-{clip}-{v}-alone.json")); off = j["preroll"] - j["first"]
        c["passes"][v] = [[round(float(t) + off, 3), k] for t, k in (j.get("passes") or {}).items() if k]
    c["notes"] = [[round(a, 3), round(b, 3), m] for a, b, m in j["score"][P]]
    out["clips"][clip] = c
    for k, (val, ok) in C["clips"][clip].items():
        if "(info" in k and "bounced" not in k: continue
        out["checks"].append([clip, k, json.dumps(val, default=float) if not isinstance(val, (int, float)) else val, ok])
json.dump(out, open(PG + '/passes.json', 'w'))
print(len(out["checks"]), out["pass"])
