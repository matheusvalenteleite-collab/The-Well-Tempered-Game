> **Cover note for the owner**
>
> 1. **You must decide:** either pay for better singer recordings (weeks of work, possibly licences or a hired singer), or stop after the cheap repairs. The cheap repairs make the singers better, but they will still not sound like real soloists.
> 2. **My recommendation:** do the cheap repairs first and decide on recordings after you have heard them. The repairs are:
>    - fix the click;
>    - make the oboe d'amore a little louder and darker;
>    - put B's orchestra improvements into the game;
>    - re-make the singers' notes at a higher quality;
>    - let each sung note carry into the next instead of restarting.
>
>    Rough cost: two or three worker sessions over a few days, mostly on the cheaper model. They come to you as two listening pages (the small fixes first, then the singers).
> 3. **You will hear:** first the click gone and the oboe d'amore louder; then the soprano, tenor and bass with clearer words and smoother lines, especially in Domine Deus and Quoniam.

# Why CAPELLA's singers and solo winds sound poor: an analysis (4 Dec 2026)

This is a read-only analysis, approved by the owner on 4 Dec. Nothing in `src/`, `public/` or `test/` was changed, and no sound was changed.

Sources:
- The owner's notes: docs/coordinator/DEPARTMENT-BRIEFS.md, "vocal instruments and CAPELLA", and BACKLOG lines 220–228.
- The decisions D1274, D1308, D1312, D1313, D1316, D1317 and D1318.
- The code and the sample-building tools named below.

## The short answer

1. **Version B never touched the singers.** It changed only the orchestra: section players, small human timing and tuning errors, a phrase swell, and a real church. That is why B beat A everywhere, but only modestly.
2. **The singers are poor because of how their samples are made.** Each sung note is manufactured, not recorded:
   - Short pieces of student exercise singing are pitch-shifted and smoothed to an average colour.
   - The level is flattened, and the pieces are glued into a steady three-second vowel.
   - The result is stored at a low quality (16 kHz, cut off above 7 kHz).
   - Consonants are added afterwards as bursts of synthetic noise.
   - Nothing joins one note to the next.

   The result is an organ-like "straight tone" with muffled diction. No amount of mixing will make it sound like a soloist.
3. **The two solo winds are stand-ins.** The oboe d'amore is a modern oboe recording, bright and turned down. The corno da caccia is a modern horn recording with a filter.
4. **The cheap fixes are real but small.** The big gain needs new singer samples, and that is the decision for the owner (see the end).

---

## Q1. What CAPELLA version B changed compared with A

B is D1316 (the engine) plus D1317 (the settings). It added four things, all to the **orchestra only**:

| What | B's setting | Where |
|---|---|---|
| Section players: each part played by several slightly different players | violins 3, viola and cello 2 each, winds, trumpets and timpani 1 each | `ensemble` field, src/touch/sound/patch-types.ts ~229–241 |
| Humanising: tiny random differences per note | ±6 ms timing, ±2 cents tuning, ±0.6 dB level | `humanize` field |
| Phrase arch: a slight swell to the middle of a phrase and a relaxation at its end | +1.5 dB at the peak | src/touch/band-phrase.ts, applied in game/step.ts to band notes only |
| A real church: the recorded acoustic of St Nicolaes | wet at −16 dB on a phone, −14 dB on a computer | the convolution reverb (impulse response) in capellaRec |

What B did **not** change:
- The singers' samples, consonants, vibrato and articulation.
- The oboe d'amore and the horn.
- The detached articulation of the band. The game plays almost every note short; the earlier handoff already noted that a more legato reading of long-note lines "may matter as much as the samples".

Two loose ends the owner should know about:
- **B's settings are not live.** The engine fields exist on the dev branch, but the commit that set B's values (26229cc6) is not on dev, and no shipped sound uses them.
- **B costs something on a phone.** The phone's limit on notes at once thins the tuttis (in the Gloria, 658 notes were cut against 62 before). The church reverb costs 3–5 times the processing of the present one.

**A conflict to resolve:** D1312 and D1318 chose the pre-recorded band (C) for the Gloria pilot. The owner now says the game stays live-only. BACKLOG line 222 already flags this.

---

## Q2. Why each vocal instrument sounds poor

### The singers (soprano, alto, tenor, bass, and the "choir" versions)

The causes are listed roughly from biggest to smallest.

1. **Manufactured vowels.** Source: tools/playback/vocalset/build_vowels.py and its README.
   - Every stored note is built from short takes of the VocalSet library: students singing scales, arpeggios and long tones.
   - Each take is pitch-shifted by up to 4 semitones, sometimes 7.
   - The colour is smoothed over time and pulled to the average colour of all the singer's notes.
   - The loudness is flattened.
   - Then 0.6–1 s pieces are glued, with 0.28 s crossfades, into a 3.25 s note, and an artificial 4-cent "wander" is added.

   Everything that makes a voice sound alive has been removed: the real onset, the swell, the changing colour, the singer's own vibrato. A synthetic wander and a synthetic vibrato are then added back (capella.ts `CAP_VIB`: 13 cents, 5.3 Hz, after 0.55 s).

