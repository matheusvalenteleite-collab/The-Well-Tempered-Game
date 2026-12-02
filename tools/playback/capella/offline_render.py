"""offline_render.py: C of the CAPELLA A/B/C listening page: the band's orchestral lines rendered offline, with no phone limits.

The notes are the game's own (each call of Chip.single logged by a copy of tools/touch/listening-session/render.cjs: pitch in
the game's tuning, A = 415 Vallotti, onset, length after the articulation, patch, seat pan, level). Each note is played from
VSCO 2: Community Edition (Versilian Studios / Sam Gossner, CC0 1.0: github.com/sgossner/VSCO-2-CE), the full library: every
dynamic layer and round robin, the SECTION recordings for the strings, in stereo. numpy only (no scipy); ffmpeg decodes,
resamples to 32 kHz and measures loudness (ebur128).

Per note: the articulation by length (sustain, or spiccato / staccato under 0.3 s; the Domine's continuo pizzicato; timpani hits);
the dynamic layer from a baseline per excerpt, the game's per-note level as accent (downbeats a little stronger) and small
variation, with hysteresis so a line doesn't flip between layers; round robins cycled; humanised (onset +-8 ms, tuning +-3
cents); pitch by resampling (cubic Hermite) from the nearest recorded note, its recorded pitch measured by autocorrelation
(VSCO's names are often an octave off: each folder's octave offset is the mode of its files' measured offsets);
notes that touch (gap < 35 ms) joined: the next note's recording entered past its attack and crossfaded (no new attack);
otherwise each note held to its written end and released over 180 ms; short articulations, pizzicato and timpani ring their
natural length. Each line on its seat (capella-seats.ts's pans, the stereo recordings narrowed and panned).
Balance: each game voice's stem (with its doubling seats) set to the game's own loudness for that voice (the game rendered per
voice, measured with ebur128), the whole to A's and B's loudness. Room: Voxengo's St Nicolaes Church IR (free, Voxengo's
licence), convolved by FFT, high-passed at 150 Hz, 12 ms pre-delay, the wet under the dry (energy) by 14 dB (computer) and 16 dB (phone), as B's (A's room -13..-19 dB).
Outputs: <out>/C-<excerpt>-computer.f32 (full range) and C-<excerpt>-phone.f32 (high-pass 120 Hz, the continuo/bassoon stems
+6 dB over 700 Hz, mid/side width 0.6), stereo float32 32 kHz interleaved.

Run: python3 -I tools/playback/capella/offline_render.py <VSCO-2-CE dir> <IR wav> <log dir> <per-voice log dir> <out dir> [excerpt ...]
(the log dirs as the capture writes them: <id>-<excerpt>.json/.f32, and <id>-<excerpt>-v<voice>.json/.f32). Each mix to A's and
B's loudness (EXCERPTS).
"""
import sys, os, re, json, glob, subprocess, math, hashlib
import numpy as np

SR = 48000  # internal rate
OUT_SR = 32000
CACHE = os.environ.get("CACHE", "/tmp/claude-0/scratch/abc/c/cache")

# excerpt -> (piece id, baseline dynamic 0..1)
# excerpt -> (piece id, baseline dynamic 0..1, LUFS (computer, phone): A's and B's, the page's loudness match)
EXCERPTS = {
    "kyrie": ("bwv232-01", 0.55, (-17.5, -16.7)),
    "gloria": ("bwv232-04", 0.78, (-19.1, -18.9)),
    "domine": ("bwv232-08", 0.45, (-21.1, -21.1)),
    "crucifixus": ("bwv232-17", 0.35, (-18.4, -18.3)),
}

