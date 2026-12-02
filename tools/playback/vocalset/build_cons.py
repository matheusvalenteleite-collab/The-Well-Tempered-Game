"""Sung consonants for the four CAPELLA singers, cut from VocalSet's excerpts (f7, f8, m3, m8).
python -I build_cons.py EXCERPTS_DIR OUT_DIR TABLE.json
   EXCERPTS_DIR: the folder holding FULL/<singer>/excerpts/{straight,vibrato}/*.wav (fetch.py)
   OUT_DIR:      voxCons_S/ voxCons_A/ voxCons_T/ voxCons_B/ are made in it (.mp3; transcode.mjs adds .webm/.m4a)
Needs torch + torchaudio (the wav2vec2 ASR model is downloaded once) and librosa.

The excerpts ("Dona nobis pacem", sung twice; "Caro mio ben", its first sentence; "Row, row, row your boat") are sung
slowly, vowels of 1-2 s, so a consonant is a short event between two long vowels. Finding them:
  1. Anchors: CTC forced alignment of the lyric's LETTERS (torchaudio's WAV2VEC2_ASR_BASE_960H, English letters: the
     Latin and Italian words are spelt as they are sung) gives each letter a spike within its sound. (pocketsphinx's
     phone alignment was tried first: it shortens the vowels and put the consonants 0.4 s early. The CTC letters of
     "Dona nobis pacem" fell on the dips, bursts and noise runs seen in the spectrograms of all four singers.)
  2. Each anchor is refined by listening proxies in a window about it (5 ms frames: level re the singer's own vowel
     level, voicing by pyin, centroid, the 3-10 kHz band):
       fricatives s, sh, ch: the longest unvoiced run with centroid > 3 kHz (at least 40 ms);
       stops p t k b d g: the release = the frame where the 3-10 kHz band jumps most (at least 6 dB);
       nasals and liquids m n l r: the voiced dip in level (at least 4 dB under the vowels about it).
  3. The cut: onset consonants run from the consonant's start (a stop: 10 ms before its release) to the vowel's onset
     (+ 20 ms of the vowel for the voiced ones: b d g m n l r and the clusters), coda consonants from the vowel's end
     (10 ms of it) to the consonant's end; a fricative longer than 150 ms is cut to 150 ms (an onset: its last 150 ms;
     a coda: its first 150 ms); 5 ms fades; mono 44.1 kHz; MP3 96 kbit/s; the level left as sung.
  4. The level relation: the cut's RMS minus the RMS of the singer's own vowel (onset: the 150 ms of steady voiced
     sound beginning 100 ms after the vowel's onset; coda: the 150 ms ending 100 ms before the consonant), in dB.
  Clusters: kr ("credimi"), str ("stream"), dr ("dream"): from the first consonant's start to the vowel's onset.
  Up to two takes per consonant and position: the straight excerpt's first (the two units of "Dona nobis pacem",
  the other excerpts), the vibrato excerpt's as backup, by the strength of their evidence.
Table (TABLE.json): per voxCons folder, per file: consonant, position, duration, dB relative to the vowel, source, times.
"""
import json
import os
import subprocess
import sys
import tempfile

import librosa
import numpy as np
import soundfile as sf

SR = 44100
A_SR = 22050
HOP = A_SR // 200  # 5 ms
FS = 200.0
SINGERS = {"S": "female7/f7", "A": "female8/f8", "T": "male3/m3", "B": "male8/m8"}
TEXTS = {
    "dona": "DONA|NOBIS|PACEM|DONA|NOBIS|PACEM",
    "caro": "CARO|MIO|BEN|CREDIMI|ALMEN|SENZA|DI|TE|LANGUISCE|IL|COR",
    "row": "ROW|ROW|ROW|YOUR|BOAT|GENTLY|DOWN|THE|STREAM|MERRILY|MERRILY|MERRILY|MERRILY|LIFE|IS|BUT|A|DREAM",
}
# targets: (name, kind, position, word, first letter, last letter); kinds F fricative, Q stop, D nasal/liquid, cl cluster
D_ = [("d", "Q", "on", 0, 0, 0), ("n", "D", "on", 0, 2, 2), ("n", "D", "on", 1, 0, 0), ("b", "Q", "on", 1, 2, 2), ("s", "F", "end", 1, 4, 4),
      ("p", "Q", "on", 2, 0, 0), ("c", "F", "on", 2, 2, 2), ("m", "D", "end", 2, 4, 4)]
