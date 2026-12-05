#!/usr/bin/env python3
"""D1520: the bow's length page's machine checks (sessions cannot hear). usage: check_bowlen.py <render dir> <out.json>
Variants (render-bowlen.sh): E endless bow, A turned when used up, B turned at a natural spot. Clips: violin (Invention 1, voice 0),
cello (Fugue I/4, voice 4).
1 notes: the player's line ALONE sounds as notes in every variant (per written note >= 0.3 s a clear peak at its pitch, >= 10 dB over
  the band around it, on >= 90%); hiss (above 6 kHz) < 5%; not silent; no clipping; the band's notes identical in all; the player's
  notes the same in all (no note added, none re-struck: the same written notes started at the same times).
2 the turns: E has none, A and B some; every B turn lands on a natural spot (bow.ts bowSpotOf: a leap of a fourth or more, after a
  longer note, on a beat); A's spots counted (info). The turn is heard: the deepest 5 ms of the player's level in the 0.1 s after
  the note's start at least 3 dB under E's at the same moment on average; and only there: away from the turns (from 0.15 s after
  one to the next) the player's level within 0.5 dB of E's in every 50 ms. Never softer (D1383, option C rejected): the new note's body (from 0.12 s to its end or 0.5 s)
  within 1 dB of E's on average and 2 dB at worst.
3 nothing masked: in each mix every other line keeps a clear pitch (share within 10 points of E's and >= 50%), the player's line too
  (>= 90%); the band's level (the mix less the player) within 1.5 dB across the variants.
"""
import json, sys, numpy as np
SR = 32000; VS = "EAB"
d, out = sys.argv[1], sys.argv[2]
ID = {"violin": "bwv772", "cello": "wtc1f04"}
def load(clip, k):
    j = json.load(open(f"{d}/{ID[clip]}-{clip}-{k}.json")); s = np.fromfile(f"{d}/{ID[clip]}-{clip}-{k}.f32", dtype=np.float32).reshape(-1, 2)
    j["x"] = s.mean(axis=1); j["peak"] = float(np.abs(s).max()); return j
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
db = lambda v: 20 * np.log10(max(v, 1e-9))
def clear(x, t0, t1, m):
    i0, i1 = int(t0 * SR), int(t1 * SR); seg = x[i0:i1]
    n = 1 << int(np.ceil(np.log2(max(len(seg), 4096)))) + 1
    S = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), n)); res = SR / n; best = -99
    for h in (1, 2):
        f = hz(m) * h; k = int(round(f / res)); w = max(1, int(f * 0.03 / res))
        pk = S[max(0, k - w):k + w + 1].max(); band = S[int(f * 0.5 / res):int(f * 2 / res)]
        best = max(best, db(pk) - db(np.median(band)))
    return best
def rms(x, t0, t1):
    seg = x[max(0, int(t0 * SR)):int(t1 * SR)]; return float(np.sqrt(np.mean(seg ** 2))) if len(seg) else 0.0
