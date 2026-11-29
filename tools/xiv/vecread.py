"""
XIV: read the notes of a vector score PDF (exported by Sibelius or Finale with a Sonata-compatible music font: Opus,
Helsinki, Maestro), without optical recognition. Noteheads, clefs, accidentals, flags, rests and dots are font
glyphs with exact positions; staff lines, stems, bar lines and beams are vector shapes. The reader turns them into
notes: voice, onset and duration in quarters from bar 1, MIDI pitch.

It is checked, not trusted: the completions it is used on print Bach's bars 1-239 before their own, so their notes
there must reproduce the fragment (tools/xiv/vecread-check.ts compares them with data/touch/pieces.json).

Needs pdfminer.six (pip install pdfminer.six; not a dependency of the game).

usage: python3 tools/xiv/vecread.py <score.pdf> --staves N [--voices-per-staff 1|2] [--bar 4] [--first-bar 1] > notes.json
Output: {"bars": [[n, onset], ...], "notes": [[voice, onset, dur, midi], ...], "warnings": [...]}
"""
import json, sys, argparse
from collections import defaultdict
from pdfminer.high_level import extract_pages
from pdfminer.layout import LTChar, LTLine, LTRect, LTCurve

HEADS = {"œ": 1.0, "˙": 2.0, "w": 4.0}
RESTS = {"Œ": 1.0, "‰": 0.5, "≈": 0.25, "Ó": 2.0, "î": 4.0}
WHOLE_BAR_REST = "∑"
FLAGS_UP = {"j": 1, "K": 2, "L": 3}  # eighth, sixteenth, thirty-second (stem up)
FLAGS_DN = {"J": 1, "k": 2, "l": 3}
ACC = {"#": 1, "b": -1, "n": 0, "Ü": 2, "º": -2}
# Clef glyph -> (diatonic step of the line the glyph's origin sits on). Steps: C4 = 28 (7 * octave + letter index).
CLEFS = {"&": 7 * 4 + 4, "V": 7 * 3 + 4, "?": 7 * 3 + 3, "B": 7 * 4 + 0}
LETTER_PC = [0, 2, 4, 5, 7, 9, 11]


def walk(o, chars, lines, shapes):
    if isinstance(o, LTChar):
        chars.append(o)
    elif isinstance(o, LTLine):
        lines.append(o)
    elif isinstance(o, (LTRect, LTCurve)):
        shapes.append(o)
    if hasattr(o, "__iter__"):
        for c in o:
            walk(c, chars, lines, shapes)


def staves_of(lines):
    hz = sorted({(round(l.y0, 2), round(l.x0), round(l.x1)) for l in lines if abs(l.y1 - l.y0) < 0.6 and l.x1 - l.x0 > 60}, key=lambda t: (-t[0], t[1]))
    ys = sorted({t[0] for t in hz}, reverse=True)
    out, i = [], 0
    while i + 4 < len(ys):
        five = ys[i:i + 5]
        gaps = [five[k] - five[k + 1] for k in range(4)]
        if max(gaps) - min(gaps) < 0.3 and 2 < gaps[0] < 12:
            xs = [t for t in hz if t[0] == five[0]]
            out.append({"top": five[0], "bot": five[4], "s": (five[0] - five[4]) / 4, "x0": min(t[1] for t in xs), "x1": max(t[2] for t in xs)})
            i += 5
        else:
            i += 1
    return out


def origin(c):
    return c.matrix[4], c.matrix[5]


def separate(notes, nv):
    """Voices for a keyboard score: at each onset the new notes, highest first, go to the free voices (those whose
    last note has ended) so that pitch order is kept against the voices still sounding and the leaps are smallest."""
    from itertools import combinations
    by_on = defaultdict(list)
    for n in notes:
        by_on[round(n[1], 6)].append(n)
    last = [None] * nv  # (pitch, end)
    for on in sorted(by_on):
        new = sorted(by_on[on], key=lambda n: -n[3])
        # Unisons and doublings in one staff (two voices on one note): keep them, they are two voices.
        free = [v for v in range(nv) if last[v] is None or last[v][1] <= on + 1e-6]
        busy = {v: last[v][0] for v in range(nv) if v not in free}
        best, bc = None, 1e18
        if len(new) > len(free):
            new = new[: len(free)]
        for combo in combinations(free, len(new)):
            cost = 0.0
            for v, n in zip(combo, new):
                if last[v] is not None:
                    cost += abs(n[3] - last[v][0])
                else:
                    cost += abs(n[3] - [74, 65, 58, 50, 74, 65, 58, 50][v % 8]) / 2
                for bv, bp in busy.items():
                    if bv < v and n[3] > bp:
                        cost += 40
                    if bv > v and n[3] < bp:
                        cost += 40
            if cost < bc:
                best, bc = combo, cost
        for v, n in zip(best or [], new):
            n[0] = v
            last[v] = (n[3], on + n[2])
    notes[:] = [n for n in notes if n[0] >= 0]


