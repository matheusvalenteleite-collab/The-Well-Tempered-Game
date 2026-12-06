# Catalogue: what is distinctive about each sound (stage 1)

Written 6 Dec 2026 by Linnaeus (bookkeeper), from the code, the design docs and the decision log. Read-only on code. Ratings are my reading of what exists; none has been heard.

**The question (owner, 6 Dec):** does each instrument family, and ideally each instrument, do something in play that no other sound does? Examples he gave: the harpsichord's ornaments by the thumb; the harp's ringing past the written end.

**Rating key.**
- **DISTINCTIVE**: a trait of how it plays that no other family has, and it reaches players.
- **PARTLY**: a trait exists but is shared with other sounds, is only a timbre-level difference, or exists only in the developer view / as a trial.
- **NOT YET**: today it is a different sound and little else.

**Reach key.** PLAYERS = on for every player. DEV = developer view only. TRIAL = built, waiting for the owner's ear. PROTO = prototype, not in the player picker.

**What is shared by almost everyone (so it distinguishes nobody).** Landing place sets a colour (D311, D511: pulse width on chips, brightness on synths, vowel on voices, bow pressure on strings). A held sway shapes the held note. Ornaments from the print and the slide/join behaviour per instrument (D486, D424). Drum feel (D1530) is on for every band with drums. These are the floor, not a distinction.

## 1. Families and why these nine

I grouped by *what the thumb can physically be asked to imitate*, not by era: a bow, a pick, a key, a breath, a lip, a throat, a chip's register, a synth's knob, a band room. The nine:

| Family | Members (picker unless marked) | Why a family |
|---|---|---|
| Keyboards | HARPSICHORD (SAMPLED), PIANO (SAMPLED), PIPE ORGAN | Struck/plucked-by-key: no bending, the player's control is attack, release, pedal/stops |
| Plucked | GUITAR QUARTET (PROTO), the guitars inside ABBEY ROAD, BEATLES, PSYCH, BOSSA NOVA; the harp in FLUTE & HARP; lute/cavaco/bandolim/tres in the band sounds | A pluck: pick, glide, bend, ring |
| Bowed strings | STRING CONSORT, BAROQUE BAND, ORCHESTRA & ORGAN, the strings of ZELENKA TRIO; DDSP STRINGS and DDSP STRINGS + YOU (dev only) | The bow |
| Winds | ZELENKA TRIO, FLUTE & HARP (flute), WIND QUINTET (TRIAL), flutes/sax in CHORINHO and BOSSA NOVA; ACCORDION (withdrawn, D1265) | The breath and the tongue |
| Brass | BACH BRASS; horns/trumpets/trombones in SALSA, ABBEY ROAD | The lip |
| Voices | SOLO VOICES, VOCAL SYNTH, CAPELLA family (PROTO), POP CHOIR (PROTO) | The throat and the vowel |
| Chips | CLASSIC CHIP, GAME BOY, SID 64 (dev only), SUPER 16-BIT | Square/pulse/triangle/noise voices, tracker tricks |
| Synths and electronic | SWITCHED-ON, TOMITA, BERLIN SCHOOL, BERLIN MINIMAL, DETROIT TECHNO | The knob, the filter, the echo |
| Band rooms | JAZZ QUARTET, SALSA, CHORINHO, BOSSA NOVA, ABBEY ROAD, BEATLES, PSYCH | A whole ensemble with drums; distinctness comes from the idiom |

Overlap is deliberate: a band sound is rated twice, once as an ensemble (idiom, drums, room) and its instruments in their own family.

## 2. Instrument by instrument

