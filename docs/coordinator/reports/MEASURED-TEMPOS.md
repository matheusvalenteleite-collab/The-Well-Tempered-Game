# Measured tempos for editorial MORE BACH pieces (read-only research, 6 Dec)

All tempos below are **derived from track durations**, not measured by ear or metronome. Unit everywhere: game quarter notes a minute (D181), the same unit as `normal` and `median` in data/tempi/more-bach.json. "Game tempo" = `normal`; "editorial median" = the `median` field (no recordings behind it). 42 movements; 156 recording rows in MEASURED-TEMPOS.csv (last column `tempo_qpm_derived`).

## Method
- Durations: Apple Music Classical album pages (same source as the existing *-recordings.csv), fetched through a page-summarising tool, so a typo in transcription is possible. Gould 1981's Italian Concerto times came from a search snippet only.
- Tempo = (length of the game's own score in quarters, from data/touch/*.json: `length / tpq`) x 60 / seconds, times 2 when both halves are assumed repeated. The game's quarter is the unit of its own score file, so this compares like with like even where the printed meter looks odd (BWV 1056/1 is stored as 4/8, 116 bars).
- Concertos and the Italian Concerto: no repeats, so one pass. The cadenza and any bars the game's score lacks would inflate the tempo; I did not check the game's bar counts against a print (the concertos' scores are not in data/sources).
- Suite courantes and gigues: both halves assumed repeated by every performer (Schiff, Perahia, Ghielmi, Bahrami). **This is the weakest assumption**: if a performer did not repeat, the tempo halves. The once-through value is the "range" low end in spirit: courantes once through come to about 75-90, which equals the editorial 84, so the repeats question decides whether the game is "2x too slow" or "right". I judged repeats likely: a 3/2 courante at 75-90 quarters (half note about 40) would be far too slow, while 150-180 (half note 75-90) is usual for harpsichordists.
- Goldberg: the game stores 32 bars once through. Hewitt = all repeats (assumed from her known practice and 82-minute total), Gould 1955 = none (known). Prego, Gould 1981 and Daehler took some repeats I cannot read from totals, so for each variation I picked the assumption (once or doubled) whose tempo lies nearest the geometric mean of Hewitt and Gould 1955. This is circular-ish; treat their rows as "inferred" (marked in the note column).
- Not done: the Goldberg Aria, variations 25 and 30, Bourrees/Passepieds/Menuets, the other concertos' fast movements (1059, 1061-1065), and the slow movements. Only 2-3 recordings exist for the double concertos 1043 and 1060.

## Concertos (no repeats)
| id | meter, bars | game tempo | editorial median | measured median (derived) | range (derived) | n | measured / game |
|---|---|---|---|---|---|---|---|
| bwv1052-1 | 4/4, 190 | 82 | 100 | 96 | 93-111 | 5 | 1.18 |
| bwv1052-3 | 3/4, 286 | 82 | 126 | 111 | 104-123 | 5 | 1.36 |
| bwv1053-1 | 4/4, 176 | 82 | 100 | 86 | 81-97 | 4 | 1.05 |
| bwv1053-3 | 3/8, 395 | 73 | 108 | 91 | 88-101 | 4 | 1.25 |
| bwv1054-1 | 4/4, 174 | 82 | 104 | 94 | 90-97 | 4 | 1.14 |
| bwv1054-3 | 3/8, 160 | 55 | 120 | 83 | 80-86 | 4 | 1.51 |
| bwv1055-1 | 4/4, 105 | 82 | 104 | 102 | 99-109 | 4 | 1.24 |
| bwv1055-3 | 3/8, 201 | 60 | 99 | 70 | 69-76 | 4 | 1.17 |
| bwv1056-1 | 4/8, 116 | 55 | 92 | 71 | 65-80 | 4 | 1.28 |
| bwv1056-3 | 3/8, 224 | 82 | 132 | 99 | 87-109 | 4 | 1.21 |
| bwv1057-1 | 3/8, 427 | 82 | 112 | 87 | 86-90 | 3 | 1.06 |
| bwv1057-3 | 2/2, 244 | 94 | 160 | 203 | 188-203 | 3 | 2.16 |
| bwv1058-1 | 2/4, 172 | 82 | 96 | 93 | 87-94 | 3 | 1.14 |
| bwv1058-3 | 3/8, 421 | 82 | 144 | 165 | 163-175 | 3 | 2.02 |
| bwv1043-1 | 4/4, 88 | 83 | 96 | 94 | 90-98 | 2 | 1.13 |
| bwv1043-3 | 3/4, 155 | 90 | 120 | 97 | 93-101 | 2 | 1.08 |
| bwv1060-3 | 2/4, 179 | 66 | 112 | 103 | 97-110 | 2 | 1.56 |

## Italian Concerto (BWV 971; 2nd movement left out: the game's 49 bars at 145 quarters play in 4:45-5:10, a tempo of about 29 quarters a minute, which looks like a bar-count gap in the score data, not a tempo)
| id | meter, bars | game tempo | editorial median | measured median (derived) | range (derived) | n | measured / game |
|---|---|---|---|---|---|---|---|
| bwv971-1 | 2/4, 192 | 84 | 112 | 102 | 94-107 | 5 | 1.22 |
| bwv971-3 | 2/2, 210 | 165 | 176 | 232 | 229-278 | 5 | 1.41 |

## Goldberg variations (once through = 32 bars, or 16 for the 12/8 canon)
| id | meter, bars | game tempo | editorial median | measured median (derived) | range (derived) | n | measured / game |
|---|---|---|---|---|---|---|---|
| bwv988-05 | 3/4, 32 | 90 | 120 | 125 | 100-156 | 5 | 1.39 |
| bwv988-08 | 3/4, 32 | 83 | 100 | 109 | 85-131 | 5 | 1.31 |
| bwv988-13 | 3/4, 32 | 41 | 54 | 36 | 30-44 | 5 | 0.89 |
| bwv988-14 | 3/4, 32 | 78 | 104 | 88 | 78-99 | 5 | 1.13 |
| bwv988-17 | 3/4, 32 | 83 | 100 | 89 | 70-109 | 5 | 1.07 |
| bwv988-20 | 3/4, 32 | 72 | 96 | 115 | 84-142 | 5 | 1.60 |
| bwv988-23 | 3/4, 32 | 83 | 96 | 87 | 71-107 | 5 | 1.04 |
| bwv988-26 | 3/4, 32 | 69 | 92 | 111 | 82-128 | 5 | 1.61 |
| bwv988-28 | 3/4, 32 | 63 | 84 | 81 | 66-91 | 5 | 1.29 |
| bwv988-29 | 3/4, 32 | 69 | 92 | 84 | 76-96 | 5 | 1.22 |
| bwv988-03 | 12/8, 16 | 66 | 66 | 107 | 73-132 | 5 | 1.62 |

## English Suites, courantes and gigues (repeats assumed taken; halve the measured figure if not)
| id | meter, bars | game tempo | editorial median | measured median (derived) | range (derived) | n | measured / game |
|---|---|---|---|---|---|---|---|
| bwv806-3 | 6/4, 21 | 63 | 84 | 161 | 126-164 | 3 | 2.55 |
| bwv807-3 | 3/2, 25 | 66 | 84 | 158 | 139-177 | 2 | 2.39 |
| bwv808-3 | 3/2, 33 | 66 | 84 | 183 | 137-189 | 3 | 2.78 |
| bwv809-3 | 3/2, 21 | 63 | 84 | 149 | 128-164 | 3 | 2.37 |
| bwv810-3 | 3/2, 29 | 63 | 84 | 152 | 135-170 | 2 | 2.42 |
| bwv811-3 | 3/2, 33 | 63 | 84 | 172 | 140-186 | 3 | 2.74 |
| bwv806-10 | 6/8, 41 | 90 | 120 | 100 | 76-105 | 3 | 1.12 |
| bwv807-7 | 6/8, 149 | 120 | 120 | 244 | 225-263 | 2 | 2.03 |
| bwv808-7 | 12/8, 45 | 120 | 120 | 192 | 168-197 | 3 | 1.60 |
| bwv809-7 | 12/8, 53 | 120 | 120 | 177 | 166-188 | 2 | 1.47 |
| bwv810-7 | 3/8, 96 | 83 | 96 | 85 | 83-87 | 2 | 1.02 |
| bwv811-8 | 12/16, 56 | 90 | 120 | 93 | 90-108 | 3 | 1.03 |

## Biggest disagreements (measured median against the game's `normal`)
1. BWV 1057/3 (2/2 Presto, 2.16x) and 1058/3 (3/8, 2.02x): recordings sit at 203 and 165; the editorial medians (160, 144) are low as well, so the game's 94 and 82 are about half of real life. Italian Concerto III Presto: 232 measured against 165 game and 176 editorial (1.4x).
2. BWV 1054/3 (1.51x, recordings 83 against editorial 120), 1056/1 (1.28x), 1060/3 (1.56x), 1052/3 (1.36x): the load cap pins these. Against the **editorial median** the 3/8 finales run the other way: 1054/3 (83 vs 120), 1055/3 (70 vs 99), 1053/3 (91 vs 108), 1056/1 (71 vs 92) are 15-30% below the editorial figure, so the editorial table is too fast for these and the cap is not the whole story.
3. First movements 1052-1058/1, 1043/1: measured 86-102 against game 82-83: within 5-20%; the "1052/1 etc. 15-20% under" flag is mild; 1053/1 and 1057/1 are fine.
4. Goldberg 20, 26, 3 (1.6x) and 5, 8, 28 (1.3-1.4x): the fast variations again run well over the game's value; 13 (Largo) is about 0.9x (game 41, measured 36, editorial 54), so the game is at the recordings there; 14, 17, 23, 29 within 25%. Range is wide (100-156 for var 5) because of the inferred repeats.
5. Courantes 2.4-2.8x and gigues 807-7 (2.0x), 808-7 (1.6x), 809-7 (1.5x): repeat-dependent (see method). Gigues 806-10, 810-7 and 811-8 agree with the game within 12%. 807-7 has 149 game bars, which may already include repeats; if so it is about 1.0x.

## Reading the numbers
- n is 2-5 and the sets mix pianos, harpsichords and period bands; ranges are from the recordings themselves. Gould's 1955 and 1952-55 times are the fastest in most rows and set the high end.
- No change is proposed here; the table is for the owner/coordinator to decide which `normal` or editorial values to revisit.
