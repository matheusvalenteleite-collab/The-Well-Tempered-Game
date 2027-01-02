# Source: Bach, Clavier-Übung III ("German Organ Mass"), BWV 552 and 669-689 (research files; nothing in the game reads them yet)

Fetched 28-30 November 2026 by the second account's research session (report: docs/research/CLAVIER-UEBUNG-III.md).
The four Duets BWV 802-805, also from Clavier-Übung III, are already in the game: their files are in `data/sources/bach-duets/`.
In the game now (tools/touch/more-bach.ts): the St Anne fugue from PDMX 5081094 (D1129, ST-ANNE-FIXES.md); BWV 676 and 677 from Mutopia (D1143,
CU3-676-677-FIXES.md; their listening page workshop/listening/cu3-chorales/, rendered by listening/render.cjs from listening/jobs-676-677.json).
D1160: the ten manualiter settings BWV 672-675, 679, 681, 683, 687 from Mutopia and 685, 689 from the Commons MIDI (CU3-MANUALITER-FIXES.md: what the print settled, what is
unchecked; their listening page workshop/listening/cu3-manualiter/, clips from listening/clips-manualiter.json).

## Mutopia (LilyPond, with each edition's own MIDI and its .rdf record), `mutopia/BWV<n>/`

All typeset by Urs Metzger. Fetched from https://www.mutopiaproject.org/ftp/BachJS/BWV<n>/bwv<n>/ (the .rdf files keep each
page's fields). Mutopia has no file for **BWV 552, 684, 685, 686, 688 or 689** (searched by number and by title, 28 Nov).

| BWV | piece | source edition | licence |
|---|---|---|---|
| 669 | Kyrie, Gott Vater in Ewigkeit (a 2 Clav. e Pedale) | Edition Peters 8662 | CC BY-SA 3.0 |
| 670 | Christe, aller Welt Trost (a 2 Clav. e Pedale) | Edition Peters 8662 | CC BY-SA 3.0 |
| 671 | Kyrie, Gott heiliger Geist (Cum Organo pleno) | Edition Peters 8662 | CC BY-SA 3.0 |
| 672 | Kyrie, Gott Vater (manualiter) | Edition Peters 8662 | CC BY-SA 3.0 |
| 673 | Christe, aller Welt Trost (manualiter) | Edition Peters 8662 | CC BY-SA 3.0 |
| 674 | Kyrie, Gott heiliger Geist (manualiter) | Edition Peters 8662 | CC BY-SA 3.0 |
| 675 | Allein Gott in der Höh sei Ehr (manualiter, trio) | Edition Peters 8661 | CC BY-SA 3.0 |
| 676 | Allein Gott (trio, a 2 Clav. e Pedale) | Peters 8661 | CC BY-SA 3.0 |
| 677 | Allein Gott (fughetta, manualiter) | Edition Peters 8661 | CC BY-SA 3.0 |
| 678 | Dies sind die heil'gen zehn Gebot (a 2 Clav. e Pedale) | Edition Peters 8661 | CC BY-SA 3.0 |
| 679 | Dies sind (fughetta, manualiter) | Edition Peters 8661 | CC BY-SA 3.0 |
| 680 | Wir glauben all an einen Gott (In Organo pleno) | Edition Peters 8662 | CC BY-SA 3.0 |
| 681 | Wir glauben (fughetta, manualiter) | Edition Peters 8662 | CC BY-SA 3.0 |
| 682 | Vater unser im Himmelreich (a 2 Clav. e Pedale) | Edition Peters 8662 | CC BY-SA 3.0 |
| 683 | Vater unser (manualiter) | Edition Peters 8660 | CC BY-SA 4.0 |
| 687 | Aus tiefer Noth schrei ich zu dir (manualiter) | Bach-Album, ed. E. H. Wolfram, C. F. Peters | Public domain |

Read whole by `tools/touch/lily_json.py --as-written`: every file reads, no chords inside a voice. Checked against its own
MIDI (same typesetter, so this checks the reader, not the notes): 99.0-100% of the LilyPond notes are in the MIDI at the
same onset and pitch; the MIDI has more notes because it doubles the pedal and, in 675 and 687, plays the repeat.
Each file also has a second `\score` (the MIDI score); the reader takes the first, the printed one.
**675 and 687 carry a printed repeat with first and second endings** (the chorale's first two lines, the bar form's Stollen).

## PDMX (MusicXML), `pdmx/<musescore id>.mxl` with `<id>.metadata.json`

