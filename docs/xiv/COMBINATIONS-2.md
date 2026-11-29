# C2: the second combination search

`tools/xiv/combine2.ts` (run: `node tools/xiv/combine2.ts --json`, about 2 s), data in `data/xiv/combinations2.json`
(the top 100, the best of each voice order, the ten picks, the calibration), test `test/xiv-combine2.test.ts`.
29 November 2026. Listening page: `LISTEN-4.md`.

## What was searched

C1 asked for all four subjects sounding together for three bars; the owner did not enjoy the results (X19). The
completers do it differently, and C2 copies them (Nottebohm's Example 1, Riemann 255-279, Göncz):

- **The theme enters first, alone, on a bar line.** S2 follows **one quarter later** (as Nottebohm, Riemann and
  Göncz have it) or three quarters later (S2 must start on the second or fourth quarter of a bar, as Bach always
  writes it, so "half a bar" is not possible without moving it off its beat).
- **S1 and S3 come in where Bach brings them in after S2 at 233-235**: S1 five quarters after S2, S3 nine (read from
  the fragment, not assumed).
- **Three pitch levels:** Bach's own at 233 (theme on D, S2 on F, S1 on D, S3 on B flat); the dominant (everything a
  fifth higher, as Riemann at 261); the subdominant, G minor (as Riemann at 269). Bach's own statements are used where
  he wrote the subject at that level; otherwise an exact transposition. S1 also a fifth higher than that ("at the
  twelfth", as Daniel and Riemann's 269).
- **The theme** in its 12-note form (Contrapunctus 1), its 14-note form (Contrapunctus 5), and both augmented (every
  value doubled); at the dominant level also Contrapunctus 1's answer form.
- **Every assignment** of the four subjects to soprano, alto, tenor and bass, and every octave that keeps each line
  inside that voice's range in Bach's bars 1-239. **No note of any subject altered.**

That makes **5,836 voicings**.

## How they were judged

1. **Counterpoint:** C1's judge unchanged (parallels, dissonance treatment, Bach's licences; outer-voice parallels
   count double), plus voice crossings.
2. **Harmony**, on every half-note beat where three or more voices sound: (a) is the chord complete? (b) does the bass
   work as a bass: is the lowest note the root (best) or the third, not the fifth of an unprepared 6/4? (c) how close is
   the passage to Bach's own bars 233:2-239:1 (all four voices) in the kinds of chord on strong beats, the intervals
   above the bass, and how often strong and weak beats are dissonant?

**Score** = 15 × complete chords + 30 × bass + 30 × closeness, minus 10 per counterpoint error, 2 per licence, a quarter
point per quarter-note of crossing. Complete chords weigh least because Bach himself, at 233-239, has a complete chord
on only 4 of his 10 strong beats.

## Calibration: do the completers and Bach come out well?

| piece | rank of 5,836 | without the closeness term |
|---|---|---|
| Nottebohm's Example 1 (N1) | **59** (top 1 %) | 179 (top 3 %) |
| Riemann 255 (= Nottebohm's own preferred arrangement) | **59** (top 1 %) | 179 |
| Riemann 269 (G minor, theme in the bass) | **172** (top 3 %) | 98 |
| Riemann 279 | 1,128 (top 19 %) | 1,044 |
| Riemann 261 (outside the plan: theme on beat 2, with S2) | would be 3,396 | 3,587 |
| **Bach's own triple 233-239**, among the 434 triple voicings | **8** (top 2 %); the 7 above it are mostly his own layering a fifth higher | 113 |

Riemann's are judged **with Bach's S2**, because Riemann rewrote S2's opening in all four combinations (Pillney
calls it "unattractive and unnecessary"). His 261 and 279 suffer exactly where he rewrote it: with Bach's head the
theme and S2 clash in S2's first bars. That is a fair result, not a failure of the judge.

Weights tried: 30-30-30 with a stronger 6/4 and crossing penalty put N1 at 93 and Riemann 269 at 196; giving
closeness 45 puts N1 first, which is **overfitting** (N1 is Bach's own three lines plus the theme, so it is
automatically close to Bach's texture). The chosen weights rank the calibration pieces well under every setting
tried, but the closeness term does favour Bach's own lines: without it, Bach's triple falls to 113 of 434.

## The best voicings (the ten on the listening page)

| clip | rank | top to bottom | level | theme | C1 tier |
|---|---|---|---|---|---|
| C2-1 | **1** | S1 / S3 / S2 / **theme** | dominant, S1 at the twelfth | 12-note (answer form) | clean |
| C2-2 | 9 | S1 / S2 / S3 / **theme** | D minor, S1 at the twelfth | 12-note | clean |
| C2-3 | 11 | S3 / S1 / S2 / **theme** | G minor, S1 at the twelfth (Riemann 269's layout, S3 an octave higher) | 14-note | clean |
| C2-4 | 49 | S2 / S1 / S3 / **theme** | dominant, S1 at the twelfth | 14-note | clean |
| C2-5 | 26 | **theme** / S3 / S2 / S1 | dominant | 12-note (answer form) | clean, no 6/4 |
| C2-6 | 59 | **theme** / S2 / S3 / S1 | D minor: Riemann 255, Nottebohm's preferred | 12-note | clean |
| C2-7 | 19 | S2 / S3 / **theme** / S1 | dominant | 14-note | clean, no 6/4 |
| C2-8 | 59 | S2 / **theme** / S3 / S1 | D minor: Nottebohm's N1 with the 14-note theme | 14-note | clean |
| C2-9 | 100 | S1 / S2 / **theme** / S3 | D minor, S1 at the twelfth | 12-note | clean |
| C2-10 | 1,182 | S3 / **theme** / S2 / S1 | dominant | 14-note, **augmented** | passes (licences) |

## What it shows

- **The theme-first plan works far better than C1's**: 572 voicings are clean (C1's frame: 244), and the
  completers' own layouts are among the best, so the judge and the completers agree.
- **The theme is best in the bass** (47 of the top 100), with S1 a fifth higher on top: a bass that moves in half
  notes under the others gives the strong beats roots. With the theme higher up, S1 in the bass is best.
- **S2 one quarter after the theme**, as all three completers do: all of the top 100. Three quarters later is clearly
  worse (best at 488).
- **Both forms of the theme work**; the 12-note form leads slightly here (C1 favoured the 14-note).
- **The augmented theme does not work in this plan**: no augmented voicing is free of faults, and the best ranks
  1,182. Its long notes stand against S2's quick notes and S3's chromatic steps (sevenths, ninths, false relations).
  Nottebohm's augmentation (his p. 8) used other distances; it would need its own search.
- **Doubtful:** only 10 strong beats are judged per voicing (the theme is alone or with one voice at first), so many
  scores tie, and voicings that only swap the upper voices score alike: the ear must choose between them. The
  harmony judge reads chords from the subjects alone, without the free voices a completion would add.
