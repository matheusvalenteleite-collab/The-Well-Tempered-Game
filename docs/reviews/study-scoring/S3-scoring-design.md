# S3. What the score should be (design, the study lead, 6 Dec)

Builds on S1 (the score today) and S2 (how others judge; thin, many claims unverified). This is a proposal for the owner. Nothing here is built.

## The diagnosis
The owner says scoring is "highly irrelevant to when I play". The audit explains why.
- **The score rewards what he does not care about** and ignores what he does.
  - **The final score.** It is points × performance %, so the saved best is a number about 10 times the note count. It cannot be compared across pieces and says nothing a player can feel.
  - **Points come from many sources:** a streak bonus up to +50 %, articulation bonuses (SAME TOUCH, capped at 30 %), subjects, cadences and reading.
  - **Things that earn nothing:** loudness, sway, the player's ornaments and slides. A slide even breaks the LEGATO banner. Overholding into a rest is punished, which penalises a lingering legato.
- **The crowd still ends runs** (BenchApp.tsx:835, step.ts:432). That contradicts D1955 and the accepted "remove the crowd".
- **The display is busy:** banners in play (NOTE STREAK, CON FUOCO, LEGATO ×n, SAME TOUCH ×n), a letter grade, points, a final score, a best, and four bars.

The underlying mistake is a category error. Most of the score treats *expression* as something to be graded. Since D1383 the game's own stance is that expression is free. Once that is accepted, a score can honestly measure only what the piece itself fixes: the notes, in order, at their place in the player's own pulse. Everything else is the player's interpretation. The most a score can do there is *describe* it; it cannot judge it. S2's two strongest points agree:
- teachers and juries mark a whole performance, not a tally of errors;
- automatic judging of expression is unreliable.

## The recommendation: one number, the piece played
**What counts.** One whole-number per cent: the share of the piece's notes the player sounded correctly.
- *Correctly* means the right pitch, in the right order, and on time.
- *On time* is measured against the player's own local pulse (a tempo followed over the last few beats), not against a metronome. Rubato, agogic lean and a slow passage cost nothing; a note that is out of place costs something.
- A wrong note or a stray tap cancels one sounded note, so playing everything at random cannot reach 100 %.
- Nothing else enters it: no streaks, no articulation bonus, no subjects or cadences, no loudness, no ornaments.

**During play.** Nothing by default: no banners, no meter, no number. The owner plays for the music, and "no words drawn in play" points the same way. If a quiet sign is wanted, a small whole-number % that ticks up one at a time at the screen edge (S2: the goal gradient).

**At the end.** One sheet, in this order:
1. The % and against your best: "87 %, best 85 %: +2", or "first time: 87 %".
2. A strip of the piece, bar by bar, faintly marking where notes were missed. This is what a teacher would point to, and it tells the player where to practise.
3. At most three plain sentences *describing* the playing, never grading it. For example: "You played the episodes much softer than the subject entries." "Most joins in the second half were slides." These come from data the game already has (loudness, slides against hand-overs, ornaments, tempo curve).

**The best.** One per piece, per voice, per speed (SLOW stays apart, D356). Old bests are converted once to the new %, or shown as "before 2.xx".

**What goes:**
- points, streak bonus and multipliers;
- the letter grade;
- the final score (points × performance);
- SAME TOUCH and the articulation bonus;
- the banners in play;
- the crowd and failing a run;
- the four quality bars as numbers (the bar strip and the sentences replace them).

**Why 1 % steps feel like progress.** On a 600-note fugue, 1 % is 6 notes: one clean bar more than last time moves the number. On a short piece, 1 % is a note or two. The number moves exactly when the player's mastery does.

## Alternatives
- **B. Two numbers:** notes % and in-time %. This is more information but splits attention, and the owner asked for one %.
- **C. A mastery map that only grows.** A bar is "mastered" once it has been played clean in any run, and the piece shows its % of mastered bars (Rocksmith's ledger). It suits long fugues, where whole runs are rare. It could sit beside A on the end sheet without replacing the best %. This is a decision for the owner.

## The strongest objection
*"A % of correct notes is the very accuracy-counting that made scoring feel irrelevant."*
- Today's score is irrelevant because it mixes accuracy with bonuses for things the player does not aim at and penalties for what he does freely.
- Accuracy on its own, measured against his own pulse, is the one thing every player of a whole Bach piece does aim at: getting through it, every note in place.
- If even that bores him, the game should show *nothing* (option D: no score at all, only the bar strip and the sentences). That is also coherent, and the owner can choose it.

## Questions for the owner
1. Should the score be one whole-number %, the share of the piece's notes played right and in time against your own pulse, with everything else removed: points, grade letter, streaks, banners, articulation bonus and crowd?
2. During play, should there be nothing at all, or a small % that ticks up?
3. At the end, should there be a bar strip of misses and up to three describing sentences?
4. Should there also be a mastery map that only grows (C)? Or no score at all (D)?

## The owner's answers (6 Dec)
One % only: yes. During play: a small ticking %. End: all four (the % against the best, the strip of misses, three sentences, and the mastery map). The sentences are to be "done by Glenn Gould". Logged as D2085, D1981-D1983; the build spec is S4-scoring-spec.md.
