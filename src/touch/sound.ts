/**
 * The ensembles (D177): presets that give each voice an instrument of its own, chosen together so
 * the voices stand apart and sound well together (some sustained, some plucked and dying away; bright
 * above, round below), in four families: ACOUSTIC, BANDS (with a rhythm section), CHIP and MOOG. All
 * is synthesized (oscillators, filters, envelopes, a little drive, vowel formants); D190 adds two
 * recorded instruments (sampled.ts), whose patches keep a synthesized sound for any note not loaded yet.
 * A patch is played by chip.ts; the player's own voice takes its patch, shaped by the touch.
 * D292: the players now choose among five sounds only (PRESETS); the other patches are kept for later.
 */
import { guestGain } from "./sound/guests.ts";
import { CAPELLA_READING_SOUNDS, loadCapellaReadings, setCapellaSoundNow } from "./capella-readings.ts";
import type { SampledId } from "./sampled.ts";
import { CREDITS, RETIRED } from "./sound/credits.ts";
import { type Groove, type Kit, type Preset, PRESETS, type Slot, TRAVERSO, TRIALS, PROTOTYPES } from "./sound/presets.ts";
import type { Patch } from "./sound/patch-types.ts";
import { MIX_DOUBLE_LEVEL, PATCHES, type PatchId } from "./sound/patches.ts";
import { PIECE_TRIALS, pieceTrial } from "./sound/trials.ts";
import { bandBy } from "./band/picks.ts";
export { type Wave, SHAPES, type ShapedWave, isShaped, harmonicsOf } from "./sound/waves.ts";
export { type Osc, type Patch, type ContinuoPart, type Sing, type Vowel, type VoiceType, VOWELS, CONSONANTS } from "./sound/patch-types.ts";
export { SALON_SEND, ORGAN_SEND, STRING_BOW, STRING_BOW_CHANGE, STRING_SLUR, type GiveWay, type BowEntry, bowEntry, giveWayFall, CONSORT_SEND, CELLO_PHONE_LIFT, CONSORT_CELLO_PHONE_LIFT, PIANO_PHONE_LIFT, VOICE_SEND, HARPSI_ONE, PIANO_ONE, TRIAL_SEND, WIND_TONGUE, BASS_PHONE_LIFT, LOW_PHONE_LIFT, PIZZ_PHONE_LIFT, BAND_SEND, CONTINUO, CONSOLE_CELLO_PHONE_LIFT, BAND_CELLO_PHONE_LIFT, TRIO_SEND, TRIO_JOIN, TRIO_TONGUE, TRIO_SWELL, TRIO_COMPASS, TRIO_CONTINUO, inCompass, TRIO_BASSOON_PHONE_LIFT, TRIO_CELLO_PHONE_LIFT, CONTINUO_CELLO, CONTINUO_HARPSI, BRASS_SEND, TRUMPET_ALTO, BRASS_BASS_SEND, BRASS_BASS_R, BRASS_BASS_PHONE_HP, BRASS_BASS_PHONE_LIFT, BRASS_HORN_PHONE_LIFT, BRASS_TONGUE, JAZZ_SEND, JAZZ_MOTOR, JAZZ_PIANO_SHELF, JAZZ_I6_LEVEL, JAZZ_SAX_SHELF, JAZZ_GUITAR_SHELF, JAZZ_BASS_PHONE_LIFT, BASS_PHONE_EXCITE, JAZZ_BASS_PHONE_EXCITE, BOSSA2_BASS_PHONE_EXCITE, SALSA2_BASS_PHONE_EXCITE, ABBEY2_BASS_PHONE_EXCITE, KRAUT2_MOOG_PHONE_LIFT, SALSA2_BASS_LEVEL, JAZZ_BASS_WOOD, ABBEY_SEND, ABBEY_PIANO_SHELF, ABBEY_GUITAR_SHELF, ROCK_BASS_PHONE_LIFT, ROCK_BASS_WOOD, KRAUT_SEND, KRAUT_ECHO, KRAUT_GUITAR_SHELF, CHORO_SEND, CHORO_CAVACO_SHELF, CHORO_CAVACO_HP, CHORO_BASS_PHONE_LIFT, SALSA_SEND, SALSA_PIANO_SHELF, SALSA_BASS_ROUND, SALSA_BASS_PHONE_LIFT, BOSSA_SEND, SALSA2_SEND, SALSA2_TRUMPET_LEVEL, SALSA2_BITE, SALSA2_TRES_COURSES, SALSA2_TRES_SHELF, BOSSA2_SEND, BOSSA2_SUBTONE, BOSSA2_THUMB, CHORO2_SEND, CHORO2_COURSES, CHORO2_TREMOLO, CHORO2_BANDOLIM_SHELF, CHORO2_FLUTE_SHELF, BOSSA_GUITAR_PHONE_LIFT, BOSSA_PIANO_SHELF, KRAUT2_SEND, KRAUT2_LEVEL, ABBEY2_SEND, ABBEY2_LEVEL, BERLIN_SEND, VAUD_SEND, SEA_SEND, ORCH_SEND, ORCH_STAGE_DB } from "./sound/patch-tuning.ts";
export { JOINED, MIX_DOUBLE_LEVEL, PATCHES, type PatchId } from "./sound/patches.ts";
export { type Groove, type Kit, type FxKind, type Preset, BAND_SLIM, KEYS_SLIM, PRESETS, TRAVERSO, TRIALS, PROTOTYPES, OWN_PIECES, type SeatTable, mergeSeats } from "./sound/presets.ts";
export { type PieceTrial, PIECE_TRIALS, setPieceTrial, pieceTrialNow, trialSoundFor } from "./sound/trials.ts";
export { AOF_LEVELS, INV_LEVELS, DUET_LEVELS, F903_LEVELS, F906_LEVELS, RETIRE_LEVELS, GOLD_LEVELS, MO_LEVELS } from "./sound/piece-levels.ts";
export { EXPRESSIVE_ALL, setExpressiveAll, DYNAMIC_SOUNDS, expressiveAll, TONE_SOUNDS, toneAll, REGISTER_SOUNDS, registerAll, busoniReaches, SWELL_TONE_DB, swellToneDb, TONE_DB_SPAN, TONE_LEVEL_DB, toneLevelDb, STEPPED_SOUNDS, VOLUME_MID, VOLUME_DB_SCALE, VOLUME_DB_MAX, DUTY_UP_DB, DUTY_DOWN_DB, VIB_F_CENTS, VIB_F_MIN_S, chipVolume, dutyStep } from "./sound/expression.ts";
export { ORGAN_SAMPLED, RETIRED, WITHDRAWN_D890, PIANO_CREDIT, VOICES_CREDIT, CONSORT_CREDIT, BAND_STRINGS_CREDIT, VSCO_CREDIT, BAROQUE_CREDIT, WINDS_CREDIT, JAZZ_QUARTET_CREDIT, BOSSA_CREDIT, BRASS_CREDIT, TRIO_CREDIT, SALSA_CREDIT, CHORINHO_CREDIT, ABBEY_ROAD_CREDIT, KRAUTROCK_CREDIT, VAUDEVILLE_CREDIT, FLUTE_HARP_CREDIT, ORCHESTRA_CREDIT } from "./sound/credits.ts";
export { type Drum, grooveHits } from "./sound/grooves.ts";

