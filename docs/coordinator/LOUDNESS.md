LOUDNESS: what the project does and believes

1. WHOLE PIECE
- Every piece is matched to a common target, measured on a phone-speaker model (mono, high-passed, integrated loudness) against the median of the 48 default fugues. Outliers more than about 1 unit away get a per-piece, per-sound gain (Art of Fugue, Inventions/Sinfonias, three early fugues). Tables: src/touch/sound/piece-levels.ts. Only the first (three fugues) has a test (test/d593-piece-level.test.ts); the later tables were measured offline: intended, not re-checked.
- The computer path is only spot-checked (wider spread, judged "within spread"), not matched. The piano was found far too quiet on a phone and fixed (mono fold, phone dynamic range, treble lift): measured fix, no standing test.
- Piece level is a constant of the piece and sound, never of play.

2. VOICES WITHIN A PIECE
- Automatic balance, enforced by test/d508-balance.test.ts: no standing lift for the player, band's quiet voices brought up, no voice far under the loudest with the player on any voice, phone and computer. The player's own subject entries come forward slightly, by the note's place in the score (right or wrong alike).
- Bass audible on a phone: enforced by test/d645-bass-phone.test.ts; balance is measured after the band's full chain so a rebuild can't undo it.
- "Loudness never tied to the score": partly enforced by source-reading tests (the lift code must not read the right/wrong flag); otherwise the owner's standing word.
- Player's loudness gestures are free (owner ruling 4 Dec): the old "subtle" cap is lifted, strings first, other instruments to be asked the same way. The polyphony is guarded by the automatic balance, not by limiting the player. Ruling only: no test shows the balance holds under extreme gestures.
- Registration buttons (harpsichord, organ) and Busoni's terraced readings supply dynamics without touch.

3. ACROSS INSTRUMENTS AND BANDS
- Cross-sound matching is the same phone-model measurement, per piece and sound. No general test says "all sounds within X of each other".
- Instrument project lists "loudness control for every instrument" as standing; new sounds (e.g. guitars) carry "levels matched to the other sounds, on phone and computer" as a to-do before shipping.
- No sound change ships unheard, except pure level refits fixing a rule violation.

OPEN PROBLEMS
- Thin-textures trial (Quantz): the cello seat is covered in 27 of 122 notes, breaking "bass stays audible"; a level refit is pending (BACKLOG).
- Band/ensemble levels are per case; the owner asked for the oboe d'amore a bit louder (Capella 2 feedback).
- Computer path not level-matched.
- Nothing tests free gestures against buried inner voices.

Sources: decisions D508, D593, D645, D703, D715, D738, D421, D1383; CLAUDE.md; docs/BACKLOG.md lines 42, 100, 294, 405.