# instrument folders: art -> (subfolder, filename regex with groups note, layer, rr (optional))
V_RE = r"_(?P<note>[A-G]#?-?\d)_v(?P<layer>\d)(?:_(?:rr|RR)?(?P<rr>\d))?"
INSTR = {
    "violin": {"sus": ("Strings/Violin Section/susVib", V_RE), "short": ("Strings/Violin Section/Spic", V_RE)},
    "viola": {"sus": ("Strings/Viola Section/susvib", V_RE), "short": ("Strings/Viola Section/spic", V_RE)},
    "cello": {"sus": ("Strings/Cello Section/susvib", V_RE), "short": ("Strings/Cello Section/spic", V_RE), "pizz": ("Strings/Cello Section/pizzT", V_RE)},
    "flute": {"sus": ("Woodwinds/Flute/susNV", V_RE), "long": ("Woodwinds/Flute/susvib", V_RE), "short": ("Woodwinds/Flute/stac", V_RE)},
    "oboe": {"sus": ("Woodwinds/Oboe/Sus", V_RE), "long": ("Woodwinds/Oboe/Vib", V_RE), "short": ("Woodwinds/Oboe/Stacc", V_RE)},
    "bassoon": {"sus": ("Woodwinds/Bassoon/sus", V_RE), "short": ("Woodwinds/Bassoon/stac", V_RE)},
    "trumpet": {"sus": ("Brass/Trumpet/sus", V_RE), "short": ("Brass/Trumpet/stac", V_RE)},
    "timpani": {"hit": ("Percussion/Timpani", r"Timpani(?P<drum>\d)_Hit_v(?P<layer>\d)_rr(?P<rr>\d)")},
}
PATCH_INSTR = {
    "capViolin": "violin", "capViolin2": "violin", "capVln": "violin", "capViola": "viola", "capVla": "viola",
    "capContinuo": "cello", "capCello": "cello", "capContinuoPizz": "cello", "consortCelloPizz": "cello",
    "capFlute": "flute", "capFl": "flute", "capOboe": "oboe", "capOboe2": "oboe", "capOboeDamore": "oboe", "capOboeDamore2": "oboe",
    "capBassoon": "bassoon", "trioBassoon": "bassoon", "capTrumpet": "trumpet", "capTpt": "trumpet", "capTimpani": "timpani", "capTimp": "timpani",
}
BASS_PATCHES = {"capContinuo", "capContinuoPizz", "capBassoon", "trioBassoon"}
PIZZ_PATCHES = {"capContinuoPizz"}
# seconds the recording starts before the written onset (its attack's rise heard on the beat)
PRE = {"violin": 0.045, "viola": 0.045, "cello": 0.04, "flute": 0.025, "oboe": 0.02, "bassoon": 0.025, "trumpet": 0.02, "timpani": 0.0}
PRE_SHORT = 0.008
SKIP = {"violin": 0.035, "viola": 0.035, "cello": 0.035}  # legato entry past the attack (strings); winds 0.045
XF = 0.04  # legato crossfade
REL = 0.18  # release after the written end (sustained notes)
REL_TOUCH = 0.07  # D1318: a joined note's release under the next one's attack
SHORT_S = 0.3
LONG_S = 1.0  # flute / oboe: the vibrato recordings for notes this long or longer
LEGATO_GAP = 0.035
WET_DB = {"computer": -14.0, "phone": -16.0}  # B's church levels (A's room -13..-19 dB): the same clarity


def decode(path, sr=SR):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(sr), "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(np.float64)


def env_db(m, win=0.005):
    n = max(1, int(win * SR))
    k = len(m) // n
    e = np.sqrt((m[: k * n].reshape(k, n) ** 2).mean(1) + 1e-20)
    return 20 * np.log10(e), n


def onset(x):
    m = x.mean(1)
    e, n = env_db(m)
    i = int(np.argmax(e > e.max() - 30))
    return max(0, i * n - int(0.003 * SR))


def acf_pitch(seg, lo_hz=25, hi_hz=2500):
    seg = seg - seg.mean()
    n = len(seg)
    X = np.fft.rfft(seg * np.hanning(n), 2 * n)
    ac = np.fft.irfft(np.abs(X) ** 2)
    lo, hi = int(SR / hi_hz), min(int(SR / lo_hz), n - 2)
    a = ac[lo:hi]
    if a.max() <= 0:
        return None
    k = lo + int(np.argmax(a > 0.9 * a.max()))
    while k + 1 < hi and ac[k + 1] > ac[k]:
        k += 1
    y0, y1, y2 = ac[k - 1], ac[k], ac[k + 1]
    d = 0.5 * (y0 - y2) / (y0 - 2 * y1 + y2) if (y0 - 2 * y1 + y2) != 0 else 0
    if abs(d) > 1:
        d = 0
    return SR / (k + d)


