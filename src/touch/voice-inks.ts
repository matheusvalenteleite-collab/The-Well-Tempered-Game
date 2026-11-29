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
  // every voice past the fourth had. Six to eight voices keep what they had (the four, the rest ivory), nothing there changes.
  9: ["#5cb2ff", "#ff8c4a", "#c78bff", "#5fe08a", "#ff6f91", "#7fe3e0", "#b8e04a", "#d9a066", "#ecead9"],
};
export function inkOf(voice: number, count: number): string {
  return (INKS[count >= 9 ? 9 : count] ?? INKS[4])[voice] ?? "#ecead9";
}
