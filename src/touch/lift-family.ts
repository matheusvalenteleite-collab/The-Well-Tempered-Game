/**
 * LIFT FAMILY STUDY (D1967; listening-page renders only, FAMILY.on is null in the game): the performer's lift, each instrument its own way.
 * Never a note added or dropped; level is never the means (the page's renders calibrate the side-effects of colour away, FAMILY.lv).
 * The band's other voices (band notes, step.ts) may take timing and touch; the PLAYER's own note takes colour only (timbre, attack, vibrato,
 * registration), never timing or articulation (proto-game.ts balanced).
 *   harpsichord: the band's subject leans in (late start) and joins fuller; the others touch shorter in the entry's first bar and let go before it.
 *   piano: the subject a firmer touch (the firm recording) and a melody lead; the others the soft recording; no pedal is lifted (none is modelled).
 *   strings: the subject nearer the bridge (brighter), a bite at the start, warm vibrato on long notes; the others sul tasto, still, a bow change before the entry.
 *   oboe: the subject a clear tongued start; the others breathe (a gap at the end of a long note under the entry, or just before it).
 *   organ: a stretch of a voice (from a rest to a rest) sits on ONE registration: reed if it starts on a subject entry, else flute.
 * Second page (plan L4, "Second page"):
 *   plucked (guitarQuartet): the subject a rest stroke (shelf +3 nearer the bridge, a crisp head); the others a free stroke (shelf -3), a note ringing into an entry damped just before it.
 *   voices (soloVoices; recorded singers have no vowel control, so a shelf stands for the vowel): the subject brighter, a clear onset, vibrato on long notes; the others darker, no vibrato, a breath before an entry.
 *   brass (bachBrass): the subject a firmer tongue on its head and a broader sound (shelf +2); the others softer (shelf -2, no bite) and a breath before an entry.
 *   chip (chip): the subject a more open filter (shelf +3), a crisp head, a delayed vibrato on long notes; the others a closed filter (shelf -3).
 */
import type { TouchFugue } from "./fugue.ts";
import type { Play } from "./chip.ts";
import type { StopId } from "./registration.ts";
import { headsOf } from "./lift-perf.ts";
import type { SubjectCues } from "./subject-fx.ts";

export type FamilyId = "harpsichord" | "strings" | "oboe" | "organ" | "piano" | "plucked" | "voices" | "brass" | "chip";
export const FAMILY: {
  on: FamilyId | null;
  /** Linear level factors for the subject's notes and the others', measured by the page's calibration so that colour changes no level. */
  lv: { subj: number; other: number };
  leanMs: number; joinMs: number; detachFrac: number; detachMaxMs: number; clearMs: number; clearCap: number; leadMs: number; breathMs: number;
  pianoTone: number; stringTone: number; stringBite: number; stringVib: number;
  pluckTone: number; pluckBite: number; voiceTone: number; voiceBite: number; voiceVib: number; brassTone: number; brassBite: number; chipTone: number; chipBite: number; chipVib: number;
} = {
  on: null, lv: { subj: 1, other: 1 },
  leanMs: 40, joinMs: 30, detachFrac: 0.15, detachMaxMs: 60, clearMs: 40, clearCap: 0.25, leadMs: 15, breathMs: 70,
  pianoTone: 4, stringTone: 3, stringBite: 0.6, stringVib: 30,
  pluckTone: 5, pluckBite: 1, voiceTone: 6, voiceBite: 1, voiceVib: 30, brassTone: 6, brassBite: 1, chipTone: 5, chipBite: 1, chipVib: 30,
};

/** The render's log of each note's class (window.__famlog, set by the render driver only): the calibration reads it. */
const note = (band: boolean, v: number, on: number, cls: string, cut = 0) => { const g = (globalThis as { __famlog?: unknown[] }).__famlog; if (g) g.push({ band, v, on, cls, cut }); };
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
  else if (fam === "organ") play.famReg = organReg(f, cues, voice, on);
  else if (fam === "plucked") {
    if (sn) { play.tone = FAMILY.pluckTone; play.crisp = sn.head ? FAMILY.pluckBite : 0; } else if (other) play.tone = -FAMILY.pluckTone;
  } else if (fam === "voices") {
    if (sn) { play.tone = FAMILY.voiceTone; play.crisp = sn.head ? FAMILY.voiceBite : 0; if (sn.long) play.vib = FAMILY.voiceVib; } else if (other) { play.tone = -FAMILY.voiceTone; play.vib = 0; }
  } else if (fam === "brass") {
    if (sn) { play.tone = FAMILY.brassTone; play.crisp = sn.head ? FAMILY.brassBite : 0; } else if (other) play.tone = -FAMILY.brassTone;
  } else if (fam === "chip") {
    if (sn) { play.tone = FAMILY.chipTone; play.crisp = sn.head ? FAMILY.chipBite : 0; if (sn.long) play.vib = FAMILY.chipVib; } else if (other) play.tone = -FAMILY.chipTone;
  }
  const cls = fam === "organ" ? (play.famReg![0] === "reed" ? "subj" : "other") : sn ? "subj" : other ? "other" : "plain";
  note(false, voice, on, cls);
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
  } else if (fam === "plucked") {
    if (sn) { pl.tone = FAMILY.pluckTone; pl.crisp = sn.head ? FAMILY.pluckBite : 0; } else if (other) pl.tone = -FAMILY.pluckTone;
    if (!sn && near) out.cutS = cap(FAMILY.clearMs, FAMILY.clearCap); /* the hand stops a ringing string just before the entry */
  } else if (fam === "voices") {
    if (sn) { pl.tone = FAMILY.voiceTone; pl.crisp = sn.head ? FAMILY.voiceBite : 0; if (sn.long) pl.vib = FAMILY.voiceVib; } else if (other) { pl.tone = -FAMILY.voiceTone; pl.vib = 0; pl.crisp = 0; }
    if (!sn && near) out.cutS = cap(FAMILY.breathMs, 0.3); /* a breath before the entry */
  } else if (fam === "brass") {
    if (sn) { pl.tone = FAMILY.brassTone; pl.crisp = sn.head ? FAMILY.brassBite : 0; } else if (other) { pl.tone = -FAMILY.brassTone; pl.crisp = 0; }
    if (!sn && near) out.cutS = cap(FAMILY.breathMs, 0.3);
  } else if (fam === "chip") {
    if (sn) { pl.tone = FAMILY.chipTone; pl.crisp = sn.head ? FAMILY.chipBite : 0; if (sn.long) pl.vib = FAMILY.chipVib; } else if (other) { pl.tone = -FAMILY.chipTone; pl.crisp = 0; }
  } else if (fam === "organ") {
    const reg = organReg(f, cues, voice, on);
    pl.colour = { reg };
    cls = reg[0] === "reed" ? "subj" : "other";
    if (!sn && other) out.cutS = Math.min(0.12 * lenS, 0.06);
  }
  note(true, voice, on, cls, out.cutS);
  const lvl = cls === "subj" ? FAMILY.lv.subj : cls === "other" ? FAMILY.lv.other : 1;
  if (lvl !== 1) pl.level = lvl;
  return out;
}
