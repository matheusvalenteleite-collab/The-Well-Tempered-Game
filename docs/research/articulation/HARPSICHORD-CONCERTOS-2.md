# Harpsichord concertos (BWV 1052-1065): articulation dossier

Researcher dossier, 7 Dec 2026. Read-only: no code changed, nothing committed. Order of authority used: Bach's own marks, then the music's shape, then the instrument's habits. No reading below adds a note.

## In plain words (for the owner)

1. **Only two of the fourteen concertos carry any articulation marks at all, and in both the marks are the transcriber's, not shown to be Bach's.** BWV 1052 (the D minor, verits99's score) has about 1,100 staccato dots and 16 slurs on the harpsichord staves. BWV 1056 (the F minor, Andrey Ronzhin's score) has 56 slurs, 43 tenuto marks, some dots and dynamics, and he says himself that he added his own marks. BWV 1053 has 3 slurs. Every other concerto (1054, 1055, 1057-1065) has **no slur, no dot, no dynamic** on the solo staves. The notes are right; the print's marks are not in the file.
2. **The game's data cannot see even those.** `data/touch/concertos.json` holds notes (onset, length, pitch, id) and nothing else, and `tools/touch/concertos.ts` never reads slurs or dots. So today every concerto plays by the instrument's table alone.
3. **The 1052 dots are not random, and that is the useful finding.** They sit on **eighth notes (and quarters) set against running sixteenths**: the opening unison, the tutti eighth-note passages, the left hand's walking bass. The running sixteenths themselves are almost never marked. That is a clean, Bach-like scheme (eighths detached, sixteenths smooth) and it can be applied as a rule in the other concertos too, where the same texture occurs.
4. **Decision I would want from you:** whether to (a) re-read the MusicXML for 1052 and 1056 and encode their marks as a small "print reading", and (b) let a per-figure rule table (section 3) apply to the unmarked 12 concertos. Both need your ear before shipping (CLAUDE.md: no sound change without listening). I would not use the 1056 marks as Bach's.

## Sources: what I saw and what I did not

