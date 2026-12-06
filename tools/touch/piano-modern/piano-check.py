"""A MODERN PIANIST'S TOUCH, machine check (D1881): the A/B/C clips of docs/reports/INSTRUMENT-PIANO.md.
Usage: python3 piano-check.py <dir>   (render.sh's output: <dir>/<A|B|C>/<piece>.f32 + .json, and <piece>-solo<v> = line v alone)
Per piece and variant, FAIL on:
 (1) count: the render's struck notes per line (json check) differ from the written ones, or a line alone shows < 60% of its onsets;
 (2) pitch: a line alone does not sound at its written pitches (a peak within 40 cents of the fundamental or its octave, within
     15 dB of the strongest, 30-150 ms after the onset, in >= 80% of its notes), or is noise (spectral flatness > 0.2), or silent;
 (3) differ: B and C differ from A (the full mix's residual above -25 dB of A). The longer values: a note whose time to the next
     of its line (no rest between, a new pitch) is over 1.5 times the shortest note struck meanwhile in any line, and 300 ms or more
     (the rule's own test, piano-modern.ts); the running notes: the others. B lets the longer values go: the note's own fundamental
     in the last 60 ms before the next onset, the line alone, >= 2 dB below A's (median); C's pedal sounds them on to the next onset:
     the same >= 3 dB above B's; and on the running notes C is B (within 1.5 dB: no blur in the runs);
 (4) mask: every line in the full mix still sounds at its written pitches as often as in A (no more than 5 points worse), and the
     lowest line's rate >= 70% (the bass stays audible).
Exit 1 on any failure."""
import sys, json
import numpy as np
SR = 32000
PIECES = ("wtc1f01", "wtc2f14", "bwv795")
# Pieces where the page offers no C, because C there is A over again (the check says so, and the page must leave C out).
NO_C = ("bwv795",)
LONG = 0.3
def load(p): return np.fromfile(p, dtype='<f4').reshape(-1, 2).mean(1)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def spec(x, a, b):
    s = x[max(0, int(a * SR)):int(b * SR)]
    if len(s) < 256: return None, None
    n = 1 << int(np.ceil(np.log2(len(s) * 4)))
    return np.fft.rfftfreq(n, 1 / SR), np.abs(np.fft.rfft(s * np.hanning(len(s)), n))
def pitched(x, on, end, midi):
    f, m = spec(x, on + 0.03, min(on + 0.15, max(end, on + 0.09)))
    if f is None: return False
    top = m[(f > 40) & (f < 8000)].max()
    for h in (1, 2):
        f0 = hz(midi) * h; k = (f > f0 * 2 ** (-40 / 1200)) & (f < f0 * 2 ** (40 / 1200))
        if k.any() and 20 * np.log10(m[k].max() / top + 1e-12) > -15: return True
    return False
