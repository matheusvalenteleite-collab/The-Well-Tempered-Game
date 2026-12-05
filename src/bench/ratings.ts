/**
 * D1740, RATE YOUR EXPERIENCE (owner, 5 Dec 2026): after a piece played whole to its end, one optional
 * tap of 1 to 5 stars. Kept on the device only (no server exists); the owner reads them through
 * EXPORT (docs/reports/RATE-EXPERIENCE.md). A rating holds the piece, the voice, the sound, the tempo,
 * the version and the DAY (never the time), and nothing that names or follows a player: no id, no
 * user agent, no place. Changing one's mind replaces the rating of the same run.
 */
export interface Rating {
  stars: 1 | 2 | 3 | 4 | 5;
  piece: string;
  voice: number;
  sound: string;
  bpm: number;
  tempoPct: number;
  app: string;
  /** YYYY-MM-DD, local. */
  day: string;
}

export const RATINGS_KEY = "wtc-ratings-v1";
/** The newest this many are kept. */
export const RATINGS_MAX = 500;

export function dayOf(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function readRatings(): Rating[] {
  try {
    const v = JSON.parse(localStorage.getItem(RATINGS_KEY) ?? "[]");
    return Array.isArray(v) ? (v as Rating[]) : [];
  } catch {
    return [];
  }
}

/** Adds a rating; `replace` (the same run's earlier one, by its index from the end) is dropped first. Returns false if the browser would not keep it. */
export function addRating(r: Rating, replaceLast = false): boolean {
  try {
    const all = readRatings();
    if (replaceLast) all.pop();
    all.push(r);
    localStorage.setItem(RATINGS_KEY, JSON.stringify(all.slice(-RATINGS_MAX)));
    return true;
  } catch {
    return false;
  }
}

/** The log as the owner reads it: CSV, one rating a line. */
export function ratingsCsv(rs: readonly Rating[]): string {
  const head = "day,piece,voice,sound,bpm,tempoPct,version,stars";
  const q = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  return [head, ...rs.map((r) => [r.day, r.piece, r.voice, r.sound, r.bpm, r.tempoPct, r.app, r.stars].map((x) => q(String(x))).join(","))].join("\n");
}
