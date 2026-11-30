# Bach's Orgelbüchlein (BWV 599-644) in the game: first research

Research only, written 28-30 November 2026 by a second-account research session (branch `claude/research-orgelbuechlein-582`).
Nothing was built, no game code changed, no decision number taken. Method and layout follow `docs/research/ORGAN-TRIO-SONATAS.md`
(on `claude/zen-newton-g6qk06`) and its brief.

## Summary

1. **Every one of the 46 preludes has a free, machine-readable score on Mutopia**, and the game's own LilyPond reader reads
   all 46. Rights: 14 public domain, 32 CC BY-SA (a credit line, as the Art of Fugue's Mutopia files already carry). Kept in
   `data/sources/orgelbuechlein/` (SOURCE.md there). Independent checks (PDMX MusicXML for 601, 625, 629, 639; Mutopia's second
   editions of 609 and 639) agree 97-100% line by line.
2. **The shape suits the game:** four separate lines in 40 of the 46 (two manuals and pedal), five in 599, 615, 619, 633,
   634, three in the trio 639. No chords to share out except a few chord notes (D363 divisi) and one file (637) that
   writes two lines as chords.
3. **The hymn tune is usually the soprano in plain notes, and the owner's guess is right: it is a dull part.** The hymn is in the
   soprano in 43 of the 46 (in 611 the alto; in 618 a canon of alto and tenor; in 615 it is broken up among the voices), and in
   39 of those it moves about one note a beat or slower (in 600, 603, 607, 608, 612, 617, 619, 628-630, 635 in half or whole
   notes).
   **The good parts are the inner lines and often the pedal:** Bach builds each prelude from one short figure that runs through
   alto, tenor and pedal without stopping. About 40 of the 46 have at least two good lines for the player. Exceptions worth having:
   four preludes where the hymn itself is ornamented into a florid solo (614, **622 O Mensch, bewein**, **639 Ich ruf zu dir**,
   641), the best melodic parts in the book.
4. **Nine are canons** (600, 608, 618, 619, 620, 624, 629, 633, 634): the hymn tune follows itself in two voices (608 is a double
   canon). The file confirms each (the follower matches the leader 82-100% at a fixed delay and interval).
5. **Short:** 18 last under a minute at a usual tempo; the whole book is about an hour; only 622 (about 5 minutes) and 627
   (about 4) are long. **Suggested presentation: Bach's own order, by church season** (eight groups: Advent, Christmas, New
   Year, Candlemas, Passiontide, Easter, Pentecost, the Christian life), each prelude a whole piece of its own.
