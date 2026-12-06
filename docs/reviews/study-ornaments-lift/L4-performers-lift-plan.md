# L4. The performer's lift, instrument by instrument (plan, D1967)

**The owner's brief (6 Dec, after the lift page):** a sophisticated performer's lift, designed for each instrument: each family brings out a subject the way its players do, musically, "instead of rude and coarse volume additions". A level boost (on all subjects, or on the player's alone) stays a possibility, not the main tool.

**What the lift page taught (L3).** Version D (time and touch: the other voices clear and detach around an entry, the entering voice a hair early) was one recipe for every sound. On a harpsichord that is nearly all a player has; on a violin, a voice or a piano it leaves the instrument's best means unused. So the means change with the family.

**Rules kept.** No note added or dropped (every means changes how a written note sounds: when, how long, with what colour; never whether). Loudness is not the means; where a means changes level as a side effect (a fuller stop, a heavier bow), the page measures it and keeps the clip's total level within 0.5 dB of A. The bass stays audible. The player's own gestures stay free: on the player's own subject the game never moves the thumb's timing or articulation (legato by passing stays his); it may only colour the sound (timbre, vibrato, attack) and make room in the band around it.

## Families × means (what the players actually do)

| Family (game sounds) | Means on the subject | Means on the other voices |
|---|---|---|
| **Harpsichord** (harpsichordSampled, trioHarpsi) | Agogic lean: the entry's first note a touch late (30-50 ms), as a harpsichordist's "accent" (Couperin's *suspension*); a fuller legato (held to the next note's touch); where the sound has two manuals or stops, the subject on the fuller one, as a player changes hands to the other keyboard | Shorter, lighter touch (détaché) through the entry's first bar; a note sounding across the entry released just before it |
| **Organ** (chamberOrgan, organFlute) | A different colour for the subject, as for a cantus firmus: a solo stop (a reed or a principal with a 4') on its own manual, the bass on the pedal | Articulated touch, the rest on a gentler flute registration |
| **Piano** (pianoSampled, jazz piano) | Voicing: the subject's notes struck with a fuller touch, which changes the tone (brighter attack), not only the level; a small melody lead (the voiced note 10-20 ms ahead, as measured in pianists) | The other voices' touch lighter and rounder; the pedal not lifted across the entry |
| **Bowed strings** (stringConsort, ddspStrings) | Bow weight and a slight bite at the start of the entry, then the long notes with a warm vibrato; the bow nearer the bridge (brighter) | Further from the bridge (sul tasto, darker), narrower or no vibrato, a lighter stroke; a bow change placed before the entry |
| **Winds** (oboeTrio, fluteHarp, bandOboe) | A clear tongued start; long notes with a messa di voce shaped by the player's breath within the note (not a boost on the passage); on the flute, a sparing flattement on long notes | The others take a breath just before the entry (a short gap in the note sounding across it: the most natural "making room" there is) |
| **Brass** (bachBrass) | A clean, slightly firmer tongue at the entry and a broader sound on long notes | Softer tonguing; a breath before the entry |
| **Voices** (soloVoices) | A brighter vowel on the subject (formant shift, no words), a clear onset, vibrato on long notes | Darker, rounder vowel; a breath before the entry |
| **Plucked: lute, harp, guitars** (fluteHarp's harp, guitarQuartet) | A rest stroke (apoyando: fuller, rounder, the classical way to bring out a melody), plucked nearer the bridge | Free strokes, plucked further from the bridge; ringing notes of the other voices damped as the subject enters (a lute player stops them with the hand); never a slide on harp (D1108) |
| **Chips and synths** (chip, gameboy, analog...) | Free to try anything (D1108): a wider duty or more open filter on the subject, a delayed vibrato on long notes | Narrower duty, closed filter |

The player's own subject gets the column-one colour means (timbre, vibrato, stroke, vowel), never the timing ones; the band's subject gets both. The level boost (today's +2/+1 dB) is offered as a separate A/B so the owner can still keep a boost if he wants one, on all subjects or only the player's.

## The listening page (next, once the plan is approved)

- Five families to start, the ones most played: harpsichord, strings, winds (oboe trio), organ, piano; then plucked, voices, brass, chips in a second page.
- For each: one fugue excerpt (from the five already used), three clips: **A** no lift, **B** the performer's lift for that instrument, **C** that plus a small level boost on the player's subject (+1.5 dB). The owner picks per family.
- **Machine checks (before he hears it):** the same note count in every clip (nothing added); each tested part alone sounds as clean notes at the written pitches; B differs from A where it claims to (timing, timbre or envelope measured on the subject's stem); B's total level within 0.5 dB of A (proof it is not volume); the subject's share of the spectrum during entries higher in B than A; no line masks the others; the bass audible.
- Built on the study branch only, with flags off in the game; nothing in the game before he hears it.

## Open, for later
- Whether a means belongs to the sound (the instrument decides) or to the piece (Busoni's reading, the colour plan); first answer: to the sound.
- Pieces that are not fugues (preludes, inventions): the same means at the subject-cue points the game already has.

## Second page (coordinator's go, 6 Dec): plucked, voices, brass, chips

Same plan as the first page (A no lift, B the family's means, C = B + player's own subject +1.5 dB, band 0), same machine checks, same level calibration (lv.json). Means, using the Play fields the first page already used (tone shelf, crisp attack, vib, cuts), unless the sound offers a truer control:

| Family (sound) | Subject (band: all; player: colour only) | Other voices (band only) |
|---|---|---|
| **Plucked** (guitarQuartet) | Rest stroke: fuller, rounder head (crisp on the entry's head), plucked nearer the bridge (+3 dB shelf) | Free stroke further from the bridge (-3 dB shelf); a note ringing across an entry is damped just before it (40 ms, at most 25%) |
| **Voices** (soloVoices) | A brighter vowel (the voice's own brightness/formant control if it has one, else +3 dB shelf), a clear onset on the head, vibrato on long notes | Darker vowel, no vibrato; a breath before the entry (70 ms, at most 30%) |
| **Brass** (bachBrass) | A firmer tongue on the head; a broader sound on long notes (+2 dB shelf) | The soft legato tongue (softTongue); a breath before the entry |
| **Chips** (chip, then gameboy if time) | A wider duty or more open filter (the chip's own timbre control), a delayed vibrato on long notes | Narrower duty or closed filter |

Harp (fluteHarp) is left for later: its harp is one voice beside a flute, so the family question is the flute's (already the oboe's answer) and the harp's damping.
