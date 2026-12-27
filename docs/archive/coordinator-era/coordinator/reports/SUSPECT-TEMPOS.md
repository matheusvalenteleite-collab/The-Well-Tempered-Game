# Suspect default tempos (read-only audit, dev checkout of 6 Dec)

Tempos are quarter notes a minute (D181). "Typical" below is from my memory of scores and recordings (Gould, Hewitt, Schiff, Koopman, Leonhardt), not measured. "Median" is the game's own recordings median, where the game has one.

## Summary
- Pieces with a default tempo: 49 fugues (48 WTC + Contrapunctus XIV), 48 WTC preludes, 484 MORE BACH pieces (Art of Fugue, Musical Offering, Inventions/Sinfonias/Duets, Goldberg, suites, trio sonatas, Mass, organ, concertos, etc.), 370 four-part chorales = 951.
- Flagged suspect: about 75 individual pieces, in 8 groups (some groups are many pieces; one table row each).
- Biggest finding: the default is NOT the recordings' median. It is a low percentile of the recordings, with the busiest voice capped at 5.5 notes a second (STEP_LOAD). Fast, busy pieces therefore sit 20-45% under what players do. Most of the slow end is a deliberate game rule (D285, D861), not a typo.
- The WTC fugues are sound: 49 of 49 within about 15% of their median (worst: I/19 at 79%). Chorales all 60 (one 80); sensible.
- Unit-of-beat labels checked for all 48+48 WTC pieces and the big MORE BACH groups; none looks wrong (dotted beats in 6/8, 9/8, 12/8, 6/4 are right). Only doubtful: bwv617 (6/4 at quarter 110, low confidence).
- MORE BACH tempos are editorial references (n = 0 recordings, flag "editorial"), except Inventions, Sinfonias and Art of Fugue, which D710/D733 checked against recording ranges. Concertos have no listed recordings behind them.

## Suspect pieces (the owner's note: "some pieces have wrong tempos")
No owner note naming specific pieces is in BACKLOG's top 80 lines; only "seven stepped tempos replace the 40-200% slider" (6 Dec).

| Piece | File / key | Game tempo | Typical range | Reason | Conf. |
|---|---|---|---|---|---|
| Preludes held to SLOW only: WTC I/5 D major | preludes.json `slow` via prelude-plan.ts | 46 (median 108) | 95-120 | Played at the easy tempo, 43% of recordings. Deliberate (D88x), but it is a different piece in feel | high |
| WTC I/21 B-flat major | same | 30 (median 61) | 56-65 | 49% of median | high |
| WTC II/5 D major (2/2) | same | 36 (half-note 18; median 78) | 67-85 | 46% | high |
| WTC II/6 D minor | same | 46 (median 113) | 105-118 | 41% | high |
| WTC II/8 D# minor | same | 40 (median 71) | 64-79 | 56% | high |
| WTC II/10 E minor (3/8) | same | 46 (median 88) | 77-95 | 52% | high |
| WTC II/15 G major | same | 46 (median 115) | 103-128 | 40% | high |
| WTC II/24 B minor | same | 60 (median 113) | 103-128 | 53% | high |
| Concertos, fast movements (BWV 1052/3, 1053/3, 1054/3, 1055/3, 1056/1 and /3, 1057/1 and /3, 1058/3, 1059/3, 1060/3, 1062/3, 1063/1) | more-bach.json (normal vs median) | 55-82 (e.g. 1054/3 at 55; 1058/3 at 82) | 100-170 (e.g. 1058/3 about 140-150; 1054/3 dotted-crotchet 80-100) | Load cap of 5.5 notes a second pins them at 82 or lower; 38-54% under the table's own median. 1054/3 and 1056/1 worst (about half) | high |
| Concertos' other outer movements (1052/1, 1053/1, 1054/1, 1055/1, 1058/1, 1059/1, 1061/1, 1064/1, 1065/1) | same | 82 | 96-104 (median) | 15-20% under | medium |
| Goldberg 5, 8, 14, 17, 20, 23, 26, 28, 29 | bwv988-05 etc. | 90, 83, 78, 83, 72, 83, 69, 63, 69 (medians 120, 100, 104, 100, 96, 96, 92, 84, 92) | quarter 100-130 in the fast hand-crossing variations (Gould 1981 and Hewitt run these at the median or above) | 17-25% under median | medium |
| Goldberg 13 (Largo, 3/4) | bwv988-13 | 41 (median 54) | 54-62 | 24% under; Largo is slow, but 41 is Adagio-sarabande speed | medium |
| Goldberg 3 (canon at the unison, 12/8) | bwv988-03 | dotted-crotchet 44 | 55-68 | slow for a 12/8 pastoral; median equals game, so it is the reference, not the cap | medium-low |
| Italian Concerto, 1st movement (2/4) | bwv971-1 | 84 (median 112) | 100-125 (Allegro) | 25% under | high |
| Trio sonatas, Allegro/Vivace first and last movements (BWV 525-530) | bwv525-1, 526-1, 528-1, 529-1, 529-3, 530-1, 530-3 | 83-95 (medians 100-126) | 100-130 | 17-27% under | medium |
| Concerto for two violins, III Allegro (3/4) | bwv1043-3 | 90 (median 120) | 120-140 | 25% under | medium |
| English/French Suite Courantes | bwv806-3/4, 809-3, 810-3, 811-3 (63 or 32 half-note), 807-3, 808-3, 806-5/6 (Doubles, 63-66) | quarter 63-66 (median 84) | 84-110 | 21-25% under; 6/4 and 3/2 shown as dotted-minim 21 / minim 32, correct units but slow | medium |
| Suite Gigues in 6/8 | bwv806-10, 815-7, 817-8, 829-7, 826-6, 809-5/6, 528-/ (90 vs 120) | dotted-crotchet 60 (median 80) | 66-84 | 25% under | medium |
| Suite Bourrees (4/4, alla breve feel) | bwv816-5, 806-8/9, 817-7, 831-8/9 | 108 | 120-140 | about 10-20% under, unit looks right | low |
| Inventions: 8 (F, 3/4) and 6 (E, 3/8) | bwv779, bwv777 | 84 (median 112), 55 (3/8 quaver 110; median 66) | Inv 8: 100-125; Inv 6 crotchet 66-80 | 25% and 17% under. D733 compared with 14 complete sets, so possibly deliberate | medium-low |
| Mass in B minor 12 Cum Sancto, 18 Et resurrexit, 232-13 Credo (4/2) | bwv232-12, 232-18 | 83 (median 100) | 108-130 for Cum Sancto and Et resurrexit | 17-30% under | medium-low |
| WTC low-end by the load cap (preludes I/3, 5, 6, 11, 15, 20; II/6, 15) | preludes.json normal vs median | 91 / 83 / 55 / 83 / 55 / 83 / 92 / 83 | median 117 / 108 / 66 / 102 / 83 / 108 / 113 / 115 | 19-34% under. I/15 (24/16 gigue) worst: dotted-quaver 73 vs 111 | medium |
| WTC fugue I/19 A major (9/8) | tempi.json | dotted-crotchet 55 (median 105 quarter = 70) | 66-76 | 21% under; the largest fugue gap | medium |
| WTC I/12 F minor prelude, I/16 G minor, I/22 B-flat minor; II/14, II/16 | preludes.json | 39, 35, 32, 40, 30 | 36-50 | Slow, but within the recordings range and the median equals the game. Check by ear only | low |
| bwv617 Herr Gott, nun schleuss (6/4) | more-bach.json | 110 (dotted-minim 37) | quarter 80-95 | beat unit may be the cause (minim vs dotted-minim) | low |

