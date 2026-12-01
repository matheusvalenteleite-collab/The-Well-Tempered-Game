/**
 * D1115: the hymn first. Each Orgelbüchlein prelude points to its plain hymn in the CHORALES tab (Bach's four-part setting of the same tune), and
 * the chorale back to its prelude, so the player can learn the hymn before the prelude built on it. The matches are the research's
 * (docs/research/handoff/orgelbuechlein-pieces.json `chorales`), by the hymn's title and tune; the first listed is the one linked. A prelude whose
 * tune has no chorale in the game (607, "Vom Himmel kam der Engel Schar"; 602, 615 and 617 likewise) has no link.
 */
export const PRELUDE_HYMN: Readonly<Record<string, string>> = {
  // D1154: Advent, New Year, Candlemas (the research's first match for each; 601's is "probably", by the hymn's title and a 0.63 likeness of the melody; 600's chorale has other words, the same tune).
  bwv599: "chor028",
  bwv600: "chor018",
  bwv601: "chor303",
  bwv613: "chor099",
  bwv614: "chor314",
  bwv616: "chor049",
  bwv603: "chor012",
  bwv604: "chor051",
  bwv605: "chor158",
  bwv606: "chor344",
  bwv608: "chor143",
  bwv609: "chor054",
  bwv610: "chor263",
  bwv611: "chor056",
  bwv612: "chor321",
};

/** Every chorale on a prelude's tune (the research's full list), for the link back: chorale id → prelude id. */
const SAME_TUNE: Readonly<Record<string, readonly string[]>> = {
  bwv599: ["chor028", "chor170"],
  bwv600: ["chor018"],
  bwv601: ["chor303"],
  bwv613: ["chor099", "chor123", "chor088"],
  bwv614: ["chor314"],
  bwv616: ["chor049", "chor325"],
  bwv603: ["chor012"],
  bwv604: ["chor051", "chor160", "chor288"],
  bwv605: ["chor158"],
  bwv606: ["chor344", "chor046"],
  bwv608: ["chor143"],
  bwv609: ["chor054", "chor276", "chor342"],
  bwv610: ["chor263", "chor138", "chor324", "chor283", "chor356", "chor096"],
  bwv611: ["chor056"],
  bwv612: ["chor321", "chor360", "chor055"],
};
export const HYMN_PRELUDE: Readonly<Record<string, string>> = Object.fromEntries(Object.entries(SAME_TUNE).flatMap(([p, cs]) => cs.map((c) => [c, p])));

/** The piece a pop-up links to (a prelude's hymn, a hymn's prelude), only where both are in the game. */
export function hymnLink(id: string, has: (id: string) => boolean): { to: string; kind: "hymn" | "prelude" } | null {
  const h = PRELUDE_HYMN[id];
  if (h && has(h)) return { to: h, kind: "hymn" };
  const p = HYMN_PRELUDE[id];
  if (p && has(p)) return { to: p, kind: "prelude" };
  return null;
}
