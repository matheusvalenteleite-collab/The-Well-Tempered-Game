/** The patches' shared settings: room sends, phone lifts, shelves, tonguing and bowing. Moved from sound.ts (code audit, Phase 2, D1119); move only. */
import type { ContinuoPart, Patch } from "./patch-types.ts";

export const P = (p: Patch) => p;
/** D339: the sampled piano's and harpsichord's send to their music room (chip.ts REVERBS.salon; the bass's three quarters of it). */
export const SALON_SEND = 0.2;
/** D349: PIPE ORGAN's one send into its church, every pipe's (manual and pedal alike: one room). */
export const ORGAN_SEND = 0.4;
/** D358: a bowed string's joined note a new bow stroke (Patch.bow): 60 ms of the recording's bite kept, rising over 30 ms. */
export const STRING_BOW = { skip: 0.06, a: 0.03 } as const;
/**
 * D427, THE BOW CHANGE (the player's joined note on a bowed string, Patch.bow: a two-thumb JOIN, HANDOFF
 * or OVERLAP): the bow stops and reverses. The note given way to stops quickly at the change (`out` s to
 * -40 dB from the new onset: an exponential, Sounding.stop "bow"); the new stroke stands still for
 * `still` s at `floor` of its level (the bow gripping), then bites: the recording entered `skip` s after
 * its onset (some of the attack's noise kept), rising over `a` s, an accent of `accentDb` falling back
 * over about `accentS` s. Measured (D427): a dip of about 6-10 dB for 20-40 ms between the notes, still
 * joined. The band's joined notes keep STRING_BOW (D358).
 */
export const STRING_BOW_CHANGE = { skip: 0.02, still: 0.012, floor: 0.18, a: 0.012, accentDb: 1.25, accentS: 0.1, out: 0.03 } as const;
/**
 * D427, THE SLUR (Play.slur on a bowed string: SET-AND-RELEASE, a hold-over's release): the same bow, the
 * left hand changes the note. The note given way to held at its level to the new onset, then out over
 * `out` s (at `mid` of its level halfway: near equal power, Sounding.stop "slur"); the new note entered
 * past its attack (0.25 s, D424) rising over `a` s under it: the level dips 2 dB at most.
 */
export const STRING_SLUR = { a: 0.04, out: 0.06, mid: 0.85 } as const;

/** D427: how a bowed note gives way to the next of its line (Sounding.stop): a bow change or a slur. */
export type GiveWay = "bow" | "slur";
/** D427: a joined bowed note's entry: where the recording is entered, the still moment, the rise and the accent (see STRING_BOW_CHANGE). */
export interface BowEntry {
  skip: number;
  still: number;
  floor: number;
  a: number;
  accentDb: number;
  accentS: number;
}
/**
 * D427: a joined note's entry on a bowed string (Patch.bow), by how it was joined: the player's new bow
 * (STRING_BOW_CHANGE), the band's (D358's STRING_BOW: no still moment, no accent), a slur's (past the
 * attack, STRING_SLUR's rise). Null: not a joined held bowed note (a TAP, a pluck, no Patch.bow): as before.
 */
export function bowEntry(bow: Patch["bow"] | undefined, p: { legato?: boolean; slur?: boolean; lead?: boolean; bowChange?: boolean }, plucked = false): BowEntry | null {
  if (!bow || !p.legato || plucked) return null;
  if (p.slur) return { skip: 0.25, still: 0, floor: 0, a: STRING_SLUR.a, accentDb: 0, accentS: 0 };
  // D429: the band's bow change (Play.bowChange) as the player's.
  if (!p.lead && !p.bowChange) return { skip: bow.skip, still: 0, floor: 0, a: bow.a, accentDb: 0, accentS: 0 };
  // D504: a wind's two-thumb join its own: a soft new tongue (Patch.bow.join: TRIO_JOIN), not a bow's bite.
  const c = bow.join ?? STRING_BOW_CHANGE;
  return { skip: c.skip, still: c.still, floor: c.floor, a: c.a, accentDb: c.accentDb, accentS: c.accentS };
}
/**
 * D427: how a bowed note given way to falls (from the next note's onset, s after it): a bow change an
 * exponential of time constant `tau` (-40 dB by STRING_BOW_CHANGE.out); a slur held, then a line through
 * `points` ([s, factor of its level]) to silence (STRING_SLUR.out).
 */
