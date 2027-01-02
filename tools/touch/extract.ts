/**
 * Writes data/touch/pieces.json: the 96 preludes and fugues for the touch game (D167, D168), in the
 * book's order (each prelude before its fugue), cut from the study's corpus (data/wtc/fugues.json and
 * preludes.json, Humdrum encoding). Each voice is a list of [onset, duration,
 * MIDI, staff step] in ticks (the step: the note's letter and octave, 7 per octave, C0 = 0, so the
 * lanes are the staff's lines and spaces).
 * The entries of the subject are the study's (src/wtc/library.ts, found by the subject's head, and,
 * D189, in augmentation and diminution), each taken in its voice for the subject's whole length
 * (scaled), less two the library finds wrongly (NOT_ENTRIES). D189: an entry's key is read from its
 * own notes and the music sounding with it, its level kept unless they contradict it, and spelled
 * as the score spells; it is the answer where that key is the dominant's (tools/touch/analysis.ts);
 * for the C minor fugue of Book I the keys were read from the score by hand (D159), and the reading
 * agrees. D189: each fugue's cadences, and its countersubject against each entry where it has a
 * regular one (analysis.ts).
 * The sections: the exposition (until every voice has had its first entry), then sections of 4 to
 * 10 bars, each ending on the first beat of the bar where an entry lands (8 bars where none does).
 * The C minor fugue keeps the sections read by hand (D163).
 * The preludes (D168) are played by hands, not voices: most are encoded as one keyboard stream split
 * in two sub-lines, the upper (sub-line 0) the right hand and the rest the left; those encoded on two
 * staves take a staff for a hand, the higher the right; the C sharp minor prelude of Book I, written in
 * four real voices, keeps them. A prelude's sections end on the harmonic map's cadences (4 to 10 bars,
 * 6 where none falls), and its colours follow the keys those cadences reach.
 * `keys` is each piece's timeline of keys for the music box's colour: a fugue's entries, a prelude's
 * cadences.
 * D169: and the unfinished Fuga a 3 soggetti of the Art of Fugue (Contrapunctus XIV), from the Mutopia
 * Project's public-domain MIDI (data/sources/art-of-fugue/SOURCE.md), spelled as D minor spells;
 * D189: its three subjects' entries and its cadences.
 * Run: node tools/touch/extract.ts
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parsePitch } from "../../src/music/pitch.ts";
import { TPQ } from "../../src/wtc/kern.ts";
import type { WtcPiece } from "../../src/wtc/corpus.ts";
import { LIBRARY } from "../../src/wtc/library.ts";
import { findEntriesByHead, subjectAndAnswer } from "../../src/wtc/fugue.ts";
import { laterSubjects } from "../../src/wtc/subjects.ts";
import { readMidi } from "./midi.ts";
import { buildEntries, countersubjects, findCadences, homeward, keySpeller, type RawEntry } from "./analysis.ts";
import { splitDivisi } from "./divisi.ts";
import { parseExpert, placeExpert, type ExpertEntry, type ExpertFugue, type Placed } from "./expert.ts";

const read = (f: string) => JSON.parse(readFileSync(fileURLToPath(new URL(`../../data/wtc/${f}`, import.meta.url)), "utf8"));
const corpus: WtcPiece[] = read("fugues.json");
const preludeCorpus: WtcPiece[] = read("preludes.json");
const maps: { id: string; moments: { kind: string; bar: number; onset: string; to?: string }[] }[] = read("harmonic-maps.json").pieces;

const NAMES_BY_COUNT: Record<number, string[]> = {
  2: ["Upper", "Lower"],
  3: ["Soprano", "Alto", "Bass"],
  4: ["Soprano", "Alto", "Tenor", "Bass"],
  5: ["Soprano I", "Soprano II", "Alto", "Tenor", "Bass"],
};
/** Hand readings for the C minor fugue (D159, D163). */
const HAND: Record<string, { keys: string[]; cuts: [number, number, string][] }> = {
  wtc1f02: {
    keys: ["c", "g", "c", "Eb", "g", "c", "c", "c"],
    cuts: [
      [1, 9, "Exposition"],
      [9, 13, "To the E♭ entry"],
      [13, 17, "To the G minor entry"],
      [17, 22, "To the C minor entry"],
      [22, 29, "To the bass entry"],
      [29, 32, "The last entry"],
    ],
  },
};

type Note = [number, number, number, number];

/**
 * D189: entries the library finds that are not statements of the subject, by Bach's bar and voice
 * (0 the highest). Book I no. 8, b. 17, bass (F♯ F♯ E♯ D♯ C♯ B♯…: the subject's rhythm, an octave
 * leap for its fifth, then a scale) and b. 33, alto (G♯ A♯ G♯ F♯ E♯ D♯…: the rhythm again, not the
 * intervals): rhythm-only matches of entries.ts's finder, read in the score by the music audit of
 * 22 October 2026 (item 6); Ledbetter's claims for the fugue (data/wtc/ledbetter-claims.txt) name
 * no entry at either bar.
 */
const NOT_ENTRIES: Record<string, [bar: number, voice: number][]> = {
  wtc1f08: [
    [17, 2],
    [33, 1],
  ],
};

