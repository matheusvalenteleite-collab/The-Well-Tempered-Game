/**
 * D632, THE SEATS BY RANGE: for each sound whose voices were folded an octave (D631's audit, before), each of the 48 fugues
 * and each voice, the band's instrument whose recorded compass covers the voice's written line in that fugue, as a piece's
 * own line-up (Preset.pieces, written to src/touch/octave-seats.ts):
 *   1. the voice's own instrument where it covers the line (compass ± its maxShift, else ± MAX_SHIFT_ANY);
 *   2. else the first of the band's NEAR substitutes (SUBS: the band's own instruments of the same role, in order) that covers it
 *      (within NEAR_TOL semitones: a brass voice kept brass for one note a semitone past the trumpet's reach);
 *   3. else, where the own instrument misses by more than TOL semitones, the near or FAR substitute that misses least;
 *   4. else the own instrument, its set extended to the line (sampled.ts `extend`: the nearest recording retuned).
 * D637: first of all the line-up that leaves fewest notes read more than STRETCH_MAX semitones from a recording (stretchOf:
 * the set as the fugue's plan leaves it), the band's own instruments traded or a substitute taken for it; STRETCH_KEPT's
 * instruments excepted (a band's own colour kept on its line: test/d635's allow-list says why).
 * The bass keeps its instrument (the phone's bass, the band's foundation): its set extended where it must be. The seat's pan
 * and level stay (the mix as it was; D933: but where SEAT_LEVELS says); only the instrument changes.
 *
 *   node tools/touch/octaves/seats.ts          writes src/touch/octave-seats.ts and lists every swap
 */
import { writeFileSync } from "node:fs";
import { soundPlans, voicing } from "../../../src/touch/chip.ts";
import { nameOfMidi, nearestSample, reachOf, sampledMidis, SAMPLED, setFor, MAX_SHIFT_ANY, STRETCH_MAX } from "../../../src/touch/sampled.ts";
import { STOP_FAMILIES } from "../../../src/touch/consort-stops.ts";
import { stageFor } from "../../../src/touch/stage.ts";
import { OWN_PIECES, PATCHES, patchIdFor, type Patch, presetById, setPieceLayout, setPreset, type PatchId } from "../../../src/touch/sound.ts";
import type { TouchFugue } from "../../../src/touch/fugue.ts";
import { AUDIT_SOUNDS } from "./audit.ts";
import { COLLECTIONS } from "../stretch/collections.ts";
import { TRIO_ID, trioLayout } from "../../../src/touch/trio.ts";
import { WTC_FUGUES } from "./audit.ts";
import { familyPatches, familyPlace, FAMILY_PLACES } from "./family-seats.ts";

type Slot = readonly [PatchId, number, number?];
/**
 * D933: a seat's level where its substitute sounds far louder than the instrument it replaces (by voice): BAROQUE BAND's
 * oboe on I/9's top line (the violin's seat, 1.11) measured 7.9 dB over the violin and 5.9 over the cello on the phone
 * model, the band's trims lifting the others 5.5 dB to it (the whole -20.8 LUFS, into the limiter); 0.79 (-3 dB: still the top, the balance kept; sound.ts levels the rest).
 * D1000: II/1's prelude on CHORINHO, the 7-string's bass 1.41 (+3 dB: its held pedal no longer lost on a phone, its trim at
 * the cap); II/16's prelude on BAROQUE BAND, the tenor's cello 1.07 (1.32 before, -1.8 dB), so the alto is heard beside it.
 * D1031: I/9's oboe seat 1.12 (0.79 before): BAROQUE BAND's TinySOL oboe even over its compass (the VSCO oboe's top was 14 dB up
 * from G#5): with D934's trims the player's oboe 1.3 LU under the mix on the phone model again (D934's).
 */
export const SEAT_LEVELS: Readonly<Record<string, Readonly<Record<string, Readonly<Record<number, number>>>>>> = { baroqueBand: { wtc1f09: { 0: 1.12 }, wtc2p16: { 2: 1.07 } }, chorinho: { wtc2p01: { 2: 1.41 } } };
/**
 * D1185: a seat level that belongs to its instrument, not to the seat (CHORINHO's flute 2 dB up over the bandolim's plucks):
 * where a substitute takes the seat it plays at its own level.
 */
