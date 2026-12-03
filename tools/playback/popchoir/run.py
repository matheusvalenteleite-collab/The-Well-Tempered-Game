"""run.py: D1364, POP CHOIR for one piece, start to finish (the batch tool; one piece at a time: a render takes about 7 GB at its peak).

  python3 -I tools/playback/popchoir/run.py <id> [step ...]        (a vite dev server on port 5300: npx vite --port 5300)

Environment: BANKS = the UFR pack's singers' folder (…/UFR-V1.0/UFR-V1.0; downloads, never committed: docs/BACKLOG.md says where),
WORK = a folder for the score and the renders (default: ./popchoir-work, kept out of the repository), OUT = where the files go
(default public/recorded/popchoir/<id>). Steps: score.cjs (the game's clock at each step, ornaments realised, chords split into divisi, the
edition's words); ds_any.py per line and step from the piece's first bar (a long piece in sections of at most MAX_S, cut where the
line rests, joined) (a divisi from its own first bar; the edition's words where the
line has them, else made-up pop syllables; A = 440 equal); build.py (the singers' tracks, format E); check.py (every line's notes at
their written pitches). A render already made is kept (delete it to sing it again). Exit 1 if the check fails: the piece is left out.

The cast (D1342, D1363): soprano Saiun (reiru_core), alto Mimosa (mimosa_core), tenor Luther (luther_core), bass Tiger (tiger_royal);
a fifth line Tiger's second colour (tiger_mystic); three lines S A B, two S B.
"""
import sys, os, json, subprocess, time, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
DS = os.path.join(ROOT, "tools/research/singers/ds_any.py")
STEPS = ["slow", "default", "fast"]
SINGERS = {
    "S": ("Millefeuille_Saiun", "reiru_core"),
    "A": ("Millefeuille_Mimosa", "mimosa_core"),
    "T": ("Millefeuille_Luther", "luther_core"),
    "B": ("TGM_TIGER", "tiger_royal"),
    "C": ("TGM_TIGER", "tiger_mystic"),
}
CAST = {1: "S", 2: "SB", 3: "SAB", 4: "SATB", 5: "SATBC"}
# The longest stretch sung at once (s): about 3 minutes rendered within the machine's memory, 8 did not.
MAX_S = 170


def sh(cmd, **kw):
    print("+", " ".join(cmd)[:300], flush=True)
    subprocess.run(cmd, check=True, **kw)


