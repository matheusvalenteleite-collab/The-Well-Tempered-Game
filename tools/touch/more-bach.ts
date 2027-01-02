/**
 * D340 (WTC 1.54): writes data/touch/more-bach.json, the MORE BACH tab's pieces in the touch game's
 * shape (src/touch/fugue.ts TouchFugue), from the Mutopia Project's public-domain and CC BY-SA
 * editions (data/sources/{art-of-fugue,musical-offering,bach-inventions,bach-1043}/SOURCE.md):
 *   - the Art of Fugue, BWV 1080: Contrapunctus 1-11, the mirror fugues 12 (a 4) and 13 (a 3), each
 *     rectus and inversus, and the four canons (Contrapunctus 14, the unfinished fugue, stays in
 *     data/touch/pieces.json, from tools/touch/extract.ts, D169);
 *   - the two ricercars of the Musical Offering, BWV 1079;
 *   - the 15 Inventions and 15 Sinfonias, BWV 772-801;
 *   - the Concerto for Two Violins, BWV 1043, its three movements (the player: either solo violin).
 * Each piece is read from the edition's LilyPond file (tools/wtc/lily.py through lily_json.py: the
 * voices as typeset, the pitches as spelled, the bars), each \repeat volta once as printed; where that
 * reader cannot separate the voices (Contrapunctus 1's include files, the mirror fugues' tags) from the
 * edition's own MIDI file, a track a voice, spelled from the LilyPond notes where they agree. Either way
 * the LilyPond and the MIDI are checked against each other note by note (the share printed).
 * Computed as for the WTC (tools/touch/extract.ts, analysis.ts): a fugue's subject and answer (the
 * first two voices' openings, src/wtc/fugue.ts) and its entries (by the head, upright and inverted,
 * in augmentation and diminution), keyed, subject or answer by key; the cadences; the keys the music
 * reaches (entries, else cadences), brought home at the end (homeward). The canons and the concerto
 * have no entries (a canon's every bar is the subject; a concerto's ritornello is not a fugue's).
 * Run: node tools/touch/more-bach.ts   (needs python3 for the LilyPond reader)
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parsePitch } from "../../src/music/pitch.ts";
import { applyPrintEdits, readPrintEdits } from "./print-edits.ts";
import { TPQ } from "../../src/wtc/kern.ts";
import { BIG_CHORUS, familiesOf } from "../../src/touch/families.ts";
import type { WtcPiece } from "../../src/wtc/corpus.ts";
import type { FirstEnding, TouchCadence } from "../../src/touch/fugue.ts";
import { findEntriesByHead, findTransformed, line, subjectAndAnswer, type Note as Line } from "../../src/wtc/fugue.ts";
import { readMidi } from "./midi.ts";
import { rebar, type Rebar } from "./rebar.ts";
import { hyphensOf, readMusicXml, type XmlPart, type XmlRead, type XmlScore } from "./musicxml.ts";
import { buildEntries, findCadences, homeward, keySpeller, type Note, type RawEntry } from "./analysis.ts";
import { splitDivisi } from "./divisi.ts";
import { parseExpert, placeExpert, type ExpertFugue } from "./expert.ts";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const SRC = `${ROOT}data/sources/`;

export type Collection = "aof" | "mo" | "inv" | "sin" | "duet" | "keyboard" | "goldberg" | "suite" | "little" | "orgel" | "leipzig" | "ochorale" | "schuebler" | "concerto" | "motet" | "cantata" | "mass" | "cu3" | "ofugue";

interface Spec {
  /**
   * D341: a MusicXML edition instead of Mutopia's (data/sources/<dir>/imslp/<xml>): the parts kept (by
   * index, in order), the bars taken (from, to), the MIDI file checked against, the edition's page.
   */
  xml?: string;
  xmlParts?: number[];
  /** D754: the folder under data/sources/<dir>/ holding the MusicXML ("imslp" where unset; "pdmx"). */
  xmlDir?: string;
  /**
   * D754: the voices from one keyboard part's written layers, top first: each "staff:voice" as MusicXML
   * writes them, several joined by "|" (a line written in more than one layer, or moving staff).
   */
  xmlVoices?: string[];
  /**
   * D1129: the voices given note by note (data/sources/<dir>/<xmlDir>/<xmlVoiceMap>, JSON), where the edition's layers do not follow the lines
   * (the St Anne fugue: a line moves between layers and staves). `bars` holds, for each bar as numbered (xmlByIndex/xmlPrint), the voice of each of
   * the kept parts' notes in that bar, in VOICE_MAP_ORDER (onset, staff, layer, pitch high to low, length); -1: a note left out, the same onset and
   * pitch another layer already writes (a doubled notehead). Written by a tool from a second witness (tools/touch/st-anne-voices.ts): only the voice
   * indices are stored. Instead of xmlVoices. D1144: 10 + v, a chord tone kept as line v's band-only note (the St Anne prelude's map, written by
   * tools/touch/st-anne-prelude-voices.ts from the notes alone).
   */
  xmlVoiceMap?: string;
  /** D1129: the metre changes inside the piece, by the print's bar numbers and time signatures (the first on bar 1): stored as `meters` in ticks, the first the piece's `meter`. */
  meters?: { bar: number; meter: string }[];
  /** Dnew-data-fixes-dec7-4: the file writes 2/4 half bars where the print has 4/4: bars taken in pairs, the metre 4/4 (label only; every note stays where it is). */
  pairBars?: true;
  /**
   * D756: the bars taken, as ranges of the file's bar numbers joined in order (a movement of a file holding a whole
   * work; a repeat the edition writes out, taken once): the bars numbered again from 1, the time signature the
   * first range's. Instead of fromBar/toBar.
   */
  xmlRanges?: [from: number, to: number, skip?: number, cut?: number][];
  /** D2129: the file's measures barred again as the print has them, before the ranges are read (tools/touch/rebar.ts). */
  xmlRebar?: Rebar;
  /** D1684: the piece's metre where the first range starts at a label bar whose own time signature is the previous dance's. */
  xmlMeter?: string;
  /**
   * D1085: the bars numbered as the print numbers them (with `xmlByIndex`): in the order the ranges are put together, from 1 (from 0 with `xmlPickup`: the
   * first range's first measure holds the upbeat alone), whatever the file's own numbers and written-out repeats; a range's third value is the ticks of
   * its first measure left out (an upbeat written in the tail of a bar of rest).
   */
  xmlPrint?: true;
  xmlPickup?: true;
  /** D1100: the print's number of the bar before the first (with `xmlByIndex`): the bars numbered from this + 1 (Et in terra pax from 101, the Pleni sunt coeli from 48), where the movement is part of a larger one. Unset: from 1. */
  xmlBarBase?: number;
  /**
   * D1101: the print's ornament signs from a second MusicXML file (data/sources/<dir>/<xmlDir>/<xml>, its measures one to one with the main file's bars as
   * taken: BWV 930's TempoValued) where the main file writes its ornaments out as short notes: at each sign, the main file's written-out figure (a run of
   * notes in one layer, a thirty-second or less among them, filling the signed note's length) is replaced by ONE main note carrying the sign, as the
   * game's own signs (KERN_SIGN; with `keepOrnaments`). A figure that no sign names stays as written (unrealiseOrnaments' report lists it).
   */
  signsFrom?: { xml: string; xmlDir?: string };
  /** D2096: the print's own readings, put into the file's notes (data/sources/<dir>/signs/print/edits.tsv; tools/touch/print-edits.ts). */
  printEdits?: true;
  /** D1102: the print's signs on notes the band took (a divisi's inner notes) kept and played by the band (BandVoice.orn); else dropped, as before. */
  bandOrnaments?: true;
  /**
   * D1085: the sections the player may repeat once (REPEAT, D1081-D1082), by the print's bar numbers; `upbeat` the ticks of the next section's upbeat that
   * the section's last bar holds at its end (the repeat goes back before it). Stored in the piece as `repeats`, in ticks.
   */
  repeats?: { fromBar: number; toBar: number; upbeat?: number; fromUpbeat?: boolean }[];
  /**
   * D2099: a repeated section whose first time through ends in other notes (its first ending, "1."): the file's measure for the first time (`use`) in place
   * of the one the piece holds (`of`, the second ending). Stored in the piece as the section's `first`.
   */
  firstEndings?: { repeat: number; use: number; of: number }[];
  /** D2099: used by `build` alone, to read a first ending: the file's measure `of` holds what its measure `use` does, up to the next section's upbeat (ticks). */
  xmlSplice?: { use: number; of: number; upbeat: number };
  /** D964: the file read transposed (the PDMX Musical Offering is written a semitone low, to sound at A = 415 Hz). */
  xmlTranspose?: { chromatic: number; diatonic: number };
  /** D1087: kuwitt's Mass: invisible notes read as rests, each part's own transposition applied (musicxml.ts XmlRead). */
  xmlRead?: XmlRead;
  /**
   * D1088: the instruments doubling the voices (the Mass's choral fugues: flutes, oboes d'amore, strings, bassoons colla
   * parte), each a whole part of the file (by index) in the same bars: a band-only voice of the voice it doubles (`of`),
   * sounding on the seat after the voices' in the piece's own line-up on a sound (Preset.pieces: SOLO VOICES' Kyrie II,
   * BAROQUE BAND's instruments), in this order, `doublingDb` under the voices; silent on a sound that seats none.
   */
  doublings?: { part: number; of: number }[];
  doublingDb?: number;
  /**
   * D964: written-out trills folded back into their main note with a trill sign (the game adds no notes): a run of four
   * or more notes of a thirty-second or less, each where the last ends, alternating between neighbours a semitone or a
   * tone apart, with its termination (the note below, then the main note); the main note the lower one.
   */
  foldTrills?: true;
  /** D964: layers left out on purpose (an editor's continuo realization: the game plays Bach's bass alone). */
  xmlDrop?: string[];
  /**
   * D964: voices moved by octaves (a canon's solution as printed: the Canon a 4's lower entries, the crab canon at the unison).
   * D1120: and a LilyPond piece's lines at the octave Bach's stop marks give them (an organ line at 16 Fuß an octave down, at 4 Fuß an octave up), its signs and appoggiaturas with it.
   */
  octaves?: Record<number, number>;
  /** D1120: the LilyPond read with each \\repeat volta unfolded (both passes played, always: the Schübler hymns' repeated first part, D1111), not once as printed. */
  unfold?: true;
  /** D1121: a sign written on a tied note's continuation restrikes the note there, the sign on it (tools/wtc/lily.py SIGN_SPLITS_TIE): BWV 645's trills on tied-in notes. */
  signSplitsTie?: true;
  /** D1680: LilyPond's \\skip leaves the duration of the next bare note alone (tools/wtc/lily.py SKIP_KEEPS_DURATION): BWV 910. */
  skipKeepsDur?: true;
  /** D1154: ornaments and fermatas the edition draws as `^\\markup{\\musicglyph #"scripts.mordent"}` read as the signs they draw (tools/wtc/lily.py MARKUP_ORNAMENTS): Gréco's BWV 614, nine drawn ornaments the reader did not see. */
  markupOrnaments?: true;
  /** D1121: each sign kept on the voice the edition writes it in (BWV 645 bar 20: the hymn's appoggiatura on the E♭ the right hand also strikes), not the first voice holding that note. */
  ornByVoice?: true;
  /**
   * D1122: a dal-segno return written out (D1111: always played): the notes (and their signs) with onsets from quarter `from` through quarter `through`
   * inclusive, each moved by `shift` quarters, appended; the bars they fall in numbered on from the last.
   */
  ret?: { from: number; through: number; shift: number };
  /**
   * D1142: a line's rhythm taken from the edition's own MIDI file, note for note (the same notes, the same pitches, in order; only onsets and lengths
   * change; checked): BWV 650's 4-Fuß hymn, notated in 3/4 against the hands' 9/8 (\\times 3/2), its dotted figures assimilated to the 9/8 as organists
   * play them and as the Mutopia editors' `pedalMidi` writes them. `track`: the MIDI track's index among those with notes.
   */
  rhythmFromMidi?: { voice: number; track: number };
  /** D964: the last bar ends on its first chord: the voices named keep only the notes they strike at its start, the others are silent in it. */
  endChord?: number[];
  /** D757: xmlRanges counted by the file's measures (from 1), not their written numbers (the Goldberg's restart and repeat); the bars keep their place in the piece (a first ending left out leaves a gap). */
  xmlByIndex?: boolean;
  /** D757: the edition's ornament signs and appoggiaturas kept, as kern's signs on their notes (TouchFugue.ornaments): never written out. */
  keepOrnaments?: boolean;
  /** D2078: with `keepOrnaments` on a whole-file MusicXML piece (no `xmlRanges`), the file's ornament signs kept. */
  xmlOrnaments?: boolean;
  /** D757: ornaments the print gives otherwise: at a bar's place and pitch, the signs set ("" none) and/or the appoggiaturas ("Q"/"q" + pitch). */
  /** Dnew-imports-dec7b-2: an appoggiatura the file writes on the continuation of a tied note (no note is struck there to carry it) is left out and reported, not played (the game adds no notes). */
  dropTiedGraces?: true;
  ornFixes?: { bar: number; at: string; pitch: string; signs?: string; graces?: string[]; voice?: number }[];
  /** D2175: an upbeat the edition leaves out, as printed: one note of one voice, `dur` of a whole note. */
  addUpbeat?: { voice: number; pitch: string; dur: string };
  fromBar?: number;
  toBar?: number;
  page?: string;
  /**
   * D347: syllables to join with a hyphen where the edition writes them apart and nothing in the score
   * shows them joined (musicxml.ts hyphensOf), as "al|ler" (lower case, punctuation left off).
   */
  joins?: string[];
  /** D341: the voice offered first. */
  defaultVoice?: number;
  id: string;
  collection: Collection;
  /** Its place in the tab's section, from 1. */
  number: number;
  title: string;
  /** What the card says it is: "CONTRAPUNCTUS 1", "CANON ALLA OTTAVA"… */
  short: string;
  bwv: string;
  key: string;
  /** The Mutopia piece (data/sources/<dir>/mutopia/<mutopia>/). */
  dir: string;
  mutopia: number;
  /** The LilyPond file (and \score) read; the MIDI file read or checked against. */
  ly?: string;
  score?: number;
  mid?: string;
  /** Voices from the MIDI tracks (the LilyPond read for spelling and checking only). */
  fromMidi?: boolean;
  /**
   * D1160: with `fromMidi`, the tracks that are the lines, by index among the tracks holding notes (a line the file copies at other octaves, as the
   * Wikimedia Commons organ MIDI does for BWV 685 and 689: one copy of each, at the octave the print writes it).
   */
  midiTracks?: number[];
  /** D1203: with `midiTracks`, octaves a line is moved (by its place among the chosen tracks) to the octave the print writes it, where the file copies it at others but not at that one (BWV 688's upper line). */
  midiShift?: Record<number, number>;
  /** D1203: with `midiTracks`, the lines kept in the order the tracks give them (the print's, the pedal last), not sorted by their mean pitch. */
  midiKeepOrder?: true;
  /** D1203: with `fromMidi`, bars (the file's, inclusive, from 1) cut out and the rest closed up: a repeat the file plays out, read once, the second ending (BWV 686; D1078 (4)). */
  midiCut?: [number, number][];
  /**
   * D2097: a silence the file writes twice, in quarter notes [from, to): some LilyPond files fill a section's last bar with a silent skip and THEN give the next section its
   * own upbeat (\partial), so the music after it comes an upbeat late and sits off its barlines. Taken out of the notes; the barlines, which never counted it, stay.
   */
  cutSilence?: [number, number];
  /** D1160: with `fromMidi` and no LilyPond, the quarter notes of the upbeat the print opens with (bar 0), the bars then counted from it as the print counts them. */
  midiPartial?: number;
  /** D1160: the piece ends with its last note after the fixes (a final chord the print writes shorter than the MIDI holds it; the rests after it are not kept). */
  endAtLastNote?: true;
  /** D1160: with `fromMidi` and no LilyPond, how each pitch class is spelled (twelve names from C: BWV 689's F minor writes A♭ and D♭, not G♯ and C♯). */
  midiSpell?: string[];
  /** The LilyPond voices in score order (top first), where the reader names more than the piece has. */
  lyVoices?: string[];
  /** D755: a stream holding a voice's second line for a few bars (its chords), given to that voice as its own extra notes (D363's sub-line). */
  lyAside?: Record<string, string>;
  /** D755: the folder under data/sources/<dir>/ holding the LilyPond (Mutopia's mutopia/<mutopia>/ where unset): a transcription of our own. */
  lyDir?: string;
  voiceNames: string[];
  /** Entries found (a fugue, an invention, a sinfonia); none for a canon or the concerto. */
  entries: boolean;
  /**
   * D751: the subject and its answer given where the finders take the wrong figure (BWV 802: a bare scale
   * fragment, found everywhere): each a voice's notes from the start of a bar, that many of them.
   */
  theme?: { subject: [voice: number, bar: number, notes: number]; answer: [voice: number, bar: number, notes: number] };
  /**
   * D751: the edition corrected where it disagrees with the Bach-Gesellschaft print (read from the print: SOURCE.md):
   * a voice's nth note of a bar given another pitch, or held on from the note before (a tie the edition broke).
   */
  fixes?: ({ voice: number; bar: number; nth: number; to?: string; tie?: true } | { voice: number; bar: number; at: string; from: string; to?: string; tie?: true; start?: string; length?: string; strike?: true } | { voice: number; bar: number; at: string; add: string; dur: string; chord?: true } | { voice: number; bar: number; at: string; until: string; toVoice?: number; remove?: true; pitch?: string; chord?: true })[];
  /** The voices the player may take (all where unset). */
  playable?: number[];
  /**
   * D908: a canon whose second line the edition writes in whichever hand plays it (the 1741 print's keyboard layout):
   * the layers' four voices [top line, the right hand's second layer, the left hand's upper layer, the bass layer]
   * folded into the three real parts (`joinCanon`), after the fixes (which keep the four).
   */
  canonJoin?: true | { bars: number; steps: number; contrary?: true; strict?: true };
  /** The edition's typesetter and licence, for the credit line. */
  credit: string;
  /**
   * D1173: the pedal's 16′ reed (the organ fugues' plenum, the owner's pick D1156/D1173): the voice's notes an octave down as a band-only
   * voice on the seat after the voices (BandVoice.as), sounding only where the sound's line-up for the piece seats it (PIPE ORGAN's
   * `pieces`: a Posaune 16′); registration, not added notes.
   */
  reed16?: number;
}

const AOF_CREDIT = "MUTOPIA PROJECT · TYPESET BY ARNAUD GOSSART FROM BREITKOPF & HÄRTEL 1885 · PUBLIC DOMAIN";
const INV_PD = "MUTOPIA PROJECT · TYPESET BY ALLEN GARVIN FROM THE BACH-GESELLSCHAFT EDITION · PUBLIC DOMAIN";
const INV_BYSA = "MUTOPIA PROJECT · TYPESET BY JEFF COVEY FROM THE BACH-GESELLSCHAFT EDITION · CC BY-SA 3.0";
const SIN_PD = "MUTOPIA PROJECT · TYPESET BY OLIVIER VERMERSCH · PUBLIC DOMAIN";

const FOUR = ["Soprano", "Alto", "Tenor", "Bass"];
const THREE = ["Soprano", "Alto", "Bass"];
const THREE_PARTS = ["Soprano", "Middle voice", "Bass"];
const TWO_HANDS = ["Right hand", "Left hand"];
const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX"];

/** The Art of Fugue in today's numbering (BWV 1080/1-17), from Mutopia's (the Bach-Gesellschaft's, 1878). */
const AOF: Spec[] = [
  ...[693, 719, 720, 721, 722, 734, 736, 739, 740, 744, 745].map((mutopia, i): Spec => {
    const n = i + 1;
    const file = `contrapunctus${ROMAN[n]}`;
    return {
      id: `bwv1080-${String(n).padStart(2, "0")}`,
      collection: "aof",
      // D870: its printed ornaments kept as signs (the audit: none reached the game).
      keepOrnaments: true,
      number: n,
      title: `Contrapunctus ${n}`,
      short: `CONTRAPUNCTUS ${n}`,
      bwv: `1080/${n}`,
      key: "d",
      dir: "art-of-fugue",
      mutopia,
      ly: `${file}.ly`,
      mid: `${file}.mid`,
      // Contrapunctus 1's voices are include files the reader does not take apart (its "\part" commands).
      fromMidi: n === 1,
      voiceNames: n === 8 ? THREE : FOUR,
      entries: true,
      credit: n === 1 ? "MUTOPIA PROJECT · TYPESET BY PIERRE-LUC GAUTHIER FROM BREITKOPF & HÄRTEL 1885 · PUBLIC DOMAIN" : AOF_CREDIT,
    };
  }),
  // The mirror fugues: Mutopia's XVIII (a 4) and XVI (a 3), rectus and inversus each a piece, from the MIDI (the LilyPond keeps both forms in one file by tags).
  ...(
    [
      [12, "a 4", 764, FOUR],
      [13, "a 3", 751, THREE],
    ] as const
  ).flatMap(([n, a, mutopia, names]) =>
    (["rectus", "inversus"] as const).map(
      (form): Spec => ({
        id: `bwv1080-${n}${form[0]}`,
        collection: "aof",
        // D870: its printed ornaments kept as signs (the audit: none reached the game).
        keepOrnaments: true,
        number: n,
        title: `Contrapunctus ${n} ${a}, ${form}`,
        short: `CONTRAPUNCTUS ${n} · ${form.toUpperCase()}`,
        bwv: `1080/${n}`,
        key: "d",
        dir: "art-of-fugue",
        mutopia,
        ly: `${form}.ly`,
        mid: `${form}.mid`,
        fromMidi: true,
        voiceNames: [...names],
        entries: true,
        credit: AOF_CREDIT,
      }),
    ),
  ),
  // The canons, in today's order (BWV 1080/14-17): Mutopia's XV, XII, XIV, XIII.
  ...(
    [
      [14, "per Augmentationem in Contrario Motu", "PER AUGMENTATIONEM", 750, "XV"],
      [15, "alla Ottava", "ALLA OTTAVA", 746, "XII"],
      [16, "alla Decima", "ALLA DECIMA", 749, "XIV"],
      [17, "alla Duodecima", "ALLA DUODECIMA", 748, "XIII"],
    ] as const
  ).map(
    ([n, name, short, mutopia, bg]): Spec => ({
      id: `bwv1080-c${n}`,
      collection: "aof",
      // D870: its printed ornaments kept as signs (the audit: none reached the game).
      keepOrnaments: true,
      number: n,
      title: `Canon ${name}`,
      short: `CANON ${short}`,
      bwv: `1080/${n}`,
      key: "d",
      dir: "art-of-fugue",
      mutopia,
      ly: `contrapunctus${bg}.ly`,
      mid: `contrapunctus${bg}.mid`,
      voiceNames: ["Upper", "Lower"],
      entries: false,
      credit: AOF_CREDIT,
    }),
  ),
];

/**
 * D2175: the Musical Offering read against the Bach-Gesellschaft's print (BG 31.2, 1885): what the files have wrong, put as printed
 * (data/sources/musical-offering/SOURCE.md lists every place). `n` places in thirty-seconds of a whole note. No note is added that the print lacks.
 */
type Fixes = NonNullable<Spec["fixes"]>;
type OrnFixes = NonNullable<Spec["ornFixes"]>;
const moTo = (voice: number, bar: number, n: number, from: string, to: string): Fixes[number] => ({ voice, bar, at: `${n}/32`, from, to });
const moLen = (voice: number, bar: number, n: number, from: string, len: number): Fixes[number] => ({ voice, bar, at: `${n}/32`, from, length: `${len}/32` });
const moStart = (voice: number, bar: number, n: number, from: string, start: number): Fixes[number] => ({ voice, bar, at: `${n}/32`, from, start: `${start}/32` });
const moAdd = (voice: number, bar: number, n: number, add: string, dur: number): Fixes[number] => ({ voice, bar, at: `${n}/32`, add, dur: `${dur}/32` });
const moOut = (voice: number, bar: number, n: number, pitch: string): Fixes[number] => ({ voice, bar, at: `${n}/32`, until: `${n + 0.5}/32`, pitch, remove: true });
const moTie = (voice: number, bar: number, n: number, from: string): Fixes[number] => ({ voice, bar, at: `${n}/32`, from, tie: true });
const moSign = (voice: number, bar: number, n: number, pitch: string, signs: string): OrnFixes[number] => ({ voice, bar, at: `${n}/32`, pitch, signs });
const moGrace = (voice: number, bar: number, n: number, pitch: string, grace: string): OrnFixes[number] => ({ voice, bar, at: `${n}/32`, pitch, graces: [`Q${grace}`] });
/** A note the file writes twice over (two layers at one pitch), once. */
const moOnce = (voice: number, bar: number, n: number, pitch: string, len: number): Fixes => [moOut(voice, bar, n, pitch), moAdd(voice, bar, n, pitch, len)];
// D2179: BWV 536 as the Bach-Gesellschaft print (Band 15) has it; every place in data/sources/bach-536/SOURCE.md.
const BWV536_PRELUDE: Pick<Spec, "fixes" | "ornFixes"> = {
  fixes: [moOut(1, 30, 22, "D5"), moOut(1, 30, 28, "D5"), { ...moAdd(1, 30, 22, "E5", 2), chord: true }, { ...moAdd(1, 30, 24, "D5", 6), chord: true }, { ...moAdd(1, 30, 30, "D5", 2), chord: true }],
};
const BWV536_FUGUE: Pick<Spec, "fixes" | "ornFixes"> = {
  fixes: [moTo(2, 29, 0, "D3", "F#3"), moTo(2, 177, 0, "E3", "E4")],
  ornFixes: [moSign(0, 88, 8, "A4", "W"), moSign(0, 96, 16, "E#4", "T"), moSign(2, 96, 8, "G#3", "T"), moSign(0, 114, 8, "E5", "W")],
};
// The old print alone differs at these places, against Rodrigues's edition and the game's file, which agree, so the game's notes stay
// (Sapp's typed copy, made from that print, has its bass in the first Allegro):
// Fuga canonica bar 15 (bass), first Allegro bars 134 and 136 (bass, flute), last Allegro bars 9 (bass) and 82 (violin). See SOURCE.md.
const MO_PRINT: Record<string, Pick<Spec, "fixes" | "ornFixes" | "addUpbeat">> = {
  "bwv1079-ric3": { ornFixes: [moSign(0, 8, 16, "D5", "T"), moSign(2, 102, 16, "D3", "T"), moGrace(0, 185, 0, "C5", "B4"), moGrace(1, 185, 0, "E4", "F4")] },
  "bwv1079-ric6": { fixes: [moTie(5, 99, 0, "D3")] },
  // The bass's opening note at the two returns; the last round's upper voice as in the other two; its E natural.
  "bwv1079-3d": {
    fixes: [
      ...[25, 33].map((b) => moAdd(2, b, 0, "Eb3", 6)),
      moLen(0, 36, 8, "D5", 10),
      moAdd(0, 36, 18, "G5", 2),
      ...[4, 20, 36].map((b) => moTo(0, b, 22, "Eb5", "E5")),
      ...[10, 26].map((b) => moTo(0, b, 20, "Eb5", "E5")),
    ],
  },
  // Two trills the file adds (bars 46 and 56), not printed.
  "bwv1079-4": { fixes: [moTo(2, 72, 0, "Eb2", "E2")], ornFixes: [moSign(1, 46, 16, "G4", ""), moSign(0, 56, 16, "D5", "")] },
  // The theme's three small notes before its trilled D, read as one long trill.
  "bwv1079-2": {
    fixes: [5, 10].flatMap((b) => [moLen(1, b, 21, "D4", 1), moAdd(1, b, 22, "C4", 1), moAdd(1, b, 23, "D4", 1), moAdd(1, b, 24, "D4", 8)]),
    ornFixes: [5, 10].flatMap((b) => [moSign(1, b, 21, "D4", ""), moSign(1, b, 24, "D4", "T")]),
  },
  "bwv1079-9": { fixes: [moTo(0, 23, 28, "Bb4", "B4"), moTo(0, 53, 28, "Bb4", "B4")] },
  "bwv1079-6": { fixes: [moTo(0, 15, 0, "F#3", "F3"), moTo(0, 30, 0, "F#3", "F3"), moTo(1, 17, 16, "Ab3", "A3"), moTo(1, 32, 16, "Ab3", "A3")] },
  "bwv1079-8a": {
    fixes: [
      moTo(2, 5, 8, "F3", "F#3"),
      { voice: 0, bar: 5, at: "8/32", from: "Eb5", strike: true },
      { voice: 1, bar: 5, at: "8/32", from: "C5", strike: true },
      // Three small notes from below, then the long note with its shake (the sign D): the third was read into the trill's own first note.
      ...([[0, 17, "C5", "Db5"], [1, 19, "D5", "Eb5"], [1, 25, "Eb5", "F5"], [0, 26, "A4", "Bb4"]] as [number, number, string, string][]).flatMap(([v, b, small, main]) => [moOut(v, b, 8, small), moStart(v, b, 9, main, 8)]),
      moOut(1, 27, 16, "D4"),
      moLen(1, 27, 8, "Eb4", 14),
      ...([[0, 28, "Bb4", "A4"], [1, 28, "G5", "F#5"], [0, 42, "C5", "B4"], [1, 42, "Eb4", "D4"]] as [number, number, string, string][]).flatMap(([v, b, long, main]) => [moLen(v, b, 8, long, 8), moStart(v, b, 17, main, 16)]),
      moLen(0, 38, 8, "E5", 12),
      ...moOnce(1, 1, 20, "C5", 4),
      ...moOnce(0, 17, 20, "C5", 4),
      ...moOnce(1, 19, 20, "D5", 4),
      ...moOnce(1, 23, 0, "G4", 12),
    ],
    ornFixes: [
      moGrace(2, 5, 8, "F#3", "G3"),
      moSign(0, 5, 7, "Eb5", ""),
      moSign(0, 5, 8, "Eb5", "T"),
      moSign(1, 5, 7, "C5", ""),
      moSign(1, 5, 8, "C5", "T"),
      moSign(0, 17, 8, "Db5", "D"),
      moSign(1, 19, 8, "Eb5", "D"),
      moSign(1, 25, 8, "F5", "D"),
      moSign(0, 26, 8, "Bb4", "D"),
      moGrace(0, 40, 8, "D5", "Eb5"),
      moGrace(0, 41, 8, "B4", "C5"),
    ],
  },
  "bwv1079-8b": {
    fixes: [
      // Bars 11-88 come again as 172-249.
      ...[0, 161].flatMap((o) => [moTo(0, 44 + o, 12, "Ab4", "A4"), moLen(2, 72 + o, 8, "Eb3", 12)]),
      moTo(1, 127, 14, "Ab4", "A4"),
      moTo(1, 128, 0, "Ab4", "A4"),
      moTo(1, 128, 12, "Ab4", "A4"),
      moStart(0, 155, 6, "F5", 8),
      moAdd(0, 155, 6, "G5", 1),
      moAdd(0, 155, 7, "F5", 1),
      moTo(0, 155, 14, "F5", "Eb5"),
      moStart(1, 156, 6, "F4", 8),
      moTo(1, 156, 0, "G4", "Ab4"),
      moAdd(1, 156, 6, "G4", 1),
      moAdd(1, 156, 7, "F4", 1),
      moOut(1, 167, 0, "Ab4"),
      moStart(1, 167, 4, "G4", 0),
    ],
    ornFixes: [
      ...[0, 161].flatMap((o) => [moGrace(1, 57 + o, 0, "G4", "Ab4"), moGrace(0, 58 + o, 0, "Ab4", "Bb4"), moGrace(0, 64 + o, 0, "Ab4", "Bb4"), moGrace(0, 74 + o, 0, "G4", "Ab4")]),
      moGrace(0, 158, 0, "Eb4", "F4"),
      moSign(1, 156, 0, "Ab4", "T"),
      moGrace(1, 167, 0, "G4", "Ab4"),
      ...([[0, 126, "C5", "Bb4"], [0, 128, "F5", "Eb5"], [0, 130, "Bb5", "Ab5"], [0, 132, "Eb6", "Db6"], [1, 134, "Eb5", "Db5"], [0, 135, "Ab5", "G5"]] as [number, number, string, string][]).flatMap(([v, b, a, c]) => [moSign(v, b, 0, a, "T"), moSign(v, b, 8, c, "T")]),
    ],
    addUpbeat: { voice: 1, pitch: "G4", dur: "1/8" },
  },
  "bwv1079-8c": {
    fixes: [
      moTo(0, 7, 20, "Db5", "D5"),
      moTo(1, 7, 24, "F#4", "G4"),
      // The runs' last three notes: two sixty-fourths and a thirty-second, one of them lost in the file.
      ...([[0, 6, 30, "A4", "Bb4"], [1, 6, 14, "E4", "F4"], [0, 23, 14, "A4", "Bb4"], [1, 23, 30, "D4", "Eb4"]] as [number, number, number, string, string][]).flatMap(([v, b, n, a, c]) => [moLen(v, b, n, a, 0.5), moAdd(v, b, n + 0.5, c, 0.5)]),
      moOut(1, 23, 16, "Eb4"),
      moStart(1, 23, 17, "B4", 16),
    ],
    ornFixes: [moGrace(1, 23, 16, "B4", "Eb4")],
  },
  "bwv1079-8d": {
    fixes: [
      ...([[0, 14, "E5", "Eb5"], [1, 28, "A4", "Ab4"], [1, 58, "G5", "Gb5"], [0, 74, "D5", "Db5"]] as [number, number, string, string][]).flatMap(([v, b, a, c]) => [moLen(v, b, 0, a, 12), moStart(v, b, 13, c, 12)]),
      moTie(2, 50, 4, "Ab3"),
      moLen(0, 66, 12, "Bb4", 14),
      moStart(0, 67, 4, "Db5", 2),
      moLen(0, 67, 2, "Db5", 2),
      moAdd(0, 67, 4, "C5", 2),
      moOut(1, 77, 0, "Bb3"),
      moStart(1, 77, 4, "Ab3", 0),
      moOut(0, 101, 16, "Ab4"),
      moStart(0, 101, 18, "Ab4", 16),
      moTie(2, 102, 12, "C3"),
    ],
    ornFixes: [moGrace(1, 77, 0, "Ab3", "Bb3")],
  },
};
const MO: Spec[] = [
  {
    id: "bwv1079-ric3",
    collection: "mo",
    number: 1,
    title: "Ricercar a 3",
    short: "RICERCAR A 3",
    bwv: "1079/1",
    key: "c",
    dir: "musical-offering",
    mutopia: 690,
    ly: "ricercare.ly",
    mid: "ricercare.mid",
    lyVoices: ["upper:1", "upper:2", "lower"],
    voiceNames: THREE,
    entries: true,
    credit: AOF_CREDIT,
    ...MO_PRINT["bwv1079-ric3"],
  },
  {
    id: "bwv1079-ric6",
    collection: "mo",
    number: 2,
    title: "Ricercar a 6",
    short: "RICERCAR A 6",
    bwv: "1079/5",
    key: "c",
    dir: "musical-offering",
    mutopia: 702,
    ly: "ricercare6.ly",
    mid: "ricercare6.mid",
    lyVoices: ["staff1", "staff2", "staff3", "staff4", "staff5", "staff6"],
    voiceNames: ["Soprano", "Mezzo", "Alto", "Tenor", "Baritone", "Bass"],
    entries: true,
    credit: AOF_CREDIT,
    ...MO_PRINT["bwv1079-ric6"],
  },
];

/**
 * D964: THE MUSICAL OFFERING MADE WHOLE (the owner: "I want it complete"; docs/audits/MUSICAL-OFFERING-PLAN.md): the
 * ten canons and the trio sonata from PDMX (data/sources/musical-offering/SOURCE.md): MuseScore user verits99's set,
 * CC0, written a semitone low for A = 415 Hz and read up a semitone; the crab canon Roland Bouman's (CC0). Each canon's
 * solution checked by its rule (tools/touch/canon-check.ts) and against Nuno Rodrigues's printed resolutions; the trio
 * against Sapp's kern. The perpetual canons once through with the print's repeat, ending where Rodrigues ends (bars of
 * the file's written-out rounds); the trills the file writes out folded back into signs; the editor's continuo
 * realization left out (Bach's bass alone). BWV numbers the traditional ones (as Ricercar a 6, 1079/5).
 */
const MO_PDMX = "MUSESCORE USER VERITS99 (PDMX) · CC0";
const MO_UP = { chromatic: 1, diatonic: 1 };
const moPiece = (o: Partial<Spec> & Pick<Spec, "id" | "number" | "title" | "short" | "bwv" | "xml" | "xmlRanges" | "xmlVoices" | "voiceNames">): Spec => ({
  collection: "mo",
  key: "c",
  dir: "musical-offering",
  mutopia: 0,
  xmlDir: "pdmx",
  xmlTranspose: MO_UP,
  foldTrills: true,
  keepOrnaments: true,
  entries: false,
  credit: MO_PDMX,
  ...MO_PRINT[o.id],
  ...o,
});
/**
 * Canon a 4: verits99's file writes A natural as A flat where the print has A natural (a natural sign against his own key signature),
 * in the dux's bars 3, 4, 8 (twice) and 9 (G for A), and so in each entry (the dux copied at +7, +14, +21 bars; entries 2 and 4 an octave down).
 * Read from the Rodrigues print (IMSLP 936489, p. 54). Pitch corrections to the print, no added notes (data/sources/musical-offering/SOURCE.md).
 */
const CANON4_FIXES: NonNullable<Spec["fixes"]> = [0, 1, 2, 3].flatMap((v) => {
  const o = 7 * v, a = v % 2 ? "A3" : "A4";
  return [
    { voice: v, bar: 3 + o, nth: 2, to: a },
    { voice: v, bar: 4 + o, nth: 3, to: a },
    { voice: v, bar: 8 + o, nth: 2, to: a },
    { voice: v, bar: 8 + o, nth: 12, to: a },
    { voice: v, bar: 9 + o, nth: 1, to: a },
  ];
});
const MO_CANONS: Spec[] = [
  moPiece({ id: "bwv1079-3a", number: 3, title: "Canon a 2 cancrizans", short: "CANON · CANCRIZANS", bwv: "1079/3a", xml: "143009.mxl", xmlTranspose: undefined, xmlParts: [0], xmlRanges: [[1, 18]], xmlVoices: ["1:1", "1:2"], octaves: { 1: 1 }, voiceNames: ["Forwards", "Backwards"], credit: "MUSESCORE USER ROLAND BOUMAN (PDMX) · CC0" }),
  moPiece({ id: "bwv1079-3b", number: 4, title: "Canon a 2 violini in unisono", short: "CANON · IN UNISONO", bwv: "1079/3b", xml: "234011.mxl", xmlParts: [0, 1], xmlRanges: [[1, 24], [33, 33]], xmlVoices: ["0:1:1", "1:1:1", "1:2:5"], voiceNames: ["Violin I", "Violin II", "Bass (the theme)"] }),
  moPiece({ id: "bwv1079-3c", number: 5, title: "Canon a 2 per motum contrarium", short: "CANON · CONTRARY MOTION", bwv: "1079/3c", xml: "234061.mxl", xmlParts: [0, 1], xmlRanges: [[1, 11], [16, 16]], xmlVoices: ["0:1:1", "1:2:5", "1:1:1"], voiceNames: ["The theme", "Upper", "Lower"] }),
  moPiece({ id: "bwv1079-3d", number: 6, title: "Canon a 2 per augmentationem, contrario motu", short: "CANON · AUGMENTATION", bwv: "1079/3d", xml: "235391.mxl", xmlParts: [0, 1], xmlRanges: [[1, 37]], xmlVoices: ["0:1:1", "1:1:1", "1:2:5"], voiceNames: ["Upper", "The theme", "Lower"] }),
  moPiece({ id: "bwv1079-3e", number: 7, title: "Canon a 2 per tonos", short: "CANON · PER TONOS", bwv: "1079/3e", xml: "235326.mxl", xmlParts: [0, 1], xmlRanges: [[1, 49]], xmlVoices: ["0:1:1", "1:1:1", "1:2:5"], voiceNames: ["The theme", "Upper", "Lower"] }),
  moPiece({ id: "bwv1079-4", number: 8, title: "Fuga canonica in Epidiapente", short: "FUGA CANONICA", bwv: "1079/4", xml: "237496.mxl", xmlParts: [0, 1], xmlRanges: [[1, 78]], xmlVoices: ["0:1:1", "1:1:1", "1:2:5"], voiceNames: ["Upper", "Middle", "Continuo"] }),
  moPiece({ id: "bwv1079-2", number: 9, title: "Canon perpetuus super Thema Regium", short: "CANON PERPETUUS", bwv: "1079/2", xml: "237336.mxl", xmlParts: [0, 1], xmlRanges: [[1, 12], [18, 20]], xmlVoices: ["0:1:1", "1:1:1", "1:2:5"], voiceNames: ["Upper", "The theme", "Lower"] }),
  moPiece({ id: "bwv1079-9", number: 10, title: "Canon perpetuus (contrario motu)", short: "CANON PERPETUUS · CONTRARY MOTION", bwv: "1079/9", xml: "238486.mxl", xmlParts: [0, 1], xmlRanges: [[1, 62], [33, 45]], xmlVoices: ["0:1:1", "1:1:1", "1:2:5"], endChord: [1, 2], voiceNames: ["Upper", "Lower", "Continuo"] }),
  moPiece({ id: "bwv1079-6", number: 11, title: "Canon a 2 \"Quaerendo invenietis\"", short: "CANON A 2 · QUAERENDO", bwv: "1079/6", xml: "238516.mxl", xmlParts: [0], xmlRanges: [[1, 41]], xmlVoices: ["1:1", "2:5"], voiceNames: ["Upper", "Lower"] }),
  moPiece({ id: "bwv1079-7", number: 12, title: "Canon a 4", short: "CANON A 4", bwv: "1079/7", xml: "238991.mxl", xmlParts: [0, 1], xmlRanges: [[1, 50]], xmlVoices: ["0:1:1", "0:2:5", "1:1:1", "1:2:5"], octaves: { 1: -1, 3: -1 }, fixes: CANON4_FIXES, voiceNames: ["First", "Second", "Third", "Fourth"] }),
];
const TRIO_VOICES = ["Flute", "Violin", "Continuo"];
const MO_TRIO: Spec[] = (
  [
    ["Largo", "230326.mxl", [[1, 16], [33, 63], [96, 96]]],
    ["Allegro", "232966.mxl", [[1, 250]]],
    ["Andante", "233106.mxl", [[1, 30]]],
    ["Allegro", "233216.mxl", [[1, 113]]],
  ] as [string, string, [number, number][]][]
).map(([tempo, xml, xmlRanges], i) =>
  moPiece({
    id: `bwv1079-8${"abcd"[i]}`,
    number: 13 + i,
    title: `Sonata sopr'il Soggetto Reale: ${["I", "II", "III", "IV"][i]}. ${tempo}`,
    short: `TRIO SONATA · ${tempo.toUpperCase()}`,
    bwv: `1079/8${"abcd"[i]}`,
    xml,
    xmlParts: [0, 1],
    xmlRanges,
    xmlVoices: ["0:1:1", "0:2:5", "1:2:5"],
    xmlDrop: ["1:1:1"],
    voiceNames: TRIO_VOICES,
    // The two Allegros are fugal (their entries the finders'); the Largo and the Andante are not.
    entries: i === 1 || i === 3,
    // The subjects given (the finders take a one-bar motive, or the bass's own figure): the finale's the flute's first twelve notes, the violin's answer.
    // The Allegro's: the violin's first twelve notes, the flute's answer (bar 10).
    ...(i === 3 ? { theme: { subject: [0, 1, 12] as [number, number, number], answer: [1, 9, 12] as [number, number, number] } } : {}),
    ...(i === 1 ? { theme: { subject: [1, 1, 12] as [number, number, number], answer: [0, 10, 12] as [number, number, number] } } : {}),
  }),
);

const KEYS = ["C", "c", "D", "d", "Eb", "E", "e", "F", "f", "G", "g", "A", "a", "Bb", "b"];
const INV_MUTOPIA = [40, 58, 70, 67, 55, 159, 73, 61, 171, 62, 71, 174, 59, 72, 68];
const SIN_MUTOPIA = [142, 140, 143, 172, 204, 173, 175, 176, 199, 205, 200, 144, 206, 213, 145];
const keyWords = (k: string) => `${k[0].toUpperCase()}${k.slice(1).replace("b", "♭").replace("#", "♯")} ${k[0] === k[0].toLowerCase() ? "minor" : "major"}`;

const INV: Spec[] = INV_MUTOPIA.map((mutopia, i) => {
  const n = i + 1;
  const bysa = [1, 6, 9, 12].includes(n);
  return {
    id: `bwv${772 + i}`,
    collection: "inv",
    number: n,
    title: `Invention ${n} in ${keyWords(KEYS[i])}`,
    short: `INVENTION ${n}`,
    bwv: String(772 + i),
    key: KEYS[i],
    dir: "bach-inventions",
    mutopia,
    ly: `bach-invention-${String(n).padStart(2, "0")}.ly`,
    mid: `bach-invention-${String(n).padStart(2, "0")}.mid`,
    lyVoices: ["upper", "lower"],
    voiceNames: TWO_HANDS,
    entries: true,
    credit: bysa ? INV_BYSA : INV_PD,
  };
});

/**
 * D875: Sinfonia 5 as the Bach-Gesellschaft prints it (vol. 3, pp. 24-25, read on the scan): seven semiquavers the
 * print writes as three triplet demisemiquavers (bars 9, 10, 22, 25, 26, 35, 36), and the soprano's D-flat of bar 27
 * tied over into bar 28 (the edition's D natural there is a slip: the harmony is B-flat minor).
 */
const SINF5_FIXES: NonNullable<Spec["fixes"]> = [
  { voice: 1, bar: 9, at: "7/16", from: "G5", length: "1/48" },
  { voice: 1, bar: 9, at: "11/24", add: "Eb5", dur: "1/48" },
  { voice: 1, bar: 9, at: "23/48", add: "B4", dur: "1/48" },
  { voice: 0, bar: 10, at: "7/16", from: "Ab5", length: "1/48" },
  { voice: 0, bar: 10, at: "11/24", add: "F5", dur: "1/48" },
  { voice: 0, bar: 10, at: "23/48", add: "C5", dur: "1/48" },
  { voice: 0, bar: 22, at: "7/16", from: "F5", length: "1/48" },
  { voice: 0, bar: 22, at: "11/24", add: "E5", dur: "1/48" },
  { voice: 0, bar: 22, at: "23/48", add: "F5", dur: "1/48" },
  { voice: 1, bar: 25, at: "11/16", from: "Eb5", length: "1/48" },
  { voice: 1, bar: 25, at: "17/24", add: "Db5", dur: "1/48" },
  { voice: 1, bar: 25, at: "35/48", add: "C5", dur: "1/48" },
  { voice: 0, bar: 26, at: "11/16", from: "Ab5", length: "1/48" },
  { voice: 0, bar: 26, at: "17/24", add: "G5", dur: "1/48" },
  { voice: 0, bar: 26, at: "35/48", add: "F5", dur: "1/48" },
  { voice: 1, bar: 35, at: "7/16", from: "C4", length: "1/48" },
  { voice: 1, bar: 35, at: "11/24", add: "D4", dur: "1/48" },
  { voice: 1, bar: 35, at: "23/48", add: "Eb4", dur: "1/48" },
  { voice: 0, bar: 36, at: "7/16", from: "G4", length: "1/48" },
  { voice: 0, bar: 36, at: "11/24", add: "Ab4", dur: "1/48" },
  { voice: 0, bar: 36, at: "23/48", add: "Bb4", dur: "1/48" },
  { voice: 0, bar: 28, at: "0", from: "D5", to: "Db5" },
  { voice: 0, bar: 28, at: "0", from: "Db5", tie: true },
];

const SIN: Spec[] = SIN_MUTOPIA.map((mutopia, i) => ({
  id: `bwv${787 + i}`,
  collection: "sin",
  number: i + 1,
  title: `Sinfonia ${i + 1} in ${keyWords(KEYS[i])}`,
  short: `SINFONIA ${i + 1}`,
  bwv: String(787 + i),
  key: KEYS[i],
  dir: "bach-inventions",
  mutopia,
  ly: `bwv${787 + i}.ly`,
  mid: `bwv${787 + i}.mid`,
  lyVoices: ["VA", "VB", "lower"],
  voiceNames: THREE,
  entries: true,
  credit: i + 1 === 5 ? "MUTOPIA PROJECT · TYPESET BY OLIVIER VERMERSCH FROM THE BACH-GESELLSCHAFT EDITION · PUBLIC DOMAIN" : SIN_PD,
  ...(i + 1 === 5 ? { fixes: SINF5_FIXES } : {}),
}));

const CONCERTO: Spec[] = (
  [
    [1, "I. Vivace", "d", "score.mid"],
    [2, "II. Largo ma non tanto", "F", "score-1.mid"],
    [3, "III. Allegro", "d", "score-2.mid"],
  ] as const
).map(([n, name, key, mid]) => ({
  id: `bwv1043-${n}`,
  collection: "concerto",
  number: n,
  title: `Concerto for Two Violins, ${name}`,
  short: `CONCERTO · ${name.toUpperCase()}`,
  bwv: `1043/${n}`,
  key,
  dir: "bach-1043",
  mutopia: 3,
  ly: "score.ly",
  score: n - 1,
  mid,
  lyVoices: ["SoloViolinI", "SoloViolinII", "ViolinI", "ViolinII", "Viola", "Continuo"],
  voiceNames: ["Solo Violin I", "Solo Violin II", "Violin I", "Violin II", "Viola", "Continuo"],
  entries: false,
  playable: [0, 1],
  credit: "MUTOPIA PROJECT · TYPESET BY DAVID CHAN FROM THE BACH-GESELLSCHAFT EDITION (1874) · PUBLIC DOMAIN",
}));

/**
 * D341: the motet BWV 228 "Fürchte dich nicht" (Fritz Brodersen's WIMA edition, MusicXML from Capella:
 * IMSLP, CC BY-NC 3.0) in its two sections: the double-choir opening (bars 1-77, eight voices), and,
 * from bar 78 ("Chor 1 + 2", the choirs united), the three-voice fugue in alto, tenor and bass under the
 * sopranos' chorale "Herr, mein Hirt, Brunn aller Freuden", to the end (choir II's staves silent there
 * but for the last six bars, where it sings again: kept as the band's). The cantata BWV 54 "Widerstehe
 * doch der Sünde" (Ramon Casadesus-Masanell's edition, MuseScore, IMSLP, CC BY-NC-SA 4.0): the first aria
 * as written (55 bars, the da capo not taken) and the fugal third aria "Wer Sünde tut" (72 bars); the
 * recitative left out (a recitative fits a one-line game poorly).
 */
const BWV228_PAGE = "https://imslp.org/wiki/F%C3%BCrchte_dich_nicht,_ich_bin_bei_dir,_BWV_228_(Bach,_Johann_Sebastian)";
const BWV54_PAGE = "https://imslp.org/wiki/Widerstehe_doch_der_S%C3%BCnde,_BWV_54_(Bach,_Johann_Sebastian)";
const BWV228_CREDIT = "MOTET: FRITZ BRODERSEN, WIMA EDITION (IMSLP) · CC BY-NC 3.0";
const BWV54_CREDIT = "CANTATA: RAMON CASADESUS-MASANELL (IMSLP, 2021) · CC BY-NC-SA 4.0";
/** D347: BWV 228's chorale words written apart over melismas ("Brunn al ler Freu den"), joined by hand. */
const CHORALE_JOINS = ["al|ler", "freu|den", "le|ben", "ge|ge", "ge|ben", "fas|se", "her|zen", "lan|gen", "um|fan", "fan|gen"];
const CHOIRS = ["Soprano I", "Alto I", "Tenor I", "Bass I", "Soprano II", "Alto II", "Tenor II", "Bass II"];
const VOCAL: Spec[] = [
  {
    id: "bwv228-1",
    collection: "motet",
    number: 1,
    title: "Fürchte dich nicht, BWV 228: for double choir",
    short: "FÜRCHTE DICH NICHT · I",
    bwv: "228",
    key: "A",
    dir: "bach-228",
    mutopia: 0,
    xml: "Bwv228.xml",
    xmlParts: [0, 1, 2, 3, 4, 5, 6, 7],
    toBar: 77,
    page: BWV228_PAGE,
    voiceNames: CHOIRS,
    entries: false,
    credit: BWV228_CREDIT,
  },
  {
    id: "bwv228-2",
    collection: "motet",
    number: 2,
    title: "Fürchte dich nicht, BWV 228: fugue and chorale",
    short: "FÜRCHTE DICH NICHT · II",
    bwv: "228",
    key: "A",
    dir: "bach-228",
    mutopia: 0,
    xml: "Bwv228.xml",
    xmlParts: [0, 1, 2, 3, 4, 5, 6, 7],
    fromBar: 78,
    page: BWV228_PAGE,
    voiceNames: ["Soprano (chorale)", "Alto", "Tenor", "Bass", "Soprano II", "Alto II", "Tenor II", "Bass II"],
    entries: true,
    playable: [0, 1, 2, 3],
    defaultVoice: 1,
    // D347: the chorale's words split over melismas, which no other part sings joined.
    joins: CHORALE_JOINS,
    credit: BWV228_CREDIT,
  },
  {
    id: "bwv54-1",
    collection: "cantata",
    number: 1,
    title: "Widerstehe doch der Sünde, BWV 54: 1. Aria",
    short: "WIDERSTEHE DOCH DER SÜNDE · 1",
    bwv: "54/1",
    key: "Eb",
    dir: "bach-54",
    mutopia: 0,
    xml: "Widerstehe_doch_der_S_nde_BWV_54.1_Johann_Sebastian_Bach_BWV_54.1.mxl",
    mid: "Widerstehe_doch_der_S_nde_BWV_54.1_Johann_Sebastian_Bach_BWV_54.1.mid",
    xmlParts: [0, 1, 2, 3, 4, 5],
    page: BWV54_PAGE,
    voiceNames: ["Violin I", "Violin II", "Viola I", "Viola II", "Alto", "Continuo"],
    entries: false,
    defaultVoice: 4,
    credit: BWV54_CREDIT,
  },
  {
    id: "bwv54-3",
    collection: "cantata",
    number: 3,
    title: "Widerstehe doch der Sünde, BWV 54: 3. Aria (Wer Sünde tut)",
    short: "WER SÜNDE TUT · 3",
    bwv: "54/3",
    key: "Eb",
    dir: "bach-54",
    mutopia: 0,
    xml: "Widerstehe_doch_der_S_nde_BWV_54.3_Johann_Sebastian_Bach_BWV_54.3.mxl",
    mid: "Widerstehe_doch_der_S_nde_BWV_54.3_Johann_Sebastian_Bach_BWV_54.3.mid",
    xmlParts: [0, 1, 2, 3],
    page: BWV54_PAGE,
    voiceNames: ["Violins", "Violas", "Alto", "Continuo"],
    entries: true,
    defaultVoice: 2,
    credit: BWV54_CREDIT,
  },
];

/**
 * D751: the Four Duets of Clavier-Übung III, BWV 802-805 (data/sources/bach-duets/SOURCE.md): two voices,
 * fugal (entries found). BWV 804's file as fetched leaves its \paper block open: read from a copy closed.
 * All four corrected from the Bach-Gesellschaft print (Band 3, 1853, pp. 242-253): Duet 4 by D751, the others by D2174
 * (Duets 1, 2 and 3 read whole; the bars and notes are in SOURCE.md).
 */
const DUET1_FIXES: NonNullable<Spec["fixes"]> = [
  { voice: 1, bar: 11, at: "5/16", from: "C4", to: "C#4" },
  { voice: 1, bar: 30, at: "1/32", from: "C3", to: "A2" },
  { voice: 1, bar: 30, at: "1/16", from: "A2", to: "G2" },
  { voice: 0, bar: 71, at: "0", from: "D5", to: "D#5" },
  { voice: 0, bar: 71, at: "0", from: "D#5", tie: true },
];
const DUET2_FIXES: NonNullable<Spec["fixes"]> = [{ voice: 1, bar: 109, at: "3/16", from: "Eb3", to: "E3" }];
const DUET3_FIXES: NonNullable<Spec["fixes"]> = [
  { voice: 1, bar: 15, at: "23/16", from: "D3", to: "D#3" },
  { voice: 1, bar: 21, at: "11/8", from: "G#3", to: "G3" },
  { voice: 1, bar: 29, at: "19/16", from: "D3", to: "B2" },
];
const DUET4_FIXES: NonNullable<Spec["fixes"]> = [
  { voice: 1, bar: 16, nth: 1, to: "D#4" },
  { voice: 1, bar: 19, nth: 5, to: "C#3" },
  { voice: 0, bar: 22, nth: 3, to: "G5" },
  { voice: 1, bar: 28, nth: 2, to: "F3" },
  { voice: 0, bar: 46, nth: 1, to: "D#4" },
  { voice: 0, bar: 46, nth: 3, to: "D#4" },
  { voice: 0, bar: 48, nth: 1, to: "D#5" },
  { voice: 0, bar: 51, nth: 5, to: "G#4" },
  { voice: 1, bar: 67, nth: 6, to: "F3" },
  { voice: 0, bar: 68, nth: 1, tie: true },
  { voice: 1, bar: 74, nth: 2, to: "F#3" },
  { voice: 0, bar: 80, nth: 5, to: "C#5" },
  { voice: 1, bar: 91, nth: 1, tie: true },
];
const DUET_GILLIS = "MUTOPIA PROJECT · TYPESET BY H. GILLIS FROM THE BACH-GESELLSCHAFT EDITION";
const DUETS: Spec[] = (
  [
    [1, "e", 1596, "Bach-Duet1.ly", "Bach-Duet1.mid", `${DUET_GILLIS}, CORRECTED FROM THE BACH-GESELLSCHAFT PRINT · CC BY-SA 3.0`],
    [2, "F", 360, "duetto.ly", "duetto.mid", "MUTOPIA PROJECT · TYPESET BY VIT REICHEL FROM EDITION PETERS, CORRECTED FROM THE BACH-GESELLSCHAFT PRINT · PUBLIC DOMAIN"],
    [3, "G", 1597, "Bach-Duet3.closed.ly", "Bach-Duet3.mid", `${DUET_GILLIS}, CORRECTED FROM THE BACH-GESELLSCHAFT PRINT · PUBLIC DOMAIN`],
    [4, "a", 1598, "Bach-Duet4.ly", "Bach-Duet4.mid", `${DUET_GILLIS}, CORRECTED FROM THE BACH-GESELLSCHAFT PRINT · PUBLIC DOMAIN`],
  ] as const
).map(([n, key, mutopia, ly, mid, credit]): Spec => ({
  id: `bwv${801 + n}`,
  collection: "duet",
  number: n,
  title: `Duet ${n} in ${keyWords(key)}`,
  short: `DUET ${n}`,
  bwv: String(801 + n),
  key,
  dir: "bach-duets",
  mutopia,
  ly,
  mid,
  lyVoices: ["upper", "lower"],
  voiceNames: TWO_HANDS,
  entries: true,
  // D2071: the print's ornament signs kept (the Mutopia LilyPond has them; the reader dropped them): never written out, no note added.
  keepOrnaments: true,
  // D751: Duet 1's subject is the upper voice's opening run and its turn (15 notes), answered by the lower at bar 7.
  ...(n === 1 ? { theme: { subject: [0, 1, 15] as [number, number, number], answer: [1, 7, 15] as [number, number, number] } } : {}),
  // D751: Duet 4's twelve corrections, each read from the Bach-Gesellschaft print (Band 3, 1853, pp. 251-253; SOURCE.md).
  // D2174: Duets 1-3 likewise (pp. 242-250).
  fixes: { 1: DUET1_FIXES, 2: DUET2_FIXES, 3: DUET3_FIXES, 4: DUET4_FIXES }[n],
  credit,
}));

/**
 * D753: the Fugue of the Chromatic Fantasia and Fugue, BWV 903 (data/sources/bach-903/SOURCE.md): three voices, the
 * middle one changing staff (two LilyPond streams); ten notes corrected from the Bach-Gesellschaft print (Band 36).
 * The Fantasia, two staves of figuration, arpeggiated chords and recitative, is not taken (the one-note rule).
 */
const BWV903_FIXES: NonNullable<Spec["fixes"]> = [
  { voice: 2, bar: 27, at: "11/16", from: "B2", to: "Bb2" },
  { voice: 1, bar: 32, at: "5/8", from: "C4", to: "Eb4" },
  { voice: 2, bar: 55, at: "1/2", from: "G3", to: "G#3" },
  { voice: 2, bar: 58, at: "11/16", from: "G3", to: "G#3" },
  { voice: 1, bar: 90, at: "1/4", from: "F4", to: "G4" },
  { voice: 2, bar: 94, at: "0", from: "G#3", to: "F#3" },
  { voice: 1, bar: 111, at: "0", from: "B4", to: "Bb4" },
  { voice: 2, bar: 114, at: "3/16", from: "E3", to: "D3" },
  { voice: 2, bar: 127, at: "9/16", from: "D3", to: "F3" },
  { voice: 1, bar: 157, at: "1/16", from: "E5", to: "D5" },
];
/**
 * D754: PDMX's BWV 951 where the Bach-Gesellschaft print (Band 36, No. XXXVI, pp. 178-183) reads otherwise
 * (data/sources/bach-951/SOURCE.md): pitches, then the notes it strikes again that the print ties.
 */
const BWV951_FIXES: NonNullable<Spec["fixes"]> = [
  { voice: 1, bar: 8, at: "1/8", from: "D4", to: "D#4" },
  { voice: 2, bar: 21, at: "3/4", from: "D3", to: "B2" },
  { voice: 1, bar: 38, at: "5/16", from: "E4", to: "D4" },
  { voice: 1, bar: 52, at: "1/8", from: "C#5", to: "C5" },
  { voice: 1, bar: 52, at: "1/4", from: "C#5", to: "C5" },
  { voice: 1, bar: 52, at: "1/4", from: "C5", tie: true },
  { voice: 1, bar: 52, at: "5/16", from: "C#5", to: "C5" },
  { voice: 2, bar: 52, at: "15/16", from: "F#3", to: "E#3" },
  { voice: 1, bar: 59, at: "7/8", from: "G4", to: "G#4" },
  { voice: 1, bar: 70, at: "0", from: "C#4", to: "A3" },
  { voice: 0, bar: 70, at: "7/16", from: "C#5", to: "A4" },
  { voice: 0, bar: 71, at: "27/32", from: "D5", to: "D#5" },
  { voice: 2, bar: 85, at: "3/16", from: "C#4", to: "C4" },
  { voice: 2, bar: 92, at: "0", from: "D#3", to: "D3" },
  { voice: 1, bar: 99, at: "5/8", from: "A#4", to: "A4" },
  { voice: 1, bar: 108, at: "13/16", from: "B3", to: "C#4" },
  // The print's ties PDMX strikes again (all read: SOURCE.md), a note it strikes early (bar 28), and the alto in bar 96 (PDMX's soprano layer).
  { voice: 1, bar: 25, at: "3/4", from: "F#4", tie: true },
  { voice: 2, bar: 27, at: "1/4", from: "D3", tie: true },
  { voice: 1, bar: 27, at: "3/4", from: "G4", tie: true },
  { voice: 2, bar: 29, at: "1/2", from: "E3", tie: true },
  { voice: 0, bar: 30, at: "0", from: "D4", tie: true },
  { voice: 2, bar: 31, at: "0", from: "E2", tie: true },
  { voice: 2, bar: 38, at: "1/2", from: "B3", tie: true },
  { voice: 2, bar: 40, at: "0", from: "B2", tie: true },
  { voice: 2, bar: 41, at: "3/4", from: "B3", tie: true },
  { voice: 2, bar: 42, at: "0", from: "A3", tie: true },
  { voice: 1, bar: 44, at: "0", from: "A4", tie: true },
  { voice: 1, bar: 47, at: "1/2", from: "G4", tie: true },
  { voice: 1, bar: 52, at: "3/4", from: "D5", tie: true },
  { voice: 1, bar: 54, at: "0", from: "F#4", tie: true },
  { voice: 0, bar: 57, at: "1/2", from: "C#5", tie: true },
  { voice: 1, bar: 73, at: "0", from: "B4", tie: true },
  { voice: 1, bar: 73, at: "1/2", from: "A4", tie: true },
  { voice: 1, bar: 88, at: "3/4", from: "A4", tie: true },
  { voice: 1, bar: 91, at: "0", from: "A#4", tie: true },
  { voice: 1, bar: 92, at: "1/2", from: "E4", tie: true },
  { voice: 1, bar: 93, at: "1/2", from: "B3", tie: true },
  { voice: 1, bar: 95, at: "0", from: "B2", tie: true },
  { voice: 0, bar: 96, at: "0", until: "1/2", toVoice: 1 },
  { voice: 1, bar: 97, at: "0", from: "B3", tie: true },
  { voice: 1, bar: 111, at: "7/8", from: "C#4", tie: true },
  { voice: 1, bar: 28, at: "1/8", from: "B3", start: "3/16" },
];

/**
 * D756: BWV 998 where the Bach-Gesellschaft print (Band 45/1, 1897, pp. 141-148) reads otherwise than the PDMX file
 * (data/sources/bach-998/SOURCE.md), in each movement's own bar numbers.
 */
const BWV998_1_FIXES: NonNullable<Spec["fixes"]> = [
  { voice: 0, bar: 9, at: "3/8", from: "D4", to: "Db4" },
  { voice: 0, bar: 37, at: "1/8", from: "C4", to: "Ab3" },
  // An eighth and a new crotchet, no tie.
  { voice: 1, bar: 46, at: "3/4", from: "Eb3", strike: true },
];
const BWV998_2_FIXES: NonNullable<Spec["fixes"]> = [
  // Pitches (the da capo, bars 78-103, repeats bars 4-29).
  ...[17, 91].map((bar) => ({ voice: 1, bar, at: "7/8", from: "C4", to: "Bb3" })),
  ...[23, 97].map((bar) => ({ voice: 1, bar, at: "7/8", from: "Bb3", to: "D4" })),
  // Notes in the layer of another voice, given to the voice the print stems and beams them with.
  ...[29, 103].flatMap((bar) => [
    // (A chord with the bass's Eb2: the band takes one note, D363.)
    { voice: 1, bar, at: "0", until: "1/16", pitch: "G3", toVoice: 2, chord: true as const },
    { voice: 0, bar, at: "0", until: "1/16", pitch: "Bb3", toVoice: 1 },
  ]),
  { voice: 1, bar: 55, at: "1/8", until: "1/4", toVoice: 0 },
  ...[58, 59, 60].map((bar) => ({ voice: 0, bar, at: "0", until: "1", toVoice: 1 })),
  { voice: 1, bar: 68, at: "5/16", until: "1", toVoice: 0 },
  { voice: 1, bar: 69, at: "0", until: "3/16", toVoice: 0 },
  { voice: 0, bar: 76, at: "0", until: "1/16", toVoice: 1 },
  // A semiquaver, not a quaver.
  { voice: 0, bar: 69, at: "3/16", from: "D3", length: "1/16" },
  // The print's plain dotted A4 where the edition writes a trill out.
  { voice: 0, bar: 75, at: "1/4", until: "7/16", remove: true },
  { voice: 0, bar: 75, at: "1/4", add: "A4", dur: "3/16" },
];
const BWV998_3_FIXES: NonNullable<Spec["fixes"]> = [
  { voice: 0, bar: 31, at: "1/8", until: "5/16", remove: true },
  { voice: 0, bar: 31, at: "1/8", add: "A4", dur: "3/16" },
  { voice: 0, bar: 88, at: "5/16", from: "F3", to: "F4" },
  { voice: 0, bar: 90, at: "1/8", until: "3/16", pitch: "F3", remove: true },
  { voice: 0, bar: 90, at: "1/4", until: "5/16", pitch: "D3", remove: true },
];
const BWV998_CREDIT = "PDMX · MUSESCORE SCORE 132011 BY VERITS99, CORRECTED FROM THE BACH-GESELLSCHAFT PRINT · CC0";

const BGA36 = "https://archive.org/download/bach-gesellschaft-ausgabe/BGA%20Band%2036.pdf";
const BWV906_CREDIT = "TRANSCRIBED FOR THE GAME FROM THE BACH-GESELLSCHAFT EDITION, BAND 36 (1890) · PUBLIC DOMAIN";

const KEYBOARD: Spec[] = [
  {
    id: "bwv903-2",
    collection: "keyboard",
    number: 1,
    title: "Chromatic Fantasia and Fugue in D minor, Fugue",
    short: "CHROMATIC FUGUE",
    bwv: "903",
    key: "d",
    dir: "bach-903",
    mutopia: 1604,
    ly: "bwv903fug.ly",
    mid: "bwv903fug.mid",
    lyVoices: ["upper:1", "upper:2|lower:1", "lower:2"],
    voiceNames: THREE,
    entries: true,
    fixes: BWV903_FIXES,
    credit: "MUTOPIA PROJECT · TYPESET BY GREG LOUIS FROM THE BACH-GESELLSCHAFT EDITION, CORRECTED FROM ITS PRINT · PUBLIC DOMAIN",
  },
  {
    // D754: from PDMX (MuseScore score 2069976, its uploader's Public Domain mark), its written layers joined into the three voices, corrected from the Bach-Gesellschaft print.
    id: "bwv951",
    collection: "keyboard",
    number: 2,
    title: "Fugue in B minor on a Theme by Albinoni",
    short: "FUGUE ON A THEME BY ALBINONI",
    bwv: "951",
    key: "b",
    dir: "bach-951",
    mutopia: 0,
    xml: "2069976.mxl",
    xmlDir: "pdmx",
    page: "https://musescore.com/user/18579/scores/2069976",
    xmlVoices: ["1:1|2:1", "1:2|1:7|2:2|2:6|2:7", "2:5"],
    // The answer is tonal (the subject's falling fifth answered by a fourth): given by hand (the finders call it the subject in E).
    theme: { subject: [1, 1, 17], answer: [0, 3, 17] },
    voiceNames: THREE,
    entries: true,
    fixes: BWV951_FIXES,
    credit: "PDMX · MUSESCORE SCORE 2069976 BY CADAMS, CORRECTED FROM THE BACH-GESELLSCHAFT PRINT · PUBLIC DOMAIN",
  },
  // D755: no free edition exists; transcribed for the game from the Bach-Gesellschaft print and read again bar by bar (data/sources/bach-906/SOURCE.md).
  {
    id: "bwv906-1",
    collection: "keyboard",
    number: 3,
    title: "Fantasia and Fugue in C minor, Fantasia",
    short: "FANTASIA IN C MINOR",
    bwv: "906",
    key: "c",
    dir: "bach-906",
    mutopia: 0,
    lyDir: "transcription",
    page: BGA36,
    ly: "bwv906fan.ly",
    lyVoices: ["upper", "lower"],
    lyAside: { upperTwo: "upper", lowerTwo: "lower" },
    voiceNames: TWO_HANDS,
    entries: false,
    credit: BWV906_CREDIT,
  },
  {
    id: "bwv906-2",
    collection: "keyboard",
    number: 4,
    title: "Fantasia and Fugue in C minor, Fugue (unfinished)",
    short: "FUGUE IN C MINOR (UNFINISHED)",
    bwv: "906",
    key: "c",
    dir: "bach-906",
    mutopia: 0,
    lyDir: "transcription",
    page: BGA36,
    ly: "bwv906fug.ly",
    lyVoices: ["upper:1", "upper:2", "lower:1"],
    voiceNames: THREE,
    entries: true,
    credit: BWV906_CREDIT,
  },
  // D756: Prelude, Fugue and Allegro in E-flat major, one work, three movements from one PDMX file (data/sources/bach-998/SOURCE.md).
  {
    id: "bwv998-1",
    collection: "keyboard",
    number: 5,
    title: "Prelude, Fugue and Allegro in E-flat major, Prelude",
    short: "PRELUDE IN E-FLAT MAJOR",
    bwv: "998",
    key: "Eb",
    dir: "bach-998",
    mutopia: 0,
    xml: "132011.mxl",
    xmlDir: "pdmx",
    page: "https://musescore.com/user/13172/scores/132011",
    xmlRanges: [[1, 48]],
    // The broken-chord line (and the inner voice of bars 36-40, its chords); the bass.
    xmlVoices: ["1:1|1:2", "2:5"],
    voiceNames: TWO_HANDS,
    entries: false,
    fixes: BWV998_1_FIXES,
    credit: BWV998_CREDIT,
  },
  {
    id: "bwv998-2",
    collection: "keyboard",
    number: 6,
    title: "Prelude, Fugue and Allegro in E-flat major, Fugue",
    short: "FUGUE IN E-FLAT MAJOR",
    bwv: "998",
    key: "Eb",
    dir: "bach-998",
    mutopia: 0,
    xml: "132011.mxl",
    xmlDir: "pdmx",
    page: "https://musescore.com/user/13172/scores/132011",
    xmlRanges: [[49, 151]],
    // Its layers follow the staves, not the voices: 2:5 is the alto where it enters (bars 3-10, again 78-84) and in bars 33, 43, 45, else the bass.
    xmlVoices: ["1:1", "1:2|1:5|2:1|2:2|2:5@3-10|2:5@33|2:5@43|2:5@45|2:5@78-84", "2:5|2:6|1:3"],
    voiceNames: THREE,
    entries: true,
    fixes: BWV998_2_FIXES,
    credit: BWV998_CREDIT,
  },
  {
    id: "bwv998-3",
    collection: "keyboard",
    number: 7,
    title: "Prelude, Fugue and Allegro in E-flat major, Allegro",
    short: "ALLEGRO IN E-FLAT MAJOR",
    bwv: "998",
    key: "Eb",
    dir: "bach-998",
    mutopia: 0,
    xml: "132011.mxl",
    xmlDir: "pdmx",
    page: "https://musescore.com/user/13172/scores/132011",
    // The edition writes both repeats out (its bars 152-215, 216-343); each half taken once, as the print gives it.
    xmlRanges: [[152, 183], [216, 279]],
    // The running line on either staff (with the few inner notes, its chords); the bass.
    xmlVoices: ["1:1|2:1|1:2|1:6", "2:5"],
    voiceNames: TWO_HANDS,
    entries: false,
    fixes: BWV998_3_FIXES,
    credit: BWV998_CREDIT,
  },
];

/**
 * D757: THE GOLDBERG VARIATIONS, BWV 988: the Aria and thirty variations from the Open Goldberg score (PDMX, MuseScore
 * score 48072, CC0; data/sources/bach-988/SOURCE.md), each piece by its measures in the file (`xmlByIndex`), each half
 * once (the game plays every repeat once: a first ending left out), its voices the edition's written layers (the main
 * ones, a few notes in another layer joined to the voice of their staff nearest in pitch: their chords to the band,
 * D363), its ornaments kept as signs (`keepOrnaments`). Variation 26 is the file's broken (its bars' lengths do not add
 * up): transcribed from the prints instead (lyDir). The Aria da capo is the Aria again (the file's copy identical):
 * not a piece of its own.
 */
const GOLDBERG_TABLE: [n: number, ranges: [number, number][], voices: string[]][] = [
  [0, [[1, 32]], ["1:1|1:3|1:2|1:4", "2:5|2:7", "2:6"]],
  [1, [[33, 64]], ["1:1|1:5|1:2", "2:5|2:1|2:2|2:7"]],
  [2, [[65, 79], [81, 96], [98, 98]], ["1:1", "1:2", "2:5|2:2"]],
  [3, [[99, 114]], ["1:1", "1:2", "2:5"]],
  [4, [[115, 129], [131, 146], [148, 148]], ["1:1", "1:2", "2:5", "2:6"]],
  [5, [[149, 180]], ["1:1", "2:5"]],
  [6, [[181, 195], [198, 213], [216, 216]], ["1:1", "1:2", "2:5|2:2|2:1", "2:6"]],
  [7, [[217, 248]], ["1:1", "2:5"]],
  [8, [[249, 280]], ["1:1", "2:5"]],
  [9, [[281, 296]], ["1:1|1:3", "1:2", "2:5"]],
  [10, [[297, 328]], ["1:1", "1:2", "2:5", "2:6"]],
  [11, [[329, 360]], ["1:1", "2:5"]],
  [12, [[361, 392]], ["1:1", "1:2|1:5", "2:5|2:2", "2:6"]],
  [13, [[393, 424]], ["1:1|1:2", "2:5", "2:6|2:8"]],
  [14, [[425, 456]], ["1:1", "2:5"]],
  [15, [[457, 488]], ["1:1", "1:2|1:5", "2:5|2:2", "2:6"]],
  [16, [[489, 503], [505, 535], [538, 538]], ["1:1|1:3", "1:2|1:4", "2:5|2:6|2:7|2:8"]],
  [17, [[539, 570]], ["1:1", "2:5"]],
  [18, [[571, 602]], ["1:1", "1:2", "2:5"]],
  [19, [[603, 634]], ["1:1", "1:2", "2:5|2:6|2:2"]],
  [20, [[635, 666]], ["1:1", "2:5"]],
  [21, [[667, 682]], ["1:1", "1:2|1:5", "2:5|2:2", "2:6"]],
  [22, [[683, 714]], ["1:1", "1:2", "2:5", "2:6"]],
  [23, [[715, 746]], ["1:1", "2:5", "1:2", "2:6"]],
  [24, [[747, 778]], ["1:1", "1:2|1:5", "2:5|2:2|2:7", "2:6"]],
  [25, [[779, 793], [795, 810], [812, 812]], ["1:1", "2:5", "2:6"]],
  [27, [[845, 876]], ["1:1", "2:5"]],
  [28, [[877, 908]], ["1:1|1:3", "1:2|1:4", "2:5|2:6"]],
  [29, [[909, 940]], ["1:2", "1:1", "2:6", "2:5"]],
  [30, [[941, 958]], ["1:1", "1:2|1:3|1:4", "2:5|2:2|2:7", "2:6"]],
];
/** D757: each variation's heading in the 1741 print (the canons' interval, the Fughetta, the Ouverture, the Quodlibet). */
const GOLDBERG_KIND: Record<number, string> = {
  3: "Canone all'Unisono", 6: "Canone alla Seconda", 9: "Canone alla Terza", 10: "Fughetta", 12: "Canone alla Quarta",
  15: "Canone alla Quinta", 16: "Ouverture", 18: "Canone alla Sesta", 21: "Canone alla Settima", 24: "Canone all'Ottava",
  27: "Canone alla Nona", 30: "Quodlibet",
};
const GOLDBERG_MINOR = new Set([15, 21, 25]);
const GOLDBERG_CREDIT = "THE OPEN GOLDBERG VARIATIONS SCORE (WERNER SCHWEER, KIMIKO ISHIZAKA, 2012), PDMX · CORRECTED FROM THE 1741 PRINT AND THE BACH-GESELLSCHAFT · CC0";
/**
 * D757: where the prints read otherwise than the Open Goldberg score (data/sources/bach-988/SOURCE.md: every difference
 * from Mutopia's and Madrisan's typesettings read in the 1741 print and the Bach-Gesellschaft; the 1741 print first),
 * each piece's own bars (as the file counts them, both endings) and voices (GOLDBERG_TABLE's order).
 */
const GOLDBERG_FIXES: Record<number, NonNullable<Spec["fixes"]>> = {
  // D963: bar 11, the canon's two lines exchanged by the layers (found by the canon-rule checker, D962): the leader's
  // bar (a rest, A4 held, B4 A4 G4 F♯4 …) in the second line, the follower's (E5 F♯5 G5 … D♯5, the leader's bar 10 a bar
  // later) in the first. Each given back to its own line; no note changed (Mutopia's typesetting writes them so).
  3: [
    { voice: 0, bar: 11, at: "0", until: "3/2", toVoice: 1, chord: true },
    ...["A4", "B4", "G4", "F#4"].map((pitch) => ({ voice: 1, bar: 11, at: "0", until: "3/2", pitch, toVoice: 0 })),
  ],
  // The second ending's C5 the C♯5 held from bar 15 (the Bach-Gesellschaft's tie; the 1741 print's arcs there mark the endings).
  4: [
    { voice: 0, bar: 17, at: "0", from: "C5", to: "C#5" },
    { voice: 0, bar: 17, at: "0", from: "C#5", tie: true },
  ],
  6: [
    { voice: 1, bar: 28, at: "0", from: "C4", tie: true },
    { voice: 1, bar: 30, at: "0", from: "E4", tie: true },
  ],
  8: [{ voice: 1, bar: 19, at: "11/16", from: "C#4", to: "C4" }],
  9: [{ voice: 0, bar: 13, at: "0", from: "B4", tie: true }],
  11: [{ voice: 1, bar: 26, at: "3/16", from: "B3", tie: true }],
  12: [{ voice: 0, bar: 11, at: "1/4", from: "C#5", tie: true }],
  14: [
    { voice: 1, bar: 3, at: "1/16", from: "D4", to: "E4" },
    { voice: 1, bar: 3, at: "3/16", from: "D4", to: "E4" },
    { voice: 0, bar: 4, at: "5/8", from: "C3", strike: true },
    { voice: 0, bar: 23, at: "1/4", from: "Eb4", to: "D#4" },
    { voice: 0, bar: 23, at: "7/16", from: "Eb4", to: "D#4" },
    { voice: 0, bar: 25, at: "0", from: "E4", length: "1/16" },
  ],
  15: [
    { voice: 2, bar: 4, at: "5/16", from: "A4", to: "G4" },
    // D951: the canon's leader opens in the soprano's layer (G4 G4 F4 F4 Eb4 Eb4 D4, bar 1) and goes on in the second
    // line from bar 2: those seven notes the second line's (a reading at the junction, as D908's; no note changed).
    { voice: 0, bar: 1, at: "1/16", until: "1/2", toVoice: 1 },
  ],
  16: [{ voice: 2, bar: 11, at: "15/16", from: "Ab3", to: "G#3" }],
  21: [
    { voice: 2, bar: 7, at: "15/16", from: "Db3", to: "C#3" },
    { voice: 2, bar: 12, at: "1/4", from: "A3", to: "Ab3" },
    { voice: 1, bar: 16, at: "0", from: "D4", tie: true },
  ],
  22: [{ voice: 3, bar: 30, at: "1/2", from: "Db3", to: "C#3" }],
  // The C5 under the E5 the edition leaves out.
  23: [{ voice: 2, bar: 25, at: "1/2", add: "C5", dur: "1/8" }],
  24: [
    { voice: 3, bar: 20, at: "0", from: "Eb3", to: "D#3" },
    { voice: 2, bar: 21, at: "0", from: "B3", tie: true },
    { voice: 2, bar: 21, at: "3/4", from: "C4", tie: true },
    { voice: 2, bar: 22, at: "0", from: "A3", tie: true },
    { voice: 2, bar: 27, at: "1/8", from: "Ab3", to: "G#3" },
  ],
  25: [
    { voice: 0, bar: 2, at: "0", from: "Db5", to: "C#5" },
    { voice: 0, bar: 2, at: "0", from: "C#5", tie: true },
    { voice: 0, bar: 9, at: "3/16", from: "G4", to: "A4" },
    { voice: 1, bar: 21, at: "1/2", from: "G4", to: "Gb4" },
    { voice: 1, bar: 21, at: "11/16", from: "C4", to: "Cb4" },
    { voice: 1, bar: 22, at: "0", from: "Cb4", strike: true },
    { voice: 0, bar: 22, at: "21/32", from: "C5", to: "Cb5" },
  ],
  27: [{ voice: 0, bar: 20, at: "0", from: "Eb5", to: "D#5" }],
  28: [
    { voice: 0, bar: 4, at: "1/4", from: "Db6", to: "C#6" },
    { voice: 0, bar: 9, at: "1/4", from: "D5", to: "E5" },
  ],
  29: [
    { voice: 3, bar: 4, at: "3/8", from: "F#3", to: "E3" },
    { voice: 1, bar: 27, at: "1/12", from: "F#4", to: "F4" },
    ...["1/4", "3/8"].map((at) => ({ voice: 3, bar: 16, at, from: "Db4", to: "C#4" })),
    ...["1/4", "3/8", "5/8"].map((at) => ({ voice: 3, bar: 22, at, from: "Eb5", to: "D#5" })),
  ],
  30: [{ voice: 3, bar: 17, at: "7/8", from: "Db4", to: "C#4" }],
};
const GOLDBERG_ORN_FIXES: Record<number, NonNullable<Spec["ornFixes"]>> = {
  // D877: the trill hooked from above (Bach's Doppelt-Cadence, read on the 1741 print and the BG), not the short one the
  // edition names; and the two slides (Schleifer) the print signs before the note.
  0: [
    { bar: 3, at: "1/4", pitch: "G4", signs: "U" },
    { bar: 11, at: "1/4", pitch: "G5", signs: "U" },
    { bar: 12, at: "1/4", pitch: "C#5", signs: "U" },
    { bar: 17, at: "1/4", pitch: "A4", signs: "U" },
    { bar: 21, at: "0", pitch: "G5", signs: "L" },
    { bar: 23, at: "3/8", pitch: "A5", signs: "L" },
  ],
  // The hooked trill with a mordent (Doppelt-cadence und Mordant).
  5: [{ bar: 17, at: "1/2", pitch: "F#5", signs: "TM" }],
  // The long trill hooked from above (D877: the 1741 print), not a short one.
  24: [
    { bar: 17, at: "0", pitch: "A4", signs: "U" },
    { bar: 19, at: "0", pitch: "A5", signs: "U" },
  ],
  // Appoggiaturas neither print has (bars 5, 6, 14); and bars 1-2's, which the Bach-Gesellschaft prints and the 1741 print does not.
  25: [
    { bar: 1, at: "1/4", pitch: "Bb5", graces: [] },
    { bar: 2, at: "1/4", pitch: "Ab5", graces: [] },
    { bar: 5, at: "1/4", pitch: "D5", graces: [] },
    { bar: 6, at: "1/4", pitch: "Eb5", graces: [] },
    { bar: 14, at: "1/4", pitch: "Bb5", graces: [] },
  ],
  // Appoggiaturas and a sign neither print has.
  9: [
    { bar: 12, at: "0", pitch: "E4", graces: [] },
    { bar: 13, at: "0", pitch: "C4", graces: [] },
    { bar: 13, at: "1/4", pitch: "B3", signs: "" },
  ],
  10: [{ bar: 25, at: "0", pitch: "C#3", signs: "" }],
  // D877: the trills hooked from below (bars 6, 7, 14, 15) and from above (bar 13), as the 1741 print and the MusicXML's approach have them.
  11: [6, 7, 13, 14, 15].map((bar) => ({ bar, at: "0", pitch: bar < 10 ? "G4" : "D5", signs: bar === 13 ? "U" : "D" })),
  13: [{ bar: 12, at: "11/16", pitch: "G5", signs: "" }],
  // One long trill (the edition doubles it with a short one); a long trill the edition leaves out.
  14: [
    { bar: 17, at: "1/4", pitch: "C6", signs: "T" },
    { bar: 20, at: "1/4", pitch: "A2", signs: "T" },
  ],
  20: [{ bar: 10, at: "1/4", pitch: "A5", signs: "" }],
  // Two signs the print does not have; an appoggiatura it has (its pitch, D5, the likelier reading of a small head between the C5 space and the D5 line).
  23: [
    { bar: 11, at: "1/2", pitch: "B5", signs: "" },
    { bar: 19, at: "0", pitch: "C4", signs: "" },
    { bar: 23, at: "1/16", pitch: "C5", graces: ["QD5"] },
  ],
  30: [{ bar: 12, at: "1/2", pitch: "D#5", signs: "" }],
};
/**
 * D757 (the owner: "we should avoid making those boring bass lines playable, and focus on the fun ones"): the voices
 * offered where not every one is (the others the band's, as written): the Aria's slow ground and its inner voice; the
 * accompaniments of Variations 13 and 25 and the sarabande's lower voice in 26; the canons' and the Fughetta's partial
 * layers and slow basses (6, 10, 12, 15, 21, 24); the Ouverture's inner voice (16); Variation 22's minim ground and the
 * Quodlibet's (30); Variations 23, 28 and 29's few-note second layers. Measured: notes a bar, held notes, bars sounded.
 */
const GOLDBERG_PLAYABLE: Record<number, number[]> = {
  0: [0], 6: [0, 1, 2], 10: [0, 2], 12: [0, 1, 2], 13: [0], 15: [0, 1, 2], 16: [0, 2], 21: [0, 1, 2], 22: [0, 1, 2],
  23: [0, 1], 24: [0, 1, 2], 25: [0], 26: [0, 2], 28: [0, 2], 29: [1, 3], 30: [0, 1, 2],
};
// D908: the five canons folded to three whole parts (6, 12, 15, 21, 24) offer all three: their second canonic line and
// their bass whole again, neither dull (1.6-4.2 notes a second, at most 6 % repeated pitches).
/**
 * D908: the canons whose second line the print writes in either hand (the 1741 print, read for Var. 12): folded to three
 * parts. Where the left-hand layers do not part as the others' do, the canon itself decides (`GOLDBERG_CANON_BY`: the
 * second line the top's at `steps` diatonic steps, `bars` before or after it): Vars. 6 (a second below, one bar), 21 (a
 * seventh below, half a bar) and 24 (an octave below, two bars), their other left-hand notes the bass's; and, their
 * other notes as the layers part, Vars. 12 and 15 (in contrary motion, one bar).
 */
const GOLDBERG_CANON_JOIN = new Set([6, 12, 15, 21, 24]);
const GOLDBERG_CANON_BY: Record<number, { bars: number; steps: number; contrary?: true; strict?: true }> = {
  6: { bars: 1, steps: -1, strict: true },
  12: { bars: 1, steps: 61, contrary: true },
  15: { bars: 1, steps: 68, contrary: true },
  21: { bars: 0.5, steps: -6, strict: true },
  24: { bars: 2, steps: -7, strict: true },
};
const voicesNamed = (n: number) => (n === 2 ? TWO_HANDS : n === 3 ? THREE : FOUR);
const goldbergTitle = (n: number) => (n === 0 ? "Goldberg Variations, Aria" : `Goldberg Variations, Variation ${n}${GOLDBERG_KIND[n] ? `, ${GOLDBERG_KIND[n]}` : ""}`);
const GOLDBERG: Spec[] = [
  ...GOLDBERG_TABLE.map(([n, ranges, voices]): Spec => ({
    id: `bwv988-${String(n).padStart(2, "0")}`,
    collection: "goldberg",
    number: n + 1,
    title: goldbergTitle(n),
    short: n === 0 ? "ARIA" : `VARIATION ${n}`,
    bwv: "988",
    key: GOLDBERG_MINOR.has(n) ? "g" : "G",
    dir: "bach-988",
    mutopia: 0,
    xml: "48072.mxl",
    xmlDir: "pdmx",
    page: "https://musescore.com/user/9836/scores/48072",
    xmlRanges: ranges,
    xmlByIndex: true,
    xmlVoices: voices,
    keepOrnaments: true,
    voiceNames: voicesNamed(GOLDBERG_CANON_JOIN.has(n) ? 3 : voices.length),
    ...(GOLDBERG_CANON_JOIN.has(n) ? { canonJoin: GOLDBERG_CANON_BY[n] ?? (true as const) } : {}),
    entries: n === 10,
    ...(GOLDBERG_PLAYABLE[n] ? { playable: GOLDBERG_PLAYABLE[n], defaultVoice: GOLDBERG_PLAYABLE[n][0] } : {}),
    // Dnew-data-fixes-dec7-2: Variation 16's French overture is 2/2, its fugue 3/8 from bar 17, the last chord 2/2 (label only).
    ...(n === 16 ? { meters: [{ bar: 1, meter: "2/2" }, { bar: 17, meter: "3/8" }, { bar: 50, meter: "2/2" }] } : {}),
    ...(GOLDBERG_FIXES[n] ? { fixes: GOLDBERG_FIXES[n] } : {}),
    ...(GOLDBERG_ORN_FIXES[n] ? { ornFixes: GOLDBERG_ORN_FIXES[n] } : {}),
    credit: GOLDBERG_CREDIT,
  })),
  // Variation 26: transcribed from the 1741 print and the Bach-Gesellschaft (the file's is broken). Each hand as the prints write it (its running 18/16 line or the sarabande's upper voice, by turns); the sarabande's lower voice, written under it in either hand, a voice of its own (the middle).
  ((): Spec => ({
    id: "bwv988-26",
    collection: "goldberg",
    number: 27,
    title: goldbergTitle(26),
    short: "VARIATION 26",
    bwv: "988",
    key: "G",
    dir: "bach-988",
    mutopia: 0,
    lyDir: "transcription",
    page: "https://archive.org/download/bach-gesellschaft-ausgabe/BGA%20Band%2003.pdf",
    ly: "bwv988v26.ly",
    lyVoices: ["upper", "upperTwo|lowerTwo", "lower"],
    keepOrnaments: true,
    voiceNames: ["Upper", "Middle", "Lower"],
    playable: GOLDBERG_PLAYABLE[26],
    entries: false,
    credit: "TRANSCRIBED FOR THE GAME FROM THE 1741 PRINT AND THE BACH-GESELLSCHAFT EDITION · PUBLIC DOMAIN",
  }))(),
].sort((a, b) => a.number - b.number);

/**
 * D1590: the ITALIAN CONCERTO, BWV 971, all three movements: the first piece added by the /add-piece skill (.claude/skills/add-piece/SKILL.md; developer MORE tab only).
 * Mutopia 1826 (Boris Dušek and Jay Anderson, from the Bach-Gesellschaft, Band 3, 1853; CC BY-SA 3.0; data/sources/bach-971/SOURCE.md), read as printed; its
 * own MIDI (made from the same LilyPond) lines up the ticks and is no second witness. The print marks no tempo for the first movement (the word is the usual
 * title, in brackets); its repeats: none (the LilyPond has no \repeat volta). Compared with a second copy and corrected, signs included, from the Bach-Gesellschaft print (D2174).
 */
const BWV971_MOVEMENTS: readonly (readonly [name: string, meterNote: string, mid: string])[] = [["[Allegro]", "2/4", "piano.mid"], ["Andante", "3/4", "piano-1.mid"], ["Presto", "2/2", "piano-2.mid"]];
/**
 * D2174: the Italian Concerto read whole against the Bach-Gesellschaft print (Band 3, 1853, printed pp. 139-153): where the Mutopia file has another note, another length or a
 * missing one, the print's reading (data/sources/bach-971/SOURCE.md lists them). Voice 0 is the right hand, 1 the left. The signs the file lacks: `BWV971_ORN`.
 */
const BWV971_FIXES: NonNullable<Spec["fixes"]>[] = [
  [
    { voice: 0, bar: 16, at: "7/16", from: "Bb4", to: "C5" },
    { voice: 1, bar: 52, at: "0", until: "1/16", pitch: "G2", remove: true }, // one C3 with two stems
    { voice: 0, bar: 72, at: "0", from: "F4", to: "G4" },
    { voice: 1, bar: 96, at: "0", from: "E4", length: "1/16" },
    { voice: 0, bar: 178, at: "7/16", from: "Bb4", to: "C5" },
  ],
  [
    { voice: 1, bar: 6, at: "5/8", from: "C4", to: "C#4" },
    { voice: 1, bar: 9, at: "1/8", from: "E3", to: "C3" },
    { voice: 1, bar: 9, at: "1/4", from: "E3", to: "C3" },
    { voice: 0, bar: 17, at: "1/2", from: "F5", strike: true }, // the shake stands on the tied F's second half: it begins there (as D1121)
    { voice: 0, bar: 20, at: "1/16", from: "C5", to: "A4" },
    { voice: 0, bar: 26, at: "11/16", from: "D4", to: "F4" },
    { voice: 1, bar: 30, at: "5/8", from: "C4", to: "C#4" },
    { voice: 0, bar: 32, at: "1/2", from: "G5", tie: true },
    ...["17/32", "19/32", "21/32", "23/32"].map((at) => ({ voice: 0, bar: 34, at, from: "E5", to: "Eb5" })),
    ...["19/32", "23/32"].map((at) => ({ voice: 0, bar: 36, at, from: "F4", to: "F#4" })),
    ...["5/16", "7/16"].map((at) => ({ voice: 0, bar: 37, at, from: "C5", to: "C#5" })),
    { voice: 0, bar: 46, at: "5/32", from: "F4", to: "D4" },
    { voice: 0, bar: 48, at: "0", from: "C#5", to: "G#4" },
  ],
  [
    { voice: 0, bar: 22, at: "3/8", from: "F4", to: "G4" },
    ...[69, 70, 71, 72].map((bar) => ({ voice: 0, bar, at: "7/8", add: "C5", dur: "1/8", chord: true as const })),
    { voice: 0, bar: 75, at: "3/4", add: "B4", dur: "1/4", chord: true },
    { voice: 0, bar: 103, at: "3/4", from: "C5", to: "C#5" },
    { voice: 0, bar: 110, at: "0", from: "C6", to: "A5" },
    { voice: 0, bar: 137, at: "3/4", from: "A5", to: "C6" },
    { voice: 1, bar: 139, at: "1/2", from: "G3", to: "G#3" },
    { voice: 0, bar: 149, at: "3/4", add: "G#4", dur: "1/4", chord: true },
    { voice: 0, bar: 153, at: "0", add: "F4", dur: "1/8", chord: true },
    { voice: 0, bar: 191, at: "0", until: "1/8", pitch: "F5", remove: true },
  ],
];
const BWV971_ORN: NonNullable<Spec["ornFixes"]>[] = [
  // The print's long shake opening with a hook from below (Doppelt-Cadence); the file has a plain trill. The one in II, bar 17, is hooked from above.
  [112, 116, 135, 137].map((bar) => ({ bar, at: "0", pitch: bar === 112 ? "D5" : bar === 116 ? "C5" : "Bb4", signs: "D" })),
  [
    { bar: 17, at: "1/2", pitch: "F5", signs: "U" },
    { bar: 17, at: "1/2", pitch: "Bb3", signs: "W" },
  ],
  [
    { bar: 105, at: "3/4", pitch: "F#4", signs: "M" },
    { bar: 117, at: "3/4", pitch: "F#4", signs: "M" },
  ],
];
const ITALIAN_CONCERTO: Spec[] = BWV971_MOVEMENTS.map(([name, , mid], i): Spec => ({
  id: `bwv971-${i + 1}`,
  collection: "keyboard",
  number: 100 + i,
  title: `Italian Concerto in F major, BWV 971: ${["I", "II", "III"][i]}. ${name}`,
  short: `ITALIAN CONCERTO ${["I", "II", "III"][i]}`,
  bwv: `971/${i + 1}`,
  key: i === 1 ? "d" : "F", // the Andante is in D minor (data/sources/bach-971/SOURCE.md)
  dir: "bach-971",
  mutopia: 1826,
  lyDir: "mutopia/1826",
  ly: "piano-lys/piano.ly",
  score: i,
  mid,
  lyVoices: ["upper", "lower"],
  voiceNames: TWO_HANDS,
  entries: false,
  keepOrnaments: true,
  bandOrnaments: true,
  fixes: BWV971_FIXES[i],
  ornFixes: BWV971_ORN[i],
  credit: "MUTOPIA PROJECT · TYPESET BY BORIS DUŠEK AND JAY ANDERSON FROM THE BACH-GESELLSCHAFT EDITION (1853), CORRECTED FROM THE BACH-GESELLSCHAFT PRINT · CC BY-SA 3.0",
}));

/**
 * D1680: BATCH 2 of the all-Bach plan (docs/reports/ALL-BACH-PLAN.md), the rest of the keyboard works, by the /add-piece skill (developer MORE tab only; PROVISIONAL UNTIL THE ORNAMENT CHECK AND A SECOND WITNESS).
 * TOCCATA IN F-SHARP MINOR, BWV 910: Mutopia 1814 (Imre Polik, from the Bach-Gesellschaft 1853; public domain; data/sources/bach-910/SOURCE.md). One score, five sections
 * (the two staves carry the voices as drawn); the metre changes (4/4, 3/2, 4/4, 6/8) are kept as `meters`. The LilyPond has no \repeat volta.
 */
const BATCH2: Spec[] = [
  {
    id: "bwv910",
    collection: "keyboard",
    number: 200,
    title: "Toccata in F-sharp minor, BWV 910",
    short: "TOCCATA F♯ MINOR",
    bwv: "910",
    key: "f#",
    dir: "bach-910",
    mutopia: 1814,
    lyDir: "mutopia/1814",
    ly: "bwv910.ly",
    score: 0,
    mid: "bwv910.mid",
    lyVoices: ["upper:1", "upper:2|upper|upper:3", "lower|lower:1|lower:2|lower:3"],
    voiceNames: ["Upper", "Middle", "Lower"],
    meters: [
      { bar: 1, meter: "4/4" },
      { bar: 19, meter: "3/2" },
      { bar: 48, meter: "4/4" },
      { bar: 135, meter: "6/8" },
    ],
    entries: false,
    keepOrnaments: true,
    skipKeepsDur: true,
    credit: "MUTOPIA PROJECT · TYPESET BY IMRE POLIK FROM THE BACH-GESELLSCHAFT EDITION (1853) · PUBLIC DOMAIN · PROVISIONAL UNTIL ORNAMENT CHECK",
  },
];

/**
 * D1681: the other Mutopia keyboard works of batch 2, each as the file types it (every note; the extra streams to band voices, D363), developer MORE tab only, PROVISIONAL
 * UNTIL THE ORNAMENT CHECK (the credit says so). The little preludes (BWV 924, 926, 928, 933-943) go in LITTLE PRELUDES (the section of BWV 930); the Preludio con Fuga
 * BWV 895, the Fantasia and Fugue BWV 944 and the Fugue BWV 952 in their own sections. Each \repeat volta is played once as printed and kept as `repeats` (the REPEAT button).
 * Their SOURCE.md files list the licences (the Hajo Dezelski and JD Erickson files are CC BY-SA 3.0, share-alike) and what the independent MusicXML says.
 */
const PD_MUT = (who: string, from: string) => `MUTOPIA PROJECT · TYPESET BY ${who} FROM ${from} · PUBLIC DOMAIN · PROVISIONAL UNTIL ORNAMENT CHECK`;
const SA_MUT = (who: string, from: string) => `MUTOPIA PROJECT · TYPESET BY ${who} FROM ${from} · CC BY-SA 3.0 · PROVISIONAL UNTIL ORNAMENT CHECK`;
const mutOne = (o: {
  cutSilence?: [number, number];
  id: string; collection: Spec["collection"]; number: number; title: string; short: string; bwv: string; key: string; dir: string; mutopia: number; ly: string; mid?: string;
  voices: string[]; names?: string[]; score?: number; credit: string; repeats?: Spec["repeats"]; lyDir?: string; skipKeepsDur?: true;
}): Spec => ({
  id: o.id, collection: o.collection, number: o.number, title: o.title, short: o.short, bwv: o.bwv, key: o.key, dir: o.dir, mutopia: o.mutopia,
  lyDir: o.lyDir ?? `mutopia/${o.mutopia}`, ly: o.ly, score: o.score ?? 0, ...(o.mid ? { mid: o.mid } : {}), lyVoices: o.voices, voiceNames: o.names ?? TWO_HANDS,
  entries: false, keepOrnaments: true, ...(o.skipKeepsDur ? { skipKeepsDur: true } : {}), ...(o.repeats ? { repeats: o.repeats } : {}), ...(o.cutSilence ? { cutSilence: o.cutSilence } : {}), credit: o.credit,
});
const HAJO = (n: string) => SA_MUT("HAJO DEZELSKI", `THE BACH-GESELLSCHAFT EDITION (BAND 36, ${n}; NAUMANN 1890)`);
const halves = (a: number, b: number): Spec["repeats"] => [{ fromBar: 1, toBar: a }, { fromBar: a + 1, toBar: b }];
const BATCH2_MUTOPIA: Spec[] = [
  mutOne({ id: "bwv924", collection: "little", number: 2, title: "Prelude in C major, BWV 924", short: "PRELUDE C MAJOR (924)", bwv: "924", key: "C", dir: "bach-924", mutopia: 978, ly: "bwv924_prelude_c_major_mutopia.ly", mid: "bwv924_prelude_c_major_mutopia.mid", voices: ["upper:1|upper:2", "lower"], credit: SA_MUT("JD ERICKSON", "THE BACH-GESELLSCHAFT EDITION (1853)") }),
  mutOne({ id: "bwv926", collection: "little", number: 3, title: "Prelude in D minor, BWV 926", short: "PRELUDE D MINOR (926)", bwv: "926", key: "d", dir: "bach-926", mutopia: 69, ly: "bach-praeludium-02.ly", mid: "bach-praeludium-02.mid", voices: ["upper|ii", "lower"], credit: PD_MUT("ALLEN GARVIN", "THE BACH-GESELLSCHAFT EDITION") }),
  mutOne({ id: "bwv928", collection: "little", number: 4, title: "Prelude in F major, BWV 928", short: "PRELUDE F MAJOR (928)", bwv: "928", key: "F", dir: "bach-928", mutopia: 63, ly: "bach-praeludium-10.ly", mid: "bach-praeludium-10.mid", voices: ["upper|upper:1|upper:2", "lower|lower:1|lower:2"], credit: PD_MUT("ALLEN GARVIN", "THE BACH-GESELLSCHAFT EDITION") }),
  mutOne({ id: "bwv933", collection: "little", number: 5, title: "Prelude in C major, BWV 933", short: "PRELUDE C MAJOR (933)", bwv: "933", key: "C", dir: "bach-933", mutopia: 1537, ly: "bwv933.ly", mid: "bwv933.mid", voices: ["upper:1|upper:2", "lower"], repeats: halves(8, 16), credit: HAJO("NO. 1") }),
  mutOne({ id: "bwv934", collection: "little", number: 6, title: "Prelude in C minor, BWV 934", short: "PRELUDE C MINOR (934)", bwv: "934", key: "c", dir: "bach-934", mutopia: 1572, ly: "bwv-934.ly", mid: "bwv-934.mid", voices: ["upper:1|upper:2", "lower"], repeats: halves(20, 40), credit: HAJO("NO. 2") }),
  mutOne({ id: "bwv935", collection: "little", number: 7, title: "Prelude in D minor, BWV 935", short: "PRELUDE D MINOR (935)", bwv: "935", key: "d", dir: "bach-935", mutopia: 1573, ly: "bwv-935.ly", mid: "bwv-935.mid", voices: ["upper", "lower|lower:1|lower:2"], repeats: halves(24, 48), credit: HAJO("NO. 3") }),
  mutOne({ id: "bwv936", collection: "little", number: 8, title: "Prelude in D major, BWV 936", short: "PRELUDE D MAJOR (936)", bwv: "936", key: "D", dir: "bach-936", mutopia: 1576, ly: "bwv-936.ly", mid: "bwv-936.mid", voices: ["upper:1|upper:2", "lower"], repeats: halves(20, 48), credit: HAJO("NO. 4") }),
  mutOne({ id: "bwv937", collection: "little", number: 9, title: "Prelude in E major, BWV 937", short: "PRELUDE E MAJOR (937)", bwv: "937", key: "E", dir: "bach-937", mutopia: 1591, ly: "bwv-937.ly", mid: "bwv-937.mid", voices: ["upper:1|upper:2", "lower"], repeats: halves(10, 20), credit: HAJO("NO. 5") }),
  mutOne({ id: "bwv938", collection: "little", number: 10, title: "Prelude in E minor, BWV 938", short: "PRELUDE E MINOR (938)", bwv: "938", key: "e", dir: "bach-938", mutopia: 1592, ly: "bwv-938.ly", mid: "bwv-938.mid", voices: ["upper", "lower"], repeats: halves(20, 48), credit: HAJO("NO. 6") }),
  mutOne({ id: "bwv939", collection: "little", number: 11, title: "Prelude in C major, BWV 939", short: "PRELUDE C MAJOR (939)", bwv: "939", key: "C", dir: "bach-939", mutopia: 1593, ly: "bwv-939.ly", mid: "bwv-939.mid", voices: ["upper:1|upper:2", "lower"], credit: HAJO("NO. 1") }),
  mutOne({ id: "bwv940", collection: "little", number: 12, title: "Prelude in D minor, BWV 940", short: "PRELUDE D MINOR (940)", bwv: "940", key: "d", dir: "bach-940", mutopia: 1594, ly: "bwv-940.ly", mid: "bwv-940.mid", voices: ["upper:1|upper:2|upper:3", "lower:1|lower:2"], credit: HAJO("NO. 2") }),
  mutOne({ id: "bwv941", collection: "little", number: 13, title: "Prelude in E minor, BWV 941", short: "PRELUDE E MINOR (941)", bwv: "941", key: "e", dir: "bach-941", mutopia: 1595, ly: "bwv-941.ly", mid: "bwv-941.mid", voices: ["upper:1|upper:2", "lower:1|lower:2"], credit: HAJO("NO. 3") }),
  mutOne({ id: "bwv942", collection: "little", number: 14, title: "Prelude in A minor, BWV 942", short: "PRELUDE A MINOR (942)", bwv: "942", key: "a", dir: "bach-942", mutopia: 1599, ly: "bwv-942.ly", mid: "bwv-942.mid", voices: ["upper", "lower"], credit: HAJO("NO. 4") }),
  mutOne({ id: "bwv943", collection: "little", number: 15, title: "Prelude in C major, BWV 943", short: "PRELUDE C MAJOR (943)", bwv: "943", key: "C", dir: "bach-943", mutopia: 1533, ly: "bwv-943.ly", mid: "bwv-943.mid", voices: ["upper:1|upper:2", "lower"], credit: HAJO("C-DUR") }),
  mutOne({ id: "bwv952", collection: "keyboard", number: 205, title: "Fugue in C major, BWV 952", short: "FUGUE C MAJOR (952)", bwv: "952", key: "C", dir: "bach-952", mutopia: 254, ly: "fugue-c-major.ly", mid: "fugue-c-major.mid", voices: ["upper", "lower"], credit: PD_MUT("JACOB LEE", "AN UNNAMED EDITION") }),
  // Preludio con Fuga BWV 895 (Mutopia 492, Naumann 1890, public domain): the one LilyPond has two scores, 0 the prelude and 1 the fugue.
  ...[0, 1].map((i) => mutOne({
    id: `bwv895-${i + 1}`, collection: "keyboard", number: 201 + i, title: `${["Prelude", "Fugue"][i]} in A minor, BWV 895`, short: `${["PRELUDE", "FUGUE"][i]} A MINOR (895)`, bwv: `895/${i + 1}`, key: "a",
    dir: "bach-895", mutopia: 492, lyDir: "mutopia/492/bwv895-lys/", ly: "bwv895.ly", score: i,
    voices: i === 0 ? ["upper:1", "upper:2", "lower:1", "lower:2"] : ["upper:1", "upper:2", "lower:1", "lower:2|lower:3"],
    names: ["Voice 1", "Voice 2", "Voice 3", "Voice 4"], credit: PD_MUT("ANDREAS SCHERER", "ERNST NAUMANN'S EDITION (BREITKOPF UND HÄRTEL, 1890)"),
  })),
  // Fantasia and Fugue in A minor BWV 944 (Mutopia 1601 and 1606, Hajo Dezelski, CC BY-SA 3.0).
  ...[0, 1].map((i) => mutOne({
    id: `bwv944-${i + 1}`, collection: "keyboard", number: 203 + i, title: `${["Fantasia", "Fugue"][i]} in A minor, BWV 944`, short: `${["FANTASIA", "FUGUE"][i]} A MINOR (944)`, bwv: `944/${i + 1}`, key: "a",
    dir: "bach-944", mutopia: [1601, 1606][i], ly: `bwv-944-${i + 1}.ly`, mid: `bwv-944-${i + 1}.mid`, voices: ["upper:1", "upper:2", "lower:1", "lower:2"],
    names: ["Voice 1", "Voice 2", "Voice 3", "Voice 4"], credit: SA_MUT("HAJO DEZELSKI", "THE BACH-GESELLSCHAFT EDITION (1853)"),
  })),
];


/**
 * D1865: the solo-violin Partita No. 1 in B minor, BWV 1002 (batch 4b), all eight movements (four dances, each followed by its Double), from the
 * Mutopia Project's LilyPond (Erik Sandberg, from the autograph, public domain; data/sources/bach-1002/SOURCE.md). The double stops are the
 * LilyPond's own chords (the band's divisi, D363); nothing is added.
 */
const BWV1002_MOVEMENTS: [string, string][] = [
  ["Allemanda", "violin.mid"], ["Double", "violin-1.mid"], ["Corrente", "violin-2.mid"], ["Double (Presto)", "violin-3.mid"],
  ["Sarabande", "violin-4.mid"], ["Double", "violin-5.mid"], ["Tempo di Borea", "violin-6.mid"], ["Double", "violin-7.mid"],
];
// Repeats read from the .ly skeletons (D1865): a = first section's last bar (the first ending where there are two), b = last bar, c = the second section's first bar, P = the pickup in ticks (tpq 1920).
const BWV1002_REPEATS: Spec["repeats"][] = [
  [{ fromBar: 0, toBar: 12, upbeat: 480 }, { fromBar: 14, toBar: 25, upbeat: 480, fromUpbeat: true }],
  [{ fromBar: 0, toBar: 12, upbeat: 480 }, { fromBar: 13, toBar: 24, upbeat: 480, fromUpbeat: true }],
  [{ fromBar: 0, toBar: 32, upbeat: 960 }, { fromBar: 33, toBar: 80, upbeat: 960, fromUpbeat: true }],
  [{ fromBar: 0, toBar: 32, upbeat: 480 }, { fromBar: 33, toBar: 80, upbeat: 480, fromUpbeat: true }],
  [{ fromBar: 1, toBar: 8 }, { fromBar: 10, toBar: 33 }],
  [{ fromBar: 1, toBar: 8 }, { fromBar: 10, toBar: 33 }],
  [{ fromBar: 0, toBar: 20, upbeat: 1920 }, { fromBar: 21, toBar: 68, upbeat: 1920, fromUpbeat: true }],
  [{ fromBar: 0, toBar: 20, upbeat: 2880 }, { fromBar: 21, toBar: 68, upbeat: 2880, fromUpbeat: true }],
];
const BWV1002: Spec[] = BWV1002_MOVEMENTS.map(([name, mid], i): Spec => ({
  repeats: BWV1002_REPEATS[i],
  id: `bwv1002-${i + 1}`, collection: "keyboard", number: 1100 + i, title: `Partita No. 1 in B minor for solo violin, BWV 1002: ${name}`,
  short: `PARTITA 1002 ${["ALLEMANDA", "DOUBLE", "CORRENTE", "DOUBLE", "SARABANDE", "DOUBLE", "BOREA", "DOUBLE"][i]}`, bwv: `1002/${i + 1}`, key: "b", dir: "bach-1002", mutopia: 180,
  lyDir: "mutopia/180/partita-1-lys", ly: `${i + 1}-violin.ly`, score: 0, mid, lyVoices: ["A|B"], voiceNames: ["Violin"], entries: false, keepOrnaments: true,
  credit: PD_MUT("ERIK SANDBERG", "THE AUTOGRAPH"),
}));

/**
 * D1866: SONATA NO. 1 IN G MINOR FOR SOLO VIOLIN, BWV 1001, four movements (MORE only), from Mutopia's CC BY-SA LilyPond typeset by Hajo Dezelski from the
 * Bach-Gesellschaft edition (1879, Band 27.1). One staff each; the fugue's chords are the band's divisi (D363). Only the Presto has repeats (bars 1-54, 55-136).
 */
const BWV1001_MOVEMENTS: [string, number, string, string, string, Spec["repeats"]?][] = [
  ["Adagio", 1429, "bwv-1001_1", "ADAGIO", "g"], ["Fuga", 1438, "bwv-1001_2", "FUGA", "g"], ["Siciliana", 1448, "bwv-1001_3", "SICILIANA", "g"],
  ["Presto", 1439, "bwv-1001_4", "PRESTO", "g", [{ fromBar: 1, toBar: 54 }, { fromBar: 55, toBar: 136 }]],
];
const BWV1001: Spec[] = BWV1001_MOVEMENTS.map(([name, mid, file, sh, key, repeats], i) => mutOne({
  id: `bwv1001-${i + 1}`, collection: "keyboard", number: 1110 + i, title: `Sonata No. 1 in G minor for solo violin, BWV 1001: ${name}`, short: `SONATA 1001 ${sh}`,
  bwv: `1001/${i + 1}`, key, dir: "bach-1001", mutopia: mid, lyDir: `mutopia/${mid}`, ly: `${file}.ly`, mid: `${file}.mid`, voices: ["staff1"], names: ["Violin"],
  credit: SA_MUT("HAJO DEZELSKI", "THE BACH-GESELLSCHAFT EDITION (1879)"), ...(repeats ? { repeats } : {}),
}));

const BWV1003_ANDANTE_REPEATS: Spec["repeats"] = [{ fromBar: 1, toBar: 11 }, { fromBar: 14, toBar: 28 }];
const BWV1003_ALLEGRO_REPEATS: Spec["repeats"] = [{ fromBar: 1, toBar: 24 }, { fromBar: 25, toBar: 58 }];
/**
 * D1867: SONATA NO. 2 IN A MINOR FOR SOLO VIOLIN, BWV 1003, four movements (MORE only), from Mutopia's CC BY-SA LilyPond typeset by Hajo Dezelski from the
 * Bach-Gesellschaft edition (1879, Band 27.1). One staff each; the chords and the fugue's other voices are the band's divisi (D363). The Andante and the
 * Allegro have repeats (the Andante's first endings are inside the replayed span).
 */
const BWV1003_MOVEMENTS: [string, number, string, string, string, Spec["repeats"]?][] = [
  ["Grave", 1449, "bwv-1003_1", "GRAVE", "a"], ["Fuga", 1455, "bwv-1003_2", "FUGA", "a"], ["Andante", 1456, "bwv-1003_3", "ANDANTE", "C", BWV1003_ANDANTE_REPEATS],
  ["Allegro", 1457, "bwv-1003_4", "ALLEGRO", "a", BWV1003_ALLEGRO_REPEATS],
];
const BWV1003: Spec[] = BWV1003_MOVEMENTS.map(([name, mid, file, sh, key, repeats], i) => mutOne({
  id: `bwv1003-${i + 1}`, collection: "keyboard", number: 1120 + i, title: `Sonata No. 2 in A minor for solo violin, BWV 1003: ${name}`, short: `SONATA 1003 ${sh}`,
  bwv: `1003/${i + 1}`, key, dir: "bach-1003", mutopia: mid, lyDir: `mutopia/${mid}`, ly: `${file}${mid === 1456 ? "-seq" : ""}.ly`, mid: `${file}.mid`, voices: ["staff1"], names: ["Violin"],
  credit: SA_MUT("HAJO DEZELSKI", "THE BACH-GESELLSCHAFT EDITION (1879)"), ...(repeats ? { repeats } : {}),
}));

/**
 * D1868: PARTITA NO. 2 IN D MINOR FOR SOLO VIOLIN, BWV 1004, five movements (MORE only; the Ciaccona is the fifth), from Mutopia's CC BY-SA LilyPond
 * typeset by Hajo Dezelski from the Bach-Gesellschaft edition (1879, Band 27.1). One staff each; the chords are the band's divisi (D363). The Allemanda,
 * Corrente, Sarabanda and Giga repeat each half; the Sarabanda's second half has two endings (its `-seq` copy plays both in sequence, as for BWV 1003).
 */
const BWV1004_MOVEMENTS: [string, number, string, string][] = [
  ["Allemanda", 1423, "bwv-1004_1", "ALLEMANDA"], ["Corrente", 1424, "bwv-1004_2", "CORRENTE"], ["Sarabanda", 1427, "bwv-1004_3_sarabanda", "SARABANDA"],
  ["Giga", 1428, "bwv-1004_4_giga", "GIGA"], ["Ciaccona", 1426, "bwv-1004_5", "CIACCONA"],
];
// Allemanda, Corrente, Giga: each half repeated, the second half's pickup sits in the first half's last bar (as in BWV1002). Sarabanda: only the written repeat sign after bar 8 is applied (its second part is a nested volta with alternatives in the .ly that I could not reconcile with the print, so it plays once; see SOURCE.md). Ciaccona: none.
const BWV1004_REPEATS: Spec["repeats"][] = [
  [{ fromBar: 0, toBar: 16, upbeat: 480 }, { fromBar: 17, toBar: 32, upbeat: 480, fromUpbeat: true }],
  [{ fromBar: 0, toBar: 24, upbeat: 480 }, { fromBar: 25, toBar: 54, upbeat: 480, fromUpbeat: true }],
  [{ fromBar: 1, toBar: 8 }],
  [{ fromBar: 0, toBar: 20, upbeat: 960 }, { fromBar: 21, toBar: 40, upbeat: 960, fromUpbeat: true }],
  [],
];
const BWV1004_CUT: Spec["cutSilence"][] = [[64, 64.25], [72, 72.25]];
const BWV1004: Spec[] = BWV1004_MOVEMENTS.map(([name, mid, file, sh], i) => mutOne({
  id: `bwv1004-${i + 1}`, collection: "keyboard", number: 1130 + i, title: `Partita No. 2 in D minor for solo violin, BWV 1004: ${name}`, short: `PARTITA 1004 ${sh}`,
  bwv: `1004/${i + 1}`, key: "d", dir: "bach-1004", mutopia: mid, lyDir: `mutopia/${mid}`, ly: `${file}${mid === 1427 ? "-seq" : ""}.ly`, mid: `${file}.mid`, voices: [mid === 1427 ? ":1|:2|" : mid === 1428 ? "|" : "staff1"], names: ["Violin"],
  credit: SA_MUT("HAJO DEZELSKI", "THE BACH-GESELLSCHAFT EDITION (1879)"), ...(BWV1004_CUT[i] ? { cutSilence: BWV1004_CUT[i] } : {}), ...(BWV1004_REPEATS[i]?.length ? { repeats: BWV1004_REPEATS[i] } : {}),
}));
/**
 * D1869: SONATA NO. 3 IN C MAJOR FOR SOLO VIOLIN, BWV 1005, four movements (MORE only), from Mutopia's CC BY-SA LilyPond (Hajo Dezelski, Bach-Gesellschaft edition); the Allegro assai repeats each half.
 */
const BWV1005_MOVEMENTS: [string, number, string, string][] = [
  ["Adagio", 1458, "bwv-1005_1", "ADAGIO"], ["Fuga", 1466, "bwv-1005_2", "FUGA"], ["Largo", 1467, "bwv-1005_3", "LARGO"], ["Allegro assai", 1468, "bwv-1005_4", "ALLEGRO ASSAI"],
];
const BWV1005: Spec[] = BWV1005_MOVEMENTS.map(([name, mid, file, sh], i) => mutOne({
  id: `bwv1005-${i + 1}`, collection: "keyboard", number: 1140 + i, title: `Sonata No. 3 in C major for solo violin, BWV 1005: ${name}`, short: `SONATA 1005 ${sh}`,
  bwv: `1005/${i + 1}`, key: "C", dir: "bach-1005", mutopia: mid, lyDir: `mutopia/${mid}`, ly: `${file}.ly`, mid: `${file}.mid`, voices: ["staff1"], names: ["Violin"],
  credit: SA_MUT("HAJO DEZELSKI", "THE BACH-GESELLSCHAFT EDITION (1879)"),
  ...(mid === 1468 ? { repeats: [{ fromBar: 1, toBar: 42 }, { fromBar: 43, toBar: 102 }] } : {}),
}));

/**
 * D1870: PARTITA NO. 3 IN E MAJOR FOR SOLO VIOLIN, BWV 1006, seven movements (MORE only), from Mutopia's CC BY-SA LilyPond (Hajo Dezelski,
 * Bach-Gesellschaft edition). Two or three LilyPond voices per staff fold into one staff; the chords and second voices are the band's divisi (D363).
 * Every repeat sign in the print is applied (Loure, Menuets, Bourree and Gigue by halves, the Gavotte's opening strain); the Menuet I da capo is not written out.
 */
const BWV1006_MOVEMENTS: [string, number, string, string, string, Spec["repeats"]?, Spec["cutSilence"]?][] = [
  ["Preludio", 1469, "bwv-1006_1", "PRELUDIO", "staff1:1|staff1:2"],
  ["Loure", 1470, "bwv-1006_2", "LOURE", "staff1:1|staff1:2", [{ fromBar: 0, toBar: 11, upbeat: 2880 }, { fromBar: 12, toBar: 24, upbeat: 2880, fromUpbeat: true }], [66, 67.5]],
  ["Gavotte en Rondeau", 1471, "bwv-1006_3", "GAVOTTE EN RONDEAU", "staff1:1|staff1:2", [{ fromBar: 0, toBar: 8, upbeat: 3840 }], [32, 36]],
  ["Menuet I", 1472, "bwv-1006_4", "MENUET I", "staff1:1|staff1:2|staff1:3", [{ fromBar: 1, toBar: 8 }, { fromBar: 9, toBar: 34 }]],
  ["Menuet II", 1473, "bwv-1006_5", "MENUET II", "staff1:1|staff1:2", [{ fromBar: 1, toBar: 16 }, { fromBar: 17, toBar: 32 }]],
  ["Bourr\u00e9e", 1474, "bwv-1006_6", "BOURR\u00c9E", "staff1", [{ fromBar: 0, toBar: 16, upbeat: 1920 }, { fromBar: 17, toBar: 36, upbeat: 1920, fromUpbeat: true }], [64, 65]],
  ["Gigue", 1475, "bwv-1006_7", "GIGUE", "staff1", [{ fromBar: 0, toBar: 16, upbeat: 960 }, { fromBar: 17, toBar: 32, upbeat: 960, fromUpbeat: true }], [48, 48.5]],
];
const BWV1006: Spec[] = BWV1006_MOVEMENTS.map(([name, mid, file, sh, vid, repeats, cutSilence], i) => mutOne({
  ...(cutSilence ? { cutSilence } : {}),
  id: `bwv1006-${i + 1}`, collection: "keyboard", number: 1150 + i, title: `Partita No. 3 in E major for solo violin, BWV 1006: ${name}`, short: `PARTITA 1006 ${sh}`,
  bwv: `1006/${i + 1}`, key: "E", dir: "bach-1006", mutopia: mid, lyDir: `mutopia/${mid}`, ly: `${file}.ly`, mid: `${file}.mid`, voices: [vid], names: ["Violin"],
  credit: SA_MUT("HAJO DEZELSKI", "THE BACH-GESELLSCHAFT EDITION (1879)"), ...(repeats ? { repeats } : {}),
}));


/**
 * D1871: SUITE NO. 1 IN G MAJOR FOR CELLO, BWV 1007, seven movements (MORE only), from Mutopia's public-domain LilyPond (one file, seven scores).
 * The cello plays on its own: chords and the two-voice bars come in as the band's divisi (D363). Every repeat sign in the print is applied; the
 * Menuet I da capo after Menuet II is not written out.
 */
const BWV1007_MOVEMENTS: [string, string, Spec["repeats"]?][] = [
  ["Pr\u00e9lude", "PR\u00c9LUDE"],
  ["Allemande", "ALLEMANDE", [{ fromBar: 0, toBar: 16, upbeat: 480 }, { fromBar: 17, toBar: 32, upbeat: 480, fromUpbeat: true }]],
  ["Courante", "COURANTE", [{ fromBar: 0, toBar: 18, upbeat: 960 }, { fromBar: 19, toBar: 42, upbeat: 960, fromUpbeat: true }]],
  ["Sarabande", "SARABANDE", [{ fromBar: 1, toBar: 8 }, { fromBar: 9, toBar: 16 }]],
  ["Menuet I", "MENUET I", [{ fromBar: 1, toBar: 8 }, { fromBar: 9, toBar: 24 }]],
  ["Menuet II", "MENUET II", [{ fromBar: 1, toBar: 8 }, { fromBar: 9, toBar: 24 }]],
  ["Gigue", "GIGUE", [{ fromBar: 0, toBar: 12, upbeat: 960 }, { fromBar: 13, toBar: 34, upbeat: 960, fromUpbeat: true }]],
];
const BWV1007: Spec[] = BWV1007_MOVEMENTS.map(([name, sh, repeats], i) => mutOne({
  id: `bwv1007-${i + 1}`, collection: "keyboard", number: 1160 + i, title: `Suite No. 1 in G major for cello, BWV 1007: ${name}`, short: `SUITE 1007 ${sh}`,
  bwv: `1007/${i + 1}`, key: "G", dir: "bach-1007", mutopia: 517, lyDir: "mutopia/517", ly: "bwv1007-once/bwv1007.ly", score: i, voices: ["staff1"], names: ["Cello"],
  credit: PD_MUT("ANDREAS SCHERER", "THE SCHIRMER EDITION (1916)"), ...(repeats ? { repeats } : {}),
}));


/**
 * D1872: SUITE NO. 2 IN D MINOR FOR CELLO, BWV 1008, seven movements (MORE only), from Mutopia's CC BY-SA LilyPond (Hajo Dezelski, Bach-Gesellschaft
 * edition, one file, seven scores). Chords and two-voice bars are the band's divisi (D363). Every repeat sign in the print is applied; the Menuet I
 * da capo after Menuet II is not written out.
 */
const BWV1008_MOVEMENTS: [string, string, Spec["repeats"]?][] = [
  ["Pr\u00e9lude", "PR\u00c9LUDE"],
  ["Allemande", "ALLEMANDE", [{ fromBar: 0, toBar: 12, upbeat: 480 }, { fromBar: 13, toBar: 24, upbeat: 480, fromUpbeat: true }]],
  ["Courante", "COURANTE", [{ fromBar: 0, toBar: 16, upbeat: 480 }, { fromBar: 17, toBar: 32, upbeat: 480, fromUpbeat: true }]],
  ["Sarabande", "SARABANDE", [{ fromBar: 1, toBar: 12 }, { fromBar: 13, toBar: 28 }]],
  ["Menuet I", "MENUET I", [{ fromBar: 1, toBar: 8 }, { fromBar: 9, toBar: 24 }]],
  ["Menuet II", "MENUET II", [{ fromBar: 1, toBar: 8 }, { fromBar: 9, toBar: 24 }]],
  ["Gigue", "GIGUE", [{ fromBar: 0, toBar: 32, upbeat: 960 }, { fromBar: 33, toBar: 76, upbeat: 960, fromUpbeat: true }]],
];
const BWV1008: Spec[] = BWV1008_MOVEMENTS.map(([name, sh, repeats], i) => mutOne({
  id: `bwv1008-${i + 1}`, collection: "keyboard", number: 1167 + i, title: `Suite No. 2 in D minor for cello, BWV 1008: ${name}`, short: `SUITE 1008 ${sh}`,
  bwv: `1008/${i + 1}`, key: i === 5 ? "D" : "d", dir: "bach-1008", mutopia: 1487, lyDir: "mutopia/1487", ly: "bwv1008-once/bwv1008.ly", score: i, voices: ["staff1"], names: ["Cello"],
  credit: SA_MUT("HAJO DEZELSKI", "THE BACH-GESELLSCHAFT EDITION (1879)"), ...(repeats ? { repeats } : {}),
}));


/**
 * D1873: SUITE NO. 3 IN C MAJOR FOR CELLO, BWV 1009, six movements (MORE only), from Mutopia's public-domain LilyPond (one file, six scores; the
 * Bourr\u00e9es I and II share one score, played as one movement). Chords and two-voice bars are the band's divisi (D363). Every repeat sign in the
 * print is applied; the Bourr\u00e9e I da capo after Bourr\u00e9e II is not written out.
 */
const BWV1009_MOVEMENTS: [string, string, Spec["repeats"]?][] = [
  ["Pr\u00e9lude", "PR\u00c9LUDE"],
  ["Allemande", "ALLEMANDE", [{ fromBar: 0, toBar: 12, upbeat: 1440 }, { fromBar: 13, toBar: 24, upbeat: 1440, fromUpbeat: true }]],
  ["Courante", "COURANTE", [{ fromBar: 0, toBar: 40, upbeat: 960 }, { fromBar: 41, toBar: 84, upbeat: 960, fromUpbeat: true }]],
  ["Sarabande", "SARABANDE", [{ fromBar: 1, toBar: 8 }, { fromBar: 9, toBar: 24 }]],
  ["Bourr\u00e9e I and II", "BOURR\u00c9E I-II", [
    { fromBar: 0, toBar: 8, upbeat: 1920 }, { fromBar: 9, toBar: 28, upbeat: 1920, fromUpbeat: true },
    { fromBar: 29, toBar: 36, upbeat: 1920, fromUpbeat: true }, { fromBar: 37, toBar: 52, upbeat: 1920, fromUpbeat: true },
  ]],
  ["Gigue", "GIGUE", [{ fromBar: 0, toBar: 48, upbeat: 960 }, { fromBar: 49, toBar: 108, upbeat: 960, fromUpbeat: true }]],
];
const BWV1009: Spec[] = BWV1009_MOVEMENTS.map(([name, sh, repeats], i) => mutOne({
  id: `bwv1009-${i + 1}`, collection: "keyboard", number: 1174 + i, title: `Suite No. 3 in C major for cello, BWV 1009: ${name}`, short: `SUITE 1009 ${sh}`,
  bwv: `1009/${i + 1}`, key: "C", dir: "bach-1009", mutopia: 890, lyDir: "mutopia/890", ly: "bwv1009-once/cellosuite3.ly", score: i, voices: ["staff1"], names: ["Cello"],
  credit: PD_MUT("STELIOS SAMELIS", "THE BACH-GESELLSCHAFT EDITION"), ...(repeats ? { repeats } : {}),
}));


const BWV1010_MOVEMENTS: [string, string, Spec["repeats"]?][] = [
  ["Pr\u00e4ludium", "PR\u00c4LUDIUM"],
  ["Allemande", "ALLEMANDE", [{ fromBar: 0, toBar: 16, upbeat: 960 }, { fromBar: 17, toBar: 40, upbeat: 960, fromUpbeat: true }]],
  ["Courante", "COURANTE", [{ fromBar: 0, toBar: 26, upbeat: 960 }, { fromBar: 27, toBar: 64, upbeat: 960, fromUpbeat: true }]],
  ["Sarabande", "SARABANDE", [{ fromBar: 1, toBar: 12 }, { fromBar: 13, toBar: 32 }]],
  ["Bourr\u00e9e I", "BOURR\u00c9E I", [{ fromBar: 0, toBar: 12, upbeat: 1920 }, { fromBar: 13, toBar: 48, upbeat: 1920, fromUpbeat: true }]],
  ["Bourr\u00e9e II", "BOURR\u00c9E II", [{ fromBar: 0, toBar: 4, upbeat: 1920 }, { fromBar: 5, toBar: 12, upbeat: 1920, fromUpbeat: true }]],
  ["Gigue", "GIGUE", [{ fromBar: 0, toBar: 10, upbeat: 960 }, { fromBar: 11, toBar: 42, upbeat: 960, fromUpbeat: true }]],
];
const BWV1010: Spec[] = BWV1010_MOVEMENTS.map(([name, sh, repeats], i) => mutOne({
  id: `bwv1010-${i + 1}`, collection: "keyboard", number: 1180 + i, title: `Suite No. 4 in E-flat major for cello, BWV 1010: ${name}`, short: `SUITE 1010 ${sh}`,
  bwv: `1010/${i + 1}`, key: "Eb", dir: "bach-1010", mutopia: 518, lyDir: "mutopia/518", ly: "bwv1010-once/bwv1010.ly", score: i, voices: ["staff1"], names: ["Cello"],
  credit: PD_MUT("ANDREAS SCHERER", "THE SCHIRMER EDITION (1916)"), ...(repeats ? { repeats } : {}),
}));

const BWV1011_MOVEMENTS: [string, string, string, Spec["repeats"]?][] = [
  ["Pr\u00e4ludium", "PR\u00c4LUDIUM", ":1|:2|"],
  ["Allemande", "ALLEMANDE", ":1|:2|", [{ fromBar: 0, toBar: 18, upbeat: 960 }, { fromBar: 19, toBar: 36, upbeat: 960, fromUpbeat: true }]],
  ["Courante", "COURANTE", ":1|:2|", [{ fromBar: 0, toBar: 12, upbeat: 960 }, { fromBar: 13, toBar: 24, upbeat: 960, fromUpbeat: true }]],
  ["Sarabande", "SARABANDE", "|", [{ fromBar: 1, toBar: 8 }, { fromBar: 9, toBar: 20 }]],
  ["Gavotte I", "GAVOTTE I", ":1|:2|", [{ fromBar: 0, toBar: 12, upbeat: 3840 }, { fromBar: 13, toBar: 36, upbeat: 3840, fromUpbeat: true }]],
  ["Gavotte II", "GAVOTTE II", "|", [{ fromBar: 0, toBar: 4, upbeat: 3840 }, { fromBar: 5, toBar: 22, upbeat: 3840, fromUpbeat: true }]],
  ["Gigue", "GIGUE", "|", [{ fromBar: 0, toBar: 24, upbeat: 960 }, { fromBar: 25, toBar: 72, upbeat: 960, fromUpbeat: true }]],
];
const BWV1011: Spec[] = BWV1011_MOVEMENTS.map(([name, sh, v, repeats], i) => mutOne({
  id: `bwv1011-${i + 1}`, collection: "keyboard", number: 1187 + i, title: `Suite No. 5 in C minor for cello, BWV 1011: ${name}`, short: `SUITE 1011 ${sh}`,
  bwv: `1011/${i + 1}`, key: "c", dir: "bach-1011", mutopia: 2219, lyDir: "mutopia/2219", ly: "bwv1011-once/bwv1011.ly", score: i, voices: [v], names: ["Cello"],
  credit: PD_MUT("HAJO DEZELSKI", "THE WERNER ICKING ARCHIVE EDITION"), ...(repeats ? { repeats } : {}),
}));

/** D1876: Suite No. 6 in D major for cello, BWV 1012, seven Mutopia files (one per movement; CC BY-SA 3.0, Hajo Dezelski, Bach-Gesellschaft Edition 1879), repeats once as printed. */
const BWV1012_MOVEMENTS: [string, string, number, string, string, Spec["repeats"]?, Spec["cutSilence"]?][] = [
  ["Pr\u00e4ludium", "PR\u00c4LUDIUM", 1494, "bwv-1012-1.ly", "staff1:1|staff1:2"],
  ["Allemande", "ALLEMANDE", 1503, "bwv-1012-2.ly", "staff1:1|staff1:2", [{ fromBar: 0, toBar: 8, upbeat: 480 }, { fromBar: 9, toBar: 21, upbeat: 480, fromUpbeat: true }], [32, 32.25]],
  ["Courante", "COURANTE", 1504, "bwv-1012-3.ly", "staff1", [{ fromBar: 0, toBar: 28, upbeat: 960 }, { fromBar: 29, toBar: 73, upbeat: 960, fromUpbeat: true }], [84, 84.5]],
  ["Sarabande", "SARABANDE", 1505, "bwv-1012-4.ly", "staff1:1|staff1:2|staff1:3", [{ fromBar: 1, toBar: 8 }, { fromBar: 9, toBar: 32 }]],
  ["Gavotte I", "GAVOTTE I", 1506, "bwv-1012-5-1.ly", "staff1:1|staff1:2|staff1:3", [{ fromBar: 0, toBar: 8, upbeat: 3840 }, { fromBar: 9, toBar: 28, upbeat: 3840, fromUpbeat: true }], [32, 34]],
  ["Gavotte II", "GAVOTTE II", 1507, "bwv-1012-5-2.ly", "staff1:1|staff1:2", [{ fromBar: 0, toBar: 4, upbeat: 3840 }, { fromBar: 5, toBar: 24, upbeat: 3840, fromUpbeat: true }], [16, 18]],
  ["Gigue", "GIGUE", 1508, "bwv-1012-6.ly", "staff1:1|staff1:2", [{ fromBar: 0, toBar: 28, upbeat: 960 }, { fromBar: 29, toBar: 69, upbeat: 960, fromUpbeat: true }], [84, 84.5]],
];
const BWV1012: Spec[] = BWV1012_MOVEMENTS.map(([name, sh, mid, ly, v, repeats, cutSilence], i) => mutOne({
  ...(cutSilence ? { cutSilence } : {}),
  id: `bwv1012-${i + 1}`, collection: "keyboard", number: 1194 + i, title: `Suite No. 6 in D major for cello, BWV 1012: ${name}`, short: `SUITE 1012 ${sh}`,
  bwv: `1012/${i + 1}`, key: "D", dir: "bach-1012", mutopia: mid, lyDir: `mutopia/${mid}`, ly, score: 0, voices: [v], names: ["Cello"],
  credit: SA_MUT("HAJO DEZELSKI", "THE BACH-GESELLSCHAFT EDITION (1879, BAND 27)"), ...(repeats ? { repeats } : {}),
}));

/**
 * D1877: BWV 1030, Sonata in B minor for flute and harpsichord obbligato (three movements), Mutopia 645 (Urs Metzger, from the autograph, Public Domain): one
 * LilyPond file (`score.ly`) with five scores (the Andante; the Largo e dolce for layout and again unfolded for MIDI; the Presto; the Presto with a metronome staff).
 * Lines: the flute, the harpsichord's right and left hand; extra voices go to the band (D363). The repeats (the Largo's and the Presto's) are written with
 * alternative endings: read unfolded, always played (`unfold`, as D1120), so no ending is left out and none added.
 */
const BWV1030_MOVEMENTS: [string, string, number][] = [["Andante", "ANDANTE", 0], ["Largo e dolce", "LARGO E DOLCE", 1], ["Presto", "PRESTO", 3]];
const BWV1030: Spec[] = BWV1030_MOVEMENTS.map(([name, sh, score], i) => ({
  ...mutOne({
    id: `bwv1030-${i + 1}`, collection: "keyboard", number: 1201 + i, title: `Sonata in B minor for flute and harpsichord, BWV 1030: ${name}`, short: `FLUTE SONATA 1030 ${sh}`,
    bwv: `1030/${i + 1}`, key: i === 1 ? "D" : "b", dir: "bach-1030", mutopia: 645, lyDir: "mutopia/645", ly: "score.ly", score, voices: ["flute", "treble", "bass"], names: ["Flute", "Harpsichord, right hand", "Harpsichord, left hand"],
    credit: PD_MUT("URS METZGER", "THE AUTOGRAPH"),
  }),
  ...(i > 0 ? { unfold: true as const } : {}),
}));


/**
 * D1878: BWV 1017, Sonata No. 4 in C minor for violin and harpsichord obbligato (four movements: Siciliano, Allegro, Adagio, Allegro), Mutopia 1733 (Ryan Prince, from
 * the Bach-Gesellschaft edition, Public Domain): one LilyPond file with four scores. Lines: the violin, the harpsichord's right and left hand; extra voices go to the band (D363).
 * The Siciliano's and the last Allegro's repeats (written with alternative endings) are read unfolded, always played (`unfold`, as D1120): no ending left out, none added.
 */
const BWV1017_MOVEMENTS: [string, string, string, string[]][] = [
  ["Siciliano", "SICILIANO", "c", ["Violino.", "RHOne", "LHOne"]], ["Allegro", "ALLEGRO", "c", ["staff1", "RHTwo", "LHTwo"]],
  ["Adagio", "ADAGIO", "Eb", ["staff1", "RHTwo", "LHTwo"]], ["Allegro", "ALLEGRO II", "c", ["staff1", "RHTwo", "LHTwo"]],
];
const BWV1017: Spec[] = BWV1017_MOVEMENTS.map(([name, sh, key, v], i) => ({
  ...mutOne({
    id: `bwv1017-${i + 1}`, collection: "keyboard", number: 1204 + i, title: `Sonata No. 4 in C minor for violin and harpsichord, BWV 1017: ${name}`, short: `VIOLIN SONATA 1017 ${sh}`,
    bwv: `1017/${i + 1}`, key, dir: "bach-1017", mutopia: 1733, lyDir: "mutopia/1733", ly: "bwv1017.ly", score: i, voices: v, names: ["Violin", "Harpsichord, right hand", "Harpsichord, left hand"],
    credit: PD_MUT("RYAN PRINCE", "THE BACH-GESELLSCHAFT EDITION (BAND 9, 1860)"),
  }),
  ...(i === 0 || i === 3 ? { unfold: true as const } : {}),
}));


/**
 * Dnew-imports-dec7b-1: SUITE BWV 1006a, the keyboard version of the E major violin partita (seven movements, MORE only, provisional), from Mutopia's CC BY-SA LilyPond
 * (Hajo Dezelski, Bach-Gesellschaft edition 1879, Band 42): seven pieces, one per movement, two staves. Extra voices fold into their staff or become band voices (D363).
 */
const BWV1006A_MOVEMENTS: [string, number, string, string, Spec["repeats"]?, Spec["cutSilence"]?][] = [
  ["Prélude", 1476, "bwv-1006a_1", "PRELUDE"], ["Loure", 1477, "bwv-1006a_2", "LOURE", [{ fromBar: 0, toBar: 11, upbeat: 2880 }, { fromBar: 12, toBar: 24, upbeat: 2880, fromUpbeat: true }], [66, 67.5]],
  ["Gavotte en Rondeau", 1480, "bwv-1006a_3", "GAVOTTE EN RONDEAU"],
  ["Menuet I", 1481, "bwv-1006a_4", "MENUET I", [{ fromBar: 1, toBar: 8 }, { fromBar: 9, toBar: 34 }]], ["Menuet II", 1482, "bwv-1006a_5", "MENUET II", [{ fromBar: 1, toBar: 16 }, { fromBar: 17, toBar: 32 }]],
  ["Bourrée", 1483, "bwv-1006a_6", "BOURRÉE", [{ fromBar: 0, toBar: 16, upbeat: 1920 }, { fromBar: 17, toBar: 36, upbeat: 1920, fromUpbeat: true }], [64, 65]],
  ["Gigue", 1484, "bwv-1006a_7", "GIGUE", [{ fromBar: 0, toBar: 16, upbeat: 960 }, { fromBar: 17, toBar: 32, upbeat: 960, fromUpbeat: true }], [48, 48.5]],
];
const BWV1006A: Spec[] = BWV1006A_MOVEMENTS.map(([name, mid, file, sh, repeats, cutSilence], i) => mutOne({
  ...(cutSilence ? { cutSilence } : {}),
  id: `bwv1006a-${i + 1}`, collection: "keyboard", number: 1220 + i, title: `Suite in E major for keyboard, BWV 1006a: ${name}`, short: `SUITE 1006a ${sh}`,
  bwv: `1006a/${i + 1}`, key: "E", dir: "bach-1006a", mutopia: mid, lyDir: `mutopia/${mid}`, ly: `${file}.ly`, mid: `${file}.mid`, voices: ["upper", "lower"],
  credit: SA_MUT("HAJO DEZELSKI", "THE BACH-GESELLSCHAFT EDITION (1879, BAND 42)"), ...(repeats ? { repeats } : {}),
}));


/**
 * D1943: APPLICATIO, BWV 994 (the little keyboard piece in C major from Wilhelm Friedemann's Clavierbüchlein), Mutopia 66 (Allen Garvin, from the Bach-Gesellschaft edition,
 * Public Domain): one score, two staves, two repeated halves (8 + 8 bars), read unfolded, always played (`unfold`, as D1120): no pass left out, none added.
 */
const BWV994: Spec[] = [{
  ...mutOne({
    id: "bwv994", collection: "keyboard", number: 1208, title: "Applicatio in C major, BWV 994", short: "APPLICATIO 994",
    bwv: "994", key: "C", dir: "bach-994", mutopia: 66, lyDir: "mutopia/66", ly: "bach-applicatio.ly", score: 0, voices: ["upper", "lower"],
    credit: PD_MUT("ALLEN GARVIN", "THE BACH-GESELLSCHAFT EDITION"),
  }),
  unfold: true as const,
}];

/**
 * D1944: Suite in C minor for lute, BWV 997 (five movements: Prelude, Fuga, Sarabande, Gigue, Double), Mutopia 50-54 (David Megginson's guitar transcription in A minor,
 * source edition not named, Public Domain). One staff each; the Sarabande, Gigue and Double have written repeats, read unfolded and always played (`unfold`, as D1120).
 */
const BWV997_MOVEMENTS: [string, string, string, string, string, string][] = [
  ["Prelude", "PRELUDE", "50", "bwv997-01prelude", "GuitarStaff", "4/4"], ["Fuga", "FUGA", "51", "bwv997-02fuga", "TrebleStaff", "6/8"],
  ["Sarabande", "SARABANDE", "52", "bwv997-03sarabande", "GuitarStaff", "3/4"], ["Gigue", "GIGUE", "53", "bwv997-04gigue", "GuitarStaff", "6/8"],
  ["Double", "DOUBLE", "54", "bwv997-05double", "GuitarStaff", "6/8"],
];
const VOICES_997 = [["GuitarStaff"], ["treble|TrebleStaff|TrebleStaff/v1", "bass"], ["treble", "GuitarStaff"], ["GuitarStaff"], ["GuitarStaff"]];
const NAMES_997 = [["Lute"], ["Lute, upper", "Lute, lower"], ["Lute, upper", "Lute, lower"], ["Lute"], ["Lute"]];
const BWV997: Spec[] = BWV997_MOVEMENTS.map(([name, sh, mid, stem], i) => ({
  ...mutOne({
    id: `bwv997-${i + 1}`, collection: "keyboard", number: 1209 + i, title: `Suite in C minor for lute (in A minor), BWV 997: ${name}`, short: `LUTE SUITE 997 ${sh}`,
    bwv: `997/${i + 1}`, key: "a", dir: "bach-997", mutopia: Number(mid), lyDir: `mutopia/${mid}`, ly: `${stem}.ly`, score: 0, voices: VOICES_997[i], names: NAMES_997[i],
    credit: PD_MUT("DAVID MEGGINSON", "A GUITAR TRANSCRIPTION IN A MINOR, SOURCE EDITION NOT NAMED"),
  }),
  ...(i >= 2 ? { unfold: true as const } : {}),
}));


/**
 * Dnew-imports-dec7-1: PRELUDE IN D MINOR FOR LUTE, BWV 999 (one movement, 3/4, no repeats), Mutopia 60 (Jakob Bagterp, source edition "Unknown", Public Domain). One staff
 * (the LilyPond's two voices, melody and bass, are read into one line; nothing dropped). MORE only, provisional.
 */
const BWV999: Spec[] = [mutOne({
  id: "bwv999", collection: "keyboard", number: 1213, title: "Prelude in D minor for lute, BWV 999", short: "LUTE PRELUDE 999",
  bwv: "999", key: "d", dir: "bach-999", mutopia: 60, lyDir: "mutopia/60", ly: "Bach_Prelude_BWV999.ly", mid: "Bach_Prelude_BWV999.mid", score: 0, voices: ["staff1"], names: ["Lute"],
  credit: PD_MUT("JAKOB BAGTERP", "AN EDITION NOT NAMED"),
})];

/**
 * Dnew-imports-dec7-3: the VIOLIN CONCERTO IN E MAJOR, BWV 1042, all three movements, Mutopia 29 (David Chan, Bach-Gesellschaft 1874, Public Domain). Five lines
 * (solo violin, violins I and II, viola, continuo); the double stops and chords beyond them are band voices. The first movement is read from the LilyPond's
 * "midi version" (score 1), which writes the da capo out in full (174 bars; the printed version, score 0, has 122 and leaves it to the player). No repeat signs.
 * MORE only, provisional.
 */
const BWV1042: Spec[] = (
  [
    [1, "I. Allegro", "E", 1, "score.mid", "2/2"],
    [2, "II. Adagio", "c#", 2, "score-1.mid", "3/4"],
    [3, "III. Allegro assai", "E", 3, "score-2.mid", "3/8"],
  ] as const
).map(([n, name, key, score, mid]): Spec => ({
  id: `bwv1042-${n}`,
  collection: "concerto",
  number: 10 + n,
  title: `Violin Concerto in E major, ${name}`,
  short: `VIOLIN CONCERTO E · ${name.toUpperCase()}`,
  bwv: `1042/${n}`,
  key,
  dir: "bach-1042",
  mutopia: 29,
  lyDir: "mutopia/29/concerto-in-e-major-lys",
  ly: "score.ly",
  score,
  mid: `../${mid}`,
  lyVoices: ["SoloViolin|staff1|staff2|staff4|upper|lower", "ViolinI", "ViolinII", "Viola", "Continuo"],
  voiceNames: ["Solo Violin", "Violin I", "Violin II", "Viola", "Continuo"],
  entries: false,
  playable: [0],
  credit: PD_MUT("DAVID CHAN", "THE BACH-GESELLSCHAFT EDITION (1874)"),
}));

/**
 * Dnew-imports-dec7-4: BRANDENBURG CONCERTO NO. 2 IN F MAJOR, BWV 1047, all three movements, Mutopia 1680 (Andy Vaught, Rust, Bach-Gesellschaft vol. 19, 1871,
 * Public Domain). Nine lines in the outer movements (trumpet, flute, oboe, solo violin, violins I and II, viola, violone, cello), four in the Andante (flute,
 * oboe, solo violin, cello). The trumpet is read at the pitch the LilyPond's own `\transposition f` gives it (Dnew-imports-dec7-2: the reader used to take that
 * `f` for a note). No repeat signs. MORE only, provisional.
 */
const BWV1047: Spec[] = (
  [
    [1, "I. Allegro", "F", 0, "score.mid", ["/v1", "/v2", "/v3", "/v4", "/v5", "/v6", "/v7", "/v8", "/v9|:1|:2"], ["Trumpet", "Flute", "Oboe", "Solo Violin", "Violin I", "Violin II", "Viola", "Violone", "Cello"], [0, 1, 2, 3]],
    [2, "II. Andante", "d", 1, "score-1.mid", ["/v1", "/v2", "/v3", "/v4"], ["Flute", "Oboe", "Solo Violin", "Cello"], [0, 1, 2]],
    [3, "III. Allegro assai", "F", 2, "score-2.mid", ["/v1", "/v2", "/v3", "/v4", "/v5", "/v6", "/v7", "/v8", "/v9|:1|:2"], ["Trumpet", "Flute", "Oboe", "Solo Violin", "Violin I", "Violin II", "Viola", "Violone", "Cello"], [0, 1, 2, 3]],
  ] as const
).map(([n, name, key, score, mid, lyVoices, voiceNames, playable]): Spec => ({
  id: `bwv1047-${n}`,
  collection: "concerto",
  number: 20 + n,
  title: `Brandenburg Concerto No. 2, ${name}`,
  short: `BRANDENBURG 2 · ${name.toUpperCase()}`,
  bwv: `1047/${n}`,
  key,
  dir: "bach-1047",
  mutopia: 1680,
  lyDir: "mutopia/1680/brandenburg_2-lys",
  ly: "score.ly",
  score,
  mid: `../${mid}`,
  lyVoices: [...lyVoices],
  voiceNames: [...voiceNames],
  // D2075: the clarino in F sounds a fourth ABOVE its written C (the violins' unison upbeat is F4 against the trumpet's written C4); the file's
  // `\transposition f` is the F below middle C (a fifth down, as a horn in F), so the reader gives F3-G5. One octave up: F4-G6, the real range.
  ...(voiceNames[0] === "Trumpet" ? { octaves: { 0: 1 } } : {}),
  entries: false,
  playable: [...playable],
  credit: PD_MUT("ANDY VAUGHT", "THE BACH-GESELLSCHAFT EDITION (1871)"),
}));

/**
 * Dnew-imports-dec7-5: VIOLIN SONATAS BWV 1014 (B minor) and BWV 1015 (A major), four movements each, from PDMX (MuseScore scores 1078041 and 1095476, CC0). Both files are
 * written a semitone LOW ("A=415"; Bb minor, Ab major): read up a semitone, the letters kept (`xmlTranspose` 1 chromatic, 0 diatonic), to the printed pitch. Part 0 holds the violin
 * (staff 1) and a continuo line (staff 2); part 1 the harpsichord's two staves: every layer listed, nothing left out. The rest bars between movements are left out. No repeat signs,
 * no upbeats. No second witness: provisional.
 */
const VIOLIN_SONATA_PDMX: Spec[] = [
  ...(
    [
      [1014, "1078041.mxl", 1214, "Sonata No. 1 in B minor", "b", ["I. Adagio", "II. Allegro", "III. Andante", "IV. Allegro"], [[1, 36]], [[38, 178]], [[179, 207]], [[209, 330]]],
      [1015, "1095476.mxl", 1218, "Sonata No. 2 in A major", "A", ["I. Andante", "II. Allegro assai", "III. Andante un poco", "IV. Presto"], [[1, 38]], [[40, 161]], [[162, 190]], [[192, 421]]],
    ] as unknown as [number, string, number, string, string, string[], ...[number, number][][]][]
  ).flatMap(([bwv, xml, num, sonata, key, names, ...ranges]) =>
    names.map((name, i): Spec => ({
      id: `bwv${bwv}-${i + 1}`,
      collection: "keyboard",
      number: num + i,
      title: `${sonata} for violin and harpsichord, BWV ${bwv}: ${name}`,
      short: `VIOLIN SONATA ${bwv} ${name.split(" ")[0].replace(".", "")}`,
      bwv: `${bwv}/${i + 1}`,
      key,
      dir: `bach-${bwv}`,
      mutopia: 0,
      xml,
      xmlDir: "pdmx",
      page: `https://musescore.com/score/${xml.split(".")[0]}`,
      xmlTranspose: { chromatic: 1, diatonic: 0 },
      xmlParts: [0, 1],
      xmlRanges: ranges[i],
      xmlVoices: bwv === 1014 ? ["0:1:1|0:1:2|0:1:5", "1:1:1|1:1:2|1:1:5", "1:2:5|1:2:2", "0:2:5"] : ["0:1:1", "1:1:1", "1:2:1|1:2:5|1:2:6", "0:2:5|0:2:6"],
      voiceNames: ["Violin", "Harpsichord, right hand", "Harpsichord, left hand", "Continuo"],
      playable: [0, 1],
      entries: false,
      keepOrnaments: true,
      credit: `PDMX · MUSESCORE SCORE ${xml.split(".")[0]} · CC0 · WRITTEN A SEMITONE LOW, READ UP · PROVISIONAL UNTIL CHECKED AGAINST THE PRINT`,
    })),
  ),
];

/**
 * D2101: the cadences read from the notes by hand, where the finder (analysis.ts) named passing chords or missed the
 * real closes: [bar, quarters into it, key, kind]. A piece here takes these and no others.
 */
const CADENCES_READ: Record<string, [bar: number, at: number, key: string, kind: TouchCadence["kind"]][]> = {
  // English Suite 1 (D2118): Prelude, Allemande, Courante I, Courante II with its two Doubles (the same closes three times), Sarabande, Bourrées I and II, Gigue.
  "bwv806-1": [[9, 3, "E", "perfect"], [15, 0, "f#", "deceptive"], [16, 3, "f#", "perfect"], [35, 0, "A", "perfect"]],
  "bwv806-2": [[16, 0, "E", "perfect"], [19, 0, "b", "imperfect"], [21, 2, "f#", "perfect"], [24, 0, "c#", "perfect"], [29, 0, "A", "half"], [32, 0, "A", "perfect"]],
  "bwv806-3": [[5, 0, "A", "perfect"], [10, 0, "E", "perfect"], [15, 0, "f#", "perfect"], [20, 0, "A", "perfect"]],
  "bwv806-4": [[8, 0, "E", "perfect"], [15, 0, "D", "perfect"], [19, 0, "b", "perfect"], [24, 0, "A", "perfect"]],
  "bwv806-5": [[8, 0, "E", "perfect"], [15, 0, "D", "perfect"], [19, 0, "b", "perfect"], [24, 0, "A", "perfect"]],
  "bwv806-6": [[8, 0, "E", "perfect"], [15, 0, "D", "perfect"], [19, 0, "b", "perfect"], [24, 0, "A", "perfect"]],
  "bwv806-7": [[8, 0, "E", "perfect"], [12, 0, "b", "imperfect"], [16, 0, "b", "perfect"], [20, 0, "D", "imperfect"], [24, 0, "E", "imperfect"], [32, 0, "A", "perfect"]],
  "bwv806-8": [[16, 0, "E", "perfect"], [24, 0, "b", "perfect"], [40, 0, "A", "perfect"], [44, 0, "A", "perfect"], [48, 0, "A", "perfect"]],
  "bwv806-9": [[8, 0, "a", "half"], [16, 0, "e", "perfect"], [20, 0, "d", "imperfect"], [24, 0, "C", "imperfect"], [36, 0, "a", "perfect"]],
  "bwv806-10": [[16, 0, "E", "perfect"], [36, 0, "A", "perfect"], [40, 0, "A", "perfect"]],
  // English Suite 2 (D2115). The Prelude: the closes that end a passage, and the two long stays on the dominant before the opening comes back on top.
  "bwv807-1": [
    [43, 0, "a", "half"], [55, 0, "a", "perfect"], [66, 0, "b", "imperfect"], [95, 0, "e", "perfect"], [110, 0, "C", "perfect"], [152, 0, "a", "half"], [164, 0, "a", "perfect"],
  ],
  "bwv807-2": [[8, 2, "e", "imperfect"], [12, 0, "E", "perfect"], [16, 0, "G", "imperfect"], [19, 0, "d", "imperfect"], [24, 0, "a", "perfect"]],
  "bwv807-3": [[8, 2, "C", "imperfect"], [12, 0, "C", "perfect"], [15, 0, "a", "imperfect"], [17, 0, "d", "imperfect"], [24, 0, "a", "perfect"]],
  // Sarabande (each half, then its agréments).
  "bwv807-4": [[12, 0, "C", "perfect"], [24, 0, "C", "perfect"], [32, 0, "e", "imperfect"], [40, 0, "a", "perfect"], [48, 0, "e", "imperfect"], [56, 0, "a", "perfect"]],
  // Bourrée I, and Bourrée II (in A major); joined, and I heard again, by DA_CAPO.
  "bwv807-5": [[16, 2, "e", "imperfect"], [24, 0, "e", "perfect"], [36, 0, "F", "imperfect"], [40, 0, "d", "perfect"], [48, 0, "a", "half"], [56, 0, "a", "perfect"]],
  "bwv807-6": [[8, 0, "E", "perfect"], [12, 0, "f#", "half"], [16, 0, "f#", "perfect"], [20, 0, "D", "imperfect"], [24, 0, "A", "perfect"]],
  // Gigue: once with its repeats, then straight through again (bar 75 on), as the print asks.
  "bwv807-7": [
    [34, 0, "C", "perfect"], [60, 0, "e", "perfect"], [68, 0, "a", "half"], [74, 0, "a", "perfect"], [108, 0, "C", "perfect"], [134, 0, "e", "perfect"], [142, 0, "a", "half"], [148, 0, "a", "perfect"],
  ],
  // Prelude: the finder's, less the links of a sequence (19, 199) and the first chord of the solo after a close, or the
  // step before one (55, 56, 66, 150, 160); bar 33 is in G minor, not major.
  "bwv808-1": [
    [7, 0, "g", "half"], [33, 0, "g", "perfect"], [49, 0, "c", "imperfect"], [53, 0, "Bb", "imperfect"], [59, 0, "Eb", "imperfect"],
    [67, 0, "Bb", "perfect"], [73, 0, "Bb", "half"], [99, 0, "Bb", "perfect"], [109, 0, "d", "half"], [115, 0, "d", "half"],
    [125, 0, "d", "perfect"], [143, 0, "f", "imperfect"], [147, 0, "Eb", "imperfect"], [153, 0, "Ab", "imperfect"],
    [161, 0, "Eb", "perfect"], [187, 0, "g", "half"], [213, 0, "g", "perfect"],
  ],
  // Sarabande (each half, then its agréments): the close at bar 24 is in E flat, the upper voices resolving on the second beat.
  "bwv808-4": [
    [8, 0, "g", "half"], [16, 0, "g", "half"], [24, 0, "Eb", "perfect"], [32, 0, "g", "perfect"], [40, 0, "Eb", "perfect"], [48, 0, "g", "perfect"],
  ],
  // Gavotte I, and Gavotte II (over a drone, so only its last close is named); joined, and I heard again, by DA_CAPO.
  "bwv808-5": [[8, 0, "Bb", "perfect"], [18, 0, "d", "perfect"], [26, 0, "g", "half"], [34, 0, "g", "perfect"]],
  "bwv808-6": [[14, 0, "G", "perfect"]],
  // Gigue: both halves close in the middle of the bar, after a dominant of one eighth, too short for the finder.
  "bwv808-7": [[20, 3, "d", "perfect"], [29, 0, "c", "imperfect"], [44, 3, "g", "perfect"]],
  // English Suite 4 (D2111). The Prelude: the closes that end a passage; the links inside a solo or a sequence are not named.
  "bwv809-1": [
    [20, 0, "F", "perfect"], [27, 2, "C", "perfect"], [34, 2, "C", "perfect"], [40, 2, "d", "imperfect"], [45, 2, "d", "perfect"], [51, 2, "a", "perfect"],
    [56, 0, "a", "perfect"], [60, 0, "d", "perfect"], [65, 0, "g", "perfect"], [78, 3, "F", "imperfect"], [89, 0, "F", "perfect"], [108, 0, "F", "perfect"],
  ],
  "bwv809-2": [[7, 0, "C", "imperfect"], [12, 2, "C", "perfect"], [18, 2, "d", "perfect"], [24, 2, "F", "perfect"]],
  "bwv809-3": [[8, 0, "C", "perfect"], [13, 0, "g", "perfect"], [20, 0, "F", "perfect"]],
  "bwv809-4": [[4, 2, "F", "perfect"], [8, 0, "C", "perfect"], [12, 2, "d", "perfect"], [16, 0, "g", "perfect"], [20, 2, "Bb", "perfect"], [24, 0, "F", "perfect"]],
  // Menuet I, and Menuet II (its first part and its first phrase after it stay open on the dominant); joined, and I heard again, by DA_CAPO.
  "bwv809-5": [[16, 0, "C", "perfect"], [20, 0, "F", "imperfect"], [24, 0, "d", "perfect"], [32, 0, "F", "perfect"]],
  "bwv809-6": [[16, 0, "F", "half"], [20, 0, "F", "perfect"], [24, 0, "d", "half"], [32, 0, "d", "perfect"]],
  "bwv809-7": [[24, 3, "C", "perfect"], [30, 0, "d", "half"], [35, 3, "d", "perfect"], [38, 3, "g", "perfect"], [43, 3, "g", "perfect"], [52, 3, "F", "perfect"]],
  // English Suite 5 (D2121). The Prelude's three full closes: the end of the first section, its last statement in B minor, the end; the sequences between are not named.
  "bwv810-1": [[40, 0, "e", "perfect"], [82, 0, "b", "imperfect"], [156, 0, "e", "perfect"]],
  "bwv810-2": [[12, 0, "B", "perfect"], [17, 0, "a", "perfect"], [24, 0, "e", "perfect"]],
  "bwv810-3": [[10, 0, "G", "perfect"], [12, 0, "B", "perfect"], [15, 0, "a", "imperfect"], [16, 0, "a", "perfect"], [21, 0, "D", "perfect"], [28, 0, "e", "perfect"]],
  "bwv810-4": [[4, 1, "G", "perfect"], [8, 1, "b", "perfect"], [16, 1, "a", "perfect"], [20, 1, "e", "half"], [24, 1, "e", "perfect"]],
  // Passepied I, a rondeau: the end of the refrain each time and of the two couplets, with the second couplet's middle. Passepied II's first half closes on the third.
  "bwv810-5": [[16, 0, "e", "perfect"], [32, 0, "b", "perfect"], [48, 0, "e", "perfect"], [56, 0, "e", "half"], [64, 0, "G", "perfect"], [80, 0, "e", "perfect"]],
  "bwv810-6": [[8, 0, "E", "imperfect"], [16, 0, "B", "perfect"], [24, 0, "E", "perfect"]],
  "bwv810-7": [[44, 0, "b", "perfect"], [74, 0, "G", "imperfect"], [92, 0, "E", "perfect"]],
  // English Suite 6 (D2124). The Prelude: the slow opening's close in A minor and its half close, then the fast part's full closes; the theme comes back after the half close at bar 147.
  "bwv811-1": [[11, 0, "a", "imperfect"], [38, 0, "d", "half"], [48, 0, "F", "perfect"], [57, 0, "C", "perfect"], [86, 0, "d", "perfect"], [110, 0, "a", "imperfect"], [113, 0, "A", "perfect"], [143, 0, "g", "perfect"], [147, 0, "d", "half"], [157, 0, "F", "perfect"], [166, 0, "C", "perfect"], [195, 0, "d", "perfect"]],
  "bwv811-2": [[4, 2, "F", "imperfect"], [12, 0, "A", "perfect"], [24, 0, "d", "perfect"]],
  "bwv811-3": [[10, 0, "F", "perfect"], [16, 0, "A", "perfect"], [21, 0, "g", "perfect"], [26, 0, "Bb", "perfect"], [32, 0, "d", "perfect"]],
  "bwv811-4": [[8, 0, "d", "half"], [16, 0, "F", "perfect"], [24, 0, "d", "perfect"]],
  "bwv811-5": [[8, 0, "d", "half"], [16, 0, "F", "imperfect"], [24, 0, "d", "perfect"]],
  "bwv811-6": [[8, 0, "d", "half"], [20, 0, "g", "perfect"], [24, 0, "d", "half"], [32, 0, "d", "perfect"]],
  // Gavotte II stands over a held D throughout; its closes are the upper voices'.
  "bwv811-7": [[8, 0, "D", "imperfect"], [12, 0, "G", "imperfect"], [16, 0, "D", "half"], [24, 0, "D", "perfect"]],
  // The Gigue's two halves close without the bass's step from fifth to first: the first over a held A, the last on the raised leading note.
  "bwv811-8": [[24, 2.25, "A", "imperfect"], [56, 2.25, "D", "imperfect"]],
  // French Suite 1 (D2127). Read at the print's chords: the Allemande's and the Courante's first halves end on the dominant; the Gigue's first half closes in A, its last chord major.
  "bwv812-1": [[9, 0, "d", "imperfect"], [12, 2, "d", "half"], [17, 2, "g", "imperfect"], [21, 2, "Bb", "imperfect"], [24, 0, "d", "perfect"]],
  "bwv812-2": [[9, 0, "d", "imperfect"], [10, 0, "d", "half"], [16, 0, "g", "perfect"], [24, 0, "d", "perfect"]],
  "bwv812-3": [[8, 1, "d", "half"], [16, 0, "g", "perfect"], [24, 1, "D", "perfect"]],
  "bwv812-4": [[4, 0, "d", "half"], [8, 0, "a", "perfect"], [16, 0, "F", "perfect"], [20, 1, "d", "half"], [24, 0, "d", "perfect"]],
  "bwv812-5": [[8, 0, "d", "imperfect"], [16, 0, "d", "perfect"], [24, 0, "d", "half"], [32, 0, "d", "imperfect"], [40, 0, "d", "perfect"]],
  "bwv812-6": [[5, 0, "d", "imperfect"], [12, 0, "A", "perfect"], [17, 0, "a", "imperfect"], [22, 0, "d", "half"], [28, 0, "d", "perfect"]],
  "bwv813-1": [[6, 2, "Eb", "perfect"], [8, 0, "G", "perfect"], [9, 2, "c", "imperfect"], [13, 2, "f", "perfect"], [18, 2, "c", "perfect"]],
  "bwv813-2": [[16, 0, "Eb", "imperfect"], [24, 0, "G", "perfect"], [29, 0, "c", "imperfect"], [38, 0, "f", "perfect"], [57, 0, "c", "perfect"]],
  "bwv813-3": [[8, 0, "Eb", "perfect"], [16, 0, "G", "perfect"], [20, 0, "f", "imperfect"], [24, 0, "c", "perfect"]],
  "bwv813-4": [[4, 2, "Eb", "perfect"], [8, 2, "g", "perfect"], [9, 2, "f", "imperfect"], [10, 2, "Eb", "imperfect"], [16, 2, "c", "perfect"]],
  "bwv813-5": [[8, 0, "Eb", "perfect"], [16, 0, "f", "perfect"], [24, 0, "c", "half"], [32, 0, "c", "perfect"]],
  "bwv813-6": [[15, 0, "Ab", "imperfect"], [31, 0, "g", "perfect"], [75, 0, "c", "deceptive"], [83, 0, "c", "perfect"]],
  // French Suite 3 (D2133). The first halves of the Allemande and the Courante close on an F sharp major chord.
  "bwv814-1": [[6, 0, "D", "perfect"], [12, 0, "F#", "perfect"], [16, 2, "e", "imperfect"], [24, 0, "b", "perfect"]],
  "bwv814-2": [[5, 0, "b", "imperfect"], [12, 0, "F#", "perfect"], [16, 0, "G", "imperfect"], [19, 0, "e", "perfect"], [28, 0, "b", "perfect"]],
  "bwv814-3": [[4, 2, "b", "half"], [8, 0, "D", "perfect"], [16, 0, "f#", "perfect"], [21, 0, "b", "imperfect"], [24, 0, "b", "perfect"]],
  "bwv814-4": [[8, 2, "D", "perfect"], [12, 2, "A", "imperfect"], [16, 0, "f#", "perfect"], [27, 2, "b", "deceptive"], [32, 0, "b", "perfect"]],
  "bwv814-5": [[8, 0, "b", "half"], [16, 0, "D", "perfect"], [24, 0, "f#", "perfect"], [28, 0, "b", "half"], [36, 0, "b", "perfect"]],
  "bwv814-6": [[8, 0, "b", "half"], [16, 0, "D", "perfect"], [20, 2, "b", "half"], [24, 0, "b", "perfect"]],
  "bwv814-7": [[8, 0, "D", "imperfect"], [34, 0, "f#", "perfect"], [68, 0, "b", "perfect"]],
  // French Suite 4 (D2136), read against the scores.
  "bwv815-1": [[6, 2, "Eb", "imperfect"], [10, 2, "Bb", "perfect"], [16, 2, "c", "perfect"], [20, 2, "Eb", "perfect"]],
  "bwv815-2": [[13, 0, "Bb", "perfect"], [16, 0, "Bb", "perfect"], [36, 0, "Eb", "perfect"]],
  "bwv815-3": [[8, 0, "Bb", "perfect"], [16, 0, "f", "perfect"], [24, 0, "Eb", "perfect"]],
  "bwv815-4": [[8, 2, "Bb", "perfect"], [16, 2, "c", "perfect"], [22, 2, "Eb", "perfect"]],
  "bwv815-5": [[8, 0, "Bb", "perfect"], [16, 0, "Eb", "perfect"]],
  "bwv815-6": [[6, 2, "Bb", "perfect"], [22, 2, "Eb", "perfect"]],
  "bwv815-7": [[26, 0, "Bb", "perfect"], [60, 0, "Eb", "perfect"]],
  // French Suite 5 (D2139), read against the scores.
  "bwv816-1": [[5, 2, "e", "imperfect"], [9, 0, "G", "imperfect"], [12, 0, "D", "perfect"], [14, 2, "e", "imperfect"], [18, 2, "e", "perfect"], [24, 0, "G", "perfect"]],
  "bwv816-2": [[9, 0, "e", "imperfect"], [16, 0, "D", "perfect"], [24, 0, "e", "perfect"], [32, 0, "G", "perfect"]],
  "bwv816-3": [[4, 0, "G", "half"], [8, 0, "G", "imperfect"], [16, 0, "D", "perfect"], [20, 0, "a", "imperfect"], [24, 0, "e", "perfect"], [28, 2, "C", "perfect"], [32, 0, "G", "half"], [40, 0, "G", "perfect"]],
  "bwv816-4": [[4, 0, "G", "imperfect"], [8, 0, "D", "perfect"], [12, 0, "e", "half"], [16, 0, "e", "perfect"], [20, 0, "G", "half"], [24, 0, "G", "perfect"]],
  "bwv816-5": [[10, 0, "D", "perfect"], [18, 0, "e", "perfect"], [22, 0, "a", "imperfect"], [30, 0, "G", "perfect"]],
  "bwv816-6": [[4, 0, "G", "imperfect"], [8, 0, "D", "perfect"], [12, 0, "a", "imperfect"], [16, 0, "G", "perfect"]],
  "bwv816-7": [[24, 1.5, "D", "perfect"], [44, 0, "e", "perfect"], [56, 1.5, "G", "perfect"]],
  "bwv817-1": [[4, 2, "E", "perfect"], [8, 2, "B", "perfect"], [12, 0, "B", "perfect"], [15, 2, "c#", "imperfect"], [16, 2, "A", "imperfect"], [20, 2, "c#", "perfect"], [28, 2, "E", "perfect"]],
  "bwv817-2": [[16, 0, "B", "perfect"], [24, 0, "c#", "imperfect"], [32, 0, "E", "perfect"]],
  "bwv817-3": [[4, 0, "E", "half"], [8, 0, "B", "perfect"], [12, 0, "f#", "half"], [16, 0, "f#", "perfect"], [20, 0, "B", "imperfect"], [24, 0, "E", "perfect"]],
  "bwv817-4": [[4, 2, "E", "imperfect"], [8, 0, "B", "perfect"], [12, 0, "c#", "half"], [16, 2, "E", "imperfect"], [20, 0, "E", "perfect"]],
  "bwv817-5": [[4, 1, "E", "imperfect"], [8, 0, "B", "perfect"], [12, 0, "c#", "half"], [16, 0, "c#", "perfect"], [20, 0, "E", "half"], [24, 0, "E", "perfect"]],
  "bwv817-6": [[4, 0, "E", "imperfect"], [8, 1, "B", "perfect"], [16, 0, "E", "half"], [24, 0, "E", "perfect"]],
  "bwv817-7": [[12, 0, "B", "perfect"], [18, 0, "c#", "imperfect"], [24, 0, "f#", "perfect"], [32, 0, "B", "imperfect"], [38, 0, "E", "deceptive"], [42, 0, "E", "perfect"]],
  "bwv817-8": [[8, 0, "E", "perfect"], [16, 0, "B", "perfect"], [24, 0, "B", "perfect"], [33, 0, "f#", "imperfect"], [48, 0, "E", "perfect"]],
  "bwv825-1": [[4, 2, "F", "imperfect"], [11, 0, "g", "imperfect"], [14, 0, "F", "perfect"], [19, 0, "Bb", "perfect"], [21, 0, "Bb", "perfect"]],
  "bwv825-2": [[18, 2, "F", "perfect"], [23, 0, "g", "imperfect"], [32, 0, "c", "perfect"], [38, 2, "Bb", "perfect"]],
  "bwv825-3": [[28, 0, "F", "perfect"], [46, 0, "g", "perfect"], [60, 0, "Bb", "perfect"]],
  "bwv825-4": [[4, 1, "Bb", "imperfect"], [8, 1, "F", "half"], [12, 0, "F", "perfect"], [16, 0, "Bb", "imperfect"], [20, 0, "c", "perfect"], [28, 0, "Bb", "perfect"]],
  "bwv825-5": [[8, 0, "Bb", "half"], [16, 0, "F", "perfect"], [21, 0, "c", "perfect"], [32, 0, "Bb", "half"], [38, 0, "Bb", "perfect"]],
  "bwv825-6": [[4, 0, "Bb", "half"], [8, 0, "Bb", "half"], [12, 2, "g", "perfect"], [16, 0, "Bb", "perfect"]],
  "bwv825-7": [[16, 0, "F", "perfect"], [28, 0, "g", "perfect"], [48, 0, "Bb", "perfect"]],
  // D2148: Partita 2's, read bar by bar against the print.
  "bwv826-1": [[19, 2, "f", "perfect"], [23, 2, "g", "perfect"], [30, 0, "G", "perfect"], [91, 0, "c", "perfect"]],
  "bwv826-2": [[6, 2, "c", "perfect"], [8, 2, "Bb", "imperfect"], [16, 2, "G", "perfect"], [22, 2, "f", "perfect"], [32, 2, "c", "perfect"]],
  "bwv826-3": [[6, 0, "c", "imperfect"], [8, 0, "Bb", "imperfect"], [9, 0, "g", "half"], [12, 0, "G", "perfect"], [16, 0, "c", "imperfect"], [19, 0, "f", "imperfect"], [24, 0, "c", "perfect"]],
  "bwv826-4": [[8, 1, "Eb", "imperfect"], [16, 0, "f", "perfect"], [24, 0, "c", "perfect"]],
  "bwv826-5": [[16, 0, "c", "perfect"], [32, 0, "c", "half"], [48, 0, "c", "perfect"], [56, 0, "Eb", "half"], [64, 0, "Eb", "imperfect"], [80, 0, "c", "perfect"], [96, 0, "g", "perfect"], [112, 0, "c", "perfect"]],
  "bwv826-6": [[4, 0, "c", "imperfect"], [8, 0, "g", "perfect"], [31, 0, "g", "perfect"], [45, 0, "f", "imperfect"], [48, 0, "c", "half"], [54, 0, "f", "perfect"], [77, 0, "G", "perfect"], [81, 0, "f", "imperfect"], [96, 0, "c", "perfect"]],
  "bwv827-1": [[31, 0, "e", "imperfect"], [66, 0, "e", "perfect"], [120, 0, "a", "perfect"]],
  "bwv827-2": [[8, 2, "E", "perfect"], [10, 2, "d", "imperfect"], [12, 2, "d", "perfect"], [16, 2, "a", "perfect"]],
  "bwv827-3": [[10, 0, "C", "imperfect"], [20, 0, "a", "half"], [42, 0, "C", "perfect"], [56, 0, "a", "perfect"]],
  "bwv827-4": [[8, 0, "C", "imperfect"], [12, 0, "C", "perfect"], [20, 0, "d", "perfect"], [28, 0, "a", "perfect"]],
  "bwv827-5": [[8, 0, "a", "half"], [16, 0, "e", "perfect"], [24, 0, "d", "perfect"], [32, 0, "a", "half"], [40, 0, "a", "perfect"]],
  "bwv827-6": [[8, 0, "C", "half"], [12, 0, "C", "perfect"], [20, 0, "d", "perfect"], [32, 0, "a", "perfect"]],
  "bwv827-7": [[24, 3, "a", "half"], [36, 0, "a", "imperfect"], [50, 3, "a", "perfect"]],
  // D2154: Partita 4's, read bar by bar against the print.
  "bwv828-1": [[18, 0, "A", "perfect"], [33, 0, "A", "perfect"], [54, 0, "e", "perfect"], [72, 0, "b", "perfect"], [112, 0, "D", "perfect"]],
  "bwv828-2": [[24, 0, "A", "perfect"], [32, 0, "b", "half"], [56, 0, "D", "perfect"]],
  "bwv828-3": [[6, 0, "b", "imperfect"], [16, 0, "A", "perfect"], [25, 0, "e", "perfect"], [40, 0, "D", "perfect"]],
  "bwv828-4": [[16, 0, "A", "perfect"], [32, 0, "b", "perfect"], [52, 0, "D", "perfect"]],
  "bwv828-5": [[12, 0, "A", "perfect"], [20, 0, "b", "perfect"], [38, 0, "D", "perfect"]],
  "bwv828-6": [[8, 0, "D", "half"], [20, 0, "b", "perfect"], [28, 0, "D", "perfect"]],
  "bwv828-7": [[48, 0, "A", "perfect"], [66, 0, "b", "imperfect"], [70, 0, "e", "imperfect"], [96, 0, "D", "perfect"]],
  "bwv829-1": [[17, 0, "D", "imperfect"], [41, 0, "e", "imperfect"], [65, 0, "C", "imperfect"], [95, 0, "G", "perfect"]],
  "bwv829-2": [[12, 0, "D", "perfect"], [20, 2, "e", "perfect"], [28, 0, "G", "perfect"]],
  "bwv829-3": [[16, 0, "D", "half"], [32, 0, "D", "perfect"], [40, 0, "e", "half"], [48, 0, "e", "perfect"], [64, 0, "G", "perfect"]],
  "bwv829-4": [[4, 0, "G", "half"], [8, 1, "G", "imperfect"], [16, 0, "D", "perfect"], [20, 0, "e", "half"], [28, 0, "e", "perfect"], [34, 0, "G", "half"], [40, 0, "G", "perfect"]],
  "bwv829-5": [[12, 2, "D", "perfect"], [20, 2, "a", "imperfect"], [32, 1, "e", "perfect"], [52, 2, "G", "perfect"]],
  "bwv829-6": [[8, 0, "G", "imperfect"], [16, 0, "D", "perfect"], [20, 0, "e", "imperfect"], [32, 0, "a", "imperfect"], [48, 0, "G", "perfect"]],
  "bwv829-7": [[32, 1.5, "D", "perfect"], [48, 0, "e", "imperfect"], [64, 1.5, "G", "perfect"]],
  // D2160: Partita 6's, read bar by bar against the print.
  "bwv830-1": [[26, 2, "e", "perfect"], [67, 0, "a", "imperfect"], [89, 0, "b", "perfect"], [108, 2, "e", "perfect"]],
  "bwv830-2": [[8, 0, "B", "perfect"], [14, 0, "a", "perfect"], [20, 0, "e", "perfect"]],
  "bwv830-3": [[18, 0, "e", "perfect"], [38, 0, "G", "perfect"], [54, 0, "B", "perfect"], [74, 0, "a", "perfect"], [99, 0, "C", "perfect"], [116, 0, "e", "perfect"]],
  "bwv830-4": [[12, 0, "e", "half"], [20, 0, "G", "perfect"], [28, 0, "e", "perfect"], [32, 0, "e", "perfect"]],
  "bwv830-5": [[4, 1, "e", "half"], [12, 1, "B", "perfect"], [24, 0, "a", "perfect"], [36, 1, "e", "perfect"]],
  "bwv830-6": [[12, 0, "G", "perfect"], [32, 1, "e", "perfect"]],
  "bwv830-7": [[15, 4, "b", "perfect"], [18, 4, "e", "perfect"], [24, 4, "e", "half"], [35, 4, "C", "imperfect"], [47, 0, "e", "perfect"], [52, 4, "e", "perfect"]],
  "bwv831-1": [[20, 0, "F#", "perfect"], [47, 0, "b", "perfect"], [59, 0, "D", "perfect"], [77, 0, "f#", "perfect"], [89, 0, "A", "perfect"], [104, 0, "e", "perfect"], [144, 0, "b", "perfect"], [152, 0, "D", "imperfect"], [163, 0, "b", "perfect"]],
  "bwv831-2": [[12, 0, "F#", "perfect"], [18, 0, "D", "perfect"], [24, 0, "b", "perfect"]],
  "bwv831-3": [[8, 0, "D", "perfect"], [12, 0, "A", "imperfect"], [16, 0, "f#", "perfect"], [24, 0, "b", "perfect"]],
  "bwv831-4": [[8, 0, "A", "perfect"], [16, 0, "e", "perfect"], [24, 0, "D", "perfect"]],
  "bwv831-5": [[8, 0, "b", "half"], [16, 0, "D", "perfect"], [20, 0, "A", "imperfect"], [32, 0, "b", "perfect"]],
  "bwv831-6": [[8, 0, "B", "half"], [16, 0, "g#", "perfect"], [24, 0, "B", "perfect"]],
  "bwv831-7": [[12, 0, "F#", "perfect"], [16, 0, "e", "perfect"], [24, 0, "b", "half"], [28, 0, "b", "perfect"]],
  "bwv831-8": [[12, 0, "f#", "perfect"], [16, 0, "A", "perfect"], [24, 0, "b", "perfect"]],
  "bwv831-9": [[12, 0, "F#", "perfect"], [20, 0, "A", "perfect"], [28, 0, "b", "perfect"]],
  "bwv831-10": [[16, 0, "F#", "perfect"], [28, 0, "D", "perfect"], [36, 0, "b", "half"], [48, 0, "b", "perfect"]],
  "bwv831-11": [[22, 0, "f#", "perfect"], [32, 0, "F#", "perfect"], [54, 0, "e", "perfect"], [72, 0, "b", "perfect"]],
};
function readCadences(id: string, bars: { n: number; on: number }[], found: TouchCadence[]): TouchCadence[] {
  return (
    CADENCES_READ[id]?.map(([bar, at, key, kind]) => {
      const b = bars.find((x) => x.n === bar);
      if (!b) throw new Error(`${id}: no bar ${bar} for a cadence`);
      return { on: b.on + at * TPQ, bar, key, kind };
    }) ?? found
  );
}

/**
 * D1540, THE KEYBOARD SUITES, BATCH 1 (D1501; the developer view only: the MORE tab behind the unlock): the English Suites BWV 806-811, the French
 * Suites BWV 812-817, the Partitas BWV 825-830, every movement, from MuseScore user verits99's whole-suite files (PDMX, CC0;
 * data/sources/bach-<bwv>/SOURCE.md). The list is tools/touch/suite-specs.json, written by tools/suites/make_suite_specs.py from the sources
 * pass's manifests: each movement put together as the print plays it once through (each half from its first pass, the bars that differ between
 * the passes from the second), the written-out da capo copies left out (the REPEAT button and the da capo are the game's); each hand one voice;
 * the notes are the file's, none added. PROVISIONAL UNTIL THE ORNAMENT CHECK: the file's written-out ornaments sound as written, the print's
 * signs not yet put in; no piece reaches players before that check (D1501).
 */
type SuiteRow = {
  id: string; bwv: string; suiteNo: number; kind: string; number: number; movement: string; key: string; keyWords: string; xml: string;
  xmlUrl: string; xmlUser: string; xmlId: number; ranges: [number, number, number?][]; voices: string[]; voiceNames: string[]; pickup: boolean;
  P: number; bar: number; meter?: string; repeats: NonNullable<Spec["repeats"]>; bars: number; flags: string[]; rebar?: Rebar;
};
const SUITE_ROWS: SuiteRow[] = JSON.parse(readFileSync(new URL("./suite-specs.json", import.meta.url), "utf8"));
/** D1730: the movements split into their real voices (tools/touch/suite-voices.ts writes this file): id -> {names, playable?}; the notes' lines are in data/sources/bach-<bwv>/pdmx/<id>-voices.json. */
const SUITE_SPLIT: Record<string, { names: string[]; playable?: number[] }> = existsSync(new URL("./suite-voices.json", import.meta.url)) ? JSON.parse(readFileSync(new URL("./suite-voices.json", import.meta.url), "utf8")) : {};
/** Dnew-data-fixes-dec7-3: the metres the files leave unmarked (label only, no note moves): the Ouverture's fugue in 9/8 from bar 36; the Sinfonia's 3/4 from bar 30. */
const SUITE_METERS: Record<string, { bar: number; meter: string }[]> = {
  "bwv828-1": [{ bar: 1, meter: "2/2" }, { bar: 18, meter: "9/8" }],
  "bwv831-1": [{ bar: 1, meter: "2/2" }, { bar: 20, meter: "6/8" }, { bar: 144, meter: "2/2" }],
  "bwv826-1": [{ bar: 1, meter: "4/4" }, { bar: 30, meter: "3/4" }],
};
/** D2099: the first endings the print writes otherwise than the second (Gavotte I: the bass falls back to G minor, C B flat A, where the second time it climbs on, F G A). */
const SUITE_FIRST_ENDINGS: Record<string, Spec["firstEndings"]> = {
  "bwv806-8": [{ repeat: 0, use: 372, of: 388 }], // D2117: bar 1's left hand, which the print brings in the second time only, is there both times
  "bwv807-5": [{ repeat: 0, use: 344, of: 368 }],
  "bwv807-7": [{ repeat: 0, use: 573, of: 607 }, { repeat: 1, use: 647, of: 687 }], // D2114: a repeat takes up at bar 35 (left hand C2, where the print's first ending has E3 F3 G3 leading in)
  "bwv808-5": [{ repeat: 0, use: 385, of: 393 }],
  "bwv809-5": [{ repeat: 0, use: 264, of: 280 }, { repeat: 1, use: 296, of: 312 }],
  "bwv809-6": [{ repeat: 0, use: 320, of: 328 }, { repeat: 1, use: 352, of: 376 }],
  "bwv810-2": [{ repeat: 0, use: 169, of: 181 }],
  "bwv811-5": [{ repeat: 0, use: 367, of: 375 }, { repeat: 1, use: 391, of: 407 }],
  "bwv811-6": [{ repeat: 0, use: 416, of: 424 }],
  "bwv811-7": [{ repeat: 0, use: 481, of: 489 }, { repeat: 1, use: 505, of: 521 }],
  "bwv812-4": [{ repeat: 0, use: 156, of: 164 }],
  "bwv813-4": [{ repeat: 0, use: 206, of: 210 }],
  "bwv813-5": [{ repeat: 0, use: 243, of: 251 }],
  "bwv814-5": [{ repeat: 0, use: 237, of: 253 }],
  "bwv815-4": [{ repeat: 0, use: 172, of: 180 }], // D2135: bar 1's left hand E flat, which the print brings in the second time only, is there both times (D2095)
  "bwv825-5": [{ repeat: 0, use: 321, of: 337 }, { repeat: 1, use: 359, of: 381 }],
  "bwv815-5": [{ repeat: 0, use: 217, of: 225 }, { repeat: 1, use: 233, of: 241 }],
  "bwv815-6": [{ repeat: 0, use: 248, of: 254 }],
  "bwv827-5": [{ repeat: 0, use: 340, of: 356 }],
  "bwv830-4": [{ repeat: 1, use: 423, of: 439 }],
  "bwv830-6": [{ repeat: 0, use: 529, of: 541 }], // D2159: the bass leads back with A B the first time, with D B the second
  "bwv831-7": [{ repeat: 0, use: 566, of: 578 }, { repeat: 1, use: 594, of: 610 }], // D2162
  "bwv831-8": [{ repeat: 0, use: 622, of: 634 }, { repeat: 1, use: 646, of: 658 }],
  "bwv831-11": [{ repeat: 0, use: 890, of: 891 }],
};
/**
 * D2103: the line a movement offers the player first, where the easiest line (voice-ease.ts) may be a filling one: the tune. The Gigue too, though
 * it is a fugue and D369 would offer the second voice to enter: the middle voice is silent for the last 16 of its 44 bars. So with 809's: its middle voice is written in bars 3 to 8 only. Suite by suite, as each is taken up.
 */
const SUITE_FIRST_PART: Record<string, number> = { "bwv806-1": 0, "bwv806-2": 0, "bwv806-3": 0, "bwv806-4": 0, "bwv806-5": 0, "bwv806-6": 0, "bwv806-7": 0, "bwv806-8": 0, "bwv806-10": 0,
  "bwv807-1": 0, "bwv807-2": 0, "bwv807-3": 0, "bwv807-4": 0, "bwv807-5": 0, "bwv807-7": 0,
  "bwv808-1": 0, "bwv808-2": 0, "bwv808-3": 0, "bwv808-4": 0, "bwv808-5": 0, "bwv808-7": 0,
  "bwv809-1": 0, "bwv809-2": 0, "bwv809-3": 0, "bwv809-4": 0, "bwv809-5": 0, "bwv809-7": 0,
  "bwv810-1": 0, "bwv810-2": 0, "bwv810-3": 0, "bwv810-4": 0, "bwv810-5": 0, "bwv810-7": 0,
  "bwv811-1": 0, "bwv811-2": 0, "bwv811-3": 0, "bwv811-4": 0, "bwv811-5": 0, "bwv811-6": 0, "bwv811-8": 0,
  "bwv812-1": 0, "bwv812-2": 0, "bwv812-3": 0, "bwv812-4": 0, "bwv812-6": 0,
  "bwv813-1": 0, "bwv813-2": 0, "bwv813-3": 0, "bwv813-4": 0, "bwv813-5": 0, "bwv813-6": 0,
  "bwv814-1": 0, "bwv814-2": 0, "bwv814-3": 0, "bwv814-4": 0, "bwv814-5": 0, "bwv814-7": 0,
  "bwv815-1": 0, "bwv815-2": 0, "bwv815-3": 0, "bwv815-4": 0, "bwv815-5": 0, "bwv815-6": 0, "bwv815-7": 0,
  "bwv816-1": 0, "bwv816-2": 0, "bwv816-3": 0, "bwv816-4": 0, "bwv816-5": 0, "bwv816-6": 0, "bwv816-7": 0,
  "bwv817-1": 0, "bwv817-2": 0, "bwv817-3": 0, "bwv817-4": 0, "bwv817-5": 0, "bwv817-6": 0, "bwv817-7": 0, "bwv817-8": 0,
  "bwv825-1": 0, "bwv825-2": 0, "bwv825-3": 0, "bwv825-4": 0, "bwv825-5": 0, "bwv825-7": 0,
  "bwv826-1": 0, "bwv826-2": 0, "bwv826-3": 0, "bwv826-4": 0, "bwv826-5": 0, "bwv826-6": 0,
  "bwv827-1": 0, "bwv827-2": 0, "bwv827-3": 0, "bwv827-4": 0, "bwv827-5": 0, "bwv827-6": 0, "bwv827-7": 0,
  "bwv828-1": 0, "bwv828-2": 0, "bwv828-3": 0, "bwv828-4": 0, "bwv828-5": 0, "bwv828-6": 0, "bwv828-7": 0,
  "bwv829-1": 0, "bwv829-2": 0, "bwv829-3": 0, "bwv829-4": 0, "bwv829-5": 0, "bwv829-6": 0, "bwv829-7": 0,
  "bwv830-1": 0, "bwv830-2": 0, "bwv830-3": 0, "bwv830-4": 0, "bwv830-5": 0, "bwv830-6": 0, "bwv830-7": 0,
  "bwv831-1": 0, "bwv831-2": 0, "bwv831-3": 0, "bwv831-5": 0, "bwv831-7": 0, "bwv831-8": 0, "bwv831-10": 0, "bwv831-11": 0 };
const SUITES_B1: Spec[] = SUITE_ROWS.map((r): Spec => ({
  id: r.id,
  collection: "suite",
  number: r.number,
  title: r.bwv === "831" ? `French Overture in B minor, BWV 831, ${r.movement}` : `${r.kind} ${r.kind === "Partita" ? "" : "Suite "}No. ${r.suiteNo} in ${r.keyWords}, ${r.movement}`,
  short: r.movement.toUpperCase(),
  bwv: r.bwv,
  key: r.key,
  dir: `bach-${r.bwv}`,
  mutopia: 0,
  xml: r.xml,
  xmlDir: "pdmx",
  page: r.xmlUrl,
  xmlByIndex: true,
  xmlPrint: true,
  ...(r.pickup ? { xmlPickup: true as const } : {}),
  xmlRanges: r.ranges,
  ...(r.rebar ? { xmlRebar: r.rebar } : {}),
  ...(r.meter ?? (r.id === "bwv811-4" || r.id === "bwv812-2" ? "3/2" /* D2123, D2126: the print; the file marks 6/4 */ : "") ? { xmlMeter: r.meter ?? "3/2" } : {}),
  ...(SUITE_SPLIT[r.id] ? { xmlVoiceMap: `${r.id}-voices.json` } : { xmlVoices: r.voices }),
  keepOrnaments: true,
  ...(existsSync(`${SRC}bach-${r.bwv}/signs/print/edits.tsv`) ? { printEdits: true as const, bandOrnaments: true as const } : {}),
  ...(r.repeats.length ? { repeats: r.repeats } : {}),
  ...(SUITE_FIRST_ENDINGS[r.id] ? { firstEndings: SUITE_FIRST_ENDINGS[r.id] } : {}),
  ...(SUITE_METERS[r.id] ? { meters: SUITE_METERS[r.id] } : {}),
  voiceNames: SUITE_SPLIT[r.id]?.names ?? r.voiceNames,
  playable: SUITE_SPLIT[r.id]?.playable ?? (SUITE_SPLIT[r.id]?.names ?? r.voices).map((_, i) => i),
  ...(r.id in SUITE_FIRST_PART ? { defaultVoice: SUITE_FIRST_PART[r.id] } : {}),
  entries: false,
  credit: `PDMX · MUSESCORE SCORE ${r.xmlId} BY ${r.xmlUser.toUpperCase()} · CC0 · ${existsSync(`${SRC}bach-${r.bwv}/signs/print/edits.tsv`) ? "READ AGAINST THE BACH-GESELLSCHAFT PRINT" : "PROVISIONAL UNTIL ORNAMENT CHECK"}`,
}));

/**
 * D1087-D1091, THE MASS IN B MINOR, BWV 232 (data/sources/mass-b-minor/SOURCE.md; docs/research/MASS-IN-B-MINOR.md): kuwitt's
 * CC0 full score (four files, 27 movements), each movement cut out by the file's measures (the bar numbers restart at each);
 * its invisible notes read as rests and its parts' transpositions applied (D1087); the continuo once (the file writes it
 * twice); the instruments doubling the voices as band-only voices on BAROQUE BAND's instruments under SOLO VOICES (D1088);
 * the Latin words in the music box (D1090). First slice: Kyrie II (D1091); D1092: Gratias (no. 7) and Dona nobis pacem (no. 27), nine lines each (four voices, three trumpets, timpani, continuo).
 */
const MASS_CREDIT = "MASS IN B MINOR: KUWITT (MUSESCORE, 2017, AFTER THE BACH-GESELLSCHAFT) · CC0";
const MASS_FIRST: Spec[] = [
  {
    // D1096, THE FIRST BIG CHORUS (the prototype of families, colours, legend, seats and the phone's order for ten lines or more):
    // Kyrie eleison I, 4/4, 126 bars; the first four are Adagio, then the long fugue, Largo ed uno poco piano (the tempo map, data/tempi/tempo-maps.json).
    // Thirteen independent lines in the file's score order, the continuo last: Flauto II, Oboe d'amore I-II, Fagotto I, Violino I-II, Viola,
    // Soprano I-II, Alto, Tenore, Basso, Continuo. Flauto I is 95.5% the same notes as Oboe d'amore I (a doubling, D1088: silent on every sound
    // for now); Flauto II (88.9% Oboe d'amore II's), Oboe d'amore II and Fagotto I (88% the continuo's) are under the 90% line: lines of their
    // own. Left out as exact copies (test/d1096-big-chorus.test.ts): Fagotto II (part 13, identical to Fagotto I) and the continuo's second copy (39).
    id: "bwv232-01",
    collection: "mass",
    number: 1,
    title: "Mass in B minor, BWV 232: 1. Kyrie eleison I",
    short: "KYRIE I",
    bwv: "232/1",
    key: "b",
    dir: "mass-b-minor",
    xmlDir: "pdmx",
    mutopia: 0,
    xml: "4266076.mxl",
    xmlRead: { hidden: "rest", partTranspose: true },
    xmlParts: [6, 7, 8, 12, 15, 16, 17, 24, 25, 26, 29, 31, 38],
    xmlVoices: ["6:1:1", "7:1:1", "8:1:1", "12:1:1", "15:1:1", "16:1:1", "17:1:1", "24:1:1", "25:1:1", "26:1:1", "29:1:1", "31:1:1", "38:1:1"],
    xmlRanges: [[1, 126]],
    xmlByIndex: true,
    keepOrnaments: true,
    doublings: [{ part: 5, of: 1 }],
    doublingDb: 6,
    page: "https://musescore.com/user/660611/scores/4266076",
    voiceNames: ["Flauto II", "Oboe d'amore I", "Oboe d'amore II", "Fagotto I", "Violino I", "Violino II", "Viola", "Soprano I", "Soprano II", "Alto", "Tenore", "Basso", "Continuo"],
    entries: true,
    // The long fugue's subject, 26 notes from Oboe d'amore I's bar 5 (the tenor's at bar 30 is the same notes), and its answer, Oboe d'amore II's from bar 7 (the alto's at bar 32);
    // the finders alone take the Adagio's chord statement of the first bar instead (four entries, none of the fugue).
    theme: { subject: [1, 5, 26], answer: [2, 7, 26] },
    // The five sung voices and every instrument line (all of them lively: eighths and sixteenths throughout, the continuo's too: not even quarters).
    playable: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    defaultVoice: 9,
    credit: MASS_CREDIT,
  },
  {
    id: "bwv232-03",
    collection: "mass",
    number: 3,
    title: "Mass in B minor, BWV 232: 3. Kyrie eleison II",
    short: "KYRIE II",
    bwv: "232/3",
    key: "f#",
    dir: "mass-b-minor",
    xmlDir: "pdmx",
    mutopia: 0,
    xml: "4266076.mxl",
    xmlRead: { hidden: "rest", partTranspose: true },
    // Soprano, Alto, Tenore, Basso, Continuo (the first of its two identical copies).
    xmlParts: [23, 26, 29, 31, 38],
    xmlVoices: ["23:1:1", "26:1:1", "29:1:1", "31:1:1", "38:1:1"],
    xmlRanges: [[212, 270]],
    xmlByIndex: true,
    keepOrnaments: true,
    // Flutes I-II, oboe d'amore I and violins I with the soprano; oboe d'amore II and violins II with the alto; the viola
    // with the tenor; bassoon I with the bass (bassoon II, in unison with it throughout, its copy: test/d1091-kyrie-ii.test.ts).
    doublings: [
      { part: 5, of: 0 },
      { part: 6, of: 0 },
      { part: 7, of: 0 },
      { part: 8, of: 1 },
      { part: 15, of: 0 },
      { part: 16, of: 1 },
      { part: 17, of: 2 },
      { part: 12, of: 3 },
    ],
    doublingDb: 6,
    page: "https://musescore.com/user/660611/scores/4266076",
    voiceNames: ["Soprano", "Alto", "Tenore", "Basso", "Continuo"],
    entries: true,
    playable: [0, 1, 2, 3, 4],
    defaultVoice: 1,
    credit: MASS_CREDIT,
  },
  {
    id: "bwv232-07",
    collection: "mass",
    number: 7,
    title: "Mass in B minor, BWV 232: 7. Gratias agimus tibi",
    short: "GRATIAS",
    bwv: "232/7",
    key: "D",
    dir: "mass-b-minor",
    xmlDir: "pdmx",
    mutopia: 0,
    xml: "4266076.mxl",
    xmlRead: { hidden: "rest", partTranspose: true },
    // D1092: Soprano, Alto, Tenore, Basso, Tromba I-III, Timpani (both transposing, +2), Continuo (the first of its two identical copies);
    // each part a single layer (staff 1, voice 1).
    xmlParts: [23, 26, 29, 31, 1, 2, 3, 4, 38],
    xmlVoices: ["23:1:1", "26:1:1", "29:1:1", "31:1:1", "1:1:1", "2:1:1", "3:1:1", "4:1:1", "38:1:1"],
    xmlRanges: [[510, 555]],
    xmlByIndex: true,
    keepOrnaments: true,
    // Flutes I-II, oboe I and violins I with the soprano; oboe II and violins II with the alto; the viola with the tenor; bassoon I with the continuo (bassoon II and the continuo's second copy are copies, left out: test/d1092-gratias-dona.test.ts).
    doublings: [
      { part: 5, of: 0 },
      { part: 6, of: 0 },
      { part: 9, of: 0 },
      { part: 15, of: 0 },
      { part: 10, of: 1 },
      { part: 16, of: 1 },
      { part: 17, of: 2 },
      { part: 12, of: 8 },
    ],
    doublingDb: 6,
    page: "https://musescore.com/user/660611/scores/4266076",
    voiceNames: ["Soprano", "Alto", "Tenore", "Basso", "Tromba I", "Tromba II", "Tromba III", "Timpani", "Continuo"],
    entries: true,
    // The four voices, Tromba I and the continuo; trumpets II-III and the timpani are sparse lines (not offered as the player's part).
    playable: [0, 1, 2, 3, 4, 8],
    defaultVoice: 1,
    credit: MASS_CREDIT,
  },
  {
    id: "bwv232-27",
    collection: "mass",
    number: 27,
    title: "Mass in B minor, BWV 232: 27. Dona nobis pacem",
    short: "DONA NOBIS PACEM",
    bwv: "232/27",
    key: "D",
    dir: "mass-b-minor",
    xmlDir: "pdmx",
    mutopia: 0,
    xml: "4822207.mxl",
    xmlRead: { hidden: "rest", partTranspose: true },
    // D1092: Soprano, Alto, Tenore, Basso, Tromba I-III, Timpani (both transposing, +2), Continuo (the first of its two identical copies);
    // each part a single layer (staff 1, voice 1).
    xmlParts: [23, 26, 29, 31, 1, 2, 3, 4, 38],
    xmlVoices: ["23:1:1", "26:1:1", "29:1:1", "31:1:1", "1:1:1", "2:1:1", "3:1:1", "4:1:1", "38:1:1"],
    xmlRanges: [[406, 451]],
    xmlByIndex: true,
    keepOrnaments: true,
    // Flute I, oboe I and violins I with the soprano; flute II, oboe II and violins II with the alto; the viola with the tenor (no bassoons in this file's Dona; the continuo's second copy left out: test/d1092-gratias-dona.test.ts).
    doublings: [
      { part: 5, of: 0 },
      { part: 9, of: 0 },
      { part: 15, of: 0 },
      { part: 6, of: 1 },
      { part: 10, of: 1 },
      { part: 16, of: 1 },
      { part: 17, of: 2 },
    ],
    doublingDb: 6,
    page: "https://musescore.com/user/660611/scores/4822207",
    voiceNames: ["Soprano", "Alto", "Tenore", "Basso", "Tromba I", "Tromba II", "Tromba III", "Timpani", "Continuo"],
    entries: true,
    // The four voices, Tromba I and the continuo; trumpets II-III and the timpani are sparse lines (not offered as the player's part).
    playable: [0, 1, 2, 3, 4, 8],
    defaultVoice: 1,
    credit: MASS_CREDIT,
  },
];

/**
 * D1094, THE ARIAS AND THE SMALLER CHORUSES (the Mass's movements of at most nine independent lines), each a piece of its own: the same
 * file, reader and credit as above; `range` the file's measures by index; the lines by the file's part numbers in score order (kuwitt's
 * file, top to bottom), the continuo last (part 38; part 39 is its identical second copy, left out); a part that is the same notes as
 * another (colla parte: oboes d'amore with the violins, the second violins of Et incarnatus) a doubling, silent on every sound as D1092's
 * (no line-up seats them); an exact copy of another part (the violins in unison in Christe and Agnus Dei) left out, as the continuo's
 * copy is (test/d1094-mass-arias.test.ts). A movement that begins with an upbeat is numbered from bar 0 as the print numbers it (xmlPrint, xmlPickup).
 * Not imported: Qui tollis (no. 9, eleven lines) and Crucifixus (no. 17, ten): more than nine, to come with the big choruses (D1093).
 */
interface MassMovement {
  n: number;
  name: string;
  short: string;
  key: string;
  file: "4266076.mxl" | "4522056.mxl" | "4745926.mxl" | "4822207.mxl";
  range: [number, number];
  /** D1100: the id's letter where a movement is two pieces ("b": bwv232-22b, the Pleni sunt coeli). */
  idSuffix?: string;
  /** D1100: the print's number of the bar before the first (the movement is the tail of a larger one: Et in terra pax 100, the Pleni 47). */
  barBase?: number;
  /** D1100: a part's layers where they are not "staff 1, voice 1" alone (a note of another voice written in the same staff: Cum Sancto's Tromba I). */
  layers?: Record<number, string>;
  /** D1100: the fugue's subject and answer by hand (Spec.theme), where the finder misses it. */
  theme?: Spec["theme"];
  /** The first measure holds an upbeat alone (the print's bar 0). */
  pickup?: true;
  /** Part numbers and names of the lines, in score order, the continuo last. */
  lines: [part: number, name: string][];
  doublings?: { part: number; of: number }[];
  playable: number[];
  defaultVoice: number;
  entries: boolean;
}
const massMovement = (m: MassMovement): Spec => ({
  id: `bwv232-${String(m.n).padStart(2, "0")}${m.idSuffix ?? ""}`,
  collection: "mass",
  number: m.n,
  title: `Mass in B minor, BWV 232: ${m.n}. ${m.name}`,
  short: m.short,
  bwv: `232/${m.n}`,
  key: m.key,
  dir: "mass-b-minor",
  xmlDir: "pdmx",
  mutopia: 0,
  xml: m.file,
  xmlRead: { hidden: "rest", partTranspose: true },
  // D1094: each part a single layer (staff 1, voice 1: the file's notes in the bars, none dropped: test/d1094-mass-arias.test.ts).
  xmlParts: m.lines.map((l) => l[0]),
  xmlVoices: m.lines.map((l) => m.layers?.[l[0]] ?? `${l[0]}:1:1`),
  xmlRanges: [m.range],
  xmlByIndex: true,
  ...(m.barBase ? { xmlBarBase: m.barBase } : {}),
  ...(m.theme ? { theme: m.theme } : {}),
  ...(m.pickup ? { xmlPrint: true as const, xmlPickup: true as const } : {}),
  keepOrnaments: true,
  ...(m.doublings ? { doublings: m.doublings, doublingDb: 6 } : {}),
  page: `https://musescore.com/user/660611/scores/${m.file.replace(".mxl", "")}`,
  voiceNames: m.lines.map((l) => l[1]),
  entries: m.entries,
  playable: m.playable,
  defaultVoice: m.defaultVoice,
  credit: MASS_CREDIT,
});
// D1094 (Et in unum): oboe d'amore I is the same notes as violin I (100%), a doubling; oboe II only 89.6% violin II's (under the 90% rule): a voice of its own.
// D1094: entries true where the finder finds at least two (Benedictus and Agnus Dei: none, a violin obbligato over the voice: false).
const MASS_MOVEMENTS: MassMovement[] = [
  { n: 2, name: "Christe eleison", short: "CHRISTE", key: "D", file: "4266076.mxl", range: [127, 211], lines: [[15, "Violino I"], [18, "Soprano I"], [19, "Soprano II"], [38, "Continuo"]], playable: [0, 1, 2, 3], defaultVoice: 1, entries: true },
  { n: 6, name: "Laudamus te", short: "LAUDAMUS TE", key: "A", file: "4266076.mxl", range: [447, 509], pickup: true, lines: [[14, "Violino solo"], [15, "Violino I"], [16, "Violino II"], [17, "Viola"], [19, "Soprano II"], [38, "Continuo"]], playable: [0, 1, 2, 3, 4, 5], defaultVoice: 4, entries: true },
  { n: 8, name: "Domine Deus", short: "DOMINE DEUS", key: "G", file: "4266076.mxl", range: [556, 650], lines: [[5, "Flauto traverso"], [15, "Violino I"], [16, "Violino II"], [17, "Viola"], [18, "Soprano I"], [21, "Tenore"], [38, "Continuo"]], playable: [0, 1, 2, 3, 4, 5, 6], defaultVoice: 4, entries: true },
  { n: 10, name: "Qui sedes ad dexteram Patris", short: "QUI SEDES", key: "b", file: "4266076.mxl", range: [702, 788], pickup: true, lines: [[7, "Oboe d'amore"], [15, "Violino I"], [16, "Violino II"], [17, "Viola"], [20, "Alto"], [38, "Continuo"]], playable: [0, 1, 2, 3, 4, 5], defaultVoice: 4, entries: true },
  { n: 11, name: "Quoniam tu solus sanctus", short: "QUONIAM", key: "D", file: "4266076.mxl", range: [789, 915], lines: [[0, "Corno da caccia"], [12, "Fagotto I"], [13, "Fagotto II"], [22, "Basso"], [38, "Continuo"]], playable: [0, 1, 2, 3, 4], defaultVoice: 3, entries: true },
  // The Credo is in A mixolydian, written with D major's signature: the key D (the signature's, for the ornaments' scale).
  { n: 13, name: "Credo in unum Deum", short: "CREDO", key: "D", file: "4522056.mxl", range: [1, 45], lines: [[15, "Violino I"], [16, "Violino II"], [24, "Soprano I"], [25, "Soprano II"], [26, "Alto"], [29, "Tenore"], [31, "Basso"], [38, "Continuo"]], playable: [0, 1, 2, 3, 4, 5, 6], defaultVoice: 4, entries: true },
  { n: 15, name: "Et in unum Dominum", short: "ET IN UNUM", key: "G", file: "4522056.mxl", range: [130, 209], lines: [[8, "Oboe d'amore II"], [15, "Violino I"], [16, "Violino II"], [17, "Viola"], [18, "Soprano I"], [20, "Alto"], [38, "Continuo"]], doublings: [{ part: 7, of: 1 }], playable: [0, 1, 2, 3, 4, 5, 6], defaultVoice: 4, entries: true },
  { n: 16, name: "Et incarnatus est", short: "ET INCARNATUS", key: "b", file: "4522056.mxl", range: [210, 258], lines: [[15, "Violino I"], [24, "Soprano I"], [25, "Soprano II"], [26, "Alto"], [29, "Tenore"], [31, "Basso"], [38, "Continuo"]], doublings: [{ part: 16, of: 0 }], playable: [0, 1, 2, 3, 4, 5], defaultVoice: 3, entries: true },
  { n: 19, name: "Et in Spiritum sanctum", short: "ET IN SPIRITUM", key: "A", file: "4522056.mxl", range: [443, 586], lines: [[7, "Oboe d'amore I"], [8, "Oboe d'amore II"], [22, "Basso"], [38, "Continuo"]], playable: [0, 1, 2, 3], defaultVoice: 2, entries: true },
  { n: 20, name: "Confiteor unum baptisma", short: "CONFITEOR", key: "f#", file: "4522056.mxl", range: [587, 731], lines: [[24, "Soprano I"], [25, "Soprano II"], [26, "Alto"], [29, "Tenore"], [31, "Basso"], [38, "Continuo"]], playable: [0, 1, 2, 3, 4, 5], defaultVoice: 2, entries: true },
  { n: 24, name: "Benedictus", short: "BENEDICTUS", key: "b", file: "4822207.mxl", range: [150, 207], pickup: true, lines: [[14, "Violino solo"], [21, "Tenore"], [38, "Continuo"]], playable: [0, 1, 2], defaultVoice: 1, entries: false },
  { n: 26, name: "Agnus Dei", short: "AGNUS DEI", key: "g", file: "4822207.mxl", range: [357, 405], lines: [[15, "Violino I"], [20, "Alto"], [38, "Continuo"]], playable: [0, 1, 2], defaultVoice: 1, entries: false },
];
const MASS_D1094: Spec[] = MASS_MOVEMENTS.map(massMovement);

/**
 * D1100, THE REMAINING CHORUSES (the Mass complete): Gloria (4), Et in terra pax (5), Qui tollis (9), Cum Sancto (12), Patrem (14), Crucifixus (17),
 * Et resurrexit (18), Et expecto (21), Sanctus and Pleni sunt coeli (22, two pieces), Osanna (23): ten to twenty lines each, so each has the
 * big-chorus design of D1096 (families, colours, legend, seats, the phone's order). Cut from kuwitt's files by measure as the others (the part
 * numbers are the file's, in score order, the continuo last); a part that is the same notes as an exact copy of another is read once, a part
 * 90% or more another's a doubling (D1088, silent on every sound for now: where two parts are each other's 90%, the woodwind of the pair
 * the doubling, the violins and the voices kept). Every copy and doubling is proved in test/d1097-mass-choruses.test.ts. The Osanna written
 * out again (no. 25, file measures 208-356) is the same music to the note and the word (the test proves it): counted once (D1089), not made.
 *
 * The time signature changes inside two stretches of the file (Gloria 3/8 into Et in terra pax 4/4; the Sanctus's 4/4 into the Pleni sunt coeli's
 * 3/8): the game carries one metre to a piece (its bar lines, beat and grid are one bar length), so each is cut at the change into two pieces, as
 * BWV 228's two halves; the bars keep the print's numbers (Et in terra pax from 101, the Pleni from 48: `barBase`).
 */
const MASS_CHORUSES: MassMovement[] = [
  // Part 1 file. Gloria: 3/8, 100 bars. Flute I 98.9% oboe I's notes (the pair a doubling: the flute), flute II exactly oboe II (a copy, left out), bassoon I
  // 100% the continuo's (a doubling), bassoon II exactly bassoon I (a copy).
  { n: 4, name: "Gloria in excelsis Deo", short: "GLORIA", key: "D", file: "4266076.mxl", range: [271, 370],
    lines: [[1, "Tromba I"], [2, "Tromba II"], [3, "Tromba III"], [4, "Timpani"], [9, "Oboe I"], [10, "Oboe II"], [15, "Violino I"], [16, "Violino II"], [17, "Viola"], [24, "Soprano I"], [25, "Soprano II"], [26, "Alto"], [29, "Tenore"], [31, "Basso"], [38, "Continuo"]],
    doublings: [{ part: 5, of: 4 }, { part: 12, of: 14 }], playable: [0, 1, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], defaultVoice: 11, entries: true },
  // Et in terra pax: 4/4, bars 101-176 of the print. The flutes are exactly the oboes (copies, left out); bassoon II exactly bassoon I; bassoon I 87.4% the continuo's: a line.
  { n: 5, name: "Et in terra pax", short: "ET IN TERRA PAX", key: "D", file: "4266076.mxl", range: [371, 446], barBase: 100,
    lines: [[1, "Tromba I"], [2, "Tromba II"], [3, "Tromba III"], [4, "Timpani"], [9, "Oboe I"], [10, "Oboe II"], [12, "Fagotto I"], [15, "Violino I"], [16, "Violino II"], [17, "Viola"], [24, "Soprano I"], [25, "Soprano II"], [26, "Alto"], [29, "Tenore"], [31, "Basso"], [38, "Continuo"]],
    playable: [0, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], defaultVoice: 12, entries: true,
    // The finder reads the first notes of the oboes and violins (two, ten and six notes in different voices); the movement is a fugue on the voices' "et in terra pax" subject, here as Violino I's from bar 102 (twelve notes: the sopranos' at bar 101 follow a chord) and Oboe I's answer from bar 103; twelve notes: nine marks every sequence of its head, fifteen finds only the instruments).
    theme: { subject: [7, 102, 12], answer: [4, 103, 12] } },
  // Qui tollis: 3/4, an upbeat (bar 0), 50 bars; the cello and the continuo differ (the continuo's 70 notes are all in the cello's 148: a doubling), so the one bass line is named for both.
  { n: 9, name: "Qui tollis peccata mundi", short: "QUI TOLLIS", key: "b", file: "4266076.mxl", range: [651, 701], pickup: true,
    lines: [[5, "Flauto I"], [6, "Flauto II"], [15, "Violino I"], [16, "Violino II"], [17, "Viola"], [25, "Soprano II"], [26, "Alto"], [29, "Tenore"], [31, "Basso"], [37, "Violoncello e Continuo"]],
    doublings: [{ part: 38, of: 9 }], playable: [0, 1, 2, 3, 4, 5, 6, 7, 8], defaultVoice: 6, entries: true },
  // Cum Sancto Spiritu: 3/4, 128 bars. Flute I and oboe I 93% each other's (the flute the doubling), oboe II 90.3% flute II's (the oboe the doubling), both bassoons 92.6% the continuo's;
  // Tromba I's first note is written in a second voice of its staff (1:1:2).
  { n: 12, name: "Cum Sancto Spiritu", short: "CUM SANCTO", key: "D", file: "4266076.mxl", range: [916, 1043], layers: { 1: "1:1:1|1:1:2" },
    lines: [[1, "Tromba I"], [2, "Tromba II"], [3, "Tromba III"], [4, "Timpani"], [6, "Flauto II"], [9, "Oboe I"], [15, "Violino I"], [16, "Violino II"], [17, "Viola"], [24, "Soprano I"], [25, "Soprano II"], [26, "Alto"], [29, "Tenore"], [31, "Basso"], [38, "Continuo"]],
    doublings: [{ part: 5, of: 5 }, { part: 10, of: 4 }, { part: 12, of: 14 }, { part: 13, of: 14 }], playable: [0, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], defaultVoice: 11, entries: true,
    // The finder finds 107 statements of short figures; the fugue's subject, Soprano II's head (six notes of the sixteen) and Soprano I's answer at bar 3, is given.
    theme: { subject: [10, 1, 6], answer: [9, 3, 6] } },
  // Part 2 file. Patrem omnipotentem: 2/2, 84 bars; no doublings (oboe I and violin I 84-90% each other: lines of their own).
  { n: 14, name: "Patrem omnipotentem", short: "PATREM", key: "D", file: "4522056.mxl", range: [46, 129],
    lines: [[1, "Tromba I"], [2, "Tromba II"], [3, "Tromba III"], [4, "Timpani"], [9, "Oboe I"], [10, "Oboe II"], [15, "Violino I"], [16, "Violino II"], [17, "Viola"], [23, "Soprano"], [26, "Alto"], [29, "Tenore"], [31, "Basso"], [38, "Continuo"]],
    playable: [0, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], defaultVoice: 10, entries: true,
    // The finder finds two; the ritornello's head (Oboe I's first five notes, E-C#-A-F#-E), which the voices take up (Soprano at bar 2, Tenore at 9), and its return at bar 6.
    theme: { subject: [4, 1, 5], answer: [4, 6, 5] } },
  { n: 17, name: "Crucifixus", short: "CRUCIFIXUS", key: "e", file: "4522056.mxl", range: [259, 311],
    lines: [[5, "Flauto I"], [6, "Flauto II"], [15, "Violino I"], [16, "Violino II"], [17, "Viola"], [25, "Soprano II"], [26, "Alto"], [29, "Tenore"], [31, "Basso"], [38, "Continuo"]],
    playable: [0, 1, 2, 3, 4, 5, 6, 7, 8], defaultVoice: 6, entries: false },  // tried: the finder finds five (violin and flute figures); not a fugue (a chaconne on a ground bass): none
  { n: 18, name: "Et resurrexit", short: "ET RESURREXIT", key: "D", file: "4522056.mxl", range: [312, 442],
    lines: [[1, "Tromba I"], [2, "Tromba II"], [3, "Tromba III"], [4, "Timpani"], [5, "Flauto I"], [6, "Flauto II"], [9, "Oboe I"], [10, "Oboe II"], [15, "Violino I"], [16, "Violino II"], [17, "Viola"], [24, "Soprano I"], [25, "Soprano II"], [26, "Alto"], [29, "Tenore"], [31, "Basso"], [38, "Continuo"]],
    playable: [0, 1, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], defaultVoice: 13, entries: false }, // tried: the finder finds none
  // Et expecto resurrectionem: bar 1 is the Adagio's last chord (the voices and the continuo), the Vivace e Allegro begins at bar 2; 2/2 (the Confiteor's signature, not written again), 106 bars.
  // Oboe I and violin I 95% each other's (the oboe the doubling).
  { n: 21, name: "Et expecto resurrectionem", short: "ET EXPECTO", key: "D", file: "4522056.mxl", range: [732, 837],
    lines: [[1, "Tromba I"], [2, "Tromba II"], [3, "Tromba III"], [4, "Timpani"], [5, "Flauto I"], [6, "Flauto II"], [10, "Oboe II"], [15, "Violino I"], [16, "Violino II"], [17, "Viola"], [24, "Soprano I"], [25, "Soprano II"], [26, "Alto"], [29, "Tenore"], [31, "Basso"], [38, "Continuo"]],
    doublings: [{ part: 9, of: 7 }], playable: [0, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], defaultVoice: 12, entries: true },
  // Part 3 file. Sanctus: 4/4, bars 1-47 (the Pleni sunt coeli's 3/8 begins at bar 48).
  { n: 22, name: "Sanctus", short: "SANCTUS", key: "D", file: "4745926.mxl", range: [1, 47],
    lines: [[1, "Tromba I"], [2, "Tromba II"], [3, "Tromba III"], [4, "Timpani"], [9, "Oboe I"], [10, "Oboe II"], [11, "Oboe III"], [15, "Violino I"], [16, "Violino II"], [17, "Viola"], [24, "Soprano I"], [25, "Soprano II"], [27, "Alto I"], [28, "Alto II"], [29, "Tenore"], [31, "Basso"], [38, "Continuo"]],
    playable: [0, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], defaultVoice: 12, entries: false }, // not fugal: the finder's 18 are the chords' repeated thirds
  { n: 22, idSuffix: "b", barBase: 47, name: "Pleni sunt coeli", short: "PLENI SUNT COELI", key: "D", file: "4745926.mxl", range: [48, 168],
    lines: [[1, "Tromba I"], [2, "Tromba II"], [3, "Tromba III"], [4, "Timpani"], [9, "Oboe I"], [10, "Oboe II"], [11, "Oboe III"], [15, "Violino I"], [16, "Violino II"], [17, "Viola"], [24, "Soprano I"], [25, "Soprano II"], [27, "Alto I"], [28, "Alto II"], [29, "Tenore"], [31, "Basso"], [38, "Continuo"]],
    playable: [0, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], defaultVoice: 12, entries: true,
    // The finder takes whole passages as the subject; the fugato's subject is Tenore's twelve notes from bar 48 and its answer Alto II's from bar 54 (a fourth above).
    theme: { subject: [14, 48, 12], answer: [13, 54, 12] } },
  // Part 4 file. Osanna: 3/8, 149 bars, double choir (S I A I T I B I = parts 24, 27, 30, 32; S II A II T II B II = 33-36).
  { n: 23, name: "Osanna in excelsis", short: "OSANNA", key: "D", file: "4822207.mxl", range: [1, 149], pickup: true,
    lines: [[1, "Tromba I"], [2, "Tromba II"], [3, "Tromba III"], [4, "Timpani"], [5, "Flauto I"], [6, "Flauto II"], [9, "Oboe I"], [10, "Oboe II"], [15, "Violino I"], [16, "Violino II"], [17, "Viola"], [24, "Soprano I"], [27, "Alto I"], [30, "Tenore I"], [32, "Basso I"], [33, "Soprano II"], [34, "Alto II"], [35, "Tenore II"], [36, "Basso II"], [38, "Continuo"]],
    playable: [0, 1, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19], defaultVoice: 12, entries: true },
];
const MASS: Spec[] = [...MASS_FIRST, ...MASS_D1094, ...MASS_CHORUSES.map(massMovement)].sort((a, b) => a.number - b.number);

/**
 * D1101: LITTLE PRELUDES, a new section (developer view only: the MORE tab), its first piece the Prelude in G minor, BWV 930 (docs/research/BWV-930.md,
 * data/sources/bach-930/SOURCE.md). The notes are MuseScore user verits99's CC0 file (PDMX, score 131315), which writes both passes out (84 bars): the print's 42 bars
 * once through are its bars 1-16 and 33-58, numbered from 1. That file also writes the ornaments out as 128 short notes; the owner's rule is that ornaments
 * come from the print as signs and notes are never added, so each figure is replaced by ONE main note carrying the sign that TempoValued's public-domain file
 * (score 4883686, the print's 22 signs: `signsFrom`) puts there. The two files' four differing notes are settled below, none yet against the print.
 * Two voices, the right hand and the left hand, every layer kept (the inner held notes of bars 12-16 and 40-42 sound with their hand by the divisi rule, D363);
 * each half repeated by REPEAT (D1081-D1086, off by default); not a fugue.
 */
const BWV930_FIXES: NonNullable<Spec["fixes"]> = [
  // D1101: the four places where the two files' notes differ (bars 9, 16, 20, 28); D1107: each reading below checked against the NBA (V/5), as printed.
  // Bar 9, left hand: verits99's reading kept (D2 at the half bar, C3 at its last eighth; TempoValued has D2 a thirty-second-and-a-half earlier, over the D3 still held): no fix needed. D1107: as the NBA prints it (D3, D2 on beat 2, C3 at the last eighth).
  // Bar 16, last chord of the first half: TempoValued's inner D4 (from the middle of the bar to the barline) added to verits99's chord. D1107: as the NBA prints it (D4 dotted quarter).
  { voice: 0, bar: 16, at: "3/8", add: "D4", dur: "3/8", chord: true },
  // Bar 20, the right hand's last eighth but one: verits99's D5 kept (the broken chord G-B-D-F; TempoValued has C5): no fix needed. D1107: as the NBA prints it.
  // Bar 28, left hand's last eighth: TempoValued's Eb2 for verits99's C2 (the arpeggio C-Eb-G-C-G-Eb). D1107: as the NBA prints it.
  { voice: 1, bar: 28, at: "5/8", from: "C2", to: "Eb2" },
];
const LITTLE_PRELUDES: Spec[] = [
  {
    id: "bwv930",
    collection: "little",
    number: 1,
    title: "Prelude in G minor, BWV 930",
    short: "PRELUDE IN G MINOR",
    bwv: "930",
    key: "g",
    dir: "bach-930",
    mutopia: 0,
    xml: "131315.mxl",
    xmlDir: "pdmx",
    page: "https://musescore.com/user/13172/scores/131315",
    // The file's two passes are identical: the print once through is its bars 1-16 and 33-58.
    xmlRanges: [[1, 16], [33, 58]],
    // The right hand's layers (the running eighths and the inner held notes), the left hand's.
    xmlVoices: ["1:1|1:2|1:3|1:4", "2:5|2:6|2:7"],
    keepOrnaments: true,
    signsFrom: { xml: "4883686.mxl" },
    // D1102: four signs (bars 13, 15, 39, 42) fall on inner notes the band plays: played there ("written trills are always played").
    bandOrnaments: true,
    fixes: BWV930_FIXES,
    // D1107: the signs as the print gives them (NBA V/5, the owner's scan, 30 Nov 2026): the same 22 places, but the second file names mordent and
    // short trill the other way round (Bach's mordent has the stroke: M; the plain short wavy line: W), bar 11's editorial trill on C5 is the hooked
    // Doppelt-Cadence from below (D, in brackets in the NBA), and bar 42's mordent is on the right hand's D4, not the left hand's G3.
    ornFixes: [
      { bar: 3, at: "0", pitch: "G3", signs: "M" },
      { bar: 11, at: "0", pitch: "Bb4", signs: "W" },
      { bar: 11, at: "1/4", pitch: "C5", signs: "D" },
      { bar: 13, at: "0", pitch: "A3", signs: "W" },
      { bar: 15, at: "1/4", pitch: "F#4", signs: "W" },
      { bar: 17, at: "0", pitch: "D3", signs: "M" },
      { bar: 19, at: "0", pitch: "G3", signs: "M" },
      { bar: 21, at: "0", pitch: "C4", signs: "M" },
      { bar: 26, at: "0", pitch: "G3", signs: "M" },
      { bar: 27, at: "0", pitch: "C3", signs: "M" },
      { bar: 28, at: "0", pitch: "C5", signs: "M" },
      { bar: 30, at: "0", pitch: "Bb4", signs: "M" },
      { bar: 31, at: "0", pitch: "F3", signs: "M" },
      { bar: 32, at: "0", pitch: "Eb5", signs: "M" },
      { bar: 34, at: "0", pitch: "G5", signs: "W" },
      { bar: 39, at: "0", pitch: "F#2", signs: "W" },
      { bar: 39, at: "1/2", pitch: "G4", signs: "M" },
      { bar: 40, at: "1/4", pitch: "A4", signs: "M" },
      { bar: 40, at: "1/4", pitch: "D3", signs: "M" },
      { bar: 42, at: "0", pitch: "G3", signs: "" },
      { bar: 42, at: "0", pitch: "D4", signs: "M" },
    ],
    // Each half once more by REPEAT: bars 1-16 and 17-42 (no upbeat, no endings).
    repeats: [
      { fromBar: 1, toBar: 16 },
      { fromBar: 17, toBar: 42 },
    ],
    voiceNames: TWO_HANDS,
    entries: false,
    credit: "PRELUDE: VERITS99 (MUSESCORE, PDMX) · CC0; CHECKED AGAINST THE NEUE BACH-AUSGABE",
  },
];

/**
 * D1109, D1120: THE SCHÜBLER CHORALES, BWV 645-650, a section of their own (SCHÜBLER CHORALES, real names; developer view: the MORE tab), from Mutopia's
 * LilyPond files (data/sources/schuebler/SOURCE.md; the plan data/sources/schuebler/import-plan.json; docs/research/SCHUEBLER.md). Each line at the
 * octave Bach's stop marks give it (`octaves`: 16 Fuß an octave down, 4 Fuß an octave up, D1110); the hymn (cantus firmus) the band's, never offered (D1112);
 * the hymn's repeated first part unfolded and the dal-segno return written out, always played (D1111: no REPEAT); the signs as Mutopia has them (to be
 * checked against the NBA, D1109). Not fugues.
 */
const SCHUEBLER_DIR = "schuebler";
const SCHUEBLER: Spec[] = [
  {
    id: "bwv645",
    collection: "schuebler",
    number: 1,
    title: "Wachet auf, ruft uns die Stimme, BWV 645",
    short: "WACHET AUF, RUFT UNS DIE STIMME",
    bwv: "645",
    key: "Eb",
    dir: SCHUEBLER_DIR,
    lyDir: "mutopia/BWV645",
    mutopia: 601,
    ly: "bwv645.ly",
    mid: "bwv645.mid",
    unfold: true,
    signSplitsTie: true,
    lyVoices: ["upper", "lower", "pedal"],
    // "Dextra 8 Fuß", "Sinistra 8 Fuß" (the hymn, "Canto fermo in Tenore"), "Pedal 16 Fuß".
    octaves: { 2: -1 },
    keepOrnaments: true,
    // Mutopia's \\prallup (a wavy line hooked up at its end; bar 8, and bar 29 in the repeat) read as the short trill W, as the WTC's reader reads it
    // (tools/wtc/sources.ts): a written trill is always played. The sign itself is left as Mutopia has it (the NBA check, D1109).
    ornByVoice: true,
    ornFixes: [
      { bar: 8, at: "7/8", pitch: "Eb5", signs: "W" },
      { bar: 29, at: "7/8", pitch: "Eb5", signs: "W" },
      // D1121: the signs as the 1748 print has them (the NBA IV/1, read bar by bar: docs/research/SCHUEBLER-NBA-ORNAMENTS.md). The game's bars run
      // 0 (the upbeat), 1-20 = the NBA's 1-20, 21-22 the first ending (its 21a, then bar 1 again), 23-41 = the NBA's 2-20, 42 the second ending
      // (its 21b), 43-74 = the NBA's 22-53. Signs only: no note added, moved or removed.
      // The hymn's trill on F in both endings (NBA 21; Mutopia omits it).
      { bar: 21, at: "3/4", pitch: "F3", voice: 1, signs: "T" },
      { bar: 42, at: "3/4", pitch: "F3", voice: 1, signs: "T" },
      // NBA 10 (both passes): no appoggiatura before the E♭ (the NBA's italic tr is its editor's).
      { bar: 10, at: "1/4", pitch: "Eb4", voice: 0, graces: [] },
      { bar: 31, at: "1/4", pitch: "Eb4", voice: 0, graces: [] },
      // NBA 27: a trill on the E♭, not an appoggiatura F before it.
      { bar: 48, at: "1/4", pitch: "Eb4", voice: 0, signs: "T", graces: [] },
      // NBA 12 (both passes) and NBA 18 (both, the hymn): the print's tr where Mutopia has a double mordent: the game already reads that as its trill T (D873).
      // NBA 29: a trill on the A♮ with no appoggiatura before the bar's G.
      { bar: 50, at: "0", pitch: "G3", voice: 0, graces: [] },
      // NBA 30: an appoggiatura C before the B♭ (beat 3), not a trill on it.
      { bar: 51, at: "1/2", pitch: "Bb3", voice: 0, signs: "", graces: ["QC4"] },
      // NBA 48: an appoggiatura B♭ before the A♭ (beat 1), not a trill on it.
      { bar: 69, at: "0", pitch: "Ab4", voice: 0, signs: "", graces: ["QBb4"] },
    ],
    voiceNames: ["Right hand", "Left hand (hymn)", "Pedal"],
    playable: [0, 2],
    defaultVoice: 0,
    entries: false,
    credit: "MUTOPIA PROJECT NO. 601 · TYPESET BY BART GOLSTEIJN FROM THE BACH-GESELLSCHAFT EDITION · CC BY-SA 2.5",
  },
  // D1123: BWV 646, "Wo soll ich fliehen hin" ("1. Clav. 8 Fuß; 2. Clav. 16 Fuß; Ped. 4 Fuß"): the right hand as written (offered first), the left hand an
  // octave down (offered; the lowest line, the bass), the hymn in the pedal an octave up (the band's). No signs (the NBA: none; the file's marks are Fauré's fingering).
  {
    id: "bwv646",
    collection: "schuebler",
    number: 2,
    title: "Wo soll ich fliehen hin (Auf meinen lieben Gott), BWV 646",
    short: "WO SOLL ICH FLIEHEN HIN",
    bwv: "646",
    key: "e",
    dir: SCHUEBLER_DIR,
    lyDir: "mutopia/BWV646",
    mutopia: 925,
    ly: "Womut.ly",
    mid: "Womut.mid",
    // D1134: the lines by pitch, the bass last (the phone's bass, chip.ts voicing): the hymn at 4 Fuß sounds above the left hand at 16 Fuß.
    lyVoices: ["staff1", "staff3", "staff2"],
    octaves: { 1: 1, 2: -1 },
    voiceNames: ["Right hand", "Pedal (hymn)", "Left hand"],
    playable: [0, 2],
    defaultVoice: 0,
    entries: false,
    credit: "MUTOPIA PROJECT · TYPESET BY PIERRE POUILLON FROM FAURÉ'S EDITION (DURAND) · PUBLIC DOMAIN",
  },
  // D1123: BWV 647, "Wer nur den lieben Gott lässt walten" ("Pedal 4 Fuß"): the right hand's two duet lines (the upper offered first) and the left hand's bass,
  // all offered, the hymn in the pedal an octave up (the band's); the repeat unfolded and always played (D1111: 50 bars). No signs (the NBA: none).
  {
    id: "bwv647",
    collection: "schuebler",
    number: 3,
    title: "Wer nur den lieben Gott lässt walten, BWV 647",
    short: "WER NUR DEN LIEBEN GOTT LÄSST WALTEN",
    bwv: "647",
    key: "c",
    dir: SCHUEBLER_DIR,
    lyDir: "mutopia/BWV647",
    mutopia: 728,
    ly: "bwv647.ly",
    mid: "bwv647.mid",
    unfold: true,
    // D1134: the lines by pitch, the bass last: the hymn at 4 Fuß sounds above the left hand's bass.
    lyVoices: ["right/v2", "right/v1", "pedal/v4", "left/v3"],
    octaves: { 2: 1 },
    voiceNames: ["Right hand, upper", "Right hand, lower", "Pedal (hymn)", "Left hand"],
    playable: [0, 1, 3],
    defaultVoice: 0,
    entries: false,
    credit: "MUTOPIA PROJECT · TYPESET BY URS METZGER FROM THE PETERS BACH-ALBUM · PUBLIC DOMAIN",
  },
  // D1123: BWV 648, "Meine Seele erhebt den Herren" ("Dextra forte": the hymn alone in the right hand, on a strong stop; "Sinistra": the alto and the tenor in
  // the left hand, one manual): the hymn the band's; alto, tenor (offered first) and pedal offered; the pedal at 16 Fuß (usual, unmarked). The signs agree with the NBA.
  {
    id: "bwv648",
    collection: "schuebler",
    number: 4,
    title: "Meine Seele erhebt den Herren, BWV 648",
    short: "MEINE SEELE ERHEBT DEN HERREN",
    bwv: "648",
    key: "d",
    dir: SCHUEBLER_DIR,
    lyDir: "mutopia/BWV648",
    mutopia: 742,
    ly: "bwv648.ly",
    mid: "bwv648.mid",
    lyVoices: ["right/v2", "right/v1", "left/v3", "pedal"],
    octaves: { 3: -1 },
    keepOrnaments: true,
    ornByVoice: true,
    voiceNames: ["Right hand (hymn)", "Alto", "Tenor", "Pedal"],
    playable: [1, 2, 3],
    defaultVoice: 2,
    entries: false,
    credit: "MUTOPIA PROJECT · TYPESET BY URS METZGER FROM THE PETERS BACH-ALBUM · PUBLIC DOMAIN",
  },
  // D1122: BWV 649, "Ach bleib bei uns, Herr Jesu Christ" (print marks none): the hymn on top (the right hand, the band's), the cello-piccolo line in the left hand
  // (Mutopia's three stretches of it merged: the player's), the pedal at 16 Fuß (by usage: at written pitch the left hand dips under it). The dal-segno return
  // written out (the plan's `return.how`): quarters 8-56 again from 184, the Fine on the downbeat of bar 15 (59 bars, as the NBA writes it out).
  {
    id: "bwv649",
    collection: "schuebler",
    number: 5,
    title: "Ach bleib bei uns, Herr Jesu Christ, BWV 649",
    short: "ACH BLEIB BEI UNS, HERR JESU CHRIST",
    bwv: "649",
    key: "Bb",
    dir: SCHUEBLER_DIR,
    lyDir: "mutopia/BWV649",
    mutopia: 1185,
    ly: "bwv649.ly",
    mid: "bwv649.mid",
    lyVoices: ["right/v3", "left/v4|left/v5|left/v6", "pedal"],
    octaves: { 2: -1 },
    ret: { from: 8, through: 56, shift: 176 },
    voiceNames: ["Right hand (hymn)", "Left hand", "Pedal"],
    playable: [1],
    defaultVoice: 1,
    entries: false,
    credit: "MUTOPIA PROJECT · TYPESET BY URS METZGER FROM EDITION PETERS 8661 · PUBLIC DOMAIN",
  },
  // D1122: BWV 650, "Kommst du nun, Jesu, vom Himmel herunter" ("Ped. 4 Fuß"): the violin line in the right hand (the player's first), the bass in the left hand
  // (its two one-bar chips merged; offered), the hymn in the pedal an octave up (4 Fuß; its one-note trill voices merged into it; the band's). The dal-segno
  // return written out: quarters 4.5-54 again from 243 (the NBA's bars 55-66 = 2-13, the fermata on the last).
  {
    id: "bwv650",
    collection: "schuebler",
    number: 6,
    title: "Kommst du nun, Jesu, vom Himmel herunter, BWV 650",
    short: "KOMMST DU NUN, JESU, VOM HIMMEL HERUNTER",
    bwv: "650",
    key: "G",
    dir: SCHUEBLER_DIR,
    lyDir: "mutopia/BWV650",
    mutopia: 726,
    ly: "bwv650.ly",
    mid: "bwv650.mid",
    // D1134: the lines by pitch, the bass last: the hymn at 4 Fuß sounds above the left hand's bass.
    lyVoices: ["right/v1", "pedal/v5|pedal/v6|pedal/v7|pedal/v8", "left/v2|left/v3|left/v4"],
    octaves: { 1: 1 },
    keepOrnaments: true,
    ornByVoice: true,
    // D1121: the NBA check (docs/research/SCHUEBLER-NBA-ORNAMENTS.md): bar 30's trill on the right hand's quarter C is Mutopia's, not the print's. Every other sign agrees.
    ornFixes: [{ bar: 30, at: "3/4", pitch: "C5", voice: 0, signs: "" }],
    // D1142: the hymn's rhythm as organists play it and as the Mutopia editors' own MIDI (pedalMidi) writes it: the print's 3/4 dotted figures against
    // the 9/8 assimilated (dotted eighth + sixteenth = quarter + eighth within the dotted-quarter beat); 21 of its 65 notes moved, none added.
    rhythmFromMidi: { voice: 1, track: 0 },
    ret: { from: 4.5, through: 54, shift: 238.5 },
    voiceNames: ["Right hand", "Pedal (hymn)", "Left hand"],
    playable: [0, 2],
    defaultVoice: 0,
    entries: false,
    credit: "MUTOPIA PROJECT · TYPESET BY URS METZGER FROM THE PETERS BACH-ALBUM · PUBLIC DOMAIN",
  },
];

/**
 * D1114-D1116: THE ORGELBÜCHLEIN (BWV 599-644), a MORE BACH section in Bach's order, by church season; the first slice Christmas,
 * BWV 603-612 (docs/research/ORGELBUECHLEIN.md; build data docs/research/handoff/orgelbuechlein-pieces.json; sources
 * data/sources/orgelbuechlein/SOURCE.md): Mutopia's LilyPond files (Urs Metzger's from the autograph or Peters; Gérard Gréco's from
 * the Bach-Gesellschaft). Four voices each, top first; the hymn never offered (D1115: the inner lines and the pedal, a line too
 * sparse to play left out, as the handoff's `offer_to_player`); the hymn's repeated Stollen played out (605, 610, 612: `unfold`);
 * 609's pedal an octave up (its "bass_8" clef); 608 a double canon at the octave (soprano with the pedal's tenor, alto with the
 * left hand's bass), the voices as the file has them. Not fugues (no entries).
 */
const OB_BYSA25 = (bwv: string, id: string) => `BWV ${bwv}: GÉRARD GRÉCO, MUTOPIA PROJECT ${id} (AFTER THE BACH-GESELLSCHAFT EDITION) · CC BY-SA 2.5`;
const OB_METZGER = (bwv: string, id: string, lic: string) => `BWV ${bwv}: URS METZGER, MUTOPIA PROJECT ${id} · ${lic}`;
const obPiece = (o: Pick<Spec, "number" | "title" | "bwv" | "key" | "lyDir" | "ly" | "lyVoices" | "playable" | "defaultVoice" | "credit"> & Partial<Spec>): Spec => ({
  id: `bwv${o.bwv}`,
  collection: "orgel",
  short: o.title.toUpperCase(),
  dir: "orgelbuechlein",
  mutopia: 0,
  voiceNames: ["Soprano", "Alto", "Tenor", "Bass"],
  entries: false,
  keepOrnaments: true,
  page: "https://www.mutopiaproject.org/cgibin/make-table.cgi?Composer=BachJS&Title=BWV" + o.bwv,
  ...o,
});
const ORGELBUECHLEIN: Spec[] = [
  // D1154: Advent, BWV 599-602 (Bach's first four).
  obPiece({ number: 1, title: "Nun komm, der Heiden Heiland", bwv: "599", key: "a", lyDir: "mutopia/BWV599/bwv599", ly: "bwv599.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "left/v4", "pedal"], lyAside: { "left/v6": "pedal", "left/v5": "left/v4" }, voiceNames: ["Soprano", "Alto", "Tenor I", "Tenor II", "Bass"], playable: [1, 3, 4], defaultVoice: 1, credit: "BWV 599: PIERRE POUILLON, MUTOPIA PROJECT NO. 713 (AFTER THE PETERS BACH-ALBUM) · PUBLIC DOMAIN" }),
  obPiece({ number: 2, title: "Gott, durch deine Güte", bwv: "600", key: "F", lyDir: "mutopia/BWV600/bwv600", ly: "bwv600.ly", lyVoices: ["right/v2", "right/v1", "staff4", "left/v3"], playable: [1], defaultVoice: 1, credit: OB_METZGER("600", "NO. 769", "PUBLIC DOMAIN") }),
  obPiece({ number: 3, title: "Herr Christ, der einig Gotts Sohn", bwv: "601", key: "A", lyDir: "mutopia/BWV601/bwv601", ly: "bwv601.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "staff4"], playable: [1, 2, 3], defaultVoice: 1, unfold: true, credit: OB_METZGER("601", "NO. 770", "PUBLIC DOMAIN") }),
  obPiece({ number: 4, title: "Lob sei dem allmächtigen Gott", bwv: "602", key: "F", lyDir: "mutopia/BWV602/bwv602", ly: "bwv602.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "staff4"], playable: [1, 2, 3], defaultVoice: 1, credit: OB_METZGER("602", "NO. 771", "PUBLIC DOMAIN") }),
  obPiece({ number: 5, title: "Puer natus in Bethlehem", bwv: "603", key: "F", lyDir: "mutopia/BWV603/Puer_natus_est", ly: "Puer_natus_est.ly", lyVoices: ["dessus:1", "dessus:2", "basse", "pedale"], playable: [1, 2], defaultVoice: 2, credit: OB_BYSA25("603", "NO. 725") }),
  obPiece({ number: 6, title: "Gelobet seist du, Jesu Christ", bwv: "604", key: "C", lyDir: "mutopia/BWV604/bwv604", ly: "bwv604.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "staff4"], playable: [1, 2, 3], defaultVoice: 2, credit: OB_METZGER("604", "NO. 772", "PUBLIC DOMAIN") }),
  obPiece({ number: 7, title: "Der Tag, der ist so freudenreich", bwv: "605", key: "G", lyDir: "mutopia/BWV605/bwv605", ly: "bwv605.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "staff4"], playable: [1, 2, 3], defaultVoice: 1, unfold: true, credit: OB_METZGER("605", "NO. 773", "PUBLIC DOMAIN") }),
  obPiece({ number: 8, title: "Vom Himmel hoch, da komm ich her", bwv: "606", key: "D", lyDir: "mutopia/BWV606/bwv606", ly: "bwv606.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "pedal"], playable: [1, 2, 3], defaultVoice: 1, credit: OB_METZGER("606", "NO. 704", "PUBLIC DOMAIN") }),
  obPiece({ number: 9, title: "Vom Himmel kam der Engel Schar", bwv: "607", key: "g", lyDir: "mutopia/BWV607/Vom_Himmel_kam_der_Engel_Schaar", ly: "Vom_Himmel_kam_der_Engel_Schaar.ly", lyVoices: ["dessus:1", "dessus:2", "basse", "pedale"], playable: [2], defaultVoice: 2, credit: OB_BYSA25("607", "NO. 850") }),
  obPiece({ number: 10, title: "In dulci jubilo", bwv: "608", key: "A", lyDir: "mutopia/BWV608/In_dulci_jubilo", ly: "In_dulci_jubilo.ly", lyVoices: ["dessus:1", "dessus:2", "pedale", "basse"], playable: [1, 3], defaultVoice: 1, credit: OB_BYSA25("608", "NO. 729") }),
  obPiece({ number: 11, title: "Lobt Gott, ihr Christen allzugleich", bwv: "609", key: "G", lyDir: "mutopia/BWV609/bwv609", ly: "bwv609.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "pedal"], playable: [1, 2, 3], defaultVoice: 1, octaves: { 3: 1 }, credit: OB_METZGER("609", "NO. 705", "PUBLIC DOMAIN") }),
  obPiece({ number: 12, title: "Jesu, meine Freude", bwv: "610", key: "c", lyDir: "mutopia/BWV610/bwv610", ly: "bwv610.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "pedal"], playable: [1, 2, 3], defaultVoice: 1, unfold: true, credit: OB_METZGER("610", "NO. 706", "PUBLIC DOMAIN") }),
  obPiece({ number: 13, title: "Christum wir sollen loben schon", bwv: "611", key: "a", lyDir: "mutopia/BWV611/bwv611", ly: "bwv611.ly", lyVoices: ["right/v2", "right/v1", "left/v5", "pedal"], lyAside: { "right/v3": "right/v2", "right/v4": "right/v1" }, playable: [0, 2, 3], defaultVoice: 0, credit: OB_METZGER("611", "NO. 1081", "CC BY-SA 3.0") }),
  obPiece({ number: 14, title: "Wir Christenleut", bwv: "612", key: "d", lyDir: "mutopia/BWV612/bwv612", ly: "bwv612.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "pedal"], playable: [1, 2], defaultVoice: 1, unfold: true, credit: OB_METZGER("612", "NO. 1083", "CC BY-SA 3.0") }),
  // D1154: New Year (BWV 613-615) and Candlemas (616, 617).
  obPiece({ number: 15, title: "Helft mir Gotts Güte preisen", bwv: "613", key: "b", lyDir: "mutopia/BWV613/bwv613", ly: "bwv613.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "pedal"], playable: [1, 2, 3], defaultVoice: 1, unfold: true, credit: OB_METZGER("613", "NO. 1084", "CC BY-SA 3.0") }),
  obPiece({ number: 16, title: "Das alte Jahr vergangen ist", bwv: "614", key: "a", lyDir: "mutopia/BWV614/Das_alte_Jahr", ly: "Das_alte_Jahr.ly", lyVoices: ["dessus:1", "dessus:2", "basse", "pedale"], playable: [0, 1, 2], defaultVoice: 1, markupOrnaments: true, credit: OB_BYSA25("614", "NO. 849") }),
  obPiece({ number: 17, title: "In dir ist Freude", bwv: "615", key: "G", lyDir: "mutopia/BWV615/bwv615", ly: "bwv615.ly", lyVoices: ["right/v4", "right/v1|right/v2", "left/v5", "left/v6", "pedal"], lyAside: { "right/v3": "right/v1|right/v2" }, voiceNames: ["Soprano", "Alto", "Tenor I", "Tenor II", "Bass"], playable: [0, 3], defaultVoice: 0, unfold: true, credit: OB_METZGER("615", "NO. 1088", "CC BY-SA 3.0") }),
  obPiece({ number: 18, title: "Mit Fried und Freud ich fahr dahin", bwv: "616", key: "a", lyDir: "mutopia/BWV616/bwv616", ly: "bwv616.ly", lyVoices: ["right/v4", "right/v1|right/v2", "left/v5", "pedal"], lyAside: { "right/v3": "right/v1|right/v2" }, playable: [1, 2, 3], defaultVoice: 1, credit: OB_METZGER("616", "NO. 1089", "CC BY-SA 3.0") }),
  obPiece({ number: 19, title: "Herr Gott, nun schleuß den Himmel auf", bwv: "617", key: "a", lyDir: "mutopia/BWV617/bwv617", ly: "bwv617.ly", lyVoices: ["right/v2|right/v3", "right/v1", "left/v5", "pedal"], lyAside: { "right/v4": "right/v1" }, playable: [2, 3], defaultVoice: 2, unfold: true, credit: OB_METZGER("617", "NO. 1100", "CC BY-SA 3.0") }),
  obPiece({ number: 20, title: "O Lamm Gottes, unschuldig", bwv: "618", key: "F", lyDir: "mutopia/BWV618/bwv618", ly: "bwv618.ly", lyVoices: ["right/v2", "right/v1", "pedal/v4", "left/v3"], playable: [0, 3], defaultVoice: 0, unfold: true, credit: OB_METZGER("618", "NO. 723", "PUBLIC DOMAIN") }),
  obPiece({ number: 21, title: "Christe, du Lamm Gottes", bwv: "619", key: "F", lyDir: "mutopia/BWV619/bwv619", ly: "bwv619.ly", lyVoices: ["right/v1", "right/v2", "left/v3", "left/v4", "pedal"], voiceNames: ["Soprano", "Alto", "Tenor I", "Tenor II", "Bass"], octaves: { 4: 1 } /* D2079 */, playable: [1, 2, 4], defaultVoice: 1, credit: OB_METZGER("619", "NO. 697", "PUBLIC DOMAIN") }),
  obPiece({ number: 22, title: "Christus, der uns selig macht", bwv: "620", key: "a", lyDir: "mutopia/BWV620/bwv620", ly: "bwv620.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "pedal"], lyAside: {"left/v4": "left/v3", "left/v5": "left/v3"}, playable: [1, 2], defaultVoice: 1, credit: OB_METZGER("620", "NO. 1131", "CC BY-SA 3.0") }),
  obPiece({ number: 23, title: "Da Jesus an dem Kreuze stund", bwv: "621", key: "a", lyDir: "mutopia/BWV621/Da_Jesus_an_dem_Kreuze_stund", ly: "Da_Jesus_an_dem_Kreuze_stund.ly", lyVoices: ["dessus:1", "dessus:2", "basse", "pedale"], playable: [1, 2], defaultVoice: 1, credit: OB_BYSA25("621", "NO. 735") }),
  obPiece({ number: 24, title: "O Mensch, bewein dein Sünde groß", bwv: "622", key: "Eb", lyDir: "mutopia/BWV622/OMenschMut", ly: "OMenschMut.ly", lyVoices: ["staff1", "staff2:2", "staff2:1", "staff3"], playable: [1, 2, 3], defaultVoice: 1, credit: "BWV 622: PIERRE POUILLON, MUTOPIA PROJECT NO. 1000 (AFTER FAURÉ'S 1917 EDITION) · PUBLIC DOMAIN" }),
  obPiece({ number: 25, title: "Wir danken dir, Herr Jesu Christ", bwv: "623", key: "G", lyDir: "mutopia/BWV623/bwv623", ly: "bwv623.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "pedal"], playable: [1, 2, 3], defaultVoice: 1, credit: OB_METZGER("623", "NO. 1132", "CC BY-SA 3.0") }),
  obPiece({ number: 26, title: "Hilf Gott, daß mir's gelinge", bwv: "624", key: "g", lyDir: "mutopia/BWV624/bwv624", ly: "bwv624.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "pedal"], playable: [2], defaultVoice: 2, credit: OB_METZGER("624", "NO. 1133", "CC BY-SA 3.0") }),
  obPiece({ number: 27, title: "Christ lag in Todesbanden", bwv: "625", key: "a", lyDir: "mutopia/BWV625/Christ_lag_in_Todesbanden", ly: "Christ_lag_in_Todesbanden.ly", lyVoices: ["dessus/v1", "dessus/v2", "basse/v3", "pedal/v4"], playable: [1, 2, 3], defaultVoice: 1, unfold: true, credit: OB_BYSA25("625", "NO. 718") }),
  obPiece({ number: 28, title: "Jesus Christus, unser Heiland, der den Tod überwand", bwv: "626", key: "a", lyDir: "mutopia/BWV626/bwv626", ly: "bwv626.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "pedal"], playable: [1, 2, 3], defaultVoice: 1, credit: OB_METZGER("626", "NO. 1134", "CC BY-SA 3.0") }),
  obPiece({ number: 29, title: "Christ ist erstanden", bwv: "627", key: "a", lyDir: "mutopia/BWV627/bwv627", ly: "bwv627.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "pedal"], lyAside: {"left/v4": "left/v3", "left/v5": "left/v3"}, playable: [1, 2, 3], defaultVoice: 1, credit: OB_METZGER("627", "NO. 1158", "CC BY-SA 3.0") }),
  obPiece({ number: 30, title: "Erstanden ist der heil'ge Christ", bwv: "628", key: "D", lyDir: "mutopia/BWV628/bwv628", ly: "bwv628.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "pedal"], playable: [1, 2], defaultVoice: 1, credit: OB_METZGER("628", "NO. 1159", "CC BY-SA 3.0") }),
  obPiece({ number: 31, title: "Erschienen ist der herrliche Tag", bwv: "629", key: "d", lyDir: "mutopia/BWV629/bwv629", ly: "bwv629.ly", lyVoices: ["right/v1", "left/v2", "left/v3", "pedal"], playable: [1, 2], defaultVoice: 1, credit: OB_METZGER("629", "NO. 698", "CC BY-SA 3.0") }),
  obPiece({ number: 32, title: "Heut triumphieret Gottes Sohn", bwv: "630", key: "d", lyDir: "mutopia/BWV630/bwv630", ly: "bwv630.ly", lyVoices: ["right/v1", "right/v2", "left/v3", "pedal"], lyAside: {"left/v4": "left/v3"}, playable: [1, 2, 3], defaultVoice: 1, credit: OB_METZGER("630", "NO. 1163", "CC BY-SA 3.0") }),
  obPiece({ number: 33, title: "Komm, Gott Schöpfer, Heiliger Geist", bwv: "631a", key: "C", lyDir: "mutopia/BWV631a/bwv631a", ly: "bwv631a.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "pedal"], playable: [1, 2], defaultVoice: 1, credit: OB_METZGER("631a", "NO. 1164", "CC BY-SA 3.0") }),
  obPiece({ number: 34, title: "Herr Jesu Christ, dich zu uns wend", bwv: "632", key: "F", lyDir: "mutopia/BWV632/bwv632", ly: "bwv632.ly", lyVoices: ["right/v2", "right/v1", "left/v6", "pedal"], lyAside: {"right/v3": "right/v1", "right/v4": "right/v1", "right/v5": "right/v1", "left/v10": "left/v6", "left/v7": "left/v6", "left/v9": "left/v6", "left/v8": "left/v6"}, playable: [1, 2], defaultVoice: 1, unfold: true, credit: OB_METZGER("632", "NO. 707", "CC BY-SA 3.0") }),
  obPiece({ number: 35, title: "Liebster Jesu, wir sind hier", bwv: "633", key: "A", lyDir: "mutopia/BWV633/bwv633", ly: "bwv633.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "left/v4", "pedal"], voiceNames: ["Soprano", "Alto", "Tenor I", "Tenor II", "Bass"], playable: [1, 2, 3, 4], defaultVoice: 2, unfold: true, credit: OB_METZGER("633", "NO. 708", "CC BY-SA 3.0") }),
  obPiece({ number: 36, title: "Liebster Jesu, wir sind hier", bwv: "634", key: "A", lyDir: "mutopia/BWV634/bwv634", ly: "bwv634.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "left/v4", "pedal"], voiceNames: ["Soprano", "Alto", "Tenor I", "Tenor II", "Bass"], playable: [1, 2, 3, 4], defaultVoice: 2, unfold: true, credit: OB_METZGER("634", "NO. 1172", "CC BY-SA 3.0") }),
  obPiece({ number: 37, title: "Dies sind die heil'gen zehn Gebot", bwv: "635", key: "C", lyDir: "mutopia/BWV635/bwv635", ly: "bwv635.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "pedal"], playable: [1, 2, 3], defaultVoice: 1, credit: OB_METZGER("635", "NO. 1173", "CC BY-SA 3.0") }),
  obPiece({ number: 38, title: "Vater unser im Himmelreich", bwv: "636", key: "a", lyDir: "mutopia/BWV636/bwv636", ly: "bwv636.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "pedal"], playable: [1, 2, 3], defaultVoice: 1, credit: OB_METZGER("636", "NO. 714", "PUBLIC DOMAIN") }),
  obPiece({ number: 39, title: "Durch Adams Fall ist ganz verderbt", bwv: "637", key: "a", lyDir: "mutopia/BWV637/Durch_Adams_fall", ly: "Durch_Adams_fall.ly", lyVoices: ["dessus", "basse", "pedale"], voiceNames: ["Soprano", "Left hand", "Bass"], playable: [1], defaultVoice: 1, unfold: true, credit: OB_BYSA25("637", "NO. 775") }),
  obPiece({ number: 40, title: "Es ist das Heil uns kommen her", bwv: "638", key: "D", lyDir: "mutopia/BWV638/bwv638", ly: "bwv638.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "pedal"], playable: [1, 2, 3], defaultVoice: 1, unfold: true, credit: OB_METZGER("638", "NO. 709", "CC BY-SA 3.0") }),
  obPiece({ number: 41, title: "Ich ruf zu dir, Herr Jesu Christ", bwv: "639", key: "f", lyDir: "mutopia/BWV639/Ich_ruf_zu_dir", ly: "Ich_ruf_zu_dir.ly", lyVoices: ["dessus", "basse", "pedale"], voiceNames: ["Soprano", "Left hand", "Bass"], playable: [1], defaultVoice: 1, unfold: true, credit: OB_BYSA25("639", "NO. 756").replace("CC BY-SA 2.5", "CC BY-SA 3.0") }),
  obPiece({ number: 42, title: "In dich hab ich gehoffet, Herr", bwv: "640", key: "e", lyDir: "mutopia/BWV640/In_dich_habe_ich_gehoffet", ly: "In_dich_habe_ich_gehoffet.ly", lyVoices: ["dessus:1", "dessus:2", "basse", "pedale"], playable: [1, 2, 3], defaultVoice: 1, credit: OB_BYSA25("640", "NO. 774") }),
  obPiece({ number: 43, title: "Wenn wir in höchsten Nöten sein", bwv: "641", key: "G", lyDir: "mutopia/BWV641/bwv641", ly: "bwv641.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "pedal"], playable: [1, 2, 3], defaultVoice: 1, credit: OB_METZGER("641", "NO. 1174", "CC BY-SA 3.0") }),
  obPiece({ number: 44, title: "Wer nur den lieben Gott läßt walten", bwv: "642", key: "a", lyDir: "mutopia/BWV642/bwv642", ly: "bwv642.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "pedal"], playable: [1, 2], defaultVoice: 1, unfold: true, credit: OB_METZGER("642", "NO. 1183", "CC BY-SA 3.0") }),
  obPiece({ number: 45, title: "Alle Menschen müssen sterben", bwv: "643", key: "G", lyDir: "mutopia/BWV643/bwv643", ly: "bwv643.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "pedal"], playable: [1, 2, 3], defaultVoice: 1, unfold: true, credit: OB_METZGER("643", "NO. 710", "PUBLIC DOMAIN") }),
  obPiece({ number: 46, title: "Ach wie nichtig, ach wie flüchtig", bwv: "644", key: "d", lyDir: "mutopia/BWV644/bwv644", ly: "bwv644.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "pedal"], playable: [1, 2], defaultVoice: 1, credit: OB_METZGER("644", "NO. 1184", "CC BY-SA 3.0") }),
];

/**
 * D1117: THE PASSACAGLIA AND FUGUE IN C MINOR, BWV 582, one piece (the owner, 30 Nov 2026), in FANTASIAS AND FUGUES (docs/research/PASSACAGLIA-582.md;
 * build data docs/research/handoff/bwv582-piece.json; data/sources/bach-582/SOURCE.md): Urs Metzger's Mutopia LilyPond (no. 741, from Peters 8656, public
 * domain), 292 bars of 3/4 after the upbeat (bar 0): the ground alone, twenty variations, the "Thema fugatum" from bar 169. Four voices: the right hand's
 * two lines, the tenor (left/v6, with left/v14 where it takes the line in turn; in variation 20, where both sound, v14 is the band's, D363) and the pedal;
 * the few chord notes in short voices of their own go to their staff's line (the band's where they sound with it). Its entries (data/touch/582-entries.txt):
 * the ground's 21 statements in the passacaglia as subject 1, wherever the ground is (the pedal, then the soprano, alto and tenor in variations 11-14;
 * none in variation 15, where it is broken up), and the fugue's as a double fugue (D1117): the subject (subject 1) and the first countersubject (subject 2).
 */
const PASSACAGLIA: Spec[] = [
  {
    id: "bwv582",
    collection: "keyboard",
    number: 8,
    title: "Passacaglia and Fugue in C minor, BWV 582",
    short: "PASSACAGLIA AND FUGUE IN C MINOR",
    bwv: "582",
    key: "c",
    dir: "bach-582",
    mutopia: 741,
    ly: "bwv582.ly",
    lyVoices: ["right/v1", "right/v2", "left/v6", "pedal/v15"],
    lyAside: { "left/v14": "left/v6", "right/v3": "right/v1", "right/v5": "right/v2", "left/v7": "left/v6", "left/v8": "left/v6", "left/v9": "left/v6", "left/v10": "left/v6", "left/v12": "left/v6", "left/v13": "left/v6", "pedal/v16": "pedal/v15", "pedal/v17": "pedal/v15" },
    voiceNames: ["Soprano", "Alto", "Tenor", "Bass"],
    entries: true,
    keepOrnaments: true,
    // D2176: where the old print (Bach-Gesellschaft, Band 15) and the second typed copy correct the file: the left hand's C under its
    // E flat, the two long trills of bars 269-270 (the file writes them in a way the reader passes over; the upper one is the alto's), and the left hand's tied F.
    fixes: [moTo(2, 24, 0, "Eb3", "C3"), { voice: 0, bar: 269, at: "0", until: "1/32", pitch: "Ab4", toVoice: 1 }, moTie(2, 271, 0, "F3")],
    ornFixes: [moSign(1, 269, 0, "Ab4", "T"), moSign(2, 269, 0, "F3", "T")],
    defaultVoice: 0,
    credit: "MUTOPIA PROJECT · TYPESET BY URS METZGER FROM EDITION PETERS 8656 · PUBLIC DOMAIN",
  },
];

/**
 * D1129: the St Anne fugue, BWV 552/2 (Clavier-Übung III; data/sources/clavier-uebung-3/SOURCE.md, docs/research/CLAVIER-UEBUNG-III.md §3), from PDMX's
 * MuseScore 5081094 (CC0, kept as fetched): the fugue is the file's measures 206-322 (the prelude's 205 first), numbered afresh 1-117 as printed. Five
 * lines, Soprano, Alto, Tenor, Bass (the manuals) and Pedal, given note by note from a voice map (Spec.xmlVoiceMap; tools/touch/st-anne-voices.ts) as
 * the file's layers do not follow them; the pedal, written at 16-foot pitch (down to C1), read an octave up. Three metres: 4/2 (bars 1-36), 6/4
 * (37-81, manuals only: the pedal holds section I's last chord in bar 37 and is silent to bar 81), 12/8 (82-117). The file corrected where it
 * disagrees with the Bach-Gesellschaft print (Band 3, pp. 254-260): ST_ANNE_FIXES, each in data/sources/clavier-uebung-3/ST-ANNE-FIXES.md.
 */
const ST_ANNE_FIXES: NonNullable<Spec["fixes"]> = [
  { voice: 3, bar: 33, at: "0", from: "Eb4", length: "3/4" },
  { voice: 3, bar: 34, at: "7/4", from: "D4", to: "Eb4" },
  { voice: 0, bar: 36, at: "1/2", from: "F5", to: "Eb5" },
  { voice: 2, bar: 36, at: "1/2", from: "G4", length: "1/2" },
  { voice: 2, bar: 41, at: "1/2", until: "5/8", pitch: "Bb3", remove: true },
  { voice: 3, bar: 41, at: "3/4", from: "G3", to: "Ab3" },
  { voice: 3, bar: 46, at: "0", from: "Bb3", tie: true },
  { voice: 3, bar: 46, at: "1/2", until: "5/8", pitch: "Bb3", remove: true },
  { voice: 2, bar: 48, at: "11/8", from: "Eb4", to: "D4" },
  { voice: 1, bar: 52, at: "3/4", from: "G4", tie: true },
  { voice: 1, bar: 53, at: "0", from: "G4", tie: true },
  { voice: 1, bar: 67, at: "0", from: "F4", tie: true },
  { voice: 2, bar: 68, at: "0", add: "E3", dur: "1/4" },
  { voice: 2, bar: 68, at: "1/4", add: "F3", dur: "1/4" },
  { voice: 3, bar: 68, at: "1/4", from: "F3", length: "3/4" },
  { voice: 2, bar: 68, at: "3/4", from: "F3", to: "G3", length: "1/2" },
  { voice: 1, bar: 70, at: "0", from: "Bb4", to: "G4" },
  { voice: 2, bar: 73, at: "1/4", from: "C4", length: "1/2" },
  { voice: 2, bar: 73, at: "1/2", from: "B3", start: "3/4" },
  { voice: 1, bar: 74, at: "0", add: "C5", dur: "1/2" },
  { voice: 1, bar: 74, at: "1/2", add: "Bb4", dur: "1/4" },
  { voice: 1, bar: 78, at: "3/8", from: "Eb5", to: "C5" },
  { voice: 2, bar: 81, at: "9/8", until: "5/4", pitch: "D4", remove: true },
  { voice: 2, bar: 85, at: "3/8", until: "1/2", pitch: "D4", remove: true },
  { voice: 2, bar: 85, at: "9/8", until: "5/4", pitch: "Bb3", remove: true },
  { voice: 2, bar: 86, at: "17/16", from: "Eb4", to: "D4" },
  { voice: 2, bar: 89, at: "3/16", until: "1/4", pitch: "D4", remove: true },
  { voice: 2, bar: 89, at: "11/8", until: "23/16", pitch: "D4", remove: true },
  { voice: 1, bar: 90, at: "0", from: "Eb5", tie: true },
  { voice: 2, bar: 90, at: "5/8", until: "11/16", pitch: "Bb3", remove: true },
  { voice: 2, bar: 91, at: "0", from: "Eb4", tie: true },
  { voice: 2, bar: 94, at: "3/8", until: "7/16", pitch: "Bb3", remove: true },
  { voice: 2, bar: 96, at: "7/8", until: "1", pitch: "D4", remove: true },
  { voice: 0, bar: 99, at: "3/8", from: "D5", to: "Db5" },
  { voice: 2, bar: 102, at: "5/16", until: "3/8", pitch: "B3", remove: true },
  { voice: 2, bar: 102, at: "21/16", until: "11/8", pitch: "D4", remove: true },
  { voice: 2, bar: 103, at: "1/8", until: "1/4", pitch: "Bb3", remove: true },
  { voice: 0, bar: 103, at: "5/16", from: "Bb4", to: "A4" },
  { voice: 2, bar: 103, at: "17/16", until: "9/8", pitch: "Bb3", remove: true },
  { voice: 1, bar: 113, at: "9/8", from: "Bb4", tie: true },
  { voice: 0, bar: 114, at: "5/16", from: "Bb4", to: "C5" },
];
/**
 * D1144: the St Anne prelude, BWV 552/1 ("Praeludium pro Organo pleno"), from the same PDMX file: its measures 1-205, 2/2 as printed (C-barré). Five
 * lines, Soprano, Alto, Tenor, Bass (the manuals) and Pedal, from a voice map (bwv552-1-voices.json, written by tools/touch/st-anne-prelude-voices.ts:
 * PDMX's chords spread over layers that come and go, and no second witness exists): the pedal staff is the pedal; the manual notes divided into four
 * steady lines, each one note at a time; a chord's fifth manual note (where the free lines cannot take it) kept as a chord tone, a band-only note of
 * the line nearest it (D363): every note of the file sounds but a second notehead on one key. The pedal, written at 16-foot pitch, an octave up. PDMX's
 * "piano"/"forte" at the echoes are registration: not read (the loudness never follows the score). Corrected from the Bach-Gesellschaft print (Band 3,
 * pp. 173-183): ST_ANNE_PRELUDE_FIXES, each in data/sources/clavier-uebung-3/ST-ANNE-PRELUDE-FIXES.md.
 */
/**
 * D1144: a run the print writes in thirty-seconds (a tirata: three after a held note, or four after a rest) where PDMX fills the beat with sixteenths:
 * the run's `pitches`, PDMX's from sixteenth `first` of the bar, moved to end on the beat (`first` + their number), each a thirty-second; the held note
 * (`held`: its pitch and sixteenth) held on to the run, as the French overture plays the print's dotted figures.
 */
function tirata(voice: number, bar: number, first: number, pitches: string[], held?: [pitch: string, at: number]): NonNullable<Spec["fixes"]> {
  const n = pitches.length;
  const out: NonNullable<Spec["fixes"]> = [];
  if (held) out.push({ voice, bar, at: `${held[1]}/16`, from: held[0], length: `${2 * first + n - 2 * held[1]}/32` });
  pitches.forEach((pitch, k) => {
    const at = `${first + k}/16`;
    if (k < n - 1) out.push({ voice, bar, at, from: pitch, length: `${n - k + 1}/32` });
    out.push({ voice, bar, at, from: pitch, start: `${2 * first + n + k}/32` });
  });
  return out;
}
const ST_ANNE_PRELUDE_FIXES: NonNullable<Spec["fixes"]> = [
  // The tiratas in thirty-seconds: the opening's and its returns (bars 1, 30, 32, 203; 111 as 32), the echoes' (34, 36, 38; 113, 115, 117).
  ...tirata(0, 1, 5, ["Ab4", "G4", "F4"], ["Bb4", 0]),
  ...tirata(0, 30, 5, ["D5", "C5", "Bb4"], ["Eb5", 0]),
  ...tirata(0, 32, 13, ["G4", "F4", "Eb4"], ["Eb4", 8]),
  ...tirata(0, 34, 12, ["Ab4", "G4", "F4", "Eb4"]),
  ...tirata(0, 36, 12, ["Eb5", "D5", "C5", "Bb4"]),
  ...tirata(0, 38, 12, ["Eb5", "D5", "C5", "Bb4"]),
  ...tirata(0, 111, 13, ["C5", "Bb4", "Ab4"], ["C5", 8]),
  ...tirata(0, 113, 12, ["Db5", "C5", "Bb4", "Ab4"]),
  ...tirata(1, 115, 12, ["Ab4", "G4", "F4", "Eb4"]),
  ...tirata(1, 117, 12, ["Ab4", "G4", "F4", "Eb4"]),
  ...tirata(0, 203, 5, ["D5", "C5", "Bb4"], ["Eb5", 0]),
  // Bars 22 and 195: the print's line runs G3 (left hand) F4 E♭4 D4 E♭4 B♭3 (left hand): PDMX's D4s beside the G3 and the B♭3 are not printed.
  { voice: 1, bar: 22, at: "0", until: "1/16", pitch: "D4", remove: true },
  { voice: 3, bar: 22, at: "11/16", until: "3/4", pitch: "D4", remove: true },
  { voice: 1, bar: 195, at: "0", until: "1/16", pitch: "D4", remove: true },
  { voice: 3, bar: 195, at: "11/16", until: "3/4", pitch: "D4", remove: true },
  // Bar 174: the right hand's F4 G4 F4 E♭4 D4 passes to the left hand's C4 B3 A3: PDMX's second D4 beside the C4 is not printed.
  { voice: 2, bar: 174, at: "5/16", until: "3/8", pitch: "D4", remove: true },
  // Bar 123, as bar 44 a fourth up: the right hand's last D4 (PDMX C4).
  { voice: 2, bar: 123, at: "3/4", from: "C4", to: "D4" },
  // Bars 179-180 and 184-185, as bars 6-7 and 11-12: the print ties the notes over the bar.
  { voice: 2, bar: 180, at: "0", from: "Bb3", tie: true },
  { voice: 0, bar: 185, at: "0", from: "D5", tie: true },
  { voice: 1, bar: 185, at: "0", from: "F4", tie: true },
];
const ST_ANNE: Spec[] = [
  {
    id: "bwv552-1",
    collection: "cu3",
    number: 1,
    title: "Prelude and Fugue in E-flat major \"St Anne\", Prelude",
    short: "PRELUDE",
    bwv: "552/1",
    key: "Eb",
    dir: "clavier-uebung-3",
    mutopia: 0,
    xml: "5081094.mxl",
    xmlDir: "pdmx",
    page: "https://musescore.com/user/5199981/scores/5081094",
    xmlRanges: [[1, 205]],
    xmlByIndex: true,
    xmlPrint: true,
    xmlVoiceMap: "bwv552-1-voices.json",
    octaves: { 4: 1 },
    keepOrnaments: true,
    // D1144: the print's one short trill where PDMX writes the sign twice on the note (bars 12 and 185), its one trill in bar 104.
    ornFixes: [
      { bar: 12, at: "1/2", pitch: "Eb4", signs: "W" },
      { bar: 185, at: "1/2", pitch: "Eb4", signs: "W" },
      { bar: 104, at: "0", pitch: "Eb5", signs: "T" },
    ],
    fixes: ST_ANNE_PRELUDE_FIXES,
    voiceNames: ["Soprano", "Alto", "Tenor", "Bass", "Pedal"],
    entries: false,
    defaultVoice: 0,
    playable: [0, 1, 2, 3],
    credit: "PDMX · MUSESCORE SCORE 5081094 BY USER 5199981, CORRECTED FROM THE BACH-GESELLSCHAFT PRINT · CC0",
  },
  {
    id: "bwv552-2",
    collection: "cu3",
    // D1144: its place in the 1739 book (the prelude opens it, 1; the fugue closes it, 27).
    number: 27,
    title: "Prelude and Fugue in E-flat major \"St Anne\", Fugue",
    short: "FUGUE",
    bwv: "552/2",
    key: "Eb",
    dir: "clavier-uebung-3",
    mutopia: 0,
    xml: "5081094.mxl",
    xmlDir: "pdmx",
    page: "https://musescore.com/user/5199981/scores/5081094",
    xmlRanges: [[206, 322]],
    xmlByIndex: true,
    xmlPrint: true,
    xmlVoiceMap: "bwv552-2-voices.json",
    octaves: { 4: 1 },
    meters: [
      { bar: 1, meter: "4/2" },
      { bar: 37, meter: "6/4" },
      { bar: 82, meter: "12/8" },
    ],
    keepOrnaments: true,
    // D1129: the print's signs (D206): bar 81's short trill on D5 is PDMX's alone; the last bar's second sign is the Doppelt-Cadence from below with its mordent (D870), not a mordent.
    ornFixes: [
      { bar: 81, at: "1", pitch: "D5", signs: "" },
      { bar: 117, at: "3/8", pitch: "D5", signs: "DR" },
    ],
    fixes: ST_ANNE_FIXES,
    voiceNames: ["Soprano", "Alto", "Tenor", "Bass", "Pedal"],
    entries: true,
    // D1129: the tenor offered first (the busiest line: it opens the fugue and runs in quavers and semiquavers through II and III); the pedal not
    // offered: it rests through the whole of section II (bars 38-81) and is mostly the first subject in long notes.
    defaultVoice: 2,
    playable: [0, 1, 2, 3],
    credit: "PDMX · MUSESCORE SCORE 5081094 BY USER 5199981, CORRECTED FROM THE BACH-GESELLSCHAFT PRINT · CC0",
  },
];

/**
 * D1143: Clavier-Übung III's two "Allein Gott in der Höh sei Ehr" settings after the Kyrie (the 1739 book's 9th and 10th pieces), from Urs Metzger's
 * Mutopia LilyPond (Edition Peters 8661; data/sources/clavier-uebung-3/SOURCE.md), kept as fetched. 676, the trio "a 2 Clav. e Pedale": three moving
 * lines, the hymn paraphrased in the upper two (no long-note cantus), checked note by note against PDMX's MuseScore 5910867 (CC0): 2,353 of 2,358
 * notes agree, the five others read in the Bach-Gesellschaft print (Band 3, pp. 199-204), Mutopia right in all five. 677, the fughetta (manualiter),
 * read against the print bar by bar: no difference. The signs as the print has them (CU3_676_ORN; data/sources/clavier-uebung-3/CU3-676-677-FIXES.md).
 */
const CU3_METZGER = (no: number) => `MUTOPIA PROJECT NO. ${no} · TYPESET BY URS METZGER FROM EDITION PETERS 8661 · CC BY-SA 3.0`;
// The print's cadential sign (a hook from below, the wavy line, a stroke: Bach's Doppelt-Cadence und Mordant, D870) where Mutopia writes other signs or none;
// at 65 and 102 the print shows the hook and the wavy line without the stroke (the Doppelt-Cadence alone); 48 the wavy line with the stroke (Trillo und Mordant);
// 117's sign is the pedal's F♯ (Mutopia sets it on the left hand's A). Bars: 0 the upbeat, then 1-126.
const CU3_676_ORN: NonNullable<Spec["ornFixes"]> = [
  { bar: 15, at: "3/8", pitch: "A4", voice: 1, signs: "DR" },
  { bar: 32, at: "3/8", pitch: "F#4", voice: 1, signs: "DR" },
  { bar: 48, at: "3/8", pitch: "A4", voice: 0, signs: "TR" },
  { bar: 65, at: "3/8", pitch: "F#4", voice: 0, signs: "D" },
  { bar: 81, at: "3/8", pitch: "G#4", voice: 0, signs: "DR" },
  { bar: 90, at: "3/8", pitch: "A4", voice: 1, signs: "DR" },
  { bar: 102, at: "3/8", pitch: "F#4", voice: 1, signs: "D" },
  { bar: 107, at: "3/8", pitch: "C#5", voice: 0, signs: "DR" },
  { bar: 117, at: "3/8", pitch: "A4", voice: 1, signs: "" },
  { bar: 117, at: "3/8", pitch: "F#3", voice: 2, signs: "DR" },
  { bar: 121, at: "3/8", pitch: "F#4", voice: 0, signs: "DR" },
];
/**
 * D1160: the manualiter settings (672-675, 679, 681, 683, 685, 687, 689), in the 1739 book's order, from Urs Metzger's Mutopia LilyPond (Edition Peters 8660-8662;
 * 687 from Wolfram's Bach-Album), kept as fetched; 685 and 689 from the Wikimedia Commons organ MIDI (data/sources/clavier-uebung-3/commons-midi: step-entered,
 * each line copied at other octaves, one copy of each read), every bar of both read against the Bach-Gesellschaft print (Band 3, pp. 228, 239-241;
 * data/sources/clavier-uebung-3/CU3-MANUALITER-FIXES.md). 675 and 687 carry a printed repeat with two endings: read once through, the second ending (the reader's
 * `\repeat volta 1` already takes it), the repeat not played (D1078: REPEAT is the player's choice and not live for players; the endings are R1-R3).
 */
const CU3_MUTOPIA = (no: number, ed: string, lic = "CC BY-SA 3.0") => `MUTOPIA PROJECT NO. ${no} · TYPESET BY URS METZGER FROM ${ed} · ${lic}`;
const CU3_COMMONS = (n: number) => `WIKIMEDIA COMMONS · ORGAN-BWV${n}.MID, LISTED AS PUBLIC DOMAIN · READ AGAINST THE BACH-GESELLSCHAFT PRINT`;
const CU3_MANUALITER: Spec[] = [
  {
    id: "bwv672", collection: "cu3", number: 5, title: "Kyrie, Gott Vater in Ewigkeit, BWV 672", short: "KYRIE, GOTT VATER IN EWIGKEIT · ALIO MODO",
    bwv: "672", key: "e", dir: "clavier-uebung-3", lyDir: "mutopia/BWV672", mutopia: 1279, ly: "bwv672.ly", mid: "bwv672.mid",
    lyVoices: ["upper/v1", "upper/v2", "upper/v3", "lower/v4"], keepOrnaments: true, voiceNames: FOUR, defaultVoice: 0, entries: false,
    credit: CU3_MUTOPIA(1279, "EDITION PETERS 8662"),
  },
  {
    id: "bwv673", collection: "cu3", number: 6, title: "Christe, aller Welt Trost, BWV 673", short: "CHRISTE, ALLER WELT TROST · ALIO MODO",
    bwv: "673", key: "e", dir: "clavier-uebung-3", lyDir: "mutopia/BWV673", mutopia: 1280, ly: "bwv673.ly", mid: "bwv673.mid",
    lyVoices: ["upper/v1", "upper/v2", "lower/v4", "lower/v3"], keepOrnaments: true, voiceNames: FOUR, defaultVoice: 0, entries: false,
    credit: CU3_MUTOPIA(1280, "EDITION PETERS 8662"),
  },
  {
    id: "bwv674", collection: "cu3", number: 7, title: "Kyrie, Gott heiliger Geist, BWV 674", short: "KYRIE, GOTT HEILIGER GEIST · ALIO MODO",
    bwv: "674", key: "e", dir: "clavier-uebung-3", lyDir: "mutopia/BWV674", mutopia: 1281, ly: "bwv674.ly", mid: "bwv674.mid",
    lyVoices: ["upper/v1", "upper/v2", "lower/v3", "lower/v4"], keepOrnaments: true, voiceNames: FOUR, defaultVoice: 0, entries: false,
    credit: CU3_MUTOPIA(1281, "EDITION PETERS 8662"),
  },
  {
    id: "bwv675", collection: "cu3", number: 8, title: "Allein Gott in der Höh sei Ehr, BWV 675", short: "ALLEIN GOTT IN DER HÖH SEI EHR · A 3, CANTO FERMO IN ALTO",
    bwv: "675", key: "F", dir: "clavier-uebung-3", lyDir: "mutopia/BWV675", mutopia: 1326, ly: "bwv675.ly", mid: "bwv675.mid",
    lyVoices: ["upper/v1|upper/v2", "upper/v4", "lower/v5"], lyAside: { "upper/v3": "upper/v1|upper/v2" }, keepOrnaments: true,
    voiceNames: ["Soprano", "Alto (hymn)", "Bass"], playable: [0, 2], defaultVoice: 0, entries: false,
    credit: CU3_MUTOPIA(1326, "EDITION PETERS 8661"),
  },
  {
    id: "bwv679", collection: "cu3", number: 12, title: "Fughetta super: Dies sind die heil'gen zehn Gebot, BWV 679", short: "FUGHETTA SUPER: DIESS SIND DIE HEIL'GEN ZEHN GEBOT",
    bwv: "679", key: "G", dir: "clavier-uebung-3", lyDir: "mutopia/BWV679", mutopia: 1374, ly: "bwv679.ly", mid: "bwv679.mid",
    lyVoices: ["upper/v1", "upper/v2", "lower/v3", "lower/v4"], keepOrnaments: true, voiceNames: FOUR, defaultVoice: 0, entries: true,
    credit: CU3_MUTOPIA(1374, "EDITION PETERS 8661"),
  },
  {
    id: "bwv681", collection: "cu3", number: 14, title: "Fughetta super: Wir glauben all an einen Gott, BWV 681", short: "FUGHETTA SUPER: WIR GLAUBEN ALL AN EINEN GOTT",
    bwv: "681", key: "e", dir: "clavier-uebung-3", lyDir: "mutopia/BWV681", mutopia: 1377, ly: "bwv681.ly", mid: "bwv681.mid",
    lyVoices: ["upper/v1", "upper/v7", "lower/v8"],
    lyAside: { "upper/v2": "upper/v1", "upper/v3": "upper/v1", "upper/v4": "upper/v1", "upper/v5": "upper/v1", "upper/v6": "upper/v1", "lower/v9": "lower/v8", "lower/v10": "lower/v8", "lower/v11": "lower/v8", "lower/v12": "lower/v8", "lower/v13": "lower/v8", "lower/v14": "lower/v8", "lower/v15": "lower/v8" },
    keepOrnaments: true, voiceNames: THREE, defaultVoice: 0, entries: true,
    credit: CU3_MUTOPIA(1377, "EDITION PETERS 8662"),
  },
  {
    id: "bwv683", collection: "cu3", number: 16, title: "Vater unser im Himmelreich, BWV 683", short: "VATER UNSER IM HIMMELREICH · ALIO MODO",
    bwv: "683", key: "d", dir: "clavier-uebung-3", lyDir: "mutopia/BWV683", mutopia: 1626, ly: "bwv683.ly", mid: "bwv683.mid",
    lyVoices: ["soprano", "alto", "tenor", "bass"], keepOrnaments: true, voiceNames: ["Soprano (hymn)", "Alto", "Tenor", "Bass"], playable: [1, 2, 3], defaultVoice: 1, entries: false,
    credit: CU3_MUTOPIA(1626, "EDITION PETERS 8660", "CC BY-SA 4.0"),
  },
  {
    id: "bwv685", collection: "cu3", number: 18, title: "Christ unser Herr zum Jordan kam, BWV 685", short: "CHRIST UNSER HERR ZUM JORDAN KAM · ALIO MODO",
    bwv: "685", key: "d", dir: "clavier-uebung-3", lyDir: "commons-midi", mutopia: 0, mid: "Organ-BWV685.mid", fromMidi: true, midiTracks: [0, 3, 6], midiPartial: 1,
    page: "https://commons.wikimedia.org/wiki/File:Organ-BWV685.mid", keepOrnaments: true,
    // The MIDI plays each of the print's six short trill signs (the small wavy line over a minim) written out as thirty-seconds with an approach and a
    // termination (sixteen notes, two quarters); the print has the plain minim and the sign (the game adds no notes, D1160): the run is one minim
    // again, the main note the lower one of the shake (the MIDI starts on the upper note), the sign W. Bars as the print has them (0 the upbeat).
    fixes: [
      { voice: 0, bar: 1, at: "1/4", until: "3/4", remove: true }, { voice: 0, bar: 1, at: "1/4", add: "A4", dur: "1/2" },
      { voice: 0, bar: 3, at: "1/4", until: "3/4", remove: true }, { voice: 0, bar: 3, at: "1/4", add: "B4", dur: "1/2" },
      { voice: 2, bar: 5, at: "1/4", until: "3/4", remove: true }, { voice: 2, bar: 5, at: "1/4", add: "E3", dur: "1/2" },
      { voice: 2, bar: 7, at: "1/4", until: "3/4", remove: true }, { voice: 2, bar: 7, at: "1/4", add: "C#3", dur: "1/2" },
      { voice: 2, bar: 21, at: "1/4", until: "3/4", remove: true }, { voice: 2, bar: 21, at: "1/4", add: "G3", dur: "1/2" },
      { voice: 1, bar: 24, at: "1/4", until: "3/4", remove: true }, { voice: 1, bar: 24, at: "1/4", add: "B3", dur: "1/2" },
      // Bar 12: the print's small note (a long appoggiatura from below, G5) before the dotted crotchet A5: the MIDI plays it as a sixteenth taken from the A5;
      // one dotted crotchet again and the grace as a sign (the print's note, not an added one).
      { voice: 0, bar: 12, at: "0", until: "3/8", remove: true }, { voice: 0, bar: 12, at: "0", add: "A5", dur: "3/8" },
      // The final bass note: the print has the bass on A2 (the open staff's lower note of the octave pair; the A3 above it is the alto's, written in the bass
      // staff); the MIDI has A3, an octave up (the line's last leap was E2-A3).
      { voice: 2, bar: 27, at: "0", from: "A3", to: "A2" },
    ],
    ornFixes: [
      { bar: 1, at: "1/4", pitch: "A4", voice: 0, signs: "W" }, { bar: 3, at: "1/4", pitch: "B4", voice: 0, signs: "W" },
      { bar: 5, at: "1/4", pitch: "E3", voice: 2, signs: "W" }, { bar: 7, at: "1/4", pitch: "C#3", voice: 2, signs: "W" },
      { bar: 21, at: "1/4", pitch: "G3", voice: 2, signs: "W" }, { bar: 24, at: "1/4", pitch: "B3", voice: 1, signs: "W" },
      { bar: 12, at: "0", pitch: "A5", voice: 0, graces: ["QG5"] },
    ],
    voiceNames: THREE, defaultVoice: 0, entries: true, credit: CU3_COMMONS(685),
  },
  {
    id: "bwv687", collection: "cu3", number: 20, title: "Aus tiefer Not schrei ich zu dir, BWV 687", short: "AUS TIEFER NOTH SCHREI' ICH ZU DIR · A 4, ALIO MODO",
    bwv: "687", key: "f#", dir: "clavier-uebung-3", lyDir: "mutopia/BWV687", mutopia: 694, ly: "bwv687.ly", mid: "bwv687.mid",
    lyVoices: ["upper/v1|upper/v4", "upper/v2|upper/v3", "lower/v5|lower/v6", "lower/v10"],
    lyAside: { "lower/v7": "lower/v10", "lower/v8": "lower/v10", "lower/v9": "lower/v10" }, keepOrnaments: true, voiceNames: ["Soprano (hymn)", "Alto", "Tenor", "Bass"], playable: [1, 2, 3], defaultVoice: 1, entries: false,
    credit: CU3_MUTOPIA(694, "WOLFRAM'S BACH-ALBUM, C. F. PETERS", "PUBLIC DOMAIN"),
  },
  {
    id: "bwv689", collection: "cu3", number: 22, title: "Fuga super: Jesus Christus unser Heiland, BWV 689", short: "FUGA SUPER: JESUS CHRISTUS UNSER HEILAND",
    bwv: "689", key: "f", endAtLastNote: true, dir: "clavier-uebung-3", lyDir: "commons-midi", mutopia: 0, mid: "Organ-BWV689.mid", fromMidi: true, midiTracks: [0, 3, 6, 9], midiPartial: 0, midiSpell: ["C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"],
    page: "https://commons.wikimedia.org/wiki/File:Organ-BWV689.mid", keepOrnaments: false,
    fixes: [
      // Bar 15, the bass: the print has a crotchet C3 (beat 2) and the group F3 G3 A♭3 G3; the MIDI has two quavers C2, C3 there and F3 for the last G3.
      { voice: 3, bar: 15, at: "1/4", until: "1/2", remove: true }, { voice: 3, bar: 15, at: "1/4", add: "C3", dur: "1/4" },
      { voice: 3, bar: 15, at: "7/8", from: "F3", to: "G3" },
      // The last bar: the print ends on a chord of crotchets (F5, C5, A♮4 above, F2 below), then a crotchet rest and a minim rest; the MIDI holds it a semibreve.
      { voice: 0, bar: 67, at: "0", from: "F5", length: "1/4" }, { voice: 0, bar: 67, at: "0", from: "C5", length: "1/4" },
      { voice: 1, bar: 67, at: "0", from: "A4", length: "1/4" }, { voice: 3, bar: 67, at: "0", from: "F2", length: "1/4" },
      // The tenor's F3 held from bar 62 is tied to the chord's first crotchet (the MIDI holds it to the bar's end).
      { voice: 2, bar: 62, at: "0", from: "F3", length: "21/4" },
    ],
    voiceNames: FOUR, defaultVoice: 0, entries: true, credit: CU3_COMMONS(689),
  },
  // D1203: BWV 684, 686, 688 (the large settings, Commons MIDI only like 685 and 689): each line at the octave the print writes it (read against
  // BG Band 3, pp. 224-227, 229-231, 234-237: the clefs and lines of the first systems), the file's other octave copies left out.
  {
    id: "bwv684", collection: "cu3", number: 17, title: "Christ unser Herr zum Jordan kam, BWV 684", short: "CHRIST UNSER HERR ZUM JORDAN KAM · CANTO FERMO IN PEDALE",
    bwv: "684", key: "c", dir: "clavier-uebung-3", lyDir: "commons-midi", mutopia: 0, mid: "Organ-BWV684.mid", fromMidi: true, midiKeepOrder: true, midiSpell: ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"], midiTracks: [0, 3, 7, 9], midiPartial: 0,
    // The file plays the printed repeat (a dal segno at bar 7) out: bars 1-22, the first ending 23, bars 7-22 again (identical, checked), the second ending 40: read once, the second ending (D1078 (4)).
    midiCut: [[23, 39]],
    page: "https://commons.wikimedia.org/wiki/File:Organ-BWV684.mid", keepOrnaments: false,
    voiceNames: ["Soprano", "Alto", "Tenor", "Pedal (hymn)"], playable: [0, 1, 2], defaultVoice: 0, entries: false, credit: CU3_COMMONS(684),
  },
  {
    id: "bwv686", collection: "cu3", number: 19, title: "Aus tiefer Not schrei ich zu dir, BWV 686", short: "AUS TIEFER NOT SCHREI ICH ZU DIR · A 6, IN ORGANO PLENO CON PEDALE DOPPIO",
    bwv: "686", key: "e", dir: "clavier-uebung-3", lyDir: "commons-midi", mutopia: 0, mid: "Organ-BWV686.mid", fromMidi: true, midiKeepOrder: true, midiSpell: ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "Bb", "B"], midiTracks: [0, 1, 2, 3, 4, 5], midiPartial: 0,
    // The file plays the printed repeat out (bars 2-21, the first ending 22, bars 2-21 again, the second ending 43): read once, the second ending (D1078 (4)); the second pass is the one cut to (the first has bar 17's tied F5 struck twice, the print ties it).
    midiCut: [[2, 22]],
    page: "https://commons.wikimedia.org/wiki/File:Organ-BWV686.mid", keepOrnaments: false,
    voiceNames: ["Soprano", "Alto", "Tenor", "Bass", "Pedal (hymn)", "Pedal"], playable: [0, 1, 2, 3], defaultVoice: 0, entries: true, credit: CU3_COMMONS(686),
  },
  {
    id: "bwv688", collection: "cu3", number: 21, title: "Jesus Christus unser Heiland, BWV 688", short: "JESUS CHRISTUS UNSER HEILAND · CANTO FERMO IN PEDALE",
    bwv: "688", key: "d", dir: "clavier-uebung-3", lyDir: "commons-midi", mutopia: 0, mid: "Organ-BWV688.mid", fromMidi: true, midiKeepOrder: true, midiTracks: [1, 4, 7], midiShift: { 0: 1 }, midiPartial: 0,
    // The last bar: the print ends on a chord of crotchets (D4 F♯4 A4 D5 above, D2 below), then two crotchet rests; the file rolls the chord as three
    // thirty-seconds and holds the top note for three quarters.
    fixes: [
      { voice: 0, bar: 118, at: "0", until: "1/4", remove: true },
      { voice: 0, bar: 118, at: "0", add: "D5", dur: "1/4" }, { voice: 0, bar: 118, at: "0", add: "A4", dur: "1/4", chord: true },
      { voice: 0, bar: 118, at: "0", add: "F#4", dur: "1/4", chord: true }, { voice: 0, bar: 118, at: "0", add: "D4", dur: "1/4", chord: true },
      { voice: 1, bar: 118, at: "0", from: "D2", length: "1/4" },
    ],
    endAtLastNote: true,
    page: "https://commons.wikimedia.org/wiki/File:Organ-BWV688.mid", keepOrnaments: false,
    voiceNames: ["Upper voice", "Lower voice", "Pedal (hymn)"], playable: [0, 1], defaultVoice: 0, entries: false, credit: CU3_COMMONS(688),
  },
];
const CU3_CHORALES: Spec[] = [
  {
    id: "bwv676",
    collection: "cu3",
    number: 9,
    title: "Allein Gott in der Höh sei Ehr, BWV 676",
    short: "ALLEIN GOTT IN DER HÖH SEI EHR · A 2 CLAV. E PEDALE",
    bwv: "676",
    key: "G",
    dir: "clavier-uebung-3",
    lyDir: "mutopia/BWV676",
    mutopia: 1327,
    ly: "bwv676.ly",
    mid: "bwv676.mid",
    lyVoices: ["right/v1", "left/v2", "pedal"],
    keepOrnaments: true,
    ornByVoice: true,
    ornFixes: CU3_676_ORN,
    voiceNames: ["Right hand", "Left hand", "Pedal"],
    // D1143: every line offered, the right hand first. The pedal too: a walking bass in quavers and crotchets with octave leaps all through (1.3
    // notes a quarter), never the hymn in long notes; only the last four bars hold one note.
    playable: [0, 1, 2],
    defaultVoice: 0,
    entries: false,
    credit: CU3_METZGER(1327),
  },
  {
    id: "bwv677",
    collection: "cu3",
    number: 10,
    title: "Fughetta super: Allein Gott in der Höh sei Ehr, BWV 677",
    short: "FUGHETTA SUPER: ALLEIN GOTT IN DER HÖH SEI EHR",
    bwv: "677",
    key: "A",
    dir: "clavier-uebung-3",
    lyDir: "mutopia/BWV677",
    mutopia: 1372,
    ly: "bwv677.ly",
    mid: "bwv677.mid",
    lyVoices: ["upper/v1", "upper/v2", "lower/v3"],
    keepOrnaments: true,
    voiceNames: THREE,
    defaultVoice: 0,
    entries: true,
    credit: CU3_METZGER(1372),
  },
];


/**
 * D1155: the first organ fugues (docs/research/ORGAN-FUGUES.md; the owner's rulings 30 Nov - 1 Dec 2026), MORE BACH › ORGAN › ORGAN FUGUES, in BWV
 * order: 537, 542, 543 (the fugue; the prelude waits for its single-line prototype), 544, 578. Sources (data/sources/organ-fugues/SOURCE.md): PDMX
 * 2699226, 5081090, 4197871 (CC0 / public domain) and Mutopia's 542 (public domain) and 544 (CC BY-SA 3.0), kept as fetched; corrected where they
 * disagree with the Neue Bach-Ausgabe, read as a private check only (D366; check/NBA-CHECK.md: the fixes and signs below are its lists). PDMX's
 * pedals of 537 and 543 are written at 16-foot pitch: read an octave up (578's is written at pitch).
 */
const OF_DIR = "organ-fugues";
const OF_PDMX = (id: number, who: string) => `PDMX · MUSESCORE SCORE ${id} BY ${who}, CORRECTED FROM THE NEUE BACH-AUSGABE · ${id === 2699226 ? "PUBLIC DOMAIN" : "CC0"}`;
/** A beat of the NBA-CHECK lists (quarters from 1) as a place in the bar (whole notes): "2.5" -> "3/8". */
const q = (beat: number) => `${Math.round((beat - 1) * 48)}/192`;
// D1155: BWV 537 (NBA-CHECK: file bar N = NBA bar N-1; here the bars are numbered as the NBA, the upbeat bar 0). Voices: 0 soprano, 1 alto, 2 tenor, 3 pedal.
const BWV537_FIXES: NonNullable<Spec["fixes"]> = [
  { voice: 2, bar: 31, at: q(2), from: "E3", to: "Eb3" },
  { voice: 2, bar: 33, at: q(2), from: "G#3", to: "G3" },
  { voice: 1, bar: 40, at: q(2.5), from: "G#4", to: "A4" },
  { voice: 0, bar: 90, at: q(1.5), from: "B4", to: "Bb4" },
  { voice: 3, bar: 114, at: q(4), from: "B2", to: "Bb2" },
  // D2177: the corrections once made in bars 64 and 121 were misreadings: the file and the Bach-Gesellschaft agree there (and the sequence does too).
];
// D1155: BWV 543's fugue (6/8; NBA-CHECK's bars as numbered from the fugue's first, beats in quarters).
const BWV543_FIXES: NonNullable<Spec["fixes"]> = [
  // Notes a step or a third off.
  { voice: 0, bar: 19, at: q(2), from: "E5", to: "C5" },
  { voice: 0, bar: 19, at: q(2.25), from: "F5", to: "D5" },
  { voice: 1, bar: 19, at: q(3.75), from: "B4", to: "A4" },
  // Bar 26: the alto strikes E4 on the downbeat (a semiquaver); bar 27: its E4 tied over from bar 26.
  { voice: 1, bar: 26, at: q(1), from: "E4", strike: true },
  // (the file writes the alto's last quaver of bar 26 in the left hand's layer: moved to the alto, then held into bar 27)
  { voice: 2, bar: 26, at: q(3.5), until: q(3.75), pitch: "E4", toVoice: 1 },
  { voice: 1, bar: 26, at: q(3.5), from: "E4", tie: true },
  { voice: 1, bar: 27, at: q(1), from: "E4", tie: true },
  { voice: 1, bar: 31, at: q(1), from: "A4", length: "3/8", to: "B4" },
  { voice: 1, bar: 31, at: q(2.5), add: "A4", dur: "1/8" },
  { voice: 3, bar: 32, at: q(1.75), from: "C3", to: "C#3" },
  { voice: 2, bar: 59, at: q(1), from: "D4", to: "B3" },
  { voice: 2, bar: 59, at: q(1.25), from: "C4", to: "A3" },
  { voice: 2, bar: 59, at: q(1.5), from: "D4", to: "B3" },
  { voice: 0, bar: 78, at: q(3.75), from: "E5", to: "F5" },
  { voice: 0, bar: 87, at: q(2.75), from: "B4", to: "A4" },
  { voice: 0, bar: 87, at: q(3.25), from: "B4", to: "A4" },
  { voice: 0, bar: 87, at: q(3.75), from: "B4", to: "A4" },
  { voice: 0, bar: 109, at: q(1.25), from: "C5", to: "A4" },
  { voice: 1, bar: 121, at: q(3.5), from: "D4", to: "E4" },
  { voice: 2, bar: 122, at: q(1), from: "D3", length: "1/2", to: "F3" },
  { voice: 3, bar: 122, at: q(3.75), from: "G2", to: "A2" },
  { voice: 1, bar: 132, at: q(1.5), from: "G4", to: "E4" },
  { voice: 0, bar: 135, at: q(3), from: "F5", to: "E5" },
  { voice: 2, bar: 135, at: q(3.75), from: "G#3", to: "E3" },
  { voice: 0, bar: 136, at: q(2.5), from: "C#5", to: "C5" },
  { voice: 0, bar: 136, at: q(3), from: "F5", to: "F#5" },
  { voice: 0, bar: 136, at: q(3.5), from: "C#5", to: "C5" },
  { voice: 2, bar: 138, at: q(1.75), from: "C3", to: "E3" },
  // Stray doubled notes (a hidden second layer in the file).
  { voice: 1, bar: 49, at: q(1.5), until: q(1.75), pitch: "D4", remove: true },
  { voice: 2, bar: 51, at: q(1.5), until: q(1.75), pitch: "B3", remove: true },
  { voice: 1, bar: 51, at: q(1.75), until: q(2), pitch: "D#4", remove: true },
  ...[63, 64, 65].map((bar) => ({ voice: 2, bar, at: q(3.5), until: q(3.75), pitch: "B3", remove: true as const })),
  ...[66, 67, 68].map((bar) => ({ voice: 1, bar, at: q(3.5), until: q(3.75), pitch: "D4", remove: true as const })),
  { voice: 2, bar: 83, at: q(3), until: q(3.25), pitch: "Bb3", remove: true },
  { voice: 2, bar: 84, at: q(3), until: q(3.25), pitch: "B3", remove: true },
  { voice: 1, bar: 85, at: q(3), from: "D4", tie: true },
  moLen(1, 85, 0, "D4", 16),
  ...[91, 92, 93].flatMap((bar) => [
    { voice: 2, bar, at: q(1.25), until: q(1.5), pitch: "B3", remove: true as const },
    { voice: 1, bar, at: q(1.5), until: q(1.75), pitch: "D4", remove: true as const },
    { voice: 2, bar, at: q(1.75), until: q(2), pitch: "B3", remove: true as const },
    { voice: 1, bar, at: q(2), until: q(2.25), pitch: "D4", remove: true as const },
  ]),
  { voice: 2, bar: 94, at: q(1.25), until: q(1.5), pitch: "B3", remove: true },
  ...[114, 120, 121].map((bar) => ({ voice: 1, bar, at: q(1.5), until: q(1.75), pitch: "D4", remove: true as const })),
  // Bar 69: the soprano's E5 tied in from bar 68 (a dotted eighth in all), then E5 D5 C5 B4 A4, then B4 held into bar 70 (D2177).
  moLen(0, 68, 12, "E5", 18),
  ...([[2.5, "B4"], [2.25, "A4"], [2, "B4"], [1.75, "C5"], [1.5, "D5"], [1.25, "E5"]] as const).flatMap(([b, pitch]) => [
    { voice: 0, bar: 69, at: q(b), from: pitch, length: "3/16" },
    { voice: 0, bar: 69, at: q(b), from: pitch, start: q(b + 0.5) },
  ]),
  moLen(0, 69, 16, "B4", 14),
  // Read against the Bach-Gesellschaft's print (D2177).
  moOut(2, 115, 4, "B3"),
  moTo(2, 123, 16, "G3", "G#3"),
  // Bar 150: from 2.5 three sextuplet groups (six notes to an eighth: G♯3 B3 E4 D♯4 B4 F4), not thirty-seconds spilling into the last bar; the
  // file's B3s beside each group's E4 are not printed.
  ...[0, 1, 2].map((g) => ({ voice: 2, bar: 150, at: q(2.75 + 0.75 * g), until: q(2.875 + 0.75 * g), pitch: "B3", remove: true as const })),
  ...[0, 1, 2].flatMap((g) =>
    (["G#3", "B3", "E4", "D#4", "B4", "F4"] as const).flatMap((pitch, j) => {
      const voice = j < 2 ? 2 : 0;
      const at = q(2.5 + 0.75 * g + 0.125 * j);
      return [
        { voice, bar: 150, at, from: pitch, start: q(2.5 + 0.5 * g + j / 12) },
        { voice, bar: 150, at: q(2.5 + 0.5 * g + j / 12), from: pitch, length: "1/48" },
      ];
    }),
  ),
];
/**
 * D1155: BWV 543's prelude (the same PDMX file, bars 1-53), NOT in the game yet: the owner sees a prototype of its single running line first
 * (tools/touch/bwv543-prelude-line.ts; workshop/listening/bwv543-prelude/). Its layers as four streams (the line is joined from them by the prototype),
 * the pedal an octave up, NBA-CHECK's eleven fixes (stray doubled notes, three wrong notes; no ornament signs in the prelude).
 */
export const BWV543_PRELUDE: Spec = {
  id: "bwv543-1",
  collection: "ofugue",
  number: 3,
  title: "Prelude and Fugue in A minor, BWV 543, Prelude",
  short: "PRELUDE IN A MINOR",
  bwv: "543/1",
  key: "a",
  dir: OF_DIR,
  mutopia: 0,
  xml: "BWV543-5081090.mxl",
  xmlDir: "pdmx",
  page: "https://musescore.com/score/5081090",
  xmlRanges: [[1, 53]],
  xmlByIndex: true,
  xmlPrint: true,
  xmlVoices: ["1:1", "1:2|1:3|1:4", "2:5|2:6|2:7|2:8", "3:9"],
  octaves: { 3: 1 },
  fixes: [
    { voice: 0, bar: 5, at: q(2 + 2 / 3), until: q(3), pitch: "D4", remove: true },
    { voice: 0, bar: 6, at: q(1 + 1 / 6), until: q(1.5), pitch: "D4", remove: true },
    { voice: 0, bar: 6, at: q(2 + 2 / 3), until: q(3), pitch: "D4", remove: true },
    { voice: 0, bar: 14, at: q(2.5), from: "C4", to: "D4" },
    { voice: 0, bar: 14, at: q(3.5), from: "C4", to: "E4" },
    { voice: 0, bar: 14, at: q(4.5), from: "C4", to: "E4" },
    { voice: 2, bar: 16, at: q(3 + 1 / 6), until: q(3.5), pitch: "Bb3", remove: true },
    { voice: 2, bar: 16, at: q(4 + 1 / 6), until: q(4.5), pitch: "Bb3", remove: true },
    { voice: 2, bar: 21, at: q(2 + 1 / 6), from: "A3", to: "B3" },
    { voice: 2, bar: 21, at: q(2 + 1 / 3), from: "D4", to: "E4" },
    { voice: 0, bar: 31, at: q(2), until: q(2.75), pitch: "D4", remove: true },
    { voice: 0, bar: 34, at: q(1), until: q(1.5), pitch: "D4", remove: true },
    { voice: 2, bar: 35, at: q(2.625), until: q(2.75), pitch: "B3", remove: true },
    { voice: 2, bar: 35, at: q(2.875), until: q(3), pitch: "B3", remove: true },
    { voice: 0, bar: 36, at: q(3), from: "B4", to: "A4" },
    { voice: 3, bar: 43, at: q(1.5), from: "E2", to: "D2" },
    { voice: 0, bar: 44, at: q(1.5), from: "G4", to: "G#4" },
    { voice: 2, bar: 44, at: q(2.25), until: q(2.5), pitch: "B3", remove: true },
  ],
  voiceNames: ["Right hand", "Right hand 2", "Left hand", "Pedal"],
  entries: false,
  credit: OF_PDMX(5081090, "USER 5199981"),
};
const ORGAN_FUGUES: Spec[] = [
  {
    id: "bwv537",
    collection: "ofugue",
    reed16: 3,
    number: 1,
    title: "Fantasia and Fugue in C minor, BWV 537, Fugue",
    short: "FUGUE IN C MINOR",
    bwv: "537",
    key: "c",
    dir: OF_DIR,
    mutopia: 0,
    xml: "BWV537-2699226.mxl",
    xmlDir: "pdmx",
    page: "https://musescore.com/score/2699226",
    xmlRanges: [[49, 179]],
    xmlByIndex: true,
    xmlPrint: true,
    xmlPickup: true,
    xmlVoices: ["1:1", "1:2|1:3", "2:5|2:6", "3:9"],
    octaves: { 3: 1 },
    keepOrnaments: true,
    fixes: BWV537_FIXES,
    // D1155: NBA bars 101-102: the trill on the top note E♭5, not on the alto's G4 (the left hand's C4 keeps its own).
    ornFixes: [
      { bar: 101, at: "0", pitch: "G4", signs: "" },
      { bar: 101, at: "0", pitch: "Eb5", signs: "T" },
    ],
    voiceNames: ["Soprano", "Alto", "Tenor", "Pedal"],
    entries: true,
    defaultVoice: 0,
    // D1155: the pedal plain (0.5 notes a quarter): the band's.
    playable: [0, 1, 2],
    credit: OF_PDMX(2699226, "SAMUEL RICKE"),
  },
  {
    id: "bwv542",
    collection: "ofugue",
    reed16: 3,
    number: 2,
    title: "Fantasia and Fugue in G minor \"Great\", BWV 542, Fugue",
    short: "FUGUE IN G MINOR \"GREAT\"",
    bwv: "542",
    key: "g",
    dir: OF_DIR,
    lyDir: "mutopia/BWV542",
    mutopia: 984,
    ly: "bwv542.ly",
    score: 2,
    lyVoices: ["right/v1", "right/v6", "left/v9", "pedalFuga/v10"],
    lyAside: { "right/v2": "right/v1", "right/v3": "right/v1", "right/v5": "right/v6", "right/v4": "right/v6", "right/v7": "left/v9", "right/v8": "left/v9" },
    keepOrnaments: true,
    // D1155: the print's trill over bar 77's long G5 (NBA-CHECK), which Mutopia lacks.
    ornFixes: [{ bar: 77, at: "0", pitch: "G5", signs: "T" }],
    // D2177: the old print's C4 in the tenor at bar 86, which Mutopia lacks (its B♭ is a crotchet), and the alto's G♯ of bar 41.
    fixes: [moLen(2, 86, 0, "Bb3", 8), moAdd(2, 86, 12, "C4", 4), moTo(1, 41, 28, "Ab4", "G#4")],
    voiceNames: ["Soprano", "Alto", "Tenor", "Pedal"],
    entries: true,
    defaultVoice: 0,
    // D1155: the pedal lively (1.4 notes a quarter, the subject): offered.
    credit: "MUTOPIA PROJECT · TYPESET BY URS METZGER FROM EDITION PETERS 8657 · PUBLIC DOMAIN",
  },
  {
    id: "bwv543-2",
    collection: "ofugue",
    reed16: 3,
    number: 4,
    title: "Prelude and Fugue in A minor, BWV 543, Fugue",
    short: "FUGUE IN A MINOR",
    bwv: "543/2",
    key: "a",
    dir: OF_DIR,
    mutopia: 0,
    xml: "BWV543-5081090.mxl",
    xmlDir: "pdmx",
    page: "https://musescore.com/score/5081090",
    xmlRanges: [[54, 204]],
    xmlByIndex: true,
    xmlPrint: true,
    // D1155: the left hand's two layers are alto and tenor where the right hand has no second line (the alto crossing below: 27, 71-77, 125-126).
    xmlVoices: ["1:1", "1:2|1:3|1:4|2:6@27|2:5@71-77|2:5@125-126", "2:5|2:6|2:7", "3:9"],
    octaves: { 3: 1 },
    keepOrnaments: true,
    fixes: BWV543_FIXES,
    // D1155: bar 151's "mordent" is the print's closing fermata (NBA-CHECK): no sign.
    ornFixes: [{ bar: 151, at: q(2.5), pitch: "A4", signs: "" }],
    voiceNames: ["Soprano", "Alto", "Tenor", "Pedal"],
    entries: true,
    // D1155: the subject's head (its first 18 notes, a bar and a half) given by hand: the whole 50-note subject misses the pedal's entry (bar 26,
    // its running figure simplified for the feet); with the head, ten entries: S1 A6 T15 P26 S44 T61 A78 P95 T96 T131.
    theme: { subject: [0, 1, 18], answer: [1, 6, 18] },
    defaultVoice: 0,
    // D1155: the pedal lively (1.3 notes a quarter, the subject, a solo near the end): offered.
    credit: OF_PDMX(5081090, "USER 5199981"),
  },
  {
    id: "bwv544",
    collection: "ofugue",
    reed16: 3,
    number: 5,
    title: "Prelude and Fugue in B minor, BWV 544, Fugue",
    short: "FUGUE IN B MINOR",
    bwv: "544",
    key: "b",
    dir: OF_DIR,
    lyDir: "mutopia/BWV544",
    mutopia: 1624,
    ly: "bwv544.ly",
    score: 1,
    lyVoices: ["rightFuga/v1", "rightFuga/v2", "leftFuga/v3", "pedal"],
    lyAside: { "leftFuga/v4": "leftFuga/v3", "leftFuga/v5": "leftFuga/v3", "leftFuga/v6": "leftFuga/v3" },
    keepOrnaments: true,
    voiceNames: ["Soprano", "Alto", "Tenor", "Pedal"],
    entries: true,
    defaultVoice: 0,
    // D1155: the pedal walking (1.0 notes a quarter, mostly the subject in long notes): the band's.
    playable: [0, 1, 2],
    credit: "MUTOPIA PROJECT · TYPESET BY URS METZGER FROM EDITION PETERS 8657 · CC BY-SA 3.0",
  },
  {
    id: "bwv578",
    collection: "ofugue",
    reed16: 3,
    number: 6,
    title: "Fugue in G minor \"Little\", BWV 578",
    short: "FUGUE IN G MINOR \"LITTLE\"",
    bwv: "578",
    key: "g",
    dir: OF_DIR,
    mutopia: 0,
    xml: "BWV578-4197871.mxl",
    xmlDir: "pdmx",
    page: "https://musescore.com/score/4197871",
    xmlRanges: [[1, 68]],
    xmlByIndex: true,
    xmlPrint: true,
    xmlVoices: ["1:1", "1:2|2:2", "2:5|1:5", "3:9"],
    keepOrnaments: true,
    // D1155: the NBA's signs (NBA-CHECK): a short trill added on bar 2's A4; the pedal's D3 in bar 27 and bar 65's D4 mordents, not trills.
    ornFixes: [
      { bar: 2, at: q(2), pitch: "A4", signs: "W" },
      { bar: 27, at: q(4), pitch: "D3", signs: "M" },
      { bar: 65, at: q(3), pitch: "D4", signs: "M" },
    ],
    // D2177: the subject's entry in C minor begins on C5, as its plan requires: the Bach-Gesellschaft's text, its list of variants (none here among 17 sources) and the two other files.
    fixes: [moTo(0, 50, 16, "A4", "C5")],
    voiceNames: ["Soprano", "Alto", "Tenor", "Pedal"],
    entries: true,
    defaultVoice: 0,
    // D1155: the pedal moderate (0.9 notes a quarter, the subject once, in its last entry): the band's.
    playable: [0, 1, 2],
    credit: OF_PDMX(4197871, "ANTOINE PORTES"),
  },
  // D1848: BWV 533, Prelude and Fugue in E minor ("Little"), Pierre Pouillon's Mutopia LilyPond (Bach-Gesellschaft, public domain): the file holds the prelude,
  // the fugue and a third score (both, for the MIDI). The fugue's three-part right and left hands are written as simultaneous music in one staff, so the
  // reader names them by staff only: the top line of each hand is the player's, the others sound as band (nothing dropped; data/sources/bach-533/SOURCE.md).
  {
    id: "bwv533-1",
    reed16: 4, // D2022: the pedal's 16′ reed (D1173's full organ, lines apart).
    collection: "ofugue",
    number: 7,
    title: "Prelude and Fugue in E minor, BWV 533, Prelude",
    short: "PRELUDE IN E MINOR",
    bwv: "533/1",
    key: "e",
    dir: "bach-533",
    lyDir: "mutopia/1843",
    mutopia: 1843,
    ly: "BWV533.ly",
    score: 0,
    lyVoices: ["premiere|premiere:1|premiere:2|SopranOne", "seconde|seconde:1|seconde:2|sopranTwo", "TenorThree", "TenorFour", "staff1"],
    keepOrnaments: true,
    voiceNames: ["Soprano", "Alto", "Tenor", "Bass", "Pedal"],
    entries: false,
    defaultVoice: 0,
    playable: [0, 1, 2, 3],
    credit: "MUTOPIA PROJECT · TYPESET BY PIERRE POUILLON FROM THE BACH-GESELLSCHAFT EDITION · PUBLIC DOMAIN · PROVISIONAL UNTIL ORNAMENT CHECK",
  },
  {
    id: "bwv533-2",
    reed16: 2, // D2022: the pedal's 16′ reed (D1173's full organ, lines apart).
    collection: "ofugue",
    number: 8,
    title: "Prelude and Fugue in E minor, BWV 533, Fugue",
    short: "FUGUE IN E MINOR",
    bwv: "533/2",
    key: "e",
    dir: "bach-533",
    lyDir: "mutopia/1843",
    mutopia: 1843,
    ly: "BWV533.ly",
    score: 1,
    lyVoices: ["premiere", "seconde", "staff6"],
    keepOrnaments: true,
    voiceNames: ["Right hand", "Left hand", "Pedal"],
    entries: false,
    defaultVoice: 0,
    playable: [0, 1],
    credit: "MUTOPIA PROJECT · TYPESET BY PIERRE POUILLON FROM THE BACH-GESELLSCHAFT EDITION · PUBLIC DOMAIN · PROVISIONAL UNTIL ORNAMENT CHECK",
  },
  // D1849: BWV 536 (Mutopia 954, Gérard Gréco, CC BY-SA 3.0; data/sources/bach-536/SOURCE.md).
  {
    id: "bwv536-1",
    reed16: 3, // D2022: the pedal's 16′ reed (D1173's full organ, lines apart).
    collection: "ofugue",
    number: 9,
    title: "Prelude and Fugue in A major, BWV 536, Prelude",
    short: "PRELUDE IN A MAJOR",
    bwv: "536/1",
    key: "A",
    dir: "bach-536",
    lyDir: "mutopia/954",
    mutopia: 954,
    ly: "Prelude-et-fugue-en-la-majeur.ly",
    score: 0,
    lyVoices: ["dessus:1", "dessus:2", "basse", "pedale"],
    keepOrnaments: true,
    voiceNames: ["Soprano", "Alto", "Bass", "Pedal"],
    entries: false,
    defaultVoice: 0,
    playable: [0, 1, 2],
    ...BWV536_PRELUDE,
    credit: "MUTOPIA PROJECT · TYPESET BY GÉRARD GRÉCO FROM THE BACH-GESELLSCHAFT EDITION, CORRECTED FROM IT · CC BY-SA 3.0",
  },
  {
    id: "bwv536-2",
    reed16: 3, // D2022: the pedal's 16′ reed (D1173's full organ, lines apart).
    collection: "ofugue",
    number: 10,
    title: "Prelude and Fugue in A major, BWV 536, Fugue",
    short: "FUGUE IN A MAJOR",
    bwv: "536/2",
    key: "A",
    dir: "bach-536",
    lyDir: "mutopia/954",
    mutopia: 954,
    ly: "Prelude-et-fugue-en-la-majeur.ly",
    score: 1,
    lyVoices: ["dessus:1", "dessus:2", "basse|basse:1|basse:2", "pedale"],
    keepOrnaments: true,
    voiceNames: ["Soprano", "Alto", "Tenor", "Pedal"],
    entries: false,
    defaultVoice: 0,
    playable: [0, 1, 2],
    ...BWV536_FUGUE,
    credit: "MUTOPIA PROJECT · TYPESET BY GÉRARD GRÉCO FROM THE BACH-GESELLSCHAFT EDITION, CORRECTED FROM IT · CC BY-SA 3.0",
  },
  {
    id: "bwv565",
    reed16: 3, // D2022: the pedal's 16′ reed (D1173's full organ, lines apart).
    collection: "ofugue",
    number: 11,
    title: "Toccata and Fugue in D minor, BWV 565",
    short: "TOCCATA AND FUGUE IN D MINOR",
    bwv: "565",
    key: "d",
    dir: "bach-565",
    lyDir: "mutopia/1780",
    mutopia: 1780,
    ly: "ToccataFugue.ly",
    score: 0,
    lyVoices: ["RH:1", "RH:2", "LH:1|LH:2|LH:3", "staff1"],
    keepOrnaments: true,
    voiceNames: ["Soprano", "Alto", "Left hand", "Pedal"],
    entries: false,
    defaultVoice: 0,
    playable: [0, 1, 2],
    credit: "MUTOPIA PROJECT · PUBLIC DOMAIN · PROVISIONAL UNTIL ORNAMENT CHECK",
  },
  {
    id: "bwv568",
    reed16: 3, // D2022: the pedal's 16′ reed (D1173's full organ, lines apart).
    collection: "ofugue",
    number: 12,
    title: "Prelude in G major, BWV 568",
    short: "PRELUDE IN G MAJOR",
    bwv: "568",
    key: "G",
    dir: "bach-568",
    lyDir: "mutopia/2197",
    mutopia: 2197,
    ly: "bwv-568.ly",
    score: 0,
    lyVoices: ["staff1:1", "staff1:2|staff1/v2", "staff3:1|staff3:2", "staff5"],
    keepOrnaments: true,
    voiceNames: ["Soprano", "Alto", "Left hand", "Pedal"],
    entries: false,
    defaultVoice: 0,
    playable: [0, 1, 2],
    credit: "MUTOPIA PROJECT · TYPESET BY ALEXANDER BROCK FROM THE BACH-GESELLSCHAFT EDITION (BREITKOPF UND HÄRTEL, B.W. XXXVIII) · CC BY-SA 4.0 · PROVISIONAL UNTIL ORNAMENT CHECK",
  },
];

/**
 * D1202: Clavier-Übung III's large settings with the hymn as a cantus (the owner, 1 Dec 2026: "proceed with the organ works", choosing best where
 * in doubt): 669, 670, 671 (the Kyrie trilogy, stile antico), 678 (the Commandments, the hymn in canon), 680 (Wir glauben, the "Giant fugue"), 682 (Vater
 * unser, the hymn in canon). Urs Metzger's Mutopia LilyPond (Edition Peters 8662/8661, CC BY-SA 3.0), kept as fetched. The signs read against the
 * Bach-Gesellschaft print (Band 3, pp. 184-193, 206-209, 212-215, 217-222): the files and the print agree sign for sign (682's 25 included). The hymn lines (the cantus) are the band's, never the player's (the owner's ruling on long-note cantus lines); the
 * pedal in 680 (its ostinato) is the band's too; the slow stile antico lines of 669-671 are offered (the counterpoint; choose best).
 */
const CU3_CANTUS: Spec[] = [
  {
    id: "bwv669", collection: "cu3", number: 2, title: "Kyrie, Gott Vater in Ewigkeit, BWV 669", short: "KYRIE, GOTT VATER IN EWIGKEIT · CANTO FERMO IN SOPRANO",
    bwv: "669", key: "g", dir: "clavier-uebung-3", lyDir: "mutopia/BWV669", mutopia: 1274, ly: "bwv669.ly", mid: "bwv669.mid",
    lyVoices: ["right/v1", "right/v2", "left/v3", "pedal"], lyAside: { "left/v4": "left/v3", "left/v5": "left/v3" },
    keepOrnaments: true, voiceNames: ["Soprano (hymn)", "Alto", "Tenor", "Pedal"], playable: [1, 2], defaultVoice: 1, entries: false,
    credit: CU3_MUTOPIA(1274, "EDITION PETERS 8662"),
  },
  {
    id: "bwv670", collection: "cu3", number: 3, title: "Christe, aller Welt Trost, BWV 670", short: "CHRISTE, ALLER WELT TROST · CANTO FERMO IN TENORE",
    bwv: "670", key: "c", dir: "clavier-uebung-3", lyDir: "mutopia/BWV670", mutopia: 1275, ly: "bwv670.ly", mid: "bwv670.mid",
    lyVoices: ["right/v1", "right/v2", "left/v3", "pedal"],
    // D1202: the hymn's trills written on the tied second semibreve (bars 15, 34, 50; the print has them there) sound where written.
    keepOrnaments: true, signSplitsTie: true,
    voiceNames: ["Soprano", "Alto", "Tenor (hymn)", "Pedal"], playable: [0, 1], defaultVoice: 0, entries: false,
    credit: CU3_MUTOPIA(1275, "EDITION PETERS 8662"),
  },
  {
    id: "bwv671", collection: "cu3", number: 4, title: "Kyrie, Gott heiliger Geist, BWV 671", short: "KYRIE, GOTT HEILIGER GEIST · CANTO FERMO IN BASSO · CON ORGANO PLENO",
    bwv: "671", key: "g", dir: "clavier-uebung-3", lyDir: "mutopia/BWV671", mutopia: 1278, ly: "bwv671.ly", mid: "bwv671.mid",
    lyVoices: ["right/v1", "right/v2", "right/v5", "left/v6", "pedal"], lyAside: { "right/v3": "right/v2", "right/v4": "right/v5" },
    keepOrnaments: true, voiceNames: ["Soprano", "Alto", "Tenor", "Bass", "Pedal (hymn)"], playable: [0, 1, 2, 3], defaultVoice: 0, entries: false,
    credit: CU3_MUTOPIA(1278, "EDITION PETERS 8662"),
  },
  {
    id: "bwv678", collection: "cu3", number: 11, title: "Dies sind die heil'gen zehn Gebot, BWV 678", short: "DIES SIND DIE HEIL'GEN ZEHN GEBOT · CANTO FERMO IN CANONE",
    bwv: "678", key: "g", dir: "clavier-uebung-3", lyDir: "mutopia/BWV678", mutopia: 1373, ly: "bwv678.ly", mid: "bwv678.mid",
    lyVoices: ["right/v1", "right/v4", "left/v5", "left/v6", "pedal"], lyAside: { "right/v2": "right/v1", "right/v3": "right/v1" },
    keepOrnaments: true, voiceNames: ["Soprano", "Alto", "Canon (upper)", "Canon (lower)", "Pedal"], playable: [0, 1], defaultVoice: 0, entries: false,
    credit: CU3_MUTOPIA(1373, "EDITION PETERS 8661"),
  },
  {
    id: "bwv680", collection: "cu3", number: 13, title: "Wir glauben all an einen Gott, BWV 680", short: "WIR GLAUBEN ALL AN EINEN GOTT · IN ORGANO PLENO",
    bwv: "680", key: "d", dir: "clavier-uebung-3", lyDir: "mutopia/BWV680", mutopia: 1376, ly: "bwv680.ly", mid: "bwv680.mid",
    lyVoices: ["right/v2", "right/v3", "left/v4", "pedal"], lyAside: { "right/v1": "right/v2", "left/v5": "left/v4", "left/v6": "left/v4" },
    // D1202: the penultimate bar's trill on an inner note the band takes stays, played by the band.
    keepOrnaments: true, bandOrnaments: true, voiceNames: ["Soprano", "Alto", "Tenor", "Pedal"], playable: [0, 1, 2], defaultVoice: 0, entries: true,
    credit: CU3_MUTOPIA(1376, "EDITION PETERS 8662"),
  },
  {
    id: "bwv682", collection: "cu3", number: 15, title: "Vater unser im Himmelreich, BWV 682", short: "VATER UNSER IM HIMMELREICH · CANTO FERMO IN CANONE",
    bwv: "682", key: "e", dir: "clavier-uebung-3", lyDir: "mutopia/BWV682", mutopia: 1625, ly: "bwv682.ly", mid: "bwv682.mid",
    lyVoices: ["right/v1", "right/v2", "left/v3", "left/v4", "pedal"],
    keepOrnaments: true, voiceNames: ["Soprano", "Canon (upper)", "Alto", "Canon (lower)", "Pedal"], playable: [0, 2, 4], defaultVoice: 0, entries: false,
    credit: CU3_MUTOPIA(1625, "EDITION PETERS 8662"),
  },
];

/**
 * D2084: THE FANTASIA AND FUGUE IN A MINOR, BWV 904, whole: 111 and 80 bars, from Davide Madrisan's LilyPond (open-scores, after the Bach-Gesellschaft edition, Band 36, 1890;
 * CC BY-NC-SA 4.0, NON-COMMERCIAL, as the chorales; data/sources/bach-904/SOURCE.md). It takes the place of D1683's PDMX file, which ended at bar 85 of the Fantasia. Every note is read;
 * bar 5's two inner E3 halves, missing in the typesetting, are restored from the print (as bar 104 has them); bar 106's D5, written twice by the typesetting, is once, held, as printed. The Fugue's entries: data/touch/904-entries.txt.
 */
const BWV904_BASE = {
  collection: "keyboard" as const, key: "a", dir: "bach-904", mutopia: 0, page: "https://github.com/madrisan/open-scores", lyDir: "open-scores/parts", score: 0, keepOrnaments: true as const,
  credit: "OPEN-SCORES · TYPESET BY DAVIDE MADRISAN (2022-2024) FROM THE BACH-GESELLSCHAFT EDITION (BAND 36, 1890) · CORRECTED FROM THE SAME PRINT · CC BY-NC-SA 4.0 · PROVISIONAL UNTIL ORNAMENT CHECK",
};
const BWV904: Spec[] = [
  {
    ...BWV904_BASE, id: "bwv904", number: 210, title: "Fantasia in A minor, BWV 904", short: "FANTASIA A MINOR (904)", bwv: "904/1",
    ly: "fantasie-und-fuge-BWV904-1-fantasie.ly", meters: [{ bar: 1, meter: "2/2" }], entries: false,
    lyVoices: ["one", "two|three|upper:1|upper:2", "four|lower:1|lower:2", "five"],
    voiceNames: ["Upper", "Upper inner", "Lower inner", "Bass"],
    fixes: [{ voice: 2, bar: 5, at: "0", add: "E3", dur: "1/2", chord: true }, { voice: 2, bar: 5, at: "1/2", add: "E3", dur: "1/2", chord: true },
      { voice: 0, bar: 106, at: "0", until: "1/4", pitch: "D5", remove: true, chord: true } /* a stem trick of the typesetting: the print holds this D from bar 105, in the inner voice; bar 7 has it so */,
      { voice: 0, bar: 89, at: "1/4", from: "C4", to: "D4" } /* D2174: the print */],
  },
  {
    ...BWV904_BASE, id: "bwv904-2", number: 210.5, title: "Fugue in A minor, BWV 904", short: "FUGUE A MINOR (904)", bwv: "904/2",
    ly: "fantasie-und-fuge-BWV904-2-fuge.ly", entries: true,
    lyVoices: ["one", "two", "three", "four"], voiceNames: ["Soprano", "Alto", "Tenor", "Bass"],
    fixes: [{ voice: 1, bar: 10, at: "6/16", from: "G4", to: "G#4" }, { voice: 1, bar: 10, at: "10/16", from: "G4", to: "G#4" }], // D2174: the print's sharp, missing in the typesetting
  },
];

/**
 * D1682: batch 2, works with no Mutopia file, from PDMX MusicXML (CC0, MuseScore users' notes; data/sources/bach-<bwv>/pdmx/). Every note the file holds, MORE tab only, PROVISIONAL
 * UNTIL ORNAMENT CHECK. BWV 953 (Fugue in C, three parts), 914 (Toccata in E minor), 917 (Fantasia in G minor), 927, 929, 931 (little preludes), 961 (Fughetta in C minor); D1683: 902 (Prelude and Fughetta in G), 925 (Prelude in D major).
 */
const PDMX_B2: Spec[] = [
  {
    id: "bwv953", collection: "keyboard", number: 206, title: "Fugue in C major, BWV 953", short: "FUGUE C MAJOR (953)", bwv: "953", key: "C",
    dir: "bach-953", mutopia: 0, xml: "6372769.mxl", xmlDir: "pdmx", page: "https://musescore.com/user/78301/scores/6372769",
    xmlParts: [0, 1, 2], xmlRanges: [[1, 36]], xmlVoices: ["0:1:1", "1:1:1", "2:1:1"], voiceNames: THREE, entries: false, keepOrnaments: true,
    credit: "PDMX · MUSESCORE SCORE 6372769 BY FRANCESCO FORTI · CC0 · PROVISIONAL UNTIL ORNAMENT CHECK",
  },
  {
    id: "bwv914", collection: "keyboard", number: 207, title: "Toccata in E minor, BWV 914", short: "TOCCATA E MINOR (914)", bwv: "914", key: "e",
    dir: "bach-914", mutopia: 0, xml: "1938956.mxl", xmlDir: "pdmx", page: "https://musescore.com/user/2728316/scores/1938956",
    xmlRanges: [[1, 142]], xmlVoices: ["1:1", "1:2|1:3|1:4", "2:5", "2:6|2:7|2:8"], voiceNames: ["Upper", "Upper inner", "Lower", "Lower inner"], entries: false, keepOrnaments: true,
    credit: "PDMX · MUSESCORE SCORE 1938956 BY SALUELS · PUBLIC DOMAIN · PROVISIONAL UNTIL ORNAMENT CHECK",
  },
  {
    id: "bwv917", collection: "keyboard", number: 208, title: "Fantasia in G minor, BWV 917", short: "FANTASIA G MINOR (917)", bwv: "917", key: "g",
    dir: "bach-917", mutopia: 0, xml: "5990475.mxl", xmlDir: "pdmx", page: "https://musescore.com/user/192342/scores/5990475",
    xmlRanges: [[1, 61]], xmlVoices: ["1:1|2:1", "1:2", "2:5", "2:6|2:7"], voiceNames: ["Upper", "Upper inner", "Lower", "Lower inner"], entries: false, keepOrnaments: true,
    credit: "PDMX · MUSESCORE SCORE 5990475 BY LAURENTIU B. · CC0 · PROVISIONAL UNTIL ORNAMENT CHECK",
  },
  {
    id: "bwv927", collection: "little", number: 16, title: "Prelude in F major, BWV 927", short: "PRELUDE F MAJOR (927)", bwv: "927", key: "F",
    dir: "bach-927", mutopia: 0, xml: "131312.mxl", xmlDir: "pdmx", page: "https://musescore.com/user/13172/scores/131312",
    xmlRanges: [[1, 15]], xmlVoices: ["1:1|1:2|1:3|1:4", "2:5|2:2"], voiceNames: TWO_HANDS, entries: false, keepOrnaments: true,
    credit: "PDMX · MUSESCORE SCORE 131312 BY VERITS99 · CC0 · PROVISIONAL UNTIL ORNAMENT CHECK",
  },
  {
    id: "bwv929", collection: "little", number: 17, title: "Prelude in G minor, BWV 929", short: "PRELUDE G MINOR (929)", bwv: "929", key: "g",
    dir: "bach-929", mutopia: 0, xml: "131314.mxl", xmlDir: "pdmx", page: "https://musescore.com/user/13172/scores/131314",
    xmlRanges: [[1, 32]], xmlVoices: ["1:1|1:2", "2:5"], voiceNames: TWO_HANDS, entries: false, keepOrnaments: true,
    credit: "PDMX · MUSESCORE SCORE 131314 BY VERITS99 · CC0 · PROVISIONAL UNTIL ORNAMENT CHECK",
  },
  {
    id: "bwv931", collection: "little", number: 18, title: "Prelude in A minor, BWV 931", short: "PRELUDE A MINOR (931)", bwv: "931", key: "a",
    dir: "bach-931", mutopia: 0, xml: "5139000.mxl", xmlDir: "pdmx", page: "https://musescore.com/user/12259527/scores/5139000",
    xmlParts: [0, 1, 2, 3], xmlRanges: [[1, 8]], xmlVoices: ["0:1:1", "1:1:1", "2:1:1", "3:1:1"], voiceNames: ["Voice 1", "Voice 2", "Voice 3", "Voice 4"], entries: false, keepOrnaments: true,
    credit: "PDMX · MUSESCORE SCORE 5139000 BY FLAGUE · PUBLIC DOMAIN · PROVISIONAL UNTIL ORNAMENT CHECK",
  },
  {
    id: "bwv961", collection: "keyboard", number: 209, title: "Fughetta in C minor, BWV 961", short: "FUGHETTA C MINOR (961)", bwv: "961", key: "c",
    dir: "bach-961", mutopia: 0, xml: "4575288.mxl", xmlDir: "pdmx", page: "https://musescore.com/user/17996632/scores/4575288",
    xmlParts: [0, 1], xmlRanges: [[1, 27]], xmlVoices: ["0:1:1", "1:1:1"], voiceNames: ["Upper", "Lower"], entries: false, keepOrnaments: true,
    credit: "PDMX · MUSESCORE SCORE 4575288 BY TRENDYJUMP · PUBLIC DOMAIN · PROVISIONAL UNTIL ORNAMENT CHECK",
  },
  // D1683: 902 (Prelude and Fughetta) and 925 (Prelude in D major), from PDMX.
  ...[0, 1].map((i): Spec => ({
    id: `bwv902-${i + 1}`, collection: "keyboard", number: 211 + i, title: `${["Prelude", "Fughetta"][i]} in G major, BWV 902`, short: `${["PRELUDE", "FUGHETTA"][i]} G MAJOR (902)`, bwv: `902/${i + 1}`, key: "G",
    dir: "bach-902", mutopia: 0, xml: "4938215.mxl", xmlDir: "pdmx", page: "https://musescore.com/user/20144407/scores/4938215",
    xmlParts: [0, 1, 2], xmlRanges: [[[1, 33], [34, 93]][i] as [number, number]], xmlVoices: ["0:1:1", "1:1:1", "2:1:1"], voiceNames: THREE_PARTS, entries: false, keepOrnaments: true,
    credit: "PDMX · MUSESCORE SCORE 4938215 BY QUINTIN MORENO · PUBLIC DOMAIN · PROVISIONAL UNTIL ORNAMENT CHECK",
  })),
  {
    id: "bwv925", collection: "little", number: 19, title: "Prelude in D major, BWV 925", short: "PRELUDE D MAJOR (925)", bwv: "925", key: "D",
    dir: "bach-925", mutopia: 0, xml: "4698251.mxl", xmlDir: "pdmx", page: "https://musescore.com/user/9008147/scores/4698251",
    xmlParts: [0, 1, 2, 3], xmlRanges: [[1, 18]], xmlVoices: ["0:1:1", "1:1:1", "2:1:1", "3:1:1"], voiceNames: ["Voice 1", "Voice 2", "Voice 3", "Voice 4"], entries: false, keepOrnaments: true,
    credit: "PDMX · MUSESCORE SCORE 4698251 BY TEMPOVALUED · PUBLIC DOMAIN · PROVISIONAL UNTIL ORNAMENT CHECK",
  },
];


/**
 * D1700: the ORGAN TRIO SONATAS, BWV 525-530 (batch 3 of the all-Bach plan; developer MORE tab only; the "TRIO SONATAS" shelf), every movement, each sonata one work
 * (a folder of its movements, `suite<bwv>` sections in lite.ts). BWV 528 and 529 from the Mutopia Project's public-domain LilyPond (data/sources/bach-528, bach-529);
 * the rest from the sources named in docs/reports/BWV-IMPORT-BATCH3.md. Three staves, three lines (right hand, left hand, pedal): no divisi. The pieces take the
 * organ's own sound (chamberOrgan, the existing default: nothing for the owner to hear first). PROVISIONAL UNTIL THE ORNAMENT CHECK: the credit says so.
 */
const ORGAN_THREE = ["Right hand", "Left hand", "Pedal"];
/**
 * D2109: the trio sonatas' ornament signs read against the Bach-Gesellschaft print (vol. 15, pp. 3-78), bar by bar: the signs it has and the files lack,
 * and three graces of the Tobis files that it lacks and no player could mean (removed). Signs the files have beyond the print stay (data/sources/bach-52x/print-signs.tsv).
 * voice 0 right hand, 1 left hand, 2 pedal; `at` a fraction of a whole note from the bar's start.
 */
const TRIO_SIGNS: Record<string, NonNullable<Spec["ornFixes"]>> = {
  "525/1": [
    { voice: 0, bar: 4, at: "3/8", pitch: "Eb5", signs: "W" },
    { voice: 0, bar: 58, at: "1/2", pitch: "Eb5", graces: ["QD5"] },
    { voice: 1, bar: 58, at: "1/2", pitch: "G4", graces: ["QAb4"] },
  ],
  "525/2": [
    { voice: 0, bar: 2, at: "1/4", pitch: "Eb5", signs: "L" },
    { voice: 0, bar: 2, at: "3/8", pitch: "D5", graces: ["QEb5"] },
    { voice: 1, bar: 4, at: "1/4", pitch: "Bb4", signs: "L" },
    { voice: 0, bar: 24, at: "3/8", pitch: "D5", graces: ["QEb5"] },
  ],
  // In brackets in the print: the editor's own.
  "525/3": [{ voice: 0, bar: 63, at: "1/2", pitch: "D5", signs: "W" }],
  "526/1": [
    { voice: 0, bar: 17, at: "3/4", pitch: "F5", signs: "W" },
    { voice: 1, bar: 17, at: "3/4", pitch: "Ab4", signs: "W" },
    { voice: 0, bar: 21, at: "0", pitch: "B4", signs: "T" },
    { voice: 2, bar: 30, at: "5/8", pitch: "C3", graces: [] },
    { voice: 1, bar: 67, at: "1/2", pitch: "Bb4", signs: "T" },
    { voice: 1, bar: 68, at: "0", pitch: "B4", signs: "T" },
    { voice: 0, bar: 69, at: "0", pitch: "E5", signs: "T" },
    { voice: 0, bar: 69, at: "1/2", pitch: "F5", signs: "T" },
    { voice: 0, bar: 70, at: "0", pitch: "F#5", signs: "T" },
  ],
  "526/3": [{ voice: 0, bar: 141, at: "0", pitch: "Ab4", signs: "T" }],
  // Bars as the file and the print count them (2/4; the game joins them in pairs afterwards).
  "527/1": [
    { voice: 1, bar: 9, at: "1/4", pitch: "A4", signs: "W" },
    { voice: 0, bar: 33, at: "1/4", pitch: "D5", signs: "W" },
    { voice: 1, bar: 87, at: "0", pitch: "D4", signs: "W" },
    { voice: 0, bar: 103, at: "3/16", pitch: "G4", graces: [] },
    { voice: 2, bar: 111, at: "0", pitch: "Bb2", signs: "T" },
    { voice: 1, bar: 121, at: "1/4", pitch: "A4", signs: "W" },
    { voice: 0, bar: 145, at: "1/4", pitch: "D5", signs: "W" },
  ],
  "527/2": [
    { voice: 1, bar: 2, at: "1/2", pitch: "F4", signs: "M" },
    { voice: 0, bar: 11, at: "1/2", pitch: "C5", signs: "M" },
    // A wavy line entered by a hook from below (Bach's Doppelt-Cadence).
    { voice: 0, bar: 12, at: "0", pitch: "F#5", signs: "D" },
    { voice: 1, bar: 13, at: "0", pitch: "G#4", signs: "D" },
    { voice: 0, bar: 13, at: "0", pitch: "D5", signs: "W" },
    { voice: 1, bar: 18, at: "1/2", pitch: "F4", signs: "W" },
    { voice: 0, bar: 19, at: "1/8", pitch: "Bb4", signs: "W" },
    { voice: 0, bar: 21, at: "3/8", pitch: "E5", signs: "W" },
    { voice: 1, bar: 33, at: "3/8", pitch: "Bb3", signs: "W" },
    { voice: 1, bar: 33, at: "1/2", pitch: "A3", signs: "" },
    { voice: 1, bar: 34, at: "3/8", pitch: "Bb3", signs: "W" },
    { voice: 1, bar: 34, at: "1/2", pitch: "A3", signs: "" },
  ],
  "527/3": [{ voice: 0, bar: 143, at: "1/4", pitch: "A4", signs: "TR" }],
  // The long wavy line over the suspensions from bar 38's third quarter, and the two short signs it ends with.
  "528/2": [
    { voice: 1, bar: 38, at: "3/4", pitch: "G4", signs: "T" },
    { voice: 1, bar: 39, at: "0", pitch: "F#4", signs: "T" },
    { voice: 1, bar: 39, at: "1/4", pitch: "E4", signs: "T" },
    { voice: 1, bar: 39, at: "1/2", pitch: "D4", signs: "W" },
    { voice: 1, bar: 39, at: "3/4", pitch: "C4", signs: "W" },
  ],
  "529/2": [{ voice: 1, bar: 53, at: "5/8", pitch: "D#4", signs: "T" }],
  "530/2": [{ voice: 1, bar: 24, at: "0", pitch: "C#5", signs: "T" }],
  "530/3": [
    { voice: 2, bar: 12, at: "7/8", pitch: "D3", graces: [] },
    { voice: 0, bar: 54, at: "3/4", pitch: "F#5", signs: "T" },
    { voice: 1, bar: 58, at: "1/4", pitch: "F#4", signs: "T" },
    { voice: 0, bar: 59, at: "3/4", pitch: "C#5", signs: "T" },
  ],
};
const trioSigns = (bwv: string): Partial<Spec> => (TRIO_SIGNS[bwv] ? { ornFixes: TRIO_SIGNS[bwv] } : {});
const TRIO_SONATAS_MUTOPIA: Spec[] = [
  ...(
    [
      ["I. Adagio – Vivace", "4/4", "SonataIV.mid", 0],
      ["II. Andante", "4/4", "SonataIV-1.mid", 1],
      ["III. [Un poco] Allegro", "3/8", "SonataIV-2.mid", 2],
    ] as [string, string, string, number][]
  ).map(([name, , mid, score], i): Spec => ({
    id: `bwv528-${i + 1}`,
    collection: "keyboard",
    number: 300 + i,
    title: `Trio Sonata No. 4 in E minor, BWV 528: ${name}`,
    short: `TRIO SONATA 4 ${["I", "II", "III"][i]}`,
    bwv: `528/${i + 1}`,
    key: "e",
    dir: "bach-528",
    mutopia: 780,
    lyDir: "mutopia/780",
    ly: "SonataIV-lys/SonataIV.ly",
    score,
    mid,
    lyVoices: ["right", "left", "feet"],
    // The Adagio is four bars of 4/4, the Vivace 3/4 from bar 5 (the print's own change: \\time 3/4).
    ...(i === 0 ? { meters: [{ bar: 1, meter: "4/4" }, { bar: 5, meter: "3/4" }] } : {}),
    voiceNames: ORGAN_THREE,
    ...trioSigns(`528/${i + 1}`),
    entries: false,
    keepOrnaments: true,
    credit: "MUTOPIA PROJECT · TYPESET FROM THE NEUE BACH-AUSGABE (BA 5057) · PUBLIC DOMAIN · ORNAMENTS CHECKED AGAINST THE PRINT · NOTES PROVISIONAL",
  })),
  ...(
    [
      ["I. Allegro", "bwv529.mid", 0, "rightOne", "leftOne", "pedalOne"],
      ["II. Largo", "bwv529-a4-1.mid", 2, "rightTwo", "leftTwo", "pedalTwo"],
      ["III. Allegro", "bwv529-a4-2.mid", 4, "rightThree", "leftThree", "pedalThree"],
    ] as [string, string, number, string, string, string][]
  ).map(([name, mid, score, r, l, p], i): Spec => ({
    id: `bwv529-${i + 1}`,
    collection: "keyboard",
    number: 310 + i,
    title: `Trio Sonata No. 5 in C major, BWV 529: ${name}`,
    short: `TRIO SONATA 5 ${["I", "II", "III"][i]}`,
    bwv: `529/${i + 1}`,
    key: "C",
    dir: "bach-529",
    mutopia: 703,
    lyDir: "mutopia/703",
    ly: "bwv529.ly",
    score,
    mid,
    lyVoices: [r, l, p],
    voiceNames: ORGAN_THREE,
    ...trioSigns(`529/${i + 1}`),
    entries: false,
    keepOrnaments: true,
    credit: "MUTOPIA PROJECT · TYPESET FROM THE EDITION PETERS 8656 · PUBLIC DOMAIN · ORNAMENTS CHECKED AGAINST THE PRINT · NOTES PROVISIONAL",
  })),
];
const TRIO_SONATAS_PDMX: Spec[] = [
  // D1701: BWV 525 from PDMX (MuseScore scores 115160, 115448, 115603 by one uploader, each marked Public Domain); one organ part, the layers 1:1 (right hand), 2:5 (left), 3:9 (pedal).
  ...(
    [
      ["I. [Allegro]", "115160.mxl", "https://musescore.com/score/115160"],
      ["II. Adagio", "115448.mxl", "https://musescore.com/score/115448"],
      ["III. Allegro", "115603.mxl", "https://musescore.com/score/115603"],
    ] as [string, string, string][]
  ).map(([name, xml, page], i): Spec => ({
    id: `bwv525-${i + 1}`,
    collection: "keyboard",
    number: 320 + i,
    title: `Trio Sonata No. 1 in E-flat major, BWV 525: ${name}`,
    short: `TRIO SONATA 1 ${["I", "II", "III"][i]}`,
    bwv: `525/${i + 1}`,
    key: "Eb",
    dir: "bach-525",
    mutopia: 0,
    xml,
    xmlDir: "pdmx",
    page,
    xmlVoices: ["1:1", "2:5", "3:9"],
    // The file's own repeat signs: II bars 1-13 (bar 1 holds only the upbeat quaver: D2097, the repeat goes back to it, not to the rests before it) and 14-30 (bar 14 is the second half's upbeat, a bar of its own in the file), III bars 1-32 and 33-64; I has none.
    ...(i === 1 ? { repeats: [{ fromBar: 2, toBar: 13, upbeat: 960, fromUpbeat: true }, { fromBar: 14, toBar: 30 }] } : i === 2 ? { repeats: [{ fromBar: 1, toBar: 32 }, { fromBar: 33, toBar: 64 }] } : {}),
    voiceNames: ORGAN_THREE,
    ...trioSigns(`525/${i + 1}`),
    entries: false,
    keepOrnaments: true,
    xmlOrnaments: true,
    credit: "PDMX · MUSESCORE USER (SCORES 115160, 115448, 115603) · PUBLIC DOMAIN · ORNAMENTS CHECKED AGAINST THE PRINT · NOTES PROVISIONAL",
  })),
];
const TRIO_SONATAS_1039: Spec[] = [
  // D1702: BWV 1039 (two flutes and continuo) from PDMX: MuseScore score 1666461, "Flute sound" (CC0), all four movements in one file, the rest bars between them (29, 143) left out.
  ...(
    [
      ["I. Adagio", "G", [[1, 28]], "12/8"],
      ["II. Allegro ma non presto", "G", [[30, 142]], "3/4"],
      ["III. Adagio e piano", "e", [[144, 161]], "4/4"],
      ["IV. Presto", "G", [[162, 304]], "2/2"],
    ] as [string, string, [number, number][], string][]
  ).map(([name, key, xmlRanges], i): Spec => ({
    id: `bwv1039-${i + 1}`,
    collection: "keyboard",
    number: 330 + i,
    title: `Trio Sonata in G major, BWV 1039: ${name}`,
    short: `TRIO SONATA 1039 ${["I", "II", "III", "IV"][i]}`,
    bwv: `1039/${i + 1}`,
    key,
    dir: "bach-1039",
    mutopia: 0,
    xml: "1666461.mxl",
    xmlDir: "pdmx",
    page: "https://musescore.com/score/1666461",
    xmlParts: [0, 1, 2],
    xmlRanges,
    xmlVoices: ["0:1:1", "1:1:1", "2:1:1"],
    voiceNames: ["Flute I", "Flute II", "Continuo"],
    entries: false,
    keepOrnaments: true,
    credit: "PDMX · MUSESCORE SCORE 1666461 · CC0 · PROVISIONAL UNTIL CHECKED AGAINST THE PRINT",
  })),
];
// Dnew-imports-dec7b-2: BWV 1027 (viola da gamba and harpsichord, four movements) from PDMX, MuseScore file QmcGtmwTqQ... "Sonata for Viola da Gamba and Harpsichord" (CC0): the same
// layout as the 1039 file (a rest bar at 29 and at 143 left out). Voices top first: the keyboard's right hand, the gamba, the keyboard's left hand.
const GAMBA_SONATA_1027: Spec[] = (
  [
    ["I. Adagio", "G", [[1, 28]], "12/8"],
    ["II. Allegro ma non presto", "G", [[30, 142]], "3/4"],
    ["III. Andante", "e", [[144, 161]], "4/4"],
    ["IV. Allegro moderato", "G", [[162, 304]], "2/2"],
  ] as [string, string, [number, number][], string][]
).map(([name, key, xmlRanges], i): Spec => ({
  id: `bwv1027-${i + 1}`,
  collection: "keyboard",
  number: 1230 + i,
  title: `Sonata for viola da gamba and harpsichord in G major, BWV 1027: ${name}`,
  short: `GAMBA SONATA 1027 ${["I", "II", "III", "IV"][i]}`,
  bwv: `1027/${i + 1}`,
  key,
  dir: "bach-1027",
  mutopia: 0,
  xml: "QmcGtmwTqQpgnuydsCY4f9eV16RyhhgVrscvAVmrQRtehV.mxl",
  xmlDir: "pdmx",
  page: "https://zenodo.org/records/15571083",
  xmlParts: [0, 1],
  xmlRanges,
  xmlVoices: ["1:1:1", "0:1:1", "1:2:5"],
  voiceNames: ["Harpsichord (right hand)", "Viola da gamba", "Harpsichord (left hand)"],
  entries: false,
  keepOrnaments: true,
  dropTiedGraces: true,
  credit: "PDMX · MUSESCORE SCORE (CC0) · PROVISIONAL UNTIL CHECKED AGAINST THE PRINT",
}));
// Dnew-imports-dec7b-3: BWV 1000, the fugue in G minor for lute, from PDMX (QmPdahBtCP...), one piece, four layers on two staves.
const LUTE_FUGUE_1000: Spec[] = [{
  id: "bwv1000-1",
  collection: "keyboard",
  number: 1240,
  title: "Fugue in G minor for lute, BWV 1000",
  short: "LUTE FUGUE 1000",
  bwv: "1000/1",
  key: "g",
  dir: "bach-1000",
  mutopia: 0,
  xml: "QmPdahBtCPtq9N8Uo29PzDUhcckNzqBKdN5oSwiB7g1fQe.mxl",
  xmlDir: "pdmx",
  page: "https://zenodo.org/records/15571083",
  xmlParts: [0],
  xmlRanges: [[1, 96]],
  xmlVoices: ["1:1", "1:2", "2:5", "2:6"],
  voiceNames: ["Voice 1", "Voice 2", "Voice 3", "Voice 4"],
  entries: false,
  keepOrnaments: true,
  credit: "PDMX · MUSESCORE SCORE (CC0) · PROVISIONAL UNTIL CHECKED AGAINST THE PRINT",
}];
// File bars of each Tobis movement (measure counts), and the first endings the game leaves out (527/II bar 8; 530/II bars 16 and 41, the pickup bar being 0). D2097: a section whose first ending is left out offers no REPEAT (it would go back a bar short: 527/II's first, both of 530/II).
const TOBIS_SHAPE: Record<string, Partial<Spec>> = {
  "526/1": { xmlRanges: [[1, 78]] },
  "526/2": { xmlRanges: [[1, 48]] },
  "526/3": { xmlRanges: [[1, 172]] },
  // D2109: the short trill on a tied-in note (print bars 9 and 121): the file has the sign there too; the note is struck again for it, as in bars 1 and 113.
  "527/1": { xmlRanges: [[1, 160]], pairBars: true, fixes: [{ voice: 1, bar: 9, at: "1/4", from: "A4", strike: true }, { voice: 1, bar: 121, at: "1/4", from: "A4", strike: true }] },
  "527/2": { xmlByIndex: true, xmlRanges: [[1, 7], [9, 34]], repeats: [{ fromBar: 10, toBar: 33 }] },
  "527/3": { xmlRanges: [[1, 180]] },
  "530/1": { xmlRanges: [[1, 180]], pairBars: true },
  "530/2": { xmlByIndex: true, xmlPrint: true, xmlPickup: true, xmlRanges: [[1, 16], [18, 41], [43, 43]] },
  "530/3": { xmlRanges: [[1, 77]] },
};
const TRIO_SONATAS_TOBIS: Spec[] = [
  // D1703: BWV 526, 527, 530 from the Tobis Notenarchiv MusicXML (CC BY-NC 4.0); two parts (manuals 0:1, 0:2; pedal 1:1). No second witness: provisional.
  ...(
    [
      [526, 2, "c", "Trio Sonata No. 2 in C minor", [["I. Vivace", "c"], ["II. Largo", "Eb"], ["III. Allegro", "c"]]],
      [527, 3, "d", "Trio Sonata No. 3 in D minor", [["I. Andante", "d"], ["II. Adagio e dolce", "F"], ["III. Vivace", "d"]]],
      [530, 6, "G", "Trio Sonata No. 6 in G major", [["I. Vivace", "G"], ["II. Lento", "e"], ["III. Allegro", "G"]]],
    ] as [number, number, string, string, [string, string][]][]
  ).flatMap(([bwv, n, , title, movs], w) =>
    movs.map(([name, key], i): Spec => ({
      id: `bwv${bwv}-${i + 1}`,
      collection: "keyboard",
      number: 340 + w * 3 + i,
      title: `${title}, BWV ${bwv}: ${name}`,
      short: `TRIO SONATA ${n} ${["I", "II", "III"][i]}`,
      bwv: `${bwv}/${i + 1}`,
      key,
      dir: `bach-${bwv}`,
      mutopia: 0,
      xml: `BWV_0${bwv}_${i + 1}.xml`,
      xmlDir: "tobis",
      xmlParts: [0, 1],
      xmlVoices: ["0:1:1", "0:2:2", "1:1:1"],
      ...TOBIS_SHAPE[`${bwv}/${i + 1}`],
      ...trioSigns(`${bwv}/${i + 1}`),
      voiceNames: ORGAN_THREE,
      entries: false,
      keepOrnaments: true,
      credit: "TOBIS NOTENARCHIV · CC BY-NC 4.0 · ORNAMENTS CHECKED AGAINST THE PRINT · NOTES PROVISIONAL",
    })),
  ),
];
const TRIO_SONATAS: Spec[] = [...TRIO_SONATAS_MUTOPIA, ...TRIO_SONATAS_PDMX, ...TRIO_SONATAS_1039, ...TRIO_SONATAS_TOBIS];


/**
 * D1846: THE LEIPZIG CHORALES (BWV 651-668, the "Great Eighteen"), a MORE BACH section after the Orgelbüchlein; Mutopia's
 * LilyPond files (Urs Metzger from the autograph, Peters or the Bach-Album; Gérard Gréco's 658 and 668 from the Bach-Gesellschaft),
 * data/sources/orgel-leipzig/SOURCE.md. Lines top first by pitch; the hymn is left out of `playable` where it sits in one voice
 * (651, 658, 661, 663, 665, 667 in the pedal; 652, 654, 659, 662, 666 and 660 on top; 653 in the tenor). Where the hymn moves between
 * voices (656) or was not settled (655, 657, 664, 668) every line but the pedal is offered, and the report says so. Volta repeats played
 * out (`unfold`); small extra streams go to the band, so no note is dropped. 653b (Fauré's version) is not imported.
 */
const lzPiece = (o: Pick<Spec, "number" | "title" | "bwv" | "key" | "lyDir" | "ly" | "lyVoices" | "playable" | "defaultVoice" | "credit"> & Partial<Spec>): Spec => ({ ...obPiece(o), collection: "leipzig", dir: "orgel-leipzig" });
const LZ_BYSA25 = (bwv: string, id: string) => `BWV ${bwv}: GÉRARD GRÉCO, MUTOPIA PROJECT ${id} (AFTER THE BACH-GESELLSCHAFT EDITION) · CC BY-SA 2.5`;
const LZ = (bwv: string, id: string, ed: string, lic: string) => `BWV ${bwv}: URS METZGER, MUTOPIA PROJECT ${id} (AFTER ${ed}) · ${lic}`;
const LEIPZIG: Spec[] = [
  lzPiece({ number: 1, title: "Fantasia super: Komm, Heiliger Geist", bwv: "651", key: "F", lyDir: "mutopia/BWV651/bwv651", ly: "bwv651.ly", lyVoices: ["right/v1", "right/v4", "left/v8", "pedal"], lyAside: { "left/v7": "right/v4", "right/v5": "right/v1", "right/v6": "right/v1", "right/v2": "right/v1", "right/v3": "right/v4" }, playable: [0, 1, 2], defaultVoice: 1, credit: LZ("651", "2008/02/19-633", "THE AUTOGRAPH", "PUBLIC DOMAIN") }),
  lzPiece({ number: 2, title: "Komm, heiliger Geist, Herre Gott", bwv: "652", key: "G", lyDir: "mutopia/BWV652/bwv652", ly: "bwv652.ly", lyVoices: ["right/v1", "left/v2", "left/v4", "pedal"], lyAside: { "left/v3": "left/v2" }, playable: [1, 2, 3], defaultVoice: 2, credit: LZ("652", "2008/02/25-1325", "EDITION PETERS 8662", "CC BY-SA 3.0") }),
  lzPiece({ number: 3, title: "An Wasserflüssen Babylon", bwv: "653", key: "G", lyDir: "mutopia/BWV653/bwv653", ly: "bwv653.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "pedal"], playable: [0, 1, 3], defaultVoice: 1, credit: LZ("653", "2006/04/28-747", "THE PETERS BACH-ALBUM", "PUBLIC DOMAIN") }),
  lzPiece({ number: 4, title: "Schmücke dich, o liebe Seele", bwv: "654", key: "Eb", lyDir: "mutopia/BWV654/bwv654", ly: "bwv654.ly", lyVoices: ["right/v1", "left/v2", "left/v3", "pedal"], playable: [1, 2, 3], defaultVoice: 2, unfold: true, credit: LZ("654", "2006/05/07-753", "THE PETERS BACH-ALBUM", "PUBLIC DOMAIN") }),
  lzPiece({ number: 5, title: "Herr Jesu Christ, dich zu uns wend", bwv: "655", key: "G", lyDir: "mutopia/BWV655/bwv655", ly: "bwv655.ly", lyVoices: ["right", "left", "pedal"], voiceNames: ["Right hand", "Left hand", "Pedal"], playable: [1, 2], defaultVoice: 1, credit: LZ("655", "2007/12/29-1187", "EDITION PETERS 8660", "CC BY-SA 3.0") }),
  lzPiece({ number: 6, title: "O Lamm Gottes unschuldig", bwv: "656", key: "A", lyDir: "mutopia/BWV656/bwv656-a4", ly: "bwv656-a4.ly", lyVoices: ["right/v1", "right/v6", "left/v10", "left/v11", "staff12"], lyAside: { "right/v2": "right/v1", "right/v3": "right/v6", "right/v4": "left/v10", "right/v5": "left/v10", "right/v7": "left/v10", "right/v8": "left/v10", "right/v9": "right/v6" }, voiceNames: ["Soprano", "Alto", "Tenor", "Bass", "Pedal"], playable: [1, 2, 3, 4], defaultVoice: 1, unfold: true, credit: LZ("656", "2007/12/29-1188", "EDITION PETERS 8662", "CC BY-SA 3.0") }),
  lzPiece({ number: 7, title: "Nun danket alle Gott", bwv: "657", key: "G", lyDir: "mutopia/BWV657/bwv657", ly: "bwv657.ly", lyVoices: ["right/v1", "right/v4", "left/v5", "pedal"], lyAside: { "right/v2": "left/v5", "right/v3": "left/v5" }, playable: [2, 3], defaultVoice: 2, unfold: true, credit: LZ("657", "2006/05/07-754", "THE PETERS BACH-ALBUM", "PUBLIC DOMAIN") }),
  lzPiece({ number: 8, title: "Von Gott will ich nicht lassen", bwv: "658", key: "c", lyDir: "mutopia/BWV658/Von_Gott_will_ich_nicht_lassen", ly: "Von_Gott_will_ich_nicht_lassen.ly", lyVoices: ["dessus:1", "dessus:2", "basse", "pedale"], lyAside: { "dessus:3": "dessus:1" }, playable: [1, 2], defaultVoice: 1, unfold: true, credit: LZ_BYSA25("658", "NO. 755") }),
  lzPiece({ number: 9, title: "Nun komm, der Heiden Heiland", bwv: "659", key: "g", lyDir: "mutopia/BWV659/bwv659", ly: "bwv659.ly", lyVoices: ["right/v1", "left/v2", "left/v4", "pedal"], lyAside: { "left/v3": "left/v4" }, playable: [1, 2, 3], defaultVoice: 2, credit: LZ("659", "2008/02/19-1189", "EDITION PETERS 8662", "CC BY-SA 3.0") }),
  lzPiece({ number: 10, title: "Nun komm, der Heiden Heiland (trio)", bwv: "660", key: "g", lyDir: "mutopia/BWV660/bwv660", ly: "bwv660.ly", lyVoices: ["staff1/v2", "staff3/v4", "staff13"], lyAside: { "staff3/v8": "staff1/v2", "staff3/v7": "staff3/v4", "staff3/v6": "staff3/v4", "staff3/v5": "staff13", "staff3/v12": "staff3/v4", "staff3/v11": "staff13", "staff3/v10": "staff13", "staff3/v9": "staff13" }, voiceNames: ["Hymn", "Left hand", "Pedal"], playable: [1, 2], defaultVoice: 1, credit: LZ("660", "2008/02/19-1190", "EDITION PETERS 8662", "CC BY-SA 3.0") }),
  lzPiece({ number: 11, title: "Nun komm, der Heiden Heiland (pedal hymn)", bwv: "661", key: "g", lyDir: "mutopia/BWV661/bwv661", ly: "bwv661.ly", lyVoices: ["right/v1", "right/v2", "left/v3", "pedal"], playable: [0, 1, 2], defaultVoice: 1, credit: LZ("661", "2007/12/29-1191", "EDITION PETERS 8662", "CC BY-SA 3.0") }),
  lzPiece({ number: 12, title: "Allein Gott in der Höh sei Ehr (I)", bwv: "662", key: "A", lyDir: "mutopia/BWV662/bwv662", ly: "bwv662.ly", lyVoices: ["right/v1", "left/v2", "left/v5", "pedal"], lyAside: { "left/v3": "left/v2", "left/v4": "left/v5" }, playable: [1, 2, 3], defaultVoice: 2, unfold: true, credit: LZ("662", "2008/01/05-1210", "EDITION PETERS 8661", "CC BY-SA 3.0") }),
  lzPiece({ number: 13, title: "Allein Gott in der Höh sei Ehr (II)", bwv: "663", key: "G", lyDir: "mutopia/BWV663/bwv663-a4", ly: "bwv663-a4.ly", lyVoices: ["right/v1", "right/v5", "left/v6", "pedal"], lyAside: { "right/v4": "right/v5", "right/v2": "right/v1", "right/v3": "right/v1", "left/v8": "left/v6", "left/v7": "left/v6" }, playable: [0, 1, 2], defaultVoice: 1, unfold: true, credit: LZ("663", "2008/01/13-1212", "EDITION PETERS 8661", "CC BY-SA 3.0") }),
  lzPiece({ number: 14, title: "Allein Gott in der Höh sei Ehr (trio)", bwv: "664", key: "A", lyDir: "mutopia/BWV664/bwv664", ly: "bwv664.ly", lyVoices: ["right/v1", "left/v4", "pedal"], lyAside: { "right/v2": "left/v4", "right/v3": "left/v4", "left/v6": "pedal", "left/v5": "pedal" }, voiceNames: ["Right hand", "Left hand", "Pedal"], playable: [1, 2], defaultVoice: 1, credit: LZ("664", "2008/01/20-1268", "THE AUTOGRAPH", "CC BY-SA 3.0") }),
  lzPiece({ number: 15, title: "Jesus Christus, unser Heiland (I)", bwv: "665", key: "e", lyDir: "mutopia/BWV665/bwv665", ly: "bwv665.ly", lyVoices: ["right/v1", "right/v5", "left/v6", "left/v7", "pedal"], lyAside: { "right/v2": "left/v7", "right/v3": "right/v5", "right/v4": "right/v1" }, voiceNames: ["Soprano", "Alto", "Tenor I", "Tenor II", "Pedal"], playable: [1, 2, 3], defaultVoice: 1, credit: LZ("665", "2008/01/23-1269", "EDITION PETERS 8661", "CC BY-SA 3.0") }),
  lzPiece({ number: 16, title: "Jesus Christus, unser Heiland (II)", bwv: "666", key: "e", lyDir: "mutopia/BWV666/bwv666", ly: "bwv666.ly", lyVoices: ["right/v1", "right/v2", "left/v4", "left/v5"], lyAside: { "right/v3": "left/v4", "pedal": "left/v5" }, playable: [1, 2, 3], defaultVoice: 1, credit: LZ("666", "2008/01/26-1270", "EDITION PETERS 8661", "CC BY-SA 3.0") }),
  lzPiece({ number: 17, title: "Komm, Gott Schöpfer, Heiliger Geist", bwv: "667", key: "C", lyDir: "mutopia/BWV667/bwv667", ly: "bwv667.ly", lyVoices: ["right/v1", "right/v5", "right/v6", "left/v7", "pedal"], lyAside: { "right/v2": "right/v1", "right/v3": "right/v1", "right/v4": "right/v1" }, voiceNames: ["Soprano", "Alto", "Tenor", "Bass", "Pedal"], playable: [1, 2, 3], defaultVoice: 1, credit: LZ("667", "2008/02/04-1273", "EDITION PETERS 8662", "CC BY-SA 3.0") }),
  lzPiece({ number: 18, title: "Vor deinen Thron tret ich", bwv: "668", key: "G", lyDir: "mutopia/BWV668/vordeinenT", ly: "vordeinenT.ly", lyVoices: ["dessus", "basse", "pedale"], voiceNames: ["Soprano", "Middle voices", "Pedal"], playable: [1], defaultVoice: 1, credit: LZ_BYSA25("668", "NO. 712") }),
];

/**
 * D1853: ORGAN CHORALES, the stray chorale settings outside the Orgelbüchlein, the Leipzig set and Clavier-Übung III (Kirnberger,
 * Neumeister and the rest), a MORE BACH section inside ORGAN, provisional. Mutopia's LilyPond (Urs Metzger from the Peters Bach-Album,
 * public domain), data/sources/bach-<n>/SOURCE.md. Lines top first; the hymn is left out of `playable` where it sits in one voice
 * (724 on top); where it was not settled (720, 723) every line but the pedal is offered, and the report says so. Small extra streams
 * go to the band, so no note is dropped.
 */
const OC_PETERS = (bwv: string, id: string) => `BWV ${bwv}: URS METZGER, MUTOPIA PROJECT ${id} (AFTER THE PETERS BACH-ALBUM, ED. WOLFRAM) · PUBLIC DOMAIN · PROVISIONAL UNTIL ORNAMENT CHECK`;
const ocPiece = (o: Pick<Spec, "number" | "title" | "bwv" | "key" | "mutopia" | "ly" | "lyVoices" | "playable" | "defaultVoice" | "credit"> & Partial<Spec>): Spec => ({
  id: `bwv${o.bwv}`,
  collection: "ochorale",
  short: o.title.toUpperCase(),
  dir: `bach-${o.bwv}`,
  lyDir: `mutopia/${o.mutopia}`,
  mid: `bwv${o.bwv}.mid`,
  score: 0,
  voiceNames: ["Soprano", "Alto", "Tenor", "Bass"],
  entries: false,
  keepOrnaments: true,
  page: `https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=${o.mutopia}`,
  ...o,
});
const ORGAN_CHORALES: Spec[] = [
  ocPiece({ number: 1, title: "Ach Gott und Herr", bwv: "693", key: "C", mutopia: 699, ly: "bwv693.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "pedal"], playable: [1, 2], defaultVoice: 1, credit: OC_PETERS("693", "NO. 699") }),
  ocPiece({ number: 2, title: "Ein' feste Burg ist unser Gott", bwv: "720", key: "D", mutopia: 716, ly: "bwv720.ly", lyVoices: ["right/v1", "left/v5", "pedal"], lyAside: { "right/v2": "right/v1", "right/v3": "right/v1", "right/v4": "right/v1" }, voiceNames: ["Right hand", "Left hand", "Pedal"], playable: [0, 1], defaultVoice: 0, credit: OC_PETERS("720", "NO. 716") }),
  ocPiece({ number: 3, title: "Erbarm dich mein, o Herre Gott", bwv: "721", key: "b", mutopia: 689, ly: "bwv721.ly", lyVoices: ["choral", "alto", "tenor", "lower"], playable: [1, 2], defaultVoice: 1, credit: "BWV 721: GÉRARD GRÉCO, MUTOPIA PROJECT NO. 689 (AFTER THE BACH-GESELLSCHAFT, BD 4, 1893) · CC BY-SA 2.5 · PROVISIONAL UNTIL ORNAMENT CHECK" }),
  ocPiece({ number: 4, title: "Gelobet seist du, Jesu Christ", bwv: "723", key: "G", mutopia: 700, ly: "bwv723.ly", lyVoices: ["right/v2", "right/v1", "left/v3", "pedal"], voiceNames: ["Soprano", "Alto", "Tenor", "Bass"], playable: [1, 2], defaultVoice: 1, credit: OC_PETERS("723", "NO. 700") }),
  ocPiece({ number: 5, title: "Gottes Sohn ist kommen", bwv: "724", key: "G", mutopia: 701, ly: "bwv724.ly", lyVoices: ["right/v1", "left/v2", "left/v3", "pedal"], lyAside: { "left/v4": "left/v3" }, playable: [1, 2], defaultVoice: 1, credit: OC_PETERS("724", "NO. 701") }),
  ocPiece({ number: 6, title: "Herzlich thut mich verlangen", bwv: "727", key: "b", mutopia: 715, ly: "bwv727.ly", lyVoices: ["right/v1", "left/v2", "left/v5", "pedal"], lyAside: { "left/v3": "left/v2", "left/v4": "left/v2" }, playable: [1, 2], defaultVoice: 1, credit: OC_PETERS("727", "NO. 715") }),
  ocPiece({ number: 7, title: "Nun freut euch, lieben Christen g'mein", bwv: "734", key: "G", mutopia: 717, ly: "bwv734.ly", lyVoices: ["right/v1", "left/v2", "pedal"], voiceNames: ["Right hand", "Left hand", "Pedal"], playable: [0, 1], defaultVoice: 0, credit: OC_PETERS("734", "NO. 717") }),
  ocPiece({ number: 8, title: "Valet will ich dir geben", bwv: "735", key: "Bb", mutopia: 724, ly: "bwv735.ly", lyVoices: ["right/v4", "right/v1", "left/v5", "pedal"], lyAside: { "right/v2": "right/v4", "right/v3": "right/v4", "left/v6": "left/v5", "left/v7": "left/v5" }, voiceNames: ["Right hand, upper", "Right hand, lower", "Left hand", "Pedal"], playable: [0, 1, 2], defaultVoice: 0, credit: OC_PETERS("735", "NO. 724") }),
  ocPiece({ number: 9, title: "In dulci jubilo", bwv: "751", key: "G", mutopia: 884, ly: "bwv751.ly", lyVoices: ["right", "left", "pedal"], voiceNames: ["Right hand", "Left hand", "Pedal"], playable: [0, 1], defaultVoice: 1, credit: "BWV 751: HANS FUGAL, MUTOPIA PROJECT NO. 884 (AFTER EDITION PETERS 6421) · PUBLIC DOMAIN · ATTRIBUTION DOUBTFUL · PROVISIONAL UNTIL ORNAMENT CHECK" }),
];

/**
 * D2003: the free organ works BWV 531, 540, 549, 569 and 572 from PDMX MusicXML copies (MuseScore scores 5244939, 5170793, 5205642, 5249065, 5157919;
 * CC0, no licence conflict; data/sources/bach-<bwv>/pdmx/, SOURCE.md; docs/reports/BWV-ORGAN-PDMX-IMPORT.md). MORE tab only, provisional; every layer is listed,
 * no note is added (the bar counts and note counts are checked in test/d1971-organ-pdmx.test.ts). The file's measures are taken by index (the fugues' bar
 * numbers restart in the files) and numbered from 1 in each movement. BWV 540's pedal is written at 16-foot pitch (down to C1): read an octave up.
 */
const OP_VOICES = ["1:1", "1:2|1:3|1:4", "2:5|2:6|2:7|2:8", "3:9"];
const OP_NAMES = ["Right hand", "Right hand 2", "Left hand", "Pedal"];
const OP_CREDIT = (score: number) => `MUSESCORE SCORE ${score} (PDMX) · CC0 · PROVISIONAL UNTIL ORNAMENT CHECK`;
const opPiece = (o: Partial<Spec> & Pick<Spec, "id" | "number" | "title" | "short" | "bwv" | "key" | "xml" | "xmlRanges" | "credit">): Spec => ({
  collection: "ofugue",
  dir: `bach-${o.bwv.split("/")[0]}`,
  mutopia: 0,
  xmlDir: "pdmx",
  xmlByIndex: true,
  xmlPrint: true,
  xmlVoices: OP_VOICES,
  voiceNames: OP_NAMES,
  keepOrnaments: true,
  entries: false,
  defaultVoice: 0,
  playable: [0, 1, 2],
  ...o,
});
/**
 * D2178: the Toccata and Fugue in F read whole against the Bach-Gesellschaft's print (Band 15): the typed copy's wrong notes, put as printed
 * (data/sources/bach-540/SOURCE.md lists every place). `n` places in thirty-seconds of a whole note.
 */
const BWV540_TOCCATA: Pick<Spec, "fixes" | "ornFixes"> = {
  fixes: [
    moTo(0, 14, 6, "G4", "F4"), moTo(2, 16, 6, "G3", "F3"), moTo(2, 27, 6, "G3", "F3"), moTo(2, 48, 6, "D3", "C3"), moTo(2, 107, 6, "D3", "C3"),
    moTo(0, 109, 6, "D4", "C4"), moTo(0, 112, 10, "D4", "A3"), moOut(2, 112, 10, "A3"), moTo(0, 117, 0, "D4", "C4"), moTo(2, 117, 0, "C4", "E3"),
    moTo(2, 120, 6, "F3", "E3"), moTo(2, 120, 8, "G3", "F3"), moTo(2, 120, 10, "E3", "D3"), moTo(3, 139, 6, "A2", "C3"),
    moOut(2, 178, 4, "Bb3"), moOut(1, 178, 6, "D4"), moOut(2, 186, 4, "A3"), moOut(1, 186, 6, "C4"), moTo(3, 192, 4, "C3", "Bb2"),
    moLen(1, 196, 0, "Bb4", 4), moLen(1, 262, 0, "F4", 4), moTo(2, 271, 6, "C3", "E3"), moTo(0, 272, 0, "G5", "F5"), moTo(2, 272, 6, "D3", "E3"),
    moTo(3, 273, 6, "C3", "E3"), moTo(3, 274, 6, "D3", "E3"),
    { voice: 2, bar: 288, at: "11/32", from: "C4", to: "D4" }, { voice: 2, bar: 288, at: "23/64", from: "D4", to: "E4" },
    moLen(1, 310, 0, "Eb5", 4), moTo(0, 316, 4, "E5", "Eb5"), moTo(0, 359, 0, "E5", "Eb5"),
    moTo(2, 393, 0, "F4", "D4"), moTo(2, 393, 2, "D4", "B3"), moTo(2, 393, 4, "B3", "G3"), moTo(2, 393, 6, "D4", "B3"),
    moOut(0, 413, 0, "D4"), moOut(0, 413, 2, "D4"), moOut(0, 413, 4, "D4"), moOut(0, 413, 6, "D4"),
    moTo(3, 433, 0, "A2", "Bb2"), moTo(3, 433, 2, "F#2", "Ab2"), moTo(3, 433, 4, "A2", "Bb2"),
  ],
  ornFixes: [moSign(0, 225, 0, "A5", "W")],
};
const BWV540_FUGUE: Pick<Spec, "fixes" | "ornFixes"> = {
  fixes: [moTo(0, 21, 0, "D5", "C5"), moTo(0, 122, 8, "A5", "G5"), moTo(2, 122, 4, "Bb3", "B3"), moOut(2, 164, 0, "Bb3"), moOut(1, 165, 12, "D4")],
  // The subject's first two entries: a mordent, then the long shake hooked from below and ending with a mordent; the print has both in brackets.
  ornFixes: [
    moSign(2, 5, 0, "G3", "DR"), moSign(1, 10, 0, "D4", "DR"), moSign(0, 43, 16, "F5", "D"), moSign(1, 54, 0, "A4", "W"), moSign(0, 142, 16, "G#4", "W"), moSign(0, 169, 16, "G4", ""),
  ],
};
const ORGAN_PDMX: Spec[] = [
  opPiece({ id: "bwv531-1", reed16: 3, number: 13, title: "Prelude and Fugue in C major, BWV 531, Prelude", short: "PRELUDE IN C MAJOR", bwv: "531/1", key: "C", xml: "QmYgvAtSJVjiha5VFV9LRu1ruXqSX1vY1aF9kzrHMJ46SJ.mxl", xmlRanges: [[1, 40]], credit: OP_CREDIT(5244939) }),
  opPiece({ id: "bwv531-2", reed16: 3, number: 14, title: "Prelude and Fugue in C major, BWV 531, Fugue", short: "FUGUE IN C MAJOR", bwv: "531/2", key: "C", xml: "QmYgvAtSJVjiha5VFV9LRu1ruXqSX1vY1aF9kzrHMJ46SJ.mxl", xmlRanges: [[41, 114]], credit: OP_CREDIT(5244939) }),
  opPiece({ id: "bwv540-1", reed16: 3, number: 15, title: "Toccata and Fugue in F major, BWV 540, Toccata", short: "TOCCATA IN F MAJOR", bwv: "540/1", key: "F", xml: "QmZh8gAN36jJZ8JnoV41U3ZiaQYaSPzkX7Knc8i1hJ7CuY.mxl", xmlRanges: [[1, 438]], octaves: { 3: 1 }, ...BWV540_TOCCATA, credit: "MUSESCORE SCORE 5170793 (PDMX) · CC0 · CORRECTED FROM THE PRINT" }),
  opPiece({ id: "bwv540-2", reed16: 3, number: 16, title: "Toccata and Fugue in F major, BWV 540, Fugue", short: "FUGUE IN F MAJOR", bwv: "540/2", key: "F", xml: "QmZh8gAN36jJZ8JnoV41U3ZiaQYaSPzkX7Knc8i1hJ7CuY.mxl", xmlRanges: [[439, 608]], octaves: { 3: 1 }, ...BWV540_FUGUE, credit: "MUSESCORE SCORE 5170793 (PDMX) · CC0 · CORRECTED FROM THE PRINT" }),
  opPiece({ id: "bwv549-1", reed16: 3, number: 17, title: "Prelude and Fugue in C minor, BWV 549, Prelude", short: "PRELUDE IN C MINOR", bwv: "549/1", key: "c", xml: "QmeDefga1epDMEpKRLQTecx1ywhcuVEhchg6uPjxGZMmgH.mxl", xmlParts: [0], xmlRanges: [[1, 29]], credit: OP_CREDIT(5205642) }),
  opPiece({ id: "bwv549-2", reed16: 3, number: 18, title: "Prelude and Fugue in C minor, BWV 549, Fugue", short: "FUGUE IN C MINOR", bwv: "549/2", key: "c", xml: "QmeDefga1epDMEpKRLQTecx1ywhcuVEhchg6uPjxGZMmgH.mxl", xmlParts: [0], xmlRanges: [[30, 88]], credit: OP_CREDIT(5205642) }),
  opPiece({ id: "bwv569", reed16: 3, number: 19, title: "Prelude in A minor, BWV 569", short: "PRELUDE IN A MINOR", bwv: "569", key: "a", xml: "QmWhkTLwi6GrHwC5TJb1gaevLunCwMBGihWqzQJpLcWkqD.mxl", xmlRanges: [[1, 152]], xmlVoices: ["1:1", "1:2|1:3", "2:1|2:2|2:5|2:6", "3:9|3:10"], credit: OP_CREDIT(5249065) }),
  opPiece({
    id: "bwv572",
    reed16: 3, // D2022: the pedal's 16′ reed (D1173's full organ, lines apart).
    number: 20,
    title: "Pièce d'orgue (Fantasia) in G major, BWV 572",
    short: "PIÈCE D'ORGUE IN G MAJOR",
    bwv: "572",
    key: "G",
    xml: "Qmeg5Gb6nzwY1BJBth1fWcr9R5ULvvb164h1oEWnHGrsmP.mxl",
    xmlRanges: [[1, 203]],
    // Très vitement 12/8 (bars 1-28), Gravement 2/2 (29-185 and on), Lentement from 186; bars 194-195 are written as half bars (2/4) in the file.
    meters: [{ bar: 1, meter: "12/8" }, { bar: 29, meter: "2/2" }, { bar: 194, meter: "2/4" }, { bar: 196, meter: "2/2" }],
    // D2072: the four printed short trills on the left hand's inner notes (bars 36, 70, 77, 122), which the band plays, stay on them.
    bandOrnaments: true,
    credit: OP_CREDIT(5157919),
  }),
];

/**
 * D2098: the movements in another key than their work's (read from their notes: where they begin and close, and the notes they use). The screen's key line and the
 * notes a trill or mordent takes come from it, so a second dance in the major must not be read in the suite's minor.
 */
const MOVEMENT_KEY: Readonly<Record<string, string>> = {
  "bwv806-9": "a", "bwv807-6": "A", "bwv808-6": "G", "bwv809-6": "d", "bwv810-6": "E", "bwv811-7": "D", // the English Suites' second dances
  "bwv831-4": "D", "bwv831-6": "B", "bwv1007-6": "g",
  "bwv525-2": "c", "bwv528-2": "b", "bwv529-2": "a", "bwv1001-3": "Bb", "bwv1005-3": "F", "bwv1014-3": "D", "bwv1015-3": "f#", "bwv1079-8c": "Eb",
};
const SPECS_RAW: Spec[] = [...AOF, ...MO, ...MO_CANONS, ...MO_TRIO, ...INV, ...SIN, ...DUETS, ...KEYBOARD, ...GOLDBERG, ...SUITES_B1, ...ITALIAN_CONCERTO, ...BWV1002, ...BWV1001, ...BWV1003, ...BWV1004, ...BWV1005, ...BWV1006, ...BWV1007, ...BWV1008, ...BWV1009, ...BWV1010, ...BWV1011, ...BWV1012, ...BWV1030, ...BWV1017, ...BWV1006A, ...GAMBA_SONATA_1027, ...LUTE_FUGUE_1000, ...BWV994, ...BWV997, ...BWV999, ...BWV1042, ...BWV1047, ...VIOLIN_SONATA_PDMX, ...BATCH2, ...BATCH2_MUTOPIA, ...BWV904, ...PDMX_B2, ...TRIO_SONATAS, ...CONCERTO, ...VOCAL, ...MASS, ...LITTLE_PRELUDES, ...ORGELBUECHLEIN, ...LEIPZIG, ...SCHUEBLER, ...PASSACAGLIA, ...[...ST_ANNE, ...CU3_CHORALES, ...CU3_MANUALITER, ...CU3_CANTUS].sort((a, b) => a.number - b.number) /* D1143, D1144, D1160: Clavier-Übung III in the 1739 book's order */, ...ORGAN_FUGUES, ...ORGAN_PDMX, ...ORGAN_CHORALES];
/** The little preludes sit in BWV order (D1101): 927 and 929 are defined in BATCH2, after 924-943, so hoist them to their place. */
export const SPECS: Spec[] = (() => {
  const hoist = new Map([["bwv926", "bwv927"], ["bwv928", "bwv929"]]);
  const moved = new Set(hoist.values());
  const out: Spec[] = [];
  for (const sp of SPECS_RAW) {
    if (moved.has(sp.id)) continue;
    out.push(sp);
    const after = hoist.get(sp.id);
    if (after) out.push(SPECS_RAW.find((x) => x.id === after)!);
  }
  for (const id of Object.keys(MOVEMENT_KEY)) if (!out.some((x) => x.id === id)) throw new Error(`MOVEMENT_KEY: no piece ${id}`);
  return out.map((x) => (MOVEMENT_KEY[x.id] ? { ...x, key: MOVEMENT_KEY[x.id] } : x));
})();

/**
 * D361: a sung part is one line, the MusicXML voice(s) carrying its words. Another voice written on its
 * staff (BWV 54/1's alto in bar 26: plain crotchets Bb4 and G4 under the sung semiquavers, both in the
 * game's alto before) is left out where another part kept plays the same pitch while it sounds (it
 * doubles the band: there Violin II's Bb4 and Viola I's G4); one doubling nothing stops the import (it
 * would be the band's, a voice of its own: none so far). A part without words is returned whole.
 */
export function sungLine(x: XmlScore, i: number, kept: readonly number[]): { notes: XmlPart["notes"]; dropped: XmlPart["notes"] } {
  const p = x.parts[i];
  const sung = new Set(p.lyrics.map((l) => l.voice));
  if (!sung.size) return { notes: p.notes, dropped: [] };
  const notes: XmlPart["notes"] = [];
  const dropped: XmlPart["notes"] = [];
  for (const n of p.notes) {
    if (sung.has(n[4])) {
      notes.push(n);
      continue;
    }
    const midi = parsePitch(n[2]).midi;
    const doubled = kept.some((j) => j !== i && x.parts[j].notes.some((o) => o[0] <= n[0] && n[0] < o[0] + o[1] && parsePitch(o[2]).midi === midi));
    if (!doubled) throw new Error(`${p.name}: a note of voice ${n[4]} beside the sung line (${n[2]} at ${n[0]}) doubles no other part`);
    dropped.push(n);
  }
  return { notes, dropped };
}

/**
 * D964: a written-out trill folded back into its main note (Spec.foldTrills): a run of at least four notes of a
 * thirty-second or less, each starting where the last ends, alternating between two notes a semitone or a tone apart
 * (the closing notes after it stay notes, as the print has them: D2175); the main note is the lower, and takes the
 * run's time. Checked against Sapp's kern of the trio sonata, whose trills are signs (D964).
 */
export function foldTrills(v: Note[], short = TPQ / 8): { notes: Note[]; trills: { on: number; midi: number }[] } {
  const out: Note[] = [];
  const trills: { on: number; midi: number }[] = [];
  const near = (a: number, b: number) => [1, 2].includes(Math.abs(a - b));
  for (let i = 0; i < v.length; ) {
    const ok = (k: number) => v[k][1] <= short && (k === i || v[k][0] === v[k - 1][0] + v[k - 1][1]);
    if (i + 3 < v.length && [i, i + 1, i + 2, i + 3].every(ok) && near(v[i][2], v[i + 1][2]) && v[i + 2][2] === v[i][2] && v[i + 3][2] === v[i + 1][2]) {
      let j = i + 4;
      while (j < v.length && ok(j) && v[j][2] === v[j - 2][2]) j++;
      const lo = Math.min(v[i][2], v[i + 1][2]);
      const main = v.slice(i, j).find((n) => n[2] === lo)!;
      const end = v[j - 1][0] + v[j - 1][1];
      out.push([v[i][0], end - v[i][0], main[2], main[3]]);
      trills.push({ on: v[i][0], midi: main[2] });
      i = j;
      continue;
    }
    out.push(v[i]);
    i++;
  }
  return { notes: out, trills };
}
/** A pitch's name from its MIDI number and diatonic step (C0 = 0): the spelling a moved note keeps. */
function spellMidi(midi: number, dia: number): string {
  const letter = "CDEFGAB"[((dia % 7) + 7) % 7];
  const oct = Math.floor(dia / 7);
  const nat = [0, 2, 4, 5, 7, 9, 11][((dia % 7) + 7) % 7] + 12 * (oct + 1);
  const acc = midi - nat;
  return `${letter}${acc > 0 ? "#".repeat(acc) : "b".repeat(-acc)}${oct}`;
}

/**
 * D1129: the order a bar's notes are listed in a voice map (Spec.xmlVoiceMap): by onset, then staff, then the layer (MusicXML's voice, as a number),
 * then pitch from high to low, then length from long to short.
 */
export const VOICE_MAP_ORDER = (p: XmlPart["notes"][number], q: XmlPart["notes"][number]) =>
  p[0] - q[0] || p[3] - q[3] || Number(p[4]) - Number(q[4]) || parsePitch(q[2]).midi - parsePitch(p[2]).midi || q[1] - p[1];
/** D1129: each note's voice from the piece's voice map (Spec.xmlVoiceMap), the notes of one range given with their bar's number. */
function voiceMapped(s: Spec, notes: XmlPart["notes"], barOf: (n: XmlPart["notes"][number]) => number): Map<XmlPart["notes"][number], number> {
  const file = JSON.parse(readFileSync(`${SRC}${s.dir}/${s.xmlDir ?? "imslp"}/${s.xmlVoiceMap}`, "utf8")) as { bars: Record<string, number[]>; first?: Record<string, Record<string, number[]>> };
  const byBar = new Map<number, XmlPart["notes"]>();
  for (const n of notes) (byBar.get(barOf(n)) ?? byBar.set(barOf(n), []).get(barOf(n))!).push(n);
  const out = new Map<XmlPart["notes"][number], number>();
  for (const [b, ns] of byBar) {
    const vs = (s.xmlSplice && file.first?.[String(s.xmlSplice.use)]?.[String(b)]) || file.bars[String(b)]; // D2110: a first ending's own bar
    if (!vs || vs.length !== ns.length) throw new Error(`${s.id}: the voice map has ${vs?.length ?? 0} notes in bar ${b}, the file ${ns.length}`);
    ns.sort(VOICE_MAP_ORDER).forEach((n, i) => out.set(n, vs[i]));
  }
  return out;
}

/** D1730: tools/touch/suite-voices.ts reads each movement's notes (with their file layers and bars) through this probe; off in the build. */
export const VOICE_PROBE: { on: boolean; rows: { id: string; notes: XmlPart["notes"]; bar: (n: XmlPart["notes"][number]) => number; shift: number; end: number }[] } = { on: false, rows: [] };
/** D756: a movement from a file holding the whole work (Spec.xmlRanges), its voices from one part's layers (xmlVoices). */
function readXmlRanges(s: Spec, x: XmlScore): Read {
  if (!s.xmlVoices && !s.xmlVoiceMap) throw new Error(`${s.id}: xmlRanges wants xmlVoices or xmlVoiceMap`);
  const nv = s.xmlVoices?.length ?? s.voiceNames.length;
  // D964: layers from several parts, named "part:staff:voice" (the part by its index in the file); one part's as "staff:voice".
  const keptParts = s.xmlParts ?? [0];
  const partOf = new Map<XmlPart["notes"][number], number>();
  let part = keptParts.flatMap((pi) => x.parts[pi].notes.map((n) => (partOf.set(n, pi), n)));
  part.sort((p, q) => p[0] - q[0]);
  // D1101: the written-out ornaments replaced by the print's signs (Spec.signsFrom), before the notes are read into voices.
  let signsPut: XmlPart["ornaments"] = [];
  let unrealised: UnrealiseReport | undefined;
  if (s.signsFrom) {
    const sx = readMusicXml(`${SRC}${s.dir}/${s.signsFrom.xmlDir ?? s.xmlDir ?? "imslp"}/${s.signsFrom.xml}`);
    const spans = s.xmlRanges!.map(([fb, tb, skip]) => {
      const a = (s.xmlByIndex ? x.measures[fb - 1] : x.bars.find((m) => m.n === fb))!.on + (skip ?? 0);
      const z = (s.xmlByIndex ? x.measures[tb]?.on : x.bars.find((m) => m.n === tb + 1)?.on) ?? x.length;
      return { fb, tb, a, z };
    });
    const fileBars = spans.flatMap((p) => (s.xmlByIndex ? x.measures.slice(p.fb - 1, p.tb).map((m) => m.on) : x.bars.filter((b) => b.on >= p.a && b.on < p.z).map((b) => b.on)));
    const u = unrealiseOrnaments(part, sx, fileBars, (on) => spans.some((p) => on >= p.a && on < p.z));
    for (const n of u.notes) if (!partOf.has(n)) partOf.set(n, keptParts[0]);
    part = u.notes;
    signsPut = u.signs;
    unrealised = u.report;
  }
  let graces: (XmlPart["graces"][number] & { host?: string })[] = keptParts.flatMap((pi) => x.parts[pi].graces);
  let fileSigns = keptParts.flatMap((pi) => x.parts[pi].ornaments);
  if (s.xmlSplice) {
    if (s.signsFrom) throw new Error(`${s.id}: a first ending with signs put in from a second file`);
    const [use, of] = [x.measures[s.xmlSplice.use - 1].on, x.measures[s.xmlSplice.of - 1].on];
    const whole = (x.measures[s.xmlSplice.of]?.on ?? x.length) - of;
    const span = whole > s.xmlSplice.upbeat ? whole - s.xmlSplice.upbeat : whole; // D2123: a last bar the file writes short, without the upbeat it gives back
    const kept = (on: number) => on < of || on >= of + span;
    const lent = (on: number) => on >= use && on < use + span;
    const notes = part.filter((n) => lent(n[0])).map((n) => {
      const m = [n[0] - use + of, ...n.slice(1)] as unknown as typeof n;
      partOf.set(m, partOf.get(n)!);
      return m;
    });
    part = [...part.filter((n) => kept(n[0])), ...notes].sort((p, q) => p[0] - q[0]);
    const moved = <T extends { on: number }>(l: T[]): T[] => [...l.filter((o) => kept(o.on)), ...l.filter((o) => lent(o.on)).map((o) => ({ ...o, on: o.on - use + of }))].sort((p, q) => p.on - q.on);
    graces = moved(graces);
    fileSigns = moved(fileSigns);
  }
  // D2096: the print's readings of this movement (Spec.printEdits), before the notes are read into voices.
  if (s.printEdits) {
    if (!s.xmlByIndex || !s.xmlPrint) throw new Error(`${s.id}: printEdits wants bars counted as in the print`);
    const inBar = s.xmlRanges!.flatMap(([fb, tb]) => Array.from({ length: tb - fb + 1 }, (_, i) => fb + i));
    const barAt = (n: number) => {
      const i = inBar[n - (s.xmlPickup ? 0 : 1)];
      if (!i) throw new Error(`${s.id}: print edits name bar ${n}, which the movement does not have`);
      return { on: x.measures[i - 1].on, end: x.measures[i]?.on ?? x.length };
    };
    const e = applyPrintEdits(readPrintEdits(readFileSync(`${SRC}${s.dir}/signs/print/edits.tsv`, "utf8")).filter((r) => r.id === s.id
      && !r.note.startsWith(s.xmlSplice && barAt(r.bar).on === x.measures[s.xmlSplice.of - 1].on ? "second ending only" : "first ending only")), part, graces, barAt, TPQ);
    for (const n of e.made) partOf.set(n, keptParts[0]);
    fileSigns = fileSigns.filter((o) => ![...e.gone].some((n) => n[0] === o.on && n[2] === o.pitch && n[3] === o.staff && n[4] === o.voice));
    part = e.notes;
    graces = e.graces;
    signsPut = [...signsPut, ...e.signs];
    console.log(`${s.id}: print edits: ${e.report.out} notes out, ${e.report.in} in, ${e.report.signs} signs`);
    for (const w of e.report.warn) console.log(`  ${w}`);
  }
  // A layer may be qualified by the (new) bars where it is that voice ("2:5@3-10"): those read before the plain ones.
  const rules = (s.xmlVoices ?? []).flatMap((v, vi) =>
    v.split("|").map((l) => {
      const [layer, span] = l.split("@");
      const [a, b] = span ? span.split("-").map(Number) : [0, 0];
      return { layer, vi, a, b: span ? (b ?? a) : 0, qualified: !!span };
    }),
  );
  rules.sort((p, q) => Number(q.qualified) - Number(p.qualified));
  let bar = 0;
  const layerOf = (n: XmlPart["notes"][number], layer: string) => (layer.split(":").length === 3 ? `${partOf.get(n)}:${n[3]}:${n[4]}` : `${n[3]}:${n[4]}`);
  const home = (n: XmlPart["notes"][number]) => rules.find((r) => r.layer === layerOf(n, r.layer) && (!r.qualified || (bar >= r.a && bar <= r.b)))?.vi ?? -1;
  const start = (n: number) => {
    const b = s.xmlByIndex ? x.measures[n - 1] : x.bars.find((m) => m.n === n);
    if (!b) throw new Error(`${s.id}: no bar ${n}`);
    return b.on;
  };
  const end = (n: number) => (s.xmlByIndex ? x.measures[n]?.on : x.bars.find((m) => m.n === n + 1)?.on) ?? x.length;
  const first = s.xmlRanges![0][0];
  const orn: NonNullable<Read["orn"]> = [];
  const unplayed: NonNullable<Read["unplayed"]> = [];
  const spell: Record<number, string> = {};
  const spelled: string[] = [];
  const voices: Note[][] = Array.from({ length: nv }, () => []);
  const bars: { n: number; on: number }[] = [];
  const lost = new Set<string>();
  const doubled: Note[][] = [];
  const sung: { on: number; end: number; text: string; joined: boolean }[][] = [];
  let hyp: ReturnType<typeof hyphensOf> | null = null;
  const hy = () => (hyp ??= hyphensOf(x.parts, s.joins));
  let base = 0;
  const placed: { fb: number; tb: number; a: number; z: number; base: number }[] = [];
  for (const [fb, tb, skip, cut] of s.xmlRanges!) {
    const a = start(fb) + (skip ?? 0);
    // D1684: `cut` = ticks kept of the last bar (a movement's final chord sitting in the next dance's label bar, which also holds that dance's upbeat).
    const z = cut !== undefined ? start(tb) + cut : end(tb);
    placed.push({ fb, tb, a, z, base });
    if (s.xmlByIndex && s.xmlPrint) for (let i = fb; i <= tb; i++) bars.push({ n: bars.length - (s.xmlPickup ? 1 : 0) + 1 + (s.xmlBarBase ?? 0), on: Math.max(x.measures[i - 1].on, a) - a + base });
    else if (s.xmlByIndex) for (let i = fb; i <= tb; i++) bars.push({ n: i - first + 1 + (s.xmlBarBase ?? 0), on: x.measures[i - 1].on - a + base });
    else for (const b of x.bars) if (b.on >= a && b.on < z) bars.push({ n: bars.length + 1, on: b.on - a + base });
    if (s.keepOrnaments) {
      const marks = new Map<string, { on: number; midi: number; signs: string; graces: string[] }>();
      // D2072: a sign on a line moved by octaves (Spec.octaves: BWV 540's pedal, written at 16-foot pitch) is put on the
      // note as moved, else build() finds no note at the written pitch and drops the sign (the Toccata's bars 272 and 336).
      const mark = (on: number, pitch: string, shift = 0) => {
        const k = `${on}:${pitch}:${shift}`;
        if (!marks.has(k)) marks.set(k, { on: on - a + base, midi: parsePitch(pitch).midi + shift, signs: "", graces: [] });
        return marks.get(k)!;
      };
      const octShift = (o: { staff: number; voice: string }) => {
        const vi = s.xmlVoices?.findIndex((v) => v.split("|").some((l) => l === `${o.staff}:${o.voice}` || l.endsWith(`:${o.staff}:${o.voice}`))) ?? -1;
        return vi >= 0 ? 12 * (s.octaves?.[vi] ?? 0) : 0;
      };
      for (const o of [...fileSigns, ...signsPut])
        if (o.on >= a && o.on < z)
          for (const g of o.signs) {
            const sign = g.startsWith("@") ? g.slice(1) : KERN_SIGN[g];
            if (sign) mark(o.on, o.pitch, octShift(o)).signs += sign;
            else unplayed.push({ on: o.on - a + base, midi: parsePitch(o.pitch).midi, sign: g });
          }
      // An appoggiatura: on the note it leads to (the same staff and voice; the top of a chord).
      for (const g of graces) {
        if (g.on < a || g.on >= z) continue;
        const host = part.filter((n) => n[0] === g.on && n[3] === g.staff && (g.host ? n[2] === g.host : n[4] === g.voice)).sort((p, q) => parsePitch(q[2]).midi - parsePitch(p[2]).midi)[0];
        if (!host && s.dropTiedGraces) {
          console.log(`${s.id}: appoggiatura ${g.pitch} on a tied-in note (no note struck at ${g.on}): left out, not played`);
          continue;
        }
        if (!host) throw new Error(`${s.id}: an appoggiatura ${g.pitch} with no note at ${g.on}`);
        mark(host[0], host[2]).graces.push(`${g.slash ? "q" : "Q"}${g.pitch}`);
      }
      orn.push(...marks.values());
    }
    // D1730: the notes of each range with their bar (the voice-split tool's probe; off in the build).
    if (VOICE_PROBE.on) { const b0 = base; VOICE_PROBE.rows.push({ id: s.id, notes: part.filter((n) => n[0] >= a && n[0] < z), bar: (n) => bars.filter((b) => b.on <= n[0] - a + b0).at(-1)!.n, shift: b0 - a, end: z - a + b0 }); }
    // D1129: the voices note by note (Spec.xmlVoiceMap), each bar's notes in VOICE_MAP_ORDER.
    const mapped = s.xmlVoiceMap ? voiceMapped(s, part.filter((n) => n[0] >= a && n[0] < z), (n) => bars.filter((b) => b.on <= n[0] - a + base).at(-1)!.n) : null;
    for (const n of part) {
      if (n[0] < a || n[0] >= z) continue;
      bar = bars.filter((b) => b.on <= n[0] - a + base).at(-1)!.n;
      const code = mapped ? mapped.get(n)! : home(n);
      // D1144: a voice map's 10 + v: a chord tone of line v, kept and sounding as its band-only note (BAND_ONLY, D363).
      const banded = !!mapped && code >= BAND_CODE;
      const vi = banded ? code - BAND_CODE : code;
      if (vi < 0 && mapped) continue;
      if (vi < 0 && s.xmlDrop?.some((l) => l === layerOf(n, l))) continue;
      if (vi < 0) {
        lost.add(`${keptParts.length > 1 ? `${partOf.get(n)}:` : ""}${n[3]}:${n[4]}`);
        continue;
      }
      const p = parsePitch(n[2]);
      spell[p.midi] ??= n[2];
      spelled.push(n[2]);
      const note: Note = [n[0] - a + base, Math.min(n[1], z - n[0]), p.midi, p.diatonic];
      if (banded) BAND_ONLY.add(note);
      voices[vi].push(note);
    }
    // D1088: the doubling instruments' notes in the same bars, every one of the part's.
    (s.doublings ?? []).forEach((d, di) => {
      for (const n of x.parts[d.part].notes) {
        if (n[0] < a || n[0] >= z) continue;
        const p = parsePitch(n[2]);
        spell[p.midi] ??= n[2];
        (doubled[di] ??= []).push([n[0] - a + base, Math.min(n[1], z - n[0]), p.midi, p.diatonic]);
      }
    });
    // D1088 (D347): the words of a voice read from one sung part ("part:staff:voice", the Mass's choir), in the same bars.
    for (const [vi, v] of (s.xmlVoices ?? []).entries()) {
      const layers = v.split("|").map((l) => l.split(":"));
      if (layers.length !== 1 || layers[0].length !== 3) continue;
      const [pi, , voice] = layers[0].map(String);
      const pt = x.parts[Number(pi)];
      pt.lyrics.forEach((l, k) => {
        if (l.on < a || l.on >= z || l.voice !== voice) return;
        (sung[vi] ??= []).push({ on: l.on - a + base, end: Math.min(l.end, z) - a + base, text: l.text, joined: hy().joined[Number(pi)][k] });
      });
    }
    base += z - a;
  }
  if (lost.size) throw new Error(`${s.id}: MusicXML layers ${[...lost].join(", ")} not in ${(s.xmlVoices ?? []).join(", ")}`);
  const a0 = start(s.xmlRanges![0][0]);
  const meter = s.xmlMeter ?? [...x.measures].filter((m) => m.on <= a0 && m.time).at(-1)?.time ?? x.meter;
  let shaped = voices.map(sortVoice);
  if (s.foldTrills)
    shaped = shaped.map((v) => {
      const f = foldTrills(v);
      for (const t of f.trills) orn.push({ on: t.on, midi: t.midi, signs: "T", graces: [] });
      return f.notes;
    });
  for (const [vi, k] of Object.entries(s.octaves ?? {})) shaped[Number(vi)] = shaped[Number(vi)].map((n) => [n[0], n[1], n[2] + 12 * k, n[3] + 7 * k] as Note);
  if (s.endChord) {
    const last = bars.at(-1)!.on;
    shaped = shaped.map((v, vi) => v.filter((n) => n[0] < last || (n[0] === last && s.endChord!.includes(vi))));
  }
  for (const v of shaped) for (const n of v) spell[n[2]] ??= spellMidi(n[2], n[3]);
  const keep = s.keepOrnaments || s.foldTrills;
  const at = (measure: number, frac: number) => {
    const m = x.measures[measure - 1];
    if (!m) return null;
    const abs = m.on + Math.round(frac * 4 * TPQ);
    const p = placed.find((q) => measure >= q.fb && measure <= q.tb && abs >= q.a && abs < q.z);
    return p ? abs - p.a + p.base : null;
  };
  const lyrics = sung.some((l) => l?.length) ? Array.from({ length: nv }, (_, vi) => packLyrics(sung[vi] ?? [])) : null;
  return { voices: shaped, spell, spelled, bars, meter, length: base, agree: { midiInLy: 0, lyInMidi: 0, midiNotes: 0, lyNotes: 0 }, at, ...(unrealised ? { unrealised } : {}), ...(keep ? { orn, unplayed } : {}), ...(lyrics ? { lyrics } : {}), ...(s.doublings ? { doubled: s.doublings.map((_, di) => sortVoice(doubled[di] ?? [])) } : {}) };
}

/** D341: a piece from a MusicXML edition: its parts as voices, its bars from `fromBar` to `toBar` (moved to begin at 0), checked against its MIDI (the piano reduction left out). */
export function readXmlPiece(s: Spec): Read {
  const dir = `${SRC}${s.dir}/${s.xmlDir ?? "imslp"}/`;
  const x = readMusicXml(`${dir}${s.xml}`, s.xmlTranspose, s.xmlRead);
  const from = s.fromBar ? x.bars.find((b) => b.n === s.fromBar)!.on : 0;
  const toBar = s.toBar;
  const to = toBar ? (x.bars.find((b) => b.n === toBar + 1)?.on ?? x.length) : x.length;
  if (s.xmlRanges) return readXmlRanges(s, s.xmlRebar ? rebar(x, s.xmlRebar) : x);
  const spell: Record<number, string> = {};
  const spelled: string[] = [];
  const kept = s.xmlParts ?? x.parts.map((_, i) => i);
  // D754: one part's layers as the voices, each layer named once (none left over).
  const layered = s.xmlVoices
    ? (() => {
        const part = x.parts[kept[0]].notes;
        const home = (n: XmlPart["notes"][number]) => s.xmlVoices!.findIndex((v) => v.split("|").includes(`${n[3]}:${n[4]}`));
        const lost = [...new Set(part.filter((n) => home(n) < 0).map((n) => `${n[3]}:${n[4]}`))];
        if (lost.length) throw new Error(`${s.id}: MusicXML layers ${lost.join(", ")} not in ${s.xmlVoices!.join(", ")}`);
        return s.xmlVoices!.map((_, vi) => part.filter((n) => home(n) === vi));
      })()
    : null;
  const voices: Note[][] = (layered ?? kept.map((i) => sungLine(x, i, kept).notes)).map((notes) =>
    sortVoice(notes
      .filter((n) => n[0] >= from && n[0] < to)
      .map(([on, dur, pitch]) => {
        const p = parsePitch(pitch);
        spell[p.midi] ??= pitch;
        spelled.push(pitch);
        return [on - from, Math.min(dur, to - on), p.midi, p.diatonic] as Note;
      })),
  );
  const length = to - from;
  const bars = x.bars.filter((b) => b.on >= from && b.on < to).map((b) => ({ n: b.n, on: b.on - from }));
  // D347: the words of each voice kept (none for an instrument), as packLyrics stores them.
  const hy = hyphensOf(x.parts, s.joins);
  const lyrics = (layered ? [] : (s.xmlParts ?? x.parts.map((_, i) => i))).map((i) =>
    packLyrics(x.parts[i].lyrics.flatMap((l, k) => (l.on >= from && l.on < to ? [{ on: l.on - from, end: Math.min(l.end, to) - from, text: l.text, joined: hy.joined[i][k] }] : []))),
  );
  let agree = { midiInLy: 0, lyInMidi: 0, midiNotes: 0, lyNotes: 0 };
  if (s.mid) {
    const m = readMidi(readFileSync(`${dir}${s.mid}`));
    const k = TPQ / m.division;
    const b = new Set(m.tracks.filter((t) => !/piano/i.test(t.name)).flatMap((t) => t.notes.map(([on, , midi]) => `${Math.round(on * k)}:${midi}`)));
    const a = new Set(voices.flat().map((n) => `${n[0] + from}:${n[2]}`));
    const inter = [...a].filter((v) => b.has(v)).length;
    agree = { midiInLy: inter / Math.max(1, b.size), lyInMidi: inter / Math.max(1, a.size), midiNotes: b.size, lyNotes: a.size };
  }
  // D2078: the print's ornament signs of a whole-file piece (Spec.xmlOrnaments), as readXmlRanges keeps them: the file's inverted mordent
  // is the game's short trill W (KERN_SIGN), on the note it marks; a sign the game cannot play is listed, not put.
  const orn: NonNullable<Read["orn"]> = [];
  const unplayed: NonNullable<Read["unplayed"]> = [];
  if (s.xmlOrnaments) {
    for (const o of kept.flatMap((i) => x.parts[i].ornaments)) {
      if (o.on < from || o.on >= to) continue;
      const midi = parsePitch(o.pitch).midi;
      for (const g of o.signs) {
        if (!KERN_SIGN[g]) { unplayed.push({ on: o.on - from, midi, sign: g }); continue; }
        const at = orn.find((m) => m.on === o.on - from && m.midi === midi);
        if (at) at.signs += KERN_SIGN[g];
        else orn.push({ on: o.on - from, midi, signs: KERN_SIGN[g], graces: [] });
      }
    }
  }
  return { voices, spell, spelled, bars, meter: x.meter, length, agree, ...(lyrics.some((l) => l.length) ? { lyrics } : {}), ...(orn.length ? { orn } : {}), ...(unplayed.length ? { unplayed } : {}) };
}

/**
 * D347: a voice's words, compact: [onset after the last syllable's onset, length to the melisma's last
 * note's end, text], three values a syllable, in time; a text ending in "-" is followed by a hyphen (the
 * word goes on). src/touch/lyrics.ts unpacks it.
 */
export function packLyrics(syls: { on: number; end: number; text: string; joined: boolean }[]): (number | string)[] {
  const out: (number | string)[] = [];
  let last = 0;
  for (const l of syls) {
    out.push(l.on - last, l.end - l.on, l.joined ? `${l.text}-` : l.text);
    last = l.on;
  }
  return out;
}

// --- Reading --------------------------------------------------------------------------------------

export interface LyNote {
  on: string;
  dur: string;
  pitch: string;
  midi: number;
  voice: string;
  staff: string;
  /** D366: the staff whose music it is (before any \\change Staff). */
  part: string;
  grace: boolean;
  /** D366: its ornament signs (LilyPond's names), and a grace note's kind (grace, acciaccatura, appoggiatura). */
  orn?: string[];
  graceKind?: string;
  /** D366: for a staff opened inside another staff's music (a voice dividing onto an extra staff), that staff. */
  host?: string;
  /** D871: its articulations (staccato, fermata, …) and the slurs it opens or closes. */
  art?: string[];
  slur?: string[];
}
export interface LyScore {
  notes: LyNote[];
  measures: { n: number; on: string }[];
  times: { on: string; text: string }[];
  partial: string | null;
  length: string;
  /** D366: the staves in order of appearance. */
  staves: string[];
  warnings: string[];
}

/** Whole notes as "n/d" to ticks. */
const ticks = (f: string) => {
  const [n, d] = f.split("/").map(Number);
  return Math.round((n / d) * 4 * TPQ);
};

export function readLy(path: string, score = 0, asWritten = true, signSplitsTie = false, markupOrnaments = false, skipKeepsDur = false): LyScore {
  const args = ["-I", `${ROOT}tools/touch/lily_json.py`, path, String(score)];
  if (asWritten) args.push("--as-written");
  if (signSplitsTie) args.push("--sign-splits-tie");
  if (skipKeepsDur) args.push("--skip-keeps-dur");
  if (markupOrnaments) args.push("--markup-ornaments");
  return JSON.parse(execFileSync("python3", args, { encoding: "utf8", maxBuffer: 64 << 20 }));
}

/** The bars from the time signatures (a MIDI file's), bar 1 at the first downbeat after an upbeat of `partial` ticks. */
function barsFrom(times: { tick: number; num: number; den: number }[], length: number, partial = 0) {
  const bars: { n: number; on: number }[] = [];
  const sig = (t: number) => times.filter((x) => x.tick <= t).at(-1) ?? { tick: 0, num: 4, den: 4 };
  let t = 0;
  let n = 1;
  if (partial) {
    bars.push({ n: 0, on: 0 });
    t = partial;
  }
  while (t < length - 1) {
    bars.push({ n, on: t });
    const s = sig(t);
    t += (s.num * 4 * TPQ) / s.den;
    n++;
  }
  return bars;
}

const mean = (v: Note[]) => v.reduce((t, n) => t + n[2], 0) / Math.max(1, v.length);
const sortVoice = (v: Note[]) => v.sort((a, b) => a[0] - b[0] || b[2] - a[2]);
/** D363: the notes read from a voice of their own within a staff ("staff1/v2"), given to the staff's voice: its sub-line, not its own. */
const ASIDE = new WeakSet<Note>();
/** D1144: the notes a voice map gives a line as chord tones (10 + the line): its band-only notes outright (D363), whatever the divisi rule would keep. */
const BAND_ONLY = new WeakSet<Note>();
const BAND_CODE = 10;

export interface Read {
  voices: Note[][];
  spell: Record<number, string>;
  spelled: string[];
  bars: { n: number; on: number }[];
  meter: string;
  length: number;
  /** The share of the MIDI file's attacks (onset, pitch) the LilyPond notes hold, and the other way round. */
  agree: { midiInLy: number; lyInMidi: number; midiNotes: number; lyNotes: number };
  /** D347: each voice's words (packLyrics), where any voice is sung. */
  lyrics?: (number | string)[][];
  /** D1088: each doubling instrument's notes (Spec.doublings), in its order. */
  doubled?: Note[][];
  /** D757: the ornaments kept (Spec.keepOrnaments): each note's onset and pitch, its kern signs, its appoggiaturas; and the signs the game cannot play. */
  orn?: { on: number; midi: number; signs: string; graces: string[]; voice?: number }[];
  unplayed?: { on: number; midi: number; sign: string }[];
  /** D1085: a place in the file (a measure from 1, a fraction of a whole note into it) as a tick of the piece, or null where the piece does not hold it. */
  at?: (measure: number, frac: number) => number | null;
  /** D1101: how the written-out ornaments were taken away (Spec.signsFrom). */
  unrealised?: UnrealiseReport;
}

/** D757: MusicXML's and LilyPond's ornament names as kern's signs (ornament-play.ts: the step read from the bar, upper case its default); others unplayed. */
/**
 * D757, D870: MusicXML's and LilyPond's ornament names as the game's signs (ornament-play.ts, src/music/ornaments.ts; the
 * step read from the bar, upper case its default), after Bach's Explication (docs/playback/ORNAMENTS.md): the short
 * wavy line W, the longer wavy line (Trillo) T, the wavy line with a stroke at its end (Trillo und Mordant) TR, the
 * mordent M, the turn S; the hooked signs (Doppelt-Cadence, from below D or above U, "und Mordant" R) as AOF_HOOKS reads
 * them on the print; others unplayed (listed).
 */
const KERN_SIGN: Record<string, string> = { "trill-mark": "T", trill: "T", startTrillSpan: "T", downprall: "U", downmordent: "UR", upprall: "D", upmordent: "DR", lineprall: "U", prallprall: "T", prallmordent: "TR", mordent: "M", "inverted-mordent": "W", prall: "W", turn: "S", "inverted-turn": "$", reverseturn: "$" };

export function readPiece(s: Spec): Read {
  const dir = s.lyDir ? `${SRC}${s.dir}/${s.lyDir}/` : `${SRC}${s.dir}/mutopia/${s.mutopia}/`;
  const ly = s.ly ? readLy(`${dir}${s.ly}`, s.score ?? 0, !s.unfold, s.signSplitsTie ?? process.env.SIGN_SPLITS_TIE === "1", s.markupOrnaments ?? false, s.skipKeepsDur ?? false) : null;
  const m = s.mid ? readMidi(readFileSync(`${dir}${s.mid}`)) : null;
  const k = m ? TPQ / m.division : 1;
  const cut = s.cutSilence?.map((q) => q * TPQ);
  const noSilence = (on: number): number => {
    if (!cut || on < cut[0]) return on;
    if (on < cut[1]) throw new Error(`${s.id}: a note at ${on} inside the silence cut`);
    return on - (cut[1] - cut[0]);
  };
  if (ly && cut) {
    const moved = (f: string) => `${noSilence(ticks(f))}/${4 * TPQ}`;
    ly.notes = ly.notes.map((n) => ({ ...n, on: moved(n.on) }));
    ly.length = moved(ly.length);
  }
  const cutBars = (on: number): number | null => {
    // D1203: a note in a cut bar goes; a later note moves up by the cut bars' length.
    if (!s.midiCut || !m) return on;
    const bar = (TPQ * 4 * m.times[0].num) / m.times[0].den;
    let shift = 0;
    for (const [a, b] of s.midiCut) {
      if (on >= (a - 1) * bar && on < b * bar) return null;
      if (on >= b * bar) shift += (b - a + 1) * bar;
    }
    return on - shift;
  };
  const midiNotes = m
    ? m.tracks
        .filter((t) => t.notes.length)
        .filter((_, i) => !s.midiTracks || s.midiTracks.includes(i))
        .map((t, ti) =>
          t.notes.flatMap(([on, dur, midi]) => {
            const o = cutBars(Math.round(on * k));
            return o === null ? [] : [[noSilence(o), Math.round(dur * k), midi + 12 * (s.midiShift?.[ti] ?? 0)] as const];
          }),
        )
    : [];
  const lyNotes = ly ? ly.notes.filter((n) => !n.grace && n.dur !== "0/1") : [];
  // Spelling: the LilyPond's, by onset and pitch (then by pitch alone, the commonest).
  const byAttack = new Map<string, string>();
  const byMidi = new Map<number, Map<string, number>>();
  for (const n of lyNotes) {
    byAttack.set(`${ticks(n.on)}:${n.midi}`, n.pitch);
    if (!byMidi.has(n.midi)) byMidi.set(n.midi, new Map());
    const c = byMidi.get(n.midi)!;
    c.set(n.pitch, (c.get(n.pitch) ?? 0) + 1);
  }
  const NAMES = s.midiSpell ?? ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"];
  const spellOf = (on: number, midi: number) =>
    byAttack.get(`${on}:${midi}`) ?? [...(byMidi.get(midi)?.entries() ?? [])].sort((a, b) => b[1] - a[1])[0]?.[0] ?? `${NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;
  const spell: Record<number, string> = {};
  const spelled: string[] = [];
  const note = (on: number, dur: number, midi: number, name: string): Note => {
    spell[midi] ??= name;
    spelled.push(name);
    return [on, dur, midi, parsePitch(name).diatonic];
  };

  let voices: Note[][];
  if (s.fromMidi) {
    if (!m) throw new Error(`${s.id}: no MIDI`);
    voices = midiNotes.map((t) => sortVoice(t.map(([on, dur, midi]) => note(on, dur, midi, spellOf(on, midi)))));
    if (!s.midiKeepOrder) voices.sort((a, b) => mean(b) - mean(a));
  } else {
    if (!ly) throw new Error(`${s.id}: no LilyPond`);
    // The voices: those named, else those holding 3% of the notes or more; a few notes in a voice of
    // their own within a staff (a chord split for a bar, "staff1/v2", "staff1:1") go to the staff's voice.
    const count = new Map<string, number>();
    for (const n of lyNotes) count.set(n.voice, (count.get(n.voice) ?? 0) + 1);
    const ids = s.lyVoices ?? [...count].filter(([, c]) => c >= 0.03 * lyNotes.length).map(([v]) => v);
    // D753: a voice may be several LilyPond streams ("upper:2|lower:1": a line that changes staff).
    const home = (v: string) => ids.find((id) => id.split("|").includes(v)) ?? s.lyAside?.[v] ?? (ids.includes(v.split(/[:/]/)[0]) ? v.split(/[:/]/)[0] : null);
    const unknown = [...count.keys()].filter((v) => !home(v));
    if (unknown.length) throw new Error(`${s.id}: LilyPond voices ${unknown.join(", ")} not in ${ids.join(", ")}`);
    voices = ids.map((id) =>
      sortVoice(
        lyNotes
          .filter((n) => home(n.voice) === id)
          .map((n) => {
            const x = note(ticks(n.on), ticks(n.dur), n.midi, n.pitch);
            if (!id.split("|").includes(n.voice)) ASIDE.add(x);
            return x;
          }),
      ),
    );
    if (!s.lyVoices) voices.sort((a, b) => mean(b) - mean(a));
    // D1120: the lines at their stops' octave (Spec.octaves), spelled an octave off (the signs moved with them below).
    if (s.lyVoices)
      for (const [vi, k] of Object.entries(s.octaves ?? {}))
        voices[Number(vi)] = voices[Number(vi)].map((n) => {
          const x: Note = [n[0], n[1], n[2] + 12 * k, n[3] + 7 * k];
          if (ASIDE.has(n)) ASIDE.add(x);
          spell[x[2]] ??= spellMidi(x[2], x[3]);
          return x;
        });
  }
  /** D1120: a LilyPond stream's octave move (Spec.octaves, by the voice it belongs to). */
  const octaveOf = (v: string) => {
    const i = s.lyVoices?.findIndex((id) => id.split("|").includes(v)) ?? -1;
    return 12 * (i >= 0 ? (s.octaves?.[i] ?? 0) : 0);
  };
  if (voices.length !== s.voiceNames.length) throw new Error(`${s.id}: ${voices.length} voices, ${s.voiceNames.length} names`);
  const length = Math.max(...voices.flat().map((n) => n[0] + n[1]));

  let bars: { n: number; on: number }[];
  let meter: string;
  // The bars: the LilyPond's where it is read as the MIDI plays (its length the same), else from the MIDI's time signatures.
  if (ly && (!s.fromMidi || Math.abs(ticks(ly.length) - length) < TPQ / 8)) {
    bars = ly.measures.map((b) => ({ n: b.n, on: ticks(b.on) })).filter((b) => b.on < length);
    meter = ly.times[0]?.text ?? "4/4";
  } else {
    const t = m!.times.map((x) => ({ ...x, tick: Math.round(x.tick * k) }));
    bars = barsFrom(t, length, (s.midiPartial ?? 0) * TPQ);
    meter = `${t[0]?.num ?? 4}/${t[0]?.den ?? 4}`;
  }

  // The check: the MIDI's attacks against the LilyPond's (the LilyPond unfolded where the MIDI plays the repeats).
  const agreeWith = (lns: LyNote[]) => {
    const a = new Set(lns.filter((n) => !n.grace && n.dur !== "0/1").map((n) => `${ticks(n.on)}:${n.midi}`));
    const b = new Set(midiNotes.flat().map(([on, , midi]) => `${on}:${midi}`));
    const inter = [...b].filter((x) => a.has(x)).length;
    return { midiInLy: b.size ? inter / b.size : 0, lyInMidi: a.size ? inter / a.size : 0, midiNotes: b.size, lyNotes: a.size };
  };
  let agree = ly && m ? agreeWith(ly.notes) : { midiInLy: 0, lyInMidi: 0, midiNotes: 0, lyNotes: 0 };
  if (ly && m && agree.midiInLy < 0.9 && s.ly) {
    const unfolded = agreeWith(readLy(`${dir}${s.ly}`, s.score ?? 0, false).notes);
    if (unfolded.midiInLy > agree.midiInLy) agree = unfolded;
  }
  // D757: the LilyPond's ornament signs and appoggiaturas kept (Spec.keepOrnaments), on the notes they mark.
  if (s.keepOrnaments && ly) {
    const marks = new Map<string, { on: number; midi: number; signs: string; graces: string[] }>();
    const unplayed: NonNullable<Read["unplayed"]> = [];
    const ids = s.lyVoices ?? [];
    const vOf = (v: string) => (s.ornByVoice ? ids.findIndex((id) => id.split("|").includes(v)) : -1);
    const mark = (on: number, midi: number, v = -1) => {
      const k = `${on}:${midi}${v >= 0 ? `:${v}` : ""}`;
      if (!marks.has(k)) marks.set(k, { on, midi, signs: "", graces: [], ...(v >= 0 ? { voice: v } : {}) });
      return marks.get(k)!;
    };
    for (const n of lyNotes)
      for (const g of n.orn ?? []) {
        if (KERN_SIGN[g]) mark(ticks(n.on), n.midi + octaveOf(n.voice), vOf(n.voice)).signs += KERN_SIGN[g];
        else unplayed.push({ on: ticks(n.on), midi: n.midi + octaveOf(n.voice), sign: g });
      }
    for (const g of ly.notes.filter((n) => n.grace)) {
      const host = lyNotes.filter((n) => n.on === g.on && n.voice === g.voice).sort((p, q) => q.midi - p.midi)[0];
      if (!host) throw new Error(`${s.id}: an appoggiatura ${g.pitch} with no note at ${g.on}`);
      const k = octaveOf(host.voice) / 12;
      mark(ticks(host.on), host.midi + 12 * k, vOf(host.voice)).graces.push(`${g.graceKind === "acciaccatura" ? "q" : "Q"}${k ? g.pitch.replace(/-?\d+$/, (o) => String(Number(o) + k)) : g.pitch}`);
    }
    // The mirror fugues (read from their MIDI): the LilyPond holds both forms, the inversus after the rectus: an
    // ornament on no note of this form is looked for one form later (the inversus's own place).
    const shift = ticks(ly.length) - length;
    const at = (on: number, midi: number) => voices.some((v) => v.some((n) => n[0] === on && n[2] === midi));
    const orn = [...marks.values()].map((o) => (s.fromMidi && !at(o.on, o.midi) && at(o.on - shift, o.midi) ? { ...o, on: o.on - shift } : o));
    return { voices, spell, spelled, bars, meter, length, agree, orn, unplayed };
  }
  return { voices, spell, spelled, bars, meter, length, agree };
}

/** D757: the ornament fixes (Spec.ornFixes): a note's signs and appoggiaturas as the print gives them. */
/** D2175: an upbeat the edition leaves out (Spec.addUpbeat): everything moved on by its length, its note in a bar 0. */
function addUpbeat(r: Read, u: NonNullable<Spec["addUpbeat"]>) {
  if (r.bars[0].n !== 1 || r.bars[0].on !== 0) throw new Error("upbeat: the piece does not begin with bar 1");
  const [a, b] = u.dur.split("/").map(Number);
  const by = (a / b) * 4 * TPQ;
  for (const n of r.voices.flat()) n[0] += by;
  for (const o of r.orn ?? []) o.on += by;
  r.bars = [{ n: 0, on: 0 }, ...r.bars.map((x) => ({ n: x.n, on: x.on + by }))];
  r.length += by;
  const p = parsePitch(u.pitch);
  r.voices[u.voice].unshift([0, by, p.midi, p.diatonic]);
  r.spell[p.midi] ??= u.pitch;
}

export function applyOrnFixes(r: Read, fixes: NonNullable<Spec["ornFixes"]>) {
  r.orn ??= [];
  for (const x of fixes) {
    const from = r.bars.find((b) => b.n === x.bar)?.on;
    if (from === undefined) throw new Error(`orn fix: no bar ${x.bar}`);
    const [a, b] = x.at.split("/").map(Number);
    const on = from + Math.round((b ? a / b : a) * 4 * TPQ);
    const midi = parsePitch(x.pitch).midi;
    if (!r.voices.some((v, vi) => (x.voice === undefined || vi === x.voice) && v.some((n) => n[0] === on && n[2] === midi))) throw new Error(`orn fix: no ${x.pitch} at ${x.at} of bar ${x.bar}`);
    // D1121: `voice`: the sign of that voice's note (a unison's other voice keeps its own).
    let o = r.orn.find((m) => m.on === on && m.midi === midi && (x.voice === undefined || m.voice === undefined || m.voice === x.voice));
    if (!o) r.orn.push((o = { on, midi, signs: "", graces: [], ...(x.voice !== undefined ? { voice: x.voice } : {}) }));
    if (x.signs !== undefined) o.signs = x.signs;
    if (x.graces) o.graces = x.graces;
  }
  r.orn = r.orn.filter((o) => o.signs || o.graces.length);
}

/**
 * D1101: written-out ornaments taken away, the print's signs put in their place (Spec.signsFrom). `notes`: the main file's notes (file ticks); `sx`: the file with the
 * signs, its measures running as `fileBars` (the main file's onset of each print bar, in order); `inside`: whether a main-file onset is one of the bars taken. For each
 * sign: the signed note's length D is read in the sign file; in the main file the layer holding a run of notes from the same onset to the same end (D later), one of them a
 * thirty-second or less, is the written-out figure: its notes become ONE note, the sign's pitch (a sign on a chord's other note: the figure's last note's pitch, "byPlace"),
 * the whole length D, with the sign's MusicXML names (read as KERN_SIGN reads them). A sign with no such figure, or two, is reported; a short note left over inside the
 * bars is reported as a figure no sign names (it stays as written).
 */
export interface UnrealiseReport {
  figures: { bar: number; at: number; pitch: string; main: string; signs: string[]; notes: number; length: number; layer: string; byPlace: boolean }[];
  noFigure: { bar: number; at: number; pitch: string; signs: string[]; why: string }[];
  leftover: { bar: number; at: number; pitch: string; length: number; layer: string }[];
}
export function unrealiseOrnaments(notes: XmlPart["notes"], sx: XmlScore, fileBars: number[], inside: (on: number) => boolean, short = TPQ / 8): { notes: XmlPart["notes"]; signs: XmlPart["ornaments"]; report: UnrealiseReport } {
  let out = notes.slice();
  const signs: XmlPart["ornaments"] = [];
  const report: UnrealiseReport = { figures: [], noFigure: [], leftover: [] };
  const lastAtOrBefore = (ons: number[], on: number) => ons.reduce((k, o, i) => (o <= on ? i : k), -1);
  const barOf = (on: number) => lastAtOrBefore(fileBars, on);
  const listed = sx.parts.flatMap((p) => p.ornaments.map((o) => ({ o, p }))).sort((q, r) => q.o.on - r.o.on);
  for (const { o, p } of listed) {
    const mi = lastAtOrBefore(sx.measures.map((m) => m.on), o.on);
    const within = o.on - sx.measures[mi].on;
    const info = { bar: mi + 1, at: within, pitch: o.pitch, signs: o.signs };
    if (fileBars[mi] === undefined) {
      report.noFigure.push({ ...info, why: "no such bar in the main file" });
      continue;
    }
    const on = fileBars[mi] + within;
    const held = p.notes.find((n) => n[0] === o.on && n[2] === o.pitch);
    if (!held) {
      report.noFigure.push({ ...info, why: "the sign's note is not in its part" });
      continue;
    }
    const end = on + held[1];
    const layers = new Map<string, XmlPart["notes"]>();
    for (const n of out) if (n[0] >= on && n[0] < end) layers.set(`${n[3]}:${n[4]}`, [...(layers.get(`${n[3]}:${n[4]}`) ?? []), n]);
    const cands = [...layers.entries()]
      .map(([layer, ns]) => ({ layer, ns: ns.sort((q, r) => q[0] - r[0]) }))
      .filter(({ ns }) => ns.length > 1 && ns[0][0] === on && ns.every((n, i) => i === 0 || n[0] === ns[i - 1][0] + ns[i - 1][1]) && ns.at(-1)![0] + ns.at(-1)![1] === end && ns.some((n) => n[1] <= short));
    const withPitch = cands.filter(({ ns }) => ns.some((n) => n[2] === o.pitch));
    const pick = withPitch.length === 1 ? withPitch[0] : withPitch.length === 0 && cands.length === 1 ? cands[0] : null;
    if (!pick) {
      report.noFigure.push({ ...info, why: `${cands.length} figures in the signed note's place, ${withPitch.length} on its pitch` });
      continue;
    }
    const byPlace = withPitch.length === 0;
    const main = byPlace ? pick.ns.at(-1)![2] : o.pitch;
    out = out.filter((n) => !pick.ns.includes(n));
    const [, , , staff, voice] = pick.ns[0];
    out.push([on, held[1], main, staff, voice]);
    signs.push({ on, pitch: main, staff, voice, signs: o.signs });
    report.figures.push({ ...info, main, notes: pick.ns.length, length: held[1], layer: pick.layer, byPlace });
  }
  out.sort((q, r) => q[0] - r[0]);
  for (const n of out) if (n[1] <= short && inside(n[0])) report.leftover.push({ bar: barOf(n[0]) + 1, at: n[0] - fileBars[barOf(n[0])], pitch: n[2], length: n[1], layer: `${n[3]}:${n[4]}` });
  return { notes: out, signs, report };
}

// --- Analysis -------------------------------------------------------------------------------------

/** A fugue's (an invention's, a sinfonia's) entries, as Contrapunctus XIV's first subject's (extract.ts contrapunctusAnalysis). */
function entriesOf(s: Spec, r: Read, piece: { tpq: number; meter: string; bars: { n: number; on: number }[]; length: number; voices: Note[][]; key: string }, speller: (pc: number, minor: boolean) => string) {
  const minor = s.key[0] === s.key[0].toLowerCase();
  const wp: WtcPiece = {
    id: s.id,
    book: 0,
    number: s.number,
    kind: "fugue",
    key: s.key[0].toUpperCase() + s.key.slice(1),
    mode: minor ? "minor" : "major",
    bwv: s.bwv,
    meter: r.meter,
    voices: r.voices.map((v) => v.filter((n, i) => !(i > 0 && v[i - 1][0] === n[0])).map(([on, dur, midi]) => [on, dur, r.spell[midi], 0])),
    bars: r.bars,
    length: r.length,
  };
  // The subject: the first two voices' openings (as the WTC's), kept where it has six notes or more and
  // is found in every voice; else (a bass entering with the first voice, an answer inverted, in
  // diminution or entering late) the first imitation (`imitation`), where it is found twice or more.
  const pool = s.entries ? (s.theme ? themed(wp, s.theme) : finders(wp)) : [];
  // D707: the Art of Fugue's entries are its table's (data/touch/aof-entries.txt), the finders' only offered to it;
  // D730: the Inventions' and Sinfonias' theirs (data/touch/inv-entries.txt, merged into AOF_TABLE).
  const ex = AOF_TABLE.get(s.id);
  if (ex) return tableEntries(s.id, piece, ex, pool, speller);
  return pool.length >= 2 ? buildEntries(piece, pool, speller) : [];
}

/** D751: the entries of a subject and answer given by hand (Spec.theme). */
function themed(wp: WtcPiece, t: NonNullable<Spec["theme"]>): RawEntry[] {
  const take = ([v, bar, count]: [number, number, number]) => {
    const at = wp.bars.find((b) => b.n === bar)?.on ?? 0;
    return line(wp.voices[v]).filter((n) => n.on >= at).slice(0, count);
  };
  return rawEntries(wp, take(t.subject), take(t.answer), false);
}

/** The finders' entries (D340): the first two voices' openings, else the first imitation. */
function finders(wp: WtcPiece): RawEntry[] {
  const sa = subjectAndAnswer(wp);
  const byOpening = sa.subject.length >= 4 ? rawEntries(wp, sa.subject, sa.answer, false) : [];
  if (sa.subject.length >= 6 && new Set(byOpening.map((e) => e.voice)).size === wp.voices.length) return byOpening;
  const im = imitation(wp);
  const byImitation = im ? rawEntries(wp, im.subject, im.answer, im.inverted || im.scale !== 1) : [];
  return byImitation.length >= 2 ? byImitation : byOpening;
}

/**
 * D707: THE ART OF FUGUE'S ENTRIES FROM ITS TABLE (data/touch/aof-entries.txt, read by expert.ts as the 48's): each
 * statement placed in the notes (placeExpert: a finder's entry where one is there, else found from the table's bar
 * and form), keyed and marked by buildEntries; then told against the cycle's own form where the table says the
 * piece's shape is the inversion ("upside": Contrapunctus 3, 4, 12 inversus; C8's third subject; C10's and C11's
 * second), and a canon's statements marked dux or comes. Every line of the table must place (else the build stops).
 */
export const AOF_TABLE: Map<string, ExpertFugue> = parseExpert(readFileSync(`${ROOT}data/touch/aof-entries.txt`, "utf8"), (id) =>
  id === "bwv1080-14" ? 4 : (SPECS.find((x) => x.id === id)?.voiceNames.length ?? 0),
);
/**
 * D730: THE INVENTIONS' AND SINFONIAS' ENTRIES FROM THEIR TABLE (data/touch/inv-entries.txt, the same grammar): an
 * Invention's subject (or motive, or canon's subject) and the countersubject it opens with in double counterpoint, a
 * Sinfonia's subject and its returning countersubject; placed as the Art of Fugue's (tableEntries).
 */
export const INV_TABLE: Map<string, ExpertFugue> = parseExpert(readFileSync(`${ROOT}data/touch/inv-entries.txt`, "utf8"), (id) => SPECS.find((x) => x.id === id)?.voiceNames.length ?? 0);
for (const [id, ex] of INV_TABLE) AOF_TABLE.set(id, ex);
/** D740: and the Four Duets' (data/touch/duet-entries.txt, the same grammar and ways). */
export const DUET_TABLE: Map<string, ExpertFugue> = parseExpert(readFileSync(`${ROOT}data/touch/duet-entries.txt`, "utf8"), (id) => SPECS.find((x) => x.id === id)?.voiceNames.length ?? 0);
for (const [id, ex] of DUET_TABLE) AOF_TABLE.set(id, ex);
/** D770: and the Chromatic Fugue's (data/touch/903-entries.txt, the same grammar and ways). */
export const FUGUE903_TABLE: Map<string, ExpertFugue> = parseExpert(readFileSync(`${ROOT}data/touch/903-entries.txt`, "utf8"), (id) => SPECS.find((x) => x.id === id)?.voiceNames.length ?? 0);
for (const [id, ex] of FUGUE903_TABLE) AOF_TABLE.set(id, ex);
/** D779: and the Albinoni Fugue's (data/touch/951-entries.txt). */
export const FUGUE951_TABLE: Map<string, ExpertFugue> = parseExpert(readFileSync(`${ROOT}data/touch/951-entries.txt`, "utf8"), (id) => SPECS.find((x) => x.id === id)?.voiceNames.length ?? 0);
for (const [id, ex] of FUGUE951_TABLE) AOF_TABLE.set(id, ex);
/** D2084: and the A minor Fugue's, BWV 904 (data/touch/904-entries.txt). */
export const FUGUE904_TABLE: Map<string, ExpertFugue> = parseExpert(readFileSync(`${ROOT}data/touch/904-entries.txt`, "utf8"), (id) => SPECS.find((x) => x.id === id)?.voiceNames.length ?? 0);
for (const [id, ex] of FUGUE904_TABLE) AOF_TABLE.set(id, ex);
/** D964: and the Musical Offering's canons (data/touch/mo-entries.txt: each canon's leader and follower). */
export const MO_TABLE: Map<string, ExpertFugue> = parseExpert(readFileSync(`${ROOT}data/touch/mo-entries.txt`, "utf8"), (id) => SPECS.find((x) => x.id === id)?.voiceNames.length ?? 0);
for (const [id, ex] of MO_TABLE) AOF_TABLE.set(id, ex);
/** D780: and BWV 906's and 998's (data/touch/906-998-entries.txt, the same grammar and ways). */
export const F906_998_TABLE: Map<string, ExpertFugue> = parseExpert(readFileSync(`${ROOT}data/touch/906-998-entries.txt`, "utf8"), (id) => SPECS.find((x) => x.id === id)?.voiceNames.length ?? 0);
for (const [id, ex] of F906_998_TABLE) AOF_TABLE.set(id, ex);
/** D1117: and BWV 582's (data/touch/582-entries.txt: the ground's statements, the fugue's subject and first countersubject). */
export const BWV582_TABLE: Map<string, ExpertFugue> = parseExpert(readFileSync(`${ROOT}data/touch/582-entries.txt`, "utf8"), (id) => SPECS.find((x) => x.id === id)?.voiceNames.length ?? 0);
for (const [id, ex] of BWV582_TABLE) AOF_TABLE.set(id, ex);
/** D1129: and the St Anne fugue's (data/touch/552-entries.txt: its three subjects, subject 1's returns in sections II and III). */
export const BWV552_TABLE: Map<string, ExpertFugue> = parseExpert(readFileSync(`${ROOT}data/touch/552-entries.txt`, "utf8"), (id) => SPECS.find((x) => x.id === id)?.voiceNames.length ?? 0);
for (const [id, ex] of BWV552_TABLE) AOF_TABLE.set(id, ex);
/** D1835: and the English Suite preludes 2, 4, 5 (data/touch/suites-entries.txt: the subject and its returns, read off the notes). */
export const SUITES_TABLE: Map<string, ExpertFugue> = parseExpert(readFileSync(`${ROOT}data/touch/suites-entries.txt`, "utf8"), (id) => SPECS.find((x) => x.id === id)?.voiceNames.length ?? 0);
for (const [id, ex] of SUITES_TABLE) AOF_TABLE.set(id, ex);
export function tableEntries(
  id: string,
  piece: { tpq: number; meter: string; bars: { n: number; on: number }[]; length: number; voices: Note[][]; key: string },
  ex: ExpertFugue,
  pool: RawEntry[],
  speller: (pc: number, minor: boolean) => string,
) {
  const barTicks = ((Number(piece.meter.split("/")[0]) * 4) / Number(piece.meter.split("/")[1])) * TPQ;
  const res = placeExpert({ tpq: TPQ, barTicks, length: piece.length, bars: piece.bars, voices: piece.voices }, ex, pool);
  if (res.unplaced.length) throw new Error(`${id}: table entries not found in the notes: ${res.unplaced.map((u) => u.line).join(" | ")}`);
  const seen = new Set<string>();
  for (const x of res.placed) {
    const k = `${x.raw.voice}:${x.raw.on}`;
    if (seen.has(k)) throw new Error(`${id}: two table lines on one statement: ${x.expert.line}`);
    seen.add(k);
  }
  const built = buildEntries(piece, res.placed.map((x) => x.raw), speller);
  const canon = new Map(res.placed.filter((x) => x.expert.canon).map((x) => [`${x.raw.voice}:${x.raw.on}`, x.expert.canon!]));
  return built.map((e) => {
    const out: typeof e & { canon?: "dux" | "comes" } = { ...e };
    if (ex.upside.includes(e.theme ?? 1)) {
      if (out.inverted) delete out.inverted;
      else out.inverted = true;
    }
    const c = canon.get(`${e.voice}:${e.on}`);
    if (c) out.canon = c;
    return out;
  });
}

/** The entries of a subject (and of its answer, where it is not inverted or rescaled), by the head and transformed. */
function rawEntries(wp: WtcPiece, subject: Line[], answer: Line[], answerInverted: boolean): RawEntry[] {
  const midi = (p: string) => parsePitch(p).midi;
  const span = subject[subject.length - 1].on + subject[subject.length - 1].dur - subject[0].on;
  const level = midi(answer[0].pitch) - midi(subject[0].pitch);
  const raw: RawEntry[] = [];
  const models: [Line[], number][] = answerInverted ? [[subject, 0]] : [
    [subject, 0],
    [answer, level],
  ];
  for (const [model, lv] of models) {
    for (const e of findEntriesByHead(wp, [...model]).entries) {
      if (raw.some((x) => x.voice === e.voice && Math.abs(x.on - e.on) < span)) continue;
      raw.push({ voice: e.voice, on: e.on, len: span, shift: midi(e.pitch) - midi(model[0].pitch) + lv, inverted: e.form === "inversion", scale: 1, theme: 1 });
    }
  }
  for (const e of findTransformed(wp, [...subject])) {
    if (raw.some((x) => x.voice === e.voice && Math.abs(x.on - e.on) < span * e.scale)) continue;
    raw.push({ voice: e.voice, on: e.on, len: Math.round(span * e.scale), shift: midi(e.pitch) - midi(subject[0].pitch), inverted: e.form === "inversion", scale: e.scale, theme: 1 });
  }
  return raw;
}

/**
 * The first imitation in a piece: a voice's opening that another voice takes up, at the same rhythm
 * (or twice as fast or slow) and the same steps by letter (or mirrored), the first four steps free of
 * one change (a tonal answer); the earliest such entry of six notes or more, then the longest. The
 * subject: the opening as far as the imitation follows it (at most 24 notes); the answer: the imitation.
 */
export function imitation(wp: WtcPiece): { subject: Line[]; answer: Line[]; inverted: boolean; scale: number } | null {
  const lines = wp.voices.map((v) => line(v)).filter((l) => l.length);
  const dia = (p: string) => parsePitch(p).diatonic;
  const barQ = ((Number(wp.meter.split("/")[0]) * 4) / Number(wp.meter.split("/")[1])) * TPQ;
  let best: { on: number; k: number; subject: Line[]; answer: Line[]; inverted: boolean; scale: number } | null = null;
  for (const a of lines)
    for (const b of lines) {
      if (a === b) continue;
      for (let j = 0; j < b.length && b[j].on <= a[0].on + 12 * barQ; j++) {
        if (b[j].on <= a[0].on) continue;
        for (const scale of [1, 0.5, 2])
          for (const inv of [false, true]) {
            let k = 0;
            let misses = 0;
            for (let i = 0; i + 1 < a.length && j + i + 1 < b.length && k < 23; i++) {
              const rhythm = (a[i + 1].on - a[i].on) * scale === b[j + i + 1].on - b[j + i].on;
              const step = (dia(a[i + 1].pitch) - dia(a[i].pitch)) * (inv ? -1 : 1) === dia(b[j + i + 1].pitch) - dia(b[j + i].pitch);
              // The head's first note may be held longer or shorter in the answer (one change in all).
              if ((rhythm || i === 0) && (step || i < 4) && (rhythm && step ? true : misses++ < 1)) k = i + 1;
              else break;
            }
            if (k + 1 < 6) continue;
            if (!best || b[j].on < best.on || (b[j].on === best.on && k > best.k))
              best = { on: b[j].on, k, subject: a.slice(0, k + 1), answer: b.slice(j, j + k + 1), inverted: inv, scale };
          }
      }
    }
  return best;
}

/** D751: a Spec's corrections applied to the notes as read (in order; a tie merges the note into the one before). */
export function applyFixes(r: Pick<Read, "voices" | "bars" | "length" | "spell">, fixes: NonNullable<Spec["fixes"]>) {
  for (const x of fixes) {
    const from = r.bars.find((b) => b.n === x.bar)?.on;
    if (from === undefined) throw new Error(`fix: no bar ${x.bar}`);
    const to = r.bars.find((b) => b.n === x.bar + 1)?.on ?? r.length;
    const v = r.voices[x.voice];
    // D753: a note found by its place in the bar ("11/16" of a whole note in) and its pitch as read, checked.
    if ("at" in x) {
      const place = (f: string) => {
        const [a, b] = f.split("/").map(Number);
        return from + Math.round((b ? a / b : a) * 4 * TPQ);
      };
      const on = place(x.at);
      // D754: the notes a layer gives one voice that the print gives another (from `at` to before `until`), moved.
      // D756: notes the edition adds (a trill written out where the print has the plain note), removed.
      if ("until" in x && x.remove) {
        const only = x.pitch ? parsePitch(x.pitch).midi : null;
        const gone = v.filter((n) => n[0] >= on && n[0] < place(x.until) && (only === null || n[2] === only));
        if (!gone.length) throw new Error(`fix: bar ${x.bar} ${x.at}-${x.until}: voice ${x.voice} has nothing to remove`);
        for (const n of gone) v.splice(v.indexOf(n), 1);
        continue;
      }
      if ("until" in x) {
        if (x.toVoice === undefined) throw new Error(`fix: bar ${x.bar} ${x.at}-${x.until}: neither removed nor moved`);
        const end = place(x.until);
        const only = x.pitch ? parsePitch(x.pitch).midi : null;
        const moved = v.filter((n) => n[0] >= on && n[0] < end && (only === null || n[2] === only));
        if (!moved.length) throw new Error(`fix: bar ${x.bar} ${x.at}-${x.until}: voice ${x.voice} has nothing to move`);
        for (const n of moved) v.splice(v.indexOf(n), 1);
        const w = r.voices[x.toVoice!];
        if (!x.chord && w.some((n) => moved.some((m) => n[0] < m[0] + m[1] && m[0] < n[0] + n[1]))) throw new Error(`fix: bar ${x.bar}: voice ${x.toVoice} not silent where the moved notes sound`);
        w.push(...moved);
        w.sort((m, n) => m[0] - n[0] || n[2] - m[2]);
        continue;
      }
      // D754: a note the edition left out, added (its length in whole notes), where the voice is silent.
      if ("add" in x) {
        const p = parsePitch(x.add);
        const end = on + place(x.dur) - from;
        // D1101: `chord`: an inner note added to a chord the voice's layers already sound (the voice is not silent there).
        if (!x.chord && v.some((n) => n[0] < end && n[0] + n[1] > on)) throw new Error(`fix: bar ${x.bar} ${x.at}: voice ${x.voice} not silent for ${x.add}`);
        v.push([on, end - on, p.midi, p.diatonic]);
        v.sort((m, n) => m[0] - n[0] || n[2] - m[2]);
        r.spell[p.midi] ??= x.add;
        continue;
      }
      const was = parsePitch(x.from).midi;
      // D756: held on where the print strikes it again: the note split there.
      if ("strike" in x && x.strike) {
        const held = v.find((n) => n[0] < on && n[0] + n[1] > on && n[2] === was);
        if (!held) throw new Error(`fix: no ${x.from} held through ${x.at} of bar ${x.bar}, voice ${x.voice}`);
        v.splice(v.indexOf(held) + 1, 0, [on, held[0] + held[1] - on, held[2], held[3]]);
        held[1] = on - held[0];
        v.sort((m, n) => m[0] - n[0] || n[2] - m[2]);
        continue;
      }
      const m = v.find((n) => n[0] === on && n[2] === was);
      if (!m) throw new Error(`fix: no ${x.from} at ${x.at} of bar ${x.bar}, voice ${x.voice}`);
      // D754: struck again where the print ties it: held on from the note before (the same pitch, ending there).
      if (x.tie) {
        const before = v.find((n) => n[0] + n[1] === on && n[2] === was);
        if (!before) throw new Error(`fix: no ${x.from} held into ${x.at} of bar ${x.bar}, voice ${x.voice}`);
        before[1] += m[1];
        v.splice(v.indexOf(m), 1);
        continue;
      }
      // D756: a length the edition has wrong (in whole notes).
      if ("length" in x && x.length) {
        m[1] = place(x.length) - from;
        if (!x.to) continue;
      }
      // D754: struck later than the edition has it (a rest before it), its end kept.
      if (x.start) {
        const end = m[0] + m[1];
        // D2175: a print sign goes with its note.
        for (const o of (r as { orn?: { on: number; midi: number }[] }).orn ?? []) if (o.on === on && o.midi === m[2]) o.on = place(x.start);
        m[0] = place(x.start);
        m[1] = end - m[0];
        if (m[1] <= 0) throw new Error(`fix: bar ${x.bar} ${x.at}: ${x.from} moved past its end`);
        continue;
      }
      if (!x.to) throw new Error(`fix: bar ${x.bar} ${x.at}: neither a pitch nor a tie`);
      const p = parsePitch(x.to);
      m[2] = p.midi;
      m[3] = p.diatonic;
      r.spell[p.midi] ??= x.to;
      continue;
    }
    const n = v.filter((m) => m[0] >= from && m[0] < to)[x.nth - 1];
    if (!n) throw new Error(`fix: no note ${x.nth} in bar ${x.bar}, voice ${x.voice}`);
    if (x.tie) {
      const i = v.indexOf(n);
      v[i - 1][1] += n[1];
      v.splice(i, 1);
    } else if (x.to) {
      const p = parsePitch(x.to);
      // D2071: a print sign sits on the note the print gives: where the pitch is corrected, the sign (read on the file's note) goes with it.
      for (const o of (r as { orn?: { on: number; midi: number }[] }).orn ?? []) if (o.on === n[0] && o.midi === n[2]) o.midi = p.midi;
      n[2] = p.midi;
      n[3] = p.diatonic;
      r.spell[p.midi] ??= x.to;
    }
  }
}

/**
 * D908: the second canonic line and the bass, each whole again. The left hand's upper layer carries the second line
 * where the bass layer sounds under it and the bass where the right hand's second layer (the canon then in the right
 * hand) sounds over it; a note of it with neither (or both) goes with its neighbours in that layer (the one before
 * if it joins it, else the next), and one standing alone to the part whose nearest note is nearest in pitch. No pitch
 * or onset is changed; a held note meeting the next at a change of hand ends there: `[top, second line, bass]`.
 */
export function joinCanon(voices: Note[][], canon?: { delay: number; steps: number; contrary?: true; strict?: true }): { voices: Note[][]; toLine: number; toBass: number } {
  const [top, rh2, lhUp, bass] = voices;
  const sounds = (v: Note[], n: Note) => v.some((o) => o[0] < n[0] + n[1] && n[0] < o[0] + o[1]);
  // `canon`: the second line the top line's at `steps` diatonic steps (contrary: the two summing to `steps`), `delay`
  // ticks before or after it: the left hand's note the canon pairs with the top line is the line's; any other the
  // bass's (`strict`: Vars. 6 and 24), else as the layers part (Var. 12).
  const at = (t: Note) => (canon!.contrary ? canon!.steps - t[3] : t[3] + canon!.steps);
  const partner = canon ? new Set(top.flatMap((t) => [`${t[0] + canon.delay}:${at(t)}`, `${t[0] - canon.delay}:${at(t)}`])) : null;
  const vote = lhUp.map((n) => {
    // (Not while the line sounds in the right hand: a bass note can meet the canon's step by chance.)
    if (partner?.has(`${n[0]}:${n[3]}`) && !sounds(rh2, n)) return "line";
    if (canon?.strict) return "bass";
    const a = sounds(rh2, n), b = sounds(bass, n);
    return a === b ? null : b ? "line" : "bass";
  });
  // The undecided: with the neighbour it joins in the layer (before, then after), else by pitch.
  for (let pass = 0; pass < 2; pass++)
    for (let i = 0; i < lhUp.length; i++) {
      if (vote[i]) continue;
      const before = i > 0 && lhUp[i - 1][0] + lhUp[i - 1][1] >= lhUp[i][0] ? vote[i - 1] : null;
      const after = i + 1 < lhUp.length && lhUp[i][0] + lhUp[i][1] >= lhUp[i + 1][0] ? vote[i + 1] : null;
      vote[i] = before ?? after ?? (pass ? null : vote[i]);
    }
  const nearest = (v: Note[], n: Note) => {
    const o = [...v].sort((x, y) => Math.abs(x[0] - n[0]) - Math.abs(y[0] - n[0]))[0];
    return o ? Math.abs(o[2] - n[2]) : 99;
  };
  const line = [...rh2], low = [...bass];
  lhUp.forEach((n, i) => {
    const v = vote[i] ?? (nearest(rh2, n) <= nearest(bass, n) ? "line" : "bass");
    (v === "line" ? line : low).push(n);
  });
  const sort = (v: Note[]) => v.sort((x, y) => x[0] - y[0] || y[2] - x[2]);
  sort(line);
  // A line is one note at a time: of the left hand's notes struck with another of the line's, the lower is the bass's.
  for (let i = line.length - 1; i > 0; i--)
    if (line[i][0] === line[i - 1][0] && !rh2.includes(line[i])) low.push(...line.splice(i, 1));
  // The reading at the junctions: where the line passes from one hand to the other, a note held into the next one
  // (the hands' layers overlapping there) ends where it begins; its pitch and onset untouched.
  const fromRh = new Set(rh2);
  for (let i = 0; i + 1 < line.length; i++) {
    const [n, m] = [line[i], line[i + 1]];
    if (fromRh.has(n) !== fromRh.has(m) && n[0] < m[0] && n[0] + n[1] > m[0]) line[i] = [n[0], m[0] - n[0], n[2], n[3]];
  }
  return { voices: [top, line, sort(low)], toLine: line.length - rh2.length, toBass: low.length - bass.length };
}

/**
 * D1122: a dal-segno return written out (Spec.ret): every voice's notes struck from quarter `from` through quarter `through` (inclusive),
 * each moved on by `shift` quarters, appended (with their signs and appoggiaturas, and a divisi note's place); the bars they fall in
 * numbered on from the last bar. Returns the notes added and the notes held on over the sign.
 */
export function applyReturn(r: Read, ret: NonNullable<Spec["ret"]>): { added: number; held: number } {
  const [a, z, d] = [ret.from * TPQ, ret.through * TPQ, ret.shift * TPQ];
  if (!Number.isInteger(a) || !Number.isInteger(z) || !Number.isInteger(d)) throw new Error("ret: not on the tick grid");
  let added = 0;
  let held = 0;
  r.voices = r.voices.map((v) => {
    const copies = v
      .filter((n) => n[0] >= a && n[0] <= z)
      .map((n) => {
        const x: Note = [n[0] + d, n[1], n[2], n[3]];
        if (ASIDE.has(n)) ASIDE.add(x);
        return x;
      });
    added += copies.length;
    // A note held across the sign (struck before `from`, still sounding there) is held on into the return from the note that ends
    // where the return begins, when that note is the same pitch (649's pedal B♭, tied over the sign in bar 3): no note added.
    for (const n of v.filter((n) => n[0] < a && n[0] + n[1] > a)) {
      const end = v.find((m) => m[0] + m[1] === a + d && m[2] === n[2]);
      if (!end) throw new Error(`ret: ${n[2]} held across the sign at ${a} with nothing to hold on from`);
      end[1] += n[0] + n[1] - a;
      held++;
    }
    return sortVoice([...v, ...copies]);
  });
  if (r.orn) r.orn = [...r.orn, ...r.orn.filter((o) => o.on >= a && o.on <= z).map((o) => ({ ...o, on: o.on + d, graces: [...o.graces] }))];
  const last = r.bars.at(-1)!.n;
  const again = r.bars.filter((b) => b.on >= a && b.on <= z).map((b, i) => ({ n: last + 1 + i, on: b.on + d }));
  if (again[0]?.on !== Math.max(r.length, r.bars.at(-1)!.on)) throw new Error(`ret: the return at ${again[0]?.on} does not follow the end ${r.length}`);
  r.bars = [...r.bars, ...again];
  r.length = Math.max(...r.voices.flat().map((n) => n[0] + n[1]));
  return { added, held };
}

/**
 * D1142: Spec.rhythmFromMidi: the voice's notes retimed to the MIDI track's, one to one in order (no note added or removed; the counts and
 * every pitch must agree, else the import stops), its signs moved with their notes. Returns the notes whose onset moved.
 */
export function rhythmFromMidi(s: Spec, r: Read, at: NonNullable<Spec["rhythmFromMidi"]>): number {
  const dir = s.lyDir ? `${SRC}${s.dir}/${s.lyDir}/` : `${SRC}${s.dir}/mutopia/${s.mutopia}/`;
  const m = readMidi(readFileSync(`${dir}${s.mid}`));
  const k = TPQ / m.division;
  const track = m.tracks.filter((t) => t.notes.length)[at.track].notes;
  const v = r.voices[at.voice];
  if (track.length !== v.length) throw new Error(`${s.id}: rhythmFromMidi: ${v.length} notes, the MIDI track ${track.length}`);
  let moved = 0;
  v.forEach((n, i) => {
    const [on, dur, midi] = track[i];
    if (midi !== n[2]) throw new Error(`${s.id}: rhythmFromMidi: note ${i} is ${n[2]}, the MIDI's ${midi}`);
    const [newOn, newDur] = [Math.round(on * k), Math.round(dur * k)];
    for (const o of r.orn ?? []) if (o.on === n[0] && o.midi === n[2] && (o.voice === undefined || o.voice === at.voice)) o.on = newOn;
    if (newOn !== n[0]) moved++;
    n[0] = newOn;
    n[1] = newDur;
  });
  sortVoice(v);
  return moved;
}

/**
 * Voice split, round 2 (D2011): a piece whose edition does not follow its lines (a staff holding two lines, a part with block
 * chords) is re-split after the build, note by note: tools/touch/voice-resplit.json names each such piece's lines and the lines a player takes, and
 * tools/touch/voice-resplit/<id>.json gives each note's line (its codes, the notes of all the built voices in RESPLIT_ORDER; 10 + v a chord tone sounding
 * as line v's band-only note, D1144). Written and checked by tools/touch/voice-resplit.ts: no note added or left out.
 */
const RESPLIT: Record<string, { names: string[]; playable?: number[]; defaultVoice?: number }> = existsSync(new URL("./voice-resplit.json", import.meta.url)) ? JSON.parse(readFileSync(new URL("./voice-resplit.json", import.meta.url), "utf8")) : {};
export const RESPLIT_PROBE = { off: false };
export const RESPLIT_ORDER = (p: { n: Note; vi: number }, q: { n: Note; vi: number }) => p.n[0] - q.n[0] || q.n[2] - p.n[2] || q.n[1] - p.n[1] || p.vi - q.vi;
function resplit(s: Spec, r: Read): void {
  const cfg = RESPLIT[s.id];
  const all = r.voices.flatMap((v, vi) => v.map((n) => ({ n, vi }))).sort(RESPLIT_ORDER);
  const { codes } = JSON.parse(readFileSync(new URL(`./voice-resplit/${s.id}.json`, import.meta.url), "utf8")) as { codes: number[] };
  if (codes.length !== all.length) throw new Error(`${s.id}: the re-split has ${codes.length} notes, the build ${all.length}`);
  const out = cfg.names.map(() => [] as Note[]);
  all.forEach(({ n }, i) => {
    const c = codes[i];
    const banded = c >= BAND_CODE;
    if (banded) BAND_ONLY.add(n);
    out[banded ? c - BAND_CODE : c].push(n);
  });
  r.voices = out.map(sortVoice);
}

/**
 * D2097: where a section that ends with the piece turns back: a whole number of bars after its start, so the beat goes on. The print's last bar is short by the
 * upbeat it takes back; the files hold it full (the turn is then before the piece's end), or leave its last rest out (the turn is after it). No note begins after it.
 */
export function lastRepeatEnd(from: number, length: number, barTicks: number, voices: Note[][]): number {
  const over = (length - from) % barTicks;
  if (over < TPQ / 16 || barTicks - over < TPQ / 16) return length;
  const cut = length - over;
  return voices.every((v) => v.every((n) => n[0] < cut)) ? cut : barTicks - over <= TPQ ? cut + barTicks : length;
}

export function build(s0: Spec) {
  const built = buildOnce(s0);
  for (const e of s0.firstEndings ?? []) {
    const rp = built.f.repeats![e.repeat];
    (rp as { first?: FirstEnding }).first = firstEnding(built.f, buildOnce({ ...s0, firstEndings: undefined, xmlSplice: { use: e.use, of: e.of, upbeat: s0.repeats![e.repeat].upbeat ?? 0 } }).f, rp);
  }
  return built;
}
function buildOnce(s0: Spec) {
  const rs = RESPLIT[s0.id];
  const s: Spec = rs && !RESPLIT_PROBE.off ? { ...s0, voiceNames: rs.names, playable: rs.playable, defaultVoice: rs.defaultVoice } : s0;
  const r = s0.xml ? readXmlPiece(s0) : readPiece(s0);
  if (s.fixes) applyFixes(r, s.fixes);
  if (s.endAtLastNote) r.length = Math.max(...r.voices.flat().map((n) => n[0] + n[1]));
  if (s.canonJoin) {
    const barTicks = ((Number(r.meter.split("/")[0]) * 4) / Number(r.meter.split("/")[1])) * TPQ;
    r.voices = joinCanon(r.voices, s.canonJoin === true ? undefined : { ...s.canonJoin, delay: s.canonJoin.bars * barTicks }).voices;
  }
  if (s.ornFixes) applyOrnFixes(r, s.ornFixes);
  if (s.addUpbeat) addUpbeat(r, s.addUpbeat);
  if (s.rhythmFromMidi) rhythmFromMidi(s, r, s.rhythmFromMidi);
  if (s.ret) applyReturn(r, s.ret);
  if (rs && !RESPLIT_PROBE.off) resplit(s, r);
  if (s.pairBars) {
    r.bars = r.bars.filter((_, i) => i % 2 === 0).map((b, i) => ({ n: i + 1, on: b.on }));
    const [a, b] = r.meter.split("/").map(Number);
    r.meter = `${a * 2}/${b}`;
  }
  // D1129: the metre changes (Spec.meters), each at its bar's tick; the first is the piece's meter.
  const meters = s.meters?.map((m) => {
    const on = r.bars.find((b) => b.n === m.bar)?.on;
    if (on === undefined) throw new Error(`${s.id}: no bar ${m.bar} for a metre change`);
    return { on, meter: m.meter };
  });
  if (meters) r.meter = meters[0].meter;
  const barTicks = ((Number(r.meter.split("/")[0]) * 4) / Number(r.meter.split("/")[1])) * TPQ;
  const piece = { tpq: TPQ, meter: r.meter, bars: r.bars, length: r.length, voices: r.voices, key: s.key };
  const speller = keySpeller(r.spelled);
  const entries = s.entries || AOF_TABLE.has(s.id) ? entriesOf(s, r, piece, speller) : [];
  const cadences = readCadences(s.id, r.bars, findCadences(piece, speller));
  const f = {
    id: s.id,
    kind: "fugue" as const,
    book: 3,
    number: s.number,
    title: s.title,
    key: s.key,
    bwv: s.bwv,
    meter: r.meter,
    tpq: TPQ,
    length: r.length,
    barTicks,
    bars: r.bars,
    voiceNames: s.voiceNames,
    voices: r.voices,
    entries,
    // D1835: the three English Suite preludes keep their keys from the cadences, as committed (their entries are the subject's returns only)
    keys: (entries.length && !SUITES_TABLE.has(s.id) ? entries : cadences).map((e) => ({ on: e.on, key: e.key })).sort((a, b) => a.on - b.on),
    spell: r.spell,
    sections: [{ name: "Whole", fromBar: r.bars[0]?.n ?? 1, toBar: r.bars.at(-1)?.n ?? 1, from: 0, to: r.length }],
    cadences,
    countersubject: [],
    collection: s.collection,
    short: s.short,
    credit: s.credit,
    source: s.page ?? `https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=${s.mutopia}`,
    ...(s.defaultVoice !== undefined ? { defaultVoice: s.defaultVoice } : {}),
    ...(s.playable ? { playable: s.playable } : {}),
    ...(meters ? { meters } : {}),
    ...(r.lyrics ? { lyrics: r.lyrics } : {}),
    // D1096: a big chorus's lines by family (ten or more only: every other piece's data is as it was).
    ...(s.voiceNames.length >= BIG_CHORUS ? { families: familiesOf(s.voiceNames) } : {}),
    // D1085: the sections the player may repeat once, in ticks (the print's bars in `fromBar`, `toBar`).
    ...(s.repeats
      ? {
          repeats: s.repeats.map((rp) => {
            const at = (n: number) => r.bars.find((b) => b.n === n)?.on;
            // Dnew-data-fixes-dec7-1: the section ends where the next bar that exists begins (a first ending left out, as 527/II bar 8, leaves a gap in the numbers).
            const nextBarOn = (n: number) => r.bars.find((b) => b.n > n)?.on;
            const from = at(rp.fromBar);
            if (from === undefined) throw new Error(`${s.id}: no bar ${rp.fromBar} for a repeat`);
            const start = from - (rp.fromUpbeat ? (rp.upbeat ?? 0) : 0);
            const next = nextBarOn(rp.toBar);
            return { fromBar: rp.fromBar, toBar: rp.toBar, from: start, to: next !== undefined ? next - (rp.upbeat ?? 0) : lastRepeatEnd(start, r.length, barTicks, r.voices) };
          }),
        }
      : {}),
  };
  homeward(f);
  // A piece where nothing is read (the Canon per Augmentationem: no cadence found) is in its home key throughout.
  if (!f.keys.length) f.keys = [{ on: 0, key: s.key }];
  // D363: each voice the player may take made one line, after the readings above (as extract.ts does
  // for the 48): Mutopia's extra voices on a staff at the cadences (Contrapunctus 5, 6) and in
  // Contrapunctus 7's last bars go to a band-only voice sounding as the staff's (tools/touch/divisi.ts).
  const band: { of: number; notes: Note[]; as?: { seat: number; gain: number }; orn?: [on: number, midi: number, signs: string][] }[] = [];
  // D1144: a voice map's chord tones (BAND_ONLY) leave their line first, band-only notes sounding as it.
  f.voices = f.voices.map((v, vi) => {
    const out = v.filter((n) => BAND_ONLY.has(n));
    if (!out.length) return v;
    band.push({ of: vi, notes: sortVoice(out) });
    return v.filter((n) => !BAND_ONLY.has(n));
  });
  f.voices = f.voices.map((v, vi) => {
    if (s.playable && !s.playable.includes(vi)) return v;
    const subject = new Set(entries.filter((e) => e.voice === vi).flatMap((e) => e.notes.filter((n) => n[3] === 0).map((n) => `${n[0]}:${n[2]}`)));
    const split = splitDivisi(v.map((n) => ({ n, sub: ASIDE.has(n) ? 1 : 0 })), vi === f.voices.length - 1, subject, s.cutSilence && s.cutSilence[0] * TPQ);
    if (!split.band.length && !split.unisons) return v;
    if (f.lyrics?.[vi]?.length) throw new Error(`${s.id}: a sung voice split (its words would lose their notes)`);
    if (split.band.length) band.push({ of: vi, notes: sortVoice(split.band) });
    return sortVoice(split.main);
  });
  // An entry's notes are its voice's: those now the band's leave it (as extract.ts).
  for (const e of band.length ? entries : []) {
    const line = new Set(f.voices[e.voice].map((n) => `${n[0]}:${n[1]}:${n[2]}`));
    e.notes = e.notes.filter((n) => line.has(`${n[0]}:${n[1]}:${n[2]}`));
  }
  // D757: the ornaments kept, each on the voice now holding its note (one the band took is the band's: not kept).
  const ornaments: [number, number, string, null, string[]?][] = [];
  for (const o of r.orn ?? []) {
    const has = (v: Note[]) => v.some((n) => n[0] === o.on && n[2] === o.midi);
    // D1121: a sign read with its voice (Spec.ornByVoice) stays on that voice where it still holds the note.
    const vi = o.voice !== undefined && has(f.voices[o.voice]) ? o.voice : f.voices.findIndex(has);
    // D1102: where the piece asks (`bandOrnaments`), a sign on a note the band took stays on it, played by the band (BandVoice.orn).
    if (vi < 0 && s.bandOrnaments && o.signs) {
      const b = band.find((x) => !x.as && x.notes.some((n) => n[0] === o.on && n[2] === o.midi));
      if (b) (b.orn ??= []).push([o.on, o.midi, o.signs]);
    }
    if (vi < 0) continue;
    ornaments.push(o.graces.length ? [vi, o.on, o.signs, null, o.graces] : [vi, o.on, o.signs, null]);
  }
  ornaments.sort((p, q) => p[1] - q[1] || p[0] - q[0]);
  // D1088: the doubling instruments, band-only voices of the voices they double, on an instrument of their own, `doublingDb` under the voices.
  const gain = Math.round(10 ** (-(s.doublingDb ?? 6) / 20) * 1000) / 1000;
  for (const [di, d] of (s.doublings ?? []).entries()) band.push({ of: d.of, notes: r.doubled![di], as: { seat: f.voices.length + di, gain } });
  // D1173: the pedal's 16′ reed on its own seat (Spec.reed16). D2022: within the stop's compass (its lowest pipe C, 16′:
  // midi 24); a pedal note under the pedalboard's C (572's low B) is left to the plenum, never moved an octave.
  if (s.reed16 !== undefined) band.push({ of: s.reed16, notes: r.voices[s.reed16].filter((n) => n[2] - 12 >= 24).map((n) => [n[0], n[1], n[2] - 12, n[3] - 7] as Note), as: { seat: f.voices.length + (s.doublings?.length ?? 0), gain: 1 } });
  const g = ornaments.length ? { ...f, ornaments } : f;
  return { f: band.length ? { ...g, bandVoices: band } : g, agree: r.agree, unplayed: r.unplayed ?? [], ornLost: (r.orn?.length ?? 0) - ornaments.length };
}

type Built = ReturnType<typeof buildOnce>["f"] & { ornaments?: NonNullable<FirstEnding["ornaments"]>; bandVoices?: NonNullable<FirstEnding["bandVoices"]> };
/** D2099: what a section's first ending writes, from the first note that differs from the second ending to the section's end. The two builds must be the same everywhere else. */
function firstEnding(second: Built, one: Built, rp: { from: number; to: number }): FirstEnding {
  // D2162: a band line that only the second ending's bar fills (831's Sarabande) stands empty in the first. A line may have several band lines: taken in order.
  const nth = (bands: NonNullable<Built["bandVoices"]>, i: number) => `${bands[i].of}/${bands.slice(0, i).filter((b) => b.of === bands[i].of).length}`;
  const own = new Map((one.bandVoices ?? []).map((b, i, a) => [nth(a, i), b]));
  const first: Built = second.bandVoices && second.bandVoices.length > own.size && [...own.keys()].every((k) => second.bandVoices!.some((_, i, a) => nth(a, i) === k))
    ? { ...one, bandVoices: second.bandVoices.map((d, i, a) => own.get(nth(a, i)) ?? { ...d, notes: [], ...(d.orn ? { orn: [] } : {}) }) } : one;
  const lines = (f: Built) => [...f.voices, ...(f.bandVoices ?? []).map((b) => b.notes)];
  const [p, q] = [lines(first), lines(second)];
  if (p.length !== q.length || (first.bandVoices ?? []).some((b, i) => b.of !== second.bandVoices![i].of)) throw new Error(`${second.id}: the first ending has other voices`);
  const key = (n: Note) => n.slice(0, 3).join(":");
  const odd = p.flatMap((v, i) => [...v.filter((n) => !q[i].some((m) => key(m) === key(n))), ...q[i].filter((n) => !v.some((m) => key(m) === key(n)))]).map((n) => n[0]);
  if (!odd.length) throw new Error(`${second.id}: a first ending the same as the second`);
  const from = Math.min(...odd);
  if (from < rp.to - 2 * second.barTicks || Math.max(...odd) >= rp.to) throw new Error(`${second.id}: the first ending differs outside its bars`);
  const inside = (n: { 0: number }) => n[0] >= from && n[0] < rp.to;
  const signs = (f: Built) => (f.ornaments ?? []).filter((o) => o[1] >= from && o[1] < rp.to);
  return {
    from,
    voices: first.voices.map((v) => v.filter(inside)),
    ...(first.bandVoices ? { bandVoices: first.bandVoices.map((b) => ({ ...b, notes: b.notes.filter(inside), ...(b.orn ? { orn: b.orn.filter((o) => o[0] >= from && o[0] < rp.to) } : {}) })) } : {}),
    ...(signs(first).length ? { ornaments: signs(first) } : {}),
  };
}

/**
 * D2100: two dances the print plays as one piece, the first again after the second (its "da capo"; D1148): built apart from their own specs, then joined under the first's
 * id. `lines`: the joined piece's lines, each named by the line of either dance it holds (null: silent in that dance). The return is played straight through, as printed.
 */
const DA_CAPO: Readonly<Record<string, { second: string; title: string; short: string; lines: { name: string; of: [number | null, number | null] }[]; playable: number[]; sections: [string, string, string]; /** The bar where the second dance enters is this much too long: its upbeat is longer than the last bar leaves free. */ over?: number }>> = {
  "bwv806-8": {
    second: "bwv806-9",
    title: "English Suite No. 1 in A major, Bourrées I and II",
    short: "BOURRÉES I, II",
    lines: [{ name: "Right hand", of: [0, 0] }, { name: "Left hand", of: [1, 1] }],
    playable: [0, 1],
    sections: ["BOURRÉE I", "BOURRÉE II", "BOURRÉE I AGAIN"],
  },
  "bwv807-5": {
    second: "bwv807-6",
    title: "English Suite No. 2 in A minor, Bourrées I and II",
    short: "BOURRÉES I, II",
    lines: [{ name: "Right hand", of: [0, 0] }, { name: "Middle voice", of: [null, 1] }, { name: "Left hand", of: [1, 2] }],
    playable: [0, 2],
    sections: ["BOURRÉE I", "BOURRÉE II", "BOURRÉE I AGAIN"],
  },
  "bwv808-5": {
    second: "bwv808-6",
    title: "English Suite No. 3 in G minor, Gavottes I and II",
    short: "GAVOTTES I, II",
    lines: [{ name: "Right hand", of: [0, 0] }, { name: "Left hand", of: [1, 1] }, { name: "Drone", of: [null, 2] }],
    playable: [0, 1],
    sections: ["GAVOTTE I", "GAVOTTE II", "GAVOTTE I AGAIN"],
  },
  "bwv809-5": {
    second: "bwv809-6",
    title: "English Suite No. 4 in F major, Menuets I and II",
    short: "MENUETS I, II",
    lines: [{ name: "Right hand", of: [0, 0] }, { name: "Middle voice", of: [null, 1] }, { name: "Left hand", of: [1, 2] }],
    playable: [0, 2],
    sections: ["MENUET I", "MENUET II", "MENUET I AGAIN"],
  },
  "bwv810-5": {
    second: "bwv810-6",
    title: "English Suite No. 5 in E minor, Passepieds I and II",
    short: "PASSEPIEDS I, II",
    lines: [{ name: "Right hand", of: [0, 0] }, { name: "Middle voice", of: [null, 1] }, { name: "Left hand", of: [1, 2] }],
    playable: [0, 2],
    sections: ["PASSEPIED I", "PASSEPIED II", "PASSEPIED I AGAIN"],
  },
  "bwv811-6": {
    second: "bwv811-7",
    title: "English Suite No. 6 in D minor, Gavottes I and II",
    short: "GAVOTTES I, II",
    lines: [{ name: "Soprano", of: [0, 0] }, { name: "Middle voice", of: [1, null] }, { name: "Bass", of: [2, 1] }],
    playable: [0, 1, 2],
    sections: ["GAVOTTE I", "GAVOTTE II", "GAVOTTE I AGAIN"],
  },
  "bwv812-4": {
    second: "bwv812-5",
    title: "French Suite No. 1 in D minor, Menuets I and II",
    short: "MENUETS I, II",
    lines: [{ name: "Soprano", of: [0, 0] }, { name: "Middle voice", of: [1, 1] }, { name: "Bass", of: [2, 2] }],
    playable: [0, 1, 2],
    sections: ["MENUET I", "MENUET II", "MENUET I AGAIN"],
  },
  "bwv825-5": {
    second: "bwv825-6",
    title: "Partita No. 1 in B-flat major, Menuets I and II",
    short: "MENUETS I, II",
    lines: [{ name: "Right hand", of: [0, 0] }, { name: "Alto", of: [null, 1] }, { name: "Tenor", of: [null, 2] }, { name: "Left hand", of: [1, 3] }],
    playable: [0, 3],
    sections: ["MENUET I", "MENUET II", "MENUET I AGAIN"],
  },
  "bwv831-3": {
    second: "bwv831-4",
    title: "French Overture in B minor, BWV 831, Gavottes I and II",
    short: "GAVOTTES I, II",
    lines: [{ name: "Right hand", of: [0, 0] }, { name: "Left hand", of: [1, 1] }],
    playable: [0, 1],
    sections: ["GAVOTTE I", "GAVOTTE II", "GAVOTTE I AGAIN"],
  },
  "bwv831-5": {
    second: "bwv831-6",
    title: "French Overture in B minor, BWV 831, Passepieds I and II",
    short: "PASSEPIEDS I, II",
    lines: [{ name: "Right hand", of: [0, 0] }, { name: "Left hand", of: [1, 1] }],
    playable: [0, 1],
    sections: ["PASSEPIED I", "PASSEPIED II", "PASSEPIED I AGAIN"],
  },
  "bwv831-8": {
    second: "bwv831-9",
    title: "French Overture in B minor, BWV 831, Bourrées I and II",
    over: 960, // D2162: Bourrée I keeps three beats of its last bar for its repeat (D2097); Bourrée II's upbeat is three eighths: it takes the last of the three beats and the eighth after it, where nothing sounds.
    short: "BOURRÉES I, II",
    lines: [{ name: "Right hand", of: [0, 0] }, { name: "Left hand", of: [1, 1] }],
    playable: [0, 1],
    sections: ["BOURRÉE I", "BOURRÉE II", "BOURRÉE I AGAIN"],
  },
  "bwv814-5": {
    second: "bwv814-6",
    title: "French Suite No. 3 in B minor, Menuet and Trio",
    short: "MENUET, TRIO",
    lines: [{ name: "Right hand", of: [0, 0] }, { name: "Middle voice", of: [null, 1] }, { name: "Left hand", of: [1, 2] }],
    playable: [0, 2],
    sections: ["MENUET", "TRIO", "MENUET AGAIN"],
  },
};
/** D2100: the specs that are no piece of their own: a dance joined to the one before it. By the second dance's id, the first's. */
export const FOLDED: ReadonlyMap<string, string> = new Map(Object.entries(DA_CAPO).map(([first, d]) => [d.second, first]));

function daCapo(one: Built, two: Built, d: (typeof DA_CAPO)[string]) {
  if (one.meter !== two.meter || one.barTicks !== two.barTicks || one.entries.length || two.entries.length) throw new Error(`${one.id}: cannot be joined to ${two.id}`);
  for (const [i, f] of [one, two].entries()) if (f.voices.some((_, v) => d.lines.filter((l) => l.of[i] === v).length !== 1)) throw new Error(`${f.id}: a line left out of the joined piece`);
  // D2162: where the upbeat coming next is shorter than the last bar has room for, a rest fills the bar (831's Bourrée II into Bourrée I).
  const lacks = (a: Built, b: Built) => (b.bars[0].n === 0 ? Math.max(0, one.barTicks - (a.length - a.bars.at(-1)!.on) - b.bars[1].on) : 0);
  const at2 = one.length + lacks(one, two);
  const at3 = at2 + two.length + lacks(two, one);
  const parts = [{ f: one, i: 0 }, { f: two, i: 1 }, { f: one, i: 0 }].map((p, k) => ({ ...p, at: [0, at2, at3][k], name: d.sections[k] }));
  // The bars numbered on: an upbeat completes the bar the dance before it left short.
  const bars: { n: number; on: number }[] = [];
  const barAdd: number[] = [];
  for (const p of parts) {
    const prev = bars.at(-1);
    const upbeat = prev !== undefined && p.f.bars[0].n === 0;
    if (prev && upbeat !== p.at - prev.on < one.barTicks) throw new Error(`${one.id}: the dances do not meet at a bar`);
    const over = upbeat ? p.at - prev.on + p.f.bars[1].on - one.barTicks : 0;
    if (over !== 0 && over !== d.over) throw new Error(`${one.id}: the upbeat does not fill the bar before it`);
    const add = prev ? prev.n + (upbeat ? 0 : 1 - p.f.bars[0].n) : 0;
    barAdd.push(add);
    bars.push(...p.f.bars.slice(upbeat ? 1 : 0).map((b) => ({ n: b.n + add, on: b.on + p.at })));
  }
  const note = (n: Note, at: number) => [n[0] + at, ...n.slice(1)] as Note;
  const lineOf = (i: number, v: number) => d.lines.findIndex((l) => l.of[i] === v);
  const lay = (vs: Note[][], i: number, at: number) => d.lines.map((l) => (l.of[i] === null ? [] : vs[l.of[i]!].map((n) => note(n, at))));
  const layBand = (bs: Built["bandVoices"], i: number, at: number) => (bs ?? []).map((b) => ({ ...b, of: lineOf(i, b.of), notes: (b.notes as Note[]).map((n) => note(n, at)), ...(b.orn ? { orn: b.orn.map(([on, m, g]) => [on + at, m, g] as [number, number, string]) } : {}) }));
  const laySigns = (os: Built["ornaments"], i: number, at: number) => (os ?? []).map(([v, on, g, w, gr]) => {
    if (w) throw new Error(`${one.id}: a written-out ornament in a joined piece`);
    return (gr ? [lineOf(i, v), on + at, g, null, gr] : [lineOf(i, v), on + at, g, null]) as NonNullable<Built["ornaments"]>[number];
  });
  const bandVoices = parts.flatMap((p) => layBand(p.f.bandVoices, p.i, p.at));
  const ornaments = parts.flatMap((p) => laySigns(p.f.ornaments, p.i, p.at));
  // The repeats are the first playing's: the return is printed without them.
  const repeats = parts.slice(0, 2).flatMap((p, k) => (p.f.repeats ?? []).map((rp) => {
    const first = (rp as { first?: FirstEnding }).first;
    // A first ending's band-only voices are one for one the piece's; those of the other dance have nothing there.
    const before = parts.slice(0, k).reduce((t, q) => t + (q.f.bandVoices?.length ?? 0), 0);
    const own = layBand(first?.bandVoices as Built["bandVoices"], p.i, p.at);
    const band = own.length ? { bandVoices: bandVoices.map((b, j) => own[j - before] ?? { ...b, notes: [] }) } : {};
    return { ...span(rp, p.at, barAdd[k]), ...(first ? { first: { ...firstAt(first, p), ...band } } : {}) };
  }));
  function span(rp: { fromBar: number; toBar: number; from: number; to: number }, at: number, add: number) {
    return { fromBar: rp.fromBar + add, toBar: rp.toBar + add, from: rp.from + at, to: rp.to + at };
  }
  function firstAt(e: FirstEnding, p: { i: number; at: number }): FirstEnding {
    return { from: e.from + p.at, voices: lay(e.voices as Note[][], p.i, p.at), ...(e.ornaments ? { ornaments: laySigns(e.ornaments, p.i, p.at) } : {}) };
  }
  return {
    ...one,
    title: d.title,
    short: d.short,
    length: at3 + one.length,
    bars,
    voiceNames: d.lines.map((l) => l.name),
    spell: { ...two.spell, ...one.spell },
    voices: d.lines.map((_, v) => parts.flatMap((p) => lay(p.f.voices, p.i, p.at)[v])),
    keys: parts.flatMap((p) => [...(p.f.keys[0]?.on ? [{ on: p.at, key: p.f.key }] : []), ...p.f.keys.map((k) => ({ on: k.on + p.at, key: k.key }))]),
    signatures: parts.map((p) => ({ on: p.at, key: p.f.key })),
    sections: parts.map((p, k) => ({ name: p.name, fromBar: p.f.bars[0].n + barAdd[k], toBar: p.f.bars.at(-1)!.n + barAdd[k], from: p.at, to: parts[k + 1]?.at ?? p.at + p.f.length })),
    cadences: parts.flatMap((p, k) => p.f.cadences.map((c) => ({ ...c, on: c.on + p.at, bar: c.bar + barAdd[k] }))),
    playable: d.playable,
    ...(repeats.length ? { repeats } : {}),
    ...(ornaments.length ? { ornaments } : {}),
    ...(bandVoices.length ? { bandVoices } : {}),
  };
}

/** D2100: the piece a spec gives the game: itself, or joined to its second dance. None for the second dance. */
export function pieceOf(s: Spec) {
  if (FOLDED.has(s.id)) return null;
  const b = build(s);
  const d = DA_CAPO[s.id];
  return d ? { ...b, f: daCapo(b.f as Built, build(SPECS.find((x) => x.id === d.second)!).f as Built, d) } : b;
}

// --- Write ------------------------------------------------------------------------------------------

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = [];
  for (const s of SPECS) {
    const piece = pieceOf(s);
    if (!piece) continue;
    const { f, agree } = piece;
    out.push(f);
    const lastBar = f.bars.at(-1)?.n ?? 0;
    console.log(
      `${f.id.padEnd(14)} ${f.voices.length} voices ${String(lastBar).padStart(3)} bars ${f.meter.padEnd(5)} notes ${f.voices.map((v) => v.length).join("/")} entries ${f.entries.length} cadences ${f.cadences.length} · MIDI in LilyPond ${(agree.midiInLy * 100).toFixed(1)}%, LilyPond in MIDI ${(agree.lyInMidi * 100).toFixed(1)}%${"lyrics" in f && f.lyrics ? ` · syllables ${f.lyrics.map((l) => l.length / 3).join("/")}` : ""}`,
    );
  }
  writeFileSync(`${ROOT}data/touch/more-bach.json`, JSON.stringify(out) + "\n");
  console.log(`wrote data/touch/more-bach.json: ${out.length} pieces, ${out.reduce((t, f) => t + f.voices.flat().length, 0)} notes`);
}