export const INSTRUMENT_SEAT_LEVEL: Readonly<Record<string, readonly PatchId[]>> = { chorinho: ["c2Flute"] };
const ownLevel = (sound: string, seat: Slot, pick: PatchId): number | undefined => (pick !== seat[0] && INSTRUMENT_SEAT_LEVEL[sound]?.includes(seat[0]) ? undefined : seat[2]);
/** Semitones past the reach a near substitute may miss by and still take the seat (its set extended that far: II/10's C3 on the trumpet, E3's recording read 4 down). */
export const NEAR_TOL = 1;
/** Semitones past the reach the own instrument may miss by before a far substitute is weighed. */
export const TOL = 3;

/** The substitutes by sound: for an instrument, the NEAR ones (taken where they cover) and the FAR (where the own misses by more than TOL). */
/** D1925: instruments a sound keeps off every line of its own (they play only as the continuo: ZELENKA TRIO's cello and harpsichord). */
export const NEVER_ON_A_LINE: Readonly<Record<string, readonly PatchId[]>> = { oboeTrio: ["trioHarpsi", "trioCello"] };
export const SUBS: Readonly<Record<string, Partial<Record<PatchId, { near: readonly PatchId[]; far?: readonly PatchId[]; stretch?: readonly PatchId[] }>>>> = {
  // SALSA: the brass front line and the tres trade seats; the baby bass keeps the bass.
  salsa: { s2Trombone: { near: ["s2Trumpet", "s2Tres"] }, s2Trumpet: { near: ["s2Trombone", "s2Tres"] }, s2Tres: { near: ["s2Trumpet", "s2Trombone"] } },
  abbeyRoad: { a2Guitar: { near: ["a2Trumpet"] }, a2Trumpet: { near: ["a2Guitar"] } },
  // D1262: BEATLES: George's and John's guitars and the trumpet trade seats; the piano and Paul's bass keep theirs.
  beatles: { a2Guitar: { near: ["a3John", "a3Hofner"] }, a3John: { near: ["a2Guitar", "a3Hofner"] }, a3Hofner: { near: ["a3John", "a2Guitar"] }, a3Vox: { near: ["a3Hofner", "a3John"] } },
  // (D637: II/2's tenor down to C2, past the viola, on the band's cello: two cellos, as STRING CONSORT's low viola, D632.)
  baroqueBand: { bandOboe: { near: ["bandViola"] }, bandViolin: { near: ["bandViola"] }, bandViola: { near: ["bandViolin", "bandOboe"], stretch: ["bandCello"] } },
  // D1925: woodwinds first: no line of its own for the harpsichord (it was oboe I's far substitute: 23 of the 29 three-voice seatings had it on a line); the oboes' low lines go to the bassoon, then the cello.
  oboeTrio: { trioOboe1: { near: ["trioOboe2"], far: ["trioBassoon"] }, trioOboe2: { near: ["trioOboe1"], far: ["trioBassoon"] }, trioBassoon: { near: [] } },
  bachBrass: { bachHorn: { near: ["bachTrumpet"] }, bachTrombone: { near: ["bachHorn", "bachTrumpet"] }, bachTrumpet: { near: ["bachHorn", "bachTrombone"] }, bachTrumpetMute: { near: ["bachTrumpet"] } },
  // JAZZ QUARTET: the vibraphone stays the lead (traded only, never replaced: the band's one voice of its own).
  jazzQuartet: {},
  chorinho: { c2Flute: { near: ["c2Clarinet", "c2Bandolim"] }, c2Clarinet: { near: ["c2Flute", "c2Bandolim"] }, c2Bandolim: { near: ["c2Cavaco"] } },
  bossaNova: { b2Flute: { near: ["b2Sax", "b2Guitar"] }, b2Sax: { near: ["b2Flute", "b2Guitar"] } },
  vaudeville: { vdXylo: { near: [], far: ["vdClarinet"] }, vdClarinet: { near: ["vdBassoon"] } },
  fluteHarp: { seaFlute: { near: ["seaViola"], far: ["seaHarp"] }, seaViola: { near: ["seaHarp"] } },
  orchestraOrgan: { orViolin1: { near: ["orViola"] }, orViolin2: { near: ["orViola"] }, orViola: { near: ["orCello", "orViolin2"] } },
  stringConsort: { consViolin: { near: ["consViola"] }, consViola: { near: ["consCello", "consViolin"] } },
  trialWinds: { trialOboe: { near: ["trialClarinet"] }, trialFlute: { near: ["trialOboe", "trialClarinet"] }, trialClarinet: { near: ["trialOboe", "trialHorn", "trialBassoon"] } },
  // D637: the stretched reads' bands (tools/touch/stretch/audit.ts): their own instruments traded among the upper voices
  // (SUPER 16-BIT's strings with the harpsichord; D890: TRACKER withdrawn), SOLO VOICES' singers a neighbouring voice's singer
  // (`stretch`: taken only where they leave fewer notes stretched, never for the compass alone).
  super16: {},
  soloVoices: { singS: { near: [], stretch: ["singA"] }, singA: { near: [], stretch: ["singS", "singT"] }, singT: { near: [], stretch: ["singA", "singB"] } },
};
/**
 * D637: the sounds whose line-ups are chosen for the stretch first (the others' stretched notes are on the bass, which keeps
 * its instrument, or would cost the band its colour: ZELENKA TRIO's alto on the harpsichord for one note; test/d635's allow-list).
 */