R = {"clips": {}, "pass": True}
for clip in ("violin", "cello"):
    r = {}; V = {v: load(clip, v) for v in VS}; L = {v: load(clip, f"{v}-alone") for v in VS}
    for v in VS:
        for j in (V[v], L[v]):
            if j.get("error"): sys.exit(f"{clip} {v}: {j['error']}")
    P = {"cello": 4, "violin": 0}[clip]; sc = V["E"]["score"]; mine = [n for n in sc[P] if n[1] - n[0] >= 0.3]
    for v in VS:
        x = L[v]["x"]; cl = [clear(x, a + 0.05, b - 0.02, m) for a, b, m in mine]
        sh = float(np.mean(np.array(cl) >= 10)); hi = np.abs(np.fft.rfft(x)); f = np.fft.rfftfreq(len(x), 1 / SR)
        hiss = float((hi[f > 6000] ** 2).sum() / (hi ** 2).sum())
        r[f"1 {v} alone: notes clear"] = [round(sh, 3), sh >= 0.9]; r[f"1 {v} alone: hiss share"] = [round(hiss, 4), hiss < 0.05]
        r[f"1 {v} alone: not silent (rms dBFS)"] = [round(db(rms(x, 0, len(x) / SR)), 1), rms(x, 0, len(x) / SR) > 1e-3]
        r[f"1 {v} mix: no clipping (peak)"] = [round(V[v]["peak"], 3), V[v]["peak"] < 1.0]
    band = lambda v: sorted((round(n["midi"], 2), round(n["at"] - V[v]["first"], 2)) for n in V[v]["notes"] if n["gain"] > 1e-4)
    r["1 band notes identical in all"] = [len(band("E")), all(band(v) == band("E") for v in VS)]
    starts = {v: sorted((L[v]["passes"] or {}).keys(), key=float) for v in VS}
    r["1 player's notes identical in all (none added or re-struck)"] = [len(starts["E"]), all(starts[v] == starts["E"] for v in VS)]
    # 2 turns
    off = L["E"]["preroll"] - L["E"]["first"]
    turns = {v: sorted(float(t) + off for t, k in (L[v]["passes"] or {}).items() if k == "turn") for v in VS}
    spots = {v: L[v].get("turnSpot") or {} for v in VS}
    r["2 turns per variant (E none, A and B some)"] = [{v: len(turns[v]) for v in VS}, not turns["E"] and len(turns["A"]) > 0 and len(turns["B"]) > 0]
    cnt = lambda v: {s: list(spots[v].values()).count(s) for s in ("leap", "long", "beat", "none")}
    r["2 B: every turn on a natural spot (leap, long, beat; none = 0)"] = [cnt("B"), len(spots["B"]) == len(turns["B"]) and cnt("B")["none"] == 0]
    r["2 A: its turns' spots (info: wherever the bow ran out)"] = [cnt("A"), True]
    for v in "AB":
        hd, bd = [], []
        fr = lambda x, u: db(rms(x, u, u + 0.005))
        for t in turns[v]:
            nx = [n for n in sc[P] if abs(n[0] - t) < 0.03]; e = nx[0][1] if nx else t + 0.3
            hd.append(min(fr(L[v]["x"], u) - fr(L["E"]["x"], u) for u in np.arange(t - 0.01, t + 0.1, 0.0025)))
            bd.append(db(rms(L[v]["x"], t + 0.12, max(t + 0.17, min(e, t + 0.5)))) - db(rms(L["E"]["x"], t + 0.12, max(t + 0.17, min(e, t + 0.5)))))
        r[f"2 {v}: the turn heard (its deepest against E's, mean dB <= -3)"] = [round(float(np.mean(hd)), 1), float(np.mean(hd)) <= -3]
        ends = [0.0] + [t + 0.15 for t in turns[v]]; nxt = [t - 0.01 for t in turns[v]] + [mine[-1][1] if mine else 0]
        ws = [abs(db(rms(L[v]["x"], u, u + 0.05)) - db(rms(L["E"]["x"], u, u + 0.05))) for a, b in zip(ends, nxt) for u in np.arange(max(a, sc[P][0][0]), b - 0.05, 0.05) if rms(L["E"]["x"], u, u + 0.05) > 1e-4]
        r[f"2 {v}: the same as E away from the turns (worst 50 ms, dB <= 0.5)"] = [round(max(ws), 2), max(ws) <= 0.5]
        r[f"2 {v}: never softer after (the new note against E's, mean >= -1, worst >= -2)"] = [[round(float(np.mean(bd)), 1), round(min(bd), 1)], float(np.mean(bd)) >= -1 and min(bd) >= -2]
    R.setdefault("turns", {})[clip] = {v: [round(t, 3) for t in turns[v]] for v in VS}; R.setdefault("spots", {})[clip] = spots
    # 3 masking
    for v in VS:
        for k, notes in enumerate(sc):
            if k == P or not notes: continue
            ns = [n for n in notes if n[1] - n[0] >= 0.3]
            if not ns: continue
            sh = float(np.mean([clear(V[v]["x"], a + 0.05, b - 0.02, m) >= 10 for a, b, m in ns]))
            shE = float(np.mean([clear(V["E"]["x"], a + 0.05, b - 0.02, m) >= 10 for a, b, m in ns]))
            r[f"3 {v} mix: line {k} clear share (E's {round(shE, 2)})"] = [round(sh, 3), sh >= 0.5 and sh >= shE - 0.10]
        sh = float(np.mean([clear(V[v]["x"], a + 0.05, b - 0.02, m) >= 10 for a, b, m in mine]))
        r[f"3 {v} mix: the player's line clear share"] = [round(sh, 3), sh >= 0.9]
    def bandlvl(v):
        n = min(len(V[v]["x"]), len(L[v]["x"])); return db(np.sqrt(np.mean((V[v]["x"][:n] - L[v]["x"][:n]) ** 2)))
    bl = {v: round(bandlvl(v), 2) for v in VS}
    r["3 band level dBFS (mix less player)"] = [bl, max(bl.values()) - min(bl.values()) <= 1.5]
    R["clips"][clip] = r
    for k, (val, ok) in r.items():
        if not ok: R["pass"] = False
        print(clip, "OK " if ok else "FAIL", k, val)
json.dump(R, open(out, "w"), indent=1, default=float); print("ALL PASS" if R["pass"] else "SOME FAIL")