export function giveWayFall(how: GiveWay): { tau: number; points: [number, number][]; gone: number } {
  if (how === "bow") return { tau: STRING_BOW_CHANGE.out / 4.6, points: [], gone: STRING_BOW_CHANGE.out * 1.5 };
  const s = STRING_SLUR;
  return { tau: 0, points: [[s.out / 2, s.mid], [s.out, 0]], gone: s.out };
}
/** D358: STRING CONSORT's one send into its room (the salon), every player's. */
export const CONSORT_SEND = 0.22;
/** D365: STRING CONSORT's cello on a phone: its upper partials lifted (Patch.phoneLift), so the bass line carries there (measured: SOUND-PRINCIPLES.md §10). */
export const CELLO_PHONE_LIFT = { hz: 700, db: 4 } as const;
/** D645: STRING CONSORT's cello (arco and spiccato) on a phone 4 dB more (I/4's bass 6.8 LU under its loudest voice on the phone model). */
export const CONSORT_CELLO_PHONE_LIFT = { hz: 700, db: 8 } as const;
/** D421: the grand on a phone: its upper partials lifted (Patch.phoneLift), never its fundamentals; the speaker hears little under 600 Hz, where most of the grand's sound is. */
export const PIANO_PHONE_LIFT = { hz: 800, db: 5 } as const;
/** D358: SOLO VOICES' one send into its room (the plate), every singer's. */
export const VOICE_SEND = 0.15;
/**
 * D358: one keyboard (SOUND-PRINCIPLES.md): the harpsichord's note placed by its key across its compass
 * (A1-F6, the recorded keys: ±0.15 about the instrument's place, bass left as the player sits), each
 * key's strings a fixed fraction of a cent from true; the piano's across its eighty-eight keys (±0.12
 * over C2-C6, the music's compass), each key's unison a fixed fraction of a cent.
 */
export const HARPSI_ONE = { span: 0.3, lo: 33, hi: 89, cents: 0.8 } as const;
export const PIANO_ONE = { span: 0.4, lo: 21, hi: 108, cents: 0.5 } as const;

/**
 * Dnew-harpsichord-variation-1 (trial): HARPSICHORD (LIVE STRIKE). A harpsichord has no touch-loudness, so nothing here is a level
 * (db 0): each strike differs by its onset (±2.5 ms, the player's own line too, ±1 ms), its tuning (±2.5 cents: a plucked string's
 * pitch moves with the pluck), its brightness (±1.2 dB at the top, the plectrum's bite) and the pluck's attack, the recording
 * entered up to 2.5 ms in (a harder or softer catch of the quill).
 */
export const HARPSI_LIVE_HUMANIZE = { ms: 2.5, cents: 2.5, db: 0, tone: 1.2, skipMs: 2.5, lead: true };
/** D358: the recorded harpsichord (PATCHES.harpsiSampled), named here so BAROQUE BAND's continuo can double a line on it (Patch.double, D430). */
export const HARPSI_SAMPLED: Patch = { osc: [{ wave: "saw" }, { wave: "pulse25", octave: 1, gain: 0.35 }], filter: { freq: 10, q: 1, env: 2, envDecay: 0.15 }, amp: { a: 0.002, d: 0.9, s: 0, r: 0.08 }, send: SALON_SEND, level: 0.36, sample: "harpsichord", one: HARPSI_ONE };

// ---- TRIALS (instruments-trials, listening prototypes; not offered: presetById finds them, PRESETS does not hold them). ----
/** The trials' one send into their room (the salon; the organ trio the church's ORGAN_SEND): every player's. */
export const TRIAL_SEND = 0.22;
/**
 * A wind or brass player's joined note (Patch.bow, read as a tongue): a JOIN (two thumbs) a soft new tongue
 * (the recording entered 40 ms past its onset, so a little of the tongue's attack is kept, rising over 25
 * ms; the player's as STRING_BOW_CHANGE: the air stopped an instant, then the tongue); a SLUR (SET-AND-
 * RELEASE, the reading's slurs for the band, D429) the legato tongue: no new attack, the fingers change the
 * note under the air (Play.slur: the recording entered past its attack).
 */
export const WIND_TONGUE = { skip: 0.04, a: 0.025 } as const;
/** The trials' low instruments on a phone (Patch.phoneLift, as the consort's cello): their upper partials lifted. */
export const BASS_PHONE_LIFT = { hz: 700, db: 6 } as const;
/** The trombone's and the pizzicato bass's (their sound lower still: measured). */
export const LOW_PHONE_LIFT = { hz: 600, db: 8 } as const;
export const PIZZ_PHONE_LIFT = { hz: 400, db: 14 } as const;
/**
 * D430, BAROQUE BAND (the owner: "I really dig when the voice played by the harpsichord and band enter in what I
 * think is the bass ... be careful with the mix, reverb, these kinds of fine-grained configs"): one room for a
 * chamber band (chip.ts REVERBS.band: a music room a little larger than the salon, shorter on a phone), one send
 * for every player (BAND_SEND, a little drier than the consort's CONSORT_SEND: five players fill more of it),
 * and the continuo: a harpsichord doubling the cello's line only where the bass plays (Patch.double), seated
 * centre-left behind the cello (CONTINUO.pan, its keys spread about it by HARPSI_ONE), a moment after the bow
 * (CONTINUO.late) and lighter (CONTINUO.db), so its entrance with the bass is heard as its own (measured: D430).
 */
