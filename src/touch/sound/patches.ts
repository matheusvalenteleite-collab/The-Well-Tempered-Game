/** Every patch (PATCHES). Moved from sound.ts (code audit, Phase 2, D1119); move only. */
import { ACC_SEND, ABBEY_GUITAR_SHELF, ABBEY_PIANO_SHELF, ABBEY_SEND, ABBEY2_BASS_PHONE_EXCITE, ABBEY2_LEVEL, ABBEY2_SEND, BAND_CELLO_PHONE_LIFT, BAND_SEND, BASS_PHONE_LIFT, BOSSA_GUITAR_PHONE_LIFT, BOSSA_PIANO_SHELF, BOSSA_SEND, BOSSA2_BASS_PHONE_EXCITE, BOSSA2_SEND, BOSSA2_SUBTONE, BOSSA2_THUMB, BRASS_BASS_PHONE_HP, BRASS_BASS_PHONE_LIFT, BRASS_BASS_R, BRASS_BASS_SEND, BRASS_HORN_PHONE_LIFT, BRASS_SEND, BRASS_TONGUE, CELLO_PHONE_LIFT, CHORO_BASS_PHONE_LIFT, CHORO_CAVACO_HP, CHORO_CAVACO_SHELF, CHORO_SEND, CHORO2_BANDOLIM_SHELF, CHORO2_COURSES, CHORO2_FLUTE_SHELF, CHORO2_SEND, CHORO2_TREMOLO, CONSOLE_CELLO_PHONE_LIFT, CONSORT_CELLO_PHONE_LIFT, CONSORT_SEND, CONTINUO, CONTINUO_CELLO, CONTINUO_HARPSI, HARPSI_SAMPLED, JAZZ_BASS_PHONE_EXCITE, JAZZ_BASS_PHONE_LIFT, JAZZ_BASS_WOOD, JAZZ_GUITAR_SHELF, JAZZ_I6_LEVEL, JAZZ_MOTOR, JAZZ_PIANO_SHELF, JAZZ_SAX_SHELF, JAZZ_SEND, KRAUT_ECHO, KRAUT_GUITAR_SHELF, KRAUT_SEND, KRAUT2_LEVEL, KRAUT2_MOOG_PHONE_LIFT, KRAUT2_SEND, LAYER, LOW_PHONE_LIFT, OR_BASSOON, OR_HORN, OR_OBOE, OR_ORGAN, OR_PEDAL, ORCH_SEND, ORCH_STAGE_DB, ORGAN_SEND, P, PIANO_ONE, PIANO_PHONE_LIFT, PIZZ_PHONE_LIFT, ROCK_BASS_PHONE_LIFT, ROCK_BASS_WOOD, SALON_SEND, SALSA_BASS_PHONE_LIFT, SALSA_BASS_ROUND, SALSA_PIANO_SHELF, SALSA_SEND, SALSA2_BASS_LEVEL, SALSA2_BASS_PHONE_EXCITE, SALSA2_BITE, SALSA2_SEND, SALSA2_TRES_COURSES, SALSA2_TRES_SHELF, SALSA2_TRUMPET_LEVEL, SEA_SEND, SING_A, stagePart, STRING_BOW, TRIAL_SEND, TRIO_BASSOON_PHONE_LIFT, TRIO_CELLO, TRIO_COMPASS, TRIO_HARPSI, TRIO_OBOE1, TRIO_SEND, TRIO_SWELL, TRIO_TONGUE, VAUD_SEND, VOICE_SEND, WIND_TONGUE } from "./patch-tuning.ts";
import type { Patch } from "./patch-types.ts";
import { CAPELLA_PATCHES } from "./capella.ts";

