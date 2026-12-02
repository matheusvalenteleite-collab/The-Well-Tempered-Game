"""The CAPELLA CHOIR's sections: voxChoirS_a ... voxChoirB_u (D1253: the Choral Singing Dataset, CC BY-NC 4.0).
python -I build_choir.py CSD_DIR EVENTS.json OUT_DIR [parts: S A T B] [--vowels aeiou]

The sampled voices of the game's soloists (build_vowels.py) are one singer a note. Here every sample is a SECTION: the
four singers of one section of the Anton Bruckner Choir (CSD: Cuesta, Gomez, Martorell, Gomez 2018, zenodo 2649950), their
close-mic tracks recorded together (time-aligned; the sections one after the other to one backing track), summed, so one
sample plays a whole choir part for the memory of one voice.
  1. EVENTS.json (label_choir.py): the section notes held by >= 3 of the 4 singers, each with its vowel.
  2. A section take: the event's vowel stretch (its steadiest 0.35 s, grown while the 100 ms envelope stays within 3 dB of
     it, inside the note) of each singer that holds it, each level-matched (RMS) and summed: their own tuning and
     timing kept (the natural spread is the choir). Rumble under 0.55 f0 filtered. The take's pitch held steady only AS A
     WHOLE (the mean of the singers' f0 tracks, smoothed 0.1 s, read at a varying rate), then retuned so that its MEAN
     pitch is exactly the note (rubberband, formants preserved).
  3. Per target note (every 2nd semitone from the part's lowest, and its top, as the voxSop_/voxAlt_/voxTen_/voxBas_
     sets): the pool is the takes of that vowel within 0.75 semitones; fewer than 3: within 2; fewer than 3: within 4
     (shift <= 4 semitones), up to 10, nearest first; a take the shift spoilt is left out (`sound`).
  4. build_vowels.py's chain from there: colour-matched to the pool, pieces 0.6-1.0 s of different takes joined by 280 ms
     period-aligned crossfades, a 4-cent slow wander of the whole, the level held within 0.5 dB, 3.25 s with 1.0-3.0 s a
     loop; the K-weighted level (ITU-R BS.1770, 0.2-3.1 s of the decoded MP3) of every note set to the mean of the
     soloists' voxSop_/voxAlt_/voxTen_/voxBas_ set of the same vowel; MP3 96 kbit/s mono (transcode.mjs adds .webm/.m4a).
Writes OUT_DIR/voxChoir<S|A|T|B>_<vowel>/<note>.mp3 and report-<part>-<vowel>.json (the takes, singers, shifts per note).
SMOOTH (env, default 0.04 s) is the Gaussian over which build_vowels.py smooths the magnitudes along time (0.08 there): shorter,
so that the singers' slow beating (the choir's shimmer) survives.
"""
import json, os, re, subprocess, sys, tempfile

for _v in ("OPENBLAS_NUM_THREADS", "OMP_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ.setdefault(_v, "1")
import numpy as np
import librosa
import soundfile as sf
from scipy.ndimage import gaussian_filter1d
from scipy.signal import butter, sosfilt

args = sys.argv[1:]
VOWELS = "aeiou"
if "--vowels" in args:
    i = args.index("--vowels")
    VOWELS = args[i + 1]
    args = args[:i] + args[i + 2:]
CSD, EVENTS, OUT = args[0] + "/", args[1], args[2]
ONLY = args[3:]
SR = 44100
NAMES = ["C", "Cs", "D", "Ds", "E", "F", "Fs", "G", "Gs", "A", "As", "B"]
# part: (CSD section, soloist set prefix, lowest, highest midi)
VPARTS = {"S": ("soprano", "voxSop", 60, 81), "A": ("alto", "voxAlt", 53, 74), "T": ("tenor", "voxTen", 47, 69), "B": ("bass", "voxBas", 38, 66)}
SAMPLES = os.environ.get("SAMPLES_DIR") or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "public", "samples"))
MAX_SHIFT = float(os.environ.get("MAX_SHIFT", "4"))
POOL = 10
WANDER = float(os.environ.get("WANDER", "4"))
SMOOTH = float(os.environ.get("SMOOTH", "0.04"))
LEN = 3.25
XF = 0.28
TMP = tempfile.mkdtemp()


