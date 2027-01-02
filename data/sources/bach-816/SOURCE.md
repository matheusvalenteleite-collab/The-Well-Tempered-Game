# Source: Bach, French Suite No. 5 in G major, BWV 816 (D1085)

Fetched 29 November 2026 from PDMX, "PDMX: A Large-Scale Public Domain MusicXML Dataset for Symbolic Music Processing" (Zenodo, 2025-06-01,
DOI 10.5281/zenodo.15571083; the dataset CC BY 4.0), its file `mxl/3/0/Qmd1F4jFYb3pqw9sULeJEys5TBnCvRwk6BjvXGiy4SnH48.mxl`, kept as
`pdmx/764746.mxl`, with its MuseScore metadata as `pdmx/764746.metadata.json` (read from the dataset's `metadata.tar.gz`; the dataset's own
`PDMX.csv` row for it says `license: cc-zero`, `license_conflict: False`, title "BWV 816: French Suite V (A = 415 Hz)", 1 track).

| item | detail |
|---|---|
| Score page | https://musescore.com/user/13172/scores/764746 (MuseScore answers 403 to this machine, so the licence was **not re-read live**; the record is the dataset's) |
| Typeset by | MuseScore user "verits99" (user 13172); last updated 3 December 2019 |
| Licence | CC0 1.0 (metadata `cc-zero`, no conflict flag). The dataset itself is CC BY 4.0 (credited). |
| Notation | Keyboard notation on two staves in one part at Bach's pitch (G major, not a lower "A = 415" transposition: the title only says the sound), seven dances in one file, 452 measures, every repeat written out. No source edition is named; no repeat signs, no printed ornament marks (the ornaments are written out as notes); 16 small notes (appoggiaturas) in the Loure (14) and Sarabande (2) as grace notes; the movement words ("Allemande", "Courante", ...) are the typesetter's. |
| Not used from it | The typesetter's movement words and nothing else; no tempo words (the file has none). |

