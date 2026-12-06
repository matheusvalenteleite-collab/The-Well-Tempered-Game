# SYNTH POP: a study (Fasch, 6 Dec; D1980)

The owner, 6 Dec: SYNTH POP should give "the vibe of playing with Depeche Mode or New Order"; the lead designer's first draft (D1898, branch `claude/lead-designer`) does not ship. This file says what that vibe is made of, how it can sit on Bach's voices without adding a note, why the draft missed it, and which candidates go to the listening page.

Facts about instruments are from memory of the standard histories and interviews; where I am unsure I say so. Nothing here is a quotation.

## 1. What "playing with" these bands means

The phrase is about being *in* the band, not about a timbre. In all six acts the band is a machine-locked ensemble: a programmed drum part and at least one sequenced line that never varies in feel, with a few human parts placed on top (a voice, a high bass, a held chord). Playing with them means your part rides a grid that will not wait for you. That is close to what the game already is: the drum style keeps the grid; Bach's voices are the band's parts; the player's thumbs are the one human part. So the job is less "find a synth sound" than "give each Bach voice the *role* a member of these bands would have".

## 2. The six acts, part by part

**Kraftwerk** (*Trans-Europe Express* 1977, *The Man-Machine* 1978, *Computer World* 1981). Minimoog and ARP Odyssey lines, the Polymoog's "Vox Humana" for held chords, a vocoder, custom electronic drums (the band built their own pads and triggers). Sound: dry, clean, close; very little reverb; short, exact notes. The bass is a staccato sequence, often eighth notes. Melodies are plain, almost toy-like, pure tones. Lesson: *dryness and exact note length are the style*; nothing is smeared.

**OMD** (*Organisation* 1980, *Architecture & Morality* 1981). Cheap monophonic Korg synths for the melodies (the "lead line instead of a chorus" habit: the hook is a synth line, not the voice), the Mellotron's choir and string tapes for big held chords, a simple drum machine. Lesson: *the top line is an instrumental hook in a thin, reedy synth*, and held chords are a choir/strings tape, i.e. a sustained timbre with a soft attack.

**Depeche Mode** (*Speak & Spell* 1981 with Vince Clarke; *Construction Time Again* 1983 to *Black Celebration* 1986 with Alan Wilder). Early: small monosynths (a Moog Prodigy and similar), every part a single bright line, bouncy and interlocking. Middle period: the E-mu Emulator and the Synclavier, sampled found sounds (metal struck, a hammer on an anvil) used as notes and drums; drums huge and industrial, the snare big and short. Dave Gahan's voice is a baritone in the middle of the texture, not on top. Lesson: *metallic, sampled attacks* for pitched parts, and a *voice in the middle register* that carries the tune.

**New Order** (*Power, Corruption & Lies* 1983, *Low-Life* 1985). An Oberheim DMX drum machine (the "Blue Monday" pattern with the sixteenth-note kick run), a sequenced synth bass (Moog Source is the usual attribution for "Blue Monday"; I am not certain it was used on every track), string-machine and polysynth chords from Gillian Gilbert (I do not recall her exact instruments with confidence), Bernard Sumner's thin, untrained voice, and above all **Peter Hook's bass guitar played high, as a melody, with a chorus pedal**, while the synth bass holds the real bass underneath. Lesson: *two basses doing different jobs* (the sequencer at the bottom, a melodic high "bass" in the tenor), and a string machine as glue.

**Pet Shop Boys** (*Please* 1986, *Actually* 1987). The Fairlight and Emulator, orchestral stabs, the hi-NRG octave-bouncing bass inherited from Bobby O, lush polysynth chords, Neil Tennant's half-spoken voice on top, big LinnDrum/sampled drums. Lesson: *grandeur*: wide, bright pads and a big room on the snare, but a very plain lead voice.

