#!/usr/bin/env python3
"""From the manifests written by sources_pass.py: each suite's SOURCE.md and the per-suite tables of
docs/research/KEYBOARD-SUITES-SOURCES-PASS.md (printed to stdout, or written with --tables FILE). Research tooling."""
import argparse
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import suite_config as C  # noqa: E402

OUT = HERE.parent.parent / "data" / "sources"


def short_list(xs, n=10):
    xs = [x for x in xs if x is not None]
    if not xs:
        return "-"
    s = ", ".join(str(x) for x in xs[:n])
    return s + (f" ... (+{len(xs) - n})" if len(xs) > n else "")


def voices_text(layers):
    if not layers:
        return "-"
    tot = sum(layers.values())
    return ", ".join(f"{k} {round(100 * v / tot)}%" for k, v in layers.items())


def halves_text(m):
    if not m["halves"]:
        return "none written out"
    return " + ".join(f'{h["bars"]} (bars {h["print_bars"][0]}-{h["print_bars"][1]})' for h in m["halves"])


def agree_txt(v):
    a = v.get("agree_pct")
    if a is None:
        return "-"
    pc = v.get("agree_pitchclass_pct")
    t = f"{a}%"
    if pc is not None and pc - a > 2:
        t += f" ({pc}% ignoring octave: {v.get('bars_matching_but_an_octave_off', 0)} bars an octave off, a reader or source offset, not verified which)"
    return t


_BASE = [None]


def srcs_of(m):
    """The movement's second-source reports; a share-alike source's lists are read back from check/ (private) for the tables only."""
    out = {}
    for k, v in m.get("sources", {}).items():
        if v.get("detail") and _BASE[0]:
            try:
                full = json.loads((_BASE[0] / v["detail"]).read_text(encoding="utf-8"))["movements"][m["name"]]["report"]
                v = {**full, "private_check": True}
            except (OSError, KeyError, ValueError):
                pass
        out[k] = v
    return out


def best_second(m):
    """The second source for the notes: Mutopia if present, else a MuseScore file with the best agreement."""
    s = srcs_of(m)
    for k, v in s.items():
        if k.startswith("mutopia"):
            return k, v
    return (None, None)


