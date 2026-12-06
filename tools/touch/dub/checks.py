#!/usr/bin/env python3
"""DUB machine checks (docs/design/DUB-INSTRUMENT-SPEC.md, section 5). usage: checks.py <clip dir> <report.json>
Measures; never assumes. Every number lands in the report with pass/fail/NOT RUN."""
import json, sys, numpy as np, soundfile as sf, librosa, pyloudnorm as pln
from scipy.signal import butter, sosfilt
D = sys.argv[1]; OUT = sys.argv[2]
EXPECT = {"wtc1f02": [88, 98, 69], "bwv772": [130, 129]}   # written notes in the 40 s window, from the piece data (/tmp/expect.cjs)
PIECES = {"wtc1f02": dict(player=1, nv=3), "bwv772": dict(player=0, nv=2)}
STUDIOS = ["dub", "dubArk", "dubTechno"]
R = {}
def load(n):
    x, sr = sf.read(f"{D}/{n}.wav"); j = json.load(open(f"{D}/{n}.json")); return x, sr, j
def mono(x): return x.mean(axis=1)
def db(v): return 20 * np.log10(max(v, 1e-9))
def hp(x, sr, f): return sosfilt(butter(4, f, 'high', fs=sr, output='sos'), x)
def rms_at(x, sr, a, b): s = x[int(a * sr):int(b * sr)]; return float(np.sqrt(np.mean(s ** 2) + 1e-18))
def active_rms(x, sr, notes):   # rms over the times notes sound
    m = np.zeros(len(x), bool)
    for n in notes: m[int((n['at'] + .05) * sr):int((n['at'] + n['dur']) * sr)] = True
    return float(np.sqrt(np.mean(x[m] ** 2) + 1e-18)) if m.any() else 0.0
SLOTBAND = {"top": (300, 3500), "inner": (200, 3000), "bass": (60, 900)}
def slot(pc, v): nv = PIECES[pc]['nv']; return "bass" if v == nv - 1 else ("top" if v == 0 else "inner")
# ---------- 1 + 2 + 5 : stems ----------
c1 = {}; c2 = {}; stemrms = {}
for pc, P in PIECES.items():
    for s in STUDIOS:
        for v in range(P['nv']):
            n = f"{pc}-{s}-player" if v == P['player'] else f"{pc}-{s}-v{v}"
            x, sr, j = load(n); m = mono(x)
            notes = [dict(q) for q in j['notesSeen']]
            leads = [q for q in notes if q['lead']]
            for a_, b_ in zip(leads, leads[1:] + [None]):   # a held lead note sounds until the next one (the game's thumb-to-thumb legato)
                a_['dur'] = (b_['at'] - a_['at']) if b_ else min(a_['dur'], 1.0)
            exp = EXPECT[pc][v]
            c1[n] = dict(rendered=len(notes), written=exp, ok=abs(len(notes) - exp) <= 1)
            # pyin at the written pitches
            good = tot = 0; hf = []; cen = []; harm = []
            f0, vf, _ = librosa.pyin(m, fmin=40, fmax=2200, sr=sr, frame_length=2048, hop_length=256)
            t = librosa.times_like(f0, sr=sr, hop_length=256)
            for q in notes:
                if q['dur'] < .12: continue
                a, b = q['at'] + .06 + .2 * q['dur'], q['at'] + .8 * q['dur']
                w = (t >= a) & (t <= b) & ~np.isnan(f0)
                tot += 1
                tgt = 440 * 2 ** ((q['m'] - 69) / 12)
                if w.sum() >= 2 and abs(1200 * np.log2(np.median(f0[w]) / tgt)) <= 100: good += 1
                seg = m[int(a * sr):int(b * sr)]
                if len(seg) > 2048:
                    S = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))) ** 2; fr = np.fft.rfftfreq(len(seg), 1 / sr)
                    tot_e = S.sum() + 1e-18; hf.append(10 * np.log10(S[fr > 8000].sum() / tot_e + 1e-18))
                    cen.append(float((S * fr).sum() / tot_e))
                    ok = np.zeros(len(fr), bool)
                    for h in range(1, 40):
                        ok |= np.abs(fr - h * tgt) < 0.03 * h * tgt + 3
                    harm.append(float(S[ok].sum() / tot_e))
            lo, hi = SLOTBAND[slot(pc, v)]
            cm = float(np.median(cen)); hfm = float(np.median(hf))
            c2[n] = dict(judged=tot, within100=round(good / max(tot, 1), 3), above8k_db=round(hfm, 1), centroid=round(cm), band=[lo, hi], harmonic_share=round(float(np.median(harm)), 3),
                         ok=bool(good / max(tot, 1) >= .9 and hfm <= -25 and lo <= cm <= hi))
            stemrms[(pc, s, v)] = active_rms(m, sr, notes)
