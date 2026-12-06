# BWV import, batch 2 (keyboard works): status

Branch `claude/batch2-keyboard`; decisions D1820-D1829; method as in BWV-IMPORT-BATCH1/3. Everything: MORE tab, developer view, default harpsichord, provisional credit, no note added.

## Sub-batch A (done, D1820): public-domain Mutopia, no share-alike

| BWV | Piece | Notes as built | Mutopia | Second witness |
|---|---|---|---|---|
| 910 | Toccata in F# minor | 4169 (4 short of print: unison merge) | 1814, Polik | none (PDMX has no match); MIDI agrees only 6.7%, and is made from the same LilyPond anyway |
| 895 | Prelude / Fugue in A minor | 275 / 792 (fugue 2 short: unison merge) | 492 | none |
| 926 | Prelude in D minor | 414 | 69 (voice "ii" folded into the upper hand) | none |
| 928 | Prelude in F | 653 | 63 | none |
| 952 | Fugue in C | 807 | 254 (Mutopia gives the edition as unknown) | none |

New MORE section: PRELUDE AND FUGUE IN A MINOR. 926 and 928 join LITTLE PRELUDES.

## Not yet done
Sub-batch B (CC BY-SA Mutopia: 924, 924a, 933-943, 944; share-alike, coordinator to confirm) and C (PDMX: 831, 914, others) are pending; 818-824, 911-913, 915, 916 have no licensed source found so far.

## Pre-existing builder drift (not mine)
A fresh run of the builder chain at clean dev HEAD changes bwv814-1, 817-1, 232-23, 537 in data/touch/more-bach.json and five tempi entries (806-1, 815-3, 830-1, 830-5, 830-7). I restored them from HEAD; the cause is not investigated.
