# Research: BWV 999, 1042, 1047, 1014, 1015 (imported 7 Dec, commit 0fc4bba7a): tempo proposals and articulation notes

## In plain words

Five works were imported on 7 December (D2043-D2048). The importer set the tempi by guess ("editorial, the pulse of the written metre; the prints mark none", `tools/tempi/more-bach.ts`, D2048). This file proposes a tempo for each of the 15 movements with its reasoning, and notes the articulation each work calls for. **It changes nothing in code or data.** BWV 1047's trumpet register is another builder's work and is not touched here.

Authority order: the movement's own tempo word (printed in the edition; in the PDMX files, written in the XML), then the music's shape (metre, busiest note density), then the instrument's habit. Where period practice is cited it is from memory and **unverified** (Quantz 1752, C. P. E. Bach and Türk on tempo, Bach Digital and the autographs were not reached).

## What the tempo data shows

`data/tempi/more-bach.json` carries for each piece a `median` (the editorial figure, quarter notes a minute), a `normal` (a lower figure, apparently the median scaled for playability, about 0.75 of it in the fast movements: observed, rule not verified) and a unit speed (`unitBpm`). Two things look wrong:

1. **The stated convention and the built unit speeds disagree.** The comment says 2/2 is "by the half note" and 6/8 and 3/8 "by the dotted pulse". But the built unit speeds are, for example, 1042-1 half note = 38 (the editorial 76 divided by two), 1015-1 dotted quarter = 35 (52 divided by 1.5), 1042-3 eighth = 132. So a 76 for 2/2 means a quarter note at 76, not a half note at 76. Which reading the tempo builder intends should be confirmed by the tempo builder.
2. **The fast movements are slow against their words** (see below): "Allegro" in 2/2 at half note 38 and "Presto" at half note 42 are about 40 to 50 percent under what a Presto means to most players (judgement; period figures from memory).

Proposals below are stated as musical pulses (half note, quarter note, dotted quarter) so they cannot be misread; the builder converts them.

## Proposed tempi

