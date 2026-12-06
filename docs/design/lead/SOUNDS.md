# Four new electronic / dance sounds: research sheet (lead designer, D1896)

## Why the old two failed (my judgement against real Plastikman)
BERLIN MINIMAL and DETROIT TECHNO (D1810-D1815) were BERLIN SCHOOL's preset with renamed patches: the same five slots (lead, sequencer, pad, sequencer, bass), the same seating, the same `space` echo, the same gain. So all three sounded like one family re-filtered. Against Plastikman (*Sheet One*, 1993; *Musik*, 1994; *Consumed*, 1998) three things were missing:
1. **No 303.** Plastikman is built on the TB-303's squelch: a sawtooth or square through a resonant filter whose envelope snaps shut on each note, accents, and slides into tied notes. mnBass was a clean sine.
2. **Too full.** Minimal techno is two or three elements at a time with a lot of space between them; mnPad (a sustained pad) works against that.
3. **No dub space.** The rim and the top line throw into a long, dark, filtered delay; the old kit was dry, with the echo on the voices instead.
DETROIT TECHNO was a warmer BERLIN SCHOOL; the owner now wants another genre in its place (EDM).

## Rules for all four
- Each pitched voice plays only its written notes, one line each (a 303 is monophonic; that suits a Bach voice).
- Glides (Patch.slide) only into notes that are already joined (legato) in the score, which is what a 303 programmer does with "slide"; synths may do this, real instruments may not.
- Drums are unpitched, under the band (D601 strict), on their own grid in drum-grids.ts; no drum is louder than the quietest voice.
- Machine checks before the owner hears anything (CLAUDE.md): note counts, each voice alone sounds as notes at the written pitch, variants differ, no masking (voice-probe closest pair plus a masking measure; distortion is the danger).

## 1. MINIMAL (model: Plastikman)
- **Bass voice: a 303.** Saw (or square on minor-key pieces, chosen by ear), 4-pole resonant low-pass, high Q, a short filter envelope (60-120 ms), mild drive, slide into joined notes. This is the sound's identity.
- **Upper voices: thin and dry.** A sine-plus-click blip (a short pluck) on the top voice, a second 303 voice an octave of timbre apart (square, more closed) on the middle voice, so the polyphony reads as two acid lines and a blip. No pad.
- **Four voices:** the fourth (tenor) on a muted, filtered pulse stab with a short decay; still no sustained pad.
- **Space:** a dub delay (dotted eighth, dark, high feedback) on the top voice and the rim only.
- **Drums (new style `acid`):** 808/909 kick on the floor, a rimshot pattern, closed hats only, no clap; very quiet, very dry except the rim throws. Tempo 120-130 if the piece allows; otherwise the piece's own tempo with the grid at half or double.

## 2. EDM (in place of DETROIT TECHNO)
- **Subject-bearing top voice: a detuned "supersaw" lead** (seven saws spread, bright, a little chorus), the festival sound.
- **Middle voice: a pluck** (short, bright, filter envelope), the progressive-house arpeggio timbre.
- **Bass: a reese-free clean sub with a saw edge** (so the line is heard on a phone).
- **Drums (new style `edm`):** big kick on the floor, clap on 2 and 4, open hat off the beat, a snare roll only at the piece's climax (form-points), no riser noise over the band.
- **Sidechain pumping:** tried at a light depth. It ducks the band on the kick, tied to the drums, not the score, so it does not break the loudness wall; it stays only if the masking check passes with it on.

## 3. SYNTH POP (model: New Order, *Power, Corruption & Lies*, *Low-Life*)
- **Drums (new style `synthpop`):** a drum machine (Oberheim DMX / LinnDrum style: the `linn` kit exists), straight eighth hats, snare on 2 and 4, the sequenced sixteenth-note hat of "Blue Monday" as a variant.
- **Bass voice: a sequenced synth bass** (Moog-type square, short, punchy).
- **One inner voice (three- and four-voice pieces): a high melodic bass guitar** (Peter Hook's role): a pick attack, chorus, the instrument's real range (E1-G4 on a four-string, high frets); it takes the voice nearest that range and only if all its notes fit; otherwise that voice goes to the string machine. A real instrument: no slides, no impossible speed.
- **Top voice: a bright poly-synth lead** (Prophet-type, two saws, a little detune). **Remaining voice: string machine** (Solina-type ensemble), soft attack under 0.1 s (D299).

## 4. FORRÓ (Brazilian; a band sound, not a synth)
- **Accordion on the upper voices.** An accordion patch already exists (D1263, never offered to players); the forró sound uses its reeds with a brighter, musette-free "forró" register (two reeds in unison, a little tremolo of the bellows), as Dominguinhos or Luiz Gonzaga would. A real instrument: the bellows' attack, the instrument's range, no slides.
- **Bass voice:** the accordion's bass side only if the line fits its range and speed; otherwise an acoustic bass (a plucked upright, as in modern forró bands). Decided per piece by the range check, not by taste.
- **Drums (new style `forro`):** zabumba (the bass head struck with the mallet on 1 and the and of 2, the bacalhau stick clicking on the underside), triangle (open and closed, the steady sixteenths of the baião), a light shaker (ganzá) optional. Baião or xote by the piece's metre and tempo; in triple metre a xote-like lilt, chosen by drum-fit's FITS rule.
- Placed in the picker beside CHORINHO and BOSSA NOVA.

## Pieces for the listening page
Invention 1 (BWV 772, two voices), WTC I/2 fugue (three voices, the semiquaver riff that suits a sequencer), one four-voice fugue (WTC I/1). Bars 1-9; A = the piece's current default; drums on. 4 sounds x 3 pieces = 12 clips, plus A.