export const STRETCH_SEATS: ReadonlySet<string> = new Set(["super16", "soloVoices", "baroqueBand", "oboeTrio"]);
/** D637: an instrument kept on its line though some notes are read past STRETCH_MAX (a band's own colour: test/d635's allow-list). */
export const STRETCH_KEPT: Readonly<Record<string, readonly PatchId[]>> = { vaudeville: ["vdXylo"] };
/**
 * D781 → D900: A LOWEST LINE THAT CLIMBS INTO THE TREBLE is seated like an upper voice (the band's instrument that leaves
 * fewest notes stretched, then misses its compass least), on every sound. The rule: more than LOW_TREBLE_MAX of its notes
 * (the player's and the band's parts of the line) over C5. The bands' bass instruments are recorded up to about G4-C5, so a
 * bass line reads no more than a handful of notes there; a left hand that crosses over the right (BWV 906's Fantasia, up to
 * A♭5; the Goldberg's hand-crossing variations) reads dozens. Over every playable piece it takes BWV 906's Fantasia (39 notes
 * over C5) and the Goldberg's Variations 5, 8, 11, 14, 17, 20, 26, 28 and 29 (8 to 59); the next, II/21's prelude and BWV
 * 906's Fugue, have 4.
 */
export const LOW_TREBLE_MIDI = 72;
export const LOW_TREBLE_MAX = 5;
export function lowLineFree(f: Pick<TouchFugue, "voices" | "bandVoices">): boolean {
  const v = f.voices.length - 1;
  if (v < 1) return false;
  const line = [...f.voices[v], ...(f.bandVoices ?? []).filter((x) => x.of === v).flatMap((x) => x.notes)];
  return line.filter((n) => n[2] > LOW_TREBLE_MIDI).length > LOW_TREBLE_MAX;
}
/** D641: beyond the 48 fugues a kept instrument stays on its line only while no note of it is read further than this (the fugues' worst, VAUDEVILLE's A#3). */
export const KEPT_MAX = 9;

/** D637: the notes of a line a patch reads more than STRETCH_MAX semitones from a recording (its set as planned). */
export function stretchOf(id: PatchId, line: readonly number[]): number {
  const pt = PATCHES[id];
  const inst = pt.sample ? SAMPLED[pt.sample] : null;
  if (!inst) return 0;
  let n = 0;
  for (const m of line) {
    const near = nearestSample(setFor(inst, m), m);
    if (near !== null && Math.abs(m - near) > STRETCH_MAX) n++;
  }
  return n;
}

/** How far a line leaves a patch's base reach (0: it covers; + over the top, - under the lowest; the larger side). */
export function excess(id: PatchId, line: readonly number[]): number {
  const pt = PATCHES[id];
  const inst = pt.sample ? SAMPLED[pt.sample] : null;
  if (!inst || !line.length) return 0;
  const lim = inst.maxShift ?? MAX_SHIFT_ANY;
  let up = 0;
  let down = 0;
  for (const m of new Set(line)) {
    const ms = sampledMidis(setFor(inst, m));
    if (!ms.length) continue;
    up = Math.max(up, m - (ms[ms.length - 1] + lim));
    down = Math.max(down, ms[0] - lim - m);
  }
  return up >= down ? up : -down;
}

