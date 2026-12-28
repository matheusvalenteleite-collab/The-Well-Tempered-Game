"""Compare two recorded sets (reference, now). Exit 1 and name every sound, screen or backdrop that differs."""
import json, os, sys, wave
import numpy as np
from PIL import Image
a, b = sys.argv[1:3]
bad = []; counts = {}
def names(d, sub): return set(os.listdir(f"{d}/{sub}")) if os.path.isdir(f"{d}/{sub}") else set()
def pair(sub):
    x, y = names(a, sub), names(b, sub); counts[sub] = len(x)
    if not x: bad.append(f"{sub}: the reference is empty")
    bad.extend(f"{sub}/{n}: only in one of the two" for n in sorted(x ^ y))
    return sorted(x & y)
def pcm(f):
    with wave.open(f) as w: return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float)
for n in pair("audio"):
    x, y = pcm(f"{a}/audio/{n}"), pcm(f"{b}/audio/{n}")
    if not x.any(): bad.append(f"audio/{n}: the reference is silent")
    if len(x) != len(y): bad.append(f"audio/{n}: length {len(x)} against {len(y)}"); continue
    d = abs(x - y).max()
    if d > 2: bad.append(f"audio/{n}: differs by up to {d:.0f} of 32768, first at {np.argmax(abs(x - y) > 2) / 24000:.2f} s")
for n in pair("screens"):
    x, y = (np.asarray(Image.open(f"{d}/screens/{n}").convert("RGB")).astype(int) for d in (a, b))
    if x.shape != y.shape: bad.append(f"screens/{n}: size"); continue
    d = (abs(x - y).max(axis=2) > 8).sum()
    if d: bad.append(f"screens/{n}: {d} pixels differ")
x, y = (json.load(open(f"{d}/backdrops.json")) for d in (a, b)); counts["backdrops"] = len(x)
bad.extend(f"backdrop {k}" for k in sorted(set(x) | set(y)) if x.get(k) != y.get(k))
print("compared:", ", ".join(f"{v} {k}" for k, v in counts.items()))
print("\n".join(bad) if bad else "nothing changed"); print("DIFFERENT" if bad else "SAME"); sys.exit(bool(bad))
