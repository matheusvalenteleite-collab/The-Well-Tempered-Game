#!/usr/bin/env python3
"""A movement's record for the manifest: halves, print-bar numbering, tempo candidates, voices, fit guess (research tooling)."""
import re
from fractions import Fraction as F

import xmlsuite as X

TEMPO_WORD = re.compile(r"adagio|andante|allegro|presto|vivace|largo|lento|grave|moderato|\btempo\b|rit\b|ritard|rall|fermata|a tempo|alla breve|assai|piano|forte", re.I)


def _nonempty(b):
    return any(not n["grace"] for n in b["notes"])


def print_map(bars, st):
    """Map each measure idx of the movement to (print bar, pass). Upbeat measure = bar 0. Empty measures get None.
    Once-through order: upbeat, then each repeated block's first pass, each single stretch's non-empty bars."""
    out = {}
    byidx = {b["idx"]: b for b in bars}
    n = 0
    first = bars[0]["idx"] if bars else 0
    if st["upbeat"]:
        out[first] = (0, 1)
    for seg in st["segments"]:
        if seg["kind"] == "single":
            for idx in range(*seg["range"]):
                if idx in out:
                    continue
                if _nonempty(byidx[idx]):
                    n += 1
                    out[idx] = (n, 1)
                else:
                    out[idx] = (None, 1)
        else:
            a, e = seg["first_pass"]
            L = seg["len"]
            for p in range(seg["passes"]):
                for k in range(L):
                    idx = a + p * L + k
                    out[idx] = (n + k + 1, p + 1)
            n += L
    return out, n


