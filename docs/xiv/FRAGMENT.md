# F1: the fragment read (Contrapunctus 14, bars 1-239)

Done 29 November 2026 (task F1 of `PLAN.md`). The data: `data/xiv/fragment.json`. The notes: the game's extraction of
Mutopia's MIDI (`data/touch/pieces.json`, `bwv1080-14`), read with `node tools/xiv/bars.ts <from> [to]` (each voice,
bar:beat, pitch, value in quarters). Bar numbers are the project's (239 bars, 4/4; subject 1 starts on beat 3 of
bar 1). Beats are written bar:beat, so 233:2 is the second beat of bar 233. S1, S2, S3: the three subjects; S A T B:
the voices.

## The answer first: all three subjects do sound together before the break

**Yes. From 235:3 to 239:1 (three and a half bars) the three subjects sound at once, each complete:**

| voice | subject | from | to | first note |
|---|---|---|---|---|
| alto | S2 | 233:2 | 239:1 (its last note, F4) | F4 |
| bass | S1 | 234:3 | 239:1 (its last note, D3) | D3 |
| tenor | S3 | 235:3 | 239:1 (its last note, D4) | B♭3 |
| soprano | free | (rests 233:1.5 to 233:3.5, then free counterpoint; rests from 238:2) | | |

All three end together on the downbeat of 239, on a D minor chord (F4, D4, D3) over an A7 in bar 238: a perfect
cadence in D minor, which the tenor runs straight through in quavers. Top to bottom the order is S2, S3, S1
(alto, tenor, bass), with the soprano free. This agrees with Hughes (2006, p. 109: "free-II-III-I, S to B").

**Why M1 missed it: subject 2's length.** M1 took subject 2 from the game's data, where it is 7½ quarters long
(114:2 to the end of bar 115, the head only, as the game's finder first read it, D189). By that length the alto's S2
ends at 235:1½, a beat and a half before the tenor's S3 begins, so no three-way overlap is counted.

**Subject 2's length, as I read it: from 114:2 to its arrival on 120:1, 23 quarters plus its last note (about six
bars, 42 notes).** The evidence: all nine statements (114 A, 121 S, 128 B, 135 T, 147 S, 156 A, 167 T, 180 B, 233 A)
agree interval for interval (up to the key's own steps, at 167 in F and 180 in G minor) for exactly those 42 notes,
ending on the note they began on (F4 at 114 → F4 at 120:1), and part ways only after it: the last note is held 2 or
4½ beats (135, 156, 167) or a quarter (180, 233), or the line runs on in quavers (114, 121, 128, 147). The four exposition entries come
every seven bars (114, 121, 128, 135), which leaves a one-bar link after a six-bar subject. The subject: a running
quaver line (114:2-117:2), then two syncopated long notes (A4 at 117:3, B♭4 at 118:3, each 2½ beats), then a
descending quaver run back to the start (119-120).

## The doubtful statements, settled (X8)

| place | verdict | reason | in the table |
|---|---|---|---|
| 157:3 T, S1 from A3 | **a statement, sure** | A-E-D-C-D-E-A, every pitch exact (S1 at the fifth, real rather than tonal: A-E, not A-D); only the second and third notes are 3½ + ½ beats instead of 3 + 1. It sounds against the alto's S2 of 156: the second 1+2 combination | added |
| 218:1 B, S3 on F3 | **a statement, sure** | F-E-G-F♯-G♯-A-G♯-F♯-G♯-A: all nine intervals exact; the sixth note (A) is held two beats longer. A stretto with the soprano's S3 of 217:3, half a bar later, an eleventh below | added |
| 213:3 A, S3 inverted | **a statement of the head, sure** | E-F-D-E♭-D-C♯: S3's first six notes inverted step for step (up a step, down a third, up a step, down, down) in S3's own rhythm (half, half, half, dotted quarter, eighth, a long note); then the line leaves the subject (Hughes: "trailing off") | added (six notes) |
| 222:3 B, S3 inverted | **a statement of the head, sure** | A-B♭-G-G♯-G-F♯: the same as 213, a fourth lower, same rhythm | added (six notes) |
| 98:2 S, S1 inverted | **probable, not added** | A5-D5-E5-F5-E5-D5 matches the inversion's first six notes, the middle in its rhythm, but the head A5 is a quarter on a weak beat (the subject's is a half) and the seventh note is G5 for A5. A varied allusion or a free statement; not sure enough to put in the table | not added |

`data/touch/aof-entries.txt` now has 48 statements for the fragment (was 44); `data/touch/pieces.json` rebuilt
from it; the D707 test counts updated (48 statements; 9 of S2, 12 of S3, 7 inverted). The game shows these four
statements as entries from now on (no sound changes). The finder (`tools/xiv/entries.ts`) finds 46 of the 48;
it misses the two inverted S3 heads, which are too short for its threshold, as expected.

## The sections

