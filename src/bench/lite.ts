/**
 * D237, the minimal published page (play.html): Book I's pairs as a grid of cards, prelude and fugue
 * both open from the start. The tiers by the fugue's stars (tiers.ts) appear one after another as
 * pieces are FINISHED (played to the end without the crowd leaving; preludes and fugues both count):
 * INTERMEDIATE after 5 EASY pieces, HARD after 5 INTERMEDIATE, the BOSS (I/24) after all the others.
 * Kept on the device under its own key (`tb-lite-v1`), apart from the bench's progress: the pieces
 * finished, the modes whose one-line instruction has been seen, and the volume.
 */
import { tierFugues, tierOf, TIER_ORDER, type Tier } from "./tiers.ts";
import { detectedPlatform, platformOf, type PlatformPref } from "./home.ts";
import { unlocked } from "./unlock.ts";
import type { Platform } from "./protos.ts";
import { STRONG_SIDE } from "../touch/touch-expr.ts";
import { CHORALE_INDEX, fugueById, MORE_INDEX, type Collection, type TouchFugue } from "../touch/fugue.ts";
import { defaultVoice } from "./flow.ts";
import { difficultyOf } from "./difficulty.ts";

/**
 * D340 (WTC 1.54): play.html's tabs: BOOK I, BOOK II, MORE BACH (the Art of Fugue, the Musical
 * Offering's ricercars, the Inventions, the Sinfonias, the Concerto for Two Violins: tools/touch/more-bach.ts)
 * and CHORALES (Bach's 370 four-part chorales: tools/touch/chorales.ts).
 */
export type LiteTab = "I" | "II" | "AOF" | "INV" | "GOLD" | "MORE" | "CHORALES";
export const LITE_TABS: readonly [LiteTab, string][] = [
  ["I", "WTC BOOK I"],
  ["II", "WTC BOOK II"],
  // D727: THE ART OF FUGUE, its own tab for everyone (out of MORE BACH), a grid of tiles as the books'.
  ["AOF", "THE ART OF FUGUE"],
  // D750: THE INVENTIONS AND SINFONIAS, the same (out of MORE BACH).
  ["INV", "INVENTIONS AND SINFONIAS"],
  // D867: THE GOLDBERG VARIATIONS, the same (out of MORE BACH; the owner: "I also want to upgrade goldbach variations to the main game, it is very cool").
  ["GOLD", "GOLDBERG VARIATIONS"],
  ["MORE", "MORE BACH"],
  ["CHORALES", "CHORALES"],
];
/** D343: the tabs play.html shows: Book I alone for the friends (no tab bar), all four once unlocked (unlock.ts). D382: Book I and II once every Book I fugue is finished. */
/**
 * D727: THE ART OF FUGUE open to everyone once its tiles are dressed (the studio's names, pictures and worlds
 * for its twenty pieces): until then only behind the unlock, as MORE BACH was. Flip when their work lands.
 */
export const AOF_FOR_ALL = true;
/** D750: THE INVENTIONS AND SINFONIAS open to everyone once the studio's setting and Instruments' sounds land; until then behind the unlock. */
export const INV_FOR_ALL = true;
/** D867: THE GOLDBERG VARIATIONS open to everyone. */
export const GOLD_FOR_ALL = true;
export const liteTabs = (): readonly [LiteTab, string][] => (unlocked() ? LITE_TABS : LITE_TABS.filter(([t]) => t === "I" || (t === "II" && bookTwoOpen()) || (t === "AOF" && AOF_FOR_ALL) || (t === "INV" && INV_FOR_ALL) || (t === "GOLD" && GOLD_FOR_ALL)));

/** D382: Book I's 24 fugues, each of which must be finished (played to its end, any grade) to open Book II. */
export const BOOK_ONE_FUGUES: readonly string[] = Array.from({ length: 24 }, (_, i) => `wtc1f${String(i + 1).padStart(2, "0")}`);
/** D382: Book II earned on this device: every Book I fugue finished (lite.ts `beaten`, whatever the grade). */
export const bookTwoEarned = (beaten: readonly string[] = readLite().beaten): boolean => {
  const won = new Set(beaten);
  return BOOK_ONE_FUGUES.every((id) => won.has(id));
};
/** D382: Book II open on play.html: earned, or everything unlocked by the owner's passphrase (unlock.ts). */
// D489 (the owner: "make sure that Book II is available from the beginning"): open from the start; D382's gate retired.
export const bookTwoOpen = (_beaten?: readonly string[]): boolean => true;
/** D382: the selection's note for a Book II just earned: shown until seen (kept in `seen` under this id). */
export const BOOK_TWO_SEEN = "book2-open";
// D489: Book II open from the start, so there is no "just earned" note.
export const bookTwoNews = (_st: Pick<LiteState, "beaten" | "seen"> = readLite()): boolean => false;
/** D340: the MORE BACH tab's sections, in order, each its pieces (Contrapunctus 14, the unfinished fugue of pieces.json, closes the Art of Fugue). */
/** D1131: a section's id: a collection, or a folder made of pieces taken from one ("organpf": BWV 582 from FANTASIAS AND FUGUES). */
export type SectionId = Collection | "organpf" | `suite${number | "1006a"}`;
/**
 * D2168: pieces probably not by Bach, set aside for the time being (the owner, 2 Jan 2027): listed nowhere, so not in MORE BACH, its search,
 * NEXT or the Atlas. Their notes and sources stay in the repository; to bring one back, take it off this list.
 * BWV 693 (J. G. Walther), 723 and 751 (probably J. M. Bach), 568 (doubtful: Williams), 925 and 931 (perhaps Wilhelm Friedemann Bach).
 */
