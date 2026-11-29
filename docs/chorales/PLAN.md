# The chorale library: plan

> The conception of the chorale mode itself (what the library is for) is in `CONCEPT.md` (C4):
> levels top-down, judgement by idiom and comparison, not a checker as in the Fux mode.

Owner's brief: a Bach Chorales mode, built on chorale harmonization in the figured-bass tradition.
For now, no generator. First an intelligent, well-parsed, informative library of the material, so
that the principles, patterns and habits are known before anything is generated. **Bach is the
last word** (C1).

## Sources

| corpus | what it is | form | status |
|---|---|---|---|
| **Bach, 371 chorales** | The four-part chorales collected by C. P. E. Bach and Kirnberger (Breitkopf 1784-87), in the Breitkopf numbering. Sapp's edition is checked against Dörffel's 4th edition (c. 1875). No. 150 is not four-part and is absent, so there are 370 files. | Humdrum `**kern`, CC BY-NC-SA 4.0 | vendored, parsed, validated |
| **Kittel, 24 chorales** | J. C. Kittel, *Vierundzwanzig Choräle mit acht verschiedenen Bässen über eine Melodie* (Offenbach: André, 1811; ed. Rinck). Each melody has 8 figured basses (Nos. 23-24 have 9): 194 basses. | engraved PDF (Dorico), read from its vector glyphs; exported as MusicXML | extracted (0 issues), machine-checked (98.6%), not yet proofread by eye |

The two corpora have different roles:

- **Bach** is the authority. He gives one harmonization of each melody, with all four voices written.
- **Kittel** teaches the method: one melody with many correct basses, figured, the inner voices left to the player. He was Bach's pupil (1748-50).

Where they disagree, Bach decides (C1).

## Layers of the library

Each layer is built by a script from the layer below it. Nothing is typed in by hand, and every
derived fact can be traced back to the source.

1. **Sources** (`data/sources/`): the vendored files, unchanged, with their provenance.
2. **Parsed notes** (`data/chorales/bach/`, `data/chorales/kittel/`): the notation as written.
   - Spelled pitches and exact durations.
   - Fermatas, ties, repeats and sections.
   - For Kittel, the figures as stacks: each row has its interval, accidental, stroke,
     continuation and extender, editorial brackets, and its onset.
   - *Done for Bach; done in first pass for Kittel.*
3. **Analysis** (next): computed facts. Each one is labelled as a reading, not a source fact.
   - *Verticalities*: every onset where any voice moves, giving the four pitches, the intervals
     over the bass, and the **figures derived from Bach's voices**. The figures make Bach and
     Kittel comparable in one vocabulary.
   - *Phrases and cadences*: the phrases come from the fermatas. Each cadence is classed by its
     bass motion, its figures and the melody's final interval, and the key of each cadence is
     recorded.
   - *Chord and key reading*: kept modest, in figured-bass terms first (the bass plus its
     figures, and the scale degree in the local key). Roman-numeral labels come only as a
     secondary layer.
   - *Non-chord tones*: passing notes, neighbours, suspensions (preparation, dissonance,
     resolution), anticipations and appoggiaturas, per voice.
   - *Voice-leading events*: parallel and hidden fifths and octaves, crossings and overlaps,
     spacing, doublings, the resolution of leading tones and sevenths, and ranges.
4. **Knowledge** (after that): statistics and patterns over the analysis.
   - Recurring progressions, cadence formulas, suspension habits, and how the bass moves under
     each melodic gesture.
   - For each Kittel melody, the eight basses compared with each other and with Bach's setting
     of the same melody, where the 371 contain one.
   - These are written up as rules in the manner of `docs/fux/rules.md`. Each rule is grounded
     in counts over Bach and illustrated by numbered examples. No rule may contradict Bach's
     practice (the analogue of D39).
5. **Game** (later): a chorale browser and listening, figured-bass realization tasks against
   Kittel's basses, and "write a bass for this melody", compared with Kittel's eight and with
   Bach. There is no generator until layer 4 is understood.

## Order of work

1. ~~Vendor and parse Bach; validate (0 errors).~~ Done. The findings worth a look against the
   Breitkopf scan are three notes outside the usual ranges (nos. 133, 194, 197) and four
   fermata irregularities (nos. 121, 202, 252). They are listed in `data/chorales/bach/VALIDATION.md`.
