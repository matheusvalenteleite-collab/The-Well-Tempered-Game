# L1. How legato works today (code, dev branch, 6 Dec)

Written by a Sonnet helper and condensed by the lead. Not read in full: intention.ts, bow.ts, wind-art.ts, chip.ts release, and the rows D1383, D1472, D1405 and D1124. Where those are mentioned below, the source is code comments.

## The hand-over (`src/bench/game/play.ts`, `play()`)
- **When it counts as joined.** Another thumb on the track still holds a sounding note, or the previous note's lift came at most `GLENN.joinGapMs` = 25 ms before this landing (D376). If iOS cancelled the touch, the allowance is wider: up to the legato window, max(90 ms, 0.35 × the note's length) (D289, D329).
- **An early landing** while the other thumb holds is PREPARED and silent. It sounds on the other thumb's lift, as a pull-off (`prepareFor`, D334). Checked by the lead: `prepare: true` is live and `slurNext: false` (slurNext is only CLASSIC, i.e. before 1.52).
- **What it sounds like, by family:**
  - Harpsichord and piano: the old note rings on for 0.03 s at least and 0.4 s at most (0.25 s on piano). Inside a slur, its taper is 0 to −4 dB.
  - Harp: a fresh pluck, with the old string ringing on.
  - Bowed strings: a new bow; with the free bow, a slur (D1472).
  - Voices: a soft new syllable (`rearticSoft` 0.35).
  - Tongued winds and brass: the old note stops 30 ms later (D1405).
  - Synths: retrigger.
  - Guitar: a left-hand hammer-on or pull-off (D1063).
- **How it is judged.** It is the only join the game judges, through `askJoin` and `sense.judge`:
  - where the reading asks for legato or for detached, the hand-over passes or fails against that;
  - otherwise it is judged on consistency with the player's own touch.
  - A pass gives `artChain`, a small articulation bonus, and "SAME TOUCH ×N". There is no legato bonus as such (D325).

## The slide (touch-input `move` → `trySlide` → `src/bench/game/slides.ts`; rule D486, with D271 and D488)
- **When it counts.** The thumb arrives after travelling max(8 px, half the drawn interval), or lands on the next note's block.
  - TOO FAR: travel beyond the interval plus max(2 rows, the interval).
  - TOO EARLY: the slide starts before 35 % of the way to the next note, or more than 250 ms before it.
  - TOO LATE: past 450 ms.
  - Confirmed once the thumb has settled for 40 ms.
- **What it can't do.**
  - It goes one way only; to turn back, the player lifts (D271).
  - A repeated note cannot be slid to.
  - A chord cannot slide.
  - On a note, a shake wins over a slide.
- **Slide-in from silence** reaches the melody's first note from at least 0.75 rows away (D488).
- **`slideTaken` (D318).** If the other thumb lands within 120 ms on the note a drifting thumb has just slid to, the slide is re-counted as a graded hand-over.
- **What it sounds like** (`slide-sound.ts`, `slideSoundFor`):
  - Bowed strings and voices: a real glide of 25-85 ms. With the speed setting, the glide follows the thumb's speed (D1072-3).
  - Brass: a lip slur. Flute: an 8 ms slur.
  - **Harpsichord and organ:** a *notated gesture* chosen from the interval: a coulé that fills a third or more with scale steps, a Pralltriller on a step, a Schleifer on a third; the organ gets a mordent (D486, D501, D520-522).
  - Piano: a level-only hairpin, or an acciaccatura or turn.
  - Harp: a fresh pluck, or a gliss from a fourth up (D1124).
  - Chip and synths: an arpeggio or glide.
  - Notes under 200 ms get a plain legato.
- **A slide opens a slur** (`SlideSlur`) that runs to the next strong beat or for 8 notes.
- **How it is judged.** It counts as joined and keeps the chain, but it is **never judged**: no articulation bonus, no consistency check, no timing grace, and it does not feed the band's timing.

## Already visible (the lead's notes)
1. **The two are not two legatos in sound.** On strings, voices and winds, a slide is a true slur and a hand-over is a re-attack: the split the sources recommend (L2). Checked by the lead: under the default setting (`auto`, slide-sound.ts:85), every family except bowed strings and voices gets the D486 gesture table. On harpsichord and organ, the instruments the owner plays most, a slide is an *ornament* (coulé, Pralltriller, Schleifer, mordent), not a joining. And on harpsichord, a hand-over is overlegato. So on the keyboards, mixing slides with hand-overs today mixes *ornamented* joins with plain ones.
2. **Judging is lopsided.** Hand-overs are graded; slides are free. A player mixing the two is judged on only part of the line, and `slideTaken` can turn a slide into a graded hand-over after the fact.
3. **Several rival readings of one landing:** the prepared landing, slideTaken's 120 ms, the 25 ms ear gap against the 90 ms / 35 % window. They should be one rule.
4. **To check against the standing rule "never add notes":** the coulé and the harp gliss fill in notes that are not printed. They are presumably allowed as the player's own ornament (D486, D1124); confirm before the design leans on them.