def name_midi(n):
    k = re.match(r"([A-G])(#?)(-?\d)$", n)
    return "C D EF G A B".index(k.group(1)) + (1 if k.group(2) else 0) + 12 * (int(k.group(3)) + 1)


def midi_hz(m):
    return 440 * 2 ** ((m - 69) / 12)


class Bank:
    """Every recording of one instrument's articulation: decoded (48 kHz stereo), its onset, its sounding pitch, its level."""

    def __init__(self, vsco, instr, art):
        sub, pat = INSTR[instr][art]
        self.instr, self.art = instr, art
        os.makedirs(CACHE, exist_ok=True)
        key = hashlib.md5(f"{instr}/{art}/{sub}/v3".encode()).hexdigest()[:10]
        meta_p = os.path.join(CACHE, f"{instr}-{art}-{key}.json")
        files = sorted(f for f in glob.glob(os.path.join(vsco, sub, "*.wav")) if re.search(pat, os.path.basename(f)))
        if not files:
            raise SystemExit(f"no recordings in {sub}")
        self.data = {}
        meta = json.load(open(meta_p)) if os.path.exists(meta_p) else None
        if meta is None:
            meta = []
            for f in files:
                x = decode(f)
                o = onset(x)
                hit = re.search(pat, os.path.basename(f)).groupdict()
                m = x.mean(1)
                short = art in ("short", "pizz", "hit")
                if instr == "timpani":
                    seg = m[o + int(0.04 * SR) : o + int(0.6 * SR)]
                    hz = acf_pitch(seg, 55, 300)
                else:
                    a, b = (0.03, 0.2) if short else (0.35, 1.35)
                    seg = m[o + int(a * SR) : o + int(b * SR)]
                    hz = acf_pitch(seg) if len(seg) > 0.1 * SR else None
                e = x[o:]
                if short:
                    rms = float(np.sqrt((e[: int(0.08 * SR)] ** 2).mean()))
                else:
                    rms = float(np.sqrt((e[int(0.2 * SR) : int(1.0 * SR)] ** 2).mean()))
                meta.append({"file": f, "onset": o, "hz": hz, "rms": rms, "len": len(x), "layer": int(hit["layer"]), "rr": int(hit.get("rr") or 1), "note": hit.get("note"), "drum": hit.get("drum")})
            json.dump(meta, open(meta_p, "w"))
        # the folder's octave offset (VSCO's names): the mode of measured - named, in whole octaves
        if instr != "timpani":
            offs = []
            for r in meta:
                if r["hz"]:
                    offs.append(int(round((69 + 12 * math.log2(r["hz"] / 440) - name_midi(r["note"])) / 12)) * 12)
            off = max(set(offs), key=offs.count) if offs else 0
            for r in meta:
                m0 = name_midi(r["note"]) + off
                c = 0.0
                if r["hz"] and art not in ("short", "pizz"):
                    c = 1200 * math.log2(r["hz"] / midi_hz(m0))
                    if abs(c) > 45:  # a wrong measurement (or a sub-octave): trust the name
                        c = 0.0
                r["midi"], r["cents"] = m0, c
            self.offset = off
        else:
            # each drum's pitch: the median over its recordings (a few measure a partial off); the autocorrelation finds the
            # period of the drum's near-harmonic modes (1 : 1.5 : 2 : 2.5 over the principal), an octave under the principal
            # heard as its note: +12
            for dr in set(r["drum"] for r in meta):
                mm = 12 + float(np.median([69 + 12 * math.log2(r["hz"] / 440) for r in meta if r["drum"] == dr]))
                for r in meta:
                    if r["drum"] == dr:
                        r["midi"], r["cents"] = round(mm), (mm - round(mm)) * 100
            self.offset = 12
        self.meta = meta
        self.layers = sorted(set(r["layer"] for r in meta))
        # each layer to the same loudness (the dynamic's colour from the layer, its level set by the performance)
        for L in self.layers:
            rs = [r["rms"] for r in meta if r["layer"] == L and r["rms"] > 0]
            med = float(np.median(rs))
            for r in meta:
                if r["layer"] == L:
                    r["norm"] = 0.1 / med
        self.rr_next = {}

    def get(self, r):
        f = r["file"]
        if f not in self.data:
            self.data[f] = decode(f)
        return self.data[f]

    def pick(self, midi, layer):
        """The nearest recorded note on that layer (or the nearest layer having one near), the next round robin."""
        cands = [r for r in self.meta if r["layer"] == layer]
        if not cands:
            cands = self.meta
        best = min(abs(r["midi"] - midi) for r in cands)
        # prefer a layer's own note within 2 semitones; else any layer nearer
        if best > 2:
            alt = min(abs(r["midi"] - midi) for r in self.meta)
            if alt < best:
                cands, best = self.meta, alt
        near = [r for r in cands if abs(r["midi"] - midi) == best]
        m0 = min(r["midi"] for r in near)  # (two equally near: the lower, shifted up)
        near = sorted([r for r in near if r["midi"] == m0 and r["layer"] == near[0]["layer"]], key=lambda r: r["rr"])
        k = (m0, near[0]["layer"])
        i = self.rr_next.get(k, 0)
        self.rr_next[k] = i + 1
        return near[i % len(near)]