function permutations(xs: readonly number[]): number[][] {
  if (xs.length <= 1) return [[...xs]];
  return xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r]));
}

export function seatsFor(sound: string) {
  const p = presetById(sound);
  setPreset(p);
  const out: Record<string, Record<number, Slot[]>> = {};
  const log: string[] = [];
  const subs = SUBS[sound] ?? {};
  for (const f of WTC_FUGUES) {
    const count = f.voices.length;
    const own = OWN_PIECES[sound]?.[f.id]?.[count];
    const base: readonly Slot[] | undefined = own ?? (sound === TRIO_ID ? trioLayout(f, false).slots : p.by?.[count]);
    if (!base) continue;
    setPieceLayout({ preset: sound, count, slots: base, only: true });
    // The game's plan for the piece with this line-up (a slimmed band's sparse zones).
    soundPlans(f.voices.flat().map((n) => n[2]), [], null);
    const lines = f.voices.map((vs, v) => [...vs, ...(f.bandVoices ?? []).filter((b) => b.of === v).flatMap((b) => b.notes)].map((n) => n[2]));
    const seatOf = (v: number) => base[Math.min(v, base.length - 1)];
    // D637: a voice's stretched notes on an instrument (none counted on the bass, which keeps its own, nor on a kept one).
    const stretch = (id: PatchId, v: number) => (!STRETCH_SEATS.has(sound) || v === count - 1 || STRETCH_KEPT[sound]?.includes(id) ? 0 : stretchOf(id, lines[v]));
    // The instrument a voice ends on from `traded` (its seat's, or another upper seat's): itself where it covers, else a
    // near substitute that covers (within NEAR_TOL, and better), else past TOL the least missing near or far one.
    const settle = (traded: PatchId, line: readonly number[], v: number): PatchId => {
      const mine = excess(traded, line);
      const s = subs[traded];
      if (!s || v === count - 1) return traded;
      // D637: the pick by the compass, and then, where it leaves notes stretched, the near or stretch substitute that leaves fewest.
      const byCompass = compassPick(traded, line, v, mine, s);
      const st = stretch(byCompass, v);
      if (st === 0) return byCompass;
      let pick = byCompass;
      let least = st;
      for (const c of [...s.near, ...(s.stretch ?? [])]) if (stretch(c, v) < least) (least = stretch(c, v)), (pick = c);
      return pick;
    };
    const compassPick = (traded: PatchId, line: readonly number[], v: number, mine: number, s: NonNullable<(typeof subs)[PatchId]>): PatchId => {
      if (mine === 0) return traded;
      const near = s.near.find((c) => Math.abs(excess(c, line)) <= NEAR_TOL && Math.abs(excess(c, line)) < Math.abs(mine));
      if (near) return near;
      // (A far substitute only for the seat's own instrument: never reached through a trade.)
      let pick = traded;
      if (Math.abs(mine) > TOL && traded === seatOf(v)[0]) {
        let least = Math.abs(mine);
        for (const c of [...s.near, ...(s.far ?? [])]) if (Math.abs(excess(c, line)) < least) (least = Math.abs(excess(c, line))), (pick = c);
      }
      return pick;
    };
    // A voice is settled well where its instrument covers it within NEAR_TOL, or it keeps its own seat's instrument missing
    // by TOL or less (that set extended, D633).
    const fine = (id: PatchId, v: number) => Math.abs(excess(id, lines[v])) <= (id === seatOf(v)[0] ? TOL : NEAR_TOL);
    // The line-up's own instruments traded among the upper voices (the bass keeps its seat), each then settled: the order
    // whose result leaves fewest voices unsettled, then the least they miss by, then the fewest of the line-up's instruments lost (SALSA's
    // trombone kept by trading it to the tenor), then the fewest seats changed, the fewest traded, the least missed (the
    // line-up itself where it covers).
    const upper = [...Array(count - 1).keys()];
    let picks: PatchId[] = [];
    let traded: PatchId[] = [];
    let best = [Infinity, Infinity, Infinity, Infinity, Infinity, Infinity, Infinity];
    for (const perm of permutations(upper)) {
      const tr = [...perm.map((from) => seatOf(from)[0]), seatOf(count - 1)[0]];
      const pk = tr.map((id, v) => settle(id, lines[v], v));
      const ex = pk.map((id, v) => excess(id, lines[v]));
      const left = [...pk];
      let lost = 0;
      for (let v = 0; v < count; v++) {
        const k = left.indexOf(seatOf(v)[0]);
        if (k < 0) lost++;
        else left.splice(k, 1);
      }
      const key = [pk.reduce((a, id, v) => a + stretch(id, v), 0), pk.filter((id, v) => !fine(id, v)).length, ex.reduce((a, e, v) => a + (fine(pk[v], v) ? 0 : Math.abs(e)), 0), lost, pk.filter((id, v) => id !== seatOf(v)[0]).length, perm.filter((from, v) => from !== v).length, ex.reduce((a, e) => a + Math.abs(e), 0)];
      const better = key.findIndex((x, i) => x !== best[i]);
      if (better >= 0 && key[better] < best[better]) (best = key), (picks = pk), (traded = tr);
    }
    const slots: Slot[] = [];
    let changed = false;
    for (let v = 0; v < count; v++) {
      const seat = seatOf(v);
      const line = lines[v];
      const pick = picks[v];
      if (pick !== seat[0]) {
        changed = true;
        const lo = Math.min(...line);
        const hi = Math.max(...line);
        log.push(`${sound} ${f.id} v${v} (${nameOfMidi(lo)}-${nameOfMidi(hi)}): ${seat[0]} (misses by ${excess(seat[0], line)}) → ${pick} (${excess(pick, line)})${traded[v] !== seat[0] && pick === traded[v] ? " (traded)" : ""}`);
      }
      const lv = SEAT_LEVELS[sound]?.[f.id]?.[v] ?? ownLevel(sound, seat, pick);
      slots.push(lv !== undefined ? [pick, seat[1], lv] : [pick, seat[1]]);
    }
    // D1000: a piece SEAT_LEVELS names keeps its row even where no seat moved (its level the only change).
    if (changed || SEAT_LEVELS[sound]?.[f.id]) out[f.id] = { [count]: slots };
  }
  setPieceLayout(null);
  return { seats: out, log };
}