export const BAND_SEND = 0.18;
export const CONTINUO = { db: -8, phoneDb: -4.5, pan: -0.06, late: 0.015 } as const;
/**
 * D852: SUPER 16-BIT's continuo cello (s16Cello: the concertos', BWV 1043's and BWV 54's bass only) on a phone, its upper
 * partials lifted as the consort's (D365): with the soloist brought over the band (player-lift.ts SOLO_TARGET_DB) the
 * continuo alone stood 6-11 LU under the loudest voice alone on the phone model (D645's measure); the trim's floor (6 dB) did
 * not reach it.
 */
export const CONSOLE_CELLO_PHONE_LIFT = { hz: 700, db: 6 } as const;
/** D430: BAROQUE BAND's cello on a phone (as the consort's, CELLO_PHONE_LIFT, measured for the band). */
export const BAND_CELLO_PHONE_LIFT = { hz: 700, db: 5 } as const;
/**
 * D504, ZELENKA TRIO (the owner: "can we get anywhere close to a proper oboe oboe bassoon trio? something that sounds
 * like Zelenka played by a great trio? with the basso continuo entering at key spots"): two oboes of distinct
 * characters, a bassoon, and a continuo (cello and harpsichord) that enters only where the piece's script says
 * (trio.ts). One intimate room (chip.ts REVERBS.chamber) at one send.
 */
export const TRIO_SEND = 0.16;
/**
 * D504: the trio's tongue (Patch.bow read as a tongue, as WIND_TONGUE): the band's joined note entered 35 ms past
 * its onset, rising over 25 ms (a soft tongue); a SLUR (SET-AND-RELEASE, the reading's slurs) past the attack, the
 * fingers changing the note under the air (Play.slur); the player's two-thumb JOIN its own (`join`): the air
 * stopped an instant (8 ms at 0.3 of the level: no bow to grip, so less of a dip than a bow change), then a soft
 * new tongue entered 30 ms into the recording, rising in 20 ms, a small accent (0.6 dB) falling back.
 */
export const TRIO_JOIN = { skip: 0.03, still: 0.008, floor: 0.3, a: 0.02, accentDb: 0.6, accentS: 0.08 } as const;
export const TRIO_TONGUE = { skip: 0.035, a: 0.025, join: TRIO_JOIN } as const;
/** D504: a wind player's shading of the band's long notes (Patch.swell): +1.5 dB at two fifths of a note of 0.8 s or more, 1.5 dB brighter there. */
export const TRIO_SWELL = { db: 1.5, min: 0.8, tone: 1.5 } as const;
/**
 * D504: the compasses (MIDI, inclusive; Patch.compass). The oboes Bb3-F6 (Iowa's and VSCO's lowest note, the
 * baroque oboe's D6 and a little over); the bassoon Bb1-Eb5 (Iowa's recordings to D5); the continuo cello C2-A5
 * (its open C; a continuo cellist's high register); the harpsichord its keyboard (A1-F6, HARPSI_ONE).
 */
export const TRIO_COMPASS = {
  oboe: { lo: 58, hi: 89 },
  bassoon: { lo: 34, hi: 75 },
  cello: { lo: 36, hi: 81 },
  harpsichord: { lo: 33, hi: 89 },
} as const;
/**
 * D504: the continuo's instruments on the bass (Patch.continuo), set by measurement (D504's renders): the cello
 * doubling the bassoon `cello` dB under it; the harpsichord `harpsi` dB under the bass line it realises (on a
 * phone `harpsiPhone`, its low strings losing more there), centre-left behind (`pan`), `late` s after the bow or
 * tongue (its pluck heard as its own), the strong beats' octave below spread `spread` s ahead of the unison.
 */
export const TRIO_CONTINUO = { cello: -3, celloPan: 0.02, harpsi: -4, harpsiPhone: 3, harpsiPan: -0.08, late: 0.015, spread: 0.014 } as const;
/** D504: a pitch played within a compass (Patch.compass): the nearest octave of it inside, the pitch itself if it is. */
export function inCompass(midi: number, c: { lo: number; hi: number }): number {
  if (c.hi - c.lo < 11) return midi;
  let m = midi;
  while (m < c.lo) m += 12;
  while (m > c.hi) m -= 12;
  return m;
}
/** D504: the trio's cello on a phone (its upper partials lifted, as the band's: BAND_CELLO_PHONE_LIFT) and the bassoon's (its reed's partials). */
export const TRIO_BASSOON_PHONE_LIFT = { hz: 500, db: 9 } as const;
export const TRIO_CELLO_PHONE_LIFT = { hz: 700, db: 8 } as const;

