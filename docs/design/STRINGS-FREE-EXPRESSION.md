# STRING CONSORT: THE FREE BOW (design and prototype, 5 Dec 2026; D1470-D1476)

**Cover note for the owner**
1. Below, first: exactly what each thumb does and what you hear, with numbers, checked against the code.
2. Writing it out exposed three weak points in what I built. They are listed plainly under "Three things that are wrong", each with a fix.
3. The most important one: when you pass a note to the other thumb, the direction of the new thumb's sweep is ignored today. A real violinist changes bow there. I recommend the fix in point A below.
4. **One question:** may I build fixes A, B and C (described below) and re-make the listening page with them? I recommend yes.

---

## How to play it, thumb by thumb (plain English)

**Holding the phone.** Sideways, a thumb on each side. On each side the outer strip of the screen, 22% of its width, is that thumb's **bar**. On the big phone (932 wide) a bar is about 3.2 cm wide; on the small one (667 wide), about 2.3 cm. Up and down in the bar is pitch (the notes' rows, as always). **Across the bar, left and right, is the bow.**

**Where you land across the bar.** This is older behaviour (D365), unchanged: landing near the phone's outer edge starts the note a little softer and darker, landing toward the middle of the screen a little firmer (about -3.5 to +1.5 dB). After the landing only the motion matters, not the place.

**One thumb, one held note: the bow.** While a thumb holds a note, its sideways motion inside its bar is the bow.
- **Speed is loudness.** The game measures how fast your thumb is moving sideways, in bar widths a second, over the last few hundredths of a second (at least 30 ms and 1.5 px of travel; wobbles under 0.4 px ignored). Direction does not matter for loudness, only speed.

| What your thumb does | Speed | Loudness against today's | Sound |
|---|---|---|---|
| Not moving (under 2 mm a second) | still | holds what it had for 0.45 s, then sinks slowly toward -8 dB (about -5 dB one second later, never silent) | a bow slowing to a stop |
| A slow drift, about half a centimetre a second | 0.15 bar/s | -4 dB | soft, airy (the pp recording) |
| Steady, half the bar in a second (about 1.6 cm/s) | 0.5 bar/s | 0 dB, today's level | ordinary |
| Fast: the whole bar in 0.4 s | 2.5 bar/s | +8 dB | loud and full (the ff recording) |
| Very fast: the whole bar in a quarter of a second | 4 bar/s | +10 dB, the most | loudest |

  Changes follow you quickly (a rise in about 0.07 s, a fall in about 0.2 s). Nothing happens in a note's first 0.08 s: a tap is simply a tap.
- **The bar's end is the bow's end.** Your position is measured only inside your bar. Past its edge the thumb counts as stopped. So a fast stroke runs out after about 0.4 s: the note then holds for 0.45 s and starts to sink, unless you turn back.
- **"Reversing the sway" means one thumb, on one held note, changing direction**, for example the left thumb moving right and then moving left while still holding the same note. That is a **bow change on that note**: no new note, the same pitch, a short break in the sound. How short depends on how long your thumb paused at the turn. A quick turn (paused under 0.04 s) is nearly seamless, a dip of under 1 dB. A turn with a pause of 0.22 s or more is a clear new stroke: the sound drops by about 15 dB for about 0.025 s, then returns with a small accent (+1.25 dB fading over 0.1 s). Between the two, in proportion. A thumb must have held the note for at least 0.08 s for its turns to count.
- **A flick on landing** (the thumb already moving at 1.5 bar widths a second or more within the first 0.04 s) bites: a hard start, the ff recording for 0.09 s. **A flick and a lift within 0.18 s** ends the note as a spiccato (the bounced-bow recording). This is unchanged from D1057.

**The left hand: vibrato.** Without lifting, roll the thumb's pad very slightly up and down, about half a millimetre to a millimetre each way, at about 5 or 6 times a second. The pitch follows your thumb directly: up is sharper, down flatter, 4 cents per screen point, with a dead zone of about 0.8 points (so a resting thumb's tremor does nothing). A rock of 3 points each way (about 0.5 mm) gives about ±9 cents, a gentle Baroque vibrato. A rock of 6 points (about 1 mm) gives about ±21 cents, a full modern one. The most is ±40 cents, reached at about 11 points (1.7 mm). The game follows your thumb's resting height over about 0.2 s, so a slow drift up or down is not vibrato. Rocking faster than about once a second passes through almost whole. Bigger than about 8 points (1.3 mm) toward the next note's row, when that note is due, and the game may take it as a slide to that note: then the old note bends by up to 40 cents while your thumb travels (weak point B below).

