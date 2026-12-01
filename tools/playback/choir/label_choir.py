"""Which vowel does each choir note of the Choral Singing Dataset hold? (step 1 of build_choir.py)
python -I label_choir.py CSD_DIR OUT_EVENTS.json [public/samples]

CSD_DIR: the unzipped ChoralSingingDataset (Cuesta, Gomez, Martorell, Gomez 2018, zenodo 2649950): per piece
(LI Locus iste, ER El Rossinyol, ND Nino Dios) and section, four close-mic tracks of the four singers recorded
TOGETHER (so time-aligned), the section's note list (.lab: start, mean f0, duration) and each singer's f0 (.f0).
The dataset has no lyrics or phoneme labels, so the vowels are found acoustically:
  1. a section note counts when at least 3 of its 4 singers hold it (their own f0 voiced > 80 %, median within
     80 cents of the section's note, spread < 60 cents) and it lasts 0.35 s or more;
  2. its steadiest 0.35 s window (0.1 s frames of the singers' level-matched mix) gives a 24-band mel envelope;
  3. first guess: the nearest of the five vowels in the game's soloist sets (voxSop_a ... voxBas_u: the envelopes of
     their notes within 4 semitones), softmax(-distance / 0.7);
  4. the pieces are mostly homophonic and the sections were recorded to one backing track, so the four parts sing the
     same syllable together: each note's evidence is pooled with the notes of the other three parts that begin within
     0.4 s of it (their log-probabilities weighted 0.7); the notes the pool is sure of (p > 0.9, 2+ neighbours) train a
     shrinkage LDA per part on the CSD's own envelopes, which gives the next round's probabilities; 4 rounds.
  Check (build_choir.py's report): LPC formants of the labelled notes fall in the usual vowel triangle in every part.
Writes the events: piece, part, note start/duration, mean f0, vowel, pooled probability, the singers holding it.
"""
import collections, json, os, re, sys
import numpy as np, librosa, soundfile as sf
from sklearn.discriminant_analysis import LinearDiscriminantAnalysis as LDA

SR = 44100
CSD = sys.argv[1] + "/"
OUT = sys.argv[2]
SAMPLES = sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "public", "samples")
PARTS = ["soprano", "alto", "tenor", "bass"]
PREF = {"soprano": "voxSop", "alto": "voxAlt", "tenor": "voxTen", "bass": "voxBas"}
NAMES = ["C", "Cs", "D", "Ds", "E", "F", "Fs", "G", "Gs", "A", "As", "B"]
V = "aeiou"
fb = librosa.filters.mel(sr=SR, n_fft=2048, n_mels=24, fmin=150, fmax=5000)


def env(y):
    S = (np.abs(librosa.stft(y, n_fft=2048, hop_length=512)) ** 2).mean(axis=1)
    e = 10 * np.log10(fb @ S + 1e-12)
    return e - e.mean()


def midi_of(n):
    m = re.match(r"([A-G]s?)(\d)", n)
    return NAMES.index(m[1]) + 12 * (int(m[2]) + 1)


def softmax(z):
    z = z - z.max()
    e = np.exp(z)
    return e / e.sum()


refs = {}
for part in PARTS:
    for v in V:
        d = f"{SAMPLES}/{PREF[part]}_{v}"
        for f in os.listdir(d):
            if f.endswith(".mp3") and f != "pack.mp3":
                y, _ = librosa.load(f"{d}/{f}", sr=SR, mono=True)
                refs.setdefault(part, []).append((v, midi_of(f[:-4]), env(y[int(.5 * SR):int(3 * SR)])))

