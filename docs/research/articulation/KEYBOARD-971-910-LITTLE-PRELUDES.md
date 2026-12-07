# Italian Concerto 971, Toccata 910 and the Little Preludes: articulation dossier

Researcher dossier, 7 Dec 2026. Research and docs only: no data, engine or sound changed. Same format as HARPSICHORD-CONCERTOS-2.md and WTC-PRELUDES-FIGURES.md. Decision row: `Dnew-claude-articulation-keyboard-misc-1`. Counts come from `data/touch/more-bach.json` (each hand or voice counted separately, bands counted apart) and from the LilyPond and MusicXML sources in `data/sources/`. Nothing here is quoted from a treatise or a facsimile I have not seen; claims I could not check are marked **uncertain**.

## In plain words (for the owner)

1. **Bach's own marks are thin.** The Italian Concerto is the one piece with real print marks: forte and piano (the 1735 print, as the Bach-Gesellschaft typesetting shows them), plus slurs and dots in our source. The Toccata 910 has the words "m.s." and "m.d." (hand indications) and "Presto e staccato" in our source, plus slurs. The nineteen Little Preludes have ornament signs and ties only. Whether each mark is Bach's or the nineteenth-century editors' I cannot tell from the files: **uncertain** throughout.
2. **The forte/piano of 971 is not loudness in this game.** Your rule says loudness is never tied to the score. The sensible reading is that f/p are a change of manual (a harpsichord with two keyboards answers the contrast with a different register). That is your call (Question 1). Until then they are only noted here.
3. **Per-piece proposals below are shape-based** (what the figure is, what the hands do), with the authority order Bach's marks, then the music's shape, then the instrument's habits. Nothing adds a note; written trills stay as written.
4. **Three things to decide** are at the end.

## Sources: what I saw and what I did not

| Source | Seen? | What it gave |
|---|---|---|
| data/touch/more-bach.json (all 23 ids) | **Yes** | note counts, durations, voices, bars, ornaments |
| 971: Mutopia LilyPond (BG 1853-style typesetting), `data/sources/bach-971/mutopia/1826/piano-lys/` | **Yes** | f, p, fermata, slur, dot, trill and mordent marks per hand |
| 910: Mutopia LilyPond `data/sources/bach-910/mutopia/1814/bwv910.ly` | **Yes** | words, slurs, fermatas, ornaments |
| Little Preludes: Mutopia (924, 926, 928, 933-943) and PDMX (925, 927, 929-931) | **Yes** | ornaments and ties; real slurs about 0 (the six slur characters in each file are header text) |
| The 1735 print (Clavier-Übung II), autographs, early copies | **No** | not reachable; every statement about what Bach himself wrote is **uncertain** |
| Treatises (Quantz, C. P. E. Bach, Türk) | **No (memory)** | general habit only, unverified |

## Italian Concerto BWV 971

Marks counted in the source (slur counts are start and end characters together, so roughly half as many actual slurs; bar numbers for movement III drift and are "about").

| Mark | I (192 bars, 2/4) | II (49 bars, 3/4) | III (210 bars, 2/2) |
|---|---|---|---|
| forte | 7 in the right hand (bars 1, 29, 51, 66, 89, 145, 162) | none | 4 right (about bars 29, 49, 92, 180), 4 left |
| piano | 1 right (bar 64) | none | 5 right (about 25, 32, 77, 132, 164), 5 left |
| slur marks | 60 right, 4 left | 17 right | 12 right, 10 left |
| dots (staccato) | 42 right, 6 left | none | 10 right, 14 left |
| ornaments | 17 trills, 1 fermata | 5 mordents, 5 trills, 2 graces | none; 1 fermata |

The f/p placement agrees with the usual reading of the print as tutti against solo (forte on the "orchestra" entries, piano on the "solo" episodes); the marks are Bach's in the 1735 print (the task brief says so; I have not seen the print: **uncertain** for each individual position).

### I. (no tempo word; 192 bars, 2/4)

| Id | Recurring figure (count, game data) | Reading | Basis |
|---|---|---|---|
| I-a | Right hand sixteenth lines: 755 sixteenths of 1044 notes; 42 stepwise runs of four or more | Smooth, one gesture per beat, no breath inside a run | Shape; the slurs in bars 14-19 and 74-79 (pairs of slurred groups) show Bach's articulation grouping |
| I-b | Left hand repeated-chord/arpeggio eighths and sixteenths (492 sixteenths, 370 eighths) | Light, detached eighths, sixteenths in groups of four | Shape and the dots in the source (6 in the left hand, bars 69-72 with slurs) |
| I-c | Dotted (staccato) notes in bars 1, 14-19, 47-48, 74-79, 140, 147, 177-182 (42 dots, right hand) | Staccato where marked: short, clear gap, the first and last of these groups also carry slurs (slur over dots: portato) | The marks themselves (source); whether Bach or editor: **uncertain** |
| I-d | Long-short rhythms (dotted pairs): 32 right, 6 left | Play as written; no extra overdotting added by the game | Shape |
| I-e | Wide leaps in the right hand: 142 leaps larger than a fifth | Fresh gesture at the leap; the gap is the harpsichord's natural articulation | Instrument habit |
| I-f | Trills, 17 in the right hand (bars 33, 40, 44, 61, 90-94, 146-150, 155) | Always played, as the owner's rule requires | Print (ornaments) |

