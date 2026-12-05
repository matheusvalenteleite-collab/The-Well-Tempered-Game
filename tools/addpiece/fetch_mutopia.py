#!/usr/bin/env python3
"""add-piece step 1 (Mutopia): fetch a Mutopia piece into data/sources/bach-<bwv>/mutopia/<id>/ and write mutopia.json (page fields, licence).

    python3 -I tools/addpiece/fetch_mutopia.py BWV MUTOPIA_ID FTP_PATH

FTP_PATH is the piece's folder under https://www.mutopiaproject.org/ftp/ with the file stem, e.g. BachJS/BWV971/piano/piano (find it on the piece's page
https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=<ID>, "Appropriate FTP area"). Takes the zipped LilyPond and MIDI (both when present),
unpacks them flat next to each other, prints the licence line. Nothing outside data/sources/bach-<bwv>/ is written.
"""
import io, json, re, sys, urllib.request, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "wtc-add-piece"}), timeout=60).read()


def main():
    bwv, mid, ftp = sys.argv[1:4]
    out = ROOT / "data" / "sources" / f"bach-{bwv}" / "mutopia" / mid
    out.mkdir(parents=True, exist_ok=True)
    page = f"https://www.mutopiaproject.org/cgibin/piece-info.cgi?id={mid}"
    import html
    txt = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]*>", " ", get(page).decode("utf-8", "replace"))).replace("\xa0", " "))
    field = lambda k, stop: (re.search(k + r":\s*(.*?)\s*" + stop, txt) or [None, ""])[1]
    info = {"id": int(mid), "page": page, "title": txt.split(" by ")[0].strip().rstrip(",").strip()[:80],
            "opus": field("Opus", "Date"), "source": field("Source", "Copyright"), "license": field("Copyright", "(Last updated|Music ID)"),
            "maintainer": re.sub(r"\s+\S*\d\S*$|\s+[a-z]+\d+$", "", field("Maintainer", "(Disclaimer|\\S+@|\\(at\\))")), "files": [], "kept": []}
    for kind, ext in (("lys", "ly"), ("mids", "mid")):
        u = f"https://www.mutopiaproject.org/ftp/{ftp}-{kind}.zip"
        try:
            z = zipfile.ZipFile(io.BytesIO(get(u)))
        except Exception as e:  # a single-file piece has no zip: try the bare file
            u = f"https://www.mutopiaproject.org/ftp/{ftp}.{ext}"
            try:
                (out / f"{Path(ftp).name}.{ext}").write_bytes(get(u)); info["files"].append(u); info["kept"].append(f"{Path(ftp).name}.{ext}"); continue
            except Exception:
                print("no", kind, u, e); continue
        info["files"].append(u)
        for n in z.namelist():
            if n.endswith("/"): continue
            # ly: keep the folder layout (piano-lys/ holds the \include files); midi: flat
            dest = out / n
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(z.read(n)); info["kept"].append(n)
    (out.parent / "mutopia.json").write_text(json.dumps([info], indent=1, ensure_ascii=False), encoding="utf-8")
    print(json.dumps(info, indent=1, ensure_ascii=False))
    print("LICENCE:", info["license"])


main()
