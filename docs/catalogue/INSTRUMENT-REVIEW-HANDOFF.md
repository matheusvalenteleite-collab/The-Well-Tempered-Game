# Instrument review: handoff (paused 6 Dec for the rules review)

Brief: docs/coordinator/briefs/INSTRUMENT-REVIEWER.md. Decisions reserved: D1933-D1937 (none written yet). No sound changed.

## Done (committed on claude/instrument-review)
- `tools/atlas/measure-samples.py`: machine measures of every sample folder (pitch error in cents against the file name, onset delay, harmonic-to-noise, bandwidth, clipping, truncation, widest pitch gap). Output: `docs/catalogue/atlas/measurements.json` (133 folders). Needs ffmpeg and numpy; about 2 minutes.
- `tools/atlas/grade-review.py`: grades every Atlas row from the measures plus a hand-written table `G` (grade, needs the owner's ear, merits improvement, what to do, evidence). Output: `docs/catalogue/atlas/review-notes.json` (110 rows: A 11, B 64, C 34, D 1; 17 marked "merits yes").
  - Last fixes applied: layer folders only by suffix (P/Mf/Ff/Pp/Soft/Hard/Short), the …Rel folders excluded; justification lists every decision row with a short title; traverso, organFlute, accBass/accClar given their own entries.
  - Still to check: the violin row may still list violinSolo* folders (prefix "violin" + suffix "Solo…" is excluded now, verify); other hidden synths may fall into the generic "retro" text.

## Remaining work
1. Atlas: `tools/atlas/build-review.ts` (~line 215) to carry `quality`, `merits`, `evidence` from review-notes.json; `tools/atlas/build-page.ts` (~lines 278-301) to show Quality, Justification, Merits columns and a "Plan" section. Then `npm run atlas`.
2. Write `docs/catalogue/INSTRUMENT-REVIEW.md` (grades table, plan, W1, G2, HANDOFF verdict, licences, size, loudness, Atlas gaps), using the findings below.
3. Decision rows D1933-D1937 in docs/decisions/ (the file holding D19xx) + BLOCKS.md; SESSIONS.md line.
4. Checks: `npx tsc --noEmit -p .`, `npm run test:full | tail -30`, `npx vite build`; fetch and merge dev; push; report to the coordinator in 5 lines.

## Findings so far
**Key grades.** A: grand, pipeOrgan, trioOboe, trioBassoon, violaSolo, eguitar, jazzVibes, solo voices. B (ear): harpsichord, orgPrincipal, cello, violaSus, flute. C: violin, altoFlute, bassoon, brassBass, brassHorn, brassTrombone, bossaGuitar, oboe, clarinet, traverso. D: horn (retire).

**Plan, first to last (prominence × gap).**
1. Violin → point at the violinSolo recordings (C to A; S-M, listening page).
2. Bassoon → point at trioBassoon (S, listening page).
3. Tuning fixes, measured, no code corrects them today: bossaGuitar −21.5 c on every note (one global +21 c); altoFlute per-note errors (median 14.5 c, spread 16.6); cvGuitarLow +15.9 c; brassHorn spread 17.4 c; brassBass C2/F#3 (up to 28 c); cello 2 notes. Pure tuning = level-type fix, still give a short A/B. jazzVibes +10 c is A=442, authentic: leave.
4. Late onsets: brassBassP median 72 ms (9 files >60 ms), brassBass 22 ms: trim the leading silence (timing game).
5. Harpsichord (W1): round-robins, a recorded second 8′ and 4′ (now synthesised from the one choir, registration.ts D322), and articulation/timing (below). M-L.
6. orgPrincipal vs pipeOrgan A/B (owner's ear).
7. Retire horn; organFlute (hidden, superseded). accBass/accClar: parked by the owner (D1263, D1265), leave.
Sessions: Sonnet for the tuning/onset/re-point fixes, each with a machine-checked listening page; Opus only for the harpsichord design.
Measure after each: per-note cents < 10, onset < 20 ms, loudness against the other sounds in the same band.

**W1 (why the harpsichord is not Leonhardt/Landowska).** The samples are clean (pitch median 3 c, onset 0.5 ms, full bandwidth) and the tuning is already period (Werckmeister, A=415, instrument-tuning.ts). The gap is (a) the instrument model: one recorded choir, the second 8′ and 4′ made from it, no round-robins (the same quill every time); Landowska's Pleyel was another instrument altogether (16′, pedals); (b) timing: phrasing.ts TOUCH agogic 8 ms, spread 4 ms, rubato cap 18 ms, an order of magnitude below a great player (phrase timing departs tens of ms), no beat-hierarchy timing, no articulation silences between non-legato notes (overlegato 1.35 is right); (c) ornaments, which belong to the rules reviewer.

**G2 (Goldberg 13, bars 1-6, SUPER 16-BIT).** No band override for bwv988-13, so the generic 3-voice line-up applies: violin / s16Harpsi / s16Bassoon. The middle voice is the 16-bit harpsichord (22 kHz, 11 bits, decays to nothing in 0.9 s) between two sustained voices: it drops out. A/B clips for a builder: A as now; B violin / s16Strings / s16Bassoon; C violin / s16Bassoon / s16Cello (the owner's bassoon idea, bass to cello); D violin / s16Flute / s16Bassoon.

**HANDOFF "How to make a new instrument" (origin/claude/lead-designer): corrections to add.** Source and licence step; run measure-samples.py (per-note tuning, onset latency, noise); a phone size budget per instrument; a loudness check against the other sounds in its band; articulation researched per D1108 before building.

**Licences.** Iowa MIS ("free use", no formal licence): altoFlute, jazzVibes, trio*, brass*, bossaGuitar. "See source text": jazzBass, voxChoir*. CC BY rows need credit on the credits page.
**Size.** public/samples 185 MB; largest grand 10.8 MB, harpsichord 10.2 MB. Any new layer set must name its MB.
**Atlas gaps.** Measured folders with no Atlas row: contrabass, capViolone, capFluteNV, sackbut, harmonium, organ, rhodes3d, hofnerBass/Guitar, choirAahs/Lower/Upper, xylophone, latinPerc, jazzBrushes, bossaKit, ebass, trumpet, oboeSoft/Stac, bassPizz/Stac. `specs.inGame` shows the bake (e.g. harpsichord "22050 Hz, 11 bits" is harpsi16 only). timpLoud is filed under family "voice".
