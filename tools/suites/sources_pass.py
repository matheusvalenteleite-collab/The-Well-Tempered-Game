#!/usr/bin/env python3
"""The sources pass for the 17 remaining keyboard suites (D1148). Research tooling; not part of the game build.

    python3 -I tools/suites/sources_pass.py --raw RAWDIR --work WORKDIR [--suites 806,807,...]

RAWDIR holds mxl/<score id>.mxl and metadata/<score id>.json (made by pdmx_fetch.py); WORKDIR is a scratch folder for the Mutopia downloads.
For each suite it writes, under data/sources/bach-<bwv>/:
  pdmx/            verits99's file with its MuseScore metadata (and the second-source MuseScore files that carry signs)
  mutopia/         Mutopia's .ly files, ONLY where the piece is public domain
  manifest.json    movements, halves, print bars, voices, fit guess, tempo candidates, and one report per second source
  signs/           lists of the print's ornament signs from public-domain or CC0 sources, lined up with verits99's notes
  check/           lists derived from CC BY-SA Mutopia files: a private check, never shippable (with a NOTE)
Only derived lists are written for CC BY-SA sources; their files are not stored.
"""
import argparse
import hashlib
import json
import re
import shutil
import subprocess
import sys
import zipfile
from collections import Counter
from datetime import date
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import align as A  # noqa: E402
import movements as Mv  # noqa: E402
import suite_config as C  # noqa: E402
import xmlsuite as X  # noqa: E402

REPO = HERE.parent.parent
OUT = REPO / "data" / "sources"
PAGE = "https://www.mutopiaproject.org/cgibin/piece-info.cgi?id={}"
LY_TEMPO = re.compile(r'"([^"]{0,40}(?:adagio|allegro|andante|presto|grave|largo|lento|vivace|allegretto|tempo|rit|rall|fermata|alla breve)[^"]{0,30})"', re.I)


def curl(url, dest=None):
    cmd = ["curl", "-sfL", "-m", "120", url] + (["-o", str(dest)] if dest else [])
    return subprocess.run(cmd, capture_output=True, check=True).stdout


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def fetch_mutopia(piece, work):
    """Piece page + the .ly zip (or the single .ly). Returns {dir, page, urls, licence, source, maintainer, files}."""
    d = Path(work) / f"mutopia-{piece}"
    d.mkdir(parents=True, exist_ok=True)
    html = curl(PAGE.format(piece)).decode("utf-8", "replace")
    text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html))
    urls = re.findall(r'href="([^"]*(?:lys\.zip|\.ly))"', html)
    info = {"piece": piece, "page": PAGE.format(piece), "dir": str(d), "urls": urls[:1]}
    for k, pat in [("licence", r"Copyright:\s*(Public Domain|Creative Commons [A-Za-z\- ]+ \d\.\d)"),
                   ("source", r"Source:\s*(.+?)(?=\s+Copyright:)"),
                   ("typeset_by", r"(?:Typeset by|Entered by|Maintainer)[: ]+([A-Za-z. ]+?)(?=\s+(?:Last|Source|Style|Copyright|Instrument|Music ID))"),
                   ("last_updated", r"Last updated:\s*([0-9]{4}/[A-Za-z]{3}/[0-9]{1,2})"), ("music_id", r"Music ID Number:\s*(\S+)")]:
        m = re.search(pat, text)
        info[k] = m.group(1).strip() if m else "not read"
    f = d / urls[0].split("/")[-1]
    if not f.exists():
        curl(urls[0], f)
    info["download_sha256"] = sha(f)
    if f.suffix == ".zip":
        zipfile.ZipFile(f).extractall(d)
    return info


def ly_tempo_words(path):
    try:
        t = Path(path).read_text(encoding="utf-8", errors="replace")
    except OSError:
        return []
    return sorted({m.group(1).strip() for m in LY_TEMPO.finditer(t)})


def load_meta(raw, sid):
    d = json.loads((Path(raw) / "metadata" / f"{sid}.json").read_text(encoding="utf-8"))["data"]["score"]
    return d


def meta_summary(d):
    return {"id": d["id"], "title": d["title"], "user": d["user"]["name"], "user_id": d["user"]["id"], "url": d["url"], "updated": date.fromtimestamp(d["date_updated"]).isoformat(),
            "musescore_is_public_domain_flag": d.get("is_public_domain")}


