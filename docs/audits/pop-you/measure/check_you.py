"""POP CHOIR + YOU, Phase 2 measurement. For each candidate live sound rendering ONE line of Fugue I/1 alone (render.cjs, PLAYER=v,
the other lines muted, STEP=default, bars 1-14), against POP CHOIR's own stems of the other lines (default-solo-v*.ogg):
 - pitch: pyin median over each note's middle (20-80 %, at most 0.8 s) vs the logged written pitch; share within 50 and 100 cents
 - HNR: harmonics 1-8 over the rest, 50 Hz-6 kHz (as tools/research/ai-instruments/check_piece.py)
 - level: the candidate scaled so its median per-note RMS equals the replaced singer's (her stem) over the same notes
 - masking: per note, the line's energy at harmonics 1-3 against the other three singers' there (median dB, notes below -6 dB);
   the same figure for the replaced singer herself is the baseline.
usage: python check_you.py <render dir> <stem dir> <out.json> sound..."""
import sys, json, numpy as np, librosa, subprocess, io, soundfile as sf
rd, sd, out, sounds = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
SR = 24000; PRE = 0.5; H = 256
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
fr = librosa.fft_frequencies(sr=SR, n_fft=4096)
import os; W = float(os.environ.get("W", ".04"))
band = lambda S, f0, w=None: S[(fr >= f0 * (1 - (w or W))) & (fr <= f0 * (1 + (w or W)))].sum()
def ogg(v):
    b = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', f'{sd}/default-solo-v{v}.ogg', '-ac', '1', '-ar', str(SR), '-f', 'wav', '-'], capture_output=True).stdout
    return sf.read(io.BytesIO(b))[0].astype(np.float32)
stems = [ogg(v) for v in range(4)]
spec = lambda y: np.abs(librosa.stft(y, n_fft=4096, hop_length=H)) ** 2
stemS = [spec(y) for y in stems]
res = {}
for snd in sounds:
    for v in range(4):
        key = f'{snd}--wtc1f01-v{v}'
        try: meta = json.load(open(f'{rd}/{key}.json'))
        except FileNotFoundError: continue
        x = np.fromfile(f'{rd}/{key}.f32', dtype=np.float32).reshape(-1, 2).mean(1)
        y = librosa.resample(x, orig_sr=32000, target_sr=SR)
        first = meta['first']
        ns = sorted([n for n in meta['notes'] if n['patch'] not in ('orgFlute',)], key=lambda n: n['at'])
        ns = [n for n in ns if n['at'] - first < len(y) / SR - 0.3]
        win = []
        for j, n in enumerate(ns):
            a = n['at'] - first; e = ns[j + 1]['at'] - first if j + 1 < len(ns) else a + 0.6
            e = min(e, a + n['dur'], a + 2.0)
            win.append((a + .2 * (e - a), a + min(.8 * (e - a), .8), n['midi']))
        f0, vf, _ = librosa.pyin(y, fmin=60, fmax=1500, sr=SR, frame_length=2048, hop_length=H)
        S = spec(y)
        n = min(S.shape[1], stemS[0].shape[1] - int(PRE * SR / H))
        cents, hnr, rms_c, rms_s, found50, found100 = [], [], [], [], 0, 0
        for a, b, m in win:
            i0, i1 = int(a * SR / H), max(int(b * SR / H), int(a * SR / H) + 1)
            seg = f0[i0:i1]; ok = seg[~np.isnan(seg)]
            if len(ok):
                c = 1200 * np.log2(np.median(ok) / hz(m)); cents.append(abs(c)); found50 += abs(c) < 50; found100 += abs(c) < 100
            sl = S[:, i0:i1].sum(1); h = sum(band(sl, hz(m) * k) for k in range(1, 9)); tot = sl[(fr > 50) & (fr < 6000)].sum()
            hnr.append(10 * np.log10(max(h, 1e-12) / max(tot - h, 1e-12)))
            j0, j1 = int((a + PRE) * SR), int((b + PRE) * SR)
            rms_c.append(np.sqrt(np.mean(y[int(a * SR):int(b * SR)] ** 2) + 1e-12)); rms_s.append(np.sqrt(np.mean(stems[v][j0:j1] ** 2) + 1e-12))
        g = np.median(rms_s) / np.median(rms_c)
        mk, mk0 = [], []
        for a, b, m in win:
            i0, i1 = int(a * SR / H), max(int(b * SR / H), int(a * SR / H) + 1); k0, k1 = i0 + int(PRE * SR / H), i1 + int(PRE * SR / H)
            if k1 > stemS[0].shape[1]: continue
            oth = sum(band(stemS[u][:, k0:k1].sum(1), hz(m) * k) for u in range(4) if u != v for k in (1, 2, 3))
            own = g * g * sum(band(S[:, i0:i1].sum(1), hz(m) * k) for k in (1, 2, 3))
            own0 = sum(band(stemS[v][:, k0:k1].sum(1), hz(m) * k) for k in (1, 2, 3))
            if oth <= 1e-12: continue  # nothing else sounding: no masking to measure
            mk.append(10 * np.log10(max(own, 1e-12) / oth)); mk0.append(10 * np.log10(max(own0, 1e-12) / oth))
        r = dict(notes=len(win), within50=int(found50), within100=int(found100), median_abs_cents=round(float(np.median(cents)), 1) if cents else None,
                 voiced=round(float(np.nanmean(vf)), 2), median_hnr_db=round(float(np.median(hnr)), 1), gain_to_match_db=round(float(20 * np.log10(g)), 1),
                 masking_db=round(float(np.median(mk)), 1) if mk else None, masked_notes=int(sum(z < -6 for z in mk)), notes_with_others=len(mk),
                 singer_masking_db=round(float(np.median(mk0)), 1) if mk0 else None, singer_masked_notes=int(sum(z < -6 for z in mk0)),
                 range=[min(w[2] for w in win), max(w[2] for w in win)])
        res[key] = r; print(key, r, flush=True)
json.dump(res, open(out, 'w'), indent=1)