export const SET_ASIDE: readonly string[] = ["bwv693", "bwv723", "bwv751", "bwv568", "bwv925", "bwv931"];
const LISTED = MORE_INDEX.filter(([f]) => !SET_ASIDE.includes(f));
/** D1540: the keyboard suites of batch 1 (BWV 806-811, 812-815, 817, 825-830), one folder each, developer view only; the movements are taken by id prefix. */
const SUITES_B1: readonly (readonly [number | "1006a", string])[] = [
  [806, "ENGLISH SUITE 1"], [807, "ENGLISH SUITE 2"], [808, "ENGLISH SUITE 3"], [809, "ENGLISH SUITE 4"], [810, "ENGLISH SUITE 5"], [811, "ENGLISH SUITE 6"],
  [812, "FRENCH SUITE 1"], [813, "FRENCH SUITE 2"], [814, "FRENCH SUITE 3"], [815, "FRENCH SUITE 4"], [817, "FRENCH SUITE 6"],
  [971, "ITALIAN CONCERTO"], [910, "TOCCATA F♯ MINOR"], [994, "APPLICATIO"], [997, "LUTE SUITE 997"], [999, "LUTE PRELUDE 999"], [1042, "VIOLIN CONCERTO IN E"], [1047, "BRANDENBURG 2"], [1014, "VIOLIN SONATA 1014"], [1015, "VIOLIN SONATA 1015"],
  // D1700: the organ trio sonatas (batch 3, ALL-BACH-PLAN stage 3), one work each; BWV 528 and 529 first (Mutopia), the others as sources are found.
  [525, "TRIO SONATA 1"], [526, "TRIO SONATA 2"], [527, "TRIO SONATA 3"], [528, "TRIO SONATA 4"], [529, "TRIO SONATA 5"], [530, "TRIO SONATA 6"], [1039, "TRIO SONATA (FLUTES)"], [1002, "PARTITA 1 (VIOLIN)"], [1001, "SONATA 1 (VIOLIN)"], [1003, "SONATA 2 (VIOLIN)"], [1004, "PARTITA 2 (VIOLIN)"], [1005, "SONATA 3 (VIOLIN)"], [1006, "PARTITA 3 (VIOLIN)"], ["1006a", "SUITE 1006a (KEYBOARD)"], [1000, "LUTE FUGUE 1000"], [1027, "GAMBA SONATA 1027"], [1007, "SUITE 1 (CELLO)"], [1008, "SUITE 2 (CELLO)"], [1009, "SUITE 3 (CELLO)"], [1010, "SUITE 4 (CELLO)"], [1011, "SUITE 5 (CELLO)"], [1012, "SUITE 6 (CELLO)"], [1030, "FLUTE SONATA 1030"], [1017, "VIOLIN SONATA 1017"],
  [831, "FRENCH OVERTURE"], [825, "PARTITA 1"], [826, "PARTITA 2"], [827, "PARTITA 3"], [828, "PARTITA 4"], [829, "PARTITA 5"], [830, "PARTITA 6"],
];
const SECTION_OF: readonly (readonly [SectionId, string] | readonly [SectionId, string, readonly string[]])[] = [
  ["aof", "ART OF FUGUE"],
  ["mo", "MUSICAL OFFERING"],
  ["inv", "INVENTIONS"],
  ["sin", "SINFONIAS"],
  // D751: the Four Duets of Clavier-Übung III, BWV 802-805 (Duet 4 held until its notes are checked: bach-duets/SOURCE.md).
  ["duet", "FOUR DUETS"],
  // D753: single keyboard works (the Chromatic Fugue, BWV 903; D754: the Fugue on a Theme by Albinoni, BWV 951; D755: the Fantasia and unfinished Fugue in C minor, BWV 906; D756: the Prelude, Fugue and Allegro in E-flat, BWV 998).
  ["keyboard", "FANTASIAS AND FUGUES"],
  // D1101: the little preludes (developer view only: the MORE tab is behind the unlock), the first the Prelude in G minor, BWV 930.
  ["little", "LITTLE PRELUDES"],
  // D1109, D1120: the Schübler Chorales, BWV 645-650, real names; D1142: for players (registration B), inside ORGAN.
  ["schuebler", "SCHÜBLER CHORALES"],
  // D1114-D1116, D1154: the Orgelbüchlein in Bach's order by church season (Advent, Christmas, New Year, Candlemas so far; the other seasons follow), so the section is named for the book, not a season.
  ["orgel", "ORGELBÜCHLEIN"],
  ["leipzig", "LEIPZIG CHORALES"],
  // D1853: the stray organ chorales (Kirnberger, Neumeister and the rest), inside ORGAN, MORE only and provisional.
  ["ochorale", "ORGAN CHORALES"],
  // D1129, D1131: Clavier-Übung III (the German Organ Mass), inside ORGAN (listed there first, MORE_AREAS); the St Anne prelude and fugue, BWV 552/1 and 552/2 (D1144: the prelude first, by its place in the book).
  ["cu3", "CLAVIER-ÜBUNG III"],
  // D1131: the organ's free works (the preludes and fugues; for now the Passacaglia and Fugue, BWV 582, D1127), inside ORGAN.
  ["organpf", "PRELUDES AND FUGUES", ["bwv582"]],
  // D1155: the organ fugues (BWV 537, 542, 543, 544, 578, the first slice: docs/research/ORGAN-FUGUES.md), real names, inside ORGAN.
  ["ofugue", "ORGAN FUGUES"],
  // D757: the Goldberg Variations, BWV 988 (in MORE BACH first, the owner: "If I like it, it'll be promoted").
  ["goldberg", "GOLDBERG VARIATIONS"],
  // D1085: the keyboard suites (developer view only: the MORE tab is behind the unlock), the first French Suite 5, BWV 816.
  ["suite", "FRENCH SUITE 5", LISTED.filter(([f]) => f.startsWith("bwv816-")).map(([f]) => f)],
  ...SUITES_B1.map(([n, t]): readonly [SectionId, string, readonly string[]] => [`suite${n}`, t, LISTED.filter(([f]) => f === `bwv${n}` || f.startsWith(`bwv${n}-`)).map(([f]) => f)]),
  ["concerto", "CONCERTO"],
  // D348: BWV 1052-1058 and 1060-1065, every movement (D351: and BWV 1059 as a reconstruction) (tools/touch/concertos.ts; MuseScore editions, CC0).
  ["hconcerto", "HARPSICHORD CONCERTOS"],
  // D341: the motet BWV 228 and the cantata BWV 54 (IMSLP editions, non-commercial licences).
  ["motet", "MOTET"],
  ["cantata", "CANTATA"],
  // D1089: the Mass in B minor (BWV 232), developer view only; Kyrie II first (the other movements follow).
  ["mass", "MASS IN B MINOR"],
];
const TAKEN = new Set(SECTION_OF.flatMap((x) => x[2] ?? []));
export const MORE_SECTIONS: readonly { id: SectionId; title: string; ids: string[] }[] = SECTION_OF.map(([id, title, take]) => ({
  id,
  title,
  ids: take ? LISTED.filter(([f]) => take.includes(f)).map(([f]) => f) : [...LISTED.filter(([f, c]) => c === id && !TAKEN.has(f)).map(([f]) => f), ...(id === "aof" ? ["bwv1080-14"] : [])],
}));
/**
 * D1131: areas of the MORE tab whose contents are folders: ORGAN holds the organ works, each collection a sub-folder,
 * in the owner's order (CLAVIER-ÜBUNG III, the Schübler chorales, the Orgelbüchlein, the preludes and fugues). An area
 * is listed where its first section stands in SECTION_OF; a sub-folder with no pieces yet is not shown.
 */
