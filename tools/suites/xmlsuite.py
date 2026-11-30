#!/usr/bin/env python3
"""Reading a MuseScore/PDMX MusicXML (.mxl) suite file into bars and notes, cutting it into movements and
finding each movement's halves. Research tooling (docs/research/KEYBOARD-SUITES-SOURCES-PASS.md); not part of the game build.

Everything here works on the *written* file: repeats are usually written out as copies, so a movement of N printed
bars is several times that many measures. Positions are fractions of a whole note (Fraction), like the other suite tools.
"""
import json
import re
import zipfile
from collections import Counter, defaultdict
from fractions import Fraction as F
import xml.etree.ElementTree as ET

STEP = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"]


def pname(midi: int) -> str:
    return f"{NAMES[midi % 12]}{midi // 12 - 1}"


def read_xml(path):
    """Measures of the first part: [{idx, number, implicit, words, tempo, time, len, nominal, repeat, ending, notes}]."""
    z = zipfile.ZipFile(path)
    rf = ET.fromstring(z.read("META-INF/container.xml")).find(".//rootfile").get("full-path")
    root = ET.fromstring(z.read(rf))
    part = root.findall("part")[0]
    div = 1
    time = None
    out = []
    for i, m in enumerate(part.findall("measure")):
        pos = F(0)
        last = F(0)
        bm = {"idx": i, "number": m.get("number"), "implicit": m.get("implicit") == "yes", "words": [], "tempo": [], "time": None,
              "notes": [], "len": F(0), "repeat": [], "ending": None, "tuplets": 0}
        for e in m:
            if e.tag == "attributes":
                d = e.find("divisions")
                if d is not None:
                    div = int(d.text)
                t = e.find("time")
                if t is not None:
                    time = (int(t.findtext("beats").split("+")[0]), int(t.findtext("beat-type")))
                    bm["time"] = time
            elif e.tag == "direction":
                for w in e.iter("words"):
                    if w.text and w.text.strip():
                        bm["words"].append(w.text.strip())
                for w in e.iter("rehearsal"):
                    if w.text and w.text.strip():
                        bm["words"].append(w.text.strip())
                for mm in e.iter("metronome"):
                    bm["tempo"].append(f'{mm.findtext("beat-unit")}={mm.findtext("per-minute")}')
                s = e.find("sound")
                if s is not None and s.get("tempo"):
                    bm["tempo"].append("sound=" + s.get("tempo"))
            elif e.tag == "barline":
                r = e.find("repeat")
                if r is not None:
                    bm["repeat"].append(r.get("direction"))
                en = e.find("ending")
                if en is not None:
                    bm["ending"] = (en.get("number"), en.get("type"))
            elif e.tag == "backup":
                pos -= F(int(e.findtext("duration")), div)
            elif e.tag == "forward":
                pos += F(int(e.findtext("duration")), div)
            elif e.tag == "note":
                dur = F(int(e.findtext("duration") or 0), div)
                grace = e.find("grace") is not None
                chord = e.find("chord") is not None
                if chord:
                    pos = last
                if e.find("time-modification") is not None:
                    bm["tuplets"] += 1
                if e.find("rest") is None and e.find("pitch") is not None:
                    p = e.find("pitch")
                    midi = 12 * (int(p.findtext("octave")) + 1) + STEP[p.findtext("step")] + int(float(p.findtext("alter") or 0))
                    orn = [c.tag for c in e.findall("notations/ornaments/*")]
                    orn += ["art:" + c.tag for c in e.findall("notations/articulations/*") if c.tag in ("staccato",) and False]
                    bm["notes"].append({"in": pos / 4, "dur": dur / 4, "midi": midi, "grace": grace,
                                        "tie_stop": any(t.get("type") == "stop" for t in e.findall("tie")),
                                        "tie_start": any(t.get("type") == "start" for t in e.findall("tie")),
                                        "voice": f'{e.findtext("staff") or 1}:{e.findtext("voice") or 1}',
                                        "staff": int(e.findtext("staff") or 1),
                                        "orn": orn})
                last = pos
                if not grace:
                    pos += dur
                bm["len"] = max(bm["len"], pos / 4)
        bm["nominal"] = F(time[0], time[1]) if time else None
        bm["metre"] = time
        out.append(bm)
    return out


def norm(s):
    return re.sub(r"[^a-z0-9]", "", s.lower().replace("é", "e").replace("ée", "ee"))


def find_marks(bars, spec):
    """spec: list of (movement name, [accepted words, normalised prefix match]). Returns [(name, first measure idx)] in order.
    A word counts if its normalised form starts with one of the accepted forms; later movements are searched after earlier ones."""
    marks = []
    start = 0
    for name, words in spec:
        got = None
        for b in bars[start:]:
            for w in b["words"]:
                nw = norm(w)
                if any(nw.startswith(norm(x)) for x in words):
                    got = b["idx"]
                    break
            if got is not None:
                break
        marks.append((name, got))
        if got is not None:
            start = got + 1
    return marks


