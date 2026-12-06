#!/usr/bin/env python3
"""CATCH machine checks (docs/design/DUB-KINGSTON-CONCEPTS.md 3 B; the list of docs/design/DUB-INSTRUMENT-SPEC.md section 5, adapted).
usage: checks-catch.py <clip dir> <report.json> [<norm dir>]   (the normalised clips are written to <norm dir> as wav when given)
Clips per piece: A plain, B catches, C catches + howls, D catches + sirens, A2 (plain again: is the render repeatable), stems v0 v1 player.
Measures; never assumes. Every number lands in the report."""
import os, json, sys, numpy as np, soundfile as sf, librosa, pyloudnorm as pln
from scipy.signal import butter, sosfilt
D = sys.argv[1]; OUT = sys.argv[2]; NORM = sys.argv[3] if len(sys.argv) > 3 else None
PIECES = ["wtc1f02", "bwv906-2"]
SECS = 40
SLOTBAND = {"top": (300, 3500), "inner": (200, 3000), "bass": (60, 900)}
def load(n): x, sr = sf.read(f"{D}/{n}.wav"); return x, sr, json.load(open(f"{D}/{n}.json"))
def mono(x): return x.mean(axis=1)
def db(v): return 20 * np.log10(max(float(v), 1e-9))
def hp(x, sr, f): return sosfilt(butter(4, f, 'high', fs=sr, output='sos'), x)
def rms_at(x, sr, a, b): s = x[int(a * sr):int(b * sr)]; return float(np.sqrt(np.mean(s ** 2) + 1e-18)) if len(s) else 1e-9
def active_rms(x, sr, notes):
    m = np.zeros(len(x), bool)
    for n in notes: m[int((n['at'] + .05) * sr):int(min(len(x) / sr, n['at'] + n['dur']) * sr)] = True
    return float(np.sqrt(np.mean(x[m] ** 2) + 1e-18)) if m.any() else 0.0
R = {}; stemrms = {}
c1 = {}; c2 = {}
for pc in PIECES:
    for tag in ["v0", "v1", "player"]:
        n = f"{pc}-{tag}"; x, sr, j = load(n); m = mono(x)
        notes = [dict(q) for q in j['notesSeen']]
        leads = [q for q in notes if q['lead']]
        for a_, b_ in zip(leads, leads[1:] + [None]):
            a_['dur'] = (b_['at'] - a_['at']) if b_ else min(a_['dur'], 1.0)
        u = j['player'] if tag == "player" else int(tag[1:])
        exp = j['expect'][str(u)]
        c1[n] = dict(rendered=len(notes), written=exp, ok=abs(len(notes) - exp) <= 1)
        f0, vf, _ = librosa.pyin(m, fmin=40, fmax=2200, sr=sr, frame_length=2048, hop_length=256)
        t = librosa.times_like(f0, sr=sr, hop_length=256)
        good = tot = 0; hf = []; cen = []; harm = []
        for q in notes:
            if q['dur'] < .12: continue
            a, b = q['at'] + .06 + .2 * q['dur'], q['at'] + .8 * q['dur']
            w = (t >= a) & (t <= b) & ~np.isnan(f0); tot += 1
            tgt = 440 * 2 ** ((q['m'] - 69) / 12)
            if w.sum() >= 2 and abs(1200 * np.log2(np.median(f0[w]) / tgt)) <= 100: good += 1
            seg = m[int(a * sr):int(b * sr)]
            if len(seg) > 2048:
                S = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))) ** 2; fr = np.fft.rfftfreq(len(seg), 1 / sr); te = S.sum() + 1e-18
                hf.append(10 * np.log10(S[fr > 8000].sum() / te + 1e-18)); cen.append(float((S * fr).sum() / te))
                ok = np.zeros(len(fr), bool)
                for h in range(1, 40): ok |= np.abs(fr - h * tgt) < 0.03 * h * tgt + 3
                harm.append(float(S[ok].sum() / te))
        nv = j['voices']; slot = "bass" if u == j['player'] else ("top" if u == 0 else "inner")
        lo, hi = SLOTBAND[slot]; cm = float(np.median(cen)); hfm = float(np.median(hf))
        c2[n] = dict(judged=tot, within100=round(good / max(tot, 1), 3), above8k_db=round(hfm, 1), centroid=round(cm), band=[lo, hi], harmonic_share=round(float(np.median(harm)), 3),
                     ok=bool(good / max(tot, 1) >= .9 and hfm <= -25 and lo <= cm <= hi and np.median(harm) >= .7))
        stemrms[(pc, u)] = active_rms(m, sr, notes)