export const MORE_AREAS: readonly { id: string; title: string; sections: readonly SectionId[] }[] = [{ id: "organ", title: "ORGAN", sections: ["cu3", "schuebler", "orgel", "leipzig", "ochorale", "organpf", "ofugue"] }];
/** D1131: the area a section sits in, if any. */
export const areaOf = (section: SectionId) => MORE_AREAS.find((a) => a.sections.includes(section)) ?? null;
/** D1131: the MORE tab's section a piece is listed in (not the sections with their own tabs). */
export const moreSectionOf = (id: string) => MORE_SECTIONS.find((x) => !OWN_TAB_SECTIONS.includes(x.id) && x.ids.includes(id)) ?? null;
// D343: from the index (the notes load on demand: fugue.ts loadExtras).
export const CHORALE_IDS: readonly string[] = CHORALE_INDEX;
/** D727: THE ART OF FUGUE's twenty pieces in the edition's order (Contrapuncti 1–11, 12 and 13 rectus and inversus, the four canons, the unfinished 14). */
export const AOF_IDS: readonly string[] = MORE_SECTIONS.find((s) => s.id === "aof")?.ids ?? [];
/** D750: the two-part Inventions 1–15, then the three-part Sinfonias 1–15 (BWV 772–801), in Bach's order. */
export const INV_IDS: readonly string[] = [...(MORE_SECTIONS.find((s) => s.id === "inv")?.ids ?? []), ...(MORE_SECTIONS.find((s) => s.id === "sin")?.ids ?? [])];
/** D750: the MORE BACH sections that have a tab of their own (not listed under MORE BACH). */
/** D757: the Goldberg's Aria and thirty variations, in Bach's order (a MORE BACH section; NEXT among them, from Variation 30 back to the Aria). */
export const GOLD_IDS: readonly string[] = MORE_SECTIONS.find((s) => s.id === "goldberg")?.ids ?? [];
export const OWN_TAB_SECTIONS: readonly string[] = ["aof", "inv", "sin", "goldberg"];
const EXTRA = new Set([...MORE_SECTIONS.flatMap((s) => s.ids), ...CHORALE_IDS]);
/** D340: a piece of the MORE BACH or CHORALES tab. */
export const liteExtra = (id: string): boolean => EXTRA.has(id);
/** D340: the tab a piece is listed under. */
export const liteTabOf = (id: string): LiteTab => (CHORALE_IDS.includes(id) ? "CHORALES" : AOF_IDS.includes(id) ? "AOF" : INV_IDS.includes(id) ? "INV" : GOLD_IDS.includes(id) ? "GOLD" : EXTRA.has(id) ? "MORE" : id.startsWith("wtc2") ? "II" : "I");
/** D340: what NEXT follows a piece with: its own tab's list. */
export function liteNextOrder(id: string, fuguesOnly = false): string[] {
  // D980: after a prelude, its fugue, in the same world (an offer, not a lock).
  if (/^wtc[12]p\d\d$/.test(id)) return [id, id.replace("p", "f")];
  const tab = liteTabOf(id);
  // D343: Book I's last fugue ends the list for the friends (Book II behind the unlock; D382: or once earned).
  // D1131: inside an area (ORGAN), NEXT stays within the sub-folder.
  return tab === "CHORALES" ? [...CHORALE_IDS] : tab === "AOF" ? [...AOF_IDS] : tab === "INV" ? [...INV_IDS] : tab === "GOLD" ? [...GOLD_IDS] : tab === "MORE" && moreSectionOf(id) && areaOf(moreSectionOf(id)!.id) ? [...moreSectionOf(id)!.ids] : tab === "MORE" ? MORE_SECTIONS.filter((s) => !OWN_TAB_SECTIONS.includes(s.id)).flatMap((s) => s.ids) : liteAll(fuguesOnly).filter((x) => x.startsWith("wtc1") || bookTwoOpen());
}