/** D504: the trio's continuo cello (the consort's recordings, bowed), as a voice and as a continuo part. */
export const TRIO_CELLO: Patch = { osc: [{ wave: "saw", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3, q: 0.8, env: 1.6, envDecay: 0.15 }, amp: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, rec: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, send: TRIO_SEND, level: 0.66, sample: "consortCello", bow: STRING_BOW, one: {}, phoneLift: TRIO_CELLO_PHONE_LIFT, compass: TRIO_COMPASS.cello };
/** D504: the trio's harpsichord (the game's recorded one, placed by key), in the trio's room. */
export const HARPSI_LIVE: Patch = { ...HARPSI_SAMPLED, humanize: HARPSI_LIVE_HUMANIZE };
export const TRIO_HARPSI: Patch = { ...HARPSI_SAMPLED, send: TRIO_SEND, compass: TRIO_COMPASS.harpsichord };
const dbGain = (db: number) => 10 ** (db / 20);
/** D504: the continuo's two instruments on the bass (Patch.continuo; TRIO_CONTINUO's levels and seats). */
export const CONTINUO_CELLO: ContinuoPart = { patch: TRIO_CELLO, level: dbGain(TRIO_CONTINUO.cello), pan: TRIO_CONTINUO.celloPan, late: 0.006 };
export const CONTINUO_HARPSI: ContinuoPart = { patch: TRIO_HARPSI, level: dbGain(TRIO_CONTINUO.harpsi), phoneLevel: dbGain(TRIO_CONTINUO.harpsiPhone), pan: TRIO_CONTINUO.harpsiPan, late: TRIO_CONTINUO.late, octave: true, spread: TRIO_CONTINUO.spread };
/**
 * D502, BACH BRASS (the owner: "the bass, which is sounding weird and ugly and taking up a lot of air space ... we need
 * good ideas to modulate the sound for the player to have some freedom"): one brass choir in one resonant church
 * (chip.ts REVERBS.cathedral, PIPE ORGAN's, at a modest send: BRASS_SEND), seated narrowly (BRASS_SEATS), one family
 * envelope (speech in 18 ms, out in 120 ms), a JOIN re-tongued (BRASS_TONGUE.join: the air stopped 10 ms, the tongue's
 * attack kept), SET-AND-RELEASE slurred (the legato tongue: Play.slur). THE BASS clean and tight: the bass trombone's
 * mf recordings (not the ff blare: build_brass.py), out in 70 ms (BRASS_BASS_R), a third less room (BRASS_BASS_SEND),
 * on a phone high-passed under its fundamental's useful range there (BRASS_BASS_PHONE_HP) with its upper partials lifted
 * (BRASS_BASS_PHONE_LIFT), and set under the trumpets (measured: D502).
 */
export const BRASS_SEND = 0.12;
/** D613: BACH BRASS's four voices with the second trumpet on the alto (D579's, for an alto over the horn's top). */
export const TRUMPET_ALTO = [["bachTrumpet", -0.18], ["bachTrumpet", -0.06], ["bachTrombone", 0.08], ["bachBass", 0.12]] as const satisfies readonly (readonly [string, number])[];
export const BRASS_BASS_SEND = 0.08;
export const BRASS_BASS_R = 0.07;
export const BRASS_BASS_PHONE_HP = 180;
export const BRASS_BASS_PHONE_LIFT = { hz: 600, db: 4.5 } as const;
/** D502: the horn on a phone (its recordings dark: measured 9-10 dB under the trumpet through the phone model, 1.5-2 on a computer): its upper partials lifted. */
export const BRASS_HORN_PHONE_LIFT = { hz: 700, db: 6 } as const;
export const BRASS_TONGUE = { skip: 0.03, a: 0.02, join: { skip: 0.008, still: 0.01, floor: 0.12, a: 0.008, accentDb: 1.5, accentS: 0.08 } } as const;
/**
 * D503, JAZZ QUARTET (the Modern Jazz Quartet's sound, which recorded Bach): one club (chip.ts REVERBS.club: short and
 * warm) at one send for every player (JAZZ_SEND); the vibraphone's motor slow, as Milt Jackson kept it (JAZZ_MOTOR); the
 * piano lighter and a little brighter than the solo grand (JAZZ_PIANO_SHELF); the bass's upper partials lifted on a
 * phone (JAZZ_BASS_PHONE_LIFT, as the trials' pizzicato: its sound lies under the small speaker's band).
 */
export const JAZZ_SEND = 0.16;
export const JAZZ_MOTOR = { rate: 3.6, depth: 0.32, rise: 0.12 } as const;
export const JAZZ_PIANO_SHELF = { hz: 2800, db: 2 } as const;
/** D578: I/6's instruments in the piano's place: their levels (measured against the piano's voice alone), the sax's top a little rounded, the archtop's neck-pickup darkness. */
export const JAZZ_I6_LEVEL = { sax: 0.33, guitar: 0.89 } as const;
export const JAZZ_SAX_SHELF = { hz: 2400, db: -3 } as const;
export const JAZZ_GUITAR_SHELF = { hz: 1800, db: -7 } as const;
export const JAZZ_BASS_PHONE_LIFT = { hz: 320, db: 12, cut: 280 } as const;
/**
 * D645, the bass audible on a phone: the double bass's harmonics made on a phone from its own low band (Patch.phoneExcite;
 * chip.ts excite): JAZZ QUARTET's (I/6, I/14, II/12 stood 7-10 LU under their loudest voice alone on the phone model),
 * BOSSA NOVA's (II/7: 10.7), SALSA's (II/10: 17.5, with its level). The mix (db) measured per band (scratchpad bass/).
 */
export const BASS_PHONE_EXCITE = { lp: 250, drive: 16, hp: 600 } as const;
export const JAZZ_BASS_PHONE_EXCITE = { ...BASS_PHONE_EXCITE, db: 6 } as const;
export const BOSSA2_BASS_PHONE_EXCITE = { ...BASS_PHONE_EXCITE, db: 8 } as const;
export const SALSA2_BASS_PHONE_EXCITE = { ...BASS_PHONE_EXCITE, db: 12 } as const;
/** D645: ABBEY ROAD's picked bass (I/16 7.6 LU under), its recordings stronger in the low band: more of the mix. */
export const ABBEY2_BASS_PHONE_EXCITE = { ...BASS_PHONE_EXCITE, db: 14 } as const;
/** D645: KRAUTROCK's Moog on a phone (I/20 11.5, II/22 10.7 LU under): its upper partials lifted (Patch.phoneLift on a synthesized patch: chip.ts patchNote). */
export const KRAUT2_MOOG_PHONE_LIFT = { hz: 400, db: 14 } as const;
/** D645: SALSA's baby bass a little under its own band on a computer too (II/10: 10 LU under the trumpets, K-weighted): +7 dB. */
export const SALSA2_BASS_LEVEL = 3.8;
/** D503: the bass's woody attack (the finger on the string, the body's knock) a little forward, everywhere. */
export const JAZZ_BASS_WOOD = { hz: 700, db: 3 } as const;
/**
 * D523, ABBEY ROAD (the Beatles of 1967-69 at Abbey Road): one studio (chip.ts REVERBS.studio: Studio Two and its echo
 * chamber) at one send (ABBEY_SEND); the piano a rock piano, brighter than the solo grand (ABBEY_PIANO_SHELF: the
 * hammers' attack forward, as "Lady Madonna"'s and "Hey Jude"'s were close-miked); the guitars' pick forward a little
 * (ABBEY_GUITAR_SHELF); the picked bass's upper partials lifted on a phone and its fundamental there cut (ROCK_BASS_PHONE_LIFT:
 * its pick's click and second harmonic carry the line through the small speaker).
 */
export const ABBEY_SEND = 0.18;
export const ABBEY_PIANO_SHELF = { hz: 2500, db: 3 } as const;
export const ABBEY_GUITAR_SHELF = { hz: 2400, db: 1.5 } as const;
export const ROCK_BASS_PHONE_LIFT = { hz: 400, db: 12, cut: 200 } as const;
export const ROCK_BASS_WOOD = { hz: 900, db: 2 } as const;
/**
 * D525, KRAUTROCK (Can's Tago Mago, Neu!'s "Hallogallo"): one dry room (REVERBS.inner) at a small send (KRAUT_SEND); the
 * guitar behind the line, its tape echo (Patch.echo: KRAUT_ECHO into chip.ts BAND_ECHO) and a little darker
 * (KRAUT_GUITAR_SHELF); the combo organ (Irmin Schmidt's Farfisa) a thin, steady reed of a drawbar, no vibrato.
 */
export const KRAUT_SEND = 0.1;
export const KRAUT_ECHO = 0.42;
export const KRAUT_GUITAR_SHELF = { hz: 3000, db: -2 } as const;
/**
 * D520, SALSA (an Afro-Cuban conjunto: Eddie Palmieri's and the Fania sound): the trumpet on top (Iowa's, BACH BRASS's
 * recordings, its brassiness by the touch), a second trumpet and a trombone in five or four voices, the grand on the
 * middle voices a little brighter (SALSA_PIANO_SHELF: its attack forward), the baby bass on the bass
 * (the Iowa pizzicato, rounder than the jazz bassist's: SALSA_BASS_ROUND, the phone's lift as his), the percussion
 * (latin-drums.ts, unpitched), one room at one send (SALSA_SEND). One instrument to a voice, Bach's notes only: no
 * montuno, bass line, chord or stab added (the owner: "Don't meddle with the MUSIC. Make the music shine.").
 */
/**
 * D522, CHORINHO (a regional: Pixinguinha's flute, Jacob do Bandolim's cavaquinho, Dino's seven-string): the flute on top
 * (the trials' VSO2 flute), a clarinet in five voices, the cavaquinho in four or five (the classical guitar's recordings,
 * brighter and thinner: CHORO_CAVACO_SHELF, nothing under CHORO_CAVACO_HP), the grand on a middle voice (Nazareth's),
 * the seven-string guitar on Bach's bass (the guitar's low strings, lifted on a phone: CHORO_BASS_PHONE_LIFT), the
 * pandeiro, surdo, tamborim, agogo and ganza (latin-drums.ts, unpitched); one room at one send (CHORO_SEND). One
 * instrument to a voice, Bach's notes only (the owner: "Don't meddle with the MUSIC. Make the music shine.").
 */
export const CHORO_SEND = 0.16;
export const CHORO_CAVACO_SHELF = { hz: 2200, db: 5 } as const;
export const CHORO_CAVACO_HP = 150;
export const CHORO_BASS_PHONE_LIFT = { hz: 500, db: 9 } as const;
export const SALSA_SEND = 0.16;
export const SALSA_PIANO_SHELF = { hz: 2500, db: 3 } as const;
export const SALSA_BASS_ROUND = { hz: 700, db: -1 } as const;
/** D520: the baby bass on a phone: the jazz bassist's lift (JAZZ_BASS_PHONE_LIFT) 3 dB more (measured: II/10's bass 7 dB under the trumpet through the phone model with his). */
export const SALSA_BASS_PHONE_LIFT = { hz: 320, db: 15, cut: 280 } as const;
/**
 * D521, BOSSA NOVA (Getz/Gilberto, Jobim's own records): one small studio (chip.ts REVERBS.bossa) at one send (BOSSA_SEND);
 * the nylon guitar's upper partials a little lifted on a phone (BOSSA_GUITAR_PHONE_LIFT: its body's warmth lies under the
 * small speaker); the piano softer and darker than the solo grand (BOSSA_PIANO_SHELF: Jobim's quiet single lines); the bass
 * JAZZ QUARTET's (the Iowa pizzicato, its phone handling and its wood).
 */
export const BOSSA_SEND = 0.15;
/**
 * D546-D548, the Latin bands' v2 (STUDY.md §3-5; band-fx.ts BAND_CHAINS salsa, bossaNova, chorinho). SALSA v2: each brass
 * note's bite (Patch.rec: a 12 ms tongue, the accent falling to 80% with a 40 ms time constant); the tres's courses (Patch.one
 * .courses: under C4 the course's octave string at -9 dB, from C4 its unison twin 6 cents apart and 4 ms later, both a
 * little brighter); its pick's edge (a 2.5 kHz shelf). BOSSA NOVA v2: the sax subtoned (-7 dB from 1.8 kHz), the guitar's
 * thumb (-3 dB from 2.6 kHz: Iowa's mf stroke without its nail). CHORINHO v2: the bandolim's paired steel courses (its
 * twin 7 cents apart, 3 ms later, brighter; no octave strings), its tremolo (Patch.motor: 13 Hz, 30% deep, in over 0.35 s,
 * so a short note is struck once and a long one shimmers), its brightness; the flute a little brighter.
 */
export const SALSA2_SEND = 0.1;
/** D923: the trumpet +3 dB (1.15 before): its loudness on a phone was partly the bus tape's harmonics; with the tape gone, back level with the trombone. */
export const SALSA2_TRUMPET_LEVEL = 1.62;
export const SALSA2_BITE = { a: 0.012, d: 0.12, s: 0.8, r: 0.1 } as const;
export const SALSA2_TRES_COURSES = { split: 60, unison: { gain: 0.85, cents: 6, delay: 0.004, shelf: 2 }, octave: { gain: 0.35, shelf: 2 } } as const;
export const SALSA2_TRES_SHELF = { hz: 2500, db: 3 } as const;
export const BOSSA2_SEND = 0.14;
export const BOSSA2_SUBTONE = { hz: 1800, db: -7 } as const;
export const BOSSA2_THUMB = { hz: 2600, db: -3 } as const;
export const CHORO2_SEND = 0.12;
export const CHORO2_COURSES = { split: 0, unison: { gain: 0.9, cents: 7, delay: 0.003, shelf: 3 }, octave: { gain: 0, shelf: 0 } } as const;
export const CHORO2_TREMOLO = { rate: 13, depth: 0.3, rise: 0.35 } as const;
export const CHORO2_BANDOLIM_SHELF = { hz: 2800, db: 2 } as const;
export const CHORO2_FLUTE_SHELF = { hz: 3000, db: 1.5 } as const;
/**
 * D1185, CHORINHO's guitar over the flute: the flute's seat level where it plays with the bandolim (presets.ts `by` 3-5, II/1's
 * prelude): +2 dB. Measured (six CHORINHO pieces, each voice alone, the bus compressor out): with D1177's flute the two were level
 * (flute − bandolim +0.5 LU on the phone path, −0.2 on the phone-speaker model, −1.1 in the 1-5 kHz band) but the bandolim's
 * plucks 5-15 dB sharper at the attack, so it sat on top; +3 dB took the 7-string to 6.6 LU under the loudest on the speaker
 * model (Goldberg 12; D645's limit 6), +2 dB keeps it within 5.6.
 */
export const CHORO_FLUTE_SEAT = 1.26;
export const BOSSA_GUITAR_PHONE_LIFT = { hz: 700, db: 5 } as const;
export const BOSSA_PIANO_SHELF = { hz: 2800, db: -2 } as const;
/** D543-D545: the v2 rock bands' sends (into the chain's one reverb) and their instruments' levels (measured: NOTES.md in scratchpad/bands2/<band>). */
export const KRAUT2_SEND = 0.06;
export const KRAUT2_LEVEL = { organ: 0.28, synth: 0.28, moog: 0.3, fuzz: 0.56, tron: 0.36, clean: 0.5 } as const;
export const ABBEY2_SEND = 0.2;
export const ABBEY2_LEVEL = { moog: 0.185, guitar: 1.1, hammond: 0.35, trumpet: 1.3, bass: 0.25 } as const;

/** The instruments. */
/**
 * D586, BERLIN SCHOOL (I/2): an analog synthesizer setup after Tangerine Dream's and Klaus Schulze's sequencer records
 * (1974-77): a resonant lead, the sequencer's plucked voice (a four-pole filter snapping shut on every note), a string
 * machine for the inner voices of four and five, a fat bass; the drift of oscillators that are never quite in tune; a tape
 * echo and a long room (REVERBS.space) at small sends: colour, not a protagonist. All synthesized (no recordings).
 */
export const BERLIN_SEND = { lead: 0.1, seq: 0.07, strings: 0.14, bass: 0.02 } as const;
/**
 * D588, VAUDEVILLE (I/19): a pit band for a slapstick short (the 1930s two-reelers' novelty bands): the xylophone on the
 * top voice, the clarinet inside, the bassoon's staccato on the bass (its short notes from the player's own short
 * recordings, ZELENKA TRIO's), the bass trombone (BACH BRASS's) under it in four and five voices; a small dry room.
 */
export const VAUD_SEND = 0.1;
/** D1263: ACCORDION's send to the chamber (a concert accordion heard close, in a room). */
export const ACC_SEND = 0.14;
/**
 * D589, FLUTE & HARP (II/18): Debussy's trio's colours (the Sonata for flute, viola and harp, 1915): the alto flute on top
 * (soft, breathy: Iowa's), the harp's plucked strings left to ring on the middle voice, the cello on the bass (the consort's),
 * the viola (the consort's) inside in four and five; in a dark hall (REVERBS.hall): flowing, never assertive.
 */
export const SEA_SEND = 0.2;
/**
 * D590, ORCHESTRA & ORGAN (I/24): the string quartet of Förster's arrangements on the voices, the woodwinds (two oboes and the
 * bassoon: VSCO 2 CE's), the horn (VSCO's), and the PIPE ORGAN's principals and pedal (synthesized: no recordings) joining
 * the strings' lines in unison by the form's stages (stage.ts: the exposition the strings alone; the middle entries the
 * oboe and bassoon, then the second oboe and the horn; the final group the organ), never by the player's score; in the church (REVERBS.cathedral).
 */
export const ORCH_SEND = 0.16;
/** D590: each doubling part's level against the line's strings (dB), and on a phone (its winds lose less there). */
export const ORCH_STAGE_DB = { winds: -5, horn: -6, organ: -7, pedal: -6 } as const;
/** D590: the parts that double ORCHESTRA & ORGAN's strings by stage: the oboes and the bassoon (VSCO 2 CE's, the trials'), the horn, the organ's principals and its pedal (PIPE ORGAN's ranks, synthesized). */
export const OR_OBOE: Patch = { osc: [{ wave: "reed" }, { wave: "sine", gain: 0.4 }], filter: { freq: 4.2, q: 1.4, env: 1.2, envDecay: 0.1 }, amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.12 }, rec: { a: 0.03, d: 0.1, s: 0.92, r: 0.12 }, send: ORCH_SEND, level: 0.46, sample: "trialOboe", one: {} };
export const OR_BASSOON: Patch = { osc: [{ wave: "reed" }, { wave: "sine", gain: 0.6 }], filter: { freq: 2.4, q: 1, env: 1.3, envDecay: 0.1 }, amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.12 }, rec: { a: 0.03, d: 0.1, s: 0.92, r: 0.12 }, send: ORCH_SEND, level: 0.65, sample: "trialBassoon", one: {}, phoneLift: BASS_PHONE_LIFT };
export const OR_HORN: Patch = { osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.25 }, { wave: "sine", gain: 0.4 }], filter: { freq: 2.2, q: 0.8, env: 2, envDecay: 0.3 }, amp: { a: 0.04, d: 0.1, s: 0.9, r: 0.14 }, rec: { a: 0.04, d: 0.1, s: 0.92, r: 0.14 }, send: ORCH_SEND, level: 0.5, sample: "trialHorn", one: {}, phoneLift: BRASS_HORN_PHONE_LIFT };
export const OR_ORGAN: Patch = { osc: [{ wave: "stopPrincipal", gain: 0.85 }, { wave: "stopPrincipal", octave: 1, detune: 0.7, gain: 0.34 }, { wave: "stopPrincipal", octave: 2, detune: -0.5, gain: 0.13 }], chiff: { level: 0.12, time: 0.035, at: 2 }, breath: 0.005, amp: { a: 0.035, d: 0.05, s: 1, r: 0.08 }, send: ORCH_SEND * 1.6, level: 0.3, pipe: { case: 0.12, cents: 0.6 } };
export const OR_PEDAL: Patch = { osc: [{ wave: "stopGedackt", octave: -1, gain: 0.4 }, { wave: "stopPrincipal", gain: 0.75 }, { wave: "stopPrincipal", octave: 1, gain: 0.35 }], chiff: { level: 0.1, time: 0.045, at: 2 }, breath: 0.004, amp: { a: 0.045, d: 0.05, s: 1, r: 0.1 }, send: ORCH_SEND * 1.6, hp: 28, level: 0.27, pipe: { case: 0.1, cents: 0.4, phoneOsc: [{ wave: "stopPrincipal", octave: 1, gain: 0.15 }, { wave: "stopPrincipal", octave: 2, gain: 0.35 }] } };
/** D590: a doubling part (ContinuoPart.from: from that stage on), its level ORCH_STAGE_DB's, a moment late (a second player's entrance). */
export const stagePart = (patch: Patch, db: number, from: number, pan?: number, until?: number): ContinuoPart => ({ patch, level: 10 ** (db / 20), from, late: 0.008, ...(pan !== undefined ? { pan } : {}), ...(until !== undefined ? { until } : {}) });