Read by `tools/touch/more-bach.ts` into `data/touch/more-bach.json` (play.html's MORE tab, section FRENCH SUITE 5, developer view only, D1085).

## The file's measures and the print's bars

| game id | dance | the file's measures (from 1) | written | once through (print bars) | metre | the print's upbeat |
|---|---|---|---|---|---|---|
| bwv816-1 | Allemande | 1-49 | upbeat, 12 + 12 bars twice | upbeat (bar 0), 1-24 | 4/4 | a sixteenth |
| bwv816-2 | Courante | 50-114 (115 is an empty bar) | upbeat in the tail of an empty bar, 16 + 16 twice | upbeat, 1-32 | 3/4 | a sixteenth |
| bwv816-3 | Sarabande | 116-195 (196 is an empty bar) | 16 + 24 twice | 1-40 | 3/4 | none |
| bwv816-4 | Gavotte | 197-245 | upbeat, 8 + 16 twice | upbeat, 1-24 | 4/4 (print: alla breve) | a half note |
| bwv816-5 | Bourrée | 246-306 | upbeat, 10 + 20 twice | upbeat, 1-30 | 4/4 (print: alla breve) | a quarter note |
| bwv816-6 | Loure | 307-339 | upbeat, 8 + 8 twice | upbeat, 1-16 | 6/4 | three eighths |
| bwv816-7 | Gigue | 340-452 | upbeat, 24 + 32 twice | upbeat, 1-56 | 12/16 | a sixteenth |

(The halves and the bar counts were found by comparing the file's measures with each other, then with Mutopia's LilyPond, whose `\repeat volta`
blocks put the upbeat inside the repeat and end each half's last bar a beat-part short. Not read from the print by eye.)

**How a dance is put together once through** (`fs5` in `more-bach.ts`): each half's first time through, except its last two bars, taken from the
second time through. In the file, the first time's last bar of a half ends on the upbeat of the *repeat* (the first note again), the second time's on
the upbeat of the *next half*; the second time through is the one that continues. In the Allemande the second half's last two bars differ in a tie
(a held C4, bar 23 to 24), so both come from the second time. A comparison of the two times found no other difference, except the Allemande's bar 1
(the first time lacks a unison G3 in the middle voice that the second time, and Mutopia, have: the second time's bar is taken). The game plays no
repeat unless REPEAT is pressed (D1081, D1082, D1086); a half's repeat goes back to its first note, the upbeat.

**No da capo** in this suite after the Bourrée or any dance: each dance ends at its second half's end; the Gavotte and Bourrée have no second dance.

## Voices (the file's written layers, `staff:voice`)

**Since 2 Jan 2027 (D2138) the voices of the Allemande, Sarabande, Gavotte, Loure and Gigue follow the print bar by bar (`VOICES_READ`, tools/touch/suite-voices.ts); the table is the older, coarser division.**

Staff 1 is the right hand (layers 1:1 top, 1:2, 1:3, 1:5 inner), staff 2 the left hand (2:5 the bass line, 2:6 its lower notes, 2:2, 2:3 an upper left-hand layer in the Allemande).

| dance | voices (layers) | offered to the player |
|---|---|---|
| Allemande | soprano 1:1; middle 1:2, 1:3, 2:2, 2:3; bass 2:5, 2:6 | soprano, bass |
| Courante | right hand 1:1, 1:2, 1:3, 1:5; left hand 2:5, 2:6 | both hands |
| Sarabande | soprano 1:1; middle 2:5; bass 2:6 | soprano, bass |
| Gavotte | soprano 1:1; middle 1:2; bass 2:5 | soprano |
| Bourrée | right hand 1:1; left hand 2:5, 2:6 | both hands |
| Loure | soprano 1:1, 1:3, 1:4; middle 1:2, 2:2, 1:5; bass 2:5, 2:6 | soprano |
| Gigue | soprano 1:1, 1:3; middle 1:2, 1:4, 1:5, 2:1, 2:2; bass 2:5, 2:6 | all three |

The notes a voice's layers write at once (the right hand's second layers, a left hand's octave) go to the band by the game's divisi rule (D363) in
the voices offered; two layers striking the same pitch together are one note (D363: the only notes not kept, two in all). The rule for what is offered is the
research's two-thumb fit (docs/research/KEYBOARD-SUITES.md): "A" dances both hands, "B" (Gavotte, Loure) the top line only; middle voices that only fill in are
not offered.

## Ornaments

**Since 2 Jan 2027 (D2138) the signs, small notes and written-out ornaments are the Bach-Gesellschaft print's (`signs/print/edits.tsv`), not Mutopia's; what follows is how it was done before.**

verits99's file has no ornament marks: the ornaments are written out as notes (the 32nds of a mordent or short trill), which the game plays as notes, always.
The print's signs come from the Mutopia Project's French Suite 5 LilyPond (public domain, typeset by Joel Mayes; source edition "Unknown"), by
`tools/suites/mutopia_ornaments.py`; its derived lists are in `data/sources/bach-suites-ornaments/` (SOURCE.md there; each sign with its bar, place in the
bar and length). A sign is put on the file's note only where the file has that note plain (same bar, place, pitch and length); where the file has the
ornament written out, or the same sign in a repeat's second pass, nothing is put. Of the list's 98 signs: **5 put** (Allemande bar 8 trill on C#5;
Gavotte bar 23 short trill on F#5; Bourrée bar 17 turn on D#5, bar 29 short trill on A4; Gigue bar 6 short trill on C#5), 44 sit where the file writes the
ornament out, 49 in passes not used. The small notes (7 in the Loure, 1 in the Sarabande) are the file's own.
**First version: not checked against the print by eye**; Mutopia's list is sparse in the Courante (none), Gavotte (one) and Gigue (one); LilyPond's
"upprall" (two, Sarabande, both written out in the file) has no sign in the game.

## Not verified

- (2 Jan 2027: the notes, bar counts, halves and ornament signs HAVE since been read against the Bach-Gesellschaft print, Band 45.1 (the revised edition, E. Naumann), pp. 112-119: `signs/print/edits.tsv`, D2138. Not compared: the manuscripts, or a modern critical edition.)
- The licence on MuseScore's own page (403 from this machine).
- (The Allemande's G3 in bar 1, taken from the second time on Mutopia's evidence, is in the Bach-Gesellschaft print too: D2138.)

**Read against the print 2 Jan 2027 (D2138):** `signs/print/edits.tsv` lists every difference between the file and the print (98 rows); the game plays the print. The passage above on ornament signs "not yet lined up" is history. Small uncertain readings:
- Loure bars 3 and 4: signs of three waves, read as long trills; bar 5: the G5's sign read as a mordent, its stroke being broken in the scan;
- Allemande bar 15: the first sign's stroke is broken in the scan, read as a mordent;
- Allemande bar 21: the edition points to a variant of the left hand's D2 in its preface; the main text is taken;
- Allemande bar 3: the right hand's E4 is a quarter note in print; not entered (the key's length only);
- the signs rest on this one edition; no manuscript was compared.

**First endings (D2138):** none needed: every half's last bar differs from its second time only in the upbeat it leads to, which the game takes from the right playing.
