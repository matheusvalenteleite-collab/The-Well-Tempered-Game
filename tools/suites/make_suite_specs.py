#!/usr/bin/env python3
"""D1540: turns data/sources/bach-<bwv>/manifest.json (the sources pass) into tools/touch/suite-specs.json, the movement list
that tools/touch/more-bach.ts reads to build the keyboard suites (English 806-811, French 812-815 and 817, Partitas 825-830).
French Suite 5 (816) came in by hand before this script (D1085), without a manifest: its seven rows in suite-specs.json are kept as they stand (D2138).
A movement is put together as the print plays it once through; each half from its first pass, a bar that differs between the
passes (the second ending, which carries the next half's upbeat) from the second pass. Notes only from the file; none added.
Run:  python3 tools/suites/make_suite_specs.py [bwv ...]"""
import json, os, re, sys
from fractions import Fraction as F
sys.path.insert(0, os.path.dirname(__file__))
from xmlsuite import read_xml

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SUITES = [806, 807, 808, 809, 810, 811, 812, 813, 814, 815, 817, 825, 826, 827, 828, 829, 830]
KEY = {806: "A", 807: "a", 808: "g", 809: "F", 810: "e", 811: "d", 812: "d", 813: "c", 814: "b", 815: "Eb", 817: "E",
       825: "Bb", 826: "c", 827: "a", 828: "D", 829: "G", 830: "e"}
KEYWORD = {"A": "A major", "a": "A minor", "g": "G minor", "F": "F major", "e": "E minor", "d": "D minor", "c": "C minor",
           "b": "B minor", "Eb": "E-flat major", "E": "E major", "Bb": "B-flat major", "D": "D major", "G": "G major"}
NAMES = {"Bourree": "Bourrée", "Menuet": "Menuet", "Praeludium": "Praeludium", "Giga": "Giga", "Gigue": "Gigue", "Ouverture": "Ouverture",
         "Allemande": "Allemande", "Courante": "Courante", "Sarabande": "Sarabande", "Corrente": "Corrente", "Rondeaux": "Rondeaux",
         "Capriccio": "Capriccio", "Fantasia": "Fantasia", "Sinfonia": "Sinfonia", "Burlesca": "Burlesca", "Scherzo": "Scherzo",
         "Aria": "Aria", "Air": "Air", "Tempo di Gavotta": "Tempo di Gavotta", "Prelude": "Prelude", "Gavotte": "Gavotte",
         "Passepied": "Passepied", "Anglaise": "Anglaise", "Polonaise": "Polonaise", "Loure": "Loure", "Minuet": "Minuet",
         "Angloise": "Angloise", "Air": "Air", "Bourrée": "Bourrée", "Gigue": "Gigue", "Menuetto": "Menuetto"}


def pretty(name):
    return " ".join(NAMES.get(w, w) for w in name.split(" "))


def upbeat_first(mv):
    """D2095: eight movements whose upbeat the sources pass missed. The file writes them "upbeat, bars 1-7, bar 8 with the upbeat back, bars 1-7,
    bar 8 with the next half's upbeat, ...", so equal stretches are found one measure early: the upbeat is taken for bar 1, "bar 1" differs between
    the passes, and one measure is left over at the end (the true closing bar). Here each stretch is moved on by that one measure. Returns the
    movement put right, or None when it isn't one of these."""
    hs = mv["halves"]
    s, e = mv["file_measures"]
    if mv["upbeat"] or not mv["halves_status"].startswith("found") or len(hs) != 2:
        return None
    if [u["file_range"] for u in mv["unrepeated_stretches"]] != [[e - 1, e]] or hs[0]["file_first_pass"][0] != s:
        return None
    if hs[0]["print_bars_differing_between_passes"] != [1] or hs[1]["file_second_pass"][1] != e - 1:
        return None
    out = []
    for i, h in enumerate(hs):
        p0, p1 = h["print_bars"]
        a, b = h["file_first_pass"]
        c, d = h["file_second_pass"]
        inner = [x - 1 for x in h["print_bars_differing_between_passes"] if x != p0]
        out.append({**h, "print_bars": [0 if i == 0 else p0, p1], "file_first_pass": [a if i == 0 else a + 1, b + 1], "file_second_pass": [c + 1, d + 1],
                    "print_bars_differing_between_passes": sorted({*inner, p1})})
    return {**mv, "upbeat": True, "halves": out, "unrepeated_stretches": []}