def hermite(x, pos):
    """Read x (n, 2) at fractional positions pos (cubic Hermite)."""
    n = len(x)
    i = np.floor(pos).astype(np.int64)
    t = (pos - i)[:, None]
    ok = (i >= 1) & (i + 2 < n)
    i = np.clip(i, 1, n - 3)
    y0, y1, y2, y3 = x[i - 1], x[i], x[i + 1], x[i + 2]
    c0 = y1
    c1 = 0.5 * (y2 - y0)
    c2 = y0 - 2.5 * y1 + 2 * y2 - 0.5 * y3
    c3 = 0.5 * (y3 - y0) + 1.5 * (y1 - y2)
    out = ((c3 * t + c2) * t + c1) * t + c0
    out[~ok] = 0
    return out


def pan_gains(p):
    a = (p + 1) * math.pi / 4
    return math.cos(a) * math.sqrt(2), math.sin(a) * math.sqrt(2)


def render_seat(notes, banks, vsco, base, rng, total_n, first, joined=False):
    """One seat's notes (one line on one instrument) into a stereo buffer.
    D1318 `joined` (the recorded Gloria): a sustained note held to the next one's onset and re-attacked there (a bow change, a new
    tongue: J's articulation, joined but each note spoken); joined without a new attack (the crossfade) only where the reading slurs or
    ties it (the log's legato / slur / tie)."""
    out = np.zeros((total_n, 2))
    patch = notes[0]["patch"]
    instr = PATCH_INSTR[patch]
    pan = notes[0]["pan"]
    levels = np.array([n["level"] for n in notes])
    med = float(np.median(levels))
    layer_state = None
    info = {"layers": {}, "arts": {}, "legato": 0}
    for j, n in enumerate(notes):
        nxt = notes[j + 1] if j + 1 < len(notes) else None
        prv = notes[j - 1] if j > 0 else None
        if patch in PIZZ_PATCHES:
            art = "pizz"
        elif instr == "timpani":
            art = "hit"
        elif n["dur"] < SHORT_S:
            art = "short"
        elif n["dur"] >= LONG_S and "long" in INSTR[instr]:
            art = "long"
        else:
            art = "sus"
        sustained = art in ("sus", "long")
        tied = lambda a: bool(a.get("legato") or a.get("slur") or a.get("tie"))
        leg_out = sustained and nxt is not None and (nxt["at"] - (n["at"] + n["dur"])) < LEGATO_GAP and nxt["dur"] >= SHORT_S and (not joined or tied(n))
        leg_in = sustained and prv is not None and (n["at"] - (prv["at"] + prv["dur"])) < LEGATO_GAP and prv["dur"] >= SHORT_S and (not joined or tied(prv))
        # D1318: joined, a touching note re-attacked: this one held to the next onset, released quickly under the next attack
        touch_out = joined and sustained and not leg_out and nxt is not None and (nxt["at"] - (n["at"] + n["dur"])) < LEGATO_GAP
        bk = (instr, art)
        if bk not in banks:
            banks[bk] = Bank(vsco, instr, art)
        bank = banks[bk]
        # dynamic: the baseline, the game's accent (its level for the note against the line's), a little variation
        vel = base + 0.35 * math.log(n["level"] / med) + rng.normal(0, 0.03)
        nl = len(bank.layers)
        want = min(nl - 1, max(0, int(vel * nl)))
        if layer_state is None or art != layer_state[1]:
            li = want
        else:
            li = layer_state[0]
            # hysteresis: change layer only when the dynamic clearly crosses
            if want > li and vel > (li + 1) / nl + 0.06:
                li = want
            elif want < li and vel < li / nl - 0.06:
                li = want
        layer_state = (li, art)
        layer = bank.layers[li]
        r = bank.pick(n["midi"], layer)
        x = bank.get(r)
        info["layers"][layer] = info["layers"].get(layer, 0) + 1
        info["arts"][art] = info["arts"].get(art, 0) + 1
        # pitch: the game's frequency (A = 415, Vallotti), +-3 cents
        target = n["hz"] * 2 ** (rng.uniform(-3, 3) / 1200)
        src_hz = midi_hz(r["midi"]) * 2 ** (r["cents"] / 1200)
        ratio = target / src_hz
        t_on = n["at"] - first + float(np.clip(rng.normal(0, 4), -8, 8)) / 1000
        if leg_in:
            # entered past the attack, crossfaded under the note before (no new attack)
            skip = SKIP.get(instr, 0.045)
            src0 = r["onset"] + skip * SR
            t_start = t_on
            fade_in = XF
            info["legato"] += 1
        else:
            pre = PRE_SHORT if not sustained else PRE[instr]
            src0 = r["onset"] - pre * SR * ratio
            t_start = t_on - pre
            fade_in = 0.002
        # the end
        if sustained:
            if leg_out:
                t_end = (nxt["at"] - first) + XF
                fade_out = XF
            elif touch_out:
                t_end = (nxt["at"] - first) + REL_TOUCH
                fade_out = REL_TOUCH
            else:
                t_end = n["at"] - first + n["dur"] + REL
                fade_out = REL
        else:
            natural = (r["len"] - r["onset"]) / SR / ratio
            cap = {"short": 1.2, "pizz": max(1.0, n["dur"] + 1.0), "hit": 2.2}[art]
            t_end = t_start + min(natural, cap)
            fade_out = min(0.25, 0.3 * (t_end - t_start))
        i0 = int(round(t_start * SR))
        i1 = min(total_n, int(round(t_end * SR)))
        if i1 <= max(i0, 0) + 4:
            continue
        idx = np.arange(max(i0, 0), i1)
        pos = src0 + (idx - t_start * SR) * ratio
        y = hermite(x, pos)
        # envelope
        tt = (idx - i0) / SR
        env = np.ones(len(idx))
        if fade_in > 0.003:
            k = tt < fade_in
            env[k] = np.sin(0.5 * math.pi * tt[k] / fade_in)
        else:
            k = tt < fade_in
            env[k] = tt[k] / fade_in
        tr = (i1 - idx) / SR
        k = tr < fade_out
        if leg_out:
            env[k] *= np.sin(0.5 * math.pi * tr[k] / fade_out)
        else:
            env[k] *= (tr[k] / fade_out) ** 2  # a release: quicker at first, a soft tail
        # level: the layer normalised, the dynamic's own small level change, the soft layer a little lower
        g = r["norm"] * 10 ** ((8 * (vel - base) + (li - (nl - 1)) * 2.0) / 20)
        # the stereo recording narrowed (a section seated in one place), then panned
        mid = 0.5 * (y[:, 0] + y[:, 1])
        side = 0.5 * (y[:, 0] - y[:, 1]) * 0.45
        gl, gr = pan_gains(pan)
        out[idx, 0] += (mid + side) * env * g * gl
        out[idx, 1] += (mid - side) * env * g * gr
    return out, info


