# Gesture improvisation: where we are, and the next round (Quantz, 5 Dec 2026)

Owner's top priority: gestures that let the player improvise on the sound. D1383 (4 Dec): the player's own loudness is FREE;
the game's automatic balance, not a cap, guards the polyphony. Block D1750-D1769. Branch `claude/gesture-improv`.

## 1. What exists (live to players)
- **Every sound:** landing place sets a colour; a held sway shapes the held note; slides, joins, set-and-release per instrument.
- **Second layer (flick, push, shake):** STRING CONSORT bowed by the thumb (D1055-D1060); every guitar's pick place, hard pick,
  bend, hammer-on, glide (D1061-D1066); harp glissando (D1141); SWITCHED-ON, GAME BOY, TOMITA (D1190, stronger shake D1242);
  PSYCH's guitar pedals by gesture, hold grows an echo (D1199, D1241). Harpsichord thumb's keys (D1500, 3.83).
- **Loudness by gesture:** only small. Winds' breath and brass swell ±4 dB, the piano's three zones ±4 dB, voices' open vowel
  +3 dB, synths' push trimmed to about 1 LU (`touch-expr.ts`, `synth-hands.ts`). All still sized by D508's old "subtle" rule.

## 2. Waiting for the owner's ear (built, not to players)
| What | Page |
| --- | --- |
| THE FREE BOW: sway speed = loudness (about 18 dB), a rock = vibrato (D1470-D1475) | https://claude.ai/artifact/B6HDuKB67UNXd88G1JBcnK |
| d'Anglebert: the harpsichord's eight gestures + three repeat ways | https://claude.ai/artifact/8B8nSpygskZkPkrVj5CXuY |
| Full tempo control, the slider (D1480-D1481) | https://claude.ai/artifact/2hnDsCeZQKTVrZzoHsyotN |
| Pisendel: bow length (D1520) | https://claude.ai/artifact/8R9SA8LoCmLVX34dnaXWbh |
| Ornaments at will (D1396) | https://claude.ai/artifact/1sQ3YVHLCLYGqWxX5X5b3N |

(Pisendel 4's audible bow, D1560-D1563, is approved and in the developer view, 3.84. The coordinator's waiting page
WwjUhsuaPW7T52LZ6my2Jz still shows 2 Dec's items and none of the above: it needs refreshing.)

## 3. The gaps (where the player still cannot improvise on the sound)
1. **No automatic balance exists.** D1383 rests on it, but nothing in the code makes room for the other lines when the player is
   loud (the free bow's own "Next" item 1, `STRINGS-FREE-EXPRESSION.md`). Until it exists, every other loudness gesture stays capped.
2. **Loudness freedom is strings-only.** Flute, oboe, recorder, brass, voices and organ swell can each make a real messa di voce
   (a flautist's crescendo is 15-20 dB), but the game gives them ±4 dB.
3. **The piano has no touch.** The landing place picks one of three zones; how hard the thumb lands (the flick's speed) does
   nothing, though a key's loudness is exactly that. (Harpsichord and organ: no touch dynamics, rightly, D1108.)
4. **"Hold grows an echo"** (approved idea, D1240) is still only on PSYCH: TOMITA, SUPER 16-BIT, ABBEY ROAD's guitars, BERLIN SCHOOL.
5. **DUB** (approved as new, 4 Dec) does not exist: an instrument whose whole point is improvising on the sound (throws, drop-outs).
6. **Winds and voices have no flick, push and shake** (Batch 4, waits on the instrument project's voice engine); CLASSIC CHIP,
   SID 64, VOCAL SYNTH lab-only; SUPER 16-BIT, BERLIN SCHOOL not built; players are not told any gesture exists (USER'S MANUAL).

## 4. The next round, best first (proposal; nothing built until the coordinator's go)
1. **THE BAND MAKES ROOM (the automatic balance).** When the player's line rises above its normal level, the band lines it would
   cover (same register, by a masking estimate per note, as the listening-page checks do) are lifted toward audibility and the
   player's line is kept out of their way in its presence band; the bass's floor always kept. Never tied to the score, never a
   note added. Foundation for every item below. A/B: the free bow played loud through a whole fugue, with and without.
2. **THE FREE BREATH: real messa di voce on the sustaining families.** The held sway's swell widened from ±4 dB to the free bow's
   range (about 18 dB, still to soft settling) on the winds first (traverso, oboe, recorder: ZELENKA TRIO, FLUTE & HARP), the
   brightness following as on a real flute (louder = brighter, overblown edge), then brass and voices, then the organ's swell.
   As players can (D1108): a flute cannot attack loud and low, so the curve per instrument and register.
3. **THE PIANO'S TOUCH.** The thumb's landing speed (the flick reader, never delaying the note) chooses the strike's loudness
   and brightness, pp to ff (about 20 dB), the place still the colour. Then JAZZ QUARTET's piano.
4. **THE ECHO EVERYWHERE IT SUITS.** "Hold grows an echo" on TOMITA (its slapback becomes the hold's: the owner's own words),
   SUPER 16-BIT (the SNES echo buffer) and ABBEY ROAD's guitars; one shared module from `psych-fx.ts`.
5. **DUB, first sketch.** The push throws the echo (spring reverb and tape echo), the shake drops the band out under the
   player's note; a showcase only, to show the idea before an instrument is built.

Each: a prototype, then one machine-checked listening page (each clip holds its part, each part alone sounds as notes, variants
differ, nothing masks: for items 1-3 the masking check is the point). Items 1-2 first, one page.
