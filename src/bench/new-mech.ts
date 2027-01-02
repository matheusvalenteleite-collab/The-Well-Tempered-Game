/**
 * D1059, NEW MECHANICS IN THE DEVELOPER VIEW (the owner: try bowing in real fugues on STRING CONSORT): play.html's SETTINGS, unlocked
 * only (unlock.ts `unlocked`), a switch kept on the device, default OFF. ON: the bow (MECH.bow, D1055-D1058) and its recordings, as
 * THE NEW LAB has them, from the page's next load. A device not unlocked never reads it: nothing changes for any player.
 * D1060 (WTC 3.36): the owner ("I like new mechanics, it can ship to main game as default for string instruments"): the bow is
 * play.html's default for every player; the developer view's switch now turns it OFF (kept as "off"), unlocked devices only.
 */
import { PSYCH_FX } from "../touch/psych-fx.ts";
import { HANDS_SCOPE } from "../touch/synth-hands.ts";
import { SHAKE_PROTO } from "../touch/shake-voice.ts";
import { lockMech } from "./mechanics.ts";
import { setBowLayersWanted } from "../touch/sampled.ts";
import { unlocked } from "./unlock.ts";

export const NEW_MECH_KEY = "tg-new-mechanics-v1";

/** D1060: the switch as kept (ON where nothing is kept or storage is out of reach: the game's default). */
export function newMechStored(): boolean {
  try {
    return typeof localStorage === "undefined" || localStorage.getItem(NEW_MECH_KEY) !== "off";
  } catch {
    return true;
  }
}
export function saveNewMech(on: boolean) {
  try {
    if (on) localStorage.removeItem(NEW_MECH_KEY);
    else localStorage.setItem(NEW_MECH_KEY, "off");
  } catch {
    /* this visit only */
  }
}
/** At the page's start (play.html): the new mechanics on for every player (D1060), unless an unlocked device switched them off. Returns whether they are. */
export function applyNewMech(): boolean {
  const on = !unlocked() || newMechStored();
  // D2097: REPEAT for every player (the owner's rulings D1078/D1079), where the print marks repeats, whatever the switch says.
  lockMech({ repeat: true });
  if (on) {
    // D1474: the developer view's STRING CONSORT bowed freely (THE FREE BOW, a prototype for the owner); every player as before.
    // D1453: and its harpsichord's ornaments plucked by the thumb's own moves (THE THUMB'S KEYS). D1510: and REPEAT shown there
    // (its three ways with the printed ornaments on the harpsichord, no settings switch to find first).
    // D1530: THE THUMB'S KEYS step 1 (trill and mordent) on for every player; its later layers (keysMore), the free bow and REPEAT stay in the developer view. The drums' feel (D1497, MECH.drumFeel) is on for every player too (the owner heard it: "drums are good").
    // D1640 (owner, 5 Dec: "ornaments are bugged on harpsichord. urgent"): THE THUMB'S KEYS OFF for everyone, the developer view too
    // (keysMore needs them, so gestures 3-8 rest with them): a flick plays the whole printed ornament again, as before D1530.
    // D1750-D1751: and the band making room under a loud line, the winds' free breath (developer view only, for the owner's ear).
    lockMech({ bow: true, thumbKeys: false, drumFeel: true, ...(unlocked() ? { freeBow: true, bandRoom: true, freeBreath: true } : {}) });
    setBowLayersWanted(true);
  }
  return on;
}

/**
 * D1066, GUITAR & TILT (Batch 2: the guitars' hands, D1061-D1064; PSYCH's tilt, D1065). The owner ("directly to main game, I
 * believe you"): on for every player at play.html's load, as the bow (D1060); the developer view's switch (unlocked devices only)
 * turns it OFF (kept as "off", GUITAR_TILT_KEY). MECH_DEFAULTS keeps both off: THE OLD LAB, the Lab's pages and takes recorded
 * without them replay as before (a take's notes carry Play.guitar, set by the game as each note starts).
 */
export const GUITAR_TILT_KEY = "tg-guitar-tilt-v1";
export function guitarTiltStored(): boolean {
  try {
    return typeof localStorage === "undefined" || localStorage.getItem(GUITAR_TILT_KEY) !== "off";
  } catch {
    return true;
  }
}
export function saveGuitarTilt(on: boolean) {
  try {
    if (on) localStorage.removeItem(GUITAR_TILT_KEY);
    else localStorage.setItem(GUITAR_TILT_KEY, "off");
  } catch {
    /* this visit only */
  }
}
/**
 * D1066: at play.html's start: the guitars' hands on for every player, unless an unlocked device switched them off. D1071 (WTC 3.38):
 * the tilt RETIRED for now (the owner: "Tilting didn't work nor steering … Retire TILTING for now"): MECH.tilt stays off for every
 * player (no motion prompt: guitaring.ts askTilt asks only under MECH.tilt); an unlocked device may switch it on (TILT_KEY, default
 * off) to research it.
 */