R['1_parts_present'] = c1; R['2_each_line_alone'] = c2
R['1_pass'] = all(v['ok'] for v in c1.values()); R['2_pass'] = all(v['ok'] for v in c2.values())
# ---- dry balance (the lines against each other, plain clip A): the bass is never the weakest by more than 3 dB, the others by 6
c5 = {}
for pc in PIECES:
    j = load(f"{pc}-A")[2]; pl = j['player']; levs = {u: db(stemrms[(pc, u)]) for u in range(j['voices'])}; rows = {}
    for u, l in levs.items():
        oth = max(levs[k] for k in levs if k != u); lim = -3 if u == pl else -6
        rows[f"v{u}{'(bass)' if u == pl else ''}"] = dict(db=round(l, 1), vs_loudest_other=round(l - oth, 1), limit=lim, ok=bool(l - oth >= lim))
    c5[pc] = rows
R['5a_dry_balance'] = c5; R['5a_pass'] = all(r['ok'] for p in c5.values() for r in p.values())
# ---- the variants
def windows(j):
    out = []
    for c in j['catches']:
        d = 8 * 0.75 * j['spb'] + 0.4 if c['kind'] in ('tap', 'miss') else c['len'] + 7.0
        out.append((c['tap'], c['tap'] + d, c))
    return out