| section | bars | subject | how it begins | how it ends |
|---|---|---|---|---|
| I | 1-114:1 | S1 alone, upright and inverted (21 statements: 16 upright, 5 inverted; a 6th inverted probable at 98) | the bass alone (1-5) | a dominant pedal (A2, 112-113) and a perfect cadence in D minor at 114:1 |
| II | 114:2-193:1 | S2 introduced alone, then combined with S1 | on the resolution of the cadence; the alto alone for six bars (115-120) | a perfect cadence in G minor at 193:1 |
| III | 193:2-233:1 | S3 introduced alone, then in stretto, and its head inverted | the tenor alone (194) | a half cadence in D minor at 233:1 (bass B♭-A, a Phrygian motion) |
| III/IV? | 233:2-239 (breaks off) | S1+S2+S3 together | after the half cadence the alto is alone for a beat and a half with S2; then the soprano (free), the bass (S1), the tenor (S3) enter one by one | perfect cadence in D minor at 239:1; the fragment breaks off in that bar |

The reasons: each of the three subjects enters after a strong cadence and a thinning of the texture to one voice
(114, 193), and so does the combination at 233: the same signs. That is evidence for Wolff's and Tovey's reading,
that 233 begins a new section, rather than Hughes's and Butler's, that 233-239 still belong to section III. But it
is a matter of labels as much as of fact: what is certain is that 233 starts afresh, in the way a section starts.
The sections shrink: 113, 79, 40 bars, then 7 written.

Within section I (no new subject, but clear stages):

| bars | statements | close |
|---|---|---|
| 1-21 | the exposition: B (d) 1, T (a) 6, A (d) 11, S (a) 16 | (passing perfect cadence in d at 13) |
| 21-37 | T 24 (d), the first inversion A 30 (d) | perfect cadence in d, 37:1 |
| 37-48 | stretto S 37 (a) / A 38 (d), one bar apart; B 43 (from G) | perfect cadence in C, 44:1 |
| 48-62 | three-voice episode (tenor silent 49-54); T 55 inverted (g); stretto B 61 (d) / S 62 (g) | perfect cadence in d at 61:3, on the bass's entry |
| 62-86 | stretto of the inversion A 71 / T 72 (B♭, F); S 79 inverted against A 81 upright (d) | half cadence in d 82; a close in g 86 |
| 86-114 | B 89 (B♭), A 92 (g), stretto T 97 / A 99 (d), B 105 (d) | deceptive in d 101; half 109; dominant pedal 112-113; perfect 114 |

## Every cadence

Read from the notes; the game's cadence finder offered most of them and was corrected at four (its 37 and 114 are
minor, not major; its 40, 42, 149 and 235 are not cadences). "Weak" = a cadence inside the texture, not closing a
stage.

| bar | key | kind | note |
|---|---|---|---|
| 13:1 | d | perfect | weak, the third on top; inside the exposition |
| 37:1 | d | perfect | 4-3 suspension in the alto; closes the exposition's second stage |
| 44:1 | C | perfect | elided with the bass's S1 (43) |
| 48:1 | F | perfect | weak, turned at once into V7 of B♭ |
| 61:3 | d | perfect | the dominant without the bass; the bass enters on the tonic with S1 |
| 82:1 | d | half | |
| 86:1 | g | perfect, weak | bass A-G under V6/4-i; the bass then rests three bars |
| 101:1 | d | deceptive | A → B♭ |
| 109:1 | d | half | the soprano's 9-8 |
| 114:1 | d | perfect | after a dominant pedal (112-113); ends section I; the alto's 4-3 is S2's first note |
| 141:1 | a | perfect | ends S2's exposition |
| 147:1 | d | perfect, weak | V6-i (bass C♯-D); elided with the first 1+2 combination |
| 154:1 | a | perfect | the third on top |
| 167:1 | B♭ | perfect, weak | three voices, the leading tone not in the top |
| 178:1 | g | deceptive | D → E♭ |
| 179:1 | D (V of g) | perfect on D major | heard as a half close of G minor, which follows at 180 |
| 193:1 | g | perfect | ends section II; the tenor alone after it |
| 208:1 | d | deceptive | A → B♭ |
| 217:1 | d | half | 4-3 in the alto |
| 226:1 | c | perfect | the tenor's 4-3 ends on C major |
| 233:1 | d | half | bass B♭-A (Phrygian motion); the texture thins to the alto |
| 239:1 | d | perfect | the three subjects end together; the tenor runs on |

## The key plan

D minor at every section's start and end but one: I (d → a, F/C 43-48, g 55-62, B♭/F 71-72, d 79-86, g 86, B♭ 89,
g 92, d 97-114); II (d/a exposition, a 141 and 154, d 147, F/B♭ 167, G minor with C minor 178-193, ending in g);
III (d/a exposition 193-207, d 208-217, G minor/C minor 222-226, d 226-233); the combination in d (233-239).
Nothing in the fragment cadences in the relative major (F) after bar 48.

## The episodes

