"""JAZZ QUARTET piano gesture clips (docs/design/JAZZ-PIANO-GESTURES.md). Listening only; nothing enters the game.
Renders Fugue I/2 bars 3-8 (tempo 70) from the game's own sample banks (public/samples: grand = Salamander, jazzVibes, jazzBass), offline, in Python.
Band = vibraphone (soprano), bass; the live line = the piano playing the ALTO. The gestures act on the alto's written notes only.
usage: python3 build.py <work dir>   (needs <work>/notes.json from tools/research/ai-instruments/dump.cjs wtc1f02; writes <work>/clips/*.f32 + report.json)"""
import sys, json, os, subprocess, numpy as np, librosa
from scipy.signal import lfilter
W = sys.argv[1]; SR = 32000; ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..')); S = ROOT + '/public/samples'
d = json.load(open(f'{W}/notes.json')); BPM = 70; T0, T1 = 2 * 7680, 8 * 7680; TPB = 1920
sec = lambda t: (t - T0) / d['tpq'] * 60 / BPM; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
LEN = sec(T1) + 2.5; N = int(LEN * SR)
notes = [[tuple(n) for n in d['voices'][v] if T0 <= n[0] < T1] for v in range(3)]   # (tick, dur, pitch, ...)
NAMES = ['soprano (vibraphone)', 'alto (piano)', 'bass']
NOTE = {'C': 0, 'Cs': 1, 'D': 2, 'Ds': 3, 'E': 4, 'F': 5, 'Fs': 6, 'G': 7, 'Gs': 8, 'A': 9, 'As': 10, 'B': 11}
_cache = {}
def load(path):
    if path not in _cache:
        y = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-'], capture_output=True).stdout, np.float32)
        _cache[path] = y
    return _cache[path]
def bank(folder, suffix=''):
    out = {}
    for f in os.listdir(f'{S}/{folder}'):
        if not f.endswith('.mp3') or (suffix and not f.endswith(suffix + '.mp3')) or (not suffix and '-v' in f): continue
        nm = f[:-4].split('-')[0]; k = nm.rstrip('0123456789'); o = int(nm[len(k):]); out[(o + 1) * 12 + NOTE[k]] = f'{S}/{folder}/{f}'
    return out
BANKS = {'grandSoft': bank('grand', '-v7'), 'grandHard': bank('grand', '-v12'), 'vibes': bank('jazzVibes'), 'bass': bank('jazzBass')}
def voice(bk, midi, dur, vel=1.0, release=0.25, lp=None, start_cut=0.0):
    """One note from the sample nearest below/above, resampled by <= 1.5 semitones; ended by a release fade after dur seconds."""
    keys = sorted(BANKS[bk]); k = min(keys, key=lambda x: abs(x - midi)); y = load(BANKS[bk][k])
    r = 2 ** ((midi - k) / 12); y = librosa.resample(y, orig_sr=SR, target_sr=SR / r) if abs(r - 1) > 1e-3 else y
    y = y[int(start_cut * SR):]
    n = min(len(y), int((dur + release) * SR)); y = y[:n].copy()
    e = np.ones(n); i0 = int(dur * SR)
    if i0 < n: e[i0:] = np.linspace(1, 0, n - i0) ** 2
    y = y * e * vel
    if lp: y = lfilter([lp], [1, -(1 - lp)], y)
    return y
def put(buf, y, t, gain=1.0):
    i = int(t * SR)
    if i < 0 or i >= len(buf): return
    j = min(len(buf), i + len(y)); buf[i:j] += y[:j - i] * gain
def piano(vel, midi, dur, **kw):
    """Salamander's two layers crossfaded by touch (0..1), levelled so a soft touch is roughly 14 dB under a hard one."""
    s, h = (1 - vel), vel
    y = voice('grandSoft', midi, dur, s * 0.9, **kw) if s > 0.02 else 0
    z = voice('grandHard', midi, dur, h * 1.0, **kw) if h > 0.02 else 0
    if isinstance(y, int): return z
    if isinstance(z, int): return y
    n = max(len(y), len(z)); o = np.zeros(n); o[:len(y)] += y; o[:len(z)] += z; return o * (0.18 + 0.82 * vel ** 1.3)
