# C1, the combination test: design

Written by the owner's first account (29 November 2026) so that the Pro sessions can build it; to be copied onto
`claude/xiv-completion`. The question it answers: which simultaneous combinations of the fugue's subjects are good
counterpoint by the project's own judge, whether the combination the literature describes (the three subjects with
the Art of Fugue's main theme, after Nottebohm 1881) comes out, and whether it is the only one.

## 1. The subjects

Read from the notes, never typed by hand: each subject's "read here" statement in `data/touch/aof-entries.txt`
(`== bwv1080-14`: S1 from bar 1, bass; S2 from bar 114, alto; S3, B-A-C-H, from bar 193, tenor), its length as the
table gives it. S4: the main theme as Contrapunctus 1 states it (`== bwv1080-01`, "read here"), and every other
form the literature proposes for the fourth subject (its rhythm in the proposed combination, inverted or not):
these come from the L-reports, each with its source, and from the existing completions' own combinations (Tovey,
Riemann: L1'). A subject is a list of (onset, duration, spelled pitch) in quarters from its first note.

## 2. What is searched

- **Pairs first.** For every ordered pair (A, B): B's onset against A's, in steps of a half note (the fragment's
  pulse; quarter steps as a second pass for the pairs that pass), from B starting a whole subject earlier to a whole
  subject later; B transposed by every interval the fragment's entries use relative to A (the entries' degrees in
  D minor: tonic and dominant levels, i.e. unison, fourth, fifth and their octaves), straight or inverted (the
  inversion as the fragment inverts S1: about the axis its inverted entries use; the other subjects likewise if the
  literature proposes it), B above or below A.
- **Then threes and the four.** Only from pairs that pass, assembled so that every pair in the set is consistent
  (onsets and transpositions agree); each set judged whole (section 3).
- **Then the orders.** For each passing set of four: the 24 orders of the voices (which subject in the bass, which
  on top), each placed in the fragment's ranges (the voices' lowest and highest notes in bars 1-239, an octave's
  shift at most from the subject's own register). The literature's claim is invertibility: report how many of the
  24 orders pass, and which.

Expect thousands of pairs and few survivors; prune early.

## 3. The judge

- **Each pair of lines:** the project's two-voice judge, `evaluateCounterpoint` (src/wtc/counterpoint.ts, D119)
  with Bach's licences (`withLicences`, src/wtc/licences.ts, D132), the lower line as the given voice, the upper
  judged; then the other way round, the union of the faults counted once. The bar, the beat and the phase from
  Contrapunctus 14's metre.
- **The whole:** on every strong beat (each half note), the sonority of all sounding voices read as a chord of the
  kinds the judge knows (triads, sevenths); a fourth counts as a dissonance only against the lowest sounding voice
  (the known fault in `isConsonant`, audit fault 6 in docs/wtc/COMPOSE.md: in four voices a fourth between upper
  voices is consonant); parallel fifths and octaves between any two voices, the outer voices weighted more.
- **The score:** faults (errors) first, then warnings (licences used), then a mild preference for combinations that
  begin together or within a bar (the fragment's own habit, to be checked in F1).

## 4. Calibration before any verdict

A judge that condemns Bach is wrong, not Bach (the fugue study's rule, D39, D119). Before ranking anything:

1. **The fragment's own combinations** pass: S1 with S2 (bars 147-150, 167-171, 180-184), S1 with S3 (233-237),
   S2 with S3 (233-237), as F1 and the entries table give them. Any fault there is a rule to relax, recorded.
2. **Bach's quadruple counterpoint elsewhere**, as a sanity check: the mirror fugues' combinations
   (Contrapuncti 12-13) pass in every order Bach uses.
3. **The existing completions' combinations** (Tovey's, Riemann's, from L1'): what the judge says of them, as
   information, not as a verdict on them.

## 5. Output

- `tools/xiv/combine.ts` (the search and the judge), `tools/xiv/subjects.ts` (reading the subjects from the data).
- `data/xiv/combinations.json`: every passing set with its offsets, transpositions, inversions, orders, faults.
- `docs/xiv/COMBINATIONS.md`: the calibration (section 4), then the ranking: the literature's combination (found?
  its rank? which of the 24 orders pass?), the other passing combinations of four, and the best of three where four
  fail. Every combination given with bar-and-beat offsets and the notes of its first strong beats, so it can be
  heard and checked.
- A test (`test/xiv-combine.test.ts`): the fragment's combinations pass; a planted parallel fifth fails.
- Afterwards, a listening page is cheap (the game plays any notes): the top combinations as audio, for the owner's
  ear (the game's rule: no sound decision without listening).

## 6. Not in C1

Where in the missing section the combination stands, what leads to it, its key: that is phase 4r, with the
literature (1r), the fragment (F1) and Bach's models (M1) in hand.
