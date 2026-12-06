# Instrument review

Reviewer's report for the owner. Sources: [F] measured fact (tools/atlas/measure-samples.py, docs/catalogue/atlas/measurements.json, 133 sample folders), [R] the reviewer's proposal, [O] the owner's words. Nothing here changes a sound; no decision rows are written yet (D1933-D1937 are reserved and wait for your taps).

## Verdict

The sample-based instruments are mostly sound [F]: of 110 Atlas rows, 11 are A, 64 are B, 34 are C and 1 is D; 17 merit improvement. The weak spots are specific and fixable: the violin has only 11 recorded pitches (it should point at the denser violinSolo recordings), the bassoon likewise (trioBassoon), several Iowa brass and flute sets are out of tune by a measurable amount that nothing in the code corrects, and the brass has late onsets. The harpsichord, the most-played sound, has clean samples [F] but a thin instrument model and almost no player timing [R]. 82 rows are marked "needs the owner's ear" because their quality is judged by idiom (synthesised sounds) or taste, not by measurement. [R] Do the cheap measured fixes first, each with a short A/B listening page checked by machine; keep Opus for the harpsichord design only.

Check from the handoff, done: the violin row in review-notes.json lists only the violin/ folder in its evidence (11 files). It does not list any violinSolo* folders, so the earlier fix holds [F]. The separate violinSolo row is correct. Other hidden synths may still fall into generic "retro" wording in the Atlas text; not checked.

## Grades

Grade counts [F]: A 11, B 64, C 34, D 1. "Owner's ear = y" means a machine cannot settle it. Sorted best first.

