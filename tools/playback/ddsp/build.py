"""build.py: D1376, DDSP STRINGS' recorded files for Fugue I/2 (recorded-band.ts `prepared` and `also`), adapted from popchoir/build.py.

  python3 -I tools/playback/ddsp/build.py <render dir (render_piece.py's v<n>-<step>.wav)> <clock.json> <out dir> [step ...]

Three lines (violin, viola, cello, MIDI-DDSP, 16 kHz, each starting 0.6 s before tick 0, its divisi already added), levelled alike, seated
(pans -0.12, 0, 0.12), in POP CHOIR's plate (public/recorded/ir/pop-plate.wav), the phone's mix high-passed at 120 Hz and the cello's upper
partials +6 dB from 700 Hz; "all", "v<n>" (the band without line n: also DDSP STRINGS + YOU's band) and "solo-v<n>" (the player's prepared line,
dry). The whole at the live STRING CONSORT's own level, so the live line of DDSP STRINGS + YOU sits in it. Same file layout as POP CHOIR's."""
import sys, os, json, subprocess, wave
import numpy as np

SR = 48000
PRE_S, LEAD_IN = 0.5, 0.6
END_RING_S = 3.5
PANS = [-0.12, 0.0, 0.12]
WET_DB = {"computer": 13.0, "phone": 15.0}
TARGET_LUFS = -25.7  # the game's own STRING CONSORT trio on Fugue I/2, phone model (render.cjs): a file is made at the live band's level as heard at the output (chip.recordedIn)
STEPS = ["slow", "default", "fast"]
VOX = "012"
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
            x = load(os.path.join(rdir, f"v{v}-{step}.wav"))[int(round((LEAD_IN - PRE_S) * SR)):]
            x = np.pad(x, (0, max(0, n - len(x))))[:n]
            # the end's ring faded (the last chord's tail kept, nothing after it)
            fade = int(0.8 * SR)
            x[-fade:] *= np.linspace(1, 0, fade)
            dry.append(x * (0.1 / voiced_rms(x)))
        mixes = {}
        for mix in ("computer", "phone"):
            src = dry if mix == "computer" else [biquad(biquad(x, "highpass", 120), "highshelf", 700, 6) if k == 2 else biquad(x, "highpass", 120) for k, x in enumerate(dry)]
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
            for who in ["all"] + [f"v{k}" for k in range(3)]:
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