def name(m):
    return f"{NAMES[m % 12]}{m // 12 - 1}"


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def shift(a, semis):
    if abs(semis) < 0.001:
        return a
    i, o = f"{TMP}/in.wav", f"{TMP}/out.wav"
    sf.write(i, a, SR, subtype="FLOAT")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", i, "-af", f"rubberband=pitch={2 ** (semis / 12)}:formant=preserved:pitchq=quality", o], check=True)
    b, _ = sf.read(o)
    return b[: len(a)]


def stft(a):
    return librosa.stft(a, n_fft=2048, hop_length=256)


def istft(S, n):
    return librosa.istft(S, hop_length=256, length=n)


def smooth(a, sigma=SMOOTH, target=None):
    """The magnitudes of a's spectrogram smoothed along time (a Gaussian of `sigma` s), its phases kept;
    and, given the pool's `target` (per bin), every bin's slow course (a Gaussian of 0.2 s) divided out
    and the target's level put in its place (within ±12 dB): each harmonic (the pitch is the same in
    every take, so the same bins) and the breath between them held to the pool's mean, the faster
    natural flicker kept."""
    S = stft(a)
    hop = 256
    M = gaussian_filter1d(np.abs(S), sigma * SR / hop, axis=1, mode="nearest")
    if target is not None:
        own = gaussian_filter1d(M, 0.2 * SR / hop, axis=1, mode="nearest") + 1e-9
        M = M * np.clip(target[:, None] / own, 0.25, 4.0)
    return istft(M * np.exp(1j * np.angle(S)), len(a))


def colour(a):
    """a's long-term magnitude spectrum, per STFT bin."""
    return np.sqrt((np.abs(stft(a)) ** 2).mean(axis=1)) + 1e-9


def matched(pool):
    """Each take held to the pool's mean spectrum (a geometric mean per bin) throughout: one singer's
    one vowel, so neither a take's own course (a swell: louder and brighter, its centroid rising 5-7% in
    0.7 s) nor the joins between takes change its colour (D313: matched only on average, the centroid
    wandered 8-9% at about 1.3-1.8 Hz, twice a real straight tone's 4.5%)."""
    target = np.exp(np.mean([np.log(colour(a)) for a in pool], axis=0))
    return [norm(smooth(a, target=target)) for a in pool]


def clean(pool, least=0.3):
    """The takes cut where they falter: a 25 ms frame more than 1.2 dB under the median of the 120 ms
    about it (a glitch of the take or of its pitch track, which a piece would carry into every note that
    used it: D313 measured -2 to -4 dB blips, the centroid falling 8%); the pieces left of `least` s or
    more kept (the whole pool if nothing is left)."""
    from scipy.ndimage import median_filter
    out = []
    hop, win = int(0.005 * SR), int(0.025 * SR)
    for a in pool:
        fr = np.lib.stride_tricks.sliding_window_view(a, win)[::hop] * np.hanning(win)
        db = 10 * np.log10((fr ** 2).mean(axis=1) + 1e-12)
        bad = db < median_filter(db, size=25, mode="nearest") - 1.2
        cuts, start = [], 0
        for i in np.flatnonzero(bad):
            lo, hi = max(0, i * hop - int(0.03 * SR)), i * hop + win + int(0.03 * SR)
            if lo - start >= least * SR:
                cuts.append(a[start:lo])
            start = max(start, hi)
        if len(a) - start >= least * SR:
            cuts.append(a[start:])
        out += cuts
    return out or pool


def _bands(a, f0):
    S = np.abs(np.fft.rfft(a * np.hanning(len(a)))) ** 2
    f = np.fft.rfftfreq(len(a), 1 / SR)
    tot = S.sum() + 1e-20
    return (10 * np.log10(S[(f > 60) & (f < 0.8 * f0)].sum() / tot + 1e-20),
            10 * np.log10(S[(f > 1.2 * f0) & (f < 1.8 * f0)].sum() / tot + 1e-20))


def sound(b, f0b, a, f0a):
    """Whether a take came through the pitch shift whole. build_vowels.py's test (energy under 0.8 f0 below -40 dB, between the
    first two harmonics below -30 dB: a subharmonic growl rubberband once made) is for one voice; a section's room, breath and
    spread of four tunings sit at -31 to -34 dB before any shift. So: the same two bands, each within 4 dB of the take's own
    before the shift (or under the single voice's limits)."""
    ub, bb = _bands(b, f0b)
    ua, ba = _bands(a, f0a)
    return (ub < -40 or ub < ua + 4) and (bb < -30 or bb < ba + 4)


