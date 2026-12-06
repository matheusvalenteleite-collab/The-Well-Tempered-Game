"""DUB listening clips (docs/design/DUB.md). Today's BERLIN SCHOOL (A) against two DUB designs (B, C), on two pieces.
The game's own renderer (tools/touch/listening-session/render.cjs, DRUMS=none, BY_SOUND=1, SUF=-v0.. per line alone via MUTE) gives one stem per line;
this script plays the "desk": per line a dry fader and a pre-fader echo send into a tape echo that copies TOMITA's throw (src/touch/synth-lab.ts LAB.throw:
ping-pong on 0.75 and 1 beat, feedback to 0.72, wow, highpass 350 / lowpass 2600 on every pass), then checks the result by machine.
usage: python3 build.py <work dir>   (needs <work>/r/berlinSchool--<piece>-<tag>.f32 + .json and <work>/<piece>.notes.json from tools/research/ai-instruments/dump.cjs)
writes <work>/clips/<piece>-<A|B|C>.f32 (stereo, 32 kHz), <work>/clips/*.mp3, <work>/report.json, <work>/events.json."""
import sys, json, subprocess, numpy as np, librosa, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, sosfilt_zi
W = sys.argv[1]; SR = 32000
PIECES = {  # stems: line -> file tag; player: the line the thumb plays; bass: never dropped
    'wtc1f02': dict(tags=['v0', 'v1', 'v2'], names=['soprano', 'alto', 'bass'], player=1, bass=2, none='mnone', len=40.2, end=37.7),
    'bwv773': dict(tags=['m1', 'm0'], names=['right hand', 'left hand'], player=0, bass=1, none='mnone', len=42.5, end=40.0)}
# gestures, in seconds of the clip. throw(line,t0,t1): the sway; out(line,t0,t1): the drag down (dry out, send held, echo carries the line);
# howl(t0,t1): the hold (feedback to 0.93 while the thumb rests). Start times snap to the line's nearest written onset.
EV = {
 'wtc1f02': {
  'B': [('throw', 1, 5.6, 6.5), ('throw', 1, 13.7, 14.6), ('throw', 1, 20.6, 21.5), ('out', 1, 24.0, 27.4), ('throw', 1, 27.4, 28.3),
        ('out', 1, 30.9, 34.3), ('throw', 1, 34.3, 35.2)],
  'C': [('throw', 1, 5.6, 6.5), ('throw', 1, 13.7, 14.6), ('out', 0, 17.1, 20.6), ('throw', 1, 20.6, 21.5), ('out', 1, 24.0, 27.4), ('throw', 1, 27.4, 28.3),
        ('throw', 2, 30.9, 31.8, 0.5), ('out', 1, 30.9, 34.3), ('throw', 1, 34.3, 35.2), ('howl', 35.2, 37.7)]},
 'bwv773': {
  'B': [('out', 0, 14.5, 18.2), ('throw', 0, 22.7, 23.8), ('throw', 0, 24.5, 25.6), ('out', 0, 29.1, 32.7), ('throw', 0, 35.5, 36.6), ('throw', 0, 38.2, 39.3)],
  'C': [('out', 0, 14.5, 18.2), ('throw', 1, 18.2, 19.3, 0.3), ('throw', 0, 22.7, 23.8), ('throw', 0, 24.5, 25.6), ('out', 0, 29.1, 32.7), ('throw', 1, 32.7, 33.8, 0.3),
        ('throw', 0, 35.5, 36.6), ('throw', 0, 38.2, 39.3), ('howl', 39.6, 42.0)]}}
# per design: wet level (T.wet = 0.75 in the game), how long the feedback is held after a throw, how long the dry stays out after release
DESIGN = {'B': dict(wet=1.0, hold=1.4, fb=0.72), 'C': dict(wet=1.2, hold=2.2, fb=0.78)}
HOWL_FB = 0.93

def load(path, n):
    a = np.fromfile(path, np.float32).reshape(-1, 2).T
    a = a[:, :n]; return np.pad(a, ((0, 0), (0, n - a.shape[1]))).astype(np.float64)
def ramp(points, n):  # points [(t, v)] piecewise linear on the sample grid
    t = np.array([p[0] for p in points]); v = np.array([p[1] for p in points]); return np.interp(np.arange(n) / SR, t, v)
def pts(base, steps):  # steps [(t, v, ramp_s)]: the value goes to v over ramp_s starting at t
    p = [(0, base)]; cur = base
    for t, v, r in sorted(steps):
        p += [(t, cur), (t + r, v)]; cur = v
    p.append((1e6, cur)); return p
