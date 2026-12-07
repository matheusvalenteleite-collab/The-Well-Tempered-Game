# Articulation research: Bach harpsichord concertos (BWV 1043, 1052-1065)

## In plain words

The game holds 42 concerto movements (collection "hconcerto"), plus the Double Violin Concerto BWV 1043 (3 movements, in MORE BACH). The data has notes, bars, metre, ornament signs, keys and cadences. It has no slurs and no staccato marks, and no print articulation at all. So there are no print marks to follow: the only "print" signals are the editorial tempo words (those in brackets are the editor's, not Bach's), the ornament signs, and the metre.

What the music itself tells us is clear. These are ritornello movements: a tutti theme returns, with solo episodes between. The tutti is string-like (detached, speaking, bow-stroke shaped); the solo is keyboard figuration (mostly running 16ths, triplets or 32nds). Slow movements are song over steady accompaniment. Finales are dances (3/8 gigue-like, 12/8 siciliano, fugue in 1061).

Proposal in one line: use the Goldberg hold classes, but pick the class by role (tutti theme, solo run, accompaniment, slow cantabile), not by note. Every number below is a hypothesis for the owner's ear, not a ruling.

## Sources

| Source | Status |
|---|---|
| Game data `data/touch/concertos.json`, `more-bach.json`, `src/touch/piece-sound.ts`, `character.ts`, `seats/concertos.ts`, `data/sources/*/SOURCE.md` | Seen. All facts about the game below come from these. |
| Wikipedia, "Harpsichord concertos (Bach)" | Seen (first 100,000 characters). Gives keys, tempo words, model works. Says nothing specific on articulation, except: 1052 violinistic figuration (string-crossing, bariolage, repeated patterns); 1053 ripieno lower strings reduced so the harpsichord bass stands out; 1058 ripieno barely altered so the orchestra tends to overwhelm the soloist; 1061 strings mainly augment cadences and are silent in the slow movement; 1065 slow movement has four harpsichords playing differently articulated arpeggios. |
| Web search on Quantz, good and bad notes | Seen as snippets only. Reports: notes divided into "good" and "bad"; Quantz teaches articulation by examples; he forbids inequality in broken, leaping or repeated notes and in slurs over three or more notes; "gezogen" means drawn, like a legato bow stroke. These are secondhand summaries, not the treatise. |
| Quantz (Versuch, 1752), C. P. E. Bach (Versuch, 1753), Leopold Mozart, Türk, Fabian, Butt (Bach Interpretation), Dreyfus | Not read. Statements attributed to them below are from memory and marked as hypotheses. |
| IMSLP | Blocked. No facsimiles or prints were seen. |

## What the print adds (what the game data shows)

- Tempo words are editorial for several scores. 1056 comes from Andrey Ronzhin's score, which writes "4/8" for the first movement's 2/4 and adds his own tempo words (for example "Slow"). Words in brackets such as "(Allegro)" or "(Andante)" are editorial. 1061-1 is unmarked in the print.
- Ornaments read: only trills and written-out ones (T whole-step, t half-step, W short trill, M mordent, TR, S turn). In the notes the game reads, mordents and other signs were not read (1052: 25 unread signs, 1056: 33). Heavy trill movements: 1063-1 (43 t, 27 T), 1064-1 (40 T, 20 t), 1065-1 (35 t, 28 T), 1061-1 (26 T, 14 t). No ornaments in 1059-2 and in 1043.
- Sources: verits99 scores (MuseScore, CC0 via PDMX), keyboard reductions at A=415 read up a semitone. 1056, 1058, 1063 and 1064 rest on one source each. Independent editions agree on 91-99.6% of attacks. 1059 is a reconstruction from Cantata 35 (D351). 1043 is Mutopia (Bach-Gesellschaft, David Chan).
- Sound in game: SUPER 16-BIT for all (piece-sound.ts lines 258 and 266, D348). Harpsichord hands at x0.8, strings for violins and viola, bassoon for continuo, flute for the recorders of 1057.

## The pieces

Voices: solo harpsichords have right hand, left hand and an "inner notes" voice (one-at-a-time lines). 1060-1062: two harpsichords. 1063-1064: three. 1065: four. Band: Violin I, Violin II, Viola, Continuo (1057 adds Recorder I and II).

| Concerto | I (metre, bars) | II (metre, bars) | III (metre, bars) | Voices |
|---|---|---|---|---|
| 1043 | 4/4, 88 | 12/8, 50 | 3/4, 155 | 6 |
| 1052 | 4/4, 190 | 3/4, 87 | 3/4, 286 | 7 |
| 1053 | 4/4, 176 (upbeat bar 0) | 12/8, 37 | 3/8, 395 | 7 |
| 1054 | 4/4, 174 | 3/4, 57 | 3/8, 160 | 7 |
| 1055 | 4/4, 105 | 12/8, 39 | 3/8, 201 (upbeat) | 7 |
| 1056 | "4/8" (3840 ticks), 116 | 4/4, 21 | 3/8, 224 | 7 |
| 1057 | 3/8, 427 | 3/4, 71 | 2/2, 244 | 9 |
| 1058 | 2/4, 172 | 4/4, 46 | 3/8, 421 | 7 |
| 1059 | 4/4, 132 | 4/4, 72 | 3/8, 232 | 7 |
| 1060 | 4/4, 110 | 12/8, 37 | 2/4, 179 | 10 |
| 1061 | 4/4, 166 | 6/8, 63 (strings empty) | 4/4, 140 | 10 |
| 1062 | 4/4, 88 | 12/8, 50 | 3/4, 155 | 10 |
| 1063 | 3/8, 289 | 6/8, 68 | 2/4, 224 | 11 |
| 1064 | 4/4, 141 | 4/4, 47 | 4/4, 192 | 11 |
| 1065 | 4/4, 103 | 3/4, 40 | 6/8, 123 | 13 |

