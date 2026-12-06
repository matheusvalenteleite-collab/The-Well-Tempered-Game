# L4. Slide and hand-over: one job or two? (design, the study lead, 6 Dec)

Builds on L1 (the code), L2 (practice) and L3 (thresholds). This is a proposal for the owner. Nothing here is built.

## The diagnosis
The owner's observation is correct as a description of the *mechanics*: both gestures produce "joined". It is not quite correct as a description of the *sound*, and the gap between the two is the real problem.
- **Strings, voices and winds.** The game already makes the distinction the tradition makes. A slide is a slur: no new onset. A hand-over is a connected re-attack: a new bow, a new syllable, a tongued note.
- **Harpsichord, organ, piano and harp** (default `auto` → the D486 table, `slide-sound.ts:85`). Here a slide is not a joining at all: it is an *ornament* (coulé, Pralltriller, Schleifer, mordent, gliss). A hand-over is overlegato.

So a player who mixes the two on a keyboard is not choosing between two degrees of connection. They are choosing between "ornament" and "plain". That explains why the mixing feels richer but unprincipled. On top of this, scoring judges hand-overs and ignores slides (L1, note 2), and four different windows decide what counts as joined (L1, note 3; L3).

## Options
**A. Merge.** One gesture for legato; the other is retired or made a synonym. *Against:* it removes exactly the richness the owner has started to use, and the tradition has two connected articulations, not one.

**B. Divide by context.** Slides for steps, hand-overs for leaps; the game nudges the player. *Against:* it imposes a rule the player did not choose, and it is still one articulation produced two ways. (It survives as L2, principle 4: context makes the common case easy, nothing more.)

**C. A deliberate pair (recommended).** Three degrees of connection, one per gesture, with the same meaning on every instrument:

| Gesture | Meaning | Strings | Winds and brass | Voice | Harpsichord | Organ | Piano | Lute / guitar | Harp |
|---|---|---|---|---|---|---|---|---|---|
| **Slide** (one thumb travels) | **slurred**: no new onset; the second note a little lighter | same bow | one breath, no tongue (lip slur on brass) | melisma | strongest overlegato: the old string held well into the new one | finger substitution, no gap | second note softer, pedal-free legato | hammer-on or pull-off on a step; a soft re-pluck on a leap | soft re-pluck, old string rings |
| **Hand-over** (thumb to thumb) | **legato, re-attacked**: no gap, a fresh but soft onset | new bow, no gap | tu-ru / di | a new soft syllable | finger legato: a short overlap the player controls | articulated legato: the shortest audible break | equal re-attack, connected | fresh pluck, connected | fresh pluck |
| **Lift and re-tap** | **detached** | as today | as today | as today | as today | as today | as today | as today | as today |

Why C. It turns the owner's habit into phrasing of the kind the sources describe: "slur two, tongue two", sighs slurred strong to light, steps slurred and leaps tongued. It keeps the rule *legato = thumb to thumb*, since the hand-over stays the basic legato. And it keeps the touch-instrument logic (MPE, EWI, synth legato mode): a continuous contact means continuous sound. Every cell in the table is something a player of that instrument does, so "classical instruments play only as their players can" holds. The harp and plucked cells are the weakest: the two differ only by overlap and level.

## What C requires
1. **Take ornaments off the slide** on harpsichord, organ, piano, harp and chip, making the slur sound the default under `auto`. The D486 gestures become one of the following (decision for the owner; the ornament mechanics belong to the WP9 study lead, so this is only a flag to that study):
   - (i) a separate sound choice, or
   - (ii) a variant gesture.

   This also settles L1's note 4: the coulé and the harp gliss add unprinted notes. That is arguable as the player's ornament, but it should not be what an ordinary slide does.
2. **Judge both, or neither, by one rule.** Where the reading asks for legato, either a slide or a hand-over passes. Where it asks for detached, only a lift passes. Otherwise both feed the same "same touch" consistency. The lead's preference is *neither graded as right or wrong*: the owner says scoring is irrelevant to his playing, and WP11 will revisit this. But whichever is chosen must apply to both.
3. **One landing rule.** A landing is joined if the previous note is still sounding when it lands, or ended at most *J* ms before. *J* is a single tempo-scaled value, set by the D1951 measurement. It replaces the 25 ms ear gap, the 90 ms / 35 % window and the takeover's 120 ms. The prepared landing (D334) stays: it is a hand-over that arrived early.
4. **No re-grading after the sound.** `slideTaken` (D318) turns a slide that has already sounded as a slur into a graded hand-over. Under C, the sound decides: whichever articulation the player heard is what counts.
5. **Slide minimum.** At 8-10 px (about 1.5 mm), a rolled tap can read as a slide. Under C that would put an unintended slur in place of a re-attack, which is now audible. Raise it to about 5 mm, or tie it to the contact size (L3).

## The strongest objection, and the reply
*"On a keyboard, overlap is the strongest legato, and two thumbs overlapping is exactly that. The hand-over should be the slur on harpsichord, and the slide the lighter one."*
- On the physics of the keyboard, this is right.
- But it would make the meaning of the two gestures flip between instruments. A player who learns "slide = slur" on the violin would then have it reversed on the harpsichord.
- The game's whole proposition is that one pair of thumbs plays every instrument. A constant meaning per gesture is worth more than mimicking finger mechanics.
- The table already honours the keyboard's physics *inside* each cell: on harpsichord, the slide is realised as the longest overlap.

*Second objection:* the slide-ornaments are charming, and players may like them. Reply: the owner should hear before anything changes. That is what the prototype is for.

## Proposed prototype (for the coordinator's builders, once the owner says yes)
- **The page.** A listening and feel page with one short Bach line per family (violin, traverso, voice, harpsichord, organ, lute), played three ways:
  - all hand-overs (today);
  - all slides as C would play them;
  - a mixed phrasing: slur two, re-attack two.
- **Today's slide** as a fourth clip on harpsichord and organ.
- **Machine checks before the owner listens:** note counts, each part alone, A differs from B.
- No build in the game until the owner picks.

## Questions for the owner
1. Adopt the pair: slide = slurred, hand-over = legato re-attacked, lift = detached, with the same meaning on every instrument?
2. On harpsichord, organ, piano and harp, should an ordinary slide stop being an ornament (coulé, Pralltriller, Schleifer, mordent, gliss)? The ornaments would move to their own choice, decided in the ornaments study.
3. Should slides and hand-overs be judged alike, or neither judged?
4. Approve the touch measurement (D1951) and the consort-button fix (D1954) before any threshold changes (L3)?