| Instrument | Grade | Owner's ear | Merits improvement | Evidence [F] |
|---|---|---|---|---|
| eguitar | A | n | no | CC BY 3.0. eguitar/: 16 files; widest gap 5 semitones; pitch error median 0.9 c (worst 7.3 c); onset median 1.4 ms; harmonic-to-noise 30.6 dB |
| grand | A | n | no | Salamander V3, CC BY 3.0. grand/: 44 files; widest gap 3 semitones; pitch error median 5.0 c (worst 22.5 c); 2 >15 c (C7-v12, C7-v7); onset median... |
| jazzVibes | A | n | no | Iowa MIS: free use. jazzVibes/: 42 files; widest gap 1 semitones; pitch error median 10.3 c (worst 11.3 c); onset median 2.6 ms; harmonic-to-noise... |
| pipeOrgan | A | y | yes | VCSL, CC0. pipeOrgan/: 21 files; widest gap 3 semitones; pitch error median 1.2 c (worst 5.3 c); onset median 20.1 ms; harmonic-to-noise 20.6 dB |
| soloAlto | A | y | no | CC BY 4.0. soloAlto/: 22 files; widest gap 1 semitones; pitch error median 1.8 c (worst 4.6 c); onset median 4.2 ms; harmonic-to-noise 26.5 dB |
| soloBass | A | y | no | CC BY 4.0. soloBass/: 29 files; widest gap 1 semitones; pitch error median 1.5 c (worst 4.6 c); onset median 4.9 ms; harmonic-to-noise 19.1 dB |
| soloSoprano | A | y | no | CC BY 4.0. soloSoprano/: 22 files; widest gap 1 semitones; pitch error median 1.3 c (worst 2.9 c); onset median 4.3 ms; harmonic-to-noise 28.9 dB |
| soloTenor | A | y | no | CC BY 4.0. soloTenor/: 23 files; widest gap 1 semitones; pitch error median 1.8 c (worst 4.4 c); onset median 5.2 ms; harmonic-to-noise 25.2 dB |
| trioBassoon | A | n | no | Iowa MIS: free use, no formal licence (see §Licences). trioBassoon/: 40 files; widest gap 2 semitones; pitch error median 0.7 c (worst 2.2 c);... |
| trioOboe | A | n | no | Iowa MIS: free use, no formal licence. trioOboe/: 35 files; widest gap 1 semitones; pitch error median 0.4 c (worst 4.1 c); onset median 10.9 ms;... |
| violaSolo | A | y | no | TinySOL, CC BY 4.0. violaSolo/: 20 files; widest gap 2 semitones; pitch error median 2.2 c (worst 7.7 c); onset median 25.9 ms; harmonic-to-noise... |
| b2Rhodes | B | y | no | Synthesised; judged by idiom, nothing to measure |
| brassTromboneMf | B | n | no | Iowa MIS: free use. brassTromboneMf/: 12 files; widest gap 3 semitones; pitch error median 7.9 c (worst 36.9 c); 2 >15 c (E2, G4); onset median... |
| brassTrumpet | B | y | no | Iowa MIS: free use. brassTrumpet/: 12 files; widest gap 3 semitones; pitch error median 6.8 c (worst 12.4 c); onset median 5.2 ms;... |
| brassTrumpetMf | B | n | no | Iowa MIS: free use. brassTrumpetMf/: 12 files; widest gap 3 semitones; pitch error median 12.1 c (worst 24.2 c); 4 >15 c (As3, Cs4, Cs6, E5);... |
| brassTrumpetMute | B | n | no | VSCO2 CE, CC0. brassTrumpetMute/: 8 files; widest gap 5 semitones; pitch error median 5.5 c (worst 11.3 c); onset median 9.1 ms; harmonic-to-noise... |
| bsBass | B | y | no | Synthesised; judged by idiom, nothing to measure |
| bsLead | B | y | no | Synthesised; judged by idiom, nothing to measure |
| bsSeq | B | y | no | Synthesised; judged by idiom, nothing to measure |
| bsStrings | B | y | no | Synthesised; judged by idiom, nothing to measure |
| cello | B | y | yes | Freesound flcellogrl, CC BY 3.0 (credit required: check the credits page carries it). cello/: 34 files; widest gap 2 semitones; pitch error median... |
| celloPizz | B | n | no | celloPizz/: 26 files; widest gap 4 semitones; pitch error median 2.5 c (worst 113.5 c); 2 >15 c (D5-v1, E2-v1); onset median 2.8 ms;... |
| celloSolo | B | y | no | TinySOL, CC BY 4.0. celloSolo/: 14 files; widest gap 3 semitones; pitch error median 3.0 c (worst 11.9 c); onset median 10.5 ms; harmonic-to-noise... |
| cleanGuitar | B | n | no | CC0. cleanGuitar/: 16 files; widest gap 4 semitones; pitch error median 10.1 c (worst 16.9 c); 2 >15 c (As2, G2); onset median 3.2 ms;... |
| dtBass | B | y | no | Synthesised; judged by idiom, nothing to measure |
| dtLead | B | y | no | Synthesised; judged by idiom, nothing to measure |
| dtSeq | B | y | no | Synthesised; judged by idiom, nothing to measure |
| dtStrings | B | y | no | Synthesised; judged by idiom, nothing to measure |
| flute | B | y | yes | VSO2, CC BY 3.0. flute/: 10 files; widest gap 5 semitones; pitch error median 1.4 c (worst 3.4 c); onset median 32.8 ms, 2 late >60 ms;... |
| gbBass | B | y | no | Synthesised; judged by idiom, nothing to measure |
| gbHarm | B | y | no | Synthesised; judged by idiom, nothing to measure |
| gbLead | B | y | no | Synthesised; judged by idiom, nothing to measure |
| gbThin | B | y | no | Synthesised; judged by idiom, nothing to measure |
| gbWave | B | y | no | Synthesised; judged by idiom, nothing to measure |
| guitar | B | n | no | CC BY 3.0. guitar/: 15 files; widest gap 4 semitones; pitch error median 2.0 c (worst 11.4 c); onset median 0.6 ms; harmonic-to-noise 24.6 dB |
| harp | B | y | yes | VSO2, CC BY 3.0. harp/: 22 files; widest gap 5 semitones; pitch error median 8.5 c (worst 30.1 c); 3 >15 c (A6, F7, G1); onset median 1.9 ms;... |
| harpsichord | B | y | yes | VCSL Harpsi4, CC0. 57 keys, one per semitone A1-F6; median pitch error 3 c (worst 9 c); onset 0.5 ms; harmonic-to-noise 18 dB; nothing clipped or... |
| jazzBass | B | n | no | Iowa? see source text: confirm the licence. jazzBass/: 40 files; widest gap 1 semitones; pitch error median 6.6 c (worst 30.2 c); 3 >15 c (F1,... |
| k2Moog | B | y | no | Synthesised; judged by idiom, nothing to measure |
| k2Synth | B | y | no | Synthesised; judged by idiom, nothing to measure |
| mnBass | B | y | no | Synthesised; judged by idiom, nothing to measure |
| mnLead | B | y | no | Synthesised; judged by idiom, nothing to measure |
| mnPad | B | y | no | Synthesised; judged by idiom, nothing to measure |
| mnSeq | B | y | no | Synthesised; judged by idiom, nothing to measure |
| oboeSolo | B | n | no | TinySOL, CC BY 4.0. oboeSolo/: 11 files; widest gap 4 semitones; pitch error median 2.3 c (worst 6.2 c); onset median 13.4 ms, 1 late >60 ms;... |
| orgFlute | B | y | no | Synthesised; judged by idiom, nothing to measure |
| orgPedal | B | y | no | Synthesised; judged by idiom, nothing to measure |
| orgPedal8 | B | y | no | Synthesised; judged by idiom, nothing to measure |
| orgPedalSoft | B | y | no | Synthesised; judged by idiom, nothing to measure |
| orgPosaune16 | B | y | no | Synthesised; judged by idiom, nothing to measure |
| orgPrincipal | B | y | yes | Synthesised; judged by idiom, nothing to measure |
| orgSubbass | B | y | no | Synthesised; judged by idiom, nothing to measure |
| orgTrompete | B | y | no | Synthesised; judged by idiom, nothing to measure |
| pipePedal | B | n | no | VCSL, CC0. pipePedal/: 11 files; widest gap 3 semitones; pitch error median 2.1 c (worst 4.3 c); onset median 31.8 ms; harmonic-to-noise 7.6 dB |
| rickBass | B | n | no | CC0. rickBass/: 10 files; widest gap 3 semitones; pitch error median 4.8 c (worst 12.5 c); onset median 3.3 ms; harmonic-to-noise 23.1 dB |
| sax | B | n | no | CC BY 3.0. sax/: 11 files; widest gap 3 semitones; pitch error median 0.2 c (worst 3.1 c); onset median 7.6 ms; harmonic-to-noise 27.2 dB |
| sidSaw | B | y | no | Synthesised; judged by idiom, nothing to measure |
| sidThin | B | y | no | Synthesised; judged by idiom, nothing to measure |
| sidTri | B | y | no | Synthesised; judged by idiom, nothing to measure |
| solLead | B | y | no | Synthesised; judged by idiom, nothing to measure |
| timpLoud | B | n | no | CC0. timpani/: 10 files; widest gap 6 semitones; pitch error median 37.1 c (worst 558.0 c); 5 >15 c (Cs3-v2, E3-v1, F2-v1, F2-v2…); onset median... |
| tomFlute | B | y | no | Synthesised; judged by idiom, nothing to measure |
| tomWhistle | B | y | no | Synthesised; judged by idiom, nothing to measure |
| violaSus | B | y | yes | VSCO2 CE, CC0. Pitch 1 c median, clean. violaSus/: 13 files; widest gap 4 semitones; pitch error median 1.0 c (worst 5.8 c); onset median 16.3 ms;... |
| violinSolo | B | y | yes | TinySOL, CC BY 4.0. violinSolo/: 17 files; widest gap 3 semitones; pitch error median 2.5 c (worst 14.6 c); onset median 6.5 ms; harmonic-to-noise... |
| violinStac | B | n | no | violinStac/: 30 files; widest gap 4 semitones; pitch error median 1.4 c (worst 8.9 c); onset median 5.6 ms; harmonic-to-noise 22.9 dB |
| vocLa | B | y | no | Synthesised; judged by idiom, nothing to measure |
| voxAlt_a | B | y | no | CC BY 4.0. voxAlt_a/: 12 files; widest gap 2 semitones; pitch error median 1.9 c (worst 4.5 c); onset median 4.6 ms; harmonic-to-noise 26.2 dB |
| voxBas_a | B | y | no | CC BY 4.0. voxBas_a/: 15 files; widest gap 2 semitones; pitch error median 0.6 c (worst 4.1 c); onset median 6.7 ms; harmonic-to-noise 19.3 dB |
| voxChoirA_a | B | y | no | Licence to confirm. voxChoirA_a/: 10 files; widest gap 2 semitones; pitch error median 2.3 c (worst 10.4 c); onset median 5.2 ms;... |
| voxChoirB_a | B | y | no | Licence to confirm. voxChoirB_a/: 12 files; widest gap 2 semitones; pitch error median 3.0 c (worst 4.5 c); onset median 6.8 ms; harmonic-to-noise... |
| voxChoirS_a | B | y | no | Licence to confirm. voxChoirS_a/: 12 files; widest gap 2 semitones; pitch error median 1.8 c (worst 3.8 c); onset median 4.8 ms; harmonic-to-noise... |
| voxChoirT_a | B | y | no | Licence to confirm. voxChoirT_a/: 10 files; widest gap 2 semitones; pitch error median 1.9 c (worst 10.1 c); onset median 5.6 ms;... |
| voxSop_a | B | y | no | CC BY 4.0. voxSop_a/: 12 files; widest gap 2 semitones; pitch error median 1.9 c (worst 4.4 c); onset median 4.4 ms; harmonic-to-noise 27.1 dB |
| voxTen_a | B | y | no | CC BY 4.0. voxTen_a/: 12 files; widest gap 2 semitones; pitch error median 2.6 c (worst 5.0 c); onset median 5.0 ms; harmonic-to-noise 23.0 dB |
| a2Hammond | C | y | no | Synthesised; judged by idiom, nothing to measure |
| a2Moog | C | y | no | Synthesised; judged by idiom, nothing to measure |
| accBass | C | y | no | Synthesised; judged by idiom, nothing to measure |
| accClar | C | y | no | Synthesised; judged by idiom, nothing to measure |
| altoFlute | C | y | yes | Iowa MIS: free use, no formal licence. altoFlute/: 12 files; widest gap 4 semitones; pitch error median 20.8 c (worst 35.2 c); 8 >15 c (As5, Cs4,... |
| bassoon | C | y | yes | VSO2, CC BY 3.0. bassoon/: 7 files; widest gap 7 semitones; pitch error median 0.5 c (worst 2.3 c); onset median 83.0 ms, 4 late >60 ms;... |
| bossaGuitar | C | y | yes | Iowa MIS: free use. bossaGuitar/: 42 files; widest gap 2 semitones; pitch error median 20.1 c (worst 38.6 c); 35 >15 c (A2, A3, A4, A5…); onset... |
| brassBass | C | y | yes | Iowa MIS: free use. brassBass/: 12 files; widest gap 4 semitones; pitch error median 8.4 c (worst 27.8 c); 2 >15 c (C2, Fs3); onset median 21.9... |
| brassHorn | C | y | yes | Iowa MIS: free use. brassHorn/: 13 files; widest gap 3 semitones; pitch error median 9.0 c (worst 47.8 c); 4 >15 c (D3, D5, F2, F4); onset median... |
| brassTrombone | C | y | yes | Iowa MIS: free use. brassTrombone/: 12 files; widest gap 3 semitones; pitch error median 9.2 c (worst 27.0 c); 3 >15 c (C5, E2, G4); onset median... |
| celloStac | C | n | no | celloStac/: 26 files; widest gap 4 semitones; pitch error median 4.5 c (worst 20.3 c); 2 >15 c (E4-v1, G4-v2); onset median 9.7 ms;... |
| clarinet | C | n | no | clarinet/: 11 files; widest gap 5 semitones; pitch error median 1.4 c (worst 5.2 c); onset median 53.6 ms, 5 late >60 ms; harmonic-to-noise 28.3 dB |
| cvGuitar | C | n | no | CC BY 3.0. cvGuitar/: 46 files; widest gap 3 semitones; pitch error median 4.8 c (worst 22.8 c); 3 >15 c (As5, B5, Cs5); onset median 2.8 ms;... |
| cvGuitarLow | C | n | no | CC BY 3.0. cvGuitarLow/: 32 files; widest gap 3 semitones; pitch error median 16.2 c (worst 38.7 c); 18 >15 c (A2, A3, A4, B3…); onset median 2.7... |
| oboe | C | n | yes | CC0. oboe/: 9 files; widest gap 5 semitones; pitch error median 2.2 c (worst 12.4 c); onset median 12.2 ms; harmonic-to-noise 24.0 dB |
| organFlute | C | n | no | Synthesised; judged by idiom, nothing to measure |
| sidBass | C | y | no | Synthesised; judged by idiom, nothing to measure |
| sidLead | C | y | no | Synthesised; judged by idiom, nothing to measure |
| solBass | C | y | no | Synthesised; judged by idiom, nothing to measure |
| solBloop | C | y | no | Synthesised; judged by idiom, nothing to measure |
| solNasal | C | y | no | Synthesised; judged by idiom, nothing to measure |
| solSquare | C | y | no | Synthesised; judged by idiom, nothing to measure |
| tomBass | C | y | no | Synthesised; judged by idiom, nothing to measure |
| tomChoir | C | y | no | Synthesised; judged by idiom, nothing to measure |
| tomStrings | C | y | no | Synthesised; judged by idiom, nothing to measure |
| traverso | C | y | yes | Synthesised; judged by idiom, nothing to measure |
| violaPizz | C | n | no | violaPizz/: 22 files; widest gap 4 semitones; pitch error median 5.8 c (worst 35.9 c); 3 >15 c (A4-v1, B5-v1, G5-v2); onset median 2.0 ms;... |
| violaStac | C | n | no | violaStac/: 24 files; widest gap 4 semitones; pitch error median 2.1 c (worst 11.4 c); onset median 4.6 ms; harmonic-to-noise 23.1 dB |
| violin | C | y | yes | VSO2 (tonejs), CC BY 3.0. violin/: 11 files; widest gap 5 semitones; pitch error median 6.2 c (worst 17.6 c); 1 >15 c (E5); onset median 4.0 ms;... |
| violinPizz | C | n | no | violinPizz/: 20 files; widest gap 4 semitones; pitch error median 12.0 c (worst 27.7 c); 4 >15 c (A5-v1, C4-v2, C5-v1, E4-v2); onset median 1.7... |
| vocDa | C | y | no | Synthesised; judged by idiom, nothing to measure |
| vocMi | C | y | no | Synthesised; judged by idiom, nothing to measure |
| vocNe | C | y | no | Synthesised; judged by idiom, nothing to measure |
| vocRo | C | y | no | Synthesised; judged by idiom, nothing to measure |
| horn | D | n | no | horn/: 10 files; widest gap 14 semitones; pitch error median 0.1 c (worst 3.2 c); onset median 41.4 ms, 3 late >60 ms; harmonic-to-noise 27.6 dB |

## The plan, first to last [R]

Ordered by prominence times gap. Targets after each item, measured: per-note pitch error under 10 cents, onset under 20 ms, loudness checked against the other sounds in the same band. Every sound change needs your ear first (standing rule), so "listening page" means an A/B page checked by machine before you hear it.

1. Violin: point it at the violinSolo recordings (C to A). Size S-M. Listening page: yes.
2. Bassoon: point it at trioBassoon. Size S. Listening page: yes.
3. Tuning fixes (no code corrects them today) [F]: bossaGuitar is 21.5 cents flat on every note (one global +21 c); altoFlute per-note errors (median 14.5 c, spread 16.6); cvGuitarLow +15.9 c; brassHorn spread 17.4 c; brassBass C2 and F#3 (up to 28 c); cello 2 notes. Size S each. A pure tuning fix is a level-type fix, but give it a short A/B anyway. jazzVibes is +10 c because it is at A=442: authentic, leave it.
4. Late onsets [F]: brassBassP median 72 ms (9 files over 60 ms), brassBass 22 ms. Trim the leading silence, which matters in a timing game. Size S. Listening page: short.
5. Harpsichord (W1, below). Size M-L. Listening page: yes. Opus for the design.
6. orgPrincipal against pipeOrgan, A/B on three organ chorales and a trio sonata. Size M. Owner's ear decides; do not replace unasked.
7. Retire horn (grade D: 14-semitone gaps, onset median 41 ms); retire organFlute (hidden, superseded). accBass and accClar stay parked as you decided (D1263, D1265).

Sessions: Sonnet for items 1-4 (tuning, onsets, re-pointing), each with a machine-checked listening page.

## W1: why the harpsichord is not Leonhardt or Landowska

- The samples are good [F]: VCSL Harpsi4, CC0, 57 keys A1-F6, pitch median 3 c (worst 9 c), onset 0.5 ms, full bandwidth; tuning already period (Werckmeister, A=415, instrument-tuning.ts).
- (a) Instrument model [F]: one recorded choir; the second 8' and the 4' are made from it (registration.ts, D322); no round-robins, so a repeated note is the identical waveform. Landowska's Pleyel was another instrument altogether (16', pedals).
- (b) Timing [F]: phrasing.ts TOUCH agogic is 8 ms, spread 4 ms, rubato cap 18 ms; a great player departs by tens of ms; there is no beat-hierarchy timing and no articulation silences between non-legato notes (overlegato 1.35 is right).
- (c) Ornaments belong to the rules reviewer.
- Work, in order [R]: (1) a second recorded choir and a real 4' from a CC0/CC-BY multi-stop harpsichord (L; 10-15 MB more on phones unless the 8' set is thinned); (2) 2-3 round-robins per key from the same set (M); (3) articulation and timing (M, listening page), mainly through the player's own timing (see the foundations section below).