2. ~~Kittel extractor; pilot on No. 1 (100% consistent); first pass over the book.~~ Done. There
   are 48 extraction issues in 10 chorales (`EXTRACTION.md`), and the harmonic cross-check
   agrees at 96.3% of onsets (`CHECK.md`).
3. ~~**Finish Kittel**~~ Done.
   - 0 extraction issues. The fixes:
     - a bar grid shared by the staves (empty bars carry no rests);
     - chords in the bass;
     - flat beams drawn as rectangles;
     - flags attached through their stems;
     - grace notes;
     - staves identified by their labels, with the melody reprinted for No. 21 [8];
     - row-aware figure columns, with measured spacing.
   - Cross-check at 98.6%. Every disagreement is classed, and only 3 remain unexplained by
     the music.
   - Bars numbered, and checked against every printed bar number. Phrases come from the
     fermatas; the bar-form repeat structure comes from the repeat signs.
   - MusicXML for all 24, read back note for note by an independent parser (music21).
   - Finding: the small notes of the melody are passing notes in the time of the note before
     them (Kittel's figures show it).
4. ~~**Kittel-Bach concordance**~~ Done (`CONCORDANCE.md`, `data/chorales/concordance.json`).
   - 22 of Kittel's 24 melodies are among Bach's 371, in 77 settings; 25 of those settings are
     in Kittel's key.
   - Not there: No. 16 *Ach, wie heilig ist der Ort* and No. 22 *Das Jesulein soll doch mein
     Trost*.
   - The match is made on the notes, which catches tunes under other texts and keeps apart
     texts sung to other tunes:
     - Kittel's *Nun freut euch* is Bach's *Es ist gewißlich an der Zeit*, not his no. 183;
     - *Mir nach* is *Mach's mit mir, Gott*;
     - *Ach Herr, mich armen Sünder* is *Herzlich tut mich verlangen*;
     - *Lobe den Herren* is *Hast du denn, Jesu*, as a variant.
5. **Analysis layer**. Begun over Bach (`data/chorales/bach/analysis/`, `BACH-COUNTS.md`):
   - Verticalities with figures derived from Bach's voices, both literal and in period
     abbreviation: 30,050 onsets, 17,980 of them on the beat.
   - Phrases, and cadences with a first classification.
   - Consecutive fifths and octaves: 18 inside phrases in 370 chorales, 17 of them involving
     passing notes off the beat.
   - Kirnberger's categories (C3, `KIRNBERGER.md`), applied to every sonority:
     - the fundamental chord (triad or seventh chord) and its root (the fundamental bass);
     - the part each voice plays in it, or the kind of incidental dissonance it is;
     - how each seventh is treated.

     All 30,050 sonorities are read. The tests are marked for checking against his text, which
     could not be reached yet.
   - The same reading over Kittel's 194 basses (`data/chorales/kittel/analysis/`). Each
     fundamental chord is built from the bass, its figure as a continuo player reads it, and
     the melody.
   - Kittel against Bach (`KITTEL-BACH.md`): each melody note is aligned with its note in Bach's
     soprano, and the fundamental chords under the two are compared.

     | comparison | same root | same root at cadences |
     |---|---|---|
     | Kittel's basses against Bach's settings | 53% | 75% |
     | two of Bach's own settings of one tune (benchmark) | 69% | 86% |

     Kittel's bass [1] is the closest to Bach (59%); agreement falls slowly with the number of
     the bass ([8] 50%, [9] 45%).
   - Doubling, spacing, the leading tone and melodic intervals in Bach (`BACH-COUNTS.md`).
6. **Knowledge write-up**: first draft in `PRINCIPLES.md`, generated by `tools/chorales/principles.py`.
   It gives eight groups of observations, each with counts and examples linked to the Breitkopf
   1784 print:
   - the fundamental bass;
   - the seventh;
   - suspensions;
   - where the incidental notes are;
   - the leading tone;
   - cadences;
   - consecutive fifths and octaves;
   - the lines.

   For the owner to read and correct before any of it becomes a game rule.

## Open questions for the owner

- **Licence.** Sapp's Bach encoding is non-commercial and share-alike. That is fine for a free
  game, but the chorale data could not go into a commercial product without being re-encoded.
- **Repeats.** Should analysis count a repeated *Stollen* once (as written) or twice (as sung)?
  The library keeps both orders.
- **Modes.** The library keeps Sapp's modal labels (dorian, mixolydian, phrygian). Should the
  analysis read such chorales modally, or tonally in the key of their cadences?

## After the library: the first level of the mode

- Level 1, the cadence plan (`CADENCE-PLANS.md`, `data/chorales/cadence_plans.json`). For each
  phrase end of Bach's 2,277, the context is how the melody closes, where the phrase stands, and
  the mode; Bach's cadence chords are counted per context, with examples. For Kittel's 24
  melodies, his basses' cadence chords stand beside Bach's at each phrase end.
- Level 1 on screen (C5): "Chorales" in the voices selector. Kittel's 24 melodies, with a cadence
  choice at each fermata, Compare, and playback. The data are in `data/chorales/level1.json`
  (from `cadence_plans.py`); the tests are in `test/chorale-level1.test.ts`.
- Fixed while building it: a fermata written on the second half of a tied note was lost when the
  ties were merged (Kittel No. 23's last phrase; 13 phrase ends in Bach). It now belongs to the
  note, and the counts are regenerated.

## The generator (Phase A, October 2026)

The owner's brief: from a chorale melody, several settings in the manner of Kittel's eight basses,
built top-down by the levels of `CONCEPT.md`. Steps: (1) cadence plan, (2) a chord under every note,
(3) the bass and its figures, (4) inner voices, (5) diminution, (6) lock and regenerate in the lab.

- Steps 1-2 built: `src/chorale/generate/` (plan, chord chain sampled exactly under the plan, eight
  settings chosen to be likely and far apart), training data `data/chorales/generator/bach-events.json`
  (`tools/chorales/generator_data.py`), tests `test/chorale-generate.test.ts`, report
  `docs/chorales/GENERATOR.md` (`npm run chorales:generator`). Measured on unseen melodies only.
- Step 3 built: the bass and its figures (`bass.ts`: a chain of bass degree and position given chord,
  melody, phrase place and the bass before; no parallel fifths or octaves with the melody; octaves by
  the likeliest line; figures from chord and position, `theory.ts`). Chords and bass are drawn together
  (`joint.ts`). The settings of Kittel's 24 melodies are written as MusicXML for listening and comparison
  (`data/chorales/generator/musicxml/`, `tools/chorales/generator_musicxml.py`).
- Step 4 built: the alto and tenor (`voices.ts`: under every chord, every (alto, tenor) completing it;
  costs in bits from Bach's habits, the level-5 tables of `src/chorale/level5.ts` and the moves of his
  inner voices; the cheapest path, or drawn for variety; `slots.ts` reads the generator's settings and
  Bach's chorales as level 5's slots). Judged by the game's own `judge()`; report
  `docs/chorales/GENERATOR-VOICES.md` (`tools/chorales/voices_report.ts`); four-part MusicXML of the
  generated settings and of Kittel's own basses (`data/chorales/generator/musicxml/satb_*.mxl`).

- Step 5 built: diminution (`diminution.ts`: a passing note, neighbour, suspension or anticipation on
  the alto, tenor and bass, the kinds and their writing those of `src/chorale/level6.ts`; where Bach
  puts them learnt from his 370 chorales reduced by `level6.ts reduce`; the three voices chosen
  together, the surface they make costed by its rarity in Bach; drawn as often as Bach chooses).
  Report `docs/chorales/GENERATOR-DIMINUTION.md` (`tools/chorales/diminution_report.ts`); the four-part
  MusicXML files are now embellished.
- All 370 of Bach's chorales are read as slots (Kirnberger's reading of each chord; a passing bass is
  marked so), not only the 177 whose every on-beat bass is a chord tone.

### Decisions of the generator (G series; the C series is the chorale mode's)

- G1. The generator learns from Bach alone; Kittel's basses are its benchmark, never its training data,
  and every measure is taken on melodies the models have not seen (`GENERATOR.md`).
- G2. Variety by Kittel's measure: the eight settings are drawn at T = 0.8, the likelier half kept, a
  different cadence counting as three chords; the bass prefers steps (w = 2) to reach Bach's rate of
  stepwise motion. The only settings chosen by looking at Kittel.
- G3. One judge (owner, 11 October 2026): the generator's criterion is the game's (`level5.ts`), and in
  the chorales Bach is the last word, with no errors, only warnings of varying gravity. The generator
  costs every warning by its rarity in Bach's own chorales; parallel fifths and octaves (similar
  motion, as counted in Bach) and the augmented second are the gravest.