export const creditFor = (id: string): string | null => CREDITS[presetById(id).id] ?? null;
/**
 * D1319: the voices the player plays where the band is a recording (recorded-band.ts; BenchApp sets it before the sound's recordings are
 * planned): only their instruments load, at full rate (chip/plans.ts). Null: every instrument, as the sound slims them.
 */
let recordedVoices: readonly number[] | null = null;
export const recordedVoicesNow = (): readonly number[] | null => recordedVoices;
export function setRecordedVoices(v: readonly number[] | null) {
  recordedVoices = v;
}
/** A sound the players may choose (D292: one of the five). */
/** D1311: CAPELLA and CAPELLA CHOIR are offered to every player on the Mass (D1310, capella-sounds.ts) though they live in PROTOTYPES; without
 * this a chosen CAPELLA fell back to CLASSIC CHIP (the owner, 2 Dec: "i cannot choose capella or caplle achoir … it doesn't behave as the
 * other buttons do"). Which pieces offer them stays with the pickers (pieceExtraSounds). */
const OFFERED_PROTOTYPES: ReadonlySet<string> = new Set(["capella", "capellaChoir", "capellaRec", "popChoir", "ddspStrings", "ddspYou"]);
/**
 * D1373 (the owner, 4 Dec 2026): DDSP STRINGS and DDSP STRINGS + YOU are rejected ("i don't like DDSP STRINGS at all") and SID 64 goes to the
 * developer view only (INBOX 4 Dec): none is in a player's picker (capella-sounds.ts `visibleSounds`), a stored choice of one opens on the
 * piece's own sound, and a piece whose own was SID 64 opens on CLASSIC CHIP (piece-sound.ts `soundFor`). The presets and their files stay.
 */
