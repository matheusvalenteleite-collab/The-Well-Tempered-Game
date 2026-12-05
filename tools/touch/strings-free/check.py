#!/usr/bin/env python3
"""D1475: the free bow page's machine checks (sessions cannot hear). usage: check.py <render dir> <out.json>
1 notes: the player's line ALONE sounds as notes in A, B, C: per written note (>= 0.3 s) a clear peak at its written pitch (fundamental or
  2nd partial, the stronger) >= 10 dB over the band's median 0.5-2x around it, on >= 90% of notes; no clipping; hiss (above 6 kHz) < 5%.
  The band's notes (NOTES=1 log) are the same in A, B and C (nothing added; the player's own notes come through the same demonstration).
2 differs where claimed: B's long notes (>= 1 s) swell: the middle of the note louder than its first and last 20% by >= 5 dB on average
  (A's by < 2.5 dB); C (still thumbs) has no swell; B's vibrato: the pitch's wobble at the rock's rate (5.5 Hz) in the last 60% of each long note >= 1.5x A's.
3 nothing masked: in each full mix every other line's notes keep a clear pitch peak (share within 10 points of A's mix and >= 50%);
  the band's level (the mix less the player alone) within 1.5 dB across A, B, C.
"""
import json, sys, numpy as np
SR = 32000
d, out = sys.argv[1], sys.argv[2]
def load(k):
    j = json.load(open(f"{d}/wtc1f04-{k}.json")); s = np.fromfile(f"{d}/wtc1f04-{k}.f32", dtype=np.float32).reshape(-1, 2)
    j["x"] = s.mean(axis=1); j["peak"] = float(np.abs(s).max()); return j
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
db = lambda v: 20 * np.log10(max(v, 1e-9))
def spec(x, t0, t1):
    i0, i1 = int(t0 * SR), int(t1 * SR); seg = x[i0:i1]
    n = 1 << int(np.ceil(np.log2(max(len(seg), 4096)))) + 1
    return np.abs(np.fft.rfft(seg * np.hanning(len(seg)), n)), n
def clear(x, t0, t1, m):
    S, n = spec(x, t0, t1); res = SR / n; best = -99
    for h in (1, 2):
        f = hz(m) * h; k = int(round(f / res)); w = max(1, int(f * 0.03 / res))
        pk = S[max(0, k - w):k + w + 1].max(); band = S[int(f * 0.5 / res):int(f * 2 / res)]
        best = max(best, db(pk) - db(np.median(band)))
    return best
def rms(x, t0, t1):
    seg = x[int(t0 * SR):int(t1 * SR)]; return float(np.sqrt(np.mean(seg ** 2))) if len(seg) else 0.0
def wobble(x, t0, t1, m):
    """cents std of the pitch's wobble at the rock's rate (5.2-5.8 Hz: the script rocks at 5.5 Hz): the 2nd partial's frequency tracked (50 ms frames, 10 ms hop, parabolic peak)."""
    f = hz(m) * 2; fr = int(0.05 * SR); hop = int(0.01 * SR); n = 1 << 15; res = SR / n; c = []
    for i in range(int(t0 * SR), int(t1 * SR) - fr, hop):
        S = np.abs(np.fft.rfft(x[i:i + fr] * np.hanning(fr), n)); k0, k1 = int(f * 0.94 / res), int(f * 1.06 / res)
        k = k0 + int(np.argmax(S[k0:k1])); a, b, g = np.log(S[k - 1:k + 2] + 1e-12); p = 0.5 * (a - g) / (a - 2 * b + g)
        c.append(1200 * np.log2((k + p) * res / f))
    c = np.array(c)
    if len(c) < 20: return 0.0
    C = np.fft.rfft(c - c.mean()); fq = np.fft.rfftfreq(len(c), 0.01); C[(fq < 5.2) | (fq > 5.8)] = 0
    return float(np.std(np.fft.irfft(C, len(c))))
