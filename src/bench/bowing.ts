/**
 * D1055-D1058, THE BOW FROM THE THUMBS (MECH.bow): the glue between a held thumb and its notes' sound, for FREE PLAY (lab/free.ts)
 * and the game (proto-game.ts: THE NEW LAB's PASSAGE, play.html's developer view with NEW MECHANICS on). Each held note's thumb has
 * a BowHand: its moves along its own bar (strength × the bar's width, so the mirrored bars read alike) fed to a bow.ts BowTracker,
 * its colour, bite, bow changes and spiccato sent to the notes it sounds (Sounding.bow), and, at a join, the bow decided from the
 * bow giving way (bow.ts joinOf). Nothing is judged or scored by it. Only STRING CONSORT is bowed (bowedNow): its violin, viola and
 * cello have the pp and ff layers (sampled.ts bowLayers); every other sound, and MECH.bow off, exactly as before.
 */
import { AUDIBLE_BOW, BOW, BOW_LENGTH, bowRunsOut, bowUseRate, type BowSpot, BowTracker, colourOfDb, FreeBowLevel, joinOf, MIN_HOLD_S, outBowOf, PASS, passOf, passWindowMs, StrokeReader, strokeDb, turnAudibility, VibFollow, type OutBow, type PassKind } from "../touch/bow.ts";
import type { Sounding } from "../touch/chip.ts";
import { preset } from "../touch/sound.ts";
import { MECH } from "./mechanics.ts";

/** The sounds bowed (their instruments have the layers). */
export const BOWED_PRESETS: ReadonlySet<string> = new Set(["stringConsort", "ddspStrings", "ddspYou"]);
/** Whether the player's notes are bowed now (MECH.bow on, a bowed sound). */
export const bowedNow = (): boolean => MECH.bow && BOWED_PRESETS.has(preset().id);
/** D1474: whether the player's notes are bowed freely now (THE FREE BOW: the developer view's STRING CONSORT). */
export const freeBowNow = (): boolean => MECH.freeBow && bowedNow() && preset().id === "stringConsort";

