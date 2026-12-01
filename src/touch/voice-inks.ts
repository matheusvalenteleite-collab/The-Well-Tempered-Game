import { familyInks, type Family, BIG_CHORUS } from "./families.ts";

/**
 * The voices' colours, top voice first, for two to five voices (and, D1093, nine or more): the box's notes (MusicBox.tsx) and, D670, the
 * birds of the Inventions and Sinfonias' setting (stage-bg.ts), so each bird is its voice's own colour.
 */
const INKS: Record<number, string[]> = {
  2: ["#5cb2ff", "#5fe08a"],
  3: ["#5cb2ff", "#ff8c4a", "#5fe08a"],
  4: ["#5cb2ff", "#ff8c4a", "#c78bff", "#5fe08a"],
  5: ["#5cb2ff", "#7fe3e0", "#ff8c4a", "#c78bff", "#5fe08a"],
  // D1093: nine lines (the Mass's Gratias and Dona nobis pacem: the four voices, three trumpets, timpani, continuo): the first
  // four as in any four voices (the choir's colours as a player knows them), then five of their own, the continuo's the ivory
  // every voice past the fourth had. (D1222: six to eight lines now take this table's colours too, below.)
  9: ["#5cb2ff", "#ff8c4a", "#c78bff", "#5fe08a", "#ff6f91", "#7fe3e0", "#b8e04a", "#d9a066", "#ecead9"],
};

/**
 * D1096: a big chorus (ten lines or more) is coloured by family (families.ts familyInks) while it is the piece shown: the game and the
 * screens that name its voices set it (`showFamilies`: ProtoGame, BenchApp, Selection, PlayPop), every other piece sets none. Kept apart
 * from the piece's number of lines, which another piece (a harpsichord concerto of thirteen) shares: the table applies only to the piece
 * that set it. A piece of nine lines or fewer never sets one: its colours are the tables above, as they were.
 */
let shown: { families: readonly Family[]; inks: string[] } | null = null;
export function showFamilies(families: readonly Family[] | undefined): void {
  if (!families || families.length < BIG_CHORUS) shown = null;
  else if (!shown || shown.families !== families) shown = { families, inks: familyInks(families) };
}

export function inkOf(voice: number, count: number): string {
  if (shown && count === shown.inks.length) return shown.inks[voice] ?? "#ecead9";
  // D1222 (the Mass's colours audited): six to eight lines took the four voices' colours and ivory for every line past the
  // fourth, so that two, three or four lines (the Credo's alto, tenor, bass and continuo; Domine Deus's soprano and tenor) were
  // drawn alike. Now the nine-line table's colours for all but the lowest line, the lowest ivory (the continuo's, D1093).
  if (count >= 6 && count <= 8) return voice === count - 1 ? INKS[9][8] : INKS[9][voice] ?? "#ecead9";
  return (INKS[count >= 9 ? 9 : count] ?? INKS[4])[voice] ?? "#ecead9";
}
