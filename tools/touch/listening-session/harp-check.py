"""THE HARPIST'S DAMPING machine check (D1880): the A/B/C clips of docs/reports/INSTRUMENT-NEXT.md.
Usage: python3 harp-check.py <dir>   (renders <piece>-<off|clash|resonant>[-solo].f32 + .json with SCORE=1; the -solo ones are the harp ALONE)
Per piece and variant, FAIL on:
 (1) count: the clip's written harp notes (json score) fewer than 20, or the solo's note onsets heard < 60% of them;
 (2) pitch: the harp alone does not sound at its written pitches (a peak within 40 cents of the written fundamental or its octave,
     within 15 dB of the strongest, in >= 80% of the notes 30-150 ms after the onset), or is noise (spectral flatness > 0.2), or silent;
 (3) differ: B/C must ring where they claim to: in the harp alone, across each leap of a third or more (no clash rule stops it), the
     previous note's fundamental 40-150 ms into the next note is >= 3 dB above A's (median); and across each step (B/C damp it as A does)
     it is no more than 3 dB above A's (the clash damping heard, not a pedal held down);
 (3b) C differs from B: the residual of C less B, the harp alone, is above -25 dB of B;
 (4) mask: every other line in the full mix still sounds at its written pitches as often as in A (no more than 5 points worse), and the
     lowest line's rate >= 70% (the bass stays audible).
Exit 1 on any failure."""
import sys, json, glob, os
import numpy as np
SR = 32000
HARP = {"bwv903-2": [1], "bwv988-05": [0, 1], "bwv906-1": [1]}
SOLO = {"bwv903-2": 1, "bwv988-05": 0, "bwv906-1": 1}
def load(p): return np.fromfile(p, dtype='<f4').reshape(-1, 2).mean(1)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def spec(x, a, b):
    s = x[int(a * SR):int(b * SR)]
    if len(s) < 256: return None, None
    n = 1 << int(np.ceil(np.log2(len(s) * 4)))
    m = np.abs(np.fft.rfft(s * np.hanning(len(s)), n)); f = np.fft.rfftfreq(n, 1 / SR)
    return f, m
def pitched(x, on, end, midi):
    f, m = spec(x, on + 0.03, min(on + 0.15, max(end, on + 0.09)))
    if f is None: return False
    band = (f > 40) & (f < 8000); top = m[band].max()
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
    # the level (dB) of a pitch's fundamental (or, under 120 Hz, its octave: the harp's low strings' fundamental is weak) in a window
    f, m = spec(x, a, b)
    if f is None: return -120.0
    f0 = hz(midi) * (2 if hz(midi) < 120 else 1); k = (f > f0 * 2 ** (-40 / 1200)) & (f < f0 * 2 ** (40 / 1200))
    return float(20 * np.log10(m[k].max() + 1e-9))
def lvl(x, a, b):
    s = x[int(a * SR):int(b * SR)]
    return 10 * np.log10((s ** 2).mean() + 1e-12) if len(s) else -120
d = sys.argv[1]; fail = []; rep = []
for pc in HARP:
    J = {v: json.load(open(f"{d}/{pc}-{v}.json")) for v in ("off", "clash", "resonant")}
    X = {v: load(f"{d}/{pc}-{v}.f32") for v in J}
    S = {v: load(f"{d}/{pc}-{v}-solo.f32") for v in J}
    sv = SOLO[pc]; notes = J["off"]["score"][sv]
    pairs = [(a, b) for a, b in zip(notes, notes[1:]) if b[0] - a[1] < 0.02 and b[0] + 0.15 < b[1] + 0.3]
    leaps = [(a, b) for a, b in pairs if abs(b[2] - a[2]) >= 3 and abs(b[2] - a[2]) % 12 not in (0, 1, 2, 10, 11)]
    steps = [(a, b) for a, b in pairs if abs(b[2] - a[2]) in (1, 2)]
    def held(x, pp): return float(np.median([at(x, b[0] + 0.04, b[0] + 0.15, a[2]) for a, b in pp])) if pp else None
    L0, T0 = held(S["off"], leaps), held(S["off"], steps)
    for v in J:
        sc = J[v]["score"]; nh = sum(len(sc[i]) for i in HARP[pc])
        ok_on = onsets(S[v]); pr = np.mean([pitched(S[v], *n) for n in notes]); fl = flat(S[v]); rms = lvl(S[v], 0, len(S[v]) / SR)
        line = f"{pc} {v}: harp notes {nh} (solo onsets heard {ok_on}/{len(notes)}), solo pitch {pr:.0%}, flatness {fl:.3f}, level {rms:.1f} dB"
        if nh < 20 or ok_on < 0.6 * len(notes): fail.append(f"{pc} {v} count")
        if pr < 0.8 or fl > 0.2 or rms < -60: fail.append(f"{pc} {v} pitch/noise/silence")
        if v != "off":
            l, t = held(S[v], leaps), held(S[v], steps)
            line += f", previous note ringing on through a leap {l - L0:+.1f} dB vs A ({len(leaps)} leaps), through a step {t - T0:+.1f} dB ({len(steps)} steps)"
            if l - L0 < 3: fail.append(f"{pc} {v} does not ring")
            if t - T0 > 3: fail.append(f"{pc} {v} steps not damped")
        if v == "resonant":  # C claims more than B (rests ring, two beats): the two must differ, not only both from A
            n = min(len(S["clash"]), len(S[v])); dd = 10 * np.log10(((S[v][:n] - S["clash"][:n]) ** 2).mean() / (S["clash"][:n] ** 2).mean())
            line += f", C vs B residual {dd:.1f} dB"
            if dd < -25: fail.append(f"{pc} C same as B")
        real = [i for i, vn in enumerate(sc) if len(vn) > 1]
        low = min(real, key=lambda i: np.median([n[2] for n in sc[i]]))
        for i, vn in enumerate(sc):
            if i in HARP[pc] or i not in real: continue
            r = np.mean([pitched(X[v], *n) for n in vn]); r0 = np.mean([pitched(X["off"], *n) for n in vn])
            line += f"; line {i} heard at pitch {r:.0%} (A {r0:.0%})"
            if r < r0 - 0.05: fail.append(f"{pc} {v} masks line {i}")
            if i == low and r < 0.7: fail.append(f"{pc} {v} bass {r:.0%}")
        if len(HARP[pc]) > 1:  # two harps: each harp in the full mix still heard at pitch
            for i in HARP[pc]:
                r = np.mean([pitched(X[v], *n) for n in sc[i]]); r0 = np.mean([pitched(X["off"], *n) for n in sc[i]])
                line += f"; harp {i} in the mix {r:.0%} (A {r0:.0%})"
                if r < r0 - 0.05: fail.append(f"{pc} {v} masks harp {i}")
                if i == low and r < 0.7: fail.append(f"{pc} {v} bass {r:.0%}")
        rep.append(line)
print("\n".join(rep)); print("FAIL: " + "; ".join(fail) if fail else "PASS")
sys.exit(1 if fail else 0)
