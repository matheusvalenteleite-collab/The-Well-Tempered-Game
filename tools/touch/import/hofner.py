#!/usr/bin/env python3
# D1266: the black Höfner Club of Karoryfer's Black And Green Guitars (CC0; sfzinstruments/karoryfer.black-and-green-guitars, Samples/black/ord)
# as public/samples/hofnerGuitar/: each minor third from E3 to Db7, the mf layer's first round robin, "twang" (sustained single notes), as the
# other sets are made (public/samples/LICENSES.txt "Processing"): mono 44.1 kHz, leading silence removed (the onset at about 1 ms), trimmed
# at 4 s with a 150 ms fade, one gain for the set (its loudest note about -1 dBFS), MP3 80 kbit; the AAC and Opus copies by
# tools/playback/codec/transcode.mjs. Prints the tables sampled.ts wants (ROCK_CENTS: tuning in cents; ROCK_DB and ROCK_PHONE_DB: each note's
# trim to a straight line over pitch of the first 0.3 s's loudness, everywhere and through the 600 Hz phone model, within -6 and +4 dB).
# WARNING (D1268): that repository's .gitattributes says `* text eol=crlf`, so a plain git checkout converts every WAV's line feeds and
# CORRUPTS it into noise (the first import of this set was hiss). Take each file from the blob, not the working tree:
#   git -C <clone> cat-file blob HEAD:Samples/black/ord/twang_e3_mf_rr1.wav > <dir>/twang_e3_mf_rr1.wav   (for the 16 notes below)
# and this script refuses a source that is not periodic (a pitched note's autocorrelation peak under 0.6).
# usage: python3 -I tools/touch/import/hofner.py <a folder of those 16 WAVs, from the blobs> <out folder: public/samples/hofnerGuitar>
import sys, os, wave, subprocess, math
import numpy as np
src, out = sys.argv[1:3]
os.makedirs(out, exist_ok=True)
# Karoryfer names the octaves one higher than the game does (the SFZ maps twang_e3 to MIDI key 40, the guitar's low E, the game's E2):
# a file "e3" is the game's E2, "db7" its Cs6 (range E2-Cs6, as the Gretsch's).
NOTES = [("e3", "E2"), ("g3", "G2"), ("bb3", "As2"), ("db4", "Cs3"), ("e4", "E3"), ("g4", "G3"), ("bb4", "As3"), ("db5", "Cs4"), ("e5", "E4"), ("g5", "G4"), ("bb5", "As4"), ("db6", "Cs5"), ("e6", "E5"), ("g6", "G5"), ("bb6", "As5"), ("db7", "Cs6")]
MIDI = {"E2": 40, "G2": 43, "As2": 46, "Cs3": 49, "E3": 52, "G3": 55, "As3": 58, "Cs4": 61, "E4": 64, "G4": 67, "As4": 70, "Cs5": 73, "E5": 76, "G5": 79, "As5": 82, "Cs6": 85}
SR = 44100
def load(f):
    r = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32).astype(np.float64)
def periodic(d, midi):
    f0 = 440 * 2 ** ((midi - 69) / 12); T = SR / f0; x = d[int(0.2 * SR):int(0.7 * SR)]; x = x - x.mean(); n = len(x)
    X = np.fft.rfft(x, 2 * n); ac = np.fft.irfft(X * np.conj(X))[:n]; ac = ac / ac[0]; lo = int(T * 0.9); hi = int(T * 1.1) + 2
    return float(ac[lo:hi].max())
clips = {}
for fn, name in NOTES:
    d = load(f"{src}/twang_{fn}_mf_rr1.wav")
    on = int(np.argmax(np.abs(d) > 10 ** (-50 / 20))); on = max(0, on - int(0.001 * SR))
    d = d[on:on + int(4.0 * SR)]
    fade = int(0.15 * SR); d[-fade:] *= np.linspace(1, 0, fade)
    assert periodic(d, MIDI[name]) > 0.6, f"{name}: not a pitched note (a corrupted source? see the warning above)"
    clips[name] = d
peak = max(np.abs(c).max() for c in clips.values())
g = 10 ** (-1 / 20) / peak
for name, d in clips.items():
    d = d * g
    wav = f"{out}/{name}.wav"
    w = wave.open(wav, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(d, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-c:a", "libmp3lame", "-b:a", "80k", f"{out}/{name}.mp3"], check=True)
    os.remove(wav); clips[name] = d
def cents(d, midi):
    # the autocorrelation peak near the expected period (the harmonic sum of D523's tune.py is unreliable on this hollow body: its strings
    # beat and drift by tens of cents), parabolic interpolation, the median over 0.4 s windows of 0.15-1.2 s
    f0 = 440 * 2 ** ((midi - 69) / 12); T = SR / f0; lo = int(T * 0.94); hi = int(T * 1.06) + 2
    seg = d[int(0.15 * SR):int(1.2 * SR)]; w = int(0.4 * SR); vals = []
    for i in range(0, len(seg) - w, int(0.2 * SR)):
        x = seg[i:i + w]; n = len(x); X = np.fft.rfft(x, 2 * n); ac = np.fft.irfft(X * np.conj(X))[:hi + 2]; ac = ac / (n - np.arange(len(ac)))
        k = lo + int(np.argmax(ac[lo:hi])); a, b, c = ac[k - 1], ac[k], ac[k + 1]; dd = 0.5 * (a - c) / (a - 2 * b + c); vals.append(1200 * math.log2(T / (k + dd)))
    return float(np.median(vals))
def hp(d):
    from numpy.fft import rfft, irfft
    X = rfft(d); f = np.fft.rfftfreq(len(d), 1 / SR); H = 1 / (1 + (600 / np.maximum(f, 1e-9)) ** 4)  # two 2nd-order 600 Hz high-passes, roughly
    return irfft(X * H, len(d))
def lvl(d): s = d[:int(0.3 * SR)]; return 20 * math.log10(max(1e-9, math.sqrt((s ** 2).mean())))
def trims(f):
    xs = np.array([MIDI[n] for n in clips]); ys = np.array([f(clips[n]) for n in clips]); a, b = np.polyfit(xs, ys, 1)
    return {n: round(max(-6, min(4, (a * MIDI[n] + b) - f(clips[n]))), 1) for n in clips}
C = {n: round(cents(clips[n], MIDI[n]), 1) for n in clips}
print("ROCK_CENTS hofnerGuitar:", "{ " + ", ".join(f"{n}: {v}" for n, v in C.items()) + " }")
print("ROCK_DB hofnerGuitar:", "{ " + ", ".join(f"{n}: {v}" for n, v in trims(lvl).items()) + " }")
print("ROCK_PHONE_DB hofnerGuitar:", "{ " + ", ".join(f"{n}: {v}" for n, v in trims(lambda d: lvl(hp(d))).items()) + " }")
print("gain applied", round(20 * math.log10(g), 2), "dB")