export const DEVELOPER_ONLY_SOUNDS: ReadonlySet<string> = new Set(["sid64", "ddspStrings", "ddspYou"]);
export const offered = (id: string) => PRESETS.some((p) => p.id === id) || OFFERED_PROTOTYPES.has(id);
/** D292: a stored choice as one of the five: a withdrawn one's stand-in (RETIRED), anything else not offered (TRAVERSO, an unknown id) CLASSIC CHIP. */
export function playerSound(id: string): string {
  const r = RETIRED[id] ?? id;
  return offered(r) ? r : "chip";
}
/** A preset by its id (a withdrawn one's stand-in, D249; TRAVERSO for WITH KIMIKO, D219; else CLASSIC CHIP). */
export const presetById = (id: string) => [...PRESETS, TRAVERSO, ...TRIALS, ...PROTOTYPES].find((p) => p.id === (RETIRED[id] ?? id)) ?? PRESETS[0];

/** Which of the five slots each of n voices takes (from the top down). */
export function slotOf(voice: number, count: number): number {
  const map: Record<number, number[]> = { 1: [0], 2: [0, 4], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4] };
  return (map[count] ?? map[5])[Math.min(voice, (map[count] ?? map[5]).length - 1)];
}

/** The ensemble playing now (set from the settings), and whether CHIP's and MOOG's drums play. */
let current: Preset = presetById("chip");
let drumsOn = true;
/** By its id, or a preset itself. */
export function setPreset(id: string | Preset) {
  current = typeof id === "string" ? presetById(id) : id;
  // D1309 (trial): CAPELLA's readings of the Mass, fetched while its recordings load (capella-readings.ts; no other sound fetches them).
  setCapellaSoundNow(current.id);
  if (CAPELLA_READING_SOUNDS.has(current.id)) void loadCapellaReadings();
}
export function preset(): Preset {
  return current;
}
export function setDrums(on: boolean) {
  drumsOn = on;
}
export const drums = () => drumsOn;
/**
 * D344 (WTC 1.57): play.html's DRUMS for the friends, a backing track under any sound: the sound's own
 * loop where it has one (CLASSIC CHIP's march on its chip kit), else BACKING_GROOVE on the band's kit.
 * Laid on the metre's beats by the game (the band's beat in ProtoGame: beats of the metre, compound
 * metres in threes, the final ritard followed), kept below and behind the music (chip.ts `drum`:
 * BACKING_LEVEL, the low end cut under BACKING_HIGHPASS_HZ, so the bass stays heard on a phone).
 * Sound only: judging never reads it.
 */
let backing = false;
export const BACKING_GROOVE: Groove = "chipMarch";
/** D344: the backing drums' share of the drums' usual level, and the cut below which they leave the bass alone. */
export const BACKING_LEVEL = 0.5;
export const BACKING_HIGHPASS_HZ = 220;
export function setBacking(on: boolean) {
  backing = on;
}
export const backingOn = () => backing;
/** D497, THE SOUND LAB's switch (on by default; the game never turns it off): off, a band's own drums (Preset.groove: JAZZ QUARTET's brushes, ABBEY ROAD's and KRAUTROCK's kit) are silent. */
let ownKit = true;
export function setOwnKit(on: boolean) {
  ownKit = on;
}
export const ownKitOn = () => ownKit;
/** The groove playing now, if any: a band's always, CHIP's and MOOG's when DRUMS is on; D344: the friends' backing. */
export function grooveNow(): { groove: Groove; kit: Kit } | null {
  const g = (ownKit ? current.groove : undefined) ?? (drumsOn ? current.drums : undefined) ?? (backing ? (current.drums ?? BACKING_GROOVE) : undefined);
  return g ? { groove: g, kit: current.kit ?? "acoustic" } : null;
}