TARGETS = {
    "dona": D_ + [(n, k, p, w + 3, a, b) for n, k, p, w, a, b in D_],
    "caro": [("k", "Q", "on", 0, 0, 0), ("r", "D", "on", 0, 2, 2), ("m", "D", "on", 1, 0, 0), ("b", "Q", "on", 2, 0, 0), ("n", "D", "end", 2, 2, 2),
             ("kr", "cl", "on", 3, 0, 1), ("d", "Q", "on", 3, 3, 3), ("m", "D", "on", 3, 5, 5), ("l", "D", "on", 4, 1, 1), ("m", "D", "on", 4, 2, 2),
             ("n", "D", "end", 4, 4, 4), ("s", "F", "on", 5, 0, 0), ("d", "Q", "on", 6, 0, 0), ("t", "Q", "on", 7, 0, 0), ("l", "D", "on", 8, 0, 0),
             ("g", "Q", "on", 8, 3, 3), ("sh", "F", "on", 8, 5, 6), ("l", "D", "end", 9, 1, 1), ("k", "Q", "on", 10, 0, 0), ("r", "D", "end", 10, 2, 2)],
    "row": [("r", "D", "on", 0, 0, 0), ("r", "D", "on", 1, 0, 0), ("r", "D", "on", 2, 0, 0), ("b", "Q", "on", 4, 0, 0), ("t", "Q", "end", 4, 3, 3),
            ("n", "D", "on", 5, 2, 2), ("t", "Q", "on", 5, 3, 3), ("l", "D", "on", 5, 4, 4), ("d", "Q", "on", 6, 0, 0), ("n", "D", "end", 6, 3, 3),
            ("str", "cl", "on", 8, 0, 2), ("m", "D", "end", 8, 4, 4), ("m", "D", "on", 9, 0, 0), ("r", "D", "on", 9, 2, 2), ("l", "D", "on", 9, 5, 5),
            ("m", "D", "on", 10, 0, 0), ("m", "D", "on", 11, 0, 0), ("m", "D", "on", 12, 0, 0), ("l", "D", "on", 13, 0, 0), ("f", "F", "end", 13, 3, 3),
            ("b", "Q", "on", 15, 0, 0), ("t", "Q", "end", 15, 2, 2), ("dr", "cl", "on", 17, 0, 1), ("m", "D", "end", 17, 4, 4)],
}
_MODEL = {}


def ctc_letters(y16, text):
    import torch
    import torchaudio
    if "m" not in _MODEL:
        _MODEL["b"] = torchaudio.pipelines.WAV2VEC2_ASR_BASE_960H
        _MODEL["m"] = _MODEL["b"].get_model().eval()
    b, m = _MODEL["b"], _MODEL["m"]
    d = {c: i for i, c in enumerate(b.get_labels())}
    chars = [c for c in text if c in d]
    with torch.inference_mode():
        em, _ = m(torch.from_numpy(y16).float()[None])
        em = torch.log_softmax(em, -1)
    al, sc = torchaudio.functional.forced_align(em, torch.tensor([[d[c] for c in chars]], dtype=torch.int32), blank=0)
    spans = torchaudio.functional.merge_tokens(al[0], sc[0].exp())
    fr = len(y16) / 16000 / em.shape[1]
    return [(c, s.start * fr, s.end * fr) for c, s in zip(chars, spans)]


def frames(y):
    y2 = librosa.resample(y, orig_sr=SR, target_sr=A_SR)
    f0, vf, _ = librosa.pyin(y2, fmin=70, fmax=1100, sr=A_SR, frame_length=2048, hop_length=HOP)
    n = len(f0)
    S = np.abs(librosa.stft(y2, n_fft=512, hop_length=HOP)) ** 2
    S = S[:, :n]
    fr = librosa.fft_frequencies(sr=A_SR, n_fft=512)
    tot = S.sum(0) + 1e-12
    rms = librosa.feature.rms(y=y2, frame_length=441, hop_length=HOP)[0][:n]
    db = 20 * np.log10(rms + 1e-9)
    voiced = vf & ~np.isnan(f0)
    vref = float(np.percentile(db[voiced], 85))
    return dict(n=n, abs_db=db, db=db - vref, vref=vref, voiced=voiced, cen=(S * fr[:, None]).sum(0) / tot,
                hfdb=10 * np.log10(S[fr > 3000].sum(0) + 1e-9))


def letter_index(text, w, k):
    """Index in the CTC letter list (the | marks included) of letter k of word w."""
    words = text.split("|")
    return sum(len(x) + 1 for x in words[:w]) + k