def write_f32(path, x, sr_in=SR, sr_out=OUT_SR):
    tmp = path + ".tmp48"
    x.astype(np.float32).tofile(tmp)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(sr_in), "-ac", "2", "-i", tmp, "-af", "aresample", "-f", "f32le", "-ar", str(sr_out), "-ac", "2", path], check=True)
    os.remove(tmp)


def lufs_f32(path, sr):
    r = subprocess.run(["ffmpeg", "-nostats", "-f", "f32le", "-ar", str(sr), "-ac", "2", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True)
    m = re.findall(r"I:\s+(-?[\d.]+|-inf) LUFS", r.stderr)
    return float(m[-1]) if m and m[-1] != "-inf" else -70.0


def lufs(x, sr=SR):
    p = os.path.join(CACHE, f"_lufs{os.getpid()}.f32")
    x.astype(np.float32).tofile(p)
    v = lufs_f32(p, sr)
    os.remove(p)
    return v


def fft_filter(x, resp):
    """Zero-phase filter of x (n, 2) by a magnitude response resp(f Hz) (applied over the whole clip)."""
    n = len(x)
    N = 1 << int(math.ceil(math.log2(n + SR)))
    f = np.fft.rfftfreq(N, 1 / SR)
    H = resp(f)
    out = np.empty_like(x)
    for c in range(2):
        out[:, c] = np.fft.irfft(np.fft.rfft(x[:, c], N) * H, N)[:n]
    return out


def hp_resp(fc, order=2):
    return lambda f: 1 / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** (2 * order))