def tape_echo(x, fb, beat, T=dict(left=0.75, right=1.0, wowHz=0.55, wowS=0.004, hp=350, lp=2600)):
    """TOMITA's throw as in hands-bold.ts throwOn(): ping-pong delays, wow, highpass + lowpass on every pass; returns (2, n) wet at unity send."""
    n = len(x); B = 4096; xp = np.arange(n + 1.0)
    bl = np.zeros(n); br = np.zeros(n); out = np.zeros((2, n))
    sos_h = butter(2, T['hp'], 'high', fs=SR, output='sos'); sos_l = butter(2, T['lp'], 'low', fs=SR, output='sos')
    zi = {k: [sosfilt_zi(sos_h) * 0, sosfilt_zi(sos_l) * 0] for k in 'lr'}
    def filt(k, v):
        v, zi[k][0] = sosfilt(sos_h, v, zi=zi[k][0]); v, zi[k][1] = sosfilt(sos_l, v, zi=zi[k][1]); return v
    for n0 in range(0, n, B):
        idx = np.arange(n0, min(n, n0 + B)); w = T['wowS'] * SR * np.sin(2 * np.pi * T['wowHz'] * idx / SR)
        dl = T['left'] * beat * SR + w; dr = T['right'] * beat * SR + w
        rl = np.interp(idx - dl, xp[:n], bl); rr = np.interp(idx - dr, xp[:n], br)
        rl[idx - dl < 0] = 0; rr[idx - dr < 0] = 0
        yl = filt('l', rl); yr = filt('r', rr); f = fb[idx]
        bl[idx] += x[idx] + f * yr; br[idx] += f * yl
        out[0, idx] = yl; out[1, idx] = yr
    # pans -0.85 / +0.85, equal power (the game's)
    aL = (-0.85 + 1) * np.pi / 4; aR = (0.85 + 1) * np.pi / 4
    return np.stack([out[0] * np.cos(aL) + out[1] * np.cos(aR), out[0] * np.sin(aL) + out[1] * np.sin(aR)])

def snap(notes, sec, t):
    ons = np.array([sec(n[0]) for n in notes]); i = int(np.argmin(abs(ons - t)))
    return float(ons[i]) if abs(ons[i] - t) < 0.4 else t
def desk(piece, design, stems, notes, sec, beat):
    cfg = PIECES[piece]; D = dict(DESIGN[design]); D['wet'] *= (0.75 if piece == 'bwv773' and design == 'C' else 1.0); N = stems[0].shape[1]; nl = len(stems)
    dry = [[(0, 1.0)] for _ in range(nl)]; send = [[] for _ in range(nl)]; fbst = []; ev = []
    dsteps = [[] for _ in range(nl)]; ssteps = [[] for _ in range(nl)]
    for e in EV[piece][design]:
        if e[0] == 'howl':
            t0, t1 = e[1], e[2]; fbst += [(t0, HOWL_FB, 0.6), (t1, 0.0, 0.4)]; ev.append(dict(kind='howl', line=None, t0=t0, t1=t1))
            for i in range(nl): ssteps[i] += [(t0, 1.0, 0.1), (t0 + 0.9, 0.0, 0.3)]  # the thumb's last notes go in, then the send closes: it howls on its own
            continue
        kind, i, t0, t1 = e[:4]; amt = e[4] if len(e) > 4 else 1.0; t0 = snap(notes[i], sec, t0)
        ssteps[i] += [(t0, amt, 0.08), (t1, 0.0, 0.15)]; fbst += [(t0, D['fb'], 0.1), (t1 + D['hold'], 0.2, 0.5), (t1 + D['hold'] + 1.5, 0.0, 0.5)]
        if kind == 'out': dsteps[i] += [(t0, 0.0, 0.05), (t1, 1.0, 0.12)]
        ev.append(dict(kind=kind, line=i, t0=t0, t1=t1))
    # the steps of one line are kept in time order and must not overlap each other badly: sort and clean
    g = [ramp(pts(1.0, sorted(dsteps[i])), N) for i in range(nl)]
    s = [ramp(pts(0.0, sorted(ssteps[i])), N) for i in range(nl)]
    fb = ramp(pts(0.0, sorted(fbst)), N)
    bus = sum(s[i] * stems[i].mean(0) for i in range(nl))
    wet = tape_echo(bus, fb, beat) * D['wet']
    out = sum(g[i] * stems[i] for i in range(nl)) + wet
    return out, wet, g, s, ev

