/** Play, voicing and envelope types; held notes. Moved from chip.ts (code audit, Phase 2, D1135); move only. */
import type { GiveWay, Patch } from "../sound.ts";
import type { HoldMode } from "../touch-expr.ts";
import type { Registered } from "../registration.ts";
import type { Colour } from "../colour.ts";
import type { GuitarPlay } from "../guitar.ts";
import type { HandsPlay } from "../synth-hands.ts";
import type { Sounding } from "./damping.ts";
import type { Timbre } from "./timbre.ts";
import type { SungSyllable } from "../vox.ts";

/** D210: a note not yet ended: when it began, whether it is the player's, whether it was let go to make room. */
export type Live = { at: number; until: number; end: number; lead: boolean; stolen: boolean; sd: Sounding; w: number; spare?: number };

export interface Voicing {
  timbre: Timbre;
  /** D177: the voice's instrument in the ensemble chosen (none: the classic chip sound). */
  patch?: Patch | null;
  /** -1 (left) to 1 (right). */
  pan: number;
  /** The voice's level (1 for every voice since D169). */
  gain: number;
  /** D432: the lowest voice of several (CLASSIC CHIP's triangle, or its phone pulse; GAME BOY's wave bass): never volume-stepped. */
  bass?: boolean;
}

/** How the player's own note sounds (D171): the Synth holds steady while the thumb stays down; the Piano dies away as it is held and is damped when let go. */
export type Envelope = "synth" | "piano" | "dulcimer";

