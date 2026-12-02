"""build.py: D1376, DDSP STRINGS' files for Fugue I/2: a copy of popchoir/build.py (format E) with TARGET_LUFS at STRING CONSORT's level; the lines are
MIDI-DDSP's (tools/research/ai-instruments/render_piece.py: <k>-<step>.wav copied from v<k>-<step>.wav, the divisi already added, 16 kHz).
Original docstring: POP CHOIR's files for any piece (recorded-band.ts `prepared`, prepared-line.ts).

  python3 -I tools/playback/popchoir/build.py <render dir> <score dir> <id> <out dir> [step ...]
  python3 -I tools/playback/popchoir/build.py --register
  python3 -I tools/playback/popchoir/build.py --convert <dir of D1360's <step>-solo-v<n>.mp3> <out dir> <lines> [step ...]

<render dir>: each line's render of the whole piece at each step (tools/research/singers/ds_any.py from bar 1, on the game's own clock
at that step, A = 440 equal): <k>-<step>.wav for line k, each starting LEAD_IN (0.6 s) before tick 0; a line's chords' other notes
(score.cjs's divisi) as <k>d-<step>.wav, rendered from the bar of their first note. <score dir>: score.cjs's <id>-<step>.json and
<id>-<step>-div<k>.json (the clock, the bars).

For each step: every line levelled alike (its voiced RMS), the divisi added at the line's level. The whole is set to TARGET_LUFS as the
game will mix it on a computer (each line in its seat, POP_PANS, Web Audio's equal-power panner; POP CHOIR's plate public/recorded/ir/
pop-plate.wav under it by WET_DB, the formula prepared-line.ts and recorded-band.ts use), peaks under -1 dBFS in the computer's and the
phone's mix (high-passed at 120 Hz, the lowest line +6 dB from 700 Hz). Written (D1363, format E): each line alone, dry, at that level,
PRE_S (0.5 s) before tick 0, to the piece's end and END_RING_S after, as <step>-solo-v<k>.ogg (Opus 16 kbps, mono, 24 kHz); the game
mixes the band from them. index.json: each step's length (`len`, the decoded track's, s), the lines, the level, each file's size.
--register: writes src/bench/game/pop-choir-pieces.ts (each piece in offered.txt, the owner's heard, built at all three steps).
--convert: D1360's Fugue I/1 files (each line alone, already at that level) re-encoded in format E.
"""
import sys, os, json, subprocess, wave
import numpy as np
from scipy.signal import lfilter

SR, SR_OUT = 48000, 24000
PRE_S, LEAD_IN = 0.5, 0.6
END_RING_S = 3.5
POP_PANS = {2: [-0.1, 0.1], 3: [-0.15, 0, 0.15], 4: [-0.18, -0.06, 0.06, 0.18], 5: [-0.2, -0.08, 0.04, 0.16, 0.06]}
WET_DB = {"computer": 13.0, "phone": 15.0}
TARGET_LUFS = -25.7  # D1376: the live STRING CONSORT trio on Fugue I/2 as the game renders it (render.cjs, phone model): DDSP STRINGS + YOU's live line sits in the band
STEPS = ["slow", "default", "fast"]
OPUS = ["-c:a", "libopus", "-b:a", "16k", "-application", "audio"]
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


def biquad(x, kind, f0, gain_db=0.0):
    """Web Audio's BiquadFilterNode (its spec's formulas): highpass (Q 1 dB, the default) and highshelf."""
    w0 = 2 * np.pi * f0 / SR
    cw, sw = np.cos(w0), np.sin(w0)
    if kind == "highpass":
        al = sw / (2 * 10 ** (1 / 20))
        b = [(1 + cw) / 2, -(1 + cw), (1 + cw) / 2]
        a = [1 + al, -2 * cw, 1 - al]
    else:
        A = 10 ** (gain_db / 40)
        al = sw / 2 * np.sqrt(2)
        b = [A * ((A + 1) + (A - 1) * cw + 2 * np.sqrt(A) * al), -2 * A * ((A - 1) + (A + 1) * cw), A * ((A + 1) + (A - 1) * cw - 2 * np.sqrt(A) * al)]
        a = [(A + 1) - (A - 1) * cw + 2 * np.sqrt(A) * al, 2 * ((A - 1) - (A + 1) * cw), (A + 1) - (A - 1) * cw - 2 * np.sqrt(A) * al]
    return lfilter(np.array(b) / a[0], np.array(a) / a[0], x)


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


def mixes(dry, ir):
    """The band as the game mixes it, computer and phone (lists of each line's stereo part)."""
    e_ir = float((ir[:, 0] ** 2).sum())
    pans = POP_PANS[len(dry)]
    out = {}
    for mix in ("computer", "phone"):
        src = dry if mix == "computer" else [biquad(biquad(x, "highpass", 120), "highshelf", 700, 6) if k == len(dry) - 1 else biquad(x, "highpass", 120) for k, x in enumerate(dry)]
        wet_g = 10 ** (-WET_DB[mix] / 20) / np.sqrt(e_ir)
        wet = sum(src)
        parts = []
        for k, x in enumerate(src):
            p = (pans[k] + 1) / 2
            parts.append(np.stack([x * np.cos(p * np.pi / 2), x * np.sin(p * np.pi / 2)], 1))
        parts.append(wet_g * np.stack([conv(wet, ir[:, 0]), conv(wet, ir[:, 1])], 1))
        out[mix] = parts
    return out


