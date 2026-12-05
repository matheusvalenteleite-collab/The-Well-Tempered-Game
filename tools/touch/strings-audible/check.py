#!/usr/bin/env python3
"""D1522-D1529, THE AUDIBLE BOW's listening page: machine checks (sessions cannot hear). usage: check.py <render dir> <out.json>
Clips (render.sh): change, violin, lifted (O old, N audible bow), still (O, N still thumb, M moving thumb), bass (O, N floor, F no floor).
1 notes: the player's line ALONE sounds as notes in every variant (per written note >= 0.3 s a clear peak at its pitch, >= 10 dB over the
  band around it, on >= 90%); hiss (above 6 kHz) < 5%; not silent; no clipping; the band's notes identical; the player's note starts identical.
2 the claim heard, by the audible-margin bar: a dip at least 6 dB deep and 30 ms long alone, 4 dB in the mix (per claim below).
3 nothing masked: every other line's clear share >= 50% and within 10 points of O's; the band's level within 1.5 dB across variants.
"""
import json, sys, numpy as np
SR = 32000
d, out = sys.argv[1], sys.argv[2]
CLIPS = {"change": ("wtc1f04", 4, "ON"), "violin": ("bwv772", 0, "ON"), "lifted": ("wtc1f04", 4, "ON"),
         "still": ("wtc1f04", 0, "ONM"), "bass": ("wtc1f04", 4, "ONF"),
         "smooth": ("wtc1f04", 0, "STCD")}  # D1560-D1562: S still rings off, T still on the floor, C moving before, D moving smoothed
only = sys.argv[3:] or [c for c in CLIPS if c != "smooth"]
def load(clip, k):
    j = json.load(open(f"{d}/{CLIPS[clip][0]}-{clip}-{k}.json")); s = np.fromfile(f"{d}/{CLIPS[clip][0]}-{clip}-{k}.f32", dtype=np.float32).reshape(-1, 2)
    j["x"] = s.mean(axis=1); j["peak"] = float(np.abs(s).max()); return j
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
db = lambda v: 20 * np.log10(max(v, 1e-9))
def clear(x, t0, t1, m):
    i0, i1 = int(t0 * SR), int(t1 * SR); seg = x[i0:i1]
    if len(seg) < 256: return -99
    n = 1 << int(np.ceil(np.log2(max(len(seg), 4096)))) + 1
    S = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), n)); res = SR / n; best = -99
    for h in (1, 2):
        f = hz(m) * h; k = int(round(f / res)); w = max(1, int(f * 0.03 / res))
        pk = S[max(0, k - w):k + w + 1].max(); band = S[int(f * 0.5 / res):int(f * 2 / res)]
        best = max(best, db(pk) - db(np.median(band)))
    return best
def pband(x, t0, t1, m):
    """the player's own pitch in the mix: power at its fundamental and 2nd harmonic (+-3%), dB (the band's other pitches left out)."""
    i0, i1 = int(t0 * SR), int(t1 * SR); seg = x[max(0, i0):i1]
    if len(seg) < 256: return -99.0
    S = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))) ** 2; f = np.fft.rfftfreq(len(seg), 1 / SR)
    return 10 * np.log10(max(1e-18, sum(S[(f > hz(m) * h * 0.97) & (f < hz(m) * h * 1.03)].sum() for h in (1, 2))))
def rms(x, t0, t1):
    seg = x[max(0, int(t0 * SR)):int(t1 * SR)]; return float(np.sqrt(np.mean(seg ** 2))) if len(seg) else 0.0
def env(x, step=0.0025, win=0.005):  # level in dB every 2.5 ms
    n = int(step * SR); w = int(win * SR); e = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, "same"))[::n]
    return 20 * np.log10(np.maximum(e, 1e-9))
def dips(xa, xb, ts, look=0.15):
    """B against A after each time t: the deepest dB and how long B stays >= 6 dB (4 in the mix: the caller) under A."""
    ea, eb = env(xa), env(xb); out = []
    for t in ts:
        i0, i1 = int((t - 0.01) / 0.0025), int((t + look) / 0.0025); dd = eb[i0:i1] - ea[i0:i1]
        out.append((float(dd.min()), dd))
    return out