export interface Play {
  envelope?: Envelope;
  /**
   * Joined to the note before without a new attack (that note is still held). D302: on every sound: no
   * fresh attack transient (the level comes in under the note before as it goes, over 15-20 ms; no
   * filter or FM-index burst, no chiff, no scoop, no consonant); a plucked or struck note is plucked
   * anyway (a harpsichord joins by holding the note before: `tie`).
   */
  legato?: boolean;
  /** D1172: a trill's key-downs on this note (s): its level open from `on`, shut at `off` (unset: held to the note's end); `gateTau` the opening's and the closing's time constants. */
  gates?: { on: number; off?: number }[];
  gateTau?: { a: number; r: number };
  /** D1172: a lip trill's pitch moves (s, cents from the note written), each a glide of `stepGlide` s, the level dipping `dipDb` at each of `dips` (s). */
  steps?: { at: number; cents: number }[];
  stepGlide?: number;
  dips?: number[];
  dipDb?: number;
  /** D1172: an organ note's side of the case set (-1, 1), not the pitch's own: a trill's two pipes heard where its main note is. */
  pipeSide?: number;
  /** D1164: an organist's trill note (a key pressed while the other is let go): its pipe entered past the recording's slow build, a short soft onset. */
  trillKey?: boolean;
  /**
   * D424: joined as a slur (SET-AND-RELEASE, a slide): with `legato`, a bowed string's same bow, no new
   * stroke (Patch.bow skipped: the recording entered past its attack, 0.25 s, as a slur's).
   */
  slur?: boolean;
  /**
   * D429: the band's bowed note joined from the one before as a NEW BOW (STRING_BOW_CHANGE's bite and accent,
   * as the player's two-thumb join), not D358's soft stroke.
   */
  bowChange?: boolean;
  /** D1182 (MECH.windArt): a wind's joined note given a soft legato tongue (wind-art.ts SOFT: the baroque "ru", a classical player's legato tongue), not its full tongue. */
  softTongue?: boolean;
  /**
   * D1055 (MECH.bow, THE NEW LAB): the player's held bowed note is bowed (src/touch/bow.ts): its colour (the pp, mf and ff
   * recordings, SampledInstrument.bowLayers) and its bow changes follow the thumb (Sounding.bow); the number the colour it starts
   * at (0 today's; a join that carries the bow on, the bow's). Unset: not bowed, every note as before. D1016's contact point is not
   * applied to a bowed note (the bow replaces it).
   */
  bow?: number;
  /** D1470 (MECH.freeBow): a bowed note's starting level, dB against today's (its line's, or a slur's carried); the bow then sets it (Sounding.bow "level"). */
  bowDb?: number;
  /** D429: the band's bowed note giving way, at the next note's onset (its end less `tie`), as a bow change or a slur (giveWay). */
  give?: GiveWay;
  /**
   * D420: an organ note already sounding, taken up again under a new registration (a piston pressed
   * while the key is held): its pipes enter joined (no new chiff: the ranks held on keep speaking),
   * even where a pipe would speak anew (`piped`).
   */
  retake?: boolean;
  /**
   * D302: joined to the next note: held at its level to its end (the next note's onset and a little
   * over), let go over the last `tie` s (the crossfade into the next), not released before it as a
   * note's own release would (it left a gap or a dip of 40-120 ms between joined notes).
   */
  tie?: number;
  /** D302: joined from this pitch (MIDI): a singing voice glides from it (VOCAL SYNTH; the rest ignore it). */
  from?: number;
  /** D1072: a recorded note entering `cents` off its pitch and gliding to it (an exponential approach, time constant `tau` s): a bowed string's slide into the note. */
  glideIn?: { cents: number; tau: number };
  /** D302: the last note before a rest (a phrase's end): a singing voice falls off it (VOCAL SYNTH). */
  final?: boolean;
  /**
   * D304: detached or staccato by a reading's mark: its gap heard on every sound (a plucked synthesized
   * note damped in 30 ms, a held recording's release done by its written end). Without it a note ends
   * as before D302 (the damper 80 ms, the release from the written end): the default playing.
   */
  apart?: boolean;
  /** A level for this note alone (1: as the voice). */
  level?: number;
  /** The note can be muffled after it starts (the testbench, D175: a gesture judged wrong). */
  muffleable?: boolean;
  /** D177, the touch's expression: brightness (-1 dark to 1 bright), softness of the attack (0 to 1), an accent (0 to 1). */
  bright?: number;
  soft?: number;
  accent?: number;
  /** D179: the player's own voice: it never dies away quickly, stands a little forward, has a touch of chorus and vibrato. */
  lead?: boolean;
  /**
   * D1088 → D1096: a note the cap lets go before the others, by priority (the higher first, the oldest of its priority): 2 a doubling
   * instrument's (BandVoice.as: its voice sounds the same note), 1 an accompanying instrument's in a big chorus (families.ts SPARE_*).
   * None: a sung voice, the continuo, anything of a smaller piece; the player's own (`lead`) is never let go.
   */
  spare?: number;
  /**
   * D720, MY FUGUE: a take of the player's played back as one voice of several: its sound the lead's as it was
   * recorded, but routed as the band's (not the player's own bus, whose lift and balance are the live voice's).
   */
  asBand?: boolean;
  /** D181, ORGANO PLENO: the note doubled an octave above and below, as on an organ's full stops. */
  pleno?: boolean;
  /** D182: a trill: the note alternating with the step above, about eight times a second. */
  trill?: boolean;
  /**
   * D213, the subject's colour (subject-fx.ts): a high shelf in dB (+ brighter, - duller; a timbre, not
   * a level), a crisper attack (0 to 1: a brief extra lift of the shelf, a quicker rise), a vibrato in
   * cents (a plucked note only a shimmer of 3), more room (a send to the reverb, 0 to 1), a detune in cents.
   */
  tone?: number;
  crisp?: number;
  vib?: number;
  room?: number;
  detune?: number;
  /** D223: where the note joins the sound in place of its bus (D299: no longer used by BLUETOOTH MODE). */
  into?: AudioNode;
  /** Atlas LISTEN's mixer: the voice index whose strip this band note joins (set only while the mixer is off its default). */
  mixVoice?: number;
  /** D252: false: not doubled by the coupling (the coupling's own notes). */
  couple?: boolean;
  /**
   * D311, the player's touch across its bar, as strength (0 the soft side, 1 the strong: touch-expr.ts STRONG_SIDE):
   * where it landed shapes the attack (Chip.note turns it into the fields below, by the preset's family),
   * and the note answers Sounding.shape (a sideways move while held). Unset: no expression (the band's notes).
   */
  touch?: number;
  /** D311: the piano's recording (layer 7 "soft", layer 12 "firm"), whatever the level. */
  layer?: "soft" | "firm" | "hard";
  /** D311: a lowpass on the note (Hz): the harpsichord's lute stop, the organ's echo manual, a singer's closed vowel. */
  lp?: number;
  /** D311: the harpsichord's lute (buff) stop: a muted, shorter pluck. */
  lute?: boolean;
  /** D349: PIPE ORGAN's echo manual (the player's touch): the note on the second manual's soft flutes. */
  echo?: boolean;
  /** D311: a pulse voice's width (0.125, 0.25, 0.5: thin, hollow, square; the SID's any between: `pwContinuous`). */
  pw?: number;
  pwContinuous?: boolean;
  /** D311: MEGA FM: the FM index scaled (the timbre throughout). */
  fmScale?: number;
  /** D311: BLEEPS AND BLOOPS: the mallet's hardness: the strike's FM burst and filter opening scaled. */
  strike?: number;
  /** D311: VOCAL SYNTH: the vowel, 0 closed (toward o or u) to 1 open (0.5 as the voice sings it). */
  open?: number;
  /** D311: how the note answers a held sideways move (set by Chip.note from `touch`). */
  hold?: HoldMode;
  /** D322: the harpsichord's registration: a second 8' choir and the 4' plucked with the note (registration.ts). */
  choirs?: Registered["choirs"];
  /**
   * D339: the piano's level as struck, dB (the band's: practice.ts pianoLevels; the player's: from
   * Play.level): a recording struck harder is brighter, not only louder (SampledInstrument.velTone).
   */
  vel?: number;
  /**
   * D339, the player's piano: the note's place in its legato group (0: struck after a gap, the group's
   * first; 1: the second, struck while the first still sounded; 2: later). A group's later note let go
   * before the next is a slur's end (released as a hand lifts: SampledInstrument.damper `slur`).
   */
  group?: number;
  /** D355: the band's colour here, by the piece's colour plan for the sound (colour.ts); never on the player's note. */
  colour?: Colour;
  /** D385: the piano's dampers this many times slower (a palette's half pedal; a trill's half-seated dampers, both strings ringing). */
  dampMul?: number;
  /** D1880: a plucked note's release time constant (s) in place of the instrument's pedal (SampledInstrument.pedal): the harpist's hand stopping a string left ringing (harp-ring.ts). */
  dampTau?: number;
  /** D385: the room's send scaled (a palette: drier for leggiero, larger for grave). */
  roomMul?: number;
  /**
   * D576: a second instrument in unison with this note (BACH BRASS's entries doubled: band-growth.ts), `level` of it, at
   * its own seat (`pan`), `late` s after (two players); the band's note and the player's alike, by the note's place alone.
   */
  unison?: { patch: Patch; level: number; late?: number; pan?: number; detune?: number };
  /** D385: the player's line on the piano: the reading's level here (dB about the middle), the touch's zone added (touch-expr.ts landing). */
  lineDb?: number;
  /** D426: a slid note on the piano (the hairpin slide): its level continuous across the strip (touch-expr.ts pianoHairpinDb), not the zones. */
  hairpin?: boolean;
  /** D385: the player's note is a reading's accent (">" +4, "^" +6 dB): what the strong zone gives it. */
  accentDb?: number;
  /** D385: a trill's note: the other pitch of its alternation; where both would sound one recording, this one takes the other neighbouring recording (no shared hammer). */
  altSample?: number;
  /**
   * D935: read the note from this recording of its set (MIDI), not the nearest, where it is one and within the set's
   * guard (maxShift): the intro's piano kept off recordings that die away quickly (C4's soft layer drops 30 dB in 1.6 s).
   */
  fromSample?: number;
  /** TRIAL (sound.ts registerAll): the printed level here (dB): the harpsichord's or the organ's registration terraced by it (registration.ts terraceStops). */
  terrace?: number;
  /** TRIAL: the hairpins' and the palette's dB here: a small brightness (sound.ts swellToneDb). */
  swell?: number;
  /** D2008 (the family lift, organ): the stops the PLAYER's note takes for a stretch, one registration from entry to rest (colour.ts bandRegistration). */
  famReg?: import("../registration.ts").StopId[];
  /**
   * D504: the basso continuo joins this note (Patch.continuo), by the piece's continuo script where the note
   * starts (trio.ts ContinuoScript: the music's structure, never the player's score); "strong": on a strong beat
   * (the harpsichord's octave below too). Unset: the bass alone.
   */
  continuo?: "on" | "strong";
  /**
   * D590: the stage of the piece's form where the note starts (stage.ts StageScript: the music's structure, never the
   * player's score): a staged sound's doubling parts (ContinuoPart.from) join it from their stage on. Unset: none join.
   */
  stage?: number;
  /**
   * D502, BACH BRASS's brassiness (0 mellow: the piano recording, darker; 1 blazing: the forte, brighter, a presence
   * shelf): the player's from the landing (touch-expr.ts landing "brass"); unset, the band's from its reading's level
   * (Play.vel: touch-expr.ts brassOf). Only an instrument with two layers (SampledInstrument.blend) hears it.
   */
  brass?: number;
  /**
   * D1061-D1065 (MECH.guitar, MECH.tilt; set by the game's touchNote, guitaring.ts): the player's guitar note played by the
   * guitarist's hands (guitar.ts): the landing the pick's place (Play.pick), the sideways push a bend (Sounding.bend), a hard pick
   * (Sounding.guitar), a join's hammer-on or pull-off (`lh`), PSYCH's stompbox and the amp's feedback. Unset: as before (D1014).
   */
  guitar?: GuitarPlay;
  /**
   * D1158-D1159 (MECH.synth, the developer view only; set by the game's touchNote, synthing.ts): the player's note on a synthesizer or
   * a chip played by the thumb's hands (synth-hands.ts): the flick the attack's bite, the push the tone knob, the shake the motion
   * (Sounding.synth). Unset: as before (D311).
   */
  hands?: HandsPlay;
  /** D1061: the pick's place (0 near the neck, the soft edge .. 1 near the bridge, the strong edge), from the landing (landed). */
  pick?: number;
  /**
   * D1270 (trial), CAPELLA's singers (vox.ts): the syllable this note sings: its vowel (the recording set), and whether the note
   * begins it (`first`: its onset consonants sung before the beat) and ends it (`last`: its coda sung at the note's end); a
   * melisma's inner notes neither. `breath`: the singer breathes before it (a new phrase after a rest).
   */
  sung?: SungSyllable & { first: boolean; last: boolean; breath?: boolean; phraseDb?: number };
  /** D1270: this note is a section's further singer (Patch.vox.section): its number (1, 2, ...): entered elsewhere in its recording, no breath of its own. */
  voxTwin?: number;
  /** TRIAL (Patch.ensemble): this note is a section's further player (1, 2, ...), or 0 the first; absent: not yet divided. */
  ensTwin?: number;
  /** TRIAL (Patch.humanize): the note's own small unevenness already given (not given again on the way down). */
  humanized?: boolean;
  /** Dnew-harpsichord-variation-1: the recording entered a few ms in (Play.skipIn): the sampled note fades in over 1.5 ms so the cut makes no click. */
  softIn?: boolean;
  /** TRIAL (Patch.ensemble `skip`): seconds further into its recording the note is entered (a further player's bow already moving). */
  skipIn?: number;
}