def runs(mask, gap=3):
    out, i, n = [], 0, len(mask)
    while i < n:
        if mask[i]:
            j, last = i, i
            while j < n and (mask[j] or j - last <= gap):
                if mask[j]:
                    last = j
                j += 1
            out.append((i, last + 1))
            i = j
        else:
            i += 1
    return out


def find_burst(F, a, lo=0.18, hi=0.22):
    h = F["hfdb"]
    k0, k1 = max(3, int((a - lo) * FS)), min(F["n"] - 1, int((a + hi) * FS))
    best, bf = 0.0, None
    for k in range(k0, k1):
        d = h[k] - h[k - 3:k - 1].mean()
        if d > best and F["db"][k:k + 6].max() > -50:
            best, bf = d, k
    return (bf, best) if best >= 6 else (None, 0)


def find_noise(F, a, win=0.35):
    mask = (~F["voiced"]) & (F["cen"] > 3000) & (F["db"] > -45)
    k0, k1 = int((a - win) * FS), int((a + win) * FS)
    best = None
    for s, e in runs(mask):
        if e > k0 and s < k1 and (e - s) >= 8 and (best is None or e - s > best[1] - best[0]):
            best = (s, e)
    return best


def find_dip(F, a, win=0.22):
    db = np.convolve(F["db"], np.ones(3) / 3, mode="same")
    k0, k1 = max(65, int((a - win) * FS)), min(F["n"] - 65, int((a + win) * FS))
    if k1 <= k0:
        return None
    m = k0 + int(np.argmin(db[k0:k1]))
    if db[m] < -36:
        return None  # a closure or a pause, not a nasal or liquid
    L = max(np.median(db[m - 60:m - 20]), np.median(db[m + 20:m + 60]))
    depth = L - db[m]
    if depth < 4:
        return None
    s = e = m
    thr = L - max(6.0, 0.5 * depth)  # the deeper half of the dip: the consonant itself, not the slopes into the vowels
    while s > m - 20 and db[s - 1] < thr:
        s -= 1
    while e < m + 20 and db[e + 1] < thr:
        e += 1
    if e - s < 6:  # (at least 40 ms)
        s, e = m - 3, m + 3
    if F["voiced"][s:e + 1].mean() < 0.5:
        return None
    return s, e + 1, float(depth)


def voice_onset(F, k):
    for q in range(max(0, k), min(F["n"] - 4, k + 40)):
        if F["voiced"][q:q + 3].all() and (F["db"][q:q + 3] > -20).all():
            return q
    return None


def vowel_ref(F, k, side):
    """Absolute dB (power mean, 22 kHz track) of 150 ms of steady voiced sound after (side 1) / before (-1) frame k."""
    a, b = (k + 20, k + 50) if side > 0 else (k - 50, k - 20)
    a, b = max(0, a), min(F["n"], b)
    v = F["voiced"][a:b] & (F["db"][a:b] > -14)
    return float(10 * np.log10((10 ** (F["abs_db"][a:b][v] / 10)).mean())) if v.sum() > 10 else None


def refine(F, kind, name, pos, a0, a1):
    """(start frame, end frame, evidence, vowel side) for an anchor, or None."""
    if kind in ("Q", "cl"):
        b, ev = find_burst(F, a0 if kind == "Q" else a0)
        if b is None:
            return None
        v = voice_onset(F, int(a1 * FS) - 10 if kind == "cl" else b + 1)
        if v is None or v < b:
            return None
        if name[-1] in "bdgr" or kind == "cl":
            e = v + 4
        else:  # p t k: the burst and its aspiration (at least 30 ms, at most 80)
            e = min(max(v, b + 6), b + 16)
        return max(0, b - 2), e, ev, 1
    if kind == "F":
        r = find_noise(F, a0)
        if r is None:
            return None
        s, e = r
        if name == "c":
            s = max(0, s - 6)
        if e - s > 30:
            s, e = (e - 30, e) if pos == "on" else (s, s + 30)
        return s, e, (e - s) / FS, 1 if pos == "on" else -1
    d = find_dip(F, a0)
    if d is None:
        return None
    s, e, depth = d
    if pos == "on":
        e += 4
    else:
        s -= 2
    return s, e, depth, 1 if pos == "on" else -1


def locate(path, excerpts):
    """The excerpt file, VocalSet's misnamings allowed (m8's vibrato Caro is m9_caro_vibrato.wav, straight Row row_straight.wav)."""
    if os.path.exists(path):
        return path
    for alt in (path.replace("/m8_", "/m9_"), path.replace("/m8_", "/")):
        if os.path.exists(alt):
            return alt
    return None


