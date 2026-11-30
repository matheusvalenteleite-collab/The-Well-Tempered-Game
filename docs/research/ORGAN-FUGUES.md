# Bach's organ fugues (BWV 531-551, 574-579) and the A minor prelude BWV 543 in the game: first research

Research only, written 28-30 November 2026 by the second account's session (branch `claude/organ-fugues-research`). Nothing was
built, no game code changed, no decision number taken. Method and layout follow `docs/research/ORGAN-TRIO-SONATAS.md`. BWV 552
is left to the Clavier-Übung III session. Files and checks: `data/sources/organ-fugues/SOURCE.md`.

## Summary

1. **The fugues suit the game well: four real voices (one has five layers), the pedal one of them**, entering one at a time,
   like the WTC fugues the game was built on. No chords to divide except a few final bars (D363 covers those).
2. **Free, machine-readable scores exist for 13 of the 27 works**: Mutopia (public domain or CC BY-SA) for 533, 536, 542, 544;
   PDMX (CC0 or public domain) for 531, 537, 540, 541, 542, 543, 549, 578; and only a piano version for 532. **Nothing clean for
   534, 535, 538, 539, 545, 546, 547, 548, 550, 551, 574, 575, 576, 577, 579** (some have files behind IMSLP's human check).
3. **Quality, where checked against a second file, is high**: BWV 542's two independent scores agree on 99.4% of their notes;
   578's 97-99%; 537 98.8% and 543 96% against MIDI files. Several PDMX files write the pedal an octave low (16-foot pitch): a
   one-line fix when building, not a note error.
4. **The game's fugue analysis works on them**, with one limit: it finds subject, answer and entries by itself in 531, 537, 540,
   542, 544, 549 and 578; in 533 and 536 it needs the subject given by hand (the game already allows this, D751's `theme`);
   in the fugues with long, figured subjects (541, 543, 578) it finds more entries when told to look for a shorter head.
5. **Authorship:** IMSLP flags BWV 534 ("uncertain") and 576 ("spurious", after Grove). The literature also doubts 577, and the
   organ version of 539's fugue is an arrangement of the violin fugue BWV 1001 by an unknown hand (**these two not verified
   here**: Wikipedia and Bach Digital were blocked from this session). None of the doubtful ones has a clean source anyway.
6. **Suggested first slice (five): BWV 578, 542, 537, 543 (prelude and fugue), 544.** Reasons in section 5.

## 1. Sources

Cheap routes only (files that already hold the notes). Detail and file names: `data/sources/organ-fugues/SOURCE.md`.

| Source | What it has for these works | Rights |
|---|---|---|
| **Mutopia** (github.com/MutopiaProject/MutopiaProject, `ftp/BachJS/`) | 533 (BG), 536 (BG), 542 (Peters, Urs Metzger, the typesetter of the clean trio sonata 529), 544 (Peters, Metzger); 549's prelude only | 533, 542: public domain; **536, 544: CC BY-SA 3.0** (credit line, as for D366's precedent) |
| **PDMX** (Zenodo 15571083; 40 rows for these numbers) | organ scores of 531, 537, 540, 541, 542, 543, 549, 578 (four of 578); 532 only as a piano version; 546 only as arrangements (viola duet, brass) | CC0 / public domain |
| **IMSLP** (work pages read through its API, 30 Nov) | typeset files behind the download check for 532, 538, 541, 543, 544, 545, 550, 576, 577, 578, 579 (mostly Werner Icking Archive); several are arrangements; licences CC BY, CC BY-SA, or NonCommercial | listed in SOURCE.md; **not opened** |
| **GitHub** | no Humdrum, OpenScore or DCML organ fugues; MIDI files (Dean Lampe 1996, Gary Bricault, others) in ianbacus/midi-and-guitar-tabs | MIDI: rights unclear, **cross-check only** (D366) |

## 2. Fugue by fugue

