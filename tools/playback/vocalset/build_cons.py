"""Sung consonants for the four CAPELLA singers, cut from VocalSet's excerpts (f7, f8, m3, m8).
python -I build_cons.py EXCERPTS_DIR OUT_DIR TABLE.json
   EXCERPTS_DIR: the folder holding FULL/<singer>/excerpts/{straight,vibrato}/*.wav (fetch.py)
   OUT_DIR:      voxCons_S/ voxCons_A/ voxCons_T/ voxCons_B/ are made in it (.mp3; transcode.mjs adds .webm/.m4a)

The excerpts are "Dona nobis pacem", "Caro mio ben" and "Row, row, row your boat" sung slowly (vowels of 1-2 s), so a
consonant is a short event between two long vowels. Without a forced aligner that copes with that (pocketsphinx's was
tried: it shortens the vowels and puts the consonants 0.4 s early), each consonant is found by LISTENING PROXIES and
named by the lyric's order:
  * frames of 5 ms: level (dB re the singer's own vowel level), voicing (pyin), spectral centroid, high-band share;
  * a gap = a stretch more than ~12 dB under the vowel level between two vowels; its kind: fricative (unvoiced noise
    run, centroid > 3.5 kHz; > 5 kHz = s, lower = sh/ch), closure (a stop: very low level, a burst at its end),
    dip (voiced, shallow: a nasal or liquid), change (a vowel change: ignored);
  * the lyric's consonants in order (LYRICS below) are matched to the gaps of the stretch by dynamic programming
    (a lyric consonant may be missing, a gap may be spurious), the cost of a pairing by their kinds;
  * "Dona nobis pacem" is taken as its first phrase only (to the m of "pacem"), "Caro mio ben" as its first sentence
    (to the pause after "cor": the pause that falls between 17.5 and 22 s), "Row, row, row your boat" whole, where
    only the consonants that make a gap are found (the r's, y and w glides of the legato line mostly do not) and
    pocketsphinx's word times (if installed) point to the t, d, s, str, b, m and f of "boat", "down", "stream", "but",
    "dream", "life".
  * the cut: onset consonants run from the consonant's start (a stop: 10 ms before its burst) to the vowel's onset
    (+ 25 ms of the vowel for the voiced ones: b d g m n l r), coda consonants from the vowel's end to the consonant's
    end; 5 ms fades; mono 44.1 kHz, MP3 96 kbit/s; the level left as sung, its relation to the vowel recorded.
Table (TABLE.json): per voxCons folder, per file: consonant, position, duration, dB relative to the vowel, source and times.
"""
import json
import os
import subprocess
import sys

import librosa
import numpy as np
import soundfile as sf

SR = 44100
HOP = 220  # 5 ms
A_SR = 22050
SINGERS = {"S": "female7/f7", "A": "female8/f8", "T": "male3/m3", "B": "male8/m8"}

# the lyric's consonants in order: (letter, kind, position); kinds: F fricative, Q stop, D nasal/liquid
LYRICS = {
    "dona": [("d", "Q", "on"), ("n", "D", "on"), ("n", "D", "on"), ("b", "Q", "on"), ("p", "Q", "on"), ("c", "F", "on"), ("m", "D", "end")],
    "caro": [("k", "Q", "on"), ("r", "D", "on"), ("m", "D", "on"), ("b", "Q", "on"), ("n", "D", "end"),
             ("k", "Q", "on"), ("r", "D", "on"), ("d", "Q", "on"), ("m", "D", "on"), ("l", "D", "on"), ("m", "D", "on"), ("n", "D", "end"),
             ("s", "F", "on"), ("n", "D", "on"), ("t", "Q", "on"), ("d", "Q", "on"), ("t", "Q", "on"),
             ("l", "D", "on"), ("g", "Q", "on"), ("sh", "F", "on"), ("l", "D", "end"), ("k", "Q", "on"), ("r", "D", "end")],
}


def frames(path):
    y, _ = librosa.load(path, sr=SR, mono=True)
    y2 = librosa.resample(y, orig_sr=SR, target_sr=A_SR)
    hop = HOP // 2
    f0, vf, _ = librosa.pyin(y2, fmin=70, fmax=1100, sr=A_SR, frame_length=2048, hop_length=hop)
    n = len(f0)
    S = np.abs(librosa.stft(y2, n_fft=512, hop_length=hop)) ** 2
    S = S[:, :n]
    fr = librosa.fft_frequencies(sr=A_SR, n_fft=512)
    tot = S.sum(0) + 1e-12
    rms = librosa.feature.rms(y=y2, frame_length=441, hop_length=hop)[0][:n]
    db = 20 * np.log10(rms + 1e-9)
    voiced = vf & ~np.isnan(f0)
    vref = np.percentile(db[voiced], 85)
    return dict(y=y, vref=float(vref), n=n, db=db - vref, voiced=voiced, cen=(S * fr[:, None]).sum(0) / tot, hf=S[fr > 4000].sum(0) / tot, fs=1 / 0.005)