| Movement | Word | Metre, bars | Data now (median, unit speed) | Proposal | Reasoning |
|---|---|---|---|---|---|
| 999 Prelude (D minor, lute) | none printed | 3/4, 43 | 76 quarters | **quarter 66** | Sixteenth-note arpeggio (about 12 sixteenths a bar). At 76 that is 304 sixteenths a minute, fast for a plucked prelude whose point is the harmony turning over; 66 gives 264 and a bar of about 2.7 seconds. Judgement; 60 to 72 is defensible. The lute plays it as solo; legato by ringing (see below). |
| 1042-I Allegro | Allegro | 2/2, 174 | half 38 | **half 66** (quarter 132) | The ritornello is in running eighths and sixteenths with a busiest density of 5.1 notes a second at the data's tempo; at half 66 that rises to about 8.9 a second, which is brisk but the soloist's sixteenth passages stay within a violin's reach. A concerto Allegro in cut time at half 38 would drag. Judgement. |
| 1042-II Adagio | Adagio | 3/4, 57 | quarter 52 | **quarter 54** | C-sharp minor aria over a steady quaver bass; the figure already fits an Adagio; the data's 52 is fine. Move only if the owner wants to. |
| 1042-III Allegro assai | Allegro assai | 3/8, 160 | eighth 132 | **dotted quarter 84** (eighth 252) | A gigue-like finale: one bar a pulse. The data's eighth 132 gives a bar every 1.4 seconds and reads as a sedate minuet; "assai" asks for more. 84 to 92 dotted quarters is a fast, danceable bar. Flagged: the unit confusion above may be why it came out slow. |
| 1047-I Allegro | none beyond the movement name | 2/2, upbeat of an eighth, 118+1 | half 38 | **half 60** (quarter 120) | The tutti ritornello is in running eighths with sixteenth runs in the solo parts; a cut-time Allegro. Same fault as 1042-I. Modern recordings vary widely; period sources untested. |
| 1047-II Andante | Andante | 3/4, 65 | quarter 58 | **quarter 60** | Four-part dialogue in D minor (flute, oboe, violin, cello) with sustained notes and sighing figures; busiest only 1.9 a second. Data fine. |
| 1047-III Allegro assai | Allegro assai | 2/4, 139 | quarter 104 | **quarter 120** | The fugal subject enters in running sixteenths from the trumpet down; 120 keeps the subject a clear four-note figure. The data's 104 is a little cool for "assai"; the trumpet's register (not mine to touch) will change how fast it can feel. |
| 1014-I Adagio | Adagio | 6/4, 36 | quarter 50 | **quarter 52** | Two lines in thirds over a walking continuo; six quarters a bar; data fine. |
| 1014-II Allegro | Allegro | 2/2, 141 | half 38 | **half 56** (quarter 112) | A fugal Allegro in cut time, subject in eighths with sixteenth episodes; busiest 5.5 a second at the data's pace. Half 38 is too slow to hear the subject as a subject. |
| 1014-III Andante | Andante | 4/4, 29 | quarter 62 | **quarter 62** | Dialogue of violin and keyboard in dotted figures; leave as is. |
| 1014-IV Allegro | Allegro | 3/4, 122 | quarter 112 | **quarter 112** | Dance-like 3/4 with eighth and sixteenth runs; busiest 5.6. The data's median is already a fast Allegro; leave. |
| 1015-I Andante | (Andante, not in the XML as a word) | 6/8, 38 | dotted quarter 35 | **dotted quarter 52** (eighth 156) | A siciliano-like 6/8. Dotted quarter 35 would be about 105 eighths a minute, funereal for an Andante. See the unit warning above. |
| 1015-II Allegro assai | Allegro assai | 3/4, 122 | quarter 112 (busiest 7.7 a second, the densest of all the imports) | **quarter 112** | Sixteenth figures in the keyboard make this the busiest piece in the set. A faster tempo is not safe for a thumb player; the data's median is already near the upper end. Keep, and let the playability scale (the "normal" figure) soften it. |
| 1015-III Andante un poco | Andante un poco | 4/4, 29 | quarter 58 | **quarter 60** | Aria-like slow movement; trivial change. |
| 1015-IV Presto | Presto | 2/2, 230 | half 42 | **half 66** (quarter 132) | A fugal Presto of 230 bars with a modest density (2.8 a second at the data's pace, about 4.4 at half 66). Half 42 is about as fast as a gentle Allegro. The fast figures are even eighths, so the move is easy on a player. |

**Not verified:** all period figures (Quantz and others, from memory, not cited), recordings I am aware of (not checked), and the printed tempo words of 1014 and 1015 (read from the MuseScore XML, which is a transcriber's, not Bach's).

## Per work

**BWV 999 (lute prelude).** One line from Mutopia, source edition unnamed. A lute prelude in broken chords: let each string ring until the harmony changes; no slurs invented. Ornaments: none written, none added. The lute plays a fresh pluck at every note (owner rule on classical instruments); the long leaps are plucks.

**BWV 1042 (Violin Concerto in E).** Bach-Gesellschaft 1874. First movement ritornello form: tutti theme in detached eighths with a slurred upbeat, the soloist's sixteenth passages joined in groups of four with the first note of each beat leaned on by timing only. Second movement: the aria over a repeated bass, the violin's long notes held, the bass portato. Third: a rondo-gigue in 3/8; staccato on the two-note groups, the soloist's runs joined. Ornament signs: none verified; the Adagio has one zero-length grace kept as an ornament.

**BWV 1047 (Brandenburg 2).** Bach-Gesellschaft 1871. Allegro: the tutti figure of repeated eighths is detached; the four soloists (trumpet, flute, oboe, violin) share one articulation when they trade the subject (leader and follower alike). Andante: the four lines are imitative, each entry articulated as the first; the long notes held. Allegro assai: the fugue subject enters in the trumpet and goes down the voices; the same articulation each time. The five zero-length graces in the Andante are kept as ornaments. **The trumpet register is not discussed here.**

**BWV 1014 and 1015 (violin sonatas).** Files are written a semitone low (A = 415) and read up with the letters kept. Violin and keyboard have equal parts, so the violin's phrase and the right hand's answer share one articulation. Ornaments: the XML's marks matched the data (1014: 36 against 36, 1015: counts reconcile, doubled marks counted as two); the grace notes were not matched one by one (1014: 23 in the XML for about 15 distinct positions against 14 empty-sign entries; 1015: 6 in the XML against 3 entries); a tick-by-tick check was confounded by movement offsets and was abandoned: **unverified.** The one-line statement in the source file about a "bwv 1014a" title is also unverified.

## Open owner questions

1. Is the intended tempo unit for 2/2 the half note (as the comment says) or the quarter (as the built figures behave)? If the comment is right, every 2/2 movement here is double what the numbers show; if the built figures are right, the proposals above apply.
2. 1015-II is the densest piece in the set; does he want it capped at a slower pace than the word asks?
3. Wait for the other builder's 1047 trumpet fix before anything is set by ear for the outer movements.

## Confidence

Tempo proposals: low to moderate; derived from the printed words, the metre and the note density, not from sources. Ornament counts: high for 1039-like totals, low for grace notes. No citation is claimed.