/** D641: the stretched notes of a line on a patch and on every part that follows it (its double, its stage parts where the piece is staged, a consort's stops). */
export function partsStretch(id: PatchId, line: readonly number[], staged: boolean): number {
  const pt = PATCHES[id];
  const parts: Patch[] = [pt];
  if (pt.double) parts.push(pt.double.patch);
  for (const c of pt.continuo ?? []) if (c.from !== undefined && staged) parts.push(c.patch);
  for (const fam of STOP_FAMILIES) if (fam[0] === pt) parts.push(...fam.slice(1));
  let n = 0;
  for (const q of parts) {
    const inst = q.sample ? SAMPLED[q.sample] : null;
    if (!inst) continue;
    for (const m of line) {
      const near = nearestSample(setFor(inst, m), m);
      if (near !== null && Math.abs(m - near) > STRETCH_MAX) n++;
    }
  }
  return n;
}

/** D850: a line's notes past a patch's declared reach (sampled.ts reachOf, as D640's audit) yet within STRETCH_MAX of a recording: not allowed. */
export function pastReach(id: PatchId, line: readonly number[]): number {
  const pt = PATCHES[id];
  const inst = pt.sample ? SAMPLED[pt.sample] : null;
  if (!inst) return 0;
  let n = 0;
  for (const m of line) {
    const set = setFor(inst, m);
    const r = reachOf(inst, set);
    const near = nearestSample(set, m);
    if ((m > r.hi || m < r.lo) && near !== null && Math.abs(m - near) <= STRETCH_MAX) n++;
  }
  return n;
}

/** D641: the worst read of a line on a patch (semitones from its nearest recording, the set as planned). */
function worstOf(id: PatchId, line: readonly number[]): number {
  const pt = PATCHES[id];
  const inst = pt.sample ? SAMPLED[pt.sample] : null;
  if (!inst) return 0;
  let w = 0;
  for (const m of new Set(line)) {
    const near = nearestSample(setFor(inst, m), m);
    if (near !== null) w = Math.max(w, Math.abs(m - near));
  }
  return w;
}

