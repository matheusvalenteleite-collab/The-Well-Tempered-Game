/**
 * D1672 (the owner chose layout A, D1671): the MORE BACH tab as a drill-down. Families (KEYBOARD, ORGAN, …) hold shelves
 * (ENGLISH SUITES, CLAVIER-ÜBUNG III · HYMNS, …) of works; a work with movements (a suite, a concerto, the Mass) opens on
 * its movements, a single piece plays at once. This module is pure: it regroups the flat MORE_SECTIONS (lite.ts) by tables,
 * so a new import slots in by adding a row to PLACE (an unknown section falls into OTHER, never lost) and a new family by
 * adding one to FAMILIES; the screen does not change.
 */
import { MORE_SECTIONS, OWN_TAB_SECTIONS, type SectionId } from "./lite.ts";

/** What the grouping needs to know of a piece (the lazily loaded notes' title, short name, key, voices, BWV). */
export interface PieceInfo {
  title: string;
  short?: string;
  /** The key as the data writes it: "D" major, "d" minor, "Eb", "f#". */
  key: string;
  voices: number;
  bwv: string;
}
export interface Movement {
  id: string;
  /** The movement's number as the book prints it ("3", "22b"). */
  n: string;
  name: string;
  key: string;
  voices: number;
  /** A sub-group of a large work (the Mass: KYRIE, GLORIA, CREDO, SANCTUS · AGNUS DEI). */
  group?: string;
}
export interface Work {
  /** Stable: the first piece's id. */
  id: string;
  title: string;
  bwv: string;
  key: string;
  movements: Movement[];
}
export interface Shelf {
  id: string;
  title: string;
  works: Work[];
}
export interface Family {
  id: string;
  name: string;
  sample: string;
  shelves: Shelf[];
  nWorks: number;
  nPieces: number;
}

/** The families in order (one left empty shows greyed, SOON). */
export const FAMILIES: readonly { id: string; name: string; sample: string }[] = [
  { id: "keyboard", name: "KEYBOARD", sample: "suites, partitas, fantasias, little preludes" },
  { id: "organ", name: "ORGAN", sample: "hymns, Schübler, preludes and fugues" },
  { id: "concertos", name: "CONCERTOS", sample: "harpsichord, violin, Brandenburg" },
  { id: "vocal", name: "VOCAL", sample: "Mass in B minor, motets, cantatas" },
  { id: "learned", name: "LEARNED", sample: "Musical Offering" },
  { id: "trio", name: "SONATAS", sample: "organ trios; violin, flute or gamba with harpsichord" },
  { id: "strings", name: "SOLO STRINGS", sample: "violin, cello, lute" },
];
/** Where an unplaced section lands. */
export const OTHER = { id: "other", name: "OTHER", sample: "newly added" } as const;

