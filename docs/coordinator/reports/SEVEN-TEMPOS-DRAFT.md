# Seven tempos: draft rule and table (read-only, 6 Dec)
Scripts: tools/seven-tempos.cjs and seven-report.cjs (scratchpad/tools). Data: data/tempi/*.json (each piece's `busiest` = the busiest line's notes a second at today's DEFAULT, so density at any tempo = busiest x tempo / normal; no score data needed). Tempi are quarter notes a minute. Full CSV: SEVEN-TEMPOS-DRAFT.csv.

## 1. The rule
- DEFAULT = the recordings' median (`median` in the tempo files), not the low percentile. The 5.5 notes/s cap stops shaping the default; it becomes a flag.
- The other six steps are multiples of DEFAULT: slowest 0.50, very slow 0.65, slow 0.80, DEFAULT 1.00, fast 1.20, very fast 1.45, wild 1.75 (rounded to whole quarter notes a minute). One rule for all pieces, chorales included.
- Fugues and preludes: median is only about 7-10% over today's default on average (today/median averages 0.93 for fugues, 0.90 for preludes), so DEFAULT barely moves; the big moves are concertos, Goldbergs, trio sonatas and fast preludes (up to 2.2x: BWV 1054/3, 1063/1, 1058/3).
- Old "easy" tempo (today's DEFAULT, the low percentile) lands on the new DEFAULT for 809 of 951 pieces, on SLOW (0.8) for 115 (the pieces where today's cap pulled the tempo well under the median), on VERY SLOW/SLOWEST for 13. Today's FAST (1.3-1.4x today's default) is about the new "very fast" for pieces where default is at the median, the new "fast" (1.2) is milder than today's FAST.
- Not capped, flagged. Flags: D>5.5 = the busiest line over 5.5 notes/s at DEFAULT (today's default cap); F>7.5 = over 7.5 at "fast" (today's FAST cap); W>10 = over 10 notes/s at "wild"; slow-only = one of the 8 preludes offered at the slow tempo only (D980): rule applied to their old slow value instead of the median, otherwise the right hand would run 2x too fast. "thin-data" (editorial tempo, no recordings: all 854 MORE BACH/chorale records; Art of Fugue etc.) is not counted as a flag.
- Wild is meant to be beyond comfortable: W>10 is expected for busy pieces and is a choice for the owner, not a bug. Note 7.5 notes/s is today's ceiling for a challenge step.
- Alternative (B): keep today's DEFAULT as the middle (the known easy tempo) and stretch only upwards: 0.50 0.65 0.80 1.00, then 1.25 / 1.55 / 1.90 of today's default. Zero surprise for players; but the middle stays 7-45% under what players hear on recordings, and "fast" would still sit near today's FAST. Middle road: DEFAULT = the lower of median and the tempo where the busiest line hits 6.5 notes/s (flags drop to 110 pieces at the cost of a few slower concertos).
- Slow-only preludes need an owner decision: with a median default they would be unplayable; their DEFAULT here = old slow value.
- Seven choices are stored per piece (readSteps keys "slow|default|fast" must migrate); steps opening on fast today (I/24 F, II/22 F, 10 Art of Fugue, Inv 10, Sinf 6) get the median default here, so their old opening tempo falls near "fast".

## Flag counts
| group | n | D>5.5 | F>7.5 | W>10 | any flag |
|---|---|---|---|---|---|
| WTC fugues (48+C14) | 49 | 12 | 2 | 8 | 12 |
| WTC preludes | 48 | 11 | 7 | 11 | 19 (8 slow-only) |
| MORE BACH | 484 | 164 | 116 | 134 | 164 |
| Chorales | 370 | 0 | 0 | 0 | 0 |
| Total | 951 | | | | 195 |

Pieces over 6.5 notes/s at DEFAULT (a harder line): fugues 1, preludes 5, MORE BACH 104.

## 2a. Fugues (48 WTC + Contrapunctus XIV)
| piece | today slow/def/fast | median | proposed: slowest · v.slow · slow · DEFAULT · fast · v.fast · wild | notes/s def / wild | old easy = | flags |
|---|---|---|---|---|---|---|
| F I/1 | 37/49/69 | 51 | 26 · 33 · 41 · 51 · 61 · 74 · 89 | 3.4 / 6 | default |  |
| F I/2 | 53/70/98 | 74 | 37 · 48 · 59 · 74 · 89 · 107 · 130 | 5 / 8.7 | default |  |
| F I/3 | 62/83/113 | 93 | 47 · 60 · 74 · 93 · 112 · 135 · 163 | 6.2 / 10.8 | default | D>5.5 W>10 |
| F I/4 | 76/101/141 | 110 | 55 · 72 · 88 · 110 · 132 · 160 · 193 | 3.7 / 6.5 | default |  |
| F I/5 | 41/54/76 | 55 | 28 · 36 · 44 · 55 · 66 · 80 · 96 | 4.2 / 7.3 | default |  |
| F I/6 | 43/57/80 | 60 | 30 · 39 · 48 · 60 · 72 · 87 · 105 | 4 / 7 | default |  |
| F I/7 | 59/79/111 | 84 | 42 · 55 · 67 · 84 · 101 · 122 · 147 | 5.6 / 9.9 | default | D>5.5 |
| F I/8 | 44/59/83 | 64 | 32 · 42 · 51 · 64 · 77 · 93 · 112 | 2.2 / 3.8 | default |  |
| F I/9 | 62/83/113 | 94 | 47 · 61 · 75 · 94 · 113 · 136 · 165 | 6.2 / 10.9 | slow | D>5.5 W>10 |
| F I/10 | 62/83/113 | 98 | 49 · 64 · 78 · 98 · 118 · 142 · 172 | 6.5 / 11.4 | slow | D>5.5 F>7.5 W>10 |
| F I/11 | 57/76/106 | 80 | 40 · 52 · 64 · 80 · 96 · 116 · 140 | 5.4 / 9.4 | default |  |
| F I/12 | 38/50/70 | 53 | 27 · 34 · 42 · 53 · 64 · 77 · 93 | 2.7 / 4.7 | default |  |
| F I/13 | 48/64/90 | 67 | 34 · 44 · 54 · 67 · 80 · 97 · 117 | 4.5 / 7.9 | default |  |
| F I/14 | 49/65/91 | 71 | 36 · 46 · 57 · 71 · 85 · 103 · 124 | 2.4 / 4.2 | default |  |
| F I/15 | 62/83/113 | 91 | 46 · 59 · 73 · 91 · 109 · 132 · 159 | 6 / 10.5 | default | D>5.5 W>10 |
| F I/16 | 44/58/81 | 61 | 31 · 40 · 49 · 61 · 73 · 88 · 107 | 3 / 5.3 | default |  |
| F I/17 | 41/54/76 | 59 | 30 · 38 · 47 · 59 · 71 · 86 · 103 | 3.9 / 6.9 | default |  |
| F I/18 | 44/58/81 | 62 | 31 · 40 · 50 · 62 · 74 · 90 · 109 | 2.6 / 4.5 | default |  |
| F I/19 | 62/83/113 | 105 | 53 · 68 · 84 · 105 · 126 · 152 · 184 | 7 / 12.2 | slow | D>5.5 F>7.5 W>10 |
| F I/20 | 53/70/98 | 75 | 38 · 49 · 60 · 75 · 90 · 109 · 131 | 4.4 / 7.7 | default |  |
| F I/21 | 59/79/111 | 82 | 41 · 53 · 66 · 82 · 98 · 119 · 144 | 5.5 / 9.7 | default |  |
| F I/22 | 65/86/120 | 94 | 47 · 61 · 75 · 94 · 113 · 136 · 165 | 1.5 / 2.7 | default |  |
| F I/23 | 43/57/80 | 60 | 30 · 39 · 48 · 60 · 72 · 87 · 105 | 4 / 7 | default |  |
| F I/24 | 32/43/60 | 45 | 23 · 29 · 36 · 45 · 54 · 65 · 79 | 3 / 5.3 | very fast |  |
| F II/1 | 62/83/113 | 94 | 47 · 61 · 75 · 94 · 113 · 136 · 165 | 6.2 / 10.9 | slow | D>5.5 W>10 |
| F II/2 | 35/46/64 | 48 | 24 · 31 · 38 · 48 · 58 · 70 · 84 | 2.4 / 4.2 | default |  |
| F II/3 | 51/68/95 | 71 | 36 · 46 · 57 · 71 · 85 · 103 · 124 | 5.3 / 9.3 | default |  |
| F II/4 | 62/83/113 | 92 | 46 · 60 · 74 · 92 · 110 · 133 · 161 | 6.1 / 10.7 | default | D>5.5 W>10 |
| F II/5 | 47/63/88 | 70 | 35 · 46 · 56 · 70 · 84 · 102 · 123 | 2.3 / 4.1 | default |  |
| F II/6 | 40/53/74 | 55 | 28 · 36 · 44 · 55 · 66 · 80 · 96 | 4.6 / 8 | default |  |
| F II/7 | 93/124/174 | 140 | 70 · 91 · 112 · 140 · 168 · 203 · 245 | 3.5 / 6.1 | slow |  |
| F II/8 | 32/42/59 | 45 | 23 · 29 · 36 · 45 · 54 · 65 · 79 | 2.3 / 4 | default |  |
| F II/9 | 75/100/140 | 107 | 54 · 70 · 86 · 107 · 128 · 155 · 187 | 1.8 / 3.2 | default |  |
| F II/10 | 83/110/150 | 118 | 59 · 77 · 94 · 118 · 142 · 171 · 207 | 5.9 / 10.4 | default | D>5.5 W>10 |
| F II/11 | 61/81/112 | 84 | 42 · 55 · 67 · 84 · 101 · 122 · 147 | 5.6 / 9.8 | default | D>5.5 |
| F II/12 | 59/79/111 | 84 | 42 · 55 · 67 · 84 · 101 · 122 · 147 | 5.6 / 9.9 | default | D>5.5 |
| F II/13 | 93/124/174 | 132 | 66 · 86 · 106 · 132 · 158 · 191 · 231 | 4.4 / 7.6 | default |  |
| F II/14 | 44/58/81 | 66 | 33 · 43 · 53 · 66 · 79 · 96 · 116 | 4.4 / 7.8 | slow |  |
| F II/15 | 57/76/106 | 80 | 40 · 52 · 64 · 80 · 96 · 116 · 140 | 5.4 / 9.4 | default |  |
| F II/16 | 57/76/106 | 82 | 41 · 53 · 66 · 82 · 98 · 119 · 144 | 5.5 / 9.7 | default |  |
| F II/17 | 48/64/90 | 68 | 34 · 44 · 54 · 68 · 82 · 99 · 119 | 4.6 / 8 | default |  |
| F II/18 | 62/83/116 | 92 | 46 · 60 · 74 · 92 · 110 · 133 · 161 | 3.1 / 5.4 | default |  |
| F II/19 | 56/75/105 | 78 | 39 · 51 · 62 · 78 · 94 · 113 · 137 | 5.2 / 9.1 | default |  |
| F II/20 | 44/58/81 | 61 | 31 · 40 · 49 · 61 · 73 · 88 · 107 | 5.6 / 9.8 | default | D>5.5 |
| F II/21 | 79/105/147 | 114 | 57 · 74 · 91 · 114 · 137 · 165 · 200 | 3.8 / 6.7 | default |  |
| F II/22 | 88/117/164 | 131 | 66 · 85 · 105 · 131 · 157 · 190 · 229 | 3.2 / 5.7 | fast |  |
| F II/23 | 78/104/146 | 109 | 55 · 71 · 87 · 109 · 131 · 158 · 191 | 3.7 / 6.4 | default |  |
| F II/24 | 58/77/108 | 79 | 40 · 51 · 63 · 79 · 95 · 115 · 138 | 5.2 / 9.1 | default |  |
| bwv1080-14 | 68/90/126 | 97 | 49 · 63 · 78 · 97 · 116 · 141 · 170 | 3.2 / 5.7 | default |  |

## 2b. Preludes
| piece | today slow/def/fast | median | proposed: slowest · v.slow · slow · DEFAULT · fast · v.fast · wild | notes/s def / wild | old easy = | flags |
|---|---|---|---|---|---|---|
| P I/1 | -/61/- | 64 | 32 · 42 · 51 · 64 · 77 · 93 · 112 | 3.3 / 5.7 | default |  |
| P I/2 | -/83/- | 96 | 48 · 62 · 77 · 96 · 115 · 139 · 168 | 6.4 / 11.1 | slow | D>5.5 F>7.5 W>10 |
| P I/3 | -/91/- | 117 | 59 · 76 · 94 · 117 · 140 · 170 · 205 | 7.8 / 13.7 | slow | D>5.5 F>7.5 W>10 |
| P I/4 | -/78/- | 85 | 43 · 55 · 68 · 85 · 102 · 123 · 149 | 2.8 / 5 | default |  |
| P I/5 | -/46/- | 108 | 23 · 30 · 37 · 46 · 55 · 67 · 81 | 3 / 5.4 | default | slow-only |
| P I/6 | -/55/- | 66 | 33 · 43 · 53 · 66 · 79 · 96 · 116 | 6.6 / 11.6 | slow | D>5.5 F>7.5 W>10 |
| P I/7 | -/68/- | 73 | 37 · 47 · 58 · 73 · 88 · 106 · 128 | 4.8 / 8.5 | default |  |
| P I/8 | -/60/- | 66 | 33 · 43 · 53 · 66 · 79 · 96 · 116 | 2.8 / 4.8 | default |  |
| P I/9 | -/96/- | 99 | 50 · 64 · 79 · 99 · 119 · 144 · 173 | 3.3 / 5.8 | default |  |
| P I/10 | -/66/- | 70 | 35 · 46 · 56 · 70 · 84 · 102 · 123 | 4.7 / 8.2 | default |  |
| P I/11 | -/83/- | 102 | 51 · 66 · 82 · 102 · 122 · 148 · 179 | 6.8 / 11.9 | slow | D>5.5 F>7.5 W>10 |
| P I/12 | -/39/- | 41 | 21 · 27 · 33 · 41 · 49 · 59 · 72 | 2.7 / 4.8 | default |  |
| P I/13 | -/56/- | 57 | 29 · 37 · 46 · 57 · 68 · 83 · 100 | 3.8 / 6.6 | default |  |
| P I/14 | -/81/- | 86 | 43 · 56 · 69 · 86 · 103 · 125 · 151 | 5.7 / 10.1 | default | D>5.5 W>10 |
| P I/15 | -/55/- | 83 | 42 · 54 · 66 · 83 · 100 · 120 · 145 | 8.3 / 14.5 | very slow | D>5.5 F>7.5 W>10 |
| P I/16 | -/35/- | 36 | 18 · 23 · 29 · 36 · 43 · 52 · 63 | 3.6 / 6.3 | default |  |
| P I/17 | -/83/- | 96 | 48 · 62 · 77 · 96 · 115 · 139 · 168 | 6.4 / 11.1 | slow | D>5.5 F>7.5 W>10 |
| P I/18 | -/54/- | 56 | 28 · 36 · 45 · 56 · 67 · 81 · 98 | 3.7 / 6.5 | default |  |
| P I/19 | -/68/- | 71 | 36 · 46 · 57 · 71 · 85 · 103 · 124 | 4.7 / 8.2 | default |  |
| P I/20 | -/83/- | 108 | 54 · 70 · 86 · 108 · 130 · 157 · 189 | 7.2 / 12.5 | slow | D>5.5 F>7.5 W>10 |
| P I/21 | -/30/- | 61 | 15 · 20 · 24 · 30 · 36 · 44 · 53 | 4 / 7.1 | default | slow-only |
| P I/22 | -/32/- | 34 | 17 · 22 · 27 · 34 · 41 · 49 · 60 | 1.7 / 3 | default |  |
| P I/23 | -/63/- | 66 | 33 · 43 · 53 · 66 · 79 · 96 · 116 | 4.4 / 7.7 | default |  |
| P I/24 | -/64/- | 73 | 37 · 47 · 58 · 73 · 88 · 106 · 128 | 2.4 / 4.2 | slow |  |
| P II/1 | -/49/- | 53 | 27 · 34 · 42 · 53 · 64 · 77 · 93 | 3.6 / 6.3 | default |  |
| P II/2 | -/79/- | 86 | 43 · 56 · 69 · 86 · 103 · 125 · 151 | 5.8 / 10.1 | default | D>5.5 W>10 |
| P II/3 | -/66/- | 72 | 36 · 47 · 58 · 72 · 86 · 104 · 126 | 4.3 / 7.4 | default |  |
| P II/4 | -/64/- | 66 | 33 · 43 · 53 · 66 · 79 · 96 · 116 | 3.3 / 5.8 | default |  |
| P II/5 | -/36/- | 78 | 18 · 23 · 29 · 36 · 43 · 52 · 63 | 3 / 5.3 | default | slow-only |
| P II/6 | -/46/- | 113 | 23 · 30 · 37 · 46 · 55 · 67 · 81 | 3 / 5.4 | default | slow-only |
| P II/7 | -/112/- | 121 | 61 · 79 · 97 · 121 · 145 · 175 · 212 | 4 / 7 | default |  |
| P II/8 | -/40/- | 71 | 20 · 26 · 32 · 40 · 48 · 58 · 70 | 3 / 5.3 | default | slow-only |
| P II/9 | -/57/- | 62 | 31 · 40 · 50 · 62 · 74 · 90 · 109 | 4.1 / 7.3 | default |  |
| P II/10 | -/46/- | 88 | 23 · 30 · 37 · 46 · 55 · 67 · 81 | 3.1 / 5.4 | default | slow-only |
| P II/11 | -/122/- | 128 | 64 · 83 · 102 · 128 · 154 · 186 · 224 | 4.3 / 7.5 | default |  |
| P II/12 | -/55/- | 58 | 29 · 38 · 46 · 58 · 70 · 84 · 102 | 3.9 / 6.9 | default |  |
| P II/13 | -/63/- | 68 | 34 · 44 · 54 · 68 · 82 · 99 · 119 | 4.5 / 7.9 | default |  |
| P II/14 | -/40/- | 41 | 21 · 27 · 33 · 41 · 49 · 59 · 72 | 3.8 / 6.7 | default |  |
| P II/15 | -/46/- | 115 | 23 · 30 · 37 · 46 · 55 · 67 · 81 | 3 / 5.4 | default | slow-only |
| P II/16 | -/30/- | 32 | 16 · 21 · 26 · 32 · 38 · 46 · 56 | 2.5 / 4.3 | default |  |
| P II/17 | -/56/- | 58 | 29 · 38 · 46 · 58 · 70 · 84 · 102 | 4.3 / 7.6 | default |  |
| P II/18 | -/82/- | 91 | 46 · 59 · 73 · 91 · 109 · 132 · 159 | 6.1 / 10.7 | default | D>5.5 W>10 |
| P II/19 | -/98/- | 102 | 51 · 66 · 82 · 102 · 122 · 148 · 179 | 3.4 / 6 | default |  |
| P II/20 | -/48/- | 51 | 26 · 33 · 41 · 51 · 61 · 74 · 89 | 3.8 / 6.7 | default |  |
| P II/21 | -/61/- | 65 | 33 · 42 · 52 · 65 · 78 · 94 · 114 | 4.4 / 7.7 | default |  |
| P II/22 | -/108/- | 116 | 58 · 75 · 93 · 116 · 139 · 168 · 203 | 3.9 / 6.8 | default |  |
| P II/23 | -/83/- | 91 | 46 · 59 · 73 · 91 · 109 · 132 · 159 | 6 / 10.5 | default | D>5.5 W>10 |
| P II/24 | -/60/- | 113 | 30 · 39 · 48 · 60 · 72 · 87 · 105 | 3 / 5.3 | default | slow-only |

## 3. MORE BACH (484) and chorales (370)
Chorales: today 48/60/76; proposed (median 60 each) 30 · 39 · 48 · 60 · 72 · 87 · 105 at a busiest line of at most 4.4 notes/s even at wild: no flags. Check by ear that 105 (wild) is a chorale pace anyone wants.
MORE BACH: median equals today's default for most pieces (editorial); about 114 pieces have a median over 10% above today's default (the concertos, Goldbergs, trio sonatas of the earlier audit).

10 busiest at wild (notes/s):
| piece | today slow/def/fast | median | proposed: slowest · v.slow · slow · DEFAULT · fast · v.fast · wild | notes/s def / wild | old easy = | flags |
|---|---|---|---|---|---|---|
| bwv811-8 | 68/90/117 | 120 | 60 · 78 · 96 · 120 · 144 · 174 · 210 | 16 / 28 | slow | D>5.5 F>7.5 W>10 |
| bwv528-3 | 74/99/129 | 132 | 66 · 86 · 106 · 132 · 158 · 191 · 231 | 13.2 / 23.1 | slow | D>5.5 F>7.5 W>10 |
| bwv809-5 | 68/90/117 | 120 | 60 · 78 · 96 · 120 · 144 · 174 · 210 | 13.1 / 22.9 | slow | D>5.5 F>7.5 W>10 |
| bwv815-5 | 68/90/117 | 120 | 60 · 78 · 96 · 120 · 144 · 174 · 210 | 13.1 / 22.9 | slow | D>5.5 F>7.5 W>10 |
| bwv806-10 | 68/90/117 | 120 | 60 · 78 · 96 · 120 · 144 · 174 · 210 | 12 / 21 | slow | D>5.5 F>7.5 W>10 |
| bwv1054-3 | 41/55/75 | 120 | 60 · 78 · 96 · 120 · 144 · 174 · 210 | 12 / 21 | slowest | D>5.5 F>7.5 W>10 |
| bwv988-14 | 59/78/101 | 104 | 52 · 68 · 83 · 104 · 125 · 151 · 182 | 10.4 / 18.2 | slow | D>5.5 F>7.5 W>10 |
| bwv809-6 | 68/90/117 | 120 | 60 · 78 · 96 · 120 · 144 · 174 · 210 | 10 / 17.5 | slow | D>5.5 F>7.5 W>10 |
| bwv988-28 | 47/63/82 | 84 | 42 · 55 · 67 · 84 · 101 · 122 · 147 | 9.9 / 17.3 | slow | D>5.5 F>7.5 W>10 |
| bwv1063-1 | 45/60/82 | 108 | 54 · 70 · 86 · 108 · 130 · 157 · 189 | 9.9 / 17.3 | slowest | D>5.5 F>7.5 W>10 |

10 biggest rises of DEFAULT over today's default:
| piece | today slow/def/fast | median | proposed: slowest · v.slow · slow · DEFAULT · fast · v.fast · wild | notes/s def / wild | old easy = | flags |
|---|---|---|---|---|---|---|
| bwv1054-3 | 41/55/75 | 120 | 60 · 78 · 96 · 120 · 144 · 174 · 210 | 12 / 21 | slowest | D>5.5 F>7.5 W>10 |
| bwv1063-1 | 45/60/82 | 108 | 54 · 70 · 86 · 108 · 130 · 157 · 189 | 9.9 / 17.3 | slowest | D>5.5 F>7.5 W>10 |
| bwv1058-3 | 62/82/112 | 144 | 72 · 94 · 115 · 144 · 173 · 209 · 252 | 9.7 / 16.9 | slowest | D>5.5 F>7.5 W>10 |
| bwv1057-3 | 71/94/128 | 160 | 80 · 104 · 128 · 160 · 192 · 232 · 280 | 9.4 / 16.4 | very slow | D>5.5 F>7.5 W>10 |
| bwv1060-3 | 50/66/90 | 112 | 56 · 73 · 90 · 112 · 134 · 162 · 196 | 9.3 / 16.3 | very slow | D>5.5 F>7.5 W>10 |
| bwv1056-1 | 41/55/75 | 92 | 46 · 60 · 74 · 92 · 110 · 133 · 161 | 9.2 / 16.1 | very slow | D>5.5 F>7.5 W>10 |
| bwv1055-3 | 45/60/82 | 99 | 50 · 64 · 79 · 99 · 119 · 144 · 173 | 9.1 / 15.9 | very slow | D>5.5 F>7.5 W>10 |
| bwv1056-3 | 62/82/112 | 132 | 66 · 86 · 106 · 132 · 158 · 191 · 231 | 8.9 / 15.5 | very slow | D>5.5 F>7.5 W>10 |
| bwv1059-3 | 62/82/112 | 132 | 66 · 86 · 106 · 132 · 158 · 191 · 231 | 8.9 / 15.5 | very slow | D>5.5 F>7.5 W>10 |
| bwv1052-3 | 62/82/112 | 126 | 63 · 82 · 101 · 126 · 151 · 183 · 221 | 8.5 / 14.8 | very slow | D>5.5 F>7.5 W>10 |

Chorale extremes: none (all same ratio); busiest chorale line 4.4 notes/s at wild.

## 4. Open decisions for the owner
1. Median default (A) or keep today's default (B)? 2. Is wild allowed past 10 notes/s (153 pieces)? 3. Slow-only preludes: default stays at their old slow value. 4. Add a 6.5 notes/s ceiling on DEFAULT?
