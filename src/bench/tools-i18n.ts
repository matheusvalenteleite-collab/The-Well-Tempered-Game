/**
 * D326 (D1971: the TOOLS panel is retired; only the practice tag's words stay): TOOLS' words in Portuguese and Spanish, kept beside the panel (not in pt.ts / es.ts, which other
 * work changes at the same time); `tt` is `tr` for them (English the key, `{n}` blanks filled).
 */
import { lang, tr } from "../i18n/index.ts";

export const TOOLS_PT: Record<string, string> = {
  "PRACTICE · BARS {bars}": "PRÁTICA · COMPASSOS {bars}",
  "THE OTHERS · BARS {bars}": "OS OUTROS · COMPASSOS {bars}",
};

export const TOOLS_ES: Record<string, string> = {
  "PRACTICE · BARS {bars}": "PRÁCTICA · COMPASES {bars}",
  "THE OTHERS · BARS {bars}": "LOS OTROS · COMPASES {bars}",
};

/** TOOLS' text in the language in force (the English if none). */
export function tt(text: string, vars?: Record<string, string | number>): string {
  const l = lang();
  const d = l === "pt" ? TOOLS_PT : l === "es" ? TOOLS_ES : null;
  const s = d?.[text] ?? text;
  // Through `tr` for the blanks (its dictionaries do not hold these keys: the text comes back filled).
  return tr(s, vars);
}
