# Tempo doubts: repeats and beat units (read-only, from the game's own data)

Sources: data/touch/more-bach.json (bars, meter, length), data/tempi/more-bach.json (normal, unit, busiest), docs/decisions D1078-D1083, the CSV. Quarter = the game's quarter notes a minute. No print or web check.

## A. Does the game play repeats?
- No. D1078(4): "No repeats in play for now". D1081-D1082: an optional REPEAT button, developer-only, flag off (`MECH.repeat`), demo section is WTC I/2 only; the second pass is never graded (D1079). The suite scores are imported "once through" (D1540; SOURCE.md "once through (print bars)").
- I tested every flagged movement for written-out repeats (does bar i equal bar i+k, notes and times?): none of the courantes or gigues repeat inside the game score (match 0%) EXCEPT bwv807-7 (match 96-100% at offset 74: bars 1-74 = bars 75-148). Its 148 bars are the 74-bar gigue written out twice, so the report's "x2 for repeats" counted the repeat twice.
- Which assumption is right for recordings? Undoubled, the courante and gigue figures are absurd (806-10 would be 50 quarters/min = 3.6 s a bar for a 6/8 gigue; 806-3 a 6/4 bar of 4.3 s). Doubled they land at normal dance speeds. So recordings do take repeats and the report's x2 stands, except 807-7.

## B. Table (repeat-dependent and all ratio >= 1.4). "Corr." = corrected ratio measured/game
| piece | bars | meter | game (q/min; unit) | measured | corr. | verdict |
|---|---|---|---|---|---|---|
| 806-3 courante | 21 | 6/4 | 63 (dotted half 21) | 161 (repeats) | 2.55 | game too slow (5.7 s a bar) |
| 807-3 courante | 25 | 3/2 | 66 (half 33) | 158 | 2.39 | game too slow |
| 808-3 courante | 33 | 3/2 | 66 | 183 | 2.78 | game too slow |
| 809-3 courante | 21 | 3/2 | 63 | 149 | 2.37 | game too slow |
| 810-3 courante | 29 | 3/2 | 63 | 152 | 2.42 | game too slow |
| 811-3 courante | 33 | 3/2 | 63 | 172 | 2.74 | game too slow |
| 807-7 gigue | 149 (74 x2 written) | 6/8 | 120 (dotted q 80) | 244 -> 122 | 1.02 | measuring error (repeat counted twice): fine |
| 808-7 gigue | 45 | 12/8 | 120 (dotted q 80) | 192 | 1.60 | game too slow |
| 809-7 gigue | 53 | 12/8 | 120 | 177 | 1.47 | game too slow |
| 806-10, 810-7, 811-8 gigues | 41/96/56 | 6/8, 3/8, 12/16 | 90/83/90 | 100/85/93 | 1.0-1.1 | fine |
| 1057-3 Presto | 244 | 2/2 | 94 (half 47) | 203 (half 101) | 2.16 | game too slow (load cap) |
| 1058-3 | 421 | 3/8 | 82 (dotted q 55) | 166 (dotted q 111) | 2.02 | game too slow (load cap) |
| 1054-3 | 160 | 3/8 | 55 | 83 | 1.51 | game too slow (cap); editorial 120 is too fast |
| 1060-3 | 179 | 2/4 | 66 | 103 (n=2) | 1.56 | game too slow (cap), thin data |
| 971-3 Presto | 210 | 2/2 | 165 (half 83) | 232 (half 116) | 1.41 | game slightly slow |
| 988-20 | 32 | 3/4 | 72 | 115 -> ~107 | 1.49 | game too slow (cap 7.2) |
| 988-26 | 32 | 3/4 | 69 | 111 -> ~103 | 1.49 | game too slow (cap 6.9) |
| 988-03 canon | 16 | 12/8 | 66 (dotted q 44) | 107 | 1.62 -> ~1.4 | doubtful: see below |

Goldberg 20/26/3: the table mixed assumed repeats. Using only the sure ones (Gould 1955 none; Hewitt all; Gould 1981; Prego), the medians drop to ~107 and ~103. For 988-03: Hewitt (all repeats) 83, Prego 73, Gould 1955 (none) 107; Gould 1981 and Daehler "inferred" 128-132 are unreliable, so 1.1-1.6, call it ~1.4.

## Unit check (no mix-up found)
Every bar length checks: 2/2 = 4 q, 3/8 = 1.5 q, 12/8 = 6 q, 2/4 = 2 q, and length/(bars x q per bar) matches in all rows. The `unit`/`unitBpm` fields agree with `normal` (half = normal/2, dotted q = normal/1.5, eighth = normal x 2). The 2x gaps are real. Cause: `busiest` is exactly 5.5 notes/s (the load cap) for 1057-3, 1058-3, 1054-3, 1060-3, 971-3, and 82 is the default shared by many concertos; the cap pins them, not a unit slip.
Probable unit slip, in the editorial dance table, not in the measuring: courante "84" is applied as quarters in 3/2 and 6/4. Measured 3/2 courantes are 149-183 q = half note 75-92, so 84 reads like the half-note pulse; the game then plays at 63-66 q.

## Conclusions
1. The game never plays repeats (D1078); score data is once through. Recordings do repeat (undoubled figures would be absurd), so the report's x2 for courantes and gigues stands, with one error.
2. bwv807-7 is the exception: its 149 bars are the gigue written out twice, so corrected it is ~122 against 120: fine, not 2.0x.
3. All 6 courantes (2.4-2.8x) and gigues 808-7 (1.6x), 809-7 (1.5x) are truly too slow in the game, and the editorial courante figure 84 looks like a half-note pulse read as quarters.
4. No beat-unit error in the 2x concerto finales: 1057-3 and 1058-3 are real (2.1x, 2.0x), held down by the 5.5 notes/s load cap; 1054-3 and 1060-3 about 1.5x; Italian Presto 1.4x.
5. Goldberg 20/26 are ~1.5x (not 1.6) and 988-03 is uncertain (~1.4x); fix those figures by hand, not from the inferred-repeat rows.
