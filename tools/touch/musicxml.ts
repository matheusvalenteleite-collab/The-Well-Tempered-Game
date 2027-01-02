/**
 * D341: a small reader of part-wise MusicXML (and compressed .mxl), enough for the IMSLP editions of
 * BWV 228 (Brodersen's, from Capella) and BWV 54 (Casadesus-Masanell's, from MuseScore): each part's
 * notes as [onset, duration, spelled pitch] in ticks (TPQ a quarter), tied notes joined, grace and cue
 * notes left out, chords kept; the bars (the measures as written, a repeat or da capo not taken); the
 * first time signature, the parts' names. Dynamics and layout are skipped.
 * D347: the words (`<lyric>`, the first verse: syllabic, text, extend), each syllable on the note it
 * starts on, carried to its melisma's last note (an extend, or the notes after it without words, ties
 * included, up to a rest or the next syllable).
 * D348: each note's staff and voice too (a keyboard part's two staves: the harpsichord concertos), the
 * first part's measures (onset, number, whether implicit, a time signature set there), and a
 * transposition (the PDMX editions "at A = 415 Hz" are written a semitone low: read back up).
 * D1087 (kuwitt's Mass in B minor, by `XmlRead`): notes marked invisible (`print-object="no"`: placeholders in the
 * rests) read as rests, and each part's own `<transpose>` (written in C, sounding in D: the trumpets and timpani +2,
 * the corno da caccia -10) applied. Both off unless asked: other editions' hidden notes are left as they were read.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { TPQ } from "../../src/wtc/kern.ts";

/** D347: a syllable as the edition writes it, on the note it starts on (ticks), its melisma to `end`. */
export interface XmlSyllable {
  on: number;
  /** The end of its last note: the note's own end, or the melisma's last note's. */
  end: number;
  /** As written (the edition's spelling, untouched). */
  text: string;
  syllabic: "single" | "begin" | "middle" | "end";
  /** An `<extend/>` under it. */
  extend: boolean;
  /** Its measure's number, for checking. */
  bar: number;
  /** D361: the MusicXML voice it is sung in (BWV 54/1's alto staff writes a second voice under it in bar 26). */
  voice: string;
}
export interface XmlPart {
  id: string;
  name: string;
  /** D348: and the staff (1 the upper of a keyboard's two) and the voice as written. */
  notes: [on: number, dur: number, pitch: string, staff: number, voice: string][];
  /** D347: the words, in time; empty for a part without them. */
  lyrics: XmlSyllable[];
  /** D347: what the reader noticed (verses beyond the first, words on a rest or a tied note, phrases without words). */
  lyricNotes: string[];
  /** D366: the ornament signs written on notes (MusicXML's names: trill-mark, mordent, inverted-mordent, turn…), by onset, pitch, staff and voice. */
  ornaments: { on: number; pitch: string; staff: number; voice: string; signs: string[] }[];
  /** D366: the grace notes, each at the onset of the note it leads to (`slash`: an acciaccatura, else an appoggiatura). */
  graces: { on: number; pitch: string; staff: number; voice: string; slash: boolean }[];
  /** D367: the notes marked with a trill sign (`<trill-mark/>`), as "staff:onset:pitch" (a tied note's first onset). */
  trills: Set<string>;
  /** D2080 (print reading trial): the printed articulation dots (staccato, staccatissimo) on notes as struck, by onset, pitch, staff and voice. */
  dots: { on: number; pitch: string; staff: number; voice: string; art: string }[];
  /** D2080: the printed slurs by staff and voice: the onsets of the notes they start and stop on (both in). */
  slurs: { staff: number; voice: string; from: number; to: number; pitch: string }[];
}
/** D348: a measure of the first part. */
export interface XmlMeasure {
  on: number;
  /** The number as written ("" where none). */
  n: string;
  /** Marked as not counted (an upbeat; a bar split by a repeat sign). */
  implicit: boolean;
  /** A time signature set here. */
  time?: string;
  /** D366: words written in it (directions). */
  words?: string[];
}
export interface XmlScore {
  parts: XmlPart[];
  bars: { n: number; on: number }[];
  /** D348: the first part's measures, every one. */
  measures: XmlMeasure[];
  meter: string;
  length: number;
}
/** D348: a transposition: semitones, and letters (C up to C#: 1, 0; C up to Db: 1, 1). */
export interface Transpose {
  chromatic: number;
  diatonic: number;
}

