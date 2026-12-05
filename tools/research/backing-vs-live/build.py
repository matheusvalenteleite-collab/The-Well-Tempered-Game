"""Backing-vs-live listening clips (docs/research/BACKING-VS-LIVE.md). Fugue I/2, bars 1-10, tempo 70 (the game's NORMAL step).
Makes 32 kHz stereo f32 clips for tools/touch/listening-session/encode-mono.cjs, and checks each part alone and the mixes.
usage: python3 build.py <work dir>   (needs <work>/r/stringConsort--wtc1f02-m{none,12,02,01}.f32 from render.cjs with MAXS=36 DRUMS=none, and <work>/notes.json from
tools/research/ai-instruments/dump.cjs; the stems are read from public/recorded/{wtc1f02,popchoir/wtc1f02}/default-solo-vK.ogg)"""
import sys, json, subprocess, os, numpy as np, librosa
W = sys.argv[1]; SR = 32000; ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
d = json.load(open(f'{W}/notes.json')); BPM = 70; TO = 76800; PRE = 0.5; LEN = 36.8
sec = lambda t: t / d['tpq'] * 60 / BPM; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
NAMES = ['soprano', 'alto', 'bass']
notes = [[n for n in d['voices'][v] if n[0] < TO] for v in range(3)]
def dec(path, skip=0.0):
    y = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-'], capture_output=True).stdout, np.float32)
    y = y[int(skip * SR):int((skip + LEN) * SR)]
    return np.pad(y, (0, int(LEN * SR) - len(y)))
def game(tag):  # the game's own renderer: stereo f32 -> (2, n)
    a = np.fromfile(f'{W}/r/stringConsort--wtc1f02-m{tag}.f32', np.float32).reshape(-1, 2).T
    a = a[:, :int(LEN * SR)]; return np.pad(a, ((0, 0), (0, int(LEN * SR) - a.shape[1])))
stem = {k: [dec(f'{ROOT}/public/recorded/{p}/default-solo-v{v}.ogg', PRE) for v in range(3)] for k, p in (('ddsp', 'wtc1f02'), ('pop', 'popchoir/wtc1f02'))}
live = {0: game('12'), 1: game('02'), 2: game('01')}; everything = game('none')
def pan(y, p):  # equal-power, the game's POP_PANS[3] = -0.15, 0, 0.15
    a = (p + 1) * np.pi / 4; return np.stack([y * np.cos(a), y * np.sin(a)])
PANS = [-0.15, 0, 0.15]
def gate(v):  # sample mask where the line's notes sound
    m = np.zeros(int(LEN * SR), bool)
    for on, du, *_ in notes[v]: m[int(sec(on) * SR):int(sec(on + du) * SR)] = True
    return m
def rms(y, m): y = y.mean(0) if y.ndim == 2 else y; return float(np.sqrt(np.mean(y[m] ** 2)))
def mix_clip(kind, live_v):
    """kind ddsp|pop backing (the two lines that are not live_v) + the game's live line live_v on STRING CONSORT, the live line at the RMS of the stem it replaces."""
    out = np.zeros((2, int(LEN * SR)), np.float32)
    for v in range(3):
        if v == live_v: continue
        out += pan(stem[kind][v], PANS[v])
    g = rms(stem[kind][live_v], gate(live_v)) / rms(live[live_v], gate(live_v))
    return out + live[live_v] * g, g
def full(kind):
    return sum(pan(stem[kind][v], PANS[v]) for v in range(3)).astype(np.float32)
clips = {
    '1-ddsp-live-soprano': mix_clip('ddsp', 0), '2-pop-live-soprano': mix_clip('pop', 0), '3-game-today': (everything, 1.0),
    '4-ddsp-live-bass': mix_clip('ddsp', 2), '5-ddsp-all-generated': (full('ddsp'), 1.0)}
