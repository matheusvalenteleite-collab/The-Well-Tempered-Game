#!/usr/bin/env python3
"""D1479: the two-thumb bow page's machine checks (sessions cannot hear). usage: check_passes.py <render dir> <out.json>
Variants (render-passes.sh): T the free bow before the passes, R every thumb →, L every thumb ←, C toward each other, D away.
1 notes: the player's line ALONE sounds as notes in every variant (D1475's test: per written note >= 0.3 s a clear peak at its pitch,
  >= 10 dB over the band around it, on >= 90%); hiss (above 6 kHz) < 5%; not silent; no clipping; the band's notes identical in all.
2 the joins are what each pass claims (the player alone; each pass's kind from the render's own log; the envelope around the new
  note's start in frames of two periods of the lower pitch). The controls are the same notes played otherwise: R and L swap flow
  and louré at every pass, and T is the plain slur the owner heard on D1475's page (whose own joins already dip 5-9 dB on the
  cello). Flow and louré: their dip below the old note within 1 dB of T's on average, 3 dB at worst. On-string change: 3 dB deeper
  than flow at the same notes on average, and a re-attack of 4 dB. Lifted: a gap 6 dB deeper than flow on average and deeper at
  every note, except after a bounced note (shorter than 0.3 s: its spiccato rings on through the gap, as a bounced string does;
  counted). Louré: a pulse, its swell (the loudest 20 ms in its first 0.3 s or half, against its own level from half to nine
  tenths) 1.5 dB over flow's at the same notes on average. Every variant has the passes it claims.
3 nothing masked: in each mix every other line keeps a clear pitch (share within 10 points of T's and >= 50%), the player's line too
  (>= 90%); the band's level (the mix less the player) within 1.5 dB across the variants.
"""
import json, sys, numpy as np
SR = 32000; VS = "TRLCD"
d, out = sys.argv[1], sys.argv[2]
def load(k):
    j = json.load(open(f"{d}/wtc1f04-{k}.json")); s = np.fromfile(f"{d}/wtc1f04-{k}.f32", dtype=np.float32).reshape(-1, 2)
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
def env(x, t0, t1, fr=0.005):
    return np.array([db(rms(x, t, t + fr)) for t in np.arange(t0, t1, fr)])
def joins(L):
    """each pass: (kind, clip time of the new note's start)"""
    off = L["preroll"] - L["first"]; return [(k, float(t) + off) for t, k in (L["passes"] or {}).items() if k]
def measure(x, t, f0, n=0.6):
    """the envelope in frames of two periods of the lower pitch (at least 10 ms; hop 2.5 ms) from 5 ms before the new note to 140 ms
    after: `dip` its lowest against the quieter neighbour (the 80 ms before; the new note's 150-250 ms), `reatt` the rise within 60 ms
    after the lowest, `swell` the loudest 20 ms in the first 0.3 s against the 80 ms before."""
    fr = max(0.01, 2 / f0); pre = db(rms(x, t - 0.09, t - 0.01)); post = db(rms(x, t + 0.15, t + 0.25))
    e = np.array([db(rms(x, u, u + fr)) for u in np.arange(t - 0.005, t + 0.14 - fr, 0.0025)]); lo = int(np.argmin(e))
    after = e[lo:lo + 24].max()
    w = max(0.02, fr); body = db(rms(x, t + 0.5 * n, t + 0.9 * n))
    sw = max(db(rms(x, u, u + w)) for u in np.arange(t, t + min(0.3, n / 2), 0.005)) - body
    return {"dip": float(e.min() - min(pre, post)), "dipPre": float(e.min() - pre), "reatt": float(after - e.min()), "swell": float(sw)}
