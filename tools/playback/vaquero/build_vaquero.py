"""build_vaquero.py <previews dir> <quartertone dir> <out dir>: GUITAR QUARTET's classical guitar (D1285).

<previews dir> holds Carlos Vaquero's classical guitar single notes from Freesound (CC BY-NC 4.0: credit, no commercial use;
the owner accepted the terms, 2 Dec 2026), saved as <sound id>.mp3 from the site's HQ previews
(https://cdn.freesound.org/previews/<first three digits>/<id>_2626346-hq.mp3): six packs, one per string, every fret,
plucked, non-vibrato, mezzoforte, recorded with a Zoom H2N in XY (44.1 kHz):
  ids 153935-153954 the first string (E4-B5), 153955-153970 the second (B3-D5), 153971-153985 the third (G3-A4),
  153986-154001 the fourth (D3-F4), 154002-154016 the fifth (A2-B3), 154017-154030 the sixth (E2-F3).
<quartertone dir> is public/samples/guitar (Freesound 11573, quartertone, CC BY 3.0): its B1 and D2 (recorded on a seventh,
lower string) give the seven-string's notes under E2. <out dir> is public/samples.

Writes, mono 44.1 kHz MP3, every semitone:
  cvGuitar/     each note from the string a guitarist takes it on in the lowest position (the fewest frets: open strings and
                the first frets, bright), B1-B5;
  cvGuitarLow/  each note from the lowest string that reaches it (a bass line kept on the bass strings: rounder, warmer, the
                thumb's), B1-A4 (above the sixth string's reach the first set's note).
Each note from its strike (2 ms before), up to 6 s with a 1 s fade, its loudness over its first 0.4 s evened within the
instrument (K-weighted as build_jazz.py), one gain for all (the loudest peak at -1 dBFS); a take more than 45 cents off its
fret's pitch is skipped (the next string's take used); the tuning measured and printed as cents for src/touch/sampled.ts.
Run it with python3 -I (the downloads are data, never code)."""
import sys, os, subprocess, json
import numpy as np

SRC, QT, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
SR = 44100
NAMES = ["C", "Cs", "D", "Ds", "E", "F", "Fs", "G", "Gs", "A", "As", "B"]
# (first id, last id, open string's MIDI)
STRINGS = [(153935, 153954, 64), (153955, 153970, 59), (153971, 153985, 55), (153986, 154001, 50), (154002, 154016, 45), (154017, 154030, 40)]


def fname(m):
    return NAMES[m % 12] + str(m // 12 - 1)


def load(p):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, dtype=np.float32).astype(np.float64)


def kw_rms(m):
    X = np.fft.rfft(m)
    f = np.fft.rfftfreq(len(m), 1 / SR)
    g = (f / np.sqrt(f ** 2 + 100 ** 2)) * np.where(f > 2000, 10 ** (4 / 20), 1)
    return np.sqrt((np.fft.irfft(X * g, len(m)) ** 2).mean())


def strike_at(x):
    h = int(0.001 * SR)
    n = min(len(x), int(3.0 * SR)) // h  # some takes start late in their file
    e = np.abs(x[:n * h]).reshape(n, h).max(1)
    p = int(np.argmax(e))
    j = p
    while j > 0 and e[j - 1] > e[p] * 0.05:
        j -= 1
    return j * h


def cents(x, midi):
    """The pitch's offset from `midi` (cents): the harmonic sum's peak within 60 cents, over 0.1-0.7 s past the strike."""
    seg = x[int(0.1 * SR):int(0.7 * SR)]
    seg = (seg - seg.mean()) * np.hanning(len(seg))
    N = 1 << 19
    X = np.abs(np.fft.rfft(seg, N))
    df = SR / N
    hz = 440 * 2 ** ((midi - 69) / 12)
    grid = np.linspace(-60, 60, 241)
    def score(c):
        f = hz * 2 ** (c / 1200)
        return sum(np.log1p(X[int(round(k * f / df)) - 2:int(round(k * f / df)) + 3].max() * 1e3) for k in range(1, 7) if (k * f / df) + 3 < len(X))
    sc = [score(c) for c in grid]
    return float(grid[int(np.argmax(sc))])


def cut(x):
    i = max(0, strike_at(x) - int(0.002 * SR))
    y = x[i:i + int(6 * SR)].copy()
    fl = int(1.0 * SR)
    if len(y) > fl:
        y[-fl:] *= np.linspace(1, 0, fl) ** 2
    return y


takes = {}  # midi -> [(fret, string index, y, cents)]
for s, (a, b, open_) in enumerate(STRINGS):
    for k, sid in enumerate(range(a, b + 1)):
        p = os.path.join(SRC, f"{sid}.mp3")
        if not os.path.exists(p):
            print("missing", sid)
            continue
        midi = open_ + k
        y = cut(load(p))
        c = cents(y, midi)
        if abs(c) > 45:
            print("skipped", sid, fname(midi), round(c))
            continue
        takes.setdefault(midi, []).append((k, s, y, c))
low = {}
for name in ["B1", "D2"]:
    m = NAMES.index(name[:-1]) + 12 * (int(name[-1]) + 1)
    y = cut(load(os.path.join(QT, f"{name}.mp3")))
    low[m] = (y, round(cents(y, m) * 2) / 2)
sets = {"cvGuitar": {}, "cvGuitarLow": {}}
for m, ts in takes.items():
    first = min(ts, key=lambda t: (t[0], -t[1]))     # the fewest frets (the higher string where equal)
    lowest = max(ts, key=lambda t: t[1])              # the lowest string that reaches it
    sets["cvGuitar"][m] = (first[2], round(first[3] * 2) / 2)
    if m <= 69:
        sets["cvGuitarLow"][m] = (lowest[2], round(lowest[3] * 2) / 2)
for m, v in low.items():
    sets["cvGuitar"][m] = v
    sets["cvGuitarLow"][m] = v
ev = {}
for folder, notes in sets.items():
    for m, (y, c) in notes.items():
        h = y[:int(0.4 * SR)]
        # the K-weighting's 100 Hz high-pass all but removes B1-D2's fundamentals: their plain level is the floor (no 30 dB boost)
        ev[(folder, m)] = (y / max(kw_rms(h), 0.5 * np.sqrt((h ** 2).mean())), c)
g = 10 ** (-1 / 20) / max(np.abs(y).max() for y, _ in ev.values())
out = {}
for (folder, m), (y, c) in sorted(ev.items()):
    os.makedirs(os.path.join(OUT, folder), exist_ok=True)
    path = os.path.join(OUT, folder, fname(m) + ".mp3")
    raw = (np.clip(y * g, -1, 1)).astype(np.float32).tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-codec:a", "libmp3lame", "-b:a", "64k", path], input=raw, check=True)
    out.setdefault(folder, {})[fname(m)] = c
for folder, cs in out.items():
    print(folder, len(cs), "notes:", json.dumps(cs).replace('"', "").replace(":", ": "))
