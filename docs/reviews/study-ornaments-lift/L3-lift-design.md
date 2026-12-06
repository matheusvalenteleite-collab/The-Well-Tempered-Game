# L3. Lift: the study's design for the listening page (study lead, 6 Dec)

Builds on L1 (what the code does) and L2 (what performers, hearing research and mixing do).

## What lift is for
D213/D293/D508 together: a subject entry should be *noticed* (the ear finds the new voice and follows it), not *louder*. Loudness is the bluntest cue, and on a harpsichord or organ it is the one the player never had. A performer on those instruments makes an entry heard by **time and touch**: they make a little silence around it, change touch so the entering voice is the only one in its articulation, and sometimes place its first note a hair off the beat. Hearing research names the same cues: onset asynchrony, a distinct articulation or timbre, and freedom from masking (Bregman 1990; Huron 2001; details and caveats in L2). Two cautions: Goebl (2001) found that on the piano a melody's early onset is mostly a by-product of striking it harder, so timing alone may be weaker than its reputation; and a large onset shift on a plucked sound can sound like a sloppy ensemble. Both are reasons to test by ear, small.

## Five versions per fugue (chosen; one variable family per clip)
- **A. No lift.** Entry lifts 0 dB (player and band); the balance table stays (it is not "lift": it keeps inner voices from being buried). Layer effects stay as shipped, so A and B differ only in the entry decibels.
- **B. As now.** Player's subject +2 dB, band's +1 dB.
- **C. Your voice only.** Player +2 dB, band 0.
- **D. A performer's lift (time and touch, no decibels).** At each entry, band voices only, no notes added, none removed:
  1. *Clearing:* other band notes still sounding when the entry's first note strikes are released 40 ms early (at most a quarter of their length).
  2. *Touch contrast:* during the subject's first bar, the other band voices are played slightly more detached (their notes shortened by 10% of length, at most 50 ms); the entering voice is left as the reading plays it.
  3. *Placement:* the entering band voice's first note sounds 25 ms early. The player's own entries get only 1 and 2 (their onset is the thumb's).
- **E. An engineer's lift (frequency, not level).** While a subject sounds, the *other* voices (never the bass at D3 and below) get a soft 2 dB cut in a band around the subject's current pitch (about half an octave wide), easing in and out over 80 ms. The subject itself is untouched.

Five fugues x five versions is 25 clips; each clip is one passage of 25-40 s holding at least two entries, one of them in the player's voice.

## Fugues (from L1, kept)
II/18 (the inner-voice case that started D508), I/2 (sparse entries: the clean control), I/6 (stretti and inversions), I/1 (four voices, tenor entry, tailored layer), I/20 (densest four-voice stretti). Sound: harpsichord for all five (the instrument on which loudness is not available, so the question is sharpest), plus II/18 on the sound D508 measured, if time allows.

## Machine checks (before the owner hears anything)
After thin-trial-check.cjs (D1571): every written note sent once per clip (no note added or lost by D's timing moves); each line alone has its fundamental at the written pitches; A-vs-B differ by about 1-2 dB on entry notes only; D differs from A only in onset/offset times at entries (note log), E only spectrally during entries; no line masked (each voice's energy at its own fundamental stands clear of the rest), checked in A and in E especially.

## What the owner decides
r4 (keep, change or drop the automatic entry lift), and whether D or E (or both, smaller) replace decibels.
