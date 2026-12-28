# S4. Scoring: the spec for a builder (6 Dec; owner decided, D2085, D1981-D1983)

Builds on S3 (the design) and S1 (the code today). Supersedes S3 where they differ.

## 1. The score (D2085)
- **One whole-number %**: notes sounded right (pitch, order, on time) ÷ the piece's printed notes in the player's voice(s).
- **On time** is judged against the player's own local pulse (a tempo followed over the last few beats, as the band already follows him), not a metronome. Rubato and a slow passage cost nothing.
- A wrong note or a stray tap cancels one right note (floor 0), so random tapping cannot reach 100 %.
- **Removed:** points, streak bonus and multipliers, the letter grade, the final score (points × performance), SAME TOUCH and the articulation bonus (D1974), all banners in play, the crowd and failing a run (D1955; today BenchApp.tsx:835, step.ts:432), the four quality bars as numbers. SLIP_CROWD and the dead scoring code go (D1956 housekeeping).
- **The best:** one per piece, per voice, per speed (SLOW apart, D356). Old bests are not converted: they show once as "before WTC x.yy" and are replaced by the first new %.

## 2. During play (D1981)
- A **small ticking %** at the screen edge: right notes so far ÷ the whole piece's notes. It starts at 0 and climbs to the final %; a stray tap can take it down by one.
- Whole numbers only, no colour flashes, no sound, no text beside it (no words in play). It must stay out of every thumb zone (hit-tests at 932×430 and 667×375).

## 3. The end sheet (D1982), in this order
1. **The % against the best:** "87 %, best 85 %: +2", or "first time: 87 %".
2. **One strip of the piece, bar by bar**, carrying two layers so it is one picture, not two:
   - **this run's misses:** a faint mark on each bar with a missed or late note;
   - **the mastery map:** a bar is shaded once it has been played clean (every note right) in any run at that speed. It only grows. Beside it, "mastered: 41 of 72 bars". This is the long-fugue measure: progress that a whole clean run does not need.
3. **Up to three sentences of commentary in Glenn Gould's manner** (D1983, section 4).

## 4. The commentary in Gould's manner (D1983)
**The problem.** The sentences describe *this* run, so they cannot be things Gould said. Any sentence about the player's playing is newly written.

**Amended by the owner (6 Dec): "i meant something freer."** The lines are freely written in Gould's manner, not limited to things he verifiably said.
- **What they may do.** Use his wit and voice his known views on tempo, the pulse, counterpoint, the inner voices, the piano as against the harpsichord, and recording against the concert hall, applied to this run. For example, a remark that the player let the alto speak, or that the tempo would suit a studio rather than a hall. Style guide: docs/coordinator/GOULD-VOICE.md §3 (long and looping, a dry hinge, a contrarian opening, mock-pedantic words used half-seriously).
- **The one guard.** They are presented as **"in the manner of Glenn Gould"**: never in quotation marks, never "— Glenn Gould", never as something he said. This is the same practice as the CPE Bach commentary (COORDINATOR.md §6).
- **The optional quotation is dropped** unless the owner asks for it again. If it ever returns, it uses only items GOULD-VOICE.md §2 marks as verified, in quotation marks, with the source on a tap.

**Where the content comes from.** Data the game already has: loudness by passage (subject entries against episodes), slides against hand-overs, the player's own ornaments, the tempo curve (where he slowed or pressed), and the bars mastered this run.

**How it is made.**
- **No live text generation.** A fixed bank of lines, one set per kind of fact (e.g. "episodes much softer than entries"), each with slots for numbers or bar ranges.
- The bank is written once, from the voice sheet, by an Opus session, since the owner will read it.
- Every line is checked against GOULD-VOICE.md §4 ("What he would never say"):
  - no applause or contest talk;
  - no claim to be a real quotation, and no invented biographical anecdote presented as fact;
  - at most one "!".
- **Opinion is allowed; grading is not.** A line may take a view of the playing as he might (a tempo he would have chosen, a voice he would have brought out). It never praises or blames the % or the best: he disliked the concert as contest.
- **The owner approves the bank** on a reading page before it ships. That is a text change, not a sound change, but he chose the voice.
- **Choosing the lines:** pick the three most marked facts of the run, each over a threshold; if none clears its threshold, show fewer. Never repeat the same line in two consecutive runs of one piece.

## 5. Tests the builder adds
- The % on scripted runs: a perfect run gives 100; every note late beyond the pulse window gives 0; random taps on a 100-note piece stay under 10.
- Nothing ends a run early.
- No banner text in play (extend T-WORDS, D1940, if built).
- The mastery map only grows.
- Every commentary line in the bank passes a word check: no quotation marks; the attribution reads "in the manner of Glenn Gould"; no forbidden words (applause, ...).

## 6. Order of work
1. The % and the removals (one builder).
2. The ticking %.
3. The end sheet with the strip and the map.
4. The commentary bank: an Opus writer, then the owner's reading page.
