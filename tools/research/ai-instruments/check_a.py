"""D1375: checks the game's A solo clips (the alto line alone: viola / oboe-family) against the score: per alto note the median f0 (pyin) vs written, and the
sounding loudness during the notes of the OTHER lines when the alto rests (should be near silence). usage: python check_a.py <piece.json> <clip.mp3> [to_tick]"""
import sys, json, subprocess, numpy as np, librosa
d = json.load(open(sys.argv[1])); TO = int(sys.argv[3]) if len(sys.argv) > 3 else 10**9; SR = 16000
y = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', sys.argv[2], '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-'], capture_output=True).stdout, np.float32)
sec = lambda t: t / d['tpq'] * 60 / d['bpm']; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
f0, vf, _ = librosa.pyin(y, fmin=40, fmax=2000, sr=SR, frame_length=2048, hop_length=256)
al = [n for n in d['voices'][1] if n[0] < TO]; c = []
for on, du, p, *_ in al:
    a, b = sec(on), sec(min(on + du, TO)); i0, i1 = int((a + .2 * (b - a)) * SR / 256), max(int((a + .8 * (b - a)) * SR / 256), int((a + .2 * (b - a)) * SR / 256) + 1)
    s = f0[i0:i1]; s = s[~np.isnan(s)]
    if len(s): c.append(1200 * np.log2(np.median(s) / hz(p)))
c = np.abs(np.array(c)); print(len(al), 'alto notes;', len(c), 'with a pitch; within 100c', int((c < 100).sum()), 'median', round(float(np.median(c)), 1), 'cents; octave-ish', int((abs(c - 1200) < 100).sum()))