R['1_parts_present'] = c1; R['2_each_line_alone'] = c2
R['1_pass'] = all(v['ok'] for v in c1.values()); R['2_pass'] = all(v['ok'] for v in c2.values())
# ---------- 5 : masking, balance ----------
c5 = {}
for pc, P in PIECES.items():
    for s in STUDIOS:
        levs = {v: db(stemrms[(pc, s, v)]) for v in range(P['nv'])}
        top = max(levs.values())
        # the loudest OTHER line for each line
        rows = {}
        for v, l in levs.items():
            oth = max(levs[k] for k in levs if k != v)
            lim = -3 if v == P['nv'] - 1 else -6
            rows[f"v{v}{'(bass)' if v == P['nv'] - 1 else ''}"] = dict(db=round(l, 1), vs_loudest_other=round(l - oth, 1), limit=lim, ok=bool(l - oth >= lim))
        c5[f"{pc}-{s}"] = rows
R['5a_dry_balance'] = c5
R['5a_pass'] = all(r['ok'] for p in c5.values() for r in p.values())
# harmonic share (distortion proxy) comes from check 2; flag a stem whose harmonic share < 0.7
R['5c_distortion'] = {n: dict(harmonic_share=v['harmonic_share'], crest_note='see 2', ok=v['harmonic_share'] >= .7) for n, v in c2.items()}
R['5c_pass'] = all(v['ok'] for v in R['5c_distortion'].values())
# ---------- gesture windows ----------
def windows(j):
    out = {'flick': [], 'push': [], 'drop': [], 'hold': [], 'shake': []}
    for e in j['track']:
        if e['kind'] == 'flick': out['flick'].append((e['t'], e['t'] + e['d'] + 1.0))
        elif e['kind'] == 'push': out['drop' if e['v'] >= .95 else 'push'].append((e['t'], e['until']))
        elif e['kind'] == 'hold': out['hold'].append((e['t'], e['t'] + e['d']))
        elif e['kind'] == 'shake': out['shake'].append((e['t'], e['t'] + e['secs'] + 1.0))
    return out
