# JAZZ QUARTET's piano: blues and jazz gestures (5 Dec 2026, design + listening page; nothing built, no decision number)

**COVER NOTE (plain English)**
- I made seven short clips of the JAZZ QUARTET piano playing Bach's own notes (Fugue I/2, bars 3-8) with different touches: accents, ghost notes, swing, a rolled chord, and all three together.
- Listening page: https://claude.ai/artifact/9FpgqGuYiaY4aZ8Q1Xwqds. It passed the machine checks. It does not pass your ear yet; no sound is in the game.
- A piano cannot bend, so the "blue" colour comes from touch and timing, not from pitch.
- Accents (the flick), ghost notes and swing add no notes at all. I recommend building those three, if they please you.
- The rolled chord is the only one that sounds extra pitches (17 in these bars), all already sounding in the band.
- **Question: may the rolled chord sound the band's own pitches (as GAME BOY's arpeggio does, D1178)? I'll leave it out unless you say yes.**

## Grammar (to the gesture map, docs/design/GESTURES-MAP.md)
| Gesture | Piano result | Notes added |
|---|---|---|
| flick on a note | hard, bright strike (loud sample layer) | none |
| push | touch from soft to hard across the line | none |
| join between notes (thumb to thumb) | the second eighth comes late and lighter | none |
| quick note between two beats | ghost: soft, dead, short | none |
| shake on a long held note | rolled chord of the band's pitches, bottom up, 28 ms apart | extra strikes, band pitches only |
Not offered: bends, crushed blue notes, licks (they add pitches Bach did not write; the crush is the owner's call, wall (c) in BACKLOG).

## What was built
`tools/research/jazz-piano-gestures/build.py` renders offline from the game's own banks (Salamander grand, two layers; jazzVibes; jazzBass; no drums). Vibes -2 dB and bass +1 dB against the piano, panned as the game seats them. Clips are -20 LUFS, 96 kbps. The piano plays the alto of I/2.
- B accents: 21 of 55 notes hard (beats 2 and 4, long off-beat notes). C ghosts: 16 written sixteenths dead and soft. D swing: off-beat eighths moved to the triplet (mean shift 75 ms), piano only. E roll: 17 extra strikes on long notes. F all three.

## Machine checks (report: run build.py)
- Note counts: 55 piano notes in A-D and F (onset detector found 55 in each; E found 55 onsets since the roll's strikes sit 28 ms apart; 17 extra strikes counted by the script). Vibes 56 and bass 19 written notes.
- Each part alone: vibes 54/56 and bass 19/19 within 100 cents; piano A 55/55. The written pitch is the strongest of its neighbours in 100% (A, E), 98% (D), 93% (B), 85% (C), 82% (F) of strikes. The misses are ghosts and fast notes sitting under a ringing previous note, so partly by design. Harmonic-to-noise 6.5-19 dB, no hiss.
- Variants differ from A: B has 21 notes over 3 dB louder and 30 softer; C 15 softer; D shifts timing 75 ms on average; E adds 17 strikes; F combines them.
- Masking: the piano keeps its own partials within 6 dB of the band in 25 of 26 long notes in every clip.
**Not checked:** drums and the game's chain (club reverb) are absent; swing is the piano alone against a straight band, so the real game needs the brushes to swing too (jazz-drums.ts already plays a swing pattern; not tested together). Ghosts are short at 0.2 s; the real instrument's feel under a thumb is unknown.

## JOKER
1. **What a top pro would do unasked:** a jazz pianist would also change the left hand's weight (the alto's bottom notes warmer than the top) and would "lay back" slightly behind the drummer's ride, not only swing the eighths. They would also vary accents by phrase rather than a fixed backbeat pattern.
2. **Rawest material:** recordings of John Lewis (MJQ, "Django", "Concorde"), Wynton Kelly and Red Garland for comping touch; transcriptions of Lewis's Bach-inspired fugues (MJQ "Fontessa", "Vendome"); Salamander's own velocity layers (we use only two, 7 and 12 of 16).
3. **Methods and tools:** map touch to the sample layers by velocity curve measured from real playing (MIDI of a pianist playing the same bars); measure swing ratios from MJQ recordings (about 1.6:1 at medium tempo, 2:1 at slow); onset and tempo tracking (librosa, Sonic Visualiser) on those recordings, then fit ratio and accent patterns.
4. **What other than you or me would show it is right:** a working jazz pianist or an MJQ-literate listener rating the clips blind against a real John Lewis fugue take; and the owner's own ear on the page, plus a spectral comparison of our ghost notes with a recorded ghosted note.