R = {"clips": {}, "pass": True}
for clip in ("cello", "violin"):
    r = {}; V = {v: load(f"{clip}-{v}") for v in "ABC"}; L = {v: load(f"{clip}-{v}-alone") for v in "ABC"}
    P = {"cello": 4, "violin": 0}[clip]; sc = V["A"]["score"]; mine = [n for n in sc[P] if n[1] - n[0] >= 0.3]
    # 1 notes
    for v in "ABC":
        x = L[v]["x"]; cl = [clear(x, a + 0.05, b - 0.02, m) for a, b, m in mine]
        sh = float(np.mean(np.array(cl) >= 10)); hi = np.abs(np.fft.rfft(x)); f = np.fft.rfftfreq(len(x), 1 / SR)
        hiss = float((hi[f > 6000] ** 2).sum() / (hi ** 2).sum())
        r[f"1 {v} alone: notes clear"] = [round(sh, 3), sh >= 0.9]; r[f"1 {v} alone: hiss share"] = [round(hiss, 4), hiss < 0.05]
        r[f"1 {v} alone: not silent (rms dBFS)"] = [round(db(rms(x, 0, len(x) / SR)), 1), rms(x, 0, len(x) / SR) > 1e-3]
        r[f"1 {v} mix: no clipping (peak)"] = [round(V[v]["peak"], 3), V[v]["peak"] < 1.0]
    band = lambda v: sorted((round(n["midi"], 2), round(n["at"] - V[v]["first"], 2)) for n in V[v]["notes"] if n["gain"] > 1e-4)
    r["1 band notes identical A/B/C"] = [len(band("A")), band("A") == band("B") == band("C")]
    # 2 differs
    long = [n for n in mine if n[1] - n[0] >= 1.0]
    def swell(x):
        s = []
        for a, b, m in long:
            D = b - a; mid = rms(x, a + 0.4 * D, a + 0.6 * D); edge = (rms(x, a + 0.05, a + 0.2 * D) + rms(x, b - 0.2 * D, b - 0.02)) / 2; s.append(db(mid) - db(edge))
        return float(np.mean(s))
    sw = {v: round(swell(L[v]["x"]), 2) for v in "ABC"}
    r["2 swell dB (mid vs edges), long notes alone"] = [sw, sw["B"] >= 5 and sw["A"] < 2.5 and sw["C"] < 2.5]
    wb = {v: round(float(np.mean([wobble(L[v]["x"], a + 0.4 * (b - a), b - 0.05, m) for a, b, m in long])), 2) for v in "AB"}
    r["2 vibrato cents (5.5 Hz wobble), long notes alone"] = [wb, wb["B"] >= 1.5 * wb["A"]]
    lv = {v: round(db(rms(L[v]["x"], mine[0][0], mine[-1][1])), 1) for v in "ABC"}
    r["2 player's level alone dBFS (info)"] = [lv, True]
    # 3 masking
    for v in "ABC":
        for k, notes in enumerate(sc):
            if k == P or not notes: continue
            ns = [n for n in notes if n[1] - n[0] >= 0.3]
            if not ns: continue
            sh = float(np.mean([clear(V[v]["x"], a + 0.05, b - 0.02, m) >= 10 for a, b, m in ns]))
            shA = float(np.mean([clear(V["A"]["x"], a + 0.05, b - 0.02, m) >= 10 for a, b, m in ns]))
            r[f"3 {v} mix: line {k} clear share (A's {round(shA, 2)})"] = [round(sh, 3), sh >= 0.5 and sh >= shA - 0.10]
    for v in "ABC":  # the player's own line in the mix (in "cello" the bass: the bass stays audible even with still thumbs)
        sh = float(np.mean([clear(V[v]["x"], a + 0.05, b - 0.02, m) >= 10 for a, b, m in mine]))
        r[f"3 {v} mix: the player's line clear share"] = [round(sh, 3), sh >= 0.9]
    def bandlvl(v):
        n = min(len(V[v]["x"]), len(L[v]["x"])); return db(np.sqrt(np.mean((V[v]["x"][:n] - L[v]["x"][:n]) ** 2)))
    bl = {v: round(bandlvl(v), 2) for v in "ABC"}
    r["3 band level dBFS (mix less player)"] = [bl, max(bl.values()) - min(bl.values()) <= 1.5]
    R["clips"][clip] = r
    for k, (val, ok) in r.items():
        if not ok: R["pass"] = False
        print(clip, "OK " if ok else "FAIL", k, val)
json.dump(R, open(out, "w"), indent=1, default=float); print("ALL PASS" if R["pass"] else "SOME FAIL")