Reference tempi in the code (quarter notes per minute): 1043 96/60/120; 1052 100/46/126; 1053 100/66/108; 1054 104/48/120; 1055 104/60/99; 1056 92/50/132; 1057 112/60/160; 1058 96/56/144; 1059 100/72/132; 1060 96/54/112; 1061 100/50/104; 1062 96/60/126; 1063 108/72/104; 1064 100/52/108; 1065 104/46/108. Played tempo is capped near 5.5 notes per second, so fast movements are played slower than these.

## Shape of the music (what the data shows)

Counting bars with two or more string onsets gives the tutti segments. The first movements alternate tutti and solo: for example 1052-1 has 8 tutti segments, the first at bars 1-11 and the last at bars 162-190. Slow movements mostly have continuous string accompaniment under the soloist; 1061-2 and 1059-2 have no strings at all. 1058-3 shows a string hit on single bars every third bar (see data fixes).

Solo right hand, dominant note value: mostly 16ths. Exceptions: 1056-1 (75% triplet 16ths), 1058-2 (72% triplet 16ths), 1065-2 (88% 32nds), and heavy triplet content in 1053-3 and 1055-3.

Beat hierarchy (hypothesis, general Baroque practice): in 4/4 beat 1 strongest, beat 3 next; in 3/4 and 3/8 the downbeat only (3/8 is felt one in a bar); in 12/8 four main beats, each split in three; in 6/8 two main beats; 2/4 two beats, the first stronger.

## Period practice (all from memory, hypotheses, except where marked)

1. Good and bad notes: strong beat and long notes carry weight, weak ones lighter (the web summary above agrees in outline; it is a secondary source).
2. Leaping or repeated notes are played detached; stepwise runs more joined, in small groups. The web summary reports Quantz saying inequality is not applied to broken, leaping or repeated notes and to slurs of three or more notes; this is about unequal timing, not about gap length.
3. String tutti in fast movements: bow strokes separate the notes; the theme speaks with a small gap and a weight on the strong beat (hypothesis, no source read).
4. Harpsichord has no loudness shaping; articulation (gap lengths) and ornaments do the work. A rule the owner already holds: the game never adds notes.
5. Slow movements: long lines joined, with the last note of a group a little short (hypothesis).
6. Parts that double each other (violins with the solo hand) are articulated alike. This follows the owner's canon rule (leader and follower alike) and is not a period claim.

## Proposed hold classes (reused from GOLDBERG.md, for the owner's ear)

| Class | Hold (share of the written note) |
|---|---|
| Repeated note | 70% |
| Step | 90-95% |
| Leap | 85% |
| Strong long note | 95% |
| Last of a slur or group | 50-60% |
| Dotted note | 40-50% of the short partner gap (as in GOLDBERG.md) |

These are untested; no sound change ships without the owner listening to A/B clips.

## Per-movement plan

Role key: R = ritornello tutti theme, S = solo figuration, A = accompaniment, C = cantabile.

