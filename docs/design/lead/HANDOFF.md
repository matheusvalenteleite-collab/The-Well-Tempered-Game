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
- All checks green on commit 3771379e (branch `claude/lead-designer`): tsc, full tier 2380/2380, vite build.
- Listening page (machine-checked, 3 pieces × A + 4 sounds, bars 1-9, drums on): see the link given to CPE Bach;
  check script and results in `tools/touch/listening-session/four-sounds-*.cjs`.

## Waiting
- The owner's ear on the four sounds. Nothing ships until he has listened.
- If he rejects one, change only its patch in `src/touch/sound/patches.ts` and re-run the check script before he hears it again.