def write_source_md(man, cfg):
    bwv = man["bwv"]
    d = OUT / f"bach-{bwv}"
    _BASE[0] = d
    f0 = man["files"][0]
    lines = [f"# Source: Bach, {man['suite']}, BWV {bwv} (sources pass, D1148)\n"]
    lines.append(f"Fetched 30 November 2026 from PDMX, \"PDMX: A Large-Scale Public Domain MusicXML Dataset for Symbolic Music Processing\" (Zenodo, 2025-06-01, DOI 10.5281/zenodo.15571083; "
                 f"the dataset CC BY 4.0), by `tools/suites/pdmx_fetch.py`. Cut into movements, halves and bars by `tools/suites/sources_pass.py`; the result is `manifest.json` next to this file "
                 f"(a manifest, **not game data**: nothing here is loaded by the game).\n")
    if man["notes_source"]["kind"] == "mutopia":
        lines.append(f"**Notes source (D1148 (1)): Mutopia piece {man['notes_source']['piece']}, public domain**, with verits99's file as the check. The Mutopia `.ly` files are in `mutopia/`.\n")
    lines.append("## Files kept\n")
    lines.append("| file | role | licence | what it is |\n|---|---|---|---|")
    for f in man["files"]:
        what = f.get("title") or f.get("source_named_by_mutopia", "")
        who = f" by {f['user']} (user {f['user_id']}), updated {f['updated']}" if f.get("user") else ""
        if f.get("musescore_is_public_domain_flag") is False:
            who += "; MuseScore's own public-domain flag is false for this file, while PDMX's licence field says cc-zero" + (" (the oddity D1148 (1) names for Partita 1)" if f.get("user") == "verits99" else "")
        if f.get("last_updated_on_mutopia"):
            who += f"; Mutopia {f.get('mutopia_id')}, last updated {f['last_updated_on_mutopia']}"
        lines.append(f"| `{f['file']}` | {f['role']} | {f['licence']} | {what}{who} |")
    lines.append("")
    lines.append(f"MuseScore's own pages answered 403 to this machine, so the licence was **not re-read live**; the record is the dataset's (`license`, `license_conflict`). "
                 f"verits99's file: score page {f0.get('url')}.\n")
    tw = man.get("harpsichord_sound_twin")
    if tw:
        lines.append(f"The same user's twin \"{tw['title']}\" (score {tw['id']}) was compared with the main file: {tw['bars_with_identical_notes']} of {tw['measures_in_main']} measures hold identical notes "
                     f"({tw['measures']} measures in the twin); it is not kept.\n")
    lines.append("## The file's measures and the print's bars\n")
    lines.append("(Halves found by comparing the file's measures with each other, as for BWV 816 (D1085); **not read from the print by eye**. A half is listed by its bars once through; "
                 "bar 0 is an upbeat. The same lists, with the file's measure numbers (from 0), are in `manifest.json`.)\n")
    lines.append("| movement | the file's measures (from 0) | written | once through (print bars) | halves, first time through | metre in file | layers (staff:voice, share of notes) |\n|---|---|---|---|---|---|---|")
    for m in man["movements"]:
        met = ", ".join(x["metre"] for x in m["metres_in_file"]) or "-"
        lines.append(f"| {m['name']} | {m['file_measures'][0]}-{m['file_measures'][1] - 1} | {m['file_measure_count']} | {m['print_bars_once_through']}{' + upbeat' if m['upbeat'] else ''} | {halves_text(m)}{' [' + m['halves_status'] + ']' if m.get('halves_status', '').startswith(('partly', 'not found')) else ''} | {met} | {voices_text(m['layers'])} |")
    lines.append("")
    dc = [m for m in man["movements"] if m.get("written_da_capo_of")]
    if dc:
        lines.append("**Da capo written out in the file:** " + "; ".join(
            f"{m['name']} is a copy of {m['written_da_capo_of']['movement']} ({m['written_da_capo_of']['notes_agreeing_pct']}% of its notes agree in bar, place and pitch)" for m in dc) + ".\n")
    miss = man.get("da_capo_in_print_not_written_out_in_file") or []
    if miss:
        lines.append("**Da capo the print directs but the file does not write out:** " + "; ".join(miss) + " (from the standard lists; not verified against the print).\n")
    lines.append("## Second sources and signs\n")
    any_src = False
    for m in man["movements"]:
        for k, v in srcs_of(m).items():
            if v.get("error"):
                continue
            any_src = True
    if not any_src:
        lines.append("No second source was found for the notes of this suite (Mutopia has none of its movements; no sign-bearing MuseScore file turned up). The notes rest on verits99's file alone, "
                     "and the print must supply every ornament sign.\n")
    else:
        lines.append("| movement | second source | role | notes agreeing | signs once through | small notes | bars differing | bars not matched |\n|---|---|---|---|---|---|---|---|")
        for m in man["movements"]:
            for k, v in srcs_of(m).items():
                if v.get("error"):
                    lines.append(f"| {m['name']} | {k} | - | {v['error']} | | | | |")
                    continue
                if v.get("private_check"):
                    lines.append(f"| {m['name']} | {k} | {v['role']} | {agree_txt(v)} ({v['notes_agreeing']} of {v['notes_in_source']} notes) | {v['signs_once_through']} | {v['small_notes_once_through']} | see check/ | see check/ |")
                    continue
                lines.append(f"| {m['name']} | {k} | {v['role']} | {agree_txt(v)} ({v['notes_agreeing']} of {v['notes_in_source']} notes; {v['bars_in_source']} bars in the source) | {v['signs_once_through']} | {v['small_notes_once_through']} | "
                             f"{short_list(v['bars_differing_not_explained_by_a_sign'], 8)} | {short_list(v['bars_not_matched_after_print_bar'], 6)} |")
        lines.append("\n(\"bars differing\": print bars where the two files disagree and no sign explains it; \"bars not matched\": a bar of the second source that found no bar in verits99's, listed after the print bar it follows.)\n")
    cc = [f for f in man["files"] if "CC BY-SA" in f["licence"] or "Share" in f["licence"] or "ShareAlike" in f["licence"]]
    if cc:
        lines.append("**Share-alike material:** " + "; ".join(f["file"] for f in cc) + " is CC BY-SA. Its files are not stored here; the lists derived from it are in `check/`, a private check, never shipped (D1148 (4)).\n")
    lines.append("## Not verified\n")
    lines.append("- Any note, bar count, half or ornament sign against the print itself (Bach-Gesellschaft, or the 1731 print for the Partitas); only files against files.")
    lines.append("- The licence on MuseScore's own page (403 from this machine).")
    lines.append("- Which version of the text the typesetter followed; the movement words are the typesetter's.")
    (d / "SOURCE.md").write_text("\n".join(lines) + "\n", encoding="utf-8")