## Notes on rows with ranges
- "Median" is data/tempi/*.json `median`; "game tempo" is `normal` (what `tempoOf` returns) except for the eight slow-only preludes, where `tempoOf` returns the `slow` value.
- Every flagged difference except the eight slow-only preludes comes from the 5.5 notes/s load cap or the "15th/35th percentile" rule, so changing the cap, not the data, would fix most of it.
- I did not hear anything; all "typical" figures are from memory and could be 10% off either way.

## Where tempos are set in code
- `src/touch/tempi.ts`: `tempoOf(id)` is the single reader. Order: FAST-opening pieces (`OPENING_STEP`: I/24, II/22, ten Art of Fugue pieces, Inventions 10 and Sinfonia 6) play `fastTempo` (1.4x, min 1.3x, load cap 7.5); slow-only preludes play `PRELUDE_TEMPO[id].slow`; else `TEMPO[id].normal`, `MORE_TEMPO`, `PRELUDE_TEMPO`, tutorial table (60), fallback 46. `standardTempo(id)` (median) drives difficulty and stars.
- Data: `data/tempi/tempi.json` (49 fugues), `preludes.json` (48), `more-bach.json` (854: includes chorales and concertos), generated by `tools/tempi/compute.ts` (fugues, preludes) and `tools/tempi/more-bach.ts` (editorial). Recordings behind them: `data/tempi/recordings.csv`, `prelude-recordings.csv`, `inv-recordings.csv`, `aof-recordings.csv`, `duet-recordings.csv`, `903/906/951/998-recordings.csv`.
- Rule constants: `src/bench/tempo-steps.ts` (`STEP_LOAD` 5.5, `SLOW_SHARE` 0.75, the existing SLOW / DEFAULT / FAST step logic). `src/touch/tempi.ts`: `FAST_SHARE` 1.4, `FAST_MIN_SHARE` 1.3, `FAST_LOAD` 7.5.
- Plan for slow-only preludes: `src/touch/prelude-plan.ts` (`tempo: "slow"`, 8 pieces).
- In-piece tempo changes: `src/touch/tempo-map.ts` + `data/tempi/tempo-maps.json` (SLOW_FLOOR_BPM 40).
- Played tempo (slider, run-time): `src/touch/played-tempo.ts` `playedTempo()` / `setPlayedTempo()`; BenchApp sets it. This is what the seven stepped tempos will replace. Every `tempoOf(id)` consumer (drummer, chip texture, canon ribbon) already goes through `playedTempo`.
- Implication for the seven steps: a "default" of 5.5 notes/s is a load choice. If the new default is to be the standard, `normal` would need re-deriving, or the three fast steps would simply start from the existing normal.
