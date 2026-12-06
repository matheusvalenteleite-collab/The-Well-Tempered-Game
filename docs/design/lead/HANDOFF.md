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
