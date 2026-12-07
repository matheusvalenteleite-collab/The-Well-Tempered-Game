# Research: the Well-Tempered preludes with no entry in `figure-readings.json`

## In plain words

`data/touch/figure-readings.json` holds shape-based readings for 56 keys. Of the 48 preludes, 26 have none: 13 in Book I and 13 in Book II. (The brief said 25; the data shows 26. Counted by comparing the file's keys against `pieces.json`; the difference may be one prelude the coordinator counts as read elsewhere.) This file gives, for each, a reading in the style of the existing entries: character, tempo class, rules (find, do, why, basis) and breaths. **It is a document only; the JSON is not changed.** Every reading is built from the per-prelude research files in `docs/research/thin-textures/preludes/wtc1pNN.md` and `wtc2pNN.md` (identity, figures, recipe), which hold the detail and the figure counts.

Authority order: Bach's marks, then the shape, then the instrument. Rule actions are the engine's own: holdOver, lean, slur2, slur3, slurGroup, portato, staccato, half, tenuto. Basis is judgement unless stated. The owner's rules apply: no notes added, legato is passing a note from thumb to thumb, loudness untied from the score.

**Cautions that cover all of it.** Autograph marks, page numbers and the treatise citations in the per-prelude files are cited from memory in those files and are **not verified here** (C. P. E. Bach Versuch, Türk, Marpurg, Quantz, Butt 1990, Henle preface). Where a reading says "treatise", the basis is that file's claim, unchecked. Where a tempo word is Bach's own, it comes from the Henle HN 14 preface as reported in those files (secondary); the Andante of Book I's B minor prelude is reported as added "1742 or later" (secondary, via Wikipedia citing Ledbetter 2002).

## Book I

| Prelude | Key, metre, bars | Character, tempo class | Reading |
|---|---|---|---|
| **I/1** | C, 4/4, 35 | Broken-chord, andante. No tempo word in the autograph (per the file). | **holdOver** each right-hand sixteenth to the end of its half-bar (the left hand is already written held, so the hands agree); **lean** on the bar-line bass; coda pedal (bars 33-35) light. Engine needs the holdOver action. The Schwencke bar is absent from the data. |
| **I/2** | c, 4/4, 38 | Moto perpetuo ending as written-out improvisation, allegro. | holdOver on the outer note over each pivot (two implied voices); lean on each bar; bars 28 (Presto), 34 (Adagio recitative), 35 (Allegro): the Adagio runs slurred as one gesture (slurGroup). Tempo words reported by the file, not independently checked. |
| **I/3** | C#, 3/8, 104 | Figure exchanged between the hands every 8 bars, allegro. | holdOver of each bar's first note; the third-eighth upbeat at **half** value (treatise, C. P. E. Bach: unchecked); in the pedal section (bars 62-96) running eighths portato by step, staccato by leap. |
| **I/4** | c#, 6/4, 39 | Lament arioso, adagio. | Stepwise eighth pairs slur2 (sighs), leaping eighths portato, dotted-quarter goals leaned on by timing only. |
| **I/6** | d, 4/4, 26 | Triplet broken chords over a drum bass, allegro. | holdOver on the right-hand chord tones; half value on the repeated left-hand eighths; portato on the moving ones. |
| **I/8** | eb, 3/2, 40 | Sarabande-like arioso, largo. | Runs slurGroup into their goals; long melody notes leaned on; upbeat eighths portato. The left-hand chords want a spread (not in the engine's format: flagged). |
| **I/10** | e, 4/4, 41 | Arioso (32nd runs slurred, sixteenth pairs as sighs) then a Presto toccata from bar 23. | In the Presto: leaps of a minor sixth or more staccato, half-bars leaned. The 855a texture is not verified. |
| **I/12** | f, 4/4, 22 | andante. | Three sixteenths after a rest slur3; dotted eighths leaned; bass quarters portato; inner quarters tenuto. |
| **I/13** | F#, 12/16, 30 | andante, syncopation figure. | Syncopation slur2 (the short note leans into it); holdOver on the broken chords; tenuto on arrival notes; portato bass. |
| **I/15** | G, 24/16, 19 | Scale-link and leap prelude. | holdOver on the broken chords, slur2 on scale links, staccato on octave leaps. **Open question:** the data groups the fast notes in threes of 320 ticks per 960 pulse, 36 to a bar, against 24 sixteenths in the print; unresolved, flag before any rule is applied. |
| **I/17** | Ab, 3/4, 44 | Concerto-style ritornello. | Upbeat pair slur2; broken-chord eighths staccato; stepwise eighths portato; lean on the ritornello downbeat chords. |
| **I/21** | Bb, 4/4, 20 | Toccata. | Bounce figures half value; scale runs slurGroup; broken-chord runs held; dotted chords in bars 11-18 leaned (short note late and light). Timing freedom in the toccata sections; chord spread needed (not in the engine's format). |
| **I/24** | b, 4/4, 47 | Trio-sonata texture, **Andante** (Bach's own word per the Henle preface as reported; secondary). | Bass portato, not staccato (a view attributed to Sacre via Wikipedia, not checked); sighs and suspension resolutions slur2; syncopations leaned. Repeats not verified. |

## Book II

| Prelude | Key, metre, bars | Character, tempo class | Reading |
|---|---|---|---|
| **II/3** | C#, 4/4 then 3/8, 50 | Broken-chord prelude joined to a fughetta, "Allegro" at bar 25 (reported from the Tomita/Henle notes); an appoggiatura at bar 30. | Bach himself arpeggiated the chords and wrote which top notes are held (Anna Magdalena's copy P 226, c. 1739: from the file, unchecked). Bars 1-24: portato on repeated bass eighths, tenuto, **no holdOver added**. Fughetta: slur2 pairs, staccato leaps. |
| **II/5** | D, 2/2 with triplet values, 56 | Concerto-like, festive, allegro. | **Owner decision:** Tomita reports the dotted figures should be played as triplets (assimilation; high confidence, an exception at bar 18). Tiratas slurGroup; leaps staccato, steps portato. Data quirk: an odd low D2 at the start of voice 0. |
| **II/6** | d, 3/4, 61 | Fiery two-part study, presto. | Lean on beat 1 (source support: Tomita reports the revised bars 18-25 give beat 1 more weight); slur2 on sixteenth pairs; half on the broken figures; staccato on the octave bass. Revision history (Vogler 1729, 43 bars, then 53, then final) reported; mordents beyond bar 1 only in manuscript A. |
| **II/13** | F#, 3/4, 75 | French-overture flavour, dotted, andante. | Dotted note tenuto, short note late and light; holdOver on broken sixteenths; slurGroup on Bach's written 32nd-triplet flourishes. Binary or repeats is open. Sources named in the file: London autograph BL Add MS 35021; Altnickol's copy P 430 (not checked). |
| **II/14** | f#, 3/4, 43 | Arioso, adagio. | slur3 on the ornamental triplets, slur2 on pairs; portato by step and staccato by leap in the inner voices and bass; syncopations leaned. |
| **II/15** | G, 3/4, 48 | Pedal-note bariolage, binary. | Half on the pedal note, holdOver on the moving notes, slur2 pairs; portato by step, staccato by leap. A data artefact of two very long opening notes needs checking; the BWV 902a relation is not verified. |
| **II/16** | g, 4/4, 21 | French overture, **Largo** (the word exists per the file; its placement is unverified). | The 32nd upbeats at half value; dotted note tenuto. Over-dotting is a judgement area, left to the owner. |
| **II/17** | Ab, 3/4, 77 | Concerto ritornello, allegretto. | Repeated chords half value; slurGroup on dotted and 32nd gestures; slur2 pairs; holdOver; tenuto on syncopations. |
| **II/19** | A, 12/8, 33 | Pastoral, andante. | Legato within the dotted-quarter beat on stepwise eighths (thumb to thumb), portato on leaps; long-short tenuto; long notes tenuto; syncopations leaned. |
| **II/20** | a, 4/4, 32 | Chromatic binary invention, second half inverted. | slur2 on the cross-beat semitone pairs, as written in the figure, not from the beat; slurGroup on anacrusis runs; tenuto on the chromatic line; lean on tied dissonances. |
| **II/21** | Bb, 12/16, 87 | Gigue-like sonata form with hand crossings (Bachvereniging, secondary). | slur3 per beat; holdOver; tenuto on long notes. |
| **II/22** | bb, 4/4, 83 | Stile antico imitative prelude. | slur2 on paired eighths; portato on quarters; half on repeated notes; tenuto on long notes; lean on suspensions. The alla breve sign is not verified. |
| **II/23** | B, 4/4, 46 | Figuration with tirate. | slurGroup on scale runs; slur2 pairs; holdOver; staccato on the leaping bass; portato. |

## Breaths

Taken as the existing entries do: a breath at each cadence and at each change of figure (I/2 bar 28 and 34, I/10 bar 23, II/3 bar 25), none inside a figure. Positions are for the engine's `breaths` list to be set by ear and are not computed here.

## Open owner questions

1. Prelude II/5: play the dotted figures as triplets (Tomita's reading)?
2. Prelude I/15: which is right, 36 fast notes per bar (the data) or 24 sixteenths (the print)? Check before anything is set.
3. Prelude I/1: the holdOver action is needed for the first reading to be heard; confirm it is in the engine.
4. Chord spreading for I/8, I/21 (and II/3, where Bach himself wrote it out) is not in the engine's format: leave, or add as a feature?
5. Prelude I/2's final Presto, Adagio, Allegro sections and I/10's Presto are tempo changes inside a piece; are they to be left to the player's own rubato?

## Confidence

Mostly low to moderate; basis for each rule is judgement from the figure counts in the per-prelude files, with treatise support from memory as reported there. The reading style follows the 56 existing entries. No citation here has been checked against a source; the files named above are the evidence trail.
