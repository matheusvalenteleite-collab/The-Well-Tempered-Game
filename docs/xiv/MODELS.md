# M1: how Bach builds and ends his fugues on several subjects

Done by the owner's first account (29 November 2026) at the owner's request, for `claude/xiv-completion`. The
question: in the fugues where Bach brings in further subjects, where are they first combined, how often, and what
happens between the full combination and the end? The answer is evidence for planning the missing part of
Contrapunctus 14, not a recipe.

## Method and its limits

- **Entries:** the hand-reviewed tables: `data/wtc/expert-entries.txt` for the 48 (Prout, Iliffe, Busoni, Ledbetter,
  D493) and `data/touch/aof-entries.txt` for the Art of Fugue (reviewed bar by bar, D707). Groocock's plan table of
  the fugues with subsidiary subjects (his p. 158; `data/wtc/groocock/general2.json`) and his I/4 permutations
  (p. 162) as a second reading.
- **Combinations:** counted by `tools/xiv/models.ts` (it runs on the study branch `claude/wtc-fugue-composition-1hbjfb`,
  whose notes and analysis it uses; usage in its header): a statement of one subject begun while a statement of another
  is still sounding. The lengths: the first subject's as settled (D163); a later subject's from the table's `len=`,
  else as the study's analysis first finds it. Lengths matter only at the edges (a statement ending a beat before
  another begins is not counted as combined), so the counts are good to a statement or two, the first bars exact.
- **Endings:** the last bars read from the notes (`tools/wtc/dump.ts`); pedal points from the study's finder,
  which finds about six in ten of those Ledbetter names, so "no pedal found" is weak evidence.
- Not included: the Ricercar a 6. It is a fugue on one subject (the Thema Regium), so it does not answer this
  question; it belongs with the endings of single-subject fugues, if needed later.

## The table

Bars and positions as a share of the piece. "All": every subject of the fugue sounding together.

| piece | bars | where each subject first enters | each pair first combined, and how often | all subjects together | bars from the last statement's end to the end |
|---|---|---|---|---|---|
| WTC I/4 (3 subjects, 5 voices) | 115 (2/2) | S1 b. 1; S2 b. 35 (30%); S3 b. 49 (42%) | 1+2 b. 35, 24 times; 1+3 b. 49, 22; 2+3 b. 49, 18 | from b. 49 (42%), 13 times; 67 bars after the first (58%) | 0.8 |
| WTC II/14 (3 subjects, 3 voices) | 70 (4/4) | S1 b. 1; S2 b. 20 (27%); S3 b. 36 (50%) | 1+2 b. 29, 5 times; 1+3 b. 36, 5; 2+3 b. 56, 3 | from b. 56 (79%; Groocock: 54), 3 times; 15 bars after the first (21%) | 1.4 |
| Contrapunctus 8 (3 subjects, 3 voices) | 188 (2/2) | S1 b. 1; S2 b. 39 (20%); S3 b. 94 (49%) | 1+2 b. 39, 11 times; 1+3 and 2+3 b. 148, 5 each | from b. 148 (78%), 5 times (148, 153, 159, 171, 183); 41 bars after the first (22%) | 2.4 |
| Contrapunctus 11 (3 subjects, 4 voices) | 184 (2/2) | S1 b. 1; S2 b. 27 (14%); S3 b. 97 (52%) | 1+2 b. 71, 3 times; 2+3 b. 97, 3; 1+3 b. 101, 7 | once, b. 178 (96%) | 0.8 |
| WTC II/4 (2 subjects) | 71 (12/16) | S1 b. 1; S2 b. 35 (48%) | 1+2 b. 48 (66%), 6 times | – | 2.3 |
| WTC II/18 (2 subjects) | 143 (6/8) | S1 b. 1; S2 b. 61 (42%) | 1+2 b. 97 (67%), 5 times | – | 4.7 |
| WTC II/23 (2 subjects) | 104 (2/2) | S1 b. 1; S2 b. 28 (26%) | 1+2 b. 28 (26%), 8 times | – | 3.5 |
| Contrapunctus 9 (2 subjects) | 130 (4/4) | S1 b. 1; S2 b. 35 (26%) | 1+2 b. 35 (26%), 7 times | – | 2.9 |
| Contrapunctus 10 (2 subjects) | 120 (4/4) | S1 b. 1; S2 b. 23 (18%) | 1+2 b. 44 (36%), 7 times | – | 1.9 |
| **Contrapunctus 14, the fragment** | 239 (4/4) | S1 b. 1; S2 b. 114 (47% of the fragment); S3 b. 193 (80%) | 1+2 b. 148 (62%), at 148 and 234; 1+3 b. 235 | not reached before b. 239 by this count | – |

**Corrected by F1 (X8):** subject 2 is 23 quarters plus its last note (114:2-120:1), not the 7½ used here. With it, 1+2 are combined five times (147, 156, 167, 180, 233) and **all three subjects sound together from 235:3 to 239:1** (`FRAGMENT.md`).

