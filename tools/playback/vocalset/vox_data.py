"""Tuning cents (measured, as D305's: the median of YIN over 1-3 s of each decoded MP3) of the 20 vowel sets,
as the lines for sampled.ts's tuning table, and the 3.25 s length lines for its length table.
python -I vox_data.py [public/samples] > snippet.ts"""
import glob, os, re, sys
import numpy as np, librosa
SR = 44100
NAMES = ["C", "Cs", "D", "Ds", "E", "F", "Fs", "G", "Gs", "A", "As", "B"]
root = sys.argv[1] if len(sys.argv) > 1 else "public/samples"
def midi(n):
    m = re.match(r"([A-G]s?)(\d)", n)
    return NAMES.index(m[1]) + 12 * (int(m[2]) + 1)
tun, ln = [], []
for part in ("voxSop", "voxAlt", "voxTen", "voxBas"):
    for v in "aeiou":
        fol = f"{part}_{v}"
        rows = []
        for f in sorted((q for q in glob.glob(f"{root}/{fol}/*.mp3") if not q.endswith("pack.mp3")), key=lambda p: midi(os.path.basename(p)[:-4])):
            n = os.path.basename(f)[:-4]
            if n == "pack": continue
            y, _ = librosa.load(f, sr=SR, mono=True)
            f0 = librosa.yin(y[SR:3 * SR], fmin=40, fmax=1500, sr=SR, frame_length=4096)
            rows.append(f"{n}: {1200 * np.log2(np.median(f0) / (440 * 2 ** ((midi(n) - 69) / 12))):.1f}".replace("-0.0", "0"))
        tun.append(f"  {fol}: {{ {', '.join(rows)} }},")
        ln.append(f"  {fol}: Object.fromEntries((SAMPLE_MANIFEST.{fol}?.notes ?? []).map((n) => [n, 3.25])),")
print("// tuning table (cents)"); print("\n".join(tun)); print("// length table (s)"); print("\n".join(ln))
