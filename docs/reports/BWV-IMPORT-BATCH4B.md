# BWV import batch 4b (Forkel 3): progress and blocked list

Branch `claude/batch4b-imports`; decisions D1865-D1879; piece numbers (keyboard collection) from 1100.

## Done
| Group | Work | Licence | Decision | Notes |
|---|---|---|---|---|
| violin-solo | Partita 1 in B minor, BWV 1002 (8 movements) | Public Domain (Mutopia, Sandberg, from the autograph) | D1865 | No independent second source. Movements 1, 5, 6: the repeat mechanism cannot skip first endings, so the section is replayed through the first-ending bar. `tools/wtc/lily.py` patched to accept `\repeat "volta"` (quoted); every Mutopia solo-violin file needed it. |
| violin-solo | Sonata 1 in G minor, BWV 1001 (4 movements) | CC BY-SA 3.0 (Mutopia, Dezelski, Bach-Gesellschaft ed.) | D1866 | Share-alike; no independent second source; only the Presto repeats. |
| violin-solo | Sonata 2 in A minor, BWV 1003 (4 movements) | CC BY-SA 3.0 (Mutopia, Dezelski, Bach-Gesellschaft ed.) | D1867 | Share-alike; no second source; Andante read from a copy with `\alternative` removed (both endings in sequence); Andante and Allegro repeats set. |
| violin-solo | Partita 2 in D minor, BWV 1004 (5 movements, incl. Ciaccona) | CC BY-SA 3.0 (Mutopia, Dezelski, Bach-Gesellschaft ed.) | D1868 | Share-alike; no second source; Sarabanda read from a `\alternative`-free copy, and only its bars 1-8 repeat is set (second part's nested volta unreconciled); Allemanda, Corrente, Giga repeats set. |
| violin-solo | Sonata 3 in C major, BWV 1005 (4 movements) | CC BY-SA 3.0 (Mutopia, Dezelski, Bach-Gesellschaft ed.) | D1869 | Share-alike; no second source; only the Allegro assai repeats. |

## Next
violin-solo 1006 (check licences; CC BY-SA means share-alike, tell the coordinator), then cello, flute-kbd, flute-solo, lute, gamba, violin-kbd, variations, capriccios, canons, kbd-concertos, vn-concertos, brandenburg, orch-suites, overture, trio-sonatas/additions/latin, then the vocal groups.

## Blocked
(none yet)