def build(excerpts, out, table_path):
    table = {}
    tmp = tempfile.mkdtemp()
    for tag, sp in SINGERS.items():
        d, s = sp.split("/")
        folder = f"voxCons_{tag}"
        os.makedirs(f"{out}/{folder}", exist_ok=True)
        cands = {}
        for style in ("straight", "vibrato"):
            for ex in ("dona", "caro", "row"):
                path = locate(f"{excerpts}/FULL/{d}/excerpts/{style}/{s}_{ex}_{style}.wav", excerpts)
                if path is None:
                    continue
                y, _ = librosa.load(path, sr=SR, mono=True)
                F = frames(y)
                y16 = librosa.resample(y, orig_sr=SR, target_sr=16000)
                text = TEXTS[ex]
                if ex == "caro":  # the first sentence: to the first long pause between 17.5 and 22 s
                    ends = [t for t in np.arange(17.5, 22, 0.05) if np.percentile(F["abs_db"][int(t * FS):int((t + 0.4) * FS)], 90) < F["vref"] - 40]
                    y16 = y16[:int((ends[0] if ends else 20.0) * 16000)]
                letters = ctc_letters(y16, text)
                for name, kind, pos, w, k0, k1 in TARGETS[ex]:
                    i0, i1 = letter_index(text, w, k0), letter_index(text, w, k1)
                    a0 = (letters[i0][1] + letters[i0][2]) / 2
                    a1 = (letters[i1][1] + letters[i1][2]) / 2
                    r = refine(F, kind, name, pos, a0, a1)
                    if r is None:
                        continue
                    s0, e0, ev, side = r
                    vr = vowel_ref(F, e0 if side > 0 else s0, side)
                    ys = y[int(s0 / FS * SR): int(e0 / FS * SR)].copy()
                    if len(ys) < int(0.008 * SR):
                        continue
                    f = min(int(0.005 * SR), len(ys) // 4)
                    ys[:f] *= np.linspace(0, 1, f)
                    ys[-f:] *= np.linspace(1, 0, f)
                    rms_db = 20 * np.log10(np.sqrt((ys ** 2).mean()) + 1e-9)
                    cands.setdefault((name, pos), []).append(dict(
                        y=ys, ev=ev, style=style, src=os.path.relpath(path, excerpts), t0=s0 / FS, t1=e0 / FS,
                        rel=round(float(rms_db - vr), 1) if vr is not None else None, anchor=a0))
        # a cut that lies mostly on another consonant's cut of the same file is ambiguous (two anchors found one event): both dropped
        allc = [(k, c) for k, lst in cands.items() for c in lst]
        drop = set()
        for ia, (ka, ca) in enumerate(allc):
            for ib, (kb, cb) in enumerate(allc):
                if ia < ib and ka != kb and ca["src"] == cb["src"]:
                    ov = min(ca["t1"], cb["t1"]) - max(ca["t0"], cb["t0"])
                    if ov > 0.5 * min(ca["t1"] - ca["t0"], cb["t1"] - cb["t0"]):
                        drop |= {ia, ib}
        for k in cands:
            cands[k] = [c for c in cands[k] if not any(c is allc[i][1] for i in drop)]
        files = {}
        for (name, pos), lst in sorted(cands.items()):
            lst.sort(key=lambda c: (c["style"] != "straight", -c["ev"]))
            kept = []
            for c in lst:
                if len(kept) == 2:
                    break
                if any(abs(c["t0"] - q["t0"]) < 0.3 and c["src"] == q["src"] for q in kept):
                    continue
                kept.append(c)
            for n_, c in enumerate(kept):
                fn = name + ("-end" if pos == "end" else "") + ("" if n_ == 0 else f"-{n_ + 1}")
                sf.write(f"{tmp}/c.wav", c["y"], SR, subtype="PCM_16")
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{tmp}/c.wav", "-ac", "1", "-b:a", "96k", "-metadata", "comment=build_cons.py", f"{out}/{folder}/{fn}.mp3"], check=True)
                files[fn] = dict(consonant=name, position="coda" if pos == "end" else "onset", duration_s=round(len(c["y"]) / SR, 3), rel_db_to_vowel=c["rel"],
                                 source=c["src"], t0=round(c["t0"], 3), t1=round(c["t1"], 3), take=c["style"])
        table[folder] = files
    json.dump(table, open(table_path, "w"), indent=1)
    for k, v in table.items():
        print(k, len(v), " ".join(sorted(v)))


if __name__ == "__main__":
    build(sys.argv[1], sys.argv[2], sys.argv[3])