# ---------- gestures: each takes the alto's written notes and returns a list of strikes (time ticks, dur ticks, midi, touch, kind) ----------
def beat_pos(t): return (t - 0) % (4 * TPB)
def plain(ns): return [(t, du, p, 0.6, 'n') for t, du, p, *_ in ns]
def accents(ns):   # the flick = a hard, bright strike: backbeat (beats 2 and 4) and every note that is syncopated (starts on an off-beat eighth and is held over the next beat) hard; the rest light
    out = []
    for t, du, p, *_ in ns:
        b = beat_pos(t); bt = b // TPB; frac = b % TPB
        hard = (frac == 0 and bt in (1, 3)) or (frac == 960 and du >= 960)
        out.append((t, du, p, 0.95 if hard else 0.38, 'n'))
    return out
def ghosts(ns):    # ghost notes: the written sixteenths that fall between the eighths are played dead and soft (no note added or removed); the rest stay as plain
    out = []
    for t, du, p, *_ in ns:
        g = (t % 960 == 480 and du <= 480)
        out.append((t, du, p, 0.2 if g else 0.62, 'g' if g else 'n'))
    return out
def warp(t):       # swing: the second eighth of each beat moves from 1/2 to 2/3 of the beat (triplet swing); applied to onsets and ends
    q, r = divmod(t, TPB); return q * TPB + (r * 4 // 3 if r <= 960 else 1280 + (r - 960) * 640 // 960)
def swing(ns):
    out = []
    for t, du, p, *_ in ns:
        a = warp(t); b = warp(t + du); out.append((a, max(b - a, 240), p, 0.6, 'n'))
    return out
def roll_set(ns, others):   # the rolled chord: on the long written notes (>= a quarter) the piano first spreads the pitches the band is sounding at that instant, bottom up, ~28 ms apart, ending on the written note
    out = []
    for t, du, p, *_ in ns:
        if du >= 1920 or (du >= 960 and t % TPB == 0):
            sounding = sorted({q for v in (0, 2) for (tt, dd, q, *_) in others[v] if tt <= t < tt + dd})
            below = [q for q in sounding if q < p]; above = [q for q in sounding if q > p]
            seq = below + [p] + above
            for i, q in enumerate(seq): out.append((t, du, q, 0.62 if q == p else 0.4, 'r', i * 0.028 - (seq.index(p)) * 0.028))
        else: out.append((t, du, p, 0.6, 'n'))
    return out
def render_piano(strikes):
    buf = np.zeros(N)
    for s in strikes:
        t, du, p, vel, kind, *off = s; off = off[0] if off else 0.0
        a = sec(t) + off + 0.1; dur_s = max((sec(t + du) - sec(t)), 0.12)
        if kind == 'g': y = piano(vel, p, 0.2, release=0.1, lp=0.5)
        else: y = piano(vel, p, dur_s * 1.05, release=0.3)
        put(buf, y, a)
    return buf
def render_line(bk, ns, gain=1.0, rel=0.3, dur_mul=1.0, shorten=0.0):
    buf = np.zeros(N)
    for t, du, p, *_ in ns: put(buf, voice(bk, p, max(sec(t + du) - sec(t), 0.1) * dur_mul, rel and 1.0, release=rel), sec(t) + 0.1)
    return buf * gain
def gate(ns, pad=0.0):
    m = np.zeros(N, bool)
    for t, du, *_ in ns: m[int((sec(t) + 0.1) * SR):int((sec(t + du) + 0.1 + pad) * SR)] = True
    return m
rms = lambda y, m: float(np.sqrt(np.mean(y[m] ** 2)))
# ---------- build ----------
sop = render_line('vibes', notes[0], rel=0.4); bas = render_line('bass', notes[2], rel=0.15, dur_mul=0.9)
base_piano = render_piano(plain(notes[1]))
# levels: the piano (plain) is the reference; the vibes sit 2 dB under it (the game's mix is a band, not a solo), the bass 1 dB over (the bass stays audible)
g_sop = rms(base_piano, gate(notes[1])) / rms(sop, gate(notes[0])) * 10 ** (-2 / 20); g_bas = rms(base_piano, gate(notes[1])) / rms(bas, gate(notes[2])) * 10 ** (1 / 20)
PAN = {'s': -0.18, 'p': 0.16, 'b': 0.04}
def pan(y, p): a = (p + 1) * np.pi / 4; return np.stack([y * np.cos(a), y * np.sin(a)])
def mix(pn): return (pan(sop * g_sop, PAN['s']) + pan(pn, PAN['p']) + pan(bas * g_bas, PAN['b'])).astype(np.float32)
V = {'A-plain': plain(notes[1]), 'B-accents': accents(notes[1]), 'C-ghosts': ghosts(notes[1]), 'D-swing': swing(notes[1]), 'E-roll': roll_set(notes[1], notes),
     'F-accents-ghosts-swing': None}
V['F-accents-ghosts-swing'] = [(warp(t), max(warp(t + du) - warp(t), 240), p, (0.2 if (t % 960 == 480 and du <= 480) else (0.95 if ((t % (4 * TPB) in (TPB, 3 * TPB)) or (t % TPB == 960 and du >= 960)) else 0.4)), 'g' if (t % 960 == 480 and du <= 480) else 'n') for t, du, p, *_ in notes[1]]
os.makedirs(f'{W}/clips', exist_ok=True)
alone = {k: render_piano(v) for k, v in V.items()}
for k in V: mix(alone[k]).T.tofile(f'{W}/clips/{k}.f32')
np.stack([alone['A-plain']] * 2).T.astype(np.float32).tofile(f'{W}/clips/R-piano-alone.f32')
np.save(f'{W}/alone.npy', alone, allow_pickle=True)
# ---------- machine checks ----------
rep = {'gains': {'vibes': round(g_sop, 3), 'bass': round(g_bas, 3)}, 'clips': {}}
def pitch_check(y, ns, label, shift=None):
    f0, vf, _ = librosa.pyin(y.astype(np.float32), fmin=40, fmax=2200, sr=SR, frame_length=2048, hop_length=256); cs = []; hnr = []
    for t, du, p, *_ in ns:
        a, b = sec(t) + 0.1, sec(t + du) + 0.1
        if b - a < 0.18: continue
        i0 = int((a + .1 * (b - a)) * SR / 256); i1 = max(int((a + .8 * (b - a)) * SR / 256), i0 + 1); s = f0[i0:i1]; s = s[~np.isnan(s)]
        if len(s) >= 2: cs.append(1200 * np.log2(np.median(s) / hz(p)))
        seg = y[int((a + .1 * (b - a)) * SR):int((a + .8 * (b - a)) * SR)]
        if len(seg) < 512: continue
        seg = seg * np.hanning(len(seg)); Sx = np.abs(np.fft.rfft(seg, 1 << 16)) ** 2; fr = np.fft.rfftfreq(1 << 16, 1 / SR); band = (fr > 50) & (fr < 6000); hm = np.zeros_like(band)
        for h in range(1, 9): hm |= (np.abs(1200 * np.log2(np.maximum(fr, 1e-9) / (hz(p) * h))) < 40)
        hm &= band
        if Sx[hm].sum() > 0 and Sx[band & ~hm].sum() > 0: hnr.append(10 * np.log10(Sx[hm].sum() / Sx[band & ~hm].sum()))
    cs = np.abs(np.array(cs)); rep[label+'_misses'] = [(round(sec(t),2), p, round(float(c))) for (t, du, p, *_), c in zip([n for n in ns if sec(n[0]+n[1]) - sec(n[0]) >= 0.18], cs) if c >= 100]; y2 = np.abs(y); sil = 1 - float(np.mean(y2[gate(ns)] > 0.01 * y2.max()))
    r = dict(notes_written=len(ns), pitched=len(cs), within100=int((cs < 100).sum()), median_cents=round(float(np.median(cs)), 1), hnr_db_median=round(float(np.median(hnr)), 1), silent_share=round(sil, 3), peak=round(float(y2.max()), 3))
    rep[label] = r; print(label, r)
pitch_check(sop, notes[0], 'vibes-alone'); pitch_check(bas, notes[2], 'bass-alone')
for k in V: pitch_check(alone[k], [(x[0], x[1], x[2]) for x in V[k] if x[4] != 'r' or x[2] in {n[2] for n in notes[1] if n[0] == x[0]}], f'piano-alone-{k}')
# pitch present: in the 250 ms after each strike, the energy at the written pitch (f0, 2f0, 3f0, +-40 cents) against the energy at the same partials of the pitches a semitone and a whole tone away; the written pitch must win by >= 3 dB
def present(y, strikes, label):
    ok = tot = 0; fr = np.fft.rfftfreq(1 << 15, 1 / SR)
    for x in strikes:
        t, du, p, vel, kind, *off = x; off = off[0] if off else 0.0
        if kind == 'r' and p not in {n[2] for n in notes[1] if n[0] == t}: continue
        a = int((sec(t) + 0.1 + off) * SR); seg = y[a:a + int(0.25 * SR)]
        if len(seg) < 1000: continue
        S_ = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), 1 << 15)) ** 2
        e = lambda m: sum(S_[np.abs(1200 * np.log2(np.maximum(fr, 1e-9) / (hz(m) * h))) < 40].sum() for h in (1, 2, 3))
        tot += 1; ok += e(p) > 2 * max(e(p + 1), e(p - 1), e(p + 2), e(p - 2))
    rep['clips'][label]['written_pitch_present_share'] = round(ok / tot, 2)
