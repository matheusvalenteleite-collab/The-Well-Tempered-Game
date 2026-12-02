# judge.py kyrie.json voice fromBar toBar lead wav... : per render, share of note-middles voiced, median/max |cents| vs A=415 Vallotti, harmonicity
import sys, json, numpy as np, librosa
d = json.load(open(sys.argv[1])); V, B0, B1, lead = int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5])
tpq = d['tpq']; SA = d['secAt']; Q = tpq // 4
def absec(t): i = min(int(t // Q), len(SA) - 2); return SA[i] + (SA[i+1] - SA[i]) * (t - i*Q) / Q
a, z = (B0 - 1) * 7680, B1 * 7680
VALL = [5.9, 0, 2.0, 3.9, -2.0, 7.8, -2.0, 3.9, 2.0, 0, 5.9, -3.9]
notes = [n for n in d['voices'][V]['notes'] if a <= n[0] < z and n[2] >= int(__import__('os').environ.get('HI', 0))]
for f in sys.argv[6:]:
    y, sr = librosa.load(f, sr=22050)
    f0, vf, vp = librosa.pyin(y, fmin=60, fmax=1100, sr=sr, frame_length=2048, hop_length=256)
    tt = librosa.times_like(f0, sr=sr, hop_length=256)
    H = librosa.effects.harmonic(y); hr = 10 * np.log10(np.sum(H**2) / (np.sum((y - H)**2) + 1e-9))
    errs, voiced = [], 0
    for n in notes:
        s = absec(n[0]) - absec(a) + lead; e = absec(n[0] + n[1]) - absec(a) + lead
        m = (tt > s + (e - s) * .3) & (tt < e - (e - s) * .3)
        ok = m & ~np.isnan(f0)
        if m.sum() and ok.sum() / m.sum() > .6:
            voiced += 1; tgt = n[2] + 12*np.log2(415/440) + VALL[n[2] % 12]/100
            errs.append(100 * (np.median(librosa.hz_to_midi(f0[ok])) - tgt))
    e = np.abs(errs) if errs else np.array([999])
    print('%-34s voiced %2d/%2d  median %4.0fc  max %4.0fc  >50c %d  harm %4.1f dB' % (f.split('/')[-1], voiced, len(notes), np.median(e), e.max(), (e > 50).sum(), hr))
