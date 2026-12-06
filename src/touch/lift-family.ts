/**
 * THE FAMILY LIFT (D2008, owner chose C on the listening page, 6 Dec; chip excluded, D1969): the performer's lift, each instrument its own way,
 * for the harpsichord, strings, oboe, organ and piano sounds only; every other sound is unchanged. Entries: the player's own subject +1.5 dB, the band's 0 dB.
 * Never a note added or dropped; level is never the means (the page's renders calibrate the side-effects of colour away, FAMILY.lv).
 * The band's other voices (band notes, step.ts) may take timing and touch; the PLAYER's own note takes colour only (timbre, attack, vibrato,
 * registration), never timing or articulation (proto-game.ts balanced).
 *   harpsichord: the band's subject leans in (late start) and joins fuller; the others touch shorter in the entry's first bar and let go before it.
 *   piano: the subject a firmer touch (the firm recording) and a melody lead; the others the soft recording; no pedal is lifted (none is modelled).
 *   strings: the subject nearer the bridge (brighter), a bite at the start, warm vibrato on long notes; the others sul tasto, still, a bow change before the entry.
 *   oboe: the subject a clear tongued start; the others breathe (a gap at the end of a long note under the entry, or just before it).
 *   organ: a stretch of a voice (from a rest to a rest) sits on ONE registration: reed if it starts on a subject entry, else flute.
 */
import type { TouchFugue } from "./fugue.ts";
import type { Play } from "./chip.ts";
import type { StopId } from "./registration.ts";
import { headsOf } from "./lift-heads.ts";
import { OWN_HAND_STOPS } from "./fugue-form.ts";
import type { SubjectCues } from "./subject-fx.ts";
import { preset } from "./sound.ts";

export type FamilyId = "harpsichord" | "strings" | "oboe" | "organ" | "piano";
/** The sound ids that carry the lift, and the family each follows (D2008). */
const SOUND_FAMILY: Readonly<Record<string, FamilyId>> = {
  harpsichordSampled: "harpsichord", stringConsort: "strings", oboeTrio: "oboe", chamberOrgan: "organ", pianoSampled: "piano",
};
/** Level-neutralising factors per class of note (tools/touch/listening-session/lift-family/lv.json, D1967): colour changes no level. */
const LV: Readonly<Record<FamilyId, { subj: number; other: number }>> = {
  harpsichord: { subj: 1, other: 1 },
  strings: { subj: 0.9215669870105239, other: 1.0544575462104055 },
  oboe: { subj: 0.9926869392203126, other: 1.0000002582114271 },
  organ: { subj: 1.221481334850503, other: 0.8922421256127956 },
  piano: { subj: 0.9517270837097106, other: 0.9955314005408231 },
};
/** The player's own subject entries' lift under the family (dB); the band's is 0. */
export const FAMILY_PLAYER_ENTRY_DB = 1.5;
/** A test or render driver may force a family (or null for none) here; undefined = follow the current sound. */
export const FAMILY: {
  force: FamilyId | null | undefined;
  /** The family of the current sound (none for any other sound): no settings switch. */
  readonly on: FamilyId | null;
  /** Linear level factors for the subject's notes and the others', measured by the page's calibration so that colour changes no level. */
  readonly lv: { subj: number; other: number };
  leanMs: number; joinMs: number; detachFrac: number; detachMaxMs: number; clearMs: number; clearCap: number; leadMs: number; breathMs: number;
  pianoTone: number; stringTone: number; stringBite: number; stringVib: number;
} = {
  force: undefined,
  get on() { return this.force !== undefined ? this.force : SOUND_FAMILY[preset().id] ?? null; },
  get lv() { return LV[this.on ?? "harpsichord"]; },
  leanMs: 40, joinMs: 30, detachFrac: 0.15, detachMaxMs: 60, clearMs: 40, clearCap: 0.25, leadMs: 15, breathMs: 70,
  pianoTone: 4, stringTone: 3, stringBite: 0.6, stringVib: 30,
};

/** The entry gain under the family: the player's +1.5 dB, the band's 0 dB; null when the sound has no family (the ordinary D508 gains stand). */
export function famEntryGain(player: boolean): number | null {
  return FAMILY.on ? (player ? 10 ** (FAMILY_PLAYER_ENTRY_DB / 20) : 1) : null;
}

export interface FamBand { cutS: number; earlyS: number; lateS: number; extS: number; play: Play }

const stretches = new WeakMap<TouchFugue, Map<string, StopId[]>>();
/** The organ's registration of the stretch holding this note (decided at the stretch's start, kept to its end). */
function organReg(f: TouchFugue, cues: SubjectCues, voice: number, on: number): StopId[] {
  let m = stretches.get(f);
  if (!m) {
    m = new Map();
    stretches.set(f, m);
    f.voices.forEach((notes, v) => {
      let reg: StopId[] = ["flute"];
      let end = -1;
      for (const [non, ndur] of [...notes].sort((a, b) => a[0] - b[0])) {
        if (end < 0 || non > end) reg = cues.note(v, non)?.head ? ["reed"] : ["flute"];
        m!.set(`${v}:${non}`, reg);
        end = Math.max(end, non + ndur);
      }
    });
  }
  return m.get(`${voice}:${on}`) ?? ["flute"];
}