def cut_suite(cfg, bars):
    marks = [i for _, i in X.auto_marks(bars)]
    for _, idx in C.STARTS.get(int(cfg["key"]), {}).items():
        marks.append(idx)
    marks = sorted(set(marks))
    names = cfg["movements"]
    if len(marks) != len(names):
        raise SystemExit(f'{cfg["key"]}: {len(marks)} movement starts found, {len(names)} expected: {marks}')
    cuts = []
    for k, (n, a) in enumerate(zip(names, marks)):
        e = marks[k + 1] if k + 1 < len(marks) else len(bars)
        cuts.append((n, a, e))
    return cuts


def twin_check(raw, cfg, sel, bars):
    """The same user's "Harpsichord sound" twin of the file: do the two hold the same notes?"""
    twins = [t for t in sel if re.search(r"BWV\s*" + cfg["key"] + r"\b", t["title"]) and "harpsichord sound" in t["title"].lower() and "415" in t["title"]
             and "triplet" not in t["title"].lower()]
    if not twins:
        return None
    t = twins[0]
    tb = X.read_xml(Path(raw) / "mxl" / f'{t["id"]}.mxl')
    n = min(len(bars), len(tb))
    same = sum(1 for i in range(n) if X.sim(bars[i], tb[i]) >= 0.9999)
    return {"id": t["id"], "title": t["title"], "measures": len(tb), "measures_in_main": len(bars), "bars_with_identical_notes": same}


def split_attribution(M, X_, pairs, ranges):
    """Which movement does each M bar belong to? By the movement of the X bar it matched; an unmatched bar follows the bar before it."""
    owner = {}
    cur = None
    for i, j, s in pairs:
        if j is not None and s > 0.3:
            for name, (a, e) in ranges.items():
                if a <= X_[j].get("idx", -1) < e:
                    cur = name
                    break
        owner[i] = cur
    # leading unmatched bars follow the first owner
    first = next((o for o in owner.values() if o), None)
    return {i: (o or first) for i, o in owner.items()}


def report_for(M, Xb, pairs, owner, name, rng, pmap, label, role, licence, extra=None):
    keep = {i for i, o in owner.items() if o == name}
    rep, rows = A.summarise(M, Xb, pairs, keep, True)
    # map to print bars of verits99's movement
    jof = {i: j for i, j, _ in pairs}

    def pb_ij(i, j):
        if j is None:
            # follow the previous matched bar
            k = i
            while k >= 0 and jof.get(k) is None:
                k -= 1
            j = jof.get(k)
            if j is None:
                return None
        idx = Xb[j].get("idx")
        return pmap.get(idx, (None, None))[0]

    differ = sorted({pb_ij(i, j) for i, j in rep["differ"] if pb_ij(i, j) is not None})
    differ_sign = sorted({pb_ij(i, j) for i, j in rep["differ_with_sign"] if pb_ij(i, j) is not None})
    unmatched = sorted({pb_ij(i, None) for i in rep["unmatched"] if pb_ij(i, None) is not None})
    # signs once through
    seen = set()
    sign_rows = []
    for r in rows:
        idx = r["x_measure"]
        pb, ps = pmap.get(idx, (None, None)) if idx is not None else (None, None)
        key = (pb, r["midi"], r["in"], tuple(r["signs"]), r["small_note"])
        if idx is not None and key in seen:
            continue
        seen.add(key)
        sign_rows.append({"print_bar": pb, "pass_in_file": ps, "file_measure": idx, "voice": r["voice"], "pitch": r["pitch"], "signs": r["signs"],
                          "small_note": r["small_note"], "in_bar": r["in"], "dur": r["dur"], "status": r["status"]})
    signs = [r for r in sign_rows if not r["small_note"]]
    smalls = [r for r in sign_rows if r["small_note"]]
    st = rep["stats"]
    out = {"source": label, "role": role, "licence": licence, "bars_in_source": st.get("bars_m", 0), "movement_measures_in_verits99": rng[1] - rng[0],
           "bars_unmatched": st.get("bars_unmatched", 0), "notes_in_source": st.get("notes_m", 0), "notes_agreeing": st.get("notes_agree", 0),
           "agree_pct": st.get("agree_pct"), "agree_pitchclass_pct": st.get("agree_pitchclass_pct"), "bars_matching_but_an_octave_off": st.get("bars_identical_but_octave", 0),
           "bars_differing_not_explained_by_a_sign": differ, "bars_differing_in_a_sign_bar": differ_sign,
           "bars_not_matched_after_print_bar": unmatched, "signs_once_through": len(signs), "small_notes_once_through": len(smalls),
           "signs_by_kind": dict(Counter(s for r in signs for s in r["signs"])),
           "signs_by_status": dict(Counter(r["status"] for r in sign_rows)), "signs_raw_rows": len(rows)}
    if extra:
        out.update(extra)
    return out, sign_rows