def gaps(F, drop=12.0):
    r, n, fs = F["db"], F["n"], F["fs"]
    nuc = r > -drop
    out, i = [], 0
    while i < n:
        if nuc[i]:
            i += 1
            continue
        j = i
        while j < n and not nuc[j]:
            j += 1
        if (j - i) / fs >= 0.012 or i == 0:
            seg = slice(i, j)
            un = (~F["voiced"][seg]) & (r[seg] > -42)
            nz = float(un.sum() / fs)
            cen = float(np.average(F["cen"][seg], weights=10 ** (r[seg] / 10) + 1e-9))
            g = dict(i=i, j=j, t0=i / fs, t1=j / fs, dur=(j - i) / fs, minr=float(r[seg].min()), meanr=float(r[seg].mean()),
                     voiced=float(F["voiced"][seg].mean()), cen=cen, nz=nz)
            g["kind"] = kind_of(g)
            out.append(g)
        i = j
    return out


def kind_of(g):
    if g["minr"] > -14:
        return "C"  # vowel change
    if g["nz"] >= 0.05 and g["cen"] > 3500 and g["meanr"] > -42:
        return "F"
    if g["voiced"] >= 0.65 and g["minr"] > -36:
        return "D"
    if g["minr"] < -36:
        return "Q"
    return "?"


def pair_cost(tok, g):
    k = g["kind"]
    if k == "C":
        return 9
    if tok == "F":
        return 0 if k == "F" else 3
    if k == "F":
        return 3
    if tok == "Q":
        return {"Q": 0, "?": 0.3, "D": 1.0}.get(k, 3)
    return {"D": 0, "?": 0.3, "Q": 1.2}.get(k, 3)


def dp_match(tokens, gp):
    """Monotone matching of lyric tokens (kinds) to gaps: returns {token index: gap index}."""
    n, m = len(tokens), len(gp)
    skip_tok = [1.0 if t == "D" else 1.5 for t in tokens]
    skip_gap = 1.2
    C = np.full((n + 1, m + 1), 1e9)
    B = {}
    C[0, 0] = 0
    for i in range(n + 1):
        for j in range(m + 1):
            c = C[i, j]
            if c >= 1e9:
                continue
            if i < n and c + skip_tok[i] < C[i + 1, j]:
                C[i + 1, j] = c + skip_tok[i]
                B[(i + 1, j)] = (i, j, None)
            if j < m and c + skip_gap < C[i, j + 1]:
                C[i, j + 1] = c + skip_gap
                B[(i, j + 1)] = (i, j, None)
            if i < n and j < m:
                pc = pair_cost(tokens[i], gp[j])
                if pc < 3 and c + pc < C[i + 1, j + 1]:
                    C[i + 1, j + 1] = c + pc
                    B[(i + 1, j + 1)] = (i, j, (i, j))
    i, j, res = n, m, {}
    while (i, j) != (0, 0):
        pi, pj, pr = B[(i, j)]
        if pr:
            res[pr[0]] = pr[1]
        i, j = pi, pj
    return res


def vowel_level(F, i0, i1):
    """The mean level (dB re vowel ref) over voiced frames of i0..i1."""
    i0, i1 = max(0, i0), min(F["n"], i1)
    v = F["voiced"][i0:i1] & (F["db"][i0:i1] > -14)
    return float(F["db"][i0:i1][v].mean()) if v.sum() > 5 else float("nan")


def vowel_onset(F, j):
    """First frame >= j where voicing and level hold for 40 ms."""
    n = F["n"]
    for k in range(j, min(n - 8, j + 40)):
        if F["voiced"][k:k + 8].all() and (F["db"][k:k + 8] > -14).all():
            return k
    return j


def burst_frame(F, i, j):
    """The frame in the gap's last 60 ms where the level rises fastest (a stop's release)."""
    a = max(i, j - 12)
    d = np.diff(F["db"][a:j + 2])
    return a + int(np.argmax(d)) + 1 if len(d) else j


def cut_for(F, g, letter, pos, kind):
    """(start, end) frames of the consonant for a matched gap."""
    i, j = g["i"], g["j"]
    if kind == "F":
        un = np.flatnonzero((~F["voiced"][i:j + 1]) & (F["cen"][i:j + 1] > 3000) & (F["db"][i:j + 1] > -45))
        if len(un) < 6:
            return None
        s, e = i + un[0], i + un[-1] + 1
        if letter == "c":  # ch: the burst before the noise
            s = max(i, s - 6)
        return s, e
    if kind == "Q":
        b = burst_frame(F, i, j)
        v = vowel_onset(F, j)
        s = max(i, b - 2)
        e = v + (5 if letter in "bdg" else 0)
        return s, e
    # D: nasal / liquid: the dip itself (+ 25 ms of the vowel after an onset)
    s, e = i, j
    if pos == "on":
        e = min(F["n"], j + 5)
    return s, e