os.makedirs(f'{W}/clips', exist_ok=True)
for k, (y, g) in clips.items(): y.T.astype(np.float32).tofile(f'{W}/clips/{k}.f32'); print(k, 'live gain', round(g, 2))
# ---------- machine checks ----------
rep = {}
def pitch_check(y, v, label):
    """y mono: per written note (>=0.15 s) the median pyin f0 in the middle 60% of the note vs the written pitch; the harmonic-to-noise ratio; the share of silence."""
    y16 = librosa.resample(y, orig_sr=SR, target_sr=16000) if False else y
    f0, vf, _ = librosa.pyin(y, fmin=40, fmax=2000, sr=SR, frame_length=2048, hop_length=256)
    cs = []
    for on, du, p, *_ in notes[v]:
        a, b = sec(on), sec(min(on + du, TO))
        if b - a < 0.15: continue
        i0, i1 = int((a + .2 * (b - a)) * SR / 256), max(int((a + .8 * (b - a)) * SR / 256), int((a + .2 * (b - a)) * SR / 256) + 1)
        s = f0[i0:i1]; s = s[~np.isnan(s)]
        if len(s) >= 2: cs.append(1200 * np.log2(np.median(s) / hz(p)))
    cs = np.abs(np.array(cs)); within = int((cs < 100).sum())
    # harmonic-to-noise: in each long note, energy at harmonics 1-8 (+-40 cents) against the rest, 50 Hz-6 kHz
    hnr = []
    for on, du, p, *_ in notes[v]:
        a, b = sec(on), sec(min(on + du, TO))
        if b - a < 0.3: continue
        seg = y[int((a + .15 * (b - a)) * SR):int((a + .85 * (b - a)) * SR)] * np.hanning(int((a + .85 * (b - a)) * SR) - int((a + .15 * (b - a)) * SR))
        S = np.abs(np.fft.rfft(seg, 1 << 16)) ** 2; fr = np.fft.rfftfreq(1 << 16, 1 / SR); band = (fr > 50) & (fr < 6000)
        hm = np.zeros_like(band)
        for h in range(1, 9): hm |= (np.abs(1200 * np.log2(np.maximum(fr, 1e-9) / (hz(p) * h))) < 40)
        hm &= band
        if S[hm].sum() > 0 and S[band & ~hm].sum() > 0: hnr.append(10 * np.log10(S[hm].sum() / S[band & ~hm].sum()))
    n_total = len([1 for n in notes[v]]); sil = 1 - float(np.mean(np.abs(y[gate(v)]) > 0.01 * np.abs(y).max()))
    rep[label] = dict(notes=n_total, pitched=len(cs), within100=within, median_cents=round(float(np.median(cs)), 1) if len(cs) else None,
                      hnr_db_median=round(float(np.median(hnr)), 1) if hnr else None, silent_share_in_notes=round(sil, 3), peak=round(float(np.abs(y).max()), 3))
    print(label, rep[label])
for kind in ('ddsp', 'pop'):
    for v in range(3): pitch_check(stem[kind][v], v, f'{kind}-stem-{NAMES[v]}-alone')
for v in range(3): pitch_check(live[v].mean(0), v, f'game-STRING-CONSORT-{NAMES[v]}-alone')
# masking: in a mix, for each long note (>=0.3 s) the energy at the written pitch's first 3 harmonics from its own line against the energy there from the other lines
# (the other lines taken from their own alone-renders, so the test is not the mix's loudness but the spectral overlap); share of notes where own >= others - 6 dB
def masking(parts, label):
    """parts: list of 3 mono arrays (the lines as they sit in the clip, level included)."""
    res = {}
    for v in range(3):
        ok = tot = 0
        for on, du, p, *_ in notes[v]:
            a, b = sec(on), sec(min(on + du, TO))
            if b - a < 0.3: continue
            i0, i1 = int((a + .15 * (b - a)) * SR), int((a + .85 * (b - a)) * SR); w = np.hanning(i1 - i0)
            fr = np.fft.rfftfreq(1 << 16, 1 / SR); hm = np.zeros(len(fr), bool)
            for h in (1, 2, 3): hm |= (np.abs(1200 * np.log2(np.maximum(fr, 1e-9) / (hz(p) * h))) < 50)
            e = [np.sum((np.abs(np.fft.rfft(parts[u][i0:i1] * w, 1 << 16)) ** 2)[hm]) for u in range(3)]
            oth = sum(e[u] for u in range(3) if u != v); tot += 1; ok += int(e[v] >= oth * 0.25)
        res[NAMES[v]] = f'{ok}/{tot}'
    rep[f'masking-{label}'] = res; print('masking', label, res)
