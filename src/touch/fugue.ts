/**
 * The touch game's pieces (D167: the 48 fugues; D168: and the 48 preludes), in the book's order, as
 * tools/touch/extract.ts cuts them from the study's corpus: each part (a fugue's voices, a prelude's
 * hands) a list of [onset, duration, MIDI, staff step] in ticks (tpq per quarter), the highest first; a
 * fugue's entries of the subject, each in its voice, as the subject or as the answer, with its key; the
 * keys the music reaches (entries, or a prelude's cadences); the sections the game plays one at a time.
 * D189: the entries' keys read again from the music, augmentations, diminutions and inversions marked,
 * Contrapunctus XIV's three subjects; each fugue's cadences and, where it has a regular one, its
 * countersubject against each entry (tools/touch/analysis.ts).
 */
import { PIECE_DATA as data, hydrate, isLoaded } from "./pieces-source.ts";
import type { Family } from "./families.ts";
import tutorialData from "../../data/touch/tutorial.json" with { type: "json" };
// D343: the MORE BACH and CHORALES notes load on demand (extras-data.ts, loadExtras); their index (ids, collections) now.
import extrasIndex from "../../data/touch/extras-index.json" with { type: "json" };

export type TouchNote = [on: number, dur: number, midi: number, step: number];

export interface TouchEntry {
  voice: number;
  /**
   * D189: "answer" where the entry's key is the dominant's (the answer's level), else "subject":
   * told by key, not by shape (a real answer has the subject's shape).
   */
  form: "subject" | "answer";
  /**
   * "c", "g", "Eb", "f#": minor in lower case. D189: read from the entry's own notes and the music
   * sounding with it (tools/touch/analysis.ts, entryKey), spelled as the score spells it ("e#").
   */
  key: string;
  bar: number;
  on: number;
  end: number;
  /** [onset, duration, MIDI, 1 where Bach varies the form] */
  notes: [on: number, dur: number, midi: number, varied: 0 | 1][];
  /** D189: the theme upside down (intervals mirrored). */
  inverted?: true;
  /** D189: in augmentation (2, every value doubled) or diminution (0.5); end is the scaled length. */
  scale?: 2 | 0.5;
  /** D189: a later subject of a triple fugue (Contrapunctus XIV: 2 the running subject, 3 B-A-C-H). */
  theme?: 2 | 3;
  /** D707: in a canon (the Art of Fugue's four), the statement's part: the leader or the follower. */
  canon?: "dux" | "comes";
}

/** D189: a cadence, as tools/touch/analysis.ts reads it (findCadences). */
export interface TouchCadence {
  /** The tick where the arrival chord begins: a strong beat. */
  on: number;
  bar: number;
  /** The key it closes in ("g", "Eb"). */
  key: string;
  /**
   * perfect: V–I, both in root position (the bass ^5 to ^1), the top voice on ^1; imperfect: the
   * same, the top voice on ^3; deceptive: V–vi (VI in minor); half: arriving on V; phrygian: iv⁶–V
   * in minor.
   */
  kind: "perfect" | "imperfect" | "deceptive" | "half" | "phrygian";
}

/** D189: the countersubject against an entry: in which voice, from when to when (ticks). */
export interface TouchCountersubject {
  /** The entry it accompanies: an index into the piece's entries. */
  entry: number;
  voice: number;
  on: number;
  end: number;
}