### II. (49 bars, 3/4; data key reads "F" but SOURCE.md says D minor: see Question 2)

| Id | Recurring figure (count) | Reading | Basis |
|---|---|---|---|
| II-a | Right hand ornamented cantilena: 404 thirty-seconds among 606 notes, 38 dotted-sixteenth values; 17 slur marks; 12 ornament signs | Long, singing line; slurs follow the written groups; ornaments played; no added notes | Marks (slurs, ornaments); shape (an aria over a bass) |
| II-b | Left hand steady eighths (278 of 282), 45 repeated notes, 89 large intervals | Even, light and detached, like a plucked or bowed continuo; no accents | Shape; instrument habit |
| II-c | Band line (194 notes) mostly eighths following the left hand | Same as II-b | Shape |

No dynamics are marked in II. The lack of f/p there is Bach's silence, not an omission.

### III. (about 210 bars, 2/2, Presto)

| Id | Recurring figure (count) | Reading | Basis |
|---|---|---|---|
| III-a | Right hand eighth-note motor: 770 of 1046 notes are eighths; 56 stepwise runs of four or more | Even, light, non-legato eighths, with the dots (10 in the right hand, bars 9-11 and 204-206) as short; slurs about bars 9-11, 176, 204-206 | Marks; shape (a gigue-like finale) |
| III-b | Left hand: 700 eighths, 391 quarters, 57 stepwise runs | Eighths detached, quarters a little longer | Shape; dots (14 in the left hand, bars 59-63, 95, 188-192) |
| III-c | f/p alternation, 4 f and 5 p per hand | A change of manual if you allow it (Question 1); with no manual change, no effect | Marks; owner's loudness rule |
| III-d | Held notes in the band lines: 50 half-note-long (dur 2) in the upper band | Let them ring; tie as written | Shape |

## Toccata BWV 910 (199 bars, 4/4, one section in the data)

Source marks: the words "m.s." and "m.d." (hand indications, present in the source), "Presto e staccato" at about bar 65, slurs, fermatas, 23 ornament signs. Three voices (upper 1265 notes, middle 1390, lower 1219) plus two band lines.

| Id | Recurring figure (count) | Reading | Basis |
|---|---|---|---|
| T-a | Opening sixteenth scales, bars 1-2 and again about bar 129 (rising and falling stepwise runs, 34 upper / 43 middle / 31 lower runs of four or more sixteenths) | Free, quick, even; a flourish; shape lets the run speed up slightly (the game plays it as written) | Shape; "toccata" habit (**uncertain**) |
| T-b | Sustained pedal-like bass: lower voice has quarters and longer values (93 quarters, 45 halves, 9 whole) | Let the bass ring while the upper hands move; do not shorten | Shape |
| T-c | Chord-and-run bars about bars 123-124 and 129 (three voices moving in broken chords, a bar of 8-note arpeggio sixteenths) | Detached sixteenth groups of four; each chord note a fresh touch | Shape; instrument habit |
| T-d | "Presto e staccato", about bars 65 to the end of that run: sixteenth runs after two almost empty bars (63-64 lower voice) | Staccato as the mark says: short notes, clear gaps; here the mark is in the source: **uncertain** whether Bach's or the editor's | The mark |
| T-e | Repeated-note figures: upper 113, middle 87, lower 74 repeated pitches | Repeat with a fresh touch each, equal weight | Shape |
| T-f | Dotted pairs: 43 upper, 38 middle, 26 lower | Play as written; no overdotting added | Shape |
| T-g | Trills and ornament signs: 23 in the source | Always played | Print |

## The Little Preludes (19)

Counts from the game data, per hand. "Fig" means the recurring figure; the proposal is shape-based. The ornament counts are in LITTLE-PRELUDES.md and not repeated; 926 and 931 are authorship-doubtful (see that file).