**Two thumbs, two notes: passing the note.** In the free bow, as built today, **every pass from one thumb to the other is a slur**: the new note enters with no new attack, at the loudness the old one had. "A pass" means the second thumb lands on the next note while the first is still holding, or lands just after the first lets go, with a gap shorter than about a third of the note (at least 0.09 s, at most 0.25 s), which the game counts as legato. **Which way either thumb is moving does not matter at the pass.** After the pass, the new thumb's own speed takes over the loudness.

| The pass | Free bow (as built) | Today's bow (D1058), for comparison | Free bow with fix A |
|---|---|---|---|
| A sweeps left to right, then B takes the next note sweeping right to left | slur, loudness carried | depends on the mirrored bars: for the left thumb, left to right is toward the middle; for the right thumb, right to left is also toward the middle. Same way, so a slur, but only if A was still moving at the pass and B moved within 0.045 s of landing; otherwise a bow change | bow change (opposite directions on the screen) |
| Both left to right | slur | opposite ways on the mirrored bars, so a bow change | slur (same direction) |
| Both right to left | slur | opposite ways, so a bow change | slur |
| B lands still | slur | if A was moving: a bow change with a fresh attack after 0.045 s; if A was still: a bow change | slur |
| A still at the pass, then B moves | slur | a bow change | slur if B goes the way A last went, a bow change if the other way |
| One thumb plays two notes in a row by lifting and landing again (or a pass with a gap longer than the legato gap above) | a fresh stroke (a détaché), starting at the line's loudness, which drifts back to today's over about 1.5 s of silence | a fresh stroke at today's level | unchanged |
| One thumb slides vertically to the next note | the same bow: a portamento into it (D424), loudness unchanged | the same | unchanged |

In every case the band and the notes are the same. Only your line's attack, joins and loudness change.

**Worked example: the cello's subject, fugue I/4, bars 1-4** (alla breve at the game's tempo; a whole note lasts about 2.4 s). The four long notes are C sharp, B sharp, E and D sharp, then the countersubject's quarters.

| Note | Thumb and motion | What you hear |
|---|---|---|
| C# (2.4 s) | Left thumb lands near the outer edge, still. Then it sways toward the middle, slowly, then faster (the whole bar in under a second), turns at the inner edge, and comes back slowly. From about a second in, the pad rocks gently. | A soft start, a swell of up to about +8 dB, one bow change at the turn (nearly seamless if you turn without pausing), a fade, vibrato arriving in the second half: a messa di voce. |
| B# (1.2 s) | Right thumb lands while the left still holds, and moves steadily toward the middle. Then the left thumb lets go. | A slur from C#, carried at the loudness the C# ended with, growing a little with the steady stroke. |
| E (1.2 s) | Left thumb lands, sweeps toward the middle at an ordinary speed. Right thumb lets go. | A slur, at about today's level. With fix A, the left thumb's sweep (left to right) runs opposite to the right thumb's last sweep (right to left), so this would be a bow change. |
| D# (2.4 s) | Right thumb, the same messa di voce as the C#, with vibrato. | As the C#. |
| quarters | Tap them, passing thumb to thumb, without swaying. | Slurred, at the loudness the D# left. To separate them (a détaché), lift each thumb clearly before the other lands: a gap of more than about a third of the note. |

## Three things that are wrong, and their fixes

**A. A pass ignores the bow's direction, so bow changes fall mid-note instead of between notes.** On a violin, the bow changes between notes far more often than within them. In the free bow, a pass is always a slur, so you get bow changes only by turning on a held note. **Fix:** at a pass, compare directions **as seen on the screen** (left to right is a down-bow, right to left an up-bow, for both thumbs, as one bow across the phone). If the new thumb's first sweep (or, if it lands still, its first motion within its note) goes the other way to the old thumb's last sweep, the pass becomes a bow change. If it goes the same way, or never moves, the pass is a slur. The old thumb only has to have moved at some point during its note, with no timing demand. Today's mirrored "same way along its own bar" rule, which made "both left to right" a bow change, would be dropped.

**B. A big vertical rock can bend a note that is being slid from.** The vibrato follows the thumb up to ±40 cents. During a real slide, the note slid from is meant to stay in tune (D1072). **Fix:** the vibrato only while the thumb stays within about 1.5 mm of its resting height and moves vertically slower than a slide does. Beyond that, the pitch eases back to the written note.

**C. A resting thumb can make a bow change by accident.** A reversal counts after only 0.8 points (about 0.1 mm) of motion back, and a thumb that rests and then wobbles has "paused" for a long time, so the wobble sounds as a full new stroke. Rocking for vibrato also moves the thumb a little sideways. This weak point is in today's bow too, and may explain part of "inscrutable to the ear". **Fix:** a turn counts as a bow change only after about 1 mm (6 points) of travel the other way. A smaller back-and-forth is ignored.

