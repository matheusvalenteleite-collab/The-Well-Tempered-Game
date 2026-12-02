"""check.py: D1364, the machine check of a POP CHOIR piece (CLAUDE.md's listening-page rule; D1360's test, as a tool).

  python3 -I tools/playback/popchoir/check.py <score dir> <id> <files dir> [step ...]

For each step and line: its track (<step>-solo-v<k>.ogg) alone, against the line's notes (score.cjs's <id>-<step>.json, PRE_S before
tick 0). Each note's middle (30-70%, at least 60 ms) is a pass when (1) the spectral test: the written pitch's harmonic salience beats a
semitone and a whole tone either side and the octave below, and is at least 0.7 of the octave above's; or else (2) the pitch track (pyin)
over the note is voiced and its median within 50 cents of the written pitch (the singers' vibrato). A line passes with PASS_SHARE of its
notes (realised ornaments' short notes are not counted). Also: each track present at the step's length, not silent, the lines' voiced
levels within LEVEL_DB of each other (none buried). Prints a line per step and line; exit 1 if any fails. Writes <score dir>/<id>-check.json.
"""
import sys, os, json, subprocess
import numpy as np

SR = 24000
PRE_S = 0.5
PASS_SHARE = 0.85
LEVEL_DB = 3.0
STEPS = ["slow", "default", "fast"]


def load(path):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).astype(np.float64)


def sec_at(d, tick):
    SA, Q = d["secAt"], d["tpq"] // 4
    i = min(int(tick // Q), len(SA) - 2)
    return SA[i] + (SA[i + 1] - SA[i]) * (tick - i * Q) / Q


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def salience(spec, freqs, m):
    s = 0.0
    f0 = hz(m)
    for h in range(1, 6):
        f = f0 * h
        if f > SR / 2 - 200:
            break
        lo, hi = f * 2 ** (-40 / 1200), f * 2 ** (40 / 1200)
        band = spec[(freqs >= lo) & (freqs <= hi)]
        s += (band.max() if len(band) else 0.0) / h ** 0.5
    return s


def spectral_ok(seg, m):
    n = 1 << max(13, int(np.ceil(np.log2(len(seg)))))
    spec = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), n))
    freqs = np.fft.rfftfreq(n, 1 / SR)
    w = salience(spec, freqs, m)
    rivals = [salience(spec, freqs, m + d) for d in (-2, -1, 1, 2, -12)]
    return w > max(rivals) and w >= 0.7 * salience(spec, freqs, m + 12)


def pyin_ok(seg, m):
    import librosa
    f0, vf, _ = librosa.pyin(seg.astype(np.float32), fmin=max(50, hz(m) / 1.6), fmax=min(2000, hz(m) * 1.6), sr=SR, frame_length=1024, hop_length=128)
    ok = ~np.isnan(f0)
    if ok.sum() < max(3, 0.5 * len(f0)):
        return False
    return abs(100 * (np.median(librosa.hz_to_midi(f0[ok])) - m)) <= 50


def check_line(x, d, k):
    notes = d["voices"][k]["notes"]
    res = {"notes": 0, "spectral": 0, "pitch": 0, "miss": []}
    for n in notes:
        t0, t1 = sec_at(d, n[0]) + PRE_S, sec_at(d, n[0] + n[1]) + PRE_S
        if len(n) > 4 and n[4] == "m" and t1 - t0 < 0.1:
            continue
        a, b = t0 + 0.3 * (t1 - t0), t0 + 0.7 * (t1 - t0)
        if b - a < 0.06:
            c = (t0 + t1) / 2
            a, b = c - 0.03, c + 0.03
        seg = x[int(a * SR):int(b * SR)]
        if len(seg) < 64:
            continue
        res["notes"] += 1
        if spectral_ok(seg, n[2]):
            res["spectral"] += 1
            continue
        a2, b2 = t0 + 0.15 * (t1 - t0), t1 - 0.15 * (t1 - t0)
        if b2 - a2 < 0.1:
            c = (t0 + t1) / 2
            a2, b2 = c - 0.05, c + 0.05
        if pyin_ok(x[max(0, int(a2 * SR)):int(b2 * SR)], n[2]):
            res["pitch"] += 1
        else:
            res["miss"].append([n[0], n[2]])
    res["share"] = (res["spectral"] + res["pitch"]) / max(1, res["notes"])
    return res


def voiced_db(x):
    fr = x[: len(x) // 2400 * 2400].reshape(-1, 2400)
    r = np.sqrt((fr ** 2).mean(1))
    act = r[r > r.max() * 0.1]
    return 20 * np.log10(np.sqrt((act ** 2).mean()) + 1e-12)


def main(sdir, pid, fdir, steps):
    out, bad = {}, False
    ix = json.load(open(os.path.join(fdir, "index.json")))
    for step in steps:
        d = json.load(open(os.path.join(sdir, f"{pid}-{step}.json")))
        out[step] = {}
        lv = []
        for k in range(len(d["voices"])):
            p = os.path.join(fdir, f"{step}-solo-v{k}.ogg")
            if not os.path.exists(p):
                print(step, k, "MISSING")
                bad = True
                continue
            x = load(p)
            length_ok = abs(len(x) / SR - ix[step]["len"]) < 0.05
            r = check_line(x, d, k)
            r["voiced_db"] = round(voiced_db(x), 1)
            r["length_ok"] = bool(length_ok)
            lv.append(r["voiced_db"])
            ok = r["share"] >= PASS_SHARE and length_ok and r["voiced_db"] > -60
            r["pass"] = bool(ok)
            bad |= not ok
            out[step][k] = {kk: vv for kk, vv in r.items() if kk != "miss"} | {"miss": r["miss"][:40]}
            print(f"{pid} {step:7s} line {k}: {r['spectral'] + r['pitch']}/{r['notes']} ({100 * r['share']:.0f}%: spectral {r['spectral']}, pitch track {r['pitch']}) level {r['voiced_db']} dB {'ok' if ok else 'FAIL'}")
        spread = max(lv) - min(lv) if lv else 0
        out[step]["level_spread_db"] = round(spread, 1)
        if spread > LEVEL_DB:
            print(f"{pid} {step}: lines' levels spread {spread:.1f} dB FAIL")
            bad = True
    out["pass"] = not bad
    json.dump(out, open(os.path.join(sdir, f"{pid}-check.json"), "w"), indent=1)
    print(pid, "PASS" if not bad else "FAIL")
    return 0 if not bad else 1


if __name__ == "__main__":
    a = sys.argv[1:]
    sys.exit(main(a[0], a[1], a[2], a[3:] or STEPS))