def parts_of(kind, live_v):
    key = {('ddsp', 0): '1-ddsp-live-soprano', ('pop', 0): '2-pop-live-soprano', ('ddsp', 2): '4-ddsp-live-bass'}[(kind, live_v)]
    return [live[v].mean(0) * clips[key][1] if v == live_v else stem[kind][v] for v in range(3)]
masking(parts_of('ddsp', 0), '1-ddsp-live-soprano'); masking(parts_of('pop', 0), '2-pop-live-soprano'); masking(parts_of('ddsp', 2), '4-ddsp-live-bass')
masking([live[v].mean(0) for v in range(3)], '3-game-today')
masking(stem['ddsp'], '5-ddsp-all-generated')
# the mixes: note counts present (each line's notes sound in the mix), the variants differ from A, and the bass level
def line_level_db(y, v):
    m = gate(v); return 20 * np.log10(rms(y, m) + 1e-9)
for k, (y, g) in clips.items():
    rep[f'clip-{k}'] = dict(secs=round(y.shape[1] / SR, 1), peak=round(float(np.abs(y).max()), 3))
diff = lambda a, b: round(float(np.sqrt(np.mean((a.mean(0) - b.mean(0)) ** 2)) / np.sqrt(np.mean(b.mean(0) ** 2))), 2)
# the live line is in the mix: at each of its notes (>=0.3 s) the energy at its first 3 harmonics rises by >= 3 dB against the same mix without it
def present(k, kind, lv):
    full_ = clips[k][0].mean(0); back = sum(stem[kind][v] for v in range(3) if v != lv) if True else 0
    back = sum(pan(stem[kind][v], PANS[v]) for v in range(3) if v != lv).mean(0); ok = tot = 0
    for on, du, p, *_ in notes[lv]:
        a, b = sec(on), sec(min(on + du, TO))
        if b - a < 0.3: continue
        i0, i1 = int((a + .15 * (b - a)) * SR), int((a + .85 * (b - a)) * SR); w = np.hanning(i1 - i0)
        fr = np.fft.rfftfreq(1 << 16, 1 / SR); hm = np.zeros(len(fr), bool)
        for h in (1, 2, 3): hm |= (np.abs(1200 * np.log2(np.maximum(fr, 1e-9) / (hz(p) * h))) < 50)
        e = lambda y: np.sum((np.abs(np.fft.rfft(y[i0:i1] * w, 1 << 16)) ** 2)[hm])
        tot += 1; ok += int(e(full_) >= 2 * e(back))
    rep[f'live-line-present-{k}'] = f'{ok}/{tot} notes up by >= 3 dB'; print('present', k, ok, tot)
present('1-ddsp-live-soprano', 'ddsp', 0); present('2-pop-live-soprano', 'pop', 0); present('4-ddsp-live-bass', 'ddsp', 2)
rep['differ-from-3'] = {k: diff(clips[k][0], clips['3-game-today'][0]) for k in clips if k != '3-game-today'}
rep['differ-1-vs-2'] = diff(clips['1-ddsp-live-soprano'][0], clips['2-pop-live-soprano'][0])
levels = {}
for k, kind, lv in (('1-ddsp-live-soprano', 'ddsp', 0), ('2-pop-live-soprano', 'pop', 0), ('4-ddsp-live-bass', 'ddsp', 2)):
    ps = parts_of(kind, lv); levels[k] = [float(round(line_level_db(ps[v], v), 1)) for v in range(3)]
levels['3-game-today'] = [float(round(line_level_db(live[v].mean(0), v), 1)) for v in range(3)]
levels['5-ddsp-all-generated'] = [float(round(line_level_db(stem['ddsp'][v], v), 1)) for v in range(3)]
rep['line-levels-db-rms-in-own-notes (soprano, alto, bass)'] = levels; print('levels', levels)
json.dump(rep, open(f'{W}/checks.json', 'w'), indent=1)
