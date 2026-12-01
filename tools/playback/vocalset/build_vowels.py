"""Vowels for the four singers: voxSop_a ... voxBas_u (the Latin words of the game).
python -I build_vowels.py SEGS.json OUT_DIR VOWEL [parts...]      (VOWEL: a e i o u; parts: Sop Alt Ten Bas)

build_sustain.py (D313) with the vowel a parameter and three changes:
  * the notes: every 2nd semitone from the part's lowest note, and the top note (the sets are half as dense);
  * the takes: only the files of that vowel (the file name's last letter), and a take whose spectrum is far
    from the vowel's mean (the singer's median 24-band mel envelope over all that vowel's steady notes, each
    mean-removed, distance over 150 Hz-5 kHz) is rejected before the pool is made (`vowel_ok`);
  * the level: every note of every vowel of a singer at the same K-weighted loudness (`LEVEL`, set from the
    singer's existing soloXxx set measured the same way, by `measure_target.py`-style code in `main`:
    env LEVEL_DB overrides), not RMS 0.12.
Writes OUT_DIR/vox<Part>_<vowel>/<note>.mp3 and report-<part>-<vowel>.json (takes, shifts, K-level).
"""
import json, os, re, subprocess, sys, tempfile

for _v in ("OPENBLAS_NUM_THREADS", "OMP_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ.setdefault(_v, "1")  # (BLAS threads contending made each short dot product ~1000 times slower)
import numpy as np
import librosa
import soundfile as sf
from scipy.ndimage import gaussian_filter1d

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_straight import PARTS, SR, NAMES, name, hz, steady_pitch, shift  # noqa: E402

args = sys.argv[1:]
SEGS, OUT, VOWEL = args[0], args[1], args[2]
ONLY = args[3:]
MODE = "chain"
SAMPLES = os.environ.get("SAMPLES_DIR") or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "public", "samples"))
# part: (folder prefix, VocalSet singer, existing set, lowest, highest)
VPARTS = {"Sop": ("voxSop", "f7", "soloSoprano", 60, 81), "Alt": ("voxAlt", "f8", "soloAlto", 53, 74),
          "Ten": ("voxTen", "m3", "soloTenor", 47, 69), "Bas": ("voxBas", "m8", "soloBass", 38, 66)}
MAX_SHIFT, WIDE_SHIFT = 4, 7
POOL = 10
WANDER = float(os.environ.get("WANDER", "4"))  # cents (peak) of the slow pitch wander
LEN = 3.25
XF = 0.28
TMP = tempfile.mkdtemp()


def stft(a):
    return librosa.stft(a, n_fft=2048, hop_length=256)


def istft(S, n):
    return librosa.istft(S, hop_length=256, length=n)


def smooth(a, sigma=0.08, target=None):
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


def sound(a, f0):
    """Whether a take came through the pitch shift whole: its energy under 0.8 f0 below -40 dB and between
    its first two harmonics below -30 dB of the whole (D313: rubberband, given a 0.4 s take, once left an
    E5 shifted to F5 with a subharmonic at -13 dB, heard as a growl an octave down in every note using it)."""
    S = np.abs(np.fft.rfft(a * np.hanning(len(a)))) ** 2
    f = np.fft.rfftfreq(len(a), 1 / SR)
    tot = S.sum() + 1e-20
    under = S[(f > 60) & (f < 0.8 * f0)].sum() / tot
    between = S[(f > 1.2 * f0) & (f < 1.8 * f0)].sum() / tot
    return 10 * np.log10(under + 1e-20) < -40 and 10 * np.log10(between + 1e-20) < -30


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


def grain(pool, n, rng, P):
    """100-200 ms Hann grains at 50% overlap, each from a random take and place."""
    out = np.zeros(n + SR)
    pos = 0
    first = True
    while pos < n:
        L = int(rng.uniform(0.1, 0.2) * SR)
        if first:
            s, o = pool[0], 0
        else:
            s = pool[int(rng.integers(len(pool)))]
            o = int(rng.uniform(0, max(1, len(s) - L)))
        g = s[o:o + L]
        g = np.pad(g, (0, L - len(g)))
        out[pos:pos + L] += g * np.hanning(L)
        pos += L // 2
        first = False
    return out[:n], []