def build(excerpts, out, table_path):
    table = {}
    for tag, sp in SINGERS.items():
        d, s = sp.split("/")
        folder = f"voxCons_{tag}"
        os.makedirs(f"{out}/{folder}", exist_ok=True)
        counts, rows = {}, {}
        for style in ("straight", "vibrato"):
            for ex in ("dona", "caro"):
                path = f"{excerpts}/FULL/{d}/excerpts/{style}/{s}_{ex}_{style}.wav"
                if not os.path.exists(path) and s == "m8" and ex == "caro":
                    path = path.replace("/m8_", "/m9_")  # (VocalSet's own misnaming of m8's vibrato "Caro")
                if not os.path.exists(path):
                    continue
                F = frames(path)
                gs = gaps(F)
                if ex == "dona":
                    end = next((g["i"] for g in gs if g["kind"] == "F" and g["nz"] >= 0.15 and g["t0"] > 1.5), None)
                    if end is None:
                        continue
                    nxt = next((g for g in gs if g["i"] > end and g["kind"] in "DQ?" and g["dur"] >= 0.12 and g["voiced"] >= 0.55), None)
                    lim = (nxt["j"] if nxt else end + 100)
                    win = [g for g in gs if g["j"] <= lim]
                else:
                    pauses = [g for g in gs if g["dur"] >= 0.4 and g["minr"] < -40 and 17.5 <= g["t0"] <= 22]
                    lim = pauses[0]["i"] if pauses else int(20 * F["fs"])
                    win = [g for g in gs if g["j"] <= lim]
                toks = LYRICS[ex]
                use = [g for g in win if g["kind"] != "C"]
                m = dp_match([t[1] for t in toks], use)
                for ti, gi in sorted(m.items()):
                    letter, kind, pos = toks[ti]
                    g = use[gi]
                    if ex == "dona" and letter == "b":
                        continue  # (no clear b gap in "no-bis" in any singer: not offered)
                    if g["kind"] != kind and not (kind in "QD" and g["kind"] in "QD?"):
                        continue
                    c = cut_for(F, g, letter, pos, kind)
                    if c is None:
                        continue
                    s0, e0 = c
                    dur = (e0 - s0) / F["fs"]
                    # the vowel it belongs to: onset -> the vowel after; coda -> the vowel before
                    if pos == "end":
                        vl = vowel_level(F, g["i"] - 60, g["i"] - 5)
                    else:
                        vl = vowel_level(F, g["j"] + 5, g["j"] + 80)
                    st = dict(letter=letter if letter != "sh" else "sh", pos=pos, kind=kind, src=os.path.relpath(path, excerpts), t0=s0 / F["fs"], t1=e0 / F["fs"], dur=dur, lvl=vl, gap=(g["t0"], g["t1"]), style=style, ex=ex)
                    rows.setdefault((letter, pos), []).append((st, F, s0, e0))
        # write: up to 2 takes per (letter, position), the longest steady ones (straight first)
        files = {}
        for (letter, pos), lst in sorted(rows.items()):
            lst.sort(key=lambda x: (x[0]["style"] != "straight", -x[0]["dur"]))
            seen = []
            for st, F, s0, e0 in lst:
                if len(seen) == 2:
                    break
                if any(abs(st["t0"] - o["t0"]) < 0.5 and st["src"] == o["src"] for o in seen):
                    continue
                name = (letter + ("-end" if pos == "end" else "")) + ("" if not seen else f"-{len(seen) + 1}")
                y = F["y"][int(s0 * 0.005 * SR): int(e0 * 0.005 * SR)].copy()
                if len(y) < int(0.008 * SR):
                    continue
                f = min(int(0.005 * SR), len(y) // 4)
                y[:f] *= np.linspace(0, 1, f)
                y[-f:] *= np.linspace(1, 0, f)
                rms = float(np.sqrt((y ** 2).mean()) + 1e-9)
                # relative level: this cut's RMS minus the vowel's, both from the singer's own recording
                rel = round(float(20 * np.log10(rms) - (F["vref"] + st["lvl"])), 1) if not np.isnan(st["lvl"]) else None
                sf.write("/tmp/_cons.wav", y, SR, subtype="PCM_16")
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/_cons.wav", "-ac", "1", "-b:a", "96k", "-metadata", "comment=build_cons.py", f"{out}/{folder}/{name}.mp3"], check=True)
                files[name] = dict(consonant=letter, position="coda" if pos == "end" else "onset", duration_s=round(len(y) / SR, 3), rel_db_to_vowel=rel,
                                   source=st["src"], t0=round(st["t0"], 3), t1=round(st["t1"], 3), style=st["style"])
                seen.append(st)
        table[folder] = files
    json.dump(table, open(table_path, "w"), indent=1)
    for k, v in table.items():
        print(k, len(v), " ".join(sorted(v)))


if __name__ == "__main__":
    build(sys.argv[1], sys.argv[2], sys.argv[3])
