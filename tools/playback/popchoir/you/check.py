"""D1382: POP CHOIR + YOU's listening page: the level tool and the machine check (the CLAUDE.md rule: a page is checked by machine
before the owner hears it). Reads render.sh's renders (render.cjs .f32 stereo + .json with SCORE=1).

level <dir> <case>...    : per case (id-v<k>, mix): the replaced singer through the game's chain = all - band; the live line = live.
    Per written note of the line (its middle, 20-80 %, at most 0.8 s): RMS of each. The lift that makes the medians equal; then
    "stands out": the live line's energy at its first three harmonics (±6 %) against the singer's at the same lift (median dB);
    over +3 dB, the lift lowered by the excess, at most 3 dB. Writes <dir>/level.json {case: {lift_db, ...}} (the computer's mix
    decides the lift; the phone's figures are reported).
check <dir> <case>...    : per case and mix, on the clips (you, push) and the line alone (live):
    1 the clip holds the line: every written note of the line in the passage is counted
    2 the line alone sounds as notes: pyin median per note within 50 cents of the written pitch (95 % to pass), voiced,
      harmonic-to-noise (harmonics 1-8 against the rest, 50 Hz-6 kHz) at least 8 dB median
    3 B differs from A only in the line: you - band - live x lift is far under you (residual, dB); A - band is the singer
    4 no masking, both ways: the live line against each other line's own file (raw stem, its seat's level not applied) at the
      line's harmonics, and each other line against the live one at its notes: under -6 dB on no more than 5 % of notes
    5 the push moves the colour: spectral centroid of (push - band) against (you - band) on pushed notes (held 0.6 s or more),
      and not on the rest
    6 tuning: the median pitch error of the live line (signed cents) within 15 of A = 440
Writes <dir>/check.json; prints a line per case. usage: python -I check.py level|check <dir> <case>..."""
import sys, os, json, io, subprocess
import numpy as np, librosa, soundfile as sf
mode, d, cases = sys.argv[1], sys.argv[2], sys.argv[3:]
SR = 32000; H = 256; W = 0.06
fr = librosa.fft_frequencies(sr=SR, n_fft=4096)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def band_e(S, f0): return S[(fr >= f0 * (1 - W)) & (fr <= f0 * (1 + W))].sum()
def load(case, mix, kind):
    k = f'{d}/popChoir--{case.split("-v")[0]}-v{case.split("-v")[1]}-{mix}-{kind}'
    x = np.fromfile(k + '.f32', dtype=np.float32).reshape(-1, 2).mean(1)
    return x, json.load(open(k + '.json'))
def fit(*xs):
    n = min(len(x) for x in xs); return [x[:n] for x in xs]
def wins(score):
    return [(a + .2 * (b - a), a + min(.8 * (b - a), .8), m, b - a) for a, b, m in score]
spec = lambda y: np.abs(librosa.stft(y, n_fft=4096, hop_length=H)) ** 2
fi = lambda t: int(t * SR / H)
def rms(y, a, b): return float(np.sqrt(np.mean(y[int(a * SR):int(b * SR)] ** 2) + 1e-12))
def harm(S, a, b, m, ks=(1, 2, 3)):
    sl = S[:, fi(a):max(fi(b), fi(a) + 1)].sum(1); return sum(band_e(sl, hz(m) * k) for k in ks)
db = lambda x: 10 * np.log10(max(x, 1e-12))

if mode == 'level':
    out = json.load(open(f'{d}/level.json')) if os.path.exists(f'{d}/level.json') else {}
    for case in cases:
        rep = {}
        for mix in ('computer', 'phone'):
            try: (al, meta), (bd, _), (lv, _) = load(case, mix, 'all'), load(case, mix, 'band'), load(case, mix, 'live')
            except FileNotFoundError: continue
            al, bd, lv = fit(al, bd, lv); singer = al - bd
            W_ = wins(meta['score'][meta['player']])
            r = [20 * np.log10(rms(singer, a, b) / rms(lv, a, b)) for a, b, *_ in W_ if rms(singer, a, b) > 1e-4 and rms(lv, a, b) > 1e-4]
            g = float(np.median(r))
            Ss, Sl = spec(singer), spec(lv)
            so = [db(harm(Sl, a, b, m) * 10 ** (g / 10)) - db(harm(Ss, a, b, m)) for a, b, m, _ in W_]
            so_m = float(np.median(so)); cut = min(3.0, max(0.0, so_m - 3.0))
            rep[mix] = dict(match_db=round(g, 2), stands_out_db=round(so_m, 2), lift_db=round(g - cut, 2), notes=len(W_))
        out[case] = {**rep, 'lift_db': rep['computer']['lift_db']}
        print(case, out[case], flush=True)
    json.dump(out, open(f'{d}/level.json', 'w'), indent=1)
    sys.exit()

ogg = {}
def stem(id_, k):
    if (id_, k) not in ogg:
        b = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', f'public/recorded/popchoir/{id_}/default-solo-v{k}.ogg', '-ac', '1', '-ar', str(SR), '-f', 'wav', '-'], capture_output=True).stdout
        ogg[(id_, k)] = sf.read(io.BytesIO(b))[0].astype(np.float32)
    return ogg[(id_, k)]