<sub>Checked against the code: the bar and the landing place, `src/bench/protos.ts` barAcross, barDynamic, BAR and `src/touch/touch-expr.ts` TOUCH_LEVEL_DB (stringConsort [-3.5, 1.5]); the speed reading, `src/touch/bow.ts` Backlash, SpeedEstimator, BOW_READ; loudness and stillness, bow.ts FREE_BOW, levelDbOf, colourOfDb, FreeBowLevel, MIN_HOLD_S; turns, BowTracker.move, turnAudibility, bowChangeShape and `src/touch/sound/patch-tuning.ts` STRING_BOW_CHANGE; flick and spiccato, BOW_ATTACK, BowTracker.read and lift; vibrato, bow.ts VibFollow and `src/bench/bowing.ts` BowHand.move; slides, `src/bench/slide-rule.ts` SLIDE and slideReach; passes, `src/bench/game/play.ts` (the bowChange branch: carry under freeBowNow), bowing.ts BowHand.joined, and today's rule bow.ts joinOf, BOW_TURN; the détaché's level, `src/bench/game/touch-input.ts` down and bow.ts relaxDb. Millimetres assume about 0.157 mm per screen point.</sub>

## What was wrong (the owner, 4 Dec)

Today's bow (D1055-D1058) reads the sway, but its speed only changes the colour (the pp, mf and ff recordings crossfaded, levelled within ±0.75 dB), a slow sway sounds *lighter* than a still thumb, and a slur needs both thumbs moving the same way within 45 ms. Effort, little reward; the ear can't follow it.

## Grounded in real playing

From standard pedagogy, cited from memory (no page numbers checked in this session): Galamian, *Principles of Violin Playing and Teaching* (1962), on tone as the balance of bow speed, bow weight and sounding point, and on dividing the bow (a fast stroke uses more bow, so must change sooner); Flesch, *The Art of Violin Playing* I (1924), on the same three factors; Leopold Mozart, *Versuch einer gründlichen Violinschule* (1756), on the swell and fade within a stroke and on vibrato (his "tremolo") as an ornament placed on long notes rather than on every note; Geminiani, *The Art of Playing on the Violin* (1751), for the opposite, more continuous use of the close shake; Schelleng, "The bowed string and the player", *JASA* 53 (1973), on why a faster bow gives a louder, fuller tone. What we took: speed is the main loudness control (pressure follows it in practice; a phone cannot read pressure, D335); swells belong on long notes; vibrato is the player's choice, so it is the thumb's, not automatic; a slow, light bow sounds softer and airier, a fast one fuller.

## The prototype

- Code: `src/touch/bow.ts` (FREE_BOW, levelDbOf, colourOfDb, FreeBowLevel, VibFollow), `src/bench/bowing.ts` (BowHand: level, vibrato, every handover a slur), the engine (`sampled-note.ts`: a level gain and a vibrato on the bowed note), `MECH.freeBow`, on in the developer view only (`new-mech.ts`). Test: `test/d1470-free-bow.test.ts`.
- Where: play.html on an unlocked device, any piece on STRING CONSORT. Everyone else: unchanged.

## The listening page

Fugue I/4 (C-sharp minor) on STRING CONSORT, the band as in the game. Two passages: the cello's subject (bars 1-9) and the first violin's entry (bars 14-22), the player's line played by a script through the same bow code: each long note a messa di voce (the bow from slow to fast and back, turning at the bar's ends) with a vibrato rocked in from a third of the way; medium notes a steady quick stroke with a light rock; short notes tapped. A today's bow, B the free bow (same gestures), C the free bow with still thumbs. Each also with the player's line alone. One gain per passage, so the real loudness differences are heard.