export interface TouchFugue {
  id: string;
  kind: "prelude" | "fugue";
  book: number;
  number: number;
  title: string;
  /** The fugue's key, minor in lower case. */
  key: string;
  bwv: string;
  meter: string;
  /** D1129: metre changes inside a piece (the St Anne fugue: 4/2, 6/4, 12/8): from each tick on, its metre; the first on 0 is `meter`. */
  meters?: { on: number; meter: string }[];
  tpq: number;
  length: number;
  barTicks: number;
  bars: { n: number; on: number }[];
  voiceNames: string[];
  voices: TouchNote[][];
  entries: TouchEntry[];
  /** The keys the music reaches, in time: a fugue's entries, a prelude's cadences. */
  keys: { on: number; key: string }[];
  /** Each MIDI pitch as the score spells it ("Eb4"). */
  spell: Record<string, string>;
  /** The passages the game plays one at a time, in ticks [from, to). */
  sections: { name: string; fromBar: number; toBar: number; from: number; to: number }[];
  /** D189: a fugue's cadences, in time (a prelude's: none yet). */
  cadences: TouchCadence[];
  /**
   * D189: the countersubject against each entry it accompanies, where the fugue has a regular one
   * (returning against two later entries at least and a third of them); empty where it has none.
   */
  countersubject: TouchCountersubject[];
  /**
   * D340: the MORE BACH and CHORALES tabs' pieces (tools/touch/more-bach.ts, chorales.ts): which
   * collection, the card's short name ("CONTRAPUNCTUS 5", "INVENTION 1"), the edition's credit line and
   * its page.
   */
  collection?: Collection;
  /** D1054: in the browser build's stubs only: what the entries hold (the grid asks before the notes arrive). */
  has?: { inverted: boolean; augmented: boolean; laterSubjects: boolean };
  /** D2106: in the browser build's MORE BACH and CHORALES stubs only: what a card reads of the notes (tools/touch/extras-cards.ts). */
  card?: { stars: number; entries: number };
  short?: string;
  credit?: string;
  source?: string;
  /** D351: an editor's reconstruction, not Bach's text as it survives (BWV 1059R): what it is, said on its card and pop-up. */
  reconstruction?: string;
  /** D340: the voices the player may take (the concerto's two solo violins); all where unset. */
  playable?: number[];
  /** D340: the voice offered first (a chorale's soprano). */
  defaultVoice?: number;
  /** D340: a chorale's fermatas: the ticks where the music goes on after each pause (held a beat longer than written). */
  fermatas?: number[];
  /** D340: the band's time in this piece (BAND TIME, D328): a chorale's band waits for the player after each fermata. */
  bandTime?: "waits";
  /**
   * D347: the words, a list a voice (empty for an instrument), packed by tools/touch/more-bach.ts
   * packLyrics; unpacked by lyrics.ts. Only the sung pieces (BWV 228, BWV 54) have them.
   */
  lyrics?: (number | string)[][];
  /**
   * D728: the chorales' second line of words, packed as `lyrics`: where the setting of the 389 writes two lines under
   * a note (a repeated section's second pass; or a second text the edition prints, its "Text 2"), the second.
   */
  lyricsSecond?: (number | string)[][];
  /** D728: where a chorale's words come from: its setting in the 389 (data/sources/chorale-lyrics/), how it was matched (exact, tune, bwv), the stanza labels printed. */
  words?: { setting: string; match: string; stanzas?: string[] };
  /**
   * D367: ornaments the piece's own data carries (the harpsichord concertos' written-out trills, read
   * back to their notes in the lines offered, tools/touch/concertos.ts untrill): [voice, onset, kern
   * signs, the edition's notes as written ([onset, length, MIDI] in ticks): the band sounds these].
   */
  ornaments?: [voice: number, on: number, signs: string, written?: [number, number, number][] | null, graces?: string[]][];
  /**
   * D1085: the sections the print repeats, each once more by the REPEAT button (D1081-D1082; for every player since D2097): its bars as the print numbers them
   * and the ticks [from, to) (a section's end is before the next section's upbeat, which its last bar holds; none is given where the data leaves out a first ending the print writes, D2097; `first` holds it where the data has it, D2099).
   */
  repeats?: { fromBar: number; toBar: number; from: number; to: number; first?: FirstEnding }[];
  /** D2100: the key signatures in force, each from its tick, in a piece whose second dance has another (absent: the piece's own `key` throughout). */
  signatures?: { on: number; key: string }[];
  /**
   * D363: the band-only voices: where an edition writes two notes at once in one voice (the kern
   * encodings' split spines in 14 of the 48, Mutopia's extra voices on a staff in Contrapunctus 5-7),
   * the voice (`voices[of]`) keeps one line and the rest is here, each list the notes of one voice's
   * divisi (tools/touch/divisi.ts). Played by the band, always (the player's voice too), sounding and
   * coloured as its parent `of` (its instrument, registration and slot: OtherNote.voice is `of`); no
   * voice of its own anywhere else: never offered to the player, not in voiceNames, not counted in
   * "N VOICES" or the ensemble's layout (which go by voices.length).
   */
  bandVoices?: BandVoice[];
  /**
   * D1096: a big chorus's (ten lines or more) line by line family (families.ts: voice, wood, strings, brass, continuo), read from the
   * lines' names: the colours, the legend, the seats and the phone's order of giving notes up go by it. Absent from every piece of nine
   * lines or fewer.
   */
  families?: Family[];
}