PDMX: Long, Novack, Berg-Kirkpatrick and McAuley, Zenodo DOI 10.5281/zenodo.15571083 (dataset CC BY 4.0); the files
extracted from its `mxl.tar.gz` and `metadata.tar.gz`. Search of `PDMX.csv` (titles, song names, subtitles, tags: BWV 552,
669-689, the chorale titles, "St Anne", "Clavier-Übung", "organ mass") with Bach: these four only, plus unrelated works.

| BWV | MuseScore score | by (MuseScore user) | licence | contents |
|---|---|---|---|---|
| 552, Prelude and Fugue, whole | 5081094 (2018) | user 5199981 ("Professional production score" series; the username in the metadata file replaced, being offensive) | CC0 | 322 bars (prelude 205, fugue 117, numbered afresh); three staves; pedal written an octave low (16′) |
| 670 | 6118778 (2020) | user 30015827 | CC0 | 61 bars; seven parts = the four lines, some copied at other octaves (registration); P1 staff 1 voices 1-2, P4, P6 are the lines |
| 675 | 5897641 (2019) | user 84251 | CC0 | 50 bars; two parts, the second at sounding pitch, the first an octave up (a 4′ copy) |
| 676 | 5910867 (2019) | user 84251 | CC0 | 127 bars; part P1 holds the three lines (staff 1 voice 1, staff 2 voice 5, staff 3 voice 9); P2-P7 are octave copies |

**552/2 against the Humdrum kern (below): 2541 of 2562 notes agree (99.2%)**, PDMX pedal read an octave up.

Checked against Mutopia (independent typesetting): **670: 1140 of 1141 notes agree in onset and pitch** (99.7-100% per
voice; one note in the soprano and one cantus note to settle by the print). **676: 99.8% in every line** (2340 of 2345
notes); PDMX also carries 13 ornament signs and a trill there. **675: 96-99% in pitch order per voice**;
onsets drift because the two files write the repeat's endings differently (from bar 8 by a quaver, from bar 20 by two bars).

## Wikimedia Commons MIDI, `commons-midi/Organ-BWV<n>.mid`

Files `Organ-BWV684.mid` … `Organ-BWV689.mid` from Wikimedia Commons (https://commons.wikimedia.org/wiki/File:Organ-BWV684.mid
etc.), copied from the public GitHub collection github.com/k1ln/midireef (`server/midi-library/bach/`), whose manifest records
each Commons page's licence as **"Public domain"** (author not stated). **Not verified on Commons itself** (the session's
network refused commons.wikimedia.org). Step-entered (on the grid, 384 ticks per quarter), one track per line, but **each
line is copied two or three times at different octaves** (organ stops at 16′, 8′, 4′): the line's true octave must be
chosen, by range and by the print, before use. The only machine-readable source found for BWV 684, 685, 686, 688, 689.

## Checked against (not kept here; rights unclear)

- **Humdrum kern, St Anne fugue only:** `bwv0552.krn` ("Encoded from Novello Edition, Book 6, pp. 36-41; in five voices …
  double-entry error detection & correction"), the old Humdrum organ-fugue corpus, found in the public course repository
  github.com/shanahdt/corpus-studies-class (`data/humdrum_scores/Bach/OrganFugues/5part/`). No licence stated. 117 bars:
  4/2 to bar 36, 6/4 bars 37-81, 12/8 bars 82-117.
- **Peter Billam's muscript text** of the St Anne fugue ("Fuga a 5 pro Organo pleno", typeset 2013), and of 686 and 689,
  github.com/peterbillam/pjb_arrangements (`bach/bwv552/` etc.; repository under the Artistic License 2.0). muscript is his own
  format; it can export MIDI with his tools. Not read here.
- A MIDI-as-text dump `jsbwv552.csv` (github.com/samuelBoucher/MusIAque), probably of the old jsbach.net file; not read.

## Not machine-readable without a human step

IMSLP (pages read 28 Nov) has scans only for these works: the original print (Leipzig 1739, ÖNB copy), the
Bach-Gesellschaft Band 3 (ed. Becker, 1853; BWV 552 on pp. 173-183 and 254-260), Dupré, the NBA IV/4 (1969), and typeset
PDFs by Thomas A. Schneider (CC BY-NC 3.0) and Evgeniy Moshkin (CC BY-NC-SA 4.0). No MusicXML or MIDI score of Bach's notes.
The Bach-Gesellschaft Band 3 is also at https://archive.org/download/bach-gesellschaft-ausgabe/BGA%20Band%2003.pdf (the copy
the Duets' corrections were read from).
