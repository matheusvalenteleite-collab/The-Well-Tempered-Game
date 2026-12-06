#!/usr/bin/env python3
"""Fetch the keyboard-suite scores from PDMX (Zenodo record 15571083, CC BY 4.0) into a scratch folder.

    python3 -I tools/suites/pdmx_fetch.py --raw RAWDIR

Downloads PDMX.csv (225 MB), selects every Bach score whose title names BWV 806-817, 825-830, a Partita, a French Suite or an English Suite,
then streams mxl.tar.gz (1.9 GB) and metadata.tar.gz (160 MB) once each and keeps only those scores. Writes RAWDIR/sel.json,
RAWDIR/mxl/<score id>.mxl and RAWDIR/metadata/<score id>.json. Nothing is written inside the repo. Takes about 15 minutes.
"""
import argparse
import csv
import json
import re
import subprocess
import tarfile
from pathlib import Path

REC = "https://zenodo.org/api/records/15571083/files/{}/content"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--raw", required=True)
    # D1680: batch 2 (the rest of the keyboard): select by a BWV number regex instead of the suites, e.g. --bwv '8(18|19|2[0-4])|9[0-6]\d'
    ap.add_argument("--bwv", help="regex of BWV numbers to select instead of the suites")
    a = ap.parse_args()
    raw = Path(a.raw)
    raw.mkdir(parents=True, exist_ok=True)
    csvf = raw / "PDMX.csv"
    if not csvf.exists():
        subprocess.run(["curl", "-sfL", "-m", "900", "-o", str(csvf), REC.format("PDMX.csv")], check=True)
    csv.field_size_limit(10**9)
    sel = []
    for x in csv.DictReader(open(csvf, encoding="utf-8")):
        t = x["title"] + " " + x["song_name"] + " " + x["subtitle"]
        pat = rf"\bBWV\s*\.?\s*({a.bwv})\b" if a.bwv else r"\bBWV\s*8(0[6-9]|1[0-7]|2[5-9]|30)\b|partita|french suite|english suite"
        if re.search(pat, t, re.I) and "bach" in (x["composer_name"] + x["artist_name"] + t).lower():
            sel.append({"id": x["metadata"].split("/")[-1][:-5], "mxl": x["mxl"][2:], "metadata": x["metadata"][2:], "license": x["license"], "conflict": x["license_conflict"],
                        "title": x["title"], "bars": x["song_length.bars"], "tracks": x["n_tracks"], "composer": x["composer_name"], "artist": x["artist_name"]})
    (raw / "sel.json").write_text(json.dumps(sel, indent=0), encoding="utf-8")
    for kind, tarname in (("mxl", "mxl.tar.gz"), ("metadata", "metadata.tar.gz")):
        want = {s[kind]: s["id"] for s in sel}
        (raw / kind).mkdir(exist_ok=True)
        p = subprocess.Popen(["curl", "-sL", "--retry", "3", REC.format(tarname)], stdout=subprocess.PIPE)
        tf = tarfile.open(fileobj=p.stdout, mode="r|gz")
        n = 0
        for m in tf:
            nm = m.name.lstrip("./")
            if nm in want:
                (raw / kind / f"{want[nm]}{Path(nm).suffix}").write_bytes(tf.extractfile(m).read())
                n += 1
                if n == len(want):
                    break
        print(kind, "got", n, "of", len(want))


if __name__ == "__main__":
    main()