def cut(bars, marks, first=0):
    """Cut the measures at the marks (movement starts). The first movement starts at `first` (or its mark)."""
    cuts = []
    pts = [(n, m) for n, m in marks if m is not None]
    for k, (n, m) in enumerate(pts):
        end = pts[k + 1][1] if k + 1 < len(pts) else len(bars)
        cuts.append((n, m, end))
    return cuts


def sig(b):
    """A bar's content as a multiset of (position in the bar, pitch), grace and tied-on notes left out."""
    return Counter((n["in"], n["midi"]) for n in b["notes"] if not n["grace"] and not n["tie_stop"])


def sim(a, b):
    """Share of notes two bars have in common (0..1); two empty bars are 1."""
    sa, sb = sig(a), sig(b)
    na, nb = sum(sa.values()), sum(sb.values())
    if na == 0 and nb == 0:
        return 1.0
    return sum((sa & sb).values()) / max(na, nb, 1)


def is_partial(b):
    return b["nominal"] is not None and b["len"] and b["len"] < b["nominal"] * F(3, 4) and b["idx"] >= 0


def _upbeat(bars):
    """A pick-up: a short first measure, or (MuseScore) a first measure whose notes sit only in its tail."""
    if not bars:
        return False
    b = bars[0]
    if not (b["nominal"] and b["len"]):
        return False
    if b["len"] < b["nominal"] * F(3, 4):
        return True
    ns = [n for n in b["notes"] if not n["grace"]]
    return bool(ns) and min(n["in"] for n in ns) >= b["nominal"] / 2 and len({n["in"] for n in ns}) <= 4


