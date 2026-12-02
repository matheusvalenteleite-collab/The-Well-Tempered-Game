"""Checks of the built choir sets (D1253): decoding, pitch, K-level, vowel formants, singers per note.
python -I check_choir.py [public/samples] [REPORT_DIR]      (REPORT_DIR: where build_choir.py wrote report-*.json; default: samples dir's ../..)
Also writes the registration snippet's data: `python -I check_choir.py ... --snippet > choir-snippet.ts`."""
import glob, json, os, re, subprocess, sys, collections
import numpy as np, librosa
SR = 44100
NAMES = ["C", "Cs", "D", "Ds", "E", "F", "Fs", "G", "Gs", "A", "As", "B"]
args = [a for a in sys.argv[1:] if not a.startswith("--")]
root = args[0] if args else "public/samples"
rep = args[1] if len(args) > 1 else "."
SNIP = "--snippet" in sys.argv
PARTS = {"S": "voxSop", "A": "voxAlt", "T": "voxTen", "B": "voxBas"}


def midi(n):
    m = re.match(r"([A-G]s?)(\d)", n)
    return NAMES.index(m[1]) + 12 * (int(m[2]) + 1)


def kweight(a):
    from scipy.signal import lfilter
    def shelf(f0, G, Q):
        K = np.tan(np.pi * f0 / SR); Vh = 10 ** (G / 20); Vb = Vh ** 0.4996667741545416
        a0 = 1 + K / Q + K * K
        return [(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0]
    b, aa = shelf(1681.974450955533, 3.999843853973347, 0.7071752369554196)
    a = lfilter(b, aa, a)
    K = np.tan(np.pi * 38.13547087602444 / SR); Q = 0.5003270373238773
    d = 1 + K / Q + K * K
    return lfilter([1, -2, 1], [1, 2 * (K * K - 1) / d, (1 - K / Q + K * K) / d], a)


def kdb(a):
    return float(10 * np.log10((kweight(a) ** 2).mean() + 1e-12))


def formants(y):
    y = librosa.resample(y, orig_sr=SR, target_sr=11025)
    y = np.append(y[0], y[1:] - 0.97 * y[:-1])
    fr = librosa.util.frame(y, frame_length=1024, hop_length=512).T * np.hanning(1024)
    A = np.mean([librosa.lpc(f, order=14) for f in fr if np.abs(f).max() > 1e-6], axis=0)
    r = np.roots(A); r = r[np.imag(r) > 0]
    f = np.angle(r) * 11025 / (2 * np.pi); bw = -np.log(np.abs(r)) * 11025 / np.pi
    k = np.argsort(f); f, bw = f[k], bw[k]
    return f[(f > 200) & (bw < 400)][:2]


def files(folder):
    return sorted((q for q in glob.glob(f"{root}/{folder}/*.mp3") if not q.endswith("pack.mp3")), key=lambda p: midi(os.path.basename(p)[:-4]))


tun, ln, lines = {}, {}, []
res = collections.defaultdict(list)
for P, pref in PARTS.items():
    allk = []
    for v in "aeiou":
        fol = f"voxChoir{P}_{v}"
        rows, ks = [], []
        for f in files(fol):
            n = os.path.basename(f)[:-4]
            y, _ = librosa.load(f, sr=SR, mono=True)  # (decoding itself: a failure raises)
            f0 = librosa.yin(y[SR:3 * SR], fmin=40, fmax=1500, sr=SR, frame_length=4096)
            c = 1200 * np.log2(np.median(f0) / (440 * 2 ** ((midi(n) - 69) / 12)))
            k = kdb(y[int(.2 * SR):int(3.1 * SR)])
            fm = formants(y[int(.5 * SR):int(3 * SR)])
            if len(fm) >= 2:
                res[(P, v)].append(fm[:2])
            rows.append(f"{n}: {c:.1f}".replace("-0.0", "0")); ks.append(k); res[("cents", P)].append(abs(c))
            res[("dur", P)].append(len(y) / SR)
        tun[fol] = rows; allk += ks
        ln[fol] = len(rows)
        res[("kspread_vowel", P)].append(max(ks) - min(ks))
    res[("kmean", P)] = np.mean(allk); res[("kspread", P)] = max(allk) - min(allk)
if not SNIP:
    for P in PARTS:
        print(f"part {P}: worst |tuning| {max(res[('cents', P)]):.1f} cents, mean {np.mean(res[('cents', P)]):.1f}; K-level mean {res[('kmean', P)]:.2f} dB, spread within a vowel set <= {max(res[('kspread_vowel', P)]):.2f} dB, over the 5 vowels {res[('kspread', P)]:.2f} dB; length median {np.median(res[('dur', P)]):.2f} s")
        print("   F1/F2 medians:  " + "   ".join(f"{v}: {np.median([a for a, b in res[(P, v)]]):.0f}/{np.median([b for a, b in res[(P, v)]]):.0f}" for v in "aeiou"))
    # singers per note from the reports
    for P in PARTS:
        sing, dist, takes, real = [], [], [], 0
        tot = 0
        for v in "aeiou":
            fn = f"{rep}/report-{P}-{v}.json"
            if not os.path.exists(fn): continue
            for r in json.load(open(fn)):
                if r.get("empty"): continue
                tot += 1; real += r["real"]; takes.append(len(r["takes"])); sing.append(float(np.mean(r["singers"])))
                if "singer_ids" in r: dist.append(len(r["singer_ids"]))
        print(f"part {P}: notes {tot}, real (a take within 0.5 st) {real}; takes per note median {np.median(takes)}; singers per take median {np.median(sing):.1f}" + (f"; distinct singers per note median {np.median(dist)}" if dist else ""))
else:
    print("// SAMPLE_SETS rows (as voxSop_a's)")
    for P in PARTS:
        for v in "aeiou":
            print(f'  voxChoir{P}_{v}: {{ folder: "voxChoir{P}_{v}", rate: 32000, lp: 11000, bits: 16, loop: [1.0, 3.0], chain: VOICE_CHAIN }},')
    print("// tuning table (cents)")
    for fol, rows in tun.items():
        print(f"  {fol}: {{ {', '.join(rows)} }},")
    print("// length table (s)")
    for fol in tun:
        print(f"  {fol}: Object.fromEntries((SAMPLE_MANIFEST.{fol}?.notes ?? []).map((n) => [n, 3.25])),")
