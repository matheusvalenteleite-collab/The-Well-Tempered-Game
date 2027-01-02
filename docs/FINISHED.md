# What "finished" means

**Accepted by the owner, 28 December 2026** ("Accept and start step 4"; D2067). Rewritten after he thought aloud about the first version. Only one thing here is newly decided: everything by Bach stays, with a front shelf he chooses (D2065). Step 3 of docs/CLEAN-VERSION-PLAN.md. The English Suites (step 5) test this page, and it is corrected there if it proves wrong.

It keeps his decision of 6 December (D1984): a machine decides whether a piece is *correct*, his ear decides whether it is *good*.

## A piece

There are two levels: *open* (correct, with sensible defaults) and *finished* (he has confirmed it is good).

**Open, checked by machine or by a fresh reader:**

1. It is whole: first bar to last, with the repeats the source gives.
2. Every note agrees with a named source. Where the source is doubtful, or two sources disagree, the print decides. How it is checked: a machine compares two independent copies, and the print is read where they disagree, for the ornaments, and for a small random sample of the rest; if the sample turns up errors, or there is no second copy, the whole piece is read (D2165).
3. Its ornaments are those of the source: played by the game on the other lines, offered on the player's own.
4. Its voices are divided as the music has them, and each one sounds.
5. The part the player gets first is worth playing and within reach of two thumbs.
6. Whatever the game marks in it is right: a fugue's subjects and entries; elsewhere sections and repeats, the leading voice of a canon, the chorale tune, the type of dance; and any slurs and dots taken from the print. Where we aren't sure, the game marks nothing. A missing analysis holds no piece back; a wrong one does.
7. Its opening speed and sound are sensible: the speed is playable and within what performers do, and the sound has an instrument for every voice.
8. It starts, loops and ends cleanly, and someone has played it through once on a phone.
9. Title, BWV number, source and licence are shown.

**Finished: his ear, afterwards.** The opening sound, the speed and the voice the player starts with sound good and are fun to play. A piece may open before he has heard it; the list says "not yet heard" for us, and players see nothing. He hears a few pieces from each family, not all of them.

**Which pieces.** Everything by Bach that meets the conditions for *open*. In front stands a small shelf of pieces he vouches for and chooses himself; the rest is one step behind it (D2065).

**Doubtful pieces.** What is probably not Bach's is out of the game for the time being (the owner, 2 Jan 2027; D2168); what is only disputed stays. The files are kept, so a piece can return (`SET_ASIDE` in `src/bench/lite.ts`).
- set aside: BWV 693 (by J. G. Walther), 723 and 751 (probably by J. M. Bach), 568 (doubtful), 925 and 931 (sometimes attributed to Wilhelm Friedemann Bach);
- disputed, stays: 565;
- stays, nothing found against them in what was read, low priority: 720 (one list has "by J. Mich. Bach?"), 895, 939-942.

What this rests on: Wikipedia's lists only, partly read by machine. The scholarly catalogue (bach-digital.de) refuses automated reading and was not consulted.

This would replace the DOUBTFUL category he asked for on 7 December. Known wrong notes are repaired before a piece opens.

**Pieces from editions that allow only non-commercial use** open like the others, with the licence shown, but outside the front shelf: the 370 chorales, the motet BWV 228, two arias from Cantata 54, the Fantasia and Fugue in A minor BWV 904, and the trio sonatas BWV 526, 527 and 530. This matters only if the game is ever sold. Finding freer editions is later work.

**Beyond the minimum:** articulation where the print is silent. That is interpretation: it comes first in the important pieces and holds no piece back.

## A sound

1. Every voice sounds at the written pitch and can be followed: someone who listens for the alto can go on hearing it as a line. This holds at every number of voices for which the sound is offered. A measurement raises the suspicion; his ear settles it.
2. Where a piece has more voices than the sound has instruments, the sound isn't that piece's opening sound.
3. It plays as its instrument can, as a rule of thumb: a departure is fine when it is chosen and he has heard it; an accidental one is a fault. Synthesized sounds are free.
4. He has heard it and said *keep*. Until then it stays in the list as it is; nothing disappears unasked.

## A screen

1. Nothing overlaps or is cut off at both phone sizes, and every button works.
2. Nothing says "under construction".
3. When something fails, the player is told what happened and what to do.

## Settled already, and unchanged

- The game never adds notes. A trial of added ornaments is allowed if it says so openly and a real player could play it (7 December).
- Loudness isn't tied to the score. Bach's own *p* and *f* are played as modest steps, whatever the player gets right or wrong (1 December).
- The held pedal in Prelude I/1 is held, not struck again (D253, D254).
- The new way of scoring, the end page and Gould's sentences (D2085, D1981-D1983) are approved but new. They wait until step 5 is closed and aren't part of "finished".
