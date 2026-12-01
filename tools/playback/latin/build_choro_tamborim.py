"""D1184 (MECH.choroTamborim "new"): CHORINHO's tamborim from a real tamborim, added to latinPerc (files 102-113).

The recording (the download is data, never code; the Freesound preview was used, the original needs a login and is to
replace it before release): "tamborim A1 collection" by MeanRaccoon, CC0 1.0:
  https://freesound.org/people/MeanRaccoon/sounds/844752/ (a Brazilian tamborim, stroke by stroke, Zoom H2, a little room).
D522's tamborim (files 93, 94) is VCSL's muted hand drum pitched up 7 semitones: one ring at 800 Hz (60 % of its first
60 ms in 700-1500 Hz, 9 % in 1.5-3 kHz), a soft knock. A tamborim struck with a stick is a small, tight, high head: a crack
(its 1-3 kHz modes) over a short ring near 1 kHz. Measured on the recording's strokes (first 60 ms):
  OPEN (its first 31 s, the head left free): 35-67 % in 1.5-3 kHz, the ring at 1.0 and 1.9 kHz, -20 dB in 41-56 ms;
  MUTED (31-66 s, the finger behind the head): the crack, the ring cut, -20 dB in 27-37 ms.
Two takes' layers each (soft, firm), three takes each; all from the one instrument. Each stroke cut 2 ms before its strike,
high-passed at 280 Hz (the room's 340-370 Hz hum under the head; D522's had 200), faded out; each kind's takes brought to
D522's tamborim's loudness on average (K-weighted, first 0.15 s, as build_choro_perc.py), each take keeping its own level
within +-3 dB. Its level in the band (band-kits.ts TAMB_NEW) is matched in the mix so only the sound changes (D1184 row).

Usage: python3 -I build_choro_tamborim.py <MeanRaccoon 844752.mp3> <public/samples>"""
import sys, os, subprocess
import numpy as np
from scipy.signal import butter, sosfilt

SRC, OUT = sys.argv[1], sys.argv[2]
SR = 44100
NAMES = ["C", "Cs", "D", "Ds", "E", "F", "Fs", "G", "Gs", "A", "As", "B"]


def fname(m):
    return NAMES[m % 12] + str(m // 12 - 1)


def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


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


def cut(x, t, length, fade, lo):
    a = max(0, int((t - 0.03) * SR))
    i = a + strike_at(x[a: a + int(0.5 * SR)])
    i = max(0, i - int(0.002 * SR))
    y = sosfilt(butter(4, lo, "highpass", fs=SR, output="sos"), x[i: i + int(length * SR)].copy())
    fl = min(len(y), int(fade * SR))
    y[-fl:] *= np.linspace(1, 0, fl) ** 2
    return y


# kind: first file, (soft takes, firm takes) as onset times (s), (length, fade, high-pass)
TAKES = {
    "open": (102, [13.551, 15.908, 24.937], [3.326, 8.447, 5.683], (0.3, 0.2, 280)),
    "muted": (108, [27.998, 46.798, 49.515], [43.152, 65.056, 31.067], (0.2, 0.14, 280)),
}
x = load(SRC)
ys, files = {}, {}
for kind, (m, soft, firm, (length, fade, lo)) in TAKES.items():
    files[kind] = []
    for layer in (soft, firm):
        row = []
        for t in layer:
            ys[m] = cut(x, t, length, fade, lo)
            row.append(m)
            m += 1
        files[kind].append(row)
ref = kw_rms(load(os.path.join(OUT, "latinPerc", fname(93) + ".mp3"))[: int(0.15 * SR)])
for kind, layers in files.items():
    ms = [m for row in layers for m in row]
    db = {m: 20 * np.log10(kw_rms(ys[m][: int(0.15 * SR)]) + 1e-12) for m in ms}
    mean = float(np.mean(list(db.values())))
    for m in ms:
        own = max(-3.0, min(3.0, db[m] - mean))
        ys[m] = ys[m] * (ref * 10 ** (own / 20)) / 10 ** (db[m] / 20)
# A crack's peak stands higher over its loudness than D522's knock: all brought under full scale together (their level in
# the band set in band-kits.ts TAMB_NEW, measured in the mix).
peak = max(np.abs(y).max() for y in ys.values())
under = min(1.0, 0.9 / peak)
ys = {m: y * under for m, y in ys.items()}
print("brought down %.1f dB" % (-20 * np.log10(under)))
for k, y in sorted(ys.items()):
    path = os.path.join(OUT, "latinPerc", fname(k) + ".mp3")
    tmp = path + ".f32"
    y.astype(np.float32).tofile(tmp)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", tmp, "-codec:a", "libmp3lame", "-b:a", "96k", path], check=True)
    os.remove(tmp)
print("FILES =", files)
print("LEN =", {k: round(len(y) / SR, 2) for k, y in ys.items()})
print("ref dB %.1f, peak before %.2f" % (20 * np.log10(ref), peak))