# note counts: onsets in the piano alone vs the strikes the gesture is supposed to make (strikes with an offset belong to a roll); ghosts counted as notes
for k, v in V.items():
    on = librosa.onset.onset_detect(y=alone[k].astype(np.float32), sr=SR, hop_length=128, units='time', backtrack=False, delta=0.04)
    strikes = len(v); written = len(notes[1]); pl = [s for s in v if s[4] != 'r' or True]
    extra = sum(1 for s in v if s[4] == 'r') - sum(1 for s in v if s[4] == 'r' and s[2] in {n[2] for n in notes[1] if n[0] == s[0]})
    rep['clips'][k] = dict(written_notes=written, strikes=strikes, strikes_not_the_written_pitch=extra, onsets_detected=int(len(on)),
                           ghost_strikes=sum(1 for s in v if s[4] == 'g'), hard_strikes=sum(1 for s in v if s[3] >= 0.9))
    print(k, rep['clips'][k])
# the variants differ from A where they claim to: per written note, onset time shift and RMS of the strike window against A
def window_stats(y):
    return [rms(y, np.isin(np.arange(N), np.arange(int((sec(t) + 0.1) * SR), int((sec(t) + 0.1) * SR + 0.15 * SR)))) for t, *_ in notes[1]]
base = np.array(window_stats(alone['A-plain']))
for k in V:
    if k == 'A-plain': continue
    a = np.array(window_stats(alone[k])); db = 20 * np.log10((a + 1e-9) / (base + 1e-9)); sh = [abs(sec(s[0]) - sec(n[0])) for s, n in zip(V[k], notes[1]) if len(s) == 5] if len(V[k]) == len(notes[1]) else None
    rep['clips'][k].update(notes_over_3dB_louder=int((db > 3).sum()), notes_over_3dB_softer=int((db < -3).sum()), mean_abs_timing_shift_ms=(round(float(np.mean(sh)) * 1000, 1) if sh else 'chord strikes added'),
                           whole_waveform_rms_diff_db=round(float(20 * np.log10(np.sqrt(np.mean((alone[k] - alone['A-plain']) ** 2)) / np.sqrt(np.mean(alone['A-plain'] ** 2)))), 1))
