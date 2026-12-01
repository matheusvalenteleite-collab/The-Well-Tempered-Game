#!/usr/bin/env python3
"""Lining a second source up with verits99's movement, bar by bar (research tooling, not part of the game build).

A "bar list" is [{number, notes:[{in, dur, midi, voice, grace, orn, gk, pitch?}]}] in written order, from either
  * a LilyPond file read with tools/wtc/lily.py (Mutopia), or
  * a MusicXML file read with xmlsuite.read_xml (verits99 or a sign-bearing MuseScore file).
The two lists are matched by a dynamic-programming alignment on how many notes (position in the bar, pitch) two bars share,
so a file that writes its repeats out lines up with one that prints them once, and a bar one file has and the other lacks is a gap.
"""
import re
import sys
from collections import Counter, defaultdict
from fractions import Fraction as F
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "wtc"))
import lily  # noqa: E402

SIGN_NAMES = {"prall": "short trill (prall)", "mordent": "mordent", "trill": "trill", "turn": "turn", "upprall": "upprall",
              "downprall": "downprall", "lineprall": "lineprall", "prallprall": "double short trill", "prallmordent": "prallmordent",
              "reverseturn": "reverse turn", "pralldown": "pralldown", "prallup": "prallup", "mordentup": "mordentup"}
# MusicXML ornament tags -> a common name (MuseScore's "inverted-mordent" is the short upper trill = LilyPond's prall)
XML_SIGNS = {"trill-mark": "trill", "inverted-mordent": "prall", "mordent": "mordent", "turn": "turn", "inverted-turn": "reverse turn",
             "delayed-turn": "turn", "delayed-inverted-turn": "reverse turn", "tremolo": "tremolo", "shake": "shake", "wavy-line": "wavy-line",
             "schleifer": "schleifer", "vertical-turn": "turn"}


def fix_ly(text: str) -> str:
    # `\repeat "volta"` (quoted) is old syntax the repo's reader does not take
    return text.replace('\\repeat "volta"', "\\repeat volta").replace('\\repeat "unfold"', "\\repeat unfold")


def ly_bars(path: Path, score: int = 0):
    p = Path(path)
    s = lily.parse(fix_ly(p.read_text(encoding="utf-8", errors="replace")), str(p), p.parent, score)
    from bisect import bisect_right
    onsets = [F(m["onset"]) for m in s.measures]
    bars = [{"number": m["number"], "notes": [], "partial": None} for m in s.measures]
    for n in s.notes:
        on = F(n["onset"])
        k = max(0, bisect_right(onsets, on) - 1)
        bars[k]["notes"].append({"in": on - onsets[k], "dur": F(n["duration"]), "midi": n["midi"], "pitch": n["pitch"], "voice": f'{n["staff"]}:{n["voice"]}',
                                 "grace": bool(n["grace"]), "orn": list(n.get("orn") or []), "gk": n.get("grace_kind"), "tie_stop": False})
    return bars, {"warnings": s.warnings, "partial": str(s.partial or 0)}


def xml_bars(measures, source_signs=False):
    """Bar list from xmlsuite measures. With source_signs, ornament tags become sign names."""
    bars = []
    for m in measures:
        ns = []
        for n in m["notes"]:
            orn = []
            if source_signs:
                orn = [XML_SIGNS.get(t, t) for t in n["orn"] if t in XML_SIGNS]
            ns.append({"in": n["in"], "dur": n["dur"], "midi": n["midi"], "voice": n["voice"], "grace": n["grace"], "orn": orn,
                       "gk": "grace" if n["grace"] else None, "tie_stop": n["tie_stop"]})
        bars.append({"number": m.get("number") or str(m["idx"]), "notes": ns, "idx": m["idx"], "len": m.get("len")})
    return bars


