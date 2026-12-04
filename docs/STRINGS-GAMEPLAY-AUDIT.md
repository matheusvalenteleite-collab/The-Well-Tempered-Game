# STRING CONSORT: is bowing rewarding? An audit (4 Dec 2026)

**Cover note**
1. **Your decision:** may the bow make the note swell a little (up to 3 dB, the same as the organ's and voices' swell today)? I recommend yes.
2. Bowing isn't rewarding because the game asks the thumb to do three things at once and then hides the results on purpose.
3. One sideways movement controls three things: where the thumb sits (bow near the bridge or the fingerboard), how fast it moves (the sound's colour), and which way it moves (bow changes). All three were built to leave the loudness unchanged.
4. In 2026 the strings lost the ±3 dB swell they used to have (D1016). Today the organ keeps ±3 dB, voices ±3, winds 4, and the strings get ±0.75. Yet a string player's main way to express is getting louder and softer with the bow.
5. Ordinary bowing sounds exactly like a still thumb. A gentle bow sounds thinner. Only fast scrubbing (about 2½ bar widths a second) sounds fuller. So for a normal effort the player hears nothing, or a loss.
6. A slur needs both thumbs moving the same way within 45 ms. That's the "thumb acrobatics" you described.
7. The sounds you loved (harp glissando, the synths' echo throws, the organ's stops) each give one clear event the ear can catch. The bow gives a constant shading that the other three string lines cover up.
8. Ideas 1 and 2 below are small builds plus one listening page. Idea 1 needs your yes because it touches D508.

---

## 1. What the thumbs do on STRING CONSORT today, and what the player hears

Read from the code (`src/touch/bow.ts`, `src/touch/touch-expr.ts`, `src/bench/game/touch-input.ts`, `play.ts`), not from the reports.

| Gesture | What the code does | What the player hears (phone, with the band playing) |
|---|---|---|
| Landing across the bar | Weak side gives a darker, more closed sound; strong side gives a brighter one (D365 "singers": a low-pass or a shelf) | A faint tone change at the start of the note |
| Sway, **position** on a held note | Bow's contact point (D1016): toward the bridge a +4 dB high shelf, with the level taken back by −1.5 dB so the loudness stays the same | A faint brightening |
| Sway, **speed** | Colour (D1056): a crossfade of the pp/mf/ff recordings, each levelled to within ±0.75 dB. `colourOf`: still = 0, **0.5 bar widths a second = 0 as well**, 0.15 = −1 (the thinnest), and only 2.5 reaches full | An ordinary bow sounds the same as no bow. A gentle bow sounds thinner. Only scrubbing sounds fuller |
| Sway, **direction** reversed | A bow change on the same note (D1058). The longer the bow stops at the turn, the more you hear it | A small dip, if the turn was slow |
| Flick at the landing (≥1.5 bar widths a second within 40 ms) | A "bite" (the ff recording's attack for 90 ms). Flick and lift within 180 ms: spiccato (D1057) | A crisper start. **This is the one clear, event-like result** |
| Two-thumb join | The bow carries on (a slur) **only if** the outgoing thumb is still moving and the incoming thumb moves the same way within 45 ms. Otherwise you get a bow change (D427's audible join) | Most joins come out as bow changes. Getting a slur takes coordination few players will find |
| Vertical slide | A portamento that follows the thumb (D424) | Clear. Players like it |
| Stops ARCO, SPICC., PIZZ., SORD., TREM. | Change the whole sound from the next note (D472, D512) | Clear, but it's a switch, not something you play |
| Vibrato | Recorded into the samples. The player can't touch it | Nothing to do |

Rules applied to every row: never scored (D311), never adds a note, and the player's line level is matched to the band's (D508).

## 2. What a real string player uses, and what the game gives

| A player's tool | In the game |
|---|---|
| **Dynamics with the bow (speed and pressure): crescendo, messa di voce, the long swell on a held note** | **Missing.** Removed by D1016; the colour is levelled to ±0.75 dB |
| Contact point (bridge / fingerboard) | Yes (sway position). Faint |
| Bow speed sets the tone | Yes, but it's mapped the wrong way for an ordinary effort (see above) |
| Bow changes against slurs | Yes, but slurs are very hard to make |
| Attack: martelé, spiccato | Yes (flick, flick and lift). It works |
| **Vibrato, the most personal tool: warming a long note** | **Missing** (fixed in the samples) |
| Portamento / shifts | Yes (vertical slide). It works |
| Ornaments | Only from the print (correct, by the standing rule) |
| Double stops, pizzicato by gesture | No. Rare in Bach's keyboard works anyway; low value |

**Where the thumbs have nothing worth doing:** on a held note longer than about a beat. That's exactly where a violinist does the most (swell, vibrato), and exactly where the game answers with a shading no one can hear.

## 3. What the rewarding instruments do differently

The owner's own words, from the decision log: harp glissando "Love" (D1141), the synths' "echo space delay features … everything is better now" (D1190), the organ's stops at one touch "DRAMATICALLY better" (D357/D349), the guitar's hammer-on, pull-off and bend all shipped at once (D1066). The common pattern:
1. **One gesture, one result the ear catches as an event**, not a constant shading.
2. **Enough contrast to come through the band on a phone speaker.** The organ's swell is ±3 dB (MESSA_DB), the winds' breath 4 dB (BREATH_DB). The strings get ±0.75 dB.
3. **No coordination between the two thumbs needed** for the effect.

The bow breaks all three. On strings, D427 already recorded the owner saying that join against set-and-release "wasn't as audibly obvious as it ought to be". Then, on 4 Dec: "too many thumb acrobatics … inscrutable".

## 4. Five gameplay ideas, ranked

**1. Give the bow back a small swell (the messa di voce), as the organ and voices have.**
*What the player feels:* drawing the bow along a long note makes it bloom (fuller and up to +3 dB); easing off lets it settle back. Standing still is today's sound, with nothing lost. Also fix the speed curve so that ordinary bowing sounds fuller than a still thumb, never thinner.
*Build:* small (`bow.ts` colourOf and layerMix gain, tests). *Listening page:* yes (A today / B bloom / C bloom plus contact point). *Team:* instrument / strings session (Sonnet builds, Opus judges the page). **Touches D508: needs the owner's yes.** It's the same 3 dB his organ and voices already have.

**2. Slurs by the music, not by thumb coordination.**
*What the player feels:* passing a note from thumb to thumb (legato, as always) inside a printed slur, or inside the band's bowing plan (idea 3), sounds as one bow. A join across a slur's end changes bow. The 45 ms "same direction" rule goes; a deliberate sway reversal still makes a bow change.
*Build:* small to medium (`joinOf` reads the reading's slur, which step.ts D429 already does for the band). *Listening page:* yes (A today / B by the music). *Team:* the articulation team.

**3. A bowing plan for the band's strings** (the articulation report's own #1).
*What the player feels:* the consort sounds like string players (notes grouped under a bow, a down-bow on the beat, quick notes played lightly), so the player's own bowing has something to match or play against.
*Build:* medium (on the music-articulation layer, D1164/D1169). *Listening page:* yes. *Team:* the articulation team.

**4. Vibrato that blooms when the thumb holds still on a long note.**
*What the player feels:* "hold still and it sings, move and it bows". A long note warms by itself if you stay still, the way violinists warm their long notes. No new gesture: VOCAL SYNTH already has this ("bloom", BLOOM_CENTS).
*Build:* small to medium (a pitch LFO deepening the recorded vibrato, about 10-15 cents more). *Listening page:* yes (it has to sound like a player, not a synth). *Team:* instrument / strings session.

**5. One clear accent: make the flick's bite a little stronger and have the stops follow the music.**
*What the player feels:* the one event-like gesture (the flick) becomes reliably audible, and quick passages lighten by themselves the way spiccato would.
*Build:* small (bite level, a rule in the bowing plan). *Listening page:* yes. *Team:* articulation team, after idea 3.

Not recommended: more gestures (a separate vibrato wiggle, pizzicato by gesture). The owner's complaint is too many acrobatics, not too few tools, and pizzicato barely occurs in this music.

## 5. How to show this is right, beyond my opinion

- **Code (checkable now):** `colourOf(0.5) === colourOf(0) === 0` and `colourOf(0.15) === -1` (bow.ts). Ordinary bowing equals no bowing, and gentle bowing makes the note thinner. `MESSA_DB = 3`, `BREATH_DB = 4` against D1056's ±0.75 dB.
- **The owner's earlier statements:** D427 (bow change against slur "not as audibly obvious"); BACKLOG 4 Dec ("too many thumb acrobatics", "inscrutable"); D1141, D1190 and D357 (what he loved).
- **A clip a session can machine-check:** render one 2-second held violin note at colour −1, 0 and +1, alone and inside I/2's consort, through the phone speaker model (tools/touch/player-lift scan.cjs). Measure the level (K-weighted) and the spectral centroid. If the difference inside the mix is below about 1 dB and about 5% centroid, the bow is inaudible in play and the diagnosis is confirmed. The same check on idea 1's B clip should show 2-3 dB.
- **A play log:** log the bow speeds of a real session (BowTracker.top already keeps them). If most held notes stay under 0.5 bar widths a second, the colour feature is almost never heard.

## 6. Extra points (suggested only; nothing done)

1. **Run the machine check in §5 first.** It settles the diagnosis before anything is built. Strings session, Sonnet, about half an hour.
2. **A faint glow on the held note that brightens as it blooms** (no words, no strobe): the eye confirms what the ear is learning. Visualization session; small; the owner checks it at 932×430 and 667×375.
3. **BAROQUE BAND's and ORCHESTRA & ORGAN's strings aren't bowed at all** (no pp/ff recordings, D1060). Whatever the owner picks for idea 1 should reach them too. Strings session; medium (recordings).