def read(path, nstaves, vps, barlen, first_bar):
    warnings = []
    notes_out = []  # (voice, onset, dur, midi, tie_fwd, tie_back)
    bars_out = []
    bar_no = first_bar
    tie_carry = {}  # voice -> midi of a note tied over a system break
    main_size = None
    clef_state = {}  # staff index in system -> current clef glyph (persists across systems)
    for pno, page in enumerate(extract_pages(path)):
        chars, lines, shapes = [], [], []
        walk(page, chars, lines, shapes)
        staves = staves_of(lines)
        if not staves:
            continue
        if len(staves) % nstaves:
            warnings.append(f"page {pno + 1}: {len(staves)} staves, not a multiple of {nstaves}")
            continue
        sizes = sorted(c.size for c in chars if c.get_text() in HEADS)
        if sizes:
            main_size = sizes[len(sizes) // 2]
        def gstaff(y, staves=staves):
            best, bd = None, 1e9
            for g, st in enumerate(staves):
                d = 0 if st["bot"] <= y <= st["top"] else min(abs(y - st["top"]), abs(y - st["bot"]))
                if d < bd:
                    best, bd = g, d
            return best if bd < 9 * staves[0]["s"] else None

        for si in range(0, len(staves), nstaves):
            system = staves[si:si + nstaves]
            s = system[0]["s"]
            top, bot = system[0]["top"], system[-1]["bot"]

            def staff_of(y):
                g = gstaff(y)
                return g - si if g is not None and si <= g < si + nstaves else None

            in_sys = lambda y: staff_of(y) is not None
            sc = [c for c in chars if in_sys(origin(c)[1]) and system[0]["x0"] - 5 < origin(c)[0] < system[0]["x1"] + 5]
            vl = [l for l in lines if abs(l.x1 - l.x0) < 0.6 and in_sys((l.y0 + l.y1) / 2)]
            # Bar lines: vertical lines from a staff's bottom line to a staff's top line (the same or an upper staff).
            barx = defaultdict(list)
            for l in vl:
                for k, st in enumerate(system):
                    if abs(l.y0 - st["bot"]) < 0.4:
                        for k2 in range(k + 1):
                            if abs(l.y1 - system[k2]["top"]) < 0.4:
                                for k3 in range(k2, k + 1):
                                    barx[k3].append(l.x0)
            # The system's bar lines: those at the same x in every staff (or drawn through the system).
            cols = sorted({round(x, 0) for k in barx for x in barx[k]})
            sysbars = [x for x in cols if all(any(abs(x - bx) < 1.5 for bx in barx.get(k, [])) for k in range(nstaves))]
            # Merge double bar lines.
            merged = []
            for x in sysbars:
                if merged and x - merged[-1] < 3 * s:
                    merged[-1] = x
                else:
                    merged.append(x)
            sysbars = merged
            heads, hseen = [], set()
            for c in sc:
                if c.get_text() in HEADS and c.size >= 0.85 * main_size:
                    key = (round(origin(c)[0], 1), round(origin(c)[1], 1))
                    if key not in hseen:  # some exports draw a head twice
                        hseen.add(key)
                        heads.append(c)
            head_x0 = min((origin(c)[0] for c in heads), default=system[0]["x1"])
            # Clefs: (x, glyph) per staff; the clef at the system's start, and changes.
            clefs = defaultdict(list)
            for c in sc:
                if c.get_text() in CLEFS:
                    k = staff_of(origin(c)[1])
                    if k is not None and -3 <= (origin(c)[1] - system[k]["bot"]) / (s / 2) <= 11 and c.size >= 0.55 * main_size:
                        clefs[k].append((origin(c)[0], c.get_text(), origin(c)[1]))
            # Key signature: accidentals before the first notehead of the system that no notehead follows closely.
            keysig = defaultdict(dict)
            for c in sc:
                if c.get_text() in ("#", "b") and origin(c)[0] < head_x0:
                    k = staff_of(origin(c)[1])
                    if k is None or not clefs[k]:
                        continue
                    cx, cg, cy = min(clefs[k])
                    if origin(c)[0] < cx:
                        continue
                    step = CLEFS[cg] + round((origin(c)[1] - cy) / (s / 2))
                    keysig[k][step % 7] = ACC[c.get_text()]
            # Beams: straight shapes wider than a space, not arcs.
            beams = []
            seen = set()
            for sh in shapes:
                if not in_sys((sh.y0 + sh.y1) / 2) or sh.x1 - sh.x0 < 0.8 * s:
                    continue
                pts = getattr(sh, "pts", [])
                key = (round(sh.x0, 1), round(sh.y0, 1), round(sh.x1, 1), round(sh.y1, 1))
                if key in seen:
                    continue
                if len(pts) > 6:
                    continue  # an arc: tie or slur
                if sh.y1 - sh.y0 > 0.6 * (sh.x1 - sh.x0) + 2.5:
                    continue
                seen.add(key)
                # The beam's centre line from its points.
                if pts:
                    xs = [p[0] for p in pts]
                    left = [p for p in pts if p[0] < min(xs) + 0.5]
                    right = [p for p in pts if p[0] > max(xs) - 0.5]
                    yl = sum(p[1] for p in left) / len(left)
                    yr = sum(p[1] for p in right) / len(right)
                else:
                    yl = yr = (sh.y0 + sh.y1) / 2
                beams.append((sh.x0, sh.x1, yl, yr))
            arcs = []
            for sh in shapes:
                pts = getattr(sh, "pts", [])
                if len(pts) > 6 and in_sys((sh.y0 + sh.y1) / 2) and sh.x1 - sh.x0 > s:
                    key = (round(sh.x0, 1), round(sh.y0, 1), round(sh.x1, 1))
                    if key not in seen:
                        seen.add(key)
                        arcs.append(sh)
            stems = [l for l in vl if not any(abs(l.x0 - bx) < 1 for bx in sysbars)]

            # Events per staff.
            events = defaultdict(list)  # staff -> list of dict
            for h in heads:
                hx, hy = origin(h)
                k = staff_of(hy)
                if k is None:
                    continue
                w = h.x1 - h.x0
                # Stem: a vertical line at the head's left or right edge with one end at the head.
                stem, up = None, None
                for l in stems:
                    if abs(l.x0 - h.x1) < 1.2 and abs(l.y0 - hy) < 0.8 * s and l.y1 > hy + s:
                        stem, up = l, True
                        break
                    if abs(l.x0 - h.x0) < 1.2 and abs(l.y1 - hy) < 0.8 * s and l.y0 < hy - s:
                        stem, up = l, False
                        break
                base = HEADS[h.get_text()]
                nflag = 0
                if base == 1.0 and stem is not None:
                    end = stem.y1 if up else stem.y0
                    sx = stem.x0
                    for (bx0, bx1, yl, yr) in beams:
                        if bx0 - 1 <= sx <= bx1 + 1:
                            y = yl + (yr - yl) * ((sx - bx0) / max(bx1 - bx0, 1e-6))
                            if abs(y - end) < 3.2 * s and ((up and y <= end + s) or (not up and y >= end - s)):
                                nflag += 1
                    for c in sc:
                        t = c.get_text()
                        cx, cy = origin(c)
                        if up and t in FLAGS_UP and abs(cx - sx) < 1.5 * s and abs(cy - end) < 2 * s:
                            nflag = max(nflag, FLAGS_UP[t])
                        if not up and t in FLAGS_DN and abs(cx - sx) < 1.5 * s and abs(cy - end) < 2 * s:
                            nflag = max(nflag, FLAGS_DN[t])
                dur = base / (2 ** nflag)
                ndots = sum(1 for c in sc if c.get_text() == "." and h.x1 + 0.3 < origin(c)[0] < h.x1 + 2.2 * s and abs(origin(c)[1] - hy) <= 0.6 * s)
                dur = dur * (1.5 if ndots == 1 else 1.75 if ndots >= 2 else 1)
                # Local accidental: a glyph just left of the head at the same height.
                acc = None
                for c in sc:
                    if c.get_text() in ACC and 0 < h.x0 - c.x1 < 1.8 * s and abs(origin(c)[1] - hy) < 0.3 * s:
                        acc = ACC[c.get_text()]
                events[k].append({"kind": "note", "x": hx, "y": hy, "dur": dur, "up": up, "acc": acc, "w": w, "h": h})
            wbr = [origin(c) for c in sc if c.get_text() == WHOLE_BAR_REST]
            for c in sc:
                t = c.get_text()
                if t != WHOLE_BAR_REST and any(abs(origin(c)[0] - wx) < 1.5 and abs(origin(c)[1] - wy) < 2 * s for wx, wy in wbr):
                    continue  # drawn together with a whole-bar rest (Opus)
                if t in RESTS or t == WHOLE_BAR_REST:
                    if c.size < 0.85 * main_size:
                        continue
                    k = staff_of(origin(c)[1])
                    if k is None:
                        continue
                    dur = barlen if t == WHOLE_BAR_REST else RESTS[t]
                    if any(d.get_text() == "." and c.x1 < origin(d)[0] < c.x1 + 2 * s and abs(origin(d)[1] - origin(c)[1]) < 1.5 * s for d in sc):
                        dur *= 1.5
                    events[k].append({"kind": "rest", "x": origin(c)[0], "y": origin(c)[1], "dur": dur, "whole_bar": t == WHOLE_BAR_REST})

            # Pitch of each note: clef in force at its x, key signature, accidentals in force in the bar.
            edges = [system[0]["x0"]] + sysbars
            if sysbars and system[0]["x1"] - sysbars[-1] > 4 * s:
                edges.append(system[0]["x1"])
            nb = len(edges) - 1
            for k in range(nstaves):
                cl = sorted(clefs[k])
                for ev in events[k]:
                    if ev["kind"] != "note":
                        continue
                    before = [c for c in cl if c[0] < ev["x"]]
                    if before:
                        cx, cg, cy = before[-1]
                        clef_state[k] = (cg, cy - system[k]["bot"])
                    if k not in clef_state:
                        warnings.append(f"page {pno + 1}: staff {k} without clef")
                        ev["step"] = None
                        continue
                    cg, off = clef_state[k]
                    ev["step"] = CLEFS[cg] + round((ev["y"] - (system[k]["bot"] + off)) / (s / 2))
            # Bars: onsets by columns across all staves. Events at one x form a column; the next column starts at the
            # earliest end, after the current column's time, of the events begun so far (each voice is contiguous).
            for b in range(nb):
                xa, xb = edges[b], edges[b + 1]
                evs = [(k, e) for k in range(nstaves) for e in events[k] if xa < e["x"] < xb and not e.get("whole_bar")]
                if not evs and not any(xa < e["x"] < xb for k in range(nstaves) for e in events[k]):
                    continue  # the space before a system's first bar line (clef, key), or an empty strip
                onset0 = (bar_no - 1) * barlen
                evs.sort(key=lambda ke: ke[1]["x"])
                columns = []
                for ke in evs:
                    if columns and abs(ke[1]["x"] - columns[-1][0][1]["x"]) < 0.8 * s:
                        columns[-1].append(ke)
                    else:
                        columns.append([ke])
                t, ends, ok = 0.0, [], True
                if not columns:
                    bars_out.append([bar_no, onset0]); bar_no += 1
                    continue
                # Keyboard scores: per staff, read the bar as one line (chords by x) or as two lines split by stem
                # direction; keep whichever fills the bar exactly. Columns from those lines time the rest.
                solved = {}
                if vps == 2:
                    for k in range(nstaves):
                        sev = sorted([e for e in events[k] if xa < e["x"] < xb and not e.get("whole_bar")], key=lambda e: e["x"])
                        if not sev:
                            continue
                        mid = (system[k]["top"] + system[k]["bot"]) / 2
                        def up_of(e):
                            if e.get("up") is not None:
                                return e["up"]
                            return e["y"] > mid
                        def stream(evs):
                            seq = []
                            for e in evs:
                                if seq and abs(e["x"] - seq[-1][0]["x"]) < 0.6 * s:
                                    seq[-1].append(e)
                                else:
                                    seq.append([e])
                            t, out = 0.0, []
                            for ch in seq:
                                for e in ch:
                                    out.append((e, t))
                                t += min(e["dur"] for e in ch)
                            return out, t
                        one, t1 = stream(sev)
                        ups, tu = stream([e for e in sev if up_of(e)])
                        dns, td = stream([e for e in sev if not up_of(e)])
                        if abs(tu - barlen) < 1e-6 and (abs(td - barlen) < 1e-6 or not dns) and ups and dns:
                            for e, t in ups + dns:
                                solved[id(e)] = t
                        elif abs(t1 - barlen) < 1e-6:
                            for e, t in one:
                                solved[id(e)] = t
                        elif abs(tu - barlen) < 1e-6 and ups:
                            for e, t in ups:
                                solved[id(e)] = t
                        elif abs(td - barlen) < 1e-6 and dns:
                            for e, t in dns:
                                solved[id(e)] = t
                if solved:
                    xt = {}
                    for k, e in evs:
                        if id(e) in solved:
                            xt.setdefault(round(e["x"]), solved[id(e)])
                    for k, e in evs:
                        if id(e) in solved:
                            e["t"] = solved[id(e)]
                        else:
                            near = min(xt, key=lambda x: abs(x - e["x"]))
                            e["t"] = xt[near] if abs(near - e["x"]) < 1.5 * s else None
                    unsolved = [e for k, e in evs if e.get("t") is None]
                    if unsolved:
                        warnings.append(f"bar {bar_no}: {len(unsolved)} events untimed")
                    columns = []
                for col in columns:
                    for k, e in col:
                        e["t"] = t
                        ends.append(t + (barlen if e.get("whole_bar") else e["dur"]))
                    later = [x for x in ends if x > t + 1e-6]
                    t = min(later) if later else t
                if ends and abs(max(ends) - barlen) > 1e-6:
                    warnings.append(f"bar {bar_no}: events end at {max(ends)} (bar {barlen})")
                for k in range(nstaves):
                    inforce = {}
                    for e in sorted([e for e in events[k] if xa < e["x"] < xb and e["kind"] == "note"], key=lambda e: e["x"]):
                        if e.get("step") is None or e.get("t") is None:
                            continue
                        st = e["step"]
                        if e["acc"] is not None:
                            inforce[st] = e["acc"]
                        alt = inforce.get(st, keysig[k].get(st % 7, 0))
                        midi = 12 * (st // 7 + 1) + LETTER_PC[st % 7] + alt
                        v = k if vps == 1 else -1
                        notes_out.append([v, onset0 + e["t"], e["dur"], midi, e["x"], e["y"], k, pno])
                bars_out.append([bar_no, onset0])
                bar_no += 1
            # Ties: arcs from one head to the next head at the same pitch in the same staff.
            for a in arcs:
                k = staff_of((a.y0 + a.y1) / 2)
                if k is None:
                    continue
                staff_notes = [n for n in notes_out if n[7] == pno and n[6] == k and system[k]["bot"] - 8 * s < n[5] < system[k]["top"] + 8 * s]
                left = [n for n in staff_notes if abs(n[4] - a.x0) < 2.2 * s]
                right = [n for n in staff_notes if abs(n[4] - a.x1) < 2.2 * s and n[4] > a.x0 + s]
                for L in left:
                    for R in right:
                        if L[3] == R[3] and abs(L[1] + L[2] - R[1]) < 1e-6:
                            L.append("tie")
    if vps == 2:
        separate(notes_out, nstaves * 2)
    # Merge tied notes (the second note extends the first), per voice.
    notes_out.sort(key=lambda n: (n[0], n[1]))
    merged = []
    for n in notes_out:
        prev = merged[-1] if merged else None
        if prev and prev[0] == n[0] and prev[3] == n[3] and "tie" in prev[8:] and abs(prev[1] + prev[2] - n[1]) < 1e-6:
            prev[2] += n[2]
            prev[:] = prev[:8] + [x for x in n[8:]]
            continue
        merged.append(n)
    return {"bars": bars_out, "notes": [[n[0], n[1], n[2], n[3]] for n in merged], "warnings": warnings}


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("pdf")
    ap.add_argument("--staves", type=int, required=True)
    ap.add_argument("--voices-per-staff", type=int, default=1)
    ap.add_argument("--bar", type=float, default=4.0)
    ap.add_argument("--first-bar", type=int, default=1)
    ap.add_argument("--transpose", default="0,0,0,0", help="semitones per voice, written to sounding")
    a = ap.parse_args()
    r = read(a.pdf, a.staves, a.voices_per_staff, a.bar, a.first_bar)
    tr = [int(x) for x in a.transpose.split(",")]
    for n in r["notes"]:
        n[3] += tr[n[0]] if n[0] < len(tr) else 0
    print(json.dumps(r))
