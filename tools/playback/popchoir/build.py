"""build.py: D1347, POP CHOIR's recorded files for Fugue I/1 (recorded-band.ts `prepared`, prepared-line.ts).

  python3 -I tools/playback/popchoir/build.py <render dir> <clock.json> <out dir> [step ...]

<render dir>: the four singers' renders of the whole fugue at each step (tools/research/singers/ds_any.py, bars 1-27, `syl=pop`,
A = 440 equal, on the game's own clock at that step; the soprano with its three printed ornaments realised as the game realises them,
sung on one vowel): <s|a|t|b>-<slow|default|fast>.wav, 44.1 kHz mono, each starting 0.6 s before tick 0. <clock.json>: the game's
clock at each step (seconds at every sixteenth, the final ritard included).

For each step: every line levelled alike (its voiced RMS), seated as SOLO VOICES' row (pans -0.18, -0.06, 0.06, 0.18, Web Audio's
equal-power panner), in POP CHOIR's room (public/recorded/ir/pop-plate.wav, made here; the wet under the dry by WET_DB, energy: the
same formula prepared-line.ts uses live); the phone's mix high-passed at 120 Hz and the bass line's upper partials +6 dB from 700 Hz
(Web Audio's own biquads, so the player's live slices match). Written at 48 kHz, PRE_S (0.5 s) before tick 0, to the piece's end and
END_RING_S after: "all" (LISTEN), "v<n>" (the band without line n) in each mix (MP3 stereo), and "solo-v<n>" (line n alone, dry,
levelled, MP3 mono: the player's prepared line); index.json their lengths and loudness. The whole at -16.5 LUFS (computer, "all"),
peaks under -1 dBFS.
"""
import sys, os, json, subprocess, wave
import numpy as np

SR = 48000
PRE_S, LEAD_IN = 0.5, 0.6
END_RING_S = 3.5
PANS = [-0.18, -0.06, 0.06, 0.18]
WET_DB = {"computer": 13.0, "phone": 15.0}
TARGET_LUFS = -16.5
STEPS = ["slow", "default", "fast"]
VOX = "satb"
DIV_FROM = 26  # the divisi renders start at bar 26 (secAt: 16 sixteenths a 4/4 bar)
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
IR = os.path.join(ROOT, "public/recorded/ir/pop-plate.wav")


def load(path):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f64le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float64).copy()


def load_ir():
    w = wave.open(IR)
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2) / 32768.0
    assert w.getframerate() == SR
    return x


def biquad(x, kind, f0, gain_db=0.0, q_db=1.0):
    """Web Audio's BiquadFilterNode (its spec's formulas): highpass (Q in dB) and highshelf (slope 1)."""
    w0 = 2 * np.pi * f0 / SR
    cw, sw = np.cos(w0), np.sin(w0)
    if kind == "highpass":
        q = 10 ** (q_db / 20)
        al = sw / (2 * q)
        b = [(1 + cw) / 2, -(1 + cw), (1 + cw) / 2]
        a = [1 + al, -2 * cw, 1 - al]
    else:
        A = 10 ** (gain_db / 40)
        al = sw / 2 * np.sqrt((A + 1 / A) * (1 / 1 - 1) + 2)
        b = [A * ((A + 1) + (A - 1) * cw + 2 * np.sqrt(A) * al), -2 * A * ((A - 1) + (A + 1) * cw), A * ((A + 1) + (A - 1) * cw - 2 * np.sqrt(A) * al)]
        a = [(A + 1) - (A - 1) * cw + 2 * np.sqrt(A) * al, 2 * ((A - 1) - (A + 1) * cw), (A + 1) - (A - 1) * cw - 2 * np.sqrt(A) * al]
    b = np.array(b) / a[0]
    a = np.array(a) / a[0]
    # direct form, in blocks (pure numpy: no scipy here)
    y = np.zeros_like(x)
    x1 = x2 = y1 = y2 = 0.0
    xs = x.tolist()
    out = y
    b0, b1, b2, a1, a2 = b[0], b[1], b[2], a[1], a[2]
    for i, xi in enumerate(xs):
        yi = b0 * xi + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        x2, x1, y2, y1 = x1, xi, y1, yi
        out[i] = yi
    return out


def conv(x, h):
    n = len(x) + len(h) - 1
    m = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(h, m), m)[: len(x)]


