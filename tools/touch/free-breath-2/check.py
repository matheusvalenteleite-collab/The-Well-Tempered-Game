#!/usr/bin/env python3
"""FREE BREATH 2 (trial): the listening page's machine checks (sessions cannot hear). usage: check.py <render dir> <out.json>
1 notes: each clip holds its parts (the player's written notes and every band line's); the player's line ALONE sounds as notes in A and
  B (per note >= 0.3 s a clear peak at its written pitch, fundamental or 2nd partial, >= 10 dB over the median 0.5-2x around it, on
  >= 85% of notes); hiss (above 6 kHz) < 5%; not silent; no clipping in the mix.
2 B differs from A where it claims to, on the held notes (>= 0.8 s, swelled soft-loud-soft by the script), the player alone:
  the colour follows the breath more (the upper partials' share, middle against the first and last 20%, up >= A's + 1.5 dB);
  the flute's pitch rises with the breath (middle minus edges >= A's + 3 cents, interpolated peak at the fundamental); and B is
  not A (the difference >= -20 dB of A).
3 nothing masked: in the full mixes every band line keeps a clear pitch peak on >= 50% of its notes, B's share not below A's by more
  than 5 points; the player's line clear on >= 85%.
"""
import json, sys, numpy as np
SR = 32000
d, out = sys.argv[1], sys.argv[2]
CLIPS = {"oboe": "wtc1f13", "flute": "wtc1f17"}
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
db = lambda v: 20 * np.log10(max(v, 1e-9))
def load(p, k):
    j = json.load(open(f"{d}/{p}-{k}.json")); s = np.fromfile(f"{d}/{p}-{k}.f32", dtype=np.float32).reshape(-1, 2)
    j["x"] = s.mean(axis=1); j["peak"] = float(np.abs(s).max()); return j
def clear(x, t0, t1, m):
    seg = x[int(t0 * SR):int(t1 * SR)]; n = 1 << int(np.ceil(np.log2(max(len(seg), 4096)))) + 1
    S = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), n)); res = SR / n; best = -99
    for h in (1, 2):
        f = hz(m) * h; k = int(round(f / res)); w = max(1, int(f * 0.03 / res))
        best = max(best, db(S[max(0, k - w):k + w + 1].max()) - db(np.median(S[int(f * 0.5 / res):int(f * 2 / res)])))
    return best
def rms(x, t0, t1):
    seg = x[int(t0 * SR):int(t1 * SR)]; return float(np.sqrt(np.mean(seg ** 2))) if len(seg) else 0.0
def bright(x, t0, t1, m):
    seg = x[int(t0 * SR):int(t1 * SR)]; S = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))) ** 2; f = np.fft.rfftfreq(len(seg), 1 / SR)
    return db(np.sqrt(S[f > hz(m) * 3.5].sum() / max(S.sum(), 1e-12)))
def pitch(x, t0, t1, m):
    """cents from the written pitch: the strongest bin within +-60 cents of the fundamental, refined by a parabola (log magnitude)."""
    seg = x[int(t0 * SR):int(t1 * SR)]; n = 1 << 18
    S = np.log(np.abs(np.fft.rfft(seg * np.hanning(len(seg)), n)) + 1e-12); res = SR / n; f0 = hz(m)
    lo, hi = int(f0 * 2 ** (-0.05) / res), int(f0 * 2 ** 0.05 / res); k = lo + int(np.argmax(S[lo:hi]))
    a, b, c = S[k - 1], S[k], S[k + 1]; dk = 0.5 * (a - c) / (a - 2 * b + c)
    return 1200 * np.log2((k + dk) * res / f0)
share = lambda x, ns: float(np.mean([clear(x, a + 0.05, b - 0.02, m) >= 10 for a, b, m in ns])) if ns else 1.0
R = {"clips": {}, "pass": True}
for clip, p in CLIPS.items():
    r = {}; V = {v: load(p, f"{clip}-{v}") for v in "AB"}; L = {v: load(p, f"{clip}-{v}-alone") for v in "AB"}
    sc = V["A"]["score"]; mine = [n for n in sc[0] if n[1] - n[0] >= 0.3]
    lines = {k: [n for n in ns if n[1] - n[0] >= 0.3] for k, ns in enumerate(sc) if k and ns}
    r["1 parts in the clip: player's notes, band lines' notes"] = [[len(sc[0])] + [len(sc[k]) for k in lines], len(mine) >= 8 and sum(len(v) for v in lines.values()) >= 20]
    for v in "AB":
        x = L[v]["x"]; sh = share(x, mine); H = np.abs(np.fft.rfft(x)) ** 2; f = np.fft.rfftfreq(len(x), 1 / SR)
        r[f"1 {v} player alone: notes clear"] = [round(sh, 3), sh >= 0.85]
        r[f"1 {v} player alone: hiss share"] = [round(float(H[f > 6000].sum() / H.sum()), 4), H[f > 6000].sum() / H.sum() < 0.05]
        r[f"1 {v} player alone: rms dBFS"] = [round(db(rms(x, 0, len(x) / SR)), 1), rms(x, 0, len(x) / SR) > 1e-3]
        r[f"1 {v} mix: no clipping (peak)"] = [round(V[v]["peak"], 3), V[v]["peak"] < 1.0]
    held = [n for n in mine if n[1] - n[0] >= 0.8]
    def contrast(x, fn):
        out = []
        for a, b, m in held:
            D = b - a; mid = (a + 0.4 * D, a + 0.6 * D); e1 = (a + 0.05, a + 0.2 * D); e2 = (b - 0.2 * D, b - 0.02)
            out.append(fn(x, *mid, m) - (fn(x, *e1, m) + fn(x, *e2, m)) / 2)
        return round(float(np.mean(out)), 2)
    swell = {v: contrast(L[v]["x"], lambda x, a, b, m: db(rms(x, a, b))) for v in "AB"}
    col = {v: contrast(L[v]["x"], bright) for v in "AB"}
    r[f"2 held notes ({len(held)}): swell dB mid vs edges, alone (reported)"] = [swell, len(held) >= 3]
    r["2 colour follows the breath: upper partials dB mid vs edges, alone"] = [col, col["B"] >= col["A"] + 1.5]
    if clip == "flute":
        pc = {v: contrast(L[v]["x"], pitch) for v in "AB"}
        r["2 pitch follows the breath: cents mid vs edges, alone"] = [pc, pc["B"] >= pc["A"] + 3]
    a, b = L["A"]["x"], L["B"]["x"]; n = min(len(a), len(b)); dif = 10 * np.log10(np.mean((a[:n] - b[:n]) ** 2) / np.mean(a[:n] ** 2) + 1e-12)
    r["2 B is not A: difference dB of A, alone"] = [round(float(dif), 1), dif >= -20]
    for v in "AB":
        for k, ns in lines.items():
            sh = share(V[v]["x"], ns); sha = share(V["A"]["x"], ns)
            r[f"3 {v} mix: line {k} clear share" + (f" (A's {round(sha, 2)})" if v == "B" else "")] = [round(sh, 3), sh >= 0.5 and (v == "A" or sh >= sha - 0.05)]
        sh = share(V[v]["x"], mine); r[f"3 {v} mix: the player's line clear share"] = [round(sh, 3), sh >= 0.85]
    R["clips"][clip] = r
    for k, (val, ok) in r.items():
        ok = bool(ok); r[k] = [val, ok]
        if not ok: R["pass"] = False
        print(clip, "OK " if ok else "FAIL", k, val)
json.dump(R, open(out, "w"), indent=1, default=float); print("ALL PASS" if R["pass"] else "SOME FAIL")
