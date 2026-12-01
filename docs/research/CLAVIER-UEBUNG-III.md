# Clavier-Übung III, the "German Organ Mass" (BWV 552, 669-689) in the game: first research

Research only, written 28-30 November 2026 by the second account's session (branch `claude/clavier-uebung-iii-research`).
Nothing was built, no game code changed, no decision number taken. Follows `docs/research/RESEARCH-BRIEF.md`, with
`docs/research/ORGAN-TRIO-SONATAS.md` as the model. Files: `data/sources/clavier-uebung-3/` (SOURCE.md there).

**Status, 1 December 2026:** built and live: the St Anne fugue and prelude, 676 and 677. Built on dev, not deployed: the ten manualiter settings (672-675, 679, 681, 683, 685, 687, 689; D1158-D1160, data/sources/clavier-uebung-3/CU3-MANUALITER-FIXES.md). Still to do: the large settings with a long-note cantus (669-671, 678, 680, 682, 684, 686, 688).

## Summary

1. **What it is.** Bach's 1739 print: the Prelude in E♭ (BWV 552/1) at the front and the "St Anne" fugue (552/2) at the end;
   between them 21 chorale preludes on the Lutheran Mass and catechism hymns, most of them twice, a large setting with pedal
   and a small one for the hands alone (manualiter); and the four Duets, which are **already in the game** (MORE BACH, FOUR
   DUETS, D751; see "The Duets" below). 23 pieces to consider here, from 1 to about 10 minutes each.
2. **Sources are good for most of it.** Mutopia has 16 of the 21 chorales, one typesetter (Urs Metzger), from Peters
   editions, mostly **CC BY-SA** (a credit line, as for the Duet in E minor). PDMX has **St Anne whole (CC0)** and three
   chorales (CC0) that **agree with Mutopia 99.8-99.9%** where both exist (670, 676). The remaining five (684, 685, 686,
   688, 689) exist only as **Wikimedia Commons MIDI labelled public domain**, usable but each line doubled at other octaves.
   For the St Anne fugue a second, independent encoding (Humdrum, from Novello) agrees with PDMX on 99.2% of notes.
3. **The chorale melody is the band's, not the player's** (as asked). In 13 of the 21 the hymn tune is sounded whole in long
   notes in one voice (soprano, tenor, alto, pedal, or a canon of two voices); the player takes one of the moving lines
   around it. In the other 8 (the small fughettas, 680, 676) the tune is only quoted in the counterpoint, so every line is
   a possible part. Section 2 gives each piece's voices, pedal and the tune's place.
4. **Five pieces are in the old church style (stile antico):** the three large Kyries (669-671), Aus tiefer Not a 6 (686),
   and the St Anne fugue's first section. Long 4/2 bars, slow white notes, few quick values: the "dull line" risk is real
   there, and the game's grade and hit timing will feel very different.
5. **St Anne's fugue is three fugues in one** (section 3): 4/2 (bars 1-36), 6/4 (37-81, hands only, no pedal), 12/8
   (82-117), the first subject returning in the other two. It needs the metre and tempo changes inside a piece that D1078
   already rules the game must learn. The prelude has no metre change.
6. **Suggested first slice: the St Anne fugue alone**, or, if the tempo work is not ready, two short chorales with no tempo
   change and clean double sources: **676 (trio, pedal) and 677 (fughetta)** (section 5).

## 1. Sources

| pieces | best source | rights | how checked | notes |
|---|---|---|---|---|
| 669-683, 687 (16 chorales) | Mutopia (Urs Metzger), Peters 8660-8662; 687 from Wolfram's Bach-Album | CC BY-SA 3.0 (683: 4.0; 687: public domain) | read whole by the game's reader; each file's own MIDI holds 99-100% of its notes | 675 and 687 have printed repeats with two endings |
| 552, Prelude and Fugue | PDMX, MuseScore 5081094 (2018) | CC0 | fugue against the Humdrum file: 99.2% | the only full score file found; pedal written an octave low |
| 552/2, fugue only | Humdrum kern, from the Novello edition, "double-entry error detection & correction" | no licence stated: cross-check only (D366) | read: 117 bars, five voices | from a public course repository |
| 670, 675, 676 | PDMX (MuseScore 6118778, 5897641, 5910867) | CC0 | against Mutopia: 670 1140/1141 notes; 676 99.8% each line; 675 96-99% in pitch order (repeat written differently) | an independent second witness |
| 684, 685, 686, 688, 689 | Wikimedia Commons "Organ-BWV684.mid" etc. | "Public domain" as recorded by a third-party collection; **not verified on Commons** (blocked here) | read: step-entered, one track per line, every line copied at 2-3 octaves | the only files found; no second witness |
| all | IMSLP: scans (1739 print, Bach-Gesellschaft Band 3, NBA IV/4), typeset PDFs CC BY-NC | PD scans / non-commercial | not downloaded (human check) | the print to settle disagreements and ornaments |

