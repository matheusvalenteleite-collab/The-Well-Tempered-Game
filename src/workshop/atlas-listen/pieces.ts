/**
 * The Atlas LISTEN tab's pieces: the game's tabs (lite.ts LITE_TABS) in the game's order, MORE BACH by its sections (those with a
 * tab of their own left out, as the game does), every chorale. Every piece the game holds is here once (test/atlas-listen.test.ts).
 */
import { AOF_IDS, areaOf, CHORALE_IDS, GOLD_IDS, INV_IDS, LITE_TABS, MORE_SECTIONS, OWN_TAB_SECTIONS, type LiteTab } from "../../bench/lite.ts";
import { PIECES } from "../../touch/fugue.ts";

export interface ListenGroup {
  tab: string;
  section: string;
  ids: string[];
  /** MORE BACH: the section's id and the area (a sub-folder, ORGAN) it sits in. */
  sectionId?: string;
  area?: string;
}

const wtc = (book: 1 | 2) => PIECES.filter((p) => p.id.startsWith(`wtc${book}`)).map((p) => p.id);

export function listenGroups(): ListenGroup[] {
  const out: ListenGroup[] = [];
  for (const [tab, title] of LITE_TABS as readonly [LiteTab, string][]) {
    if (tab === "I") out.push({ tab: title, section: "", ids: wtc(1) });
    else if (tab === "II") out.push({ tab: title, section: "", ids: wtc(2) });
    else if (tab === "AOF") out.push({ tab: title, section: "", ids: [...AOF_IDS] });
    else if (tab === "INV") out.push({ tab: title, section: "", ids: [...INV_IDS] });
    else if (tab === "GOLD") out.push({ tab: title, section: "", ids: [...GOLD_IDS] });
    else if (tab === "MORE") {
      for (const s of MORE_SECTIONS) if (!OWN_TAB_SECTIONS.includes(s.id) && s.ids.length) out.push({ tab: title, section: s.title, ids: [...s.ids], sectionId: s.id, area: areaOf(s.id)?.title });
    } else if (tab === "CHORALES") out.push({ tab: title, section: "", ids: [...CHORALE_IDS] });
  }
  // A piece listed twice (a section's own list and another's) is kept where it first stands.
  const seen = new Set<string>();
  for (const g of out) g.ids = g.ids.filter((id) => !seen.has(id) && (seen.add(id), true));
  return out.filter((g) => g.ids.length);
}

/** The BWV number shown with a piece (the owner, 6 Dec: WTC pieces carry their invented name with the BWV number too). */
export function bwvOf(id: string): string {
  const w = /^wtc([12])[pf](\d\d)$/.exec(id);
  if (w) return `BWV ${(w[1] === "1" ? 845 : 869) + Number(w[2])}`;
  const b = /^bwv(\d+[a-z]?)/.exec(id);
  if (b) return `BWV ${b[1]}`;
  const c = /^chor(\d+)$/.exec(id);
  if (c) return `CHORALE ${Number(c[1])}`;
  return "";
}

/**
 * Where a piece lives in the game (owner via coordinator, 6 Dec), derived from the game's own tabs (listenGroups), never by hand:
 * the WTC books, THE ART OF FUGUE, the Inventions, Goldberg and the chorales are the main game; MORE BACH sits behind the ricercar
 * (developer mode); a piece the catalogue holds but no tab lists is not in the game.
 */
export type WhereInGame = "In the main game" | "Developer mode only" | "Not in the game";
let whereMap: Map<string, WhereInGame> | null = null;
export function whereInGame(id: string): WhereInGame {
  if (!whereMap) {
    whereMap = new Map();
    for (const g of listenGroups()) for (const i of g.ids) whereMap.set(i, g.tab === "MORE BACH" || g.sectionId ? "Developer mode only" : "In the main game");
  }
  return whereMap.get(id) ?? "Not in the game";
}