/**
 * D371 (Mario and Luigi's report, 2, D's NEXT ribbon on the grid of 24): the piece a player is pointed
 * to next among `ids` (a tab's, in Bach's order): the first not yet finished. None on the first visit
 * (nothing played, no lesson done: the TUTORIAL glows instead) or once every one is finished.
 */
export function liteSuggested(ids: readonly string[], beaten: ReadonlySet<string> | readonly string[], firstVisit = false): string | null {
  if (firstVisit) return null;
  const won = beaten instanceof Set ? beaten : new Set(beaten as readonly string[]);
  return ids.find((id) => !won.has(id)) ?? null;
}
/** D371: the selection's first visit: no piece finished and no lesson of the tutorial done. */
export const liteFirstVisit = (beaten: readonly string[], lessonsDone: number): boolean => beaten.length === 0 && lessonsDone === 0;

/**
 * D263: the minimal page's platform: as detected, or as chosen in its ⚙ (MOBILE · COMPUTER, kept on the
 * device); on a phone only the fugues (the owner: "eliminate all preludes from mobile mode ... the fugues
 * are much more interesting. We should focus on LADDER mobile").
 */
export const LITE_PLATFORM_KEY = "tb-lite-platform";
export function litePlatformPref(): PlatformPref {
  try {
    const v = localStorage.getItem(LITE_PLATFORM_KEY);
    return v === "mobile" || v === "computer" ? v : "auto";
  } catch {
    return "auto";
  }
}
export function saveLitePlatform(p: PlatformPref) {
  try {
    if (p === "auto") localStorage.removeItem(LITE_PLATFORM_KEY);
    else localStorage.setItem(LITE_PLATFORM_KEY, p);
  } catch {
    /* this visit only */
  }
}
/**
 * D343: play.html plays only on phones and tablets (a computer is shown MOBILE ONLY), so always the phone's
 * modes; once unlocked (unlock.ts) as detected or as chosen in ⚙ PLAY ON, as before.
 */
export const litePlatform = (): Platform => (unlocked() ? platformOf(litePlatformPref(), detectedPlatform()) : "mobile");
/** D263: where a new player starts: Prelude 1 on a computer, Fugue 1 on a phone (no preludes there). */
export const startHere = (fuguesOnly: boolean): string => (fuguesOnly ? "wtc1f01" : START_HERE);

export const LITE_KEY = "tb-lite-v1";

export interface LiteState {
  /** The pieces finished (preludes and fugues, by id). */
  beaten: string[];
  /** The modes whose instruction line has been shown and played past. */
  seen: string[];
  /** The sound's volume, 0..1. */
  volume: number;
  /** D265: the best grade each piece was finished with. */
  best: Record<string, string>;
  /** D268: the best final score each piece was finished with. */
  scores: Record<string, number>;
  /** D337: the judging each best grade in `best` was earned under (JUDGING; one without was earned before 1.52, moved to bestOld). */
  bestV: Record<string, string>;
  /** D337: the judging each best score in `scores` was made under. */
  scoresV: Record<string, string>;
  /** D337: the best grades earned before WTC 1.52 (judged otherwise: kept, shown apart, "before 1.52"). */
  bestOld: Record<string, string>;
  /** D337: the best scores made before WTC 1.52. */
  scoresOld: Record<string, number>;
  /** D356: a WTC fugue's best grade at SLOW (kept apart: never its best, never what opens its tempo). */
  slowBest: Record<string, string>;
  /** D356: a WTC fugue's best score at SLOW (kept apart). */
  slowScores: Record<string, number>;
}

/**
 * D337 (WTC 1.52): the game's judging became B+ · PREPARED (mechanics.ts MECH_DEFAULTS), so a best made
 * before is no longer comparable: each best is kept with the judging it was made under; those from
 * before (none named) are kept apart as "before 1.52", never deleted, and the new best is counted afresh.
 */
export const JUDGING = "2.16";
export const BEFORE_JUDGING = "BEFORE 2.16";
/** D445: a best score is kept per piece and voice (one voice of a fugue may be worth more than another). */
export const scoreKey = (piece: string, voice: number) => `${piece}@${voice}`;
/** D445: a piece's best score in a voice, or (no voice given) its best in any voice. */
export function bestScore(scores: Readonly<Record<string, number>>, piece: string, voice?: number): number | undefined {
  if (voice !== undefined) return scores[scoreKey(piece, voice)];
  const all = Object.entries(scores).filter(([k]) => k === piece || k.startsWith(`${piece}@`)).map(([, n]) => n);
  return all.length ? Math.max(...all) : undefined;
}

