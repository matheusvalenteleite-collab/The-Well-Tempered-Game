"""D1376: machine check of render_piece.py's lines (listening-page rule): every line ALONE, every written note of the score: its fundamental
(pyin median over the note's middle 60 %) against the written pitch (cents), the share voiced, harmonic-to-noise (harmonics 1-8 over the rest,
50 Hz-6 kHz), the note counted (a note found = a pitch within 100 cents). Then the band without each line against the line (masking: the line's
energy at its first three harmonics against the other two lines', per note, median dB).
usage: python check_piece.py <score dir> <render dir> <step> [out.json]"""
import sys, os, json
os.environ.setdefault('TF_CPP_MIN_LOG_LEVEL', '3')
import numpy as np, soundfile as sf, librosa
sd, rd, step = sys.argv[1], sys.argv[2], sys.argv[3]; SR = 16000; LEAD = 0.6
d = json.load(open(f'{sd}/wtc1f02-{step}.json')); s = d['secAt']; q = d['tpq'] / 4
sec = lambda t: float(np.interp(t / q, np.arange(len(s)), s)) + LEAD; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
band = lambda S, fr, f0, w=.04: S[(fr >= f0 * (1 - w)) & (fr <= f0 * (1 + w))].sum()
ys = [sf.read(f'{rd}/v{v}-{step}.wav')[0].astype(np.float32) for v in range(3)]; rep = {}; Ss = []
fr = librosa.fft_frequencies(sr=SR, n_fft=4096)
for v in range(3):
    y = ys[v]; notes = d['voices'][v]['notes']
    f0, vf, _ = librosa.pyin(y, fmin=40, fmax=2000, sr=SR, frame_length=2048, hop_length=256)
    S = np.abs(librosa.stft(y, n_fft=4096, hop_length=256)) ** 2; Ss.append(S)
    c, vo, hn, bad, found = [], [], [], 0, 0
    for on, du, p, *_ in notes:
        a, b = sec(on), sec(on + du); i0 = int((a + .2 * (b - a)) * SR / 256); i1 = max(int((a + .8 * (b - a)) * SR / 256), i0 + 1)
        seg = f0[i0:i1]; ok = seg[~np.isnan(seg)]; vo.append(float(np.mean(vf[i0:i1])))
        if len(ok) == 0: bad += 1; continue
        e = 1200 * np.log2(np.median(ok) / hz(p)); c.append(e); found += abs(e) < 100; bad += abs(e) >= 100
        sl = S[:, i0:i1].sum(1); h = sum(band(sl, fr, hz(p) * k) for k in range(1, 9)); tot = sl[(fr > 50) & (fr < 6000)].sum(); hn.append(10 * np.log10(h / max(tot - h, 1e-12)))
    c = np.abs(c); rep[v] = dict(notes=len(notes), found_within_100c=int(found), over_100c_or_unvoiced=int(bad), median_abs_cents=float(np.median(c)), p90_abs_cents=float(np.percentile(c, 90)), voiced=float(np.mean(vo)), median_hnr_db=float(np.median(hn)), seconds=len(y) / SR, peak=float(np.abs(y).max()))
for v in range(3):
    r = []
    for on, du, p, *_ in d['voices'][v]['notes']:
        a, b = sec(on), sec(on + du); i0 = int((a + .2 * (b - a)) * SR / 256); i1 = max(int((a + .8 * (b - a)) * SR / 256), i0 + 1)
        own = sum(band(Ss[v][:, i0:i1].sum(1), fr, hz(p) * k) for k in (1, 2, 3)); oth = sum(band(Ss[u][:, i0:i1].sum(1), fr, hz(p) * k) for u in range(3) if u != v for k in (1, 2, 3))
        r.append(10 * np.log10(max(own, 1e-12) / max(oth, 1e-12)))
    rep[v]['masking_db_median'] = float(np.median(r)); rep[v]['notes_masked_below_-6dB'] = int(sum(x < -6 for x in r))
    print(step, v, {k: round(x, 2) for k, x in rep[v].items()}, flush=True)
if len(sys.argv) > 4: json.dump(rep, open(sys.argv[4], 'w'), indent=1)
