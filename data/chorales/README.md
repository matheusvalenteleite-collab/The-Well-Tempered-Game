# Chorales: the library (parsed layer)

See `docs/archive/old-game/chorales/PLAN.md` for the plan and `docs/DECISIONS.md` C1-C2 for the decisions.

## `bach/`: J. S. Bach, 371 four-part chorales

- `index.json` holds the conventions, provenance, licence, and a catalogue with one entry per
  chorale (number, BWV, title, key, metre, measures, fermatas).
- `chorales/bach_NNN.json` holds one chorale each:
  - references, from the edition's Humdrum header;
  - the key and mode, as designated by the editor;
  - the key signature, metres, the expansion order of the sections (with and without
    repeats), sections, measures with barline styles;
  - the four voices as lists of notes.
- `VALIDATION.md` is the validator's report.

Build: `npm run chorales:fetch` (re-vendor), then `npm run chorales:bach`.

A note carries `pitch` (spelled; C4 = middle C), `midi`, `duration` and `offset` (fractions of a
whole note), `measure` (0 = anacrusis), `section`, and `kern` (the source token). It carries
`tie`, `fermata`, `accidental_shown` and `rest` only when they are set.

Licence: the music is in the public domain; the encoding is Craig Stuart Sapp's, CC BY-NC-SA 4.0,
and so are these derived files.

The analysis layer, Kittel's basses and the level studies belonged to the old counterpoint game and were removed
with it (D2166); git's history and the branch `claude/mark-clean-start-2026-12-28` keep them.