/**
 * D242: entries the library misses, read in the notes by the subject audit of 23 October 2026, by
 * Bach's bar, voice (0 the highest) and first note (MIDI); `notes`: only the head is quoted, so
 * the entry is that many notes long. The finder takes no inversion whose opening is bent (a tonal
 * inversion) and no entry whose first note is changed. Book I no. 1, b. 15, soprano (G A B C D C B:
 * the head on the dominant, leading into its full entry at b. 16); no. 8, b. 36, alto (the
 * inversion from G♯, its first leap a fourth) and b. 57, soprano (the whole subject, its first note
 * an E♯ quaver); no. 23, b. 20, alto (the inversion from B, its first leap a third).
 * D245: and those Ledbetter names (data/wtc/ledbetter-claims.txt) that the notes confirm: no. 4,
 * b. 107, soprano (C♯ B♯ E…); no. 14, b. 25, soprano (C♯ D♯ E, a turn through F♯ between the first
 * two); no. 15, b. 79, alto (its first note an octave low); no. 19, b. 16, bass (from A, mid-bar);
 * and no. 22's heads in stretto (the owner: "lots of subjects not recognised"; Ledbetter: an entry at
 * b. 46, a stretto at b. 50, soprano and alto): b. 27, second soprano (eight notes, against the
 * soprano's entry at b. 25), b. 46, alto, b. 48, bass, b. 50, soprano and second soprano (six or seven
 * notes: the fourth or fifth down, the ninth up, the steps down, then their own way). Not taken: no.
 * 4, b. 95, alto, and no. 9, b. 28 (no statement found in the notes).
 * D248: the cross-check carried through both books (every entry and stretto Ledbetter names): Book
 * I no. 9, b. 28, bass (on B, after all: B C♯ F♯ G♯ A B…); no. 19, b. 25, soprano (its first two notes
 * one E, against the alto's: his stretto); Book II no. 9, bb. 23 and 25 (his strettos, soprano and
 * alto, bass and tenor: the long note, then the third filled by step); no. 11, b. 89, bass (his "gap
 * filled": F E F B♭…); no. 13, b. 20, soprano, and b. 70, alto (the head's tail: D♯ E♯ F♯ C♯ D♯);
 * no. 24, b. 70, alto (without its first note), and bb. 97–98, alto and bass (heads, four notes).
 * Not taken: Book I no. 4, b. 95; no. 11, b. 46 (his stretto); Book II no. 11, b. 85 (not in the notes).
 * D308: I/22, b. 61, second soprano (the owner: "at least one missing subject entrance"): B♭ A, then
 * the subject's G♭ F E♭ D♭ C at its own pitch (the first soprano's of b. 1) and B♭, over the bass's
 * dominant pedal (bb. 62-64): its fifth down bent to a step and the ninth to a sixth, so no finder
 * takes it. Not taken: the tenor's B♭ A♭ G♭ F E♭ D♭ of bb. 38-39 (the same bent head, but then its own
 * way at once, inside the second soprano's entry of b. 37).
 */
const MORE_ENTRIES: Record<string, { bar: number; voice: number; midi: number; inverted?: true; notes?: number }[]> = {
  wtc1f01: [{ bar: 15, voice: 0, midi: 67, notes: 7 }],
  wtc1f08: [
    { bar: 36, voice: 1, midi: 68, inverted: true },
    { bar: 57, voice: 0, midi: 77 },
  ],
  wtc1f23: [{ bar: 20, voice: 1, midi: 71, inverted: true }],
  wtc1f04: [{ bar: 107, voice: 0, midi: 73 }],
  wtc1f14: [{ bar: 25, voice: 0, midi: 73 }],
  wtc1f15: [{ bar: 79, voice: 1, midi: 55 }],
  wtc1f19: [
    { bar: 16, voice: 2, midi: 57 },
    { bar: 25, voice: 0, midi: 64 },
  ],
  wtc1f09: [{ bar: 28, voice: 2, midi: 59 }],
  wtc2f09: [
    { bar: 23, voice: 0, midi: 66 },
    { bar: 23, voice: 1, midi: 61 },
    { bar: 25, voice: 3, midi: 44 },
    { bar: 25, voice: 2, midi: 51 },
  ],
  wtc2f11: [{ bar: 89, voice: 2, midi: 41 }],
  wtc2f13: [
    { bar: 20, voice: 0, midi: 77 },
    { bar: 70, voice: 1, midi: 72 },
  ],
  wtc2f24: [
    { bar: 70, voice: 1, midi: 62 },
    { bar: 97, voice: 1, midi: 62, notes: 4 },
    { bar: 98, voice: 2, midi: 50, notes: 4 },
  ],
  wtc1f22: [
    { bar: 27, voice: 1, midi: 70, notes: 8 },
    { bar: 46, voice: 2, midi: 65, notes: 6 },
    { bar: 48, voice: 4, midi: 53, notes: 6 },
    { bar: 50, voice: 0, midi: 77, notes: 7 },
    { bar: 50, voice: 1, midi: 70, notes: 7 },
    { bar: 61, voice: 1, midi: 70, notes: 8 },
  ],
};
/**
 * D308: the subject's head stated where the library's finder does not look: it matches eight notes or
 * more of the subject, its first note too, so a statement of the head alone (Bach going his own way
 * after six or seven notes) or one whose first note is bent (a tonal answer's, a stretto's held note
 * changed) is missed: the owner on I/22, "at least one missing subject entrance not highlighted". Every
 * fugue is searched (shortHeads) for the subject's second to seventh notes at its intervals and
 * rhythm, the first note only the way it goes (up or down), where the head holds a leap of a fourth or
 * more (a head of steps alone, I/5's or II/6's, is a commonplace scale) and no entry is there already.
 * Read in the notes, the finds are entries (I/13 b. 11, I/24 b. 74, II/1 bb. 68 and 72, II/4 b. 51,
 * II/16 b. 67) save these, by bar and voice: II/15 b. 58, soprano (G major's broken chord, in the
 * coda's figuration).
 */