/** SOLO VOICES' alto (VocalSet) and ZELENKA TRIO's first oboe, named here so BWV 54's layered alto can stack them (D858, Patch.double). */
/**
 * D858: the oboe alone this much (dB) over the sung alto alone at the same seat level, on the phone model (bwv54-1 b. 11-15,
 * the alto alone: -21.8 against -31.3 LUFS at 1, D856's renders; their matched levels 0.36 and 1.07): the layers' "under" is
 * from where the two sound equally loud.
 */
const ALTO_PAIR_DB = 9.5;
export const SING_A = P({ osc: [{ wave: "glottal" }], sing: { vowel: "a", type: "alto", size: 1, cons: "l", scoop: 50, over: 10, fall: 70, breath: 0.12, ring: 2 }, syllable: { cons: "l", scoop: 30, over: 6, fall: 60, messa: 1.5 }, amp: { a: 0.03, d: 0.1, s: 1, r: 0.09 }, rec: { a: 0.03, d: 0, s: 1, r: 0.15 }, send: VOICE_SEND, level: 0.68, sample: "voiceA", one: {} });
export const TRIO_OBOE1 = P({ osc: [{ wave: "reed" }, { wave: "sine", gain: 0.4 }], filter: { freq: 4.6, q: 1.4, env: 1.2, envDecay: 0.1 }, amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.1 }, rec: { a: 0.03, d: 0.1, s: 0.95, r: 0.1 }, send: TRIO_SEND, level: 0.69, sample: "trioOboe1", bow: TRIO_TONGUE, one: {}, compass: TRIO_COMPASS.oboe, swell: TRIO_SWELL });
/**
 * D858: BWV 54's alto, the two layered in unison (Patch.double, chip.ts: one note, the second instrument on the same pitch, no
 * delay): m1 the voice leading, the oboe 6 dB under; m2 the oboe 3 dB under; m3 the oboe leading, the voice 3 dB under.
 */
export const LAYER = (main: Patch, under: Patch, db: number): Patch => ({ ...main, double: { patch: under, level: 10 ** ((-db + (main === SING_A ? -ALTO_PAIR_DB : ALTO_PAIR_DB)) / 20) } });
