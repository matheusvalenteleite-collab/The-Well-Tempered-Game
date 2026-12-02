"""recorded_band.py: D1318-D1319, the recorded Gloria's band (the pilot of D1312), made in advance from the game's own notes.

Two stages.

  stems: python3 -I tools/playback/capella/recorded_band.py stems <VSCO-2-CE dir> <log dir> <per-voice log dir> <stem dir> [step ...]
    Each orchestral seat (one line on one instrument: the game's patch and pan) rendered dry from the notes the game sends at that tempo
    step (render.cjs NOTES=1 STEP=<step>, the singers muted: <log dir>/<piece>-<step>.json), by offline_render.render_seat with
    D1318's joined articulation, at 48 kHz stereo, float32 (<stem dir>/<step>/<patch>@<pan>.f32); every file starts PRE_S (0.5 s) before tick 0. The seats' levels
    (<stem dir>/gains.json) from the per-voice renders at NORMAL (<per-voice log dir>/<piece>-default-v<voice>.json/.f32: each voice
    alone, as the game sounds it): each voice's stem to the game's loudness for it, its doubling seats by the game's own level against
    it, the same gains at every step.

  mix: python3 -I tools/playback/capella/recorded_band.py mix <IR wav> <stem dir> <singers dir | -> <log dir> <out dir> [step ...]
    For each step, the whole band ("all": LISTEN) and the band without each playable voice ("v<n>": the player's line live), summed
    from the seats and the singers' stems (CAPELLA 2's, D1313: <singers dir>/gloria-<step>-v<9..13>.flac, dry, 48 kHz stereo, PRE_S before tick 0),
    in one recorded church (Voxengo's St Nicolaes, as page C: offline_render.room, the wet under the dry by 14 dB on a computer, 16 on a
    phone), in the computer's mix and the phone's (high-passed at 120 Hz, the bass lines' upper partials +6 dB from 700 Hz, narrower:
    as page C), at the live band's loudness as heard at the output (the orchestra's sum matched to the game's own render of it, the
    singers as CAPELLA 2 rendered them); written as MP3 (<out dir>/<step>-<who>-<mix>.mp3) and the lengths (<out dir>/index.json).
    A doubling seat (the flute on Oboe I's line, the bassoon on the continuo's) stays in every file: the game's band plays them whoever
    plays the line they double (doublings.ts).
"""
import sys, os, re, json, glob, math, subprocess, hashlib

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import offline_render as R

SR = R.SR
PIECE = "bwv232-04"
BASE = 0.78  # the Gloria's dynamic baseline (page C's)
PLAYABLE = [0, 1, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]
SINGERS = [9, 10, 11, 12, 13]
TAIL_S = 3.5
PRE_S = 0.5  # every file starts this long before tick 0 (the singers' breaths and consonants before the beat, the strings' attacks)
STEPS = ["slow", "default", "fast"]
BITRATE = os.environ.get("BITRATE", "112k")


def seat_key(n):
    return (n["patch"], round(n["pan"], 3))


def seat_name(s):
    return f"{s[0]}@{s[1]}"


def read_f32(path, sr_in=None, ch=2):
    if sr_in and sr_in != SR:
        r = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(sr_in), "-ac", str(ch), "-i", path, "-f", "f32le", "-ar", str(SR), "-ac", "2", "-"], capture_output=True, check=True)
        return np.frombuffer(r.stdout, np.float32).reshape(-1, 2)
    return np.fromfile(path, np.float32).reshape(-1, 2)


def stems(vsco, logd, logv, stemd, steps):
    banks = {}
    os.makedirs(stemd, exist_ok=True)
    for step in steps:
        d = json.load(open(os.path.join(logd, f"{PIECE}-{step}.json")))
        first, secs = d["t0"] - PRE_S, d["secs"]
        total_n = int((PRE_S + secs + TAIL_S) * SR)
        seats = {}
        for n in d["notes"]:
            seats.setdefault(seat_key(n), []).append(n)
        os.makedirs(os.path.join(stemd, step), exist_ok=True)
        info = {}
        for s, notes in sorted(seats.items()):
            notes.sort(key=lambda n: n["at"])
            # each seat its own variation, the same at every step (the seed from the seat)
            rng = np.random.default_rng(int(hashlib.md5(seat_name(s).encode()).hexdigest()[:8], 16))
            x, inf = R.render_seat(notes, banks, vsco, BASE, rng, total_n, first, joined=True)
            x.astype(np.float32).tofile(os.path.join(stemd, step, seat_name(s) + ".f32"))
            info[seat_name(s)] = {"notes": len(notes), **inf}
        json.dump({"secs": secs, "bpm": d["bpm"], "seats": info}, open(os.path.join(stemd, step, "info.json"), "w"), indent=1)
        print(step, "stems", len(seats), round(secs, 1), "s", file=sys.stderr)
    # the gains, from NORMAL's stems and the per-voice renders
    if "default" in steps:
        gains, owner, rep = {}, {}, {}
        for p in sorted(glob.glob(os.path.join(logv, f"{PIECE}-default-v*.json"))):
            vi = int(re.search(r"-v(\d+)\.json$", p).group(1))
            dv = json.load(open(p))
            vs = sorted(set(seat_key(n) for n in dv["notes"]))
            lvl = {s: float(np.median([n["level"] for n in dv["notes"] if seat_key(n) == s])) for s in vs}
            main_s = max(vs, key=lambda s: lvl[s])  # a doubling seat sounds at half its line's level (bandVoices gain 0.501)
            g = {s: lvl[s] / lvl[main_s] for s in vs}
            stem = sum(read_f32(os.path.join(stemd, "default", seat_name(s) + ".f32")).astype(np.float64) * g[s] for s in vs)
            game = R.lufs_f32(p[:-5] + ".f32", R.OUT_SR)
            mine = R.lufs(stem)
            k = 10 ** ((game - mine) / 20)
            for s in vs:
                gains[seat_name(s)] = g[s] * k
            owner[str(vi)] = seat_name(main_s)
            rep[str(vi)] = {"seats": [seat_name(s) for s in vs], "game_lufs": round(game, 1), "stem_lufs_before": round(mine, 1)}
        json.dump({"gains": gains, "owner": owner, "voices": rep}, open(os.path.join(stemd, "gains.json"), "w"), indent=1)
        print("gains", json.dumps(rep), file=sys.stderr)


