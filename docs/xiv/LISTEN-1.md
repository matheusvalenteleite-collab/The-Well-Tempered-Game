# P5a: the listening page of the combinations (X16)

29 November 2026. The page: `data/xiv/listen/index.html` (published as a private Artifact for the owner:
https://claude.ai/artifact/4eVtNa2svWo3yHG73Z2fzE). Written by `tools/xiv/listen.ts` (the page's template is
`tools/xiv/listen.html`); data and the note lists in `data/xiv/listen/clips.json`; one MIDI file per clip in
`data/xiv/listen/midi/`; checked by `test/xiv-listen.test.ts`. Nothing under `public/` or `src/` changed (X1).

**The owner replies with the numbers he likes; nothing is fixed in the plan before that (X16).**

## How the clips are made

- **Notes.** Every combination exactly as C1 placed it (`data/xiv/combinations.json`, `best`): forms, levels,
  octaves, onsets, placed where Bach's triple stands (S1 at 234:3, so S2 always enters at 233:2). Subjects only: no
  free voice, no note added or changed. Clip 0 is Bach's own text from 233:2 to the fragment's last note (240:1),
  the soprano free.
- **Two takes.** *Alone*: from 233:2 to the last subject's end. *In context*: the fragment's 228:1-233:2 as written
  (it ends on the half cadence at 233:1, the alto's last eighth leading to 233:2; no note of it is held past 233:2),
  then the clip in place of 233-239. *Solo the theme*: the clip alone with the main theme about 4 dB louder (clips
  with the theme only).
- **Sound.** One plain organ tone (a principal's first eight partials), the same for every clip; the four voices at
  equal level; soprano and tenor a little left, alto and bass a little right; a light room. The game's renderers
  (`tools/touch/*/render.cjs`) drive the game's own engine in a browser and have no plain organ, so the clips are
  synthesised offline in Node and encoded to MP3 (64 kbps) with ffmpeg, as the game's encode scripts do. Tempo: the
  game's for this fugue (`data/tempi/tempi.json`, 90 quarters a minute) and 70 % of it (63). 84 MP3s, 20 MB.
- **Checked without ears** (`test/xiv-listen.test.ts`): each clip's notes, as rendered and as re-read from its MIDI
  file, are exactly the placements' notes; each subject is complete (as many notes as its form) and nothing else
  sounds; clip 0 is the fragment's text; the context is the fragment's 228:1-233:2; the three theme-form clips (D)
  share the same triple; every MP3 is present.

## The clips

Tiers are C1's: *clean, no 6/4* (its best: no error, no licence, no unprepared fourth over the bass on a strong
beat) and *clean* (no error, no licence). "Forgiven": fourths or tritones between upper voices with a third line
below (the calibration's four-voice rules). "No chord": strong beats where the four notes make no complete triad.
No clip has a fault left (C1's `faults` empty for all).

| # | group | voices, top to bottom | placements (S1 at 234:3) | tier | forgiven / no chord (of 8) / 4ths over bass | source | candidate in PLAN-4R §3 |
|---|---|---|---|---|---|---|---|
| 0 | reference | free / S2 / S3 / S1 | Bach: S2 A 233:2, S1 B 234:3, S3 T 235:3, soprano free | (Bach) | - | `pieces.json` bwv1080-14, 233:2 to the end | the reference |
| 1 | A | S1 / S2 / M14 / S3 | S1 real on A S (+1 oct); S2 on F A 233:2; S3 on Bb B 235:3 (-1); M14 on A T 236:1 | clean, no 6/4 | 0 / 2 / 0 | `best.bachTriplePlusTheme_perOrder[0]` | 270-276 or 281-287 (theme inside) |
| 2 | A | S1 / M14 / S2 / S3 | S1 real on A S (+1); S2 on F T 233:2; S3 on Bb B 235:3 (-1); M14 on A A 236:1 (+1) | clean, no 6/4 | 0 / 2 / 0 | `perOrder[1]` | 270-276 or 281-287 (theme inside) |
| 3 | A (and B) | S1 / S2 / S3 / M14 | S1 real on A S (+1); S2 on F A 233:2; S3 on Bb T 235:3; M14 on D B 236:1 (-1) | clean, no 6/4 | 0 / 2 / 0 | `perOrder[2]` = `bassTest[0]` (S1 at the twelfth) | **293-300: the plan's named candidate** |
| 4 | A | S1 / S3 / S2 / M14 | S1 real on A S (+1); S2 on F T 233:2; S3 on Bb A 235:3 (+1); M14 on D B 236:1 (-1) | clean, no 6/4 | 1 / 2 / 0 | `perOrder[3]` | 293-300 (theme in the bass) |
| 5 | A (and B) | S3 / S1 / S2 / M14 | S1 answer on A A 234:3; S2 on C T 233:2 (-1); S3 on F S 235:3; M14 on D B 235:3 (-1) | clean, no 6/4 | 0 / 5 / 0 | `perOrder[4]` = `bassTest[1]` (S1 at the octave) | 293-300 (theme in the bass); C1's top example |
| 6 | A | S2 / S1 / S3 / M14 | S1 answer on A A 234:3; S2 on C S 233:2; S3 on F T 235:3 (-1); M14 on D B 235:3 (-1) | clean, no 6/4 | 1 / 5 / 0 | `perOrder[5]` | 293-300 (theme in the bass) |
| 7 | A | S2 / S3 / S1 / M14 | S1 answer on A T 234:3; S2 on C S 233:2; S3 on F A 235:3; M14 on D B 235:3 (-1) | clean, no 6/4 | 0 / 5 / 0 | `perOrder[6]` | 293-300, Bach's own layering of the triple over the theme |
| 8 | C | S3 / S2 / S1 | S1 answer on A B 234:3 (-1); S2 on C T 233:2 (-1); S3 on F S 235:3 | clean, no 6/4 | 0 / 1 / 0 | `best.tripleAtBach[2]` | **245-250: S3 above S2, the plan's choice** |
| 9 | C | S2 / S1 / S3 | S1 real on A T 234:3; S2 on F A 233:2; S3 on Bb B 235:3 (-1) | clean, no 6/4 | 1 / 0 / 0 | `tripleAtBach[0]` (S1 at the twelfth) | 245-250, alternative (S1 above S3) |
| 10 | C | S1 / S2 / S3 | S1 real on A S 234:3 (+1); S2 on F A 233:2; S3 on Bb B 235:3 (-1) | clean, no 6/4 | 0 / 0 / 0 | `tripleAtBach[1]` (S1 at the twelfth) | 245-250, alternative (S1 above S3) |
| 11 | D | M14 / S1 / S3 / S2 | S1 real on A A 234:3; S2 on F B 233:2 (-1); S3 on Bb T 235:3; M14 on D S 235:3 (+2) | clean | 1 / 2 / 1 (at 10) | the search (below) | X15 by ear: the theme's form |
| 12 | D | M12 / S1 / S3 / S2 | same triple; M12 on D S 235:3 (+1) | clean | 4 / 2 / 1 (at 10) | `best.bachTriplePlusTheme_perTheme[3]` | X15 by ear |
| 13 | D | M12syn / S1 / S3 / S2 | same triple; M12syn on D S 235:3 (+1) | clean | 4 / 1 / 1 (at 10) | `perTheme[2]` | X15 by ear |
| 14 | E | S2 / M12syn / S3 / S1 | S1 on D B 234:3 (-1); S2 on F S 233:2 (+1); S3 on Bb T 235:3; M12syn on D A 235:3 | clean | 2 / 3 / 1 (at 4) | `best.nottebohmN1[0]` | none; Nottebohm's order, **reconstructed second-hand (C0)** |

"(+1)" etc.: octaves from the form as read (C1's `k`). The quarter numbers of the fourths over the bass count from
S1's entry (234:3), so 10 is 237:1 and 4 is 235:3.

## Choices made in building the list, and two corrections

1. **The bass test (B) is not two more clips.** Its two entries in `combinations.json` (`bassTest[0]`, `[1]`) are
   the same voicings as clips 3 and 5, so the page points to them instead of repeating them. Fifteen clips in all.
2. **Correction to the prompt:** the prompt called PLAN-4R's candidate for 293-300 the best bass voicing "with S1 at
   the octave". It is the other one. PLAN-4R §3's combination (S2 on F alto, S1 real on A soprano, S3 tenor, M14 on D
   bass) is clip 3, which C1 labels **S1 at the twelfth** (S1 a fifth above Bach's level against S2 on F and S3 on B
   flat; `s1Level` in `combine.ts`). The best voicing **at the octave** is clip 5 (the whole triple a fifth higher,
   S2 on C, S1's answer on A, S3 on F, over M14 on D): C1's "top example" in `COMBINATIONS.md`. At the octave C1
   finds 14 top-tier bass voicings, at the twelfth 4; the plan's candidate is from the smaller set. Both are top tier;
   the ear decides.
3. **The theme-form clips (D)** use the order the three theme forms do best in together, the theme on top
   (S4-S1-S3-S2): `perTheme[2]` (M12syn) and `[3]` (M12) are both in it with the same triple, S1 at the twelfth.
   `combinations.json` has no M14 voicing of that order, so clip 11 is taken from the same search C1 ran (Bach's
   triple plus the theme, `bm` in `runAll`): the best-ranked M14 voicing of that order, which has exactly the same
   triple placements. The test re-runs the search and checks it. In this order none of the three reaches the top
   tier (each has one fourth over the bass at 237:1), so the clips compare the forms, not the best voicings.
4. **Nottebohm (E):** of the three themes in his order (S1 at Bach's level), M12syn and M14 tie in C1's ranking
   (both clean); the clip uses M12syn because that is his form as Büsing and Daniel report it. His alignment is not
   known (C0): the clip is C1's best placement of his order, not his text.
5. **The triple's alternatives (C):** besides S3-S2-S1 (the plan's choice for 245-250), both orders with S1 above S3
   at the twelfth that reach the top tier are included (9: S2-S1-S3, 10: S1-S2-S3).
6. **Clip 0's alto** has 41 notes from 233:2 to 239:1, not the 42 of the statement at 114 that F1 counts; the text
   is played as written.

## What the answer settles

- 245-250: which of clips 8, 9, 10.
- 270-276 and 281-287 (theme on top or inside): which of 1, 2 (and, if liked, the theme-on-top order of 11).
- 293-300 (theme in the bass, D minor): which of 3-7; the plan's named candidate is 3.
- X15 confirmed or reopened by ear: 11 against 12 and 13.
- Whether the whole set still sounds as the continuation of 228-233 (the "in context" takes).
