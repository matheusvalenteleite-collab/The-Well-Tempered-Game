# What limits the solo PIANO (read from code, 6 Dec)

Library: Salamander Grand Piano V3 (Alexander Holm), CC BY 3.0 (credit string src/touch/sound/credits.ts PIANO_CREDIT; public/samples/LICENSES.txt). Source named: github.com/sfzinstruments/SalamanderGrandPiano.
Files: public/samples/grand/ , 22 pitches (A, C, D#, F# per octave, A1-C7; every minor third) x 2 layers (v7, v12), trimmed, later 24 kHz mono 3 s (D560). Original has 16 layers, ~every 3rd key. Other pitches pitch-shifted up to 3 semitones (maxShift 3; extend down 5).
Layers: v12 (forte) main; v7 (softer) swapped in under -1.5 dB (soft below 0.8414). No crossfade between layers, only a switch.
Timbre vs loudness: yes, partly: velTone high shelf at 1800 Hz, 1.5 dB brightness per dB, -8..+5 dB (sampled.ts piano). Level from score model pianoLevels (practice.ts, +-4..6 dB).
Release/damper: no release samples (harpsichord has "harpsichordRel", piano none). Dampers are a synthetic fade: time constant 45 ms low to 16 ms high, top undamped above MIDI 89, tail, staccato and slur variants (D339, D405).
Not modelled (no code found): pedal resonance, sympathetic strings, una corda, half pedal, key/mechanical noise, hammer/pedal noises. Only the room send (SALON_SEND reverb) and a phone lift (PIANO_PHONE_LIFT 800 Hz +5 dB).
Voicing: automatic per-note level from the score (register balance, contour, metre, phrase arcs, cadences: practice.ts pianoLevels), no per-line voicing by role; "balance is the player's touch" (D358). One piano, each voice placed by key (PIANO_ONE).
Player gestures today: three zones per bar, soft/normal/strong = -3/0/+3 dB (touch-expr.ts PIANO_ZONE_DB, D385) plus the free loudness gestures (D1383); effect = level + velTone brightness + soft-layer switch. Lengths from phrasing; touch trial (origin/claude/instrument-piano, D1881) changes lengths only; no pedal control.

## Biggest gaps vs real piano (most audible first)
1. Only 2 velocity layers, switched not blended, and pitch-shifted between every minor third: dynamics sound like a volume knob plus a filter; repeated notes sound identical (no round-robin).
2. No sympathetic/pedal resonance (undamped strings ringing with the held notes): the piano's "bloom" and body; chords and sustained lines sound dry.
3. Real pedal absent (only syncopated-pedal trial = longer lengths, not resonance); no half pedal or una corda.
4. Release is a synthetic fade, no damper thud/release samples; notes end like a gate fade; no key/mechanism noise.
5. Low fidelity of the files: 24 kHz mono, 3 s (D560): lost top-end air and long decay; room is a generic send.
## Fixable with free material
Referenced in repo: only Salamander (CC BY 3.0, same source) which also has 16 layers, release samples and pedal-down/resonance samples (the sfz instrument is known to include these; check, not verified in repo). Then: all 16 layers/every third key at higher quality, release samples, a resonance layer: size cost is the limit (phone download). No other piano set is referenced in the repo.

## Owner, 6 Dec (after this audit)
Confirms the reading: a piano that sounds and responds like a real instrument (richer sound, voicing, pedal), not finer tweaks to note lengths. "How can Glenn Gould sit down at the piano and play the two-part inventions and make us transcend to heavens?"