R = {"clips": {}, "pass": True}
for clip in ("cello", "violin"):
    r = {}; V = {v: load(f"{clip}-{v}") for v in VS}; L = {v: load(f"{clip}-{v}-alone") for v in VS}
    P = {"cello": 4, "violin": 0}[clip]; sc = V["T"]["score"]; mine = [n for n in sc[P] if n[1] - n[0] >= 0.3]
    for v in VS:
        x = L[v]["x"]; cl = [clear(x, a + 0.05, b - 0.02, m) for a, b, m in mine]
        sh = float(np.mean(np.array(cl) >= 10)); hi = np.abs(np.fft.rfft(x)); f = np.fft.rfftfreq(len(x), 1 / SR)
        hiss = float((hi[f > 6000] ** 2).sum() / (hi ** 2).sum())
        r[f"1 {v} alone: notes clear"] = [round(sh, 3), sh >= 0.9]; r[f"1 {v} alone: hiss share"] = [round(hiss, 4), hiss < 0.05]
        r[f"1 {v} alone: not silent (rms dBFS)"] = [round(db(rms(x, 0, len(x) / SR)), 1), rms(x, 0, len(x) / SR) > 1e-3]
        r[f"1 {v} mix: no clipping (peak)"] = [round(V[v]["peak"], 3), V[v]["peak"] < 1.0]
    band = lambda v: sorted((round(n["midi"], 2), round(n["at"] - V[v]["first"], 2)) for n in V[v]["notes"] if n["gain"] > 1e-4)
    r["1 band notes identical in all"] = [len(band("T")), all(band(v) == band("T") for v in VS)]
    # 2 joins
    M = {}
    for v in "RLCD":
        for k, t in joins(L[v]):
            at = [n for n in sc[P] if abs(n[0] - t) < 0.03]; bf = [n for n in sc[P] if abs(n[1] - t) < 0.03]
            f0 = hz(min([n[2] for n in at + bf] or [60])); nl = at[0][1] - at[0][0] if at else 0.6
            T = measure(L["T"]["x"], t, f0, nl)
            M.setdefault(k, []).append({"v": v, "t": round(t, 3), **measure(L[v]["x"], t, f0, nl), "dipT": T["dipPre"]})
    kinds = {v: sorted(set(k for k, _ in joins(L[v]))) for v in "RLCD"}
    r["2 passes per variant"] = [kinds, set(kinds["R"]) == {"flow", "loure"} and set(kinds["L"]) == {"flow", "loure"} and kinds["C"] == ["change"] and kinds["D"] == ["lifted"]]
    fl, lo, ch, li = M.get("flow", []), M.get("loure", []), M.get("change", []), M.get("lifted", [])
    # the controls: T's slur at the same note, and flow at the same note (R and L swap flow and louré at every pass)
    ft = {j["t"]: j for j in fl}
    def vs(js, key, f):
        return [f(j, ft[j["t"]]) for j in js if j["t"] in ft]
    mean = lambda xs: float(np.mean(xs)) if xs else float("nan")
    for nm, js in (("flow", fl), ("loure", lo)):
        dd = [j["dipPre"] - j["dipT"] for j in js]
        r[f"2 {nm}: its dip against T's slur (mean, worst dB; >= -1, >= -3)"] = [[round(mean(dd), 1), round(min(dd), 1)], mean(dd) >= -1 and min(dd) >= -3]
    dd = vs(ch, "dipPre", lambda j, f: f["dipPre"] - j["dipPre"])
    r["2 change: deeper than flow at the same notes (mean dB, pairs; >= 3)"] = [[round(mean(dd), 1), len(dd)], mean(dd) >= 3]
    r["2 change: a re-attack (smallest rise dB; >= 4)"] = [round(min(j["reatt"] for j in ch), 1), min(j["reatt"] for j in ch) >= 4]
    # a lifted change after a bounced note (under PASS.spiccS: the spiccato recording rings on, as a bounced string does) is not gapped
    sp = lambda j: any(abs(n[1] - j["t"]) < 0.03 and n[1] - n[0] < 0.3 for n in sc[P])
    lg = [j for j in li if not sp(j)]
    dd = vs(lg, "dipPre", lambda j, f: f["dipPre"] - j["dipPre"])
    r["2 lifted (not after a bounced note): gap deeper than flow (mean dB >= 6, every one >= 1; pairs)"] = [[round(mean(dd), 1), round(min(dd), 1) if dd else None, len(dd)], bool(dd) and mean(dd) >= 6 and min(dd) >= 1]
    r["2 lifted: after a bounced note (info: the bounce rings on)"] = [len(li) - len(lg), True]
    lt = {j["t"]: j["swell"] for j in lo}; pr = [lt[j["t"]] - j["swell"] for j in fl if j["t"] in lt]
    if pr: r["2 loure: a pulse, its swell over flow's at the same notes (mean dB, pairs; >= 1.5)"] = [[round(float(np.mean(pr)), 2), len(pr)], float(np.mean(pr)) >= 1.5]
    R.setdefault("joins", {})[clip] = M
    lv = {v: round(db(rms(L[v]["x"], mine[0][0], mine[-1][1])), 1) for v in VS}
    r["2 player's level alone dBFS (info)"] = [lv, True]
    # 3 masking
    for v in VS:
        for k, notes in enumerate(sc):
            if k == P or not notes: continue
            ns = [n for n in notes if n[1] - n[0] >= 0.3]
            if not ns: continue
            sh = float(np.mean([clear(V[v]["x"], a + 0.05, b - 0.02, m) >= 10 for a, b, m in ns]))
            shT = float(np.mean([clear(V["T"]["x"], a + 0.05, b - 0.02, m) >= 10 for a, b, m in ns]))
            r[f"3 {v} mix: line {k} clear share (T's {round(shT, 2)})"] = [round(sh, 3), sh >= 0.5 and sh >= shT - 0.10]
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
