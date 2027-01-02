# Gesture map, and Batch 3's design: synthesizers and chips

1 December 2026 (D1152). Step 1 of the gesture plan (the owner's doc "Instruments audit and gesture plan"). The five decisions of §7
were chosen at the owner's "choose the best" (D1153).

**Status (Step 2, D1158-D1159, 1 Dec 2026): built for SWITCHED-ON, CLASSIC CHIP, SID 64 and VOCAL SYNTH**, behind one developer
switch (SETTINGS › SYNTH & CHIP HANDS, `MECH.synth`), OFF for every player, with a TEST SCENE for each and the listening page
workshop/listening/batch3-gestures/. **Not built (stopped after the first four, as the brief allowed): GAME BOY, SUPER 16-BIT, BERLIN SCHOOL
(neither the plain push nor option B, the lingering knob) and TOMITA (the echo push or the phaser's depth).** The reader (flick, push,
shake) and the engine's parts (`src/touch/synth-hands.ts`, `chip/hands.ts`, `src/bench/synthing.ts`) are built for them to reuse.
**Changed from the design below, and why** (each measured on the phone model, tools/touch/gesture/calib-synth.cjs):
SWITCHED-ON's flick was inaudible as designed (the patch's own filter envelope already opens as far; +0.5 dB in 2-5 kHz): it is now
a three-octave spit with the ladder's resonance kicked and a resonant bandpass sweep of the raw oscillators (the "zap"), +2.8 dB in
2-5 kHz and +11 dB above 5 kHz for 140 ms, +0.5 LU on the note; the push replaces the wah (±1.5 octaves, resonance up as it opens);
SID 64's flick click and PWM shake were first too faint: the click is a bright noise frame (+7.6 dB in 2-5 kHz), the shake's width
sweep up to 0.3 of the period; VOCAL SYNTH's push loses 5 to 10 dB on a phone (the closed vowels' energy lies under the phone's
600 Hz), so its level is matched note by note from the pitch and the vowel (a harmonic-by-harmonic response, not a table: a table
was 5 dB out on single notes); the other pushes' trims are tables by side and class (lead or bass), one for a phone and one for a
computer (a dark filter is quieter on a phone, louder on a computer). The sway no longer does what it did on these four sounds while
the switch is on (the wah, D311's messa and the vibrato's depth by distance are replaced by the three gestures).

**Standing principle for every batch (D1240, the owner, 1 Dec 2026, on PSYCH's wah: "shaking horizontally is the hardest mechanic
to do, among the horizontal and vertical ones. so it's gotta have a more noticeable effect"): THE SHAKE GIVES THE MOST NOTICEABLE
EFFECT OF THE THREE GESTURES on every instrument.** It responds fast (a modest shake is the whole effect, not a full one), its
motion is in the hand's own rhythm, and it is measured against the flick and the push on the phone model (the timbre's swing at the
shake's rate, tools/touch/gesture/; PSYCH's wah: a brightness swing of 12-19 dB at the shake's rate against the fuzz's 9 dB change
and the bare vibrato's 4-6). Its loudness still within D508 (measured level with the still note).

**Reusable idea (D1240, approved by the owner on PSYCH's page: "i really like it ... can be redeployed for some other
instruments"): the HOLD GROWS AN ECHO** (a tape echo regenerating from the attack, its return opened by the hold: taps stay dry,
long notes bloom and ring after the lift; psych-fx.ts ECHO). Where it suits an instrument that lacks a gesture, proposed batch by
batch; classical instruments only where their players' rooms could (D1108).

## In one paragraph

Every sound already answers the thumb: where it lands sets a colour (D311, D511), a held sideways move shapes the held
note, a slide has each instrument's own sound (D486, D424), and a join differs from a set-and-release. What only the
strings, the guitars and the harp have is the second layer: a **flick** read at the landing, a **push** (leaning one
way and staying there) told apart from a **shake** (moving to and fro), and responses big enough to hear on a phone.
For the synths and chips I propose one grammar, the same on all eight sounds, so a player learns it once:
**flick = the attack's bite, push = the tone knob, shake = the motion (vibrato or shimmer)**. Each sound fills the three
with its own machine's idiom. Joins, set-and-release and slides stay as they are (they already work as a synthesist's
mono legato and portamento). Prototype first: SWITCHED-ON, CLASSIC CHIP, SID 64 and VOCAL SYNTH.

