#!/usr/bin/env python3
# D1268, THE SEAT CHECK (after the Hofner seat rendered as hiss and "note counts prove the seat is busy, not that it sounds"): each seat of a piece rendered
# ALONE (tools/touch/bass-phone/render.cjs, solo = the voice) must be a pitched line: the median over 0.25 s windows of the normalized autocorrelation peak at
# a pitch lag (80-1000 Hz) at least MIN (0.45; a noise seat scores 0.05-0.1, a guitar, a Rhodes, a bass 0.85-0.99, a sung voice 0.7-0.9); and its loudness
# under the loudest seat (LU, the phone model) is printed beside it.
# usage: python3 -I tools/touch/listening-session/abbey/seat-check.py <render dir of <piece>-p0-s<voice>.wav> [min]   (exit 1 when a seat is noise)
import sys, os, re, subprocess
import numpy as np
D = sys.argv[1]; MIN = float(sys.argv[2]) if len(sys.argv) > 2 else 0.45; SR = 24000
def load(f):
    r = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32).astype(float)
def periodicity(x):
    w = int(0.25 * SR); out = []
    for i in range(0, len(x) - w, w):
        s = x[i:i + w]
        if np.sqrt((s ** 2).mean()) < 0.003: continue
        s = s - s.mean(); n = len(s); X = np.fft.rfft(s, 2 * n); ac = np.fft.irfft(X * np.conj(X))[:n]; ac = ac / ac[0]
        out.append(float(ac[int(SR / 1000):int(SR / 70)].max()))
    return float(np.median(out)) if out else 0.0
def lufs(f):
    o = subprocess.run(["ffmpeg", "-nostats", "-i", f, "-af", "highpass=f=600,highpass=f=600,ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", o); return float(m[-1]) if m else -99.0
rows = {}
for f in sorted(os.listdir(D)):
    m = re.match(r"(.+)-p0-s(\d+)\.wav$", f)
    if m: rows.setdefault(m.group(1), {})[int(m.group(2))] = (periodicity(load(f"{D}/{f}")), lufs(f"{D}/{f}"))
bad = 0
for piece, seats in sorted(rows.items()):
    top = max(v[1] for v in seats.values())
    line = []
    for v, (p, l) in sorted(seats.items()):
        flag = "" if p >= MIN else " NOISE"; bad += p < MIN
        line.append(f"v{v}: periodicity {p:.2f}, {top - l:.1f} LU under{flag}")
    print(piece, " | ".join(line))
sys.exit(1 if bad else 0)
