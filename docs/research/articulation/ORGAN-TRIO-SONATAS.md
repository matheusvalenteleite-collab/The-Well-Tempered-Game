# Articulation research: Bach organ trio sonatas (BWV 525-530)

## In plain words

Six sonatas of three movements each, 18 movements in all, in MORE BACH. Each is three lines: right hand, left hand and pedal (no "playable" list), all played in the game on "chamberOrgan" (`piece-sound.ts` line 426). The data has notes, bars, metre, ornament signs and repeats. It has no slurs or staccato marks. These are imitative, almost chamber-music pieces: two equal upper voices over a walking pedal. On the organ the pipe cannot get louder or softer, so articulation (gap lengths) carries the phrasing.

Proposal in one line: the two upper voices share one articulation set, stated by the subject at its first entry and then used for every return and answer (the owner's rule: leader and follower alike); the pedal is detached and lighter. Everything below is a hypothesis for the owner's ear.

## Sources

| Source | Status |
|---|---|
| Game data `data/touch/more-bach.json`, `tools/tempi/more-bach.ts`, `data/sources/bach-525` to `bach-530/SOURCE.md` | Seen. |
| Wikipedia, "Organ sonatas, BWV 525-530" | Seen (first 100,000 of 144,000 characters). Tempo words, keys, metres, origin. No statements on articulation. |
| Quantz, C. P. E. Bach, Türk, Bach Interpretation (Butt), Walther | Not read. Anything attributed to them is from memory and marked a hypothesis. |
| Web search on good and bad notes | Snippets only (see the concertos file). |
| IMSLP | Blocked. |

## What the print adds (what the game data shows)

- Sources, all provisional: 525 PDMX/MuseScore (unchecked); 526, 527, 530 Tobis Notenarchiv (CC BY-NC 4.0, nothing independent); 528 Mutopia (NBA BA 5057); 529 Mutopia (Peters 8656).
- Ornament signs in the data: read against the Bach-Gesellschaft print on 28 Dec 2026 (D2109; `data/sources/bach-525` to `bach-530`, print-signs.tsv): 525's missing signs were added; 529-I has none in the print either. Other movements carry W (short trill), M (mordent), T and TR. 527-I has 46 W.
- Wikipedia tempo table: 525: Allegro, Adagio, Allegro. 526: Vivace, Largo, Allegro. 527: Andante, Adagio e dolce, Vivace. 528: Adagio-Vivace, Andante, Un poco Allegro. 529: Allegro, Largo, Allegro. 530: Vivace, Lento, Allegro.
- Origin (Wikipedia): assembled in Leipzig in the late 1720s (autograph about 1727-1730). Earlier organ versions survive for 525-I, 527-I and the slow movements of 528 and 529. 527-II derives from a lost instrumental trio. 528-I transcribes a sinfonia from Cantata BWV 76. 530 was entirely newly composed. Forkel's 1802 account says they were written for W. F. Bach. Written for two manuals and obbligato pedal.

## The pieces

| Sonata | I (game metre, bars) | II | III | Wikipedia key and metre |
|---|---|---|---|---|
| 525 (E-flat) | 4/4, 58 | 12/8, 30 (repeats at 13 and 30) | 3/4, 64 (repeats at 32 and 64) | I 2/2; II 12/8 C minor; III 3/4 |
| 526 (C minor) | 4/4, 78 | 3/4, 48 | 2/2, 172 | I 2/2; II 3/4 E-flat; III 2/2 |
| 527 (D minor) | 2/4, 160 | 6/8, 33 (repeats listed) | 3/8, 180 | I 2/4; II 6/8 F; III 3/8 |
| 528 (E minor) | 4/4 (4 bars) then 3/4, 65 | 4/4, 45 | 3/8, 97 | I 4/4-3/4; II 4/4 B minor; III 3/8 |
| 529 (C) | 3/4, 155 | 6/8, 54 | 2/4, 163 | I 3/4; II 6/8 A minor; III 2/4 |
| 530 (G) | 2/4, 180 | 6/8, 41 (repeats) | 4/4, 77 | I 2/4; II 6/8 E minor; III 2/2 |

Tempo references (`more-bach.ts`, quarter notes per minute): 525 100/54/126; 526 120/54/132; 527 72/60/96; 528 120/60/132; 529 120/63/120; 530 120/60/126. Keys not stated in the table above for 525, 526, 528-530 are from the owner-facing names and the Wikipedia table; check against the print.

## Shape of the music

Fast movements: two upper voices in imitation over a pedal line, subject and answer, episodes in sequence. Slow movements: a singing upper line over a steady lower accompaniment, with the pedal often walking in even notes. Beat hierarchy (hypothesis): 2/4 and 2/2 two strong beats, the first stronger; 3/4 and 3/8 felt on the downbeat; 6/8 and 12/8 grouped in threes (two or four main beats).

## Period practice (hypotheses from memory unless marked)

1. Good and bad notes: strong beats and longer notes weighty, others lighter (the web summary agrees in outline).
2. Leaps and repeated notes detached; stepwise passages joined or in small groups. The web summary reports Quantz forbidding inequality in leaping or repeated notes and in slurs of three or more notes.
3. Organ: no dynamics, so gap length and ornaments shape the line; trills and ornaments from the print are played (owner rule).
4. Pedal: detached, lighter than the hands (hypothesis for the walking bass).
5. Slow movements: long phrases joined, with the last note of a group slightly short.

## Proposed hold classes (as in GOLDBERG.md, for the owner's ear)

| Class | Hold |
|---|---|
| Repeated note | 70% |
| Step | 90-95% |
| Leap | 85% |
| Strong long note | 95% |
| Last of a slur or group | 50-60% |
| Pedal (walking bass) | 80-85% |

No sound change ships without the owner listening to A/B clips.

## Per-movement plan

| Movement | Plan |
|---|---|
| 525-I (Allegro) | Subject detached, steps 90%, leaps 85%; both upper voices alike; pedal 85%. No ornament data, so none played until fixed. |
| 525-II (12/8 Adagio) | Cantabile: steps 95%, last of group 55%; groups of three. Repeats at bars 13 and 30. |
| 525-III (3/4) | Dance-like fugal; repeats at 32 and 64; downbeat long. |
| 526-I (Vivace) | Fast: repeated notes 70%, leaps 85%; pedal 85%. |
| 526-II (Largo, 3/4) | Song: steps 95%, last of group 55%. |
| 526-III (Allegro) | Fugal; pedal written in 4/4 against the manuals' 2/2 (see fixes); subject articulated alike each time. |
| 527-I (Andante, 2/4 in game) | Use print bars (game bars are twice as many): beat strength by print bar. Steps 90-95%, W trills played. |
| 527-II (Adagio e dolce) | C, 6/8 groups of three; repeat ranges to fix (see below). |
| 527-III (Vivace, 3/8) | Dance, downbeat long, leaps 85%. |
| 528-I (Adagio-Vivace) | Four-bar Adagio opening then 3/4 Vivace; Adagio long steps 95%; Vivace detached. |
| 528-II (Andante, 4/4) | C, steps 95%. |
| 528-III (3/8) | Dance, light. |
| 529-I (Allegro, 3/4) | Subject detached, steps 90%; no ornament data. |
| 529-II (Largo, 6/8) | C, groups of three. |
| 529-III (2/4) | Fast, repeated notes 70%. |
| 530-I (Vivace, 2/4 in game) | Print bars are half the game's: beat rule by print bar. Detached subject. |
| 530-II (Lento, 6/8) | C; repeats skip bar 16 (see fixes). |
| 530-III (Allegro) | Fast; metre in game 4/4 against Wikipedia 2/2. |

## What the game does in code

Same as the concertos: no print articulation, `music-articulation.ts` lists only organ fugues and the Mass (so the trio sonatas are not in it), and the instrument's table in `practice.ts` plays them. Any plan above needs new rows in `music-articulation.ts`.

## Recommended order

1. Settle the data fixes (bar and metre errors would break beat rules).
2. One test clip: 526-III or 529-I fast movement with A/B (default against the plan).
3. Then slow movements.

## Performance tradition (not read)

No recording or treatise was read; no claim made.

## Data fixes to check

1. 527-I and 530-I are written in a shorter bar than the print (game 2/4 for a 4/4 print): game bar numbers are twice the print's, so bar-based beat rules must use print bars.
2. 527-II repeat ranges overlap: the first runs 0-190080 (the whole movement), the second runs bars 10-33 with end tick 184320, one bar short.
3. 530-II repeats skip bar 16.
4. 525-II bar 14 upbeat is documented as "two-eighth", but the data bar is 960 ticks (one eighth).
5. 525 carries no ornaments and 529-I carries none: the ornament data is possibly missing.
6. Metre disagreements with Wikipedia: 525-I (game 4/4, Wikipedia 2/2), 526-I (4/4 against 2/2), 530-III (4/4 against 2/2). 526-III pedal is written 4/4 against the manuals' 2/2.
7. First endings are left out of 526, 527 and 530; each is played once.
8. 528-II "key" field says E while the last cadence is B minor (Wikipedia gives B minor).
9. 529-I ends one quarter into its last bar.
10. All six sonatas are provisional and are checked against no independent source (526, 527, 530 especially).
