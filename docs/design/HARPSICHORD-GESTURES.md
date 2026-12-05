# Harpsichord gestures: the thumb's keys and an ornament vocabulary

d'Anglebert (harpsichord), 5 Dec 2026. Developer view only; nothing reaches players. Rules in force: the game never adds notes; the
PLAYER may ornament and add period passing notes on the harpsichord (D1493, under test) and is never marked wrong; B2 (D1490) stays
the default shape, on hold.

## Step 1, built: the thumb's keys (D1453)

Before: the plain note sounds at the strike; an ornament replaces it only once the reader names it (the first turn-back), then a
fixed realisation plays that the thumb does not time. Now (developer view, play.html → HARPSICHORD): the neighbour is plucked the
moment a quick, steep first leg passes the reach; each later turn of the thumb plucks the next note; a stop on the neighbour settles
on the main note. The thumb times every note. A slow drift stays plain; a first leg running past 0.7 row is a slide and gives way at
once (nothing recorded). Machine-checked listening page: https://claude.ai/artifact/BDgd27LQRaTJH6RocutVmN (first ornament note
about 20 ms after the thumb moves, against about 60 ms before; trill speeds follow the thumb; stop clip ends on the main note).

Code: `src/touch/thumb-keys.ts` (driver), `src/bench/game/thumb-keys-play.ts` (in the game), `MECH.thumbKeys` (developer view),
`MECH.keysQuickMs`, `MECH.keysSettleMs`, `MECH.keysSlideRows`. Test: `test/d1453-thumb-keys.test.ts`. Page tools:
`tools/touch/listening-session/keys-ab.cjs`, `keys-ab-check.cjs`, `build-keys-page.cjs`.

## Step 2, built (developer view): all eight gestures and the three repeat ways (D1455-D1459, D1500-D1502)

The owner: "build all six". Built as in D1454 below (vertical = which notes, sideways = when and how long; chained in time, split
across thumbs, never blended into one stroke). Machine-checked page covering all eight, A today against B new:
https://claude.ai/artifact/8B8nSpygskZkPkrVj5CXuY (90 checks pass: every note a clear fundamental at its pitch, no hiss, no
clipping, none dropped or added; each gesture's own test; variants differ; one solo line, so masking is N/A). The suspension and
inégalité clips sound the same in A and B by design: the lean changes the verdict (the late note PERFECT), not the notes. The son
coupé is checked against a control clip (the same note let go at the same moment). Repeat ways: D1500. Fixes found by the page:
D1501, D1502. Tools: `keys8-ab.cjs`, `keys8-check.cjs`, `build-keys8-page.cjs`.

## Step 2, the plan: the vocabulary (D1454)

The ladder's vertical is pitch; sideways (sway) is free. So the two axes carry different things: **vertical = which notes** (the
ornament's pitches), **sideways = when and how long** (the harpsichord's only expressive resource besides pitch: timing and length;
it has no loudness or vibrato, so a sway may never imitate those, D1108).

### (a) Two vocabularies

| # | Axis | Gesture (on a held note) | Ornament (d'Anglebert's 1689 table names) | Status |
|---|------|--------------------------|-------------------------------------------|--------|
| 1 | vertical | quick up, back, up, back… | tremblement (trill from above) | built |
| 2 | vertical | quick down and back | pincé (mordent) | built |
| 3 | vertical | up, then down past the note, back | cadence (turn) | to build |
| 4 | vertical | land a row below, rise into the note | port de voix (appoggiatura from below) | to build |
| 5 | vertical | hand-over across a third, the incoming thumb touching the middle row on the way | coulé (passing note filling the third; the player's note, D1493) | to build |
| 6 | sideways | a flick off the note | son coupé (cut short: the silence of articulation) | to build |
| 7 | sideways | lean and hold before letting the next note go | suspension (the next note delayed) | to build |
| 8 | sideways | a sway through a run of even notes | inégalité (long-short pairs, played not added) | to build |

Vertical gestures add the print's neighbours or a passing note (the player's own, never the game's); sideways gestures add no
notes at all, they move or shorten the ones in the print.

### (b) One thumb, or two

- **One thumb, in sequence:** vertical gestures chain, as the French tables chain their signs: port de voix then pincé (4→2), trill
  ending in a turn (1→3). A vertical ornament can end in a sideways flick (1→6: trill, then cut short). These are sequences in time,
  each gesture read in turn.
- **One thumb, at once:** no. A diagonal stroke cannot be told apart from an ordinary sway, so it would misfire ornaments; the driver
  already refuses strokes that are not steep enough.
- **Split across the two thumbs:** the passing note (5) is a two-thumb gesture by nature (legato is the hand-over). The suspension (7)
  is naturally the free thumb's lean while the other holds. Inégalité (8) can run on whichever thumb carries the run. The owner tests
  which splits are comfortable.

### (c) How far the axes integrate

They integrate as *what* and *how*: vertical picks the notes, sideways shapes their timing, and one thumb can do one after the other
in a single note. They do not merge into one diagonal gesture: the game could not read it reliably, and the owner's sways would
start trills by accident. So: two vocabularies, chained freely in time, split freely between thumbs, never blended in one stroke.

### Repeats (to try in the prototype, not to ask in the abstract)

Options for a repeated section, chosen in the prototype: (i) the printed ornaments on both passes; (ii) the player may drop or
replace a printed ornament on the repeat (the player's own ornament sounds instead, never marked wrong); (iii) the game varies the repeat by
leaving its own printed ornaments to the player (it never adds any). Built: D1500.

## Step 3, after the owner has heard 1 and 2: doubles

Not started, by order.
