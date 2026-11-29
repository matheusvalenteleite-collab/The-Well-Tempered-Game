# P5a': Nottebohm's combinations, by ear (X19)

29 November 2026. The page: `data/xiv/listen2/index.html`, published privately for the owner:
https://claude.ai/artifact/DQdyPZaXEcd6qcPuwm4s8S. Written by `tools/xiv/listen2.ts` (same sound, tempi and page
template as P5a, `LISTEN-1.md`); data in `data/xiv/listen2/clips.json`, MIDI per clip; checked by
`test/xiv-listen2.test.ts`. Source: Nottebohm 1881, read at first hand (`literature/nottebohm.md` §2).

**The owner replies with the labels he likes (0, N1-N5).**

## The clips

| clip | what | voices top to bottom | entries | source | C1's judge |
|---|---|---|---|---|---|
| 0 | Bach's 233-239 as written | free / S2 / S3 / S1 | S2 233:2, S1 234:3, S3 235:3 | the fragment | (Bach) |
| N1 | **Nottebohm's main combination** | S2 (Bach's alto +8ve) / M12 / S3 / S1 | **M 233:1**, S2 233:2, S1 234:3, S3 235:3 | Example 1, p. 2 | clean (one fourth over the bass) |
| N2 | the arrangement he thinks Bach would have used first: Bach's text, the theme in the free soprano | M12 (D5) / S2 / S3 / S1 | the same | p. 3, footnote 1 | clean (one fourth over the bass) |
| N3 | N2 with his bar-3 change (C♯ held an eighth, D a quarter, E an eighth) | the same | the same | p. 3 | **fails**: the held C♯5 sounds against S3's entering B♭3 at 235:3 (an augmented ninth, unprepared) |
| N4 | N2 with the 14-note theme (Cp 5) | M14 (D5) / S2 / S3 / S1 | the same | Rechtsteiner's endnote e (the editor's) | clean (one fourth over the bass) |
| N5 | **the theme in augmentation**, three voices | S2 (+8ve) / S3 (+8ve) / M12 in whole notes (D4) | S2 233:2, **M 234:1**, S3 **238:3** | p. 8 | **fails** once: S3 enters on B♭4 over the theme's whole-note C♯4 (a diminished seventh) |

All notes are Bach's lines (moved by whole octaves where Nottebohm moves them) and the theme's forms as subjects.ts
reads them, with only the printed changes; the test checks each. Both judge failures are in Nottebohm's printed
notes and are left as he wrote them.

## Two things to know when listening

- **The cadence at 233:1.** In N1-N4 the theme enters on the downbeat of 233, where Bach's fragment arrives on its
  half cadence (the A-major chord). Nottebohm's examples begin there with the theme alone, so the "in context" takes
  stop the fragment just before that chord. In a completion the theme would have to enter elsewhere, or over the
  cadence; this is a question for the plan, not for these clips.
- **N2 against N3** is Nottebohm's own dilemma: the plain theme gives the bar-3 friction (an augmented against a
  perfect fifth, which Bergel and Göncz think harmless); his change removes it but makes a new clash with S3's entry.

## What the answer decides

- Whether Nottebohm's way of joining the theme (first, alone, Bach's triple unchanged under or around it) is worth
  building on for track B; and if so in which voice (N1 alto, N2 soprano) and form (N2 plain, N3 changed, N4 14-note).
- Whether the theme in augmentation (N5) sounds better than at its own speed. If it does, the next search tries the
  augmented theme against the full triple (Nottebohm prints only three voices).