**Yazoo** (*Upstairs at Eric's* 1982). Vince Clarke programming every part on a step sequencer (the Roland MC-4 MicroComposer driving monosynths such as the Sequential Pro-One is the usual account), against Alison Moyet's huge live voice. Every synth part is **monophonic, short-gated and interlocking**; no part plays chords; the texture is a weave of single lines. Lesson, and the most useful one for Bach: *synth pop at its most Bach-like is literally counterpoint of single lines on separate machines*.

### The common toolkit

- **Drum machine:** LinnDrum/LM-1, Oberheim DMX, Roland CR-78/TR-808; straight eighth or sixteenth hats; snare (often doubled by a clap) on 2 and 4; a **gated-reverb snare** (a big room cut off abruptly, about a quarter second) from 1983 on.
- **Sequenced bass:** a monosynth, square or saw, short gate, a quick filter envelope, very steady eighths or sixteenths. Octave-bouncing basslines are an arrangement choice (added notes), not a timbre.
- **Arpeggios:** sequenced broken chords, gated short, often with a tempo-locked echo.
- **String machine / choir:** Solina-type ensemble (a slow chorus of three detuned copies), or Mellotron tapes; soft attack, long release, used for held notes.
- **Lead line:** thin and reedy (a single pulse or square), sometimes a sampled bell or metal; vibrato little or none.
- **The human voice role:** a plain baritone (Gahan, Sumner) or a huge alto (Moyet), carrying the tune in the middle.
- **Space:** dry instruments; the room lives on the snare, and a short echo on one line.

## 3. Mapping onto Bach without adding a note

Bach supplies the lines; the sound supplies roles. What is allowed: timbre, articulation length (the game's own legato rules), a sub-oscillator inside a patch (a 16' stop, as on an organ), effects (echo, chorus), and the drum style. What is not: octave-bouncing basses, arpeggiating held notes, doubling a line elsewhere, stabs on beats where Bach has no note.

1. **Bass voice = the sequencer.** Bach's bass in fugues and inventions is often steady eighths: it already *is* a sequenced bass. A short square with a filter blip and a sine an octave below (one patch, one note) gives the Moog/Pro-One pulse.
2. **The voice with the running figuration = the arpeggiator.** In WTC I/2 or the preludes, the semiquaver voice is the sequencer line; it gets the shortest gate and the echo. Seat by what the voice does, not by its height.
3. **Top voice = the hook synth.** A thin pulse lead, little vibrato (OMD, Kraftwerk), not a fat detuned stack.
4. **A middle voice = the "singer" or Hook's bass.** The tenor/alto line with the subject gets a voice-like or chorused plucked timbre, placed forward in the mix. (The game's automatic balance, not the score, sets levels: the rule stands.)
5. **Held notes = string machine.** Only a voice that holds long values can carry a slow-attack pad; on running lines a pad smears. Where no voice holds, no pad.
6. **Drums** carry the decade: a Linn/DMX grid. (The game's engine has no gated reverb, so the snare stays dry; a gated room would be a later engine feature.)

## 4. Why the first draft fell short

The draft (`spLead`, `spHook`, `spStrings`, `spBass`; drum style `synthpop`) had the right parts list from New Order but missed the feel:

- **The lead was a trance supersaw.** Three detuned saws, four-pole filter, delayed vibrato: a 1990s/2000s lead, thick and blurry. The 80s lead was a single thin line.
- **"Hook's bass" was a bass-guitar recording with a phaser** in an inner voice. Hook's sound is chorus plus pick in the high register; a sampled bass in the middle range muddies, and a recording brings the real-instrument range rules (the draft needed a range check to decide when it could play at all).
- **The strings had a 70 ms attack on running inner voices.** A Solina on semiquavers is a smear; the draft seated it by voice number, not by what the voice plays.
- **Nothing was short.** The pulse of these records comes from short gates; the draft's sustains (0.8 on the lead, 0.9 on the strings) made it sound like a pad wash with drums.
- **No sense of space.** One reverb over everything; no echo on the sequencer line, so the drums and the band did not sound like one machine.

## 5. Three candidates for the listening page

All three use the same seating rule (bass = sequencer; the top line = lead; inner voices by role), the Linn kit with a new `synthpop` drum style (straight sixteenth hats, snare and clap on 2 and 4, kick on 1 and 3; the snare dry, since the engine has no gated reverb), and only patch features the engine already has. Names below are working names for the page.

- **A1 "MONO LINES" (Yazoo, early Depeche Mode, Kraftwerk).** Every voice a different small monosynth, all short and dry: a reedy pulse lead, a bright square, a hollow triangle-pulse, a sync-like nasal pulse, the square sequencer bass with its sub. No pad, no chorus. The most contrapuntal: five machines, five lines.
- **A2 "HIGH BASS" (New Order).** The sequencer bass at the bottom; the next voice up a **synthesized** high melodic bass (a plucked saw with chorus and a pick-like click: Hook's role without a recording, so no range limit); a thin pulse lead on top; the remaining voice a string machine with a short enough attack (about 25 ms) and the ensemble chorus, so it can still follow moving lines.
- **A3 "SAMPLER" (Depeche Mode 1983-86, Pet Shop Boys).** Emulator-era grit: a struck-metal FM bell for the lead, a breathy choir ("ooh") voice for an inner line, a 12-bit-ish crushed pluck for another, a punchy FM bass; the drums the same grid.

The page plays bars 1-9 of BWV 772, WTC I/2 fugue and WTC I/1 fugue, with each piece's current sound as A, and is checked by machine before anyone hears it.