def encode(x, path):
    tmp = path + ".f32"
    x.astype(np.float32).tofile(tmp)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", tmp, "-c:a", "libmp3lame", "-b:a", BITRATE, path], check=True)
    os.remove(tmp)


def mix(irp, stemd, singd, logd, outd, steps):
    ir = R.load_ir(irp)
    G = json.load(open(os.path.join(stemd, "gains.json")))
    gains, owner = G["gains"], G["owner"]
    os.makedirs(outd, exist_ok=True)
    index = json.load(open(os.path.join(outd, "index.json"))) if os.path.exists(os.path.join(outd, "index.json")) else {}
    for step in steps:
        info = json.load(open(os.path.join(stemd, step, "info.json")))
        secs = info["secs"]
        n = int((PRE_S + secs + TAIL_S) * SR)
        orch = {}
        for nm in info["seats"]:
            x = read_f32(os.path.join(stemd, step, nm + ".f32")).astype(np.float64)[:n]
            orch[nm] = x * gains.get(nm, 1.0)
        # the orchestra's sum at the game's own loudness for it (its render, the singers muted)
        osum = sum(orch.values())
        game = R.lufs_f32(os.path.join(logd, f"{PIECE}-{step}.f32"), R.OUT_SR)
        cal = 10 ** ((game - R.lufs(osum[: int((PRE_S + secs) * SR)])) / 20)
        for k in orch:
            orch[k] *= cal
        sing = {}
        if singd != "-":
            for v in SINGERS:
                p = os.path.join(singd, f"gloria-{step}-v{v}.flac")
                if os.path.exists(p):
                    j = json.load(open(p[:-5] + ".json"))
                    assert j.get("sr", SR) == SR and j.get("preroll", PRE_S) <= PRE_S + 1e-6, (p, j.get("preroll"), j.get("sr"))
                    # a shorter pre-roll (FAST's count-in is shorter than PRE_S) padded to PRE_S
                    lead = int(round((PRE_S - j.get("preroll", PRE_S)) * SR))
                    x = np.vstack([np.zeros((lead, 2)), R.decode(p)])[:n]
                    sing[v] = np.pad(x, ((0, n - len(x)), (0, 0)))
        bass = {nm for nm in orch if nm.split("@")[0] in R.BASS_PATCHES}
        rep = {"secs": round(secs, 3), "len": n / SR, "cal_db": round(20 * math.log10(cal), 2), "singers": sorted(sing), "files": {}}
        wet_scale = {}
        for who in ["all"] + [f"v{v}" for v in PLAYABLE]:
            vi = None if who == "all" else int(who[1:])
            skip = owner.get(str(vi)) if vi is not None else None
            parts = {k: x for k, x in orch.items() if k != skip}
            dry = sum(parts.values()) + sum(x for v, x in sing.items() if v != vi)
            bdry = sum((x for k, x in parts.items() if k in bass), np.zeros((n, 2)))
            fade = np.ones(n)
            fade[-int(1.0 * SR):] = np.linspace(1, 0, int(1.0 * SR))
            for name in ("computer", "phone"):
                src = dry if name == "computer" else dry - bdry + R.fft_filter(bdry, R.shelf_resp(700, 6))
                wet = R.convolve(src, ir)
                if name not in wet_scale:  # the room's level set once (by the whole band), the same in every file
                    wet_scale[name] = np.sqrt((src**2).mean()) / max(np.sqrt((wet**2).mean()), 1e-12) * 10 ** (R.WET_DB[name] / 20)
                y = src + wet * wet_scale[name]
                if name == "phone":
                    y = R.width(R.fft_filter(y, R.hp_resp(120, 2)), 0.6)
                y = y * fade[:, None]
                pk = float(np.abs(y).max())
                if pk > 0.98:
                    y *= 0.98 / pk
                path = os.path.join(outd, f"{step}-{who}-{name}.mp3")
                encode(y, path)
                rep["files"][f"{who}-{name}"] = {"lufs": round(R.lufs(y), 1), "peak_db": round(20 * math.log10(max(pk, 1e-9)), 1), "kb": os.path.getsize(path) // 1024}
        index[step] = rep
        print(step, json.dumps(rep)[:600], file=sys.stderr)
        json.dump(index, open(os.path.join(outd, "index.json"), "w"), indent=1)


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "stems":
        vsco, logd, logv, stemd = sys.argv[2:6]
        stems(vsco, logd, logv, stemd, sys.argv[6:] or STEPS)
    elif cmd == "mix":
        irp, stemd, singd, logd, outd = sys.argv[2:7]
        mix(irp, stemd, singd, logd, outd, sys.argv[7:] or STEPS)