## 1. The frame (BACKLOG, "Instrument gestures, by batches")

On one note: **landing place** (where across the bar the thumb lands), **landing flick** (a fast sideways flick as it
lands), **held sway** (to and fro while holding), **held push** (one way, and staying). Between notes: **tap after a
gap**, **join** (thumb to thumb), **set-and-release** (the next thumb rests on the next note, which sounds as the other
lifts), **slide** (one thumb moves to the next note). Vertical shakes stay the ornaments. Never a note added.

## 2. What every sound does today (read from the code)

Today the held sway and the held push are one reading (how far the thumb is from where it landed: `touch-expr.ts`
`holdValue`), so "sway" below means both, except where the layer-2 mechanics split them.

| Sound | Landing place | Flick | Held move | Join · set-and-release | Slide |
| --- | --- | --- | --- | --- | --- |
| CLASSIC CHIP | pulse width in thirds | none | vibrato depth (±16 cents) | new attack · mono legato | pitch slide; arpeggio sweep on a third or more |
| GAME BOY | pulse width | none | duty steps (D1015); wave channel vibrato | new attack · mono legato | the console's pitch slide |
| SID 64 | pulse width, continuous | none | vibrato depth | new attack · mono legato | pitch slide |
| SUPER 16-BIT | filter brightness | none | vibrato depth | new attack · slur on its bowed samples | pitch slide |
| SWITCHED-ON | filter brightness | none | wah (a resonant peak swept) | new attack · mono legato | portamento following the thumb |
| BERLIN SCHOOL | filter brightness | none | wah | new attack · mono legato | portamento following the thumb |
| TOMITA | level (its filters hardly answer) | none | wah, faintly heard | new attack · mono legato | portamento following the thumb |
| VOCAL SYNTH | vowel open or closed | none | messa di voce; a vibrato blooms when held still | soft new syllable · one vowel | portamento within the vowel |
| HARPSICHORD | lute stop to bright pluck | none | none (plucked) | key to key | Schleifer, quick trill, coulé |
| PIANO | three touch zones | none | none (struck) | key to key | grace notes, turn |
| PIPE ORGAN | swell box; echo manual at the soft edge | none | swell pedal (tremulant proposed, off: D1076) | key to key | coulé, mordent |
| STRING CONSORT | bow pressure | **bow's attack from the thumb's speed** | **bowing**: speed the colour, direction the bow changes; contact point | new bow · slur on one bow | **glissando timed by the thumb** (D1073) |
| BAROQUE BAND, ORCHESTRA & ORGAN | bow or breath pressure | none | bow's contact point; breath swell | new bow · slur | **glissando timed by the thumb** on the strings |
| ZELENKA TRIO | breath attack | none | breath swell, oboe II's vibrato | as winds | reed portamento |
| BACH BRASS | brassiness | none | swell (lip vibrato proposed, off: D1076) | as brass | lip slur, rip |
| SOLO VOICES | vowel, pressure | none | messa di voce | soft new syllable · one vowel | portamento |
| FLUTE & HARP | per instrument | none | flute breath, strings' bow | per instrument | **harp glissando** (D1141), flute slur, bow shift |
| JAZZ QUARTET | per instrument (three zones) | none | vibraphone motor speed | per instrument | mallet grace, bass slide |
| SALSA, CHORINHO, BOSSA NOVA, ABBEY ROAD, PSYCH | per instrument | **hard pick** on the guitars | **bend and vibrato** on the guitars; breath or swell on winds and brass | **hammer-on, pull-off** on the guitars | **guitar glide**; others per instrument |
| VAUDEVILLE | per instrument | none | breath, brass swell | per instrument | mallet grace, reed, lip |