/** D265: a piece's sound can be changed once it is finished with a high enough grade (D417: B or better); before, its own. */
// D417 (the owner: "all unlocks for each fugue are opened upon completing it with score B instead of A, otherwise it's too difficult").
export const SOUND_UNLOCK_GRADES = ["S", "A", "B"];
// D337: a grade earned before 1.52 still unlocks (what was earned stays earned).
// D863: no locks for now (the owner: "Let's not do any lock unlock progression for the time being"): every sound open.
export const soundUnlocked = (_id: string, _st?: LiteState): boolean => true;
export const soundEarnedOld = (id: string, st: LiteState = readLite()): boolean => SOUND_UNLOCK_GRADES.includes(st.best[id] ?? "") || SOUND_UNLOCK_GRADES.includes(st.bestOld[id] ?? "");
const RANK = ["D", "C", "B", "A", "S"];
/** D356: a WTC fugue's tempo (SLOW · DEFAULT · FAST) opens with its sound (D417: B or better). */
export const tempoEarned = soundUnlocked;

export function readLite(): LiteState {
  try {
    const v = localStorage.getItem(LITE_KEY);
    const o = v ? (JSON.parse(v) as Partial<LiteState>) : {};
    const strings = (x: unknown) => (x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([, g]) => typeof g === "string")) : {}) as Record<string, string>;
    const numbers = (x: unknown) => (x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([, n]) => typeof n === "number" && Number.isFinite(n))) : {}) as Record<string, number>;
    const best = strings(o.best);
    const scores = numbers(o.scores);
    const bestV = strings(o.bestV);
    const scoresV = strings(o.scoresV);
    const bestOld = strings(o.bestOld);
    const scoresOld = numbers(o.scoresOld);
    const slowBest = strings(o.slowBest);
    const slowScores = numbers(o.slowScores);
    // D337: a best made under another judging is kept apart (written back with the next change). D445: the
    // scoring redesigned (2.13): every best from before it joins them, the better of the two kept.
    for (const [id, g] of Object.entries(best)) if (bestV[id] !== JUDGING) (RANK.indexOf(g) > RANK.indexOf(bestOld[id] ?? "") && (bestOld[id] = g), delete best[id], delete bestV[id]);
    for (const [id, n] of Object.entries(scores)) if (scoresV[id] !== JUDGING) {
      const piece = id.split("@")[0];
      if (n > (scoresOld[piece] ?? -1)) scoresOld[piece] = n;
      delete scores[id];
      delete scoresV[id];
    }
    return {
      beaten: Array.isArray(o.beaten) ? o.beaten.filter((x) => typeof x === "string") : [],
      seen: Array.isArray(o.seen) ? o.seen.filter((x) => typeof x === "string") : [],
      volume: typeof o.volume === "number" && o.volume >= 0 && o.volume <= 1 ? o.volume : 1,
      best,
      scores,
      bestV,
      scoresV,
      bestOld,
      scoresOld,
      slowBest,
      slowScores,
    };
  } catch {
    return { beaten: [], seen: [], volume: 1, best: {}, scores: {}, bestV: {}, scoresV: {}, bestOld: {}, scoresOld: {}, slowBest: {}, slowScores: {} };
  }
}
export function writeLite(patch: Partial<LiteState>): LiteState {
  const next = { ...readLite(), ...patch };
  try {
    localStorage.setItem(LITE_KEY, JSON.stringify(next));
  } catch {
    /* no storage: this visit only */
  }
  return next;
}

/**
 * D264: every piece open from the start (the owner: "All fugues unlocked from the start, but each card
 * has the color of its difficulty, and also says EASY in green, or NORMAL yellow, HARD in red"): Book I
 * in Bach's order, each pair's prelude then its fugue (on a phone the fugues only).
 */
export const liteAll = (fuguesOnly = false): string[] =>
  [
    ...Array.from({ length: 24 }, (_, i) => String(i + 1).padStart(2, "0")).flatMap((n) => (fuguesOnly ? [`wtc1f${n}`] : [`wtc1p${n}`, `wtc1f${n}`])),
    // D275: then Book II's fugues.
    ...Array.from({ length: 24 }, (_, i) => `wtc2f${String(i + 1).padStart(2, "0")}`),
  ];
/** D264: a piece's difficulty as its card shows it (its fugue's tier): EASY green, NORMAL yellow, HARD red (the BOSS among the hard). */
export const LITE_LEVELS = { EASY: { label: "EASY", ink: "#5fdc6a" }, NORMAL: { label: "NORMAL", ink: "#e8c94a" }, HARD: { label: "HARD", ink: "#ec5a4a" } } as const;
const extraLevels = new Map<string, { label: string; ink: string }>();
/**
 * D1337: the stars of a piece whose notes are in, by difficulty.ts; null where they are not (in the browser build the WTC's pieces begin as light
 * stubs without `voices`, D1054; the computer's grid lists the preludes before their notes arrive: `difficultyOf` read `.length` of undefined and the page
 * went blank). The caller then shows the paired fugue's tier, not remembered, until the notes are in.
 */
export function measuredLevel(f: { voices?: unknown; card?: TouchFugue["card"] }, id: string): { label: string; ink: string } | null {
  // D2106: MORE BACH's and the CHORALES' stubs carry their stars.
  if (!f.card && !Array.isArray(f.voices)) return null;
  const hit = extraLevels.get(id);
  if (hit) return hit;
  const s = f.card?.stars ?? difficultyOf(f as TouchFugue).stars;
  const lv = s <= 2 ? LITE_LEVELS.EASY : s === 3 ? LITE_LEVELS.NORMAL : LITE_LEVELS.HARD;
  extraLevels.set(id, lv);
  return lv;
}
const tierLevel = (id: string) => {
  const t = tierOf(id);
  return t === "EASY" ? LITE_LEVELS.EASY : t === "INTERMEDIATE" ? LITE_LEVELS.NORMAL : LITE_LEVELS.HARD;
};
export function liteLevel(id: string): { label: string; ink: string } {
  // D340: the MORE BACH and CHORALES tabs' pieces by their own stars (difficulty.ts, measured as the WTC's: ★–★★ EASY, ★★★ NORMAL, more HARD).
  if (liteExtra(id)) return measuredLevel(fugueById(id), id) ?? LITE_LEVELS.NORMAL;
  // D980: a WTC prelude by its own stars (difficulty.ts, PRELUDE_STAR_CUTS; I/5 and I/21 at the slow tempo they are
  // played at), no longer its fugue's tier. D1337: its fugue's tier until its notes are in.
  if (/^wtc[12]p\d\d$/.test(id)) return measuredLevel(fugueById(id), id) ?? tierLevel(id.replace(/p(\d\d)$/, "f$1"));
  return tierLevel(id);
}