def da_capo_tail(bars, start=0, min_len=8):
    """Does the movement end with a copy of its opening? Returns [tail_start_idx, opening_start_idx, length, share] or None."""
    n = len(bars)
    best = None
    for t in range(n // 2, n - min_len + 1):
        L = n - t
        if L < min_len:
            continue
        agree = sum(1 for k in range(L) if X.sim(bars[t + k], bars[start + k]) >= 0.85)
        if agree >= 0.9 * L and (best is None or L > best[2]):
            best = [bars[t]["idx"], bars[start]["idx"], L, round(agree / L, 2)]
    return best


def tempo_candidates(bars, st, pmap, movement_words):
    """Everything in the file that could be a tempo or metre change inside the movement: time-signature changes, tempo words, metronome marks."""
    out = []
    # metre changes that last only a bar or two (an upbeat written as its own short bar) are the typesetter's layout, not a change of metre
    runs = []
    for b in bars:
        t = b["time"]
        if t and (not runs or runs[-1][1] != t):
            runs.append([b["idx"], t, 0])
        if runs:
            runs[-1][2] += 1
    keep = {}
    prev_time = None
    for r in runs:
        if r[2] > 2:
            if prev_time and r[1] != prev_time:
                keep[r[0]] = prev_time
            prev_time = r[1]
    first = bars[0]["idx"]
    for b in bars:
        t = b["time"]
        if b["idx"] in keep:
            pb = pmap.get(b["idx"], (None, None))
            out.append({"kind": "metre", "file_measure": b["idx"], "print_bar": pb[0], "pass": pb[1], "from": f"{keep[b['idx']][0]}/{keep[b['idx']][1]}", "to": f"{t[0]}/{t[1]}"})
        words = [w for w in b["words"] if X.norm(w) not in movement_words]
        for w in words:
            if TEMPO_WORD.search(w) and len(w) < 40:
                pb = pmap.get(b["idx"], (None, None))
                out.append({"kind": "word", "file_measure": b["idx"], "print_bar": pb[0], "pass": pb[1], "text": w})
        if b["tempo"] and b["idx"] != first:
            pb = pmap.get(b["idx"], (None, None))
            out.append({"kind": "metronome", "file_measure": b["idx"], "print_bar": pb[0], "pass": pb[1], "marks": b["tempo"]})
    return out


FREE = ("prelude", "praeludium", "praeambulum", "fantasia", "sinfonia", "toccata", "ouverture", "rondeaux", "capriccio")


def _uncovered(bars, st):
    """Non-empty measures that sit in no written-out repeat (the upbeat measure and one closing bar are not counted)."""
    byidx = {b["idx"]: b for b in bars}
    n = 0
    for seg in st["segments"]:
        if seg["kind"] == "single":
            n += sum(1 for i in range(*seg["range"]) if _nonempty(byidx[i]))
    return n


def movement_record(name, bars, all_names_norm, first_name_word=True):
    expects = not X.norm(name).startswith(FREE) and "dacapo" not in X.norm(name)
    st = X.structure(bars)
    tol = "strict"
    unc = _uncovered(bars, st)
    if expects and unc > 2:
        st2 = X.structure(bars, bar_sim=0.7, share=0.7)
        u2 = _uncovered(bars, st2)
        if u2 < unc:
            st, unc, tol = st2, u2, "relaxed (bars alike at 70%, 70% of a block)"
    pmap, once = print_map(bars, st)
    vs, tot = X.voices(bars)
    fit = X.fit_stats(bars)
    ms = X.metres(bars)
    if bars[0]["metre"] and (not ms or ms[0][0] != bars[0]["idx"]):
        ms = [(bars[0]["idx"], bars[0]["metre"])] + ms
    halves = []
    for k, seg in enumerate([s for s in st["segments"] if s["kind"] == "repeated"], 1):
        a, e = seg["first_pass"]
        a_print = pmap.get(a, (None,))[0]
        e_print = pmap.get(e - 1, (None,))[0]
        start_file = a
        if k == 1 and st["upbeat"]:
            start_file = bars[0]["idx"]
        halves.append({"half": k, "bars": seg["len"], "print_bars": [0 if (k == 1 and st["upbeat"]) else a_print, e_print],
                       "file_first_pass": [start_file, e], "file_second_pass": seg["second_pass"], "passes_written": seg["passes"],
                       "print_bars_differing_between_passes": [pmap[i][0] for i in seg["differ_between_passes"] if i in pmap]})
    singles = [{"file_range": s["range"], "print_bars": [pmap.get(s["range"][0], (None,))[0], pmap.get(s["range"][1] - 1, (None,))[0]]}
               for s in st["segments"] if s["kind"] == "single"]
    # a trailing single stretch that holds only empty measures is not music
    singles = [s for s in singles if any(_nonempty(b) for b in bars if s["file_range"][0] <= b["idx"] < s["file_range"][1])]
    rec = {
        "name": name,
        "file_measures": [bars[0]["idx"], bars[-1]["idx"] + 1],
        "file_measure_count": len(bars),
        "metres_in_file": [{"file_measure": i, "metre": f"{t[0]}/{t[1]}"} for i, t in ms],
        "upbeat": st["upbeat"],
        "print_bars_once_through": once,
        "halves": halves,
        "unrepeated_stretches": singles,
        "empty_measures": st["empty_measures"],
        "layers": vs,
        "notes_counted": tot,
        "fit": fit,
    }
    # a movement in the file with no halves found is a free movement (prelude, fantasia, toccata, capriccio ...) or one the search missed
    rec["halves_found"] = bool(halves)
    rec["expects_halves"] = expects
    rec["bars_not_in_a_written_out_repeat"] = unc
    rec["structure_search"] = tol
    if not expects:
        rec["halves_status"] = "free movement (no halves expected)" if not halves else "free movement; written-out repeats found, check"
    elif halves and unc <= 2:
        rec["halves_status"] = "found"
    elif halves:
        rec["halves_status"] = f"partly found: {unc} bars sit in no written-out repeat"
    else:
        rec["halves_status"] = "not found (the file may write each half once, or vary its repeats)"
    dc = da_capo_tail(bars)
    if dc:
        rec["tail_repeats_opening"] = {"tail_from_file_measure": dc[0], "opening_at_file_measure": dc[1], "bars": dc[2], "share_of_bars_alike": dc[3]}
    rec["tempo_candidates"] = tempo_candidates(bars, st, pmap, all_names_norm)
    return rec, pmap
