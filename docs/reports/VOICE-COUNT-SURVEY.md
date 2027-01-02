# Voice-count survey (6 Dec 2026)

Read-only machine survey. Nothing was fixed. Prompted by the owner's words of 6 Dec: "many of the suites, perhaps other types of pieces as well, like english suites and partita pieces, have wrong voice division, some obviously three part pieces have been treating it as two part, and thus messing it all up. there must also be other problems of a similar vein." (BACKLOG entry widened to match.)

## Caveat
No printed score was available to a machine session. Every verdict below is **texture-based** (what sounds together in the stored notes). The owner's eye on the print decides each case. "Certain" means the texture cannot be two lines; it does not mean the print was checked.

## Method
Source: `data/touch/pieces.json` and `data/touch/more-bach.json`, 548 pieces/movements. Per piece: stored voice count (`voices`), plus `bandVoices` notes counted as sounding.
- **3+ sounding**: share of onsets with three or more distinct pitches sounding.
- **staggered**: share of onsets with 3+ sounding, with two or more notes held over and at least one new attack. This separates an independent third line from block chords.
- **p90**: 90th-percentile simultaneity. **over**: share of onsets where simultaneity exceeds the stored voice count.
- Also: notes per voice, voices crossing below their neighbour, octave-partner share, voices silent for 6+ bars.
- Tier A: stored 2, 3+ sounding >= .35 and staggered >= .25. Tier B: staggered .15-.25, or a large band layer. Tier C: 3+ sounding .10-.25 only (chord tones, probably fine).

## Spitta's work (claude/suite-voice-split)
**Not stalled; finished and merged to dev** (f8a208f6, 5 Dec; branch holds nothing newer). Done: 8 fugal gigues, 826-6, 828-1, 808-1, 806-1, 830-1 split; D1733 per-piece inner-line rule (10 dances outer-only, 2 partial, 27 every line); 807-1, 809-1, 810-1 checked and not split (D1835).
Remains: the owner's ear/eye on the chordal dances; 810-7 and 828-7 (no print to compare); FS5 Gavotte and Loure inner lines (owner flag); the stage 2 automatic split proposal in `docs/reports/SUITE-VOICE-SPLIT.md` (not built). Spitta's survey covered dances of the suites and partitas only, which is why everything below (preludes, doubles, the French Overture, Italian Concerto, the BWV 92x-94x preludes) is new.

## 1. Certain: three parts or more, stored as two (26 movements)
| id | movement | 3+ sounding | staggered | p90 | band/all notes |
|---|---|---|---|---|---|
| bwv940 | Prelude in D minor, BWV 940 | 0.91 | 0.78 | 4 | 63/170 |
| bwv831-7 | Fr. Overture 831, Sarabande | 0.91 | 0.55 | 4 | 176/379 |
| bwv810-3 | ES No. 5 in E minor, Courante | 0.55 | 0.43 | 4 | 93/733 |
| bwv924 | Prelude in C major, BWV 924 | 0.43 | 0.42 | 3 | 5/274 |
| bwv971-2 | Italian Concerto in F major, BWV 971: II. Andante | 0.66 | 0.42 | 3 | 194/1082 |
| bwv929 | Prelude in G minor, BWV 929 | 0.81 | 0.41 | 3 | 68/297 |
| bwv806-6 | ES No. 1 in A major, Double II | 0.54 | 0.37 | 3 | 83/799 |
| bwv952 | Fugue in C major, BWV 952 | 0.68 | 0.35 | 3 | 191/807 |
| bwv831-2 | Fr. Overture 831, Courante | 0.58 | 0.32 | 4 | 93/428 |
| bwv807-2 | ES No. 2 in A minor, Allemande | 0.48 | 0.31 | 4 | 127/659 |
| bwv939 | Prelude in C major, BWV 939 | 0.39 | 0.30 | 4 | 0/180 |
| bwv941 | Prelude in E minor, BWV 941 | 0.57 | 0.30 | 3 | 32/212 |
| bwv806-5 | ES No. 1 in A major, Double I | 0.39 | 0.30 | 4 | 57/609 |
| bwv808-2 | ES No. 3 in G minor, Allemande | 0.45 | 0.30 | 3 | 110/628 |
| bwv809-3 | ES No. 4 in F major, Courante | 0.39 | 0.29 | 3 | 44/508 |
| bwv809-6 | ES No. 4 in F major, Menuet II | 0.42 | 0.28 | 3 | 42/391 |
| bwv825-4 | Partita 1 in B-flat major, Sarabande | 0.36 | 0.28 | 3 | 57/600 |
| bwv831-3 | Fr. Overture 831, Gavotte I | 0.59 | 0.27 | 3 | 59/317 |
| bwv831-1 | Fr. Overture 831, Ouverture | 0.50 | 0.27 | 4 | 557/3071 |
| bwv928 | Prelude in F major, BWV 928 | 0.52 | 0.26 | 4 | 124/653 |
| bwv808-3 | ES No. 3 in G minor, Courante | 0.39 | 0.26 | 3 | 125/724 |
| bwv831-5 | Fr. Overture 831, Passepied I | 0.64 | 0.26 | 4 | 78/308 |
| bwv811-1 | ES No. 6 in D minor, Prelude | 0.39 | 0.26 | 3 | 799/4719 |
| bwv936 | Prelude in D major, BWV 936 | 0.57 | 0.25 | 3 | 70/474 |
| bwv943 | Prelude in C major, BWV 943 | 0.73 | 0.25 | 3 | 155/605 |