lev = json.load(open(f'{d}/level.json'))
res = json.load(open(f'{d}/check.json')) if os.path.exists(f'{d}/check.json') else {}
for case in cases:
    id_ = case.split('-v')[0]
    for mix in ('computer', 'phone'):
        try:
            (lv, meta), (bd, _), (yo, _), (pu, _), (al, _) = [load(case, mix, k) for k in ('live', 'band', 'you', 'push', 'all')]
        except FileNotFoundError: continue
        lv, bd, yo, pu, al = fit(lv, bd, yo, pu, al)
        v = meta['player']; W_ = wins(meta['score'][v]); L = lev[case]['lift_db'] - 1.2  # live rendered at +1.2 (PLAYER_LIFT_DB)
        r = dict(notes=len(W_))
        # 2: the line alone
        f0, vf, _ = librosa.pyin(lv, fmin=60, fmax=1500, sr=SR, frame_length=2048, hop_length=H)
        S = spec(lv); cents, hnr, voiced = [], [], []
        for a, b, m, _ in W_:
            seg = f0[fi(a):max(fi(b), fi(a) + 1)]; ok = seg[~np.isnan(seg)]; voiced.append(float(np.mean(vf[fi(a):max(fi(b), fi(a) + 1)])))
            if len(ok): cents.append(1200 * np.log2(np.median(ok) / hz(m)))
            sl = S[:, fi(a):max(fi(b), fi(a) + 1)].sum(1); h = sum(band_e(sl, hz(m) * k) for k in range(1, 9)); tot = sl[(fr > 50) & (fr < 6000)].sum()
            hnr.append(db(h) - db(max(tot - h, 1e-12)))
        ca = np.abs(cents)
        r.update(within50=int((ca < 50).sum()), pitch_pass=bool((ca < 50).sum() >= 0.95 * len(W_)), median_cents=round(float(np.median(cents)), 1),
                 voiced=round(float(np.mean(voiced)), 2), hnr_db=round(float(np.median(hnr)), 1), hnr_pass=bool(np.median(hnr) >= 8),
                 tuning_pass=bool(abs(np.median(cents)) < 15))
        # 3: B = band + live x lift; A - band = the singer
        resid = yo - bd - lv * 10 ** (L / 20)
        r['b_residual_db'] = round(db(np.mean(resid ** 2)) - db(np.mean(yo ** 2)), 1)
        r['b_vs_a_line_corr'] = round(float(np.corrcoef(yo - bd, al - bd)[0, 1]), 2)
        # 4: masking both ways, against each other line's own file
        n0 = len(meta['score']); off = meta['fromS'] + 0.5; Sl = spec(lv * 10 ** (L / 20))
        oth = {k: spec(stem(id_, k)[max(0, int(off * SR)):max(0, int(off * SR)) + len(lv)]) for k in range(n0) if k != v}
        live_m = [db(harm(Sl, a, b, m)) - db(sum(harm(Sk, a, b, m) for Sk in oth.values())) for a, b, m, _ in W_ if sum(harm(Sk, a, b, m) for Sk in oth.values()) > 1e-9]
        r['live_over_others_db'] = round(float(np.median(live_m)), 1); r['live_masked'] = int(sum(x < -6 for x in live_m)); r['live_notes_with_others'] = len(live_m)
        worst = {}
        for k, Sk in oth.items():
            wk = wins(meta['score'][k]); xs = [db(harm(Sk, a, b, m)) - db(harm(Sl, a, b, m)) for a, b, m, _ in wk if harm(Sl, a, b, m) > 1e-9]
            if xs: worst[k] = (int(sum(x < -6 for x in xs)), len(xs))
        r['others_masked_by_live'] = {str(k): f'{a}/{b}' for k, (a, b) in worst.items()}
        r['mask_pass'] = bool(r['live_masked'] <= 0.05 * max(1, len(live_m)) and all(a <= 0.05 * max(1, b) for a, b in worst.values()))
        # 5: the push
        St, Sp = spec(yo - bd), spec(pu - bd)
        cen = lambda S_, a, b: float((fr[:, None] * S_[:, fi(a):max(fi(b), fi(a) + 1)]).sum() / max(S_[:, fi(a):max(fi(b), fi(a) + 1)].sum(), 1e-12))
        long_ = [abs(cen(Sp, a, b) - cen(St, a, b)) for a, b, m, du in W_ if du >= 0.6]; short = [abs(cen(Sp, a, b) - cen(St, a, b)) for a, b, m, du in W_ if du < 0.45]
        r['push_centroid_hz_long'] = round(float(np.median(long_)), 0) if long_ else None; r['push_centroid_hz_short'] = round(float(np.median(short)), 0) if short else None
        r['lift_db'] = lev[case]['lift_db']
        res[f'{case}-{mix}'] = r; print(case, mix, r, flush=True)
json.dump(res, open(f'{d}/check.json', 'w'), indent=1)
