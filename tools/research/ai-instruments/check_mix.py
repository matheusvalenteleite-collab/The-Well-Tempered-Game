"""D1375: machine checks for the MIDI-DDSP trial, then the mixes. usage: python check_mix.py <piece.json> <B dir (render_ddsp.py's wavs/mids)> <out dir> [to_tick]
Per line rendered ALONE: note count (MIDI file vs the score), and for every written note the median f0 (pyin) over the note's middle 60 % against the
written pitch (cents), the share of the note voiced, and a harmonic-to-noise figure (energy within +-4 % of harmonics 1-8 over the rest, 50 Hz-6 kHz).
Then a mix per ensemble (lines levelled to equal sounding loudness, the bass +2 dB, panned -0.35/0/+0.35 as the A renders' stage is narrow) and the masking
check: per note, the line's energy in +-4 % bands round its first three harmonics against the other two lines' in the same bands (dB, median; < -6 flagged).
Writes <out>/{strings,winds}-mix.f32 (stereo 32 kHz, the render.cjs format, for encode-mono.cjs) and report.json."""
import sys, os, json
os.environ.setdefault('TF_CPP_MIN_LOG_LEVEL', '3')
import numpy as np, soundfile as sf, librosa, pretty_midi
from scipy.signal import resample_poly
piece, bdir, out = sys.argv[1], sys.argv[2], sys.argv[3]; TO = int(sys.argv[4]) if len(sys.argv) > 4 else 10**9
d = json.load(open(piece)); os.makedirs(out, exist_ok=True); SR = 16000
sec = lambda t: t / d['tpq'] * 60 / d['bpm']; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
ENS = {'strings': ['violin', 'viola', 'cello'], 'winds': ['flute', 'oboe', 'bassoon']}
def band(S, fr, f0, w=.04): return S[(fr >= f0 * (1 - w)) & (fr <= f0 * (1 + w))].sum()
rep = {}; lines = {}
for ens, names in ENS.items():
    rep[ens] = {}
    for v, name in enumerate(names):
        y, sr = sf.read(f'{bdir}/{ens}-{name}.wav'); assert sr == SR; y = y.astype(np.float32)
        notes = [n for n in d['voices'][v] if n[0] < TO]
        mid = pretty_midi.PrettyMIDI(f'{bdir}/{ens}-{name}.mid'); nm = len(mid.instruments[0].notes)
        f0, vf, _ = librosa.pyin(y, fmin=40, fmax=2000, sr=SR, frame_length=2048, hop_length=256)
        S = np.abs(librosa.stft(y, n_fft=4096, hop_length=256)) ** 2; fr = librosa.fft_frequencies(sr=SR, n_fft=4096)
        cents, voiced, hnr, wrong, oct_err = [], [], [], 0, 0
        for on, du, p, *_ in notes:
            a, b = sec(on), sec(min(on + du, TO)); m0, m1 = a + .2 * (b - a), a + .8 * (b - a)
            i0, i1 = int(m0 * SR / 256), max(int(m1 * SR / 256), int(m0 * SR / 256) + 1)
            seg = f0[i0:i1]; vs = vf[i0:i1]; voiced.append(float(np.mean(vs)) if len(vs) else 0)
            ok = seg[~np.isnan(seg)]
            if len(ok) == 0: wrong += 1; continue
            c = 1200 * np.log2(np.median(ok) / hz(p)); cents.append(c)
            if abs(c) > 100: wrong += 1
            if abs(abs(c) - 1200) < 100: oct_err += 1
            sl = S[:, i0:i1].sum(1) if i1 > i0 else S[:, i0]
            h = sum(band(sl, fr, hz(p) * k) for k in range(1, 9)); tot = sl[(fr > 50) & (fr < 6000)].sum()
            hnr.append(10 * np.log10(h / max(tot - h, 1e-12)))
        cents = np.array(cents)
        rep[ens][name] = dict(score_notes=len(notes), midi_notes=nm, notes_ok=len(notes) == nm, median_abs_cents=float(np.median(np.abs(cents))), p90_abs_cents=float(np.percentile(np.abs(cents), 90)),
            notes_over_100c=wrong, octave_errors=oct_err, voiced_share=float(np.mean(voiced)), median_hnr_db=float(np.median(hnr)), seconds=len(y) / SR,
            peak=float(np.abs(y).max()), lowest=hz(min(n[2] for n in notes)))
        lines[(ens, v)] = y
        print(ens, name, rep[ens][name], flush=True)
    # mix
    ys = [lines[(ens, v)] for v in range(3)]; L = max(len(y) for y in ys); ys = [np.pad(y, (0, L - len(y))) for y in ys]
    act = []
    for y in ys:
        e = librosa.feature.rms(y=y, frame_length=1024, hop_length=512)[0]; act.append(float(np.sqrt(np.mean(e[e > .1 * e.max()] ** 2))))
    tgt = np.mean(act); g = [tgt / a * (10 ** (2 / 20) if v == 2 else 1) for v, a in enumerate(act)]
    ys = [y * gi for y, gi in zip(ys, g)]
    # masking
    Ss = [np.abs(librosa.stft(y, n_fft=4096, hop_length=256)) ** 2 for y in ys]; mk = []
    for v in range(3):
        r = []
        for on, du, p, *_ in [n for n in d['voices'][v] if n[0] < TO]:
            a, b = sec(on), sec(min(on + du, TO)); i0, i1 = int((a + .2 * (b - a)) * SR / 256), max(int((a + .8 * (b - a)) * SR / 256), int((a + .2 * (b - a)) * SR / 256) + 1)
            own = [sum(band(Ss[v][:, i0:i1].sum(1), fr, hz(p) * k) for k in (1, 2, 3))]
            oth = sum(band(Ss[u][:, i0:i1].sum(1), fr, hz(p) * k) for u in range(3) if u != v for k in (1, 2, 3))
            r.append(10 * np.log10(max(own[0], 1e-12) / max(oth, 1e-12)))
        mk.append(float(np.median(r))); rep[ens][names[v]]['masking_db_median'] = mk[-1]
        rep[ens][names[v]]['notes_masked_below_-6dB'] = int(sum(x < -6 for x in r)); rep[ens][names[v]]['levelling_gain_db'] = float(20 * np.log10(g[v]))
    pan = [-.35, 0, .35]; st = np.zeros((L, 2), np.float32)
    for y, pn in zip(ys, pan): st[:, 0] += y * np.sqrt((1 - pn) / 2); st[:, 1] += y * np.sqrt((1 + pn) / 2)
    st = resample_poly(st, 2, 1, axis=0).astype(np.float32); st = np.concatenate([st, np.zeros((int(2.5 * 32000), 2), np.float32)])
    st.tofile(f'{out}/{ens}-mix.f32')
    # solo of the middle line (the alto's: viola / oboe)
    so = resample_poly(ys[1], 2, 1).astype(np.float32); so = np.concatenate([so, np.zeros(int(2.5 * 32000), np.float32)]); np.stack([so, so], 1).tofile(f'{out}/{ens}-solo.f32')
json.dump(rep, open(f'{out}/report.json', 'w'), indent=1)
