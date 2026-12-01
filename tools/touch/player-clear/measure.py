#!/usr/bin/env python3
# D1223, CLEAR VOICE: the renders of render.cjs measured, per case and candidate against off.
#   LOUDNESS: integrated (ffmpeg ebur128) of the player's line alone and of the mix, full range and through the phone model
#     (D645: two 2nd-order 600 Hz high-passes, mono); the change against off (LU).
#   BASS: the mix's band under 200 Hz against the whole mix (LU), its change against off.
#   GLIMPSES (Cooke's glimpsing model, the share of the player's line that stands clear of the band): STFT 32 ms, third-octave
#     bands 100 Hz-8 kHz; of the time-frequency cells where the player's line sounds (within 40 dB of its loudest cell), the
#     share where it is above the band by 3 dB or more: "ear", the better ear (left or right, a listener on headphones);
#     "phone", mono and 600 Hz up (a phone's speaker).
# usage: python3 -I tools/touch/player-clear/measure.py <renders dir> [--json]
import sys, os, re, json, subprocess, wave
import numpy as np

D = sys.argv[1]
SR = 32000


def read(path):
    with wave.open(path) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
        return x.reshape(-1, w.getnchannels()).T


def lufs(path, phone):
    af = ('pan=mono|c0=0.5*c0+0.5*c1,highpass=f=600,highpass=f=600,' if phone else '') + 'ebur128'
    out = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-af', af, '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = re.findall(r'I:\s+(-?[\d.]+|-inf) LUFS', out)
    return float(m[-1]) if m and m[-1] != '-inf' else -99.0


def lowband(path):
    out = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-af', 'lowpass=f=200,lowpass=f=200,ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = re.findall(r'I:\s+(-?[\d.]+|-inf) LUFS', out)
    return float(m[-1]) if m and m[-1] != '-inf' else -99.0


N, H = 1024, 512
freqs = np.fft.rfftfreq(N, 1 / SR)
cents = [100 * 2 ** (k / 3) for k in range(0, 23)]  # 100 Hz .. ~8 kHz
edges = [(c * 2 ** (-1 / 6), c * 2 ** (1 / 6)) for c in cents]
masks = [(freqs >= a) & (freqs < b) for a, b in edges]
win = np.hanning(N).astype(np.float32)


def bands(x):
    n = (len(x) - N) // H
    fr = np.lib.stride_tricks.as_strided(x, (n, N), (x.strides[0] * H, x.strides[0]))
    S = np.abs(np.fft.rfft(fr * win, axis=1)) ** 2
    return np.stack([S[:, m].sum(axis=1) for m in masks], axis=1) + 1e-12


def glimpses(P, B, lo=0):
    n = min(P.shape[-1], B.shape[-1])
    P, B = P[..., :n], B[..., :n]
    if P.ndim == 1:
        p, b = bands(P)[:, lo:], bands(B)[:, lo:]
        act = p > p.max() * 1e-4
        return float(((10 * np.log10(p / b) >= 3) & act).sum() / max(1, act.sum()))
    pl, pr, bl, br = bands(P[0])[:, lo:], bands(P[1])[:, lo:], bands(B[0])[:, lo:], bands(B[1])[:, lo:]
    pp = pl + pr
    act = pp > pp.max() * 1e-4
    clear = (10 * np.log10(pl / bl) >= 3) | (10 * np.log10(pr / br) >= 3)
    return float((clear & act).sum() / max(1, act.sum()))


def shape(x, lo=0):
    # the long-term third-octave spectrum of the frames where it sounds (dB, normalised to its own mean)
    b = bands(x.mean(axis=0) if x.ndim > 1 else x)[:, lo:]
    e = b.sum(axis=1)
    lt = b[e > e.max() * 1e-4].mean(axis=0)
    d = 10 * np.log10(lt)
    return d - d.mean(), lt