R = {"clips": {}, "pass": True}
for clip in only:
    pid, P, VS = CLIPS[clip]; r = {}
    V = {v: load(clip, v) for v in VS}; L = {v: load(clip, f"{v}-alone") for v in VS}
    for v in VS:
        for j in (V[v], L[v]):
            if j.get("error"): sys.exit(f"{clip} {v}: {j['error']}")
    B = VS[0]; f0 = V[B]["first"]; sc = V[B]["score"]  # the file starts at the first note: file time = score time = an event's time less `first`
    mine = [n for n in sc[P] if n[1] - n[0] >= 0.3]
    for v in VS:
        x = L[v]["x"]; cl = [clear(x, a + 0.05, b - 0.02, m) for a, b, m in mine]
        sh = float(np.mean(np.array(cl) >= 10)); hi = np.abs(np.fft.rfft(x)); f = np.fft.rfftfreq(len(x), 1 / SR)
        hiss = float((hi[f > 6000] ** 2).sum() / (hi ** 2).sum()); tot = rms(x, 0, len(x) / SR)
        r[f"1 {v} alone: notes clear ({len(mine)} notes)"] = [round(sh, 3), sh >= 0.9]
        r[f"1 {v} alone: hiss share"] = [round(hiss, 4), hiss < 0.05]
        r[f"1 {v} alone: not silent (rms dBFS)"] = [round(db(tot), 1), tot > 1e-3]
        r[f"1 {v} mix: no clipping (peak)"] = [round(V[v]["peak"], 3), V[v]["peak"] < 1.0]
    band = lambda v: sorted((round(n["midi"], 2), round(n["at"], 2)) for n in V[v]["notes"] if n["gain"] > 1e-4)
    r["1 all notes identical in every variant (none added)"] = [len(band(B)), all(band(v) == band(B) for v in VS)]
    st = lambda v: sorted(round(n["at"], 2) for n in L[v]["notes"] if n["gain"] > 1e-4)
    r["1 player's note starts identical (none re-struck)"] = [len(st(B)), all(st(v) == st(B) for v in VS)]
    # 2 the claim
    if clip in ("change", "violin", "lifted"):
        ts = sorted(float(t) - f0 for t, k in (L["N"]["passes"] or {}).items() if k in ("change", "lifted"))
        for lbl, A, B, bar in (("alone", L["O"]["x"], L["N"]["x"], 6), ("mix", V["O"]["x"], V["N"]["x"], 4)):
            ds = dips(A, B, ts); deep = [m for m, _ in ds]; ms = [float((dd <= -bar).sum() * 2.5) for _, dd in ds]
            heard = float(np.mean([m <= -bar for m in deep])) if ds else 0
            need = (lambda i: deep[i] <= -bar and ms[i] >= 30) if lbl == "alone" else (lambda i: deep[i] <= -bar)
            sh = float(np.mean([need(i) for i in range(len(ds))])) if ds else 0
            r[f"2 N {lbl}: {'bow lifted and set down' if clip == 'lifted' else 'bow change'} heard at each of {len(ts)} ({bar} dB{' and 30 ms' if lbl == 'alone' else ''}; share >= 80%)"] = [
                {"share": round(sh, 2), "median dB": round(float(np.median(deep)), 1) if deep else None, "median ms": round(float(np.median(ms)), 1)}, sh >= 0.8]
        if clip == "lifted":  # the bite: the new note's first 60 ms, its level and brightness (above 2 kHz) against O's
            bl, bh = [], []
            for t in ts:
                bl.append(db(rms(L["N"]["x"], t + 0.03, t + 0.09)) - db(rms(L["O"]["x"], t + 0.03, t + 0.09)))
                def hb(x):
                    seg = x[int((t + 0.03) * SR):int((t + 0.09) * SR)]; S = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))) ** 2; ff = np.fft.rfftfreq(len(seg), 1 / SR)
                    return 10 * np.log10(max(S[ff > 2000].sum() / max(S.sum(), 1e-20), 1e-12))
                bh.append(hb(L["N"]["x"]) - hb(L["O"]["x"]))
            r["2 N alone: the bite (info: level and brightness of the attack against O, dB)"] = [{"level": round(float(np.median(bl)), 1), "bright": round(float(np.median(bh)), 1)}, True]
    if clip in ("still", "bass"):
        lng = [n for n in sc[P] if n[1] - n[0] >= 1.2]
        endl = lambda x, n: db(rms(x, n[1] - 0.35, n[1] - 0.05))
        startl = lambda x, n: db(rms(x, n[0] + 0.02, n[0] + 0.12))
        for v in VS[1:]:
            for lbl, X, Y in (("alone", L, L), ("mix", V, V)):
                e = [endl(X[v]["x"], n) - endl(X["O"]["x"], n) for n in lng]
                r[f"2 {v} {lbl}: long notes' ends against O ({len(lng)} notes, dB, median)"] = [round(float(np.median(e)), 1), True]
            s = [startl(L[v]["x"], n) - startl(L["O"]["x"], n) for n in sc[P] if n[1] - n[0] >= 0.3]
            r[f"2 {v} alone: every note starts as loud as O's (D1529; worst dB >= -3)"] = [round(float(min(s)), 1), min(s) >= -3]
        if clip == "still":
            for lbl, X, bar in (("alone", L, 6), ("mix: its own pitch", V, 4)):
                f = endl if lbl == "alone" else (lambda x, n: pband(x, n[1] - 0.35, n[1] - 0.05, n[2]))
                e = float(np.median([f(X["N"]["x"], n) - f(X["M"]["x"], n) for n in lng]))
                r[f"2 {lbl}: a still thumb rings off, a moving one keeps the note (N's ends under M's, median dB <= -{bar})"] = [round(e, 1), e <= -bar]
        else:
            for lbl, X, bar in (("alone", L, 6), ("mix: its own pitch", V, 4)):
                f = endl if lbl == "alone" else (lambda x, n: pband(x, n[1] - 0.35, n[1] - 0.05, n[2]))
                e = float(np.median([f(X["F"]["x"], n) - f(X["N"]["x"], n) for n in lng]))
                r[f"2 {lbl}: the floor holds the bass (F's ends under N's, median dB <= -{bar})"] = [round(e, 1), e <= -bar]
    if clip == "smooth":  # D1560-D1561: the shake = dips inside a held note; D1562: the still top line's floor
        held = [n for n in sc[P] if n[1] - n[0] >= 0.6]
        def shake(x):
            e = env(x, 0.005, 0.03); ev, jit, at = 0, [], []
            for a, b, m in held:
                seg = e[int((a + 0.15) / 0.005):int((b - 0.05) / 0.005)]
                if len(seg) < 8: continue
                # against the LOCAL level (median of the 0.3 s around it): a sudden dip counts, the gesture's slow swell does not
                loc = np.array([np.median(seg[max(0, i - 30):i + 31]) for i in range(len(seg))]); low = seg <= loc - 6; run = 0
                for i, z in enumerate(low):
                    run = run + 1 if z else 0
                    if run == 6: ev += 1; at.append((a + 0.15 + i * 0.005, m))  # >= 30 ms at least 6 dB under the local level
                l20 = seg[::4]; jit += list(np.abs(np.diff(l20)))
            return ev, float(np.percentile(jit, 90)) if jit else 0.0, at
        sv = {v: shake(L[v]["x"]) for v in VS}
        for v in VS: r[f"2 {v} alone: shake (sudden dips >= 6 dB/30 ms under the local level inside {len(held)} held notes; level step p90 per 20 ms, dB)"] = [{"dips": sv[v][0], "p90": round(sv[v][1], 2), "at": [round(t, 2) for t, _ in sv[v][2]]}, True]
        r["2 alone: D smoother than C (D's dips <= a third of C's and none at most 1 per 4 notes; p90 lower by >= 1 dB)"] = [
            {"C": sv["C"][:2], "D": sv["D"][:2]}, sv["D"][0] <= max(len(held) // 4, sv["C"][0] // 3) and sv["C"][1] - sv["D"][1] >= 1]
        mx = [pband(V["D"]["x"], t - 0.03, t + 0.01, m) - pband(V["C"]["x"], t - 0.03, t + 0.01, m) for t, m in sv["C"][2]]
        e = float(np.median(mx)) if mx else 0.0
        r[f"2 mix: its own pitch: C's dips filled in D (median over {len(mx)} dips, dB >= 4)"] = [round(e, 1), e >= 4]
        lng = [n for n in sc[P] if n[1] - n[0] >= 1.2]; endl = lambda x, n: db(rms(x, n[1] - 0.35, n[1] - 0.05))
        for lbl, X, bar in (("alone", L, 6), ("mix: its own pitch", V, 4)):
            f = endl if lbl == "alone" else (lambda x, n: pband(x, n[1] - 0.35, n[1] - 0.05, n[2]))
            e = float(np.median([f(X["S"]["x"], n) - f(X["T"]["x"], n) for n in lng]))
            r[f"2 {lbl}: the floor holds a still top line (S's ends under T's, {len(lng)} long notes, median dB <= -{bar})"] = [round(e, 1), e <= -bar]
            e2 = float(np.median([f(X["T"]["x"], n) - f(X["D"]["x"], n) for n in lng]))
            r[f"2 {lbl}: (info) still on the floor against moving: T's ends against D's, median dB"] = [round(e2, 1), True]
    # 3 masking
    for v in VS:
        for k, notes in enumerate(sc):
            if k == P: continue
            ns = [n for n in notes if n[1] - n[0] >= 0.3]
            if not ns: continue
            sh = float(np.mean([clear(V[v]["x"], a + 0.05, b - 0.02, m) >= 10 for a, b, m in ns]))
            shO = float(np.mean([clear(V[B]["x"], a + 0.05, b - 0.02, m) >= 10 for a, b, m in ns]))
            r[f"3 {v} mix: line {k} clear share (O's {round(shO, 2)})"] = [round(sh, 3), sh >= 0.5 and sh >= shO - 0.10]
    def bandlvl(v):
        n = min(len(V[v]["x"]), len(L[v]["x"])); return db(np.sqrt(np.mean((V[v]["x"][:n] - L[v]["x"][:n]) ** 2)))
    bl = {v: round(bandlvl(v), 2) for v in VS}
    r["3 band level dBFS (mix less player)"] = [bl, max(bl.values()) - min(bl.values()) <= 1.5]
    R["clips"][clip] = r; R["clips"][clip + "_pass"] = all(ok for _, ok in r.values())
    for k, (val, ok) in r.items():
        if not ok: R["pass"] = False
        print(clip, "OK  " if ok else "FAIL", k, val)
json.dump(R, open(out, "w"), indent=1, default=float); print("ALL PASS" if R["pass"] else "SOME FAIL")