def voiced_rms(x):
    fr = x[: len(x) // 2400 * 2400].reshape(-1, 2400)
    r = np.sqrt((fr ** 2).mean(1))
    act = r[r > r.max() * 0.1]
    return float(np.sqrt((act ** 2).mean()))


def lufs(stereo):
    p = subprocess.run(["ffmpeg", "-v", "info", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "ebur128", "-f", "null", "-"], input=stereo.astype(np.float32).tobytes(), capture_output=True)
    txt = p.stderr.decode()
    i = txt.rfind("I:")
    return float(txt[i + 2:].split("LUFS")[0])


def encode(x, path, ch, rate):
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", str(ch), "-i", "-", "-c:a", "libmp3lame", "-b:a", rate, path], input=x.astype(np.float32).tobytes(), check=True)


def main(rdir, clockp, outd, steps):
    clock = json.load(open(clockp))
    ir = load_ir()
    e_ir = float((ir[:, 0] ** 2).sum())
    os.makedirs(outd, exist_ok=True)
    idxp = os.path.join(outd, "index.json")
    index = json.load(open(idxp)) if os.path.exists(idxp) else {}
    for step in steps:
        secs = clock[step]["secAt"][-1]
        n = int(round((PRE_S + secs + END_RING_S) * SR))
        dry = []
        for v in VOX:
            x = load(os.path.join(rdir, f"{v}-{step}.wav"))[int(round((LEAD_IN - PRE_S) * SR)):]
            x = np.pad(x, (0, max(0, n - len(x))))[:n]
            # A chord within the line (the alto's last: G5 with E5): its other note sung by the same singer as a divisi
            # (<v>d-<step>.wav, bars DIV_FROM on), at the line's own level: a singer sings one note, the chord keeps its third.
            dp = os.path.join(rdir, f"{v}d-{step}.wav")
            if os.path.exists(dp):
                xd = load(dp)
                at = int(round((clock[step]["secAt"][(DIV_FROM - 1) * 16] - LEAD_IN + PRE_S) * SR))
                xd = xd[max(0, -at):][: n - max(0, at)]
                xd *= voiced_rms(x) / voiced_rms(xd)
                x[max(0, at):max(0, at) + len(xd)] += xd
            # the end's ring faded (the last chord's tail kept, nothing after it)
            fade = int(0.8 * SR)
            x[-fade:] *= np.linspace(1, 0, fade)
            dry.append(x * (0.1 / voiced_rms(x)))
        mixes = {}
        for mix in ("computer", "phone"):
            src = dry if mix == "computer" else [biquad(biquad(x, "highpass", 120), "highshelf", 700, 6) if k == 3 else biquad(x, "highpass", 120) for k, x in enumerate(dry)]
            wet_g = 10 ** (-WET_DB[mix] / 20) / np.sqrt(e_ir)
            parts = []
            for k, x in enumerate(src):
                p = (PANS[k] + 1) / 2
                st = np.stack([x * np.cos(p * np.pi / 2), x * np.sin(p * np.pi / 2)], 1)
                st += wet_g * np.stack([conv(x, ir[:, 0]), conv(x, ir[:, 1])], 1)
                parts.append(st)
            mixes[mix] = parts
        allc = sum(mixes["computer"])
        g = 10 ** ((TARGET_LUFS - lufs(allc)) / 20)
        peak = max(np.abs(sum(m)).max() for m in mixes.values()) * g
        if peak > 10 ** (-1 / 20):
            g *= 10 ** (-1 / 20) / peak
        info = {"secs": round(secs, 3), "len": n / SR, "gain_db": round(20 * np.log10(g), 2), "files": {}}
        for mix, parts in mixes.items():
            for who in ["all"] + [f"v{k}" for k in range(4)]:
                x = sum(p for k, p in enumerate(parts) if who == "all" or k != int(who[1:])) * g
                name = f"{step}-{who}-{mix}.mp3"
                encode(x, os.path.join(outd, name), 2, "112k")
                info["files"][f"{who}-{mix}"] = {"lufs": round(lufs(x), 1), "peak_db": round(20 * np.log10(np.abs(x).max()), 1), "kb": os.path.getsize(os.path.join(outd, name)) // 1024}
        for k, x in enumerate(dry):
            name = f"{step}-solo-v{k}.mp3"
            encode(x * g, os.path.join(outd, name), 1, "96k")
            info["files"][f"solo-v{k}"] = {"peak_db": round(20 * np.log10(np.abs(x * g).max()), 1), "kb": os.path.getsize(os.path.join(outd, name)) // 1024}
        index[step] = info
        json.dump(index, open(idxp, "w"), indent=1)
        print(step, info["len"], info["gain_db"], {k: v.get("lufs") for k, v in info["files"].items() if "computer" in k})


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:] or STEPS)
