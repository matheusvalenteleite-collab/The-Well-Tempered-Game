# Source: Bach, Trio Sonata No. 6 in G major, BWV 530 (organ, three movements)

Fetched 5 December 2026 from the **Tobis Notenarchiv** (MusicXML, one file per movement, in `tobis/`: `BWV_0530_1.xml`, `_2`, `_3`), licence
**CC BY-NC 4.0** (non-commercial, credited; as BWV 228 and 54). Read by `tools/touch/more-bach.ts` (`TRIO_SONATAS_TOBIS`) into `data/touch/more-bach.json`,
shown only in the developer view's MORE tab, section TRIO SONATA (D1703), as `bwv530-1..3`. **Ornaments checked against the print (below); the notes provisional until checked too.**

## Read
Two parts: the manuals (one part, two staves: right hand staff 1, left hand staff 2) and the pedal; three voices, `xmlVoices` 0:1:1, 0:2:2, 1:1:1. Every
note of the file is in the game (ties joined, rests and graces not counted), see test/d1700-trio-sonatas.test.ts. The first endings the game leaves out
(the game plays each repeat once).

## Checked against
Nothing independent: the file does not name its edition and no second free witness was found (Mutopia and PDMX lack this work). Bar numbers are the file's:
the Tobis files write 527/I, 530/I (and others) in a shorter bar than the print (2/4 for a 4/4 print), so the game's bar numbers are not the print's there.
Bars where the parts disagree on the metre: 526/III, pedal 4/4 from bar 121 against the manuals' 2/2 (the same length; no note affected).

## Repeats in play (28 Dec 2026, D2097)
II offers none for now: both first endings (file bars 16 and 41) are left out of the game, and without them the music would come back a bar short.

## Ornaments read against the print (28 December 2026, D2109)
Every ornament sign and small note of the three movements was read by eye, bar by bar, against the Bach-Gesellschaft edition, vol. 15 (archive.org scan). What
differs is in `print-signs.tsv`: signs the print has and the file lacks are now in the game; signs the file has beyond the print stay, listed there.
A small note D2 before the pedal's D3 in III, bar 12, was taken out: it is in the file only, not in the print.
The notes themselves were not read systematically, only where a sign stands.
