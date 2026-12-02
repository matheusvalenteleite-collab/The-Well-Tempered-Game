#!/usr/bin/env python3
# D1267: Jeff Learman's jRhodes3d (a 1977 Fender Rhodes Mark I Stage 73, sampled; github.com/sfzinstruments/jlearman.jrhodes3d, samples CC BY 4.0,
# everything else CC0) as public/samples/rhodes3d/: its 15 notes (F1 ... C7), the 4th of five velocity layers (the 3rd is missing from the upper notes; the 4th has the bell and a little bark), mono, onset at about 1 ms,
# trimmed at 4.5 s with a 300 ms fade, one gain for the set (its loudest note about -1 dBFS), MP3 80 kbit (the AAC and Opus copies by
# tools/playback/codec/transcode.mjs). Prints the tables sampled.ts wants (tuning, trims), as tools/touch/import/hofner.py does.
# usage: python3 -I tools/touch/import/rhodes.py <the jRhodes3d-mono folder> <out folder: public/samples/rhodes3d>
import sys, os, subprocess, math, wave
import numpy as np
src, out = sys.argv[1:3]
os.makedirs(out, exist_ok=True)
SR = 44100
FILES = {"F1": "A_029__F1", "B1": "A_035__B1", "E2": "A_040__E2", "A2": "A_045__A2", "D3": "A_050__D3", "G3": "A_055__G3", "B3": "A_059__B3", "D4": "A_062__D4", "F4": "A_065__F4", "B4": "A_071__B4", "E5": "A_076__E5", "A5": "A_081__A5", "D6": "A_086__D6", "G6": "A_091__G6", "C7": "A_096__C7"}
MIDI = {"F1": 29, "B1": 35, "E2": 40, "A2": 45, "D3": 50, "G3": 55, "B3": 59, "D4": 62, "F4": 65, "B4": 71, "E5": 76, "A5": 81, "D6": 86, "G6": 91, "C7": 96}
def load(f):
    r = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32).astype(np.float64)
clips = {}
for name, stem in FILES.items():
    d = load(f"{src}/{stem}_4.flac")
    on = int(np.argmax(np.abs(d) > 10 ** (-50 / 20))); on = max(0, on - int(0.001 * SR))
    d = d[on:on + int(4.5 * SR)]; fade = int(0.3 * SR); d[-fade:] *= np.linspace(1, 0, fade); clips[name] = d
g = 10 ** (-1 / 20) / max(np.abs(c).max() for c in clips.values())
for name, d in clips.items():
    d = d * g; wav = f"{out}/{name}.wav"
    w = wave.open(wav, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(d, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-c:a", "libmp3lame", "-b:a", "80k", f"{out}/{name}.mp3"], check=True); os.remove(wav); clips[name] = d
def cents(d, midi):
    f0 = 440 * 2 ** ((midi - 69) / 12); T = SR / f0; lo = int(T * 0.94); hi = int(T * 1.06) + 2
    seg = d[int(0.15 * SR):int(1.5 * SR)]; w = int(0.4 * SR); vals = []
    for i in range(0, len(seg) - w, int(0.2 * SR)):
        x = seg[i:i + w]; n = len(x); X = np.fft.rfft(x, 2 * n); ac = np.fft.irfft(X * np.conj(X))[:hi + 2]; ac = ac / (n - np.arange(len(ac)))
        k = lo + int(np.argmax(ac[lo:hi])); a, b, c = ac[k - 1], ac[k], ac[k + 1]; dd = 0.5 * (a - c) / (a - 2 * b + c); vals.append(1200 * math.log2(T / (k + dd)))
    return float(np.median(vals))
def hp(d):
    X = np.fft.rfft(d); f = np.fft.rfftfreq(len(d), 1 / SR); return np.fft.irfft(X / (1 + (600 / np.maximum(f, 1e-9)) ** 4), len(d))
def lvl(d): s = d[:int(0.3 * SR)]; return 20 * math.log10(max(1e-9, math.sqrt((s ** 2).mean())))
def trims(f):
    xs = np.array([MIDI[n] for n in clips]); ys = np.array([f(clips[n]) for n in clips]); a, b = np.polyfit(xs, ys, 1)
    return {n: round(max(-6, min(4, (a * MIDI[n] + b) - f(clips[n]))), 1) for n in clips}
fmt = lambda dct: "{ " + ", ".join(f"{n}: {v}" for n, v in dct.items()) + " }"
print("ROCK_CENTS rhodes3d:", fmt({n: round(cents(clips[n], MIDI[n]), 1) for n in clips}))
print("ROCK_DB rhodes3d:", fmt(trims(lvl)))
print("ROCK_PHONE_DB rhodes3d:", fmt(trims(lambda d: lvl(hp(d)))))
print("gain applied", round(20 * math.log10(g), 2), "dB")