/** One held thumb's bow on the notes it sounds. `say` gets a line for the Lab's feed (the attack, a bow change, a join). */
export class BowHand {
  readonly tr: BowTracker;
  private sent = 0;
  private join: { out: OutBow; done: boolean; at: number; away: -1 | 0 | 1 } | null;
  /** D1470: the free bow's level and the left hand's vibrato (THE FREE BOW only). */
  readonly free: FreeBowLevel | null;
  private vib: VibFollow | null;
  private sentDb = 0;
  private sentVib = 0;
  /** D1478 (THE FREE BOW): the thumb's side (its bar's + toward the screen's middle: → on the left thumb, ← on the right). */
  readonly side: "left" | "right" | undefined;
  private readonly sgn: 1 | -1;
  /** D1478: the thumb's strokes (fix C), the bow's stroke now (screen: +1 down-bow →, -1 up-bow ←; since when, ms), the pass pending. */
  private reader: StrokeReader | null;
  private stroke: { dir: -1 | 0 | 1; t: number };
  private pass: { path: 1 | -1; out: -1 | 0 | 1; give: readonly Sounding[]; at: number; winMs: number; noteS: number | undefined; done: boolean; gave: boolean } | null = null;
  /** D1478: how the last pass into this note joined (the tests', the developer's). */
  passKind: PassKind | null = null;
  /** D1520: the share of the bow used (carried on a seamless pass), since when; where this note stands (for a natural turn); a turn owed to the note's sounds. */
  used = 0;
  private usedT: number;
  private spot: BowSpot | undefined;
  private owedTurn = false;
  /** D1526: the bow rung off (THE AUDIBLE BOW): set moving again, a fresh bite. */
  private rung = false;
  /** D1527: the ring-off's darkening last sent (0 bowed). */
  private sentRing = 0;
  /** D1529: a fresh stroke after a rested bow: its bite at the first tick with sounds. */
  private biteOwed = false;
  /** `bass` (D1522): the player's line the lowest voice (a still note thins to AUDIBLE_BOW.floorDb, never dies). */
  constructor(tMs: number, pos: number, barPx: number, out: OutBow | null = null, startDb?: number, side?: "left" | "right", bass = false) {
    this.tr = new BowTracker(tMs, pos, barPx);
    this.join = null;
    this.free = startDb !== undefined ? new FreeBowLevel(tMs, startDb, bass) : null;
    this.vib = this.free ? new VibFollow() : null;
    this.sentDb = startDb ?? 0;
    this.side = side;
    this.sgn = side === "right" ? -1 : 1;
    this.reader = this.free ? new StrokeReader(tMs, pos) : null;
    this.stroke = { dir: 0, t: tMs };
    this.usedT = tMs;
    if (out) this.joined(out, tMs);
  }
  /** D1470: the level the note starts at (dB; THE FREE BOW: D1478 with its stroke's character), else undefined. */
  get startDb(): number | undefined {
    return this.free ? this.sentDb : undefined;
  }
  /** D1478: the level to sound at tMs: the bow's speed's (FreeBowLevel) and the stroke's character (strokeDb). */
  private levelAt(tMs: number): number {
    return (this.free?.db ?? 0) + (this.side ? strokeDb(this.stroke.dir, (tMs - this.stroke.t) / 1000) : 0);
  }
  /**
   * D1058: this thumb's note joined from `out` at tMs: a moving bow given way to, the join decided once this bow has a way (joinOf).
   * D1478 (THE FREE BOW): `give` the notes given way to (left sounding while the pass is undecided), `noteS` the new note's length.
   */
  joined(out: OutBow, tMs: number, give: readonly Sounding[] = [], noteS?: number, spot?: BowSpot) {
    // D1472 (THE FREE BOW): the bow's level carried on (legato = passing the note), the note entering as a slur. D1478: the bow's
    // stroke carried too; from the other thumb, a PASS: decided by the two thumbs' strokes (passOf) once the new one strokes.
    if (this.free) {
      // D1529 (THE AUDIBLE BOW): from a bow whose stroke was over (a still thumb's note rung off), not its dying level carried on:
      // the bow set down afresh at the line's level, with a bite (a still thumb's every note one stroke, D1525).
      const fresh = AUDIBLE_BOW.on && !!out.rested;
      this.free.db = fresh ? 0 : (out.db ?? 0);
      if (fresh) this.biteOwed = true;
      this.stroke = { dir: out.sdir ?? 0, t: out.strokeT ?? tMs };
      this.sentDb = this.levelAt(tMs);
      this.sent = colourOfDb(this.free.db);
      // D1520: the bow used so far carried on.
      this.used = out.used ?? 0;
      this.usedT = tMs;
      this.spot = spot;
      if (out.side && this.side && out.side !== this.side) this.pass = { path: out.side === "left" ? 1 : -1, out: out.sdir ?? 0, give, at: tMs, winMs: passWindowMs(noteS), noteS, done: false, gave: false };
      else if (bowRunsOut(BOW_LENGTH.mode, this.used, spot)) {
        // D1520: the same thumb carrying the bow on, used up: turned quietly on this new note (its sounds not yet made: owed).
        for (const sd of give) sd.stop(undefined, "bow");
        this.used = 0;
        this.owedTurn = true;
        this.passKind = "turn";
      } else for (const sd of give) sd.stop(undefined, "slur");
      return;
    }
    if (joinOf(out, 0, 0).kind !== "pending") return;
    this.join = { out, done: false, at: tMs, away: this.tr.away };
    this.sent = out.colour;
  }
  /** D1058: whether this note enters as a slur under the note given way to (the bow giving way moving: decided after the landing). */
  get carried(): boolean {
    return this.join !== null;
  }
  /** The colour the note starts at (a carried join, the bow's; else today's). */
  get start(): number {
    if (this.free) return colourOfDb(this.free.db);
    return this.join ? this.join.out.colour : 0;
  }
  move(tMs: number, pos: number, sounds: readonly Sounding[], say?: (l: string) => void, y?: number) {
    // D1471: the thumb's height, the left hand's vibrato (THE FREE BOW).
    if (this.vib && y !== undefined) {
      const c = this.vib.push(tMs, y);
      if (Math.abs(c - this.sentVib) > 0.5 || (c === 0 && this.sentVib !== 0)) (this.sentVib = c), sounds.forEach((s) => s.bow?.({ kind: "vib", cents: c }));
    }
    // D1478 (fix C): the strokes; a turn of STROKE.minPx or more on the held note a bow change (a smaller back-and-forth nothing).
    if (this.reader) {
      const had = this.reader.first;
      const turn = this.reader.push(tMs, pos);
      const dir = (this.sgn * this.reader.dir) as -1 | 0 | 1;
      if (turn) this.stroke = { dir, t: tMs };
      if (turn && (tMs - this.tr.t0) / 1000 >= MIN_HOLD_S) {
        const aud = turnAudibility(turn.stallMs);
        this.used = 0;
        sounds.forEach((s) => s.bow?.({ kind: "change", aud, inNote: true })); /* D1560: a turn within the held note, seamless */
        say?.(`↔ BOW CHANGE on the held note (${dir > 0 ? "down-bow →" : "up-bow ←"})`);
      } else if (!had && dir && (!this.pass || this.pass.done)) {
        // The first stroke: a fresh note's bow; on a carried bow the other way (after its pass), a bow change.
        // D1563: read late (a slow start, the note already sounding), the change belongs to the note's onset: seamless.
        const late = AUDIBLE_BOW.on && tMs - this.tr.t0 > AUDIBLE_BOW.joinLateMs;
        if (this.stroke.dir && this.stroke.dir !== dir) (this.used = 0), sounds.forEach((s) => s.bow?.({ kind: "change", aud: 1, ...(late ? { inNote: true } : {}) }));
        if (this.stroke.dir !== dir) this.stroke = { dir, t: this.stroke.dir ? tMs : this.tr.t0 };
      }
    }
    this.apply(tMs, this.tr.move(tMs, pos), sounds, say);
  }
  /** D1478: the pass decided: the notes given way to let go (a slur, or a bow change), the new note's join sent. */
  private decide(seam: PassKind, inn: -1 | 0 | 1, tMs: number, send: (c: Parameters<NonNullable<Sounding["bow"]>>[0]) => void, say?: (l: string) => void) {
    const p = this.pass!;
    p.done = true;
    // D1520: a seamless pass on a bow used up (or, "b", nearly, at a natural spot) turns it quietly on this new note.
    const kind: PassKind = seam === "flow" && bowRunsOut(BOW_LENGTH.mode, this.used, this.spot) ? "turn" : seam;
    this.passKind = kind;
    if (kind !== "flow") this.used = 0;
    if (kind === "turn") {
      if (!p.gave) for (const sd of p.give) sd.stop(undefined, "bow");
      p.gave = true;
      send({ kind: "change", aud: BOW_LENGTH.aud });
      say?.("↔ PASS: the bow used up, turned quietly");
      return;
    }
    const bowChange = kind === "change" || kind === "lifted";
    if (!p.gave) for (const sd of p.give) sd.stop(undefined, bowChange ? "bow" : "slur");
    p.gave = true;
    const n = p.noteS ?? 1;
    if (kind === "change") send({ kind: "change", aud: 1 });
    else if (kind === "lifted") send({ kind: "lifted", gapS: Math.max(PASS.minGapS, Math.min(PASS.gapS, n * PASS.gapShare) - (tMs - p.at) / 1000), spicc: n < PASS.spiccS });
    if ((bowChange || !this.stroke.dir) && inn) this.stroke = { dir: inn, t: tMs };
    say?.(kind === "flow" ? "⌒ PASS: one bow, seamless" : kind === "change" ? "↔ PASS: a bow change on the string" : "↔ PASS: a lifted bow change");
  }
  /** D1478: a pass still undecided as its note gives way or lifts: a slur (the notes given way to let go as one). */
  private settle() {
    const p = this.pass;
    if (!p || p.done) return;
    p.done = true;
    this.passKind = "flow";
    if (!p.gave) for (const sd of p.give) sd.stop(undefined, "slur");
    p.gave = true;
  }
  tick(tMs: number, sounds: readonly Sounding[], say?: (l: string) => void) {
    this.apply(tMs, this.tr.tick(tMs), sounds, say);
  }
  private apply(tMs: number, evs: ReturnType<BowTracker["tick"]>, sounds: readonly Sounding[], say?: (l: string) => void) {
    const send = (c: Parameters<NonNullable<Sounding["bow"]>>[0]) => sounds.forEach((s) => s.bow?.(c));
    // D1478: a pass waits for the new thumb's first stroke (within its window), the note given way to held only PASS.holdS.
    // D1520: the bow used (by the free bow's level), and a turn owed to this note's sounds.
    if (this.free) {
      this.used += (Math.max(0, tMs - this.usedT) / 1000) * bowUseRate(this.free.db);
      this.usedT = tMs;
      if (this.owedTurn && sounds.length) (this.owedTurn = false), send({ kind: "change", aud: BOW_LENGTH.aud }), say?.("↔ the bow used up, turned quietly");
    }
    const p = this.pass;
    if (p && !p.done) {
      const inn = (this.sgn * (this.reader?.first ?? 0)) as -1 | 0 | 1;
      if (inn) this.decide(passOf(p.path, p.out, inn), inn, tMs, send, say);
      else if (tMs - p.at >= p.winMs) this.decide("flow", 0, tMs, send, say);
      else if (!p.gave && tMs - p.at >= PASS.holdS * 1000) {
        for (const sd of p.give) sd.stop(undefined, "slur");
        p.gave = true;
      }
    }
    const j = this.join;
    if (j && !j.done) {
      // (a thumb resting before its join, a prepared one: its way from the join on)
      const r = joinOf(j.out, j.away === 0 ? this.tr.away : this.tr.dir, tMs - j.at);
      if (r.kind === "carry") (j.done = true), say?.("⌒ BOW CARRIED ON: the same way along its bar (a slur)");
      // D1563: read late (a slow start: the new note already sounding), the change is part of the note's onset, seamless as a turn.
      else if (r.kind === "change") (j.done = true), send({ kind: "change", aud: r.aud, ...(AUDIBLE_BOW.on && tMs - j.at > AUDIBLE_BOW.joinLateMs ? { inNote: true } : {}) }), say?.(`⌒ BOW CHANGE at the join: the other way (${r.aud < 0.2 ? "a quick turn, nearly seamless" : r.aud < 1 ? "a short stall" : "a stall: a fresh attack"})`);
    }
    for (const e of evs) {
      // D1478 (fix C): under THE FREE BOW the stroke reader's turns are the bow changes (move), not the tracker's.
      if (e.kind === "change" && this.free) continue;
      if (e.kind === "bite") send({ kind: "bite" }), say?.("⚡ BOW: a flick, a biting attack");
      else if (e.kind === "soft") say?.("BOW: a soft start, swelling in");
      else send({ kind: "change", aud: e.aud }), say?.(`↔ BOW CHANGE on the held note (stall ${e.stallMs} ms${e.aud < 0.2 ? ", nearly seamless" : ""})`);
    }
    if (this.free) {
      // D1470: the bow's speed the level and the colour, one curve (bow.ts levelDbOf, colourOfDb).
      const v = this.tr.speed(tMs);
      if (this.biteOwed && sounds.length) (this.biteOwed = false), send({ kind: "bite" }), say?.("⚡ BOW: set down afresh, a new stroke");
      if (this.rung && v > BOW.still) (this.rung = false), send({ kind: "bite" }), say?.("⚡ BOW: set moving again, a fresh stroke");
      this.free.step(tMs, v, (tMs - this.tr.t0) / 1000 >= MIN_HOLD_S);
      if (AUDIBLE_BOW.on && this.free.db < AUDIBLE_BOW.rungDb) this.rung = true;
      const db = this.levelAt(tMs);
      if (Math.abs(db - this.sentDb) > 0.1) {
        this.sentDb = db;
        send({ kind: "level", db });
      }
      // D1527: a lifted bow rings off darkening, its colour held (no bow on the string: not the pp's airier bowing).
      const rk = this.free.ringK;
      if (Math.abs(rk - this.sentRing) > 0.01 || (rk === 0 && this.sentRing !== 0)) (this.sentRing = rk), send({ kind: "ring", k: rk });
      if (rk > 0) return;
      const fc = colourOfDb(this.free.db);
      if (Math.abs(fc - this.sent) > 0.01) (this.sent = fc), send({ kind: "colour", c: fc });
      return;
    }
    const c = this.tr.colour(tMs);
    if (Math.abs(c - this.sent) > 0.01 || (c === 0 && this.sent !== 0)) {
      this.sent = c;
      send({ kind: "colour", c });
    }
  }
  /** At the lift: a flick lifted within SPICC_LIFT_MS ends on the spiccato (true: the notes have ended themselves). */
  lift(tMs: number, sounds: readonly Sounding[], say?: (l: string) => void): boolean {
    this.settle();
    if (this.tr.lift(tMs) !== "spicc" || !sounds.some((s) => s.bow)) return false;
    sounds.forEach((s) => s.bow?.({ kind: "spicc" }));
    say?.("• BOW: flick and lift, a spiccato");
    return true;
  }
  /** The bow as it gives way to the next note (for that note's join). */
  out(tMs: number): OutBow | null {
    const o = outBowOf(this.tr, tMs);
    if (!o || !this.free) return o;
    this.settle();
    return { ...o, db: this.free.db, ...(this.free.resting ? { rested: true } : {}), sdir: this.stroke.dir, strokeT: this.stroke.t, used: this.used, ...(this.side ? { side: this.side } : {}) };
  }
}