| Sound / voice | What is distinctive in play today | Reach | Rating | Owner's words |
|---|---|---|---|---|
| **HARPSICHORD (SAMPLED)** | The printed ornaments by flick (D1193 slurs). The thumb's keys (D1453: trill, mordent by the thumb's own moves) were switched OFF for everyone on 5 Dec (D1640, "ornaments are bugged"); gestures 3–8 (D1455-D1459) and repeat (D1510) rest with them | PLAYERS (flick only) / DEV (the rest) | PARTLY | "robotic, toy-like" |
| **PIANO (SAMPLED)** | Three touch zones (soft/normal/strong). A held note does nothing. No pedal, no hammer gestures. Design note D1350 (flick = hammer, push = pedal, join = finger legato) not built | PLAYERS | NOT YET | none found |
| **PIPE ORGAN** | Registrations only as timbre (orgPrincipal, orgFlute, orgTrompete, pedal). Swell and tremulant are proposed, not built (D1076) | PLAYERS | NOT YET | none found |
| **GUITAR QUARTET** and band guitars | Pick place, hard pick (flick), bend (push), hammer-on/pull-off, glide (D1061-D1064, D1066). Unique to guitars | PLAYERS (quartet is PROTO; the band guitars are in the picker) | DISTINCTIVE | owner preferred the five-voice quartet layout, 4 Dec |
| **Harp** (FLUTE & HARP) | Glissando (D1141). The ring past the written end (D1880, `MECH.harpRing`: off / clash / resonant; recommendation: clash) is built on branch `claude/instrument-next`, not merged | PLAYERS (gliss) / TRIAL (ring) | PARTLY | FLUTE & HARP "pleasing but underdeveloped; a misnomer" |
| **STRING CONSORT** | The bow by the thumb: pressure from landing, bow changes (D1055-D1060). The free bow (D1470-D1474) is DEV | PLAYERS / DEV | DISTINCTIVE | none found on the bow itself; owner approved shipping it ("I like new mechanics") |
| **BAROQUE BAND** violins, viola, cello; **ORCHESTRA & ORGAN** strings | The same bow as the consort; no trait of their own (the band's oboe has the wind articulation) | PLAYERS | PARTLY | ORCHESTRA & ORGAN: "not in love", liked the middle voices on I/8 |
| **ZELENKA TRIO** (two oboes, harpsichord, bassoon, cello) | Wind articulation by the piece (D1182-D1183), own quick tongue; reeds not differentiated by gesture. Must stay (D1067) | PLAYERS | PARTLY | favourite of a player (D1067) |
| **FLUTE & HARP** flute | Wind articulation and vibrato by the piece (windArt) | PLAYERS | PARTLY | see harp |
| **WIND QUINTET** (flute, oboe, clarinet, horn, bassoon) | Same windArt rows per instrument; a trial | TRIAL | PARTLY | none |
| **ACCORDION** | Withdrawn (D1265) | none | NOT YET | "sounding very badly and poor" |
| **BACH BRASS** | Only a firmer tongue (brassRow in windArt). No lip slur, rip or lip vibrato (proposed D1076). Must stay (D1067) | PLAYERS | NOT YET | favourite of a player (D1067) |
| **SOLO VOICES** | Vowel by landing place. Winds and voices have no flick/push/shake (GESTURE-IMPROV-ROUND) | PLAYERS | NOT YET | "very unhappy"; many voices "like artificial instruments" |
| **VOCAL SYNTH** | Hands built (consonant, vowel morph, vibrato, D1158-D1159) behind the developer switch | DEV | PARTLY | "very unhappy" |
| **CAPELLA family, POP CHOIR, DDSP STRINGS (+ YOU)** | Prototypes of recordings of real singers/strings; different source, not different play | PROTO / DEV | NOT YET | none |
| **CLASSIC CHIP** | Pulse width by landing; drums `chipMarch`. Tracker hands (pitch blip, duty steps, vibrato) are DEV | PLAYERS / DEV | PARTLY | every voice should have a subtly distinct character |
| **GAME BOY** | Synth hands released to players (D1190, D1242): sweep, wave morph | PLAYERS | PARTLY | none found |
| **SID 64** | Hands designed (hard-restart click, filter, PWM), built behind the switch; hidden from players | DEV only | NOT YET | "little reason of existence" |
| **SUPER 16-BIT** | Not built (brighter attack, echo, vibrato are designed); owner likes the violin soprano as a sound | PLAYERS | NOT YET | the violin soprano is liked |
| **SWITCHED-ON** | Flick/push/shake released (D1190): ladder spit, cutoff, mod-wheel vibrato | PLAYERS | DISTINCTIVE | prelude I/7 "so cool"; the fugue "a model of a piece made musically and as a game good" |
| **TOMITA** | Hands released (D1190, D1242): attack speed, whistle swoop, tape echo (push), phaser (shake) | PLAYERS | DISTINCTIVE | "cuter and more distinctive on fugue 11"; the fourth instrument "perhaps the best of all" |
| **BERLIN SCHOOL** | Designed (accent, cutoff/resonance, lingering knob, ensemble chorus); not built. A dub feel comes from the arrangement | PLAYERS | PARTLY | fugue 2 in three voices has "a bit of a dub vibe" he likes |
| **BERLIN MINIMAL, DETROIT TECHNO** | New (D1810-D1819); different patterns and timbres only | PLAYERS | NOT YET | none |
| **PSYCH** | Guitar pedalboard by gesture; the hold grows an echo (D1199, D1241); bass and tenor | PLAYERS | DISTINCTIVE | bass and tenor "sound great"; one of his favourite pairs |
| **ABBEY ROAD, BEATLES** | Guitar hands; Moog/Hammond/Hofner voices as timbres | PLAYERS | PARTLY | none found |
| **JAZZ QUARTET** | Vibes and bass as timbre; piano has no touch (D1350) | PLAYERS | NOT YET | "blues-y and jazz-y" is the target |
| **SALSA** | Brass and tres as timbre; salsa drums with drum feel | PLAYERS | NOT YET | none |
| **CHORINHO** | Choro flute (D1177), pandeiro (D1183), cavaco/bandolim as timbres | PLAYERS | PARTLY | "sounds quite cool on the C major prelude"; lack of articulation "damning"; pandeiro "shy and bland" |
| **BOSSA NOVA** | Guitar hands; Rhodes, sax, flute as timbres | PLAYERS | NOT YET | none |

## 3. Family verdicts

| Family | Rating | One-line reason |
|---|---|---|
| Plucked | DISTINCTIVE | The guitar's bend/hammer-on/glide is nobody else's; the harp's ring is waiting |
| Bowed strings | DISTINCTIVE as a family, PARTLY inside | One bow shared by every string sound |
| Synths and electronic | PARTLY | SWITCHED-ON and TOMITA are distinct; BERLIN SCHOOL and the techno ones are not |
| Band rooms | PARTLY | PSYCH has its own gesture; most others are idiom and drums |
| Chips | PARTLY | Hands built but only GAME BOY's reach players; chips distinguished mainly by timbre |
| Keyboards | PARTLY | The harpsichord's ornaments are the one trait; piano and organ have none |
| Winds | PARTLY | Articulation by the piece is distinctive but passive (the player does nothing); free breath is DEV |
| Brass | NOT YET | Timbre and a firmer tongue only |
| Voices | NOT YET | Vowel by landing only; the owner is unhappy |

**Families NOT YET: 2 (brass, voices). Families PARTLY: 5. DISTINCTIVE: 2.**
Of the 29 rows in §2: **DISTINCTIVE 5** (guitars, STRING CONSORT, SWITCHED-ON, TOMITA, PSYCH), **PARTLY 12**, **NOT YET 12**.

## 4. Priority list

### Families, most in need first
1. **Voices** (NOT YET; owner unhappy). Trait: **vowel and vibrato under the thumb**: the sway moves between vowels and the hold grows a vibrato from slow to singer's speed, as a singer's one signature (a messa di voce: swell on a long note). No pitch, no added note.
2. **Brass** (NOT YET). Trait: **the lip**: a slurred join between notes of the same harmonic series speaks as a lip slur, a short rip into the note when it is flicked, a late lip vibrato on a held note (D1076). Never a valve the instrument does not have.
3. **Keyboards** (piano and organ NOT YET). Trait for the family: **the piano's pedal** (push), **the organ's swell box and tremulant**, and the harpsichord's thumb ornaments restored (D1640 bug first).
4. **Winds**. Trait: **free breath** (the swell of the note by the thumb, MECH.freeBreath, DEV) and a tongue gesture (flutter or a soft "du/ru" tongue on a flick).
5. **Band rooms**. Trait: each idiom's one gesture: PSYCH's echo grow-on-hold as the model; DUB (throws and drop-outs) for BERLIN SCHOOL; a pedal-rolled voicing for JAZZ; the band making room under a loud line (bandRoom, D1750, DEV).
6. **Chips**. Trait: tracker effects released to players for CLASSIC CHIP, SID and SUPER 16-BIT (arpeggio only as the chip would play the pitches the score already has).

### Instruments, most in need first (one trait each)
1. **SOLO VOICES**: vowel morph + vibrato by hold (above); rework the voices that sound artificial.
2. **BACH BRASS**: lip slur and lip vibrato (D1076).
3. **PIANO**: hammer hardness by flick, pedal by push, una corda, finger legato (D1350's proposal, build order in the handoff note).
4. **PIPE ORGAN**: swell box by sway, tremulant by shake.
5. **SALSA**: the clave and the trumpets' bends/falls by the thumb; the tres' montuno-style tremolo on a hold.
6. **JAZZ QUARTET**: club-piano pedal; vibes motor (tremolo) by shake; swung join only as the thumb's own timing (D1350 ruling).
7. **BOSSA NOVA**: the nylon guitar's thumb-on-bass/finger-chord touch by landing place; the flute's soft breath.
8. **BERLIN MINIMAL / DETROIT TECHNO**: one filter knob each (the owner's "dub" taste for the first; an acid resonance sweep for techno); BERLIN SCHOOL's cutoff/lingering knob.
9. **SUPER 16-BIT, SID 64**: SUPER 16-BIT's echo deepening; SID's filter and pulse-width sweep. SID 64's right to exist is the owner's question.
10. **Harp**: ring (clash recommendation) once he has listened; glissando already live.
11. **HARPSICHORD**: restore the thumb's keys (D1640 bug); lute stop and registration as the harpsichord's own contrast.
12. **BAROQUE BAND / ORCHESTRA & ORGAN strings**: give each section its own bow (the viola's slower attack, the cello's open-string resonance) so the consort's bow is not the only one.
13. **CLASSIC CHIP / GAME BOY**: a distinct tracker trait per voice (the owner asked: each voice subtly distinct).
14. **CAPELLA family, POP CHOIR, DDSP**: decide first whether they enter the picker; as prototypes they do not count.
15. **ZELENKA TRIO and FLUTE & HARP**: they stay (D1067); trait: reed's breath swell for the oboe, flute's flutter-tongue, so they are distinct as the owner's favourites.

### Caveats
- Ratings about reach are from the code switches (`new-mech.ts`, `mechanics.ts`); I did not run the game. Whether a developer-only trait would pass the owner's ear is open: no sound change ships without his listening (CLAUDE.md).
- Owner's words are from INSTRUMENT-PROJECT.md; "none found" means I did not find a quote, not that he has none.
- The 5/12/12 counts follow the rows as written; the harp is counted once, the band guitars with GUITAR QUARTET.
- Every trait above is chosen from real playing practice and adds no notes (D1108, the standing rule).
