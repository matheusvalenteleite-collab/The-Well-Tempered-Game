# Source: Bach, the six Schübler Chorales, BWV 645-650 (research files; nothing in the game reads them yet)

Fetched 28 November 2026 by the second account's research session (docs/research/SCHUEBLER.md). The files are kept
exactly as Mutopia serves them (`.ly` LilyPond source, `.mid` LilyPond's own MIDI, `.rdf` Mutopia's catalogue record).

## Mutopia (LilyPond), `mutopia/BWV64x/`

| BWV | file | Mutopia page | typeset by, from | licence |
|---|---|---|---|---|
| 645 Wachet auf, ruft uns die Stimme | `BWV645/bwv645.ly` | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=601 | Bart Golsteijn (2006), from the Bach-Gesellschaft edition | **CC BY-SA 2.5** (credit + share-alike) |
| 646 Wo soll ich fliehen hin | `BWV646/Womut.ly` | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=925 | Pierre Pouillon, from Fauré's edition (Durand, *Oeuvres complètes pour orgue* II/4, c. 1917-20; Sibley/Rochester scan) | Public domain (typesetter) |
| 647 Wer nur den lieben Gott lässt walten | `BWV647/bwv647.ly` | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=728 | Urs Metzger (2006), from the Peters *Bach-Album* (ed. E. H. Wolfram, Peters 6787) | Public domain (typesetter) |
| 648 Meine Seele erhebt den Herren | `BWV648/bwv648.ly` | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=742 | Urs Metzger, Peters *Bach-Album* | Public domain (typesetter) |
| 649 Ach bleib bei uns, Herr Jesu Christ | `BWV649/bwv649.ly` | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1185 | Urs Metzger, Edition Peters 8661 | Public domain (typesetter) |
| 650 Kommst du nun, Jesu, vom Himmel herunter | `BWV650/bwv650.ly` | https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=726 | Urs Metzger, Peters *Bach-Album* | Public domain (typesetter) |

Download URLs: `https://www.mutopiaproject.org/ftp/BachJS/BWV645/bwv645/bwv645.ly` and the like (the folder `BWV646/Womut/` for 646).

Credit line for BWV 645 if used: "BWV 645: Bart Golsteijn, Mutopia Project no. 601 (after the Bach-Gesellschaft edition) · CC BY-SA 2.5".

### Read by the game's reader (`tools/touch/lily_json.py`)

- 645, 646 and 649 read as served. **Two tiny fixes are needed for the other three, and were made only on scratch copies, not in
  the files kept here:** 647 and 648 start with a byte-order mark (an invisible character, `﻿`) that the reader rejects;
  650 writes `\tempo 4 . = 56` (a space before the dot, in a MIDI-only slowing at the very end), which the reader rejects.
  A build would strip the mark and close the space in the import step (or teach `tools/wtc/lily.py` both).
- Each file has two `\score`s: number 0 is the printed score (read by default), number 1 a MIDI-only score.
- Lines found (voice names as the reader reports them):
  645 `upper` / `lower` / `pedal`; 646 `staff1` / `staff2` / `staff3`; 647 `right/v1`, `right/v2` / `left/v3` / `pedal/v4`;
  648 `right/v1`, `right/v2` / `left/v3` / `pedal`; 649 `right/v3` / `left/v4`+`left/v5`+`left/v6` (one line split in three
  stretches) / `pedal`; 650 `right/v1` / `left/v2` (+ two one-bar chips `left/v3`, `left/v4`) / `pedal/v5` (+ three one-note
  trill voices `pedal/v6-v8`).
- **Repeats:** 645 and 647 carry `\repeat volta 2` with first and second endings (the hymn's repeated first part); the reader
  unfolds them. **649 and 650 end "dal Segno" and return to the opening ritornello up to "Fine"**; the printed score (number 0)
  has the return only as words, the MIDI score (number 1) plays it out (649: 184 → 233 quarters; 650: 243 → 297).
- Checked against Mutopia's own MIDI (made by LilyPond from the same file, so this checks the reader, not the edition):
  648 and 649 100% of notes at the same onset and pitch; 646 100% (the chorale line sits two octaves up in the MIDI);
  647 all but the chorale line (one octave up in the MIDI: the maintainer's 4-foot pedal); 650 98%, the rest the
  chorale line's trills. 645: the MIDI (LilyPond 2.8) lays the repeat out differently; not settled, see the report.
- Registration written in the files: 645 "Dextra 8 Fuss", "Sinistra 8 Fuss", "Pedal 16 Fuss" (as in the original print);
  646 "8 pieds", "16 pieds", "4 pieds" (Fauré's edition). 647, 648 and 650 give none in the notes.

## Checked against, not kept (rights unclear)

- `schub5.mid` (= BWV 649) and `schub6.mid` (= BWV 650) in github.com/ianbacus/midi-and-guitar-tabs, `tabber/data/input_files/`:
  they agree 99-100% with Mutopia, **but they are re-orchestrated copies of Mutopia's own MIDI** (same note counts, same
  dal-segno return, same octave doublings), so they are not a second witness. Same folder: `bwv645.mid`,
  `Bach_Choral_No1_BWV645.mid` (guitar arrangements; not usable as a check).

## PDMX (MusicXML), `pdmx/<musescore id>.mxl` with `<id>.metadata.json`

Kept: 457396 (verits99, CC0, cantata 140/4, three staves: obbligato, tenor hymn, continuo; A = 415 Hz), 5931288 (CC0, piano
version of 645 without the hymn line), 146953 (Public Domain Mark, piano version of 645 without the hymn line). Extracted
from PDMX's `mxl.tar.gz` and `metadata.tar.gz` by streaming. Against Mutopia's 645, pitch order: obbligato 99.2-100%, pedal
98.9-99.6%, hymn (from 140/4 only) 99.0%. Details in the report, section 1b.

### The search

Search of `PDMX.csv` (Zenodo 10.5281/zenodo.15571083) for BWV 645-650, the six titles, "Schübler" and the source cantatas:
**only BWV 645 and cantata 140/4 appear.** Candidates: 146953 "Wachet auf … BWV 645" (FPCO/onny, piano, 56 bars, Public
Domain Mark); 5931288 "Zion hört die Wächter singen, BWV 645" (ron44123, piano + voices, 56 bars, CC0); **457396 "Chorale IV
from BWV 140 … (A = 415 Hz)" by verits99 (CC0, 75 bars): the cantata movement itself, from the game's usual CC0 source.**
No BWV 646-650 in PDMX.

## Not machine-readable without a human step

IMSLP (pages read 28 Nov through its API; files behind its "verify you are human" page, not fetched): the **original Schübler
print** (Zella, c. 1748; Staatsbibliothek Berlin scan, RISM B 464), the Bach-Gesellschaft volume 25 (Rust, 1878), Fauré
(Durand 1920), Riemenschneider (Ditson 1942), NBA IV/1 (Löhlein, 1983), Dupré; Pierre Gouin's typeset urtext PDFs of 645, 647,
649, 650 (CC BY-SA 4.0); for the cantatas only PDFs (BGA scans; typeset editions mostly CC BY-NC). CPDL could not be reached
from this session (the network refused it).

## Import plan

`import-plan.json`: for each piece the file, the fixes, which reader voices make which line, each line's octave (from
Bach's stop marks), its organ colour group, whether it may be the player's part, repeats and the dal-segno returns (exact
quarters), ornaments, credit, and the links to the game's chorales and to the cantatas. Written for the building session.
