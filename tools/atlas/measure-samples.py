#!/usr/bin/env python3
"""Instrument review (D1933): machine measurements of every recorded sample folder, so quality grades rest on
evidence, not on hearing (sessions cannot hear). Reads public/samples/<folder>/*.mp3, writes
docs/catalogue/atlas/measurements.json. Per file: peak, clipping, quietest 50 ms against the loudest
50 ms, harmonic-to-noise ratio from the autocorrelation peak (hiss, breath, bow noise), onset delay (time to -20 dB of the peak: a late onset is a late note in a timing game), pitch error in cents
against the file name (autocorrelation over the steady part), 99%-energy bandwidth, truncated tail. Per folder:
medians, worst cases, and the widest gap between sampled pitches (the stretch a note may suffer).
Run: python3 tools/atlas/measure-samples.py   (needs ffmpeg and numpy; about two minutes)."""
import json, os, re, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAMPLES = os.path.join(ROOT, "public", "samples")
SR = 44100
NAMES = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}

def midi_of(name):
    m = re.match(r"^([A-G])(s|b|#)?(-?\d)", name)
    if not m: return None
    n = NAMES[m.group(1)] + (1 if m.group(2) in ("s", "#") else -1 if m.group(2) == "b" else 0)
    return 12 * (int(m.group(3)) + 1) + n

def decode(path):
    r = subprocess.run(["ffmpeg", "-v", "quiet", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
    return np.frombuffer(r.stdout, dtype=np.float32)

def f0_autocorr(x, lo, hi):
    x = x - x.mean()
    if len(x) < 2048 or np.max(np.abs(x)) < 1e-4: return None
    n = 1 << int(np.ceil(np.log2(2 * len(x))))
    X = np.fft.rfft(x * np.hanning(len(x)), n)
    ac = np.fft.irfft(np.abs(X) ** 2)[: len(x)]
    a, b = int(SR / hi), min(int(SR / lo), len(ac) - 2)
    if b <= a + 2: return None
    k = a + int(np.argmax(ac[a:b]))
    r = float(ac[k] / ac[0])
    if r < 0.3: return None
    y0, y1, y2 = ac[k - 1], ac[k], ac[k + 1]
    d = 0.5 * (y0 - y2) / (y0 - 2 * y1 + y2) if (y0 - 2 * y1 + y2) != 0 else 0
    return SR / (k + d), r

def one(path):
    name = os.path.basename(path)[:-4]
    x = decode(path)
    if len(x) < SR // 20: return {"file": name, "error": "too short"}
    peak = float(np.max(np.abs(x)))
    w = SR // 20
    nwin = len(x) // w
    rms = np.sqrt(np.mean(x[: nwin * w].reshape(nwin, w) ** 2, axis=1) + 1e-20)
    loud = float(rms.max())
    floor = float(rms.min())
    env = np.abs(x)
    thr = peak * 0.1
    onset_ms = float(np.argmax(env >= thr) / SR * 1000)
    tail_db = float(20 * np.log10(rms[-1] / loud))
    res = {"file": name, "dur": round(len(x) / SR, 2), "peakDb": round(20 * np.log10(peak + 1e-12), 1),
           "clip": int(np.sum(env > 0.999)), "floorDb": round(20 * np.log10(floor / loud), 1),
           "onsetMs": round(onset_ms, 1), "tailDb": round(tail_db, 1)}
    m = midi_of(name)
    i0 = int(np.argmax(rms))
    seg = x[i0 * w + w: i0 * w + w + int(0.5 * SR)]
    if len(seg) < SR // 10: seg = x[i0 * w: i0 * w + int(0.5 * SR)]
    if m is not None:
        f = 440 * 2 ** ((m - 69) / 12)
        res["midi"] = m
        g = f0_autocorr(seg, f / 1.6, f * 1.6)
        if g and g[0] > 0:
            c = 1200 * np.log2(g[0] / f)
            res["cents"] = round(float(c), 1)
            r = min(g[1], 0.99999)
            res["hnrDb"] = round(10 * np.log10(r / (1 - r)), 1)
    if len(seg) >= 4096:
        S = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))) ** 2
        cs = np.cumsum(S) / (S.sum() + 1e-20)
        res["bw99"] = int(np.searchsorted(cs, 0.99) * SR / 2 / len(S))
        db = 10 * np.log10(S / (S.max() + 1e-20) + 1e-20)
        above = np.where(db > -60)[0]
        res["bw60"] = int(above.max() * SR / 2 / len(S)) if len(above) else 0
    return res

def med(v): return round(float(np.median(v)), 1) if v else None

def folder(d):
    files = sorted(f for f in os.listdir(os.path.join(SAMPLES, d)) if f.endswith(".mp3"))
    out = [one(os.path.join(SAMPLES, d, f)) for f in files]
    ok = [r for r in out if "error" not in r]
    midis = sorted(set(r["midi"] for r in ok if "midi" in r))
    gaps = [b - a for a, b in zip(midis, midis[1:])]
    cents = [abs(r["cents"]) for r in ok if "cents" in r]
    octave = [r["file"] for r in ok if "cents" in r and abs(r["cents"]) > 600]
    agg = {"files": len(out), "pitches": len(midis), "maxGapSemis": max(gaps) if gaps else None,
           "medianAbsCents": med([c for c in cents if c < 600]), "worstCents": max([c for c in cents if c < 600], default=None),
           "over15c": sorted(r["file"] for r in ok if "cents" in r and 15 < abs(r["cents"]) < 600),
           "pitchUnread": sum(1 for r in ok if "midi" in r and "cents" not in r),
           "medianFloorDb": med([r["floorDb"] for r in ok]), "worstFloorDb": max([r["floorDb"] for r in ok], default=None),
           "medianHnrDb": med([r["hnrDb"] for r in ok if "hnrDb" in r]), "worstHnrDb": min([r["hnrDb"] for r in ok if "hnrDb" in r], default=None),
           "medianOnsetMs": med([r["onsetMs"] for r in ok]), "worstOnsetMs": max([r["onsetMs"] for r in ok], default=None),
           "lateOnsets": sorted(r["file"] for r in ok if r["onsetMs"] > 60),
           "medianBw99": med([r["bw99"] for r in ok if "bw99" in r]), "medianBw60": med([r["bw60"] for r in ok if "bw60" in r]),
           "clippedFiles": sorted(r["file"] for r in ok if r["clip"] > 3),
           "truncated": sorted(r["file"] for r in ok if r["tailDb"] > -30),
           "medianDur": med([r["dur"] for r in ok]), "octaveOff": octave}
    return d, {"summary": agg, "files": out}

if __name__ == "__main__":
    dirs = sorted(d for d in os.listdir(SAMPLES) if os.path.isdir(os.path.join(SAMPLES, d)) and any(f.endswith(".mp3") for f in os.listdir(os.path.join(SAMPLES, d))))
    if len(sys.argv) > 1: dirs = [d for d in dirs if d in sys.argv[1:]]
    with ProcessPoolExecutor(4) as ex: res = dict(ex.map(folder, dirs))
    dst = os.path.join(ROOT, "docs", "catalogue", "atlas", "measurements.json")
    json.dump({"_about": __doc__.strip().splitlines()[0], "folders": res}, open(dst, "w"), indent=0)
    for d, v in res.items(): print(d, json.dumps(v["summary"])[:300])