def sec_at(d, tick):
    SA, Q = d["secAt"], d["tpq"] // 4
    i = min(int(tick // Q), len(SA) - 2)
    return SA[i] + (SA[i + 1] - SA[i]) * (tick - i * Q) / Q


def sections(d, k, b0, b1):
    """Bar ranges of at most MAX_S each (a whole fugue at once took 14 GB): each cut at a barline where line k rests (no note of it
    sounding across or starting on the barline; else, failing that, a barline where a note starts, untied)."""
    bars = sorted((b for b in d["bars"] if b0 <= b["n"] <= b1), key=lambda b: b["on"])
    notes = d["voices"][k]["notes"]
    end = sec_at(d, d["length"])
    if end - sec_at(d, bars[0]["on"]) <= MAX_S:
        return [(b0, b1)]

    def rest_at(on):
        return not any(n[0] < on < n[0] + n[1] or n[0] == on for n in notes)

    def clean_at(on):
        return not any(n[0] < on < n[0] + n[1] for n in notes)

    out, start = [], bars[0]
    while sec_at(d, d["length"]) - sec_at(d, start["on"]) > MAX_S:
        cand = [b for b in bars if start["on"] < b["on"] and sec_at(d, b["on"]) - sec_at(d, start["on"]) <= MAX_S]
        # (in the window's second half, so no section is a sliver: a rest first, else an untied barline, else the last barline)
        late = [b for b in cand if sec_at(d, b["on"]) - sec_at(d, start["on"]) >= MAX_S / 2] or cand
        cut = next((b for b in reversed(late) if rest_at(b["on"])), None) or next((b for b in reversed(late) if clean_at(b["on"])), None) or late[-1]
        out.append((start["n"], cut["n"] - 1))
        start = cut
    out.append((start["n"], b1))
    return out


def render(score, bank, k, b0, b1, out, opts):
    if os.path.exists(out) and os.path.getsize(out) > 1000:
        return
    d = json.load(open(score))
    parts = sections(d, k, b0, b1)
    if len(parts) == 1:
        tmp = out + ".part.wav"
        sh(["python3", "-I", DS, score, bank, str(k), str(b0), str(b1), tmp, *opts])
        os.replace(tmp, out)
        return
    # In sections, joined on the whole render's timeline (it starts LEAD_IN before bar b0, as one render would).
    on = {b["n"]: b["on"] for b in d["bars"]}
    t0 = sec_at(d, on[b0])
    acc = None
    ends = sorted(on.values())
    for i, (a, z) in enumerate(parts):
        # (A section where the line is silent throughout: nothing to sing.)
        hi = next((t for t in ends if t > on[z]), d["length"])
        if not any(on[a] <= n[0] < hi for n in d["voices"][k]["notes"]):
            continue
        po = f"{out}.sec{i}.wav"
        if not (os.path.exists(po) and os.path.getsize(po) > 1000):
            sh(["python3", "-I", DS, score, bank, str(k), str(a), str(z), po + ".part.wav", *opts])
            os.replace(po + ".part.wav", po)
        with wave.open(po) as w:
            sr = w.getframerate()
            x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64)
        at = int(round((sec_at(d, on[a]) - t0) * sr))
        if acc is None:
            acc = np.zeros(0)
        if len(acc) < at + len(x):
            acc = np.pad(acc, (0, at + len(x) - len(acc)))
        acc[at:at + len(x)] += x
    print(f"  line {k}: {len(parts)} sections {parts}", flush=True)
    with wave.open(out + ".part.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes(np.clip(acc, -32767, 32767).astype(np.int16).tobytes())
    os.replace(out + ".part.wav", out)


def main(pid, steps):
    banks = os.environ.get("BANKS")
    if not banks or not os.path.isdir(banks):
        sys.exit("BANKS: the UFR pack's singers' folder")
    work = os.path.join(os.environ.get("WORK", os.path.join(os.getcwd(), "popchoir-work")), pid)
    sdir, rdir = os.path.join(work, "score"), os.path.join(work, "render")
    out = os.environ.get("OUT", os.path.join(ROOT, "public/recorded/popchoir", pid))
    os.makedirs(rdir, exist_ok=True)
    t = time.time()
    if not all(os.path.exists(os.path.join(sdir, f"{pid}-{s}.json")) for s in steps):
        sh(["node", os.path.join(HERE, "score.cjs"), pid, sdir, *steps])
    for step in steps:
        sp = os.path.join(sdir, f"{pid}-{step}.json")
        d = json.load(open(sp))
        nl = len(d["voices"])
        if nl not in CAST:
            sys.exit(f"{pid}: {nl} lines (POP CHOIR sings 2 to 5)")
        bars = [b["n"] for b in d["bars"]]
        b0, b1 = min(bars), max(bars)
        for k, who in enumerate(CAST[nl]):
            folder, spk = SINGERS[who]
            bank = os.path.join(banks, folder)
            syl = "words" if d["voices"][k].get("lyrics") else "pop"
            opts = [f"spk={spk}", f"syl={syl}", "temper=equal", "a=440"]
            render(sp, bank, k, b0, b1, os.path.join(rdir, f"{k}-{step}.wav"), opts)
            dp = os.path.join(sdir, f"{pid}-{step}-div{k}.json")
            if os.path.exists(dp):
                dj = json.load(open(dp))
                first = min(n[0] for n in dj["voices"][k]["notes"])
                bd = max((b for b in dj["bars"] if b["on"] <= first), key=lambda b: b["on"])["n"]
                render(dp, bank, k, bd, b1, os.path.join(rdir, f"{k}d-{step}.wav"), opts)
        print(f"{pid} {step} rendered, {time.time() - t:.0f} s", flush=True)
    sh(["python3", "-I", os.path.join(HERE, "build.py"), rdir, sdir, pid, out, *steps])
    r = subprocess.run(["python3", "-I", os.path.join(HERE, "check.py"), sdir, pid, out, *steps])
    print(f"{pid} done in {time.time() - t:.0f} s: {'PASS' if r.returncode == 0 else 'FAIL'}", flush=True)
    return r.returncode


if __name__ == "__main__":
    sys.exit(main(sys.argv[1], sys.argv[2:] or STEPS))