| Source | Seen? | What it gave |
|---|---|---|
| The game's 14 MusicXML scores, `data/sources/bach-harpsichord-concertos/musescore/*.mxl`, parsed by me (slur starts, staccato, tenuto, accent, dynamics, wedges, ornament signs) | **Yes**, counts below are mine | Marks per movement, bar positions, sample bars |
| `data/touch/concertos.json` (39 + BWV 1059's reconstruction = 42 pieces) | Yes | Confirms notes only; used to find repeated-note and dotted figures |
| `data/sources/bach-harpsichord-concertos/SOURCE.md` | Yes | Editions: verits99 "follows the Bach-Gesellschaft edition closely" with trills written out; Ronzhin's 1056 "adds his own tempo words and marks" |
| Bach's autographs, the BG volume, Neue Bach-Ausgabe, Bärenreiter/Henle critical reports | **No** | Not reached. Whether any dot or slur below is Bach's own is **unverified** |
| `data/touch/more-bach.json` | Checked | Carries no 1052-1065 ids (all 42 are in concertos.json) |
| Quantz (1752), C. P. E. Bach (1753), Türk (1789), Forkel (1802) | **No (from memory)** | Used only as general rules, flagged "memory"; no page or quotation given. Check before relying on any number |

Which exist: all of 1052-1065, three movements each, as 42 pieces (1052-1058 solo harpsichord; 1059 is a reconstruction from Cantata 35, D351; 1060-1062 two harpsichords; 1063-1064 three; 1065 four). Pieces in the game are `bwv1052-1` ... `bwv1065-3`.

## 1. What marks the files carry (my counts, harpsichord part(s) only)

Dots = staccato (plus staccatissimo in 1052-I: 10). "Notes" is the solo staves' attacks, all voices, for scale.

| Concerto and movement | Notes | Slurs | Dots | Tenuto | Dynamics | Ornament signs | Reading |
|---|---|---|---|---|---|---|---|
| 1052 I Allegro | 4,492 | 0 | 979 (+10 stacc.) | 0 | 0 | 9 trill, 1 other | Dots on eighths and quarters, in tutti and solo bars alike |
| 1052 II Adagio | 1,008 | 10 | 2 | 0 | 1 | 6 trill, 20 mordent | Slurs in bars 29, 37, 39, 44, 55-56, 60, 66-67; "Solo" word |
| 1052 III Allegro | 4,884 | 6 | 160 | 0 | 1 | 11 trill, 4 other | Dots on quarters/eighths; slurs in bars 40, 194-195, 197-199 |
| 1053 I | 4,305 | 3 | 0 | 0 | 0 | 0 | Slurs in bars 66, 68, 87 only (strings carry 2 more in II) |
| 1056 I | 1,757 | 23 | 8 | 34 | 11 | 5 trill, 8 other | Ronzhin's own marks (his "ritard.", "Slow"); tenuti on tied or sustained notes |
| 1056 II Largo | 495 | 11 | 0 | 0 | 1 | 4 trill, 10 other | Slurs in nearly every phrase of the cantilena (bars 1, 3, 7, 9, 12, 16-18, 20) |
| 1056 III Presto | 1,873 | 13 | 109 | 9 | 5 | 5 trill, 15 other | Dots on eighths in the left hand, on solo eighths in bars 22-29, 59-62, 73-76, 81-90 |
| 1059 II (reconstruction, aria) | 1,802 | 0 | 450 | 0 | 0 | 0 | The detached quarter-note continuo walk in the left hand (167 of the 167 left-hand quarters) |
| 1059 I | 5,416 | 0 | 6 | 0 | 0 | 0 | Effectively none |
| 1060 I, III; 1060 II | | 0 | 0 / 12 (II) | 0 | 0 | 19 in II | Strings carry 467 dots in I; the solo none |
| 1054, 1055, 1057, 1058, 1061-1065 (all movements) | | **0** | **0** | 0 | 0 | 0 (1061 and 1062 have 22 to 57 ornament signs per movement, trills and turns) | Bare notes only; "Maestoso", "Andante" etc. are tempo words |

Caution that sits on every figure: these are one transcriber's reading of a print. A dot-less score may mean "no mark in the print" or "transcriber did not copy it". A single check against the BG volume or the NBA would settle which; I could not reach either.

## 2. The shape of the dots in 1052 (the evidence for the rule)

Sampled bars (my reading of the XML; e = eighth, 1 = sixteenth, q = quarter):

- **I, bars 1-2**: opening unison, sixteenths and eighths, **no dots**: the theme is given legato-neutral. **Bar 6**: eighths and quarters in unison across both hands, **all dotted**. **Bars 150-151**: a solo bar of 16 dotted eighths over a left hand of dotted octave eighths (D2-D3 alternating), again **every eighth dotted**. **Bars 47-48** and **22-23**: solo sixteenth figuration (arpeggio and scale), **no dots**.
- **III, bar 14**: dotted quarters between rests; **bars 85-86**: broken-chord sixteenths (D6-A5-D6-F5...) undotted, the left hand's quarters dotted; **bars 194-195**: slurs over a two-note figure (eighth tied to a quarter) while a sixteenth run above and below is undotted.
- **1056 III, bars 22-23 and 60**: the left-hand eighths dotted, the right-hand sixteenths undotted.

So the file's rule is: **eighths in the tutti or bass: dotted; sixteenths: unmarked**. This agrees with the common keyboard-music habit of Bach's time (below) and is what I propose as the default for the unmarked concertos' eighth-note passages.

## 3. Figures that need a reading, with a concrete proposal

Each reading shapes lengths and attacks only; no note is added, moved or dropped. Percentages are of the written value and are starting points to test by ear, not data. "Print" means the file's mark; where none, the reading is from the music's shape.

| Figure | Where (measured) | Reading | Reason |
|---|---|---|---|
| **Unison ritornello eighths against running sixteenths** | 1052 I bars 6-8, 10, 13, 16-17, 19-27 (dots); 1052 III 85-99; 1056 III 22-29, 59-62; also 1060 I strings 467 dots | Eighths: about 50-60% of value, clear attack; the sixteenths beside them run smooth (about 85-90%) | Print (1052/1056): dots on eighths, none on sixteenths. Makes the two speeds audible as two characters |
| **Walking left hand: quarters / eighths in regular pulses** | 1059 II (all 167 quarters dotted); 1052 I bars 46-102; 1060-1065 slow movements (bass in even quarters or eighths) | Detach to about 50-60%; keep the last note of a phrase and any note before a rest at full length | Print in 1059 II (the continuo walk is dotted in the source); 1060-65 bare, so music's shape plus the continuo habit of lightly separated bass notes (memory: Quantz and C. P. E. Bach both describe such a bass; unverified wording) |
| **Slurred pairs in the Adagios** | 1052 II bars 29, 37, 39, 44, 55-56, 60, 66-67 (10 slurs: appoggiatura-like sighs, eighth-to-sixteenth, `F5e~ B5(16)~`); 1056 II 11 slurs | Play the first note full length and a touch heavier, release the second early (about 70-80% of it). In the game: a thumb-to-thumb handover (legato rule), the second note light | Print marks the pair; the slur's rule in Bach's time is "the first leans, the second yields" (memory: C. P. E. Bach, Quantz; unverified) |
| **Written-out tied eighth + quarter (1052 III 194-195)** | `C5e~ G5q~`, `A5e~ D5q~` | Treat as one gesture: no break between the two notes, soft landing on the quarter | Print slur over the pair, music's shape: the figure is the downbeat of a cadential gesture |
| **Dotted rhythms in the slow movements** | Counts in solo RH: 1053 II 54 long-short pairs, 1054 II about 21 + 27, 1065 II 28 + 24, 1063 II 35 + 29, 1062 I 22 + 15, 1056 I 34 + 19 | Long note full or slightly overheld; the short note after it **not shortened by overdotting** (the harpsichord cannot swell, so overdotting buys clarity not weight); keep exact where the left hand has triplets or a straight rhythm | No marks. Memory: Quantz recommends shortening the short note and often making it very late; Bach's own practice with the harpsichord is uncertain. I propose exact reading as default and "slightly overheld" only for an alla-francese ritornello, tried by ear |
| **Octave alternation, repeated-note "bariolage"** | 1054 I bars 4-7, 25 (`A5 A4 A5 A4 ... A5 F#5 Eb5`; solo RH, the violin concerto's opening figure); 1065 III bars 6, 89-90 (alternating `A5 B5 A5`, `E4 B4 E4`); 1064 II bar 28 (`F#5 G5 F#5 G5`); 1064 III bars 57, 138, 186 | Even, light, not detached: every note about 70-80% so that the repeated pitch re-strikes cleanly; no accent on the returning pitch except at the bar; on the two-key octave figure let the thumb take the lower pitch | No marks. Music's shape: the figure is a sustained pedal (the same pitch returns) over a moving line; a held pedal needs re-attack on a harpsichord, which cannot sustain by loudness |
| **Triplet sixteenths of 1056 I and 1053 III** | 1056 I: 796 of 1,056 solo RH notes are triplet sixteenths; 1053 III has 417 | Smooth and even, about 90% value; no slur beyond the pairs Ronzhin marks (tenuto bars 29, 45, 47-48, 59-60) | The tenuti and slurs are the transcriber's (his own words, SOURCE.md); the only Bach evidence is the figure's evenness |
| **Written-out trills read back as a main note (D367 reading)** | 1052: 9 + 6 + 11 trill signs; 1061-1062: 22 to 57 ornament signs per movement | Trills always played (CLAUDE.md rule); the note before a trill takes its full length | Rule |
| **Repeated notes (same pitch, back to back)** | Largest counts: 1057 I 263 of 1,859; 1052 III 171; 1053 I 123; 1062 III 108 (1065 I 110, 1063 I 69) | Release a little early (about 80%) so each one is heard; if three or more in a row, the middle ones lighter | Music's shape. Memory: repeated notes were often "pushed" by the player; no marks in these scores |
| **Tutti vs solo** | Solo episodes in the first movements (1052 I from about bar 22, 1054 I and so on) | In the player's part, the solo's arpeggio sixteenths run smooth; the tutti unison eighths detached (the rule above). **Loudness is not touched** by this reading (owner rule: loudness never tied to score) | Print in 1052 (the same dot rule applies in tutti and solo) |
| **Last note of a phrase before a rest, or a bar's final eighth** | All movements | Full value or shortened by the rest's own length, never overheld into the next phrase | Music's shape; the file marks rests |

Figures for which I found nothing to say beyond the rule table: the fugal movement 1061 III (use the WTC fugue rules in `docs/research/articulation/` if they exist; I did not find a concertos entry), and 1065's outer movements (strict Vivaldi transcription; repeated-note counts high in I).

## 4. What I would do first, in order

1. **Read the marks out of the two scored files and store them** (a "print reading" for 1052 I-III and 1056 I-III), by bar and note. That is the only place Bach-level evidence exists, and it is tiny (about 1,100 dots, 56 slurs).
2. **Confirm** one bar of the 1052 dots against the BG facsimile or the NBA; if the dots turn out to be an editor's, say so in the game's sources page.
3. **Apply the three safest rules to the unmarked concertos**: eighths in unison or bass lines detached to about 55%, sixteenths smooth, repeated notes released early. Build a listening page (A/B clips, machine-checked) before shipping.
4. **Do not use the 1056 tenuto and slur marks as Bach's.** Ronzhin's own words say they are his.

## Limits of this dossier

- No autograph, BG or NBA text was reached. Anything about what Bach wrote is "unverified".
- Period-source rules are from memory and flagged; none is quoted.
- Counts are mine, from the MusicXML staves of the harpsichord part(s) (and strings only where stated); "Dots" is `<staccato>` plus `<staccatissimo>`. Bar numbers are those of the file's measures within the movement (the game's numbering may differ by one where a movement starts with an upbeat, e.g. 1053, 1055 III, 1058 I).