/** D190: the recorded instruments the ensemble now plays, if any. */
export function sampledNow(): SampledId[] {
  const alts = Object.values(current.alts ?? {}).flatMap((ls) => (ls ?? []).flatMap((vs) => vs.map(([id]) => id)));
  // D578: a piece's own line-up (Preset.pieces) its recordings alone.
  // (D613: and the preset's `also`: BACH BRASS's entries' horn doubles with a piece's own line-up.)
  const own = pieceLayout?.only && pieceLayout.preset === current.id ? [...pieceLayout.slots.map(([id]) => id), ...(current.also ?? [])] : null;
  // D2004: and the Atlas mixer's instruments.
  const mixed = voiceMix && voiceMix.preset === current.id ? voiceMix.voices.flatMap((v) => v ?? []) : [];
  const ids = [...(own ?? [...(current.slots ?? []), ...Object.values(current.by ?? {}).flatMap((vs) => (vs ?? []).map(([id]) => id)), ...alts, ...(current.also ?? [])]), ...mixed];
  // TRIAL: and a doubling instrument's (Patch.double: BAROQUE BAND's continuo harpsichord). D504: and a continuo's (Patch.continuo).
  const pts: Patch[] = ids.flatMap((id) => {
    const p: Patch = PATCHES[id];
    return [p, ...(p.double ? [p.double.patch] : []), ...(p.sub ? [p.sub.patch] : []), ...(p.continuo ?? []).map((c) => c.patch)];
  });
  return [...new Set(pts.map((p) => p.sample).filter((s): s is SampledId => !!s))];
}

/**
 * D504: a piece's own layout for a preset (Preset.alts, chosen by trio.ts trioLayout from the piece's ranges): for
 * that preset and that number of voices, in place of `by`'s. Set when a piece starts (proto-game.ts); null: none.
 */
let pieceLayout: { preset: string; count: number; slots: readonly Slot[]; only?: boolean; pitches?: readonly (readonly number[])[] } | null = null;
export function setPieceLayout(l: { preset: string; count: number; slots: readonly Slot[]; only?: boolean; pitches?: readonly (readonly number[])[] } | null) {
  pieceLayout = l;
}
/**
 * D1088: each seat's pitches in a piece with doubling seats (BandVoice.as): the voice's own notes and its divisi on its seat,
 * each doubling instrument's on its own; null for any other piece (its instruments planned over all its pitches, as before).
 */
export function seatPitchesOf(f: { voices: readonly unknown[]; bandVoices?: readonly { of: number; notes: readonly (readonly number[])[]; as?: { seat: number } }[] }): number[][] | null {
  if (!f.bandVoices?.some((b) => b.as) || !Array.isArray(f.voices[0])) return null;
  const out: Set<number>[] = [];
  const add = (seat: number, notes: readonly (readonly number[])[]) => notes.forEach((n) => (out[seat] ??= new Set()).add(n[2]));
  (f.voices as readonly (readonly (readonly number[])[])[]).forEach((v, i) => add(i, v));
  for (const b of f.bandVoices) add(b.as ? b.as.seat : b.of, b.notes);
  return Array.from({ length: out.length }, (_, i) => [...(out[i] ?? [])].sort((a, b) => a - b));
}
/**
 * D1088: the pitches a recorded instrument plays in the piece's own line-up now, where the line-up has doubling seats (more
 * seats than voices, `pitches` set): the union of the seats it sounds on (as the seat's patch, its double or its continuo);
 * null otherwise. A line-up of thirteen seats then loads each instrument's zones for its own notes, not the whole choir's.
 */
