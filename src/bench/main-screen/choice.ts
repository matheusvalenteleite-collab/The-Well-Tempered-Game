/** The main screen's choice (piece, voice, mode, where from) and what this device remembers of it: read, mended (`sane`) and kept. Also `Phase`: which screen is up. */
import type { ReactNode } from "react";
import { fugueById, fugueOnly } from "../../touch/fugue.ts";
import { preludeReady } from "../../touch/prelude-plan.ts";
import { startTick, voicesFrom } from "../../touch/voice-mode.ts";
import type { ArtStats } from "../articulation.ts";
import { APP } from "../config.ts";
import type { FeatId } from "../feats.ts";
import { defaultVoice } from "../flow.ts";
import type { Line } from "../lessons.ts";
import { bookTwoOpen, liteExtra, litePlatform, liteTabOf, liteTabs, liteVoice, readLite, startHere } from "../lite.ts";
import { type KeysLayout, type ProtoId, PROTOS } from "../protos.ts";
import type { Sheet } from "../score-sheet.ts";
import { fugueOf, isPrelude, locked, paired, preludeOf } from "../stages.ts";
import type { Tier } from "../tiers.ts";
import { unlocked } from "../unlock.ts";

export const PICK_KEY = "tb-pick-v2";

/** D233: ⚙ PLAY ON: AUTO (from the pointer) or a platform chosen. */
export const PLATFORM_KEY = "tb-platform-v1";

export const LAG_KEY = "tg-lag";

export const LAG_SETUP_KEY = "tg-lag-setup";

// D203: a new key, so that every player starts on the fugue's own sound.
// D208: a new key, so every player starts on the sampled harpsichord.
// D246: each piece its own sound (piece-sound.ts), the player's choice kept per piece.
export const SOUND_KEY = "tg-sound-by-piece-v1";

export const beginner = (best: Readonly<Record<string, string>>) => !Object.values(best).some((g) => g === "S" || g === "A" || g === "B");

export const DEFAULT_SOUND = "harpsichordSampled";

export const TUNING_KEY = "tg-tuning";

/** D327: play.html's ⚙ TUNING (INSTRUMENT DEFAULT where nothing is kept). */
export const LITE_TUNING_KEY = "tb-lite-tuning-v1";

// D219: WITH KIMIKO ISHIZAKA, the player's voice has its own sound (over her piano), kept apart.
export const HER_SOUND_KEY = "tb-her-sound-v1";

/**
 * D219: the player's voice over her piano: TRAVERSO (sound.ts), a breathy, sustained baroque flute (an
 * organ's stopped flute for the lower voices). A piano's note is struck and dies away; a flute's holds
 * steady with no hammer, so the player hears their own line apart from hers without covering her, and
 * a note held (or let go too soon) is heard as such; its sine-like tone adds few partials to clash
 * with hers. ⚙ SOUND overrides it.
 */
export const HER_SOUND = "traverso";

export interface Pick {
  proto: ProtoId;
  piece: string;
  voice: number;
  share: number;
  /** Unused since D208 (SIDEWAYS withdrawn). */
  legato: boolean;
  /** D219: WITH KIMIKO ISHIZAKA (D233: once unlocked; LADDER and the computer's modes, where her recording exists). */
  her: boolean;
  /** D216, KIMIKO: the player's own notes over her recording: a little under her, softer, or silent (judged only). */
  mine: Mine;
  /** D230: the computer HIGHWAY's keys: the home row's lanes, or SCALE KEYS (the experiment). */
  keys: KeysLayout;
}

export type Mine = "on" | "soft" | "off";

/** D216: YOUR VOICE's levels (the player's notes' gain; 1 elsewhere). */
export const MINE: Record<Mine, number> = { on: 0.75, soft: 0.4, off: 0 };

export const DEFAULT: Pick = { proto: "ladder", piece: "wtc1f02", voice: 1, share: 0, legato: false, her: false, mine: "on", keys: "home" };

export function load<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : (JSON.parse(v) as T);
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* no storage */
  }
}

/** D260: the minimal page's headphones' delay, for this visit only (sessionStorage). */
export function sessionLag(): number | null {
  try {
    localStorage.removeItem(LAG_KEY);
    const v = sessionStorage.getItem(LAG_KEY);
    return v === null ? null : (JSON.parse(v) as number | null);
  } catch {
    return null;
  }
}

export function saveSessionLag(l: number | null, setup?: string) {
  try {
    if (l === null) sessionStorage.removeItem(LAG_KEY);
    else sessionStorage.setItem(LAG_KEY, JSON.stringify(l));
    // D308: the output it was tapped with (BLUETOOTH MODE's AUTO counts it only there: headphones.ts btAuto).
    if (l === null || setup === undefined) sessionStorage.removeItem(LAG_SETUP_KEY);
    else sessionStorage.setItem(LAG_SETUP_KEY, setup);
  } catch {
    /* this page only */
  }
}

