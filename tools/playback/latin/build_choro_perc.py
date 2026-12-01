"""PROTOTYPE (MECH.choroPerc, off by default): CHORINHO's new pandeiro and the cuica, added to latinPerc beside D522's kit.

Sources (Freesound; the downloads are data, never code; the previews (128 kbit/s MP3) were used, the originals need a login):
  PANDEIRO  "pandeiro A collection" by MeanRaccoon, CC0 1.0: https://freesound.org/people/MeanRaccoon/sounds/844751/
            (one Brazilian pandeiro, stroke by stroke, Zoom H2: the thumb's open bass, the fingertips, the heel, the slap).
            Its sections, read from the recording (onset, low/high share, decay; not by ear): 0.9-23 s the thumb's bass
            (90 % of the energy under 250 Hz, 0.23 s to -20 dB); 82-105 s the fingertips (35-55 % over 5 kHz: the jingles,
            0.07-0.18 s); 109-120 s the heel (the head's mid and the jingles, 0.12 s); 124-149 s the slap (the 250-2000 Hz
            crack, the loudest strokes, 0.1 s).
  CUICA     "cuica (5).wav" and "cuica (11).wav" by reinsamba, CC BY 4.0 (credit: reinsamba, freesound.org):
            https://freesound.org/people/reinsamba/sounds/21723/ (the low stroke, rising about 315 -> 361 Hz) and
            https://freesound.org/people/reinsamba/sounds/21717/ (the high stroke, about 848 Hz).
Each stroke cut 2 ms before its strike, high-passed (the bass 45 Hz, the rest 90 Hz), trimmed with a fade; each piece's
takes brought to the kit's reference loudness on average (K-weighted over the first 0.15 s, as build_latin.py: measured
on the kit's own pandBass file), each take keeping its own level within +-3 dB of the piece's (no two strokes alike).
The cuica's strokes: their settled pitch (Hz, the median over the stroke's last 60 %) printed for sampled.ts CUICA_HZ, so
the game can retune them to a pitch of the entry's key.

Usage: python3 -I build_choro_perc.py <pandeiro collection mp3> <cuica dir with 21723.mp3, 21717.mp3> <public/samples>"""
import sys, os, subprocess
import numpy as np
from scipy.signal import butter, sosfilt

PAND, CUICA, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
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
    """The stroke near `t` s: from 2 ms before its strike, `length` s at most (and before the next stroke), faded."""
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


def f0(x):
    x = x - x.mean()
    c = np.correlate(x, x, "full")[len(x) - 1:]
    lo, hi = int(SR / 1500), int(SR / 150)
    k = lo + int(np.argmax(c[lo:hi]))
    return SR / k if c[k] > 0.4 * c[0] else 0


def settled_hz(y):
    n = len(y)
    fs = [f0(y[i:i + 2048]) for i in range(int(0.4 * n), max(int(0.4 * n) + 1, n - 2048), 512)]
    fs = [f for f in fs if f > 0]
    return float(np.median(fs)) if fs else 0.0


pand = load(PAND)
# piece: (soft takes, loud takes) as onset times (s) in the collection; (length, fade, high-pass).
TAKES = {
    "pdBass": ([3.825, 9.149, 14.321], [27.324, 22.912, 38.197], (0.8, 0.45, 45)),
    "pdTip": ([85.339, 92.572, 99.817], [82.779, 94.935, 102.191], (0.3, 0.15, 90)),
    "pdHeel": ([109.819, 114.654], [116.953, 119.798], (0.4, 0.2, 90)),
    "pdSlap": ([127.460, 136.411, 142.292], [], (0.4, 0.2, 90)),
}
FIRST = {"pdBass": 12, "pdTip": 18, "pdHeel": 24, "pdSlap": 28, "cuicaLo": 31, "cuicaHi": 102}
ys, files, lens, hz = {}, {}, {}, {}
for piece, (soft, loud, (length, fade, lo)) in TAKES.items():
    m = FIRST[piece]
    files[piece] = []
    for layer in (soft, loud):
        if not layer:
            continue
        row = []
        for t in layer:
            ys[m] = cut(pand, t, length, fade, lo)
            row.append(m)
            m += 1
        files[piece].append(row)

# (onset, the next stroke's onset): each cut before the next.
for piece, src, times in [("cuicaLo", "21723.mp3", [(0.63, 0.88), (1.33, 1.57), (2.30, 2.54)]), ("cuicaHi", "21717.mp3", [(0.61, 0.80), (0.99, 1.17), (1.37, 1.62)])]:
    x = load(os.path.join(CUICA, src))
    m = FIRST[piece]
    row = []
    for t, nxt in times:
        ys[m] = cut(x, t, 0.3, 0.06, 150, nxt)
        hz[m] = round(settled_hz(ys[m]), 1)
        row.append(m)
        m += 1
    files[piece] = [row]

# The kit's reference loudness (every D522 file was evened to it): read from the kit's own pandBass recording.
ref = kw_rms(load(os.path.join(OUT, "latinPerc", fname(85) + ".mp3"))[: int(0.15 * SR)])
for piece, layers in files.items():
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
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", tmp, "-codec:a", "libmp3lame", "-b:a", "64k", path], check=True)
    os.remove(tmp)
    lens[k] = round(len(y) / SR, 2)
print("FILES =", files)
print("LEN =", lens)
print("CUICA_HZ =", hz)
print("ref dB %.1f, peak %.2f" % (20 * np.log10(ref), peak))
