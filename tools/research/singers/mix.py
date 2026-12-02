# mix.py out.f32 t0 L file1.wav[:lead][:pan][:gain_db] ... -> stereo 32 kHz f32 with a plain room (as page 1's B and C)
import sys, numpy as np, librosa, scipy.signal as ss
out, t0, L = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]); SR = 32000
n = int(L * SR); dry = np.zeros((n, 2))
for spec in sys.argv[4:]:
    p = spec.split(':'); f = p[0]; lead = float(p[1]) if len(p) > 1 else 0.6; pan = float(p[2]) if len(p) > 2 else 0; g = 10 ** (float(p[3]) / 20) if len(p) > 3 else 1
    y, _ = librosa.load(f, sr=SR); st = int(round((t0 + lead) * SR)); y = np.concatenate([np.zeros(-st), y]) if st < 0 else y[st:]; y = y[:n]; y = np.pad(y, (0, n - len(y)))
    y = y / (np.sqrt(np.mean(y[np.abs(y) > 0.01] ** 2)) + 1e-9) * 0.1 * g
    dry[:, 0] += y * np.cos((pan + 1) * np.pi / 4); dry[:, 1] += y * np.sin((pan + 1) * np.pi / 4)
rng = np.random.default_rng(7); m = int(2.4 * SR); t = np.arange(m) / SR
ir = np.stack([rng.standard_normal(m), rng.standard_normal(m)], 1) * np.exp(-6.9 * t / 2.0)[:, None]
b, a = ss.butter(2, 5000 / (SR / 2)); ir = ss.lfilter(b, a, ir, axis=0); ir[:int(0.02 * SR)] = 0
mono = dry.mean(1)
wet = np.stack([ss.fftconvolve(mono, ir[:, 0])[:n], ss.fftconvolve(mono, ir[:, 1])[:n]], 1)
wet *= np.sqrt(np.mean(mono ** 2) / np.mean(wet ** 2)) * 10 ** (-11 / 20)
o = dry + wet; o = o / np.abs(o).max() * 0.9
o.astype(np.float32).tofile(out); print('ok', out)
