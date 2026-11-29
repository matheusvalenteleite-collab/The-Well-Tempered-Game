/**
 * D1096, THE BIG CHORUS (the Mass's 10-20-line movements, prototype: Kyrie I): what a piece of ten or more lines needs beyond the
 * nine-voice design (D1093). Every line belongs to a FAMILY, read from its name (the Mass's score names): the sung voices, the
 * woodwinds, the strings, the brass (the timpani with them), the continuo. The family decides
 *   - the line's colour in the music box (`familyInks`: the sung voices keep their bright colours, each instrument family one
 *     muted hue in shades, the continuo ivory),
 *   - the legend under the box (`legendGroups`: the voices one by one, the instruments by group),
 *   - the seat on each sound (tools/touch/octaves/family-seats.ts: a strings line on the sound's strings…),
 *   - the order in which the phone gives notes up at its cap (`givesWay`: the accompanying instruments before anything sung).
 * A piece of nine lines or fewer has none of it: `TouchFugue.families` is written only for ten or more.
 */

export type Family = "voice" | "wood" | "strings" | "brass" | "continuo";

/** From this many lines a piece is a big chorus (families, colours, legend, seats and the phone's order by family). */
export const BIG_CHORUS = 10;

/**
 * A line's family from its name in the score (kuwitt's file as more-bach.ts names the parts): Soprano, Alto, Tenore, Basso (and a
 * "solo", I or II) sing; Flauto, Oboe (d'amore), Fagotto are the woodwinds; Tromba, Corno, Timpani the brass; Violino, Viola,
 * Violoncello the strings; Continuo. Null for a name that is none of these.
 */
export function familyOfName(name: string): Family | null {
  const n = name.trim().toLowerCase();
  if (/^(soprano|alto|tenore|basso)\b/.test(n)) return "voice";
  if (/^(flauto|oboe|fagotto)\b/.test(n)) return "wood";
  if (/^(tromba|corno|timpani)\b/.test(n)) return "brass";
  if (/^(violino|viola|violoncello)\b/.test(n)) return "strings";
  if (/^continuo\b/.test(n)) return "continuo";
  return null;
}

/** The families of a piece's lines (all of them known, else an error: a big chorus whose names the table does not know). */
export function familiesOf(names: readonly string[]): Family[] {
  return names.map((n) => {
    const f = familyOfName(n);
    if (!f) throw new Error(`no family for the line "${n}"`);
    return f;
  });
}

// ---- colours ----------------------------------------------------------------------------------------------------------------

/** The sung voices' colours (the nine-voice table's first eight, voice-inks.ts: top voice first), the continuo's ivory. */
export const SUNG_INKS: readonly string[] = ["#5cb2ff", "#ff8c4a", "#c78bff", "#5fe08a", "#ff6f91", "#7fe3e0", "#b8e04a", "#d9a066"];
export const CONTINUO_INK = "#ecead9";
/**
 * Each instrument family's hue (degrees) and the saturation of its shades: muted, so that a line sung is always the brighter colour
 * (and the player's own, gold, stands out as before). Woodwinds khaki, strings teal, brass (and the timpani) brick.
 */
export const FAMILY_HUES: Readonly<Record<"wood" | "strings" | "brass", { hue: number; sat: number }>> = {
  wood: { hue: 56, sat: 0.5 },
  strings: { hue: 178, sat: 0.46 },
  brass: { hue: 10, sat: 0.55 },
};
/** The lightness of a family's lightest and darkest shade (one line takes the middle). */
export const SHADE_LIGHT: readonly [light: number, dark: number] = [0.72, 0.5];

