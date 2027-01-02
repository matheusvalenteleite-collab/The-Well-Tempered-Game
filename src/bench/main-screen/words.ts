/** The main screen's words: the title over the box, the settings' switches in three languages, Kimiko Ishizaka's credit. */
import { lang, pieceName } from "../../i18n/index.ts";
import { fugueName } from "../../touch/fugue-names.ts";
import type { TouchFugue } from "../../touch/fugue.ts";
import { fugueOfPrelude, preludeReady } from "../../touch/prelude-plan.ts";
import { barTitle } from "../more-browse.ts";

/**
 * D469 (design studio; the owner: the fugue's title in the box's top bar during play): the fugue's name before its
 * formal title ("THE IMP · FUGUE 2 IN C MINOR"); the map that ran through it now stands at the left bar's foot.
 */
export function liteTitle(f: TouchFugue): string {
  const title = barTitle(f);
  const formal = lang() === "en" || f.collection ? title.toUpperCase() : pieceName(f.kind, f.key, f.number);
  // D980: a ready prelude by its world's name too (THE SPARROW · PRELUDE 9 IN E MAJOR).
  const name = f.kind === "fugue" ? fugueName(f.id, lang()) : preludeReady(f.id) ? fugueName(fugueOfPrelude(f.id), lang()) : null;
  return name ? `${name.toUpperCase()} · ${formal}` : formal;
}

/** D462: the words of Settings' STAGE switch (the fugue's world behind the box). */
export const STAGE_SWITCH: Record<string, ["full" | "quiet" | "off", string][]> = {
  en: [["full", "FULL"], ["quiet", "QUIET"], ["off", "OFF"]],
  pt: [["full", "CHEIO"], ["quiet", "DISCRETO"], ["off", "DESLIGADO"]],
  es: [["full", "COMPLETO"], ["quiet", "DISCRETO"], ["off", "APAGADO"]],
};

/** D970, D972: the words of Settings' CANONS & FUGUES switch (canons and fugues: masculine plural in Portuguese and Spanish, the mixed pair). */
export const CANONS_SWITCH: Record<string, ["morph" | "off", string][]> = {
  en: [["morph", "MORPH"], ["off", "OFF"]],
  pt: [["morph", "ANIMADOS"], ["off", "DESLIGADOS"]],
  es: [["morph", "ANIMADOS"], ["off", "APAGADOS"]],
};

/** D623: the words of Settings' WORLD SOUNDS switch (the sounds, masculine plural in Portuguese and Spanish). */
export const SFX_SWITCH: Record<string, ["on" | "off", string][]> = {
  en: [["on", "ON"], ["off", "OFF"]],
  pt: [["on", "LIGADOS"], ["off", "DESLIGADOS"]],
  es: [["on", "ACTIVADOS"], ["off", "DESACTIVADOS"]],
};

/** D317: the lab's link in ⚙: where the lab has been opened on this device (`tb-lab`), or `?lab` is in the address (kept from then on). */
export function labLinkOn(): boolean {
  try {
    if (new URLSearchParams(location.search).has("lab")) localStorage.setItem("tb-lab", "1");
    return localStorage.getItem("tb-lab") === "1";
  } catch {
    return false;
  }
}

/** D216, KIMIKO: the credit, on the title card and the result. */
export const HER_CREDIT = "KIMIKO ISHIZAKA, THE OPEN WELL-TEMPERED CLAVIER (2015), CC0";

/** D216: KIMIKO's title-card line (null: no recording of this piece). */
export function herLine(state: "none" | "loading" | "ready" | "failed" | null): string {
  if (state === null) return "NO RECORDING OF THIS PIECE";
  if (state === "failed") return "HER RECORDING CANNOT BE REACHED · TAP TO TRY AGAIN";
  if (state === "ready") return "♪ READY · HER TEMPO, HER A";
  return "LOADING HER RECORDING…";
}
