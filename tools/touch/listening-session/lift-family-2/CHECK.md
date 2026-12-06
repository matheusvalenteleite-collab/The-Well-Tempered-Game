# Lift family study: machine checks

Result: **FAILURES (see below)**. Produced by `lift-family-check.cjs`; full numbers in CHECK.json. Sessions cannot hear: these checks only show that each clip holds what it claims.

A no lift. B the instrument's own means (entries 0/0 dB). C = B plus +1.5 dB on the player's own subject entries. Stems are each voice alone.

## plucked: WTC I, Fugue in A minor (BWV 865) (guitarQuartet)

Clip 32.6 s. Player voice 2 (0 = top). **FAILS: check 6: sA1 alone (39/50 clear, 0 silent, 0 hissy); check 6: sB1 alone (39/50 clear, 0 silent, 0 hissy)**

1. Notes written / sent / ornament extras / stray / missing: A 259/259/0/0/0, B 259/259/0/0/0, C 259/259/0/0/0

2. The means, measured on the voices alone (B against A; the player's timing change at most 0 ms): subject brighter (centroid B/A): {"n":61,"median":1.19}; others rounder (centroid B/A): {"n":133,"median":0.89}; bite at the start of the subject (centroid of the first 60 ms, B/A): {"n":61,"median":1.14}; the player's subject brighter (colour only): {"n":40,"median":1.08}; others cleared before the entry (cut): {"n":7,"medianMs":-40}

   Level of the changed notes, B against A (dB, RMS over the notes): subject side 0.03, others -0.01.

3. Level: B is 0.01 dB against A before the one overall gain (C 0.13); gains A 0.78 dB, B and C 0.76 dB; final RMS A -22, B -22, C -21.89 dBFS; peaks -8.36 / -8.61 / -8.61 dBFS. C against B: player's subject notes 1.5..1.5 dB, other notes 0..0 dB, 0 timing changes.

6. Each voice alone sounds as notes (clear fundamental / notes; sA = A, sB = B): sA0 85/85, sA1 39/50, sA2 56/56, sA3 68/68, sB0 85/85, sB1 39/50, sB2 56/56, sB3 68/68

7. No masking (masked / notes, median separation dB): sA0 0/83 21.43, sA1 1/48 13.99, sA2 7/53 7.82, sA3 1/65 9.42, sB0 0/83 21.34, sB1 1/48 14.42, sB2 8/53 7.25, sB3 1/65 9.41

## voices: WTC I, Fugue in C major (BWV 846) (soloVoices)

Clip 36 s. Player voice 2 (0 = top). **FAILS: check 6: sA0 alone (22/53 clear, 0 silent, 0 hissy); check 6: sA1 alone (19/48 clear, 0 silent, 0 hissy); check 6: sA3 alone (9/25 clear, 0 silent, 0 hissy); check 6: sB0 alone (19/53 clear, 0 silent, 0 hissy); check 6: sB1 alone (19/48 clear, 0 silent, 0 hissy); check 6: sB3 alone (9/25 clear, 0 silent, 0 hissy); check 7: sA0 masked; check 7: sA1 masked; check 7: sA3 masked; check 7: sB0 masked; check 7: sB3 masked**

1. Notes written / sent / ornament extras / stray / missing: A 157/157/0/0/0, B 157/157/0/0/0, C 157/157/0/0/0

2. The means, measured on the voices alone (B against A; the player's timing change at most 0 ms): subject brighter (centroid B/A): {"n":50,"median":1.15}; others rounder (centroid B/A): {"n":72,"median":0.89}; bite at the start of the subject (centroid of the first 60 ms, B/A): {"n":50,"median":1.12}; the player's subject brighter (colour only): {"n":20,"median":1.25}; warm vibrato on long subject notes (pitch wobble, cents B-A): {"n":27,"median":12.73}; others breathe before the entry (cut): {"n":8,"medianMs":-70}

   Level of the changed notes, B against A (dB, RMS over the notes): subject side 0, others 0.

3. Level: B is -0.01 dB against A before the one overall gain (C 0.18); gains A 4.96 dB, B and C 4.97 dB; final RMS A -22, B -22, C -21.81 dBFS; peaks -5.97 / -5.93 / -5.93 dBFS. C against B: player's subject notes 1.5..1.5 dB, other notes 0..0 dB, 0 timing changes.

6. Each voice alone sounds as notes (clear fundamental / notes; sA = A, sB = B): sA0 22/53, sA1 19/48, sA2 31/31, sA3 9/25, sB0 19/53, sB1 19/48, sB2 31/31, sB3 9/25

7. No masking (masked / notes, median separation dB): sA0 34/52 -3.41, sA1 16/46 17.04, sA2 0/30 9.16, sA3 11/25 2.77, sB0 33/52 -5.41, sB1 12/46 16.54, sB2 1/30 7.44, sB3 11/25 1.37

## brass: WTC I, Fugue in D minor (BWV 851) (bachBrass)

Clip 30.2 s. Player voice 1 (0 = top). **FAILS: means: others breathe before the entry (cut) not shown ({"n":0,"medianMs":null}; wanted >= 2 notes, <= -10 ms); check 7: sA2 masked; check 7: sB2 masked**

1. Notes written / sent / ornament extras / stray / missing: A 121/200/82/0/0, B 121/200/82/0/0, C 121/200/82/0/0

2. The means, measured on the voices alone (B against A; the player's timing change at most 0 ms): subject brighter (centroid B/A): {"n":46,"median":1.18}; others rounder (centroid B/A): {"n":34,"median":0.9}; bite at the start of the subject (centroid of the first 60 ms, B/A): {"n":46,"median":1.12}; the player's subject brighter (colour only): {"n":19,"median":1.2}; others breathe before the entry (cut): {"n":0,"medianMs":null}

   Level of the changed notes, B against A (dB, RMS over the notes): subject side 0.02, others -0.01.

3. Level: B is -1.28 dB against A before the one overall gain (C -0.85); gains A 8.81 dB, B and C 10.09 dB; final RMS A -22, B -22, C -21.57 dBFS; peaks -4.42 / -4.9 / -4.72 dBFS. C against B: player's subject notes 1.5..1.5 dB, other notes 0..0 dB, 0 timing changes.

6. Each voice alone sounds as notes (clear fundamental / notes; sA = A, sB = B): sA0 81/82, sA1 37/37, sA2 43/45, sB0 81/82, sB1 37/37, sB2 43/45

7. No masking (masked / notes, median separation dB): sA0 7/82 15.61, sA1 1/37 27.88, sA2 13/45 4.05, sB0 7/82 15.37, sB1 1/37 28.25, sB2 17/45 1.49

## chip: WTC II, Fugue in G-sharp minor (BWV 887) (chip)

Clip 32.1 s. Player voice 1 (0 = top). All checks pass.

1. Notes written / sent / ornament extras / stray / missing: A 111/111/0/0/0, B 111/111/0/0/0, C 111/111/0/0/0

2. The means, measured on the voices alone (B against A; the player's timing change at most 0 ms): subject brighter (centroid B/A): {"n":39,"median":1.1}; others rounder (centroid B/A): {"n":19,"median":0.88}; bite at the start of the subject (centroid of the first 60 ms, B/A): {"n":39,"median":1.1}; the player's subject brighter (colour only): {"n":30,"median":1.12}; warm vibrato on long subject notes (pitch wobble, cents B-A): {"n":2,"median":17.26}

   Level of the changed notes, B against A (dB, RMS over the notes): subject side 0, others 0.

3. Level: B is -0.01 dB against A before the one overall gain (C 0.43); gains A 7.54 dB, B and C 7.55 dB; final RMS A -22, B -22, C -21.56 dBFS; peaks -4.11 / -3.55 / -2.43 dBFS. C against B: player's subject notes 1.5..1.5 dB, other notes 0..0 dB, 0 timing changes.

6. Each voice alone sounds as notes (clear fundamental / notes; sA = A, sB = B): sA0 55/55, sA1 44/44, sA2 12/12, sB0 55/55, sB1 44/44, sB2 12/12

7. No masking (masked / notes, median separation dB): sA0 0/55 39.24, sA1 0/44 43.89, sA2 0/12 31.1, sB0 0/55 39.36, sB1 0/44 42.88, sB2 0/12 29.26

