/** The box's legend: YOU and the other voices, each in its colour. */
import { tr, voiceName } from "../../i18n/index.ts";
import { bigLegend, type Family } from "../../touch/families.ts";

/**
 * D369: the voice legend (the owner: "we can do better than 'MÃO DIREITO · VOCÊ · MÃO ESQUERDA' … not
 * obvious whether 'VOCÊ' is attached to the right or left"): the player's voice first, unmistakable, a chip
 * of its own with the voice's colour block ("VOCÊ: MÃO ESQUERDA"); the others after it, dimmer, each with
 * its colour. Room above the capitals for their accents (MÃO, VOCÊ: the tilde is never clipped).
 * D371 (Mario and Luigi's report, 8 A): the chip FILLED with the voice's colour, its name inside in dark
 * ink ("VOCÊ · SOPRANO"; two voices played: the chip split between their colours). `names` as shown
 * (partKey: an Invention's Upper and Lower).
 */
export function VoiceLegend({ names, played, ink, alone = false, families }: { names: string[]; played: number[]; ink: (i: number) => string; alone?: boolean; families?: Family[] }) {
  const mine = played.filter((i) => i < names.length);
  // D402: the tutorial before 1.5: your voice's label alone (the others named once another voice plays).
  const others = alone ? [] : names.map((_, i) => i).filter((i) => !mine.includes(i));
  // D1096: a big chorus (ten lines or more): the sung voices and the continuo one by one, the instruments by group (families.ts legendGroups), so that it fits two lines.
  const groups = bigLegend(names, families, names.map((_, i) => ink(i)), (i) => others.includes(i));
  const fill = mine.length > 1 ? `linear-gradient(90deg, ${mine.map((i, k) => `${ink(i)} ${(100 * k) / mine.length}% ${(100 * (k + 1)) / mine.length}%`).join(", ")})` : ink(mine[0] ?? 0);
  return (
    <>
      <span className="tb-you-chip" id="legend-you" style={{ background: fill, borderColor: ink(mine[0] ?? 0) }}>
        {/* D691: a voice with no name (BASICS's exercises): YOU alone, not "YOU · YOU". */}
        <span>{mine.some((i) => names[i]) ? tr("YOU · {voice}", { voice: mine.filter((i) => names[i]).map((i) => voiceName(names[i])).join(" + ") }) : tr("YOU")}</span>
      </span>
      {groups
        ? groups.map((g) => (
            <span key={g.voices[0]} className="tb-legend-other" style={{ color: g.ink, opacity: 0.6 }}>
              {g.swatches ? null : "■ "}
              {g.swatches ? <span style={{ color: "#ecead9" }}>{g.label}</span> : g.group ? g.label : voiceName(names[g.voices[0]])}
              {/* D1100: a choir named as one (the Osanna's): its singers' colours after it. */}
              {g.swatches?.map((c, k) => (
                <span key={k} style={{ color: c }}> ■</span>
              ))}
            </span>
          ))
        : others.map((i) => (
            <span key={names[i]} className="tb-legend-other" style={{ color: ink(i), opacity: 0.6 }}>
              ■ {voiceName(names[i])}
            </span>
          ))}
    </>
  );
}