export function samplePitchesNow(id: SampledId): number[] | null {
  const l = pieceLayout;
  if (!l?.pitches || l.preset !== current.id || l.slots.length <= l.count) return null;
  // D2004: the Atlas mixer moves instruments between voices: every pitch.
  if (voiceMix && voiceMix.preset === current.id) return null;
  const out = new Set<number>();
  l.slots.forEach(([pid], seat) => {
    const p: Patch = PATCHES[pid];
    // (A doubling seat plays its instrument alone: doublingPatch.)
    const plays = seat >= l.count ? [p] : [p, p.double?.patch, ...(p.continuo ?? []).map((c) => c.patch)];
    if (plays.some((q) => q?.sample === id)) for (const m of l.pitches![seat] ?? []) out.add(m);
  });
  return [...out];
}
/**
 * D578: a piece's own line-up on a sound (Preset.pieces), as setPieceLayout takes it (`only`: its recordings alone loaded,
 * sampledNow), or null where the piece has none.
 */
export function pieceLineUp(presetId: string, f: { id: string; voices: readonly unknown[]; bandVoices?: readonly { of: number; notes: readonly (readonly number[])[]; as?: { seat: number } }[] }, seatPitches?: readonly (readonly number[])[]): { preset: string; count: number; slots: readonly Slot[]; only: true; pitches?: readonly (readonly number[])[] } | null {
  // D86x: a piece trial's line-up on its sound (PIECE_TRIALS), in place of the sound's own.
  const tr = pieceTrial ? PIECE_TRIALS[pieceTrial] : null;
  const pr = presetById(presetId);
  const trim = PIECE_VOICE_DB[pr.id]?.[f.id];
  let slots = (tr && tr.sound === pr.id ? tr.pieces[f.id]?.[f.voices.length] : undefined) ?? pr.pieces?.[f.id]?.[f.voices.length] ?? (trim ? bandBy(pr, f.voices.length) : undefined);
  if (!slots) return null;
  // D1098: a voice measured weak on its sound in one piece (PIECE_VOICE_DB), its seat's level raised there.
  if (trim) slots = slots.map((sl, v): Slot => (trim[v] ? [sl[0], sl[1], (sl[2] ?? 1) * 10 ** (trim[v] / 20)] : sl));
  // D1088: a line-up with doubling seats: each seat's pitches (from the piece, or as the opening carries them).
  const pitches = slots.length > f.voices.length ? (seatPitches ?? seatPitchesOf(f)) : null;
  return { preset: presetId, count: f.voices.length, slots, only: true, ...(pitches ? { pitches } : {}) };
}
/**
 * D1098, INNER VOICES ON A PHONE (a player: "the tenor line was not enough loud"; docs/audits/inner-voices/): an alto or tenor
 * whose gap under the loudest voice alone (phone model, the band on it) exceeded the same piece's on the sampled harpsichord
 * by 3 LU or more, in one piece: its seat raised by that excess less 1.5 dB, at most 6 (dB, by preset, piece and voice).
 * D1099: and the bass so (the standing rule: the bass stays audible) where it sat 6 LU or more under, outside the 48 fugues
 * (D645 measures those whole). Some seats answer less than their dB (a band's lane compressing them): measured after.
 */