def process(sk, cfg, a):
    raw, work = Path(a.raw), Path(a.work)
    out = OUT / f"bach-{cfg['key']}"
    for sub in ("pdmx", "signs"):
        (out / sub).mkdir(parents=True, exist_ok=True)
    sel = json.loads((Path(a.raw) / "sel.json").read_text())
    vid = cfg["verits"]
    meta = load_meta(raw, vid)
    assert meta["user"]["name"] == "verits99", (vid, meta["user"]["name"])
    selrow = next(s for s in sel if s["id"] == vid)
    shutil.copy(raw / "mxl" / f"{vid}.mxl", out / "pdmx" / f"{vid}.mxl")
    (out / "pdmx" / f"{vid}.metadata.json").write_text(json.dumps({"data": {"score": meta}}, ensure_ascii=False), encoding="utf-8")
    bars = X.read_xml(raw / "mxl" / f"{vid}.mxl")
    cuts = cut_suite(cfg, bars)
    names_norm = {X.norm(n) for n in cfg["movements"]} | {X.norm(w) for b in bars for w in b["words"] if any(X.norm(w).startswith(p) for p in X.MOVEMENT_PREFIXES)}
    recs, pmaps, ranges, mvbars = {}, {}, {}, {}
    for n, s, e in cuts:
        rec, pm = Mv.movement_record(n, bars[s:e], names_norm)
        recs[n], pmaps[n], ranges[n], mvbars[n] = rec, pm, (s, e), bars[s:e]
    # a written-out da capo: how like is it to the dance it returns to?
    for n in cfg["movements"]:
        if n.endswith(" da capo"):
            base = n[: -len(" da capo")]
            if base in recs:
                rep, _ = A.compare(A.xml_bars(mvbars[n]), A.xml_bars(mvbars[base]), with_signs=False)
                recs[n]["written_da_capo_of"] = {"movement": base, "notes_agreeing_pct": rep["stats"].get("agree_pct"), "bars_matched": rep["stats"].get("bars_matched"),
                                                 "bars_in_da_capo": rep["bars_m"]}
    twin = twin_check(raw, cfg, sel, bars)
    sources = {}
    notes_source = {"kind": "verits99", "id": vid}
    files = [{"file": f"pdmx/{vid}.mxl", "sha256": sha(out / "pdmx" / f"{vid}.mxl")[:16], "metadata": f"pdmx/{vid}.metadata.json", "role": "notes (D1148 (1))",
              "licence": f'{selrow["license"]} (PDMX record; license_conflict={selrow["conflict"]})', **meta_summary(meta)}]

    # --- Mutopia
    for ms in cfg.get("mutopia", []):
        info = fetch_mutopia(ms["piece"], work)
        base = Path(info["dir"])
        pd = ms["kind"] == "pd"
        label = f"mutopia-{ms['piece']}"
        role = "notes + signs" if ms.get("notes_source") else ("signs" if pd else "check only (CC BY-SA, never shipped)")
        licence = info["licence"]
        parts = []
        if "map" in ms:
            for names, fn in ms["map"].items():
                names = list(names) if isinstance(names, tuple) else [names]
                p = next(iter(base.rglob(fn))) if "/" not in fn else base.rglob(fn.split("/")[-1]).__next__()
                parts.append((names, p, 0))
        else:
            main = next(base.rglob(ms["main"]))
            for n, k in ms["scores"].items():
                parts.append(([n], main, k))
        store = out / ("mutopia" if pd else "check")
        store.mkdir(exist_ok=True)
        stored = []
        # the .ly files are public domain only for pd pieces; share-alike files are not kept in the repo
        if pd:
            for names, p, k in parts:
                dst = out / "mutopia" / p.name
                shutil.copy(p, dst)
                stored.append(p.name)
            for extra in base.rglob("*.ly"):
                if extra.name.endswith("title-hub.ly") and extra.name not in stored:
                    shutil.copy(extra, out / "mutopia" / extra.name)
        (store / "INFO.json").write_text(json.dumps({k: v for k, v in info.items() if k != "dir"}, indent=1), encoding="utf-8")
        files.append({"file": ("mutopia/" if pd else "(not stored: CC BY-SA) ") + ", ".join(sorted({p.name for _, p, _ in parts})), "role": role, "licence": licence,
                      "page": info["page"], "source_named_by_mutopia": info["source"], "last_updated_on_mutopia": info["last_updated"], "mutopia_id": info["music_id"], "download_sha256": info["download_sha256"][:16]})
        allsigns = {}
        for names, p, k in parts:
            try:
                M, w = A.ly_bars(p, k)
            except Exception as ex:  # noqa: BLE001
                for n in names:
                    recs[n].setdefault("sources", {})[label] = {"source": label, "error": f"not read: {str(ex)[:120]}"}
                continue
            Xb, rng_all = [], {}
            for n in names:
                s, e = ranges[n]
                rng_all[n] = (s, e)
                Xb += A.xml_bars(mvbars[n])
            M2, X2, pairs = A.match(M, Xb)
            owner = split_attribution(M2, X2, pairs, rng_all)
            for n in names:
                rep, rows = report_for(M2, X2, pairs, owner, n, rng_all[n], pmaps[n], label, role, licence,
                                       {"mutopia_bars_in_file": len(M), "tempo_words_in_ly": ly_tempo_words(p), "ly_file": p.name, "ly_warnings": w["warnings"][:2]})
                if pd:
                    recs[n].setdefault("sources", {})[label] = rep
                else:
                    # share-alike: the manifest keeps only headline numbers; the lists (bars, signs) stay in check/
                    keep = ("source", "role", "licence", "agree_pct", "agree_pitchclass_pct", "bars_in_source", "notes_in_source", "notes_agreeing", "signs_once_through", "small_notes_once_through")
                    recs[n].setdefault("sources", {})[label] = {**{k: rep[k] for k in keep}, "detail": f"check/{label}.check.json"}
                allsigns[n] = {"report": rep, "signs": rows}
        dst = (out / "signs" / f"{label}.signs.json") if pd else (out / "check" / f"{label}.check.json")
        dst.write_text(json.dumps({"source": label, "licence": licence, "page": info["page"], "note": "derived list only; positions are fractions of a whole note in the bar (a pick-up bar is measured from its first note)",
                                   "movements": allsigns}, separators=(",", ":")), encoding="utf-8")
        if not pd:
            (out / "check" / "NOTE.md").write_text(
                f"# PRIVATE CHECK ONLY: derived from a CC BY-SA file\n\nThe lists in this folder are derived from Mutopia piece {ms['piece']} ({info['page']}), licence {licence}.\n"
                "They are a private check against verits99's notes and are never to be shipped or loaded by the game (D1148 (4)). The Mutopia files themselves are not stored here "
                f"(download sha256 {info['download_sha256'][:16]}).\nIf the owner later wants them shipped, they carry the share-alike condition and the credit line (the Inventions precedent).\n", encoding="utf-8")
        if ms.get("notes_source"):
            notes_source = {"kind": "mutopia", "piece": ms["piece"], "check": "verits99", "id": vid}

    # --- sign-bearing MuseScore files
    for sg in cfg.get("ms_signs", []):
        label = sg["label"]
        allsigns = {}
        for sid, which in sg["parts"]:
            srow = next(s for s in sel if s["id"] == sid)
            m = load_meta(raw, sid)
            d = out / "pdmx-signs"
            d.mkdir(exist_ok=True)
            shutil.copy(raw / "mxl" / f"{sid}.mxl", d / f"{sid}.mxl")
            (d / f"{sid}.metadata.json").write_text(json.dumps({"data": {"score": m}}, ensure_ascii=False), encoding="utf-8")
            names = cfg["movements"] if which == "ALL" else which
            mm = X.read_xml(raw / "mxl" / f"{sid}.mxl")
            orn_counts = Counter(t for b in mm for n in b["notes"] for t in n["orn"])
            files.append({"file": f"pdmx-signs/{sid}.mxl", "sha256": sha(d / f"{sid}.mxl")[:16], "metadata": f"pdmx-signs/{sid}.metadata.json",
                          "role": f"signs ({'whole suite' if which == 'ALL' else ', '.join(which)})", "licence": f'{srow["license"]} (PDMX record; license_conflict={srow["conflict"]})',
                          "ornament_tags_in_file": dict(orn_counts), **meta_summary(m)})
            Mraw = A.xml_bars(mm, source_signs=True)
            Xb, rng_all = [], {}
            for n in names:
                s, e = ranges[n]
                rng_all[n] = (s, e)
                Xb += A.xml_bars(mvbars[n])
            M2, X2, pairs = A.match(Mraw, Xb)
            owner = split_attribution(M2, X2, pairs, rng_all)
            # tempo words in this file, put on the print bar they match
            jof = {i: j for i, j, _ in pairs}
            for n in names:
                rep, rows = report_for(M2, X2, pairs, owner, n, rng_all[n], pmaps[n], label, "signs (MuseScore file; D1148 (2))",
                                       f'{srow["license"]}' + (" with licence conflict flag" if srow["conflict"] == "True" else ""),
                                       {"uploader": sg["uploader"], "score_id": sid, "ornament_tags_in_file": dict(orn_counts)})
                words = []
                for mb in M2:
                    owner_i = owner.get(mb["i"])
                    if owner_i != n:
                        continue
                    wl = [w for w in mm[mb["i"]]["words"] if Mv.TEMPO_WORD.search(w) and len(w) < 30]
                    if wl and jof.get(mb["i"]) is not None:
                        words.append({"text": wl, "print_bar": pmaps[n].get(X2[jof[mb["i"]]].get("idx"), (None,))[0]})
                if words:
                    rep["tempo_words_in_file"] = words
                recs[n].setdefault("sources", {})[label] = rep
                allsigns.setdefault(n, {"report": rep, "signs": rows})
        (out / "signs" / f"{label}.signs.json").write_text(json.dumps({"source": label, "note": "derived list; signs as the MuseScore file marks them (MusicXML inverted-mordent = short upper trill = LilyPond prall); "
                                                                      "licence flags are PDMX's record; the file's own editorial comments are not read", "movements": allsigns}, separators=(",", ":")), encoding="utf-8")

    variants = []
    for vid2, vmov, why in cfg.get("variants", []):
        vb = X.read_xml(raw / "mxl" / f"{vid2}.mxl")
        vm = {n: (s_, e_) for n, s_, e_ in [(w, i, None) for w, i in X.auto_marks(vb)]}
        starts = [i for _, i in X.auto_marks(vb)]
        w0 = next(i for w, i in X.auto_marks(vb) if X.norm(w).startswith(X.norm(vmov)))
        w1 = next((i for i in starts if i > w0), len(vb))
        rep, _ = A.compare(A.xml_bars(vb[w0:w1]), A.xml_bars(mvbars[vmov]), with_signs=False)
        st_v = X.structure(vb[w0:w1])
        variants.append({"id": vid2, "why": why, "movement": vmov, "measures_in_variant": w1 - w0, "measures_in_main": len(mvbars[vmov]),
                         "metre_in_variant": [f"{t[0]}/{t[1]}" for _, t in X.metres(vb[w0:w1])], "metre_in_main": [f"{t[0]}/{t[1]}" for _, t in X.metres(mvbars[vmov])],
                         "notes_agreeing_pct": rep["stats"].get("agree_pct"), "bars_matched": rep["stats"].get("bars_matched"), "metadata": meta_summary(load_meta(raw, vid2))})
    movs = [recs[n] for n in cfg["movements"]]
    man = {"suite": cfg["name"], "bwv": int(cfg["key"]), "generated": date.today().isoformat(), "generator": "tools/suites/sources_pass.py",
           "notes_source": notes_source, "files": files, "da_capo_in_print_not_written_out_in_file": [d for d in cfg["dacapo_print"] if d not in cfg["movements"]],
           "harpsichord_sound_twin": twin,
           "da_capo_note": "print directs per the standard lists (not verified against the print); 'written_da_capo_of' marks a copy the file writes out",
           "variants": variants, "movements": movs}
    (out / "manifest.json").write_text(json.dumps(man, indent=1, ensure_ascii=False), encoding="utf-8")
    return man


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--raw", required=True)
    ap.add_argument("--work", required=True)
    ap.add_argument("--suites", default="")
    a = ap.parse_args()
    keys = [int(k) for k in a.suites.split(",") if k] or sorted(C.SUITES)
    for k in keys:
        cfg = C.SUITES[k]
        man = process(k, cfg, a)
        print(k, cfg["name"], "movements:", len(man["movements"]))
        for m in man["movements"]:
            srcs = {l: (r.get("agree_pct"), r.get("signs_once_through")) for l, r in m.get("sources", {}).items()}
            print("   ", m["name"], "measures", m["file_measure_count"], "once", m["print_bars_once_through"], "halves", [h["bars"] for h in m["halves"]], m["fit"]["fit_guess"], srcs)


if __name__ == "__main__":
    main()