| Id | Metre, bars | Recurring figure (count) | Reading | Basis |
|---|---|---|---|---|
| 924 | 4/4, 18 | Right hand sixteenth broken chords: 216 of 222 notes are sixteenths; 125 leaps; left hand quarters (33) and two held whole-bar notes | Even sixteenths, a gentle pulse; left quarters sustained; the long notes hold | Shape (BWV 924, a C-major arpeggio prelude, a "broken chord" type) |
| 925 | 4/4, 18 | Four-voice texture: voice 1 sixteenths (101 of 148), voice 4 sixteenths (101 of 147), voices 2 and 3 slower | Sixteenth voices smooth and even; the slower voices held to their written values | Shape |
| 926 | 3/4, 48 | Right hand eighths (231 of 264) with 172 leaps; left hand quarters (69) and eighths (47) | Eighth arpeggios light and even; bass quarter-notes slightly longer | Shape; authorship doubtful |
| 927 | 4/4, 15 | Right hand sixteenth lines (186 of 215), 128 leaps; left hand eighths (83) | Smooth sixteenths; left eighths a little detached | Shape |
| 928 | 4/4, 24 | Right hand sixteenths (223 of 290) with 27 repeated notes; left hand sixteenths and eighths | Sixteenth stream in groups of four; repeated notes each a fresh touch | Shape |
| 929 | 3/4, 32 | Right hand eighths (84 of 110), 76 steps, 0 big leaps; left hand eighths and quarters | A dance: even eighths, quarter notes slightly detached | Shape |
| 930 | 3/4, 42 | Right hand eighths (167 of 195) with 84 leaps; left hand eighths (60) and quarters (50) | Light dance-like eighths | Shape |
| 931 | 4/4, 8 | Four voices (53, 42, 22, 24 notes), mostly eighths and quarters, 39 steps in voice 1 | Smooth, vocal, near-legato | Shape; authorship doubtful |
| 933 | 4/4, 16 | Right hand sixteenths (120 of 199), 10 stepwise runs; left hand sixteenths (84) and eighths (61) | Even, light sixteenth passagework | Shape |
| 934 | 3/4, 40 | Right hand eighths (202 of 213), 77 steps, 119 leaps; left hand quarters (98) | Eighth-note figure light, bass quarters sustained | Shape |
| 935 | 3/8, 48 | Both hands sixteenths (186 of 225 right, 126 of 194 left), 21 and 14 stepwise runs | Sixteenth runs in two-note and four-note groups; a gigue-like patter | Shape |
| 936 | 2/4, 48 | Right hand sixteenths (162 of 207), 156 steps, 24 runs; left hand eighths (164) | Smooth, running sixteenths over detached eighth steps | Shape |
| 937 | 4/4, 20 | Both hands sixteenths (142 right, 182 left of 216 and 248) | Even sixteenths in groups of four | Shape |
| 938 | 3/8, 48 | Right hand sixteenths (176 of 218), 12 runs; left hand sixteenths (123) and eighths (73) | Gigue-like patter; groups of three sixteenths per beat-group | Shape |
| 939 | 4/4, 16 | Three-voice: soprano eighths (48 of 78), middle eighths (21 of 36), bass eighths (40 of 56) | Smooth, hymn-like; no extra articulation | Shape |
| 940 | 4/4, 10 | Sixteenths and dotted values (58 right, 49 left); 8 stepwise runs | Even sixteenths and dotted rhythms as written | Shape |
| 941 | 3/4, 22 | Right hand eighths (54 of 81); left hand eighths (84 of 99), 67 leaps | A bass of leaping eighths: separate, light | Shape |
| 942 | 9/8, 17 | Right hand eighths and sixteenths (108 and 64 of 175); left hand eighths (56) | A running 9/8 siciliano-like figure: smooth | Shape |
| 943 | 3/4, 58 | Both hands eighths (157 of 206 right, 201 of 244 left), 157 and 178 steps, stepwise runs of eight 19 and 20 | Stepwise eighths light; the repeat sign at each end is the owner's to have the game play twice | Shape |

None of the Little Preludes has slurs or dots in the source. So the proposals are the shape and the instrument only; nothing here says what Bach would have marked (**uncertain**).

## What to do first

1. **Ship nothing from this file without the owner listening.** This is a reading, not a recipe. Any articulation change needs a listening page.
2. **First candidate**: the three 971 movements and 910's Presto, because they are the only pieces whose sources carry marks that could be rendered as detached, short notes (the dots) or phrased groups (the slurs). A listening page would compare: unmarked, dots shortened, slurs joined.
3. **Second**: the sixteenth-pulse preludes (924, 927, 928, 933, 935-938, 940), where a single rule (sixteenths even, repeated notes each fresh) would cover them all.

## Questions for the owner

1. Are 971's forte/piano (7+1 in I, 4+5 in III per hand) a change of manual (an effect the game cannot yet make) or loudness (which your rule forbids tying to the score)? I assume neither is applied until you say.
2. The data has bwv971-2 in the key "F" while SOURCE.md says D minor. One is wrong; I did not change it.
3. Do you want the source's slurs and dots on 971 and 910 offered as a "print reading" option, and if so as part of the sound picker or the piece card?