const NOT_HEADS: Record<string, [bar: number, voice: number][]> = {
  wtc2f15: [[58, 0]],
};

/** D308: see NOT_HEADS. The subject: the first plain statement's notes (one a time, the highest). */
function shortHeads(voices: Note[][], raw: RawEntry[], not: [number, number][], barAt: (tick: number) => number): RawEntry[] {
  const H = 7;
  const lineOf = (v: Note[]) => v.filter((n, i) => !(i > 0 && v[i - 1][0] === n[0]));
  const r0 = raw.find((r) => r.theme === 1 && r.scale === 1 && !r.inverted);
  if (!r0) return [];
  const s = lineOf(voices[r0.voice]).filter((n) => n[0] >= r0.on && n[0] < r0.on + r0.len);
  if (s.length < H) return [];
  const iv = s.slice(1).map((n, i) => n[2] - s[i][2]);
  if (!iv.slice(0, H - 1).some((d) => Math.abs(d) >= 5)) return [];
  const out: RawEntry[] = [];
  voices.forEach((v0, voice) => {
    const v = lineOf(v0);
    for (let i = 0; i + H <= v.length; i++) {
      if (Math.sign(v[i + 1][2] - v[i][2]) !== Math.sign(iv[0])) continue;
      let ok = true;
      for (let k = 1; k < H - 1 && ok; k++) ok = v[i + k + 1][2] - v[i + k][2] === iv[k] && v[i + k][1] === s[k][1];
      if (!ok) continue;
      // As long as the subject goes on.
      let n = H;
      while (n < s.length && i + n < v.length && v[i + n][2] - v[i + n - 1][2] === iv[n - 1] && v[i + n - 1][1] === s[n - 1][1]) n++;
      const on = v[i][0];
      const end = i + n < v.length ? v[i + n][0] : v[i + n - 1][0] + v[i + n - 1][1];
      const taken = [...raw, ...out].some((r) => r.voice === voice && r.on < end && on < r.on + r.len);
      if (taken || not.some(([bar, vc]) => vc === voice && bar === barAt(on))) continue;
      out.push({ voice, on, len: end - on, shift: v[i + 1][2] - s[1][2], inverted: false, scale: 1, theme: 1 });
    }
  });
  return out;
}

/**
 * D242: entries the library finds whole of which only the head is the subject, by bar and voice,
 * with the notes it keeps: Book I no. 18, b. 24, tenor (B♯ A♯ B♯ C𝄪 D♯, then its own way).
 */
const HEAD_ONLY: Record<string, [bar: number, voice: number, notes: number][]> = {
  wtc1f18: [[24, 2, 5]],
};

/**
 * D197: the fugues whose later subjects (data/wtc/later-subjects.json, Ledbetter 2002) are carried
 * into the touch entries: Book I no. 4 (second subject b. 35, third b. 49), Book II no. 4 (the
 * chromatic second subject, b. 35), no. 14 (bb. 20 and 36), no. 18 (b. 61) and no. 23 (b. 28).
 * Not Book II no. 9: Ledbetter's "two new subjects in double counterpoint, bb. 16-22" live only in
 * those bars (the fugue's later sections are the first subject's, in stretto and diminution), may
 * as well be read as new counterpoints to the first subject (its head sounds with them, alto
 * bb. 16-17), and the notes give only one of the two (three statements): a doubtful reading, kept
 * out of the game (the study screen still shows the library's).
 */
const LATER_SUBJECTS = new Set(["wtc1f04", "wtc2f04", "wtc2f14", "wtc2f18", "wtc2f23"]);

const keyName = (k: string) => {
  const minor = k[0] === k[0].toLowerCase();
  return `${k[0].toUpperCase()}${k.slice(1).replace("b", "♭").replace("#", "♯")} ${minor ? "minor" : "major"}`;
};

/**
 * D493: the entries are the experts' (data/wtc/expert-entries.txt; tools/touch/expert.ts places them in the
 * notes). The finders below (the library's, MORE_ENTRIES, the heads, the later subjects) only offer what the
 * table may take; what it does not name is dropped. The placements go to docs/wtc/entries/expert-entries.json.
 */
const EXPERT = parseExpert(
  readFileSync(fileURLToPath(new URL("../../data/wtc/expert-entries.txt", import.meta.url)), "utf8"),
  (id) => corpus.find((p) => p.id === id)?.voices.length ?? 0,
);
const expertOut: Record<string, { fugue: ExpertFugue; placed: Placed[]; unplaced: ExpertEntry[] }> = {};

