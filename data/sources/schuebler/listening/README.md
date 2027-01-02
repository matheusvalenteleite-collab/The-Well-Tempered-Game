# How the Schübler registration listening page was made (workshop/listening/schuebler-organ/; 30 November 2026; D1134)

1. `npx vite --port 5321 --strictPort` (the dev server: render.cjs imports the game's own modules).
2. `node render.cjs 5321 clips.json <scratch>/r` and `node render.cjs 5321 solos.json <scratch>/r` (and `solos2.json`, 646 and 647):
   each clip from data/touch/more-bach.json through the real engine offline (the Mass page's render-kyrie.cjs way), PIPE ORGAN with the
   clip's line-up put in as the piece's own (Preset.pieces), Herr Bach's demonstration on the voice offered first, a phone context,
   stereo f32 at 32 kHz. ProtoGame's `bpm` counts quarter notes in every metre (650 at 83 = dotted quarter 55; 648 at 60 = dotted quarter 40).
   A `solo` clip is one line alone (every other seat 80 dB down, every note still played).
3. `python3 -I measure.py <scratch>/r`: each render's loudness full range and through the phone model (tools/touch/bass-phone/measure.py's:
   mono, two 600 Hz high-passes, ebur128), and for each clip the bass gap (the loudest other line alone minus the bass alone, LU).
4. `node encode.cjs <scratch>/r workshop/listening/schuebler-organ 645-A-principal 645-B-trompete 645-C-cornet 649 650 648`: -20 LUFS integrated,
   a limiter at -1 dBFS, a 1.5 s fade-out, MP3 96 kbps stereo.

Measured (phone LUFS of each line alone, top line first; bass gap):
645 A (Principal ×2, orgPedal8) -31.9 / -37.3 / -42.0, gap 10.1 · B (orgFlute, orgTrompete, orgSubbass) -36.2 / -34.3 / -38.1, gap 3.8 ·
C (orgFlute, orgCornet, orgSubbass) -36.1 / -38.3 / -38.1, gap 2.0 · 649 -31.0 / -32.3 / -35.7, gap 4.7 · 650 -32.4 / -32.2 / -36.2, gap 4.0 ·
648 (hymn +2 dB, pedal +2 dB) -29.6 / -37.1 / -38.0 / -35.3, gap 5.7 (7.7 before the pedal's +2) · 646 (left hand +3 dB) gap 5.4 (8.3 before) · 647 gap 4.9.

**Re-rendered (D1140, 30 Nov 2026).** The first clips had wrong notes in Herr Bach's line (his taps misjudged against this harness's
stand-in rows). render.cjs now gives him a silent stand-in line and the band plays every real line; each line alone was checked
note by note against the score (pitch measured). Restart the dev server before rendering: one that reloaded mid-run ignored seat levels.
Phone bass gaps now: 645 A 9.0, B 4.8, C 0.8; 646 6.4; 647 4.1; 648 5.3; 649 5.4; 650 5.0.

**D1142 (30 Nov 2026).** 646's left hand +4 dB (was +3; solos2.json): its phone bass gap 6.4 → 5.4. 650's hymn retimed to the MIDI's
rhythm (the importer's `rhythmFromMidi`); 650 and its solos re-rendered on a freshly started dev server: gap 4.9; 650.mp3 re-encoded.