def _shift_first(bars):
    """The two files place a pick-up differently inside its bar (a short bar, or the tail of a full one): a bar whose few onsets all
    sit late (at most four onsets, the first at a quarter note or later) is measured from its own first note, in both files alike."""
    out = []
    for k, b in enumerate(bars):
        ns = [n for n in b["notes"] if not n["grace"]]
        lo = min((n["in"] for n in ns), default=F(0))
        if ns and (k == 0 or (len({n["in"] for n in ns}) <= 4 and lo >= F(1, 4))):
            b = {**b, "notes": [{**n, "in": n["in"] - lo} for n in b["notes"]], "shift": lo}
        else:
            b = {**b, "shift": F(0)}
        out.append(b)
    return out


def _sig(b):
    """Bar content for matching: (position, pitch class). Octaves are left out on purpose: the repo's LilyPond reader sometimes reads a staff an octave off
    (seen in Mutopia's Partita 1 Giga and Partita 2 Sinfonia); the exact-pitch agreement is counted separately (_sigx)."""
    return Counter((n["in"], n["midi"] % 12) for n in b["notes"] if not n["grace"] and not n["tie_stop"])


def _sigx(b):
    return Counter((n["in"], n["midi"]) for n in b["notes"] if not n["grace"] and not n["tie_stop"])


def _sim(sa, sb):
    na, nb = sum(sa.values()), sum(sb.values())
    if not na and not nb:
        return 1.0
    return sum((sa & sb).values()) / max(na, nb)


def align_bars(M, X):
    """Match bar list M (the second source) to X (verits99's movement). Returns pairs [(i, j or None)] for each M bar."""
    M = _shift_first(M)
    X = _shift_first(X)
    for k, b in enumerate(M):
        b["i"] = k
    sm = [_sig(b) for b in M]
    sx = [_sig(b) for b in X]
    km = [frozenset(c) for c in sm]
    kx = [frozenset(c) for c in sx]
    nm, nx = len(M), len(X)
    # score table: LCS-like, match gain = sim - 0.3 (only for sim > 0.3), gaps free; tiny pull toward the earlier X bar
    sims = [[(0.0 if km[i].isdisjoint(kx[j]) else _sim(sm[i], sx[j])) if (km[i] and kx[j]) else (1.0 if not km[i] and not kx[j] else 0.0) for j in range(nx)] for i in range(nm)]
    S = [[0.0] * (nx + 1) for _ in range(nm + 1)]
    for i in range(nm - 1, -1, -1):
        for j in range(nx - 1, -1, -1):
            best = max(S[i + 1][j], S[i][j + 1])
            s = sims[i][j]
            if s > 0.3:
                best = max(best, S[i + 1][j + 1] + s - 0.3 - 1e-6 * j)
            S[i][j] = best
    pairs = []
    i = j = 0
    while i < nm:
        if j >= nx:
            pairs.append((i, None))
            i += 1
            continue
        s = sims[i][j]
        if s > 0.3 and abs(S[i][j] - (S[i + 1][j + 1] + s - 0.3 - 1e-6 * j)) < 1e-12:
            pairs.append((i, j))
            i += 1
            j += 1
        elif S[i + 1][j] >= S[i][j + 1] - 1e-12 and abs(S[i][j] - S[i + 1][j]) < 1e-12:
            pairs.append((i, None))
            i += 1
        else:
            j += 1
    return M, X, pairs


def match(Mraw, Xraw):
    """Align M to X; returns (M, X, pairs) with each pair (i, j or None, sim)."""
    M, X, pairs = align_bars(Mraw, Xraw)
    sm = [_sig(b) for b in M]
    sx = [_sig(b) for b in X]
    return M, X, [(i, j, _sim(sm[i], sx[j]) if j is not None else 0.0) for i, j in pairs]


