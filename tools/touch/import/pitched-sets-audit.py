#!/usr/bin/env python3
# D1269: every pitched sample set in public/samples checked for the corruption that made the Hofner set noise: each note decoded, the normalized
# autocorrelation peak within 10% of its period measured over 0.2-0.6 s (0.1-0.4 s when the file is short); a set is reported by its median, its lowest
# note and the share of notes under 0.3 (noise scores 0.02-0.1). Unpitched sets (drum kits, consonants, noisy percussion) are not notes and are left out.
# usage: python3 -I tools/touch/import/pitched-sets-audit.py [set ...]
import os, re, subprocess, sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
SR = 22050
N = {"C": 0, "Cs": 1, "D": 2, "Ds": 3, "E": 4, "F": 5, "Fs": 6, "G": 7, "Gs": 8, "A": 9, "As": 10, "B": 11}
root = "public/samples"
def midi(n):
    m = re.match(r"^([A-G]s?)(-?\d)(?:-v\d+)?$", n)
    return None if not m else N[m.group(1)] + 12 * (int(m.group(2)) + 1)
def per(path, md):
    r = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
    x = np.frombuffer(r.stdout, dtype=np.float32).astype(float)
    if len(x) < 0.3 * SR: return None
    a, b = (0.2, 0.6) if len(x) > 0.7 * SR else (0.05, min(0.35, len(x) / SR - 0.02))
    s = x[int(a * SR):int(b * SR)]; s = s - s.mean()
    if np.sqrt((s ** 2).mean()) < 1e-4: return None
    T = SR / (440 * 2 ** ((md - 69) / 12)); n = len(s); X = np.fft.rfft(s, 2 * n); ac = np.fft.irfft(X * np.conj(X))[:n]; ac = ac / ac[0]
    lo, hi = int(T * 0.9), min(n - 2, int(T * 1.1) + 2)
    return float(ac[lo:hi].max()) if hi > lo else None
sets = sys.argv[1:] or sorted(d for d in os.listdir(root) if os.path.isdir(f"{root}/{d}") and d != "drums" and not d.startswith("voxCons_"))
for st in sets:
    files = [(f, midi(f[:-4])) for f in sorted(os.listdir(f"{root}/{st}")) if f.endswith(".mp3") and f != "pack.mp3"]
    files = [(f, m) for f, m in files if m is not None]
    if not files: continue
    with ThreadPoolExecutor(6) as ex: res = list(ex.map(lambda fm: per(f"{root}/{st}/{fm[0]}", fm[1]), files))
    v = [(r, f) for r, (f, _) in zip(res, files) if r is not None]
    if not v: print(f"{st:22} {len(files):3} notes: nothing measurable"); continue
    vals = [r for r, _ in v]; low = min(v)
    print(f"{st:22} {len(files):3} notes  median {np.median(vals):.2f}  lowest {low[0]:.2f} ({low[1]})  under 0.3: {sum(r < 0.3 for r in vals)}")
