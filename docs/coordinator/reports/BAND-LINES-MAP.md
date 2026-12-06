# Band lines map (dev branch, read-only survey, 6 Dec)

Source of truth: src/touch/sound/presets.ts (`by` = line-up per number of voices, top voice first; `slots` = 5-voice default),
patches.ts, patch-tuning.ts; the picker list is src/bench/PlayPop.tsx:46 POP_SOUNDS.
Terms: "line" = one of Bach's voices; "doubled" = a second instrument/sample on the same notes (unison or octave).

## 1. Table (voices 2 to 5; "+" = extra instrument on the same line)
| Band (presets.ts line) | Instruments by line, top to bottom (5 voices) | Shared line / not Bach's |
|---|---|---|
| CLASSIC CHIP, GAME BOY (169, 171) | 5 console voices, one per line | none; chip has drums chipMarch |
| HARPSICHORD, PIANO (176, 182) | one keyboard, every line | one instrument, all lines (a solo, not a band) |
| SWITCHED-ON, SUPER 16-BIT, SID 64 (187, 206, 250) | one synth voice per line | none |
| PIPE ORGAN (271) | principals on 3 lines, pedal on bass | pedal sounds 16', 8', 4' of the same line (stops; voice-note.ts:327 `Patch.under`, one rank an octave under) |
| VOCAL SYNTH, SOLO VOICES, TOMITA (376, 396, 439) | S, A, T, B voices | BWV 54 alto layered with oboe (patch-tuning.ts:360-373, `double`) |
| STRING CONSORT (458) | violin, violin, viola, viola, cello | 4-5 voices: two violins on 2 lines, two violas; one instrument kind per 2 lines but each plays its own line |
| BAROQUE BAND (486) | violin, violin, oboe, viola, cello + harpsichord | HARPSICHORD DOUBLES THE CELLO (unison; bass line only) |
| ZELENKA TRIO (516) | oboe I, oboe II, harpsichord (inner, 5 v only), bassoon, cello | 3 v: cello + harpsichord join the BASSOON line (script, in/out); 4 v: harpsichord joins cello; harpsichord also plays the bass an octave below ("strong" continuo) |
| BACH BRASS (544) | trumpet, trumpet (muted), horn, trombone, bass trombone | each fugue ENTRY is doubled in unison by a second brass player (band-growth.ts:52) |
| JAZZ QUARTET (588) | vibes, piano x3, double bass | piano takes ALL inner lines (3 lines, one instrument); I/6 swaps one for sax; brushes (drums) |
| SALSA (618) | trumpet, trombone, trombone, tres, bass | tres = 2 strings per course: unison + octave strings (patch-tuning.ts:294); congas/timbales groove "salsaBand" |
| CHORINHO (646) | flute, clarinet, bandolim, cavaquinho, 7-string | bandolim/cavaco double courses (patch-tuning.ts:300); percussion "choroBand" |
| ABBEY ROAD (674) | Moog, guitar, trumpet, Hammond, bass | 1-2 voices: guitar alone takes the top line; rock drums "abbeyRock" |
| BEATLES (705) | guitar, guitar (John), vox, 12-string, bass | 12-string plays each line with octave + unison strings (patches.ts:7 TWELVE_COURSES); drums |
| PSYCH (731) | Mellotron flute, synth, clean guitar, fuzz guitar, Moog | motorik drums; none doubled |
| BOSSA NOVA (758) | flute, Rhodes, sax, nylon guitar, bass | 1 voice = guitar; 2 voices = flute + guitar (bass absent); bossa drums |
| BERLIN SCHOOL / MINIMAL / DETROIT (785, 808, 815) | lead, sequencer, pad/strings, sequencer, bass | one patch (`Seq`) on two lines; no drums |
| FLUTE & HARP (824) | flute, viola, harp, harp, cello | two harps = two lines, one instrument kind |
| ORCHESTRA & ORGAN (846) | violin, violin, viola, viola, cello | STAGED UNISON DOUBLES: oboes, horn, bassoon, then organ + pedal join each string line by form stage (patch-tuning.ts:343-364; patch-types.ts:254) |
| CAPELLA, CAPELLA CHOIR (Mass only; capella.ts) | S A T B singers + orchestra | choir has 3 singers a part; violone 16' sub (voice-note.ts:366) |
Drums: JAZZ QUARTET, SALSA, CHORINHO, ABBEY ROAD, BEATLES, PSYCH, BOSSA NOVA only (groove/kit keys in presets.ts); unpitched, always under the band.

