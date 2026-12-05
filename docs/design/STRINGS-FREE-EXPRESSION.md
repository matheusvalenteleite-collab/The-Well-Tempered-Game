# STRING CONSORT: THE FREE BOW (design and prototype, 5 Dec 2026; D1470-D1475)

**Cover note for the owner**
1. Three gestures, each one a thing a violinist does, each one you can hear at once: **sway faster = louder and fuller** (the bow's speed), **reverse the sway = a bow change**, **rock the held thumb a little up and down = vibrato**.
2. Passing a note to the other thumb is always a slur, with the loudness carried on: no more timing both thumbs within 45 ms (the "acrobatics").
3. Short notes need nothing: tap them; they keep the loudness the line already has. The gestures matter on long notes, where a string player shapes the sound.
4. Range: about 18 dB, from a resting bow to a fast full stroke (today: ±0.75 dB). The bar is the bow: a fast loud stroke reaches its end sooner and must turn, as a real bow must.
5. **Try it:** the developer view (your unlocked phone), any STRING CONSORT piece, e.g. fugue I/4 (C-sharp minor) or II/8. No switch to find. Players hear nothing new.
6. **Listen first:** the page compares today's bowing (A), the free bow with the same gestures (B), and the free bow with still thumbs (C). Machine-checked.
7. I recommend B, built as described, then the band making room for you when you play loud (see "Next").
8. **One question:** on a note you hold without moving, should the sound settle softer after half a second (a bow slowing, as in C), or stay at today's level?

---

## What was wrong (the owner, 4 Dec)

Today's bow (D1055-D1058) reads the sway, but its speed only changes the colour (the pp, mf and ff recordings crossfaded, levelled within ±0.75 dB), a slow sway sounds *lighter* than a still thumb, and a slur needs both thumbs moving the same way within 45 ms. Effort, little reward; the ear can't follow it.

## The gestures

| Thumb | Violinist | Sound |
|---|---|---|
| Sway speed (sideways) | Bow speed | One rising curve: still -8 dB, slow -4, ordinary 0 (today's), fast +8, very fast +10. Louder is also fuller (the ff recording), softer airier (the pp). Rises in 70 ms, falls in 200 ms. |
| Reaching the bar's end | The bow running out | The sway stops, so the note softens: turn back (a bow change) to keep it going. A loud stroke spends the bar sooner, a quiet one lasts. Nothing artificial: the bar is the bow. |
| Reversing the sway | Bow change | A dip and fresh attack, as audible as the stall at the turn (D1058, unchanged). |
| Small up-and-down rock while holding | Left-hand vibrato | The pitch follows the thumb: 4 cents a pixel, at most ±40 cents; a jitter under 1 px or a slow drift does nothing. Bigger vertical moves are still slides (D424). |
| Still thumb | A slowing bow | The level holds 0.45 s, then settles softer (to -8 dB over about a second), never silent. **Your question.** |
| Pass to the other thumb | Slur (legato) | Always a slur, the bow's level carried on. |
| Lift, then tap | Détaché | A fresh stroke at the line's level (drifting back to today's over about 1.5 s of silence). |
| Flick on landing / flick and lift | Martelé / spiccato | Unchanged (D1057). |

Withdrawn from the audit's list as too many gestures for the ear: the contact point (sway position) and bowed tremolo. The motion-sensor "landing weight" (audit idea 2) is the natural next step for short notes.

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