/** A tier's cards, in Bach's order, each pair's prelude then its fugue. */
export const litePieces = (t: Tier, fuguesOnly = false): string[] => tierFugues(t).flatMap((f) => (fuguesOnly ? [f] : [f.replace(/^wtc1f/, "wtc1p"), f]));

/** Pieces finished in a tier that show the next one (the BOSS: every other piece). */
export const LITE_STEP = 5;

/** How many more pieces must be finished to show a tier (0: its condition met). */
export function liteToGo(t: Tier, beaten: ReadonlySet<string>, fuguesOnly = false): number {
  const i = TIER_ORDER.indexOf(t);
  if (i <= 0) return 0;
  const left = (ids: string[]) => ids.filter((id) => !beaten.has(id)).length;
  if (t === "BOSS") return left(TIER_ORDER.filter((x) => x !== "BOSS").flatMap((x) => litePieces(x, fuguesOnly)));
  const before = litePieces(TIER_ORDER[i - 1], fuguesOnly);
  return Math.max(0, LITE_STEP - (before.length - left(before)));
}

/** The tiers shown, in order (each needs the one before it shown). */
export function liteTiers(beaten: ReadonlySet<string>, fuguesOnly = false): Tier[] {
  const out: Tier[] = [];
  for (const t of TIER_ORDER) {
    if (liteToGo(t, beaten, fuguesOnly) > 0) break;
    out.push(t);
  }
  return out;
}

/** The cards shown, in the grid's order. */
export const liteOrder = (beaten: ReadonlySet<string>, fuguesOnly = false): string[] => liteTiers(beaten, fuguesOnly).flatMap((t) => litePieces(t, fuguesOnly));

/** "5 MORE TO UNLOCK INTERMEDIATE"; empty once every tier is shown. */
export function liteLine(beaten: ReadonlySet<string>, fuguesOnly = false): string {
  const shown = liteTiers(beaten, fuguesOnly);
  const t = TIER_ORDER.find((x) => !shown.includes(x));
  return t ? `${liteToGo(t, beaten, fuguesOnly)} MORE TO UNLOCK ${t}` : "";
}

/**
 * A run ended: a piece finished (to its end, `failed` false) is kept. Returns the tiers this run
 * showed (for the result's line).
 */
export function recordLite(piece: string, failed: boolean, fuguesOnly = false, grade?: string): Tier[] {
  const st = readLite();
  // D265: the best grade kept (a finished run's). D337: against the bests of today's judging only, kept with it.
  if (!failed && grade && RANK.indexOf(grade) > RANK.indexOf(st.best[piece] ?? "")) writeLite({ best: { ...st.best, [piece]: grade }, bestV: { ...st.bestV, [piece]: JUDGING } });
  // D340: the MORE BACH and CHORALES pieces are kept as finished too (their ✓).
  if (failed || st.beaten.includes(piece) || !(/^wtc1[pf]\d\d$|^wtc2f\d\d$/.test(piece) || liteExtra(piece))) return [];
  const before = liteTiers(new Set(st.beaten), fuguesOnly);
  const beaten = [...st.beaten, piece];
  writeLite({ beaten });
  return liteTiers(new Set(beaten), fuguesOnly).filter((t) => !before.includes(t));
}

/**
 * D268: a finished run's final score against the piece's best: the best before it, and whether it is a new
 * one (kept). D337: against today's judging's best only (kept with JUDGING); `old`, the best from before
 * 1.52 (another judging: shown apart, never beaten or replaced).
 */
export function recordLiteBest(piece: string, final: number, voice = 0): { before: number | null; fresh: boolean; old: number | null } {
  const st = readLite();
  // D445: per voice.
  const key = scoreKey(piece, voice);
  const before = st.scores[key] ?? null;
  const fresh = before === null || final > before;
  if (fresh) writeLite({ scores: { ...st.scores, [key]: final }, scoresV: { ...st.scoresV, [key]: JUDGING } });
  return { before, fresh, old: st.scoresOld[piece] ?? null };
}

/**
 * D356: a whole WTC fugue finished at SLOW: its grade and score kept apart from its best (a SLOW run never
 * replaces the A that opened the tempo, nor the best score), against the best at SLOW. (Finished at all,
 * it is kept as finished by recordLite, given no grade.) A run at FAST or DEFAULT counts as any.
 */
export function recordLiteSlow(piece: string, grade: string, final: number): { before: number | null; fresh: boolean; old: null } {
  const st = readLite();
  const before = st.slowScores[piece] ?? null;
  const fresh = before === null || final > before;
  writeLite({
    ...(RANK.indexOf(grade) > RANK.indexOf(st.slowBest[piece] ?? "") ? { slowBest: { ...st.slowBest, [piece]: grade } } : {}),
    ...(fresh ? { slowScores: { ...st.slowScores, [piece]: final } } : {}),
  });
  return { before, fresh, old: null };
}

