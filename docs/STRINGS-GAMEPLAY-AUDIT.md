# STRING CONSORT: making the bow an instrument (audit, second version, 4 Dec 2026)

**Cover note**
1. **Your decision:** may the first listening page be ideas 1 and 2 together (the bow's speed makes the note louder and fuller, and how hard the thumb lands makes the attack)? I recommend yes.
2. You were right. The first version tried to protect the music by limiting the player. A real instrument does the opposite: it gives the player as much as they can handle, and the band makes room.
3. The question now: what would make two thumbs on glass feel like a bow, a bow arm and a left hand?
4. The answer: give each part of the thumb's motion one musical job a string player has. Bow speed makes the sound (loudness and fullness). How hard the thumb lands is the bow's weight. Where it sways is the contact point. A tremble is the vibrato. Keeping the thumb moving makes a slur.
5. Most of this is already half-built in the code. It was turned down to near silence on purpose (±0.75 dB). The main job is to turn it up and to map it the right way.
6. Your polyphony stays safe because the band adapts (extra point 1), not because the player is held back.
7. Every idea gets an A/B listening page, checked by machine before you hear it.
8. Idea 7 (a bow that runs out) is the boldest and needs your yes before anyone builds it.

---

## The principle

A violinist makes the sound with the right arm and colours it with the left hand. A thumb on a phone gives us more than we use:

| What the screen reads | Reliable? | Job it should have |
|---|---|---|
| **Sway speed** (sideways) | Yes (bow.ts already measures it) | **Bow speed: loudness and fullness.** The main control |
| **Sway position** across the bar | Yes | **Contact point:** from near the bridge (glassy, bright) to over the fingerboard (soft, airy) |
| **Sway direction** | Yes | Down-bow or up-bow; a reversal is a bow change |
| **How hard the thumb lands** | Yes, by the motion sensor: soft and hard taps told apart 98-100% of the time on your iPhone (D335); DYNAMICS already uses it | **Bow weight at the start:** a soft start, or martelé and sforzando |
| Contact size and pressure | **No.** iPhone Safari reports nothing useful (D335) | none |
| **Small vertical tremble** while holding | Yes (the vertical slide already follows the thumb, D424) | **Vibrato**, the left hand |
| **Big vertical drag** | Yes | Portamento, as now (D424) |
| **Two thumbs** | Yes | Passing the note = legato (as always); the outgoing thumb's motion decides slur or bow change |

Nothing here adds a note, and every effect is something a real string player does.

## Ideas, ranked by what the player would feel per unit of work

**1. The bow makes the sound: speed means loudness and fullness.**
*Feels like:* drawing the bow. A slow, steady sway gives a quiet, sweet note. Draw faster and the note grows (louder and richer: the pp, mf and ff recordings blend in). Swell and fade on a long note is a messa di voce in your own hand. A still thumb lets the note settle softly, the way a bow at rest only sustains.
*Today:* speed already chooses between the pp, mf and ff recordings, but each is levelled to ±0.75 dB. Ordinary bowing sounds the same as a still thumb, and a gentle bow sounds thinner (`colourOf(0.5) = 0`, `colourOf(0.15) = −1`).
*Change:* let the recordings keep their natural levels plus a gain, with a range of about 15-18 dB from pp to ff. Make the curve rise steadily with speed, so any bowing is fuller than none.
*Cost:* small (bow.ts `colourOf`, `layerMix`, and the levelling; tests).
*Listening page:* A today / B bow dynamics, rendered from a scripted bow (slow, swell, fade) on a long violin note in I/2, alone and inside the consort. Machine checks: B's level and spectral centroid follow the scripted speed (at least 10 dB between slow and fast, inside the mix); the bass stays audible at the loudest moment; every other line is still detected as notes.
*Team:* the strings / instrument session (Sonnet builds, Opus judges the page).

**2. How hard the thumb lands is the bow's weight.**
*Feels like:* a soft landing starts the note gently. A hard landing bites (martelé), and a very hard one gives a sforzando that relaxes into the bow's speed. You hear accents because you made them, not because the score did.
*Today:* the bite comes only from a sideways flick in the first 40 ms, which is hard to find. The motion-sensor strike already exists for DYNAMICS (dynamics.ts, motion.ts).
*Cost:* small to medium (feed the strike value into the string attack; the flick still works).
*Listening page:* soft, medium and hard landings on repeated notes. Check: the peak level and the attack's brightness rise in order. Played together with idea 1 on one page.
*Team:* strings session, with the gestures session (it owns the motion reader).

**3. A slur is yours: keep the thumb moving.**
*Feels like:* pass the note to the other thumb while the first is still bowing, and it's one bow (a slur). Pass it with the first thumb still, and the bow changes. One gesture, chosen by the player, no timing puzzle.
*Today:* a slur needs both thumbs moving the same way within 45 ms (`joinOf`). That is the "thumb acrobatics".
*Change:* the outgoing thumb's motion alone decides it. The incoming thumb carries the bow on in its own direction. Also make the bow change audible enough to be a real contrast (a short dip and a new attack), as D427 asked.
*Cost:* small (`joinOf` and its tests; play.ts:251-306).
*Listening page:* one passage played three ways (all slurred, all separate, mixed). Check: the slurred joins have no level dip; the separate ones have a clear dip and re-attack (at least 3 dB).
*Team:* the articulation team.

**4. Vibrato in the left hand: a small tremble of the holding thumb.**
*Feels like:* hold a long note and rock the thumb slightly up and down. The note warms with vibrato whose speed and width follow your rocking. Stop and it's pure again. A bigger drag is still a portamento. Optional extra: if you just hold still, a gentle vibrato blooms by itself (as VOCAL SYNTH does, BLOOM_CENTS).
*Today:* the vibrato is recorded into the samples, and the player has no say.
*Change:* small vertical motion (under about a third of a lane) drives a pitch wobble of up to about ±25 cents. Larger motion stays a portamento.
*Cost:* medium (separating tremble from slide; on top of the recorded vibrato, which may need gentler samples for B to sound right).
*Listening page:* a long note: A no tremble / B slow wide / C fast narrow. Check: the measured pitch wobble matches the scripted tremble in rate and width, and the note stays at the written pitch on average.
*Team:* strings session plus the gestures session. It's your top priority area (improvising on the sound).

**5. The contact point, made bold.**
*Feels like:* sway toward one side of the bar and the note turns glassy and eerie (sul ponticello). Sway toward the other and it turns soft and breathy (flautando). In the middle, a normal tone. A real colour choice, not a faint shelf.
*Today:* a +4 dB high shelf with the level taken back (D1016). You barely hear it.
*Change:* stronger filtering, or ponticello and flautando recordings if they can be found (a research item for the instrument project).
*Cost:* medium with filters; larger with recordings.
*Listening page:* the same note at three contact points. Check: the spectral centroid moves at least 30% between the extremes, and every clip is still heard as the written pitch.
*Team:* strings session, with the instrument project.

**6. Bowed tremolo and spiccato straight from the bow.**
*Feels like:* shake the thumb quickly sideways on a held note and you get a bowed tremolo (a real string effect, here made by you, not a stop button). Quick light flicks on fast notes bounce (spiccato already exists, D1057).
*Rule check:* tremolo re-bows the written note without adding notes, as a player does. Still, ask the owner whether tremolo counts as "adding notes" before building.
*Cost:* small to medium (the bow tracker already sees reversals).
*Listening page:* a held note with and without the shake. Check: the reversals give audible pulses (level dips at the reversal rate); the pitch never changes.
*Team:* strings session.

**7. (Bold; needs your yes.) A bow that has a length.**
*Feels like:* the bar is your bow. A fast, loud stroke uses it up quickly, and you must change direction to keep going. A slow, quiet stroke lasts for a long note. Real bow planning: loud and long can't both be had for free, so the player chooses where to spend the bow, the way a violinist does.
*Why ask:* it's the most "real", but it can also feel like a restriction. Try it as a variant on the same page as idea 1, so you can compare.
*Cost:* medium.
*Listening page / play test:* a variant inside idea 1's page, plus the hit-test at 932×430 and 667×375 to confirm a bow length fits each phone.
*Team:* strings session.

Withdrawn from the first version: capping the swell, "slurs decided by the music", and "fewer gestures". A band bowing plan (the articulation report's #1) is still worth doing, but for the band, not instead of the player's choice.

## Extra points (suggested only; nothing done)

1. **The band makes room, so the player can be loud** (D1383's own condition). When the player's line rises, the other upper lines dip a little and the bass is held at its floor. Machine check: at the player's loudest, every other line is still detected as notes and none is masked. This is the safety net behind ideas 1, 2 and 6. Build it with idea 1. Strings and sound sessions, small to medium.
2. **The eye follows the bow.** A held note's light can swell with its loudness and shimmer with vibrato. No words, no strobe. Visualization session; checked at both phone sizes.
3. **The same bow for every string sound.** BAROQUE BAND's and ORCHESTRA & ORGAN's strings have no pp or ff recordings (D1060), so ideas 1 and 2 would reach them only through gain and filtering until recordings are found. Instrument project.