function hslHex(h: number, s: number, l: number): string {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return `#${[f(0), f(8), f(4)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

/** The shades of one family for its n lines, lightest first (the top line of the family the lightest). */
export function shadesOf(family: "wood" | "strings" | "brass", n: number): string[] {
  const { hue, sat } = FAMILY_HUES[family];
  const [hi, lo] = SHADE_LIGHT;
  return Array.from({ length: n }, (_, i) => hslHex(hue, sat, n === 1 ? (hi + lo) / 2 : hi + ((lo - hi) * i) / (n - 1)));
}

/** A big chorus's colour for each line, from its families: sung voices their own, each instrument family its shades in score order, the continuo ivory. */
export function familyInks(families: readonly Family[]): string[] {
  const shades = {
    wood: shadesOf("wood", families.filter((f) => f === "wood").length),
    strings: shadesOf("strings", families.filter((f) => f === "strings").length),
    brass: shadesOf("brass", families.filter((f) => f === "brass").length),
  };
  const next = { voice: 0, wood: 0, strings: 0, brass: 0 };
  return families.map((f) => {
    if (f === "continuo") return CONTINUO_INK;
    const k = next[f]++;
    return f === "voice" ? SUNG_INKS[Math.min(k, SUNG_INKS.length - 1)] : shades[f][k];
  });
}

// ---- the legend -------------------------------------------------------------------------------------------------------------

/** The instrument a line plays, for the legend's groups: its name without the number ("Oboe d'amore II" → oboe d'amore). */
const STEMS: readonly [RegExp, { stem: string; one: string; many: string }][] = [
  [/^flauto/i, { stem: "flute", one: "FLUTE", many: "FLUTES" }],
  [/^oboe/i, { stem: "oboe", one: "OBOE D'AMORE", many: "OBOES D'AMORE" }],
  [/^fagotto/i, { stem: "bassoon", one: "BASSOON", many: "BASSOONS" }],
  [/^tromba/i, { stem: "trumpet", one: "TRUMPET", many: "TRUMPETS" }],
  [/^corno/i, { stem: "horn", one: "HORN", many: "HORNS" }],
  [/^timpani/i, { stem: "timpani", one: "TIMPANI", many: "TIMPANI" }],
  [/^(violino|viola|violoncello)/i, { stem: "strings", one: "STRING", many: "STRINGS" }],
];

export interface LegendGroup {
  /** The words: a voice's own name, or a group's ("OBOES D'AMORE 2"), the number of its lines there. */
  label: string;
  /** The lines it names, in score order. */
  voices: number[];
  family: Family;
  /** The colour: the voice's, or the group's first line's. */
  ink: string;
  /** An instrument group (its words are `label`), not a voice or the continuo named one by one. */
  group: boolean;
}

/**
 * The legend of a big chorus, in score order of first appearance: each sung voice and the continuo by name, the instruments by
 * group (the woodwinds by instrument, all the strings together), each group with the number of its lines. `shown` leaves out the
 * lines the player holds (they are the YOU chip); a group with none left is not named.
 */
export function legendGroups(names: readonly string[], families: readonly Family[], inks: readonly string[], shown: (v: number) => boolean = () => true): LegendGroup[] {
  const out: (LegendGroup & { key: string })[] = [];
  names.forEach((name, v) => {
    if (!shown(v)) return;
    const fam = families[v];
    const s = fam === "voice" || fam === "continuo" ? null : STEMS.find(([re]) => re.test(name))?.[1];
    const key = s ? s.stem : `line:${v}`;
    const g = out.find((x) => x.key === key);
    if (g) {
      g.voices.push(v);
      return;
    }
    out.push({ key, label: s && s.stem !== "strings" ? s.one : name.toUpperCase(), voices: [v], family: fam, ink: inks[v], group: !!s });
  });
  return out.map(({ key: k, ...g }) => {
    const s = STEMS.find(([, x]) => x.stem === k)?.[1];
    return s && g.voices.length > 1 ? { ...g, label: `${s.many} ${g.voices.length}` } : g;
  });
}

/**
 * What the music box's legend names besides the player's own chip: the big chorus's groups (legendGroups) where the piece has families and
 * ten lines or more, else null (every other piece: its voices one by one as always, VoiceLegend). `shown`: the lines not the player's.
 */
export function bigLegend(names: readonly string[], families: readonly Family[] | undefined, inks: readonly string[], shown: (v: number) => boolean): LegendGroup[] | null {
  return families && families.length === names.length && names.length >= BIG_CHORUS ? legendGroups(names, families, inks, shown) : null;
}

// ---- the phone's order ------------------------------------------------------------------------------------------------------

/**
 * D1096: the order in which the phone's note cap gives notes up (chip.ts Play.spare; higher goes first): the doubling instruments
 * (D1088) first, as before; then the accompanying instruments of a big chorus (woodwinds, strings, brass); never a sung voice, the
 * continuo, or the player's own line. Zero: not to be given up (before the cap the oldest of those goes, as it always did).
 */
export const SPARE_DOUBLING = 2;
export const SPARE_INSTRUMENT = 1;
export function givesWay(family: Family | undefined): number {
  return family === "wood" || family === "strings" || family === "brass" ? SPARE_INSTRUMENT : 0;
}