/** D2108: the works imported one by one ("suite<BWV>") by their BWV number, so no work lands among the French Suites by default. */
const BY_BWV: readonly { from: number; to: number; at: readonly [string, string] }[] = [
  { from: 525, to: 530, at: ["trio", "TRIO SONATAS FOR ORGAN"] },
  { from: 806, to: 811, at: ["keyboard", "ENGLISH SUITES"] },
  { from: 812, to: 817, at: ["keyboard", "FRENCH SUITES"] },
  { from: 825, to: 830, at: ["keyboard", "PARTITAS"] },
  // Clavier-Übung II holds the two together.
  { from: 831, to: 831, at: ["keyboard", "ITALIAN CONCERTO & FRENCH OVERTURE"] },
  { from: 971, to: 971, at: ["keyboard", "ITALIAN CONCERTO & FRENCH OVERTURE"] },
  { from: 924, to: 943, at: ["keyboard", "LITTLE PRELUDES"] },
  { from: 994, to: 994, at: ["keyboard", "LITTLE PRELUDES"] },
  { from: 894, to: 963, at: ["keyboard", "FANTASIAS, TOCCATAS & FUGUES"] },
  { from: 995, to: 1000, at: ["strings", "LUTE OR HARPSICHORD"] },
  // Bach heads 998 "pour la Luth ò Cembal"; 1006a, the reworking of the third violin Partita, names no instrument.
  { from: 1006.5, to: 1006.5, at: ["strings", "LUTE OR HARPSICHORD"] },
  { from: 1001, to: 1006, at: ["strings", "VIOLIN ALONE"] },
  { from: 1007, to: 1012, at: ["strings", "CELLO ALONE"] },
  { from: 1014, to: 1035, at: ["trio", "WITH HARPSICHORD"] },
  { from: 1036, to: 1040, at: ["trio", "TRIO SONATAS"] },
  { from: 1041, to: 1045, at: ["concertos", "VIOLIN CONCERTOS"] },
  { from: 1046, to: 1051, at: ["concertos", "BRANDENBURG CONCERTOS"] },
];
const byBwv = (bwv: string): readonly [string, string] | null => {
  const n = parseInt(bwv, 10) + (/^\d+a/.test(bwv) ? 0.5 : 0);
  return BY_BWV.find((r) => n >= r.from && n <= r.to)?.at ?? null;
};
const NOWHERE = [OTHER.id, "NEW PIECES"] as const;
/** The family and shelf of a work, by its section (a collection, or a folder of lite.ts) and its title. */
const PLACE: Record<string, (work: string, bwv: string) => readonly [string, string]> = {
  duet: () => ["keyboard", "DUETS"],
  little: (_, b) => byBwv(b) ?? NOWHERE,
  keyboard: (w, b) => (/Passacaglia/i.test(w) ? ["organ", "PRELUDES, FUGUES & PASSACAGLIA"] : (byBwv(b) ?? NOWHERE)),
  organpf: () => ["organ", "PRELUDES, FUGUES & PASSACAGLIA"],
  ofugue: () => ["organ", "PRELUDES, FUGUES & PASSACAGLIA"],
  cu3: (w) => (/^Prelude and Fugue/i.test(w) ? ["organ", "PRELUDES, FUGUES & PASSACAGLIA"] : ["organ", "CLAVIER-ÜBUNG III · HYMNS"]),
  orgel: () => ["organ", "ORGELBÜCHLEIN"],
  leipzig: () => ["organ", "LEIPZIG CHORALES"],
  ochorale: () => ["organ", "ORGAN CHORALES"],
  schuebler: () => ["organ", "SCHÜBLER CHORALES"],
  concerto: () => ["concertos", "VIOLIN CONCERTOS"],
  hconcerto: () => ["concertos", "HARPSICHORD CONCERTOS"],
  mass: () => ["vocal", "MASS IN B MINOR"],
  motet: () => ["vocal", "MOTETS"],
  cantata: () => ["vocal", "CANTATAS"],
  mo: () => ["learned", "MUSICAL OFFERING"],
};
const placeOf = (section: string, work: string, bwv: string): readonly [string, string] => PLACE[section]?.(work, bwv) ?? (section.startsWith("suite") ? byBwv(bwv) : null) ?? NOWHERE;

/** The shelves in the order the player meets them, per family (a shelf not listed follows, in the order it arrives). */
const SHELF_ORDER: Record<string, readonly string[]> = {
  keyboard: ["ENGLISH SUITES", "FRENCH SUITES", "PARTITAS", "ITALIAN CONCERTO & FRENCH OVERTURE", "FANTASIAS, TOCCATAS & FUGUES", "LITTLE PRELUDES", "DUETS"],
  organ: ["PRELUDES, FUGUES & PASSACAGLIA", "CLAVIER-ÜBUNG III · HYMNS", "ORGELBÜCHLEIN", "SCHÜBLER CHORALES", "LEIPZIG CHORALES", "ORGAN CHORALES"],
  concertos: ["HARPSICHORD CONCERTOS", "VIOLIN CONCERTOS", "BRANDENBURG CONCERTOS"],
  vocal: ["MASS IN B MINOR", "MOTETS", "CANTATAS"],
  trio: ["TRIO SONATAS FOR ORGAN", "TRIO SONATAS", "WITH HARPSICHORD"],
  strings: ["VIOLIN ALONE", "CELLO ALONE", "LUTE OR HARPSICHORD"],
};