/**
 * D641, THE SEATS BEYOND THE 48 FUGUES (tools/touch/stretch/collections.ts: the preludes, the tutorial, MORE BACH, the
 * concertos, the chorales, on every sound): a piece of up to 13 voices, so no search over trades. Each upper voice whose
 * instrument leaves notes read more than STRETCH_MAX from a recording takes the band's recorded instrument (any of its
 * line-ups' patches) that leaves fewest, then misses its compass least, its own kept on a tie; the bass keeps its own
 * (D781, D900: but a lowest line that climbs into the treble, lowLineFree);
 * STRETCH_KEPT's instruments stay where no note is read past KEPT_MAX. The seat's pan and level stay. D850: an upper voice
 * with notes past its instrument's declared reach (none stretched) takes, likewise, the one that misses its compass least
 * without stretching any.
 */
export function seatsForPieces(sound: string, pieces: readonly TouchFugue[]) {
  const p = presetById(sound);
  setPreset(p);
  const cands = [...new Set([...Object.values(p.by ?? {}).flatMap((sl) => (sl ?? []).map((x) => x[0])), ...(p.slots ?? [])])].filter((id): id is PatchId => !!id && !!PATCHES[id as PatchId]?.sample && !NEVER_ON_A_LINE[sound]?.includes(id));
  const out: Record<string, Record<number, Slot[]>> = {};
  const log: string[] = [];
  // D1125: a synthesized sound with family seats (family-seats.ts) has no recordings to stretch, but its big choruses are still seated.
  const synthFamilies = !cands.length && !!FAMILY_PLACES[sound];
  if (!cands.length && !synthFamilies) return { seats: out, log };
  // (The band's bass instruments: an upper voice takes one only where no other serves.)
  const basses = new Set(Object.values(p.by ?? {}).map((sl) => sl?.[sl.length - 1]?.[0]).filter(Boolean));
  for (const f of pieces) {
    const count = f.voices.length;
    if (count < 2) continue;
    const own = OWN_PIECES[sound]?.[f.id]?.[count];
    if (synthFamilies && !(f.families?.length === count)) continue;
    // D1096: a big chorus (ten lines or more, TouchFugue.families) seats each line on an instrument of its family (family-seats.ts), whatever
    // line-up the sound has for that many voices (SUPER 16-BIT's 13 is the harpsichord concertos'); a hand-made line-up (Preset.pieces) still wins.
    const familial = !own && !!p.slots && f.families?.length === count;
    let base: readonly Slot[] | undefined = own ?? (familial ? undefined : sound === TRIO_ID ? trioLayout(f, false).slots : p.by?.[count]);
    if (familial) {
      setPieceLayout(null);
      const lines = f.voices.map((vs, v) => [...vs, ...(f.bandVoices ?? []).filter((x) => x.of === v && !x.as).flatMap((x) => x.notes)].map((n) => n[2]));
      const ids = familyPatches(sound, f.families!, p.slots!, lines, excess, NEAR_TOL, f.voiceNames);
      // D1125: a synthesized sound with its own places for the families (family-seats.ts FAMILY_PLACES): their pan and level.
      const rank: Record<string, number> = {};
      const total: Record<string, number> = {};
      for (const fam of f.families!) total[fam] = (total[fam] ?? 0) + 1;
      base = ids.map((id, v) => {
        const fam = f.families![v];
        const k = (rank[fam] = (rank[fam] ?? -1) + 1);
        const place = FAMILY_PLACES[sound] ? familyPlace(sound, fam, k, total[fam]) : null;
        if (place) return (place.gain !== undefined ? [id, place.pan, place.gain] : [id, place.pan]) as Slot;
        const row = p.by?.[count]?.[v];
        const pan = row ? row[1] : +voicing(v, count).pan.toFixed(4);
        return [id, pan] as Slot;
      });
    }
    if (!base) {
      // (No line-up of the preset's own for this many voices: its slots, each voice at the place the engine gives it.)
      setPieceLayout(null);
      const b: Slot[] = [];
      for (let v = 0; v < count; v++) {
        const id = patchIdFor(v, count);
        if (!id) break;
        const vc = voicing(v, count);
        b.push(vc.gain !== 1 ? [id, +vc.pan.toFixed(4), +vc.gain.toFixed(4)] : [id, +vc.pan.toFixed(4)]);
      }
      if (b.length !== count) continue;
      base = b;
    }
    setPieceLayout({ preset: sound, count, slots: base, only: true });
    soundPlans(f.voices.flat().map((n) => n[2]), [], null);
    const seatOf = (v: number) => base![Math.min(v, base!.length - 1)];
    const slots: Slot[] = [];
    let changed = false;
    for (let v = 0; v < count; v++) {
      const seat = seatOf(v);
      const line = [...f.voices[v], ...(f.bandVoices ?? []).filter((x) => x.of === v).flatMap((x) => x.notes)].map((n) => n[2]);
      let pick = seat[0];
      const staged = !!stageFor(f, sound);
      const st = partsStretch(seat[0], line, staged);
      const kept = STRETCH_KEPT[sound]?.includes(seat[0]) && worstOf(seat[0], line) <= KEPT_MAX;
      // D850: or notes past its set's declared reach that are not stretched ones (D640's audit allows past-reach notes only
      // as stretched reads): a crossing upper line, like the Goldberg's Variation 20 right hand down to G2 on JAZZ QUARTET's vibes.
      const ex = st > 0 ? 0 : pastReach(seat[0], line);
      if ((v < count - 1 || lowLineFree(f)) && (st > 0 || ex > 0) && !kept && line.length) {
        // Fewest stretched, then the compass missed least, then not the band's bass, then one of this line-up's own.
        const inUp = new Set(base.map((x) => x[0]));
        const key = (c: PatchId) => [partsStretch(c, line, staged), Math.abs(excess(c, line)), basses.has(c) ? 1 : 0, inUp.has(c) ? 0 : 1];
        let best = [st, Infinity, 0, 0];
        // (D850: on the reach alone, only an instrument that leaves none past its reach unstretched may take the line.)
        const ok = (c: PatchId) => st > 0 || pastReach(c, line) === 0;
        // D1927: ZELENKA TRIO's seats are by family: an oboe's line goes to the other oboe, a bassoon's to a bassoon; the other family only where no one of its own family leaves it unstretched.
        const sameFamily = (c: PatchId) => sound !== "oboeTrio" || /Oboe/.test(c) === /Oboe/.test(seat[0]);
        for (const pool of sound === "oboeTrio" ? [cands.filter(sameFamily), cands] : [cands]) {
          for (const c of pool) {
            if (!ok(c)) continue;
            const k = key(c);
            const i = k.findIndex((x, j) => x !== best[j]);
            if (i >= 0 && k[i] < best[i]) (best = k), (pick = c);
          }
          if (best[0] === 0) break;
        }
        // (Its own kept where none does better on the stretch; D850: on the reach alone, where none reaches further without stretching.)
        if (st > 0 ? best[0] >= st : best[0] > 0 || pastReach(pick, line) > 0) pick = seat[0];
      }
      if (pick !== seat[0]) {
        changed = true;
        log.push(`${sound} ${f.id} v${v} (${nameOfMidi(Math.min(...line))}-${nameOfMidi(Math.max(...line))}): ${seat[0]} (${st} stretched) → ${pick} (${partsStretch(pick, line, staged)})`);
      }
      const lv = SEAT_LEVELS[sound]?.[f.id]?.[v] ?? ownLevel(sound, seat, pick);
      slots.push(lv !== undefined ? [pick, seat[1], lv] : [pick, seat[1]]);
    }
    // D1088: a doubling instrument's seats (after the voices': BandVoice.as) kept as the line-up has them.
    slots.push(...base.slice(count));
    // D1000: a piece SEAT_LEVELS names keeps its row even where no seat moved (its level the only change).
    // D1096: and a big chorus's, always (its family seats are not the sound's default for that many voices).
    if (changed || familial || SEAT_LEVELS[sound]?.[f.id]) out[f.id] = { [count]: slots };
  }
  setPieceLayout(null);
  return { seats: out, log };
}

