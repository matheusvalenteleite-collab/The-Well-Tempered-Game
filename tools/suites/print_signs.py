#!/usr/bin/env python3
"""Signs read by eye from the print, lined up with verits99's notes (research tooling; not part of the game build).

    python3 -I tools/suites/print_signs.py dump BWV "Movement" [first_bar last_bar]
        verits99's notes once through, by print bar (R = upper staff, L = lower; position in quarter
        notes from the bar's start), to read the print against.
    python3 -I tools/suites/print_signs.py resolve BWV
        reads data/sources/bach-BWV/signs/print/read.tsv (the hand reading) and writes
        data/sources/bach-BWV/signs/print/signs.json: each sign put on verits99's note, or flagged.

read.tsv columns (tab-separated; '#' starts a comment line):
    movement  bar  staff(R/L)  pos(quarters from the bar's start, or ?)  pitch(e.g. Eb5, or ?)  sign  sure(y/n)  note
Bars are the print's, once through (an upbeat is bar 0), as the manifests number them. A sign whose pitch or place
verits99 does not have is kept and flagged ("not in verits99"): the print's reading wins, the flag is for the build.
"""
import csv
import json
import sys
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import movements as Mv  # noqa: E402
import suite_config as C  # noqa: E402
import xmlsuite as X  # noqa: E402
from sources_pass import cut_suite  # noqa: E402

REPO = HERE.parent.parent
NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"]
STEP = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def midi_of(name):
    """'Eb5', 'F#4', 'Cb5', 'B#3', 'Dbb4', 'Fx5' -> midi."""
    s = name[0].upper()
    rest = name[1:]
    alt = 0
    while rest and rest[0] in "#bx":
        alt += {"#": 1, "b": -1, "x": 2}[rest[0]]
        rest = rest[1:]
    return 12 * (int(rest) + 1) + STEP[s] + alt


def pname(m):
    return f"{NAMES[m % 12]}{m // 12 - 1}"


def movement_bars(bwv):
    """{movement: {print bar: [notes of its first pass]}} from verits99's file."""
    cfg = C.SUITES[bwv]
    path = REPO / "data" / "sources" / f"bach-{bwv}" / "pdmx" / f"{cfg['verits']}.mxl"
    bars = X.read_xml(path)
    names_norm = {X.norm(n) for n in cfg["movements"]}
    out = {}
    for n, s, e in cut_suite(cfg, bars):
        st = X.structure(bars[s:e])
        _, pm_unused = None, None
        rec_bars = bars[s:e]
        # the same numbering the manifest uses
        _, pmap = Mv.movement_record(n, rec_bars, names_norm)
        by = {}
        for b in rec_bars:
            pb = pmap.get(b["idx"])
            if not pb or pb[0] is None or pb[1] != 1:
                continue
            by.setdefault(pb[0], []).extend(b["notes"])
        out[n] = by
    return out


def dump(bwv, mov, a=None, e=None):
    mb = movement_bars(bwv)[mov]
    for bar in sorted(mb):
        if a is not None and not (a <= bar <= e):
            continue
        notes = sorted(mb[bar], key=lambda n: (n["staff"], n["in"], -n["midi"]))
        for st in (1, 2):
            row = [f'{float(n["in"] * 4):g}:{pname(n["midi"])}{"(g)" if n["grace"] else ""}{"*" + ",".join(n["orn"]) if n["orn"] else ""}'
                   for n in notes if n["staff"] == st]
            print(f'{bar:3d} {"RL"[st - 1]}  ' + " ".join(row))


def resolve(bwv):
    d = REPO / "data" / "sources" / f"bach-{bwv}" / "signs" / "print"
    mbs = movement_bars(bwv)
    rows = []
    with open(d / "read.tsv", encoding="utf-8") as f:
        for r in csv.reader(f, delimiter="\t"):
            if not r or r[0].startswith("#") or not r[0].strip():
                continue
            r += [""] * (8 - len(r))
            mov, bar, staff, pos, pitch, sign, sure, note = [x.strip() for x in r[:8]]
            row = {"movement": mov, "bar": int(bar), "staff": staff, "pos_read": pos, "pitch_read": pitch, "sign": sign,
                   "sure": sure != "n", "note": note}
            notes = [n for n in mbs[mov].get(int(bar), []) if not n["grace"]]
            cand = notes
            stn = {"R": 1, "L": 2}.get(staff)
            if pitch == "chord":
                at = [n for n in notes if pos not in ("", "?") and n["in"] * 4 == F(pos) and (not stn or n["staff"] == stn)]
                row["status"] = "on verits99's chord" if at else "no chord at that place in verits99"
                row["pitches"] = [pname(n["midi"]) for n in at]
                rows.append(row)
                continue
            if pitch not in ("", "?"):
                m = midi_of(pitch)
                same = [n for n in notes if n["midi"] == m]
                if not same:
                    row["status"] = "pitch not in verits99's bar"
                    if pos not in ("", "?"):
                        at = [pname(n["midi"]) for n in notes if n["in"] * 4 == F(pos)]
                        row["verits99_at_pos"] = at
                    rows.append(row)
                    continue
                cand = same
            if pos not in ("", "?"):
                p = F(pos)
                exact = [n for n in cand if n["in"] * 4 == p]
                if not exact and pitch not in ("", "?"):
                    near = sorted(cand, key=lambda n: abs(n["in"] * 4 - p))
                    if abs(near[0]["in"] * 4 - p) <= F(1, 2):
                        exact = near[:1]
                        row["placed"] = "nearest note of that pitch (verits99 writes the ornament out or places it differently)"
                if not exact:
                    row["status"] = "no such note at that place in verits99"
                    row["verits99_pitch_places"] = [float(n["in"] * 4) for n in cand]
                    rows.append(row)
                    continue
                cand = exact
            if len(cand) > 1 and stn:
                cs = [n for n in cand if n["staff"] == stn]
                cand = cs or cand
            if len(cand) != 1:
                row["status"] = f"ambiguous ({len(cand)} notes)"
                row["candidates"] = [(pname(n["midi"]), float(n["in"] * 4)) for n in cand][:8]
            else:
                n = cand[0]
                row.update({"status": "on verits99's note", "pitch": pname(n["midi"]), "in_bar_quarters": float(n["in"] * 4),
                            "dur_quarters": float(n["dur"] * 4), "verits99_voice": n["voice"],
                            "verits99_signs": n["orn"]})
            rows.append(row)
    out = {"suite": C.SUITES[bwv]["name"], "bwv": bwv,
           "read_from": "the Bach-Gesellschaft print by eye (see docs/research/KEYBOARD-SUITES-PRINT-READING.md for the scan and pages)",
           "bars": "print bars once through, as the manifest numbers them (upbeat = bar 0)",
           "signs": rows}
    (d / "signs.json").write_text(json.dumps(out, indent=1, ensure_ascii=False), encoding="utf-8")
    from collections import Counter
    print(bwv, len(rows), Counter(r["status"] for r in rows))
    for r in rows:
        if r["status"] != "on verits99's note":
            print("  ", r)


if __name__ == "__main__":
    cmd, bwv = sys.argv[1], int(sys.argv[2])
    if cmd == "dump":
        dump(bwv, sys.argv[3], *(int(x) for x in sys.argv[4:6]))
    else:
        resolve(bwv)