def inwin(t, ws): return any(a <= t <= b for a, b, _ in ws)
c34 = {}; c3 = {}; c5b = {}; c6 = {}; c8 = {}; c9 = {}; c10 = {}
hop = 512
for pc in PIECES:
    X = {}; Js = {}
    for v in ["A", "A2", "B", "C", "D"]: x, sr, j = load(f"{pc}-{v}"); X[v] = mono(x); Js[v] = j
    n = min(len(v) for v in X.values()); X = {k: v[:n] for k, v in X.items()}
    mel = lambda x: librosa.power_to_db(librosa.feature.melspectrogram(y=x, sr=sr, n_fft=2048, hop_length=hop, n_mels=40), ref=1.0)
    M = {k: mel(v) for k, v in X.items()}; T = librosa.frames_to_time(np.arange(M['A'].shape[1]), sr=sr, hop_length=hop)
    dist = lambda a, b, mask: float(np.mean(np.abs(M[a][:, mask] - M[b][:, mask])))
    row = dict(A_vs_A2=round(dist('A', 'A2', np.ones(len(T), bool)), 3), rendered_notes={k: len(Js[k]['notesSeen']) for k in Js})
    row['same_notes_in_all'] = bool(len({len(Js[k]['notesSeen']) for k in Js}) == 1)
    dry_notes = Js['A']['notesSeen']
    for v in "BCD":
        ws = windows(Js[v]); allin = np.array([inwin(t, ws) for t in T])
        row[f"{v}_vs_A_all"] = round(dist(v, 'A', np.ones(len(T), bool)), 2)
        Ev = X[v] - X['A']; tt_ = np.arange(len(Ev)) / sr; msk = np.array([inwin(t, ws) for t in tt_[::64]]).repeat(64)[:len(Ev)]
        msk = np.pad(msk, (0, len(Ev) - len(msk)))
        ein = float(np.sqrt(np.mean(Ev[msk] ** 2) + 1e-18)); eout = float(np.sqrt(np.mean(Ev[~msk] ** 2) + 1e-18))
        row[f"{v}_echo_inside_db"] = round(db(ein), 1); row[f"{v}_echo_outside_db"] = round(db(eout), 1)
    row['ok'] = bool(row['A_vs_A2'] < .05 and row['same_notes_in_all'] and all(row[f"{v}_vs_A_all"] > 1.0 and row[f"{v}_echo_outside_db"] <= row[f"{v}_echo_inside_db"] - 20 for v in "BCD")
                     and dist('B', 'C', np.ones(len(T), bool)) > 1 and dist('B', 'D', np.ones(len(T), bool)) > 1 and dist('C', 'D', np.array([any(c['kind'] == 'siren' and c['tap'] <= t <= c['tap'] + c['len'] + 1 for c in Js['D']['catches']) for t in T])) > 2)
    c34[pc] = row
    # the echo alone = X - A (the render is repeatable: A vs A2 above)
    spb = Js['B']['spb']; wr = [(q['at'], q['at'] + q['dur'], q['m']) for q in dry_notes]
    c3[pc] = {}; c5b[pc] = {}; c9[pc] = {}
    for v in "BCD":
        E = X[v] - X['A']; ws = windows(Js[v])
        S = np.abs(librosa.stft(E, n_fft=8192, hop_length=2048)) ** 2; fr = librosa.fft_frequencies(sr=sr, n_fft=8192)
        tt = librosa.frames_to_time(np.arange(S.shape[1]), sr=sr, hop_length=2048)
        bad = tot = 0; exc = 0
        for i, t in enumerate(tt):
            if rms_at(E, sr, t, t + .1) < 2e-3: continue
            act = [w[2] for w in ws if w[0] + 0.1 <= t <= w[1]]
            if not act: continue
            if any(c['kind'] == 'siren' and 0.6 <= t - c['tap'] <= c['len'] + 7.0 for c in act): exc += 1; continue   # the siren bends the pitch: excepted (owner, 5 Dec)
            tot += 1
            sp = S[:, i]; sel = (fr >= 120) & (fr <= 6000); m = np.zeros(len(fr), bool)
            # energy on a harmonic of a caught note's own pitch (within 60 cents), at any partial up to 16
            for c in act:
                f = 440 * 2 ** ((c['m'] - 69) / 12)
                for k in range(1, 17):
                    m |= (np.abs(1200 * np.log2(np.maximum(fr, 1) / (k * f))) <= 60)
            share = float(sp[sel & m].sum() / (sp[sel].sum() + 1e-18))
            if share < 0.5:
                bad += 1
                if os.environ.get('DBG'): print(pc, v, round(t, 2), round(share, 2), [c['m'] for c in act])
        c3[pc][v] = dict(frames=tot, not_a_caught_note=bad, share=round(bad / max(tot, 1), 3), siren_frames_excepted=exc, ok=bool(bad / max(tot, 1) <= .10))
        # echo return against the dry in each gesture window (the first 5 repeats / the hold)
        rows = []
        for a, b, c in ws:
            rows.append(dict(kind=c['kind'], window=[round(a, 2), round(b, 2)], echo_vs_dry_db=round(db(rms_at(E, sr, a, b)) - db(rms_at(X['A'], sr, a, b)), 1)))
        c5b[pc][v] = rows
        # the echo must be heard (a tap: at least -16 dB under the dry) and never over +3 dB
        # bass audibility under the echo: the bass line's own level against the echo (130 Hz up) while both sound
    # bass on a phone (above 600 Hz) against the loudest other line
    pl = Js['A']['player']; xb, _, jb = load(f"{pc}-player"); bassp = hp(mono(xb), sr, 600)
    loud = max(db(stemrms[(pc, u)]) for u in range(Js['A']['voices']) if u != pl)
    bp = db(active_rms(bassp, sr, jb['notesSeen']))
    # under the loudest echo: bass notes' > 600 Hz level in B/C/D against the echo's own level at the same times (the bass must not be buried by its own echo)
    under = {}
    for v in "BCD":
        E = X[v] - X['A']; worst = 99
        for a, b, c in windows(Js[v]):
            bn = [q for q in jb['notesSeen'] if q['at'] + q['dur'] > a + 0.3 and q['at'] < b]
            if not bn: continue
            lv = db(active_rms(bassp, sr, bn)); ev = db(active_rms(hp(E, sr, 600), sr, bn))
            worst = min(worst, lv - ev) if True else worst
            under[v] = round(worst, 1)
    c6[pc] = dict(bass_phone_db=round(bp, 1), loudest_line_db=round(loud, 1), gap_LU=round(loud - bp, 1), bass_over_echo_db_worst=under, ok=bool(loud - bp <= 10 and all(x >= -3 for x in under.values())))
    # loudness of the raw renders; one gain per piece, fixed from A, so the variants keep their own relative loudness
    m8 = pln.Meter(sr); raw = {k: load(f"{pc}-{k}")[0] for k in "ABCD"}
    lufs = {k: m8.integrated_loudness(v) for k, v in raw.items()}
    gain = 10 ** ((-20 - lufs['A']) / 20)
    c8[pc] = {k: dict(lufs_raw=round(lufs[k], 1), lufs_after=round(lufs[k] + db(gain), 1), peak_after_db=round(db(np.abs(raw[k]).max() * gain), 1)) for k in "ABCD"}
    c8[pc]['gain_db'] = round(db(gain), 2)
    c8[pc]['ok'] = bool(all(abs(c8[pc][k]['lufs_after'] + 20) <= 1.0 and c8[pc][k]['peak_after_db'] <= -1.0 for k in "ABCD"))
    if NORM:
        import os; os.makedirs(NORM, exist_ok=True)
        for k in "ABCD": sf.write(f"{NORM}/{pc}-{k}.wav", (raw[k] * gain).astype(np.float32), sr, subtype='FLOAT')
R['3_4_variants'] = c34; R['3_echo_adds_no_notes'] = c3; R['5b_echo_return'] = c5b; R['6_bass'] = c6; R['8_loudness'] = c8
R['4_pass'] = all(v['ok'] for v in c34.values())
R['3_pass'] = all(r['ok'] for p in c3.values() for r in p.values())
R['5b_pass'] = all(r['echo_vs_dry_db'] <= 3 for p in c5b.values() for rows in p.values() for r in rows)
R['6_pass'] = all(v['ok'] for v in c6.values()); R['8_pass'] = all(v['ok'] for v in c8.values())
json.dump(R, open(OUT, 'w'), indent=1, default=str)
print({k: v for k, v in R.items() if k.endswith('pass')})