type Table = Record<string, Record<string, Record<number, Slot[]>>>;
/** D700: the chunks and their pieces (the extras' collections: tools/touch/stretch/collections.ts). */
export const LAZY_SEATS: Readonly<Record<string, ReadonlySet<string>>> = Object.fromEntries(
  ([["more-bach", "more bach"], ["concertos", "concertos"], ["chorales", "chorales"]] as const).map(([file, name]) => [file, new Set(COLLECTIONS.find(([n]) => n === name)![1].map((p) => p.id))]),
);
/** D700: a seat table split into the main file's and each chunk's. */
export function splitSeats(all: Table): { main: Table; lazy: Record<string, Table> } {
  const main: Table = {};
  const lazy: Record<string, Table> = Object.fromEntries(Object.keys(LAZY_SEATS).map((k) => [k, {}]));
  for (const [sound, fs] of Object.entries(all))
    for (const [f, c] of Object.entries(fs)) {
      const k = Object.keys(LAZY_SEATS).find((n) => LAZY_SEATS[n].has(f));
      const t = k ? lazy[k] : main;
      (t[sound] ??= {})[f] = c;
    }
  return { main, lazy };
}
const seatBody = (all: Table) =>
  Object.entries(all)
    .map(([s, fs]) => `  ${s}: {\n${Object.entries(fs).map(([f, c]) => `    ${/^[A-Za-z_$][\w$]*$/.test(f) ? f : JSON.stringify(f)}: { ${Object.entries(c).map(([n, sl]) => `${n}: [${sl.map((x) => `[${x.map((y) => JSON.stringify(y)).join(", ")}]`).join(", ")}]`).join(", ")} },`).join("\n")}\n  },`)
    .join("\n");