/**
 * D2099: a repeated section's first ending where it is not the second, which the piece's own lines hold: what sounds from `from` to the section's
 * end the first time, when the section comes again. `bandVoices` are one for one the piece's.
 */
export interface FirstEnding {
  from: number;
  voices: TouchNote[][];
  bandVoices?: BandVoice[];
  ornaments?: NonNullable<TouchFugue["ornaments"]>;
}

/** D363: a band-only voice: the notes a voice's divisi adds to its line, sounding as `of`. */
export interface BandVoice {
  of: number;
  notes: TouchNote[];
  /**
   * D1088: an instrument doubling the voice `of` (the Mass's flutes, oboes d'amore, strings and bassoons colla parte): it
   * sounds on seat `seat` of the piece's own line-up on the sound (Preset.pieces, the seats after the voices'), at `gain`
   * (6 dB under), whoever plays `of`; on a sound whose line-up for the piece has no such seat, not at all (the voice it
   * doubles already sounds those notes).
   */
  as?: { seat: number; gain: number };
  /** D1102: the print's ornament signs on this band-only voice's notes, by onset and pitch (the band plays them as it plays a line's). */
  orn?: [on: number, midi: number, signs: string][];
}

/** D363: the band-only notes of voice v (none in most pieces). */
export function bandNotes(f: TouchFugue, v: number): TouchNote[] {
  return (f.bandVoices ?? []).filter((b) => b.of === v).flatMap((b) => b.notes);
}

/** D363: voice v's notes as written, its line and its band-only divisi together (the score sheet's). */
export function writtenNotes(f: TouchFugue, v: number): TouchNote[] {
  const band = bandNotes(f, v);
  return band.length ? [...f.voices[v], ...band].sort((a, b) => a[0] - b[0] || b[2] - a[2]) : f.voices[v];
}

/** D363: every note that sounds in the piece: the voices' and the band-only voices' (for the samples to load, the box's range). */
export function everyNote(f: TouchFugue): TouchNote[] {
  return [...f.voices.flat(), ...(f.bandVoices ?? []).flatMap((b) => b.notes)];
}

/** D340: the collections beyond the WTC. */
export type Collection = "aof" | "mo" | "inv" | "sin" | "duet" | "keyboard" | "goldberg" | "suite" | "little" | "orgel" | "leipzig" | "ochorale" | "schuebler" | "concerto" | "motet" | "cantata" | "chorale" | "hconcerto" | "mass" | "cu3" | "ofugue";

/** All 96, each prelude before its fugue, Book I then Book II. */
export const PIECES = data as unknown as TouchFugue[];
export const FUGUES = PIECES.filter((p) => p.kind === "fugue");
export const PRELUDES = PIECES.filter((p) => p.kind === "prelude");

/**
 * D1054: in the browser build the 97 pieces start as light stubs (everything but `voices` and `entries`); this brings a piece's
 * notes in, once, before the piece is opened, listened to or judged. Resolves at once where the notes are already there (tests,
 * tools, pieces of other collections). Anything that reads `voices` or `entries` of a WTC piece must come after it.
 */
export function loadPiece(id: string): Promise<void> {
  const f = BY_ID.get(id);
  return f ? hydrate(f) : Promise.resolve();
}

/** A piece and, for the WTC's, its pair (MORE BACH's and the CHORALES' books, 3 and 4, have none in PIECES). */
function withPair(id: string): TouchFugue[] {
  const f = BY_ID.get(id);
  return f ? [f, ...PIECES.filter((p) => p !== f && p.book === f.book && p.number === f.number)] : [];
}

/** D1054: whether this piece and its pair have their notes in (the player's page may ask for one that has not yet arrived). */
export function pieceReady(id: string): boolean {
  return withPair(id).every(isLoaded);
}

/** D1054: a piece and its pair (the prelude of a fugue, the fugue of a prelude), the two the game may move between. */
export function loadPiecePair(id: string): Promise<void> {
  return Promise.all(withPair(id).map(hydrate)).then(() => undefined);
}

/** D1054: every WTC piece's notes (the developer pages, which read them all; the player's page asks for the ones it opens). */
export function loadAllPieces(): Promise<void> {
  return Promise.all(PIECES.map((p) => hydrate(p))).then(() => undefined);
}