const stripBwv = (t: string) => t.replace(/,? BWV \d+[a-zA-Z]?(\/\d+)?/g, "").trim();
const bwvBase = (b: string) => b.split("/")[0] ?? "";
const bwvNum = (b: string) => parseInt(bwvBase(b), 10) || Number.POSITIVE_INFINITY;
/** "D" → "D maj", "f#" → "F♯ min", "Eb" → "E♭ maj". */
export function keyName(k: string): string {
  const m = k.match(/^([A-Ga-g])([#b]?)$/);
  if (!m) return k;
  return `${m[1].toUpperCase()}${m[2] === "b" ? "♭" : m[2] === "#" ? "♯" : ""} ${m[1] === m[1].toLowerCase() ? "min" : "maj"}`;
}

/** The title cut into the work and the movement ("French Suite No. 5 in G major, Allemande"; "…BWV 232: 4. Gloria"). */
function split(section: string, title: string): { work: string; part: string } {
  const t = title.replace(/,? BWV \d+[a-zA-Z]?(\/\d+)?(?=:|,|$)/g, "").trim();
  // A colon cuts (the Mass, the cantatas, the motets, the harpsichord concertos), else the last comma of the work-and-movement sections.
  const colon = t.indexOf(": ");
  if (colon > 0) return { work: stripBwv(t.slice(0, colon)), part: t.slice(colon + 2) };
  const cut = section === "cu3" || section === "schuebler" || section === "orgel" ? /^Prelude and Fugue/.test(t) : true;
  const comma = t.lastIndexOf(", ");
  if (cut && comma > 0 && !/,\s*[A-Z][a-zß]+ (Vater|Heiliger)/.test(t) && !isHymn(t)) return { work: stripBwv(t.slice(0, comma)), part: t.slice(comma + 2) };
  return { work: stripBwv(t), part: "" };
}
/** A chorale prelude's title has its own commas ("Kyrie, Gott Vater in Ewigkeit", "Wachet auf, ruft uns die Stimme"): never cut. */
const isHymn = (t: string) => /^(Kyrie|Christe|Gloria|Allein|Wir glauben|Vater unser|Christ,|Dies sind|Aus tiefer|Jesus Christus|Wachet|Wo soll|Wer nur|Meine Seele|Ach bleib|Kommst du|Nun komm|Gott|Herr|Lob sei|Puer|Lobt|Der Tag|Christum|Christ lag|Das alte|Heut|In dulci|Mit Fried|Gelobet|Dies ist|Ich ruf|Jesu|O Lamm|O Mensch|Vom Himmel|Wir Christenleut|Liebster|Helft|Alle Menschen|Ach Gott|Es ist das Heil|Fürchte|Widerstehe)/.test(t);

/** The Mass's four parts (D1672): by the movement's number in the Mass. */
function massGroup(n: number): string {
  return n <= 3 ? "KYRIE" : n <= 12 ? "GLORIA" : n <= 21 ? "CREDO" : "SANCTUS · AGNUS DEI";
}

/** The movement's name as the screen shows it: under its work's own title, so without the work's name or number (D2108). */
function moveName(section: string, short: string | undefined, part: string, title: string): string {
  const s = (short ?? "").trim();
  const own = ["mass", "motet", "cantata", "orgel", "leipzig", "ochorale"].includes(section);
  return own && s ? s : (part || s || title).toUpperCase();
}

/**
 * Regroup the sections (default: MORE_SECTIONS, minus the sections with their own tabs) into families, shelves, works and
 * movements; `info(id)` gives each piece's title, short name, key, voices and BWV.
 */
export function browseMore(info: (id: string) => PieceInfo, sections: readonly { id: SectionId | string; ids: readonly string[] }[] = MORE_SECTIONS.filter((s) => !OWN_TAB_SECTIONS.includes(s.id))): Family[] {
  const works = new Map<string, { fam: string; shelf: string; work: Work; order: number }>();
  let order = 0;
  for (const sec of sections) {
    for (const id of sec.ids) {
      const f = info(id);
      const one = sec.id === "orgel" || sec.id === "leipzig" || sec.id === "ochorale"; // D1672: the Orgelbüchlein is one work, its chorales the movements (D1846: the Leipzig Chorales likewise).
      const { work, part } = one ? { work: sec.id === "leipzig" ? "Leipzig Chorales" : sec.id === "ochorale" ? "Organ Chorales" : "Orgelbüchlein", part: f.title } : split(sec.id, f.title);
      const [fam, shelf] = placeOf(sec.id, work, f.bwv);
      const base = bwvBase(f.bwv);
      // One work: the section, the title and (the harpsichord concertos and the like, whose titles may repeat) the BWV number.
      const k = one ? sec.id : sec.id === "mass" ? "mass" : `${sec.id}|${work}|${base}`;
      let w = works.get(k);
      if (!w) {
        w = { fam, shelf, work: { id, title: work, bwv: one ? (sec.id === "leipzig" ? "651–668" : sec.id === "ochorale" ? "various" : "599–644") : base, key: keyName(f.key), movements: [] }, order: order++ };
        works.set(k, w);
      }
      const num = sec.id === "mass" ? id.split("-").pop()!.replace(/^0+/, "") : String(w.work.movements.length + 1);
      const mv: Movement = { id, n: num, name: moveName(sec.id, f.short, part, f.title), key: keyName(f.key), voices: f.voices };
      if (sec.id === "mass") mv.group = massGroup(parseInt(num, 10));
      w.work.movements.push(mv);
    }
  }
  const all = [...works.values()];
  const ids = [...FAMILIES, OTHER];
  return ids.map((fm) => {
    const mine = all.filter((w) => w.fam === fm.id);
    const names = [...new Set(mine.map((w) => w.shelf))];
    const rank = SHELF_ORDER[fm.id] ?? [];
    names.sort((a, b) => (rank.includes(a) ? rank.indexOf(a) : 99) - (rank.includes(b) ? rank.indexOf(b) : 99));
    const shelves = names.map((n) => ({
      id: `${fm.id}:${n}`,
      title: n,
      // By BWV number; equal numbers (the Musical Offering) keep their order in the book.
      works: mine
        .filter((w) => w.shelf === n)
        .sort((a, b) => bwvNum(a.work.bwv) - bwvNum(b.work.bwv) || a.order - b.order)
        .map((w) => w.work),
    }));
    return { ...fm, shelves, nWorks: mine.length, nPieces: mine.reduce((n, w) => n + w.work.movements.length, 0) };
  });
}

/** The work holding a piece, and the family it sits in (to open the right level on coming back from a piece). */
export function locate(families: readonly Family[], id: string): { family: Family; work: Work } | null {
  for (const family of families) for (const sh of family.shelves) for (const work of sh.works) if (work.movements.some((m) => m.id === id)) return { family, work };
  return null;
}

/** Fold accents and case for the search. */
export const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** D1672: the search: every word must be found in the work's title, key, shelf or BWV, or in one of its movements (those that matched are returned). */
export function findWorks(families: readonly Family[], query: string): { family: Family; shelf: Shelf; work: Work; hits: Movement[] }[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const out: { family: Family; shelf: Shelf; work: Work; hits: Movement[] }[] = [];
  for (const family of families) {
    for (const shelf of family.shelves) {
      for (const work of shelf.works) {
        const head = fold(`${work.title} ${work.key} ${shelf.title} ${family.name} ${work.bwv}`);
        const hits: Movement[] = [];
        const ok = words.every((w) => {
          if (head.includes(w)) return true;
          const h = work.movements.filter((m) => fold(`${m.name} ${m.key} ${m.group ?? ""}`).includes(w));
          hits.push(...h);
          return h.length > 0;
        });
        if (ok) out.push({ family, shelf, work, hits: [...new Set(hits)] });
      }
    }
  }
  return out;
}

/** D2105: the title in the bar during play: a suite's movement without its key, or the dance's name, at the title's end, was cut off. */
export const barTitle = (f: { title: string; collection?: string }): string => (f.collection === "suite" ? f.title.replace(/ in [A-G](?:[- ](?:flat|sharp))? (?:major|minor)(?=, )/, "") : f.title);