### Bach's exceptions (the owner, 11 October 2026)

Rarity has several sources (avoided, marked, a rare opportunity, a slip), and a generator costed by
rarity alone treats a parallel fifth and an expressive licence alike. The plan: X1 a map of surprise
over the 370 chorales; X2 each moment sorted by its source (avoidance, markedness, position, text,
the print); X3 the owner's ear as ground truth; X4 a catalogue of Bach's licences with their
occasions; X5 a "daring" control in the generator using them where their occasion is; X6 measured
against Bach's profile of surprise and by blind listening; X7 the Atlas's "Bach does the unexpected".

- X1 built: `tools/chorales/surprise_report.ts` → `docs/chorales/EXCEPTIONS.md`,
  `data/chorales/generator/surprise.json` (every choice's surprise, each tune held out), and the
  rating page for X3 (`tools/chorales/exceptions-page.html` → `data/chorales/generator/exceptions.html`,
  published as an artifact whose ratings Claude reads back).
- X3, first round rated (`docs/chorales/EXCEPTIONS-RATINGS.md`): Bach's licences are harmonic; surprise at
  the inner voices and embellishments was the models' miscalibration. Ratings are first impressions.
- Round 2 (11 October 2026):
  - the modal context tried in the plan, chord and bass models (the edition's mode and the melody's last
    degree) made every level worse on unseen tunes, the modal chorales included, and is not used; a
    surprise in a modal chorale is marked as a possible modal idiom instead;
  - the voice search's costs split into three weighted groups and calibrated on Bach (surprise at his
    voicings 1.70 -> 1.31 bits on held-out chorales; `voices.ts` CALIBRATED, for measuring; the
    generator keeps its stricter weights for writing);
  - X1 gains a level for dissonant sonorities (the whole stack over the bass, among Bach's dissonances);
    the chord the owner pointed out (no. 295, bar 5, a diminished seventh of F♯ minor) is among its most
    surprising; chords are now described by their spelled root and kind;
  - X4, a first catalogue of licences (`docs/chorales/LICENCES.md`, `tools/chorales/licences_report.ts`):
    eight categories over the 370 chorales with their occasions; the augmented sixth is absent from the
    chorales as a chord; the second rating page "Bach's Licences" (34 examples) asks: immediately special,
    or beautiful in an ordinary way.
- X3, round 2 rated (`docs/chorales/LICENCES-RATINGS.md`, 11 October 2026): the licences are chromatic
  (chromatic bass lines 4 of 4 special, distant diminished sevenths 5 of 6, mixture 3 of 4); remote cadences,
  incidental dissonances and once-found sonorities are mostly ordinary. Two flat seconds flagged as misread:
  the global key read where the local key or the Phrygian mode governs. Next: a local key for the readings,
  the catalogue narrowed to the chromatic licences, then X5. The owner's note: think motivically and
  imitatively too.

### After the second ratings: local keys, the narrowed catalogue, daring, motives (11 October 2026)

The owner asked for all four steps in order, without conferring.

1. **Local keys** (`src/chorale/generate/keys.ts`, `docs/chorales/KEYS.md`, export
   `data/chorales/generator/local-keys.json`): regions confirmed by phrase closes (an HMM over the 24
   keys), applied chords inside them; a full close (V-I at a phrase end) establishes its key, as
   Kirnberger reads it (Kunst I, pp. 95-96; the chorale session's C31 divergence, resolved this way);
   every chorale ends at home. 95% of phrase ends fall on the local tonic or dominant; 1207 of 1233 full
   closes on the local tonic (the chord before the close taken from every on-beat chord, the soprano
   holding or not: the chorale session's residue). The owner's two flags read right. The chorale session imports the
   export (C31) to decide its open cadence classes.
2. **The catalogue narrowed** (`docs/chorales/LICENCES.md`, tests in `src/chorale/generate/licences.ts`):
   chromatic bass lines, the Neapolitan (2: the 57 flat seconds were home-key and Phrygian misreadings),
   mixture in a major region, diminished sevenths of another degree, applied dominants that go
   elsewhere, closes in distant keys, phrases ending on a dissonant chord. Of round 2's examples, 11 of
   15 special kept, 14 of 17 ordinary and both flags left out.
3. **Daring, X5-X6** (`src/chorale/generate/daring.ts`, `docs/chorales/DARING.md`): an exponential tilt
   of whole settings by the share of Bach's uses of each choice that are licences, one weight per
   group, calibrated on held-out melodies so that level 1 writes Bach's rate, 2 twice, 3 three times.
   On unseen melodies level 1 matches Bach's own settings of them in chromatic basses (0.35 against
   0.34 per 100 chords), diminished sevenths (0.74, 0.74), mixture (0.46, 0.48), at a cost of 0.04
   bits per note. For this the generator now writes the diminished seventh (bass positions 6/5°,
   4/3°, 4/2°, 9°). Two limits: applied dominants that go elsewhere stay at three times Bach's rate at
   every level (a fault of the plain chain, which a negative weight does not remove); phrases ending on
   a dissonant chord cannot be raised (the dissonance is in the bass's position at a fixed cadence).
   (Measured with the local keys before the full-close rule; the rule moves phrase-end readings only.)
   Blind listening: the page "Could It Be Bach?" (`tools/chorales/listening_report.ts`,
   https://claude.ai/artifact/5L4r12UYhJFCvyBYGoExKU, collection "listening"; the key in
   `data/chorales/generator/listening-key.json`), Bach and levels 0, 1, 3 on six held-out melodies.
4. **Motive and imitation** (`src/chorale/generate/motives.ts`, `docs/chorales/MOTIVES.md`): motivic
   unity real (a chorale's shaped figures recur in it 23.5% of the time, in another 8.6%); imitation
   local and modest (figures passed between tenor and bass); no pre-imitation of the melody; chromatic
   lines live in the bass. The diminution's density brought to Bach's with his balance of kinds (a
   restraint on passing notes); what the generator still lacks is Bach's locality of figures, which
   three note-by-note devices did not give: a passage must be planned (Phase B's craft).
- X6, blind listening round 1 (docs/chorales/LISTENING-RATINGS.md, 12 October 2026): Bach recognised 6 of 6,
  the generator passing once in 18, at any daring; the giveaway the inner voices as lines. Fixed: drawn
  harmony instead of the argmax (which collapses into I-V), inner-voice moves learnt from every beat, and a
  calibrated cost for holding a note (voices.ts LINE): on the beats the inner voices now match Bach's rates
  of holding, steps and leaps. Round 2 page published with new melodies.
- Lines with direction and a leading voice (12 October 2026, docs/chorales/LISTENING-RATINGS.md): three-move
  line shapes, rewards for runs and for alto-tenor contrary motion, the alto rising with the melody's climax, a
  leading voice per passage in the diminution; all calibrated to Bach's rates on held-out melodies. Listening
  moves to the playback session's bench (data/playback/bench/, eight held-out melodies against Bach's settings).
- The surface (12 October 2026): the lower voices figured beat by beat with Bach's own figures (figures.ts),
  replacing the five-kind diminution for the generator's settings; short notes now at Bach's rate (v2 on the
  bench). The old diminution stays for the game's level 6 and its reports.

## The generator page (29 November 2026)

A page of its own (generator/index.html, src/generator; build: vite.generator.config.ts, then
tools/build-generator-artifact.mjs, which gathers the recorded instruments beside it), published on claude.ai as
"Bach Generators" (https://claude.ai/artifact/URBk8Nx3RRXtVpxXTdoVku). First screen: the chorale generator; the
fugue, canon and unfinished-fugue generators announced. The chorale generator (src/chorale/generate/studio.ts): ten
hymns (their settings kept out of the models), any key that keeps the melody in a soprano's compass, three stages
(plain; harmony near the plain at Bach's rate of licences, cadences kept; Bach's figures), each for the whole or one
phrase, the others kept (joint.ts `pin` and `bias`, the bass line's `pin`, voices.ts `pin`). Sound: the WTC
screen's controls with light instruments only (modelled, or recorded sets under 1.3 MB: about 3 MB in all).