/**
 * D1054: after the card grid is up, fetches the other pieces' notes quietly, two at a time, the nearest to the one in hand first,
 * so that a tap on any card finds the notes there (setPick waits for them if it does not).
 */
export function prefetchPieces(first: string): void {
  const order = [...PIECES].sort((a, b) => Number(a.id !== first) - Number(b.id !== first));
  let at = 0;
  const next = (): Promise<void> => (at < order.length ? hydrate(order[at++]).catch(() => undefined).then(next) : Promise.resolve());
  void next();
  void next();
}

/** D1054: what the card grid asks of a piece's entries, from the stub's flags where the notes are not yet in (cards.ts). */
export function entryKinds(f: TouchFugue): { inverted: boolean; augmented: boolean; laterSubjects: boolean } {
  if (f.has) return f.has;
  return { inverted: f.entries.some((e) => e.inverted), augmented: f.entries.some((e) => e.scale === 2), laterSubjects: f.entries.some((e) => e.theme) };
}

/** D270: the pieces the TUTORIAL teaches with (Invention No. 1, tools/touch/tutorial.ts): found by id, in no list. */
export const TUTORIAL_PIECES = tutorialData as unknown as TouchFugue[];

/**
 * D340: the MORE BACH tab's pieces (the Art of Fugue, the Musical Offering's ricercars, the Inventions and Sinfonias, BWV 1043), and the CHORALES tab's.
 * D343: empty until loadExtras() has brought their notes (a chunk of its own, about 3.9 MB: only once
 * play.html is unlocked and one of the two tabs is opened); their ids and collections are known at once
 * (MORE_INDEX, CHORALE_INDEX: data/touch/extras-index.json, tools/touch/extras-index.ts).
 */
export const MORE_BACH: TouchFugue[] = [];
export const CHORALES: TouchFugue[] = [];
export const MORE_INDEX: readonly (readonly [id: string, collection: Collection])[] = (extrasIndex as unknown as { more: [string, Collection][] }).more;
export const CHORALE_INDEX: readonly string[] = (extrasIndex as { chorales: string[] }).chorales;
const BY_ID = new Map<string, TouchFugue>([...TUTORIAL_PIECES, ...PIECES].map((f) => [f.id, f]));
let extras: Promise<void> | null = null;
/** D343: whether the MORE BACH and CHORALES notes are in (fugueById finds them). */
export const extrasLoaded = (): boolean => MORE_BACH.length > 0;
/** D343: brings the MORE BACH and CHORALES notes (once; later calls share the first). */
export function loadExtras(): Promise<void> {
  // D2106: in the browser build the lists alone, each piece's notes coming with its work's when it is opened (loadPiece); in tests, tools and
  // the developer's server the pieces whole.
  // D348: the HARPSICHORD CONCERTOS a chunk of their own (concertos-data.ts), fetched alongside.
  // D700: and their seats (extra-seats.ts), merged before any of their pieces is registered below.
  extras ??= Promise.all([import("./extras-data.ts"), import("./concertos-data.ts"), import("./extra-seats.ts").then((m) => m.loadExtraSeats())]).then(([{ MORE_DATA, CHORALE_DATA }, { CONCERTO_DATA }]) => {
    if (extrasLoaded()) return;
    CHORALES.push(...(CHORALE_DATA as TouchFugue[]));
    MORE_BACH.push(...(MORE_DATA as TouchFugue[]), ...(CONCERTO_DATA as TouchFugue[]));
    // As before: the WTC's own pieces (pieces.json) win over a MORE BACH or chorale of the same id.
    for (const f of [...CHORALES, ...MORE_BACH]) if (!PIECES.some((p) => p.id === f.id)) BY_ID.set(f.id, f);
  });
  extras.catch(() => (extras = null));
  return extras;
}

/** D2106: a piece of any tab with its notes, its list fetched first where it is an extra's. */
export async function loadAnyPiece(id: string): Promise<void> {
  if (!BY_ID.has(id) && !MADE.has(id)) await loadExtras();
  await loadPiece(id);
}

/**
 * D342: pieces made at load time by the manual (its drills, src/bench/manual/drill.ts, compiled from their
 * text into this format): found by id, in no list.
 */