2. **Low quality storage.**
   - The vowel sets (`voxSop_a`…`voxBas_u`, `voxChoir*`, src/touch/sampled.ts ~149–170) are kept at **16 kHz with a 7 kHz cut-off**.
   - The orchestra's sets are 32 kHz, and the older solo singer sets were 32 kHz with an 11 kHz cut-off.
   - So the voices lack the "air" and the bright consonant region (7–16 kHz). D1313 measured about 5 dB lost there.
   - That is the "muffled, far away" quality, and part of why diction is unclear.
   - The 16 kHz ceiling was set for memory and phone loading (D1274).

3. **Too few recorded pitches, and borrowed singers at the edges.**
   - There is one stored note every whole tone. Every other note is stretched from a neighbour, which changes the colour from note to note.
   - At the top and bottom of each range, notes were borrowed from *other* singers (tools/playback/vocalset/build_fill.py):
     - the soprano's top from three other women;
     - the tenor's G4 and A4 from two other men;
     - the bass's E4 and F♯4 from three others.
   - The alto's F3 and G3 and the bass's D2 and G♯2 are still shifted far.
   - **Domine Deus** pushes the tenor near the top of his source singer's range. **Quoniam** puts the bass near the bottom of his. So these two pieces hit exactly the weakest notes, with audible changes of voice from note to note. That matches the owner's complaint about these two pieces in particular.

4. **No joining between notes.**
   - Each note is a separate sample started afresh.
   - A synthetic pitch scoop (capella.ts `sing`/`syllable`: scoop 12–20 cents) pretends to be the slide between them.
   - A real singer carries the voice through the change of note. Here it restarts, which sounds choppy and "typed".

5. **Synthetic consonants with no link to the vowel.** Source: src/touch/chip/vox-cons.ts.
   - k, t, p and the other stops are short noise bursts.
   - s, f, h and the other hissing sounds are filtered noise.
   - m, n, l and r are just the vowel, muffled.
   - In real speech the vowel's colour moves into and out of each consonant. Nothing here does that, so the Latin sounds robotic.
   - This is the "speech" part of the owner's complaint.

6. **Only five pure vowels.** a, e, i, o and u are used, with no diphthongs, no Latin vowel shading and no change of colour with loudness.

7. **Wrong source style.** VocalSet is exercise singing by students, often with a breathy or pop-ish tone. It is not Baroque solo singing.

8. **The band's detached articulation** (see Q1). It makes the arias' accompaniments sound mechanical around the voice.

### The oboe d'amore (Qui sedes, Et in Spiritum)

- It is the ordinary oboe patch: capella.ts `OBOE` = the trio's oboe, at level ×0.52, with a +8 dB brightness boost at 2.5 kHz.
- The recordings are of a **modern oboe** (University of Iowa).
- An oboe d'amore is pitched a minor third lower, and is darker and veiled.
- So the patch is both too bright and too quiet. The owner asked for "a tad louder". The colour is the deeper problem.

### The corno da caccia (Quoniam)

- capella.ts `capHorn` is the sample set "brassHorn", which is a **modern valve horn**, played through a synthetic "baroqueHorn" filter at 2.2 kHz.
- A natural (valveless) horn of Bach's time is brassier at the top, with a different attack and slightly uneven notes.
- The filter only darkens a modern horn.

### The click in one voice

I could not find it with certainty by reading. Sessions cannot hear, and the listening page that had it belongs to another account, so I could not open it.

The candidates, most likely first:

1. **The joins inside a manufactured note.**
   - Each sung note is several pieces crossfaded together.
   - If a join falls where the two pieces are out of phase, there is a small tick.
   - This would recur on the same stored note, so it would appear "in one voice".
2. **A consonant opening out of silence.** This was diagnosed once before: D304, noted at src/touch/chip/sampled-note.ts ~526. Bass notes starting with "d" out of a rest clicked, and that was fixed then. A similar case may remain for another consonant or another voice.
3. **The vowel change during a held note** ("bend", src/touch/chip/vox-bend.ts ~20). It is designed not to click, but a very short note could defeat it.

I checked one suspicion and ruled it out:
- The vowel sets keep only 2.3 s, while the loop is set to 1.0–3.0 s.
- But chained sets are never looped (sampled.ts: "a chained set's … never looped here"), and the chain reads 0.45–2.2 s. That is inside what is kept.

**How to find it by machine:**
1. Render the clip with the click, one voice at a time.
2. Scan for sample-to-sample jumps far above the local level, or for a short broadband spike.
3. Note the time, and map it to the note and the consonant.

That takes about an hour for a worker and needs no ear.

---

## Q3. A ranked plan of fixes

The ranking weighs gain per cost. "Risk" means the risk of breaking other things or making it worse. Every step changes sound, so each one needs a listening page before it ships (CLAUDE.md).