## Two ways of introducing a later subject

1. **Its own exposition first, the combination afterwards.** The new subject is stated through the voices alone,
   then combined with the first. WTC II/4 (S2 at 35, combined from 48), II/18 (61, combined from 97), II/14 (S2 at 20,
   combined at 29; S3 at 36), Contrapunctus 8 (S3 at 94, all three from 148), Contrapunctus 11 (S3's own section
   from 97, all three only at 178). Groocock's plan table shows the pattern for the 48's fugues with subsidiary
   subjects: a section on S1, then S2's entries (2, 2, 2), then 1+2 again and again with episodes between, a coda.
   His introduction to these fugues (p. 143): the new themes "get their own exposition as well as combination with
   the original subject"; that is what distinguishes them from extra countersubjects.
2. **Combined at once.** The new subject's first statement already sounds against the first: WTC I/4 (S2 at 35,
   S3 at 49), II/23 (28), Contrapunctus 9 (35). These fugues then combine the subjects throughout (I/4: all three
   together 13 times; five of the six possible orders of the three subjects, top to bottom, Groocock p. 162).

**Contrapunctus 14 is of the first kind**, and so far follows it closely: S1's long first section (bars 1-113); S2
introduced alone (its entries from 114 to 147: alto, soprano, bass, tenor, the table's 114, 121, 128, 135), then
combined with S1 (148, and the entries round 167-184); S3 introduced alone (193-226: tenor, alto, soprano, bass,
tenor, soprano, tenor, alto); then the combination begins (S2 at 233, S1 at 234, S3 at 235) — where the autograph
stops.

## What follows the full combination

In the two triple fugues of the first kind whose plan most resembles the fragment's:

- **WTC II/14:** all three together first at b. 56 (Groocock: 54), then twice more (61, 68), with episodes between
  (his plan: 1+2+3, EP, 1+2+3, EP, 2, 1+2+3, coda); the last 15 bars, 21% of the fugue.
- **Contrapunctus 8:** all three together first at b. 148, then four more times (153, 159, 171, 183), the last 41
  bars, 22% of the fugue.

So, in both, the full combination is the **final section's subject**: stated several times (three, five), in
different voice orders and keys, with episodes between, and occupying about the last fifth of the piece.
Contrapunctus 11 is the exception: its three subjects are combined in pairs through the second half, and all three
sound together only once, near the end (178). I/4 is of the other kind (combined from the start).

## How the fugues close

- **Shortly after the last statement:** from under a bar to under five bars (median about two) between the end of
  the last statement and the final chord. None of these fugues has a long free coda after the subjects are done.
- **The bass:** the dominant held or repeated before the tonic: Contrapunctus 8 (A held through b. 187, D at 188),
  Contrapunctus 10 (A a whole bar at 119, D at 120), WTC II/23 (F♯ a whole bar at 103, B at 104); a tonic pedal under
  the last bars of WTC I/4 (C♯ from b. 112; Groocock: the final cadence at 112, "decorated with suspension and
  appoggiatura").
- **Strettos at the end:** the final statements often overlap (I/4's last S1 in the top voice, with S3 entering below it at 107 and 108; Contrapunctus
  11's last statements of all three, 174-180), in keeping with the stretto climax the owner described on 12 October
  (II/5 in Groocock).

## What this suggests for the missing part (evidence, not a plan)

1. **The full combination is not a single moment.** Where Bach combines all the subjects of a fugue of the first
   kind, he does it three to five times, with episodes between, in different orders and keys, and it fills the last
   fifth of the piece. A completion that states the combination once and stops departs from his practice in these
   pieces.
2. **A rough length.** If the combination of the three subjects begins at bars 233-239 and the final section takes
   about a fifth of the whole, as in II/14 and Contrapunctus 8, the fugue would end around bar 290-300, some 50-60
   bars after the fragment. This is one data point beside the proportion arguments in the literature (Hughes: a
   fourth section of about 38 bars, reported by the blog; the completions in Kolneder's table add 40 to 78 bars, both second-hand from the blog) and
   assumes no fourth subject.
3. **A fourth subject changes the plan.** If the main theme of the cycle was to enter as a fourth subject, these
   models say it would first have its own statements (the first kind), then the combinations. None of the fugues
   here is a quadruple fugue, so the models do not say how long that would take; the mirror fugues
   (Contrapuncti 12-13) and the literature (phase 1) are the evidence there.
4. **The close:** a final group of overlapping statements, a dominant in the bass (held or a pedal) and a short
   tonic close, within a few bars of the last statement.

## For the owner

1. Whether these models (the triple fugues of the first kind: II/14, Contrapunctus 8) should weigh most in planning
   the missing section, or the literature's proportion arguments.
2. Whether the fourth-subject question can wait for the literature review (phase 1r) before any plan is drawn.
