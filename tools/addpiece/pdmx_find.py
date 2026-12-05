"""Find candidate second witnesses for a piece in PDMX.csv (CC BY 4.0 notes of MuseScore scores).

python3 -I tools/addpiece/pdmx_find.py PDMX.csv "BWV 971" [expected_notes]

PDMX.csv is 225 MB (see tools/suites/pdmx_fetch.py for the Zenodo link). Prints every Bach row whose title mentions the
text, with n_notes, bars, licence and path; with expected_notes it flags rows within 5 % of it (a whole movement: a
usable second witness) and calls the rest fragments. Say 'none usable' in SOURCE.md when nothing is within 5 %.
"""
import csv, sys
csv.field_size_limit(10**9)
f, q = sys.argv[1], sys.argv[2].lower()
want = int(sys.argv[3]) if len(sys.argv) > 3 else None
for r in csv.DictReader(open(f, encoding="utf-8")):
    t = " ".join(r.get(k) or "" for k in ("title", "song_name", "subtitle")).lower()
    if q not in t or "bach" not in (r.get("composer_name") or r.get("artist_name") or "").lower(): continue
    n = int(float(r.get("n_notes") or 0))
    flag = "" if want is None else (" WHOLE" if abs(n - want) <= 0.05 * want else " fragment")
    print(f'{n:6d} notes {r.get("song_length.bars") or "?":>5} bars  {r.get("license")}  {r.get("title")[:50]}  {r.get("path")}{flag}')