const fugues = corpus
  .filter((p) => p.kind === "fugue")
  .sort((a, b) => a.book - b.book || a.number - b.number)
  .map((p) => {
    const libId = `wtc${p.book}.${String(p.number).padStart(2, "0")}`;
    const lib = LIBRARY.find((x) => x.id === libId)!.fugue();
    const barQ = (Number(p.meter.split("/")[0]) * 4) / Number(p.meter.split("/")[1]);
    const b1 = (p.bars.find((b) => b.n === 1)?.on ?? 0) / TPQ;
    const pad = b1 > 1e-6 ? barQ - b1 : 0;
    const spell: Record<number, string> = {};
    const voices: Note[][] = p.voices.map((v) =>
      v
        .filter(([, dur]) => dur > 0)
        .map(([on, dur, pitch]) => {
          const sp = parsePitch(pitch);
          spell[sp.midi] ??= pitch;
          return [on, dur, sp.midi, sp.diatonic] as Note;
        })
        .sort((a, b) => a[0] - b[0] || b[2] - a[2]),
    );
    const barTicks = barQ * TPQ;
    const barOn = (n: number) => p.bars.find((b) => b.n === n)?.on ?? p.length;
    const barAt = (tick: number) => p.bars.filter((b) => b.on <= tick).at(-1)?.n ?? p.bars[0].n;
    const lastBar = p.bars.at(-1)!.n;

    // The entries (D189): the library's, in their voices, for the subject's length (scaled in
    // augmentation and diminution), less those standard analyses do not count; keyed, and told
    // subject or answer, by tools/touch/analysis.ts.
    const subj = lib.subject;
    const span = Math.round((subj[subj.length - 1].at + subj[subj.length - 1].dur - subj[0].at) * TPQ);
    const hand = HAND[p.id];
    const speller = keySpeller(p.voices.flatMap((v) => v.map((n) => n[2])));
    const piece = { tpq: TPQ, meter: p.meter, bars: p.bars, length: p.length, voices, key: p.mode === "minor" ? p.key.toLowerCase() : p.key };
    const raw: RawEntry[] = [...lib.entries, ...lib.transformed]
      .map((e) => ({
        voice: lib.voice[e.notes[0]],
        on: Math.round((e.at - pad) * TPQ),
        len: Math.round(span * (e.scale ?? 1)),
        shift: e.shift,
        inverted: e.inverted,
        scale: e.scale ?? 1,
        theme: 1,
      }))
      .filter((r) => !(NOT_ENTRIES[p.id] ?? []).some(([bar, voice]) => bar === barAt(r.on) && voice === r.voice));
    // D242: the heads alone, and the entries the library misses.
    const lenOf = (voice: number, on: number, count: number) => {
      const ns = voices[voice].filter((n) => n[0] >= on).slice(0, count + 1);
      return ns.length > count ? ns[count][0] - on : ns.at(-1)![0] + ns.at(-1)![1] - on;
    };
    const firstMidi = voices[raw[0].voice].find((n) => n[0] >= raw[0].on)![2] - raw[0].shift;
    for (const m of MORE_ENTRIES[p.id] ?? []) {
      const n = voices[m.voice].find((x) => x[0] >= barOn(m.bar) && x[0] < barOn(m.bar + 1) && x[2] === m.midi);
      if (!n) throw new Error(`${p.id}: no MIDI ${m.midi} in voice ${m.voice}, b. ${m.bar}`);
      raw.push({ voice: m.voice, on: n[0], len: m.notes ? lenOf(m.voice, n[0], m.notes) : span, shift: m.midi - firstMidi, inverted: !!m.inverted, scale: 1, theme: 1 });
    }
    // D308: the heads the library's finder misses (it wants eight notes or more, the first one too).
    for (const h of shortHeads(voices, raw, NOT_HEADS[p.id] ?? [], barAt)) raw.push(h);
    // D197: the later subjects of the double and triple fugues (the library's: where each first
    // enters is Ledbetter's, its statements are found in the notes), as theme 2 and 3.
    const ex = EXPERT.get(p.id);
    if (LATER_SUBJECTS.has(p.id) || ex?.multi)
      for (const e of lib.later)
        raw.push({ voice: lib.voice[e.notes[0]], on: Math.round((e.at - pad) * TPQ), len: Math.round((e.end - e.at) * TPQ), shift: e.shift, inverted: false, scale: 1, theme: e.subject ?? 2 });
    // D493: the experts' entries, placed in the notes (the finders' entries above only offer them).
    if (ex) {
      const res = placeExpert({ tpq: TPQ, barTicks, length: p.length, bars: p.bars, voices }, ex, raw);
      for (const u of res.unplaced) console.warn(`${p.id}: expert entry not found in the notes: ${u.line}`);
      // Two lines of the table on one statement: kept once.
      const seen = new Set<string>();
      const placed = res.placed.filter((x) => {
        const k = `${x.raw.voice}:${x.raw.on}`;
        if (seen.has(k)) console.warn(`${p.id}: two expert entries on one statement: ${x.expert.line}`);
        return !seen.has(k) && (seen.add(k), true);
      });
      raw.splice(0, raw.length, ...placed.map((x) => x.raw));
      expertOut[p.id] = { fugue: ex, placed, unplaced: res.unplaced };
    }
    const entries = buildEntries(piece, raw, speller, hand?.keys);
    // D242: shortened once keyed (the key read from the whole span, as before); D493: the table's n= instead.
    for (const [bar, voice, count] of ex ? [] : (HEAD_ONLY[p.id] ?? [])) {
      const e = entries.find((x) => x.voice === voice && x.bar === bar);
      if (!e) throw new Error(`${p.id}: no entry at b. ${bar}, voice ${voice}, to shorten`);
      e.end = e.on + lenOf(voice, e.on, count);
      e.notes = e.notes.slice(0, count);
    }
    // The sections and the countersubject are the first subject's, as before D197.
    const firstTheme = entries.filter((e) => !e.theme);
    const cadences = findCadences(piece, speller);
    const countersubject = countersubjects(
      p,
      entries.map((e) => ({ voice: e.voice, on: e.on, plain: !e.inverted && !e.scale && !e.theme })),
    ).map(({ entry, voice, on, end }) => ({ entry, voice, on, end }));

    // The bar a section ends with: where the entry lands (its first beat), or the next bar.
    const landing = (end: number) => {
      const b = barAt(Math.min(end, p.length - 1));
      return end - barOn(b) <= TPQ ? b : Math.min(b + 1, lastBar + 1);
    };
    let cuts: [number, number, string][];
    if (hand) cuts = hand.cuts;
    else {
      cuts = [];
      const firstOf = new Map<number, number>();
      for (const e of firstTheme) if (!firstOf.has(e.voice)) firstOf.set(e.voice, e.end);
      const expEnd = Math.max(...firstOf.values());
      const start = p.bars[0].n === 0 ? 0 : 1;
      let from = start;
      let to = Math.max(from + 2, landing(expEnd));
      cuts.push([from, to, "Exposition"]);
      from = to;
      const lands = firstTheme.map((e) => ({ bar: landing(e.end), e })).filter((x) => x.bar > to);
      while (from <= lastBar) {
        const c = lands.find((x) => x.bar >= from + 4 && x.bar <= from + 10);
        let next = c ? c.bar : Math.min(from + 8, lastBar + 1);
        if (lastBar + 1 - next < 3) next = lastBar + 1;
        const name = c ? `To the ${keyName(c.e.key)} entry` : "Onwards";
        cuts.push([from, next, next > lastBar ? (c ? `The last entry` : "To the end") : name]);
        from = next;
      }
    }
    const sections = cuts.map(([fromBar, toBar, name]) => ({
      name,
      fromBar,
      toBar: Math.min(toBar, lastBar),
      from: barOn(fromBar),
      to: toBar > lastBar ? p.length : barOn(toBar) + TPQ,
    }));

    const minor = p.mode === "minor";
    return {
      id: p.id,
      kind: "fugue",
      book: p.book,
      number: p.number,
      title: `Fugue ${p.number} in ${p.key.replace("b", "♭").replace("#", "♯")} ${p.mode}`,
      key: minor ? p.key.toLowerCase() : p.key,
      bwv: p.bwv.replace(/[a-z]$/, ""),
      meter: p.meter,
      tpq: TPQ,
      length: p.length,
      barTicks,
      bars: p.bars,
      voiceNames: NAMES_BY_COUNT[voices.length] ?? voices.map((_, i) => `Voice ${i + 1}`),
      voices,
      entries,
      keys: entries.map((e) => ({ on: e.on, key: e.key })),
      spell,
      sections,
      cadences,
      countersubject,
    };
  });