def summarise(M, X, pairs, keep=None, with_signs=True):
    """Report for the M bars in `keep` (a set of M indices; None = all). Returns (report, sign rows).
    differ_bars: print bars (M's own numbers) where the two files disagree and no sign or small note in that bar explains it;
    differ_bars_with_sign: where they disagree in a bar that carries a sign or small note (usually the ornament written out as notes)."""
    stats = Counter()
    differ, differ_sign, unmatched, rows, octave_only = [], [], [], [], []
    for i, j, sm_ in pairs:
        if keep is not None and i not in keep:
            continue
        mb = M[i]
        a = _sig(mb)
        stats["notes_m"] += sum(a.values())
        stats["bars_m"] += 1
        has_sign = any(n["orn"] or n["grace"] for n in mb["notes"])
        if j is None:
            unmatched.append(i)
            stats["bars_unmatched"] += 1
            if with_signs:
                for n in mb["notes"]:
                    if n["orn"] or n["grace"]:
                        rows.append(_row(mb, n, None, "bar-not-matched"))
            continue
        xb = X[j]
        b = _sig(xb)
        stats["bars_matched"] += 1
        stats["notes_agree_pitchclass"] += sum((a & b).values())
        stats["notes_agree"] += sum((_sigx(mb) & _sigx(xb)).values())
        if _sigx(mb) != _sigx(xb) and a == b:
            octave_only.append((i, j))
        if a == b and _sigx(mb) == _sigx(xb):
            stats["bars_identical"] += 1
        elif a == b:
            stats["bars_identical_but_octave"] += 1
        else:
            (differ_sign if has_sign else differ).append((i, j))
        if with_signs:
            xexact = {(n["in"], n["midi"]) for n in xb["notes"] if not n["grace"] and not n["tie_stop"]}
            xset = {(n["in"], n["midi"] % 12) for n in xb["notes"] if not n["grace"] and not n["tie_stop"]}
            mset = {(n["in"], n["midi"] % 12) for n in mb["notes"] if not n["grace"]}
            for n in mb["notes"]:
                if not (n["orn"] or n["grace"]):
                    continue
                if n["grace"]:
                    status = "small-note-in-x" if any(g["grace"] for g in xb["notes"]) else "small-note-not-in-x"
                elif (n["in"], n["midi"]) in xexact:
                    status = "plain-note-in-x"
                elif (n["in"], n["midi"] % 12) in xset:
                    status = "plain-note-in-x-other-octave"
                else:
                    extra = [x for x in xb["notes"] if (x["in"], x["midi"] % 12) not in mset and abs(x["in"] - n["in"]) <= F(1, 4) and not x["grace"]]
                    near = [x for x in xb["notes"] if abs(x["in"] - n["in"]) <= F(1, 16) and min((x["midi"] - n["midi"]) % 12, (n["midi"] - x["midi"]) % 12) <= 2]
                    status = "written-out-in-x" if extra else ("near-note-in-x" if near else "not-placed")
                rows.append(_row(mb, n, xb, status))
    st = dict(stats)
    st["agree_pct"] = round(100 * stats["notes_agree"] / stats["notes_m"], 1) if stats["notes_m"] else None
    st["agree_pitchclass_pct"] = round(100 * stats["notes_agree_pitchclass"] / stats["notes_m"], 1) if stats["notes_m"] else None
    return {"stats": st, "octave_only": octave_only, "differ": differ, "differ_with_sign": differ_sign, "unmatched": unmatched}, rows


def _row(mb, n, xb, status):
    return {"bar": mb["number"], "m_index": mb.get("i"), "voice": n["voice"], "pitch": n.get("pitch") or pname(n["midi"]), "midi": n["midi"],
            "signs": n["orn"] or ["small-note:" + str(n["gk"] or "grace")], "small_note": bool(n["grace"]), "in": str(n["in"]),
            "dur": str(n["dur"]), "x_measure": xb.get("idx") if xb else None, "status": status}


def pname(midi):
    return ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"][midi % 12] + str(midi // 12 - 1)


def compare(Mraw, Xraw, with_signs=True):
    M, X, pairs = match(Mraw, Xraw)
    rep, rows = summarise(M, X, pairs, None, with_signs)
    rep["bars_m"], rep["bars_x"] = len(M), len(X)
    return rep, rows


def _k(s):
    try:
        return int(s)
    except (TypeError, ValueError):
        return 10**9


def dedupe_rows(rows):
    """Signs in the print's bars: a repeat played out repeats each sign; keep one per (bar number, voice, pitch, position, signs)."""
    seen = set()
    out = []
    for r in rows:
        key = (r["bar"], r["voice"], r["midi"], r["in"], tuple(r["signs"]))
        if key in seen:
            continue
        seen.add(key)
        out.append(r)
    return out
