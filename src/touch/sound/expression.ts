/** Which sounds take Busoni's dynamics, tone and register; the chip's volume and duty steps. Moved from sound.ts (code audit, Phase 2, D1119); move only. */
/**
 * TRIAL (instruments-trials), a prototype switch for the audit: when on, Busoni's whole-reading dynamics
 * (the band's printed levels, hairpins and palettes: phrasing.ts, as the piano's; the player's line level,
 * Play.lineDb: proto-game.ts lineAt) reach every sustaining sound that can make dynamics (DYNAMIC_SOUNDS),
 * on a phone in its narrower range (whole-reading.ts PHONE_DYN_RANGE, inside the plan's levels). Off: as before.
 * D431 (the owner: "busoni on by default and Busoni leads"): on by default, as the trials mapped it.
 */
export let EXPRESSIVE_ALL = true;
export function setExpressiveAll(on: boolean) {
  EXPRESSIVE_ALL = on;
}
/** The sounds EXPRESSIVE_ALL reaches (not the harpsichord, the organ: no dynamics by nature; the piano has them always). */
export const DYNAMIC_SOUNDS: ReadonlySet<string> = new Set(["stringConsort", "ddspStrings", "ddspYou", "baroqueBand", "oboeTrio", "bachBrass", "jazzQuartet", "salsa", "chorinho", "abbeyRoad", "beatles", "accordion", "krautrock", "bossaNova", "soloVoices", "vocalSynth", "trialWinds", "vaudeville", "fluteHarp", "orchestraOrgan"]);
/** Whether the whole-reading dynamics reach this sound beyond the piano's (EXPRESSIVE_ALL on and a sound that can make dynamics). */
export const expressiveAll = (id: string): boolean => EXPRESSIVE_ALL && DYNAMIC_SOUNDS.has(id);
/**
 * TRIAL, EXPRESSIVE_ALL on the chips, consoles and synthesizers (the owner: "chipsets might not have dynamic
 * variations but tone variations"): the reading's planned level (dB: its printed level, hairpins, palette weight;
 * the band's notes and the player's line) moves the TONE, by family, through the touch's own parameters
 * (touch-expr.ts landing, as if the thumb landed TONE_DB_SPAN dB further toward the strong side per bar's
 * width), and the loudness only a little (a quarter of it, within ±TONE_LEVEL_DB): chip.ts Chip.toned.
 */
export const TONE_SOUNDS: ReadonlySet<string> = new Set(["chip", "chipSoft", "chipSofter", "gameboy", "sid64", "super16", "analog", "tomita", "berlinSchool", "berlinMinimal", "detroitTechno", "minimal"]);
export const toneAll = (id: string): boolean => EXPRESSIVE_ALL && TONE_SOUNDS.has(id);
/**
 * TRIAL, EXPRESSIVE_ALL on the harpsichord and the organ (the owner: "give harpsichord and organ some tone
 * variation for busoni's dynamics"): no loudness; the printed LEVELS terrace the registration (registration.ts
 * terraceStops), the hairpins and the palette's weights a small brightness (chip.ts, a high shelf within
 * ±SWELL_TONE_DB). The colour plan's stops and the player's own win.
 */
export const REGISTER_SOUNDS: ReadonlySet<string> = new Set(["harpsichordSampled", "chamberOrgan"]);
export const registerAll = (id: string): boolean => EXPRESSIVE_ALL && REGISTER_SOUNDS.has(id);
/** D431: whether Busoni's reading reaches this sound's level, tone or registration (the piano always; the others by EXPRESSIVE_ALL). */
export const busoniReaches = (id: string): boolean => id === "pianoSampled" || expressiveAll(id) || toneAll(id) || registerAll(id);
export const SWELL_TONE_DB = 2;
/** The swell's brightness: 0.35 dB a dB of hairpin and weight, within ±SWELL_TONE_DB. */
export const swellToneDb = (db: number) => Math.max(-SWELL_TONE_DB, Math.min(SWELL_TONE_DB, 0.35 * db));
/** The planned dB that moves a tone across the whole of its touch's range (p to f, about ±8 dB, is the range). */
export const TONE_DB_SPAN = 16;
/** The loudness a tone sound keeps of the plan: a quarter, within ±2 dB. */
export const TONE_LEVEL_DB = 2;
export const toneLevelDb = (db: number) => Math.max(-TONE_LEVEL_DB, Math.min(TONE_LEVEL_DB, db / 4));
/**
 * D432, CLASSIC CHIP's and GAME BOY's Busoni (the owner, on the trials' pulse width alone: "i didn't hear the
 * classic chip pulse width. this was not clearly audible to me. can you try something different? maybe a little
 * reverb or delay? i'm afraid it will hurt the polyphony"): no reverb or delay added; what a 2A03 (or a DMG)
 * composer writes into the channel instead. The channel's 4-bit VOLUME (0-15; the DMG's envelope's starting
 * volume): Busoni's level (dB, as the reading plans it: hairpins, phone range and all) scaled ×VOLUME_DB_SCALE
 * within ±VOLUME_DB_MAX about the middle step VOLUME_MID, then quantised to the chip's own step (pp 4, p 5, mp 6, mf 8,
 * f 11, ff 14: about -6, -4, -2.5, 0, +2.8, +4.9 dB); the duty cycle a step wider and fuller at f (from DUTY_UP_DB:
 * 12.5 → 25 → 50%), a step narrower and thinner at p (to DUTY_DOWN_DB); a vibrato of VIB_F_CENTS only on a long
 * note (VIB_F_MIN_S) at f. The bass is never stepped (the 2A03's triangle has no volume register; the DMG's wave
 * channel only four coarse levels): it stays as loud as it is, heard on a phone. Not the loudness of right or
 * wrong: the reading's place in the music, the band's notes and the player's alike.
 */
export const STEPPED_SOUNDS: ReadonlySet<string> = new Set(["chip", "gameboy"]);
export const VOLUME_MID = 8;
export const VOLUME_DB_SCALE = 0.75;
export const VOLUME_DB_MAX = 5;
export const DUTY_UP_DB = 2.5;
export const DUTY_DOWN_DB = -4.5;
export const VIB_F_CENTS = 10;
export const VIB_F_MIN_S = 0.45;
/** D432: the channel's volume step (1-15) for a planned level (dB). */
export const chipVolume = (db: number): number => Math.max(1, Math.min(15, Math.round(VOLUME_MID * 10 ** (Math.max(-VOLUME_DB_MAX, Math.min(VOLUME_DB_MAX, db * VOLUME_DB_SCALE)) / 20))));
/** D432: a pulse's duty a step wider at f, narrower at p (12.5, 25, 50%). */
export function dutyStep(pw: number, db: number): number {
  const ladder = [0.125, 0.25, 0.5];
  const i = pw < 0.19 ? 0 : pw < 0.37 ? 1 : 2;
  return ladder[Math.max(0, Math.min(2, i + (db >= DUTY_UP_DB ? 1 : db <= DUTY_DOWN_DB ? -1 : 0)))];
}