def synth(pool, n, rng, P, f0):
    """The first 250 ms recorded, then the singer's mean harmonic spectrum resynthesized, crossfaded in."""
    real = pool[0]
    A = int(0.25 * SR)
    X = int(0.12 * SR)
    # the mean levels of the harmonics over the pool (1 s FFT frames)
    K = int(min(9000, SR / 2 - 100) // f0)
    amps = np.zeros(K)
    noise = np.zeros(K)
    for s in pool:
        S = np.abs(np.fft.rfft(s * np.hanning(len(s))))
        fr = np.fft.rfftfreq(len(s), 1 / SR)
        for k in range(1, K + 1):
            band = (fr > (k - 0.15) * f0) & (fr < (k + 0.15) * f0)
            mid = (fr > (k + 0.35) * f0) & (fr < (k + 0.65) * f0)
            if band.any():
                amps[k - 1] += (S[band] ** 2).sum()
            if mid.any():
                noise[k - 1] += (S[mid] ** 2).mean()
    amps = np.sqrt(amps / len(pool))
    t = np.arange(n) / SR
    walk = gaussian_filter1d(rng.normal(0, 1, n), SR * 0.05)
    walk *= 3 / (np.abs(walk).max() + 1e-9)  # a few cents' wander, aperiodic
    ph = 2 * np.pi * f0 * np.cumsum(2 ** (walk / 1200)) / SR
    y = np.zeros(n)
    for k in range(1, K + 1):
        y += amps[k - 1] * np.sin(k * ph + rng.uniform(0, 2 * np.pi))
    # breath: noise shaped as the inter-harmonic floor
    nz = rng.normal(0, 1, n)
    Nf = np.fft.rfft(nz)
    fr = np.fft.rfftfreq(n, 1 / SR)
    shape = np.interp(fr, f0 * (np.arange(1, K + 1) + 0.5), np.sqrt(noise / len(pool)) * np.sqrt(n / SR))
    y += np.fft.irfft(Nf * shape / (np.abs(Nf).mean() + 1e-9) * 0.02, n)
    y = norm(y)
    head = norm(real[: A + X])
    w = np.sin(np.linspace(0, np.pi / 2, X)) ** 2
    out = y.copy()
    out[:A] = head[:A]
    out[A:A + X] = head[A:A + X] * np.sqrt(1 - w) + y[A:A + X] * np.sqrt(w)
    return out, []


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


def vowel_ok(cands, wav):
    """Takes whose envelope is within the vowel's usual spread: distance (RMS dB) to the median envelope
    under median + 2 MAD (and at least 3 dB); fewer than 8 candidates: all kept."""
    envs = []
    for p, s, d in cands:
        y = wav(p)
        envs.append(mel_env(y[int((s["t0"] + 0.03) * SR): int((s["t1"] - 0.03) * SR)]))
    envs = np.array(envs)
    med = np.median(envs, axis=0)
    dist = np.sqrt(((envs - med) ** 2).mean(axis=1))
    lim = max(3.0, np.median(dist) + 2 * np.median(np.abs(dist - np.median(dist))) * 1.4826)
    keep = [c for c, x in zip(cands, dist) if x <= lim] if len(cands) >= 8 else list(cands)
    return keep, float(np.median(dist)), float(lim), len(cands)



# Fill mode (build_fill.py's use of this script): FROM=f2,f9 NOTES=Gs5,A5 [EQ=0] python -I build_vowels.py SEGS.json OUT VOWEL Sop
# builds only those notes, from those singers' takes, level-matched as above and eased toward the main singer's
# notes on the same vowel (`fill_eq`: a mild, smooth EQ, never a formant shift).
FROM = [x for x in os.environ.get("FROM", "").split(",") if x]
FILL_NOTES = [x for x in os.environ.get("NOTES", "").split(",") if x]
FILL_NEIGH = [x for x in os.environ.get("NEIGH_EXCLUDE", "").split(",") if x]


def WHO(main):
    return FROM or [main]


GRID = np.geomspace(250, 6000, 24)


def band_spec(y, f0):
    """The note's spectral envelope (dB) on GRID (24 points, log frequency, 250 Hz-6 kHz): the power of each
    harmonic of f0 (+-3% of f0 about k f0, over the whole note), joined by lines over log frequency (flat below
    the first). A band mean would see the harmonics' gaps at a high f0; this reads the envelope only where the
    voice sounds."""
    S = np.abs(np.fft.rfft(y * np.hanning(len(y)), 8 * len(y))) ** 2
    f = np.fft.rfftfreq(8 * len(y), 1 / SR)
    ks = np.arange(1, int(6500 // f0) + 1)
    pw = np.array([S[(f >= k * f0 - 0.03 * f0) & (f <= k * f0 + 0.03 * f0)].sum() + 1e-12 for k in ks])
    return np.interp(np.log(GRID), np.log(ks * f0), 10 * np.log10(pw)), GRID


def fill_reference(folder, notes):
    """Per target note: the mean envelope of the main singer's published notes of this vowel nearest in pitch (the three
    nearest, not themselves being replaced), each normalized to its own mean."""
    d = f"{SAMPLES}/{folder}"
    have = {}
    for fn in os.listdir(d):
        if fn.endswith(".mp3") and fn != "pack.mp3" and fn[:-4] not in FILL_NEIGH + FILL_NOTES:
            mm = NAMES.index(re.match(r"[A-G]s?", fn)[0]) + 12 * (int(re.search(r"\d", fn)[0]) + 1)
            y, _ = librosa.load(f"{d}/{fn}", sr=SR, mono=True)
            sp, _ = band_spec(y[int(0.2 * SR):int(3.1 * SR)], hz(mm))
            have[mm] = sp - sp.mean()
    ref = {}
    for m in notes:
        near = sorted(have, key=lambda k: abs(k - m))[:3]
        ref[m] = (np.mean([have[k] for k in near], axis=0), [name(k) for k in near], m)
    return ref


def fill_eq(out, ref, on=True, strength=0.5, limit=2.5):
    """out eased toward ref (envelope, mean-removed): the gain on GRID = strength x (ref - out), within +-limit dB,
    joined smoothly over log frequency and applied as a zero-phase filter over the whole note (the level is set after)."""
    target, near, m = ref
    sp, centers = band_spec(out[int(0.2 * SR):int(3.1 * SR)], hz(m))
    before = float(np.sqrt(((sp - sp.mean() - target) ** 2).mean()))
    g = np.clip(strength * (target - (sp - sp.mean())), -limit, limit) if on else np.zeros_like(sp)
    X = np.fft.rfft(out)
    f = np.fft.rfftfreq(len(out), 1 / SR)
    gain_db = np.interp(np.log(np.maximum(f, 1)), np.log(centers), g)
    out2 = np.fft.irfft(X * 10 ** (gain_db / 20), len(out))
    sp2, _ = band_spec(out2[int(0.2 * SR):int(3.1 * SR)], hz(m))
    after = float(np.sqrt(((sp2 - sp2.mean() - target) ** 2).mean()))
    return out2, dict(eq_ref=near, eq_max_db=round(float(np.abs(g).max()), 2), eq_rms_db=round(float(np.sqrt((g ** 2).mean())), 2),
                      dist_before_db=round(before, 2), dist_after_db=round(after, 2),
                      eq_curve_db=[round(float(x), 1) for x in g])


segs = json.load(open(SEGS))
os.makedirs(OUT, exist_ok=True)
wavs = {}


def wav(p):
    if p not in wavs:
        wavs[p] = librosa.load(p, sr=SR, mono=True)[0]
    return wavs[p]


for part, (pref, who, solo, lo, hi) in VPARTS.items():
    if ONLY and part not in ONLY:
        continue
    folder = f"{pref}_{VOWEL}"
    tgt = float(os.environ["LEVEL_DB"]) if "LEVEL_DB" in os.environ else None
    if tgt is None:
        tgt, spread0 = target_db(solo)
        print(part, f"target K-level {tgt:.2f} dB (existing {solo}: spread {spread0:.2f} dB)", flush=True)
    cands = []
    for p, ss in segs.items():
        b = os.path.basename(p)
        if b.split("_")[0] not in WHO(who) or not b.endswith(f"_{VOWEL}.wav"):
            continue
        for s in ss:
            if s["t1"] - s["t0"] >= 0.4:
                cands.append((p, s, s["t1"] - s["t0"]))
    cands, md, lim, n0 = vowel_ok(cands, wav)
    print(part, VOWEL, f"takes {n0} -> {len(cands)} after the vowel check (median dist {md:.1f} dB, limit {lim:.1f})", flush=True)
    os.makedirs(f"{OUT}/{folder}", exist_ok=True)
    notes = list(range(lo, hi + 1, 2))
    if notes[-1] != hi:
        notes.append(hi)
    if FILL_NOTES:  # fill mode: only these notes, from FROM's singers, eased toward the main singer's neighbours
        notes = [m for m in notes if name(m) in FILL_NOTES]
        eqref = fill_reference(folder, notes)
    rows = []
    cache = {}
    for m in notes:
        def cost(c):
            p, s, d = c
            straight = "/straight/" in p
            return abs(m - s["midi"]) * 0.7 + s["vib"] / 4 + s["wander"] / 10 - min(d, 2.5) * 0.5 - (0.5 if straight else 0)
        for lim_s in (MAX_SHIFT, WIDE_SHIFT, 9):  # (a note short of takes within 4 semitones reaches 7, then 9)
            near = [c for c in cands if abs(c[1]["midi"] - m) <= lim_s]
            near.sort(key=cost)
            steady = [c for c in near if c[1]["vib"] <= 15]
            if len(steady) >= 2:
                near = steady + [c for c in near if 15 < c[1]["vib"] <= 25]
            chosen, pool = [], []
            for p, s, d in near:
                if len(chosen) == POOL:
                    break
                key = (p, s["t0"], m)
                if key not in cache:
                    y = wav(p)
                    a = y[int((s["t0"] + 0.03) * SR): int((s["t1"] - 0.03) * SR)]
                    a = steady_pitch(a, s["midi"])
                    a = shift(a, m - s["midi"])
                    cache[key] = norm(a) if sound(a, hz(m)) else None
                if cache[key] is not None:
                    chosen.append((p, s, d))
                    pool.append(cache[key])
            if len(pool) >= 2:
                break
        if len(pool) < 2:
            raise SystemExit(f"{folder} {name(m)}: only {len(pool)} usable takes")
        pool = matched(pool)
        pool = [a[int(0.06 * SR):-int(0.06 * SR)] if len(a) > 0.5 * SR else a for a in pool]
        pool = clean(pool)
        rng = np.random.default_rng(1000 + m + 7 * ord(VOWEL))
        P = int(round(SR / hz(m)))
        n = int((LEN + 0.6) * SR)
        T, joins = chain(pool, n, rng, P)
        T = norm(level(wander(T, rng), 0.06))
        out = loopable(T)
        f = int(0.03 * SR)
        out[:f] *= np.linspace(0, 1, f)
        out[-int(0.1 * SR):] *= np.linspace(1, 0, int(0.1 * SR))
        eqinfo = {}
        if FILL_NOTES:
            out, eqinfo = fill_eq(out, eqref[m], os.environ.get("EQ", "1") != "0")
        # the same K-weighted loudness (over 0.2-3.1 s, as the existing sets were measured) for every note
        g = 10 ** ((tgt - kdb(out[int(0.2 * SR):int(3.1 * SR)])) / 20)
        eqinfo["level_gain_db"] = round(float(20 * np.log10(g)), 2)  # (before the codec pass)
        out = out * g
        peak = float(np.abs(out).max())
        if peak > 0.97:
            print(f"  WARNING {folder} {name(m)} peak {peak:.2f}", flush=True)
            out = out * (0.97 / peak)
        dst = f"{OUT}/{folder}/{name(m)}.mp3"
        for it in range(2):  # (the MP3 is measured as the game hears it, decoded: the second pass fixes the codec's own offset)
            sf.write(f"{TMP}/n.wav", out, SR, subtype="PCM_16")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{TMP}/n.wav", "-ac", "1", "-b:a", "96k", "-metadata", "comment=build_vowels.py", dst], check=True)
            if it == 0:
                dec, _ = librosa.load(dst, sr=SR, mono=True)
                out = out * 10 ** ((tgt - kdb(dec[int(0.2 * SR):int(3.1 * SR)])) / 20)
                if np.abs(out).max() > 0.97:
                    out = out * (0.97 / np.abs(out).max())
        wob, spread = wobble_db(out[int(0.2 * SR):int(3.1 * SR)])
        shifts = [m - s["midi"] for p, s, d in chosen]
        rows.append(dict(note=name(m), takes=[f"{os.path.basename(p)[:-4]}@{s['t0']:.1f}s:{name(s['midi'])}" for p, s, d in chosen],
                         shifts=shifts, min_abs_shift=min(abs(x) for x in shifts), level_wobble_db=round(wob, 2), spread_db=round(spread, 2), **eqinfo))
        print(folder, name(m), f"{len(chosen)} takes shifts {shifts}", f"wobble {wob:.2f} dB", flush=True)
    json.dump(rows, open(f"{OUT}/report-{part}-{VOWEL}.json", "w"), indent=1)
