# Source: Bach, Brandenburg Concerto No. 2 in F major, BWV 1047

- The Mutopia Project, piece 1680, fetched 7 December 2026: LilyPond files and MIDI in `mutopia/1680/` (the .ly in `brandenburg_2-lys/`). Typesetter and maintainer Andy Vaught; source: Rust, 1871, Bach Gesellschaft Volume 19. Page: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1680.

| game id | movement | score in the .ly | MIDI | metre | lines | game bars |
|---|---|---|---|---|---|---|
| bwv1047-1 | I. Allegro | 0 | score.mid | 2/2 (upbeat of one quaver) | 9 | 118 (+ bar 0) |
| bwv1047-2 | II. Andante | 1 | score-1.mid | 3/4 | 4 | 65 |
| bwv1047-3 | III. Allegro assai | 2 | score-2.mid | 2/4 | 9 | 139 |

- **Rights.** Public Domain (Mutopia's page).
- **Provisional.** The label stays until the ornaments have been compared with the print.
- **Read by** `tools/touch/more-bach.ts` (Dnew-imports-dec7-4). Lines: Trumpet, Flute, Oboe, Solo Violin, Violin I, Violin II, Viola, Violone, Cello (the Andante: Flute, Oboe, Solo Violin, Cello). The continuo's two extra streams (`:1`, `:2`, a bar written in two voices in `notes.ly`) are folded into the Cello's line. Notes (lines + band) against the LilyPond's own count: 9094 = 9094, 977 against 982, 3479 = 3479. The five in the Andante are zero-length graces, kept as ornaments, not lost. No note added.
- **The trumpet.** The LilyPond writes it with `\transposition f` (the clarino in F). The reader applies that transposition (Dnew-imports-dec7-2), which for LilyPond is the sounding pitch of a written c': the F below middle C, a fifth down, as for a horn in F. A natural trumpet in F sounds a fourth ABOVE its written notes (the opening upbeat: the trumpet's written C against the violins' F), so the file's reading is an octave too low (F3 to G5). The spec's `octaves: { 0: 1 }` (Dnew-brandenburg2-trumpet-1) raises it: the trumpet sounds F4 to G6, the clarino's real range (written c' to d''''). A rebuild keeps it. The owner's ear decides (A/B page, Dnew-brandenburg2-trumpet-3).
- **Repeats.** None (no `\repeat volta`; the `\repeat unfold` in the file are written-out figures). **Upbeat.** The first movement starts with a quaver upbeat (`\partial 8`), kept as bar 0. **Metre.** 2/2, 3/4, 2/4.
- **Playable lines.** The first four (trumpet, flute, oboe, solo violin) in the outer movements; flute, oboe and solo violin in the Andante.
- **Tempo.** Editorial (the print marks only the movement names).
- **Checked against** the LilyPond's MIDI (a consistency check, not a witness): agreement 100 %, 99.5 %, 100 %. No independent second source; no disagreeing bars could be listed.