def timbre(P, B, lo=0):
    # TIMBRE: how far the player's colour stands from the band's: the mean gap (dB) between their normalised long-term
    # spectra, and the gap between their spectral centroids (octaves).
    sp, lp = shape(P, lo)
    sb, lb = shape(B, lo)
    c = np.array(cents[lo:])
    cp, cb = (lp * c).sum() / lp.sum(), (lb * c).sum() / lb.sum()
    return [float(np.abs(sp - sb).mean()), float(np.log2(cp / cb))]


cache_f = os.path.join(D, 'measure.json')
cache = json.load(open(cache_f)) if os.path.exists(cache_f) else {}
cases = sorted({f.rsplit('-band.wav', 1)[0] for f in os.listdir(D) if f.endswith('-band.wav')})
lo600 = next(i for i, c in enumerate(cents) if c >= 600)
rows = {}
for c in cases:
    B = read(f'{D}/{c}-band.wav')
    for k in ['off', 'A', 'B', 'C']:
        key = f'{c}-{k}'
        pp, mp = f'{D}/{c}-player-{k}.wav', f'{D}/{c}-mix-{k}.wav'
        if not (os.path.exists(pp) and os.path.exists(mp)): continue
        if key not in cache:
            P = read(pp)
            cache[key] = {
                'pFull': lufs(pp, False), 'pPhone': lufs(pp, True), 'mFull': lufs(mp, False), 'mPhone': lufs(mp, True),
                'mLow': lowband(mp), 'tAll': timbre(P, B), 'tPhone': timbre(P, B, lo600), 'gEar': glimpses(P, B), 'gPhone': glimpses(P.mean(axis=0), B.mean(axis=0), lo600),
            }
        rows[key] = cache[key]
json.dump(cache, open(cache_f, 'w'), indent=0, sort_keys=True)

if '--json' in sys.argv:
    print(json.dumps(rows)); sys.exit(0)
print('case     cand  player LU (full/phone)  mix LU (full/phone)  bass-in-mix LU  glimpses ear / phone (%)')
summ = {k: [] for k in 'ABC'}
for c in cases:
    o = rows.get(f'{c}-off')
    if not o: continue
    print(f"{c:8s} off   {o['pFull']:6.1f} {o['pPhone']:6.1f}      {o['mFull']:6.1f} {o['mPhone']:6.1f}     {o['mLow'] - o['mFull']:6.1f}        {100 * o['gEar']:5.1f} / {100 * o['gPhone']:5.1f}")
    for k in 'ABC':
        r = rows.get(f'{c}-{k}')
        if not r: continue
        d = [r['pFull'] - o['pFull'], r['pPhone'] - o['pPhone'], r['mFull'] - o['mFull'], r['mPhone'] - o['mPhone'], (r['mLow'] - r['mFull']) - (o['mLow'] - o['mFull']), 100 * (r['gEar'] - o['gEar']), 100 * (r['gPhone'] - o['gPhone'])]
        d += [r['tAll'][0] - o['tAll'][0], r['tPhone'][0] - o['tPhone'][0], r['tAll'][1] - o['tAll'][1], r['tPhone'][1] - o['tPhone'][1]]
        summ[k].append(d)
        print(f"{'':8s} {k}     {d[0]:+6.2f} {d[1]:+6.2f}      {d[2]:+6.2f} {d[3]:+6.2f}     {d[4]:+6.2f}        {d[5]:+5.1f} / {d[6]:+5.1f}    timbre gap {d[7]:+.2f} / {d[8]:+.2f} dB, centroid {d[9]:+.2f} / {d[10]:+.2f} oct")
print('\nmean change against off: player full/phone, mix full/phone, bass-in-mix, glimpses ear/phone (points), timbre gap all/phone (dB), centroid gap all/phone (oct)')
for k, v in summ.items():
    if v: print(k, ' '.join(f'{x:+.2f}' for x in np.mean(v, axis=0)), ' worst player', f"{max(max(d[0], d[1]) for d in v):+.2f}", ' worst |mix|', f"{max(max(abs(d[2]), abs(d[3])) for d in v):.2f}", ' worst bass', f"{min(d[4] for d in v):+.2f}")