def main():
    meter = pyln.Meter(SR); report = {}; allev = {}
    for piece, cfg in PIECES.items():
        d = json.load(open(f'{W}/{piece}.notes.json')); bpm = d['bpm']; sec = lambda t: t / d['tpq'] * 60 / bpm; beat = 60 / bpm
        N = int(cfg['len'] * SR); R = f'{W}/r/berlinSchool--{piece}-'
        stems = [load(R + t + '.f32', N) for t in cfg['tags']]; today = load(R + cfg['none'] + '.f32', N)
        notes = [[n for n in d['voices'][v] if sec(n[0]) < cfg['len'] - 1.5] for v in range(len(stems))]
        counts = {v: json.load(open(R + cfg['tags'][v] + '.json'))['check'] for v in range(len(stems))}
        hz = lambda m: 440 * 2 ** ((m - 69) / 12)
        rep = dict(bpm=bpm, stem_check_written_sounded=[json.load(open(R + t + '.json'))['check'] for t in cfg['tags']])
        mixes = {'A': today}; parts = {}
        for des in 'BC':
            out, wet, g, s, ev = desk(piece, des, stems, notes, sec, beat); mixes[des] = out; parts[des] = (wet, g, s, ev); allev[f'{piece}-{des}'] = ev
        base = sum(stems)  # the band with no gestures (A is the game's own mix: its limiter and shared reverb differ a little)
        rep['A_vs_sum_of_stems_dB'] = 20 * np.log10(np.std(today) / np.std(base))
        gain_db = -20 - meter.integrated_loudness(today.T)  # one gain per piece: the gestures' loudness is kept, not normalised away
        gl = 10 ** (gain_db / 20); rep['gain_dB'] = gain_db; clips = {}
        for k, y in mixes.items():
            y = y * gl; clips[k] = y; rep[f'{k}_peak'] = float(np.abs(y).max()); rep[f'{k}_LUFS'] = meter.integrated_loudness(y.T)
            import os; os.makedirs(f'{W}/clips', exist_ok=True)
            y.T.astype(np.float32).tofile(f'{W}/clips/{piece}-{k}.f32')
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', f'{W}/clips/{piece}-{k}.f32',
                            '-codec:a', 'libmp3lame', '-b:a', '96k', f'{W}/clips/{piece}-{k}.mp3'], check=True)
        # ---------------- checks ----------------
        win = int(0.5 * SR); nw = N // win
        def wrms(y): y = y.mean(0) if y.ndim == 2 else y; return np.array([np.sqrt(np.mean(y[i * win:(i + 1) * win] ** 2)) + 1e-12 for i in range(nw)])
        db = lambda v: 20 * np.log10(v)
        for des in 'BC':
            wet, g, s, ev = parts[des]; R_ = dict(); wetw = wrms(wet)
            # 1. each tested part alone sounds as the written notes: the dry line through its fader, notes outside drop-outs, pyin within 100 cents
            line = {}
            for i in range(len(stems)):
                y = (stems[i] * g[i]).mean(0)
                f0, vf, _ = librosa.pyin(y, fmin=40, fmax=2000, sr=SR, frame_length=2048, hop_length=256)
                cs = []; skipped = 0
                for on, du, p, *_ in notes[i]:
                    a, b = sec(on), sec(on + du)
                    if b - a < 0.15: continue
                    if g[i][int((a + b) / 2 * SR)] < 0.5: skipped += 1; continue
                    i0 = int((a + .2 * (b - a)) * SR / 256); i1 = max(int((a + .8 * (b - a)) * SR / 256), i0 + 1)
                    sl = f0[i0:i1]; sl = sl[~np.isnan(sl)]
                    if len(sl) >= 2: cs.append(abs(1200 * np.log2(np.median(sl) / hz(p))))
                cs = np.array(cs); line[cfg['names'][i]] = dict(notes_judged=len(cs), within100=int((cs < 100).sum()), median_cents=float(np.median(cs)), notes_in_dropout=skipped,
                                                               hiss_over_8k_dB=float(10 * np.log10(np.sum(np.abs(np.fft.rfft(y)[int(len(y) * 8000 / SR):]) ** 2) / np.sum(np.abs(np.fft.rfft(y)) ** 2) + 1e-12)))
            R_['dry_lines_alone'] = line
            # 2. the echo alone: it repeats only written pitches (chroma: the two strongest pitch classes of every 0.5 s window are among the pitch classes the sending lines wrote in the 6 s before)
            wm = wet.mean(0); ch = librosa.feature.chroma_cqt(y=wm, sr=SR, hop_length=512, n_chroma=12, bins_per_octave=36, tuning=0.0)
            fr = lambda t: int(t * SR / 512); bad = 0; judged = 0; worst = []
            for w_ in range(nw):
                if wetw[w_] < 10 ** (-42 / 20) * 1.0: continue
                t = w_ * 0.5; pcs = set()
                for i in range(len(stems)):
                    for on, du, p, *_ in notes[i]:
                        if t - 6 <= sec(on) <= t + 0.5: pcs.add(int(p) % 12)
                c = ch[:, fr(t):fr(t) + fr(0.5)].mean(1); top = np.argsort(c)[::-1][:2]; judged += 1
                if not all(int(x) in pcs for x in top): bad += 1; worst.append(round(t, 1))
            R_['echo_pitch_classes'] = dict(windows_judged=judged, windows_with_a_top2_class_not_written=bad, at=worst[:10])
            R_['echo_silent_during_gestures'] = [round(e['t0'], 1) for e in ev if e['kind'] in ('throw', 'out') and
                                                   wetw[int((e['t0'] + 0.6) * SR / win):int((e['t1'] + 1.5) * SR / win) + 1].max() < 10 ** (-50 / 20)]
            R_['wet_peak'] = float(np.abs(wet).max() * gl)
            # 3. the variant differs from A where it claims to, and only there: the residual (mix minus the plain band) against the band, per 0.5 s window;
            # windows with a residual above -14 dB must lie inside an event or its echo tail
            res = db(wrms(mixes[des] - base)) - db(wrms(base)); diff = res > -14; outside = []
            for w_ in np.where(diff)[0]:
                t = w_ * 0.5
                if not any(e['t0'] - 0.3 <= t <= e['t1'] + DESIGN[des]['hold'] + 4.0 for e in ev): outside.append(round(t, 1))
            R_['windows_differing'] = int(diff.sum()); R_['of_windows'] = int(nw); R_['differs_outside_gesture_windows'] = outside
            R_['median_residual_dB_inside_events'] = float(np.median([res[int((e['t0'] + (e['t1'] - e['t0']) / 2) * 2)] for e in ev if e['kind'] != 'howl']))
            R_['gesture_seconds_total'] = float(sum(e['t1'] - e['t0'] for e in ev))
            # 4. no line masks another, judged in 0.5 s windows inside the music: every dry line that sounds (and is not faded by design) stays above the echo
            # (the bass by -3 dB or better, the others by -6 dB), the echo is never louder than the dry sum + 3 dB, and the bass fader is never touched
            end = int(cfg['end'] * 2); dry_sum = wrms(sum(g[i] * stems[i] for i in range(len(stems)))); ratio = db(wetw) - db(dry_sum)
            R_['max_echo_over_dry_dB'] = float(ratio[:end][dry_sum[:end] > 10 ** (-40 / 20)].max())
            R_['bass_fader_min'] = float(g[cfg['bass']].min()); mk = {}
            for i in range(len(stems)):
                lv = db(wrms(stems[i] * g[i]))[:end]; m = (lv > -45) & (g[i][::win][:nw][:end] > 0.9)
                mk[cfg['names'][i]] = float((lv - db(wetw)[:end])[m].min())
            R_['line_minus_echo_dB_min'] = mk
            lim = {cfg['names'][i]: (-3 if i == cfg['bass'] else -6) for i in range(len(stems))}
            R_['PASS'] = dict(notes_alone=all(v['within100'] >= 0.9 * v['notes_judged'] for v in line.values()), echo_never_silent=not R_['echo_silent_during_gestures'],
                              echo_pitches=R_['echo_pitch_classes']['windows_with_a_top2_class_not_written'] <= 0.06 * R_['echo_pitch_classes']['windows_judged'],
                              differs_only_in_gestures=R_['windows_differing'] > 0 and not R_['differs_outside_gesture_windows'],
                              no_masking=all(mk[n] >= lim[n] for n in mk) and R_['max_echo_over_dry_dB'] <= 3, bass_never_faded=R_['bass_fader_min'] == 1.0,
                              no_clipping=rep[f'{des}_peak'] < 0.98, no_hiss=all(v['hiss_over_8k_dB'] < -30 for v in line.values()))
            rep[des] = R_
        rep['events'] = {des: parts[des][3] for des in 'BC'}; report[piece] = rep
    json.dump(report, open(f'{W}/report.json', 'w'), indent=1, default=float); json.dump(allev, open(f'{W}/events.json', 'w'), indent=1, default=float)
    print(json.dumps({p: {k: v for k, v in r.items() if k != 'events'} for p, r in report.items()}, indent=1, default=float))
main()
