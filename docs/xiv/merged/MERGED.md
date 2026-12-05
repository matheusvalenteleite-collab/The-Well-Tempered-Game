# The merged combinations page (step 1)

The owner's first account, 5 December 2026, at the coordinator's request (relayed by the owner). Page:
https://claude.ai/artifact/P8qspnSnDau7vQa9eWBs7T (private until the owner shares it).

## What is on it

- **72 clips**, every combination clip on `claude/xiv-completion`: the inventory (A1-A10, B9-B11), Listening 1-4
  (L1-1 to L1-14, N1-N5, R0-R4, C2-1 to C2-10) and Lab 1's 24 strettos. Duplicates merged by their notes (Bach's
  233-239 appears once, as BACH, with Listening 2 and 4 recorded as the same notes).
- **Seven findings**, each with a one-line note, what was tested and the verdict: Bach's own devices; the triple in
  Bach's order and new orders; each subject in stretto with itself; the main theme with the three subjects; the theme
  augmented; Nottebohm's two-voice examples; Riemann's completion.
- **Ledger at the top:** clip, finding, voices, C1 tier, worst violation (judge, grade, what, bar:beat). The column
  for Bach's verdict reads "step 2, not yet counted".
- **No added notes are hidden:** Riemann's free notes are violet and his clips carry an editor's badge; N3 carries
  Nottebohm's change; generator placements (C1, C2, Lab 1) are badged "every note is a subject note, none added".

## The judges (all existing; none new)

- **C1**, the pair judge of `tools/xiv/combine.ts` (`judgeSet`), with its error / licence / warning grades.
- **Fux**: `evaluateQuartet` / `evaluateTrio` (src/counterpoint/four-voice.ts) on the half-note skeleton for three and
  four voices; `evaluate` (src/counterpoint/engine.ts), first species, for two voices. Opening, final, cadence and
  unison rules skipped (they judge whole exercises, not excerpts). **One exemption, Fux's own:** a dissonance on the
  beat is not counted when one voice holds its note from before the beat and then falls by step (his fourth species,
  the ligature). Without it Bach's 233-239 collected 8 Fux errors, all prepared suspensions; with it, none.
- **Chorale judge**: `findingsAt` and `findingsBetween` of src/chorale/level5.ts (spacing, crossing, range,
  parallels and contrary fifths/octaves, augmented seconds), figures and doubling ignored.
- **Not applied:** the trio and habit studies (their judge, `trioReading`, compares a line with Fux's solution and
  has no reading of free four-voice texture). **Not reachable:** Tovey's combinations (data/xiv/completions/tovey.json
  holds no notes; the CC BY-NC file was not committed).

## Tallies

| judge | grade | rule | n |
|---|---|---|---|
| C1 | error | appoggiatura | 4 |
| C1 | error | dissonance | 5 |
| C1 | error | unresolved | 5 |
| C1 | licence | appoggiatura / dissonance / parallel / unresolved | 13 / 32 / 6 / 1 |
| C1 | warning | bass-fourth / no-chord | 48 / 111 |
| Fux | error | consonance-bass / upper-dissonance / vertical-consonance (two voices) | 127 / 56 / 55 |
| Fux | error | parallel-perfect / melodic / perfect-approach / prefer-imperfect / unison | 23 / 13 / 12 / 12 / 5 |
| Fux | warning | direct-perfect / triad / false-fifth / contrary motion | 45 / 43 / 6 / 2 |
| Chorale | error | parallel / augSecond | 17 / 2 |
| Chorale | warning | spacing / crossing / range / contrary | 125 / 50 / 26 / 7 |

C1 errors fall in five clips only: A1 and A2 (Bach's own text: so these are C1's limits, not Bach's faults), N3 and
N5 (Nottebohm), R0 (Riemann). Bach's own bars collect Fux and chorale faults throughout; their marks are evidence
about Fux and Kirnberger until step 2 counts how often Bach does the same.

## Sound and the machine check (`audio-check.cjs`, results in `audio-check.json`)

- Timbres, synthesised in the browser: S1 organ flute (blue), S2 oboe (amber), S3 string with vibrato (green), the
  main theme a bright principal (red), free voices a soft organ (grey; violet for Riemann's). Crotchet = 90.
- Levels: equal RMS at D4, the three brighter timbres 2 dB under the flute, free voices 5 dB under; low notes lifted
  (0.22 dB a semitone below middle C for the flute, 0.1 for the others), so the bass stays audible.
- Checked offline (OfflineAudioContext, 32 kHz), every subject of every clip rendered alone:
  - **pitch:** 2,998 notes measured (every note of a subject not overlapping another note of the same subject),
    none more than 40 cents from the written pitch, no octave errors;
  - **no silence:** every subject note above -50 dB; **no hiss:** no noise source; energy above 8 kHz at most 0.23%
    of a note's spectrum (string harmonics);
  - **balance:** subjects rendered alone differ by a median 2.0 dB, at most 6.0 dB (L1-14: S1 low in the bass,
    lifted on purpose); full mix peaks at most 0.82, no clipping; no console errors.
- **Note counts per claimed subject:** statements are 7 (S1), 41-42 (S2), 10 (S3), 12 or 14 (theme), except where
  the inventory tags Bach's own variants or partials (A1, A6: an S1 tail of one note; A2: inverted S1 cut by the
  clip; A8: S3's head inverted, 6; A9, A10: one or two notes past S3's end tagged) and Riemann's altered statements
  (R0-R4). These are tagging extents in the inventory, not wrong pitches.

## Files

`merged.ts` (runs in a checkout of `claude/xiv-completion`: `node tools/xiv/merged.ts out.json`), `merged-data.json`
(the page's data), `index.html` (the page), `audio-check.cjs` / `audio-check.json`.

## Step 2 (not done)

For each kind of fault on the page, its count in Bach's own texts (Contrapuncti 1-14, the fragment first), so the
ledger's last column can say "Bach does this (n cases, e.g. ...)", "rare in Bach" or "not found in Bach".
