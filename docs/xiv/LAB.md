# The combination laboratory (X22)

29 November 2026. The owner: no full completion for now. **The focus is inventive ways of combining the subjects:**
adding the fourth subject, inversions, augmentations, diminutions, strettos, and their mixtures. Subjects only, no
free voices and no episodes (X21). Every experiment is a search judged by the counterpoint judge, then a listening
page of a few results; the owner's ear decides what is worth developing. Results feed `INVENTORY.md`.

Tools: `tools/xiv/lab.ts` (transformations and searches); pages from `tools/xiv/listen.html`.

## The transformations

- **Inversion:** Bach's mirror of Contrapuncti 12-13 (D and A exchanged; C♯ and B♭; E and G; F stays F). Checked
  against Bach and Nottebohm: S1 inverted gives A D E F E D A (Bach's inverted entry at 30); the main theme gives
  Nottebohm's A D F A B♭ A G F E F G A; B-A-C-H inverted keeps its chromatic shape (C♯ D B C).
- **Augmentation, diminution:** every value doubled or halved.
- **Transposition:** real, in semitones; the subjects start from Bach's forms at 233 (S1 on D, S2 on F, S3 on B♭) and
  the main theme on D (Contrapunctus 1's form; the 14-note form where named).

## The programme

| # | experiment | status |
|---|---|---|
| 1 | **each subject in stretto with itself:** upright, inverted, one of each; every distance; at the fourth, fifth, octave and their compounds | **done:** page https://claude.ai/artifact/BUGAbYz2DAj2rTaqrB1wET (24 strettos, two voices) |
| 2 | three- and four-voice strettos of the subjects the owner likes in 1 | next, after the owner's ear |
| 3 | **augmentation:** each subject in long notes against the others at normal speed (the long-note subject as a cantus firmus); the main theme augmented against the triple (C2 found it weak in the "theme first" plan: to search freely) | |
| 4 | **diminution:** a subject in short notes against the others in long notes (S1 and the main theme are slow enough to diminish) | |
| 5 | **inversion in combination:** the triple and the four subjects with one, two or all inverted (Tovey's way, at the octave and the twelfth) | |
| 6 | **stretto against another subject:** a subject in stretto over or under another's statement (Bach's 180-188: S1 twice over S2) | |
| 7 | **mixtures:** a subject augmented and inverted, a stretto of the inverted theme over the triple, etc. | |

## Experiment 1, results (strettos)

Clean strettos (no fault by the pair judge) exist for every subject in every arrangement, many very close (one beat
apart). The closest are not necessarily the best-sounding: a stretto one beat apart can sound like a doubling. The
page gives, per subject and arrangement, the closest clean one at the fourth or fifth and at the octave; the owner's ear
picks which kinds to develop. Full list: `data/xiv/lab-strettos.json` (`node tools/xiv/lab.ts strettos --json`).