6. **The link to the game's chorales is strong:** 38 of the 46 tunes are among the game's 370 chorales, every one with its words
   (Alberda and Hentschel's text, D728). The tune could be offered beside its prelude ("the hymn, then Bach's prelude on it").
7. **Repeats:** 17 preludes print a repeat (the hymn's first two lines sung to the same music). This meets the REPEAT button
   of D1078 / D1081 rather than any new question.
8. **Sound:** organ pieces, and the owner found the old organ trio "horrible" (D437); PIPE ORGAN was remade after "flat and
   dull" (D302). The owner chooses by ear (a listening page first).

## 1. Sources

| Source | What | Rights | Checked |
|---|---|---|---|
| **Mutopia** (www.mutopiaproject.org/ftp/BachJS/BWV599 ... BWV644) | all 46, LilyPond; typeset by Urs Metzger (36, from the autograph, Peters 8660 or Peters' Bach-Album), Gérard Gréco (9, Bach-Gesellschaft 1893 / Fauré-Durand 1920), Pierre Pouillon (622, from Fauré's edition; 599 from Metzger's file) | PD 14; CC BY-SA 2.5 8; CC BY-SA 3.0 24 (per work in SOURCE.md) | all 46 read whole by `tools/touch/lily_json.py`; the second editions of 609 and 639 compared |
| **PDMX** (Zenodo 15571083) | MusicXML for 601, 625 (two), 629, 639 (two); arrangements of 639 and 641 (not kept) | CC0 / PD Mark | read by `tools/touch/musicxml.ts`, compared with Mutopia (section 2) |
| github.com/Buschke/sheet-music | eight Orgelbüchlein LilyPond files | | copies of Mutopia's files, so no check |
| IMSLP | Bach-Gesellschaft Band 25.2 (1893), Peters, Novello, the autograph facsimile | old prints PD | **not opened** (not needed for the notes; the print to settle ornament signs and disagreements) |
| Humdrum / KernScores / DCML / OpenScore | none found for these works | | GitHub code search, 30 Nov |

Ornament signs in the files: 119 in all, unevenly (622: 25; 641: 21; 615: 16; 633: 14; 634: 10; most preludes 0-3). Gréco's and
Pouillon's Bach-Gesellschaft-based files and Metzger's autograph-based ones may mark ornaments differently: "ornaments from the
print" means checking each against the Bach-Gesellschaft print, as for the fugues (D206). **Not verified.**

## 2. Cross-checks

Each Mutopia line's notes, in order, found in the other file (pitch order matched, octave noted):

| BWV | other edition | agreement |
|---|---|---|
| 601 | PDMX 5038194 (CC0) | 96.8-100% per line, against Mutopia read as printed (repeat once) |
| 609 | Mutopia, Pouillon (from Fauré) | manuals 100%, 100%, 97.8% (one note); pedal 100% once Metzger's octave is mended (below), at the same onsets |
| 625 | PDMX 4885379 (CC0) | 98.7-100% (also at the same onsets: 99.4% of PDMX's notes) |
| 629 | PDMX 186150 (PD Mark) | 100% every line, at the same onsets |
| 639 | PDMX 6304139 and 3880181 (CC0); Mutopia's second edition (Pouillon) | 100% every line in all three (PDMX's pedal an octave lower) |

**File faults to mend in a build** (none changes a note's name or time): BWV 609 and 619 write the pedal an octave below the
print (a `"bass_8"` clef, which in LilyPond only changes the drawing); five files begin with a byte-order mark the reader stops
on; 637 writes alto and soprano as chords on one staff (47 places); voices are named by staff, not as soprano/alto.

## 3. Piece by piece

"Lines" are top to bottom: S, A, T, B (pedal marked "ped"; five-voice pieces T1/T2). The number is notes per quarter-note
(how busy the line is). **hymn** = the line that carries the chorale tune; **good** = busy enough and independent (at least 1.4
notes a quarter, or two notes a second at the estimated tempo); fair/plain below that. "About" is a rough duration at a usual
tempo, with repeats played (**estimates, not measured from recordings**). The last column gives the game's chorale(s) with the
same tune (data/touch/chorales.json "chorNNN"), found by comparing the hymn line's melody with each chorale's soprano (the step
sizes in order), checked against the title.

| no. | BWV | chorale | season | metre | bars printed (played) | about | lines: who has what (notes per quarter) | canon | the game's chorale with this tune |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 599 | Nun komm, der Heiden Heiland | Advent | 4/4 | 10 | 1:00 | S 0.9/q hymn; A 1.7/q **good**; T1 0.7/q plain; T2 1.6/q **good**; B(ped) 1.4/q **good** — a fifth line in places (chord notes) |  | no. 170, no. 028 |
| 2 | 600 | Gott, durch deine Güte | Advent | 3/2 | 26 | 1:34 | S 0.3/q hymn (canon); A 1.9/q **good**; T(ped) 0.3/q hymn (canon); B 1.0/q fair — 1 ornament signs | soprano and tenor (on the pedal), at the octave, a bar apart | no. 018 (same tune, words "Gottes Sohn ist kommen") |
| 3 | 601 | Herr Christ, der einig Gotts Sohn | Advent | 4/4 | 10 (21) | 1:21 | S 0.9/q hymn; A 2.6/q **good**; T 3.1/q **good**; B(ped) 2.1/q **good** |  | no. 303 (probably: 0.63 alike) |
| 4 | 602 | Lob sei dem allmächtigen Gott | Advent | 4/4 | 10 | 0:43 | S 0.9/q hymn; A 3.3/q **good**; T 2.8/q **good**; B(ped) 2.4/q **good** |  | — |
| 5 | 603 | Puer natus in Bethlehem | Christmas | 3/2 | 17 | 0:53 | S 0.3/q hymn; A 1.5/q **good**; T 1.7/q **good**; B(ped) 0.8/q fair |  | no. 012 |
| 6 | 604 | Gelobet seist du, Jesu Christ | Christmas | 4/4 | 12 | 0:55 | S 1.1/q hymn; A 1.5/q **good**; T 1.7/q **good**; B(ped) 1.9/q **good** — 1 ornament signs |  | no. 160, no. 288, no. 051 |
| 7 | 605 | Der Tag, der ist so freudenreich | Christmas | 4/4 | 19 (24) | 1:20 | S 0.9/q hymn; A 2.7/q **good**; T 2.0/q **good**; B(ped) 1.5/q **good** |  | no. 158 |
| 8 | 606 | Vom Himmel hoch, da komm ich her | Christmas | 4/4 | 10 | 0:43 | S 1.2/q hymn; A 2.7/q **good**; T 2.8/q **good**; B(ped) 1.4/q **good** |  | no. 344, no. 046 |
| 9 | 607 | Vom Himmel kam der Engel Schar | Christmas | 3/2 | 19 | 0:54 | S 0.3/q hymn; A 0.8/q fair; T 3.2/q **good**; B(ped) 0.8/q fair |  | — |
| 10 | 608 | In dulci jubilo | Christmas | 3/2 | 37 | 1:29 | S 0.4/q hymn (canon); A 1.2/q **good**; T(ped) 0.3/q hymn (canon); B 1.2/q **good** | double canon at the octave: soprano with tenor (pedal), alto with bass, a bar apart | no. 143 |
| 11 | 609 | Lobt Gott, ihr Christen allzugleich | Christmas | 4/4 | 11 | 0:40 | S 1.1/q hymn; A 3.3/q **good**; T 3.0/q **good**; B(ped) 1.7/q **good** — pedal written an octave low in the file (clef "bass_8"); the print is an octave higher |  | no. 054, no. 342, no. 276 |
| 12 | 610 | Jesu, meine Freude | Christmas | 4/4 | 13 (19) | 2:07 | S 0.8/q hymn; A 2.8/q **good**; T 2.8/q **good**; B(ped) 2.4/q **good** |  | no. 138, no. 324, no. 283, no. 263, no. 356, no. 096 |
| 13 | 611 | Christum wir sollen loben schon | Christmas | 4/4 | 15 | 1:00 | S 3.1/q **good**; A 1.0/q hymn; T 2.9/q **good**; B(ped) 1.7/q **good** — the hymn in the alto; 3 ornament signs |  | no. 056 |
| 14 | 612 | Wir Christenleut | Christmas | 4/4 | 24 (34) | 1:22 | S 0.4/q hymn; A 2.6/q **good**; T 1.7/q **good**; B(ped) 1.1/q fair |  | no. 321, no. 360, no. 055 |
| 15 | 613 | Helft mir Gotts Güte preisen | New Year | 4/4 | 14 (17) | 0:56 | S 1.0/q hymn; A 2.3/q **good**; T 2.2/q **good**; B(ped) 1.6/q **good** |  | no. 099, no. 123, no. 088 |
| 16 | 614 | Das alte Jahr vergangen ist | New Year | 4/4 | 13 | 2:00 | S 2.6/q **ornamented hymn**; A 1.9/q **good**; T 1.4/q **good**; B(ped) 1.2/q fair — hymn ornamented; 1 ornament signs |  | no. 314 |
| 17 | 615 | In dir ist Freude | New Year | 3/2 | 51 (63) | 2:31 | S 0.9/q **good**; A 0.5/q plain; T1 0.7/q fair; T2 0.8/q **good**; B(ped) 0.7/q fair — the hymn broken into fragments shared among the voices, no line carries it whole; 16 ornament signs |  | — |
| 18 | 616 | Mit Fried und Freud ich fahr dahin | Purification | 4/4 | 15 | 1:00 | S 1.2/q hymn; A 3.0/q **good**; T 3.5/q **good**; B(ped) 1.9/q **good** — 2 ornament signs |  | no. 325, no. 049 |
| 19 | 617 | Herr Gott, nun schleuß den Himmel auf | Purification | 6/4 | 18 (24) | 1:19 | S 0.4/q hymn; A 0.5/q plain; T 4.0/q **good**; B(ped) 1.7/q **good** — hymn with an alto moving with it in the same slow rhythm; 3 ornament signs |  | — |
| 20 | 618 | O Lamm Gottes, unschuldig | Passiontide | 4/4 | 20 (27) | 2:24 | S 3.4/q **good**; A 0.6/q hymn (canon); T(ped) 0.6/q hymn (canon); B 3.4/q **good** — 7 ornament signs | tenor (pedal) and alto, at the fifth, a half note apart | no. 165 |
| 21 | 619 | Christe, du Lamm Gottes | Passiontide | 3/2 | 16 | 1:00 | S 0.2/q hymn (canon); A 0.7/q plain; T1 0.6/q plain; T2 0.2/q hymn (canon); B(ped) 0.6/q plain — pedal an octave low in the file, as 609; five voices | tenor and soprano, at the twelfth, a bar apart | — |
| 22 | 620 | Christus, der uns selig macht | Passiontide | 4/4 | 25 | 1:40 | S 0.8/q hymn (canon); A 2.2/q **good**; T 2.2/q **good**; B(ped) 0.7/q hymn (canon) | soprano and pedal, at two octaves, a bar apart | no. 307, no. 198, no. 113 |
| 23 | 621 | Da Jesus an dem Kreuze stund | Passiontide | 4/4 | 12 | 0:55 | S 1.1/q hymn; A 2.5/q **good**; T 3.2/q **good**; B(ped) 1.5/q **good** |  | — |
| 24 | 622 | O Mensch, bewein dein Sünde groß | Passiontide | 4/4 | 25 | 5:20 | S 3.1/q **ornamented hymn**; A 2.1/q **good**; T 2.2/q **good**; B(ped) 1.8/q **good** — the longest; hymn richly ornamented; 25 ornament signs |  | no. 306, no. 201 |
| 25 | 623 | Wir danken dir, Herr Jesu Christ | Passiontide | 3/4 | 18 | 0:45 | S 0.7/q hymn; A 2.1/q **good**; T 2.0/q **good**; B(ped) 1.8/q **good** — 2 ornament signs |  | no. 189 (same tune, other words, probably) |
| 26 | 624 | Hilf Gott, dass mir's gelinge | Passiontide | 4/4 | 17 | 1:04 | S 0.9/q hymn (canon); A 1.0/q hymn (canon); T 6.0/q **good**; B(ped) 1.6/q **good** | soprano and alto, at the fifth, a half note apart | no. 302, no. 199 |
| 27 | 625 | Christ lag in Todesbanden | Easter | 4/4 | 12 (17) | 1:17 | S 1.1/q hymn; A 2.4/q **good**; T 2.5/q **good**; B(ped) 2.0/q **good** |  | no. 261, no. 184, no. 015, no. 371 |
| 28 | 626 | Jesus Christus, unser Heiland, der den Tod | Easter | 12/8 | 9 | 0:54 | S 0.7/q hymn; A 1.0/q fair; T 1.2/q fair; B(ped) 1.1/q fair — 1 ornament signs |  | no. 174 |
| 29 | 627 | Christ ist erstanden | Easter | 4/4 | 62 | 3:44 | S 0.5/q hymn; A 2.0/q **good**; T 2.0/q **good**; B(ped) 1.7/q **good** — three verses played through; 1 ornament signs |  | no. 197 (probably: three verses in a row) |
| 30 | 628 | Erstanden ist der heil'ge Christ | Easter | 3/2 | 17 | 0:48 | S 0.4/q hymn; A 1.0/q **good**; T 1.7/q **good**; B(ped) 0.3/q plain |  | no. 176? (uncertain: 0.60) |
| 31 | 629 | Erschienen ist der herrliche Tag | Easter | 3/2 | 19 | 0:57 | S 0.4/q hymn (canon); A 1.1/q **good**; T 1.2/q **good**; B(ped) 0.3/q hymn (canon) | soprano and pedal, at two octaves, a bar apart | no. 017 |
| 32 | 630 | Heut triumphieret Gottes Sohn | Easter | 3/2 | 28 | 1:17 | S 0.3/q hymn; A 1.3/q **good**; T 1.2/q **good**; B(ped) 0.6/q plain — 1 ornament signs |  | no. 079 |
| 33 | 631 | Komm, Gott Schöpfer, Heiliger Geist | Pentecost | 12/8 | 9 | 0:40 | S 0.7/q hymn; A 2.3/q **good**; T 2.6/q **good**; B(ped) 0.7/q plain — 7 ornament signs |  | no. 187 |
| 34 | 632 | Herr Jesu Christ, dich zu uns wend | The Christian life | 4/4 | 11 (18) | 1:02 | S 0.8/q hymn; A 2.4/q **good**; T 2.6/q **good**; B(ped) 1.4/q **good** |  | no. 136 (probably: 0.63) |
| 35 | 633 | Liebster Jesu, wir sind hier | The Christian life | 4/4 | 10 (15) | 1:15 | S 0.9/q hymn (canon); A 0.9/q hymn (canon); T1 1.8/q **good**; T2 1.4/q **good**; B(ped) 1.3/q fair — the later, "distinctius" copy of 634; 14 ornament signs | soprano and alto, at the fifth (a fourth below), a half note apart (the "distinctius" version) | no. 328, no. 131 |
| 36 | 634 | Liebster Jesu, wir sind hier | The Christian life | 4/4 | 10 (15) | 1:15 | S 1.1/q hymn (canon); A 1.0/q hymn (canon); T1 1.6/q **good**; T2 1.4/q **good**; B(ped) 1.3/q fair — 10 ornament signs | soprano and alto, as 633 (the earlier version) | no. 328, no. 131 |
| 37 | 635 | Dies sind die heilgen zehn Gebot | The Christian life | 2/2 | 21 | 0:45 | S 0.5/q hymn; A 2.9/q **good**; T 2.4/q **good**; B(ped) 2.0/q **good** |  | no. 127 |
| 38 | 636 | Vater unser im Himmelreich | The Christian life | 4/4 | 13 | 0:51 | S 1.1/q hymn; A 2.2/q **good**; T 2.2/q **good**; B(ped) 2.0/q **good** |  | no. 267, no. 047, no. 110 |
| 39 | 637 | Durch Adams Fall ist ganz verderbt | The Christian life | 4/4 | 12 (17) | 1:18 | S+A on one staff 2.8/q (hymn and alto); T 3.1/q **good**; B(ped) 1.0/q fair — the file writes alto and soprano as chords on one staff (47): to be split into two lines |  | no. 126, no. 100 |
| 40 | 638 | Es ist das Heil uns kommen her | The Christian life | 4/4 | 10 (15) | 0:47 | S 1.3/q hymn; A 2.3/q **good**; T 3.2/q **good**; B(ped) 1.9/q **good** |  | no. 335, no. 290, no. 004 |
| 41 | 639 | Ich ruf zu dir, Herr Jesu Christ | The Christian life | 4/4 | 14 (19) | 2:24 | S 1.3/q **ornamented hymn**; A 4.0/q **good**; B(ped) 2.0/q **good** — a trio: hymn ornamented on top, running middle line, pedal |  | no. 071 |
| 42 | 640 | In dich hab ich gehoffet, Herr | The Christian life | 4/4 | 11 | 0:44 | S 1.1/q hymn; A 2.1/q **good**; T 2.5/q **good**; B(ped) 1.9/q **good** |  | — (another tune than nos. 077, 118) |
| 43 | 641 | Wenn wir in höchsten Nöten sein | The Christian life | 4/4 | 10 | 2:15 | S 4.4/q **ornamented hymn**; A 1.7/q **good**; T 1.7/q **good**; B(ped) 1.6/q **good** — hymn richly ornamented (written-out coloratura); 21 ornament signs |  | nos. 068, 247 by title (the ornaments hide the tune from the machine) |
| 44 | 642 | Wer nur den lieben Gott lässt walten | The Christian life | 4/4 | 10 (16) | 1:04 | S 0.9/q hymn; A 3.8/q **good**; T 4.3/q **good**; B(ped) 1.9/q **good** |  | no. 062, no. 339, no. 112, no. 146, no. 104 |
| 45 | 643 | Alle Menschen müssen sterben | The Christian life | 4/4 | 12 (16) | 1:04 | S 1.0/q hymn; A 2.6/q **good**; T 2.9/q **good**; B(ped) 2.3/q **good** — 1 ornament signs |  | — (another tune than no. 153) |
| 46 | 644 | Ach wie nichtig, ach wie flüchtig | The Christian life | 4/4 | 10 | 0:48 | S 1.1/q hymn; A 3.4/q **good**; T 3.3/q **good**; B(ped) 1.4/q **good** — 2 ornament signs |  | no. 048 |

What the table says, in plain words:
- **The hymn line is the dull part** in almost every prelude: one note a beat or slower. Offering it would break "no dull lines
  as the player's part" except in 614, 622, 639 and 641, where it is ornamented into a real solo.
- **The alto and tenor are the good parts** (2-4 notes a quarter, the prelude's figure without a break): the natural default
  for the player. **The pedal is good in about two thirds** (often the same figure in the bass: 601, 602, 610, 643 are
  lively pedal parts); plain in 603, 607, 619, 628-631.
- **Weak spots:** 619 (five slow lines, no busy one) and 626 (all lines fair) have no clearly good part; 615 breaks the tune into
  fragments across all voices (lively, but no single "melody").
- **The canons:** in 600, 620 and 629 the two canonic voices are the slow hymn, so the good parts are the free voices; in 608 the
  second canon (alto with bass) is itself busy; in 618 the alto/tenor canon is slow and the outer voices run.

## 4. Fit with the game

- **Whole works, no added notes:** yes. Each prelude complete as printed. The four ornamented hymns (614, 622, 639, 641) carry
  their written ornaments in the notes; the signs come from the print.
- **Lengths and presentation.** 18 are under a minute, 25 between one and two and a half, three longer (618 about 2½, 627
  about 4, 622 about 5); the book is about an hour. Bach ordered it by the church year, and his title page calls it a book in
  which "a beginning organist is given guidance" in working out a chorale. Suggested: a MORE BACH section ORGELBÜCHLEIN, its
  cards grouped by season in Bach's order (Advent 4 preludes, about 4½ min; Christmas 10, 11½; New Year 3, 5½; Candlemas 2,
  2½; Passiontide 7, 13; Easter 6, 9; Pentecost 1; the Christian life 13, 15½). Each prelude is played as a whole piece (a
  season is a group of cards, not one long piece). A season played through could be offered later as a chain, if the owner
  wants one.
- **The chorales' link.** For 38 of the 46 the same tune is already in the CHORALES tab, with its words. Ways to use it (the
  owner chooses): a "hear the hymn first" button on the prelude's card that plays the four-part chorale; the hymn's first
  stanza in the prelude's ABOUT text (not drawn in play, D679 draws words only for the chorales themselves); the chorale's card
  pointing to its prelude. The eight without a match (602, 607, 615, 617, 619, 621, 640, 643) are old tunes Bach did not
  harmonise in the four-part collection, or other tunes under the same title.
- **Canons:** the game already shows canons by their leader and follower (D707's dux/comes, the Musical Offering's canons,
  D964) without words in play: the same table form works for the nine.
- **Repeats** (17 preludes, the hymn's first section): the REPEAT button (D1078, D1081) fits exactly; without it, the
  prelude plays once through as printed.
- **Tempo:** no tempo change inside any prelude; tempi editorial (no recordings in the game).
- **The bass stays audible:** the pedal is the bass; the usual balance check (D1046).
- **Sound:** PIPE ORGAN or CHAMBER ORGAN, or a consort (strings or winds take these well: the hymn on a reed or a trumpet, the
  inner lines on strings); a listening page first, given D437.
- **Names:** real titles (the German first line, an English gloss on the card); invented names are only for the WTC.
- **MORE BACH stays behind the ricercar.**

## 5. Suggested first slice

**Christmas (10 preludes, BWV 603-612),** or the smaller **Advent (599-602)** as a proof. Reasons: Christmas has the best-known
tunes (Vom Himmel hoch, In dulci jubilo, Lobt Gott, Jesu meine Freude), every tune but one (607) already in the CHORALES tab,
lively inner lines throughout, one canon (608, the double canon) to exercise the canon table, two pieces with repeats (610,
612) to exercise REPEAT, and one file fault to mend (609's pedal octave). Six of the ten are public domain, four CC BY-SA.

Rough work: a piece table in `tools/touch/more-bach.ts` (as the Inventions: one Mutopia file per piece), the lines ordered by
pitch and named SATB, the hymn line marked (so the default player's part is never it), 608's canon entries, editorial tempi,
the chorale link, card pictures, a sound with a listening page. Small to medium; the riskiest part is the sound.

Then **622 and 639** on their own (the ornamented hymns, famous, the best solo lines), then the rest by season.

## 6. Questions for the owner

1. Present by church season in Bach's order, or one long list, or by tune (with their chorales)?
2. Should the hymn tune ever be the player's part (only the four ornamented ones, or never), or always the band's?
3. Link to the CHORALES tab: a "hear the hymn first" button, the words in the ABOUT text, or both?
4. Sound: organ, or a consort, or both to hear first?
5. First slice: Christmas, Advent, or 622 and 639?
6. 619 and 626 have no clearly good line: include them (whole book) with their best line offered, or leave them out?

## Not verified (nothing above rests on it)

Durations (estimated from usual tempi, not recordings); the ornament signs against the Bach-Gesellschaft print; the eight
"no match" tunes against a hymnal; the "probably" matches (601, 623, 627, 628, 632) by ear; the 32 files never compared with a
second edition (Mutopia is the only clean source for them).

## 7. The owner's rulings (30 November 2026)

1. **Presentation: by church season, in Bach's order.** This is also the canonical order: it is the order of Bach's autograph
   (Berlin, Mus. ms. Bach P 283), planned as a book for the whole church year (164 titles planned, 46 written), and the order
   every complete edition and recording follows. Eight groups, as in section 4.
2. **The player's part: the inner lines and the pedal; the hymn line only where it is ornamented** (614, 622, 639, 641).
   **The plain hymns by themselves, as a way in:** the owner would like the player to be able to get to know a hymn before its
   ornamented prelude, which is "sophisticated music and sometimes hard to understand". All four ornamented preludes already
   have their hymn in the CHORALES tab, words included: 614 → chorale no. 314 (BWV 289), 622 → nos. 201 and 306 (BWV 402), 639 →
   no. 071 (BWV 177/5), 641 → nos. 068 and 247 (BWV 431, 432; by title, to be checked by ear). So "the hymn first" needs no new
   source: a link from the prelude's card to its chorale (and back), for these four at least, and for all 38 that have one.
3. **First slice: Christmas (BWV 603-612).**
4. **Sound: organ, following historically informed practice** (as ruled for the Schübler chorales,
   `docs/research/SCHUEBLER.md` §9 on `claude/schuebler-research-pzwxs4`): where Bach or historically informed organists put a
   line on another manual or stop, the game does too. PIPE ORGAN, or new organ colours.

## 8. Registration: what Bach marked, and common practice

**What the files show of Bach's own marks** (Metzger typeset most of his files from the autograph and copied its headings; the
autograph itself **not seen** by this session):

| BWV | mark | meaning for the game |
|---|---|---|
| 600 | "Man. Princip. 8 fs.", "Ped. Tromp. 8 fs." | **Bach's own registration:** the manuals on a Principal 8′, the canonic tenor (the hymn) on a **trumpet 8′ in the pedal**, sounding as written. A web search found the Principal 8′ also in a Berlin copy; the trumpet mark **not confirmed** beyond Metzger's file |
| 604, 605, 610, 619, 624, 629, 634, 641 | "à 2 Clav. (e/&) Ped." | two manuals: the hymn on one (a solo colour), the other lines on the other |
| 622 | "à deux claviers" (Pouillon, after Fauré's edition, from the autograph's "a 2 Clav. & Ped."); "Adagio assai", and **"Adagiosissimo"** near the end | two manuals (the ornamented hymn on a solo colour); **a tempo change inside the piece** (D1078) |
| 639 | "à deux claviers et pédale" (Pouillon) | a trio: the ornamented hymn on one manual, the running line on another, pedal |
| 610 | "Largo" | the tempo word |
| 611 | "Choral in Alto" | the hymn in the alto |
| 618, 620, 629, 634 | "Canone alla Quinta" / "in Canone all'Ottava" / "in Canone" (618 also "Adagio") | the canons as named |

The others carry no mark in these files; Bach's autograph should be read for the rest (links below). The French titles in
Gréco's and Pouillon's files ("à un clavier et pédale", a registration in 609's Pouillon file) come from Fauré's 1917-1920
edition: **editorial, not Bach's**, so not followed.

**Common practice of historically informed organists** (a summary of general knowledge, **not checked recording by
recording**, as in the Schübler report): a prelude marked "a 2 Clav." gives the hymn a solo colour that carries (a reed such
as Trompete, Krummhorn or Regal, or a Sesquialtera / Cornet), the accompanying lines a quieter 8′ (flutes, Gedackt,
sometimes with a 4′), the pedal a soft 16′ and 8′; one-manual preludes on one plenum or a single colour, with the pedal coupled
or its own 16′+8′; the colour set once for the piece, never changed with the music's loudness (so it agrees with D508). For the
game: **one organ colour per line, fixed for the piece,** chosen from these; in 600 Bach's own (Principal 8′, pedal trumpet 8′).
The owner hears it first (a listening page: the Christmas slice on PIPE ORGAN and on two or three line-colour sets).

**Also found while checking:** Gréco's file of 614 (and three places in 639, one in 625) writes ornaments as drawn symbols the
game's reader does not see (614: 9 signs, of which the reader counted 1): a build must read them, or take them from the print.

**Links for the owner** (downloads that need a human click; IMSLP shows a preview, the whole file comes from its "Download"
button after its wait/human check):
- The Orgelbüchlein's IMSLP page (the autograph facsimile and the Bach-Gesellschaft edition, Band 25.2, 1893):
  https://imslp.org/wiki/Orgelb%C3%BCchlein,_BWV_599-644_(Bach,_Johann_Sebastian)
- The autograph is Berlin, Staatsbibliothek, Mus. ms. Bach P 283: search "P 283" at https://www.bach-digital.de (Bach Digital
  was unreachable from the Schübler session; **link not tested here**).