def shelf_resp(fc, db):
    g = 10 ** (db / 20)
    # a first-order high shelf's magnitude
    return lambda f: np.sqrt((1 + g * g * (f / fc) ** 2) / (1 + (f / fc) ** 2))


def load_ir(path):
    ir = decode(path)
    o = onset(ir)
    ir = ir[o:]
    ir = np.vstack([np.zeros((int(0.012 * SR), 2)), ir])  # pre-delay
    ir = fft_filter(ir, hp_resp(150, 2))
    return ir


def convolve(x, ir):
    n = len(x) + len(ir) - 1
    N = 1 << int(math.ceil(math.log2(n)))
    out = np.empty((len(x), 2))
    for c in range(2):
        out[:, c] = np.fft.irfft(np.fft.rfft(x[:, c], N) * np.fft.rfft(ir[:, c], N), N)[: len(x)]
    return out


def room(dry, ir, wet_db):
    wet = convolve(dry, ir)
    e_d, e_w = np.sqrt((dry**2).mean()), np.sqrt((wet**2).mean())
    return dry + wet * (e_d / max(e_w, 1e-12)) * 10 ** (wet_db / 20)


def width(x, w):
    m = 0.5 * (x[:, 0] + x[:, 1])
    s = 0.5 * (x[:, 0] - x[:, 1]) * w
    return np.stack([m + s, m - s], 1)