/** A cadence's key as the maps give it ("G", "E# minor") in the game's spelling ("G", "e#"). */
const cadenceKey = (to: string) => (/ minor$/.test(to) ? to.replace(/ minor$/, "").toLowerCase() : to.replace(/ major$/, ""));
const fraction = (s: string) => {
  const [a, b] = s.split("/").map(Number);
  return a / (b || 1);
};

/**
 * D242: a hand plays a key once at a time: where two written parts share a note (the same key struck
 * by both at once) it is struck once, for the longer value; a key struck again while still held
 * ends the held note there.
 */
function oneKeyAtATime(hand: Note[]): Note[] {
  const out: Note[] = [];
  for (const n of hand) {
    const same = out.filter((x) => x[2] === n[2] && x[0] + x[1] > n[0]);
    const twin = same.find((x) => x[0] === n[0]);
    if (twin) {
      twin[1] = Math.max(twin[1], n[1]);
      continue;
    }
    for (const x of same) x[1] = n[0] - x[0];
    out.push([...n] as Note);
  }
  return out;
}

/** D1630: the preludes that are fugues in part (data/touch/prelude-entries.txt, placed as the fugues' table is). */
const PRELUDE_TABLE = parseExpert(
  readFileSync(fileURLToPath(new URL("../../data/touch/prelude-entries.txt", import.meta.url)), "utf8"),
  (id) => preludeCorpus.find((p) => p.id === id)?.voices.length ?? 0,
);

