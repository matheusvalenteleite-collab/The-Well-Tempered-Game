# Sources hunt for the Batch 4 gaps (Sweelinck, report only)

**Result: one work newly sourced, BWV 533. Everything else the hunt tried came back empty or ineligible.**

Licence gate used: Public Domain, CC0, CC BY-SA. A work counts only if every movement is sourced.

## Newly sourced

| BWV | Group | Source | Format | Licence | Complete? |
|---|---|---|---|---|---|
| 533 | org-free | https://www.mutopiaproject.org/ftp/BachJS/BWV533/BWV533/BWV533.ly (also .mid, .pdf) | LilyPond | Public Domain (typesetter's dedication, in the file header; source Bach-Gesellschaft via IMSLP) | Yes: prelude and fugue in one file (2 `\score` blocks). Bar counts not checked against the print. |

## Possible upgrades (already sourced by Forkel, not new)

Mutopia has the cello suites BWV 1007 to 1010 (directory names are irregular: `bwv1007/`, `cellosuite3/`). Forkel matched them to PDMX with "unverified match". A Mutopia typeset would be a verified, licence-clear alternative. Each .rdf carries the licence; I did not read all four.

## Found but not eligible (owner's call)

- **BWV 279 and BWV 416** (chorales): MusicXML in the music21 corpus (`bwv279.mxl`, `bwv416.mxl`). Greentree encodings; the terms are non-commercial or unclear, so they fail the gate. The game's 370 existing chorales are already under CC BY-NC-SA, so if the owner accepts that licence for these, they are free to add. Decision needed.
- **Neumeister chorales** (30 of 31 missing): IMSLP offers only synthesised MIDI, no score files; the licence was not verified. Not usable.

## Cross-check of Mutopia against the missing list

Mutopia's BachJS tree has 265 directories. Set against the 623 missing works, every Mutopia hit except BWV 533 was already listed by Forkel as sourced. So Mutopia gives nothing further for the "no free source" lists.

## Channels tried

- **Mutopia** (FTP layout, full directory listing): done, see above.
- **music21 corpus** (PyPI wheel): only BWV 279 and 416 relevant; ineligible.
- **IMSLP** (API search for Neumeister MusicXML): no results.
- **Wikimedia Commons** (file search for Bach MIDI): zero hits; the per-BWV search was rate limited (429) and not completed, so Commons is checked only coarsely.
- **General web searches** for the organ and toccata works probed: no free scores.
- **Unreachable from this sandbox** (403, 503 or timeout): github.com HTML and the contents API (repo scope), musescore.com, cpdl.org, kern.humdrum.org, kern.ccarh.org, opensheetmusic.org. KernScores, OpenScore, CPDL and MuseScore uploads are therefore **not checked**. CCARH data is rights-reserved anyway (see CATALOGUE-AND-CHEAP-SOURCES.md).
- **Not attempted**: bach-cantatas.com (non-commercial licence, ineligible), Zenodo, archive.org, eantoranz/bwv, ABC collections, PDMX title searches for organ works. A session with open web access should try the unreachable ones first, especially KernScores and OpenScore.

## Still with nothing

All the Forkel "no free source" works except BWV 533: that is, kbd-free (36 left), kbd-sonatas (8), kbd-suites (7), additions2 (8), trio-sonatas (4), neumeister (30 of 31), and the unsourced remainder of org-chorales, org-free, cantatas, songs and the other groups. The authoritative list is the "no free source" lines of docs/reports/BWV-IMPORT-BATCH4.md (437 lines); only BWV 533 comes off it.