/** Colour only (the player's own note keeps his time and articulation): the Play fields to merge, and the level factor. */
export function famPlayer(f: TouchFugue, cues: SubjectCues, voice: number, on: number): { play: Play; lv: number } | null {
  const fam = FAMILY.on;
  if (!fam) return null;
  const sn = cues.note(voice, on);
  const other = !sn && cues.dullness(voice, on) > 0;
  const play: Play = {};
  if (fam === "piano") { if (sn) { play.layer = "firm"; play.tone = FAMILY.pianoTone; } else if (other) play.layer = "soft"; }
  else if (fam === "strings") {
    if (sn) { play.tone = FAMILY.stringTone; play.crisp = sn.head ? FAMILY.stringBite : FAMILY.stringBite / 2; if (sn.long) play.vib = FAMILY.stringVib; }
    else if (other) { play.tone = -FAMILY.stringTone; play.vib = 0; }
  } else if (fam === "oboe") { if (sn?.head) { play.crisp = 1; play.tone = 4; } }
  const oreg = fam === "organ" ? organReg(f, cues, voice, on) : null;
  // Dnew-claude-organ-trio-colours-1: in the trio sonatas each hand keeps its own stop (fugue-form.ts OWN_HAND_STOPS): no stretch registration.
  if (oreg && !OWN_HAND_STOPS.has(f.id)) play.famReg = oreg;
  const cls = oreg ? (oreg[0] === "reed" ? "subj" : "other") : sn ? "subj" : other ? "other" : "plain";
  if (cls === "plain") return null;
  return { play, lv: cls === "subj" ? FAMILY.lv.subj : FAMILY.lv.other };
}

/** A band note: timing and touch (and colour) at the entries. */
export function famBand(f: TouchFugue, cues: SubjectCues, timeAt: (t: number) => number, voice: number, on: number, lenS: number): FamBand {
  const fam = FAMILY.on!;
  const out: FamBand = { cutS: 0, earlyS: 0, lateS: 0, extS: 0, play: {} };
  const sn = cues.note(voice, on);
  const other = !sn && cues.dullness(voice, on) > 0;
  const t0 = timeAt(on);
  let across = false, inBar = false, near = false;
  for (const e of headsOf(f, cues)) {
    if (e.voice === voice) continue;
    if (on < e.on && t0 + lenS > timeAt(e.on)) across = true;
    else if (on >= e.on && on < e.barEnd) inBar = true;
    if (on < e.on && t0 + lenS > timeAt(e.on) - 0.12) near = true;
  }
  const cap = (ms: number, c: number) => Math.min(ms / 1000, c * lenS);
  const me = f.voices[voice].find((y) => y[0] === on);
  const joined = !!me && f.voices[voice].some((x) => x[0] === me[0] + me[1]);
  let cls = sn ? "subj" : other ? "other" : "plain";
  const pl = out.play;
  if (fam === "harpsichord") {
    if (sn?.head) out.lateS = FAMILY.leanMs / 1000;
    if (sn && joined) out.extS = FAMILY.joinMs / 1000;
    if (!sn && inBar) out.cutS = Math.min(FAMILY.detachFrac * lenS, FAMILY.detachMaxMs / 1000);
    if (!sn && across) out.cutS = Math.max(out.cutS, cap(FAMILY.clearMs, FAMILY.clearCap));
  } else if (fam === "piano") {
    if (sn) { pl.layer = "firm"; pl.tone = FAMILY.pianoTone; out.earlyS = FAMILY.leadMs / 1000; } else if (other) pl.layer = "soft";
  } else if (fam === "strings") {
    if (sn) { pl.tone = FAMILY.stringTone; pl.crisp = sn.head ? FAMILY.stringBite : FAMILY.stringBite / 2; if (sn.long) pl.vib = FAMILY.stringVib; }
    else if (other) { pl.tone = -FAMILY.stringTone; pl.vib = 0; pl.crisp = 0; }
    if (!sn && near) out.cutS = cap(FAMILY.clearMs, FAMILY.clearCap);
  } else if (fam === "oboe") {
    if (sn?.head) { pl.crisp = 1; pl.tone = 4; }
    if (!sn && (near || (other && lenS >= 0.3))) out.cutS = cap(FAMILY.breathMs, 0.3); /* a breath at the end of a long note under an entry */
  } else if (fam === "organ") {
    const reg = organReg(f, cues, voice, on);
    if (!OWN_HAND_STOPS.has(f.id)) pl.colour = { reg }; // Dnew-claude-organ-trio-colours-1: the trios' hands keep their stops
    cls = reg[0] === "reed" ? "subj" : "other";
    if (!sn && other) out.cutS = Math.min(0.12 * lenS, 0.06);
  }
  const lvl = cls === "subj" ? FAMILY.lv.subj : cls === "other" ? FAMILY.lv.other : 1;
  if (lvl !== 1) pl.level = lvl;
  return out;
}
