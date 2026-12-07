# Source: Bach, Violin Concerto in E major, BWV 1042 (solo violin, strings and continuo)

- The Mutopia Project, piece 29, fetched 7 December 2026: LilyPond files and MIDI in `mutopia/29/` (the .ly in `concerto-in-e-major-lys/`). Typesetter and maintainer David Chan; source: Bach Gesellschaft zu Leipzig, 1874. Page: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=29.

| game id | movement | score in the .ly | MIDI | metre | game bars |
|---|---|---|---|---|---|
| bwv1042-1 | I. Allegro | 1 (the "midi version", da capo written out) | score.mid | 2/2 | 174 |
| bwv1042-2 | II. Adagio | 2 | score-1.mid | 3/4 | 57 |
| bwv1042-3 | III. Allegro assai | 3 | score-2.mid | 3/8 | 160 |

- **Rights.** Public Domain (Mutopia's page).
- **Provisional.** The label stays until the ornaments have been compared with the print.
- **Read by** `tools/touch/more-bach.ts` (Dnew-imports-dec7-3): five lines (Solo Violin, Violin I, Violin II, Viola, Continuo); the solo violin's extra LilyPond streams (`staff1`, `staff2`, `staff4`, `upper`, `lower`: the soloist's own bars where the main stream rests, and chord tones) are folded into its line; chords beyond the lines are band voices. Notes in the game (lines + band) against the LilyPond's own count: 6883 = 6883, 1592 against 1593, 2414 = 2414. The one note in the Adagio is a zero-length grace, kept as an ornament, not lost. No note added.
- **Repeats.** None (no `\repeat volta`). The first movement's da capo is written out in full in the "midi version" (score 1, 174 bars; the printed score 0 has 122 bars and leaves the return to the player): the game plays the whole.
- **Upbeat.** None. **Metre.** 2/2, 3/4, 3/8, one each.
- **Playable line.** The solo violin.
- **Tempo.** Editorial (the print marks only the movement names).
- **Checked against** the LilyPond's MIDI (a consistency check, made from the same file, not a witness): agreement 100 %, 99.9 %, 100 %. No independent second source; no disagreeing bars could be listed.