export const PIECE_VOICE_DB: Readonly<Record<string, Readonly<Record<string, Readonly<Record<number, number>>>>>> = {
  // D1105 (measured with the bus compressor out, D1104): CHORINHO BWV 998/1's bass 7.0 (3.8); PSYCH Contrapunctus 4's v1 5.5 (2.5);
  // BOSSA NOVA II/7's v1 5.7 (2.6).
  chorinho: { "bwv998-1": { 1: 2 } },
  fluteHarp: { wtc1p02: { 1: 12 } }, // D1600: cello under the harp, bars 29-33 (Quantz D1573); +12 dB leaves 1 of 122 cello notes covered (was 28)
  krautrock: { "bwv1080-04": { 1: 1.5 } },
  bossaNova: { wtc2f07: { 1: 1.5 } },
  pianoSampled: { wtc1f08: { 1: 3.5 } }, // alto 7.5 LU under (harpsichord 2.3)
  baroqueBand: { wtc1f09: { 1: 1.5 } }, // alto 7.5 (4.5)
  tomita: { "bwv1080-14": { 1: 6 } }, // alto 8.5 (0.5)
  berlinSchool: {
    "bwv1080-12i": { 2: 4 }, // tenor 13.0 (4.7), less D1097's 3
    "bwv1080-12r": { 3: 3.5 }, // D1099: bass 7.0 (2.1)
  },
  salsa: {
    "bwv988-28": { 1: 3 }, // alto 7.1 (2.7)
    "bwv998-2": { 2: 2.5 }, // D1099: bass 6.3 (2.2)
    "bwv795": { 2: 2.5 }, // D2010: bass 4.3 LU under the alto on a phone, owner: too far back (measured +3 dB: 1.5 under, computer bass +4 LU over the voices)
  },
  super16: {
    "bwv1043-1": { 2: 3, 3: 1.5, 4: 1.5 }, // 7.0 (2.4), 7.0 (3.8), 8.9 (5.7)
    "bwv1043-2": { 1: 3.5 }, // 7.8 (2.8)
    "bwv1043-3": { 2: 2 }, // 7.0 (3.6)
    "bwv54-1": { 1: 1.5, 2: 1.5, 3: 2.5, 4: 2, 5: 3 }, // 6.5 (3.4), 8.2 (5.1), 11.4 (7.3), 8.1 (4.7); D1099: bass 8.4 (3.8)
    "bwv54-3": { 2: 4.5 }, // tenor 7.3 (1.4)
  },
};
export const pieceLayoutNow = () => pieceLayout;
/**
 * D1088: a doubling instrument's seat (BandVoice.as.seat: after the voices') in the piece's own line-up on the sound now, or null
 * where the line-up seats none (the doubling then not sounded). Its recordings load with the line-up's (sampledNow).
 */
const DOUBLING_PATCHES = new Map<PatchId, Patch>();
/**
 * D1088: a doubling seat's instrument alone: without its own doubling or continuo (BAROQUE BAND's cello brings its harpsichord:
 * on the bassoon's seat that would put the harpsichord on the bass singer's line, notes the score does not give it). One object per patch.
 */
export function doublingPatch(id: PatchId): Patch {
  let p = DOUBLING_PATCHES.get(id);
  if (!p) {
    const { double: _d, continuo: _c, ...rest } = PATCHES[id] as Patch;
    DOUBLING_PATCHES.set(id, (p = rest as Patch));
  }
  return p;
}
export function doublingSeat(seat: number, count: number): Slot | null {
  const l = pieceLayout;
  return l && l.preset === current.id && l.count === count && seat >= count ? (l.slots[seat] ?? null) : null;
}
/** D593: a fugue's own level on a sound (Preset.levels: `gain`, and on a phone `phoneGain` too), 1 where it has none. */
export function pieceLevel(presetId: string, pieceId: string, phone: boolean): number {
  const l = presetById(presetId).levels?.[pieceId];
  return l ? (l.gain ?? 1) * (phone ? (l.phoneGain ?? 1) : 1) : 1;
}

/** D297: a voice's entry in the preset's own layout for its number of voices (Preset.by), if it has one. */
const byOf = (voice: number, count: number) => {
  const vs = pieceLayout && pieceLayout.preset === current.id && pieceLayout.count === count ? pieceLayout.slots : bandBy(current, count);
  return vs ? vs[Math.min(voice, vs.length - 1)] : null;
};

/**
 * D2004, the Atlas LISTEN tab's per-voice mixer: for one sound and one number of voices, each voice's instruments
 * (the first in the voice's own seat, the others with it in unison, as a continuo's parts: ContinuoPart.from -1, always);
 * null for a voice keeps the sound's own. Only the Atlas page (src/atlas-listen) sets it: the game never does, so its sound is unchanged.
 */