const preludes = preludeCorpus
  .sort((a, b) => a.book - b.book || a.number - b.number)
  .map((p) => {
    const barQ = (Number(p.meter.split("/")[0]) * 4) / Number(p.meter.split("/")[1]);
    const b1 = (p.bars.find((b) => b.n === 1)?.on ?? 0) / TPQ;
    const pad = b1 > 1e-6 ? barQ - b1 : 0;
    const spell: Record<number, string> = {};
    // The parts: by sub-line in a one-stream encoding (0 the right hand), else by staff.
    const groups = new Map<string, Note[]>();
    p.voices.forEach((v, si) =>
      v
        .filter(([, dur]) => dur > 0)
        .forEach(([on, dur, pitch, sub]) => {
          const sp = parsePitch(pitch);
          spell[sp.midi] ??= pitch;
          const key = p.voices.length === 1 ? (sub === 0 ? "hi" : "lo") : String(si);
          if (!groups.has(key)) groups.set(key, []);
          groups.get(key)!.push([on, dur, sp.midi, sp.diatonic]);
        }),
    );
    const mean = (g: Note[]) => g.reduce((t, n) => t + n[2], 0) / g.length;
    const voices = [...groups.values()].sort((a, b) => mean(b) - mean(a)).map((g) => oneKeyAtATime(g.sort((a, b) => a[0] - b[0] || b[2] - a[2])));
    const voiceNames = voices.length === 2 ? ["Right hand", "Left hand"] : NAMES_BY_COUNT[voices.length] ?? voices.map((_, i) => `Part ${i + 1}`);
    const barTicks = barQ * TPQ;
    const barOn = (n: number) => p.bars.find((b) => b.n === n)?.on ?? p.length;
    const lastBar = p.bars.at(-1)!.n;
    const cadences = (maps.find((m) => m.id === p.id)?.moments ?? [])
      .filter((m) => m.kind === "cadence" && m.to)
      .map((m) => ({ bar: m.bar, on: Math.round((fraction(m.onset) * 4 - pad) * TPQ), key: cadenceKey(m.to!) }));
    const cuts: [number, number, string][] = [];
    const start = p.bars[0].n === 0 ? 0 : 1;
    for (let from = start; from <= lastBar; ) {
      const near = (lo: number, hi: number) => cadences.find((c) => c.bar >= from + lo && c.bar <= from + hi);
      const c = near(4, 8) ?? near(9, 10);
      let next = c ? c.bar : from + 6;
      if (lastBar + 1 - next < 3) next = lastBar + 1;
      const name = from === start ? "Opening" : next > lastBar ? "To the end" : c ? `To the cadence in ${keyName(c.key)}` : "Onwards";
      cuts.push([from, next, name]);
      from = next;
    }
    const sections = cuts.map(([fromBar, toBar, name]) => ({
      name,
      fromBar,
      toBar: Math.min(toBar, lastBar),
      from: barOn(fromBar),
      to: toBar > lastBar ? p.length : barOn(toBar) + TPQ,
    }));
    const minor = p.mode === "minor";
    // D1630: the table's entries, as the fugues' (placeExpert); a line not found in the notes stops the build.
    let tableEntries: ReturnType<typeof buildEntries> = [];
    const pex = PRELUDE_TABLE.get(p.id);
    if (pex) {
      const res = placeExpert({ tpq: TPQ, barTicks, length: p.length, bars: p.bars, voices }, pex, []);
      if (res.unplaced.length) throw new Error(`${p.id}: table entries not found in the notes: ${res.unplaced.map((u) => u.line).join(" | ")}`);
      const seen = new Set<string>();
      const placed = res.placed.filter((x) => {
        const k = `${x.raw.voice}:${x.raw.on}`;
        if (seen.has(k)) console.warn(`${p.id}: two entries on one statement: ${x.expert.line}`);
        return !seen.has(k) && (seen.add(k), true);
      });
      tableEntries = buildEntries({ tpq: TPQ, meter: p.meter, bars: p.bars, length: p.length, voices, key: minor ? p.key.toLowerCase() : p.key } as never, placed.map((x) => x.raw), keySpeller(Object.values(spell)));
    }
    return {
      id: p.id,
      kind: "prelude",
      book: p.book,
      number: p.number,
      title: `Prelude ${p.number} in ${p.key.replace("b", "♭").replace("#", "♯")} ${p.mode}`,
      key: minor ? p.key.toLowerCase() : p.key,
      bwv: p.bwv.replace(/[a-z]$/, ""),
      meter: p.meter,
      tpq: TPQ,
      length: p.length,
      barTicks,
      bars: p.bars,
      voiceNames,
      voices,
      entries: tableEntries,
      keys: cadences.map((c) => ({ on: c.on, key: c.key })),
      spell,
      sections,
      cadences: [],
      countersubject: [],
    };
  });