| Movement | Plan |
|---|---|
| 1043-1 (4/4) | R detached, strong beat long; S steps 90%, leaps 85%. Strings and soloists play together in ritornelli (six parts), so same class. |
| 1043-2 (12/8) | C: steps 95%, last of group 55%; siciliano lilt: first of each triplet slightly longer. |
| 1043-3 (3/4) | Fast dance, R repeated notes 70%, S steps 90%. |
| 1052-1 (4/4) | R is unison and bold: leaps 85%, repeated notes 70%. Violinistic S (bariolage, repeated figures) steps 90%. Keep the 8-segment alternation audible. |
| 1052-2 (3/4) | C over steady strings: steps 95%, last of group 55%. |
| 1052-3 (3/4) | Fast, 286 bars: R light, S steps 90%. |
| 1053-1 (4/4) | R detached; the bass lines stay audible (the ripieno lower strings are reduced in the sources). Upbeat bar 0 treated as a pickup, not a strong beat. |
| 1053-2 (12/8) | Siciliano C: steps 95%, last of group 55%. |
| 1053-3 (3/8) | Dance; triplets in S: steps 90%; strong long note 95%. |
| 1054-1 (4/4) | R detached; da capo form, so the return should be articulated like the first statement. |
| 1054-2 (3/4) | C, "e piano sempre": steps 95%. |
| 1054-3 (3/8) | Dance, as 1053-3. |
| 1055-1 (4/4) | R detached, S 90%. |
| 1055-2 (12/8) | C, siciliano. |
| 1055-3 (3/8, upbeat) | Dance; first bar a pickup. |
| 1056-1 (2/4) | S is 75% triplet 16ths: steps 90-95% in groups of three, last of group 60%. R leaps 85%. |
| 1056-2 (4/4, 21 bars) | C, steps 95%, last of group 55%. |
| 1056-3 (3/8) | Presto dance, repeated notes 70%. |
| 1057-1 | Recorders double the violins; treat as strings (R detached). 3/8 felt one in a bar. |
| 1057-2 | C. |
| 1057-3 | Allegro assai 2/2, light detached, leaps 85%. |
| 1058-1 (2/4) | R detached and strong; the orchestra tends to overwhelm the soloist, so keep the keyboard hold longer (steps 95%) to stay audible. |
| 1058-2 (4/4) | S is 72% triplet 16ths over strings: C, groups of three, last 60%. |
| 1058-3 (3/8) | Dance, string hits on single bars: short, leaps 85%. |
| 1059-1 | R detached, S 90%. Reconstruction from Cantata 35, so the strings stand where the oboe was. |
| 1059-2 | No strings and no ornaments: steps 95%, a single cantabile line. |
| 1059-3 | Dance, 3/8. |
| 1060-1 | Two harpsichords: both play with the same class; R detached. |
| 1060-2 (12/8) | C, siciliano; the first harpsichord sings and the second answers. |
| 1060-3 (2/4) | Fast, steps 90%. |
| 1061-1 | Two harpsichords converse; keep both in the same class. Strings only add at cadences, so they stay light. |
| 1061-2 | No strings. C, steps 95%. |
| 1061-3 (4/4 fugue) | Fugue subject: subject entries articulated alike in all voices (owner rule), leaps 85%, steps 90%. |
| 1062-1/2/3 | Same as the matching 1043 movements. |
| 1063-1 (3/8) | Heavy trill use (43 t, 27 T): trills are played (owner rule), leave room for them. |
| 1063-2 (6/8, siciliano) | C. |
| 1063-3 (2/4) | Fast, light. |
| 1064-1 (4/4) | Heavy trills (40 T, 20 t), as 1063-1. |
| 1064-2 | C. |
| 1064-3 | Dance, 4/4 as given. |
| 1065-1 (4/4) | Four harpsichords, 13 voices. Heavy trills (35 t, 28 T). Keep the four hand pairs in one class. |
| 1065-2 (3/4) | 88% 32nds; the Wikipedia notes say the four harpsichords play differently articulated arpeggios. The game cannot do per-harpsichord variation without owner input; propose the same class for all, steps 95%. |
| 1065-3 (6/8) | Gigue-like, repeated notes 70%. |

## What the game does in code

Three articulation layers apply: whole print readings (none for these pieces), `music-articulation.ts` (lists only organ fugues and the Mass, so none of these pieces), and the instrument's own table in `practice.ts`. So today the concertos are played by the instrument default alone. Any plan above needs a new row in the music-articulation layer.

## Recommended order

1. Settle the data fixes below (cheap, and wrong bars would break any beat rule).
2. Build one test movement: 1052-1 (clear ritornello shape) with classes R and S, and an A/B clip.
3. If the owner likes it, roll out to the other first movements, then finales, then slow movements.
4. Leave 1065-2 (four-harpsichord arpeggios) last.

## Performance tradition (not read, hypothesis)

Modern performances of the concertos often play the tutti detached and bright and the soloist more legato; period-band recordings vary widely. No recording was heard or cited.

## Data fixes to check

1. 1056-1 metre is labelled "4/8" (Ronzhin's own label for 2/4; `character.ts` says 4/8 too). Check against the print; the real metre is probably 2/4.
2. 1056-2 Largo is 4/4 in 21 bars: hypothesis only; check the bar count against the print.
3. 1058-3: 421 bars of 3/8 but only 5 keys and 6 cadences (1053-3 has 42), and a string hit every third bar. The bars may be a third of the print's, so the metre could be 9/8.
4. 1059-2: strings empty, but the left hand has 935 notes against 392 in the right. This is a reconstruction with staff assignment by register; check.
5. Upbeat bars of 960 ticks in 1053-1, 1055-3, 1058-1, 1059-1, 1060-3 and 1062-3; and a single bar of 7680 ticks in 1065-2 (5760 expected).
6. Tempo words in brackets are editorial; "reference" tempi in `tools/touch/concertos.ts` are editorial too.
7. 1061-1 is unmarked in the print; 1061-3 "Fuga" metre and the metres of 1064 and 1065 are unverified.
8. Mordents and other ornament signs were not read (1052: 25, 1056: 33). Ornament counts are therefore a floor.
9. 1062 against 1043 agrees on 88, 50 and 155 bars, which supports those counts.
10. 1056, 1058, 1063 and 1064 rest on one source each.
11. Source texts say "A=415, read up a semitone": confirm the keys of the game's pieces match the print keys (Wikipedia's table was used for the keys listed in this file).