Bold: the second layer (Batches 1-2, the harp). **What Batch 3's eight sounds lack:** (1) no flick; (2) push and shake
are one gesture, so the player cannot both colour a note and animate it; (3) the held responses are small (a 16-cent
vibrato, a wah that "never touches the fundamental") and TOMITA's is barely there. The owner's tilt test (D1071) showed
that effects we can measure may still be inaudible on his phone: every design below is measured on the phone model
before he hears it.

## 3. Built once, used by all eight (mostly reuse of Batches 1-2)

- **Flick reader**: the guitar's hard-pick reading (`guitar.ts` PickTracker: the thumb's speed in the note's first
  40 ms), never delaying the note.
- **Push reader**: the guitar's bend reading (held displacement one way, smoothed), at most half the bar for the full
  range (HOLD_SPAN).
- **Shake reader**: the to-and-fro energy (the bow's speed estimator, `bow.ts`, its direction ignored): still = 0; a
  steady shake = 1. A shake does not move the push (the push is the average place, the shake the motion about it).
- **Level match on the phone model** for every tone change (D508): any loudness change on the player's own voice
  within about 1 LU; a gesture that cannot be heard there is redesigned, not shipped.

Joins, set-and-release and slides are left as they are: they already behave as a synthesist's and a tracker's would
(D424: a join retriggers, a set-and-release is the mono legato, a slide is a portamento that follows the thumb).

## 4. The designs (Batch 3)

D1108 leaves synthesized sounds free; each design still takes its idiom from how that machine was really played, so
it sounds like *that* instrument and not like a generic effect. Numbers are starting points for the prototype.

### SWITCHED-ON (Moog modular, Wendy Carlos)

| Gesture | Result | Idiom |
| --- | --- | --- |
| Landing place | filter brightness (as today) | the cutoff set before the note |
| Flick | the filter envelope's amount: a resonant "spit" on the attack, about an octave over 60-80 ms | Carlos's ladder spit |
| Push | **the cutoff knob**: up to 1.5 octaves either way, a little more resonance as it opens (replaces the wah) | the hand on the cutoff |
| Shake | **mod wheel vibrato**: depth follows the shake, 0 to 25 cents, about 5.5 Hz | the Minimoog's wheel |

### BERLIN SCHOOL (Tangerine Dream, Klaus Schulze)

| Gesture | Result | Idiom |
| --- | --- | --- |
| Landing place | filter brightness (as today) | |
| Flick | an accent: filter envelope and a touch of resonance on that note | a sequencer's accent step |
| Push | cutoff **and** resonance together; **option B: the knob stays turned**, easing back over 2-3 s, so the twist colours the next notes too | the slow filter twist over a running sequence |
| Shake | the lead: vibrato; the string machine: the ensemble's chorus deepens | the string machine's ensemble |

### TOMITA (Moog, tape echo, phasing)

| Gesture | Result | Idiom |
| --- | --- | --- |
| Landing place | the attack's speed: soft edge a slow swell-in (up to about 120 ms), strong edge crisp (replaces the level, which barely answered) | Tomita's swelling strings and choirs |
| Flick | the whistle's swoop: a scoop up into the written pitch (about a semitone, settling in 60 ms); no note added | the whistle's portamento |
| Push | **the tape echo opens**: more send and feedback, the direct sound unchanged (needs the closest level check) | the space echo |
| Shake | the phaser: its sweep speeds up with the shake | Tomita's phasing |

### VOCAL SYNTH (synthesized singers)

| Gesture | Result | Idiom |
| --- | --- | --- |
| Landing place | vowel open or closed (as today) | |
| Flick | a crisper consonant (a firmer "d" or "n" onset) | a sung accent |
| Push | **the vowel morphs**: ah to oh to oo one way, ah to eh to ee the other (formants moved, level matched) | the talk box, the vocoder |
| Shake | vibrato depth follows the shake; held still, the bloom as today | the singer's vibrato |

### CLASSIC CHIP (the NES's sound chip; tracker effects)

| Gesture | Result | Idiom |
| --- | --- | --- |
| Landing place | pulse width in thirds (as today) | |
| Flick | a pitch blip on the attack: about a semitone over 1-2 frames (about 30 ms), into the written pitch | the trackers' quick note slide on a punchy attack |
| Push | **duty steps**: GAME BOY's D1015 brought to the classic chip's pulses (the triangle bass has none: its push does nothing) | the duty register written by hand |
| Shake | **tracker vibrato**: speed and depth both follow the shake (today: depth only, by distance) | effect 4xy |

### GAME BOY

| Gesture | Result | Idiom |
| --- | --- | --- |
| Landing place | pulse width (as today) | |
| Flick | on a pulse: the hardware's frequency sweep into the note (a few milliseconds); on the wave channel: a brighter wave for the attack | channel 1's sweep register |
| Push | duty steps (as today, D1015); the wave channel: its wave table morphs, triangle toward sawtooth, level matched | the wave RAM rewritten |
| Shake | vibrato, from the shake (today a shake also steps the duty) | |

### SID 64 (the Commodore 64's SID)

| Gesture | Result | Idiom |
| --- | --- | --- |
| Landing place | pulse width, continuous (as today) | |
| Flick | a hard-restart click: one frame of noise or sawtooth before the note's own wave | Hubbard's and Galway's attack trick |
| Push | **the SID filter**: cutoff swept with resonance, on every voice routed through it | the SID's most famous sound |
| Shake | pulse-width modulation: its speed and depth follow the shake | the SID shimmer |

### SUPER 16-BIT (the SNES's sampled instruments)

| Gesture | Result | Idiom |
| --- | --- | --- |
| Landing place | brightness (as today) | |
| Flick | a brighter attack | |
| Push | **the echo deepens**: the console's echo send and feedback, the direct sound unchanged | the SNES echo |
| Shake | vibrato from the shake (the violin's and flute's natural motion; the harpsichord, plucked, none) | |

## 5. Recommendation: prototype these four first

1. **SWITCHED-ON**: the historical bridge from Bach to electronics, and the template for BERLIN SCHOOL and TOMITA (the
   same knob, wheel and envelope pieces).
2. **CLASSIC CHIP**: the sound most players hear (about 37 pieces open on it); the template for GAME BOY.
3. **SID 64**: the most dramatic of the eight (a resonant filter under the thumb), a quick test of whether the grammar
   is audible on a phone.
4. **VOCAL SYNTH**: a new kind of response (the vowel), and a preview of Batch 4's voices.

Then BERLIN SCHOOL, TOMITA, GAME BOY and SUPER 16-BIT, reusing the same parts. All behind one developer switch, with
TEST SCENES and an A/B listening page (today's sound, then each gesture) before anything reaches players.

## 6. Rules kept

Never a note added (no tracker arpeggios; the flick's scoops land on the written pitch). Loudness never tied to the
score; any loudness effect on the player's voice subtle and level matched (D508). No words or tags drawn; no strobe.
No sound change ships before the owner listens. Hit-tests at 932×430 and 667×375 unchanged (no new controls).

## 7. Decisions for the owner

1. **The grammar**: flick = bite, push = tone knob, shake = motion, on all eight sounds. Yes, or adjust?
2. **The first four** to prototype (SWITCHED-ON, CLASSIC CHIP, SID 64, VOCAL SYNTH), or another set?
3. **BERLIN SCHOOL's lingering knob** (option B: the twist outlasts the note and colours the next ones). The only
   design here that carries from note to note. Try it, or keep every gesture on its own note?
4. **SUPER 16-BIT**: treat it as a console (free, as above), or by the classical rule (D1108), since it imitates a
   violin, a flute and a bassoon? The designs above are already ones those players could make, except the echo.
5. **TOMITA's echo push** may read as louder even with the direct sound unchanged. Accept a small risk, or swap it for
   the phaser's depth?