## G2: Goldberg 13, bars 1-6 (SUPER 16-BIT) [F]

No band override exists for bwv988-13, so the generic 3-voice line-up applies: violin / s16Harpsi / s16Bassoon. The middle voice, the 16-bit harpsichord (22 kHz, 11 bits, decays to nothing in 0.9 s), sits between two sustained voices and drops out. Proposed A/B clips for a builder [R]:
- A: as now (violin / s16Harpsi / s16Bassoon).
- B: violin / s16Strings / s16Bassoon.
- C: violin / s16Bassoon / s16Cello (your bassoon idea [O], bass to cello).
- D: violin / s16Flute / s16Bassoon.

## Corrections to "How to make a new instrument" (origin/claude/lead-designer) [R]

Add: a source-and-licence step; run measure-samples.py (per-note tuning, onset latency, noise); a phone size budget per instrument; a loudness check against the other sounds in its band; articulation researched per D1108 before building.

## Licences, size, Atlas gaps [F]

- Licences: Iowa MIS ("free use", no formal licence): altoFlute, jazzVibes, trio*, brass*, bossaGuitar. "See source text": jazzBass, voxChoir*. CC BY rows need credit on the credits page.
- Size: public/samples is 185 MB; the largest are grand 10.8 MB and harpsichord 10.2 MB. Any new layer set must name its MB.
- Atlas gaps: measured folders with no Atlas row: contrabass, capViolone, capFluteNV, sackbut, harmonium, organ, rhodes3d, hofnerBass/Guitar, choirAahs/Lower/Upper, xylophone, latinPerc, jazzBrushes, bossaKit, ebass, trumpet, oboeSoft/Stac, bassPizz/Stac. specs.inGame shows the bake (harpsichord "22050 Hz, 11 bits" is harpsi16 only). timpLoud is filed under family "voice". The Quality, Justification and Merits columns and a Plan section in the Atlas wait for the Atlas redesign (WP7); build-review.ts and build-page.ts are untouched.

## What the foundations review changes (docs/reviews/FOUNDATIONS.md, branch claude/rules-controls-review)
- Which voice an instrument carries (F3) [R]: G2 is one case of a general rule. A fast-decaying sound (harpsichord, guitar, lute, 16-bit plucks) placed between two sustained voices drops out of the texture. Band line-ups should not put a decaying sound in an inner voice between sustained ones unless the piece's own texture is plucked throughout. Proposed as a line-up check over every piece, run by machine.
- Misses (F4) [R]: no instrument does anything special on a miss; a missed note is silent on every sound. Nothing to change here.
- Timing and articulation as the player's freedom (F6) [R]: on the harpsichord, which has no loudness range, expression lives in timing and articulation. W1's fix should therefore come mainly from letting the player's own timing and detachment through (articulation silences between non-legato notes, held according to how the player releases), not from enlarging the game's automatic agogic (8 ms) on its own. The game's automatic timing stays small; the player's is free (D1383 in spirit).
- Free loudness per instrument (F6, D1383) [R]: each sound's gesture range should match what its players can do (harpsichord none, organ by registration only, winds and strings wide). The brass and organ held level-neutral today is the case F6 asks the owner about.