const MADE = new Map<string, TouchFugue>();
export function registerPieces(ps: readonly TouchFugue[]) {
  for (const p of ps) MADE.set(p.id, p);
}

export function fugueById(id: string): TouchFugue {
  return BY_ID.get(id) ?? MADE.get(id) ?? PIECES[0];
}

/** "I·2 P", "I·2 F"; the Art of Fugue's "AoF·XIV". */
export function shortName(f: TouchFugue): string {
  if (f.short) return f.short;
  if (!f.book) return "AoF·XIV";
  return `${f.book === 1 ? "I" : "II"}·${f.number} ${f.kind === "prelude" ? "P" : "F"}`;
}

/**
 * The beat the music is counted in (D167): a quarter in 4/4, a half in 2/2, a dotted quarter in 6/8,
 * a dotted eighth in 12/16. Its length in ticks and how many there are in a bar.
 */
export function beatOf(f: TouchFugue, tick?: number): { ticks: number; perBar: number } {
  const [num, den] = meterAt(f, tick).split("/").map(Number);
  const unit = (f.tpq * 4) / den;
  return num % 3 === 0 && num > 3 ? { ticks: unit * 3, perBar: num / 3 } : { ticks: unit, perBar: num };
}

/** D1129: the metre in force at a tick (a piece's `meters`), the piece's own where none is given or none changes. */
export function meterAt(f: Pick<TouchFugue, "meter" | "meters">, tick?: number): string {
  if (tick === undefined || !f.meters?.length) return f.meter;
  return f.meters.filter((m) => m.on <= tick).at(-1)?.meter ?? f.meter;
}

/** D188: fugues only for now; a prelude asked for gives its fugue. */
export function fugueOnly(id: string): string {
  const f = fugueById(id);
  if (f.kind !== "prelude") return f.id;
  return FUGUES.find((x) => x.book === f.book && x.number === f.number)?.id ?? FUGUES[0].id;
}

/** The tick where bar n starts (the end of the piece past the last bar). */
export function barStart(f: TouchFugue, n: number): number {
  return f.bars.find((b) => b.n === n)?.on ?? f.length;
}

/** D2100: the key whose signature is printed at a tick: the piece's own, but in a dance joined to one in another key. */
export function signatureKeyAt(f: Pick<TouchFugue, "key" | "signatures">, tick: number): string {
  return f.signatures?.filter((k) => k.on <= tick).at(-1)?.key ?? f.key;
}

/** The key the music is in at a tick: the last reached (an entry begun, a cadence), the piece's own before the first. */
export function keyAt(f: TouchFugue, tick: number): string {
  return f.keys.filter((k) => k.on <= tick).at(-1)?.key ?? f.key;
}

/**
 * Where a tick falls in its bar (D184): the ticks since the bar began, by the bars as encoded (an
 * irregular bar keeps the bars after it right); before bar 1 (an upbeat, the count-in), counted back
 * from bar 1 in bars of the metre.
 */
export function inBar(f: TouchFugue, tick: number): number {
  const bars = f.bars;
  if (!bars.length || tick < bars[0].on) {
    const first = bars[0]?.on ?? 0;
    return (((tick - first) % f.barTicks) + f.barTicks) % f.barTicks;
  }
  let lo = 0;
  let hi = bars.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (bars[mid].on <= tick) lo = mid;
    else hi = mid - 1;
  }
  return tick - bars[lo].on;
}

/**
 * The count-in and the beat's grid (D184): beats laid from bar 1 (so that an upbeat falls between
 * them, as written), the count-in whole bars of at least four beats before the first beat at or
 * before `from`; given the tempo (ticks a second), D338's count by time (countInBeats).
 */
export function countInStart(f: TouchFugue, from: number, tps?: number): number {
  // D1129: the beat of the metre in force where play starts (a later section of a piece that changes metre).
  const { ticks, perBar } = beatOf(f, from);
  if (f.meters?.length && from > 0) {
    const m = f.meters.filter((x) => x.on <= from).at(-1);
    const base = m ? Math.max(m.on, f.bars[0]?.on ?? 0) : f.bars[0]?.on ?? 0;
    const onGrid = base + Math.floor((from - base) / ticks) * ticks;
    return onGrid - (tps ? countInBeats(f, tps, from) : perBar * Math.ceil(4 / perBar)) * ticks;
  }
  const first = f.bars[0]?.on ?? 0;
  const onGrid = first + Math.floor((from - first) / ticks) * ticks;
  return onGrid - (tps ? countInBeats(f, tps) : perBar * Math.ceil(4 / perBar)) * ticks;
}