Machine checks (`tools/touch/strings-free/check.py`; all pass): every note of the line alone clear at its written pitch in A, B and C, no hiss, no clipping; the band's notes identical in A, B, C; B's long notes swell (cello +5.3 dB, violin +6.4, against A's +1.7 and +0.7; C none); B's vibrato at the rock's rate 2.5-3x A's; in every mix every other line keeps its notes clear, the player's line too (the bass, in the cello passage, even with still thumbs), and the band's level within 1.5 dB.

## Next (after the owner listens)

1. **The band makes room** when the player is loud (audit extra point 1): today's checks pass without it at +10 dB, but a whole fugue played loud should be tried.
2. **Landing weight** (motion sensor, D335) for the short notes' accents.
3. The same bow for BAROQUE BAND's and ORCHESTRA & ORGAN's strings (no pp/ff recordings: level only).
4. If B is approved: ship to players as STRING CONSORT's bow (a release), with the hit-tests at both phone sizes.

## Two-thumb passes by direction (the owner's idea, 5 Dec; proposed, not built)

The owner, playing the prototype: passing a note with both thumbs going the same way differs from passing it with the thumbs in conflict; the converging motion "must be the movement for doing the bow changes". Owner report: docs/reports/STRINGS-FOR-THE-OWNER.md.

**Mapping (screen direction, the same for both thumbs: one bow across the phone).** → is a down-bow, ← an up-bow. At a pass, the outgoing thumb's last stroke direction (remembered even if it has since stopped) and the incoming thumb's first stroke direction decide:

| Pass | Meaning | Sound (proposed) |
|---|---|---|
| → → | slur on one down-bow | no new attack; the stroke's character "down": the new note keeps the level, and the free bow's level relaxes a little over the stroke unless the speed rises |
| ← ← | slur on one up-bow | no new attack; character "up": a light entry that tends to grow |
| → ← (converging) | bow change, on the string (détaché) | the D1058 bow change at full audibility: a brief dip and a small fresh attack, level carried |
| ← → (diverging) | bow change, lifted (separated détaché) | a short gap before the new note and a crisper attack (the bite); on short notes the spiccato recording, on long notes a martelé-like start |
| incoming still | slur, the bow carried in its last direction | as → → or ← ← |
| lift and land again | détaché, a fresh stroke in the new thumb's direction | unchanged |

**Down-bow and up-bow character on a held note.** Down-bow: a slightly heavier start, and with a constant speed a slight natural diminuendo; up-bow: a lighter start and a slight natural crescendo (Galamian on the bow's weight distribution from frog to tip; the "rule of the down-bow" for strong beats in Muffat, *Florilegium secundum* (1698), preface, and Leopold Mozart, *Versuch* (1756), ch. 4). Small (a few dB at most), so speed stays the main control. Cited from memory; no pages checked.

**Comfort.** Mirror-symmetric bimanual movements (converging, diverging) are more stable and easier to repeat fast than parallel ones (Kelso, "Phase transitions and critical behavior in human bimanual coordination", *American Journal of Physiology* 246, 1984). Here the thumbs alternate rather than move together, so this is an analogy that a play test should confirm; it fits the musical frequencies (bow changes common, long slurs chosen).

**Deciding the direction (replaces fix A).** The incoming note sounds at its landing as a slur entry (no delay). Its thumb's direction is read from its first clear stroke: about 1 mm of travel (fix C's threshold), within a generous window (about a third of the note, at most 0.25 s); a bow change then adds its dip-and-attack (converging) or its gap-and-bite (diverging) at that moment; no clear stroke in the window = slur. A thumb landing already moving decides at once, so fast détaché needs the thumbs to land brushing, which is the natural motion. Risk to check in a play test: on very fast notes a late decision could make a bow change's attack sound late; if so, the window shrinks with the note length.

**Fixes B and C kept:** vibrato only near the resting height and below a slide's speed; a direction counts only after about 1 mm of travel.

**Open (owner's question 2):** quick notes tapped without moving: slurred (proposed) or each its own bow.

**Build plan, on the owner's yes:** bow.ts (a direction reader with the 1 mm threshold; a pass classifier for the six cases; down/up character on FreeBowLevel), bowing.ts (BowHand keeps its last stroke direction; the pending pass), play.ts (the pass waits for the classifier instead of always carrying), sampled-note.ts (the lifted bow change: gap and bite; spiccato on short notes); tests; a listening page: one passage four ways (→→, ←←, →←, ←→) plus today's, machine-checked (joins: no dip in slurs, a dip and re-attack in bow changes, a gap in the lifted ones).

**Leading thumb (the owner's follow-up, 5 Dec; proposed).** A same-direction pass is read against the hand-over's own direction (left thumb to right thumb = rightward): strokes WITH the hand-over's direction = a seamless slur (as above); strokes AGAINST it = louré/portato: the same bow (no bow change), each new note given a gentle swell at its start (a few dB, about a sixth of the note; never a dip to silence, never a note added). Converging and diverging are symmetric, so the leading thumb only chooses which bow (down or up) each note gets. The incoming stroke's speed at landing scales the attack: slow = smooth join, fast = bite (BOW_ATTACK's flick generalised to the pass). Left out: simultaneity gestures, contact point. Fallback if louré proves hard to feel: same direction = slur only. Signed in reports from now on as "Pisendel (strings)".


**Built (5 Dec, D1478-D1479, developer view only).** The two-thumb passes as above, with fixes B and C; louré +5 dB (3 dB measured too faint on the cello); the lifted gap timed from the landing so the new note is not late. Listening page https://claude.ai/artifact/B6HDuKB67UNXd88G1JBcnK. Open: the owner's ear on the five versions, and whether louré stays.

**Simple rule (5 Dec, D1495, the owner).** Both> (→ →) and Both< (← ←) carry the bow on, seamless, whichever thumb hands to which; Toward (→ ←) a bow change on the string, Away (← →) a lifted one. The hand-over direction and louré are parked, not rejected. A long seamless bow's easing (down) or growing (up) settles back after about a second, so the two directions stay level.