/** The score's text: a .mxl unzipped (its rootfile) by python's zipfile, else the file. */
export function xmlText(path: string): string {
  if (!path.endsWith(".mxl")) return readFileSync(path, "utf8");
  const py =
    "import sys,zipfile,re\nz=zipfile.ZipFile(sys.argv[1])\nc=z.read('META-INF/container.xml').decode() if 'META-INF/container.xml' in z.namelist() else ''\nm=re.search(r'full-path=\"([^\"]+)\"',c)\nn=m.group(1) if m else [x for x in z.namelist() if x.endswith(('.xml','.musicxml')) and not x.startswith('META')][0]\nsys.stdout.write(z.read(n).decode('utf-8','replace'))";
  return execFileSync("python3", ["-I", "-c", py, path], { encoding: "utf8", maxBuffer: 256 << 20 });
}

const tag = (s: string, t: string) => new RegExp(`<${t}(?:\\s[^>]*)?>([\\s\\S]*?)</${t}>`).exec(s)?.[1];
const ALTER: Record<string, string> = { "-2": "bb", "-1": "b", "0": "", "1": "#", "2": "##" };
const LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
const PC = [0, 2, 4, 5, 7, 9, 11];

type XmlNote = XmlPart["notes"][number];
type Sung = Omit<XmlSyllable, "on" | "end" | "voice">;

/** D348: a spelled note (step, alter, octave) transposed: the letter moved `diatonic` steps, the sound `chromatic` semitones. */
export function transposed(step: string, alter: number, octave: number, t: Transpose): [step: string, alter: number, octave: number] {
  const i = LETTERS.indexOf(step);
  const j = i + t.diatonic;
  const oct = octave + Math.floor(j / 7);
  let k = ((j % 7) + 7) % 7;
  let o = oct;
  const sound = octave * 12 + PC[i] + alter + t.chromatic;
  let a = sound - (o * 12 + PC[k]);
  // A double sharp or flat made by the transposition (a sharp key's B# read up a chromatic semitone) spelled by the next letter (C#).
  while (Math.abs(a) > 1) {
    const up = a > 0;
    k = (k + (up ? 1 : 6)) % 7;
    if (up && k === 0) o++;
    if (!up && k === 6) o--;
    a = sound - (o * 12 + PC[k]);
  }
  return [LETTERS[k], a, o];
}

/** D1087: how a file is read: its invisible notes as rests (`hidden: "rest"`), its parts' own transpositions applied (`partTranspose`). */
export interface XmlRead {
  hidden?: "rest";
  partTranspose?: boolean;
}

/** D1087: a part's `<transpose>` (chromatic, diatonic, octave-change) as one Transpose, added to the file's. */
function partShift(body: string, base: Transpose | undefined): Transpose | undefined {
  const tr = tag(body, "transpose");
  if (tr === undefined) return base;
  const oct = Number(tag(tr, "octave-change") ?? 0);
  const chromatic = Number(tag(tr, "chromatic") ?? 0) + 12 * oct + (base?.chromatic ?? 0);
  const diatonic = Number(tag(tr, "diatonic") ?? 0) + 7 * oct + (base?.diatonic ?? 0);
  return chromatic || diatonic ? { chromatic, diatonic } : undefined;
}

/**
 * D2153: BWV 828's file writes the overture's figure of a dotted quaver and three demisemiquavers (nine demisemiquavers in the time of eight, as
 * Bach wrote it) as ninths of a beat, rounded: its bars come out 4 to 16 ticks short, and everything after them early. The three are played as
 * demisemiquavers up to the next beat, and each such bar is whole again.
 */