/** D338: the count-in aims at this long (s)... */
export const COUNT_IN_AIM_S = 2.5;
/** ...and lasts at most this long (s), unless two beats are longer. */
export const COUNT_IN_MAX_S = 4;

/**
 * D338, THE COUNT-IN BY TIME (the owner: whole bars took very long in slow pieces): the fewest whole
 * beats of the metre (beatOf: minims in 2/2, dotted crotchets in 12/8), at least two, lasting at least
 * COUNT_IN_AIM_S, at most one bar and COUNT_IN_MAX_S (two beats however long). Where a bar is shorter
 * than the aim (a quick 3/8 or 2/4) it counts whole bars instead, up to COUNT_IN_MAX_S and never more
 * than the old count (whole bars of at least four beats). `tps`: ticks a second at the start.
 */
export function countInBeats(f: TouchFugue, tps: number, from?: number): number {
  const { ticks, perBar } = beatOf(f, from);
  const old = perBar * Math.ceil(4 / perBar);
  const beatS = ticks / tps;
  if (!(beatS > 0) || !Number.isFinite(beatS)) return old;
  const barS = perBar * beatS;
  if (barS >= COUNT_IN_AIM_S - 1e-9) {
    const want = Math.ceil(COUNT_IN_AIM_S / beatS - 1e-9);
    return Math.max(2, Math.min(want, perBar, Math.floor(COUNT_IN_MAX_S / beatS + 1e-9)));
  }
  const bars = Math.max(1, Math.min(Math.ceil(COUNT_IN_AIM_S / barS - 1e-9), Math.floor(COUNT_IN_MAX_S / barS + 1e-9)));
  return Math.max(2, Math.min(old, perBar * bars));
}

/** The bar a tick falls in. */
export function barAt(f: TouchFugue, tick: number): number {
  return f.bars.filter((b) => b.on <= tick).at(-1)?.n ?? 1;
}

/** "C MINOR", "E♭ MAJOR". */
export function keyName(key: string): string {
  const minor = key[0] === key[0].toLowerCase();
  const tonic = key[0].toUpperCase() + key.slice(1).replace("b", "♭").replace("#", "♯");
  return `${tonic} ${minor ? "MINOR" : "MAJOR"}`;
}

const CADENCE_WORDS: Record<TouchCadence["kind"], string> = {
  // D419 (the audit): FULL, so the timing verdict PERFECT keeps its one meaning (the British "full close").
  perfect: "FULL CADENCE",
  imperfect: "IMPERFECT CADENCE",
  deceptive: "DECEPTIVE CADENCE",
  half: "HALF CADENCE",
  phrygian: "PHRYGIAN CADENCE",
};

/** D189: "FULL CADENCE · G MINOR" (D419). */
export function cadenceName(c: TouchCadence): string {
  return `${CADENCE_WORDS[c.kind]} · ${keyName(c.key)}`;
}

/** D189: the cadences arriving in [from, to). */
export function cadencesIn(f: TouchFugue, from: number, to: number): TouchCadence[] {
  return (f.cadences ?? []).filter((c) => c.on >= from && c.on < to);
}

/** D189: what an entry is beyond subject or answer: "INVERSION", "AUGMENTATION", "DIMINUTION", "AUGMENTED INVERSION"…; "" for a plain one. */
export function entryShape(e: TouchEntry): string {
  const scale = e.scale === 2 ? "AUGMENTATION" : e.scale === 0.5 ? "DIMINUTION" : "";
  if (e.inverted) return scale ? `${scale === "AUGMENTATION" ? "AUGMENTED" : "DIMINISHED"} INVERSION` : "INVERSION";
  return scale;
}

/** D189: the countersubject sounding against an entry (by its index in f.entries), if the fugue has one there. */
export function countersubjectOf(f: TouchFugue, entry: number): TouchCountersubject | undefined {
  return (f.countersubject ?? []).find((c) => c.entry === entry);
}

/** A staff step's letter and octave ("C5"). */
export function stepName(step: number): string {
  return `${"CDEFGAB"[((step % 7) + 7) % 7]}${Math.floor(step / 7)}`;
}