def structure(bars, min_len=4, max_len=400, bar_sim=0.85, share=0.8):
    """Find the movement's written-out repeats. Returns {upbeat, segments, empty, measures}: segments in file order, each
    {"kind": "repeated", "len", "passes", "first_pass": [a, b), "second_pass": [a, b), "differ_between_passes": [measure idx]} or
    {"kind": "single", "range": [a, b)}.
    A written-out repeat is a block of L bars followed by (nearly) the same L bars (the last bar of a pass differs: it ends on the upbeat of the
    repeat or of the next half). The parse covering most bars with repeated blocks wins; ties go to larger blocks."""
    n = len(bars)
    up = _upbeat(bars)
    start = 1 if up else 0
    cache = {}

    def s(i, j):
        k = (i, j)
        if k not in cache:
            cache[k] = sim(bars[i], bars[j])
        return cache[k]

    empty = [bars[i]["idx"] for i in range(n) if not any(not x["grace"] for x in bars[i]["notes"])]

    def block_ok(p, L):
        if p + 2 * L > n:
            return False
        agree = sum(1 for k in range(L) if s(p + k, p + L + k) >= bar_sim)
        distinct = len({tuple(sorted(sig(bars[p + k]).items())) for k in range(L)})
        return agree >= L - max(1, L // 8) and agree >= share * L and distinct >= max(2, L // 2)

    memo = {}

    def best(p):
        if p >= n:
            return (0, 0, [])
        if p in memo:
            return memo[p]
        res = None
        # skip one bar (unrepeated)
        sk = best(p + 1)
        res = (sk[0], sk[1], [("s", p)] + sk[2])
        bc = None
        for L in range(min_len, min(max_len, (n - p) // 2) + 1):
            if not block_ok(p, L):
                continue
            passes = 2
            while p + (passes + 1) * L <= n and all(s(p + k, p + passes * L + k) >= bar_sim for k in range(L - 1)):
                passes += 1
            sub = best(p + passes * L)
            cand = (sub[0] + passes * L, sub[1] + L, [("b", p, L, passes)] + sub[2])
            # more covered bars wins; at equal cover the larger blocks (fewer, bigger)
            if bc is None or (cand[0], cand[1]) > (bc[0], bc[1]):
                bc = cand
        if bc is not None and bc[0] >= res[0]:
            res = bc
        memo[p] = res
        return res

    import sys
    sys.setrecursionlimit(max(2000, 4 * n))
    plan = best(start)[2]
    segs = []
    singles = []
    for item in plan:
        if item[0] == "s":
            singles.append(item[1])
            continue
        if singles:
            segs.append({"kind": "single", "range": [bars[singles[0]]["idx"], bars[singles[-1]]["idx"] + 1]})
            singles = []
        _, p, L, passes = item
        differ = [bars[p + k]["idx"] for k in range(L) if s(p + k, p + L + k) < 0.999]
        segs.append({"kind": "repeated", "len": L, "passes": passes, "first_pass": [bars[p]["idx"], bars[p + L - 1]["idx"] + 1],
                     "second_pass": [bars[p + L]["idx"], bars[p + 2 * L - 1]["idx"] + 1], "differ_between_passes": differ})
    if singles:
        segs.append({"kind": "single", "range": [bars[singles[0]]["idx"], bars[singles[-1]]["idx"] + 1]})
    return {"upbeat": up, "segments": segs, "empty_measures": empty, "measures": n, "first_idx": bars[0]["idx"] if bars else None}


def voices(bars, share=0.08):
    c = Counter()
    tot = 0
    for b in bars:
        for n in b["notes"]:
            if n["grace"]:
                continue
            c[n["voice"]] += 1
            tot += 1
    return {k: v for k, v in sorted(c.items()) if tot and v / tot >= share}, tot


def fit_stats(bars):
    """The D1078 guess figures (docs/research/KEYBOARD-SUITES.md section 2): share of moments with 3+ notes struck together (tied-on notes
    counted as the first guess did), the busiest hand (touches per quarter-note beat: distinct onsets in the hand, 90th percentile over
    whole-note windows), the bass (left-hand onsets per beat) and the fit letter (A suits two thumbs, B top line only, C hard).
    Checked against the first guess's ES4 rows: chords agree within 1 point, bass within 0.1, busiest hand in 6 of 7 rows."""
    ons = defaultdict(list)
    t0 = F(0)
    for b in bars:
        for n in b["notes"]:
            if n["grace"]:
                continue
            ons[t0 + n["in"]].append(n)
        t0 += max(b["len"], b["nominal"] or 0) if b["len"] else (b["nominal"] or 0)
    total_len = t0
    moments = len(ons)
    chords = sum(1 for v in ons.values() if len(v) >= 3)
    beats = float(total_len * 4) or 1.0
    win = defaultdict(lambda: defaultdict(set))
    for t, v in ons.items():
        for n in v:
            if not n["tie_stop"]:
                win[n["staff"]][int(t)].add(t)
    busiest = 0.0
    for st, d in win.items():
        vals = sorted(len(z) / 4 for z in d.values())
        if vals:
            busiest = max(busiest, vals[min(len(vals) - 1, int(0.9 * len(vals)))])
    bass_on = len({t for t, v in ons.items() if any(n["staff"] == 2 and not n["tie_stop"] for n in v)})
    bass = bass_on / beats
    cs = chords / moments if moments else 0
    if busiest >= 5.5 or cs >= 0.35:
        fit = "C"
    elif cs >= 0.15 or bass < 1.1:
        fit = "B"
    else:
        fit = "A"
    return {"chords_pct": round(100 * cs), "busiest_hand": round(busiest, 2), "bass_per_beat": round(bass, 2), "fit_guess": fit}


def notes_flat(bars):
    return [n for b in bars for n in b["notes"]]


def metres(bars):
    out = []
    for b in bars:
        if b["time"] and (not out or out[-1][1] != b["time"]):
            out.append((b["idx"], b["time"]))
    return out


def tempo_marks(bars):
    out = []
    for b in bars:
        t = [w for w in b["words"] if re.search(r"adagio|andante|allegro|presto|vivace|largo|lento|grave|moderato|tempo|allemande|courante|sarabande|gigue|menuet|fantasia|ouverture|sinfonia|toccata|capriccio|rondeau|burlesca|scherzo|air|gavotte|gavotta|anglaise|bourree|loure|polonaise|passepied|praeludium|praeambulum|prelude|double|fuga|fugue|trio|corrente|aria|minuet", w, re.I)]
        if t or b["tempo"]:
            out.append({"measure_idx": b["idx"], "words": b["words"], "metronome": b["tempo"]})
    return out


MOVEMENT_PREFIXES = ["allem", "alem", "counr", "cour", "corr", "sarab", "menu", "minu", "trio", "bour", "gavot", "gigue", "giga", "air", "angl", "lour", "polon", "pass",
                     "prel", "prae", "fant", "sinf", "ouver", "rond", "capri", "burl", "scher", "toccat", "aria", "tempodi", "doubl", "fren"]


def auto_marks(bars):
    """Movement starts found from the typesetter's words (known dance names). Returns [(word, measure idx)] in file order.
    A second mark with the same name as the one just before (a word repeated a few bars on) is dropped."""
    out = []
    for b in bars:
        for w in b["words"]:
            nw = norm(w)
            if any(nw.startswith(p) for p in MOVEMENT_PREFIXES):
                if out and norm(out[-1][0]) == nw:
                    break
                out.append((w, b["idx"]))
                break
    return out