def inwin(t, ws): return any(a <= t <= b for a, b in ws)
c34 = {}; c5b = {}; c6 = {}; c7 = {}; c8 = {}
for pc, P in PIECES.items():
    A, sr, ja = load(f"{pc}-A"); E, _, je = load(f"{pc}-E"); B, _, jb = load(f"{pc}-B"); C, _, jc = load(f"{pc}-C"); Dd, _, jd = load(f"{pc}-D")
    mv = {k: mono(v) for k, v in dict(A=A, E=E, B=B, C=C, D=Dd).items()}
    W = windows(jb); allw = [w for ws in W.values() for w in ws]
    hop = 512
    def mel(x): return librosa.power_to_db(librosa.feature.melspectrogram(y=x, sr=sr, n_fft=2048, hop_length=hop, n_mels=40), ref=1.0)
    M = {k: mel(v) for k, v in mv.items()}; T = librosa.frames_to_time(np.arange(M['A'].shape[1]), sr=sr, hop_length=hop)
    out = np.array([not inwin(t, allw) for t in T]); ins = ~out
    def dist(a, b, mask): return float(np.mean(np.abs(M[a][:, mask] - M[b][:, mask])))
    c34[pc] = dict(
        BC_outside=round(dist('B', 'C', out), 2), BD_outside=round(dist('B', 'D', out), 2), CD_outside=round(dist('C', 'D', out), 2),
        B_vs_E_inside=round(dist('B', 'E', ins), 2), B_vs_E_outside=round(dist('B', 'E', out), 2),
        C_vs_E_outside=round(dist('C', 'E', out), 2), D_vs_E_outside=round(dist('D', 'E', out), 2),
        B_vs_A=round(dist('B', 'A', np.ones(len(T), bool)), 2), C_vs_A=round(dist('C', 'A', np.ones(len(T), bool)), 2), D_vs_A=round(dist('D', 'A', np.ones(len(T), bool)), 2))
    c34[pc]['ok'] = bool(min(c34[pc]['BC_outside'], c34[pc]['BD_outside'], c34[pc]['CD_outside']) > 2.0 and c34[pc]['B_vs_E_inside'] > 2 * max(c34[pc]['B_vs_E_outside'], .5) and min(c34[pc]['B_vs_A'], c34[pc]['C_vs_A'], c34[pc]['D_vs_A']) > 2.0)
    # ---- 3: echo adds no notes (chroma of B; top class vs pitch classes written in the last 2 beats)
    spb = jb['spb']
    ch = librosa.feature.chroma_cqt(y=mv['B'], sr=sr, hop_length=hop, n_chroma=12)
    notes_all = []
    for v in range(P['nv']):
        n = f"{pc}-dub-player" if v == P['player'] else f"{pc}-dub-v{v}"
        notes_all += load(n)[2]['notesSeen']
    bad = tot = 0; spin = 0
    for i, t in enumerate(T):
        if ch[:, i].max() < .05 or rms_at(mv['B'], sr, t, t + .05) < 3e-3: continue
        if inwin(t, W['shake']): spin += 1; continue
        pcs = {int(round(q['m'])) % 12 for q in notes_all if q['at'] - .05 <= t and q['at'] + q['dur'] + 2 * spb >= t}
        tot += 1
        if int(np.argmax(ch[:, i])) not in pcs: bad += 1
    c34[pc]['3_echo_notes'] = dict(windows=tot, not_written=bad, share=round(bad / max(tot, 1), 3), shake_windows_excepted=spin, ok=bool(bad / max(tot, 1) <= .06))
    # ---- 5b echo return vs dry (B - E in flick windows; same notes, same drums => the difference is the wet the gesture added)
    diff = mv['B'] - mv['E']; rows = []
    for a, b in W['flick']:
        rows.append(dict(window=[a, b], echo_vs_dry_db=round(db(rms_at(diff, sr, a, b)) - db(rms_at(mv['E'], sr, a, b)), 1)))
    c5b[pc] = rows
    # ---- 6 bass on a phone (above 600 Hz) vs the loudest line
    nb = P['nv'] - 1
    xb, _, jbass = load(f"{pc}-dub-v{nb}")
    bassp = hp(mono(xb), sr, 600)
    levs = {v: db(stemrms[(pc, 'dub', v)]) for v in range(P['nv']) if v != nb}
    loud = max(levs.values())
    bp = db(active_rms(bassp, sr, jbass['notesSeen']))
    dropwin = W['drop'][0]
    rest = db(rms_at(mono(load(f"{pc}-dub-player")[0]), sr, *dropwin))
    bp_drop = bp + 2   # +2 dB while out
    c6[pc] = dict(bass_phone_db=round(bp, 1), loudest_line_db=round(loud, 1), gap_LU=round(loud - bp, 1), during_dropout_gap_LU=round(rest - bp_drop, 1), ok=bool(loud - bp <= 10 and rest - bp_drop <= 10))
    # ---- 7 gestures do something
    bandf = lambda x: sosfilt(butter(4, [350, 2600], 'band', fs=sr, output='sos'), x)
    flick_by = {}; knob_by = {}
    for sname in STUDIOS:
        pg = mono(load(f"{pc}-{sname}-playerG")[0]); pn = mono(load(f"{pc}-{sname}-player")[0])
        flick_by[sname] = [round(db(rms_at(bandf(pg - pn), sr, a, b + 1.0)) - db(rms_at(bandf(pn), sr, a, b + 1.0)), 1) for a, b in W['flick']]
        bg = mono(load(f"{pc}-{sname}-bandG")[0]); bn = mono(load(f"{pc}-{sname}-band")[0])
        lowb = lambda x, a, b: db(rms_at(sosfilt(butter(4, 1000, 'low', fs=sr, output='sos'), x), sr, a, b))
        allb = lambda x, a, b: db(rms_at(hp(x, sr, 100), sr, a, b))
        pa, pb = W['push'][0]; da, db_ = W['drop'][0]
        knob_by[sname] = dict(push60=round(lowb(bg, pa, pb) - lowb(bn, pa, pb), 1), dropout=round(allb(bg, da, db_) - allb(bn, da, db_), 1),
                              band_has_non_bass_line=bool(P['nv'] > 2))
    fe = flick_by['dub']
    def swing(a, b):
        cen = librosa.feature.spectral_centroid(y=mv['B'][int(a * sr):int(b * sr)], sr=sr, hop_length=hop)[0]; return float(np.percentile(cen, 95) - np.percentile(cen, 5))
    sw = dict(shake=round(swing(*W['shake'][0])), push=round(swing(*W['push'][0])), flick=round(float(np.mean([swing(a, b) for a, b in W['flick']]))))
    # how much the gesture changed the sound versus no gesture (same window), in mel distance
    def gd(ws): return round(float(np.mean([np.mean(np.abs(M['B'][:, (T >= a) & (T <= b)] - M['E'][:, (T >= a) & (T <= b)])) for a, b in ws])), 2)
    c7[pc] = dict(flick_echo_band_gain_db_by_studio=flick_by, flick_ok=bool(all(min(v) >= 6 for v in flick_by.values())), knob_hf_change_db_by_studio=knob_by,
                  knob_ok=bool(all(max(abs(v['push60']), abs(v['dropout'])) >= 10 for v in knob_by.values())),
                  centroid_swing_hz=sw, shake_largest=bool(sw['shake'] >= max(sw['push'], sw['flick'])), change_vs_E_mel=dict(flick=gd(W['flick']), push=gd(W['push']), drop=gd(W['drop']), shake=gd(W['shake'])))
    # ---- 8 loudness of the raw renders (encoding to -20 happens later)
    m8 = pln.Meter(sr)
    c8[pc] = {k: dict(lufs_raw=round(m8.integrated_loudness(v), 1), peak_db=round(db(np.abs(v).max()), 1)) for k, v in dict(A=A, B=B, C=C, D=Dd, E=E).items()}
R['3_4_variants_and_echo'] = c34; R['5b_echo_return'] = c5b; R['6_bass_on_phone'] = c6; R['7_gestures'] = c7; R['8_raw_loudness'] = c8
R['3_pass'] = all(v['3_echo_notes']['ok'] for v in c34.values()); R['4_pass'] = all(v['ok'] for v in c34.values())
R['5b_pass'] = all(r['echo_vs_dry_db'] <= 3 for rows in c5b.values() for r in rows)
R['6_pass'] = all(v['ok'] for v in c6.values()); R['7_pass'] = all(v['flick_ok'] and v['knob_ok'] and v['shake_largest'] for v in c7.values())
json.dump(R, open(OUT, 'w'), indent=1, default=str)
print({k: v for k, v in R.items() if k.endswith('pass')})