def tables(man):
    out = []
    bwv = man["bwv"]
    _BASE[0] = OUT / f"bach-{bwv}"
    out.append(f"### {man['suite']}, BWV {bwv}\n")
    f0 = man["files"][0]
    ns = man["notes_source"]
    out.append(f"Notes: {'Mutopia piece ' + str(ns['piece']) + ' (public domain), verits99 score ' + str(ns['id']) + ' as the check' if ns['kind'] == 'mutopia' else 'verits99 score ' + f0['url'].split('/')[-1] + ' (CC0 by the dataset)'}. Files: `data/sources/bach-{bwv}/`.\n")
    out.append("| Movement | File measures | Print bars once (halves, first time through) | Layers | D1078 fit | Second source: signs, agreement | Bars to read against the print |")
    out.append("|---|---|---|---|---|---|---|")
    for m in man["movements"]:
        halves = halves_text(m)
        if m.get("written_da_capo_of"):
            halves = f"a written-out copy of {m['written_da_capo_of']['movement']} ({m['written_da_capo_of']['notes_agreeing_pct']}% of notes alike)"
        elif m.get("tail_repeats_opening"):
            t = m["tail_repeats_opening"]
            halves += f"; the last {t['bars']} measures repeat the opening (da capo inside?)"
        up = " + upbeat" if m["upbeat"] else ""
        hs = m.get("halves_status", "")
        if hs.startswith("partly") or hs.startswith("not found"):
            halves += f" **[{hs}; once-through count not reliable]**"
        elif m.get("structure_search", "strict") != "strict":
            halves += f" [found with the relaxed search]"
        nl = len(m["layers"])
        srcs = srcs_of(m)
        cells = []
        todo = []
        for k, v in srcs.items():
            if v.get("error"):
                cells.append(f"{k}: not read")
                continue
            tag = "check (CC BY-SA)" if "ShareAlike" in v["licence"] or "Share" in v["licence"] else v["licence"]
            cells.append(f"{k}{' (private check, CC BY-SA)' if v.get('private_check') else ''}: {v['signs_once_through']} signs, {v['small_notes_once_through']} small, {agree_txt(v).split(' (')[0]}{' (' + str(v['agree_pitchclass_pct']) + '% no octave)' if (v.get('agree_pitchclass_pct') or 0) - (v.get('agree_pct') or 0) > 2 else ''}")
            todo += v["bars_differing_not_explained_by_a_sign"] + v["bars_not_matched_after_print_bar"]
        if not srcs:
            cells.append("none (verits99 alone)")
        np = sum(1 for k, v in srcs.items() for s in [v] if s.get("signs_by_status", {}).get("not-placed"))
        todo = sorted({t for t in todo if t is not None})
        read = f"{len(todo)}: {short_list(todo, 8)}" if todo else ("whole movement (single source)" if not srcs else "none flagged")
        out.append(f"| {m['name']} | {m['file_measure_count']} | {m['print_bars_once_through']}{up}: {halves} | {nl}: {voices_text(m['layers'])} | {m['fit']['fit_guess']} ({m['fit']['chords_pct']}% chords, {m['fit']['busiest_hand']} busiest, bass {m['fit']['bass_per_beat']}) | {'<br>'.join(cells)} | {read} |")
    out.append("")
    tc = []
    for m in man["movements"]:
        for c in m["tempo_candidates"]:
            if c["kind"] == "metre":
                tc.append(f"{m['name']}: bar {c['print_bar']} (file measure {c['file_measure']}): metre {c.get('from', '?')} to {c['to']}")
            elif c["kind"] == "word":
                tc.append(f"{m['name']}: bar {c['print_bar']} (file measure {c['file_measure']}): word \"{c['text']}\" (typesetter's)")
            elif c["kind"] == "metronome":
                tc.append(f"{m['name']}: bar {c['print_bar']}: metronome mark {', '.join(c['marks'])} (typesetter's)")
        for k, v in srcs_of(m).items():
            for w in v.get("tempo_words_in_file", []):
                tc.append(f"{m['name']}: bar {w['print_bar']}: word {w['text']} in {k}")
            if v.get("tempo_words_in_ly"):
                tc.append(f"{m['name']}: words in {k}'s LilyPond text: {v['tempo_words_in_ly']}")
    out.append("Tempo candidates found in the files (the typesetters' own marks are noted; none of these is Bach's text until read in the print): " + ("none." if not tc else ""))
    out += [f"- {t}" for t in tc]
    out.append("")
    return "\n".join(out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--tables")
    ap.add_argument("--no-source", action="store_true")
    a = ap.parse_args()
    parts = []
    for k in sorted(C.SUITES):
        man = json.loads((OUT / f"bach-{k}" / "manifest.json").read_text(encoding="utf-8"))
        if not a.no_source:
            write_source_md(man, C.SUITES[k])
        parts.append(tables(man))
    txt = "\n".join(parts)
    if a.tables:
        Path(a.tables).write_text(txt, encoding="utf-8")
    else:
        print(txt)


if __name__ == "__main__":
    main()
