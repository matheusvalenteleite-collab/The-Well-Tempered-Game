# wtc2p13: Prelude XIII in F♯ major (Book II, BWV 882)

## 1. Identity
id wtc2p13 · 3/4 · 2 voices · 75 bars · dotted-rhythm figuration prelude with French-overture flavour, galant in its two-part writing · affect: mild, graceful, lightly dancing.

## 2. What the sources give
- The piece is in the London autograph (BL Add MS 35021; only the c♯, D and f pairs are missing there). Altnickol's 1744 copy (P 430) is not copied from it. **High confidence** (Tomita, via search snippets; his pages were not reachable).
- Bachvereniging (allofbach.com, secondary): the notation "is reminiscent of the style of a French overture", but Bach "leaves no room whatsoever for Gallic flair"; "punctuated rhythm forms the motor"; "He also wrote out the ornaments himself." So the 32nd-triplet flourishes are Bach's, not added.
- Slurs in the autograph for this prelude: **not verified**. Tomita reports many slurs entered in a later revision stage of the collection in general.
- Repeats: the repo's `prelude-plan.ts` calls it "two-part, binary", but `tempi.ts` does not list it among preludes with repeats; the autograph's layout was **not verified**.
- Treatise: Quantz and C.P.E. Bach both teach that the short note after a dot is played late and short (the "French" sharpening). General sense; chapter and page **not verified**.

## 3. Figures (counted in the data)
- Dotted quarter + eighth (1440+480): bass 105, treble 32.
- Sixteenth beat-groups (four 480s on a beat): treble broken 81 / mixed 33 / scalar 5; bass broken 44 / mixed 19 / scalar 0. Broken = 177 groups, 708 notes.
- Scalar sixteenth groups slurred in pairs: 10 pairs, 20 notes.
- Runs of 32nd-triplets (160) into a longer note: 27 groups, 108 notes incl. goal; runs of 32nds (240): 31 groups, 105 notes.

## 4. Recipe
```json
{ "id": "wtc2p13", "character": "grazioso, mild dotted", "tempoClass": "andante",
  "metre": [3,1,2],
  "rules": [
    { "voice": "all", "bars": null, "find": {"value":1440,"then":480,"anchor":"beat"}, "do": "tenuto", "why": "the dotted note is held full; the short note stays light (half)", "basis": "treatise", "touches": 137 },
    { "voice": "all", "bars": null, "find": {"value":480,"motion":"broken","group":"beat"}, "do": "holdOver", "why": "broken-chord sixteenths are compound melody; the harpsichordist holds the chord notes", "basis": "judgement", "touches": 708 },
    { "voice": "all", "bars": null, "find": {"value":480,"motion":"step","anchor":"beat","pairs":true}, "do": "slur2", "why": "stepwise sixteenths paired from the beat, as in II/1", "basis": "treatise", "touches": 20 },
    { "voice": "all", "bars": null, "find": {"value":160,"run":true,"into":"longer"}, "do": "slurGroup", "why": "Bach's written-out flourishes are ornaments: one gesture into the goal", "basis": "source", "touches": 108 },
    { "voice": "all", "bars": null, "find": {"value":240,"run":true,"into":"longer"}, "do": "slurGroup", "why": "same", "basis": "judgement", "touches": 105 }
  ],
  "subject": null,
  "breaths": [ {"bars":[7,12,17,21,27,31,36,42,47,59,65],"reason":"cadences found in the data (judgement)"} ],
  "notes": ["Format gap: the short note after the dot wants to be LATE (over-dotting). wtc-reading/2 has no timing field; 'half' only shortens it.", "holdOver is not in wtc-reading/2 yet; until it is, play broken groups ordinary (no slur)."] }
```

## 5. By family
- **Harpsichord/organ:** as above; hold-overs in the broken chords; flourishes swept in.
- **Bowed strings:** dotted figures with a lifted hooked stroke; one bow per flourish; broken sixteenths as string-crossing bariolage.
- **Winds:** tongue the dotted note, light "ti" on the short one; slur each flourish; breathe at the listed cadences.
- **Plucked:** broken chords let ring (that is the hold-over); flourishes plucked fresh unless stepwise on one string; no slides.
- **Piano and string consort:** no period rules.

## 6. For the player's gestures (never automatic)
- Degree of over-dotting; a touch of time before the flourishes.

## 7. Confidence and open questions
- **High:** flourishes are Bach's own. **Medium:** dotted tenuto/light. **Open:** binary with repeats or not; autograph slurs.