/** The one-line instruction shown at the start of the first game in each mode (D239: the two grades of a right note). */
export const LITE_HINT: Record<string, string> = {
  ladder: "move each thumb up or down as the line moves · hand over from thumb to thumb with no gap",
  highway: "tap the note's lane as it lands: full points · another lane the right way (right = up, left = down): half",
  keys: "press the lane's key as the note lands: full points · another key the right way: half · SPACE repeats",
};

/**
 * D239: how each mode is played, behind ? HOW TO PLAY on the pop-up (bench and play.html): a few
 * short lines, the two grades of a right note on the HIGHWAYs spelled out. D344 (WTC 1.57; the owner:
 * "can be long, as long as you divide into BASICS, INTERMEDIARY, and ADVANCED"): each mode's lines in
 * three levels, folded on the pop-up (BASICS open); RULES keeps them in one list, in that order.
 * Checked against the game's mechanics as of WTC 1.52+ (B+ · PREPARED: a landing is the strike, the
 * prepared note and the pull-off, runs judged as a whole, the reading's accent by time, ornaments unscored).
 */
export interface RuleLevels {
  basics: readonly string[];
  intermediate: readonly string[];
  advanced: readonly string[];
}
export const RULE_LEVELS: Record<string, RuleLevels> = {
  keys: {
    basics: [
      "Notes come down the road. Press the key of their lane (A S D F · G · H J K L) as they reach the line.",
      "THE LANE'S KEY: full points and LANE ✓.",
      "The wrong way or off the beat: a miss. SPACE plays the same note again. Miss too many and the crowd leaves.",
    ],
    intermediate: ["ANOTHER KEY THE RIGHT WAY (further right as the tune rises, left as it falls): half the points and ~. The note sounds the same; your streak is kept."],
    advanced: [],
  },
  highway: {
    basics: [
      "Notes come down five lanes. Tap the note's lane as it reaches the line.",
      "THE NOTE'S LANE: full points and LANE ✓.",
      "The wrong way or off the beat: a miss. Miss too many and the crowd leaves.",
    ],
    intermediate: ["ANOTHER LANE THE RIGHT WAY (further right as the tune rises, left as it falls): half the points and ~. The note sounds the same; your streak is kept."],
    advanced: [],
  },
  ladder: {
    basics: [
      "Hold the phone sideways, a thumb on each bar.",
      "Touch either bar, anywhere along it, as the note reaches the line: higher as the tune rises, lower as it falls.",
      // D344: the game's own words for a note's grades and its end (proto-game.ts: PERFECT, GOOD, HELD, SHORT, REST!).
      "Your thumb's landing is the note: on the line, PERFECT; a little early or late, GOOD.",
      "Keep the thumb down for the note's length (HELD); lifted before half of it is TOO SOON. Where the music rests, lift: held through a rest is REST!",
      "Let the thumbs take turns, each note on the other thumb: the easiest way to keep up.",
      "Miss too many and the crowd leaves.",
      // D344: the friends' backing track (LiteDrums.tsx).
      "DRUMS ON (on this box, before you play) adds a backing track. It never changes the score.",
    ],
    intermediate: [
      // D337 (WTC 1.52): B+ · PREPARED, the game's: a landing is the strike; a thumb resting early sounds on the other's lift.
      "LEGATO, two notes with no gap: strike the next on time as the other thumb lifts, or rest it on its note early and lift the other: the lift sounds it (a pull-off). Nothing sounds by itself.",
      // D378: Glenn's mechanics, the game's: joined by ear, over-legato, a keyboard slide's slur.
      "LEGATO means no gap you can hear (25 ms or less): the next thumb lands as this one lifts. DETACHED: a small silence before the next note. SHORT (the dot): lift before three fifths of the note. A SLUR: legato under it, a small silence after its last note. An extra colour, not legato itself: on harpsichord, lute and piano, keep the old thumb down a moment after the new strike and the old note rings on until you lift it (over-legato). Slide a held thumb to the next note and it plays it: on a keyboard a slur begins, legato until you lift, the next strong beat or eight notes.",
      // D486: the slide in plain words (slide-rule.ts), its cues and its sound (slide-sound.ts).
      "SLIDES: keep a thumb down and move it at least halfway to the next note, the way the tune goes: it plays that note. Going past it is fine; arrive early and it waits for its time. One way only: to turn back, lift and strike. A failed slide says why at your thumb: FURTHER, TOO FAR, TOO EARLY, TOO LATE, LIFTED or LIFT TO TURN. Each instrument colours a slide its own way: the harpsichord a quick trill or a Schleifer, the piano a grace note, a voice, a string or a synth a glide.",
      // D488: the slide-in (slide-rule.ts SLIDE_IN).
      "SLIDE IN: after a rest, put a thumb down above or below the coming note before its time, then slide it in: the note sounds when you are halfway there, entering with your instrument's slide. Putting the thumb down there never counts as a mistake.",
      // D325: articulation by intention (intention.ts), no longer "LEGATO scores more".
      "Your touch is yours: legato, ordinary or detached. ARTICULATION scores a touch kept even, not legato itself.",
      // D314: the ornaments, as THE ORNAMENT lesson teaches them (D338: unscored).
      "A sign over a note (TR, ~|) is an ornament: touch the note, then rock your thumb quickly along the bar, as small as you like (a mordent: a dip and back; a trill: on and on). The sign decides what sounds. Done before the note ends: TRILL ✓; done or not, it never scores or costs.",
      // D344: the subject's marks (readings.ts); their legend follows on the pop-up.
      "Marks over the subject (dot, stroke, slur, wedge) come from a book on playing the fugue: follow them and the subject's notes earn a little more; missing them costs nothing. HEAR THE SUBJECT plays and draws them.",
    ],
    advanced: [
      "In fast runs either thumb may lead: keep the run moving the right way, and it is judged as a whole.",
      // D325b: expressive time.
      "Time is a little yours too: a strong beat or a dissonance held back, a breath at a rest or a cadence, a broadening at the end are still PERFECT if you come back to the beat.",
      // D338: the reading's accent by time. D506: the strong zone again (D425's sensor behind the Lab's switch).
      "An accent (>) is weight on time: land it in the strong zone of the bar (the third by the box), on the beat, and on the piano it sounds heavier. A late or soft landing is no accent; a wrong note never sounds different.",
      // D186, D194: the bonuses.
      "Bonuses: a whole entry of the subject without a miss (ORGANO PLENO!; a voice's last entry is its BOSS), and a cadence reached on an unbroken run.",
      // D311: the across axis, the player's (shapes the sound, never the score). D314: its strong side by STRONG_SIDE.
      STRONG_SIDE === "outer"
        ? "Across the bar is yours: by the box softer and darker, by the edge firmer and brighter; move a held thumb sideways to shape the note. It never costs or earns points."
        : "Across the bar is yours: by the edge softer and darker, by the box firmer and brighter; move a held thumb sideways to shape the note. It never costs or earns points.",
      "Any other note you hold may take your own ornament: the thumb draws its shape, quick and as small as you like. Down and back: a mordent. Up and back: a Pralltriller (or a Schneller, as the music has it). On and on: a trill, from the note above, lasting while you shake (no room for it: a turn). Late in a long note, up and back: the turn after the note. It sounds, is drawn over the note, and never scores or costs.",
    ],
  },
};
/** Every mode's lines in one list (BASICS, then INTERMEDIATE, then ADVANCED). */
export const RULES: Record<string, string[]> = Object.fromEntries(Object.entries(RULE_LEVELS).map(([id, l]) => [id, [...l.basics, ...l.intermediate, ...l.advanced]]));