const UNEVEN_FILES = /\/790836\.mxl$/;
function squared(x: XmlScore): XmlScore {
  const G = TPQ / 8;
  const ends = x.measures.map((m, i) => x.measures[i + 1]?.on ?? x.length);
  const off = x.measures.map((m, i) => (ends[i] - m.on) % G !== 0);
  const ons: number[] = [];
  let at = 0;
  x.measures.forEach((m, i) => (ons.push(at), (at += off[i] ? Math.round((ends[i] - m.on) / G) * G : ends[i] - m.on)));
  const grid = (t: number): number => (Math.abs(t - Math.round(t / G) * G) <= TPQ / 320 ? Math.round(t / G) * G : t); // a second voice begins a hair before the bar line
  const to = (t0: number): number => {
    let i = x.measures.length - 1;
    while (i > 0 && x.measures[i].on > t0 + TPQ / 320) i--;
    const d = grid(t0 - x.measures[i].on);
    return ons[i] + (off[i] ? Math.round(d / G) * G : d);
  };
  // Two bars of the overture's quick part (34 and 35) are missing from the file: two empty ones stand at its end, for the print's notes.
  const lost = [0, 1].map((k) => ({ on: at + k * 4.5 * TPQ, n: String(x.measures.length + 1 + k), implicit: false }));
  const y = retimed(x, to, ons, at + lost.length * 4.5 * TPQ);
  return { ...y, bars: [...y.bars, ...lost.map((m) => ({ n: Number(m.n), on: m.on }))], measures: [...y.measures, ...lost] };
}
/** A score with its times put through `to` (by staff where that matters), its measures at `ons`. */
function retimed(x: XmlScore, to: (t: number, staff?: number) => number, ons: number[], length: number): XmlScore {
  const moved = <T extends { on: number; staff?: number }>(xs: T[]): T[] => xs.map((v) => ({ ...v, on: to(v.on, v.staff) }));
  return {
    ...x,
    bars: moved(x.bars),
    measures: x.measures.map((m, i) => ({ ...m, on: ons[i] })),
    length,
    parts: x.parts.map((p) => ({
      ...p,
      notes: p.notes.map(([on, dur, pitch, staff, voice]) => [to(on, staff), to(on + dur, staff) - to(on, staff), pitch, staff, voice] as XmlPart["notes"][number]),
      lyrics: p.lyrics.map((l) => ({ ...l, on: to(l.on), end: to(l.end) })),
      ornaments: moved(p.ornaments),
      graces: moved(p.graces),
      trills: new Set([...p.trills].map((k) => k.split(":")).map(([st, on, pitch]) => `${st}:${to(Number(on), Number(st))}:${pitch}`)),
      dots: moved(p.dots),
      slurs: p.slurs.map((l) => ({ ...l, from: to(l.from, l.staff), to: to(l.to, l.staff) })),
    })),
  };
}

/**
 * D2159: BWV 830's file rounds its runs of seven notes in a half bar (the Toccata) up, and two runs of the Sarabande (seven in a beat; nine in a
 * beat), so that those bars come out 12 or 48 ticks wrong and everything after them late. The runs are played evenly and each bar is whole again.
 */
const UNEVEN_RUNS = /\/795281\.mxl$/;
function evened(x: XmlScore): XmlScore {
  const B = TPQ / 4;
  const S = TPQ / 7;
  const wide = 276; // the file's seventh
  const lengths = x.measures.map((m, i) => (x.measures[i + 1]?.on ?? x.length) - m.on);
  const ons: number[] = [];
  let at = 0;
  for (const l of lengths) (ons.push(at), (at += Math.round(l / B) * B));
  const inBar = (d: number, l: number, staff: number): number => {
    if (l === 7728) return Math.round(Math.round(d / wide) * S);
    if (l === 5772) return staff === 2 ? Math.max(0, d - 12) : d <= 3840 ? d : 3840 + Math.round(Math.round((d - 3840) / wide) * S);
    if (l === 5748) return d <= 1908 ? Math.round((d * TPQ) / 1908) : d + 12;
    return d;
  };
  const to = (t: number, staff = 1): number => {
    let i = x.measures.length - 1;
    while (i > 0 && x.measures[i].on > t) i--;
    return ons[i] + inBar(t - x.measures[i].on, lengths[i], staff);
  };
  return retimed(x, to, ons, at);
}