Peter Billam's muscript texts of 552/2, 686 and 689 (Artistic License 2.0) are a further possible witness, in a format the
game cannot read yet.

**Ornaments.** The Mutopia files carry Peters' signs, sparsely: 682 the most (13 short trills, 6 double, 2 mordents, 4
graces), 676 12, 681 12, most others 0-4. Peters 1840s-1900s signs are close to the print but not identical: as for the
fugues (D206), the signs should be read off the 1739 print or the Bach-Gesellschaft before shipping. The Commons MIDI files
have none. 682's dotted "Lombard" rhythms and triplets are written out, so they are notes, not ornaments.

## 2. Piece by piece

Measured with `tools/touch/lily_json.py` (Mutopia), `tools/touch/musicxml.ts` (PDMX) and `tools/touch/midi.ts` (Commons).
"Moving lines" are the candidates for the player; the cantus firmus (the hymn in long notes) is left to the band.
Durations are typical concert times, **estimates, not verified**.

| BWV | title (Mass part) | metre, bars | voices / pedal | where the hymn is | moving lines (notes per quarter) | min. | source |
|---|---|---|---|---|---|---|---|
| 552/1 | Praeludium pro Organo pleno | 4/4, 205 | 5 with pedal; chordal | none | see section 3 | 9-10 | PDMX |
| 669 | Kyrie, Gott Vater | 4/2, 42 | 4: three manual + pedal | **soprano**, long notes | alto, tenor, pedal (0.7, white notes) | 3½ | Mutopia |
| 670 | Christe, aller Welt Trost | 4/2, 61 | 4 | **tenor** | soprano, alto, pedal (0.7-0.8) | 4½ | Mutopia + PDMX |
| 671 | Kyrie, Gott heiliger Geist | 4/2, 60 | 5, organo pleno | **pedal** (bass) | four manual voices (0.6-0.85) | 4½ | Mutopia |
| 672 | Kyrie (small) | 3/4, 32 | 4, manualiter | quoted only | all four (0.8-1.1) | 1½ | Mutopia |
| 673 | Christe (small) | 6/8, 30 | 4, manualiter | quoted only | all four (1.0-1.6) | 1½ | Mutopia |
| 674 | Kyrie (small) | 9/8, 34 | 4, manualiter | quoted only | all four (0.7-0.9) | 1½ | Mutopia |
| 675 | Allein Gott (Gloria) | 3/4, 48 + repeat | 3, manualiter | **alto**, long notes | soprano (3.3), bass (2.8): triplet runs | 3 | Mutopia + PDMX |
| 676 | Allein Gott | 6/8, 127 | trio: two manuals + pedal | paraphrased in the upper lines | all three (2.5 / 2.5 / 1.3) | 4½ | Mutopia + PDMX |
| 677 | Allein Gott (fughetta) | 4/4, 20 | 3, manualiter | quoted in the subject | all three (1.8-2.3) | 1 | Mutopia |
| 678 | Dies sind die heil'gen zehn Gebot (Commandments) | 6/4, 60 | 5: two upper + canon + pedal | **canon at the octave** of two middle voices | the two upper lines (1.8), pedal (0.9) | 5 | Mutopia |
| 679 | Dies sind (fughetta) | 12/8, 36 | 4, manualiter | quoted in the subject | all four (0.8-1.3) | 1½ | Mutopia |
| 680 | Wir glauben (Creed), "Giant fugue" | 2/4, 101 | 4: three manual + pedal ostinato | paraphrased in the subject | all four; pedal 0.8 | 3 | Mutopia |
| 681 | Wir glauben (fughetta) | 4/4, 16 | 3-4, manualiter, French overture | quoted | upper two (1.6), bass (2.2) | 1 | Mutopia |
| 682 | Vater unser (Lord's Prayer) | 3/4, 92 | 5: two ornate upper + canon + pedal | **canon at the octave** of two inner voices | two upper lines (2.8-3.0, Lombard rhythms, triplets), pedal (1.8) | 6½ | Mutopia |
| 683 | Vater unser (small) | 6/8, 25 | 4, manualiter | **soprano**, plain | alto, tenor, bass (1.6-2.1) | 1½ | Mutopia |
| 684 | Christ unser Herr zum Jordan kam (Baptism) | 4/4, about 80 | 4: three manual + pedal | **pedal**, in the tenor (4′) | three manual lines; one in running semiquavers (3.1) | 4½ | Commons MIDI |
| 685 | Christ unser Herr (small) | 3/4, 27 | 3, manualiter | quoted, with its inversion | all three (1.8-2.3) | 1½ | Commons MIDI |
| 686 | Aus tiefer Not (Penance), a 6 | 4/2, about 75 | **6: four manual + double pedal** | **upper pedal part** | four manual voices (0.6), lower pedal (0.4) | 5 | Commons MIDI |
| 687 | Aus tiefer Not (small) | 2/4 here (Wolfram), 74 + repeat | 4, manualiter | **soprano**, long notes | alto, tenor, bass (1.8-2.1) | 4 | Mutopia |
| 688 | Jesus Christus unser Heiland (Communion) | 3/4, about 118 | trio: two manuals + pedal | **pedal** | two manual lines with wide leaps (2.8-3.0) | 4½ | Commons MIDI |
| 689 | Jesus Christus (Fuga super) | 4/4, about 67 | 4, manualiter | the subject is the hymn's first line | all four (0.9-1.4) | 4 | Commons MIDI |

What this means for play:
- **Most pieces are three to five real lines, no chords to divide (D363)**: the game's shape. The exceptions: 552/1's
  chordal overture theme (divisi needed), and 681 and some final bars (a few stacked notes).
- **The long-note cantus voices** (669, 670, 671, 675, 678, 682, 683, 684, 686, 687, 688) are exactly the case the owner
  ruled on: band only, never the player's part. Where it lies in the pedal (671, 684, 686, 688) the band plays the pedal and
  the bass is still audible, but it is the slow tune, not a walking bass: worth hearing whether "the bass stays audible" is
  met by a pedal cantus or needs the lowest manual voice brought forward (a balance measurement, D1046, not a score link).
- **Too slow or plain to offer as the player's part** (the "no dull lines" rule): the stile antico pieces' lines at
  0.6-0.8 notes per quarter in white notes (669-671, 686), and the slow pedal lines (678, 680's ostinato is a candidate
  only on taste). These are dignified, not dull, but at 4/2 the game would feel like holding notes; the owner's ear decides.
- **The liveliest parts for two thumbs:** 676 (an easy-going trio), 675 (triplet runs), 677, 685 and the small fughettas
  (short, fugal, every line equal), 682 (very hard, famous), 688 (leaping, hard), 684 (running semiquavers), and St Anne's
  third section.
- **Crossing:** the trios' two upper lines (676, 688) share a register as in the organ sonatas; the manualiter fughettas keep
  four voices in two hands, so voices cross less but sit close.

## 3. The St Anne Prelude and Fugue (BWV 552)

**The fugue (552/2), read from the Humdrum encoding (Novello), 117 bars, five voices:**

| section | bars | metre | voices | notes per voice (pedal, then four manual voices low to high) | character |
|---|---|---|---|---|---|
| I | 1-36 | 4/2 (alla breve) | 5 with pedal | 63 / 159 / 143 / 112 / 116 | stile antico: the hymn-like first subject in white notes |
| II | 37-81 | 6/4 | **4, hands only (no pedal)** | (pedal silent) / 229 / 311 / 176 / 191 | a flowing quaver subject; the first subject returns against it |
| III | 82-117 | 12/8 | 5 with pedal | 95 / 259 / 263 / 196 / 265 | a dancing gigue-like subject; the first subject returns in the pedal and in the manuals, in long notes, combined with it |

For the game: a **metre change at bars 37 and 82** inside one piece, and a tempo relation between the three sections that
players and editors choose differently (often the bar or half-bar kept nearly constant, so each section feels quicker;
**not verified, an interpretive choice**). This is D1078's case exactly: the game needs a tempo map inside a piece, and the
owner should choose the proportions by ear. Section I's lines are slow; the player's parts come alive in II and III.
The returning first subject in long notes is cantus-like there: band, not player.

**PDMX's file (MuseScore 5081094, CC0), read by the game's MusicXML reader:** one organ part, prelude and fugue in one
score (322 bars: prelude 205, then the fugue's bar numbers start again at 1). Its time signatures are exactly the three
sections above (8/4 = 4/2 at fugue bar 1, 6/4 at 37, 12/8 at 82). **Against the Humdrum encoding, the fugue agrees on 2541
of 2562 notes in onset and pitch (99.2%)**, once PDMX's pedal is read an octave up (it is written at 16′ pitch, down to
C1, below the pedalboard). About 20 notes to settle by the print, scattered (bars 33-36, 41, 48, 68-81, 86-114), and a few
more PDMX-only notes in the last four bars (a fuller final chord). Voices move between the layers of PDMX's three staves,
so a build must assign lines by the Humdrum file's five voices or by hand, not by layer.
Ornament signs in PDMX: 43 inverted mordents, 6 mordents, 4 trills, 4 graces (to check against the print, D206).

**The prelude (552/1)**, 2/2 in PDMX, 205 bars, about 3,600 notes: a French-overture theme (dotted rhythms, full chords),
an echo theme and a semiquaver fugal theme, alternating like a concerto. No metre or tempo change. PDMX spreads the chords
over up to seven layers, so few chords sit inside one layer, but those layers come and go (two carry only 3 and 32 notes):
the lines must be rebuilt as steady parts before play, the chord tones divided (D363). PDMX writes **"piano"/"forte" at
the echo passages** (bars 34-40, 113-119): registration, and the game must not tie loudness to them (the owner's rule).
No second witness found for the prelude.

## 4. Fit with the owner's rules

- **Whole works only, never add notes:** each chorale prelude is a whole piece in its own right (the print presents them
  one by one), as the Duets are; the Prelude and the Fugue are two pieces that frame the book (Bach printed them apart, at
  the two ends). Offering the Prelude and Fugue as a pair, or the fugue alone, are both whole works.
- **Ornaments from the print:** Peters' signs are in the files; read them against the 1739 print before shipping (D206).
  Written-out trills (682's) are played.
- **Loudness never tied to the score:** "organo pleno" and the manual changes (a 2 Clav.) are registration, not loudness the
  game should follow; the band's level stays the game's.
- **The bass stays audible:** the pedal is the bass in 13 pieces; in the 9 manualiter pieces the lowest hand voice is.
- **Repeats:** 675 and 687 print a repeat of the first two hymn lines with two endings, the case the REPEAT button (D1078,
  step 1 built behind a flag, D1081-D1082) is designed for, including first and second endings (still to come in R1-R3).
- **Tempo/metre changes inside a piece:** only the St Anne fugue (section 3). No chorale changes metre.
- **Sound:** an organ work through and through; the owner found the old organ trio "horrible" (D437) and PIPE ORGAN was remade
  (D302). The stile antico pieces sound well on voices or viols (a consort), the trios on a chamber trio, the fughettas on
  harpsichord; the owner chooses by ear, with a listening page before any new default (the sound rule).
- **MORE BACH, real names, behind the ricercar:** a section such as ORGAN MASS (or CLAVIER-ÜBUNG III, next to FOUR DUETS).
- **Words:** these are organ works, no words are sung; the hymn titles are the pieces' names. The game shows no words in play.

## 5. Suggested first slice

**Option A (recommended once D1078's tempo map exists): the St Anne fugue.** One famous piece, CC0 and cross-checked
against an independent encoding, five clean lines, the hymn-like first subject the band can carry while the player takes the
quaver and semiquaver lines of sections 2 and 3. It is the natural test of metre changes inside a piece. Rough work: the
reader for PDMX's file (part/voice mapping, the pedal staff), checking the 18-odd differences against the kern and the print,
the three tempi (the owner's choice by ear), entries for the three subjects, a sound, tests. Medium effort; the risk is the
tempo change, not the notes.

**Option B (no new engine work): 676 and 677.** Both Mutopia (CC BY-SA, credit line) with an independent CC0 witness for
676 (99.8%); no repeats, no tempo change, no long-note cantus to exclude. 676 is a gentle three-line trio like the organ
sonatas; 677 a one-minute fughetta. Small effort: the piece table in `tools/touch/more-bach.ts`, a MORE BACH section,
entries, tempi, a sound with a listening page.

After either: the Kyrie trilogy small settings (672-674) and 679, 681, 683, 685 as short pieces; the large cantus
settings once the owner has heard how a band-played cantus feels.

## 6a. The owner's rulings (30 November 2026; decision numbers to be taken at merge)

1. **First slice: the St Anne fugue.** It waits on D1078's tempo map (metre changes at bars 37 and 82).
2. **Sound: organ, heard first** (a listening page with A/B clips before it ships).
3. **One area for all the organ works, with subdivisions.** MORE BACH gets a single ORGAN area holding, in time, the organ
   works as sub-folders: CLAVIER-ÜBUNG III (St Anne, the chorale preludes large and small), and later the Schübler
   chorales, the Orgelbüchlein, the preludes and fugues, the trio sonatas (docs/research/ORGAN-TRIO-SONATAS.md) and so on.
   Today MORE BACH's folders are one level deep (`lite.ts` SECTION_OF); this needs a second level (an area folder whose
   contents are folders). The four Duets stay where they are: they are harpsichord duets from the same print, not organ
   works (a cross-reference line inside CLAVIER-ÜBUNG III could point to them).
4. **The picker reworked (done on this branch, see below).** IMSLP: the owner will download files by hand when asked.

## 6b. The MORE BACH picker (built on this branch at the owner's request, 30 November 2026)

- **Coming back from a piece, the list is as the player left it:** the folders they opened stay open (kept on the device),
  the folder holding the piece just played opens, and the list returns to where it was scrolled (for the visit). Before,
  the phone's selection screen rebuilt the list closed and at the top. `src/bench/LiteGrid.tsx` (`foldOf`, the
  folds and scroll memory), `src/bench/Selection.tsx` (passes the chosen piece to the list). Also for CHORALES' folders.
- **The folder headings closer together:** 68 px from heading to heading before, 48 px now (each still a 44-px tap target),
  `src/bench/bench.css`.
- Checked: tsc, `npm test` (1709 pass), vite build, thumb-reach ok; live at 932×430 and 667×375 (two folders opened, the
  list scrolled, the page left and reopened: both folders open, the scroll position back).
- Needs a D-number and the usual deploy (version bump) by the main account.

## 6. Questions for the owner (as first asked; 1, 2 and 5 answered above)

1. First slice: the St Anne fugue (waits on D1078's tempo map), or 676 + 677 now?
2. Sound: organ, or a consort (strings, ZELENKA TRIO, BAROQUE BAND) for the trios, harpsichord for the fughettas? Hear first?
3. The stile antico pieces (669-671, 686, St Anne's first section): offer their slow lines as player parts, or leave them out?
4. The cantus in the pedal (671, 684, 686, 688): is that enough "bass", or should the lowest moving line be the band's bass?
5. Section name: ORGAN MASS, CLAVIER-ÜBUNG III, or join the FOUR DUETS under one heading?
6. For 684-689 (Commons MIDI only): use them after an octave clean-up and a check of a few bars against the print, or wait
   for a second source?

## The Duets (BWV 802-805), already in the game: how they were done

From `data/sources/bach-duets/SOURCE.md`: Mutopia LilyPond plus the edition's MIDI; read by `tools/touch/more-bach.ts`
(`lily_json.py --as-written`) into `data/touch/more-bach.json`, MORE BACH section FOUR DUETS (D751). Two voices, one per
staff, no chords. Duet 1 (802) is CC BY-SA 3.0 with a credit line on its card (as the Inventions' CC BY-SA pieces, D340);
803-805 public domain. Checks: each LilyPond against its own MIDI (100%, 99.6%); 804 against a CC0 PDMX witness (one note
to settle); 805 against an unlicensed arrangement used only as a check, with **twelve notes corrected from the
Bach-Gesellschaft Band 3 print** (archive.org copy), applied in code (`DUET4_FIXES`), the files kept as fetched. Entries by
the finders (D340), 802's subject given by hand. The same route fits the chorales from Mutopia; the Bach-Gesellschaft Band 3
also holds all of Clavier-Übung III, so the same print can settle the differences found here.

## Not verified (nothing above rests on it)

The Commons MIDI files' licence on Commons itself and who made them; the bar counts marked "about" (from MIDI length);
the durations; the exact tempo proportions in St Anne (a matter of interpretation); the Peters editions' publication dates
(they are 19th-century-based, so the risk looks low; not legal advice).