// D1348: a twelve-string's courses: the octave strings a few cents sharp (thin strings, never quite in tune), the unison twin a touch later and flatter.
const TWELVE_COURSES = { split: 59, unison: { gain: 0.85, cents: 5, delay: 0.006, shelf: 2.5 }, octave: { gain: 0.9, shelf: 4, cents: 3 } } as const;
/** D1390: the quartet's plucks a little apart (D1289's C: each player's own hand; the band's notes only). */
const GQ_HUMANIZE = { ms: 8, cents: 1.5, db: 0.5, tone: 0.4 };
export const PATCHES = {
  // Strings and winds (ACOUSTIC).
  violin: P({ osc: [{ wave: "saw", gain: 0.7 }, { wave: "sine", gain: 0.6 }, { wave: "saw", detune: 7, gain: 0.3 }], filter: { freq: 4.5, q: 0.7, env: 1.4, envDecay: 0.2 }, amp: { a: 0.06, d: 0.2, s: 0.85, r: 0.14 }, vib: { depth: 10, rate: 5.2, delay: 0.3 }, level: 0.42 }),
  violin2: P({ osc: [{ wave: "saw", gain: 0.6 }, { wave: "sine", gain: 0.6 }], filter: { freq: 3.8, q: 0.7, env: 1.6, envDecay: 0.15 }, amp: { a: 0.03, d: 0.55, s: 0.45, r: 0.12 }, vib: { depth: 7, rate: 5, delay: 0.35 }, level: 0.4 }),
  viola: P({ osc: [{ wave: "saw", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3.2, q: 0.8, env: 1.6, envDecay: 0.15 }, amp: { a: 0.03, d: 0.6, s: 0.4, r: 0.14 }, vib: { depth: 6, rate: 4.8, delay: 0.35 }, level: 0.45 }),
  cello: P({ osc: [{ wave: "saw", gain: 0.6 }, { wave: "sine", gain: 0.7 }, { wave: "square", octave: -1, gain: 0.15 }], filter: { freq: 3, q: 0.8, env: 1.4, envDecay: 0.2 }, amp: { a: 0.05, d: 0.6, s: 0.55, r: 0.16 }, vib: { depth: 7, rate: 4.6, delay: 0.4 }, level: 0.55 }),
  oboe: P({ osc: [{ wave: "reed" }, { wave: "sine", gain: 0.4 }], filter: { freq: 4.2, q: 1.4, env: 1.2, envDecay: 0.1 }, amp: { a: 0.04, d: 0.1, s: 0.9, r: 0.1 }, vib: { depth: 7, rate: 5, delay: 0.3 }, level: 0.4 }),
  flute: P({ osc: [{ wave: "sine" }, { wave: "triangle", octave: 1, gain: 0.15 }], amp: { a: 0.05, d: 0.1, s: 0.9, r: 0.1 }, vib: { depth: 10, rate: 5, delay: 0.2 }, breath: 0.12, level: 0.55 }),
  clarinet: P({ osc: [{ wave: "square", gain: 0.7 }, { wave: "sine", gain: 0.5 }], filter: { freq: 3, q: 0.7 }, amp: { a: 0.03, d: 0.5, s: 0.6, r: 0.1 }, vib: { depth: 4, rate: 5, delay: 0.4 }, level: 0.38 }),
  bassoon: P({ osc: [{ wave: "reed" }, { wave: "sine", gain: 0.6 }], filter: { freq: 2.4, q: 1, env: 1.3, envDecay: 0.1 }, amp: { a: 0.04, d: 0.4, s: 0.6, r: 0.1 }, vib: { depth: 4, rate: 5, delay: 0.4 }, level: 0.52 }),
  viol: P({ osc: [{ wave: "saw", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3.4, q: 0.7, env: 1.6, envDecay: 0.15 }, amp: { a: 0.04, d: 0.5, s: 0.45, r: 0.12 }, vib: { depth: 4, rate: 5, delay: 0.5 }, level: 0.48 }),
  harpsichord: P({ osc: [{ wave: "saw", gain: 0.7 }, { wave: "triangle", gain: 0.5 }, { wave: "pulse25", octave: 1, gain: 0.2 }], filter: { freq: 6, q: 0.8, env: 2, envDecay: 0.12 }, amp: { a: 0.002, d: 0.9, s: 0, r: 0.08 }, level: 0.38 }),
  harpsiBass: P({ osc: [{ wave: "saw", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 4.2, q: 0.8, env: 2, envDecay: 0.2 }, amp: { a: 0.002, d: 1.2, s: 0, r: 0.08 }, level: 0.48 }),
  // D190: recorded (the synthesized sound above stands in for a note until its recording is loaded).
  // D358: one harpsichord (SOUND-PRINCIPLES.md): every voice on these strings (the bass too: harpsiBassSampled
  // no longer played), each note placed by its key across the instrument (HARPSI_ONE), the player's the band's.
  harpsiSampled: HARPSI_SAMPLED,
  harpsiBassSampled: P({ osc: [{ wave: "saw" }, { wave: "pulse25", gain: 0.3 }], filter: { freq: 6, q: 1, env: 2, envDecay: 0.2 }, amp: { a: 0.002, d: 1.2, s: 0, r: 0.08 }, send: SALON_SEND * 0.75, level: 0.45, sample: "harpsichord" }),
  organSampled: P({ osc: [{ wave: "organ" }, { wave: "organ", octave: 1, gain: 0.3 }], amp: { a: 0.012, d: 0.1, s: 1, r: 0.06 }, level: 0.3, sample: "organ" }),
  lute: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.3 }], filter: { freq: 4, q: 1.2, env: 2, envDecay: 0.1 }, amp: { a: 0.003, d: 0.7, s: 0, r: 0.1 }, level: 0.42 }),
  // Bands.
  leadGuitar: P({ osc: [{ wave: "saw" }, { wave: "triangle", gain: 0.6 }], filter: { freq: 2000, hz: true, q: 0.9, env: 1.3, envDecay: 0.2 }, amp: { a: 0.005, d: 0.4, s: 0.75, r: 0.12 }, vib: { depth: 16, rate: 5.2, delay: 0.35 }, drive: 3.5, level: 0.24 }),
  rhythmGuitar: P({ osc: [{ wave: "square", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 1400, hz: true, q: 0.9, env: 1.8, envDecay: 0.08 }, amp: { a: 0.003, d: 0.45, s: 0.15, r: 0.08 }, drive: 1.8, level: 0.26 }),
  rockOrgan: P({ osc: [{ wave: "organ" }], amp: { a: 0.01, d: 0.1, s: 1, r: 0.06 }, vib: { depth: 8, rate: 6.5, delay: 0 }, trem: { depth: 0.15, rate: 6.5 }, level: 0.32 }),
  bassGuitar: P({ osc: [{ wave: "square" }, { wave: "sine", gain: 0.8 }], filter: { freq: 3, q: 1, env: 2, envDecay: 0.15 }, amp: { a: 0.004, d: 0.5, s: 0.6, r: 0.08 }, level: 0.5 }),
  mutedTrumpet: P({ osc: [{ wave: "square", gain: 0.6 }, { wave: "sine", gain: 0.5 }], filter: { freq: 2.6, q: 2.2, env: 2, envDecay: 0.12 }, amp: { a: 0.03, d: 0.5, s: 0.5, r: 0.1 }, vib: { depth: 8, rate: 5.2, delay: 0.35 }, level: 0.34 }),
  vibraphone: P({ osc: [{ wave: "sine" }, { wave: "sine", octave: 2, gain: 0.25 }], amp: { a: 0.002, d: 1.6, s: 0, r: 0.2 }, trem: { depth: 0.3, rate: 5 }, level: 0.5 }),
  jazzPiano: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.25 }], filter: { freq: 6, q: 0.7, env: 1.5, envDecay: 0.3 }, amp: { a: 0.003, d: 1.2, s: 0, r: 0.1 }, level: 0.36 }),
  uprightBass: P({ osc: [{ wave: "sine" }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3, q: 1, env: 1.5, envDecay: 0.1 }, amp: { a: 0.006, d: 0.6, s: 0, r: 0.08 }, level: 0.55 }),
  nylonGuitar: P({ osc: [{ wave: "triangle" }, { wave: "square", gain: 0.15 }], filter: { freq: 3.5, q: 1, env: 2, envDecay: 0.08 }, amp: { a: 0.003, d: 0.65, s: 0, r: 0.1 }, level: 0.42 }),
  rhodes: P({ osc: [{ wave: "sine" }, { wave: "bell", gain: 0.25 }], amp: { a: 0.003, d: 1.4, s: 0, r: 0.15 }, trem: { depth: 0.2, rate: 4.5 }, level: 0.36 }),
  softBass: P({ osc: [{ wave: "sine" }, { wave: "triangle", gain: 0.4 }], amp: { a: 0.01, d: 0.8, s: 0.3, r: 0.1 }, level: 0.55 }),
  // Voices (the Swingle Singers' "dah", "doo", "bah", "dm").
  sopDah: P({ osc: [{ wave: "saw" }], vowel: [800, 1150], amp: { a: 0.04, d: 0.2, s: 0.8, r: 0.1 }, vib: { depth: 12, rate: 5.5, delay: 0.25 }, level: 0.9 }),
  altoDoo: P({ osc: [{ wave: "saw" }], vowel: [350, 900], amp: { a: 0.05, d: 0.2, s: 0.8, r: 0.1 }, vib: { depth: 10, rate: 5.2, delay: 0.3 }, level: 1.5 }),
  tenDah: P({ osc: [{ wave: "saw" }], vowel: [650, 1080], amp: { a: 0.04, d: 0.2, s: 0.8, r: 0.1 }, vib: { depth: 9, rate: 5, delay: 0.3 }, level: 1.3 }),
  bassDm: P({ osc: [{ wave: "saw" }, { wave: "sine", gain: 1 }], vowel: [400, 800], amp: { a: 0.03, d: 0.3, s: 0.6, r: 0.1 }, level: 1 }),
  // Moog.
  // D209: Wendy Carlos's Switched-On Bach (1968): a Moog modular, one note at a time, every line its own
  // patch: a bright sawtooth trumpet with a lip's scoop, a nasal resonant reed, a plucked "boing" of a
  // resonant filter swept shut, a wooden blip, a round bass that snaps; detached (each note let go before
  // the next), the oscillators a few cents apart as the drifting Moog was.
  // D294, ANALOG SYNTH: revived and remade for the players' list: every patch through a 24 dB lowpass
  // (two filters in a row, as the Moog ladder's slope) with its own envelope; the lip scoops and the
  // wood's pitch blip dropped (on every note of a fugue they blurred the pitch), and the detuned unisons
  // (they thicken a line into a chorus). Top down: a reedy brass lead (a sawtooth with a narrow pulse, the
  // filter opening at each attack), a hollow square "clarinet", a plucky voice (a resonant filter snapping shut), a nasal
  // narrow-pulse reed, and a bass whose filter never closes below 1.4 kHz, so its overtones reach a phone's speaker (D291).
  carlosLead: P({ osc: [{ wave: "saw", gain: 0.8 }, { wave: "pulse25", gain: 0.35 }], filter: { freq: 2.6, q: 2.2, env: 3, envDecay: 0.14, poles: 4 }, amp: { a: 0.01, d: 0.3, s: 0.75, r: 0.05 }, vib: { depth: 6, rate: 5.4, delay: 0.4 }, level: 0.336 }),
  carlosReed: P({ osc: [{ wave: "pulse12" }, { wave: "triangle", gain: 0.5 }], filter: { freq: 3.2, q: 4, env: 1.6, envDecay: 0.08, poles: 4 }, amp: { a: 0.015, d: 0.2, s: 0.85, r: 0.05 }, vib: { depth: 4, rate: 4.6, delay: 0.45 }, level: 0.33 }),
  carlosPluck: P({ osc: [{ wave: "pulse25", gain: 0.8 }, { wave: "saw", gain: 0.5 }], filter: { freq: 1.4, q: 5, env: 7, envDecay: 0.07, poles: 4 }, amp: { a: 0.003, d: 0.35, s: 0.4, r: 0.05 }, level: 0.414 }),
  carlosClarinet: P({ osc: [{ wave: "square", gain: 0.8 }, { wave: "triangle", gain: 0.5 }], filter: { freq: 5, q: 1.2, env: 1.4, envDecay: 0.1, poles: 4 }, amp: { a: 0.015, d: 0.3, s: 0.85, r: 0.05 }, level: 0.16 }),
  carlosWood: P({ osc: [{ wave: "triangle" }, { wave: "pulse50", octave: 1, gain: 0.2 }], filter: { freq: 2.6, q: 4, env: 4, envDecay: 0.04 }, amp: { a: 0.003, d: 0.25, s: 0.5, r: 0.04 }, scoop: { cents: 320, time: 0.008 }, level: 0.9 }),
  carlosBass: P({ osc: [{ wave: "saw" }, { wave: "pulse50", gain: 0.6 }, { wave: "square", octave: -1, gain: 0.25 }], filter: { freq: 1400, hz: true, q: 1.5, env: 1.6, envDecay: 0.12, poles: 4 }, amp: { a: 0.004, d: 0.3, s: 0.72, r: 0.05 }, level: 0.364 }),
  minimoog: P({ osc: [{ wave: "saw", gain: 0.7 }, { wave: "saw", detune: 8, gain: 0.4 }, { wave: "sine", octave: -1, gain: 0.5 }], filter: { freq: 2.2, q: 2, env: 2.2, envDecay: 0.25 }, amp: { a: 0.006, d: 0.3, s: 0.8, r: 0.1 }, vib: { depth: 6, rate: 5, delay: 0.4 }, level: 0.28 }),
  squareReed: P({ osc: [{ wave: "square", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 2.8, q: 1.4 }, amp: { a: 0.02, d: 0.4, s: 0.55, r: 0.1 }, vib: { depth: 6, rate: 5.2, delay: 0.3 }, level: 0.32 }),
  brass: P({ osc: [{ wave: "saw" }, { wave: "saw", detune: 5 }], filter: { freq: 1.6, q: 1.5, env: 4, envDecay: 0.45 }, amp: { a: 0.06, d: 0.3, s: 0.85, r: 0.1 }, level: 0.3 }),
  subBass: P({ osc: [{ wave: "triangle" }, { wave: "sine", octave: -1, gain: 0.8 }], amp: { a: 0.01, d: 0.3, s: 0.9, r: 0.08 }, level: 0.5 }),
  bells: P({ osc: [{ wave: "bell" }, { wave: "sine", octave: 1, gain: 0.3 }], amp: { a: 0.002, d: 1.1, s: 0, r: 0.2 }, level: 0.5 }),
  pad: P({ osc: [{ wave: "saw" }, { wave: "saw", detune: 12 }, { wave: "saw", detune: -12 }], filter: { freq: 2.2, q: 1 }, amp: { a: 0.15, d: 0.4, s: 0.85, r: 0.25 }, vib: { depth: 5, rate: 4, delay: 0.5 }, level: 0.22 }),
  pwmLead: P({ osc: [{ wave: "pulse25", gain: 0.7 }, { wave: "sine", gain: 0.5 }], filter: { freq: 3.4, q: 1.4, env: 1.5, envDecay: 0.2 }, amp: { a: 0.01, d: 0.2, s: 0.85, r: 0.1 }, vib: { depth: 8, rate: 5.4, delay: 0.3 }, level: 0.3 }),
  // D209, the consoles (CHIP): each set after one classic soundtrack's chip and its composer's habits.
  /** The NES triangle (2A03, VRC6): no volume control, so it holds full until it stops; the 4-bit stair. */
  triBass: P({ osc: [{ wave: "tri4" }], amp: { a: 0.002, d: 0.05, s: 1, r: 0.02 }, level: 0.5 }),
  // Pokémon Red/Blue (Game Boy DMG, Masuda): two pulses with decaying envelopes, a delayed vibrato on
  // the lead, the wave channel (no envelope: it holds) under them.
  pkLead: P({ osc: [{ wave: "pulse50" }], filter: { freq: 5000, hz: true, q: 0.5 }, amp: { a: 0.002, d: 0.6, s: 0.6, r: 0.03 }, vib: { depth: 14, rate: 6, delay: 0.25 }, level: 0.42 }),
  pkHarm: P({ osc: [{ wave: "pulse25" }], filter: { freq: 4600, hz: true, q: 0.5 }, amp: { a: 0.002, d: 0.45, s: 0.5, r: 0.03 }, level: 0.45 }),
  pkWave: P({ osc: [{ wave: "gbRamp" }], filter: { freq: 3800, hz: true, q: 0.5 }, amp: { a: 0.002, d: 0.05, s: 1, r: 0.02 }, level: 0.45 }),
  pkThin: P({ osc: [{ wave: "pulse12" }], filter: { freq: 4600, hz: true, q: 0.5 }, amp: { a: 0.002, d: 0.35, s: 0.5, r: 0.03 }, level: 0.52 }),
  // Pokémon Gold/Silver (Game Boy Color, Ichinose and Masuda): rounder wave samples, softer pulses, more vibrato.
  gsLead: P({ osc: [{ wave: "pulse25" }], filter: { freq: 3800, hz: true, q: 0.5 }, amp: { a: 0.004, d: 0.6, s: 0.7, r: 0.05 }, vib: { depth: 18, rate: 5.5, delay: 0.2 }, level: 0.36 }),
  gsHarm: P({ osc: [{ wave: "pulse50" }], filter: { freq: 2600, hz: true, q: 0.5 }, amp: { a: 0.004, d: 0.5, s: 0.65, r: 0.05 }, vib: { depth: 10, rate: 5.5, delay: 0.3 }, level: 0.36 }),
  gsWave: P({ osc: [{ wave: "gbRound" }], amp: { a: 0.003, d: 0.05, s: 1, r: 0.03 }, vib: { depth: 8, rate: 5, delay: 0.35 }, level: 0.3 }),
  gsEcho: P({ osc: [{ wave: "pulse12" }], filter: { freq: 3200, hz: true, q: 0.5 }, amp: { a: 0.004, d: 0.4, s: 0.55, r: 0.05 }, level: 0.44 }),
  gsBass: P({ osc: [{ wave: "gbRound" }], amp: { a: 0.003, d: 0.05, s: 1, r: 0.03 }, level: 0.4 }),
  // Super Mario Bros. (NES 2A03, Kondo): bouncy, short-enveloped pulses, hardly any vibrato.
  smbLead: P({ osc: [{ wave: "pulse50" }], filter: { freq: 6000, hz: true, q: 0.5 }, amp: { a: 0.002, d: 0.25, s: 0.4, r: 0.03 }, level: 0.43 }),
  smbHarm: P({ osc: [{ wave: "pulse25" }], filter: { freq: 6000, hz: true, q: 0.5 }, amp: { a: 0.002, d: 0.3, s: 0.45, r: 0.03 }, level: 0.46 }),
  smbThin: P({ osc: [{ wave: "pulse12" }], filter: { freq: 6000, hz: true, q: 0.5 }, amp: { a: 0.002, d: 0.3, s: 0.45, r: 0.03 }, level: 0.53 }),
  // The Legend of Zelda (NES, Kondo): long held, heroic pulses, a slow vibrato.
  zLead: P({ osc: [{ wave: "pulse25" }], filter: { freq: 4500, hz: true, q: 0.5 }, amp: { a: 0.003, d: 0.4, s: 0.82, r: 0.05 }, vib: { depth: 12, rate: 5, delay: 0.3 }, level: 0.41 }),
  zHarm: P({ osc: [{ wave: "pulse50" }], filter: { freq: 3000, hz: true, q: 0.5 }, amp: { a: 0.003, d: 0.4, s: 0.72, r: 0.05 }, level: 0.43 }),
  zThin: P({ osc: [{ wave: "pulse12" }], filter: { freq: 4000, hz: true, q: 0.5 }, amp: { a: 0.003, d: 0.35, s: 0.6, r: 0.05 }, vib: { depth: 8, rate: 5, delay: 0.35 }, level: 0.5 }),
  // Mega Man 2 (NES, Tateishi): thin, driven pulse leads with a quick, wide vibrato; chugging staccato.
  mmLead: P({ osc: [{ wave: "pulse12" }], filter: { freq: 5000, hz: true, q: 0.5 }, amp: { a: 0.002, d: 0.5, s: 0.85, r: 0.03 }, vib: { depth: 20, rate: 6.5, delay: 0.15 }, drive: 1.5, level: 0.15 }),
  mmHarm: P({ osc: [{ wave: "pulse25" }], filter: { freq: 5000, hz: true, q: 0.5 }, amp: { a: 0.002, d: 0.4, s: 0.75, r: 0.03 }, vib: { depth: 12, rate: 6.5, delay: 0.2 }, level: 0.36 }),
  mmChug: P({ osc: [{ wave: "pulse50" }], filter: { freq: 4200, hz: true, q: 0.5 }, amp: { a: 0.002, d: 0.15, s: 0.35, r: 0.02 }, drive: 1, level: 0.5 }),
  // Castlevania III / Akumajou Densetsu (NES + Konami VRC6): the VRC6's sawtooth among the pulses; gothic vibrato.
  cvLead: P({ osc: [{ wave: "pulse25" }], filter: { freq: 4500, hz: true, q: 0.5 }, amp: { a: 0.002, d: 0.4, s: 0.8, r: 0.04 }, vib: { depth: 14, rate: 6, delay: 0.2 }, level: 0.34 }),
  cvSaw: P({ osc: [{ wave: "saw7" }], filter: { freq: 3400, hz: true, q: 0.7 }, amp: { a: 0.002, d: 0.4, s: 0.75, r: 0.04 }, vib: { depth: 8, rate: 6, delay: 0.3 }, level: 0.22 }),
  cvThin: P({ osc: [{ wave: "pulse12" }], filter: { freq: 4500, hz: true, q: 0.5 }, amp: { a: 0.002, d: 0.3, s: 0.55, r: 0.04 }, level: 0.6 }),
  cvBass: P({ osc: [{ wave: "tri4" }, { wave: "saw7", gain: 0.3 }], filter: { freq: 1400, hz: true, q: 0.7 }, amp: { a: 0.002, d: 0.05, s: 1, r: 0.02 }, level: 0.56 }),
  // Super Mario World (SNES SPC700, Kondo): sampled instruments, dulled by the chip's Gaussian
  // interpolation, in its echo: a brassy lead, a marimba, a plucky keyboard, strings, a round bass.
  smwLead: P({ osc: [{ wave: "saw" }], filter: { freq: 2.4, q: 1.2, env: 1.8, envDecay: 0.12 }, amp: { a: 0.01, d: 0.3, s: 0.72, r: 0.06 }, vib: { depth: 10, rate: 5.5, delay: 0.3 }, level: 0.34 }),
  smwMarimba: P({ osc: [{ wave: "sine" }, { wave: "bell", octave: 1, gain: 0.25 }], amp: { a: 0.002, d: 0.45, s: 0, r: 0.08 }, level: 0.45 }),
  smwKeys: P({ osc: [{ wave: "pulse50", gain: 0.5 }, { wave: "triangle" }], filter: { freq: 3, q: 1, env: 2, envDecay: 0.1 }, amp: { a: 0.003, d: 0.45, s: 0.3, r: 0.06 }, level: 0.6 }),
  smwStrings: P({ osc: [{ wave: "saw" }, { wave: "saw", detune: 9, gain: 0.7 }], filter: { freq: 1.9, q: 0.8 }, amp: { a: 0.05, d: 0.3, s: 0.85, r: 0.12 }, level: 0.6 }),
  smwBass: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.3 }], filter: { freq: 900, hz: true, q: 1, env: 1.6, envDecay: 0.08 }, amp: { a: 0.003, d: 0.4, s: 0.55, r: 0.05 }, level: 0.8 }),
  // The Legend of Zelda: A Link to the Past (SNES SPC700): the sampled orchestra: trumpet, strings, harp, horn, basses.
  lttpTrumpet: P({ osc: [{ wave: "saw" }, { wave: "saw", detune: 6, gain: 0.5 }], filter: { freq: 2.2, q: 1.2, env: 2, envDecay: 0.15 }, amp: { a: 0.03, d: 0.3, s: 0.8, r: 0.08 }, vib: { depth: 9, rate: 5.2, delay: 0.3 }, level: 0.28 }),
  lttpStrings: P({ osc: [{ wave: "saw" }, { wave: "saw", detune: -8, gain: 0.7 }], filter: { freq: 2, q: 0.8 }, amp: { a: 0.06, d: 0.3, s: 0.85, r: 0.14 }, vib: { depth: 6, rate: 5, delay: 0.35 }, level: 0.4 }),
  lttpHarp: P({ osc: [{ wave: "triangle" }, { wave: "sine", octave: 1, gain: 0.3 }], amp: { a: 0.002, d: 0.7, s: 0, r: 0.1 }, level: 0.45 }),
  lttpHorn: P({ osc: [{ wave: "square", gain: 0.6 }, { wave: "sine" }], filter: { freq: 1.6, q: 0.8, env: 1.5, envDecay: 0.2 }, amp: { a: 0.05, d: 0.3, s: 0.85, r: 0.1 }, level: 0.38 }),
  lttpBass: P({ osc: [{ wave: "saw", gain: 0.6 }, { wave: "sine" }], filter: { freq: 2, q: 0.8 }, amp: { a: 0.03, d: 0.3, s: 0.85, r: 0.08 }, level: 0.65 }),
  // Sonic the Hedgehog (Mega Drive YM2612 FM, Nakamura): an FM brass lead, glassy FM bells, a funky
  // FM clav, a snapping FM bass; a little drive for the chip's crossover grit.
  mdLead: P({ osc: [{ wave: "fmBrass" }], amp: { a: 0.005, d: 0.4, s: 0.8, r: 0.05 }, vib: { depth: 12, rate: 5.8, delay: 0.25 }, drive: 0.8, level: 0.25 }),
  mdBell: P({ osc: [{ wave: "fmBell" }], amp: { a: 0.002, d: 0.6, s: 0.3, r: 0.08 }, level: 0.44 }),
  mdClav: P({ osc: [{ wave: "fmBass" }], filter: { freq: 5, q: 1.5, env: 1.6, envDecay: 0.06 }, amp: { a: 0.002, d: 0.3, s: 0.35, r: 0.04 }, level: 0.6 }),
  mdBass: P({ osc: [{ wave: "fmBass" }], filter: { freq: 4, q: 1.2, env: 2.5, envDecay: 0.08 }, amp: { a: 0.002, d: 0.35, s: 0.6, r: 0.04 }, scoop: { cents: 90, time: 0.015 }, drive: 0.8, level: 0.55 }),
  // D200: instruments once given to single fugues (withdrawn in D208, kept for future ensembles), made on the bossa's lines (D193): a sine or
  // triangle body under any edge, each its own way of speaking, a slow vibrato in the sustained ones.
  /** A sung "oo" over a soft body: the vocal top of a stile antico consort. */
  choirOo: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.35 }, { wave: "sine", gain: 0.5 }], vowel: [480, 950], amp: { a: 0.09, d: 0.3, s: 0.85, r: 0.16 }, vib: { depth: 9, rate: 5, delay: 0.3 }, level: 0.6 }),
  /** The sackbut: the stile antico's tenor and bass brass, round and dark. */
  sackbut: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.3 }, { wave: "sine", gain: 0.5 }], filter: { freq: 2.2, q: 0.9, env: 1.8, envDecay: 0.25 }, amp: { a: 0.06, d: 0.4, s: 0.82, r: 0.14 }, vib: { depth: 3, rate: 4.6, delay: 0.5 }, level: 0.35 }),
  /** The viola da gamba: a bowed tenor and bass, sustained, darker than the cello (the bass viol's seventh string reaches A1). */
  gamba: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.35 }, { wave: "sine", gain: 0.4 }], filter: { freq: 2.8, q: 0.8, env: 1.4, envDecay: 0.2 }, amp: { a: 0.06, d: 0.5, s: 0.72, r: 0.16 }, vib: { depth: 6, rate: 4.6, delay: 0.4 }, level: 0.37 }),
  /** The violone: the bowed bass, round, slow to speak. */
  violone: P({ osc: [{ wave: "sine", gain: 0.8 }, { wave: "triangle", gain: 0.6 }, { wave: "saw", gain: 0.22 }], filter: { freq: 2.5, q: 0.7, env: 1.3, envDecay: 0.2 }, amp: { a: 0.07, d: 0.5, s: 0.7, r: 0.18 }, vib: { depth: 5, rate: 4.5, delay: 0.45 }, level: 0.42 }),
  /** The traverso: the baroque flute, breathier and softer than the modern one. D1286: its breath as air (above the note, D1178), 40% of it (the owner's C). */
  traverso: P({ osc: [{ wave: "sine" }, { wave: "triangle", gain: 0.25 }, { wave: "sine", octave: 1, gain: 0.08 }], amp: { a: 0.06, d: 0.15, s: 0.88, r: 0.12 }, vib: { depth: 7, rate: 4.6, delay: 0.35 }, breath: 0.072, breathAir: true, level: 0.36 }),
  /** The theorbo: a plucked bass, long-ringing and round. */
  theorbo: P({ osc: [{ wave: "triangle" }, { wave: "sine", gain: 0.8 }, { wave: "saw", gain: 0.12 }], filter: { freq: 3, q: 0.9, env: 1.8, envDecay: 0.1 }, amp: { a: 0.003, d: 1.5, s: 0, r: 0.12 }, level: 0.28 }),
  /** The celesta: a bell-like decay, glassy, without the vibraphone's tremolo. */
  celesta: P({ osc: [{ wave: "sine" }, { wave: "sine", octave: 2, gain: 0.18 }, { wave: "bell", gain: 0.12 }], amp: { a: 0.002, d: 0.9, s: 0, r: 0.15 }, level: 0.4 }),
  /** The marimba: wood, struck, short; repeated notes stay crisp. */
  marimba: P({ osc: [{ wave: "sine" }, { wave: "sine", octave: 2, gain: 0.1 }, { wave: "triangle", gain: 0.2 }], amp: { a: 0.002, d: 0.4, s: 0, r: 0.08 }, level: 0.47 }),
  /** The natural horn: mellow, sustained. */
  horn: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.25 }, { wave: "sine", gain: 0.4 }], filter: { freq: 2.2, q: 0.8, env: 2, envDecay: 0.3 }, amp: { a: 0.07, d: 0.4, s: 0.85, r: 0.14 }, vib: { depth: 5, rate: 4.8, delay: 0.4 }, level: 0.33 }),
  /** The clarino: the baroque trumpet's high register, bright over a sine body. */
  clarino: P({ osc: [{ wave: "triangle", gain: 0.8 }, { wave: "saw", gain: 0.35 }, { wave: "sine", gain: 0.4 }], filter: { freq: 3.2, q: 1, env: 2.4, envDecay: 0.2 }, amp: { a: 0.03, d: 0.3, s: 0.8, r: 0.1 }, vib: { depth: 6, rate: 5, delay: 0.4 }, level: 0.34 }),
  /** The harp: plucked, ringing longer and rounder than the lute. */
  harp: P({ osc: [{ wave: "triangle" }, { wave: "sine", octave: 1, gain: 0.15 }], filter: { freq: 5, q: 0.8, env: 1.5, envDecay: 0.1 }, amp: { a: 0.003, d: 1.1, s: 0, r: 0.12 }, level: 0.48 }),
  /** The lute-harpsichord (Lautenwerk, gut-strung; Bach owned two): a soft, quick pluck. */
  lautenwerk: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.2 }, { wave: "pulse25", octave: 1, gain: 0.08 }], filter: { freq: 4, q: 0.9, env: 1.8, envDecay: 0.1 }, amp: { a: 0.003, d: 0.8, s: 0, r: 0.1 }, level: 0.44 }),
  /** An organ's flute stop (a Gedackt): soft, a little chiff. */
  organFlute: P({ osc: [{ wave: "sine" }, { wave: "sine", octave: 1, gain: 0.3 }, { wave: "triangle", gain: 0.25 }], amp: { a: 0.03, d: 0.1, s: 1, r: 0.06 }, breath: 0.012, breathAir: true, level: 0.3 }),
  /** An organ's reed stop (a soft Trompete): a cantus firmus colour. */
  organReed: P({ osc: [{ wave: "reed", gain: 0.7 }, { wave: "sine", gain: 0.5 }], filter: { freq: 3, q: 0.8 }, amp: { a: 0.02, d: 0.1, s: 1, r: 0.06 }, level: 0.43 }),
  /** The organ's pedal: a 16' bourdon under an 8'. */
  pedalBourdon: P({ osc: [{ wave: "sine" }, { wave: "sine", octave: -1, gain: 0.45 }, { wave: "organ", gain: 0.25 }], amp: { a: 0.03, d: 0.1, s: 1, r: 0.08 }, level: 0.4 }),
  // D266: the ensembles' recorded instruments (sampled.ts SAMPLED: looped, held while the thumb holds);
  // the synthesized sound stands in until a recording has loaded.
  // D292, ROUND CHIP: the classic chip's family made softer and rounder: the same pulses and triangle,
  // each through a gentle lowpass (a few harmonics, not dozens), a softer attack, a slow vibrato on the
  // top; each voice keeps its own wave (a square, a Game Boy wave sample, a 25% and a 12% pulse) so the
  // lines stay apart. The bass a triangle with a filtered square in it: the triangle the body on a
  // computer, the square's overtones (up to about 1.6 kHz) its pitch on a phone's speaker (D291).
  rcLead: P({ osc: [{ wave: "pulse50" }], filter: { freq: 5, q: 0.5, env: 1.4, envDecay: 0.08 }, amp: { a: 0.008, d: 0.5, s: 0.75, r: 0.05 }, vib: { depth: 9, rate: 5.4, delay: 0.3 }, level: 0.46 }),
  rcHarm: P({ osc: [{ wave: "gbRamp" }], filter: { freq: 5, q: 0.5, env: 1.3, envDecay: 0.08 }, amp: { a: 0.008, d: 0.5, s: 0.8, r: 0.05 }, vib: { depth: 6, rate: 5, delay: 0.4 }, level: 0.34 }),
  rcMid: P({ osc: [{ wave: "pulse25" }], filter: { freq: 4, q: 0.5, env: 1.4, envDecay: 0.08 }, amp: { a: 0.007, d: 0.5, s: 0.72, r: 0.05 }, level: 0.48 }),
  rcTenor: P({ osc: [{ wave: "pulse12" }], filter: { freq: 3.5, q: 0.5, env: 1.3, envDecay: 0.08 }, amp: { a: 0.007, d: 0.5, s: 0.72, r: 0.05 }, level: 0.6 }),
  rcBass: P({ osc: [{ wave: "triangle", gain: 0.4 }, { wave: "pulse50", gain: 0.8 }], filter: { freq: 1600, hz: true, q: 0.5 }, amp: { a: 0.005, d: 0.3, s: 0.9, r: 0.04 }, level: 0.42 }),
  // D292, PIANO (FM): a struck string from FM waves (fmPiano above): a quick hammer, a decay longer in
  // the bass, the tone darkening as it dies (the filter closing), a sine 3 cents off for the beating of
  // a piano's unison strings, a touch of the FM bell's high partials for the hammer's ring.
  pianoFm: P({ osc: [{ wave: "fmPiano" }, { wave: "sine", detune: 3, gain: 0.35 }, { wave: "fmBell", octave: 1, gain: 0.06 }], filter: { freq: 5, q: 0.6, env: 2.6, envDecay: 0.25 }, amp: { a: 0.002, d: 1.3, s: 0, r: 0.12 }, level: 0.3 }),
  pianoFmBass: P({ osc: [{ wave: "fmPianoBass" }, { wave: "sine", detune: 3, gain: 0.3 }], filter: { freq: 7, q: 0.6, env: 2, envDecay: 0.3 }, amp: { a: 0.002, d: 1.5, s: 0, r: 0.12 }, level: 0.36 }),
  // D292, PIANO (SAMPLED): the Salamander Grand (sampled.ts); the FM piano stands in for a note until its recording has loaded.
  // D358: one piano (SOUND-PRINCIPLES.md): every voice on it (pianoBassSampled and pianoInnerSampled no longer
  // played: the balance is the player's touch, practice.ts pianoLevels), placed by its key (PIANO_ONE).
  pianoSampled: P({ osc: [{ wave: "fmPiano" }, { wave: "sine", detune: 3, gain: 0.35 }], filter: { freq: 5, q: 0.6, env: 2.6, envDecay: 0.25 }, amp: { a: 0.002, d: 1.3, s: 0, r: 0.12 }, send: SALON_SEND, level: 0.3, sample: "piano", one: PIANO_ONE, phoneLift: PIANO_PHONE_LIFT }),
  pianoBassSampled: P({ osc: [{ wave: "fmPianoBass" }, { wave: "sine", detune: 3, gain: 0.3 }], filter: { freq: 7, q: 0.6, env: 2, envDecay: 0.3 }, amp: { a: 0.002, d: 1.5, s: 0, r: 0.12 }, send: SALON_SEND * 0.75, level: 0.36, sample: "piano" }),
  // D294: the inner voices a shade lighter (-1 dB) than the top and the bass, so each line is heard as a line.
  pianoInnerSampled: P({ osc: [{ wave: "fmPiano" }, { wave: "sine", detune: 3, gain: 0.35 }], filter: { freq: 5, q: 0.6, env: 2.6, envDecay: 0.25 }, amp: { a: 0.002, d: 1.3, s: 0, r: 0.12 }, send: SALON_SEND, level: 0.267, sample: "piano" }),
  // D294, GAME BOY (the DMG's sound, after how Pokémon Red/Blue and Link's Awakening voice their lines):
  // the two pulse channels and the wave channel, unfiltered as the hardware is (bright and forward),
  // each pulse with the hardware's stepped volume envelope (abrupt 1/15 steps every `period`/64 s) down
  // to a floor where a long note holds (a fugue's long notes cannot fade out as a tune's may); the lead's
  // vibrato comes in late, as those soundtracks' do. A fugue has more lines than the DMG's three tonal
  // channels: the fourth and fifth reuse its kinds (a third pulse width, the wave channel's second
  // sample), each still its own colour. Top down: 25% pulse lead (channel 1), 50% pulse (channel 2),
  // the wave channel's hollow sample (a middle voice: three or five voices), a 12.5% pulse (the
  // tenor of four), the wave channel's sawtooth bass (no envelope: it holds).
  gbLead: P({ osc: [{ wave: "pulse25" }], steps: { from: 15, to: 9, period: 3 }, amp: { a: 0.002, d: 0.3, s: 0.6, r: 0.012 }, vib: { depth: 12, rate: 6, delay: 0.32 }, level: 0.63 }),
  gbHarm: P({ osc: [{ wave: "pulse50" }], steps: { from: 14, to: 8, period: 2 }, amp: { a: 0.002, d: 0.3, s: 8 / 14, r: 0.012 }, level: 0.57 }),
  gbThin: P({ osc: [{ wave: "pulse12" }], steps: { from: 14, to: 8, period: 2 }, amp: { a: 0.002, d: 0.3, s: 8 / 14, r: 0.012 }, level: 0.75 }),
  gbWave: P({ osc: [{ wave: "gbHollow" }], amp: { a: 0.002, d: 0.05, s: 1, r: 0.012 }, level: 0.14 }),
  gbBass: P({ osc: [{ wave: "gbSaw" }], amp: { a: 0.002, d: 0.05, s: 1, r: 0.012 }, level: 0.35 }),
  // D297, three period presets (the research report "Polyphony on Game Hardware", §6.1-6.3): each voice
  // its own instrument and its own way of speaking, the outer voices the most unlike (R1); vibrato only
  // on sustained voices, late, at rates at least 0.6 Hz apart, never on the bass (R4); the effect sent
  // from some voices only (R5); every voice high-passed at 120 Hz (R2); pans within ±0.35 (R7, Preset.by).
  // The `osc`/`filter`/`amp` of a recorded patch are its synthesized stand-in until its recording has
  // loaded (D190), the stand-ins of D177's oboe, clarinet, bassoon, violin and harpsichord.
  //
  // SUPER 16-BIT (the SNES's S-DSP: short samples band-limited and softened by its Gaussian
  // interpolation, 4-bit BRR, exponential envelopes, the echo with a filter in its loop, enabled per
  // voice): oboe on top, harpsichord (dry: its plucks carry the beat), clarinet, violin (five voices),
  // bassoon; the recordings made over as the console held them (sampled.ts PERIOD: rate reduced, a
  // 2-pole lowpass at about 0.36 of that rate, 11 bits, mono, a loop). Echo sends (Preset.fx "spc")
  // from the sustained voices only.
  // D302, remade lusher (the owner rated it 4: "boring, dull, flat"): the SNES ensembles' sound: a solo
  // violin with the samples' vibrato on top, a flute (second of five), the harpsichord (in the echo now),
  // the viola section's strings, the bassoon; the recordings at 22
  // kHz (lowpass 6-7 kHz, the Gaussian's softening; they were muffled at 16 kHz, 4.3-6 kHz), their
  // sustain falling more slowly (4 s); the echo longer and in stereo (chip.ts SPC_ECHO), sent most from
  // the strings and the flute.
  // D358: the bowed strings change bow on a joined note (Patch.bow: STRING_BOW), as a string player does.
  s16Violin: P({ osc: [{ wave: "saw", gain: 0.7 }, { wave: "sine", gain: 0.6 }], filter: { freq: 4.5, q: 0.7, env: 1.4, envDecay: 0.2 }, amp: { a: 0.02, d: 0.3, s: 0.82, r: 0.1 }, rec: { a: 0.02, d: 0.3, s: 0.82, fade: 4, r: 0.1 }, vib: { depth: 16, rate: 6.0, delay: 0.26 }, send: 0.22, level: 0.56, sample: "violin16", bow: STRING_BOW }),
  s16Flute: P({ osc: [{ wave: "sine" }, { wave: "triangle", octave: 1, gain: 0.15 }], amp: { a: 0.02, d: 0.2, s: 0.85, r: 0.1 }, rec: { a: 0.02, d: 0.2, s: 0.85, fade: 4, r: 0.1 }, vib: { depth: 12, rate: 5.2, delay: 0.3 }, send: 0.26, level: 0.56, sample: "flute16" }),
  s16Harpsi: P({ osc: [{ wave: "saw" }, { wave: "pulse25", octave: 1, gain: 0.35 }], filter: { freq: 10, q: 1, env: 2, envDecay: 0.15 }, amp: { a: 0.002, d: 0.9, s: 0, r: 0.06 }, rec: { a: 0.001, d: 0, s: 1, r: 0.06 }, send: 0.12, hp: 120, level: 0.75, sample: "harpsi16" }),
  s16Strings: P({ osc: [{ wave: "saw", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3.2, q: 0.8, env: 1.6, envDecay: 0.15 }, amp: { a: 0.05, d: 0.3, s: 0.85, r: 0.12 }, rec: { a: 0.05, d: 0.3, s: 0.85, fade: 4, r: 0.12 }, vib: { depth: 10, rate: 4.6, delay: 0.34 }, send: 0.3, level: 0.6, sample: "strings16", bow: STRING_BOW }),
  /**
   * D358: the concertos' continuo a cello (the band a string band, not three violas and a bassoon:
   * SOUND-PRINCIPLES.md), the strings' envelope, send and bow; its bow's bite and upper partials carry
   * the bass on a phone (cello16: the Freesound cello as the console held it).
   */
  s16Cello: P({ osc: [{ wave: "saw", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3, q: 0.8, env: 1.6, envDecay: 0.15 }, amp: { a: 0.05, d: 0.3, s: 0.85, r: 0.12 }, rec: { a: 0.05, d: 0.3, s: 0.85, fade: 4, r: 0.12 }, send: 0.3, level: 0.6, sample: "cello16", bow: STRING_BOW, phoneLift: CONSOLE_CELLO_PHONE_LIFT }),
  s16Bassoon: P({ osc: [{ wave: "reed" }, { wave: "sine", gain: 0.6 }], filter: { freq: 2.4, q: 1, env: 1.3, envDecay: 0.1 }, amp: { a: 0.012, d: 0.25, s: 0.78, r: 0.08 }, rec: { a: 0.012, d: 0.25, s: 0.78, fade: 4, r: 0.08 }, send: 0.12, hp: 120, level: 0.64, sample: "bassoon16" }),
  // MEGA FM (the Mega Drive's YM2612: every channel its own two-operator instrument, the modulation
  // index decaying on every note, no reverb; a 9-bit grain and a 7 kHz lowpass at the output).
  // D302, remade (the owner rated it 3: "boring, dull, flat"): the chip's punch: the modulator fed back
  // on itself (`fm.fb`: operator 1's feedback, the bright, saw-like edge of its leads and basses), a few
  // cents off its ratio (`fm.detune`, DT1: the timbre beating slowly), fast bright attacks with the index
  // falling, a second modulator's own fall for an e-piano's tine and a slap's click; the grain kept, the
  // lowpass opened to 10 kHz, a short dark stereo echo (Preset.fx "echo"). Top down: a fed-back lead, a
  // brass with its index rising first (second of five), a crisp e-piano (1:1 with a 1:14 tine), a clav
  // (1:3, fed back, short), the slap bass (1:1 fed back, a 1:3 click, a 30-cent snap from above).
  // D890: MEGA FM withdrawn; its fed-back lead kept as a donor, a patch no offered sound seats (the soprano of its five; its brass, e-piano, clav and slap bass gone with it).
  fmLead: P({ osc: [{ wave: "sine" }], fm: { ratio: 1, index: 3.2, to: 1.7, time: 0.15, fb: 0.9, detune: 4 }, bits: 9, filter: { freq: 10000, hz: true, q: 0.5 }, drive: 0.4, amp: { a: 0.004, d: 0.25, s: 0.78, r: 0.06 }, vib: { depth: 14, rate: 6.4, delay: 0.26 }, send: 0.1, level: 0.23 }),
  // SID 64 (the Commodore 64's SID, after how Hubbard, Galway and Daglish made three channels into
  // three characters: a waveform and a motion of its own per voice): a pulse lead whose width sweeps
  // slowly (0.25-0.45 at 0.7 Hz) with a late vibrato (the only one), a sawtooth, a triangle with a thin
  // pulse an octave up in it (the tenor of four), a narrow pulse sweeping faster (0.12-0.22 at 1.3 Hz:
  // the second of five), a 0.35 pulse bass through a resonant lowpass that opens at each note and never
  // closes below 1.4 kHz (phones, D291); snappy attacks (2-4 ms); no arpeggios, no fast pseudo-polyphony.
  sidLead: P({ osc: [{ wave: "saw" }], pwm: { width: 0.35, depth: 0.1, rate: 0.7 }, filter: { freq: 5000, hz: true, q: 0.7 }, amp: { a: 0.003, d: 0.25, s: 0.7, r: 0.05 }, vib: { depth: 12, rate: 5.6, delay: 0.35 }, level: 0.45 }),
  sidThin: P({ osc: [{ wave: "saw" }], pwm: { width: 0.17, depth: 0.05, rate: 1.3 }, filter: { freq: 4500, hz: true, q: 0.7 }, amp: { a: 0.003, d: 0.2, s: 0.6, r: 0.04 }, level: 0.6 }),
  sidSaw: P({ osc: [{ wave: "saw" }], filter: { freq: 4000, hz: true, q: 0.7 }, amp: { a: 0.002, d: 0.3, s: 0.55, r: 0.04 }, level: 0.5 }),
  sidTri: P({ osc: [{ wave: "triangle", gain: 0.6 }, { wave: "fmBell", gain: 0.6 }], amp: { a: 0.004, d: 0.3, s: 0.75, r: 0.05 }, level: 0.29 }),
  sidBass: P({ osc: [{ wave: "saw" }], pwm: { width: 0.35, depth: 0, rate: 0 }, filter: { freq: 1400, hz: true, q: 3, env: 2.5, envDecay: 0.12 }, hp: 120, amp: { a: 0.002, d: 0.3, s: 0.7, r: 0.04 }, level: 0.45 }),
  // D1125: SID 64's family timbres for the big choruses' listening page (10+ lines, seated by family in tools/touch/octaves/family-seats.ts;
  // no other piece uses them): the chip's own waves, a simple tone for each family, so that thirteen to twenty lines stay clear.
  sidVoice: P({ osc: [{ wave: "triangle", gain: 0.7 }, { wave: "triangle", octave: 1, gain: 0.45 }], amp: { a: 0.04, d: 0.3, s: 0.85, r: 0.09 }, vib: { depth: 8, rate: 5.4, delay: 0.4 }, level: 0.52 }),
  sidString: P({ osc: [{ wave: "saw" }], pwm: { width: 0.3, depth: 0.08, rate: 0.9 }, filter: { freq: 4200, hz: true, q: 0.7 }, amp: { a: 0.02, d: 0.3, s: 0.8, r: 0.06 }, vib: { depth: 8, rate: 5.2, delay: 0.4 }, level: 0.414 }),
  sidWind: P({ osc: [{ wave: "square" }], filter: { freq: 1900, hz: true, q: 0.6 }, amp: { a: 0.025, d: 0.2, s: 0.85, r: 0.06 }, vib: { depth: 7, rate: 5, delay: 0.4 }, level: 0.162 }),
  sidBrass: P({ osc: [{ wave: "saw" }], pwm: { width: 0.2, depth: 0.04, rate: 1.6 }, filter: { freq: 3.2, q: 1.2, env: 2.2, envDecay: 0.08 }, amp: { a: 0.006, d: 0.2, s: 0.85, r: 0.04 }, scoop: { cents: 30, time: 0.03 }, level: 0.4 }),
  sidTimp: P({ osc: [{ wave: "triangle" }, { wave: "saw", octave: 1, gain: 0.3 }], filter: { freq: 14, q: 0.7, env: 3, envDecay: 0.06 }, amp: { a: 0.002, d: 0.5, s: 0, r: 0.06 }, scoop: { cents: 300, time: 0.04 }, level: 0.57 }),
  sidFloor: P({ osc: [{ wave: "saw" }], pwm: { width: 0.4, depth: 0.08, rate: 0.6 }, filter: { freq: 2000, hz: true, q: 1.2, env: 1.5, envDecay: 0.1 }, hp: 80, amp: { a: 0.004, d: 0.3, s: 0.8, r: 0.04 }, level: 0.59 }),
  // PIPE ORGAN (D302: CHAMBER ORGAN remade; the owner: "real bad too, flat and dull. Why would anyone
  // choose it?!"): an organ registered as an organist registers a trio or a fugue's lines apart, each
  // voice its own registration, in a church. The plenum (Principal 8', Octave 4', Superoctave 2' and a
  // mixture) and the pedal (its reeds and principals at 16' and 8') are the VCSL recordings of a real
  // organ (sampled.ts manualOrg, pedalOrg; mono, 22 kHz, the recordings' own loops); between them two
  // synthesized registrations the recordings do not have: the flutes (Gedackt 8', Rohrflöte 4' a
  // little sharp against it, Nasard 2 2/3' a little flat, Blockflöte 2', a soft Terz 1 3/5': the
  // Sesquialtera's colour, whose upper ranks a phone's speaker hears; their beating, a soft wind
  // noise, a strong chiff; the alto of four, where they carry) and a reed (Trompete 8' with a
  // Principal 4', its brassy speech: the tenor of four; Krummhorn 8' with the Gedackt where there
  // are five voices). Each voice's pipes a cent or so off the others' (`drift`:
  // the beating of ranks not quite in tune). The room a large church (Preset.fx "cathedral": 45 ms
  // pre-delay, RT60 about 2.8 s, the highs damped), sent most from the flutes, least from the pedal.
  // D304 (the owner: "Organ's bass sounds cool but other voices sound muddled and weird … Where's the
  // beautiful trumpet? The sweet flute? They need all be audible and balanced"): registered as a trio
  // over the pedal, each line one clear colour. The top a sweet flute (Flöte 8': nearly a sine, a soft
  // octave and twelfth a cent or so apart, a gentle chiff: the Gedackt's hollow twelfth and the
  // Sesquialtera's Nasard and Terz were the "weird"); the alto a Principal 8' with a quiet Octave 4'
  // (the recorded plenum, Principal to a mixture under a 2.8 s church, was the mud: withdrawn); the
  // tenor the Trompete, a solo reed (every harmonic, the 2nd to 5th strongest, bright to 5 kHz, a quick
  // brassy blip, no Principal under it); the Krummhorn the second of five; the recorded pedal kept. The
  // church smaller (RT60 2.2 s) and sent less (0.1-0.14, was 0.14-0.28): the lines apart.
  // D349 (the owner: "sounding too much like four different instruments instead of a single organ with
  // different stops being used by a professional organist in a performance"): one organ. D304's trio of
  // colours (a flute, a Krummhorn, a Principal, a Trompete over a recorded reed pedal, each voice its own
  // envelope, send, pan and drifting tuning) withdrawn: every manual voice plays the same rank on the
  // same manual (the default Principal 8' with its Octave 4' and a soft 2'), the pedal a related division (Subbass 16',
  // Octavbass 8', Choralbass 4'); the colour changes only by registration (registration.ts: the
  // organist's choices, for the whole organ under TUTTI or the player's voice alone on a second manual)
  // and by compass. One envelope, one chiff (Keeler: a principal speaks slower than a flute, its 2nd
  // partial strong in the attack; a flute quicker, its chiff plainer), one release (60 ms), one send into
  // one church; every manual patch at one `level` (loudness matched by the ranks' gains, measured), so
  // a registration change or the echo manual moves nothing else. `pipe`: the note placed by its key in
  // the case (C and C♯ sides), each key's pipe a fraction of a cent from true, a joined note's pipe
  // speaking anew.
  orgPrincipal: P({ osc: [{ wave: "stopPrincipal", gain: 0.85 }, { wave: "stopPrincipal", octave: 1, detune: 0.7, gain: 0.34 }, { wave: "stopPrincipal", octave: 2, detune: -0.5, gain: 0.13 }], chiff: { level: 0.18, time: 0.035, at: 2 }, breath: 0.005, amp: { a: 0.028, d: 0.05, s: 1, r: 0.06 }, send: ORGAN_SEND, level: 0.3, pipe: { case: 0.12, cents: 0.6 } }),
  /** D349: FLUTES: Gedackt 8' and Rohrflöte 4' (the octave a little sharp: a slow beat), a plainer, quicker chiff. */
  orgFlute: P({ osc: [{ wave: "stopGedackt", gain: 0.73 }, { wave: "sine", octave: 1, detune: 0.9, gain: 0.22 }], chiff: { level: 0.28, time: 0.028, at: 3 }, breath: 0.008, amp: { a: 0.02, d: 0.05, s: 1, r: 0.06 }, send: ORGAN_SEND, level: 0.3, pipe: { case: 0.12, cents: 0.6 } }),
  /**
   * D349: the Trompete 8' (a reed: a solo, a cantus firmus; with the foundation drawn, in the chorus): quick brassy speech.
   * D357 (the owner: "there's a je ne sais quoi to the organ trumpet sound which i love… like cotton candy to
   * my ears"): a reed's speech and body (Patch.reed): it speaks 14 cents flat, settling in about 20 ms, its
   * tongue rattling on the shallot for the first 35 ms (the level beaten at 38 Hz), bright at once (the
   * lowpass opened 2.2-fold, closing over 40 ms: the brassy bloom); its resonator's formant at 1.4 kHz
   * (+4 dB); fuller in the bass, thinner in the treble (a low shelf at twice the note, +2.5 dB at C2 to
   * -4 at C6); the second rank (+1.2 cents) beats slowly with it; no vibrato. Its level kept (loudness
   * matched with the other registrations, measured).
   */
  orgTrompete: P({ osc: [{ wave: "stopTrompete", gain: 0.84 }, { wave: "stopTrompete", detune: 1.2, gain: 0.21 }], filter: { freq: 5000, hz: true, q: 0.9, env: 2.2, envDecay: 0.04 }, chiff: { level: 0.12, time: 0.014, at: 11 }, amp: { a: 0.01, d: 0.05, s: 1, r: 0.06 }, send: ORGAN_SEND, hp: 110, level: 0.3, pipe: { case: 0.12, cents: 0.6 }, reed: { bloom: { cents: 14, time: 0.007 }, rattle: { depth: 0.35, rate: 38, time: 0.035 }, formant: 1400, q: 1.1, db: 4, compass: { low: 2.5, high: -4 } } }),
  /**
   * D349: the PLENUM (Principal 8', Octave 4', Superoctave 2', Mixture): the VCSL organ's own recorded
   * plenum (sampled.ts organPleno), the same organ as the plenum's pedal; its stand-in until loaded the
   * principal chorus with a mixture's ranks.
   */
  orgPleno: P({ osc: [{ wave: "stopPrincipal" }, { wave: "sine", octave: 1, gain: 0.25 }, { wave: "sine", octave: 2, detune: 0.8, gain: 0.16 }, { wave: "sine", octave: 2 + Math.log2(1.5), detune: -0.7, gain: 0.1 }], chiff: { level: 0.18, time: 0.035, at: 2 }, amp: { a: 0.028, d: 0.05, s: 1, r: 0.06 }, send: ORGAN_SEND, level: 0.27, sample: "organPleno", pipe: { case: 0.12, cents: 0 } }),
  /**
   * D349, the pedal: Subbass 16' (stopped), Octavbass 8' and Choralbass 4' (principals: the manual's
   * family an octave down), slower to speak; on a phone a 2' besides (its speaker hears the upper ranks,
   * D291). orgPedal8: the 16' pushed in (the player's 16′ button); orgPedalSoft under the flutes
   * (Subbass 16', Gedackt 8', Flöte 4'); orgPedalPleno the plenum's: the VCSL organ's recorded pedal
   * (its reeds and principals at 16' and 8': "the bass sounds cool", D304).
   */
  orgPedal: P({ osc: [{ wave: "stopGedackt", octave: -1, gain: 0.4 }, { wave: "stopPrincipal", gain: 0.75 }, { wave: "stopPrincipal", octave: 1, gain: 0.35 }], chiff: { level: 0.12, time: 0.045, at: 2 }, breath: 0.004, amp: { a: 0.04, d: 0.05, s: 1, r: 0.08 }, send: ORGAN_SEND, hp: 28, level: 0.27, pipe: { case: 0.1, cents: 0.4, phoneOsc: [{ wave: "stopPrincipal", octave: 1, gain: 0.15 }, { wave: "stopPrincipal", octave: 2, gain: 0.35 }] } }),
  orgPedal8: P({ osc: [{ wave: "stopPrincipal", gain: 0.85 }, { wave: "stopPrincipal", octave: 1, gain: 0.28 }], chiff: { level: 0.12, time: 0.045, at: 2 }, breath: 0.004, amp: { a: 0.04, d: 0.05, s: 1, r: 0.08 }, send: ORGAN_SEND, hp: 28, level: 0.27, pipe: { case: 0.1, cents: 0.4, phoneOsc: [{ wave: "stopPrincipal", octave: 1, gain: 0.15 }, { wave: "stopPrincipal", octave: 2, gain: 0.35 }] } }),
  orgPedalSoft: P({ osc: [{ wave: "stopGedackt", octave: -1, gain: 0.8 }, { wave: "stopGedackt", gain: 0.55 }, { wave: "sine", octave: 1, gain: 0.16 }], chiff: { level: 0.14, time: 0.04, at: 3 }, breath: 0.004, amp: { a: 0.035, d: 0.05, s: 1, r: 0.08 }, send: ORGAN_SEND, hp: 28, level: 0.27, pipe: { case: 0.1, cents: 0.4, phoneOsc: [{ wave: "sine", octave: 1, gain: 0.15 }, { wave: "stopGedackt", octave: 2, gain: 0.4 }] } }),
  /**
   * D1134, THE SCHÜBLER CHORALES' REGISTRATION (B on the listening page public/dev/schuebler-organ/, chosen D1142):
   * orgSubbass, the pedal for a line whose notes are already an octave down ("Pedal 16 Fuß": the import moves them, Spec.octaves): Subbass 16'
   * (stopped, at the note) and Octavbass 8' (a principal, the octave above: the bass a phone hears), on a phone the upper ranks as orgPedalSoft's
   * (the same pitches). Not one of PIPE ORGAN's registered patches (registration.ts): the 16′ button never doubles it down to 32'.
   */
  orgSubbass: P({ osc: [{ wave: "stopGedackt", gain: 0.8 }, { wave: "stopPrincipal", octave: 1, gain: 0.42 }, { wave: "sine", octave: 2, gain: 0.1 }], chiff: { level: 0.13, time: 0.04, at: 3 }, breath: 0.004, amp: { a: 0.035, d: 0.05, s: 1, r: 0.08 }, send: ORGAN_SEND, hp: 24, level: 0.27, pipe: { case: 0.1, cents: 0.4, phoneOsc: [{ wave: "sine", octave: 2, gain: 0.15 }, { wave: "stopGedackt", octave: 3, gain: 0.4 }] } }),
  /**
   * D1134: the Cornet (a solo mixture for a cantus firmus, the Sesquialtera's family: Gedackt 8', Flöte 4', Nasard 2 2/3', Blockflöte 2', Terz 1 3/5',
   * the upper ranks a few cents off, a flute's chiff): the hymn's alternative colour on the listening page.
   */
  /**
   * D357: the plenum's pedal has its 16' (a Subbass, synthesized: `under`, the octave below the key, as
   * one note with the recording). D349 took the recordings for 16' and 8'; measured, they sound at 8'
   * (C3: the octave below 59 dB under the fundamental), so the bass of the plenum had no 16' at all and
   * in the tenor's register (I/2's subject from C4, the manual's recordings above B3) none under it.
   */
  /**
   * D1173: a Posaune 16′ for the organ fugues' pedal (the owner's pick on the listening page, D1156): the Trompete's reed (stopTrompete) an
   * octave down, its high-pass opened to the 16′'s compass (24 Hz), its compass shelf level; under the plenum's own pedal (orgPedalPleno).
   */
  orgPosaune16: P({ osc: [{ wave: "stopTrompete", gain: 0.84 }, { wave: "stopTrompete", detune: 1.2, gain: 0.21 }], filter: { freq: 5000, hz: true, q: 0.9, env: 2.2, envDecay: 0.04 }, chiff: { level: 0.12, time: 0.014, at: 11 }, amp: { a: 0.01, d: 0.05, s: 1, r: 0.06 }, send: ORGAN_SEND, hp: 24, level: 0.3, pipe: { case: 0.12, cents: 0.6 }, reed: { bloom: { cents: 14, time: 0.007 }, rattle: { depth: 0.35, rate: 38, time: 0.035 }, formant: 1400, q: 1.1, db: 4, compass: { low: 0, high: -4 } } }),
  orgPedalPleno: P({ osc: [{ wave: "stopPosaune" }], amp: { a: 0.03, d: 0.05, s: 1, r: 0.08 }, send: ORGAN_SEND, level: 0.245, sample: "organPedal", pipe: { case: 0.1, cents: 0 }, under: P({ osc: [{ wave: "stopGedackt", gain: 1 }, { wave: "sine", octave: 1, gain: 0.12 }], chiff: { level: 0.1, time: 0.045, at: 2 }, amp: { a: 0.045, d: 0.05, s: 1, r: 0.08 }, send: ORGAN_SEND, hp: 24, level: 0.16, pipe: { case: 0.1, cents: 0.4 } }) }),
  // SWITCHED-ON (D297: ANALOG SYNTH remade; the owner: "lackluster compared to Carlos' memorable
  // sounds"), after Switched-On Bach's timbres: a modular's sawtooths and squares through the 24 dB
  // ladder with a strong, quick filter envelope (the bright "spit" at each attack and the resonant
  // "wah" as it closes), one patch per line (Carlos's rule), each a little out of tune with the others
  // and wandering slowly (`drift`, as the 1968 oscillators did; per voice, so no two move together).
  // Top down: a bright resonant brass-reed lead (sawtooth and square), a woody, hollow square (detached,
  // its filter blipping shut), the harpsichord-like resonant pluck (the filter snapping shut, the
  // amplitude dying), a nasal narrow-pulse reed with a slow vibrato, the snapping bass (its filter never
  // under 1.4 kHz, D291). Portamento left out (on every note of a fugue it blurs the pitch, D294).
  // D304 (the owner: "way too muddled instead of crunchy and bright and bleepy bloopy like Carlos sound
  // is … This needs be one of the best analog presets"): remade nearly dry (the room 0.05, was 0.24),
  // every filter open well above the note (it closed to 1.3-3.4 times the note: muffled), each attack a
  // quick bright blip of the ladder, a little drive into it (the Moog's crunch). Top down: a bright
  // sawtooth lead through a moderately resonant ladder (4.5 times the note, a 3.5-fold blip over 60 ms);
  // a hollow square (second of five: woody, its blip short); a nasal narrow pulse (12%: the reedy
  // Carlos "oboe", the filter wide open); the "bloop": a square and a sawtooth through a ladder near
  // self-oscillation (Q 9), its envelope sweeping six-fold down in 70 ms (the tenor of four); the punchy
  // bass, a sawtooth over a square an octave down, the filter snapping shut to 1.6 kHz (D291), driven.
  // D305 (the owner: "Change bass to a more plucky sound, well-rounded but more layered. Try out adding
  // some kind of LFO … to make it more exciting"; "a little bit less pronounced"): movement, each line
  // its own and slow: the lead's ladder swept by a slow LFO (0.45 Hz, a third of an octave either way,
  // with the clock: on from note to note); the alto's narrow pulse now a real pulse-width modulation
  // (a sawtooth less itself delayed, the width 12% swinging 5-19% at 0.35 Hz with the clock: the
  // classic analog shimmer); the bloop a second sawtooth 7 cents up (a slow chorus beat) and wandering
  // a little across the stereo (±0.1 at 0.23 Hz). The bass plucked and layered: two sawtooths 8 cents
  // apart, the sub-octave square and a soft triangle an octave up (its edge for a phone), through a
  // rounder ladder (Q 2.5 → 1.4) that plucks open five-fold and closes over 80 ms to 1.4 kHz, the level
  // falling to 0.45 (was a held 0.65), less drive; its notes held 0.8 of their value (phrasing.ts,
  // style "switched"; the owner: "the bass was less off-putting in the previous detached version").
  solLead: P({ osc: [{ wave: "saw" }], filter: { freq: 4.5, q: 3, env: 3.5, envDecay: 0.06, poles: 4, sweep: { rate: 0.45, octaves: 0.33 } }, drive: 0.6, amp: { a: 0.003, d: 0.3, s: 0.82, r: 0.04 }, vib: { depth: 6, rate: 5.4, delay: 0.5 }, drift: { cents: 3, rate: 0.11 }, level: 0.2 }),
  solSquare: P({ osc: [{ wave: "square" }, { wave: "triangle", octave: 1, gain: 0.25 }], filter: { freq: 3.6, q: 1.6, env: 2.6, envDecay: 0.035, poles: 4 }, amp: { a: 0.003, d: 0.15, s: 0.65, r: 0.03 }, drift: { cents: 3, rate: 0.17 }, level: 0.24 }),
  solNasal: P({ osc: [{ wave: "saw" }], pwm: { width: 0.12, depth: 0.07, rate: 0.35, clock: true }, filter: { freq: 7, q: 2, env: 1.8, envDecay: 0.04, poles: 4 }, amp: { a: 0.004, d: 0.2, s: 0.85, r: 0.04 }, vib: { depth: 5, rate: 4.6, delay: 0.5 }, drift: { cents: 3, rate: 0.13 }, level: 0.5 }),
  solBloop: P({ osc: [{ wave: "square" }, { wave: "saw", gain: 0.5 }, { wave: "saw", detune: 7, gain: 0.25 }], filter: { freq: 6, q: 7, env: 4, envDecay: 0.07, poles: 4 }, amp: { a: 0.002, d: 0.3, s: 0.6, r: 0.04 }, drift: { cents: 3, rate: 0.07 }, autopan: { rate: 0.23, depth: 0.1 }, level: 0.2 }),
  solBass: P({ osc: [{ wave: "saw" }, { wave: "saw", detune: 8, gain: 0.35 }, { wave: "square", octave: -1, gain: 0.4 }, { wave: "triangle", octave: 1, gain: 0.12 }], filter: { freq: 1400, hz: true, q: 1.4, env: 5, envDecay: 0.08, poles: 4 }, drive: 0.6, hp: 45, amp: { a: 0.002, d: 0.22, s: 0.45, r: 0.05 }, drift: { cents: 2, rate: 0.05 }, level: 0.336 }),
  // D1125: SWITCHED-ON's family timbres for the big choruses' listening page (10+ lines, seated by family in tools/touch/octaves/family-seats.ts;
  // no other piece uses them): simple Carlos-like tones, dry, one for each family: a soft round voice, a reedy string, a hollow flute-like wind,
  // an edged brass with a quick attack, a short pitched thump, a firm round bass.
  anaVoice: P({ osc: [{ wave: "triangle", gain: 0.7 }, { wave: "sine", octave: 1, gain: 0.4 }], filter: { freq: 3.2, q: 0.8, env: 0.8, envDecay: 0.2 }, amp: { a: 0.07, d: 0.3, s: 0.85, r: 0.14 }, vib: { depth: 5, rate: 5, delay: 0.45 }, drift: { cents: 3, rate: 0.11 }, level: 0.425 }),
  anaString: P({ osc: [{ wave: "saw", gain: 0.6 }, { wave: "pulse25", gain: 0.4 }], filter: { freq: 3.8, q: 1.6, env: 1.5, envDecay: 0.2, poles: 4 }, amp: { a: 0.05, d: 0.3, s: 0.8, r: 0.1 }, vib: { depth: 4.5, rate: 5.2, delay: 0.5 }, drift: { cents: 3, rate: 0.13 }, level: 0.473 }),
  anaWind: P({ osc: [{ wave: "square", gain: 0.7 }, { wave: "triangle", octave: 1, gain: 0.15 }], filter: { freq: 2.4, q: 0.7 }, amp: { a: 0.04, d: 0.2, s: 0.85, r: 0.08 }, breath: 0.03, vib: { depth: 4.5, rate: 4.8, delay: 0.5 }, drift: { cents: 3, rate: 0.17 }, level: 0.234 }),
  anaBrass: P({ osc: [{ wave: "saw", gain: 0.8 }, { wave: "pulse25", gain: 0.3 }], filter: { freq: 2.2, q: 1.8, env: 3.5, envDecay: 0.09, poles: 4 }, drive: 0.4, amp: { a: 0.012, d: 0.2, s: 0.85, r: 0.06 }, scoop: { cents: 30, time: 0.03 }, drift: { cents: 3, rate: 0.09 }, level: 0.302 }),
  anaTimp: P({ osc: [{ wave: "triangle" }, { wave: "saw", octave: 1, gain: 0.3 }], filter: { freq: 14, q: 0.7, env: 3, envDecay: 0.06 }, amp: { a: 0.002, d: 0.5, s: 0, r: 0.08 }, scoop: { cents: 120, time: 0.05 }, level: 0.57 }),
  anaBass: P({ osc: [{ wave: "triangle", gain: 0.6 }, { wave: "saw" }, { wave: "pulse50", octave: 1, gain: 0.4 }], filter: { freq: 1800, hz: true, q: 1, env: 3, envDecay: 0.1, poles: 4 }, hp: 50, amp: { a: 0.006, d: 0.3, s: 0.8, r: 0.05 }, drift: { cents: 2, rate: 0.05 }, level: 0.37 }),
  // MODULAR (D297, a niche pick: the fatter 1970s modular and Minimoog sound): two sawtooths a few cents
  // apart in the sustained voices (a thickness that blurs the lines a little: allowed in a niche pick),
  // deeper resonance sweeps, a bouncy filter-envelope bass. Top down: a fat resonant lead, a narrow
  // pulse with a sawtooth beside it (second of five), a resonant square pluck, a slow-opening brass (the
  // tenor of four), the Minimoog-style bass (sawtooth, a sub-octave square, the filter bouncing shut but
  // never under 1.3 kHz).
  // D304 (the owner: "Modular sucks… is this the best you could devise vis a vis a modular setup apt
  // for playing Bach fugues?!"): rethought as a big modular system, East and West coast patched for four
  // lines that never blur (no detuned unisons, each line one module chain): the top a hard-synced
  // sawtooth (hardSync) through the ladder, its blip and a late vibrato (the East-coast lead); the
  // second of five a wavefolded sustained voice (folded: a Buchla 259's woody buzz, a slow vibrato);
  // the alto the West coast's "bongo": the folded wave through a low-pass gate (no resonance, the
  // cutoff and the level falling together in 0.3 s, a vactrol's pluck); the tenor a bell from a
  // frequency modulator 3.5 times the note (inharmonic: the ring modulator's metal) whose index
  // falls in a quarter of a second to a clear, held body; the bass a sequencer's: a sawtooth over a
  // square an octave down, a resonant filter snapping shut (never under 2 kHz, D291), driven. Dry
  // but for a small room (0.12).
  // D305, BLEEPS AND BLOOPS (MODULAR remade, its id kept; the owner: "not good. Maybe go all in for the
  // metallic tubey marimba-ey sounds you chose for tenor and alto … Call it Bleeps and Bloops. Take
  // inspiration from Stereolab"): mallets, tubes and a combo organ, lounge-like and retro-futurist (after
  // Stereolab's Emperor Tomato Ketchup and Dots and Loops: vibraphone and marimba, Farfisa and Vox
  // organs, a Moog). Top down: a vibraphone (a sine and its bar's fourth partial, an FM strike at 4
  // times the note gone in a tenth of a second, a long ring; the motor's tremolo, 5.5 Hz, 35% deep: the
  // instrument's signature); a combo organ, Farfisa-like (a square, a quarter pulse an octave up and a
  // little sawtooth, bright and reedy, its quick 6.4 Hz vibrato: the sustained line; the second of five,
  // the middle of three); the low-pass gate's marimba (D304's "bongo", kept: a little longer ring); the
  // tube (D304's FM bell, kept: the metal at the strike settling to a clear held body); a round
  // Moog-like bass pluck (a sawtooth over a square an octave down, the ladder plucking open and closing
  // over 110 ms to 1.3 kHz, D291, falling to half its level, a little drive). A touch of tape wobble (a
  // 3-cent wow at 0.7 Hz on the tube; the organ its own vibrato) and a small spring (FxKind "spring").
  modVibe: P({ osc: [{ wave: "sine" }, { wave: "sine", octave: 2, gain: 0.12 }, { wave: "triangle", gain: 0.2 }], fm: { ratio: 4, index: 1.2, to: 0.05, time: 0.12 }, amp: { a: 0.001, d: 1.3, s: 0, r: 0.25 }, trem: { depth: 0.35, rate: 5.5 }, drift: { cents: 3, rate: 0.09 }, send: 0.22, level: 0.36 }),
  modOrgan: P({ osc: [{ wave: "square" }, { wave: "pulse25", octave: 1, gain: 0.3 }, { wave: "saw", gain: 0.15 }], filter: { freq: 5, q: 1 }, amp: { a: 0.006, d: 0.05, s: 1, r: 0.05 }, vib: { depth: 9, rate: 6.4, delay: 0.2 }, drift: { cents: 3, rate: 0.15 }, send: 0.15, level: 0.18 }),
  modBongo: P({ osc: [{ wave: "folded" }], filter: { freq: 5, q: 0.6, env: 4, envDecay: 0.09 }, amp: { a: 0.001, d: 0.42, s: 0, r: 0.05 }, drift: { cents: 3, rate: 0.06 }, send: 0.15, level: 0.45 }),
  modBell: P({ osc: [{ wave: "sine" }, { wave: "triangle", gain: 0.35 }], fm: { ratio: 3.5, index: 3, to: 0.12, time: 0.25 }, amp: { a: 0.002, d: 0.6, s: 0.55, r: 0.08 }, vib: { depth: 3, rate: 0.7, delay: 0 }, drift: { cents: 3, rate: 0.12 }, send: 0.18, level: 0.31 }),
  // D313: BLEEPS AND BLOOPS' bass a synth upright (the owner: "bleeps bloops should find another bass"):
  // a sine and a triangle, a touch of FM at the pluck (ratio 5, falling in 0.15 s), a short noise thump
  // (the finger), a 20-cent scoop and a 70 ms slide between joined notes; round, no buzz (0.06% of it
  // above 2.5 kHz, D305's saw and square 0.9%), its FM giving a phone's speaker the pitch.
  modBass: P({ osc: [{ wave: "sine" }, { wave: "triangle", gain: 0.5 }], fm: { ratio: 5, index: 1.6, to: 0.5, time: 0.15 }, filter: { freq: 1800, hz: true, q: 0.8 }, chiff: { level: 0.9, time: 0.04, at: 8 }, scoop: { cents: 20, time: 0.025 }, slide: 0.07, hp: 45, amp: { a: 0.003, d: 0.5, s: 0.35, r: 0.07 }, drift: { cents: 2, rate: 0.05 }, send: 0.06, level: 0.36 }),
  // TOMITA (D297, a niche pick, lush: after Isao Tomita's synthesizer records, Snowflakes Are Dancing
  // 1974 and Pictures at an Exhibition 1975): a whistling lead (a sine with a breath, coming up from
  // below into each note, a wide, late vibrato), a choir-like "ah" pad of three sawtooths (an ensemble
  // chorus), a breathy filtered flute, a slow string ensemble of three sawtooths, a plain filtered bass;
  // the wash (the space echo and long reverb, Preset.fx "space") sent from the inner voices (0.25-0.3),
  // the top and the bass kept nearly dry so the outer lines stay followable.
  // D302, more colour (the owner rated it 5: "boring, dull, flat"): the whistle glides into each joined
  // note (a portamento, Patch.slide: the "Paul Bunyan" whistle) and wanders a little about its place;
  // the strings and the choir phased (two allpass stages swept slowly: moving notches, Patch.phaser);
  // the strings' and the flute's filters sweeping slowly with the clock (Patch.filter.sweep), the
  // strings' resonance higher; the flute drifting across the stereo field (Patch.autopan, within
  // ±0.35); the bass's filter breathing. The sweeps follow the clock, so they go on from note to note.
  // D1191 (the owner, 1 Dec 2026: "still too much air in the flute and whistle … it might be fucking up the mix"): it was: in Fugue I/11's
  // band the breath was 15-17 dB under the whole mix from 600 Hz up as it was (a low rush), 5-8 dB under above 1.5 kHz as air. Now air
  // (breathAir), its level cut to 18% (whistle 0.04 → 0.007, flute 0.18 → 0.032): at least 18 dB under the mix in every band (measured at 22%:
  // −73, −37, −21, −17 dB in 150-600 Hz, 0.6-1.5k, 1.5-4k, 4-11k; 2 dB less since); the band's loudness unchanged (−31.4 LUFS on the phone model).
  tomWhistle: P({ osc: [{ wave: "sine" }, { wave: "triangle", octave: 1, gain: 0.12 }], scoop: { cents: -45, time: 0.035 }, slide: 0.08, breath: 0.007, breathAir: true, amp: { a: 0.03, d: 0.2, s: 0.9, r: 0.12 }, vib: { depth: 22, rate: 5.2, delay: 0.22 }, autopan: { rate: 0.07, depth: 0.08 }, send: 0.12, level: 0.25 }),
  tomChoir: P({ osc: [{ wave: "saw" }, { wave: "saw", detune: 9, gain: 0.8 }, { wave: "saw", detune: -9, gain: 0.8 }], vowel: [700, 1150], phaser: { rate: 0.13, lo: 400, hi: 3200 }, amp: { a: 0.12, d: 0.3, s: 0.9, r: 0.25 }, vib: { depth: 6, rate: 4.4, delay: 0.4 }, send: 0.3, level: 1.0 }),
  tomFlute: P({ osc: [{ wave: "triangle" }, { wave: "sine", octave: 1, gain: 0.15 }], breath: 0.032, breathAir: true, filter: { freq: 4.5, q: 2.5, env: 1.5, envDecay: 0.2, sweep: { rate: 0.09, octaves: 0.7 } }, amp: { a: 0.05, d: 0.2, s: 0.85, r: 0.15 }, vib: { depth: 8, rate: 6, delay: 0.3 }, autopan: { rate: 0.11, depth: 0.15 }, send: 0.25, level: 0.34 }),
  tomStrings: P({ osc: [{ wave: "saw" }, { wave: "saw", detune: 10, gain: 0.8 }, { wave: "saw", detune: -10, gain: 0.8 }], filter: { freq: 3.2, q: 2.5, env: 1.3, envDecay: 0.3, poles: 4, sweep: { rate: 0.05, octaves: 0.6 } }, phaser: { rate: 0.18, lo: 300, hi: 2600 }, amp: { a: 0.1, d: 0.3, s: 0.9, r: 0.25 }, send: 0.28, level: 0.26 }),
  tomBass: P({ osc: [{ wave: "saw" }, { wave: "pulse50", gain: 0.6 }], filter: { freq: 1400, hz: true, q: 2, env: 2, envDecay: 0.15, poles: 4, sweep: { rate: 0.06, octaves: 0.3 } }, hp: 60, amp: { a: 0.005, d: 0.3, s: 0.75, r: 0.08 }, send: 0.05, level: 0.3 }),
  // D302, VOCAL SYNTH (the owner: "a vocal based preset … inspired by this Asian vocal synths which
  // emulate the singing voice of a character with utmost detail"): five singers by formant synthesis
  // (Patch.sing), each its own voice type, size, vowel and consonant, so the lines are told apart as
  // singers are: top down "la" (a bright young soprano, the "idol" timbre: a lift at 3 kHz, a wide late
  // vibrato, a scoop of 80 cents into each new syllable), "mi" (a smaller, breathier soprano: the second
  // of five), "ro" (a mezzo's dark "o", the tap of a Japanese r), "ne" (a tenor), "da" (a bass, no
  // vibrato, its formants about 0.6-2.8 kHz: a phone hears it though its pitch lies under 150 Hz).
  // Joined notes sung on one vowel, the pitch gliding; detached, a new syllable; a phrase's end falls.
  // D304 (the owner: "Why there's a tinkling sound in the background … Any way to make the lower Asian
  // voices less trumpet-y and more human?"): the source no longer flat for all: the top's bright glottis
  // kept (the "idol"), the second's and the mezzo's softer (glottalWarm, -5 dB an octave), the tenor's
  // and the bass's softer still (glottalLow, -7 dB an octave: their flat pulse train buzzed like a trumpet); a
  // lowpass over each (`top`: 7 kHz on the top down to 3.5 kHz on the bass: the harmonics leaking
  // through the formants' skirts up to 10 kHz, wobbling with the vibrato and the scoops, were the
  // glitter); the low voices' formants wider (`bw`), their F3-F5 lower (`upper`), more breath, sung on
  // "o" ("no", "do"), smaller scoops; the d's and r's bursts softer (CONSONANTS).
  // D305 (the owner: "soprano is too chipmunk-y, can you make it more human? maybe something more like a
  // female voice, or a kid choir singer?"): the top a grown woman's choral soprano, not the "idol": a
  // larger vocal tract (`size` 1.04 → 0.96: F1/F2 of "a" about 770/1100 Hz, an adult woman's, where
  // 1.04 put them toward a child's), the first formant tuned to the pitch on high notes (`tune`, as
  // sopranos do), the softer glottis (glottalWarm: a woman's steeper source spectrum), no lift about
  // 3 kHz much smaller (`ring` 5 → 2 dB: the singer's-formant cluster is a trained man's, weak in sopranos), the
  // lowpass lower (7 → 6 kHz), more breath and an aspirated onset, a small scoop (70 → 25 cents) and
  // overshoot (15 → 4), a gentle fall, the vibrato narrow, slow and late (30 cents at 6 Hz from 0.3 s →
  // 12 at the same 6 Hz from 0.5 s, ramped in: a nearly straight choral tone).
  // D365 (D358's audit, the owner's yes): one syllable for all ("la": a choir sings one text, not "la mi ro ne
  // da" at once; the mezzo's vowel "a" with the rest), and the soprano 3 dB louder (0.43 → 0.61: she stood 4-7 dB
  // under the mezzo and the tenor).
  vocLa: P({ osc: [{ wave: "glottalWarm" }], sing: { vowel: "a", type: "soprano", size: 0.96, cons: "l", scoop: 25, over: 4, fall: 60, breath: 0.22, ring: 2, top: 6000, tune: 1.06, aspirate: 0.12 }, amp: { a: 0.04, d: 0.1, s: 1, r: 0.1 }, vib: { depth: 12, rate: 6.0, delay: 0.5 }, send: 0.16, level: 0.61 }),
  vocMi: P({ osc: [{ wave: "glottalWarm" }], sing: { vowel: "a", type: "soprano", size: 1.08, cons: "l", scoop: 50, over: 10, fall: 80, breath: 0.2, ring: 4, top: 6000 }, amp: { a: 0.035, d: 0.1, s: 1, r: 0.09 }, vib: { depth: 24, rate: 6.6, delay: 0.32 }, send: 0.16, level: 0.8 }),
  vocRo: P({ osc: [{ wave: "glottalWarm" }], sing: { vowel: "a", type: "alto", size: 1, cons: "l", scoop: 40, over: 8, fall: 80, breath: 0.2, ring: 2, top: 5000, bw: 1.15, upper: -3 }, amp: { a: 0.035, d: 0.1, s: 1, r: 0.09 }, vib: { depth: 20, rate: 5.4, delay: 0.34 }, send: 0.16, level: 0.59 }),
  vocNe: P({ osc: [{ wave: "glottalLow" }], sing: { vowel: "a", type: "tenor", size: 1, cons: "l", scoop: 25, over: 5, fall: 60, breath: 0.24, ring: 0, top: 4000, bw: 1.3, upper: -4 }, amp: { a: 0.04, d: 0.1, s: 1, r: 0.1 }, vib: { depth: 14, rate: 4.8, delay: 0.38 }, send: 0.14, level: 0.37 }),
  vocDa: P({ osc: [{ wave: "glottalLow" }], sing: { vowel: "a", type: "bass", size: 0.97, cons: "l", scoop: 20, over: 4, fall: 40, breath: 0.22, ring: 0, top: 3500, bw: 1.3, upper: -3 }, amp: { a: 0.035, d: 0.1, s: 1, r: 0.1 }, send: 0.1, level: 0.5 }),
  // D302, SOLO VOICES (the second vocal preset): recorded singers (VocalSet: a soprano, a mezzo, a
  // tenor and a bass, each singing "a"; FluidR3's choir "aah" for the second of five), each line its own
  // singer and consonant ("la", "na", "ra", "da", "ma": the voice opening from a lowpass, a burst for
  // the plosive), the pitch scooped into each new syllable and gliding into a joined note; their own
  // vibrato as recorded (no more added).
  // D304: smaller scoops (the recordings' rate moves their formants too: each scoop a chirp of the
  // highs), no synthesized burst (chip.ts), the d opening from 900 Hz.
  // D305 (the owner: "eliminate that off-putting tremolo … more straight historically accurate
  // performance voices … one singer per voice"; "the notes have very fast decay"): the recordings
  // rebuilt as straight tone (other VocalSet singers' steadiest straight takes, the pitch and level
  // held steady, no note shifted more than 4 semitones but the alto's F3-G3; sampled.ts), no vibrato
  // added; a gentler release (`rec.r` 0.08 → 0.15: -20 dB in about 115 ms, was 60) and a slight messa
  // di voce on the long notes (`messa`); the soprano's scoop smaller (20 cents).
  // D358 (SOUND-PRINCIPLES.md): one vocal ensemble: four singers singing one text (the same syllable,
  // "la": a choir does not sing four words at once), in one room at one send (VOICE_SEND), one envelope
  // (in 30 ms, out as D305's 0.15), standing in a row (Preset.by), the player's line sung as the others
  // (Patch.one: never louder or brighter). The five-voice fugues' second soprano a soprano (singS2), no
  // longer FluidR3's synth-choir "aah" among the soloists. Kept: each singer's own scoop and fall.
  singS: P({ osc: [{ wave: "glottal" }], sing: { vowel: "a", type: "soprano", size: 1, cons: "l", scoop: 60, over: 12, fall: 80, breath: 0.1, ring: 3 }, syllable: { cons: "l", scoop: 20, over: 4, fall: 70, messa: 1.5 }, amp: { a: 0.03, d: 0.1, s: 1, r: 0.09 }, rec: { a: 0.03, d: 0, s: 1, r: 0.15 }, send: VOICE_SEND, level: 0.6, sample: "voiceS", one: {} }),
  /** D358: the second soprano (five voices, the Ricercar's six): the soprano a shade lighter, a second singer beside her. */
  singS2: P({ osc: [{ wave: "glottal" }], sing: { vowel: "a", type: "soprano", size: 1, cons: "l", scoop: 60, over: 12, fall: 80, breath: 0.1, ring: 3 }, syllable: { cons: "l", scoop: 25, over: 5, fall: 70, messa: 1.5 }, amp: { a: 0.03, d: 0.1, s: 1, r: 0.09 }, rec: { a: 0.03, d: 0, s: 1, r: 0.15 }, send: VOICE_SEND, level: 0.56, sample: "voiceS", one: {} }),
  singA: SING_A,
  altoM3: LAYER(TRIO_OBOE1, SING_A, 3),
  singT: P({ osc: [{ wave: "glottal" }], sing: { vowel: "a", type: "tenor", size: 1, cons: "l", scoop: 50, over: 10, fall: 70, breath: 0.1, ring: 2 }, syllable: { cons: "l", scoop: 25, over: 5, fall: 50, messa: 1.5 }, amp: { a: 0.03, d: 0.1, s: 1, r: 0.09 }, rec: { a: 0.03, d: 0, s: 1, r: 0.15 }, send: VOICE_SEND, level: 0.7, sample: "voiceT", one: {} }),
  // D1266 (the owner: "keep the rock voices … instead of the trumpet"): the rock voice of BEATLES' five-voice pieces: SOLO VOICES' recorded tenor on "oh", through the double-tracking lane (vox), 2 dB under its level there.
  a3Vox: P({ osc: [{ wave: "glottal" }], sing: { vowel: "o", type: "tenor", size: 1, cons: "l", scoop: 50, over: 10, fall: 70, breath: 0.1, ring: 2 }, syllable: { cons: "l", scoop: 25, over: 5, fall: 50, messa: 1.5 }, amp: { a: 0.03, d: 0.1, s: 1, r: 0.09 }, rec: { a: 0.03, d: 0, s: 1, r: 0.15 }, send: VOICE_SEND, level: 0.56, lane: "vox", sample: "voiceT", one: {} }),
  singB: P({ osc: [{ wave: "glottal" }], sing: { vowel: "a", type: "bass", size: 1, cons: "l", scoop: 40, over: 8, fall: 50, breath: 0.08, ring: 2 }, syllable: { cons: "l", scoop: 15, over: 3, fall: 40, messa: 1.5 }, amp: { a: 0.03, d: 0.1, s: 1, r: 0.09 }, rec: { a: 0.03, d: 0, s: 1, r: 0.15 }, send: VOICE_SEND, level: 0.6, sample: "voiceB", one: {} }),
  singChoir: P({ osc: [{ wave: "glottal" }], sing: { vowel: "a", type: "alto", size: 1, cons: "m", scoop: 40, over: 8, fall: 60, breath: 0.15, ring: 2 }, syllable: { cons: "m", scoop: 25, over: 5, fall: 50, messa: 1.5 }, amp: { a: 0.05, d: 0.1, s: 1, r: 0.12 }, rec: { a: 0.05, d: 0, s: 1, r: 0.18 }, send: 0.2, level: 1.68, sample: "choirAah" }),
  // D358, two presets on D349's way (SOUND-PRINCIPLES.md); D365: finished and offered.
  // STRING CONSORT: a baroque string band one to a part (two violins, viola, cello), recorded (VSO2's violin,
  // TinySOL's solo viola (D365: one player, not a section), a Freesound cello), seated as a quartet sits (Preset.by), one room (the salon) at one
  // send (CONSORT_SEND), one envelope (in 50 ms: the bow biting; out 120 ms), a bow change on a joined note
  // (Patch.bow), nothing added (the recordings' own vibrato), the player's line played as the others (Patch.one).
  consViolin: P({ osc: [{ wave: "saw", gain: 0.7 }, { wave: "sine", gain: 0.6 }], filter: { freq: 4.5, q: 0.7, env: 1.4, envDecay: 0.2 }, amp: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, rec: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, send: CONSORT_SEND, level: 0.5, sample: "consortViolinSolo", bow: STRING_BOW, one: {} }),
  // D1013 (provisional): the consort's viola a shade brighter than its cello (a 3 dB high shelf from 1.2 kHz: its centroid about 150 Hz up),
  // the owner's "a tiny tiny tweak" so the viola and cello, both TinySOL's, are told apart; its level 1 dB under (0.5 → 0.444), the
  // shelf's own loudness taken back, so the voice is as loud as before (the scans: K-weighted -0.2, through a phone +0.3 to +0.5 dB of D1011's).
  consViola: P({ osc: [{ wave: "saw", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3.2, q: 0.8, env: 1.6, envDecay: 0.15 }, amp: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, rec: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, send: CONSORT_SEND, level: 0.444, sample: "consortViola", bow: STRING_BOW, one: {}, shelf: { hz: 1200, db: 3 } }),
  consCello: P({ osc: [{ wave: "saw", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3, q: 0.8, env: 1.6, envDecay: 0.15 }, amp: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, rec: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, send: CONSORT_SEND, level: 0.56, sample: "consortCelloSolo", bow: STRING_BOW, one: {}, phoneLift: CONSORT_CELLO_PHONE_LIFT }),
  // D512, the consort's articulation stops (consort-stops.ts): SPICCATO and PIZZICATO, each voice's own recordings
  // (VSCO 2 CE), dying away by themselves (the bow bounced, the string plucked), at the arco's level (sampled.ts
  // CONSORT_STOP_GAIN, measured), in the same room at the same send; the cello's phone lift kept. A pizzicato's
  // energy lies under a phone's speaker (its partials die first: measured 5-14 dB weaker than the arco through the
  // phone model at the arco's level elsewhere): its upper partials lifted on a phone (Patch.phoneLift), as the cello's.
  consViolinSpicc: P({ osc: [{ wave: "saw", gain: 0.7 }, { wave: "sine", gain: 0.6 }], filter: { freq: 4.5, q: 0.7, env: 1.4, envDecay: 0.1 }, amp: { a: 0.006, d: 0.18, s: 0, r: 0.08 }, send: CONSORT_SEND, level: 0.5, sample: "consortViolinSpicc", one: {}, phoneLift: { hz: 700, db: 4 } }),
  consViolaSpicc: P({ osc: [{ wave: "saw", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3.2, q: 0.8, env: 1.6, envDecay: 0.1 }, amp: { a: 0.006, d: 0.18, s: 0, r: 0.08 }, send: CONSORT_SEND, level: 0.5, sample: "consortViolaSpicc", one: {} }),
  consCelloSpicc: P({ osc: [{ wave: "saw", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3, q: 0.8, env: 1.6, envDecay: 0.1 }, amp: { a: 0.006, d: 0.2, s: 0, r: 0.08 }, send: CONSORT_SEND, level: 0.56, sample: "consortCelloSpicc", one: {}, phoneLift: CONSORT_CELLO_PHONE_LIFT }),
  consViolinPizz: P({ osc: [{ wave: "triangle" }, { wave: "sine", gain: 0.5 }], filter: { freq: 3.5, q: 1, env: 1.5, envDecay: 0.08 }, amp: { a: 0.003, d: 0.5, s: 0, r: 0.1 }, send: CONSORT_SEND, level: 0.5, sample: "consortViolinPizz", one: {}, phoneLift: { hz: 700, db: 7 } }),
  consViolaPizz: P({ osc: [{ wave: "triangle" }, { wave: "sine", gain: 0.5 }], filter: { freq: 3, q: 1, env: 1.5, envDecay: 0.08 }, amp: { a: 0.003, d: 0.6, s: 0, r: 0.1 }, send: CONSORT_SEND, level: 0.5, sample: "consortViolaPizz", one: {}, phoneLift: { hz: 600, db: 10 } }),
  consCelloPizz: P({ osc: [{ wave: "triangle" }, { wave: "sine", gain: 0.5 }], filter: { freq: 3, q: 1, env: 1.5, envDecay: 0.08 }, amp: { a: 0.003, d: 0.8, s: 0, r: 0.1 }, send: CONSORT_SEND, level: 0.56, sample: "consortCelloPizz", one: {}, phoneLift: { hz: 700, db: 10 } }),
  // D430, BAROQUE BAND: the consort's violins, viola and cello (their recordings, Patch.bow: D427's bow changes and
  // D429's slurs), VSCO's oboe (its tongue: WIND_TONGUE), the continuo harpsichord on the cello's line (Patch.double);
  // one room (REVERBS.band) at one send (BAND_SEND), the player's line the band's (Patch.one).
  bandViolin: P({ osc: [{ wave: "saw", gain: 0.7 }, { wave: "sine", gain: 0.6 }], filter: { freq: 4.5, q: 0.7, env: 1.4, envDecay: 0.2 }, amp: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, rec: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, send: BAND_SEND, level: 0.5, sample: "consortViolin", bow: STRING_BOW, one: {} }),
  bandOboe: P({ osc: [{ wave: "reed" }, { wave: "sine", gain: 0.4 }], filter: { freq: 4.2, q: 1.4, env: 1.2, envDecay: 0.1 }, amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.1 }, rec: { a: 0.03, d: 0.1, s: 0.92, r: 0.1 }, send: BAND_SEND, level: 0.46, sample: "baroqueOboe", bow: WIND_TONGUE, one: {}, wind: "baroqueOboe" }),
  bandViola: P({ osc: [{ wave: "saw", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3.2, q: 0.8, env: 1.6, envDecay: 0.15 }, amp: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, rec: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, send: BAND_SEND, level: 0.5, sample: "consortViola", bow: STRING_BOW, one: {} }),
  bandCello: P({ osc: [{ wave: "saw", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3, q: 0.8, env: 1.6, envDecay: 0.15 }, amp: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, rec: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, send: BAND_SEND, level: 0.59, sample: "consortCello", bow: STRING_BOW, one: {}, phoneLift: BAND_CELLO_PHONE_LIFT, double: { patch: { ...HARPSI_SAMPLED, send: BAND_SEND }, level: 10 ** (CONTINUO.db / 20), phoneLevel: 10 ** (CONTINUO.phoneDb / 20), pan: CONTINUO.pan, late: CONTINUO.late } }),
  // D504, ZELENKA TRIO: oboe I (Iowa's: straight, bright, the leader), oboe II (VSCO's: darker, its own vibrato), the
  // bassoon (Iowa's, every semitone Bb1-D5, two dynamics and its own short notes), each tongued (TRIO_TONGUE), each
  // shading its long notes (TRIO_SWELL), within its compass (TRIO_COMPASS); the continuo cello (the consort's) as a
  // voice of four or five; the harpsichord (the game's) as the fifth's inner voice. The continuo on the bass line
  // (Patch.continuo: the cello and the harpsichord on the bassoon, the harpsichord on the cello) only where the
  // piece's script has it (trio.ts). One room (REVERBS.chamber) at one send (TRIO_SEND).
  trioOboe1: TRIO_OBOE1,
  trioOboe2: P({ osc: [{ wave: "reed" }, { wave: "sine", gain: 0.5 }], filter: { freq: 3.6, q: 1.2, env: 1, envDecay: 0.1 }, amp: { a: 0.035, d: 0.1, s: 0.9, r: 0.1 }, rec: { a: 0.035, d: 0.1, s: 0.95, r: 0.1 }, send: TRIO_SEND, level: 0.52, sample: "trioOboe2", vib: { depth: 0, rate: 5.2, delay: 0.2 }, bow: TRIO_TONGUE, one: {}, compass: TRIO_COMPASS.oboe, swell: TRIO_SWELL }),
  trioBassoon: P({ osc: [{ wave: "reed" }, { wave: "sine", gain: 0.6 }], filter: { freq: 2.4, q: 1, env: 1.3, envDecay: 0.1 }, amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.1 }, rec: { a: 0.03, d: 0.1, s: 0.95, r: 0.1 }, send: TRIO_SEND, level: 1, sample: "trioBassoon", bow: TRIO_TONGUE, one: {}, phoneLift: TRIO_BASSOON_PHONE_LIFT, compass: TRIO_COMPASS.bassoon, swell: TRIO_SWELL, continuo: [CONTINUO_CELLO, CONTINUO_HARPSI] }),
  trioCello: P({ ...TRIO_CELLO, continuo: [CONTINUO_HARPSI] }),
  trioHarpsi: P(TRIO_HARPSI),
  // ---- TRIALS (instruments-trials): full-fidelity recordings (sampled.ts PERIOD's trial sets, as the consort's: 32 kHz,
  // 16 bits, a made loop), one envelope per family (winds in 30 ms, brass 20 ms, out 100-120 ms), one send, the
  // player's line played as the band's (Patch.one), a joined note a new tongue or a slur (WIND_TONGUE as Patch.bow).
  // The `osc`/`filter`/`amp` are the stand-ins until a recording has loaded (D190).
  /** VSCO 2 CE's oboe (vibrato), as recorded (BAROQUE BAND's alto, WIND QUINTET's second). */
  trialOboe: P({ osc: [{ wave: "reed" }, { wave: "sine", gain: 0.4 }], filter: { freq: 4.2, q: 1.4, env: 1.2, envDecay: 0.1 }, amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.1 }, rec: { a: 0.03, d: 0.1, s: 0.92, r: 0.1 }, send: TRIAL_SEND, level: 0.46, sample: "trialOboe", bow: WIND_TONGUE, one: {}, wind: "classicalOboe" }),
  /** VSO2's flute. */
  trialFlute: P({ osc: [{ wave: "sine" }, { wave: "triangle", octave: 1, gain: 0.15 }], amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.1 }, rec: { a: 0.03, d: 0.1, s: 0.92, r: 0.1 }, send: TRIAL_SEND, level: 0.43, sample: "trialFlute", bow: WIND_TONGUE, one: {}, wind: "classicalFlute" }),
  /** VSCO 2 CE's clarinet (long sustain). */
  trialClarinet: P({ osc: [{ wave: "square", gain: 0.7 }, { wave: "sine", gain: 0.5 }], filter: { freq: 3, q: 0.7 }, amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.1 }, rec: { a: 0.03, d: 0.1, s: 0.92, r: 0.1 }, send: TRIAL_SEND, level: 1.05, sample: "trialClarinet", bow: WIND_TONGUE, one: {}, wind: "classicalClarinet" }),
  /** VSO2's horn: the quintet's (the winds' envelope). */
  trialHorn: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.25 }, { wave: "sine", gain: 0.4 }], filter: { freq: 2.2, q: 0.8, env: 2, envDecay: 0.3 }, amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.1 }, rec: { a: 0.03, d: 0.1, s: 0.92, r: 0.1 }, send: TRIAL_SEND, level: 0.5, sample: "trialHorn", bow: WIND_TONGUE, one: {}, wind: "classicalHorn" }),
  /** VSO2's bassoon (7 notes, G2-C5: sampled.ts maxShift folds below D2), its upper partials lifted on a phone. */
  trialBassoon: P({ osc: [{ wave: "reed" }, { wave: "sine", gain: 0.6 }], filter: { freq: 2.4, q: 1, env: 1.3, envDecay: 0.1 }, amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.1 }, rec: { a: 0.03, d: 0.1, s: 0.92, r: 0.1 }, send: TRIAL_SEND, level: 0.65, sample: "trialBassoon", bow: WIND_TONGUE, one: {}, phoneLift: BASS_PHONE_LIFT, wind: "classicalBassoon" }),
  /** BACH BRASS (the brass's envelope: quicker speech, 20 ms): VSO2's trumpet. */
  trialTrumpet: P({ osc: [{ wave: "triangle", gain: 0.8 }, { wave: "saw", gain: 0.35 }, { wave: "sine", gain: 0.4 }], filter: { freq: 3.2, q: 1, env: 2.4, envDecay: 0.2 }, amp: { a: 0.02, d: 0.1, s: 0.9, r: 0.12 }, rec: { a: 0.02, d: 0.1, s: 0.92, r: 0.12 }, send: TRIAL_SEND, level: 0.42, sample: "trialTrumpet", bow: WIND_TONGUE, one: {}, wind: "classicalTrumpet" }),
  /** VSO2's horn, the brass's envelope. */
  trialBrassHorn: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.25 }, { wave: "sine", gain: 0.4 }], filter: { freq: 2.2, q: 0.8, env: 2, envDecay: 0.3 }, amp: { a: 0.02, d: 0.1, s: 0.9, r: 0.12 }, rec: { a: 0.02, d: 0.1, s: 0.92, r: 0.12 }, send: TRIAL_SEND, level: 0.47, sample: "trialHorn", bow: WIND_TONGUE, one: {}, wind: "classicalHorn" }),
  /** VSO2's trombone (the sackbut's part), its upper partials lifted on a phone. */
  trialTrombone: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.3 }, { wave: "sine", gain: 0.5 }], filter: { freq: 2.2, q: 0.9, env: 1.8, envDecay: 0.25 }, amp: { a: 0.02, d: 0.1, s: 0.9, r: 0.12 }, rec: { a: 0.02, d: 0.1, s: 0.92, r: 0.12 }, send: TRIAL_SEND, level: 0.9, sample: "trialTrombone", bow: WIND_TONGUE, one: {}, phoneLift: LOW_PHONE_LIFT, wind: "classicalTrombone" }),
  // D502, BACH BRASS: the University of Iowa's trumpet (no vibrato), horn, tenor and bass trombone, two dynamic layers
  // each (SampledInstrument.blend: the touch's brassiness), the brass's envelope, the re-tongue (BRASS_TONGUE), one
  // church; the bass's own release, room and phone handling (BRASS_BASS_*). Stand-ins the trials' until loaded (D190).
  bachTrumpet: P({ osc: [{ wave: "triangle", gain: 0.8 }, { wave: "saw", gain: 0.35 }, { wave: "sine", gain: 0.4 }], filter: { freq: 3.2, q: 1, env: 2.4, envDecay: 0.2 }, amp: { a: 0.02, d: 0.1, s: 0.9, r: 0.12 }, rec: { a: 0.018, d: 0.1, s: 0.92, r: 0.12 }, send: BRASS_SEND, level: 1.6, sample: "brassTrumpetMf", bow: BRASS_TONGUE, one: {} , lane: "trumpets"}),
  // D614: the straight-muted trumpet (VSCO 2 CE): BACH BRASS's episodes' trumpets (band-growth.ts BRASS_MUTE), its second trumpet of five throughout.
  bachTrumpetMute: P({ osc: [{ wave: "triangle", gain: 0.8 }, { wave: "saw", gain: 0.35 }, { wave: "sine", gain: 0.4 }], filter: { freq: 3.2, q: 1, env: 2.4, envDecay: 0.2 }, amp: { a: 0.02, d: 0.1, s: 0.9, r: 0.12 }, rec: { a: 0.018, d: 0.1, s: 0.92, r: 0.12 }, send: BRASS_SEND, level: 1.6, sample: "brassTrumpetMute", bow: BRASS_TONGUE, one: {} , lane: "trumpets"}),
  bachHorn: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.25 }, { wave: "sine", gain: 0.4 }], filter: { freq: 2.2, q: 0.8, env: 2, envDecay: 0.3 }, amp: { a: 0.02, d: 0.1, s: 0.9, r: 0.12 }, rec: { a: 0.018, d: 0.1, s: 0.92, r: 0.12 }, send: BRASS_SEND, level: 1.6, sample: "brassHorn", bow: BRASS_TONGUE, one: {}, phoneLift: BRASS_HORN_PHONE_LIFT , lane: "horn"}),
  bachTrombone: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.3 }, { wave: "sine", gain: 0.5 }], filter: { freq: 2.2, q: 0.9, env: 1.8, envDecay: 0.25 }, amp: { a: 0.02, d: 0.1, s: 0.9, r: 0.12 }, rec: { a: 0.018, d: 0.1, s: 0.92, r: 0.12 }, send: BRASS_SEND, level: 1.6, sample: "brassTromboneMf", bow: BRASS_TONGUE, one: {} , lane: "low"}),
  bachBass: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.3 }, { wave: "sine", gain: 0.5 }], filter: { freq: 2, q: 0.9, env: 1.6, envDecay: 0.25 }, amp: { a: 0.02, d: 0.1, s: 0.9, r: BRASS_BASS_R }, rec: { a: 0.018, d: 0.1, s: 0.92, r: BRASS_BASS_R }, send: BRASS_BASS_SEND, level: 1.3, sample: "brassBass", bow: BRASS_TONGUE, one: {}, phoneLift: BRASS_BASS_PHONE_LIFT, phoneHp: BRASS_BASS_PHONE_HP , lane: "low"}),
  /** MODERN JAZZ QUARTET's vibraphone (Milt Jackson's): BLEEPS' FM vibe, its motor slow (3 Hz), no analog drift. */
  trialVibe: P({ osc: [{ wave: "sine" }, { wave: "sine", octave: 2, gain: 0.12 }, { wave: "triangle", gain: 0.2 }], fm: { ratio: 4, index: 1.2, to: 0.05, time: 0.12 }, amp: { a: 0.001, d: 1.6, s: 0, r: 0.25 }, trem: { depth: 0.25, rate: 3 }, send: SALON_SEND, level: 0.33, one: {} }),
  /** VSCO 2 CE's solo contrabass, pizzicato: the jazz bassist's line (Percy Heath's), plucked, lifted on a phone. */
  trialBassPizz: P({ osc: [{ wave: "sine" }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3, q: 1, env: 1.5, envDecay: 0.1 }, amp: { a: 0.004, d: 0.8, s: 0, r: 0.1 }, send: SALON_SEND, level: 1.38, sample: "trialBassPizz", one: {}, phoneLift: PIZZ_PHONE_LIFT }),
  // D503, JAZZ QUARTET: the vibraphone on top (the Iowa recordings at pp, mf, ff: the mallet's hardness; the motor added),
  // the grand on the middle voices (lighter, a little brighter), the double bass pizzicato on the bass; one club, one
  // send, the player's line the band's (Patch.one). The `osc`/`amp` stand in until a recording has loaded (D190).
  jqVibes: P({ osc: [{ wave: "sine" }, { wave: "sine", octave: 2, gain: 0.12 }, { wave: "triangle", gain: 0.2 }], amp: { a: 0.001, d: 1.6, s: 0, r: 0.12 }, motor: JAZZ_MOTOR, send: JAZZ_SEND, level: 0.3, sample: "jazzVibes", one: {} }),
  jqPiano: P({ osc: [{ wave: "fmPiano" }, { wave: "sine", detune: 3, gain: 0.35 }], filter: { freq: 5, q: 0.6, env: 2.6, envDecay: 0.25 }, amp: { a: 0.002, d: 1.3, s: 0, r: 0.12 }, send: JAZZ_SEND, level: 0.24, sample: "piano", one: PIANO_ONE, shelf: JAZZ_PIANO_SHELF, phoneLift: PIANO_PHONE_LIFT }),
  // D578, JAZZ QUARTET's I/6 without the piano (the owner: "Piano is way too prominent. Substitute it for another kind of
  // jazzy instrument"; Preset.pieces): the tenor saxophone (BOSSA NOVA's recordings, sax/: a warm, Lester Young-ish tone, its
  // top a little rounded, the breath's onset) or the jazz guitar (the Gretsch played as an archtop: the neck pickup's
  // dark, round tone, its top rolled off, a soft pick). Each voice's level measured against the piano's it replaces.
  jqSax: P({ osc: [{ wave: "saw", gain: 0.4 }, { wave: "sine" }], filter: { freq: 2.2, q: 0.7 }, amp: { a: 0.05, d: 0.2, s: 0.9, r: 0.14 }, rec: { a: 0.05, d: 0.2, s: 0.92, r: 0.14 }, send: JAZZ_SEND, level: JAZZ_I6_LEVEL.sax, sample: "bossaSax", bow: WIND_TONGUE, one: {}, shelf: JAZZ_SAX_SHELF, wind: "jazzSax" }),
  jqGuitar: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.2 }], filter: { freq: 3, q: 0.8, env: 1.5, envDecay: 0.12 }, amp: { a: 0.004, d: 1.2, s: 0, r: 0.12 }, send: JAZZ_SEND, level: JAZZ_I6_LEVEL.guitar, sample: "rockGuitar", one: {}, shelf: JAZZ_GUITAR_SHELF }),
  jqBass: P({ osc: [{ wave: "sine" }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3, q: 1, env: 1.5, envDecay: 0.1 }, amp: { a: 0.004, d: 0.9, s: 0, r: 0.08 }, send: JAZZ_SEND, level: 0.85, sample: "jazzBass", one: {}, shelf: JAZZ_BASS_WOOD, phoneLift: JAZZ_BASS_PHONE_LIFT, phoneExcite: JAZZ_BASS_PHONE_EXCITE }),
  // D520, SALSA: Iowa's trumpet and trombone (BACH BRASS's recordings and envelope), the grand, the baby bass. Stand-ins until loaded (D190).
  salTrumpet: P({ osc: [{ wave: "triangle", gain: 0.8 }, { wave: "saw", gain: 0.35 }, { wave: "sine", gain: 0.4 }], filter: { freq: 3.2, q: 1, env: 2.4, envDecay: 0.2 }, amp: { a: 0.02, d: 0.1, s: 0.9, r: 0.12 }, rec: { a: 0.018, d: 0.1, s: 0.92, r: 0.12 }, send: SALSA_SEND, level: 1.3, sample: "brassTrumpet", bow: BRASS_TONGUE, one: {} }),
  salTrombone: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.3 }, { wave: "sine", gain: 0.5 }], filter: { freq: 2.2, q: 0.9, env: 1.8, envDecay: 0.25 }, amp: { a: 0.02, d: 0.1, s: 0.9, r: 0.12 }, rec: { a: 0.018, d: 0.1, s: 0.92, r: 0.12 }, send: SALSA_SEND, level: 1.3, sample: "brassTrombone", bow: BRASS_TONGUE, one: {} }),
  salPiano: P({ osc: [{ wave: "fmPiano" }, { wave: "sine", detune: 3, gain: 0.35 }], filter: { freq: 5, q: 0.6, env: 2.6, envDecay: 0.25 }, amp: { a: 0.002, d: 1.3, s: 0, r: 0.12 }, send: SALSA_SEND, level: 0.24, sample: "piano", one: PIANO_ONE, shelf: SALSA_PIANO_SHELF, phoneLift: PIANO_PHONE_LIFT }),
  salBass: P({ osc: [{ wave: "sine" }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3, q: 1, env: 1.5, envDecay: 0.1 }, amp: { a: 0.004, d: 0.9, s: 0, r: 0.08 }, send: SALSA_SEND, level: 0.85, sample: "jazzBass", one: {}, shelf: SALSA_BASS_ROUND, phoneLift: SALSA_BASS_PHONE_LIFT }),
  // D522, CHORINHO: the flute and the clarinet (the trials' recordings, tongued), the cavaquinho and the seven-string (the guitar's), the grand.
  choFlute: P({ osc: [{ wave: "sine" }, { wave: "triangle", octave: 1, gain: 0.15 }], amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.1 }, rec: { a: 0.03, d: 0.1, s: 0.92, r: 0.1 }, send: CHORO_SEND, level: 0.43, sample: "trialFlute", bow: WIND_TONGUE, one: {} }),
  choClarinet: P({ osc: [{ wave: "square", gain: 0.7 }, { wave: "sine", gain: 0.5 }], filter: { freq: 3, q: 0.7 }, amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.1 }, rec: { a: 0.03, d: 0.1, s: 0.92, r: 0.1 }, send: CHORO_SEND, level: 0.55, sample: "trialClarinet", bow: WIND_TONGUE, one: {} }),
  choCavaco: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.2 }], filter: { freq: 4, q: 0.7, env: 2, envDecay: 0.12 }, amp: { a: 0.002, d: 0.6, s: 0, r: 0.08 }, send: CHORO_SEND, level: 0.45, sample: "choroGuitar", one: {}, shelf: CHORO_CAVACO_SHELF, hp: CHORO_CAVACO_HP }),
  choPiano: P({ osc: [{ wave: "fmPiano" }, { wave: "sine", detune: 3, gain: 0.35 }], filter: { freq: 5, q: 0.6, env: 2.6, envDecay: 0.25 }, amp: { a: 0.002, d: 1.3, s: 0, r: 0.12 }, send: CHORO_SEND, level: 0.24, sample: "piano", one: PIANO_ONE, phoneLift: PIANO_PHONE_LIFT }),
  cho7: P({ osc: [{ wave: "triangle" }, { wave: "sine", gain: 0.6 }], filter: { freq: 3, q: 0.8, env: 1.5, envDecay: 0.12 }, amp: { a: 0.003, d: 0.9, s: 0, r: 0.08 }, send: CHORO_SEND, level: 0.15, sample: "choroGuitar", one: {}, phoneLift: CHORO_BASS_PHONE_LIFT }),
  // D523, ABBEY ROAD: the Gretsch on top (George's), the second electric guitar (John's), the rock piano, the picked bass
  // (Paul's); the `osc`/`amp` stand in until a recording has loaded (D190); the player's line the band's (Patch.one).
  abGuitar: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.3 }], filter: { freq: 4, q: 1, env: 2, envDecay: 0.12 }, amp: { a: 0.003, d: 1.2, s: 0, r: 0.1 }, send: ABBEY_SEND, level: 1.1, sample: "rockGuitar", one: {}, shelf: ABBEY_GUITAR_SHELF }),
  abGuitar2: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.3 }], filter: { freq: 4, q: 1, env: 2, envDecay: 0.12 }, amp: { a: 0.003, d: 1.2, s: 0, r: 0.1 }, send: ABBEY_SEND, level: 0.85, sample: "rockGuitar2", one: {} }),
  abPiano: P({ osc: [{ wave: "fmPiano" }, { wave: "sine", detune: 3, gain: 0.35 }], filter: { freq: 5, q: 0.6, env: 2.6, envDecay: 0.25 }, amp: { a: 0.002, d: 1.3, s: 0, r: 0.12 }, send: ABBEY_SEND, level: 0.29, sample: "piano", one: PIANO_ONE, shelf: ABBEY_PIANO_SHELF, phoneLift: PIANO_PHONE_LIFT }),
  abBass: P({ osc: [{ wave: "sine" }, { wave: "triangle", gain: 0.7 }], filter: { freq: 3, q: 1, env: 1.5, envDecay: 0.1 }, amp: { a: 0.004, d: 1, s: 0, r: 0.08 }, send: ABBEY_SEND * 0.4, level: 0.25, sample: "rockBass", one: {}, shelf: ROCK_BASS_WOOD, phoneLift: ROCK_BASS_PHONE_LIFT }),
  // D525, KRAUTROCK: the piano on top (the keyboard: Irmin Schmidt's), the guitar behind with its tape echo (Michael
  // Karoli's, Michael Rother's), the combo organ, the picked bass (Holger Czukay's); one dry room. Each plays its voice's notes only.
  krPiano: P({ osc: [{ wave: "fmPiano" }, { wave: "sine", detune: 3, gain: 0.35 }], filter: { freq: 5, q: 0.6, env: 2.6, envDecay: 0.25 }, amp: { a: 0.002, d: 1.3, s: 0, r: 0.12 }, send: KRAUT_SEND, level: 0.29, sample: "piano", one: PIANO_ONE, shelf: JAZZ_PIANO_SHELF, phoneLift: PIANO_PHONE_LIFT }),
  krGuitar: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.3 }], filter: { freq: 4, q: 1, env: 2, envDecay: 0.12 }, amp: { a: 0.003, d: 1.2, s: 0, r: 0.1 }, send: KRAUT_SEND, level: 0.5, sample: "rockGuitar2", one: {}, shelf: KRAUT_GUITAR_SHELF, echo: KRAUT_ECHO }),
  krOrgan: P({ osc: [{ wave: "organ" }, { wave: "square", gain: 0.12 }], filter: { freq: 3200, hz: true, q: 0.7 }, amp: { a: 0.012, d: 0.1, s: 1, r: 0.06 }, send: KRAUT_SEND, level: 0.24, one: {} }),
  krBass: P({ osc: [{ wave: "sine" }, { wave: "triangle", gain: 0.7 }], filter: { freq: 3, q: 1, env: 1.5, envDecay: 0.1 }, amp: { a: 0.004, d: 1, s: 0, r: 0.08 }, send: KRAUT_SEND * 0.4, level: 0.14, sample: "rockBass", one: {}, shelf: ROCK_BASS_WOOD, phoneLift: ROCK_BASS_PHONE_LIFT }),
  // D521, BOSSA NOVA: the flute on top (VSO2's, held on its made loop, tongued), the nylon guitar (Iowa's Raimundo, mf and
  // pp), the grand (softer, darker), the double bass pizzicato (JAZZ QUARTET's); one studio, one send, the player's line the
  // band's (Patch.one). The `osc`/`amp` stand in until a recording has loaded (D190).
  bnFlute: P({ osc: [{ wave: "sine" }, { wave: "triangle", octave: 1, gain: 0.15 }], amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.1 }, rec: { a: 0.03, d: 0.1, s: 0.92, r: 0.12 }, send: BOSSA_SEND, level: 0.43, sample: "trialFlute", bow: WIND_TONGUE, one: {} }),
  bnGuitar: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.2 }], filter: { freq: 3, q: 0.7, env: 2, envDecay: 0.15 }, amp: { a: 0.002, d: 1.2, s: 0, r: 0.1 }, send: BOSSA_SEND, level: 0.5, sample: "bossaGuitar", one: {}, phoneLift: BOSSA_GUITAR_PHONE_LIFT }),
  bnPiano: P({ osc: [{ wave: "fmPiano" }, { wave: "sine", detune: 3, gain: 0.35 }], filter: { freq: 5, q: 0.6, env: 2.6, envDecay: 0.25 }, amp: { a: 0.002, d: 1.3, s: 0, r: 0.12 }, send: BOSSA_SEND, level: 0.24, sample: "piano", one: PIANO_ONE, shelf: BOSSA_PIANO_SHELF, phoneLift: PIANO_PHONE_LIFT }),
  bnBass: P({ osc: [{ wave: "sine" }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3, q: 1, env: 1.5, envDecay: 0.1 }, amp: { a: 0.004, d: 0.9, s: 0, r: 0.08 }, send: BOSSA_SEND, level: 0.85, sample: "jazzBass", one: {}, shelf: JAZZ_BASS_WOOD, phoneLift: JAZZ_BASS_PHONE_LIFT }),
  // D546, SALSA v2 (Fania's New York, 1968-75: STUDY.md §3): the brass front line, trombone-led (Palmieri's two trombones
  // "for a heavier sound"), each note's bite (SALSA2_BITE: a hard tongue, an accent falling to 80% within 0.12 s); the tres
  // (the guitar's recordings strung as its three doubled courses: SALSA2_TRES_COURSES, the low course in octaves, the upper
  // in unison), crisp and damped; the baby bass's round "boom". Lanes of the band's chain: "horns", "tres".
  s2Trumpet: P({ osc: [{ wave: "triangle", gain: 0.8 }, { wave: "saw", gain: 0.35 }, { wave: "sine", gain: 0.4 }], filter: { freq: 3.2, q: 1, env: 2.4, envDecay: 0.2 }, amp: { a: 0.012, d: 0.12, s: 0.8, r: 0.1 }, rec: SALSA2_BITE, send: SALSA2_SEND, level: SALSA2_TRUMPET_LEVEL, sample: "brassTrumpet", bow: BRASS_TONGUE, one: {}, lane: "horns" }),
  s2Trombone: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.3 }, { wave: "sine", gain: 0.5 }], filter: { freq: 2.2, q: 0.9, env: 1.8, envDecay: 0.25 }, amp: { a: 0.012, d: 0.12, s: 0.8, r: 0.1 }, rec: SALSA2_BITE, send: SALSA2_SEND, level: 1.5, sample: "brassTrombone", bow: BRASS_TONGUE, one: {}, lane: "horns", phoneLift: BRASS_HORN_PHONE_LIFT }),
  s2Tres: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.3 }], filter: { freq: 5, q: 0.8, env: 2, envDecay: 0.08 }, amp: { a: 0.002, d: 0.5, s: 0, r: 0.06 }, send: SALSA2_SEND, level: 0.5, sample: "choroGuitar", one: { courses: SALSA2_TRES_COURSES }, shelf: SALSA2_TRES_SHELF, lane: "tres" }),
  s2Bass: P({ osc: [{ wave: "sine" }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3, q: 1, env: 1.5, envDecay: 0.1 }, amp: { a: 0.004, d: 0.6, s: 0, r: 0.06 }, send: SALSA2_SEND * 0.3, level: SALSA2_BASS_LEVEL, sample: "jazzBass", one: {}, shelf: SALSA_BASS_ROUND, phoneLift: SALSA_BASS_PHONE_LIFT, phoneExcite: SALSA2_BASS_PHONE_EXCITE }),
  // D547, BOSSA NOVA v2 (Rio and A&R New York, 1959-64: STUDY.md §4): the alto flute (Iowa's: the breathy low flute of the
  // period's arrangements), slow-tongued; the Rhodes as FM (a tine: 1:1 with a 14:1 bell transient, its index falling; the
  // Suitcase's tremolo panning at 4 Hz); the tenor saxophone subtoned (Getz's: the top rolled off); the nylon guitar's
  // thumb (its nails darkened); the double bass soft and damped. Lane of the band's chain: "keys".
  b2Flute: P({ osc: [{ wave: "sine" }, { wave: "triangle", octave: 1, gain: 0.1 }], amp: { a: 0.06, d: 0.2, s: 0.9, r: 0.16 }, rec: { a: 0.055, d: 0.2, s: 0.92, r: 0.16 }, send: BOSSA2_SEND, level: 0.62, sample: "bossaAltoFlute", bow: WIND_TONGUE, one: {}, wind: "bossaAltoFlute" }),
  b2Rhodes: P({ osc: [{ wave: "sine" }], fm: { ratio: 1, index: 1.5, to: 0.35, time: 0.4, mod2: { ratio: 14, index: 0.55, to: 0, time: 0.04 } }, filter: { freq: 5000, hz: true, q: 0.5 }, amp: { a: 0.002, d: 2.2, s: 0, r: 0.22 }, autopan: { rate: 4, depth: 0.2 }, send: BOSSA2_SEND, level: 0.14, one: {}, lane: "keys" }),
  b2Sax: P({ osc: [{ wave: "saw", gain: 0.4 }, { wave: "sine" }], filter: { freq: 2.2, q: 0.7 }, amp: { a: 0.06, d: 0.2, s: 0.9, r: 0.14 }, rec: { a: 0.06, d: 0.2, s: 0.92, r: 0.14 }, send: BOSSA2_SEND, level: 0.5, sample: "bossaSax", bow: WIND_TONGUE, one: {}, shelf: BOSSA2_SUBTONE, wind: "bossaSax" }),
  b2Guitar: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.15 }], filter: { freq: 2.5, q: 0.7, env: 1.6, envDecay: 0.15 }, amp: { a: 0.003, d: 1.2, s: 0, r: 0.12 }, send: BOSSA2_SEND, level: 0.55, sample: "bossaGuitar", one: {}, shelf: BOSSA2_THUMB, phoneLift: BOSSA_GUITAR_PHONE_LIFT }),
  b2Bass: P({ osc: [{ wave: "sine" }, { wave: "triangle", gain: 0.5 }], filter: { freq: 2.5, q: 1, env: 1.2, envDecay: 0.1 }, amp: { a: 0.006, d: 0.8, s: 0, r: 0.1 }, send: BOSSA2_SEND * 0.4, level: 1.07, sample: "jazzBass", one: {}, shelf: JAZZ_BASS_WOOD, phoneLift: JAZZ_BASS_PHONE_LIFT, phoneExcite: BOSSA2_BASS_PHONE_EXCITE }),
  // D548, CHORINHO v2 (a regional on the radio, the 1950s: STUDY.md §5): the bandolim (the steel-strung guitar's recordings
  // strung as its paired courses, a few cents apart, bright; a note held past a third of a second tremolo-picked: the
  // course re-struck at 13 Hz, its level beaten, no new pitch: CHORO2_TREMOLO), the flute tongued and bright, the clarinet
  // legato, the cavaquinho bright and short, the seven-string's baixaria. Lanes: "bandolim", "plucked".
  c2Bandolim: P({ osc: [{ wave: "pulse12" }, { wave: "triangle", gain: 0.5 }], filter: { freq: 6, q: 0.8, env: 2, envDecay: 0.06 }, amp: { a: 0.002, d: 0.5, s: 0, r: 0.05 }, send: CHORO2_SEND, level: 0.8, sample: "rockGuitar", one: { courses: CHORO2_COURSES }, motor: CHORO2_TREMOLO, shelf: CHORO2_BANDOLIM_SHELF, lane: "bandolim" }),
  c2Flute: P({ osc: [{ wave: "sine" }, { wave: "triangle", octave: 1, gain: 0.15 }], amp: { a: 0.02, d: 0.1, s: 0.9, r: 0.08 }, rec: { a: 0.02, d: 0.1, s: 0.92, r: 0.08 }, send: CHORO2_SEND, level: 0.43, sample: "trialFlute", bow: WIND_TONGUE, one: {}, shelf: CHORO2_FLUTE_SHELF, choroFlute: true }),
  c2Clarinet: P({ osc: [{ wave: "square", gain: 0.7 }, { wave: "sine", gain: 0.5 }], filter: { freq: 3, q: 0.7 }, amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.1 }, rec: { a: 0.03, d: 0.1, s: 0.92, r: 0.1 }, send: CHORO2_SEND, level: 0.55, sample: "trialClarinet", bow: WIND_TONGUE, one: {}, wind: "choroClarinet" }),
  c2Cavaco: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.2 }], filter: { freq: 4, q: 0.7, env: 2, envDecay: 0.08 }, amp: { a: 0.002, d: 0.35, s: 0, r: 0.05 }, send: CHORO2_SEND, level: 0.45, sample: "choroGuitar", one: {}, shelf: CHORO_CAVACO_SHELF, hp: CHORO_CAVACO_HP, lane: "plucked" }),
  c27: P({ osc: [{ wave: "triangle" }, { wave: "sine", gain: 0.6 }], filter: { freq: 3, q: 0.8, env: 1.5, envDecay: 0.12 }, amp: { a: 0.003, d: 0.9, s: 0, r: 0.08 }, send: CHORO2_SEND * 0.6, level: 0.19, sample: "choroGuitar", one: {}, phoneLift: CHORO_BASS_PHONE_LIFT, lane: "plucked" }),
  // D1390: GUITAR QUARTET (D1283, D1285, D1289: the owner chose round 6's clip C): Carlos Vaquero's classical guitar, the upper players on cvGuitar with the nail
  // (+1.5 dB over 3 kHz), the lower players on cvGuitarLow with the thumb (-2 dB over 2.5 kHz); the plucks a little apart (humanize); notes let ring (sampled.ts pedal).
  gqUpper: P({ osc: [{ wave: "triangle" }, { wave: "sine", gain: 0.6 }], filter: { freq: 3, q: 0.8, env: 1.5, envDecay: 0.12 }, amp: { a: 0.003, d: 0.9, s: 0, r: 0.08 }, send: CHORO2_SEND * 0.6, level: 0.19, shelf: { hz: 3000, db: 1.5 }, humanize: GQ_HUMANIZE, sample: "cvGuitar", one: {}, phoneLift: CHORO_BASS_PHONE_LIFT, lane: "plucked" }),
  gqLow: P({ osc: [{ wave: "triangle" }, { wave: "sine", gain: 0.6 }], filter: { freq: 3, q: 0.8, env: 1.5, envDecay: 0.12 }, amp: { a: 0.003, d: 0.9, s: 0, r: 0.08 }, send: CHORO2_SEND * 0.6, level: 0.19, shelf: { hz: 2500, db: -2 }, humanize: GQ_HUMANIZE, sample: "cvGuitarLow", one: {}, phoneLift: CHORO_BASS_PHONE_LIFT, lane: "plucked" }),
  // D1390 (round 2): one RECORDING per player, not one sample for three: gqUpper = Vaquero's lowest position, gqPlayer2 = the other classical guitar (choroGuitar), gqPlayer4 = the bossa nylon guitar, gqLow = Vaquero's lowest string, gqLow2 = the same strings darker (the fifth voice).
  gqPlayer2: P({ osc: [{ wave: "triangle" }, { wave: "sine", gain: 0.6 }], filter: { freq: 3, q: 0.8, env: 1.5, envDecay: 0.12 }, amp: { a: 0.003, d: 0.9, s: 0, r: 0.08 }, send: CHORO2_SEND * 0.6, level: 0.19, shelf: { hz: 3000, db: 1 }, humanize: GQ_HUMANIZE, sample: "choroGuitar", one: {}, phoneLift: CHORO_BASS_PHONE_LIFT, lane: "plucked" }),
  gqPlayer4: P({ osc: [{ wave: "triangle" }, { wave: "sine", gain: 0.6 }], filter: { freq: 3, q: 0.8, env: 1.5, envDecay: 0.12 }, amp: { a: 0.003, d: 0.9, s: 0, r: 0.08 }, send: CHORO2_SEND * 0.6, level: 0.19, shelf: { hz: 2500, db: -1.5 }, humanize: GQ_HUMANIZE, sample: "bossaGuitar", one: {}, phoneLift: CHORO_BASS_PHONE_LIFT, lane: "plucked" }),
  gqLow2: P({ osc: [{ wave: "triangle" }, { wave: "sine", gain: 0.6 }], filter: { freq: 3, q: 0.8, env: 1.5, envDecay: 0.12 }, amp: { a: 0.003, d: 0.9, s: 0, r: 0.08 }, send: CHORO2_SEND * 0.6, level: 0.19, shelf: { hz: 2000, db: -4 }, humanize: GQ_HUMANIZE, sample: "cvGuitarLow", one: {}, phoneLift: CHORO_BASS_PHONE_LIFT, lane: "plucked" }),
  // D543, KRAUTROCK v2 (STUDY.md §1): the combo organ (synthesised: comboOrgan at 8' and 4', no attack but the key's click,
  // gate-legato, the tab's vibrato off), the Moog bass (two saws 6 cents apart and a square sub through the 24 dB ladder, its
  // filter snapping 2.6 -> 1.1 kHz over 120 ms on each new note, a 30 ms glide on a joined one), the fuzz guitar (the
  // electric guitar's recordings, the lane's fuzz and dotted-eighth tape echo), the Mellotron flute (the flute's recordings
  // "on tape": a 35 ms tape attack, never tongued, each note's own wow, the lane's tape and narrow band), the phased clean
  // guitar (the Gretsch's, ringing; the lane's phaser). Each plays one of Bach's voices; nothing added.
  k2Organ: P({ osc: [{ wave: "comboOrgan" }, { wave: "comboOrgan", octave: 1, gain: 0.32 }], filter: { freq: 5200, hz: true, q: 0.6 }, chiff: { level: 0.035, time: 0.004, at: 14 }, amp: { a: 0.003, d: 0.05, s: 1, r: 0.025 }, send: KRAUT2_SEND, level: KRAUT2_LEVEL.organ, one: {}, lane: "organ" }),
  // D575, KRAUTROCK's keyboard (the owner: "a synth à la early Kraftwerk"): a Minimoog-style lead of Ralf und Florian and
  // Autobahn, synthesised: a sawtooth and a square 5 cents apart into the 24 dB ladder, its filter opening on each new note
  // (a fresh attack; a joined note no new envelope) and closing over 0.35 s to a round, singing tone; a slow drift of 3
  // cents (the oscillators' warmth), a 5-cent vibrato only after 0.45 s on a long note; no glide (every pitch Bach's own).
  k2Synth: P({ osc: [{ wave: "saw" }, { wave: "square", detune: 5, gain: 0.55 }], filter: { freq: 3.6, q: 2.2, env: 2.2, envDecay: 0.35, poles: 4 }, hp: 90, amp: { a: 0.006, d: 0.3, s: 0.82, r: 0.09 }, drift: { cents: 3, rate: 0.07 }, vib: { depth: 5, rate: 5.2, delay: 0.45 }, send: KRAUT2_SEND, level: KRAUT2_LEVEL.synth, one: {}, lane: "synth" }),
  k2Moog: P({ osc: [{ wave: "saw" }, { wave: "saw", detune: 6, gain: 0.8 }, { wave: "square", octave: -1, gain: 0.45 }], filter: { freq: 1100, hz: true, q: 1.5, env: 2.4, envDecay: 0.12, poles: 4 }, slide: 0.03, hp: 38, amp: { a: 0.008, d: 0.6, s: 0.72, r: 0.05 }, drift: { cents: 2, rate: 0.05 }, send: KRAUT2_SEND * 0.2, level: KRAUT2_LEVEL.moog, one: {}, phoneLift: KRAUT2_MOOG_PHONE_LIFT, lane: "moog" }),
  k2Fuzz: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.3 }], filter: { freq: 4, q: 1, env: 2, envDecay: 0.12 }, amp: { a: 0.003, d: 1.2, s: 0, r: 0.1 }, send: KRAUT2_SEND, level: KRAUT2_LEVEL.fuzz, sample: "rockGuitar2", one: {}, lane: "guitar" }),
  k2Tron: P({ osc: [{ wave: "sine" }, { wave: "triangle", octave: 1, gain: 0.15 }], amp: { a: 0.035, d: 0.1, s: 0.9, r: 0.1 }, rec: { a: 0.035, d: 0.1, s: 0.92, r: 0.09 }, vib: { depth: 7, rate: 0.9, delay: 0 }, send: KRAUT2_SEND, level: KRAUT2_LEVEL.tron, sample: "trialFlute", one: {}, lane: "mellotron", speaks: true }),
  k2Clean: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.3 }], filter: { freq: 4, q: 1, env: 2, envDecay: 0.12 }, amp: { a: 0.003, d: 1.2, s: 0, r: 0.1 }, send: KRAUT2_SEND * 1.5, level: KRAUT2_LEVEL.clean, sample: "rockGuitar", one: {}, lane: "clean" }),
  // D544, ABBEY ROAD v2 (STUDY.md §2): the Moog lead (saw and square through the ladder, a slow-opening filter, a 40 ms
  // portamento into a joined note: "Because"), the Gretsch through a Leslie and ADT, hard left; the Hammond (tonewheel, the
  // key click, its Leslie), hard right; the trumpet (Iowa's, tongued, ADT, the Fairchild), right; the picked bass with
  // flatwound strings (the lane's 1.6 kHz lowpass and 150 Hz bump), in the middle. No piano.
  a2Moog: P({ osc: [{ wave: "saw" }, { wave: "square", gain: 0.5 }, { wave: "saw", detune: 5, gain: 0.35 }], filter: { freq: 3.2, q: 1.8, env: 1.8, envDecay: 0.25, poles: 4 }, slide: 0.04, amp: { a: 0.025, d: 0.3, s: 0.85, r: 0.08 }, vib: { depth: 7, rate: 5.3, delay: 0.45 }, drift: { cents: 2.5, rate: 0.07 }, send: ABBEY2_SEND, level: ABBEY2_LEVEL.moog, one: {}, lane: "moog" }),
  a2Guitar: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.3 }], filter: { freq: 4, q: 1, env: 2, envDecay: 0.12 }, amp: { a: 0.003, d: 1.2, s: 0, r: 0.1 }, send: ABBEY2_SEND, level: ABBEY2_LEVEL.guitar, sample: "rockGuitar", one: {}, shelf: ABBEY_GUITAR_SHELF, lane: "guitar" }),
  a2Hammond: P({ osc: [{ wave: "tonewheel", octave: -1 }], filter: { freq: 4200, hz: true, q: 0.6, env: 1.6, envDecay: 0.06 }, chiff: { level: 0.12, time: 0.005, at: 10 }, amp: { a: 0.004, d: 0.05, s: 1, r: 0.04 }, send: ABBEY2_SEND, level: ABBEY2_LEVEL.hammond, one: {}, lane: "organ" }),
  a2Trumpet: P({ osc: [{ wave: "triangle", gain: 0.8 }, { wave: "saw", gain: 0.35 }, { wave: "sine", gain: 0.4 }], filter: { freq: 3.2, q: 1, env: 2.4, envDecay: 0.2 }, amp: { a: 0.02, d: 0.1, s: 0.9, r: 0.12 }, rec: { a: 0.015, d: 0.1, s: 0.92, r: 0.12 }, send: ABBEY2_SEND, level: ABBEY2_LEVEL.trumpet, sample: "brassTrumpet", bow: BRASS_TONGUE, one: {}, lane: "brass" }),
  a2Bass: P({ osc: [{ wave: "sine" }, { wave: "triangle", gain: 0.7 }], filter: { freq: 3, q: 1, env: 1.5, envDecay: 0.1 }, amp: { a: 0.004, d: 1, s: 0, r: 0.08 }, send: ABBEY2_SEND * 0.3, level: ABBEY2_LEVEL.bass, sample: "rockBass", one: {}, phoneLift: ROCK_BASS_PHONE_LIFT, lane: "bass", phoneExcite: ABBEY2_BASS_PHONE_EXCITE }),
  // D1261 (developer view only: BEATLES, src/touch/sound/beatles.ts): John's electric guitar (right), the rock piano on the tenor, Paul's held bass.
  a3John: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.3 }], filter: { freq: 4, q: 1, env: 2, envDecay: 0.12 }, amp: { a: 0.003, d: 1.2, s: 0, r: 0.1 }, send: ABBEY2_SEND, level: 0.85, sample: "rockGuitar2", one: {}, lane: "john" }),
  a3Keys: P({ osc: [{ wave: "fmPiano" }, { wave: "sine", detune: 3, gain: 0.35 }], filter: { freq: 5, q: 0.6, env: 2.6, envDecay: 0.25 }, amp: { a: 0.002, d: 1.3, s: 0, r: 0.12 }, send: ABBEY2_SEND, level: 0.29, sample: "piano", one: PIANO_ONE, shelf: ABBEY_PIANO_SHELF, phoneLift: PIANO_PHONE_LIFT, lane: "keys" }),
  // D1266: the third guitar of BEATLES (the owner: "three guitars of distinct characters", The End's trade): the black Hofner Club (a hollow body with its own pickups), clean
  // through a little tape, centre-left (lane hofner). It was fuzzed first (PSYCH's pedal): the owner, "it sounds horrible, not even musical, the fuzz dominated the whole
  // thing … beware of a way too distorted instrument in a polyphonic game": no fuzz now. a3Keys (the rock piano, D1262) stays, unused.
  // D1347: the third guitar is a twelve-string (the owner, 2 Dec: not the Hofner Club; the id a3Hofner stays, the seat tables name it): the Gretsch recording strung as a Rickenbacker 360/12 is: under B3 each course's octave string, from B3 the unison twin a few cents off and 4 ms late; a compressed, bright lane.
  a3Hofner: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.3 }], filter: { freq: 4, q: 1, env: 2, envDecay: 0.12 }, amp: { a: 0.003, d: 1.2, s: 0, r: 0.1 }, send: ABBEY2_SEND, level: 0.27, sample: "rockGuitar", one: { courses: TWELVE_COURSES }, lane: "twelve" }),
  // D1267: Billy Preston's Rhodes (the real jRhodes3d recording; offered on the BEATLES listening page, in no sound yet): the rock voice's seat on five voices if he picks it.
  a3Rhodes: P({ osc: [{ wave: "fmPiano" }, { wave: "sine", detune: 3, gain: 0.35 }], filter: { freq: 5, q: 0.6, env: 2.6, envDecay: 0.25 }, amp: { a: 0.002, d: 1.3, s: 0, r: 0.12 }, send: ABBEY2_SEND, level: 0.5, sample: "rhodesKeys", one: PIANO_ONE, lane: "keys" }),
  // D1348: the owner chose the twelve-string only (page Var2BToPZZtwb6aNnJULHi): the bass stays the held picked one; the new bass is the sample "paulBass" (hofnerBass/), kept for later.
  a3Bass: P({ osc: [{ wave: "sine" }, { wave: "triangle", gain: 0.7 }], filter: { freq: 3, q: 1, env: 1.5, envDecay: 0.1 }, amp: { a: 0.004, d: 1, s: 0, r: 0.08 }, send: ABBEY2_SEND * 0.3, level: ABBEY2_LEVEL.bass, sample: "rockBassHeld", one: {}, phoneLift: ROCK_BASS_PHONE_LIFT, lane: "bass", phoneExcite: ABBEY2_BASS_PHONE_EXCITE }),
  // D586, BERLIN SCHOOL. D805 (the owner: "The BERLIN preset has a lot of potential … improve it"; D800's diagnosis: the
  // lead and the sequencer nearly sines after their attacks, the string machine lost on a phone, the voices alike): rebuilt as
  // D803's CLEAR, the voices told apart by their attacks and spectra: a hollow pulse lead with a soft attack and a little
  // echo, a bright short sequencer pluck, a glassy pad (triangle and a sine an octave up) in place of the string machine, a
  // round, punchy, dry bass; seated a little wider. Held to the standing rules: the sequencer's attack 3 ms and the bass's 4
  // (CLEAR's 1 and 2 snapped at the onset in D805's renders), the lead let go as D308 asks (its release 0.06 s, CLEAR's 0.25),
  // the pad's attack 90 ms (D299: no offered sound but TOMITA's choir 100 ms or slower) and its release 0.18 s.
  // D809: the lead brighter and more present (its narrow pulse up, the filter at 9x the note), the sequencer's filter
  // envelope 1.8 (4 opened a saw's edges at the onset) and its attack 6 ms, the pad 1.8 dB down; in four and five voices the
  // lead's seat 1.2 (the lift's bass floor had left it under on a phone). (D805's CLEAR+MOTION, MODULAR's sweeps and an echo on the sequencer added, measured 0.58 less
  // distinct than CLEAR on wtc1f02, over the 0.3 allowed: not taken.)
  bsLead: P({ osc: [{ wave: "pulse50", gain: 0.6 }, { wave: "pulse25", detune: 4, gain: 0.5 }], filter: { freq: 9, q: 1.3, env: 1, envDecay: 0.2, poles: 2 }, amp: { a: 0.05, d: 0.3, s: 0.85, r: 0.06 }, vib: { depth: 5, rate: 5.4, delay: 0.4 }, drift: { cents: 2, rate: 0.09 }, send: 0.16, level: 0.5 }),
  bsSeq: P({ osc: [{ wave: "saw" }], filter: { freq: 4, q: 4, env: 1.8, envDecay: 0.1, poles: 4 }, amp: { a: 0.006, d: 0.35, s: 0.4, r: 0.06 }, drift: { cents: 2, rate: 0.13 }, send: 0.06, level: 0.36 }),
  bsStrings: P({ osc: [{ wave: "triangle" }, { wave: "sine", octave: 1, gain: 0.35 }, { wave: "triangle", detune: 7, gain: 0.5 }], amp: { a: 0.09, d: 0.4, s: 0.9, r: 0.18 }, vib: { depth: 3, rate: 4.4, delay: 0.6 }, drift: { cents: 2, rate: 0.07 }, send: 0.1, level: 0.34 }),
  bsBass: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.8 }, { wave: "sine", octave: -1, gain: 0.3 }], filter: { freq: 2600, hz: true, q: 0.9 }, drive: 0.5, hp: 40, amp: { a: 0.004, d: 0.22, s: 0.45, r: 0.05 }, drift: { cents: 2, rate: 0.05 }, send: 0, level: 0.28 }),
  // D1810, BERLIN MINIMAL (the owner, 5 Dec: BERLIN SCHOOL "is a discotheque"; minimal techno wanted): sparse and dry. A hollow
  // pulse lead whose filter breathes slowly, a short filtered "dub" stab for the inner voices (its echo the preset's space), a
  // dark pad, a deep sine-and-triangle sub bass. Every voice plays its written notes: the character is in the timbres, not in added notes.
  mnLead: P({ osc: [{ wave: "pulse25", gain: 0.7 }, { wave: "sine", gain: 0.4 }], filter: { freq: 3.2, q: 2.2, env: 1.6, envDecay: 0.14, poles: 2, sweep: { rate: 0.07, octaves: 0.55 } }, amp: { a: 0.012, d: 0.25, s: 0.8, r: 0.07 }, drift: { cents: 2, rate: 0.08 }, send: 0.2, level: 0.46 }),
  mnSeq: P({ osc: [{ wave: "saw" }, { wave: "pulse50", detune: 6, gain: 0.5 }], filter: { freq: 2.2, q: 5, env: 2.2, envDecay: 0.08, poles: 4, sweep: { rate: 0.05, octaves: 0.7 } }, amp: { a: 0.004, d: 0.18, s: 0.15, r: 0.1 }, drift: { cents: 2, rate: 0.11 }, send: 0.28, level: 0.36 }),
  mnPad: P({ osc: [{ wave: "triangle" }, { wave: "saw", detune: 5, gain: 0.35 }], filter: { freq: 2.4, q: 1.2, poles: 2, sweep: { rate: 0.03, octaves: 0.5 } }, amp: { a: 0.09, d: 0.4, s: 0.9, r: 0.2 }, drift: { cents: 2, rate: 0.06 }, send: 0.22, level: 0.3 }),
  mnBass: P({ osc: [{ wave: "sine" }, { wave: "triangle", gain: 0.45 }, { wave: "sine", octave: -1, gain: 0.35 }], filter: { freq: 900, hz: true, q: 0.8 }, drive: 0.25, hp: 36, amp: { a: 0.006, d: 0.3, s: 0.6, r: 0.06 }, drift: { cents: 1, rate: 0.05 }, send: 0, level: 0.3 }),
  // D1811, DETROIT TECHNO: warmer and soulful. A bright saw-and-pulse lead (open filter, a little glide-like vibrato), a
  // detuned-saw chord-stab voice, a lush string pad, a punchy analog bass (saw and square, filter snap).
  dtLead: P({ osc: [{ wave: "saw", gain: 0.7 }, { wave: "pulse50", detune: 7, gain: 0.5 }], filter: { freq: 5, q: 1.6, env: 1.8, envDecay: 0.2, poles: 2 }, amp: { a: 0.02, d: 0.3, s: 0.85, r: 0.09 }, vib: { depth: 6, rate: 5.2, delay: 0.35 }, drift: { cents: 3, rate: 0.1 }, send: 0.18, level: 0.4 }),
  dtSeq: P({ osc: [{ wave: "saw" }, { wave: "saw", detune: 11, gain: 0.8 }, { wave: "saw", detune: -11, gain: 0.8 }], filter: { freq: 3, q: 2, env: 2, envDecay: 0.14, poles: 4 }, amp: { a: 0.01, d: 0.4, s: 0.5, r: 0.12 }, send: 0.14, level: 0.26 }),
  dtStrings: P({ osc: [{ wave: "saw" }, { wave: "saw", detune: 9, gain: 0.8 }, { wave: "saw", detune: -9, gain: 0.8 }, { wave: "triangle", octave: 1, gain: 0.25 }], filter: { freq: 2.8, q: 0.9, poles: 2, sweep: { rate: 0.04, octaves: 0.4 } }, amp: { a: 0.09, d: 0.4, s: 0.9, r: 0.22 }, vib: { depth: 3, rate: 4.6, delay: 0.6 }, drift: { cents: 3, rate: 0.07 }, send: 0.16, level: 0.26 }),
  dtBass: P({ osc: [{ wave: "saw" }, { wave: "square", gain: 0.5 }, { wave: "sine", octave: -1, gain: 0.4 }], filter: { freq: 1500, hz: true, q: 1.6, env: 1.6, envDecay: 0.12 }, drive: 0.5, hp: 38, amp: { a: 0.003, d: 0.2, s: 0.5, r: 0.05 }, drift: { cents: 2, rate: 0.05 }, send: 0, level: 0.28 }),
  // D1898 (lead designer, prototypes for the owner's ear; SOUNDS.md D1896). MINIMAL after Plastikman: two 303s and a blip, no pad.
  // The 303: a resonant 4-pole low-pass whose envelope snaps shut on every note, mild drive, a glide only into notes the score
  // already joins (D302). No accent: loudness is never tied to the score.
  acidTop: P({ osc: [{ wave: "sine" }, { wave: "sine", octave: 1, gain: 0.15 }], filter: { freq: 6, q: 0.7 }, amp: { a: 0.002, d: 0.18, s: 0.25, r: 0.06 }, send: 0.42, level: 0.5 }),
  acid303sq: P({ osc: [{ wave: "square" }], filter: { freq: 1.3, q: 7, env: 2.6, envDecay: 0.07, poles: 4 }, drive: 0.8, slide: 0.06, amp: { a: 0.003, d: 0.3, s: 0.7, r: 0.03 }, send: 0.12, level: 0.34 }),
  acidStab: P({ osc: [{ wave: "pulse25" }, { wave: "sine", gain: 0.3 }], filter: { freq: 2, q: 2, env: 1.5, envDecay: 0.06, poles: 2 }, amp: { a: 0.003, d: 0.12, s: 0.2, r: 0.05 }, send: 0.3, level: 0.36 }),
  acid303: P({ osc: [{ wave: "saw" }], filter: { freq: 2.2, q: 6, env: 2.4, envDecay: 0.09, poles: 4 }, drive: 0.9, slide: 0.06, hp: 36, amp: { a: 0.003, d: 0.3, s: 0.7, r: 0.03 }, send: 0.05, level: 0.32 }),
  // EDM: a supersaw lead (seven saws spread), a pluck, a detuned chord saw (attack under 0.1 s, D299), a clean sub with a saw edge.
  // D1898: a centre sine and a narrower spread: the seven beating saws hid the fundamental (machine check 2 heard it an octave high).
  edmLead: P({ osc: [{ wave: "sine", gain: 1.6 }, { wave: "saw" }, { wave: "saw", detune: 9, gain: 0.7 }, { wave: "saw", detune: -9, gain: 0.7 }, { wave: "saw", detune: 18, gain: 0.45 }, { wave: "saw", detune: -18, gain: 0.45 }, { wave: "saw", detune: 27, gain: 0.3 }, { wave: "saw", detune: -27, gain: 0.3 }], filter: { freq: 4, q: 0.7, poles: 2 }, amp: { a: 0.006, d: 0.2, s: 0.85, r: 0.12 }, autopan: { rate: 0.1, depth: 0.15 }, send: 0.22, level: 0.2 }),
  edmPluck: P({ osc: [{ wave: "saw" }, { wave: "pulse50", detune: 7, gain: 0.5 }], filter: { freq: 2, q: 1.8, env: 3, envDecay: 0.09, poles: 4 }, amp: { a: 0.002, d: 0.22, s: 0.12, r: 0.08 }, send: 0.3, level: 0.38 }),
  edmChord: P({ osc: [{ wave: "saw" }, { wave: "saw", detune: 10, gain: 0.8 }, { wave: "saw", detune: -10, gain: 0.8 }], filter: { freq: 3, q: 0.9, poles: 2 }, amp: { a: 0.05, d: 0.3, s: 0.8, r: 0.15 }, send: 0.25, level: 0.26 }),
  edmBass: P({ osc: [{ wave: "sine" }, { wave: "saw", gain: 0.45 }], filter: { freq: 1400, hz: true, q: 0.9 }, drive: 0.4, hp: 34, amp: { a: 0.004, d: 0.25, s: 0.75, r: 0.05 }, send: 0, level: 0.32 }),
  // SYNTH POP after New Order: a Prophet-type lead, Peter Hook's high picked bass (the rock bass recording, within a four-string's
  // E1-G4, played as a bassist plays: no slides), a Solina string machine, a short sequenced square bass.
  spLead: P({ osc: [{ wave: "saw" }, { wave: "saw", detune: 6, gain: 0.85 }, { wave: "saw", detune: -6, gain: 0.85 }], filter: { freq: 4, q: 1.4, env: 1.4, envDecay: 0.2, poles: 4 }, amp: { a: 0.008, d: 0.3, s: 0.8, r: 0.1 }, vib: { depth: 4, rate: 5, delay: 0.4 }, send: 0.2, level: 0.34 }),
  spHook: P({ osc: [{ wave: "saw", gain: 0.5 }, { wave: "triangle" }], filter: { freq: 3, q: 1, env: 1.5, envDecay: 0.12 }, amp: { a: 0.003, d: 0.9, s: 0.3, r: 0.1 }, phaser: { rate: 0.4, lo: 600, hi: 2400 }, send: 0.18, level: 0.75, sample: "rockBass", one: {}, shelf: ROCK_BASS_WOOD, phoneLift: ROCK_BASS_PHONE_LIFT, compass: { lo: 28, hi: 67 } }),
  spStrings: P({ osc: [{ wave: "saw" }, { wave: "saw", detune: 8, gain: 0.8 }, { wave: "saw", detune: -8, gain: 0.8 }], filter: { freq: 2.6, q: 0.8, poles: 2 }, amp: { a: 0.07, d: 0.4, s: 0.9, r: 0.25 }, phaser: { rate: 0.25, lo: 400, hi: 1800 }, send: 0.25, level: 0.28 }),
  spBass: P({ osc: [{ wave: "square" }, { wave: "sine", octave: -1, gain: 0.4 }], filter: { freq: 2.5, q: 2, env: 1.8, envDecay: 0.08, poles: 4 }, drive: 0.3, hp: 36, amp: { a: 0.003, d: 0.18, s: 0.45, r: 0.04 }, send: 0, level: 0.32 }),
  // D588, VAUDEVILLE (VAUD_SEND): the xylophone struck (its recordings, VSCO's), the clarinet held (VSCO's, CHORINHO's), the
  // bassoon with its short notes (Iowa's, ZELENKA TRIO's, the compass and the tongue), the bass trombone (Iowa's, BACH BRASS's).
  vdXylo: P({ osc: [{ wave: "sine" }, { wave: "sine", octave: 2, gain: 0.25 }], amp: { a: 0.001, d: 0.5, s: 0, r: 0.08 }, send: VAUD_SEND, level: 0.75, sample: "vaudXylo", one: {} }),
  vdClarinet: P({ osc: [{ wave: "square", gain: 0.7 }, { wave: "sine", gain: 0.5 }], filter: { freq: 3, q: 0.7 }, amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.08 }, rec: { a: 0.025, d: 0.1, s: 0.92, r: 0.08 }, send: VAUD_SEND, level: 0.55, sample: "trialClarinet", bow: WIND_TONGUE, one: {}, wind: "ragtimeClarinet" }),
  vdBassoon: P({ osc: [{ wave: "reed" }, { wave: "sine", gain: 0.6 }], filter: { freq: 2.4, q: 1, env: 1.3, envDecay: 0.1 }, amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.08 }, rec: { a: 0.025, d: 0.1, s: 0.95, r: 0.08 }, send: VAUD_SEND, level: 0.3, sample: "trioBassoon", bow: TRIO_TONGUE, one: {}, phoneLift: TRIO_BASSOON_PHONE_LIFT, compass: TRIO_COMPASS.bassoon }),
  vdTuba: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.3 }, { wave: "sine", gain: 0.5 }], filter: { freq: 2, q: 0.9, env: 1.6, envDecay: 0.25 }, amp: { a: 0.02, d: 0.1, s: 0.9, r: BRASS_BASS_R }, rec: { a: 0.018, d: 0.1, s: 0.92, r: BRASS_BASS_R }, send: VAUD_SEND * 0.5, level: 1.1, sample: "brassBass", bow: BRASS_TONGUE, one: {}, phoneLift: BRASS_BASS_PHONE_LIFT, phoneHp: BRASS_BASS_PHONE_HP }),
  // D1263, ACCORDION (a concert accordion, as a classical accordionist plays Bach: Thuriot's and Telari's Goldberg Variations, Stefaniak's
  // doctoral thesis on early music on the accordion, Gdansk 2025): free reeds (SHAPES.freeReed, a reed's rich spectrum), the reeds
  // speaking a little flat and settling within a few hundredths of a second; no key-click: the bellows' air, a soft attack and an
  // even tone. The registers as an accordionist draws them: the CLARINET (one 8' reed, no tremolo: the transparent register a
  // keyboard work asks for, `accClar`), the MASTER (16', 8' and 4' reeds together, the full texture: `accMaster`), the MUSETTE (two 8'
  // reeds a few cents apart and the 16': the French sound, `accMusette`); the left hand's reeds (the bass voice an octave under the
  // right's own 8': `accBass`).
  accClar: P({ osc: [{ wave: "freeReed" }], filter: { freq: 3.4, q: 0.6 }, amp: { a: 0.03, d: 0.1, s: 0.95, r: 0.07 }, scoop: { cents: -14, time: 0.018 }, drift: { cents: 1.5, rate: 0.09 }, send: ACC_SEND, level: 0.5, one: {} }),
  accMaster: P({ osc: [{ wave: "freeReed", octave: -1, gain: 0.5 }, { wave: "freeReed" }, { wave: "freeReed", octave: 1, gain: 0.45 }], filter: { freq: 3.4, q: 0.6 }, amp: { a: 0.032, d: 0.1, s: 0.95, r: 0.07 }, scoop: { cents: -14, time: 0.018 }, drift: { cents: 1.5, rate: 0.09 }, send: ACC_SEND, level: 0.38, one: {} }),
  accMusette: P({ osc: [{ wave: "freeReed", octave: -1, gain: 0.4 }, { wave: "freeReed", detune: -8, gain: 0.8 }, { wave: "freeReed", detune: 8, gain: 0.8 }], filter: { freq: 3.4, q: 0.6 }, amp: { a: 0.032, d: 0.1, s: 0.95, r: 0.07 }, scoop: { cents: -14, time: 0.018 }, drift: { cents: 1.5, rate: 0.09 }, send: ACC_SEND, level: 0.4, one: {} }),
  accBass: P({ osc: [{ wave: "freeReed", octave: -1, gain: 0.6 }, { wave: "freeReed" }], filter: { freq: 2.6, q: 0.6 }, amp: { a: 0.035, d: 0.1, s: 0.95, r: 0.08 }, scoop: { cents: -14, time: 0.02 }, drift: { cents: 1.5, rate: 0.09 }, send: ACC_SEND * 0.5, level: 0.55, one: {} }),
  // D1898 FORRÓ (lead designer, for the owner's ear): the accordion as Dominguinhos draws it, two 8' reeds near unison (a few cents,
  // no musette beat) and the bellows' light shake, brighter than the concert CLARINET; one reed on the inner voice; the bass an
  // upright plucked (modern forró bands). A real instrument: the bellows' attack, no slides.
  foAcc: P({ osc: [{ wave: "freeReed" }, { wave: "freeReed", detune: 3, gain: 0.85 }], filter: { freq: 4.5, q: 0.6 }, amp: { a: 0.025, d: 0.1, s: 0.95, r: 0.07 }, trem: { depth: 0.06, rate: 5.5 }, scoop: { cents: -12, time: 0.016 }, drift: { cents: 1.5, rate: 0.09 }, send: ACC_SEND, level: 0.44, one: {} }),
  foAccIn: P({ osc: [{ wave: "freeReed" }], filter: { freq: 3.8, q: 0.6 }, amp: { a: 0.028, d: 0.1, s: 0.95, r: 0.07 }, scoop: { cents: -12, time: 0.016 }, drift: { cents: 1.5, rate: 0.09 }, send: ACC_SEND, level: 0.48, one: {} }),
  foBass: P({ osc: [{ wave: "sine" }, { wave: "triangle", gain: 0.5 }], filter: { freq: 2.5, q: 1, env: 1.2, envDecay: 0.1 }, amp: { a: 0.006, d: 0.8, s: 0, r: 0.1 }, send: ACC_SEND * 0.4, level: 1, sample: "jazzBass", one: {}, shelf: JAZZ_BASS_WOOD, phoneLift: JAZZ_BASS_PHONE_LIFT }),
  // D589, FLUTE & HARP (SEA_SEND): the alto flute held (BOSSA NOVA's recordings), the harp plucked (VSCO's), the consort's viola and cello.
  seaFlute: P({ osc: [{ wave: "sine" }, { wave: "triangle", octave: 1, gain: 0.1 }], amp: { a: 0.06, d: 0.2, s: 0.9, r: 0.18 }, rec: { a: 0.055, d: 0.2, s: 0.92, r: 0.18 }, send: SEA_SEND, level: 1.3, sample: "bossaAltoFlute", bow: WIND_TONGUE, one: {}, wind: "harpAltoFlute" }),
  seaHarp: P({ osc: [{ wave: "triangle" }, { wave: "sine", octave: 1, gain: 0.2 }], amp: { a: 0.002, d: 1.5, s: 0, r: 0.25 }, send: SEA_SEND, level: 0.4, phoneLift: { hz: 800, db: 6 }, phoneHp: 110, sample: "seaHarp", one: { span: 0.2, lo: 28, hi: 101, cents: 0.6 } }),
  seaViola: P({ osc: [{ wave: "saw", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3.2, q: 0.8, env: 1.6, envDecay: 0.15 }, amp: { a: 0.06, d: 0.2, s: 0.9, r: 0.16 }, rec: { a: 0.06, d: 0.2, s: 0.9, r: 0.16 }, send: SEA_SEND, level: 0.45, sample: "consortViola", bow: STRING_BOW, one: {} }),
  seaCello: P({ osc: [{ wave: "saw", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3, q: 0.8, env: 1.6, envDecay: 0.15 }, amp: { a: 0.06, d: 0.2, s: 0.9, r: 0.16 }, rec: { a: 0.06, d: 0.2, s: 0.9, r: 0.16 }, send: SEA_SEND * 0.8, level: 0.3, sample: "consortCello", bow: STRING_BOW, one: {}, phoneLift: CELLO_PHONE_LIFT }),
  // D590, ORCHESTRA & ORGAN (ORCH_SEND): the string quartet (the consort's recordings) on the lines, each carrying its doubling
  // parts by stage (ContinuoPart.from, stage.ts): the first violin oboe I, the second oboe II (Bach's pair; a clarinet would take the
  // sound past 25 MB), the viola the horn, the
  // cello the bassoon; at the last stage every line the organ's principals, the bass its pedal, in the winds' place (the
  // organ takes their parts: a phone's cap of 18 sustained notes, D249, held at three sounds a voice).
  orViolin1: P({ osc: [{ wave: "saw", gain: 0.7 }, { wave: "sine", gain: 0.6 }], filter: { freq: 4.5, q: 0.7, env: 1.4, envDecay: 0.2 }, amp: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, rec: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, send: ORCH_SEND, level: 0.5, sample: "consortViolin", bow: STRING_BOW, one: {}, continuo: [stagePart(OR_OBOE, ORCH_STAGE_DB.winds, 1, -0.12, 3), stagePart(OR_ORGAN, ORCH_STAGE_DB.organ, 3, 0)] }),
  orViolin2: P({ osc: [{ wave: "saw", gain: 0.7 }, { wave: "sine", gain: 0.6 }], filter: { freq: 4.5, q: 0.7, env: 1.4, envDecay: 0.2 }, amp: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, rec: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, send: ORCH_SEND, level: 0.5, sample: "consortViolin", bow: STRING_BOW, one: {}, continuo: [stagePart(OR_OBOE, ORCH_STAGE_DB.winds, 2, 0.1, 3), stagePart(OR_ORGAN, ORCH_STAGE_DB.organ, 3, 0)] }),
  orViola: P({ osc: [{ wave: "saw", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3.2, q: 0.8, env: 1.6, envDecay: 0.15 }, amp: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, rec: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, send: ORCH_SEND, level: 0.5, sample: "consortViola", bow: STRING_BOW, one: {}, continuo: [stagePart(OR_HORN, ORCH_STAGE_DB.horn, 2, 0.16, 3), stagePart(OR_ORGAN, ORCH_STAGE_DB.organ, 3, 0)] }),
  orCello: P({ osc: [{ wave: "saw", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3, q: 0.8, env: 1.6, envDecay: 0.15 }, amp: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, rec: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, send: ORCH_SEND, level: 0.4, sample: "consortCello", bow: STRING_BOW, one: {}, phoneLift: CELLO_PHONE_LIFT, continuo: [stagePart(OR_BASSOON, ORCH_STAGE_DB.winds, 1, 0.08, 3), stagePart(OR_PEDAL, ORCH_STAGE_DB.pedal, 3, 0)] }),
  // D1270 (trial): CAPELLA's singers and orchestra (capella.ts).
  ...CAPELLA_PATCHES,
} satisfies Record<string, Patch>;

export type PatchId = keyof typeof PATCHES;
