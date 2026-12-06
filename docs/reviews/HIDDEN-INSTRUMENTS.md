# Defined but rarely heard instruments (read from origin/claude/wtc-touchscreen-game-pzwxs4)

## The sax on BOSSA NOVA
- Rule: src/touch/sound/presets.ts (bossaNova, `by`): the tenor sax (b2Sax) joins only at 5 voices. D547 says so.
- Pieces with exactly 5 voices: main game 2 of 97 (I/4, I/22; data/touch/pieces.json). Main game voices: 2v=26, 3v=44, 4v=25, 5v=2. MORE BACH 16 of 545 (2v=142, 3v=147, 4v=135, 5v=16, 6+ about 28, 1v=76).
- Both main 5-voice pieces default to other sounds (I/4 string consort, I/22 solo voices, src/touch/piece-sound.ts). So the sax is heard only if a player picks BOSSA on them.
- Extra routes to the sax, all hand-written seat tables, never a default: octave-seats.ts (II/15, I/Prelude 2), seats/more-bach.ts (24 lines: Mass in B minor, a motet, bwv997-3, bwv1043-3), seats/concertos.ts (about 40 lines, 7-10 voice concertos). BOSSA is the default sound of only 8 pieces (II/7 plus 7 MORE BACH) and none of them has a sax seat.
- Net: the sax sounds in roughly 2 + 2 + 24 + 40 pieces, all by player choice of BOSSA.

## Reports
- No report counted how often each instrument is heard. No "b2Sax" or "usage" check in docs/reviews, docs/audits, INSTRUMENT-PROJECT.md or BACKLOG (grep, no hits).
- What they checked: rules and decisions in force (reviews/rules-review-5dec), code dead weight (audits/CODE-AUDIT-PHASE1: unused exports and files, not unused instruments), inner-voice loudness (audits/inner-voices), mass colours, the pop-you pipeline. Decision rows check levels, bass audibility on a phone (D645, D709), octave and stretch limits (D631-D638), memory (D541), drum fit.
- The sound-by-sound work (D547, D560, D563) rendered only I/21, II/9, I/2: 2 to 4 voices, so the 5-voice seat was never rendered in the balance checks I found.

## Other instruments first appearing only at 5 or more voices (presets.ts `by`, by parsing)
Reached at 5 voices (only 2 main pieces, 16 MORE BACH pieces have 5 voices):
analog solSquare; super16 s16Flute (and s16Cello at 6); sid64 sidThin; vocalSynth vocMi; soloVoices singS2 (I/22 default); tomita tomStrings; oboeTrio trioHarpsi; bachBrass bachTrumpetMute; chorinho c2Clarinet; abbeyRoad a2Trumpet; beatles a3Vox; krautrock k2Clean; bossaNova b2Sax; trialWinds trialHorn; guitarQuartet gqLow2.
Caveat: a hand-written per-piece seat table (octave-seats, seats/*) can give some of these at lower counts (chorinho clarinet does, in II/3, II/15 and others). Exact per-instrument piece counts need a script run on the real engine; I did not run one.
