"""PROTOTYPE (MECH.choroPerc, off by default): CHORINHO's new pandeiro, added to latinPerc beside D522's kit (D1168, D1176).

Two recordings of a real pandeiro, each cut stroke by stroke (the downloads are data, never code; the Freesound previews
were used, the originals need a login and are to replace them before release):
  SET A (MECH.choroPerc "pandeiro", files 12-30)   "pandeiro A collection" by MeanRaccoon, CC0 1.0:
            https://freesound.org/people/MeanRaccoon/sounds/844751/ (one pandeiro, stroke by stroke, Zoom H2).
  SET B (MECH.choroPerc "pandeiro2", files 102-120) "pandeiro.wav" by biancamartini, CC0 1.0:
            https://freesound.org/people/biancamartini/sounds/430766/ (a pandeiro played, 170 s; its single strokes cut
            where the next comes late enough).
D1176 (the owner, on D1168's page: "more like a drum kit than a pandeiro"): a pandeiro is its jingles (platinelas) sounding
with every stroke over a small, tight head. D1168 took MeanRaccoon's thumb strokes from 0.9-45 s, where the jingles do not
sound (1-3 % of the energy over 5 kHz: a lone low drum, 136 Hz, ringing 0.2 s); the same recording's 60-82 s has thumb
strokes WITH the jingles (10-27 % over 5 kHz, as the basses of two played pandeiros measure: Ilson_Junior's 8-30 %,
biancamartini's 27-56 %). Those are used now, cut shorter (0.3 s, the tail faded from 0.08 s: a thump, not a boom).
The fingertips, the heel and the slap as D1168 cut them (their jingles were there; chip.ts LATIN_LP took them away).
Each stroke cut 2 ms before its strike, high-passed (the bass 70 Hz, the rest 90 Hz), trimmed with a fade; each piece's
takes brought to the kit's reference loudness on average (K-weighted over the first 0.15 s, as build_latin.py: measured
on the kit's own pandBass file), each take keeping its own level within +-3 dB of the piece's (no two strokes alike).

Usage: python3 -I build_choro_perc.py <MeanRaccoon 844751.mp3> <biancamartini 430766.mp3> <public/samples>"""
import sys, os, subprocess
import numpy as np
from scipy.signal import butter, sosfilt

PAND, PAND2, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
SR = 44100
NAMES = ["C", "Cs", "D", "Ds", "E", "F", "Fs", "G", "Gs", "A", "As", "B"]


