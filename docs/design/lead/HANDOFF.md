# Lead designer: handoff (6 Dec)

## Stopped: band in the box (D1897, D1900)
The owner rejected all band-visual designs (mine A/B/C, Mizler's G/N/S). The work is taken from the lead's remit and goes to a fresh team.
Left as it was: `tools/touch/band-box/overlay.js` + `shoot.cjs` (a read-only mock-up overlay; the game is untouched) and the
stills page (artifact L6rRPAniQTuHENG3Ad3R64). Nothing of it ships; a new team should start from the owner's brief, not from these.

## Done: four new sounds (D1896, D1898, D1899)
MINIMAL (303 bass, Plastikman model), EDM (supersaw lead, pluck, sub), SYNTH POP (New Order model: poly lead, high bass guitar
on an inner voice, string machine, synth bass) and FORRÓ (accordion, acoustic bass, zabumba/triangle) are in the sound picker,
with drum styles acid, edm, synthpop, xote/forro. Design sheet: `docs/design/lead/SOUNDS.md`.
- Seats by range, from the generator (`tools/touch/octaves/seats.ts`): SYNTH POP's bass guitar hands its line to the string
  machine where it can't play it; SYNTH POP and FORRÓ may seat synth/unsampled patches beyond the 48 (`SYNTH_SEATS`).
- Machine checks found two faults, now fixed (D1898): the EDM lead's seven saws hid its fundamental (heard an octave high), so
  it gained a centre sine and a narrower spread; MINIMAL's and EDM's inner voices were buried on WTC I/1, so they were raised.
- Final run: 191/192 checks pass; every new sound passes all of its own. The one failure is A (today's PIANO, WTC I/1 bass):
  the measure hears the octave above on low piano notes, a limit of the measure and not a fault of the new sounds.
- tsc, full tier 2380/2380 and vite build pass after the fixes.
- Listening page: https://claude.ai/artifact/QeuXtoEmcL65C8fVokXzxS (3 pieces × A + 4 sounds, bars 1-9, drums on, one-tap A/B).
  Render: `PORT=5311 node tools/touch/listening-session/four-sounds-render.cjs <dir>`; check: `four-sounds-check.cjs <dir> <out.json>`.
  Restart the vite dev server after any patch edit and render into an empty directory: render.cjs skips existing clips,
  and a long-running server served stale sounds once.

## Waiting
- The owner's ear on the four sounds. Nothing ships until he has listened.
- If he rejects one, change only its patch in `src/touch/sound/patches.ts` and re-run the check script before he hears it again.

## How to make a new instrument (idea → machine-checked listening page)
Shortest correct path, as done for the four sounds. One sound per pass; skip nothing marked *must*.

1. **Design sheet first** (10 lines, `docs/design/<you>/`): the real model (players, records), what each voice gets, the
   drum style, and what a real player of each instrument can't do (range, speed, slides: CLAUDE.md, D1108). Synths are free.
2. **Patches** in `src/touch/sound/patches.ts` (`P({ osc: [...], filter, ... })`; detune is in cents). Keep a centre
   oscillator at the fundamental: a wide detuned stack with no centre (the first EDM supersaw) reads an octave high.
3. **Preset** in `src/touch/sound/presets.ts`: `by[n] = [[patch, pan, level?], ...]` for 1-5 voices, highest voice first.
   Plucks and short envelopes need a level well above 1 on inner voices (MINIMAL/EDM inner voices needed 1.6-2.6).
4. **Real instruments: seats by range.** Add the sound to `tools/touch/octaves/seats.ts` (SUBS for the stand-in when a line is
   out of reach; SYNTH_SEATS where a synth patch may play any range), then `node tools/touch/octaves/seats.ts`. Never hand-edit
   `src/touch/octave-seats.ts` or `src/touch/seats/*`. Skip for a pure synth sound.
5. **Drums** (if any): a style in `src/touch/drum-grids.ts` + `src/touch/drum-library.ts`; unpitched, under the band.
6. **Into the picker** (*must*: nothing behind settings): `src/bench/SoundSelect.tsx`, `src/touch/sound-blurbs.ts`, an
   audition clip in `public/audition/` + `clips.json`; the other per-sound tables tests name (glenn.ts, slide-sound.ts,
   touch-expr.ts, player-lift-data.ts, instrument-tuning.ts). Let `npx tsc --noEmit -p .` and `npm test` list what is missing,
   and update the census tests (chip-presets, bench-pop-sounds, d640-all-pieces, d635-stretch) only for the new name.
7. **Render** (*must*: restart the dev server after any patch edit, render into an EMPTY directory; render.cjs skips clips
   that exist, and a long-running vite served stale sounds once, giving false results):
   `npx vite --port 5311 &` then `PORT=5311 node tools/touch/listening-session/four-sounds-render.cjs <empty dir>`
   (edit its SOUNDS/PIECES lists; it renders the mix, the mix without drums, and every voice alone).
8. **Check** (*must*): `node tools/touch/listening-session/four-sounds-check.cjs <dir> <out.json>`. It catches: wrong note
   counts; a voice alone not at its written pitch (≥80% of notes; octave errors named); hiss or clipping; no difference from
   A; distortion into noise; a buried voice (solo levels within 12 dB); drums louder than the quietest voice. Fix and
   re-render until the new sound passes everything. Known false alarm: low sampled-piano notes read an octave high (A, WTC I/1).
9. **Page**: encode with `node data/sources/schuebler/listening/encode.cjs <dir> <mp3 dir> <names...>` (-20 LUFS each),
   one picker per piece (A + the new sounds, tapping switches at the same moment), the check table at the bottom; publish as
   an artifact. Then `npx tsc --noEmit -p .`, `npm run test:full`, `npx vite build`, push, report the link.

Skip: screenshots (no visual change), listening-by-proxy notes, prose surveys of the genre beyond the sheet, a second
render before the first check run, and any loudness tied to the score.
