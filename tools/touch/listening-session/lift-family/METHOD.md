# Lift family study: how it was made (D1967)

Second lift page: five instruments, each with one fugue passage in three clips. A has no lift; B lifts the subject the way a player of that instrument can; C is B plus the player's own subject entries 1.5 dB forward (nothing else). Entries are 0 dB / 0 dB in A and B. Page: `lift-family.html` (self-contained, about 5 MB).

## Re-making it
1. `npx vite --port 5300 --strictPort` (restart it after any source edit: a stale dev server gives the render two copies of the hook module and the hooks silently do nothing).
2. `PORT=5300 node render-family.cjs <dir>` renders A, B, C and one stem per voice for A and B (`lv.json`, if present, holds the per-class level factors).
3. `node calibrate.cjs <dir> write` measures what each colour does to level per class of note and writes `lv.json`; delete B, C and the B stems and render again until the remainder is under 0.1 dB.
4. `node lift-family-check.cjs <dir>` writes CHECK.md and CHECK.json (all must pass) and `gains.json`.
5. `node build-family-page.cjs <dir>` encodes the mp3s and writes the page.

All hooks live in `src/touch/lift-family.ts` and default OFF (`FAMILY.on = null`); the game never turns them on. The render driver sets them.

## What B does, per instrument
- **Harpsichord** (WTC II g-sharp minor): the band's subject starts its first note 40 ms late (a lean), its notes join 30 ms closer (fuller legato); the other voices are detached (15 percent of the note, at most 60 ms) in the entry's first bar and release a note that runs across a new entry (40 ms). Touch and timing only: level changed 0.0 dB. The player's own notes are not touched.
- **Strings** (WTC I c minor): the subject +3 dB high shelf (nearer the bridge), a crisp attack (bite) on its head, vibrato on its long notes; the others -3 dB shelf (sul tasto), no vibrato, and a bow change (a 40 ms cut) before an entry.
- **Oboe** (WTC I d minor): the subject's head a clear tongued start (crisp attack plus a brighter shelf); the others breathe (70 ms, at most 30 percent of the note) at the end of a long note under an entry or just before one.
- **Organ** (WTC I C major): a rest-to-rest stretch of a voice sits on ONE registration for its whole length: reed if it begins on a subject entry (the second manual the player could reach), flute otherwise; the others also take a short detach during an entry. The player's own voice uses the same rule (`famReg`).
- **Piano** (WTC I A minor): the subject on the firm recording with +4 dB of shelf and a 15 ms lead; the others on the soft recording.

## What the player's own voice gets (coordinator's condition 3)
Colour only: timbre (tone, crisp, vibrato, layer, registration). Never his timing or articulation: measured, the player's note times and lengths change by 0.0 ms in B.

## Dropped or substituted (the engine cannot do it, or it would break a rule)
- Harpsichord second-manual "fuller stop": dropped (it changes level and there is no per-voice path); "fuller legato" is done by joining notes.
- Oboe messa di voce on long notes: dropped (no per-note swell shape for band notes). Tongued start and breath kept.
- Piano "pedal not lifted": satisfied by omission; no pedal is modelled in this sound.
- Strings "bow nearer the bridge": a brighter shelf (tone +3 dB, a timbre), since no bow position is modelled. The vibrato is the engine's depth number (30 cents), its warmth is not otherwise shaped.
- Organ solo colour: per rest-bounded stretch, as the coordinator required (never a stop change in mid-line). A subject entry not preceded by a rest in its voice stays on flute, so only one reed stretch sounds at another voice's entry.
- Oboe breath and string bow change: the notes are those that end within 0.12 s before an entry (strings) or are long notes under an entry (oboe); they are shortened, never dropped.

## Level
Level is not the means. Colour changes some level as a side effect (a brighter shelf is louder); `calibrate.cjs` measures this per class of note on each voice's own stem and `lv.json` undoes it (never for the harpsichord, whose means do not touch level). Then one overall gain per clip: A to -22 dBFS RMS, B and C to the same RMS as A (within 0.5 dB; the checked figures are in CHECK.md), peaks held below -1 dBFS (the mp3 is decoded again and measured, see below). C keeps B's gain, so C is B plus only the +1.5 dB.

## Checks (all pass; see CHECK.md and CHECK.json)
Same note count in A, B and C (none added, dropped or stray); each means measured on each voice alone (B against A, per note); B within 0.5 dB RMS of A; C = B + 1.5 dB on the player's subject notes only, 0 elsewhere, no timing change; each voice alone sounds as notes (a clear fundamental, its octave or its twelfth, at the written pitch; no silence, no hiss; the window starts later for slow-attack voices); no masking (a voice's first three partials against the others; B no more masked than A); the bass audible; no peak above -1 dBFS; clips 30 to 36 s, mono mp3 32 kHz 64 kbps.

Honest notes on the checks: thresholds were first guesses. Three were changed after seeing the data, for a reason and not to hide a failure: (1) the "bite" is measured as the brightness of the first 60 ms (the engine's crisp is a brief shelf lift, not an attack time); (2) the masking test now compares B with A and looks at three partials, because organ reed and bowed strings have a weak fundamental and A itself exceeded the first absolute limit; (3) unison notes of two voices are left out of the C-against-B check because the note matcher cannot tell them apart. Breath and bow change were widened to the notes just before an entry, since few notes cross one. The player-voice "bite" for the oboe rests on one note in this excerpt.