/** Contrapunctus XIV (D169): the four voices of the MIDI, the highest first, on the WTC's ticks. */
function contrapunctus() {
  const m = readMidi(readFileSync(fileURLToPath(new URL("../../data/sources/art-of-fugue/contrapunctus-xiv/contrapunctusXIX.mid", import.meta.url))));
  const k = TPQ / m.division;
  // D minor's spelling of the twelve pitch classes (both forms of the sixth and seventh, C sharp, F sharp, G sharp, E flat).
  const NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"];
  const spell: Record<number, string> = {};
  const parts = m.tracks
    .filter((t) => t.notes.length)
    .map((t) =>
      t.notes.map(([on, dur, midi]) => {
        const name = `${NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;
        spell[midi] ??= name;
        return [Math.round(on * k), Math.round(dur * k), midi, parsePitch(name).diatonic] as Note;
      }),
    );
  const mean = (g: Note[]) => g.reduce((t, n) => t + n[2], 0) / g.length;
  const voices = parts.sort((a, b) => mean(b) - mean(a));
  const length = Math.max(...voices.flat().map((n) => n[0] + n[1]));
  const barTicks = 4 * TPQ;
  const bars = Array.from({ length: Math.ceil(length / barTicks) }, (_, i) => ({ n: i + 1, on: i * barTicks }));
  const { entries, cadences } = contrapunctusAnalysis(voices, spell, bars, length);
  return {
    id: "bwv1080-14",
    kind: "fugue",
    book: 0,
    number: 14,
    title: "Contrapunctus XIV (unfinished)",
    key: "d",
    bwv: "1080",
    credit: "MUTOPIA PROJECT · TYPESET BY ARNAUD GOSSART FROM BREITKOPF & HÄRTEL 1885 · PUBLIC DOMAIN",
    source: "https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=766",
    meter: "4/4",
    tpq: TPQ,
    length,
    barTicks,
    bars,
    voiceNames: NAMES_BY_COUNT[4],
    voices,
    entries,
    keys: entries.map((e) => ({ on: e.on, key: e.key })),
    spell,
    sections: [{ name: "Whole", fromBar: 1, toBar: bars.length, from: 0, to: length }],
    cadences,
    countersubject: [],
  };
}

/**
 * D189: the entries of Contrapunctus XIV's three subjects, found in the notes as the WTC's are
 * (src/wtc/fugue.ts, src/wtc/subjects.ts). The first subject: the bass's opening as far as the
 * tenor's answer follows it, its entries found by its head and by the answer's (the answer is
 * tonal: A D for D A), upright and inverted. The second and third: the recurring figures that
 * first enter at b. 114 (the running second subject, the alto's F4 on beat 2) and b. 193 (the
 * third, B-A-C-H, the tenor's B♭3 on beat 3), the bars the music audit of 22 October 2026 gives
 * (item 6) and the notes confirm; the plan of three sections, each opening with a new subject,
 * the third combining all three, is the usual description (for one, Wolff, "The Last Fugue:
 * Unfinished?", 1991). Their shapes and all their statements are read from the notes. In
 * augmentation or diminution none is found.
 */
function contrapunctusAnalysis(voices: Note[][], spell: Record<number, string>, bars: { n: number; on: number }[], length: number) {
  const wp: WtcPiece = {
    id: "bwv1080-14",
    book: 0,
    number: 14,
    kind: "fugue",
    key: "D",
    mode: "minor",
    bwv: "1080",
    meter: "4/4",
    voices: voices.map((v) => v.map(([on, dur, midi]) => [on, dur, spell[midi], 0])),
    bars,
    length,
  };
  const { subject, answer } = subjectAndAnswer(wp);
  const midi = (pitch: string) => parsePitch(pitch).midi;
  const span = (ns: { on: number; dur: number }[]) => ns[ns.length - 1].on + ns[ns.length - 1].dur - ns[0].on;
  const answerLevel = midi(answer[0].pitch) - midi(subject[0].pitch);
  const raw: RawEntry[] = [];
  for (const [model, level] of [
    [subject, 0],
    [answer, answerLevel],
  ] as const) {
    for (const e of findEntriesByHead(wp, [...model]).entries) {
      // An entry found by both the subject's head and the answer's is one entry.
      if (raw.some((r) => r.voice === e.voice && Math.abs(r.on - e.on) < span(subject))) continue;
      raw.push({ voice: e.voice, on: e.on, len: span(subject), shift: midi(e.pitch) - midi(model[0].pitch) + level, inverted: e.form === "inversion", scale: 1, theme: 1 });
    }
  }
  laterSubjects(wp, subject, answer, [114, 193]).forEach((ls, k) => {
    const first = midi(wp.voices[ls.occurrences[0].voice].find((n) => n[0] === ls.occurrences[0].on)![2]);
    for (const o of ls.occurrences) {
      const at = wp.voices[o.voice].find((n) => n[0] === o.on);
      if (at) raw.push({ voice: o.voice, on: o.on, len: o.end - o.on, shift: midi(at[2]) - first, inverted: false, scale: 1, theme: k + 2 });
    }
  });
  const piece = { tpq: TPQ, meter: "4/4", bars, length, voices, key: "d" };
  const speller = keySpeller(Object.values(spell));
  // D707: the entries are the Art of Fugue's table's (data/touch/aof-entries.txt), the finders' above only offered to it.
  const ex = parseExpert(readFileSync(fileURLToPath(new URL("../../data/touch/aof-entries.txt", import.meta.url)), "utf8"), (id) =>
    id === "bwv1080-14" ? 4 : (JSON.parse(readFileSync(fileURLToPath(new URL("../../data/touch/more-bach.json", import.meta.url)), "utf8")) as { id: string; voices: unknown[] }[]).find((x) => x.id === id)?.voices.length ?? 0,
  ).get("bwv1080-14");
  if (ex) {
    const res = placeExpert({ tpq: TPQ, barTicks: 4 * TPQ, length, bars, voices }, ex, raw);
    if (res.unplaced.length) throw new Error(`bwv1080-14: table entries not found in the notes: ${res.unplaced.map((u) => u.line).join(" | ")}`);
    raw.splice(0, raw.length, ...res.placed.map((x) => x.raw));
  }
  return { entries: buildEntries(piece, raw, speller), cadences: findCadences(piece, speller, false) };
}

for (const f of [...preludes, ...fugues]) homeward(f);

/**
 * D363: each fugue's voice made one line, after every reading above (entries, cadences, countersubject,
 * keys: read from the notes as the encoding has them, unchanged): the notes of a split spine sounding
 * with the line (a brief divisi, a final chord's notes ending apart, I/20's last bars) go to a band-only
 * voice of its own, sounding as its parent (TouchFugue.bandVoices; tools/touch/divisi.ts).
 */
const subsOf = new Map(corpus.map((p) => [p.id, p.voices]));
for (const f of fugues as { id: string; voices: Note[][]; entries: { voice: number; notes: [number, number, number, number][] }[]; bandVoices?: { of: number; notes: Note[] }[] }[]) {
  const raw = subsOf.get(f.id)!;
  const subject = raw.map((_, vi) => new Set(f.entries.filter((e) => e.voice === vi).flatMap((e) => e.notes.filter((n) => n[3] === 0).map((n) => `${n[0]}:${n[2]}`))));
  const split = raw.map((v, vi) =>
    splitDivisi(
      v.filter(([, dur]) => dur > 0).map(([on, dur, pitch, sub]) => {
        const sp = parsePitch(pitch);
        return { n: [on, dur, sp.midi, sp.diatonic] as Note, sub };
      }),
      vi === raw.length - 1,
      subject[vi],
    ),
  );
  if (!split.some((s) => s.band.length || s.unisons)) continue;
  const order = (a: Note, b: Note) => a[0] - b[0] || b[2] - a[2];
  f.voices = split.map((s) => s.main.sort(order));
  const band = split.map((s, of) => ({ of, notes: s.band.sort(order) })).filter((b) => b.notes.length);
  if (band.length) f.bandVoices = band;
  // An entry's notes are its voice's: those now the band's (the other sub-line's, never the subject's own) leave it.
  for (const e of f.entries) {
    const line = new Set(f.voices[e.voice].map((n) => `${n[0]}:${n[1]}:${n[2]}`));
    e.notes = e.notes.filter((n) => line.has(`${n[0]}:${n[1]}:${n[2]}`));
  }
}

const out = [...preludes, ...fugues, contrapunctus()].sort((a, b) => (a.book || 9) - (b.book || 9) || a.number - b.number || (a.kind === "prelude" ? -1 : 1));

const dir = fileURLToPath(new URL("../../data/touch/", import.meta.url));
mkdirSync(dir, { recursive: true });
writeFileSync(`${dir}pieces.json`, JSON.stringify(out) + "\n");
// D493: the experts' entries as placed, with their sources (docs/wtc/entries/expert-entries.json).
{
  const doc: Record<string, unknown> = {};
  for (const f of fugues) {
    const x = expertOut[f.id];
    if (!x) continue;
    const beatOf = (on: number) => {
      const b = [...f.bars].reverse().find((y) => y.on <= on) ?? f.bars[0];
      return { bar: on < b.on ? b.n - 1 : b.n, q: Math.round(((on - (on < b.on ? b.on - f.barTicks : b.on)) / TPQ) * 100) / 100 };
    };
    doc[f.id] = {
      title: f.title,
      sources: x.fugue.sources,
      subjects: x.fugue.multi ? Math.max(...x.placed.map((pl) => pl.expert.theme)) : 1,
      entries: f.entries.map((e) => {
        const pl = x.placed.find((y) => y.raw.voice === e.voice && y.raw.on === e.on)!;
        const ee = pl.expert;
        const at = beatOf(e.on);
        return {
          bar: at.bar,
          beat: at.q,
          voice: f.voiceNames[e.voice],
          key: e.key,
          role: ee.answer ? "answer" : "subject",
          subject: ee.theme,
          form: [ee.inverted && "inverted", ee.scale === 2 && "augmented", ee.scale === 0.5 && "diminished", ee.partial && "partial", ee.modified && "modified"].filter(Boolean),
          notes: e.notes.length,
          sources: ee.sources,
          ...(ee.note ? { note: ee.note } : {}),
          placed: pl.how,
          fit: Math.round(pl.fit * 100) / 100,
        };
      }),
      unplaced: x.unplaced.map((u) => u.line),
      disagreements: x.fugue.disagreements,
    };
  }
  const edir = fileURLToPath(new URL("../../docs/wtc/entries/", import.meta.url));
  mkdirSync(edir, { recursive: true });
  writeFileSync(`${edir}expert-entries.json`, JSON.stringify(doc, null, 1) + "\n");
}
const notes = out.reduce((s, f) => s + f.voices.reduce((t, v) => t + v.length, 0), 0);
console.log(`wrote data/touch/pieces.json: ${out.length} pieces, ${notes} notes, ${out.reduce((s, f) => s + f.sections.length, 0)} sections`);
for (const f of out.slice(0, 4)) console.log(`  ${f.id} ${f.voiceNames.join("/")}; sections ${f.sections.map((s) => `${s.fromBar}-${s.toBar}`).join(" ")}; keys ${f.keys.map((k) => k.key).join(" ")}`);