export function sessionLagSetup(): string | undefined {
  try {
    return sessionStorage.getItem(LAG_SETUP_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}

export function sane(p: Pick): Pick {
  const known = fugueById(p.piece).id === p.piece ? p.piece : DEFAULT.piece;
  // D229: Book I's preludes are stage 1 (stages.ts); a locked fugue gives its prelude; Book II's preludes still give their fugues.
  const pair = paired(known) && isPrelude(known) ? known : fugueOnly(known);
  // D232: a piece whose tier is closed gives I/1's prelude. D237: the minimal page has its own unlocking (lite.ts), Book I only.
  // D263: on a phone the minimal page has no preludes: a prelude gives its fugue.
  const mob = APP.lite && litePlatform() === "mobile";
  // D275: and Book II's fugues. D343: those and the MORE BACH and CHORALES pieces only once unlocked (unlock.ts).
  // Main board (2.70): a piece whose tab is shown to everyone (THE ART OF FUGUE, THE INVENTIONS AND SINFONIAS) is
  // chosen as any book's fugue: the owner found their tiles "not selectable, and thus unplayable".
  // D980 (reverses D263 for the planned preludes): a ready prelude (prelude-plan.ts `preludeReady`) is played on a phone
  // too, Book II's included; one not ready still gives its fugue.
  // D988: the developer view only for now (unlock.ts `unlocked`); the normal view as before.
  const readyPrelude = unlocked() && preludeReady(known) && (known.startsWith("wtc1") || bookTwoOpen());
  const piece = APP.lite && readyPrelude ? known : APP.lite ? (paired(pair) ? (mob && isPrelude(pair) && !APP.glennPilot ? fugueOf(pair) : pair) : ((unlocked() || liteTabs().some(([t]) => t === liteTabOf(pair))) && liteExtra(pair)) || (/^wtc2f\d\d$/.test(pair) && bookTwoOpen()) ? pair : startHere(mob)) : locked(pair) ? (locked(preludeOf(pair)) ? "wtc1p01" : preludeOf(pair)) : pair;
  const f = fugueById(piece);
  const share = Math.min(0.99, Math.max(0, p.share || 0));
  const singing = voicesFrom(f, startTick(f, share));
  // D237: a fugue's voice of the first entry by default (flow.ts). D251: a prelude always its own part
  // (stages.ts `preludePart`), whatever was chosen or kept before.
  // D369: on play.html an unfinished fugue offers the second voice to enter; a finished one the voice last played.
  // D980 (reverses D251 on play.html): a ready prelude's voice is the player's choice among PRELUDE_PLAN's offered.
  const voice = (f.kind !== "prelude" || (APP.lite && preludeReady(f.id))) && singing.includes(p.voice) ? p.voice : APP.lite ? liteVoice(f, singing, readLite().beaten.includes(f.id)) : defaultVoice(f, singing);
  // D219: a stored mode withdrawn (HIGHWAY, TWO VOICES, KIMIKO on a phone) falls back to LADDER; a stored KIMIKO as LADDER WITH KIMIKO.
  const was = p.proto as string;
  const proto = PROTOS.some((x) => x.id === was) ? p.proto : DEFAULT.proto;
  // D233: EASY's level no longer chosen (protos.ts easyOf).
  const { voice2: _v2, fail: _fail, easy: _easy, ...rest } = p as Pick & { voice2?: number; fail?: boolean; easy?: string };
  return { ...DEFAULT, ...rest, piece, share, voice, proto, legato: !!p.legato, her: was === "kimiko" || p.her === true, mine: p.mine in MINE ? p.mine : DEFAULT.mine, keys: p.keys === "scale" ? "scale" : "home" };
}

/** D237: "title" is the pop-up over the cards (HOME, the wheel, the minimal page's grid). */
export type Phase = { kind: "home" } | { kind: "title" } | { kind: "play" } | { kind: "result"; stage?: { won: boolean; fugue: string }; her?: boolean; right: number; wrong: number; missed: number; stray: number; of: number; score: number; grade: string; captured: number; entries: number; maxStreak: number; failedBar: number | null; lastBar?: number; free?: { mordents: number; shorts: number; trills: number }; progress?: number; sheet?: Sheet; best?: { before: number | null; fresh: boolean; old?: number | null } | null; art?: ArtStats; lanes?: { exact: number; relative: number }; report?: string; seal: { kind: string; earned: boolean; why: string } | null; tempo?: { beat: string; pct: number; apart: boolean }; feats?: FeatId[]; opened?: Tier[]; next?: string | null } | { kind: "settings" } | { kind: "achievements"; fresh?: FeatId[] } | { kind: "lessons"; focus?: ProtoId } | { kind: "talk"; lines: Line[]; next: "play" | "again" | "advance" | "watch" } | { kind: "mtalk"; title: string; lines: Line[]; choices?: { label: string; act: () => void }[]; extra?: ReactNode; done?: () => void };

/** D239: the bench's modes whose first-game rule has been played past. */
export const HINTS_KEY = "tb-hints-v1";