const seatFile = (all: Table, doc: string, name: string) => `/**
 * ${doc}
 */
import type { PatchId } from "${name === "SEATS" ? "../sound.ts" : "./sound.ts"}";

type Slot = readonly [PatchId, number, number?];
export const ${name}: Readonly<Record<string, Readonly<Record<string, Partial<Record<number, readonly Slot[]>>>>>> = {
${seatBody(all)}
};
`;

if (import.meta.url === `file://${process.argv[1]}`) {
  const all: Record<string, Record<string, Record<number, Slot[]>>> = {};
  const lines: string[] = [];
  for (const sound of Object.keys(SUBS)) {
    const { seats, log } = seatsFor(sound);
    if (Object.keys(seats).length) all[sound] = seats;
    lines.push(...log);
  }
  // D641: and every other playable piece on every sound.
  const extra = COLLECTIONS.filter(([name]) => name !== "WTC fugues").flatMap(([, ps]) => ps);
  for (const sound of AUDIT_SOUNDS) {
    const { seats, log } = seatsForPieces(sound, extra);
    if (Object.keys(seats).length) all[sound] = { ...(all[sound] ?? {}), ...seats };
    lines.push(...log);
  }
  for (const l of lines) console.log(l);
  console.log(`${lines.length} seats changed`);
  // D700: the extras' seats each in a chunk of its own (src/touch/seats/, loaded with their notes: extra-seats.ts); the rest here.
  const { main, lazy } = splitSeats(all);
  for (const [name, table] of Object.entries(lazy)) writeFileSync(new URL(`../../../src/touch/seats/${name}.ts`, import.meta.url), seatFile(table, `D700, generated by tools/touch/octaves/seats.ts (do not edit by hand): the ${name} pieces' line-ups (D641), a chunk of their own,\n * loaded and merged with their notes (extra-seats.ts, fugue.ts loadExtras).`, "SEATS"));
  writeFileSync(new URL("../../../src/touch/octave-seats.ts", import.meta.url), seatFile(main, `D632, generated by tools/touch/octaves/seats.ts (do not edit by hand: change SUBS there and run it): each sound's per-fugue
 * line-ups where a voice's own instrument does not cover its written line in that fugue (the owner: "no note may sound in a
 * different octave from the one written"; D631: no fold, so the instrument is chosen by the line's range). Merged into
 * Preset.pieces (sound.ts), each as that piece's own line-up (D578): the seat's pan and level kept, its instrument the band's.
 * D641: and the preludes', the tutorial's and the Art of Fugue XIV's; D700: MORE BACH's, the concertos' and the chorales' in
 * src/touch/seats/ (chunks loaded with their notes).`, "OCTAVE_SEATS"));
}