def sections(mv, first_pass=frozenset()):
    """Ordered (first, last_exclusive) file-measure stretches for one pass of the movement, the bars' print numbers, repeats, notes."""
    s, e = mv["file_measures"]
    hs = mv["halves"]
    flags = []
    bars = []  # (file idx) in print order
    repeats = []
    ok = bool(hs) and mv["halves_found"] and mv["halves_status"].startswith("found")
    if not ok and hs and mv["halves_status"].startswith("partly"):
        # Each half's first pass, then the stretches that sit in no written-out repeat that lie beyond them.
        last = s
        for h in hs:
            f0, f1 = h["file_first_pass"]
            bars += list(range(f0, f1))
            last = max(last, f1)
        for st in mv["unrepeated_stretches"]:
            a, b = st["file_range"]
            for i in range(a, b):
                if i >= last and i not in bars:
                    bars.append(i)
        flags.append("repeats only partly found: " + mv["halves_status"])
        return bars, [], flags
    if not ok:
        return list(range(s, e)), [], ["no repeat found: the file's measures once as written (" + mv["halves_status"] + ")"]
    for h in hs:
        p0, p1 = h["print_bars"]
        f0, f1 = h["file_first_pass"]
        g0, g1 = h["file_second_pass"]
        diff = set(h["print_bars_differing_between_passes"]) - first_pass
        idx = {}
        for k, i in enumerate(range(f0, f1)):
            idx[p0 + k] = i
        for x in diff:
            j = g1 - 1 - (p1 - x)
            if j < g0 or x < p0 or x > p1:
                flags.append(f"half {h['half']}: bar {x} differing but not alignable")
                continue
            idx[x] = j
        bars += [idx[k] for k in sorted(idx)]
        repeats.append([p0, p1])
    return bars, repeats, flags


# 812-1, 813-1 and 815-1 joined them with their voice maps renumbered (D2097).
IMPLICIT_UPBEAT = {"bwv812-1", "bwv813-1", "bwv814-1", "bwv815-1", "bwv817-1"}


# D2110: a bar the two playings write otherwise is taken from the second; where the print's first bar is the first playing's, from the first (movement: bars).
FIRST_PASS = {"bwv809-5": {1}}


# D2114: a movement whose endings the manifest's halves do not give rightly, by the print (file measures from 0, last exclusive; the repeated bars, upbeats left in the endings).
# 807's Gigue: bars 1-33 and a second ending of two bars, the second half and its second ending, then the da capo dal segno without repeats.
BY_HAND = {"bwv807-7": ([(538, 572), (606, 646), (686, 761)], [(1, 34), (35, 74)])}


# D2129: a dance the file bars wrongly, barred again as the print has it (tools/touch/rebar.ts); the ranges count the new measures (from 1).
# 813's Courante stands half a bar out (its upbeat is half a bar); its Menuet, in 3/4, is written in bars of four quarters.
REBAR = {
    "bwv813-2": {"rebar": {"from": 38, "to": 152, "shift": 2880, "bar": 5760, "time": "3/4", "upbeat": True},
                 "ranges": [[39, 62], [87, 119], [153, 153]], "pickup": True, "P": 2880, "bar": 5760, "bars": 58,
                 "repeats": [{"fromBar": 0, "toBar": 24, "upbeat": 2880}, {"fromBar": 25, "toBar": 57, "upbeat": 2880, "fromUpbeat": True}]},
    "bwv813-5": {"rebar": {"from": 235, "to": 284, "shift": 3840, "bar": 5760, "time": "3/4"},
                 "ranges": [[236, 242], [251, 275]], "pickup": False, "P": 0, "bar": 5760, "bars": 32, "metres": ["3/4"], "flags": [],
                 "repeats": [{"fromBar": 1, "toBar": 8}, {"fromBar": 9, "toBar": 32}]},
}


def ranges_of(idxs, skip):
    out = []
    for i in idxs:
        if out and out[-1][1] == i:  # 0-based idx i is 1-based i+1; contiguous if previous to == i
            out[-1][1] = i + 1
        else:
            out.append([i + 1, i + 1])
    if skip and out:
        out[0].append(skip)
    return out