export function readMusicXml(path: string, fileTranspose?: Transpose, how: XmlRead = {}): XmlScore {
  const x = readScore(path, fileTranspose, how);
  return UNEVEN_FILES.test(path) ? squared(x) : UNEVEN_RUNS.test(path) ? evened(x) : x;
}
function readScore(path: string, fileTranspose?: Transpose, how: XmlRead = {}): XmlScore {
  const t = xmlText(path);
  const names = new Map<string, string>();
  for (const m of t.matchAll(/<score-part id="([^"]+)">([\s\S]*?)<\/score-part>/g)) names.set(m[1], (tag(m[2], "part-name") ?? m[1]).trim());
  const parts: XmlPart[] = [];
  let bars: { n: number; on: number }[] = [];
  let measures: XmlMeasure[] = [];
  let meter = "";
  let length = 0;
  for (const pm of t.matchAll(/<part id="([^"]+)">([\s\S]*?)<\/part>/g)) {
    const notes: XmlPart["notes"] = [];
    const sung = new Map<XmlNote, Sung>();
    const voiceOf = new Map<XmlNote, string>();
    const lyricNotes: string[] = [];
    const ornaments: XmlPart["ornaments"] = [];
    const graces: XmlPart["graces"] = [];
    const trills = new Set<string>();
    const dots: XmlPart["dots"] = [];
    const slurs: XmlPart["slurs"] = [];
    const slurOpen = new Map<string, { on: number; pitch: string }>();
    const open = new Map<string, XmlPart["notes"][number]>();
    const pbars: { n: number; on: number }[] = [];
    const pmeasures: XmlMeasure[] = [];
    let divisions = 1;
    let at = 0;
    let transpose = fileTranspose;
    for (const mm of pm[2].matchAll(/<measure\b([^>]*)>([\s\S]*?)<\/measure>/g)) {
      const num = Number(/number="([^"]+)"/.exec(mm[1])?.[1]);
      const start = at;
      let cursor = start;
      let reach = start;
      let lastOn = start;
      if (Number.isFinite(num)) pbars.push({ n: num, on: start });
      const ms: XmlMeasure = { on: start, n: /number="([^"]*)"/.exec(mm[1])?.[1] ?? "", implicit: /implicit="yes"/.test(mm[1]) };
      // D366: the words written in it (a movement's title, "Fuga", in a prelude-and-fugue score).
      const words = [...mm[2].matchAll(/<words\b[^>]*>([^<]*)<\/words>/g)].map((w) => w[1].trim()).filter(Boolean);
      if (words.length) ms.words = words;
      pmeasures.push(ms);
      // The measure's elements in order.
      for (const em of mm[2].matchAll(/<(attributes|note|backup|forward)\b([^>]*)>([\s\S]*?)<\/\1>/g)) {
        const [, kind, attrs, raw] = em;
        // D1087: an invisible note is a rest (it keeps its time; nothing sounds).
        const body = how.hidden === "rest" && kind === "note" && /print-object="no"/.test(attrs) && !/<rest\b/.test(raw) ? raw.replace(/<pitch>[\s\S]*?<\/pitch>/, "<rest/>").replace(/<lyric\b[\s\S]*?<\/lyric>/g, "").replace(/<ornaments>[\s\S]*?<\/ornaments>/g, "") : raw;
        if (how.hidden === "rest" && body !== raw && /<grace\b/.test(body)) continue;
        if (kind === "attributes") {
          if (how.partTranspose && /<transpose\b/.test(body)) transpose = partShift(body, fileTranspose);
          const d = tag(body, "divisions");
          if (d) divisions = Number(d);
          const beats = tag(body, "beats");
          const type = tag(body, "beat-type");
          if (!meter && beats && type) meter = `${beats}/${type}`;
          if (beats && type) ms.time = `${beats}/${type}`;
          continue;
        }
        const dur = Math.round((Number(tag(body, "duration") ?? 0) / divisions) * TPQ);
        if (kind === "backup") {
          cursor -= dur;
          continue;
        }
        if (kind === "forward") {
          cursor += dur;
          reach = Math.max(reach, cursor);
          continue;
        }
        if (/<grace\b/.test(body) && !/<rest\b/.test(body)) {
          // D366: kept for the ornaments (data/wtc/ornaments.json), at the onset of the note that follows.
          const gp = tag(body, "pitch");
          if (gp) {
            let [gs, ga, go] = [tag(gp, "step")!, Math.round(Number(tag(gp, "alter") ?? 0)), Number(tag(gp, "octave"))];
            if (transpose) [gs, ga, go] = transposed(gs, ga, go, transpose);
            graces.push({ on: cursor, pitch: `${gs}${ALTER[String(ga)] ?? ""}${go}`, staff: Number(tag(body, "staff") ?? 1), voice: tag(body, "voice") ?? "1", slash: /<grace\b[^>]*slash="yes"/.test(body) });
          }
        }
        if (/<grace\b/.test(body) || /<cue\s*\/>/.test(body)) continue;
        const chord = /<chord\s*\/>/.test(body);
        const on = chord ? lastOn : cursor;
        if (!chord) cursor += dur;
        lastOn = on;
        reach = Math.max(reach, on + dur);
        const syl = lyricOf(body, num, lyricNotes);
        if (/<rest\b/.test(body)) {
          if (syl) lyricNotes.push(`bar ${num}: words "${syl.text}" on a rest, left out`);
          continue;
        }
        const p = tag(body, "pitch");
        if (!p) continue;
        let [step, alter, octave] = [tag(p, "step")!, Math.round(Number(tag(p, "alter") ?? 0)), Number(tag(p, "octave"))];
        if (transpose) [step, alter, octave] = transposed(step, alter, octave, transpose);
        const name = `${step}${ALTER[String(alter)] ?? ""}${octave}`;
        const voice = tag(body, "voice") ?? "1";
        const staff = Number(tag(body, "staff") ?? 1);
        const stop = /<tie type="stop"\s*\/>/.test(body);
        const begin = /<tie type="start"\s*\/>/.test(body);
        const key = `${voice}:${name}`;
        // D2080: the slurs it opens or closes (in its staff and voice), before a tied continuation is left out.
        for (const sm of body.matchAll(/<slur\b([^>]*)>/g)) {
          const kind = /type="(start|stop)"/.exec(sm[1])?.[1];
          const sk = `${staff}:${voice}:${/number="(\d+)"/.exec(sm[1])?.[1] ?? "1"}`;
          if (kind === "start") slurOpen.set(sk, { on, pitch: name });
          else if (kind === "stop" && slurOpen.has(sk)) (slurs.push({ staff, voice, from: slurOpen.get(sk)!.on, to: on, pitch: slurOpen.get(sk)!.pitch }), slurOpen.delete(sk));
        }
        const prev = open.get(key);
        if (stop && prev && prev[0] + prev[1] === on) {
          prev[1] += dur;
          if (syl) lyricNotes.push(`bar ${num}: words "${syl.text}" on a tied note, left out`);
          if (!begin) open.delete(key);
          continue;
        }
        const n: XmlPart["notes"][number] = [on, dur, name, staff, voice];
        notes.push(n);
        // D366: its ornaments (on the note as struck, not on a tied continuation).
        const orn = tag(body, "ornaments");
        if (orn) {
          const signs = [...orn.matchAll(/<(trill-mark|mordent|inverted-mordent|turn|inverted-turn|delayed-turn|delayed-inverted-turn|shake|vertical-turn|schleifer|haydn)\b/g)].map((m) => m[1]);
          if (signs.length) ornaments.push({ on, pitch: name, staff, voice, signs });
        }
        for (const dm of body.matchAll(/<(staccato|staccatissimo)\s*\/>/g)) dots.push({ on, pitch: name, staff, voice, art: dm[1] });
        if (/<trill-mark\b/.test(body)) trills.add(`${staff}:${on}:${name}`);
        if (syl && !chord) sung.set(n, syl);
        voiceOf.set(n, voice);
        if (begin) open.set(key, n);
        else open.delete(key);
      }
      at = Math.max(reach, start);
    }
    notes.sort((a, b) => a[0] - b[0]);
    parts.push({ id: pm[1], name: names.get(pm[1]) ?? pm[1], notes, lyrics: melismas(notes, sung, voiceOf, lyricNotes), lyricNotes, ornaments, graces, trills, dots, slurs });
    if (!bars.length) bars = pbars;
    if (!measures.length) measures = pmeasures;
    length = Math.max(length, at);
  }
  return { parts, bars, measures, meter: meter || "4/4", length };
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const unescape = (t: string) =>
  t.replace(/&(amp|lt|gt|quot|apos|#(\d+)|#x([0-9a-f]+));/gi, (m, n: string, d?: string, x?: string) => (d ? String.fromCodePoint(Number(d)) : x ? String.fromCodePoint(parseInt(x, 16)) : (ENTITIES[n] ?? m)));

/** D347: a note's syllable of the first verse (the lowest number), if it has words. */
function lyricOf(body: string, bar: number, report: string[]): Sung | null {
  const all = [...body.matchAll(/<lyric\b([^>]*)>([\s\S]*?)<\/lyric>/g)].map((m) => ({ n: Number(/number="(\d+)"/.exec(m[1])?.[1] ?? 1), b: m[2] }));
  if (!all.length) return null;
  all.sort((a, b) => a.n - b.n);
  if (all.length > 1 || all[0].n !== 1) report.push(`bar ${bar}: verse ${all.map((a) => a.n).join("+")}, the first taken`);
  const b = all[0].b;
  // Two texts on one note (an elision) joined by the elision's tie.
  const text = [...b.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)].map((m) => unescape(m[1])).join("‿");
  // A text of underscores only (BWV 228's edition writes "_" on a few tied notes) is an extender, not a syllable.
  if (!text.trim() || /^[_\s]+$/.test(text)) return null;
  const syllabic = (/<syllabic>\s*(single|begin|middle|end)\s*<\/syllabic>/.exec(b)?.[1] ?? "single") as XmlSyllable["syllabic"];
  return { text, syllabic, extend: /<extend\b(?![^>]*type="stop")/.test(b), bar };
}

/**
 * D347: each syllable carried to its melisma's last note: the notes after it that have no words and
 * follow without a rest (a tied note is one note already). Phrases (after a rest) that begin without
 * words are counted, for the report. Within the syllable's own voice of the staff (MusicXML's
 * `<voice>`): BWV 54/1's alto writes a second voice under the sung one in bar 26.
 */
function melismas(all: XmlPart["notes"], sung: Map<XmlNote, Sung>, voiceOf: Map<XmlNote, string>, report: string[]): XmlSyllable[] {
  const out: XmlSyllable[] = [];
  let orphans = 0;
  for (const v of new Set(all.map((n) => voiceOf.get(n)))) {
    const notes = all.filter((n) => voiceOf.get(n) === v);
    if (!notes.some((n) => sung.has(n))) continue;
    for (let i = 0; i < notes.length; i++) {
      const s = sung.get(notes[i]);
      if (!s) {
        const prev = notes[i - 1];
        if (!prev || prev[0] + prev[1] < notes[i][0]) orphans++;
        continue;
      }
      let j = i;
      while (j + 1 < notes.length && !sung.has(notes[j + 1]) && notes[j + 1][0] <= notes[j][0] + notes[j][1]) j++;
      out.push({ ...s, on: notes[i][0], end: notes[j][0] + notes[j][1], voice: v ?? "1" });
    }
  }
  if (orphans) report.push(`${orphans} phrase(s) beginning without words`);
  return out.sort((a, b) => a.on - b.on);
}

/**
 * D347: where a word's syllables are written apart though they belong to one word (BWV 228's edition,
 * from Capella, loses the hyphen after a syllable sung to a melisma: "wei" "che" both "single", "er-hal"
 * begin and end then "te" single), the hyphen is read from the same two syllables elsewhere in the
 * score (any part): a syllable written "single" or "end", not ending in punctuation, is joined to the
 * next where those two are written joined (begin or middle, then middle or end) more often than
 * written apart (the next one a "begin"); and where a pair is given by hand (`joins`, "al|ler": words
 * only BWV 228's chorale sings, never written joined anywhere). Punctuation is ignored in comparing. The words themselves are never changed. Returns, per part, which of its
 * syllables a hyphen follows (written or read so), and how many were read so.
 */
export function hyphensOf(parts: XmlPart[], joins: readonly string[] = []): { joined: boolean[][]; inferred: number; pairs: Map<string, number> } {
  const joinedAt = new Map<string, number>();
  const apartAt = new Map<string, number>();
  const bare = (t: string) => t.toLowerCase().replace(/[\p{P}\s]+$/u, "");
  const key = (s: XmlSyllable, nx: XmlSyllable) => `${bare(s.text)}|${bare(nx.text)}`;
  const given = new Set(joins);
  const cont = (s: XmlSyllable) => s.syllabic === "begin" || s.syllabic === "middle";
  for (const p of parts)
    p.lyrics.forEach((s, i) => {
      const nx = p.lyrics[i + 1];
      if (!nx) return;
      const k = key(s, nx);
      if (cont(s) && (nx.syllabic === "middle" || nx.syllabic === "end")) joinedAt.set(k, (joinedAt.get(k) ?? 0) + 1);
      if (!cont(s) && nx.syllabic === "begin") apartAt.set(k, (apartAt.get(k) ?? 0) + 1);
    });
  let inferred = 0;
  const pairs = new Map<string, number>();
  const joined = parts.map((p) =>
    p.lyrics.map((s, i) => {
      if (cont(s)) return true;
      const nx = p.lyrics[i + 1];
      if (!nx || /[\p{P}]$/u.test(s.text)) return false;
      const pair = key(s, nx);
      // Joined elsewhere more often than written apart (a slip joining "bei" to "dei-nem" once is outvoted).
      // A pair given by hand (a word only the chorale sings, never written joined: "al" "ler") is joined too.
      if ((joinedAt.get(pair) ?? 0) <= (apartAt.get(pair) ?? 0) && !given.has(pair)) return false;
      inferred++;
      pairs.set(pair, (pairs.get(pair) ?? 0) + 1);
      return true;
    }),
  );
  return { joined, inferred, pairs };
}