Reading: BWV 831 is the worst piece (Sarabande, Courante, Gavotte I, Passepied I, Ouverture all here; Ouverture carries 557 band notes). BWV 940, 929, 943 and 924 (small preludes, BWV 9xx) are written in three or more real parts. ES5 Courante 810-3, ES1 Doubles I and II, ES2 Allemande 807-2 and ES3 Allemande 808-2 are the suite cases outside Spitta's list.

## 2. Probable (13 movements)
| id | movement | 3+ sounding | staggered | p90 | band/all notes |
|---|---|---|---|---|---|
| bwv971-3 | Italian Concerto in F major, BWV 971: III. Presto | 0.46 | 0.25 | 4 | 549/2725 |
| bwv814-4 | FS No. 3 in B minor, Anglaise | 0.56 | 0.24 | 3 | 55/383 |
| bwv829-6 | Partita 5 in G major, Passepied | 0.55 | 0.23 | 3 | 66/411 |
| bwv817-6 | FS No. 6 in E major, Menuet | 0.33 | 0.23 | 3 | 25/203 |
| bwv827-5 | Partita 3 in A minor, Burlesca | 0.42 | 0.22 | 3 | 126/642 |
| bwv933 | Prelude in C major, BWV 933 | 0.35 | 0.21 | 3 | 6/360 |
| bwv814-2 | FS No. 3 in B minor, Courante | 0.38 | 0.21 | 3 | 89/580 |
| bwv831-6 | Fr. Overture 831, Passepied II | 0.89 | 0.21 | 3 | 64/194 |
| bwv971-1 | Italian Concerto in F major, BWV 971: I. [Allegro] | 0.40 | 0.21 | 4 | 331/2311 |
| bwv831-11 | Fr. Overture 831, Echo | 0.59 | 0.18 | 4 | 193/885 |
| bwv810-1 | ES No. 5 in E minor, Prelude | 0.40 | 0.17 | 3 | 626/3311 |
| bwv809-1 | ES No. 4 in F major, Prelude | 0.34 | 0.17 | 4 | 440/3015 |
| bwv825-7 | Partita 1 in B-flat major, Giga | 0.00 | 0.00 | 2 | 312/580 |

BWV 825-7 Giga: 3+ sounding is 0, yet 312 of 580 notes are band notes with no unison duplicates; an unexplained band layer, worth the owner's look.

## 3. Watch only (chord tones; probably correct as two)
bwv930, bwv829-2, bwv810-2, bwv813-2, bwv927, bwv830-2, bwv830-4, bwv811-3, bwv826-2, bwv906-1, bwv825-2, bwv826-4, bwv807-1, bwv828-4, bwv816-2, bwv829-5, bwv827-6

## 4. Stored n, evident n+1 (simultaneity exceeds the voice count)
Columns: id, movement, stored voices, p90, share of onsets over, first bars over, band notes.