Bars with no statement sounding: 21-24, 48-55, 67-71, 77-79, 86-89, 110-114 (section I); 141-147, 153-156, 162-167,
174-180, 188-193 (II); 199-201, 207-210, 230-233 (III). In section I the episodes are free counterpoint in quarters
and halves, stepwise, with suspension chains (no subject fragment treated systematically). From 141 on almost every
episode is built on **S2's tail**: the descending quaver run with a turn up (S2's bars 119-120: "B♭ A G F E D E G | F E
D C B A B D"), in sequence and passed between voices: e.g. bass 141, soprano 153, tenor 154, tenor 162, alto 165,
tenor 177 and 179, soprano 191, soprano 224; and the tenor's last bar, 239. Its rhythm also runs through the
counterpoint against S3 in section III.

## The texture

Four voices most of the time; the drops: 1-15 the exposition (1, 2, 3 voices), 19-20 and 23 (three), 49-54 (three:
no tenor), 70-71, 87-88 (three); then the new sections thin right down: 116-120 **one voice** (alto), 121-127 two,
128-134 three, four from 135; three voices for long stretches in II (139-142, 148-155, 159-168); 194 **one voice**
(tenor), 195-200 two, 201-202 three, four from 203; 233:2-233:3½ **one voice** (alto), then four from 235:3.
From 238:2 the soprano rests; bar 239 has the alto and bass on beat 1 only and the tenor's quavers.

## How the subjects are combined so far

All the overlaps of statements (`data/xiv/fragment.json`, `combinations`), by pair:

**S1 with S1 (stretto), section I only, and once in II:** 37/38 (S over A, one bar, at the fifth), 61/62 (S over B,
one bar, at the twelfth), 71/72 inverted (A over T, a bar and a half, at the fifth), 79 inverted / 81 upright (S over
A, two bars), 89/92 (A over B, three bars), 97/99 (A over T, two bars, at the fourth), 182/183 (S over A, one bar, at the fifth, both
against the bass's S2).

**S1 with S2: five times.** 147/148 (S2 soprano above S1 bass, S1 a bar and a quarter later); 156/157 (S2 alto above
S1 tenor); 167/169 (S1 soprano above S2 tenor); 180/182-183 (S1 in alto and soprano, in stretto, above S2 in the bass);
233/234 (S2 alto above S1 bass). Both ways round: S2 above with S2 starting a third (plus octaves) above S1's first
note, S1 above with a sixth (167, 182): invertible counterpoint at the octave. S2 always leads, S1 follows 5 or 9 quarters later.

**S3 with S3 (stretto), closer and closer:** 193/195 (two bars), 201/203 (two bars), 217/218 (half a bar, the bass
an eleventh below), 225/226 (three beats, the alto an eleventh above). The inverted heads (213 A, 222 B) stand alone.

**S1 with S3 and S2 with S3: only at 235**, one way round each: S2 above S3 (a fifth between first notes), S3 above
S1 (a sixth). No inverted statement is combined with another subject anywhere after section I.

## What this implies for the missing part

1. **The triple combination is already stated once, complete, at the original pitch, in D minor (alto S2, tenor S3,
   bass S1, soprano free), ending on a perfect cadence at 239:1.** The completion does not have to reach the
   combination; it continues after its first statement. M1's models (WTC II/14, Contrapunctus 8) restate the full
   combination two to four more times, in other voice orders and keys, with episodes between.
2. **S2 and S3 have been combined only once, one way round (S2 above S3); so have S1 and S3 (S3 above S1).** The
   other placements (S3 above S2, S1 above S3) and the other voice orders have not yet been heard: they are what the
   machine test (C1) must check first. S1 and S2 are proved invertible at the octave.
3. **Inversion:** S1 was inverted in section I only; S3's head inverted twice (213, 222); S2 never. A section on the
   inverted subjects (the Obituary's "umgekehrt", Hughes's inversus) would be new ground, prepared only by S3's two
   inverted heads.
4. **Strettos:** S3 has been brought into stretto ever closer (two bars → three beats); S1 in stretto against S2
   (182-183). Closing strettos of this kind are what M1 found at the ends of Bach's triple fugues.
5. **Keys:** after D minor, the fugue has used A minor, F, G minor, B♭, C minor; the relative major F has had no
   cadence since bar 48. A combination in F or G minor would be a fresh key.
6. **Episode material:** S2's tail, the material of almost every episode since 141, is the obvious source for the
   completion's episodes.
7. **Section 233:** the signs (half cadence, one voice, voices entering one by one) say 233 opens a new stage. If the
   main theme was to be a fourth subject (X3, undecided), it would by Bach's habit here enter alone after a cadence and
   a thinning; nothing in 233-239 prepares it, and the soprano's long notes of 232-235 (Corten's outline) are not
   clearly the theme (Hughes report).

## For the owner

1. **Subject 2's length in the game.** The game still takes subject 2 as its 7½-quarter head (the entries the game
   draws on are that short). Giving the table's first S2 line its full length (`len=23.5` or so) would correct it,
   but it changes what the game shows for nine statements: a game change, not made here. Do it?
2. **The 98 soprano** stays out of the table as probable only: agree?
3. Whether 233 is called the start of section IV or the end of section III is the literature's question; F1's
   evidence (the same signs as at 114 and 193) favours a new start. For phase 1r.