Measured from the files (bars, voices, the pedal's entry and pace, entries found) where a source exists; the rest from the
general literature, marked *(lit.)*, **not verified**. "Notes/q": notes per quarter while the voice is playing. Durations are
estimates at usual tempi, not timings.

| BWV | fugue | source | voices | the pedal | subject and entries (game's analysis) | stands alone? |
|---|---|---|---|---|---|---|
| 531 C | 74 bars, 4/4, ~3 min | PDMX (CC0) | 4 | enters bar 23, sparse (0.4 notes/q), one subject entry (b. 36) | **automatic**: repeated-note subject of 33 notes; 13 entries | yes, an early piece, short and lively |
| 532 D | 137 bars, alla breve, ~5½ min | PDMX piano version only | 4 *(lit.)* | famous, virtuosic, with the subject *(lit.)* | fails on the piano version (octaves mixed in) | **yes**: Bach also left it separately (BWV 532a, per IMSLP) |
| 533 e | 36 bars, ~2 min | Mutopia (PD) | 4 (+ the pedal taking over the bass) | from bar 12, plain (0.7) | subject needs giving by hand (its repeated-note head varies in rhythm); then 10 entries | yes, but very short |
| 534 f | | none | 5 *(lit.)* | | | **doubtful authorship** (IMSLP) |
| 535 g | | none | 4 *(lit.)* | | | ends in a free toccata coda *(lit.)* |
| 536 A | 182 bars, 3/4, ~4½ min | Mutopia (CC BY-SA) | 4 | from bar 33, plain (0.5) | the answer's head is changed in rhythm, so the automatic subject fails; by hand: 18 entries | yes, a gentle dance-like fugue |
| 537 c | 131 bars, 2/2, ~4½ min | PDMX (PD) | 4 | enters bar 11 with the subject; plain (0.5) | **automatic**: 17-note subject, 11 entries; a chromatic middle section and a return (da capo) | yes |
| 538 d "Dorian" | 222 bars *(lit.)* | none | 4 *(lit.)* | | stile antico, long notes *(lit.)* | yes |
| 539 d | | none (MIDI only) | 4 *(lit.)* | | | an arrangement of the violin fugue BWV 1001; **the organ version's arranger doubtful** *(lit.)* |
| 540 F | 170 bars, 2/2, ~6 min | PDMX (CC0) | 4 | enters bar 18; long notes (0.35) | **automatic** for the first subject (8 notes in half notes, 13 entries); it is a double fugue: the second subject needs giving by hand | yes |
| 541 G | 83 bars, 4/4, ~3½ min | PDMX (CC0) | 4 | from bar 8, **lively** (1.6) | automatic: 6 entries; with a shorter head, 12 | yes |
| 542 g "Great" | 115 bars, 4/4, ~6 min | Mutopia (PD) + PDMX (CC0) | 4 | from bar 14, **lively** (1.4), states the subject | **automatic**: 38-note subject (the Dutch song), 17 entries, all four voices | **yes, most of all**: copied separately from the fantasia in many old sources *(lit.)* |
| 543 a | 151 bars, 6/8, ~4½ min | PDMX (CC0) | 4 | from bar 26 with the subject, lively (1.3), a **pedal solo** near the end *(lit.)* | automatic: 50-note running subject, 7 entries; with a shorter head, 13 (a few spurious) | yes; ends in its own toccata flourish |
| 544 b | 88 bars, 4/4, ~5 min | Mutopia (CC BY-SA) | 4 | from bar 8 with the subject; walking (1.0) | **automatic**: 20 notes, 9 entries | yes, calm and long-breathed |
| 545 C | | none clean (orchestration on IMSLP) | 4 *(lit.)* | | | yes |
| 546 c | | arrangements only | 5? *(lit., uncertain)* | | | the pairing with its prelude may be later *(lit.)* |
| 547 C | | none | 4 + pedal *(lit.)* | the pedal enters only near the end, with the subject in augmentation *(lit.)* | would be a fine test of `findTransformed` | yes |
| 548 e "Wedge" | 231 bars *(lit.)* | none | 4 *(lit.)* | | da capo fugue with toccata episodes *(lit.)* | yes, but long (~8 min) |
| 549 c | 59 bars, 4/4, ~3 min | PDMX (CC0) | 4 in the manuals, + the pedal | **enters only at bar 40, with the subject**, then flourishes (1.5) | **automatic**: 39-note subject, 9 entries incl. the pedal's | yes |
| 550 G | | none clean | 4 *(lit.)* | | | yes |
| 551 a | | none | | | several fugal sections inside one piece *(lit.)* | **no**: the sections run on into each other |
| 574 c (Legrenzi) | | none | 4 *(lit.)* | | double fugue on two themes, then combined; a cadenza (574a is the version without it, per IMSLP) | yes |
| 575 c | | none | 4 *(lit.)* | | | yes |
| 576 G | | none clean (NC file) | | | | **doubtful**: Grove "spurious" (IMSLP) |
| 577 G "Gigue" | | none clean (CC BY-SA MusicXML behind the check) | 3 *(lit.)* | | 12/8 | **doubtful** *(lit.)* |
| 578 g "Little" | 68 bars, 4/4, ~4 min | PDMX (CC0, 3 independent files) | 4 | enters bar 17 with the subject; moderate (0.9) | **automatic**: 51-note subject, 7 entries (8 with a shorter head) | **yes**, written as a fugue alone |
| 579 b (Corelli) | | none clean (NC file) | 4 *(lit.)* | | on Corelli's op. 3 no. 4 (IMSLP) | yes |

**Ornaments** are in the files (e.g. 578: 12 trills and a mordent; 543: 13 signs; 549: 19; 533: 19 mordents; 536: none) and would
be checked against the Bach-Gesellschaft print as for the fugues before (D206).

**What the voices give the player:** the top voices run at 2-2.7 notes per quarter in the lively fugues (542, 543, 578), like a
busy WTC fugue; inner voices 1-1.3. The pedal is a real line, a player's part, in 541, 542, 543 and 549 (and 532, without a
source); in 531, 533, 536, 537 and 540 it is slow or sparse and by the "no dull lines" rule stays with the band.

## 3. The prelude of BWV 543

53 bars, 4/4, ~3½ min; PDMX (CC0, 94.7-95.2% against two MIDI files). Its shape, measured bar by bar:
- bars 1-9: a single line of semiquavers for the manuals alone (first the right hand, then the left);
- bars 10-23: the line over a long pedal note, the two hands answering each other;
- bars 24-28: **a pedal solo** (bars 26-27 the pedal alone, 16 notes a bar);
- bars 30-35: fast manual runs; bars 36-45: sequences in four parts over a walking pedal; bars 46-47 a second short pedal solo;
- bars 48-53: a closing toccata in chords.

For the game: mostly **one virtuoso line passed between the hands and the feet**, not four voices. It plays like the game's
single-line pieces (a prelude, the lute pieces) rather than a fugue: the player could take "the line" (whichever hand or the pedal
has the running notes), which needs the line to be joined from the layers by hand (where it moves between staves), and the final
chords divided (D363). The two pedal solos are a gift for a pedal player. Two passages (bar 23, bars 37-45) have several layers at once and need
(bars 23 and 37-45, chords and doubled notes in the file). No tempo change inside it. **Rough work: medium**, mostly that joining.

## 4. Fit with the owner's rules

- **Whole works, no added notes:** each fugue whole; preludes and fantasias not taken (except 543's, as asked). The prelude-less
  fugues are complete pieces (section 2's last column); 551 is the only one that cannot be cut out.
- **The bass stays audible:** the pedal is the bass; the usual balance check (bass-phone, D1046) applies, with the PDMX pedals
  raised to their real octave first.
- **MORE BACH behind the ricercar, real names:** a new section, e.g. ORGAN FUGUES.
- **Sound:** these are organ works; PIPE ORGAN was remade after "flat and dull" (D302) and the owner found the old organ trio
  "horrible" (D437). Unlike the trio sonatas, these fugues are rarely played by ensembles, but the PDMX arrangements (brass,
  clarinets, saxophones of 578 and 542) show they work for winds: BACH BRASS is a natural one to hear. **The owner listens first.**
- **Repeats and tempo changes:** none inside the fugues measured. 537's fantasia is in 6/4 and its fugue in 2/2, but they are
  separate pieces.

## 5. Suggested first slice: 578, 542, 537, 543, 544

| rank | fugue | why | rough effort |
|---|---|---|---|
| 1 | **578 "Little" G minor** | the best-known organ fugue; CC0; three independent files agree; analysis automatic; four clear entries, the pedal one of them; 4 minutes | small |
| 2 | **542 "Great" G minor** | two independent clean scores (99.4%); 17 entries found by themselves; a lively pedal part; copied alone in Bach's time | small |
| 3 | **537 C minor** | clean (98.8%); automatic analysis; a different character (slow, with a chromatic middle and a return); 4½ minutes | small |
| 4 | **543 A minor, prelude and fugue** | asked for; the fugue clean (96%) with a pedal solo; the prelude the first "single line" organ piece | medium (the prelude's line) |
| 5 | **544 B minor** | Mutopia's Peters edition by the same reliable typesetter; automatic analysis; calm; CC BY-SA (credit line) | small, but no second witness |

Alternates: 531 (short, clean, automatic, but no second witness and a dull pedal) and 549 (clean, automatic, the pedal's late
entry is dramatic). 540 waits for its second subject to be given by hand; 532 and the others wait for sources.

Common work for any of them: entries in the piece table (`tools/touch/more-bach.ts`, its `xmlVoices`, `xmlRanges` for the fugue's
bars, the pedal's octave), checking ornaments against the print, editorial tempi, card pictures, tests in the style of the
Musical Offering's, and a sound choice with a listening page.

## 6. Questions for the owner

1. Organ sound, a brass or wind band, or both to hear first?
2. Start with the five above, or with 578 alone as a test?
3. BWV 543's prelude: worth the work of a "single line" part, or the fugue only for now?
4. The fugues without free sources (532, 538, 547, 548 are the famous ones): download IMSLP files by hand (a few clicks each, some
   are arrangements or NonCommercial), or leave them for now?
5. Is the pedal offered as a player's part where it is lively (541, 542, 543, 549), and left to the band where it is plain?
6. MORE BACH section name: ORGAN FUGUES, or other?

## Not verified (nothing above rests on it)

Authorship beyond IMSLP's two flags (577, 539's arrangement); voices and lengths of the works without sources (marked *lit.*);
whether 541's and 533's lower MIDI agreement (80-86%) hides errors in the scores; every entry list against the print; durations.