/** The piece every new player starts on: Prelude 1 in C major. */
export const START_HERE = "wtc1p01";

/**
 * D369: the voice last played in each piece (play.html), offered again once the piece is finished (before
 * that, a fugue offers the second voice to enter: flow.ts defaultVoice `fresh`).
 */
export const LAST_VOICE_KEY = "tb-voice-by-piece-v1";
export function lastVoice(id: string): number | undefined {
  try {
    const v = (JSON.parse(localStorage.getItem(LAST_VOICE_KEY) ?? "{}") as Record<string, unknown>)[id];
    return typeof v === "number" && Number.isInteger(v) && v >= 0 ? v : undefined;
  } catch {
    return undefined;
  }
}
/** D863: a piece's voice forgotten (back to its default voice) when another piece is chosen. */
export function forgetLastVoice(id: string) {
  try {
    const o = JSON.parse(localStorage.getItem(LAST_VOICE_KEY) ?? "{}") as Record<string, number>;
    delete o[id];
    localStorage.setItem(LAST_VOICE_KEY, JSON.stringify(o));
  } catch {
    /* this visit only */
  }
}

export function saveLastVoice(id: string, voice: number) {
  try {
    const o = JSON.parse(localStorage.getItem(LAST_VOICE_KEY) ?? "{}") as Record<string, number>;
    localStorage.setItem(LAST_VOICE_KEY, JSON.stringify({ ...o, [id]: voice }));
  } catch {
    /* this visit only */
  }
}
/**
 * D369: the voice a piece offers first on play.html: unfinished, the second to enter; finished, the last played (else as before).
 * D454: the player's own last choice wins whenever there is one, finished or not; else the fugue's easiest voice (flow.ts defaultVoice).
 */
export function liteVoice(f: TouchFugue, singing: readonly number[], finished: boolean): number {
  const last = lastVoice(f.id);
  // D980: a prelude's voice chosen too (D251's fixed part withdrawn on play.html: the voice picker offers PRELUDE_PLAN's).
  if (last !== undefined && singing.includes(last)) return last;
  return defaultVoice(f, singing, { fresh: !finished });
}

/** D1132: the picker's folders (kept on the device by LiteGrid). */
/** The folder a piece of MORE BACH or CHORALES is listed in ("more-<section>", "chorales-<hundred>"), or null. */
export function foldOf(id: string): string | null {
  const k = CHORALE_IDS.indexOf(id);
  if (k >= 0) return `chorales-${Math.floor(k / 100) + 1}`;
  const s = moreSectionOf(id);
  return s ? `more-${s.id}` : null;
}
/** D1131: every folder to open to show a piece: its area's ("area-organ") and its own. */
export function foldsOf(id: string): string[] {
  const f = foldOf(id);
  const s = moreSectionOf(id);
  const a = s ? areaOf(s.id) : null;
  return [...(a ? [`area-${a.id}`] : []), ...(f ? [f] : [])];
}

/** The grid's pieces for a book tab (on a phone the fugues only). */
export const gridIds = (tab: LiteTab): string[] => (tab === "AOF" ? [...AOF_IDS] : tab === "INV" ? [...INV_IDS] : tab === "GOLD" ? [...GOLD_IDS] : liteAll(true).filter((id) => (id.startsWith("wtc2") ? "II" : "I") === tab));
