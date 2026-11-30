# Source: Bach, Prelude in G minor, BWV 930 (research files; nothing in the game reads them yet)

Fetched 29 November 2026 by a research session (report: docs/research/BWV-930.md) from PDMX, "PDMX: A Large-Scale Public Domain MusicXML
Dataset for Symbolic Music Processing" (Long, Novack, Berg-Kirkpatrick, McAuley; Zenodo, 2025-06-01, DOI 10.5281/zenodo.15571083; the dataset
CC BY 4.0). `PDMX.csv` was searched (every row naming Bach with 930, "9 kleine/little preludes", Friedemann or Clavier-Büchlein); the three
files below were streamed out of `mxl.tar.gz` and their MuseScore metadata out of `metadata.tar.gz`. Neither MuseScore's pages nor IMSLP's
files were fetched by this session (MuseScore answers 403 to this machine; IMSLP's download needs its human-check page, which was not
bypassed), so the licences below are the dataset's record, **not re-read live**.

## Files kept (`pdmx/<musescore id>.mxl` with `<id>.metadata.json`)

| file | MuseScore score | typeset by | licence (PDMX field, conflict flag) | what it is |
|---|---|---|---|---|
| `131315.mxl` | https://musescore.com/user/13172/scores/131315 ("BWV 930 Little Prelude in G minor", subtitle "From Clavier-Büchlein vor Wilhelm Friedemann Bach"; created 2013, updated Dec 2021) | MuseScore user "verits99" (13172) | `cc-zero`, no conflict | **main candidate.** One part on two staves (named "Harp" by the typesetter), 3/4, 84 bars = 42 bars with both halves written out twice; **ornaments written out as notes** (128 thirty-second notes); one word "Presto" and a tempo of 184 (the typesetter's) |
| `804631.mxl` | https://musescore.com/user/13172/scores/804631 ("BWV 930: Prelude in G minor (A = 415 Hz)"; 2015, updated 2018) | the same user | `cc-zero`, no conflict | the same user's re-upload: **notes identical to 131315** (970 notes each, 0 differences in onset, length, pitch, layer). Not an independent witness. Kept only as the record of the duplicate. |
| `4883686.mxl` | https://musescore.com/user/9008147/scores/4883686 ("Johann Sebastian Bach - Praeambulum", subtitle "(Prelude) BWV 930"; 2018, updated Oct 2019) | MuseScore user "TempoValued" (9008147) | `publicdomain`, no conflict (MuseScore's own public-domain flag) | **second, independent witness.** Four one-line parts, 3/4, 42 bars with repeat signs (`||: 1-16 :||: 17-42 :||`), **ornaments as signs** (3 trills, 6 mordents, 13 inverted mordents), no tempo word, no hidden notes |

No file names its printed edition. The ornament signs of `4883686` suggest it was made from a print; which one is **not verified**.

## Searched and not usable

- **Mutopia Project** (searched 29 Nov 2026 by title and number): BWV 930 is **not** there. Of the "9 Little Preludes" only no. 1, BWV 924 (and 924a),
  is on Mutopia (Bach-Gesellschaft 1853, CC BY-SA 3.0). So no LilyPond source and no `lily_json.py` check.
- **Kern / CCARH / humdrum-data:** no BWV 930 found (a GitHub code search for "bwv930" in humdrum-data: 0 files; kern.humdrum.org answered 503, so
  the CCARH list itself was **not verified**). The game has never used a kern file for the little preludes.
- **IMSLP** (page "9 Kleine Präludien, BWV 924-932", read via the web): no MIDI, MusicXML or other source file for no. 7 ("Source Files: 0");
  scans only: Bach-Gesellschaft (Naumann, 1890, "BWV 927-930", 4 pp.), Busoni (Breitkopf, [1916]), NBA (Plath, Bärenreiter 1962, 2 pp.),
  NBA urtext (Zászkaliczky, Könemann 1994), Gouin (CC BY-SA 4.0), Daily (ND Music, CC BY 3.0); all listed there as public domain except
  the two modern ones. These are the print to check against by eye; none was downloaded.
- Other PDMX rows seen and not used: "9 Kleine Präludien BWV 924-932" for classical guitar (`mxl/5/30/QmfLc3…`, 2/2, 56 bars, not this piece);
  BWV 929 (also G minor, 32 bars, a different prelude) in three rows.

## Check made (`compare-sources.ts` here, run with `node --experimental-strip-types`)

`131315` once through (its bars 1-16 and 33-58) against `4883686` (bars 1-42), onset + pitch, all notes of `4883686` against `131315`'s notes that
are longer than a thirty-second (the shorter ones are its written-out ornaments): **336 agree; 21 differ in `131315`, 27 in `4883686`.**
Most of the 21/27 are the two files realising or signing the same ornament in different ways; **four places differ in the notes**
(bars 9, 16, 20, 28: listed in docs/research/BWV-930.md). Both files agree on every other note and on the bar count and bar lengths
(5760 ticks, 3/4), the key (G minor, two flats) and the repeats. The print has not been consulted.