items = []
for piece in ["LI", "ER", "ND"]:
    for part in PARTS:
        L = np.loadtxt(f"{CSD}CSD_{piece}_{part}_notes.lab")
        F0 = [np.loadtxt(f"{CSD}CSD_{piece}_{part}_{i}.f0") for i in (1, 2, 3, 4)]
        W = None
        for k, (t0, hz, du) in enumerate(L):
            if du < 0.35:
                continue
            ok = []
            for i, f in enumerate(F0):
                sel = (f[:, 0] >= t0 + 0.15 * du) & (f[:, 0] <= t0 + du - 0.05 * du)
                v = f[sel, 1]
                vv = v[v > 0]
                if len(vv) < 5:
                    continue
                c = 1200 * np.log2(vv / hz)
                if len(vv) / len(v) > 0.8 and abs(np.median(c)) < 80 and np.std(c) < 60:
                    ok.append(i)
            if len(ok) < 3:
                continue
            if W is None:
                W = [sf.read(f"{CSD}CSD_{piece}_{part}_{i}.wav")[0].astype(np.float32) for i in (1, 2, 3, 4)]
            a, b = t0 + 0.15 * du, t0 + 0.95 * du
            scale = {i: np.sqrt((W[i][int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9 for i in ok}
            fr, t = [], a
            while t + 0.1 <= b:
                fr.append(env(sum(W[i][int(t * SR):int((t + 0.1) * SR)] / scale[i] for i in ok)))
                t += 0.05
            nw = int(round((0.35 - 0.1) / 0.05)) + 1
            if len(fr) < nw:
                continue
            fr = np.array(fr)
            best = min(range(len(fr) - nw + 1), key=lambda q: fr[q:q + nw].std(axis=0).mean())
            m = 69 + 12 * np.log2(hz / 440)
            D = np.array([min(np.sqrt(((re_ - fr[best:best + nw].mean(axis=0)) ** 2).mean()) for vv, rm, re_ in refs[part] if vv == v and abs(rm - m) <= 4) for v in V])
            items.append(dict(piece=piece, part=part, k=k, t0=float(t0), dur=float(du), hz=float(hz), ok=ok, w0=float(a + best * 0.05),
                              w1=float(a + best * 0.05 + 0.1 + (nw - 1) * 0.05), env=fr[best:best + nw].mean(axis=0), D=D))
    print(piece, len(items), flush=True)

for it in items:
    it["logp"] = np.log(softmax(-it["D"] / 0.7) + 1e-6)
by = collections.defaultdict(list)
for it in items:
    by[it["piece"]].append(it)
for L in by.values():
    for it in L:
        it["nb"] = [o for o in L if o["part"] != it["part"] and abs(o["t0"] - it["t0"]) < 0.4]
for rnd in range(4):
    for it in items:
        tot = it["logp"].copy()
        for o in it["nb"]:
            tot += o["logp"] * 0.7
        pr = softmax(tot)
        it["clab"], it["cconf"], it["nn"] = int(pr.argmax()), float(pr.max()), len(it["nb"])
    for part in PARTS:
        L = [it for it in items if it["part"] == part and it["cconf"] > 0.9 and it["nn"] >= 2]
        clf = LDA(solver="eigen", shrinkage=0.3).fit(np.array([it["env"] for it in L]), np.array([it["clab"] for it in L]))
        allp = [it for it in items if it["part"] == part]
        P = clf.predict_log_proba(np.array([it["env"] for it in allp]))
        full = np.full((len(allp), 5), -12.0)
        for k, c in enumerate(clf.classes_):
            full[:, c] = P[:, k]
        for it, lp in zip(allp, full):
            it["logp"] = np.maximum(lp, -12)
out = [dict(piece=i["piece"], part=i["part"], k=i["k"], t0=i["t0"], dur=i["dur"], hz=i["hz"], ok=i["ok"], w0=i["w0"], w1=i["w1"],
            vowel=V[i["clab"]], conf=round(i["cconf"], 4), neighbours=i["nn"], env=[round(float(x), 2) for x in i["env"]]) for i in items]
json.dump(out, open(OUT, "w"))
for part in PARTS:
    L = [i for i in out if i["part"] == part]
    print(part, len(L), dict(collections.Counter(i["vowel"] for i in L)), "p>0.9:", sum(i["conf"] > .9 for i in L))