export function applyGuitarTilt(): boolean {
  const on = !unlocked() || guitarTiltStored();
  if (on) lockMech({ guitar: true });
  // D1241: PSYCH's guitar plain at the tap, its pedalboard by gesture (psych-fx.ts), with the guitarist's hands: GUITAR HANDS off
  // turns it off too (fxNow needs MECH.guitar).
  PSYCH_FX.on = on;
  if (unlocked() && tiltStored()) lockMech({ tilt: true });
  return on;
}
/** D1071: the parked tilt, the developer view's switch (default OFF; kept as "on"). */
export const TILT_KEY = "tg-tilt-research-v1";
export function tiltStored(): boolean {
  try {
    return typeof localStorage !== "undefined" && localStorage.getItem(TILT_KEY) === "on";
  } catch {
    return false;
  }
}
export function saveTilt(on: boolean) {
  try {
    if (on) localStorage.setItem(TILT_KEY, "on");
    else localStorage.removeItem(TILT_KEY);
  } catch {
    /* this visit only */
  }
}

/**
 * D1158-D1159, SYNTH & CHIP HANDS (Batch 3: the synthesizers' and chips' flick, push and shake; MECH.synth). D1190 (WTC 3.61, the
 * owner: "release to players"): on for every player at play.html's load for SWITCHED-ON, GAME BOY and TOMITA (synth-hands.ts
 * HANDS_RELEASED), as the guitars' hands (D1066). An unlocked device's switch (SYNTH_KEY): "off" none; absent the players' three;
 * "all" every built sound (CLASSIC CHIP, SID 64, VOCAL SYNTH too: round one's, for the lab; the old "on" read as "all").
 */
export const SYNTH_KEY = "tg-synth-hands-v1";
export type SynthMode = "off" | "players" | "all";
export function synthMode(): SynthMode {
  try {
    const v = typeof localStorage === "undefined" ? null : localStorage.getItem(SYNTH_KEY);
    return v === "off" ? "off" : v === "all" || v === "on" ? "all" : "players";
  } catch {
    return "players";
  }
}
export function saveSynth(mode: SynthMode) {
  try {
    if (mode === "players") localStorage.removeItem(SYNTH_KEY);
    else localStorage.setItem(SYNTH_KEY, mode);
  } catch {
    /* this visit only */
  }
}
/** At the page's start (play.html): the hands on for every player (the released three); an unlocked device as its switch says. */
export function applySynth(): boolean {
  const mode: SynthMode = unlocked() ? synthMode() : "players";
  HANDS_SCOPE.all = mode === "all";
  const on = mode !== "off";
  if (on) lockMech({ synth: true });
  return on;
}

/**
 * D1193, THE ORNAMENT SLURS RELEASED (D1074, D1076; the owner, 1 Dec 2026, on the two listening pages: "the slurs suggestion are
 * great. go with your suggestions"): every player's ornaments sound as the instrument makes them (shake-voice.ts: one note carrying
 * the ornament's pitches on brass, GAME BOY's pulses, the synthesizers, winds, voices and bowed strings; the guitars' hammer-ons), and
 * the sway is the instrument's own motion (BACH BRASS's lip vibrato, the organ's tremulant). On at play.html's load; an unlocked
 * device's developer switch ORNAMENT SLURS can turn it off (SLURS_KEY "off"). The Lab and takes keep SHAKE_PROTO off (as before).
 */
export const SLURS_KEY = "tg-ornament-slurs-v1";
export function slursStored(): boolean {
  try {
    return typeof localStorage === "undefined" || localStorage.getItem(SLURS_KEY) !== "off";
  } catch {
    return true;
  }
}
export function saveSlurs(on: boolean) {
  try {
    if (on) localStorage.removeItem(SLURS_KEY);
    else localStorage.setItem(SLURS_KEY, "off");
  } catch {
    /* this visit only */
  }
}
export function applySlurs(): boolean {
  const on = !unlocked() || slursStored();
  SHAKE_PROTO.on = on;
  return on;
}
