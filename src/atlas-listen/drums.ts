/**
 * Atlas LISTEN's DRUMS row (Dnew-atlas-track-panel-1): any sound under any drummer, or none. Nothing here is stored: the game's own
 * choice (localStorage `tb-lite-drums`, the piece's `tb-lite-drum-preset:`) is only READ. The listener's pick lives in the engine.
 * Default (null): the game's own DRUMS switch (off: the seven bands drum on their own; on: every sound drums, HOME or the stored pick).
 * Else: the drum library's drummer (`setBacking` + `setDrumStyle`, in memory) stands in for the band's own ("never two drummers").
 */
import { setBacking, setDrums } from "../touch/sound.ts";
import { NO_DRUMS, chosenStyle, drumMenuFor, forgetDrumStyle, homeFor, setDrumStyle, styleInfo, type DrumMenuItem } from "../touch/drum-library.ts";

/** The game's DRUMS switch key (src/bench/LiteDrums.tsx; a .tsx the tests cannot load, so the key is held here and a test compares them). READ only. */
export const GAME_DRUMS_KEY = "tb-lite-drums";
export function liteDrums(): boolean {
  try {
    return localStorage.getItem(GAME_DRUMS_KEY) === "1";
  } catch {
    return false;
  }
}
function applyLiteDrums(on: boolean): void {
  setDrums(false);
  setBacking(on);
}

/** The seven bands that carry their own groove (presets.ts) and the library style that is their drummer. */
export const BAND_KITS: readonly { band: string; style: string }[] = [
  { band: "JAZZ QUARTET", style: "brushes" },
  { band: "SALSA", style: "salsa" },
  { band: "CHORINHO", style: "choro" },
  { band: "ABBEY ROAD", style: "abbey" },
  { band: "BEATLES", style: "beatles" },
  { band: "PSYCH (KRAUTROCK)", style: "motorik" },
  { band: "BOSSA NOVA", style: "bossa" },
];

/** Puts the choice into the game's sound state for this piece: null, the game's own switch (read, never written); else this visit's drummer. */
export function applyDrumChoice(piece: string, choice: string | null): void {
  if (choice === null) {
    forgetDrumStyle(piece);
    applyLiteDrums(liteDrums());
  } else {
    applyLiteDrums(true);
    setDrumStyle(piece, choice);
  }
}

export interface DrumOption {
  /** The select's value; `style` is what the engine takes (null: as the game). */
  key: string;
  label: string;
  style: string | null;
  group: "game" | "off" | "kits" | "sound" | "all";
  fits?: boolean;
}

/** What "as the game" means right now, in the row's own words. */
export function gameDrumsLabel(piece: string, sound: string): string {
  if (!liteDrums()) return "AS THE GAME: OFF (the band's own)";
  return `AS THE GAME: ON (${styleInfo(chosenStyle(piece) ?? homeFor(piece, sound)).label})`;
}

/** Every choice the row offers, in the order of its menu: AS THE GAME, OFF, the seven bands' drummers, this sound's HOME, every style. */
export function drumOptions(piece: string, sound: string): DrumOption[] {
  const menu: DrumMenuItem[] = drumMenuFor(piece, sound);
  return [
    { key: "game", label: gameDrumsLabel(piece, sound), style: null, group: "game" },
    { key: "off", label: "OFF", style: NO_DRUMS, group: "off" },
    ...BAND_KITS.map((k): DrumOption => ({ key: `kit:${k.style}`, label: k.band, style: k.style, group: "kits" })),
    ...menu.map((m): DrumOption => ({ key: `style:${m.style}`, label: m.home ? `${m.name} (HOME)` : m.name, style: m.style, group: m.home ? "sound" : "all", fits: m.fits })),
  ];
}
