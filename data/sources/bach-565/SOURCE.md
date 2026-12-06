# Source: Bach, Toccata and Fugue in D minor, BWV 565 (D1851; provisional)

Fetched 6 December 2026 by Forkel 2 (batch 4 imports). Mutopia Project LilyPond, id 1780
(https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1780; files under `mutopia/1780/`). Collection `ofugue` (ORGAN FUGUES), MORE tab only.

| game id | piece | score in the .ly | licence |
|---|---|---|---|
| bwv565 | Toccata and Fugue in D minor (one piece, the two movements as the file sets them) | 0 | Public Domain (the typesetter's dedication; "maintainer: Anonymous") |

**Provisional**: ornaments are as the file prints them and have not been compared with the print. No note is added. The authenticity of BWV 565 is disputed; the owner's rule is whole works, so it is imported as catalogued.

Read: RH:1 1497, RH:2 402, left hand (LH:1, LH:2 and LH:3 joined) 1391, pedal 321, plus 42 band notes = 3653; LilyPond's own count is 3654 (3640 distinct onset-and-pitch pairs): one unison of two layers (A3 at bar 30) is merged (D363).
Four voices (soprano, alto, left hand, pedal); the pedal is not playable. `\repeat volta 5 { d4 r d r }` inside `\unfoldRepeats` is the five written-out bars. No pickup; 4/4 throughout, 143 bars.
The file needed `\scaleDurations #'(2 . 3) { }`, which lily.py now reads (D1850, test/d1850-lily-scaledurations.test.ts).

No second source was compared, so no disagreeing bars are listed.
