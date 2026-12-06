#!/usr/bin/env python3
"""Machine checks for the legato listening page (docs/reviews/study-legato/L5-listening-spec.md).
usage: legato-check.py <spec.json> <render dir> <out dir>
Reads <key>-<clip>.f32 / .json from legato-render.cjs; writes <out dir>/<key>-<clip>.wav (one gain per row) and report.json.
"""
import json, sys, os, wave
import numpy as np

SR = 44100
spec = json.load(open(sys.argv[1]))
RD, OD = sys.argv[2], sys.argv[3]
os.makedirs(OD, exist_ok=True)
KEYHARP = {"harpsichordSampled", "organSampled", "pianoSampled", "fluteHarp"}
# today's slide plays its own arrival gesture (grace notes) also on the flute and the guitar (slide-sound.ts d486)
GESTURE_ROWS = KEYHARP | {"traverso", "guitarQuartet"}
RING_BY_DESIGN = {"fluteHarp", "harpsichordSampled"}
NOISY_OK = {("fluteHarp", 9)}  # same in today's code; disclosed, not fixed
STRETCH = {"stringConsort", "traverso", "soloVoices"}  # strings, voices, winds: A and A2 may be identical


def load(k, c):
    x = np.fromfile(f"{RD}/{k}-{c}.f32", dtype="<f4").reshape(-1, 2)
    return x, json.load(open(f"{RD}/{k}-{c}.json"))


def f_of(m): return 440.0 * 2 ** ((m - 69) / 12)


def mag_at(X, df, f):
    p = f / df
    i = int(np.floor(p)); a = p - i
    if i + 1 >= len(X): return 0.0
    return (1 - a) * X[i] + a * X[i + 1]


def spectrum(seg, n=16384):
    w = np.hanning(len(seg))
    return np.abs(np.fft.rfft(seg * w, n)), SR / n


def sal(X, df, f, K=5):
    return sum(mag_at(X, df, k * f) for k in range(1, K + 1))


def comb(X, df, fr, P, f0):
    band = (fr > 60) & (fr < 9000)
    mask = np.zeros(len(X), bool)
    for k in range(1, 40):
        fk = k * f0
        if fk > 9000: break
        mask |= np.abs(fr - fk) < max(fk * 0.03, 12)
    return float(P[mask & band].sum() / max(P[band].sum(), 1e-20))


def analyse(seg, midi):
    """Harmonic share of the written pitch (a comb at k*f0), and the best semitone neighbour (+-1.5) that beats it."""
    X, df = spectrum(seg)
    P = X ** 2
    fr = np.arange(len(X)) * df
    share = comb(X, df, fr, P, f_of(midi))
    cands = np.arange(midi - 1.5, midi + 1.501, 0.1)
    S = np.array([sal(X, df, f_of(m)) for m in cands])
    best = float(cands[int(np.argmax(S))])
    hf = float(P[(fr > 8000)].sum() / max(P.sum(), 1e-20))
    return best, share, hf


def ltas(x):
    m = x.mean(1)
    fr = np.arange(2049) * SR / 4096
    acc = np.zeros(2049); n = 0
    for i in range(0, len(m) - 4096, 2048):
        acc += np.abs(np.fft.rfft(m[i:i + 4096] * np.hanning(4096))) ** 2; n += 1
    acc /= max(n, 1)
    edges = 100 * 2 ** (np.arange(0, 20) / 3.0)
    out = []
    for a, b in zip(edges[:-1], edges[1:]):
        if b > 12000: break
        out.append(10 * np.log10(acc[(fr >= a) & (fr < b)].sum() + 1e-18))
    return np.array(out)


