# Inventions BWV 772-786: findings against GENERAL-RULES

**Main finding: in the Inventions the subject governs the touch.** Subject (and second-theme) statements make up 50-65% of all notes in 772, 775, 776, 778, 780, 782 and 783, far more than in the preludes. So rule S (the subject played alike at every entry) comes first, and the figure rules only cover what is left. Example: 772's motive starts after a 16th rest, so "slur in pairs from the beat" would cut it in half; rule S keeps the motive whole.

**Rules that held**
- Leaps detached and quick stepwise pairs slurred: these hold everywhere outside the subjects.
- The two voices contrast in touch: holds in 772, 779, 784, 785 and 786.
- Hold-over on broken chords: central in 784 (275 notes, 356 counting the subject) and in 783 (122). This still needs `holdOver` in the format.
- Lean on the downbeat: strongest in the one-beat dance metres, 3/8 (774, 775, 777) and in 9/8 and 12/8.
- Written-out ornaments slurred as one gesture: 777 (32nds), 785 (turns), 776 (the triplets in bar 32).

**Rules that were weaker or failed**
- Voice contrast is weak where the voices already differ by rhythm (776, 780 and 783: a slow cantus against running notes).
- Voice contrast does not apply in the canons, where both hands play the same line.
- In the gigue (781) nearly every note is either a leap or a step, so "leaps detached" gives no shape on its own. The shape has to come from lean and breaths.

**New rules**
1. **Inversion:** an inverted entry takes the same slur places as the subject, mirrored (772 has 19 inverted entries).
2. **Canon:** the follower copies the leader's articulation note for note. This covers 287 notes in 773 and 119 in 779.
3. **Syncopation:** a syncopated note is held full or joined to the next, never shortened (777: 32 notes, plus those inside the subject).

**Gaps in the data**
- The Inventions carry no ornament list, so the print's trills and mordents are missing (Art of Fugue and Goldberg have them).
- Invention 6 (777) has no repeats.

**Not verified**
- Bach's own slurs and ornaments in P 610, piece by piece.
- The exact "cantabile" wording of the 1723 title page.
- The second-hand report of a slur joined to a mordent in Invention 3.
- All dance labels ("gigue", "pastoral", "passepied").
- The bar where Invention 6's first half ends.

**Reproducing the counts:** the counting scripts are outside the repo, in /tmp/claude-0/s/452813911466/scratchpad (`rules.py` and `recipes.py`, output in `inv-counts.out`).