def fname(m):
    return NAMES[m % 12] + str(m // 12 - 1)


def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def hp(x, f):
    return sosfilt(butter(4, f, "highpass", fs=SR, output="sos"), x)


def kw_rms(m):
    X = np.fft.rfft(m)
    f = np.fft.rfftfreq(len(m), 1 / SR)
    g = (f / np.sqrt(f ** 2 + 100 ** 2)) * np.where(f > 2000, 10 ** (4 / 20), 1)
    return np.sqrt((np.fft.irfft(X * g, len(m)) ** 2).mean())


def strike_at(x):
    w = np.abs(x[: int(0.4 * SR)])
    h = int(0.001 * SR)
    n = len(w) // h
    e = w[: n * h].reshape(n, h).max(1)
    p = int(np.argmax(e))
    j = p
    while j > 0 and e[j - 1] > e[p] * 0.05:
        j -= 1
    return j * h


def cut(x, t, length, fade, lo, nxt=None):
    """The stroke near `t` s: from 2 ms before its strike, `length` s at most (and before the next stroke), its last
    `fade` s faded out."""
    a = max(0, int((t - 0.03) * SR))
    seg = x[a: a + int(0.5 * SR) if nxt is None else int((nxt - 0.004) * SR)]
    i = a + strike_at(seg)
    i = max(0, i - int(0.002 * SR))
    end = i + int(length * SR)
    if nxt is not None:
        end = min(end, int((nxt - 0.004) * SR))
    y = hp(x[i:end].copy(), lo)
    fl = min(len(y), int(fade * SR))
    y[-fl:] *= np.linspace(1, 0, fl) ** 2
    return y


# piece: (soft takes, loud takes) as onset times (s); (length, fade, high-pass). Set B's: (onset, the next stroke's onset).
SETS = [
    (PAND, {"pdBass": 12, "pdTip": 18, "pdHeel": 24, "pdSlap": 28}, {
        "pdBass": ([69.689, 74.960, 80.208], [60.180, 62.589, 65.051], (0.3, 0.22, 70)),
        "pdTip": ([85.339, 92.572, 99.817], [82.779, 94.935, 102.191], (0.3, 0.15, 90)),
        "pdHeel": ([109.819, 114.654], [116.953, 119.798], (0.4, 0.2, 90)),
        "pdSlap": ([127.460, 136.411, 142.292], [], (0.4, 0.2, 90)),
    }),
    (PAND2, {"pdBass": 102, "pdTip": 108, "pdHeel": 114, "pdSlap": 118}, {
        "pdBass": ([(95.713, 96.108), (110.736, 111.177), (12.904, 13.798)], [(30.772, 31.393), (26.372, 26.982), (40.786, 41.239)], (0.3, 0.22, 70)),
        "pdTip": ([(11.802, 12.411), (14.704, 15.360), (15.807, 15.975)], [(18.315, 18.953), (18.953, 20.213), (12.411, 12.614)], (0.3, 0.15, 90)),
        "pdHeel": ([(75.732, 76.254), (107.648, 108.159)], [(39.793, 40.228), (62.514, 62.897)], (0.4, 0.2, 90)),
        "pdSlap": ([(52.843, 53.302), (92.404, 92.781), (150.924, 151.330)], [], (0.4, 0.2, 90)),
    }),
]
ys, files, lens = {}, {}, {}
for src, first, takes in SETS:
    x = load(src)
    for piece, (soft, loud, (length, fade, lo)) in takes.items():
        m = first[piece]
        key = (src, piece)
        files[key] = []
        for layer in (soft, loud):
            if not layer:
                continue
            row = []
            for t in layer:
                ys[m] = cut(x, t, length, fade, lo) if isinstance(t, float) else cut(x, t[0], length, fade, lo, t[1])
                row.append(m)
                m += 1
            files[key].append(row)

# The kit's reference loudness (every D522 file was evened to it): read from the kit's own pandBass recording.
ref = kw_rms(load(os.path.join(OUT, "latinPerc", fname(85) + ".mp3"))[: int(0.15 * SR)])
for key, layers in files.items():
    ms = [m for row in layers for m in row]
    db = {m: 20 * np.log10(kw_rms(ys[m][: int(0.15 * SR)]) + 1e-12) for m in ms}
    mean = float(np.mean(list(db.values())))
    for m in ms:
        own = max(-3.0, min(3.0, db[m] - mean))
        ys[m] = ys[m] * (ref * 10 ** (own / 20)) / 10 ** (db[m] / 20)
peak = max(np.abs(y).max() for y in ys.values())
assert peak < 1, ("over full scale", peak)
os.makedirs(os.path.join(OUT, "latinPerc"), exist_ok=True)
for k, y in sorted(ys.items()):
    path = os.path.join(OUT, "latinPerc", fname(k) + ".mp3")
    tmp = path + ".f32"
    y.astype(np.float32).tofile(tmp)
    # 96 kbit/s: the jingles kept clean (the wire's Opus and AAC are made from these: tools/playback/codec)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", tmp, "-codec:a", "libmp3lame", "-b:a", "96k", path], check=True)
    os.remove(tmp)
    lens[k] = round(len(y) / SR, 2)
print("FILES =", {f"{os.path.basename(s)}:{p}": v for (s, p), v in files.items()})
print("LEN =", lens)
print("ref dB %.1f, peak %.2f" % (20 * np.log10(ref), peak))