def wander(a, rng, cents=WANDER, sigma=0.3):
    """a read at a slowly varying rate: an aperiodic wander of the pitch within ±`cents` (noise smoothed by
    a Gaussian of `sigma` s: under 1 Hz), as a straight-toned singer's own (natural.py: 3-8 cents). Takes
    held to exactly one pitch made every lag of a whole number of periods correlate, the joins included:
    a machine's steadiness, and a repetition heard where the material differs."""
    if cents <= 0:
        return a
    from scipy.interpolate import CubicSpline
    n = len(a)
    c = gaussian_filter1d(rng.normal(0, 1, n // 64 + 2), sigma * SR / 64)
    c = cents * c / (np.abs(c).max() + 1e-9)
    r = 2 ** (np.interp(np.arange(n) / 64, np.arange(len(c)), c) / 1200)
    p = np.cumsum(r) - r[0]
    p = p[p < n - 1]
    return CubicSpline(np.arange(n), a)(p)


def level(a, w=0.1, lo=0.7, hi=1.4):
    """a's level held steady: its `w` s envelope divided out (bounded)."""
    n = int(w * SR)
    win = np.hanning(n) / np.hanning(n).sum()
    env = np.sqrt(np.convolve(a ** 2, win, mode="same") + 1e-10)
    return a * np.clip(np.median(env) / env, lo, hi)


def norm(a):
    return a / (np.sqrt((a ** 2).mean()) + 1e-9) * 0.12


def join(out, piece, X, P):
    """piece joined onto out over X samples: aligned to the period P (the best correlation of its
    opening against out's tail), crossfaded at constant power for the two pieces' correlation."""
    tail = out[-X:]
    best, bk = -2.0, 0
    for k in range(min(P, len(piece) - X)):
        seg = piece[k:k + X]
        c = np.dot(seg, tail) / (np.linalg.norm(seg) * np.linalg.norm(tail) + 1e-9)
        if c > best:
            best, bk = c, k
    inc = piece[bk:]
    w = np.sin(np.linspace(0, np.pi / 2, X)) ** 2
    wa, wb = 1 - w, w
    rho = max(-0.5, min(1.0, best))
    g = 1 / np.sqrt(wa ** 2 + wb ** 2 + 2 * wa * wb * rho)
    mixed = (tail * wa + inc[:X] * wb) * g
    return np.concatenate([out[:-X], mixed, inc[X:]]), best


def chain(pool, n, rng, P):
    first = pool[0]
    X = int(XF * SR)
    cut = min(len(first), int(rng.uniform(0.7, 1.0) * SR))
    out = first[:cut].copy()
    last = 0
    used = {0: [0]}
    joins = []
    while len(out) < n:
        choices = [i for i in range(len(pool)) if i != last] or [last]
        i = int(rng.choice(choices))
        s = pool[i]
        glen = min(len(s), int(rng.uniform(0.6, 1.0) * SR) + X)
        Xi = min(X, (glen - P) // 2, len(out) // 2)
        if glen - P - Xi < int(0.1 * SR):  # too short to add anything: another take
            last = i
            continue
        span = len(s) - glen
        o = 0
        for _ in range(12):
            o = int(rng.uniform(0, max(1, span)))
            if all(abs(o - u) > 0.25 * SR for u in used.get(i, [])):
                break
        used.setdefault(i, []).append(o)
        out, c = join(out, s[o:o + glen], Xi, P)
        joins.append(round(float(c), 2))
        last = i
    return out[:n], joins




def loopable(T):
    """3.25 s with 1.0-3.0 s a seamless loop (its end crossfaded into what precedes its start), as before."""
    L, B, Xl = SR, 2 * SR, int(0.25 * SR)
    fi = np.sin(np.linspace(0, np.pi / 2, Xl)) ** 2
    bs, bc = L, -2.0
    for s0 in range(L, L + int(0.2 * SR), 4):
        u = T[s0 + B - Xl:s0 + B]
        v = T[s0 - Xl:s0]
        cc = np.dot(u, v) / (np.linalg.norm(u) * np.linalg.norm(v) + 1e-9)
        if cc > bc:
            bc, bs = cc, s0
    blk = T[bs:bs + B].copy()
    rho = max(-0.5, min(1.0, bc))
    g = 1 / np.sqrt((1 - fi) ** 2 + fi ** 2 + 2 * (1 - fi) * fi * rho)
    blk[-Xl:] = (blk[-Xl:] * (1 - fi) + T[bs - Xl:bs] * fi) * g
    out = np.concatenate([T[bs - L:bs], blk, blk[: int(0.25 * SR)]])
    return out


def wobble_db(a):
    """The level's 1-9 Hz semi-amplitude (dB) and its p95-p5 spread, over 25 ms frames."""
    hop, win = int(0.005 * SR), int(0.025 * SR)
    fr = np.lib.stride_tricks.sliding_window_view(a, win)[::hop] * np.hanning(win)
    db = 20 * np.log10(np.sqrt((fr ** 2).mean(axis=1)) + 1e-9)
    X = np.fft.rfft(db - db.mean())
    f = np.fft.rfftfreq(len(db), 0.005)
    X[(f < 1) | (f > 9)] = 0
    return float(np.sqrt(2) * np.fft.irfft(X, len(db)).std()), float(np.percentile(db, 95) - np.percentile(db, 5))



def kweight(a):
    """ITU-R BS.1770 K-weighting at SR (high shelf + 38 Hz high-pass)."""
    from scipy.signal import bilinear, lfilter
    def shelf(f0, G, Q):
        K = np.tan(np.pi * f0 / SR); Vh = 10 ** (G / 20); Vb = Vh ** 0.4996667741545416
        a0 = 1 + K / Q + K * K
        b = [(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0]
        aa = [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0]
        return b, aa
    def hp(f0, Q):
        K = np.tan(np.pi * f0 / SR)
        aa = [1, 2 * (K * K - 1) / (1 + K / Q + K * K), (1 - K / Q + K * K) / (1 + K / Q + K * K)]
        return [1, -2, 1], aa
    b, aa = shelf(1681.974450955533, 3.999843853973347, 0.7071752369554196)
    a = lfilter(b, aa, a)
    b, aa = hp(38.13547087602444, 0.5003270373238773)
    return lfilter(b, aa, a)


def kdb(a):
    """K-weighted level (dB, mean square) of a."""
    return float(10 * np.log10((kweight(a) ** 2).mean() + 1e-12))


def target_db(setname):
    """The existing soloXxx set's K-weighted level over 0.2-3.1 s of each note: mean and spread (dB)."""
    d = f"{SAMPLES}/{setname}"
    v = []
    for f in sorted(os.listdir(d)):
        if f.endswith(".mp3") and f != "pack.mp3":
            y, _ = librosa.load(f"{d}/{f}", sr=SR, mono=True)
            v.append(kdb(y[int(0.2 * SR):int(3.1 * SR)]))
    return float(np.mean(v)), float(np.max(v) - np.min(v))


def mel_env(y):
    """The 24-band mel envelope (dB, mean removed) of a take, 150 Hz-5 kHz, from its mean power spectrum."""
    S = (np.abs(librosa.stft(y, n_fft=2048, hop_length=512)) ** 2).mean(axis=1)
    fb = librosa.filters.mel(sr=SR, n_fft=2048, n_mels=24, fmin=150, fmax=5000)
    e = 10 * np.log10(fb @ S + 1e-12)
    return e - e.mean()


def take_envelope(a):
    return mel_env(a)


events = json.load(open(EVENTS))
wavs = {}


def tracks(piece, part):
    k = (piece, part)
    if k not in wavs:
        wavs.clear()
        wavs[k] = ([sf.read(f"{CSD}CSD_{piece}_{part}_{i}.wav")[0].astype(np.float32) for i in (1, 2, 3, 4)],
                   [np.loadtxt(f"{CSD}CSD_{piece}_{part}_{i}.f0") for i in (1, 2, 3, 4)])
    return wavs[k]


def section_take(ev):
    """The event's stretch: the singers' level-matched sum, its mean pitch (midi, float) and the whole's pitch track (cents)."""
    W, F0 = tracks(ev["piece"], ev["part"])
    ok = ev["ok"]
    lo, hi = ev["t0"] + 0.1, ev["t0"] + ev["dur"] - 0.03
    w0, w1 = ev["w0"], ev["w1"]
    ref = np.array(ev["env"])
    mix = lambda t0, t1: sum(W[i][int(t0 * SR):int(t1 * SR)] / (np.sqrt((W[i][int(ev["w0"] * SR):int(ev["w1"] * SR)] ** 2).mean()) + 1e-9) for i in ok)
    for _ in range(40):  # grown while the envelope of the next 50 ms step stays within 3 dB of the window's
        if w0 - 0.05 >= lo and np.sqrt(((mel_env(mix(w0 - 0.1, w0)) - ref) ** 2).mean()) < 3:
            w0 -= 0.05
        else:
            break
    for _ in range(40):
        if w1 + 0.05 <= hi and np.sqrt(((mel_env(mix(w1, w1 + 0.1)) - ref) ** 2).mean()) < 3:
            w1 += 0.05
        else:
            break
    a = mix(w0, w1)
    t = w0 + np.arange(len(a)) / SR
    tr = []
    for i in ok:
        f = F0[i]
        ff = np.interp(t, f[:, 0], f[:, 1])
        vo = np.interp(t, f[:, 0], (f[:, 1] > 0).astype(float)) > 0.99
        c = np.where(vo, 1200 * np.log2(np.maximum(ff, 1) / 440), np.nan)
        tr.append(c)
    cents = np.nanmean(np.array(tr), axis=0)
    idx = np.arange(len(cents))
    good = ~np.isnan(cents)
    cents = np.interp(idx, idx[good], cents[good])
    cents = gaussian_filter1d(cents, 0.1 * SR, mode="nearest")
    mean = float(cents.mean())
    return a, 69 + mean / 100.0, cents - mean, (w0, w1)


def steady(a, rel):
    """a read at the rate that undoes the whole's pitch wander `rel` (cents, per sample)."""
    from scipy.interpolate import CubicSpline
    n = np.arange(len(a))
    r = 2 ** (-rel / 1200)
    u = np.concatenate([[0], np.cumsum(1 / r)])[:-1]
    p = np.interp(np.arange(int(u[-1])), u, n)
    return CubicSpline(n, a)(p)


def hpf(a, f0):
    return sosfilt(butter(4, max(35.0, 0.55 * f0), "hp", fs=SR, output="sos"), a)


# the takes (once): every event with its section sum
for part, (sect, pref, lo_m, hi_m) in VPARTS.items():
    if ONLY and part not in ONLY:
        continue
    evs = [e for e in events if e["part"] == sect and e["conf"] >= 0.9 and (e["neighbours"] >= 1 or e["conf"] >= 0.97)]
    evs.sort(key=lambda e: (e["piece"], e["t0"]))
    takes = []
    for e in evs:
        a, mid, rel, (w0, w1) = section_take(e)
        if len(a) < 0.4 * SR:
            continue
        a = hpf(a, hz(round(mid)))
        takes.append(dict(ev=e, a=norm(steady(a, rel)),  # (RMS 0.12: the sum of four tracks clipped in ffmpeg's 16-bit output otherwise)
                           mid=mid, w0=w0, w1=w1, n=len(e["ok"])))
    print(part, "section takes", len(takes), flush=True)
    for v in VOWELS:
        folder = f"voxChoir{part}_{v}"
        solo = f"{pref}_{v}"
        tgt, spread0 = target_db(solo)
        print(folder, f"target K-level {tgt:.2f} dB (set {solo}, spread {spread0:.2f})", flush=True)
        cands = [t for t in takes if t["ev"]["vowel"] == v]
        # the vowel's own check: a take whose 24-band envelope is far from the median of the takes within 3 semitones of its
        # pitch (RMS dB; the envelope of a high note moves with its sparse harmonics) is rejected when that distance exceeds
        # max(3 dB, median + 2 MAD) over all the takes; fewer than 4 neighbours: kept
        if len(cands) >= 8:
            envs = np.array([take_envelope(t["a"]) for t in cands])
            mids = np.array([t["mid"] for t in cands])
            dist = []
            for i, e in enumerate(envs):
                nb = [j for j in range(len(cands)) if j != i and abs(mids[j] - mids[i]) <= 3]
                dist.append(np.sqrt(((e - np.median(envs[nb], axis=0)) ** 2).mean()) if len(nb) >= 4 else np.nan)
            dist = np.array(dist)
            lim = max(3.0, np.nanmedian(dist) + 2 * np.nanmedian(np.abs(dist - np.nanmedian(dist))) * 1.4826)
            n0 = len(cands)
            cands = [t for t, d in zip(cands, dist) if np.isnan(d) or d <= lim]
            print(folder, f"takes {n0} -> {len(cands)} after the vowel check (limit {lim:.1f} dB)", flush=True)
        os.makedirs(f"{OUT}/{folder}", exist_ok=True)
        notes = list(range(lo_m, hi_m + 1, 2))
        if notes[-1] != hi_m:
            notes.append(hi_m)
        rows, cache = [], {}
        for m in notes:
            chosen, pool = [], []
            for lim_s in (0.75, 2.0, MAX_SHIFT):
                near = sorted((t for t in cands if abs(m - t["mid"]) <= lim_s),
                              key=lambda t: abs(m - t["mid"]) * 0.7 - (0.3 if t["n"] == 4 else 0) - min(len(t["a"]) / SR, 2.5) * 0.3)
                chosen, pool = [], []
                for t in near:
                    if len(chosen) == POOL:
                        break
                    key = (id(t), m)
                    if key not in cache:
                        b = shift(t["a"], m - t["mid"])
                        cache[key] = norm(b) if sound(b, hz(m), t["a"], hz(t["mid"])) else None
                    if cache[key] is not None:
                        chosen.append(t)
                        pool.append(cache[key])
                if len(pool) >= 3:
                    break
            if not pool:
                rows.append(dict(note=name(m), empty=True))
                print(folder, name(m), "EMPTY", flush=True)
                continue
            if len(pool) < 2:
                pool = pool * 2
            pool = matched(pool)
            pool = [a[int(0.06 * SR):-int(0.06 * SR)] if len(a) > 0.5 * SR else a for a in pool]
            pool = clean(pool)
            rng = np.random.default_rng(1000 + m + 7 * ord(v) + 13 * ord(part))
            P = int(round(SR / hz(m)))
            T, joins = chain(pool, int((LEN + 0.6) * SR), rng, P)
            T = norm(level(wander(T, rng), 0.06))
            # the table's own measure (YIN median over 1-3 s, as vox_data.py) brought to the note by reading T at the rate that
            # undoes the offset (at most a few cents: formants and length move by the same fraction, 0.2 %)
            for _ in range(2):
                f0 = librosa.yin(T[SR:3 * SR], fmin=40, fmax=1500, sr=SR, frame_length=4096)
                off = 1200 * np.log2(np.median(f0) / hz(m))
                T = np.interp(np.arange(0, len(T) - 1, 2 ** (-off / 1200)), np.arange(len(T)), T)
            out = loopable(T)
            f = int(0.03 * SR)
            out[:f] *= np.linspace(0, 1, f)
            out[-int(0.1 * SR):] *= np.linspace(1, 0, int(0.1 * SR))
            g = 10 ** ((tgt - kdb(out[int(0.2 * SR):int(3.1 * SR)])) / 20)
            out = out * g
            if np.abs(out).max() > 0.97:
                print(f"  WARNING {folder} {name(m)} peak {np.abs(out).max():.2f}", flush=True)
                out = out * (0.97 / np.abs(out).max())
            dst = f"{OUT}/{folder}/{name(m)}.mp3"
            for it in range(2):  # (measured as the game hears it, decoded; the second pass takes out the codec's offset)
                sf.write(f"{TMP}/n.wav", out, SR, subtype="PCM_16")
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{TMP}/n.wav", "-ac", "1", "-b:a", "96k", "-metadata", "comment=build_choir.py", dst], check=True)
                if it == 0:
                    dec, _ = librosa.load(dst, sr=SR, mono=True)
                    out = out * 10 ** ((tgt - kdb(dec[int(0.2 * SR):int(3.1 * SR)])) / 20)
                    if np.abs(out).max() > 0.97:
                        out = out * (0.97 / np.abs(out).max())
            wob, spread = wobble_db(out[int(0.2 * SR):int(3.1 * SR)])
            shifts = [round(m - t["mid"], 2) for t in chosen]
            rows.append(dict(note=name(m), takes=[f"{t['ev']['piece']}_{t['ev']['part']}@{t['w0']:.1f}s:{t['mid']:.2f}" for t in chosen],
                             singers=[t["n"] for t in chosen], singer_ids=sorted({i for t in chosen for i in t["ev"]["ok"]}), shifts=shifts, min_abs_shift=round(min(abs(x) for x in shifts), 2),
                             real=bool(min(abs(x) for x in shifts) <= 0.5), level_wobble_db=round(wob, 2), spread_db=round(spread, 2), target_db=round(tgt, 2)))
            print(folder, name(m), f"{len(chosen)} takes shifts {shifts}", f"singers {[t['n'] for t in chosen]}", f"wobble {wob:.2f} dB", flush=True)
        json.dump(rows, open(f"{OUT}/report-{part}-{v}.json", "w"), indent=1)