def main():
    vsco, irp, logd, logv, outd = sys.argv[1:6]
    only = sys.argv[6:] or list(EXCERPTS)
    ir = load_ir(irp)
    banks = {}
    report = {}
    for ex in only:
        pid, base, (target_c, target_p) = EXCERPTS[ex]
        rng = np.random.default_rng(1729)
        d = json.load(open(os.path.join(logd, f"{pid}-{ex}.json")))
        first = d["first"]
        game_f32 = os.path.join(logd, f"{pid}-{ex}.f32")
        n_out = os.path.getsize(game_f32) // 8
        total_n = int(n_out / OUT_SR * SR) + SR
        # seats: (patch, pan) lines
        seats = {}
        for n in d["notes"]:
            seats.setdefault((n["patch"], round(n["pan"], 3)), []).append(n)
        for v in seats.values():
            v.sort(key=lambda n: n["at"])
        # the game's voices: which seats each sounds on, and its loudness alone
        voices = {}
        for p in sorted(glob.glob(os.path.join(logv, f"{pid}-{ex}-v*.json"))):
            vi = int(re.search(r"-v(\d+)\.json$", p).group(1))
            dv = json.load(open(p))
            vs = sorted(set((n["patch"], round(n["pan"], 3)) for n in dv["notes"]))
            voices[vi] = {"seats": vs, "lufs": lufs_f32(p[:-5] + ".f32", OUT_SR), "lvl": {s: float(np.median([n["level"] for n in dv["notes"] if (n["patch"], round(n["pan"], 3)) == s])) for s in vs}}
        stems, infos = {}, {}
        for s, notes in seats.items():
            stems[s], infos[s] = render_seat(notes, banks, vsco, base, rng, total_n, first)
        # each voice's stem to the game's loudness for that voice (its doubling seats by the game's level against the main seat)
        gains = {s: 1.0 for s in stems}
        vrep = {}
        for vi, vd in sorted(voices.items()):
            main_s = max(vd["seats"], key=lambda s: vd["lvl"][s])
            for s in vd["seats"]:
                gains[s] = vd["lvl"][s] / vd["lvl"][main_s]
            stem = sum(stems[s] * gains[s] for s in vd["seats"] if s in stems)
            mine = lufs(stem[: int(n_out / OUT_SR * SR)])
            k = 10 ** ((vd["lufs"] - mine) / 20)
            for s in vd["seats"]:
                gains[s] *= k
            vrep[vi] = {"seats": [f"{s[0]}@{s[1]}" for s in vd["seats"]], "game_lufs": round(vd["lufs"], 1)}
        dry = sum(stems[s] * gains[s] for s in stems)
        bass_dry = sum(stems[s] * gains[s] for s in stems if s[0] in BASS_PATCHES)
        n48 = int(n_out / OUT_SR * SR)
        fade = np.ones(n48)
        fade[-int(0.4 * SR):] = np.linspace(1, 0, int(0.4 * SR))
        # computer
        comp = room(dry, ir, WET_DB["computer"])[:n48] * fade[:, None]
        comp *= 10 ** ((target_c - lufs(comp)) / 20)
        # phone: the bass lines' upper partials lifted, high-passed, narrower
        phone_dry = dry - bass_dry + fft_filter(bass_dry, shelf_resp(700, 6)) if not isinstance(bass_dry, int) else dry
        ph = room(phone_dry, ir, WET_DB["phone"])
        ph = fft_filter(ph, hp_resp(120, 2))
        ph = width(ph, 0.6)[:n48] * fade[:, None]
        ph *= 10 ** ((target_p - lufs(ph)) / 20)
        for name, x in (("computer", comp), ("phone", ph)):
            pk = np.abs(x).max()
            if pk > 0.98:
                x *= 0.98 / pk
            path = os.path.join(outd, f"C-{ex}-{name}.f32")
            write_f32(path, x)
        res = {
            "secs": round(n_out / OUT_SR, 2),
            "lufs_computer": round(lufs_f32(os.path.join(outd, f"C-{ex}-computer.f32"), OUT_SR), 1),
            "lufs_phone": round(lufs_f32(os.path.join(outd, f"C-{ex}-phone.f32"), OUT_SR), 1),
            "target_lufs": [target_c, target_p],
            "game_render_lufs": round(lufs_f32(game_f32, OUT_SR), 1),
            "voices": vrep,
            "seats": {f"{s[0]}@{s[1]}": {"notes": len(seats[s]), **infos[s], "gain_db": round(20 * math.log10(max(gains[s], 1e-9)), 1)} for s in seats},
        }
        report[ex] = res
        print(ex, json.dumps(res), file=sys.stderr)
    for (instr, art), b in sorted(banks.items()):
        print(f"bank {instr}/{art}: {len(b.meta)} files, layers {b.layers}, octave offset {b.offset:+d}, notes {sorted(set(r['midi'] for r in b.meta))}", file=sys.stderr)
    json.dump(report, open(os.path.join(outd, "C-report.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