def build(bwv):
    man = json.load(open(f"{ROOT}/data/sources/bach-{bwv}/manifest.json"))
    notes = next(f for f in man["files"] if f.get("role", "").startswith("notes") and f["file"].startswith("pdmx/"))
    path = f"{ROOT}/data/sources/bach-{bwv}/{notes['file']}"
    ms = read_xml(path)
    suite_no = int(re.search(r"No\. (\d+)", man["suite"]).group(1))
    kind = "English" if bwv < 812 else "French" if bwv < 820 else "Partita"
    out = []
    n = 0
    for mv in man["movements"]:
        if "da capo" in mv["name"].lower():
            continue
        n += 1
        moved = upbeat_first(mv)
        mv = moved or mv
        idxs, reps, flags = sections(mv, FIRST_PASS.get(f"bwv{bwv}-{n}", frozenset()))
        hand = BY_HAND.get(f"bwv{bwv}-{n}")
        if hand:
            idxs, reps, flags = [i for a, b in hand[0] for i in range(a, b)], [], []
        first = ms[idxs[0]]
        nominal = F(first["nominal"]) if not isinstance(first["nominal"], F) else first["nominal"]
        bar = int(nominal * 7680)
        # the upbeat: where the first sounding note lies in the first measure of the movement
        ons = [n_["in"] for n_ in first["notes"] if not n_.get("grace")]
        P = 0
        skip = 0
        meter = None
        full = F(ms[idxs[1]]["nominal"])
        if moved and nominal < full:  # the upbeat alone in a measure with a time signature of its own (1/4 before 4/4)
            P = int(nominal * 7680)
            bar = int(full * 7680)
            meter = "%d/%d" % tuple(ms[idxs[1]]["metre"])  # the piece's metre, which more-bach.ts would else read off the upbeat's
        elif mv["upbeat"] and ons:
            P = int((nominal - min(ons)) * 7680)
            if P <= 0 or P >= bar:
                P = 0
                # an upbeat the file writes as a short implicit measure (number 0, its notes from 0, e.g. BWV 814 and 817 Allemandes): its own length
                ln = first.get("len")
                if f"bwv{bwv}-{n}" in IMPLICIT_UPBEAT and first.get("implicit") and ln is not None and 0 < ln < nominal:
                    P = int(ln * 7680)  # no skip: the short measure holds only the upbeat
            else:
                skip = bar - P
        if mv["upbeat"] and P == 0:
            flags.append("upbeat flagged but not found in the first measure")
        layers = {}
        for k in mv["layers"]:
            layers.setdefault(k.split(":")[0], []).append(k)
        staves = sorted(layers)
        # every layer of each staff (the manifest lists only those above a share of the notes; a thin layer is still the hand's)
        voices = ["|".join(f"{st}:{v}" for v in range(1, 9)) for st in staves]
        names = ["Right hand", "Left hand"] if len(voices) == 2 else ["Keyboard"] if len(voices) == 1 else [f"Staff {s}" for s in staves]
        metres = sorted({m_["metre"] for m_ in mv["metres_in_file"]})
        if len(metres) > 1:
            flags.append("metres in the file: " + ", ".join(metres))
        rg = ranges_of(idxs, skip)
        # repeats as the print marks them (bar numbers; 0 is the upbeat bar)
        rp = []
        if reps and len(reps) == 2:
            a = reps[0][1]
            b = reps[1][1] - reps[1][0] + 1
            rp = [{"fromBar": 0 if P else 1, "toBar": a, **({"upbeat": P} if P else {})},
                  {"fromBar": a + 1, "toBar": a + b, **({"upbeat": P, "fromUpbeat": True} if P else {})}]
        if hand:
            rp = [{"fromBar": a, "toBar": b} for a, b in hand[1]]
        out.append({
            "id": f"bwv{bwv}-{n}", "bwv": str(bwv), "suiteNo": suite_no, "kind": kind, "number": n, "movement": pretty(mv["name"]),
            "key": KEY[bwv], "keyWords": KEYWORD[KEY[bwv]], "xml": notes["file"].split("/")[1], "xmlUrl": notes["url"], "xmlUser": notes["user"],
            "xmlId": notes["id"], "ranges": rg, "voices": voices, "voiceNames": names, "pickup": bool(P), "P": P, "bar": bar, **({"meter": meter} if meter else {}),
            "repeats": rp, "bars": len(idxs), "metres": metres, "flags": flags, "halves_status": mv["halves_status"],
            "differing": [{"half": h["half"], "bars": h["print_bars_differing_between_passes"]} for h in mv["halves"]],
            **REBAR.get(f"bwv{bwv}-{n}", {}),
        })
    return out


if __name__ == "__main__":
    want = [int(a) for a in sys.argv[1:]] or SUITES
    res = []
    for b in want:
        res += build(b)
    dst = f"{ROOT}/tools/touch/suite-specs.json"
    old = json.load(open(dst)) if os.path.exists(dst) else []
    keep = [o for o in old if int(o["bwv"]) not in want]
    allr = sorted(keep + res, key=lambda o: (int(o["bwv"]), o["number"]))
    json.dump(allr, open(dst, "w"), indent=1, ensure_ascii=False)
    for o in res:
        print(o["id"], o["movement"], "bars", o["bars"], "P", o["P"], "bar", o["bar"], o["ranges"][:4], "..." if len(o["ranges"]) > 4 else "", o["flags"], o["voices"])