## 2. Cases that break the literal rule ("every instrument plays ONE of Bach's lines; drums unpitched")
A. Two instruments on one line (doubling):
 - BAROQUE BAND: harpsichord on the cello line: patches.ts:533 (`bandCello.double`), patch-tuning.ts:107-112 (CONTINUO), voice-note.ts:333.
 - ZELENKA TRIO: continuo cello + harpsichord on bassoon/cello line: patches.ts:543 (`trioCello.continuo`), patch-tuning.ts:175-177, trio-continuo.ts (scripts), trio.ts spansOf.
 - ZELENKA TRIO harpsichord also an octave BELOW the bass: patch-tuning.ts:177 (`octave: true`), voice-note.ts:374.
 - BACH BRASS: second player on every entry: band-growth.ts:52 (BRASS_UNISON), :89 unisonSpans; voice-note.ts:234-240.
 - ORCHESTRA & ORGAN: winds, horn, organ, pedal join strings: patch-tuning.ts:343-364 (ORCH_*, stagePart), patch-types.ts:254; presets.ts:846.
B. One instrument playing several lines: JAZZ QUARTET piano on 3 lines (presets.ts:588-612); HARPSICHORD/PIANO solos (176,182); PIPE ORGAN (one organ, 4-5 lines).
C. An instrument doubling its own line at the octave or by extra strings (still one player):
 - PIPE ORGAN pedal 16'/8'/4' and Subbass: presets.ts:267-275, voice-note.ts:327; SALSA tres (patch-tuning.ts:294); BEATLES 12-string (patches.ts:7); CHORINHO courses (patch-tuning.ts:300).
D. A line that is not Bach's / added material: none found for pitches (ornaments only from the print; continuo harpsichord copies the bass, adds no chords). BEATLES/ABBEY "Vox"/Moog play Bach lines. Drums are the only unpitched, non-Bach part.
E. Fewer players than lines or missing lines: BOSSA NOVA with 3 voices (no Rhodes, presets.ts:758-774); ABBEY ROAD 1-2 voices (guitar + bass) - not rule breaks, only line-ups.
F. Not a band: CAPELLA's singers are sections of 3 (capella.ts CAP_SECTION), violone sub (voice-note.ts:366).

## 3. Proposed wording
"An INSTRUMENT is one player or one sound-source with its own seat; it plays one of Bach's lines (or, as a keyboard or organ, several), never a line he did not write. A line is DOUBLED when a second instrument, or the same instrument's octave strings or stops, sounds the same notes in unison or at the octave, with no new pitch; doubles come with the form (entries, continuo, climax), never from the player's score. A BAND is the set of instruments that together play all of Bach's lines, plus drums, which are unpitched, sit under the band and belong to no line."
All current bands satisfy this EXCEPT:
 - ZELENKA TRIO's harpsichord an octave below the bass only if "octave" counts as doubling: it does; fine.
 - JAZZ QUARTET's one piano on 3 lines: fine only if "keyboard may take several lines" stays in the wording (the wording above allows it).
 - JAZZ QUARTET/BOSSA NOVA/SALSA/ABBEY 1-2-voice line-ups drop some instruments: allowed ("together play all the lines" holds for the lines present).
 - Nothing found that adds a pitch Bach did not write; no band would still break the rule.