# masking: at each long note (>=0.3 s) of the piano, the piano's energy within +-40 cents of its first 3 harmonics vs that of the vibes and the bass at those frequencies (each from its own alone-render, as they sit in the mix)
def masking(pn, label):
    own, tot = 0, 0; worst = []
    for t, du, p, *_ in notes[1]:
        a, b = sec(t) + 0.1, sec(t + du) + 0.1
        if b - a < 0.3: continue
        i0, i1 = int((a + .15 * (b - a)) * SR), int((a + .85 * (b - a)) * SR)
        fr = np.fft.rfftfreq(1 << 15, 1 / SR); hm = np.zeros(len(fr), bool)
        for h in (1, 2, 3): hm |= np.abs(1200 * np.log2(np.maximum(fr, 1e-9) / (hz(p) * h))) < 60
        e = lambda y: float((np.abs(np.fft.rfft(y[i0:i1] * np.hanning(i1 - i0), 1 << 15)) ** 2)[hm].sum())
        eo = e(pn); ee = max(e(sop * g_sop), 1e-12) + max(e(bas * g_bas), 1e-12); tot += 1; ok = 10 * np.log10(eo / ee + 1e-12) >= -6; own += ok
    rep['clips'][label]['masking_ok_share'] = round(own / tot, 2); print(label, 'masking', own, '/', tot)
for k in V: masking(alone[k], k)
for k in V: present(alone[k], V[k], k)
json.dump(rep, open(f'{W}/report.json', 'w'), indent=1)
