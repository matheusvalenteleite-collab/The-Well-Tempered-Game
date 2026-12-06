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
| violin-solo | Partita 3 in E major, BWV 1006 (7 movements) | CC BY-SA 3.0 (Mutopia, Dezelski, Bach-Gesellschaft ed.) | D1870 | Share-alike; no second source; strain-end spacer gaps as typeset; Menuet I da capo not written out; Gavotte repeat to be checked in replay. |
| cello-suites | Suite 1 in G major, BWV 1007 (7 movements) | Public Domain (Mutopia, Scherer, Schirmer ed. 1916) | D1871 | No second source; tempi from the typesetter's MIDI; Menuet I da capo not written out |
| cello-suites | Suite 2 in D minor, BWV 1008 (7 movements) | CC BY-SA 3.0 (Mutopia, Dezelski, Bach-Gesellschaft ed. 1879) | D1872 | Share-alike; no second source; tempi editorial; Menuet I da capo not written out |
| cello-suites | Suite 3 in C major, BWV 1009 (6 movements) | Public Domain (Mutopia, Samelis, Bach-Gesellschaft) | D1873 | No second source; tempi editorial; Bourrée I da capo not written out |
| cello-suites | Suite 4 in E-flat major, BWV 1010 (7 movements) | Public Domain (Mutopia 518, Scherer, Schirmer 1916) | D1874 | No second source; tempi editorial; Bourrée I da capo not written out; 6 acciaccaturas as ornament data |
| cello-suites | Suite 5 in C minor, BWV 1011 (7 movements) | Public Domain (Mutopia 2219, Dezelski, Icking edition) | D1875 | No second source; tempi editorial; Gavotte I da capo not written out; two voices on one staff become band voices |
| cello-suites | Suite 6 in D major, BWV 1012 (7 movements) | CC BY-SA 3.0 (Mutopia 1494, 1503-1508, Dezelski, Bach-Gesellschaft 1879) | D1876 | No second source; tempi editorial; Gavotte I da capo not written out |
| flute-kbd | Sonata in B minor for flute and harpsichord, BWV 1030 (3 movements: Andante, Largo e dolce, Presto) | Public Domain (Mutopia 645, Urs Metzger, from the autograph) | D1877 | No second source; tempi editorial; Largo and Presto read unfolded (endings played in turn); the Presto's 12/16 section as typeset |
| violin-kbd | Sonata No. 4 in C minor for violin and harpsichord, BWV 1017 (4 movements) | Public Domain (Mutopia 1733, Ryan Prince, Bach-Gesellschaft) | D1878 | No second source; tempi editorial; Siciliano and last Allegro read unfolded (endings played in turn) |
| capriccios | Applicatio in C major, BWV 994 | Public Domain (Mutopia 66, Allen Garvin, Bach-Gesellschaft) | D1943 | No second source; tempo editorial; both halves' repeats played in turn |
| lute | Suite in C minor (in A minor), BWV 997, five movements | Public Domain (Mutopia 50-54, David Megginson, source "Unknown") | D1944 | No second source; guitar transcription in A minor; tempi editorial; Sarabande, Gigue, Double repeats played in turn |

## Next
Mutopia-sourced first: lute 999, vn-concertos 1041/1042, Brandenburgs 1046/1047/1050, then the rest of flute-solo, lute, gamba, violin-kbd (1014, 1015: PDMX), variations, capriccios, canons, kbd-concertos, vn-concertos, brandenburg, orch-suites, overture, trio-sonatas/additions/latin, then the vocal groups.

## Blocked
- BWV 1031 (flute sonata in E-flat): Mutopia has only the Siciliano; the whole work is not available, so it stays out.
- BWV 1032-1035 (flute-kbd): PDMX-only, unverified; 1033 is a fragment (26 bars) and 1032 incomplete. Deferred, not imported.