let voiceMix: { preset: string; count: number; voices: readonly (readonly PatchId[] | null)[] } | null = null;
const MIX_PATCHES = new Map<string, Patch>();
export function setVoiceMix(m: { preset: string; count: number; voices: readonly (readonly PatchId[] | null)[] } | null): void {
  voiceMix = m;
  MIX_PATCHES.clear();
}
export const voiceMixNow = () => voiceMix;
const mixOf = (voice: number, count: number): readonly PatchId[] | null => {
  const m = voiceMix;
  if (!m || m.preset !== current.id || m.count !== count) return null;
  const vs = m.voices[voice];
  return vs && vs.length ? vs : null;
};
/** The mixer's instrument for a voice: one alone is the patch itself; more, the first alone (doublingPatch) with the others joined. */
function mixPatch(ids: readonly PatchId[]): Patch {
  // D2094: a guest from another band at its trim here.
  const trimmed = (pt: Patch, id: PatchId): Patch => {
    const g = guestGain(current.id, id);
    return g === 1 ? pt : { ...pt, level: (pt.level ?? 1) * g };
  };
  if (ids.length === 1 && guestGain(current.id, ids[0]) === 1) return PATCHES[ids[0]];
  const key = ids.join("+");
  let p = MIX_PATCHES.get(key);
  if (!p) {
    if (ids.length === 1) {
      MIX_PATCHES.set(key, (p = trimmed(PATCHES[ids[0]], ids[0])));
      return p;
    }
    const { sub: _s, under: _u, ...main } = trimmed(doublingPatch(ids[0]), ids[0]);
    p = { ...main, continuo: ids.slice(1).map((id) => ({ patch: trimmed(doublingPatch(id), id), level: MIX_DOUBLE_LEVEL, from: -1 })) } as Patch;
    MIX_PATCHES.set(key, p);
  }
  return p;
}
/** D576: a voice's instrument (its patch's id) in the ensemble now, or null (the classic chip). */
export function patchIdFor(voice: number, count: number): PatchId | null {
  const mx = mixOf(voice, count);
  return mx ? mx[0] : ownPatchIdFor(voice, count);
}
/** D2004: a voice's instrument on the sound itself (the Atlas mixer's apart). */
export function ownPatchIdFor(voice: number, count: number): PatchId | null {
  const by = byOf(voice, count);
  if (by) return by[0];
  return current.slots ? current.slots[slotOf(voice, count)] : null;
}
/** A voice's patch in the ensemble now, or null for the classic chip sound. */
export function patchFor(voice: number, count: number): Patch | null {
  const mx = mixOf(voice, count);
  if (mx) return mixPatch(mx);
  const by = byOf(voice, count);
  if (by) return PATCHES[by[0]];
  return current.slots ? PATCHES[current.slots[slotOf(voice, count)]] : null;
}

/** D615: a voice's seat on a computer where the preset gives one (Preset.desk), else null (`by`'s pan). */
export function deskSeatFor(voice: number, count: number): number | null {
  const d = current.desk?.[count];
  return d ? (d[Math.min(voice, d.length - 1)] ?? null) : null;
}
/** D297: a voice's pan and level in the ensemble now where its preset sets them (Preset.by), else null. */
export function placeFor(voice: number, count: number): { pan: number; level: number } | null {
  const by = byOf(voice, count);
  return by ? { pan: by[1], level: by[2] ?? 1 } : null;
}

// D482: D186's layerHits (drums added as the player's run grew) removed: no sound follows the streak.

/**
 * D536, THE OUTPUT'S LEVEL for the studio (music-events.ts: the picture's light follows the sound's real level): the Chip
 * master's meter, post-limiter (chip.ts Chip.meterLevel: the RMS past the ceiling, 0..1, smoothed). The Chip gives its
 * meter as it is made (`chipMeter`); the first gives music-events.ts this reading (its setOutputLevel, passed in: sound.ts
 * imports nothing of the studio's, no cycle). The meter is made on the first reading, and the studio reads it only while
 * its stage is drawn (event-fx.ts): with the stage off, nothing is measured.
 */
let meterOf: (() => number) | null = null;
let levelGiven = false;
export function chipMeter(fn: () => number, give?: (f: () => number) => void) {
  meterOf = fn;
  if (!levelGiven && give) {
    levelGiven = true;
    give(outputLevel);
  }
}
/** The output's level now (0..1; 0 before a Chip is made). */
export function outputLevel(): number {
  return meterOf ? meterOf() : 0;
}