/** D252, D322: notes sounding as one (the coupling's octave, the pedal's 16'): the second `shift` semitones from the first. */
export function together([main, twin]: [Sounding, Sounding], shift = -12): Sounding {
  const both = [main, twin];
  return {
    stop: (t, how) => both.forEach((x) => x.stop(t, how)),
    bend: (cents) => both.forEach((x) => x.bend(cents)),
    glide: (m, tau, at) => (main.glide?.(m, tau, at), twin.glide?.(m + shift, tau, at)),
    muffle: () => both.forEach((x) => x.muffle?.()),
    dyn: (l) => both.forEach((x) => x.dyn?.(l)),
    shape: (x) => both.forEach((y) => y.shape?.(x)),
    trim: (l, at, until) => both.forEach((x) => x.trim?.(l, at, until)),
    bow: (c) => both.forEach((x) => x.bow?.(c)),
    guitar: (c) => both.forEach((x) => x.guitar?.(c)),
    synth: (c) => both.forEach((x) => x.synth?.(c)),
  };
}

/** D504: notes sounding as one (the continuo's instruments with the bass), each `shift` semitones from the first. */
export function togetherAll(list: [Sounding, number][]): Sounding {
  const all = list.map(([s]) => s);
  return {
    stop: (t, how) => all.forEach((x, i) => (i === 0 ? x.stop(t, how) : x.stop(t))),
    bend: (cents) => all.forEach((x) => x.bend(cents)),
    glide: (m, tau, at) => list.forEach(([x, sh]) => x.glide?.(m + sh, tau, at)),
    muffle: () => all.forEach((x) => x.muffle?.()),
    dyn: (l) => all.forEach((x) => x.dyn?.(l)),
    shape: (x) => all[0].shape?.(x),
    trim: (l, at, until) => all.forEach((x) => x.trim?.(l, at, until)),
    bow: (c) => all[0].bow?.(c),
    guitar: (c) => all[0].guitar?.(c),
    synth: (c) => all[0].synth?.(c),
  };
}
