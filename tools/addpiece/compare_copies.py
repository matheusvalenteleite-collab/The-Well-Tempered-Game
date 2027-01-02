#!/usr/bin/env python3
"""D2165: the machine's half of the checking rule. Lines a piece of the game up with a second typed copy (LilyPond, or
MusicXML by way of xml-notes.ts), bar by bar.

    python3 -I tools/addpiece/compare_copies.py GAME_ID FILE.ly|NOTES.json [SCORE] [--shift=SEMITONES] [--file=data/touch/more-bach.json] [--sample=N] [--offset=WHOLES] [--lengths=no] [--octaves=no]

Prints, for each bar where the two differ, the notes only one of them has (place in the bar as a fraction of a whole note, pitch,
length in whole notes), then the bars whose ornament signs differ, then N bars drawn at random from those that agree (the same
draw every time), to be read from the print. --shift is added to the second copy's pitches (an octave, or another key).
--offset moves the second copy (a
file that holds the prelude before the fugue: minus the prelude's length); --lengths=no leaves out notes that differ in length alone;
--octaves=no compares note names only (an arrangement that doubles or moves octaves).
The second copy is only read, never shipped.
"""
import json
import random
import sys
from collections import Counter
from fractions import Fraction as F
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "wtc"))
import lily  # noqa: E402

NAMES = "C C♯ D E♭ E F F♯ G A♭ A B♭ B".split()
name = lambda m: f"{NAMES[m % 12]}{m // 12 - 1}"  # noqa: E731


def merged(notes):
    """A pitch struck twice at once (two voices meeting) counts once, at its longest."""
    best = {}
    for on, m, d in notes:
        best[(on, m)] = max(best.get((on, m), F(0)), d)
    return best


def main() -> None:
    opts = dict(a[2:].split("=", 1) for a in sys.argv[1:] if a.startswith("--") and "=" in a)
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    data = json.loads(Path(opts.get("file", "data/touch/more-bach.json")).read_text(encoding="utf-8"))
    piece = next(p for p in (data if isinstance(data, list) else data["pieces"]) if p["id"] == args[0])
    whole = piece["tpq"] * 4
    game = [(F(n[0], whole), n[2], F(n[1], whole)) for v in piece["voices"] for n in v]
    game += [(F(n[0], whole), n[2], F(n[1], whole)) for b in piece.get("bandVoices", []) for n in (b["notes"] if isinstance(b, dict) else b)]
    path = Path(args[1])
    lily.MARKUP_ORNAMENTS = True
    off = F(opts.get("offset", "0"))
    shift = int(opts.get("shift", 0))
    if path.suffix == ".json":
        rows = [dict(onset=F(n["on"], 7680), duration=F(n["dur"], 7680), midi=n["midi"], grace=n.get("grace", False), orn=n.get("orn"))
                for n in json.loads(path.read_text(encoding="utf-8"))["notes"]]
    else:
        text = path.read_text(encoding="utf-8-sig", errors="replace")
        rows = [dict(onset=F(n["onset"]), duration=F(n["duration"]), midi=n["midi"], grace=n["grace"], orn=n.get("orn"))
                for n in lily.parse(text, str(path), path.parent, int(args[2]) if len(args) > 2 else 0).notes]
    last = F(piece["length"], whole)
    rows = [r | dict(onset=r["onset"] + off) for r in rows if 0 <= r["onset"] + off < last]
    a = merged(game)
    b = merged((F(n["onset"]), n["midi"] + shift, F(n["duration"])) for n in rows if not n["grace"] and n["duration"])
    if opts.get("octaves") == "no":
        a, b = (merged((on, m % 12 + 60, d) for (on, m), d in x.items()) for x in (a, b))
    bars = [(x["n"], F(x["on"], whole)) for x in piece["bars"]]
    at = lambda t: max(i for i, x in enumerate(bars) if x[1] <= t)  # noqa: E731
    diff = {}
    for src, one, two in (("game", a, b), ("other", b, a)):
        for (on, m), d in one.items():
            if (on, m) not in two or two[(on, m)] != d:
                i = at(on)
                if (on, m) in two and opts.get("lengths") == "no":
                    continue
                kind = "length" if (on, m) in two else "only"
                diff.setdefault(i, []).append(f"{src} {on - bars[i][1]} {name(m)} ({d}){'' if kind == 'only' else '~'}")
    notes_wrong = {i for i, xs in diff.items() if any(not x.endswith("~") for x in xs)}
    print(f"{args[0]}: game {len(a)} notes, other {len(b)}; {len(bars)} bars; notes differ in {len(notes_wrong)}, lengths only in {len(diff) - len(notes_wrong)}")
    for i in sorted(diff):
        print(f"  bar {bars[i][0]}: " + "; ".join(diff[i][:14]) + (" …" if len(diff[i]) > 14 else ""))
    signs = Counter((F(n["onset"]), n["midi"] + shift, str(n["orn"])) for n in rows if n.get("orn"))
    print("signs in the other copy:", "; ".join(f"{bars[at(o)][0]}:{o - bars[at(o)][1]} {name(m)} {k}" for (o, m, k) in sorted(signs)))
    graces = [(F(n["onset"]), n["midi"] + shift) for n in rows if n["grace"]]
    print("graces in the other copy:", "; ".join(f"{bars[at(o)][0]}:{o - bars[at(o)][1]} {name(m)}" for o, m in graces))
    same = [x[0] for i, x in enumerate(bars) if i not in diff]
    n = int(opts.get("sample", max(12, -(-len(bars) // 10))))
    print(f"read these from the print too ({n}):", sorted(random.Random(args[0]).sample(same, min(n, len(same)))))


if __name__ == "__main__":
    main()