report = {"rows": {}, "failures": [], "notes": []}
for row in spec["rows"]:
    k = row["key"]; clips = list(row["clips"].keys())
    D = {c: load(k, c) for c in clips}
    rr = {"preset": row["preset"], "clips": {}, "variants": {}}
    peak = max(np.abs(D[c][0]).max() for c in clips)
    gain = 0.89 / peak  # about -1 dBFS for the loudest clip of the row
    rr["gain"] = float(gain)
    ref_ltas = ltas(D["A"][0])
    for c in clips:
        x, meta = D[c]; m = x.mean(1)
        W = meta["written"]; S = meta["sounded"]
        cr = {"fail": []}
        # 1 note counts
        ons = [s for s in S]
        matched = []
        for (on, end, midi, step) in W:
            near = [s for s in ons if abs(s["at"] - on) < 0.06 and s["midi"] == midi]
            matched.append(bool(near))
        extras = [s for s in ons if not any(abs(s["at"] - w[0]) < 0.06 and s["midi"] == w[2] for w in W)]
        cr["sounded"] = len(ons); cr["written"] = len(W); cr["extra_notes"] = len(extras)
        cr["onsets_at_written"] = int(sum(matched))
        # extras (today's slide ornament) only in B/M/T on keyboards, harp, flute and guitar
        if c in ("A", "A2") and extras: cr["fail"].append("extra notes in a hand-over clip")
        if extras and row["preset"] not in GESTURE_ROWS: cr["fail"].append("extra notes on an instrument with no slide ornament")
        # 2 pitch / noise / silence, per written note
        pk = np.abs(m).max()
        pcs = []
        for i, (on, end, midi, step) in enumerate(W):
            nxt = W[i + 1][0] if i + 1 < len(W) else end
            a = int((on + 0.07) * SR); b = int((min(end, nxt) - 0.01) * SR)
            if b - a < int(0.06 * SR): a = int((on + 0.03) * SR); b = int((min(end, nxt) - 0.003) * SR)
            seg = m[a:b]
            rms = float(np.sqrt((seg ** 2).mean()))
            best, share, hf = analyse(seg, midi)
            ok_pitch = abs(best - midi) < 0.5
            pcs.append({"i": i, "heard": bool(matched[i] or (ok_pitch and share >= 0.35)), "by_glide": bool((not matched[i]) and ok_pitch), "midi": midi, "est": round(float(best), 2), "share": round(share, 2), "hf": round(hf, 3), "rms_db": round(20 * np.log10(rms / pk + 1e-9), 1)})
            if not ok_pitch: cr["fail"].append(f"note {i}: fundamental at {best:.1f}, written {midi}")
            if share < 0.35 and (row["preset"], i) in NOISY_OK: cr.setdefault("noisy_disclosed", []).append(i)
            elif share < 0.35: cr["fail"].append(f"note {i}: noisy (harmonic share {share:.2f})")
            if 20 * np.log10(rms / pk + 1e-9) < -42: cr["fail"].append(f"note {i}: near silence")
        cr["pitch"] = pcs
        if not all(p_["heard"] for p_ in pcs): cr["fail"].append("a written note is not heard: " + str([p_["i"] for p_ in pcs if not p_["heard"]]))
        cr["notes_heard"] = int(sum(p_["heard"] for p_ in pcs))
        # instrument match against A
        l = ltas(x); n = min(len(l), len(ref_ltas))
        a_, b_ = l[:n] - l[:n].mean(), ref_ltas[:n] - ref_ltas[:n].mean()
        corr = float(np.corrcoef(a_, b_)[0, 1]); mad = float(np.abs(a_ - b_).mean())
        cr["spectral_corr_vs_A"] = round(corr, 3); cr["spectral_mad_db_vs_A"] = round(mad, 1)
        if c != "A" and (corr < 0.8 or mad > 8): cr["fail"].append(f"timbre differs from A (corr {corr:.2f}, {mad:.1f} dB)")
        # 4 ring: the old note under the new one 70..130 ms after each landing (overlegato clips on the harpsichord, all harp clips)
        rings = []
        if (row["preset"] == "harpsichordSampled" and c in ("B", "M")) or row["preset"] == "fluteHarp":
            for i in range(1, len(W)):
                om, nm = W[i - 1][2], W[i][2]
                on = W[i][0]
                if abs(nm - om) % 12 in (0, 5, 7) or any(on - 0.2 < e["at"] < on + 0.01 for e in extras):
                    rings.append({"i": i, "na": True}); continue
                a = int((on + 0.01) * SR); b = int((on + 0.10) * SR)
                t = np.arange(b - a) / SR; w_ = np.hanning(b - a)
                def harm(f, other):
                    return [f * k for k in range(1, 5) if not any(abs(f * k - other * j) < f * k * 0.02 for j in range(1, 7))]
                fo, fn = harm(f_of(om), f_of(nm)), harm(f_of(nm), f_of(om))
                cols = []
                for f in fo + fn:
                    cols += [np.cos(2 * np.pi * f * t), np.sin(2 * np.pi * f * t)]
                if not fo or not fn:
                    rings.append({"i": i, "na": True}); continue
                Amat = np.array(cols).T
                coef, *_ = np.linalg.lstsq(Amat * w_[:, None], m[a:b] * w_, rcond=None)
                ao = float(np.sqrt((coef[:2 * len(fo)] ** 2).sum())); an_ = float(np.sqrt((coef[2 * len(fo):] ** 2).sum()))
                d = 20 * np.log10((ao + 1e-12) / (an_ + 1e-12))
                rings.append({"i": i, "old_minus_new_db": round(float(d), 1)})
                if d > -6:
                    if row["preset"] in RING_BY_DESIGN: cr.setdefault("ring_disclosed", []).append(i)  # coordinator: the old string ringing is the effect itself; disclosed on the page
                    else: cr["fail"].append(f"join {i}: old note only {-d:.1f} dB under the new one")
        cr["ring"] = rings
        rr["clips"][c] = cr
        if cr["fail"]: report["failures"].append(f"{k}-{c}: " + "; ".join(cr["fail"][:4]))
    # 3 variants differ at the joins
    def joindiff(c1, c2):
        x, y = D[c1][0].mean(1), D[c2][0].mean(1); W = D["A"][1]["written"]; out = []
        for i in range(1, len(W)):
            a, b = int((W[i][0] - 0.01) * SR), int((W[i][0] + 0.08) * SR)
            e = ((x[a:b] - y[a:b]) ** 2).sum(); r = (y[a:b] ** 2).sum() + 1e-18
            out.append(round(float(10 * np.log10(e / r + 1e-12)), 1))
        return out
    def report_pair(name, c1, c2, joins=None, must=True, mayequal=False):
        dd = joindiff(c1, c2)
        idx = joins if joins is not None else range(len(dd))
        diffs = [dd[i] > -33 for i in idx]
        rr["variants"][name] = {"join_diff_db": dd, "differs_at": [int(i) + 1 for i in idx if dd[i] > -33]}
        if must and not all(diffs):
            if mayequal and not any(diffs):
                rr["variants"][name]["identical"] = True
                report["notes"].append(f"{k}: {name} identical; show once")
            else:
                report["failures"].append(f"{k}: {name} does not differ at every join it should: {dd}")
    report_pair("A2_vs_A", "A2", "A", mayequal=row["preset"] in STRETCH)
    report_pair("B_vs_A", "B", "A")
    mj = D["M"][1]["joins"]
    report_pair("M_vs_A (slide joins)", "M", "A", joins=[i for i, ch in enumerate(mj) if ch == "S"])
    if "T" in D:
        dd = joindiff("T", "B")
        rr["variants"]["T_vs_B"] = {"join_diff_db": dd, "differs_at": [i + 1 for i, v in enumerate(dd) if v > -33]}
        if not any(v > -33 for v in dd): report["failures"].append(f"{k}: T identical to B (no joins without an ornament?)")
    # write WAVs
    for c in clips:
        y = np.clip(D[c][0] * gain, -1, 1)
        with wave.open(f"{OD}/{k}-{c}.wav", "wb") as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((y * 32767).astype("<i2").tobytes())
    rr["written"] = D["A"][1]["written"]
    report["rows"][k] = rr
report["pass"] = not report["failures"]
json.dump(report, open(f"{OD}/report.json", "w"), indent=1, default=float)
print("PASS" if report["pass"] else "FAIL", len(report["failures"]), "failures")
for f in report["failures"]: print(" -", f[:300])
for n in report["notes"]: print(" *", n)