def flat(x):
    fr = 4096; r = []
    for i in range(len(x) // fr):
        s = x[i * fr:(i + 1) * fr]
        if (s ** 2).mean() < 1e-7: continue
        p = np.abs(np.fft.rfft(s * np.hanning(fr))) ** 2 + 1e-18
        r.append(np.exp(np.log(p).mean()) / p.mean())
    return float(np.median(r)) if r else 1.0
def onsets(x):
    hop = 160; n = len(x) // hop
    db = 20 * np.log10(np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-9); pk = db.max(); c = 0; last = -99
    for i in range(6, n):
        if db[i] - db[i - 6:i].min() >= 3 and db[i] > pk - 40 and i - last > 10: c += 1; last = i
    return c
def at(x, a, b, midi):
    f, m = spec(x, a, b)
    if f is None: return -120.0
    f0 = hz(midi); k = (f > f0 * 2 ** (-40 / 1200)) & (f < f0 * 2 ** (40 / 1200))
    return float(20 * np.log10(m[k].max() + 1e-9))
def lvl(x): return 10 * np.log10((x ** 2).mean() + 1e-12)
def med(v): return float(np.median(v)) if v else 0.0
d = sys.argv[1]; fail = []; rep = []
for pc in PIECES:
    J = {v: json.load(open(f"{d}/{v}/{pc}.json")) for v in "ABC"}
    X = {v: load(f"{d}/{v}/{pc}.f32") for v in "ABC"}
    sc = J["A"]["score"]; lines = [i for i, vn in enumerate(sc) if len(vn) > 1]
    S = {v: {i: load(f"{d}/{v}/{pc}-solo{i}.f32") for i in lines} for v in "ABC"}
    low = min(lines, key=lambda i: np.median([n[2] for n in sc[i]]))
    # pairs of consecutive notes of a line (no written rest between, a new pitch), longer values or running (the rule's own test)
    allv = [n for i in lines for n in sc[i]]
    def isLong(a, b):
        run = min([n[1] - n[0] for n in allv if a[0] - 1e-3 <= n[0] < b[0] - 1e-3], default=1e9)
        return b[0] - a[0] > 1.5 * run + 1e-3 and b[0] - a[0] >= LONG
    def pairs(i, long):
        return [(a, b) for a, b in zip(sc[i], sc[i][1:]) if b[0] - a[1] < 0.02 and b[2] != a[2] and isLong(a, b) == long]
    def end_of(v, long):  # the note's own fundamental just before the next onset (the line alone)
        return med([at(S[v][i], b[0] - 0.06, b[0], a[2]) for i in lines for a, b in pairs(i, long)])
    nl = sum(len(pairs(i, True)) for i in lines); nr = sum(len(pairs(i, False)) for i in lines)
    for v in "ABC":
        line = f"{pc} {v}:"
        ck = J[v]["check"]
        if any(a != b for a, b in ck.values()): fail.append(f"{pc} {v} count {ck}")
        line += " notes " + "/".join(str(ck[k][1]) for k in sorted(ck))
        for i in lines:
            x = S[v][i]; on = onsets(x); pr = np.mean([pitched(x, *n) for n in sc[i]]); fl = flat(x); r = lvl(x)
            line += f"; line {i} alone: onsets {on}/{len(sc[i])}, pitch {pr:.0%}, flatness {fl:.3f}, {r:.0f} dB"
            if on < 0.6 * len(sc[i]): fail.append(f"{pc} {v} line {i} onsets")
            if pr < 0.8 or fl > 0.2 or r < -60: fail.append(f"{pc} {v} line {i} pitch/noise/silence")
        for i in lines:
            r = np.mean([pitched(X[v], *n) for n in sc[i]]); r0 = np.mean([pitched(X["A"], *n) for n in sc[i]])
            line += f"; line {i} in the mix {r:.0%} (A {r0:.0%})"
            if r < r0 - 0.05: fail.append(f"{pc} {v} masks line {i}")
            if i == low and r < 0.7: fail.append(f"{pc} {v} bass {r:.0%}")
        if v != "A":
            n = min(len(X["A"]), len(X[v])); dd = 10 * np.log10(((X[v][:n] - X["A"][:n]) ** 2).mean() / (X["A"][:n] ** 2).mean())
            line += f"; residual vs A {dd:.1f} dB"
            if dd < -25:
                if v == "C" and pc in NO_C: line += " (C as A here: not offered on the page)"
                else: fail.append(f"{pc} {v} same as A")
        if v == "B":
            e = end_of("B", True) - end_of("A", True)
            line += f"; longer values' end vs A {e:+.1f} dB ({nl} notes)"
            if e > -2: fail.append(f"{pc} B does not let the longer values go")
        if v == "C":
            c = end_of("C", True) - end_of("B", True); r = end_of("C", False) - end_of("B", False)
            line += f"; longer values' end vs B {c:+.1f} dB ({nl} notes), runs {r:+.1f} dB ({nr} notes)"
            if c < 3: fail.append(f"{pc} C does not carry")
            if r > 1.5: fail.append(f"{pc} C blurs the runs")
        rep.append(line)
print("\n".join(rep)); print("FAIL: " + "; ".join(fail) if fail else "PASS")
sys.exit(1 if fail else 0)