| # | Step | Expected gain | Cost | Risk |
|---|---|---|---|---|
| 1 | **Find and fix the click** (machine scan above) | removes the one clear defect | small: 1–2 h | low |
| 2 | **Oboe d'amore +1.5 dB, and less brightness** (WIND_BRIGHT halved for it), the owner's own request. **Keep page 4's "voices forward"** (the owner found it reasonable). | small, certain | small: a level and filter refit | low. The level part alone could ship as a pure refit. |
| 3 | **Re-render the singers' vowels at 32 kHz with an 11 kHz cut-off**, with gentler smoothing and level flattening, so each note keeps some of its own life | medium–large: air, clearer consonants, less "organ" | medium: re-run the existing build tools (tools/playback/vocalset/), then measure phone memory and load time | medium. Twice the memory per note. The phone note-loading budget (D1274) must be checked. |
| 4 | **Legato between sung notes**: carry the voice through the note change (crossfade the old vowel into the new at the new pitch), not restart. Plus a longer, more legato reading of long notes in the band, as the handoff suggested. | medium–large for the arias | medium: engine work in sampled-note.ts and the step logic | medium. It touches the shared note engine, so other instruments need re-checking. |
| 5 | **Apply B's humanising and phrase arch to the singers** (the fields already exist), and ship B's orchestra values, since the owner preferred B | small–medium | small: settings only | low, but the phone note cap and the reverb cost (Q1) need measuring |
| 6 | **Recorded pitches every semitone in the solo ranges that the Mass actually uses**, with no borrowed singers inside those ranges. Domine Deus tenor and Quoniam bass come first. | medium, mostly in the two pieces the owner named | medium: needs suitable source notes. VocalSet may not cover them, so another free library would be needed. | medium. It depends on licences and finding sources. |
| 7 | **Better consonants**: let the vowel's colour move into and out of each consonant (formant transitions), or use recorded consonant-vowel syllables cut from real singing | medium for "speech" | large: research and engine work | medium–high. Easy to make it worse. Needs careful listening. |
| 8 | **A real oboe d'amore and natural-horn samples** from free libraries, if any exist with a usable licence. Otherwise a deeper refit of the present ones. | medium for those two parts | medium: search, licence check, build | low–medium |
| 9 | **New singer source material**: real Baroque-style sung notes and syllables, recorded or licensed. This is the only route to a soloist that sounds like a soloist live. | large | large: finding or commissioning recordings | high: cost, licences, time |

My order is **1, 2 and 5 together as one small page; then 3; then 4; then 6.** Hold 7–9 for the owner's decision below.

### How the pre-recorded version (C) is made, and why it can't be live

- C is made **offline**, on a computer, not in the game. A script (tools/playback/capella/offline_render.py) plays the score through large professional-quality sample libraries (VSCO 2) and writes a finished audio file. The singers there come from a neural singing synthesiser (DiffSinger).
- Each note can use many big recordings. The script can take its time, look ahead in the score to shape phrases, and use the singing synthesiser, which needs a computer's processor for many seconds per second of music.
- A phone in the game has a few milliseconds per note, a small memory budget (that is why the singers are kept at 16 kHz), and must respond at once to the player's thumbs.
- The neural singer cannot run in real time on a phone. The full libraries are far too large to download into a web page.
- So C sounds better because it has no time or memory limits. But it is a recording: the player cannot shape it.

### What each listening page must prove by machine, before the owner hears it

These are the CLAUDE.md rules made concrete for this work.

- **Click page:**
  - The before clip has the spike at the reported time; the after clip has none.
  - The note counts in both are equal.
- **Oboe d'amore and level page:**
  - The oboe d'amore rendered alone has its fundamental at the written pitches.
  - It is louder by the stated amount, and its brightness (spectral centroid) is lower.
  - No other line is masked: each line rendered alone and then in the mix keeps its notes detectable.
- **Re-rendered vowels page:**
  - Each voice alone shows energy above 7 kHz where B had none.
  - The fundamental is at the written pitches, with no hiss and no silence.
  - The note counts match, and A and B really differ.
  - The phone's memory and load time are within budget (measured, not assumed).
- **Legato page:**
  - Between tied or slurred notes, the output never drops to silence and has no spike at the change.
  - Detached notes are unchanged.
  - The note count is unchanged: **legato must never add or drop notes** (the "never add notes" rule).
- **Every page:**
  - The clip contains the part it tests (Domine Deus soprano and tenor, Quoniam bass and horn, Qui sedes and Et in Spiritum oboes d'amore).
  - Loudness is not tied to the score: the phrase arch is a fixed shape, not taken from printed dynamics.
  - The bass stays audible.

---

## The one decision for the owner

**Do you want to pay for better singer recordings (steps 6–9: weeks, possibly licences or a commissioned singer), or stop after the cheaper repairs (steps 1–5), which will improve the singers but will not make them sound like real soloists?**

Steps 1–5 can start without that answer.