def write_stems(lines, step, outd, info):
    """Each line (48 kHz, at its final level) as <step>-solo-v<k>.ogg; info's `len` from the decoded track (the game's `seconds`)."""
    info["lines"] = len(lines)
    info["files"] = {}
    lens = []
    for k, x in enumerate(lines):
        name = f"{step}-solo-v{k}.ogg"
        path = os.path.join(outd, name)
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-ar", str(SR_OUT), *OPUS, path], input=x.astype(np.float32).tobytes(), check=True)
        d = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR_OUT), "-"], capture_output=True, check=True).stdout
        lens.append(len(d) // 4 / SR_OUT)
        info["files"][f"solo-v{k}"] = {"peak_db": round(20 * np.log10(np.abs(x).max() + 1e-12), 1), "kb": os.path.getsize(path) // 1024}
    info["len"] = max(lens)
    return info


def save_index(outd, step, info):
    idxp = os.path.join(outd, "index.json")
    index = json.load(open(idxp)) if os.path.exists(idxp) else {}
    index[step] = info
    json.dump(index, open(idxp, "w"), indent=1)


def bar_of(d, tick):
    """The bar (its number) a tick falls in."""
    return max((b for b in d["bars"] if b["on"] <= tick), key=lambda b: b["on"])


def sec_at(d, tick):
    SA, Q = d["secAt"], d["tpq"] // 4
    i = min(int(tick // Q), len(SA) - 2)
    return SA[i] + (SA[i + 1] - SA[i]) * (tick - i * Q) / Q


def main(rdir, sdir, pid, outd, steps):
    ir = load_ir()
    os.makedirs(outd, exist_ok=True)
    for step in steps:
        d = json.load(open(os.path.join(sdir, f"{pid}-{step}.json")))
        nl = len(d["voices"])
        secs = d["secAt"][-1]
        n = int(round((PRE_S + secs + END_RING_S) * SR))
        dry = []
        first = min(b["on"] for b in d["bars"])

        def place(xr, on):
            """A render made from the bar at tick `on` (it starts LEAD_IN before it) on the track's timeline (PRE_S before tick 0)."""
            at = int(round((sec_at(d, on) - LEAD_IN + PRE_S) * SR))
            y = np.zeros(n)
            xr = xr[max(0, -at):][: n - max(0, at)]
            y[max(0, at):max(0, at) + len(xr)] = xr
            return y

        for k in range(nl):
            x = place(load(os.path.join(rdir, f"{k}-{step}.wav")), first)
            # A chord within the line: its other notes sung by the same singer as a divisi, at the line's own level (D1360).
            dp = os.path.join(rdir, f"{k}d-{step}.wav")
            if os.path.exists(dp):
                dj = json.load(open(os.path.join(sdir, f"{pid}-{step}-div{k}.json")))
                b0 = bar_of(dj, min(m[0] for m in dj["voices"][k]["notes"]))
                xd = place(load(dp), b0["on"])
                x += xd * (voiced_rms(x) / voiced_rms(xd))
            fade = int(0.8 * SR)
            x[-fade:] *= np.linspace(1, 0, fade)
            dry.append(x * (0.1 / voiced_rms(x)))
        m = mixes(dry, ir)
        g = 10 ** ((TARGET_LUFS - lufs(sum(m["computer"]))) / 20)
        peak = max(np.abs(sum(p)).max() for p in m.values()) * g
        if peak > 10 ** (-1 / 20):
            g *= 10 ** (-1 / 20) / peak
        info = write_stems([x * g for x in dry], step, outd, {"secs": round(secs, 3), "gain_db": round(20 * np.log10(g), 2)})
        save_index(outd, step, info)
        print(step, info["len"], info["gain_db"], info["files"])


def convert(src, outd, nl, steps):
    os.makedirs(outd, exist_ok=True)
    for step in steps:
        lines = [load(os.path.join(src, f"{step}-solo-v{k}.mp3")) for k in range(nl)]
        info = write_stems(lines, step, outd, {})
        save_index(outd, step, info)
        print(step, info["len"], info["files"])


def register():
    rec = os.path.join(ROOT, "public/recorded")
    rows = []
    offered = [l.strip() for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "offered.txt")) if l.strip() and not l.startswith("#")]
    for pid in sorted(offered):
        p = os.path.join(rec, pid, "index.json")
        if not os.path.exists(p):
            continue
        ix = json.load(open(p))
        if not all(s in ix and "lines" in ix[s] for s in STEPS):
            continue
        secs = ", ".join(f"{s}: {ix[s]['len']!r}" for s in STEPS)
        rows.append(f'  "{pid}": {{ lines: {ix["slow"]["lines"]}, seconds: {{ {secs} }} }},')
    ts = (
        "/** D1364: generated by tools/playback/popchoir/build.py --register: every POP CHOIR piece built (public/recorded/<id>/index.json):\n"
        " * its lines, each step's track length (s). */\n"
        "export const POP_CHOIR_INDEX: Readonly<Record<string, { lines: number; seconds: { slow: number; default: number; fast: number } }>> = {\n"
        + "\n".join(rows) + "\n};\n"
    )
    open(os.path.join(ROOT, "src/bench/game/pop-choir-pieces.ts"), "w").write(ts)
    print(len(rows), "pieces")


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[0] == "--register":
        register()
    elif a[0] == "--convert":
        convert(a[1], a[2], int(a[3]), a[4:] or STEPS)
    else:
        main(a[0], a[1], a[2], a[3], a[4:] or STEPS)
