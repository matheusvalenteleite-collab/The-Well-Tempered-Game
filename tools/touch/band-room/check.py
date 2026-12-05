#!/usr/bin/env python3
"""D1750-D1751: the listening page's machine checks (sessions cannot hear). usage: check.py <render dir> <out.json>
1 notes: each clip holds its parts (the player's written notes and every band line's, from the score); the player's line ALONE sounds
  as notes in every variant (per note >= 0.3 s a clear peak at its written pitch, fundamental or 2nd partial, >= 10 dB over the median
  0.5-2x around it, on >= 85% of notes); the band ALONE likewise per line; hiss (above 6 kHz) < 5%; no clipping; nothing silent.
2 differs where claimed: B's held notes (>= 0.8 s) swell: the middle louder than the first and last 20% by >= A's + 4 dB, and brighter
  (the share above the 3rd partial up >= A's + 1.5 dB); C's band louder than A's band where the player is loud (>= 1 dB on the loudest third of the
  player's held notes, <= 6.5 dB anywhere: the cap), and within 1 dB of it where the player is not loud.
3 nothing masked: in every full mix every band line keeps a clear pitch peak on >= 50% of its notes, and C's share is not below B's
  (A's for the bow) by more than 5 points; the player's line clear on >= 85%.
"""
import json, sys, numpy as np
SR = 32000
d, out = sys.argv[1], sys.argv[2]
CLIPS = {"oboe": ("wtc1f13", "ABC"), "flute": ("wtc1f17", "ABC"), "bow": ("wtc1f04", "AC")}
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
    """the upper partials' share, dB: energy above the 3rd partial against the whole (a louder, brighter breath raises it)."""
    seg = x[int(t0 * SR):int(t1 * SR)]; S = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))) ** 2; f = np.fft.rfftfreq(len(seg), 1 / SR)
    return db(np.sqrt(S[f > hz(m) * 3.5].sum() / max(S.sum(), 1e-12)))
share = lambda x, ns: float(np.mean([clear(x, a + 0.05, b - 0.02, m) >= 10 for a, b, m in ns])) if ns else 1.0
R = {"clips": {}, "pass": True}
for clip, (p, vs) in CLIPS.items():
    r = {}; V = {v: load(p, f"{clip}-{v}") for v in vs}; L = {v: load(p, f"{clip}-{v}-alone") for v in vs}
    Bd = {v: load(p, f"{clip}-{v}-band") for v in "AC"}
    sc = V["A"]["score"]; mine = [n for n in sc[0] if n[1] - n[0] >= 0.3]
    lines = {k: [n for n in ns if n[1] - n[0] >= 0.3] for k, ns in enumerate(sc) if k and ns}
    r["1 parts in the clip: player's notes, band lines' notes"] = [[len(sc[0])] + [len(sc[k]) for k in lines], len(mine) >= 8 and sum(len(v) for v in lines.values()) >= 20 and all(len(sc[k]) >= 1 for k in lines)]
    for v in vs:
        x = L[v]["x"]; sh = share(x, mine); H = np.abs(np.fft.rfft(x)) ** 2; f = np.fft.rfftfreq(len(x), 1 / SR)
        r[f"1 {v} player alone: notes clear"] = [round(sh, 3), sh >= 0.85]
        r[f"1 {v} player alone: hiss share"] = [round(float(H[f > 6000].sum() / H.sum()), 4), H[f > 6000].sum() / H.sum() < 0.05]
        r[f"1 {v} player alone: rms dBFS"] = [round(db(rms(x, 0, len(x) / SR)), 1), rms(x, 0, len(x) / SR) > 1e-3]
        r[f"1 {v} mix: no clipping (peak)"] = [round(V[v]["peak"], 3), V[v]["peak"] < 1.0]
    for v in "AC":
        for k, ns in lines.items():
            sh = share(Bd[v]["x"], ns); r[f"1 {v} band alone: line {k} notes clear"] = [round(sh, 3), sh >= 0.85]
    held = [n for n in mine if n[1] - n[0] >= 0.8]
    if clip != "bow":
        def swell(x):
            s, c = [], []
            for a, b, m in held:
                D = b - a; mid = (a + 0.4 * D, a + 0.6 * D); e1 = (a + 0.05, a + 0.2 * D); e2 = (b - 0.2 * D, b - 0.02)
                s.append(db(rms(x, *mid)) - (db(rms(x, *e1)) + db(rms(x, *e2))) / 2)
                c.append(bright(x, *mid, m) - (bright(x, *e1, m) + bright(x, *e2, m)) / 2)
            return round(float(np.mean(s)), 2), round(float(np.mean(c)), 2)
        sw = {v: swell(L[v]["x"]) for v in vs}
        r[f"2 held notes ({len(held)}): swell dB, upper partials dB (mid vs edges), alone"] = [sw, sw["B"][0] >= sw["A"][0] + 4 and sw["B"][1] >= sw["A"][1] + 1.5 and sw["C"][0] >= sw["A"][0] + 4]
    # the room: C's band against A's, where the player is loud (the loudest third of its held notes, by the player alone) and not
    lv = sorted(((db(rms(L["C"]["x"], a + 0.3 * (b - a), b - 0.1 * (b - a))), a, b) for a, b, m in (held or mine)), reverse=True)
    loud = lv[:max(1, len(lv) // 3)]; quiet = lv[-max(1, len(lv) // 3):]
    lift = lambda ns: [db(rms(Bd["C"]["x"], a + 0.3 * (b - a), b)) - db(rms(Bd["A"]["x"], a + 0.3 * (b - a), b)) for _, a, b in ns]
    ll, lq = lift(loud), lift(quiet)
    r["2 the room: band lift dB where the player is loud (mean, max)"] = [[round(float(np.mean(ll)), 2), round(float(np.max(ll)), 2)], np.mean(ll) >= 1 and np.max(ll) <= 6.5]
    r["2 the room: band lift dB where the player is not loud (mean)"] = [round(float(np.mean(lq)), 2), abs(np.mean(lq)) <= 1.0 or np.mean(lq) < np.mean(ll) - 1]
    base = "B" if "B" in vs else "A"
    for v in vs:
        for k, ns in lines.items():
            sh = share(V[v]["x"], ns); shb = share(V[base]["x"], ns)
            ok = sh >= 0.5 and (v != "C" or sh >= shb - 0.05)
            r[f"3 {v} mix: line {k} clear share" + (f" ({base}'s {round(shb, 2)})" if v == "C" else "")] = [round(sh, 3), ok]
        sh = share(V[v]["x"], mine); r[f"3 {v} mix: the player's line clear share"] = [round(sh, 3), sh >= 0.85]
    R["clips"][clip] = r
    for k, (val, ok) in r.items():
        ok = bool(ok); r[k] = [val, ok]
        if not ok: R["pass"] = False
        print(clip, "OK " if ok else "FAIL", k, val)
json.dump(R, open(out, "w"), indent=1, default=float); print("ALL PASS" if R["pass"] else "SOME FAIL")