| id | movement | stored | p90 | over | bars | band |
|---|---|---|---|---|---|---|
| bwv944-1 | Fantasia in A minor, BWV 944 | 4 | 8 | 1.00 | 1,5,9 | 0 |
| bwv637 | Durch Adams Fall ist ganz verderbt | 3 | 4 | 0.61 | 1,5,9 | 0 |
| bwv537 | Fantasia and Fugue in C minor, BWV 537, Fugue | 4 | 5 | 0.35 | 14,18,22 | 240 |
| bwv812-2 | FS No. 1 in D minor, Courante | 3 | 4 | 0.33 | 1,6,10 | 38 |
| bwv808-4 | ES No. 3 in G minor, Sarabande | 4 | 5 | 0.33 | 1,5,9 | 30 |
| bwv806-3 | ES No. 1 in A major, Courante I | 3 | 4 | 0.30 | 1,5,9 | 46 |
| bwv826-3 | Partita 2 in C minor, Courante | 3 | 4 | 0.29 | 1,5,9 | 44 |
| bwv668 | Vor deinen Thron tret ich | 3 | 4 | 0.28 | 8,19,29 | 263 |
| bwv807-6 | ES No. 2 in A minor, Bourrée II | 3 | 4 | 0.28 | 9,13,17 | 28 |
| bwv568 | Prelude in G major, BWV 568 | 4 | 6 | 0.28 | 6,13,17 | 49 |
| bwv544 | Prelude and Fugue in B minor, BWV 544, Fugue | 4 | 5 | 0.28 | 10,14,18 | 314 |
| bwv827-2 | Partita 3 in A minor, Allemande | 3 | 4 | 0.28 | 1,5,9 | 57 |
| bwv721 | Erbarm dich mein, o Herre Gott | 4 | 5 | 0.27 | 2,6,10 | 0 |
| bwv902-2 | Fughetta in G major, BWV 902 | 3 | 4 | 0.25 | 24,28,32 | 0 |
| bwv533-2 | Prelude and Fugue in E minor, BWV 533, Fugue | 3 | 4 | 0.24 | 10,19,23 | 192 |
| bwv809-4 | ES No. 4 in F major, Sarabande | 4 | 5 | 0.23 | 1,6,10 | 28 |
| bwv830-5 | Partita 6 in E minor, Sarabande | 4 | 5 | 0.23 | 0,4,8 | 79 |
| bwv828-6 | Partita 4 in D major, Menuet | 3 | 4 | 0.21 | 3,13,17 | 21 |
| bwv904 | Fantasia in A minor, BWV 904 | 4 | 5 | 0.20 | 1,5,9 | 55 |
| bwv542 |  and Fugue in G minor "Great", BWV 542, Fugue | 4 | 5 | 0.20 | 14,21,25 | 556 |
| bwv910 | Toccata in F-sharp minor, BWV 910 | 3 | 4 | 0.20 | 7,11,19 | 297 |
| bwv543-2 | Prelude and Fugue in A minor, BWV 543, Fugue | 4 | 5 | 0.19 | 26,30,34 | 505 |
| bwv812-1 | FS No. 1 in D minor, Allemande | 3 | 4 | 0.19 | 2,7,12 | 29 |
| bwv806-2 | ES No. 1 in A major, Allemande | 4 | 5 | 0.18 | 1,5,9 | 147 |
| bwv724 | Gottes Sohn ist kommen | 4 | 5 | 0.17 | 33,38 | 34 |
| bwv811-2 | ES No. 6 in D minor, Allemande | 3 | 4 | 0.17 | 1,7,11 | 40 |
| bwv814-3 | FS No. 3 in B minor, Sarabande | 3 | 4 | 0.17 | 8,12,16 | 15 |
| bwv811-5 | ES No. 6 in D minor, Double | 4 | 5 | 0.17 | 1,5,10 | 42 |

Notes: BWV 944-1 (Fantasia in A minor): over = 1.00, octave-partner share .82; four voices where every onset is a chord or octave. Chords written into one voice also occur in WTC1 p22 (preludes), p08 and WTC2 p01: cross-reference the BACKLOG WTC-preludes entry. Organ fugues 537, 544, 533-2, 542, 543-2 have many extra notes held in the band layer, so stored voices understate the real texture.

## 5. Other fault kinds
- **Octave doublings** (octave-partner share >= .30): BWV 944-1 (.82, bars 1, 4, 7), the Mass in B minor movements bwv232-05, -18, -21, -22, -22b, -23 (.46-.59, e.g. bars 1, 4, 7 and 48, 51, 54), BWV 542 (.38, bars 4, 10, 13), BWV 543-2 (.33), BWV 686 (.32). In the Mass this is probably instruments doubling at the octave (intended); in 944-1 and the organ fugues it may be a stored doubling that should be a band note.
- **Crossing**: a stored voice lying below its neighbour in >= 15% of onsets: BWV 1079-3a (.49, bars 7, 10, 13), 988-14 (.44), 988-20 (.44), 988-05 (.34), 988-26 (.46), 988-29 (1.0). The Goldberg hand-crossing variations are stored by hand, which is not itself a fault but means voice names are hands; check against D1129.
- **Silent inner voices (6+ bars)**: BWV 904 (voices 0-2 silent in bars 74-85), 806-1 (voice 3, bars 16-24), 808-1 (every voice has gaps, e.g. voice 0 bars 123-137), 944-2 (voice 0, bars 33-54), 582 (voice 0, bars 224-245), 910 (voice 2, bars 48-54), 998-2, 903-2, 906-2, 816-7, 825-7 (voice 1, bars 4-13 and 18-27), 826-5, 829-5, 807-1. Some are real rests; those in the dances (808-1, 806-1, 825-7) are the likelier merge/drop faults.
- **Chords counted as one voice**: see section 4 (944-1, WTC preludes).

## Suspect total
Certain 25 + probable 13 + over-full 28 = 66 movements (some overlap in the tables across sections; section 3 not counted).

## Top three
1. BWV 940 Prelude in D minor (91% three-plus, 78% staggered), with the small preludes 929, 943, 924.
2. French Overture BWV 831 as a whole (Sarabande, Courante, Gavottes, Passepieds, Ouverture).
3. ES5 Courante 810-3 with Italian Concerto Andante 971-2 (the suite/concerto movements outside Spitta's list).
