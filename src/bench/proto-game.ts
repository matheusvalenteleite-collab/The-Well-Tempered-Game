/**
 * The testbench's game (D175; D178; D179): one voice of a piece played against the others, judged by
 * a prototype (protos.ts). The time picks the note (the pending one nearest in time, within the
 * window); the place judges it: right, Bach's note sounds; wrong, what was asked for sounds all the same
 * (D293: no longer muffled; the PIANO's wrong key), and it does not count. A held thumb slid onto the next
 * note's place plays it; a thumb moved across the dynamic axis while its note sounds swells or fades it
 * (D293: where the run asks for dynamics); a thumb
 * flicked upwards as it lets go sends its note off with a swoosh. The player's voice sounds as the
 * others do (D208; chip.ts leadOf). It can also be played from a computer's keys or a MIDI keyboard. On the audio
 * clock as heard; the others phrased (phrasing.ts); a band's rhythm section keeps the beat. D490: every
 * note of the player's part is played by a touch, a slide (D486) or a slide-in (D488), or it is missed:
 * no note rides (D191's riders, D229's prelude riders and D253's repeated bass are gone).
 */
import type { RecordedBand } from "./game/recorded-band.ts";
import type { PreparedLine } from "./game/prepared-line.ts";
import { barAt, barStart, beatOf, cadenceName, countInStart, inBar, keyAt, signatureKeyAt, type TouchFugue } from "../touch/fugue.ts";
import { SHARED_RUNS, sharedRunNotes } from "./shared-runs.ts";
import { articulationFor, musicLengths } from "../touch/music-articulation.ts";
import { chordOf, type LaneNote, laneNotes, type LaneOptions, options, strike, windowOf } from "../touch/lanes.ts";
import { barAcross, barDynamic, contourCue, HOME_LANES, isRepeat, keyPlace, levelOf, type Move, moves, type Options, type Proto } from "./protos.ts";
import { accompaniment, type OtherNote, subjectMarks } from "../touch/voice-mode.ts";
import type { Keyboard } from "../touch/piano.ts";
import type { Grade } from "../touch/engine.ts";
import { type Chip, isPhone, type Play, type Sounding, voicing } from "../touch/chip.ts";
import type { Side } from "../touch/thumbs.ts";
import { phrase, phraseContext, ritard, type Shape, styleOf, type Warp, withHolds, withSpeed } from "../touch/phrasing.ts";
import { buildTempoMap, type TempoMap } from "../touch/tempo-map.ts";
import { metricPlace, phraseArchDb, PLAYER_ACCENT_DB, wholeMarks, wholePlan, type WholePlan } from "../touch/whole-reading.ts";
import type { Clock } from "./her-clock.ts";
import { showFamilies } from "../touch/voice-inks.ts";
import { Crowd, CROWD_LEAVE, CROWD_LEAVE_PRELUDE, GOOD_TIMING, PERFORMANCE_WEIGHTS, STREAK_STEP_NOTES, STREAK_STEPS, streakFactor } from "./scoring.ts";
import { keySignature, type Ornament, ornamentMark, ornamentsOf, type Shake, shakeOf } from "../touch/ornament-play.ts";
import { SubjectSound } from "../touch/subject-fx.ts";
import { bandTrimDb, entryGain, isSoloPiece, liftGain, playerToneDb, soloLiftDb, soloTrimDb } from "../touch/player-lift.ts";
import { FAMILY, famEntryGain, famPlayer } from "../touch/lift-family.ts";
import { busoniReaches, expressiveAll, PATCHES, patchIdFor, pieceLineUp, preset, registerAll, setPieceLayout } from "../touch/sound.ts";
import { hasManualScript, manualScript } from "../touch/harpsi-manuals.ts";
import { busoniLeads, ColourPlan, colourPlanFor, coloursLoaded, loadColours } from "../touch/colour.ts";
import { FormLayer, OWN_HAND_STOPS } from "../touch/fugue-form.ts";
import { continuoFor, type ContinuoScript, TRIO_ID, trioLayout } from "../touch/trio.ts";
import { STAGED_SOUNDS, stageFor, type StageScript } from "../touch/stage.ts";
import { BAND_GROWTH, type GrowthSpec, lengthCaps, type MuteSpec, PIECE_GROWTH, unisonAt, unisonLate, type UnisonSpan, unisonSpans, type UnisonSpec } from "../touch/band-growth.ts";
import { BREAKS_OFF } from "../touch/tempi.ts";
import { choroStyleOf, setChoroStyle } from "../touch/choro-flute.ts";
import { MECH, relMs } from "./mechanics.ts";
import { type Arc, arcOf, handsAt, liftAt, lineAt, pedalSpans } from "./arc.ts";
import { type LineEntry, lineKey, type Stretto, subjectLine, type SubjectLine } from "./subject-line.ts";
import { reveal } from "./reveal.ts";
import { oneLine } from "../touch/one-line.ts";
import { LEVEL_D, readingMarks, slurRole, type SlurRole } from "../touch/readings.ts";
import { type BandEvent, BandTime, waitPoints } from "./band-time.ts";
import { pianoKey, pianoKeys } from "./placed.ts";
import type { LabEvent, LadderWhy } from "./run-log/events.ts";
import { hardForAccent, type StrikeSource } from "../touch/hard-tap.ts";
import { bowedNow, freeBowNow } from "./bowing.ts";
import { guitarNow, guitarPlay } from "./guitaring.ts";
import { handsPlay } from "./synthing.ts";
import type { HandsPlay } from "../touch/synth-hands.ts";
import { type TakePlayer, TakeRecorder } from "./takes/take.ts";
import { type OutBow } from "../touch/bow.ts";
import { type BoxMark, wholeAsks } from "../touch/whole-marks.ts";
import { PIANO_TRILL, pianoTrill, type PianoTrill, trillCharacter } from "../touch/piano-trill.ts";
import { firstAtOrAfter } from "../touch/visible.ts";
import { strengthOf, TOUCH_NEUTRAL, touchKind } from "../touch/touch-expr.ts";
import { type PlanNote, planTouches, suggestionMarks, type SuggestMark, type Touch } from "./fingering.ts";
import { afterCadence, broadenClose, dissonantAt, type Grace, graceMs, strongBeat, TouchSense } from "./intention.ts";
import { findRuns, type Run } from "./runs.ts";
import { slideWay } from "./ladder-rule.ts";
import { keyPitch, SCALE_LANES, scaleFits, type ScaleKey, scaleKeys } from "./scale-keys.ts";
import type { Arrow } from "../touch/MusicBox.tsx";
import { type ArtFlash, type ArtStats, releaseVerdict, restAfter } from "./articulation.ts";
import { type FreeKind, type Gesture, ShakeReader, shakeThresholds, type ShakeThresholds } from "../touch/free-ornament.ts";
import { ornamentPlay } from "../touch/ornament-level.ts";
import { shakeVoice } from "../touch/shake-voice.ts";
import { GLENN, nextStrongBeat, RingList, slidePhase, SlideSlur, slurRingS } from "./glenn.ts";
import { SLIDE, SLIDE_CUE, type SlideMiss, slideReach } from "./slide-rule.ts";
import { BOWED_SAMPLES } from "./slide-sound.ts";
import { HARP_GLISS, harpDue, harpSpread } from "./harp-gliss.ts";
import { harpRingEnds } from "../touch/harp-ring.ts";
import { type Ending, endingNow, endingOf, setEnding, withFirstEnding } from "./game/first-endings.ts";
import { between, glideAt } from "./drag.ts";
import type { LensStats } from "./basics/lens.ts";
import { repeatHalves } from "./echo.ts";
import type { Burst, Pop } from "../touch/box-fx.ts";
import { repeatOpensAt, type RepeatView } from "./repeat.ts";
import { NEUTRAL_D, type NoteDynAnswer, type NoteDynAsk, PAD_SPLIT, PRELUDE_TAP_MS, type RunResults, type ScoreSource, slipLoss, SWEEP_GAP_S, SWEEP_POINTS, SWEEP_WAIT_S, TRACE_POINTS, type Track, type Verdict } from "./game/scoring.ts";
import { type Armed, type Contact, type KeyPress, type Performed, type RepeatRun, type Rows, SWEEP_GRACE_S, TEMPO_WORD_S, wasAt } from "./game/types.ts";
import type { Held, LaneGrade, Mark, Trace } from "./game/held.ts";
import { mergeDoublings } from "./game/doublings.ts";
import { CROWD_START, DEMO_LEAD_S, FUOCO_NOTES, HOLD_MAX, REARM_MS, REARM_TRILL_MS, RESUME_COUNTS, SILENT_SOUND } from "./game/constants.ts";
import { step, sweepMisses } from "./game/step.ts";
import { demoRun, demoPlan } from "./game/demo.ts";
import { runEnd, verdict, judgeEntries, judgeEnd, results } from "./game/verdict.ts";
import { down, strikeWith, move, up, prepareFor, prepLift, holdOvers, prepPress, slurNext, slurWaits } from "./game/touch-input.ts";
import { ornamentLegs, freeReadable, freeGesture, freeOrnament, soundParts, trillStep } from "./game/ornaments.ts";
import { slideMissed, glennSlide, slideTrack, couleTrack, harpTrack, glennFrames, slideInStart, slideInFire, slideTo, dragConnect, slideColour, slideTaken } from "./game/slides.ts";
import { play } from "./game/play.ts";
import { lanesOf, pedalTake, arcCues, arcCues2, pedalStep } from "./game/lanes.ts";
import { resume, repeatLand, repeatSettle, stopAll } from "./game/repeat.ts";
import { keysFrame, keysMoreNow, keysNow, keysWritten } from "./game/thumb-keys-play.ts";
export { LADDER_ROW_MIN, SPLIT_FLOOR_MS, DOUBLE_MS, SLIDE_MIN_PX, DEMO_SLIDE_FROM, DEMO_SLIDE_FPS, SLUR_EARLY_SHARE, SLUR_EARLY_MAX_MS, SLUR_ROLL_MIN_MS, PREP_FRAME_MS, SAME_THUMB_PX, SLIDE_TAKE_MS, OWN_FRESH_S, EDGE_SHARE, TRAVEL_MIN, setTravelMin, PERFECT_MS, STEP_NOTES, FUOCO_NOTES, APPROACH_MS, CROWD_START, RESUME_COUNTS, RESUME_COUNT_MIN_S } from "./game/constants.ts";
export { type Performed, BT_EARLY_MS, BT_LATE_MS, SWEEP_GRACE_S, type Contact, type KeyPress, type Rows } from "./game/types.ts";
export { type Mark, type LaneGrade } from "./game/held.ts";
export { RELATIVE_SHARE, RELATIVE_DULL, NEUTRAL_D, SLUR_DB, SLUR_LAST_DB, SLUR_HANDOVER_S, slurHandoverS, ptsText, laneLine, type NoteDynAsk, type NoteDynAnswer, type Track, SLIP_CROWD, SLIP_CROWD_PRELUDE, type RunResults, type ScoreSource, SLIP_LOSS_MIN, SLIP_NEAR, slipLoss, PAD_SPLIT, TRACE_POINTS, ECHO_LEVEL, ECHO_DARK, PRELUDE_TAP_MS, SWEEP_GAP_S, SWEEP_WAIT_S, SWEEP_STEP, SWEEP_POINTS, PHONE_LINE } from "./game/scoring.ts";
export { mergeDoublings } from "./game/doublings.ts";


export class ProtoGame {
  readonly f: TouchFugue;
  /** The voices played: one, or two (TWO VOICES, one per thumb). The first's are also `voice`, `notes`, `moves`. */
  readonly tracks: Track[];
  readonly voice: number;
  /** The first track's (D2099: a first ending changes them, first-endings.ts, as `others`, `shapes`, `ornaments` and `harpRing`). */
  notes: LaneNote[];
  moves: Move[];
  others: OtherNote[];
  readonly start: number;
  readonly entry: number;
  readonly end: number;
  tps: number;
  opt: LaneOptions;
  readonly proto: Proto;
  readonly o: Options;
  /** The sideways PIANO's keyboard. */
  readonly kb: Keyboard;
  /** LADDER: the box's rows, as laid out now. */
  rows: Rows | null = null;
  now = 0;
  combo = 0;
  grade: Grade | null = null;
  /** EASY (computer): the keys down now (their codes), for the screen. */
  readonly keysDown = new Set<string>();
  /** EASY (computer): Shift held, the pedal: notes let go ring on until it is lifted. */
  pedalled: Sounding[] = [];
  pedalDown = false;
  /** LADDER: the touch that played the last note (its thumb, its height). */
  lastTouch: { side: Side; y: number } | null = null;
  /** D286: each thumb's own last touch and the staff step of the note it played. */
  lastBySide: Partial<Record<Side, { y: number; step: number; tick: number; moved?: boolean }>> = {};
  /** D379: where across its bar each thumb last landed (D311's strength, 0 the soft side .. 1 the strong), for THE TUTORIAL's colour lesson (lens.ts). */
  landNow: Partial<Record<Side, number>> = {};
  /** D296: each thumb's recent touches (the last first pushed last), for the line's travel. */
  trailBySide: Partial<Record<Side, { y: number; step: number; tick: number; moved?: boolean }[]>> = {};
  /** D296: a thumb's touch remembered (its last, and its recent ones). */
  remember(side: Side, t: { y: number; step: number; tick: number }) {
    this.lastBySide[side] = t;
    const tr = (this.trailBySide[side] ??= []);
    tr.push(t);
    if (tr.length > 8) tr.shift();
  }
  /** The touches, for the music box. */
  readonly marks: Mark[] = [];
  /**
   * D181, the score (after Guitar Hero and Rock Band, Frequency, Hi-Fi Rush): a note right scores 2
   * (PERFECT) or 1 (GOOD) times the multiplier; the multiplier climbs ×1 to ×4, a step for every
   * STEP_NOTES right in a row, and falls a step (not to ×1) on a slip (D249: on a second slip close to
   * the one before). An entry of the subject played
   * through without a slip is captured: its ◆ turns gold, it scores a bonus, and ORGANO PLENO follows,
   * every note doubled in points and in sound (an octave above and below) until the next entry. A run
   * of FUOCO_NOTES right ignites CON FUOCO, the notes brighter and glowing, until a slip.
   */
  score = 0;
  mult = 1;
  streak = 0;
  maxStreak = 0;
  /** The entries of the voices played: when each starts (its ◆), whether captured, whether lost. */
  readonly entries: { voice: number; k: number; on: number; end: number; ons: number[]; state: "open" | "captured" | "lost"; paid?: number }[] = [];
  /** ORGANO PLENO: until this tick (none: -1). */
  plenoUntil = -1;
  get pleno() {
    return this.plenoUntil >= 0 && this.now < this.plenoUntil;
  }
  /** When a banner was raised (performance.now()), and which. */
  banner: { text: string; at: number } | null = null;
  chip: Chip;
  /**
   * D487: the player's voice's lift (a gain, 1: none) for the run: to the loudest other voice of the piece on this sound,
   * and a little over (player-lift.ts). The game's owner applies it on the player's own bus (BenchApp: Chip.mine). A
   * constant of the piece, the voice and the sound: never of the play. None WITH KIMIKO, alone, or with two voices played.
   */
  readonly lift: number;
  /**
   * D508: the band's voices brought up where one stands more than BAND_SPREAD_DB under the loudest of the piece (a gain
   * per voice, player-lift.ts bandTrimDb), the player's tone (a bright voice shelved down a little: Play.tone dB). The
   * subject's entries forward note by note (entryGain): the player's own PLAYER_ENTRY_DB, the band's BAND_ENTRY_DB.
   */
  readonly trims: readonly number[];
  readonly tone: number;
  /**
   * D497, THE SOUND LAB (soundlab.html only; never set by the game): a gain per band voice over everything else
   * (its mixer and its solo/mute), read as each band note is scheduled. D720: also MY FUGUE's mixer (the band's voices). Null: no change.
   */
  labGain: readonly number[] | null = null;
  beat: number;
  perBar: number;
  anchorAt: number;
  anchorTick: number;
  nextBeat: number;
  nextOther = 0;
  /** D2092: the doublings of the player's line due but its note not struck yet (indexes in `others`): sounded with the strike, dropped on a miss. `pass2`: due in a repeat whose first pass is not over. */
  doublingsDue: { k: number; pass2: boolean }[] = [];
  shapes: Shape[];
  /** D1880 (MECH.harpRing): where the band's harp rings past a written end, "voice:on" → its sounding end (ticks). */
  harpRing: Map<string, number>;
  held = new Map<number, Held>();
  rit: ReturnType<typeof ritard> = { warp: (t: number) => t, unwarp: (w: number) => w };
  /** D2097: `rit` without the piece's final slowing, and the tick that slowing begins at (Infinity: none). */
  private ritSteady: ReturnType<typeof ritard> = { warp: (t: number) => t, unwarp: (w: number) => w };
  private slowFrom = Infinity;
  /**
   * D1083, THE TEMPO MAP (developer-only; null: one tempo, the game exactly as it was). The map is one more stretch of `rit`
   * (the clock, the band, the click, the drums, the count-in all follow it). Every window in milliseconds is turned into ticks
   * THROUGH the map's own line (`spanAt`: how many score ticks so much steady time reaches from a note, forward or back, across
   * any change), so it lasts the same real time wherever the music is: `ticksOf(ms, tick)`, `secT`, `earlyAt`, `lateAt`.
   * `rate(tick)` is the local speed (for what is timed by tempo, not by a span: `bpmAt`, `tpsNow`).
   */
  readonly tmap: TempoMap | null = null;
  rate(tick: number): number {
    return this.tmap ? this.tmap.rateAt(tick) : 1;
  }
  /** The map's own line (steady time against score ticks, without the final slowing and the fermatas), built when first asked. */
  private plainMap: Warp | null = null;
  private mapLine(): Warp {
    return (this.plainMap ??= this.tmap!.over({ warp: (t) => t, unwarp: (w) => w }, this.f.length));
  }
  /** Score ticks that `x` reference ticks of steady time reach from `tick`, after it (before it if `back`); no map: `x`. */
  spanAt(tick: number, x: number, back = false): number {
    if (!this.tmap) return x;
    const w = this.mapLine();
    const a = w.warp(tick);
    return back ? tick - w.unwarp(a - x) : w.unwarp(a + x) - tick;
  }
  /** Milliseconds as ticks from a tick (no map: exactly `(ms / 1000) * this.tps`). */
  ticksOf(ms: number, tick: number, back = false): number {
    return this.spanAt(tick, (ms / 1000) * this.tps, back);
  }
  /** Seconds as ticks from a tick (no map: exactly `seconds * this.tps`). */
  secT(seconds: number, tick: number): number {
    return this.spanAt(tick, seconds * this.tps);
  }
  /** Steady seconds at a tick on the tempo map's own line (no map: `tick / this.tps`): the axis a run's landings are fitted on. */
  secOf(tick: number): number {
    return this.tmap ? this.mapLine().warp(tick) / this.tps : tick / this.tps;
  }
  /** Ticks a second here, now: the reference's times the rate at the clock (what the box's fades and approach times are counted in). */
  get tpsNow(): number {
    return this.tps * this.rate(this.now);
  }
  /** The tempo at a tick, quarter notes a minute (no map: `bpm`). */
  bpmAt(tick: number): number {
    return this.bpm * this.rate(tick);
  }
  /** The window early / late of a note at a tick (this.opt's are at the reference tempo, a window's steady time). */
  earlyAt(tick: number): number {
    return this.spanAt(tick, this.opt.early, true);
  }
  lateAt(tick: number): number {
    return this.spanAt(tick, this.opt.late);
  }
  /** D1083: the printed word (Bach's own only: source "print") for a few seconds from the tick it stands at, else null. Never a word of an edition, of Busoni, or of a test. */
  tempoWord(): string | null {
    const w = this.tmap?.wordSince(this.now);
    return w && this.now - w.from <= this.secT(TEMPO_WORD_S, w.from) ? w.word : null;
  }
  /** D385: the whole-piece reading's plan (BUSONI), or null. */
  readonly whole: WholePlan | null = null;
  /** D216, KIMIKO (D219: WITH KIMIKO ISHIZAKA, a switch in LADDER and SUBJECT): her clock (her-clock.ts), the game on Kimiko Ishizaka's time. */
  readonly clock: Clock | null = null;
  /** D215: the notes played right and the slips, so far (counted only; the fade went with D216). */
  hits = 0;
  slips = 0;
  /** How the player has been playing, 0 (pp) to 1 (ff): the others follow, a little. */
  feel = 0.55;
  /** D339: each track's place in its legato group now (the sampled piano's slurs: SLUR_DB). */
  groupPos = new Map<number, number>();

  /**
   * D216, KIMIKO: `o.clock` puts the game on her time (her-clock.ts), in place of the steady tempo and
   * the final ritard: the windows (in ticks) at her mean tempo over the passage. D219: taken only WITH
   * KIMIKO ISHIZAKA (`o.her`); then the game sounds nothing but the player's voice: no other voices, no
   * band, no subject effects, no click past a quiet count-in.
   */
  constructor(f: TouchFugue, voices: number | number[], from: number, proto: Proto, o: Options & { bpm: number; clock?: Clock }, chip: Chip) {
    // D2099: the first endings of the sections that may be repeated, each made ready by a game of its own; before anything is set here, since a game also sets the sound for its piece.
    if (MECH.repeat && !o.her && !o.demo)
      for (const rp of o.repeat === undefined ? [] : Array.isArray(o.repeat) ? o.repeat : [o.repeat])
        if (rp.first && rp.from >= from && (o.until === undefined || rp.to < o.until)) this.endings.push(endingOf(new ProtoGame(withFirstEnding(f, rp.first, rp.to), voices, from, proto, { ...o, repeat: undefined }, chip), rp, rp.first.from));
    this.f = f;
    // D1096: a big chorus is drawn in its families' colours (voice-inks.ts); any other piece in the voices' own.
    showFamilies(f.families);
    chip.bigChorus = !!f.families;
    // D445: a prelude's crowd more patient (D259).
    this.listeners = new Crowd(f.kind === "prelude" ? CROWD_LEAVE_PRELUDE : CROWD_LEAVE);
    this.crowd = this.listeners.meter();
    // D1177: CHORINHO's flute plays this piece in its style (choro-flute.ts: its pace at its own tempo, its character), the player's notes too.
    setChoroStyle(choroStyleOf(f, o.bpm));
    this.proto = proto;
    this.startTick = from;
    this.ornaments = ornamentsOf(f);
    this.subj = new SubjectSound(f);
    this.o = o;
    this.chip = chip;
    const mine = Array.isArray(voices) ? voices : [voices];
    // D851: a soloist over an orchestra (the concertos, BWV 1043, BWV 54): its own balance (player-lift.ts soloLiftDb).
    const solo = isSoloPiece(f);
    const one = !(o.her || o.solo || mine.length !== 1);
    this.lift = !one ? 1 : solo ? 10 ** (soloLiftDb(f, preset().id, mine[0]) / 20) : liftGain(f.id, preset().id, mine[0], f.voices.length);
    this.trims = f.voices.map((_, u) => 10 ** ((solo ? soloTrimDb(f, preset().id, u) : bandTrimDb(f.id, preset().id, u, f.voices.length)) / 20));
    this.tone = !one || solo ? 0 : playerToneDb(f.id, preset().id, mine[0], f.voices.length);
    // D355: the piece's colour plan for the sound (the band's registration and effects by bar), once the plans are in.
    // D431: not where Busoni leads (colour.ts busoniLeads: his reading played, reaching the sound, with marks enough).
    // D602: the harpsichord's two manuals scripted for the piece (harpsi-manuals.ts: the entries on the brighter manual, the
    // stops by the form), in place of the plan and of Busoni's terraces for the band; the changes reported (music-events.ts).
    if (!o.her && hasManualScript(f.id, preset().id)) this.manuals = this.colour = new ColourPlan(f, manualScript(f), isPhone());
    else if (!o.her && !busoniLeads(o.reading?.whole, busoniReaches(preset().id))) {
      if (coloursLoaded()) this.colour = colourPlanFor(f, preset().id, isPhone());
      else void loadColours().then(() => (this.colour = colourPlanFor(f, preset().id, isPhone())), () => {});
    }
    // D513: the subjects and the episodes, the climax (fugue-form.ts: where the fugue's contrast is clear); D514: the drums' piece.
    if (!o.her && f.kind === "fugue") this.form = new FormLayer(f);
    chip.drumsFor?.(f);
    // D623: the pilot world's effects (world-sfx.ts): the piece whose world the box draws (the tutorial's box draws none:
    // its floor; Kimiko's recording plays alone).
    chip.worldFor?.(o.her || o.thumbsA || f.kind !== "fugue" ? null : f);
    // D593: the fugue's own level on the sound (Preset.levels: the whole mix, a constant of the piece and the sound).
    chip.pieceLevel?.(f);
    // D504: ZELENKA TRIO's layout for the piece (trio.ts trioLayout: the fewest notes out of compass) and its continuo script.
    // D578: or the piece's own line-up on the sound (Preset.pieces: JAZZ QUARTET's I/6 without the piano).
    const tl = preset().id === TRIO_ID ? trioLayout(f) : null;
    setPieceLayout(tl ? { preset: preset().id, count: tl.count, slots: tl.slots } : pieceLineUp(preset().id, f));
    this.continuo = o.her ? null : continuoFor(f, preset().id);
    // D590: a staged sound's stages (stage.ts: by the form alone): its doubling parts join the lines from theirs.
    this.stage = o.her ? null : stageFor(f, preset().id);
    // D2081: the staged sound's cap counts the notes started, not the ones scheduled ahead (chip.ts startedCap).
    chip.startedCap = STAGED_SOUNDS.has(preset().id);
    // D576/D577: BACH BRASS's entries doubled in unison and its colour by the form (band-growth.ts), a fugue's only.
    const bg = o.her || f.kind !== "fugue" ? null : BAND_GROWTH[preset().id];
    this.unisons = bg?.unison ? unisonSpans(f, f.voices.map((_, v) => patchIdFor(v, f.voices.length)), bg.unison) : [];
    this.unisonSpec = bg?.unison ?? null;
    // D612: BACH BRASS's low brass articulated (its running quavers shorter: band-growth.ts lengthCaps).
    this.lengthCaps = bg?.lengths ? lengthCaps(f, f.voices.map((_, v) => patchIdFor(v, f.voices.length)), bg.lengths) : null;
    // D614: its episodes' trumpets muted (band-growth.ts BRASS_MUTE).
    this.mute = bg?.mute ?? null;
    // D607: or the fugue's own growth on the sound (II/22 on KRAUTROCK).
    this.growth = (o.her || f.kind !== "fugue" ? null : PIECE_GROWTH[f.id]?.[preset().id]) ?? bg?.growth ?? null;
    if (chip.coupling) chip.coupling = { up: 0, down: 0, split: 48 };
    const b = beatOf(f);
    this.beat = b.ticks;
    this.perBar = b.perBar;
    // D181: the tempo counts quarter notes, whatever the metre (in 2/2 the beat was a half note: twice as fast).
    this.tps = (f.tpq * o.bpm) / 60;
    // D385: a whole-piece reading (BUSONI): every voice's dynamics, marks and characters (whole-reading.ts).
    this.whole = wholePlan(f, o.reading);
    if (o.clock && o.her) (this.rit = o.clock), (this.tps = o.clock.tps), (this.clock = o.clock);
    else {
      // D385: the final slowing where the edition marks it (his words, his bars), else D181's automatic one;
      // and the fermatas it marks held (the only other place the time moves).
      const end = this.whole?.ending;
      // D710: none where the text breaks off (Contrapunctus 14).
      const slows = (o.until === undefined || o.until >= f.length) && !BREAKS_OFF.has(f.id);
      if (slows) this.rit = end ? ritard(f.length, f.barTicks, end.from, end.end) : ritard(f.length, f.barTicks);
      // D2097: the same clock without that slowing, for the last section's first pass once REPEAT is pressed (alike up to `slowFrom`).
      if (slows) this.slowFrom = Math.max(0, Math.min(f.length - 1, end?.from ?? f.length - 2 * f.barTicks));
      if (this.whole?.fermatas.length) {
        this.rit = withHolds(this.rit, this.whole.fermatas);
        this.ritSteady = withHolds(this.ritSteady, this.whole.fermatas);
      }
      // D1083: the tempo map, one more stretch of the same clock (developer-only: o.tempoMap is set only with MECH.tempoMap).
      // D1129: a piece's own map (its metre changes) whatever the switch.
      if (o.tempoMap && (MECH.tempoMap || o.tempoMap.spec.own) && MECH.bandTime === "fixed" && !f.bandTime) {
        const m = buildTempoMap(f, o.tempoMap.spec, { refBpm: o.bpm, defaultBpm: o.tempoMap.defaultBpm });
        if (m.moves) {
          this.tmap = m;
          this.rit = m.over(this.rit, f.length);
          this.ritSteady = m.over(this.ritSteady, f.length);
        }
      }
    }
    // D250: a prelude's arc (arc.ts): its tempo rising subtly, its notes passing to the player by section.
    const arc = o.her || proto.id === "subject" ? undefined : arcOf(f);
    this.arc = arc;
    if (arc?.tempo && !(o.clock && o.her)) {
      const tempo = arc.tempo;
      this.rit = withSpeed(this.rit, (t) => lineAt(f, tempo, t), f.length, f.tpq / 4);
      this.ritSteady = withSpeed(this.ritSteady, (t) => lineAt(f, tempo, t), f.length, f.tpq / 4);
    }
    // D214, SUBJECT: one line, the subject's notes in every entry, whichever voice (subject-line.ts).
    const line = proto.id === "subject" ? subjectLine(f, from, o.until) : null;
    this.line = line;
    // D252, BOTH HANDS: where the arc gives the left hand to the left thumb (the right hand's game on a
    // phone's road or the computer's keys), it is a second track, its notes those of the sections it
    // plays (outside the pedals, which are the left thumb's).
    const spans = pedalSpans(f, arc);
    const inPedal = (on: number) => spans.some((p) => on >= p.on && on < p.end);
    const handsOn = !!arc?.hands && !line && (proto.id === "highway" || proto.id === "keys") && (Array.isArray(voices) ? voices : [voices]).join() === "0" && f.voices.length > 1;
    this.hands = handsOn;
    const lhMine = (on: number) => handsOn && handsAt(f, arc, on) !== null && !inPedal(on);
    const voiceList = handsOn ? [0, 1] : Array.isArray(voices) ? voices : [voices];
    // D258: the right hand's line handed to another voice for some bars (Prelude 4's climax: the bass).
    const tov = arc?.takeover && !handsOn && !line && f.kind === "prelude" && voiceList.join() === "0" ? arc.takeover : null;
    const take = tov ? { voice: tov.voice, on: barStart(f, tov.from), end: barStart(f, tov.to) } : null;
    this.take = take;
    const inTake = (on: number) => !!take && on >= take.on && on < take.end;
    // D258: the inner voice's notes taken into the right hand's spread chords (no longer the others').
    const sweepKeys = new Set<string>();
    // D261: the player's own voice's notes given to the others (each thumb only its top or bass notes).
    const movedOut = new Set<string>();
    // D442, THE REVEAL: on a phone, the prelude's plan picks the player's notes from both hands, bar by bar.
    const rv = !line && !handsOn && f.kind === "prelude" && arc?.reveal ? reveal(f, arc.reveal) : null;
    this.tracks = line ? this.lineTracks(line) : voiceList.map((v) => {
      if (rv && v === 0) {
        const inSpan = (on: number) => on >= from && (o.until === undefined || on < o.until);
        const mine0 = rv.mine.get(0)!.filter((n) => inSpan(n[0]));
        const mine1 = rv.mine.get(1)!.filter((n) => inSpan(n[0]));
        const notes = [...laneNotes(mine0, this.beat, 0), ...laneNotes(mine1, this.beat, 1)].sort((a, b) => a.on - b.on || b.midi - a.midi);
        for (const n of notes) n.ride = false;
        const taken = new Set(mine0.map((n) => lineKey(0, n[0], n[2])));
        const slid = new Set([...rv.traces.values()].flat().map((q) => lineKey(0, q.on, q.midi)));
        // The right hand's other notes are the game's (the slid ones the slide's, or sounding by themselves on time); the left's, but those taken and the pedals' repeats.
        for (const [on, , midi] of f.voices[0]) if (!taken.has(lineKey(0, on, midi)) && !slid.has(lineKey(0, on, midi))) movedOut.add(lineKey(0, on, midi));
        for (const [on, , midi] of mine1) sweepKeys.add(lineKey(1, on, midi));
        for (const k of rv.drop) sweepKeys.add(k);
        const traces = new Map([...rv.traces].filter(([on]) => inSpan(on)));
        return { voice: 0, notes, moves: moves(notes, this.beat), traces: traces.size ? traces : undefined };
      }
      const src = take && v === 0 ? [...f.voices[0].filter(([on]) => !inTake(on)), ...f.voices[take.voice].filter(([on]) => inTake(on))].sort((a, b) => a[0] - b[0] || b[2] - a[2]) : f.voices[v];
      const notes = laneNotes(
        src.filter(([on]) => on >= from && (o.until === undefined || on < o.until) && (!handsOn || v !== 1 || lhMine(on))),
        this.beat,
        v,
      );
      if (take && v === 0) for (const n of notes) if (inTake(n.on)) n.voice = take.voice;
      // D261: each thumb only its notes: the top of each half bar (right), the bass at its start (left).
      const pick = f.kind === "prelude" && !line ? (v === 0 ? arc?.strike?.rh : handsOn && v === 1 ? arc?.strike?.lh : undefined) : undefined;
      const traces = new Map<number, { on: number; dur: number; midi: number }[]>();
      if (pick) {
        const groups = new Map<number, LaneNote[]>();
        for (const n of notes) {
          const b = barAt(f, n.on);
          const key = b * 2 + Math.floor((n.on - barStart(f, b)) / (f.barTicks / 2));
          groups.set(key, [...(groups.get(key) ?? []), n]);
        }
        const keep = new Set<LaneNote>();
        const tr = v === 0 && arc?.trace ? arc.trace : null;
        const traced = new Set<LaneNote>();
        for (const g of groups.values()) {
          // D262, THE LINE: a traced half bar: its first note struck, the others the slide's.
          if (tr && barAt(f, g[0].on) >= tr[0] && barAt(f, g[0].on) < tr[1]) {
            const first = g.reduce((a, n) => (n.on < a.on ? n : a));
            keep.add(first);
            const rest = g.filter((n) => n !== first).sort((a, b) => a.on - b.on);
            traces.set(first.on, rest.map((n) => ({ on: n.on, dur: n.dur, midi: n.midi })));
            for (const n of rest) traced.add(n);
            continue;
          }
          if (pick === "tops") keep.add(g.reduce((a, n) => (n.midi > a.midi ? n : a)));
          else {
            const first = Math.min(...g.map((n) => n.on));
            keep.add(g.filter((n) => n.on === first).reduce((a, n) => (n.midi < a.midi ? n : a)));
          }
        }
        for (let i = notes.length - 1; i >= 0; i--) {
          if (keep.has(notes[i])) notes[i].ride = false;
          else if (traced.has(notes[i])) notes.splice(i, 1);
          else movedOut.add(lineKey(notes[i].voice ?? v, notes[i].on, notes[i].midi)), notes.splice(i, 1);
        }
      }
      // D490: no note rides (D191's quick notes, D229's prelude riders, D253's repeated bass): every note left is the player's to play.
      for (const n of notes) n.ride = false;
      // D456: one note per onset: the line's own note the player's, the others the game's (one-line.ts).
      {
        const { extra } = oneLine(notes, v === f.voices.length - 1);
        for (const n of extra) {
          movedOut.add(lineKey(n.voice ?? v, n.on, n.midi));
          notes.splice(notes.indexOf(n), 1);
        }
      }
      // D1175, SHARED RUNS: a run too quick for the player at this tempo, every other note the band's (shared-runs.ts).
      if (SHARED_RUNS[f.id]) {
        for (const n of sharedRunNotes(notes, f.tpq, this.bpm, SHARED_RUNS[f.id])) {
          movedOut.add(lineKey(n.voice ?? v, n.on, n.midi));
          notes.splice(notes.indexOf(n), 1);
        }
      }
      // D258, SWEEP: a note of a quarter or more begun with the inner voice under it becomes a chord, spread upward when struck.
      let sweeps: Set<number> | undefined;
      if (arc?.sweeps && f.kind === "prelude" && v === 0 && !handsOn) {
        sweeps = new Set();
        const inner = f.voices[1] ?? [];
        for (let i = notes.length - 1; i >= 0; i--) {
          const n = notes[i];
          if (n.ride || n.dur < f.tpq || n.voice !== 0 || notes[i - 1]?.on === n.on || notes[i + 1]?.on === n.on) continue;
          const under = inner.filter(([on, , m]) => on === n.on && m < n.midi);
          if (!under.length) continue;
          notes.splice(i + 1, 0, ...laneNotes(under, this.beat, 1));
          sweeps.add(n.on);
          for (const [on, , m] of under) sweepKeys.add(lineKey(1, on, m));
        }
      }
      // D258: the line handed over and back: each a new contour (free).
      const fresh = take && v === 0 ? new Set([notes.find((n) => n.on >= take.on)?.on, notes.find((n) => n.on >= take.end)?.on].filter((x): x is number => x !== undefined)) : undefined;
      const mv = moves(notes, this.beat);
      return { voice: v, notes, moves: mv, fresh, sweeps, traces: traces.size ? traces : undefined };
    });
    [{ voice: this.voice, notes: this.notes, moves: this.moves }] = this.tracks;
    const played = this.tracks.map((t) => t.voice);
    // D1291, LISTEN: every voice the band's (the played voice too); D1292: the notes sounding at the start carried in.
    this.others = o.allBand ? accompaniment(f, from, -1, !!o.carry).filter((n) => o.until === undefined || n.on < o.until) : o.solo || o.her ? [] : line ? accompaniment(f, from, -1).filter((n) => !line.keys.has(lineKey(n.voice, n.on, n.midi)) && (o.until === undefined || n.on < o.until)) : handsOn ? accompaniment(f, from, -1).filter((n) => (movedOut.has(lineKey(n.voice, n.on, n.midi)) || (n.voice !== 0 && !(n.voice === 1 && lhMine(n.on)))) && (o.until === undefined || n.on < o.until)) : accompaniment(f, from, take || movedOut.size ? -1 : played[0]).filter((n) => (n.band || (take && inTake(n.on) ? n.voice !== take.voice : !played.includes(n.voice) || movedOut.has(lineKey(n.voice, n.on, n.midi)))) && !sweepKeys.has(lineKey(n.voice, n.on, n.midi)) && (o.until === undefined || n.on < o.until));
    // D302: the others joined and detached, the reading's marks on every entry of the subject.
    // D309: each instrument's table, the fugue's character, the piano's levels from the whole score (never the player's part).
    // D385: a whole-piece reading's marks on every voice (its slurs, dots, joins), its plan (dynamics, palettes) on the piano.
    // D1088: doubling instruments on the same instrument, note, onset, length and level (the Kyrie's flutes and oboe d'amore I,
    // all on the band's oboe with the soprano) sound as one note of their summed gain at their mean seat: the same sound,
    // fewer voices (a phone holds 18 sustained notes at once, chip.ts VOICE_CAP). A doubling the sound seats nowhere is left out.
    if (this.others.some((n) => n.as)) this.others = mergeDoublings(this.others, f.voices.length);
    // D1173: the band's articulation by the music where it is the owner's pick (music-articulation.ts: the organ fugues on PIPE ORGAN and
    // BACH BRASS, SM): each note shortened before the phrasing reads it (a doubling of a line, the pedal's 16′ reed, as its line).
    // D1318: or the sound's own (articulationFor: the recorded Gloria's, much less detached).
    this.harpRing = harpRingEnds(f, MECH.harpRing);
    const ma = articulationFor(f.id, preset().id);
    if (ma) {
      const lens = musicLengths(f, ma);
      this.others = this.others.map((n) => {
        const d = lens.get(`${n.voice}:${n.on}`);
        return d === undefined ? n : { ...n, dur: d };
      });
    }
    const shapeOf = (ns: OtherNote[]) => phrase(ns, this.beat, (t) => inBar(f, t), subjectMarks(f).subject, undefined, phraseContext(f, this.bpm, this.whole ? wholeMarks(this.whole) : readingMarks(f.entries, o.reading ?? null), this.whole, this.tmap ? (t) => this.rate(t) : undefined));
    // D1088: a doubling instrument's notes (OtherNote.as) phrased as a line of their own, each instrument apart (with the voice
    // they double they would read as its chords and change its joins); every other note as before.
    if (this.others.some((n) => n.as)) {
      const groups = new Map<number, number[]>();
      this.others.forEach((n, i) => groups.set(n.as ? n.as.seat : -1, [...(groups.get(n.as ? n.as.seat : -1) ?? []), i]));
      this.shapes = new Array(this.others.length);
      for (const idx of groups.values()) shapeOf(idx.map((i) => this.others[i])).forEach((sh, k) => (this.shapes[idx[k]] = sh));
    } else this.shapes = shapeOf(this.others);
    // Waiting (the lessons): no count-in, the clock stops at each note until it is struck.
    // D338: the count-in by time (at most about 4 s, at least two beats), not whole bars.
    // D373: the tutorial's count-in in whole beats ("I count four, then you begin").
    // D413: his demonstration (a WATCH: Bach plays) counted in by nobody: a short silent lead, then he begins.
    // D1129: the entry first: the demonstration's lead (demoLead) is measured at it, on a tempo map's rate.
    this.entry = from;
    // D1291: LISTEN begins after a short silent lead (a beat, at most 0.3 s), wherever it starts (no count-in: nobody has to come
    // in); the drums' bars counted from one beat before the piece, so a run begun mid-piece plays the same bar of the pattern.
    this.barBase = o.allBand ? -this.beat : null;
    this.start = o.allBand ? from - Math.min(this.beat, 0.3 * this.tps * this.rate(from)) : o.wait || o.waitFirst ? from - this.beat : o.demo ? from - this.demoLead() : o.countBeats ? from - o.countBeats * this.beat : countInStart(f, from, this.tps * this.rate(from));
    this.end = (o.until ?? f.length) + this.beat;
    this.opt = options(f.tpq, this.bpm, "easy");
    // D317: the windows the lab's (MECH; by default options' 250 ms either side).
    const perMs = (f.tpq * this.bpm) / 60000;
    // D329: RELATIVE timing (the lab's): the windows scaled by the passage's usual time between struck notes (its median).
    {
      const ons = [...new Set((this.tracks[0]?.notes ?? []).filter((n) => !n.ride).map((n) => n.on))].sort((a, b) => a - b);
      const gaps = ons.slice(1).map((o, j) => (o - ons[j]) / (perMs * this.rate(ons[j]))).sort((a, b) => a - b);
      this.ioiMedian = gaps.length ? gaps[gaps.length >> 1] : MECH.refIoiMs;
    }
    // D1083: these ticks are at the reference tempo; each note's window is them times the music's rate at its onset (lanes.ts LaneOptions.rate).
    this.opt = { ...this.opt, early: relMs(MECH.earlyMs, this.ioiMedian) * perMs, late: relMs(MECH.lateMs, this.ioiMedian) * perMs, ...(this.tmap ? { span: (on: number, x: number, back: boolean) => this.spanAt(on, x, back) } : {}) };
    // D290: on the phone's ladder each note's window stops halfway to its neighbours (60 ms at least).
    if (proto.id === "ladder") this.opt = { ...this.opt, split: MECH.splitHalfway, floor: (relMs(MECH.splitFloorMs, this.ioiMedian) / 60000) * f.tpq * this.bpm };
    // D373: THE TUTORIAL's lenient windows (Parts 1–2: twice the game's), the halfway split kept.
    if (o.widen && o.widen !== 1) this.opt = { ...this.opt, early: this.opt.early * o.widen, late: this.opt.late * o.widen, ...(this.opt.floor !== undefined ? { floor: this.opt.floor * o.widen } : {}) };
    // D223, D299: BLUETOOTH MODE (not while the music waits for each note): the window a little wider
    // both sides (the headphones' jitter; D290's halfway split and its floor kept, so close notes never
    // share a window); the clock as heard smoothed (chip.ts `smooth`).
    this.bt = !!o.bt && !o.wait;
    if (this.bt) this.opt = { ...this.opt, early: this.opt.early + (MECH.btEarlyMs / 1000) * this.tps, late: this.opt.late + (MECH.btLateMs / 1000) * this.tps };
    chip.smooth = this.bt;
    this.anchorAt = chip.ctx.currentTime + 0.15;
    this.anchorTick = this.start;
    // D413: the beats kept on the passage's grid under his shorter lead (one before the first sounding, unheard).
    // D1291: LISTEN's beats on the grid too (its lead may be shorter than a beat).
    // D2009: LISTEN's beats on the bar's grid wherever it starts (a run begun between two beats, as a pause,
    // a sound or tempo change leaves it, put every drum beat off the music's by the remainder).
    this.nextBeat = o.allBand && !o.wait ? gridBeatAtOrAfter(f, this.entry, f.meters?.length ? beatOf(f, this.entry).ticks : this.beat) - (f.meters?.length ? beatOf(f, this.entry).ticks : this.beat) : o.demo && !o.wait ? this.entry - this.beat : this.start;
    // D328, THE LAB's BAND TIME (band-time.ts): the band waits for the player, or follows; never in the game (MECH.bandTime "fixed").
    // D340: a chorale's band WAITS (its own `bandTime`) after each fermata, as at a cadence, whatever MECH says.
    const bandMode = MECH.bandTime !== "fixed" ? MECH.bandTime : (f.bandTime ?? "fixed");
    if (bandMode !== "fixed" && !o.wait && !o.her && !this.bt && !o.solo && this.others.length && this.tracks[0]) {
      const until = o.until ?? f.length;
      const waits = waitPoints(this.tracks[0].notes, [...(f.cadences ?? []), ...(f.fermatas ?? []).map((on) => ({ on }))], { from, until, beat: this.beat, barTicks: f.barTicks, endsPiece: until >= f.length });
      const host = {
        warp: (t: number) => this.rit.warp(t),
        unwarp: (w: number) => this.rit.unwarp(w),
        beat: this.beat,
        start: this.start,
        entry: from,
        pendingAt: (tick: number) => this.tracks[0].notes.every((n) => n.on !== tick || n.state === "pending"),
        emit: (e: BandEvent) => this.tap?.({ kind: "band", track: 0, ...e }),
      };
      this.bandT = new BandTime(bandMode, host, waits, { t: this.anchorAt, tick: this.start, tps: this.tps });
    }
    // D1081: REPEAT (MECH.repeat; every player's since D2097): one section that may be repeated once; not where the band waits, KIMIKO plays, the lessons wait, or a demonstration plays.
    // D2097: the last section too, unless it is over before the piece's final slowing begins (then there is no steady stretch to press in).
    // D1085: a piece may have several sections (a dance's two halves), offered one after another: each one's button once the one before it is over.
    const rps = o.repeat === undefined ? [] : Array.isArray(o.repeat) ? o.repeat : [o.repeat];
    const rpOk = MECH.repeat && !this.bandT && !o.her && !o.wait && !o.waitFirst && !o.demo ? rps.filter((rp) => rp.from >= from && rp.to > rp.from && (this.endsPiece(rp) ? o.until === undefined && rp.to <= this.end && rp.from < Math.min(this.slowFrom, f.length - this.beat) : rp.to + this.beat < this.end && (o.until === undefined || rp.to < o.until))).sort((a, b) => a.from - b.from) : [];
    this.repQueue = rpOk.slice(1).map((rp) => ({ from: rp.from, to: rp.to }));
    if (rpOk.length) this.rep = this.newRepeatRun(rpOk[0]);
    // D250: THE PEDAL (the right hand's game only): its own lane, the figure around it, free at both ends.
    // D252: several, one after another; with both hands each in its own lane of the left thumb's.
    if (spans.length && this.tracks[0]?.voice === 0 && !line && (handsOn || this.tracks.length === 1)) {
      this.pedalList = spans.map((ps) => ({ ...ps, lane: handsOn ? ps.lane : 0, id: null, from: null, held: 0, announced: false, done: false, share: 0, sounds: [] }));
      for (const t of this.tracks) {
        const fresh = new Set(t.fresh ?? []);
        for (const ps of spans) {
          const first = t.notes.find((n) => n.on >= ps.on);
          const after = t.notes.find((n) => n.on >= ps.end);
          if (first) fresh.add(first.on);
          if (after) fresh.add(after.on);
        }
        t.fresh = fresh;
      }
    }
    if (arc?.finalChord) this.finalOn = this.tracks[0]?.notes.at(-1)?.on;
    if (line) for (const e of line.entries) this.entries.push({ voice: e.voice, k: 0, on: e.on, end: e.end, ons: e.ons, state: "open" });
    else
      this.tracks.forEach((t, k) => {
        // D289: only the entries that begin in the passage (the tutorial's "0 of 20" counted the whole invention's).
        for (const e of f.entries) if (e.voice === t.voice && e.on >= from && (o.until === undefined || e.on < o.until)) this.entries.push({ voice: e.voice, k, on: e.on, end: e.end, ons: e.notes.map((x) => x[0]), state: "open" });
      });
    this.kb = pianoKeys(this.notes);
  }

  /** D258: the bars where the right hand plays another voice's line (Prelude 4's climax), or null. */
  readonly take: { voice: number; on: number; end: number } | null;
  /** D214, SUBJECT: the subject line (its entries, their labels), or null. */
  readonly line: SubjectLine | null;
  /**
   * D214: the line as a track: each note in its own voice; an entry's first note is free (any lane).
   * D217: and the second line (the older entry in a stretto, the lower row) as a second track; each
   * stretto's first note there is free. D490: every note of both is struck (none rides).
   */
  private lineTracks(line: SubjectLine): Track[] {
    const asNotes = (ns: SubjectLine["notes"]): LaneNote[] => ns.map(([on, dur, midi, step, voice]) => ({ on, dur, midi, step, long: dur >= this.beat, state: "pending", voice }));
    const notes = asNotes(line.notes);
    const heads = new Set(line.entries.map((e) => e.on));
    const second = asNotes(line.second);
    const fresh2 = new Set(line.secondHeads);
    return [
      { voice: line.entries[0]?.voice ?? 0, notes, moves: moves(notes, this.beat), fresh: heads },
      { voice: line.entries.find((e) => e.on === line.second[0]?.[0])?.voice ?? line.second[0]?.[4] ?? 0, notes: second, moves: moves(second, this.beat), fresh: fresh2 },
    ];
  }
  /** D217, SUBJECT: the stretto sounding now (or about to, within `ahead` ticks), if any. */
  strettoNow(ahead = 0): Stretto | null {
    return this.line?.strettos.find((s) => s.on - ahead <= this.now && this.now < s.end) ?? null;
  }
  /** D217: the row a touch is in (the pads' split, as painted: PAD_SPLIT above the screen's foot), and the track it plays. */
  rowTrack(c: Contact, ts: number): number {
    if (!this.line || this.tracks.length < 2 || c.y < c.h - PAD_SPLIT) return 0;
    // The lower row plays the second line during a stretto; outside one, either row plays the single entry.
    const t = this.tickOf(ts);
    return this.inStretto(t) || this.nearestPending(1, t) >= 0 ? 1 : 0;
  }
  /** D217: within a stretto (from the newer entry's arrival until the second line's last note ends). */
  private inStretto(t: number): boolean {
    return !!this.line?.strettos.some((s) => s.on <= t && t < s.end);
  }
  /** D214: the entry sounding now and the next to come (SUBJECT's banner and count-in). */
  entryNow(): { current: LineEntry | null; next: LineEntry | null } {
    const es = this.line?.entries ?? [];
    const j = es.findIndex((e) => e.on > this.now);
    const current = (j < 0 ? es.at(-1) : es[j - 1]) ?? null;
    // D217: of two entries beginning together, the main line's (listed last).
    let k = j;
    while (k >= 0 && k + 1 < es.length && es[k + 1].on === es[j].on) k++;
    return { current: current && this.now < current.end ? current : null, next: k < 0 ? null : es[k] };
  }
  /** A note's own voice (D214: SUBJECT's line moves between voices; it sounds in each one's voicing). */
  voiceOf(k: number, i: number): number {
    return this.tracks[k].notes[i]?.voice ?? this.tracks[k].voice;
  }
  /** HIGHWAY's road and lanes: HIGHWAY, and SUBJECT on it (D214). */
  get road(): boolean {
    return this.proto.id === "highway" || this.proto.id === "subject";
  }

  /** D328, THE LAB: the band's time when it waits for or follows the player (band-time.ts); null: the written clock. */
  readonly bandT: BandTime | null = null;
  /** D328: the timestamp of the touch being handled (null within a frame), for when a note was struck. */
  evTs: number | null = null;
  /** The clock, with the last cadence held back (phrasing.ts ritard). D491: held at the pause point while the count after a pause runs. */
  tickAt(t: number) {
    const v = this.runningTickAt(t);
    return this.holdTick !== null ? Math.max(this.holdTick, v) : v;
  }
  /** D491: the clock running behind the still box during the count after a pause (a touch is judged by it: the first note's early window whole). */
  private runningTickAt(t: number) {
    if (this.bandT) return this.rit.unwarp(this.bandT.wAt(t));
    // D1081: before a repeat's jump is reached, the clock as it was (the scheduler has already run on into the repeated section).
    const sm = this.rep?.seam;
    if (sm && t < sm.te) return sm.rit.unwarp(sm.rit.warp(sm.tick) + (t - sm.at) * this.tps);
    return this.rit.unwarp(this.rit.warp(this.anchorTick) + (t - this.anchorAt) * this.tps);
  }
  /** The tick sounding at a time on the audio clock (D216: KIMIKO paints its road by time). */
  tickAtTime(t: number) {
    return this.tickAt(t);
  }
  /** When a tick sounds, on the audio clock. */
  timeAt(tick: number) {
    if (this.bandT) return this.bandT.tAtW(this.rit.warp(tick));
    return this.anchorAt + (this.rit.warp(tick) - this.rit.warp(this.anchorTick)) / this.tps;
  }
  tickOf(ts: number) {
    return this.runningTickAt(this.chip.heard() - (this.wall() - ts) / 1000);
  }
  /** D317: the clock the events' timestamps are on (performance.now; a replay injects its own, so judging is deterministic). */
  wall: () => number = () => performance.now();
  /** D317, THE LAB: told of every judgement as it is made (lab/events.ts); null in the game. */
  tap: ((e: LabEvent) => void) | null = null;
  /**
   * D336, THE LAB's DYNAMICS in PASSAGE (lab/passage-dyn.ts): asked as the player's own note is about to
   * sound (struck, a hammer-on, a pull-off or a press; never a slide, never in BLUETOOTH MODE), it may
   * set the note's onset (Play.touch, a factor on Play.level) and is handed the sounds made, to correct
   * them once the strike is read. The sound only: the verdict, the points and the events are the same
   * with it or without it (the game never sets it).
   */
  noteDyn: ((n: NoteDynAsk) => NoteDynAnswer | null) | null = null;
  /**
   * D425, THE HARD TAP: where each touchdown's strength is read from (the motion sensor: hard-tap.ts
   * motionStrikes; set by the page when the sensor answers). Null: none (a computer, refused): the accent
   * falls back on the strong zone.
   */
  strikes: StrikeSource | null = null;
  /** D317: how LADDER judged the last touch's height (for the tap). */
  ladderWhy: LadderWhy | undefined;
  /** D317: the note nearest a stray touch (for the tap). */
  nearOf(k: number, tick: number): { i: number; midi: number; offMs: number; taken?: string } | undefined {
    const notes = this.tracks[k]?.notes ?? [];
    let j = -1;
    notes.forEach((n, q) => {
      if (n.ride || (q > 0 && notes[q - 1].on === n.on)) return;
      if (j < 0 || Math.abs(n.on - tick) < Math.abs(notes[j].on - tick)) j = q;
    });
    const n = notes[j];
    if (!n) return undefined;
    const taken = n.state === "hit" && n.at !== undefined ? `${n.via ?? "touch"} ${Math.round(Math.abs(this.msOf(n.at, tick)))} ms ${n.at <= tick ? "before" : "after"}` : n.state === "miss" ? (n.wrong ? "wrong" : "missed") : undefined;
    return { i: j, midi: n.midi, offMs: this.msOf(n.on, tick), taken };
  }

  /** D223: the tick drawn now (the clock as heard, plus the screen's delay: Chip.visual). */
  viewNow = 0;
  /** D223: paints with `now` as drawn (the screen's delay taken in), the game's own clock kept. */
  view<T>(paint: () => T): T {
    const now = this.now;
    this.now = this.viewNow;
    try {
      return paint();
    } finally {
      this.now = now;
    }
  }

  /** D223, D299: BLUETOOTH MODE on for this game. */
  readonly bt: boolean;
  /** D299: each note struck right, how early (-) or late (+) it was as heard (ms), in BLUETOOTH MODE. */
  readonly btOffsets: number[] = [];
  /** D299: the player's notes put on the schedule ("track:onset"). D494: none any more (kept empty). */
  armed = new Map<string, Armed>();
  /** D223, D299: the player's note scheduled at a track's onset, if any. D494: never any (nothing of the player's is scheduled ahead of a touch). */
  armedAt(k: number, on: number): { state: Armed["state"]; sounds: number } | undefined {
    const a = this.armed.get(`${k}:${on}`);
    return a && { state: a.state, sounds: a.sounds.length };
  }
  /** A touch's sound (D494: in BLUETOOTH MODE too: D299's silent touch over a scheduled note withdrawn). */
  touchNote(...args: Parameters<Chip["note"]>): Sounding {
    // D1055 (MECH.bow): the player's note bowed (Play.bow); D1058: a join whose bow carries on enters as a slur under the note before.
    if (bowedNow()) {
      const p = args[4] ?? {};
      const nx = this.bowNext && this.bowNext.ev === this.evTs ? this.bowNext : null;
      // D1470 (THE FREE BOW): the note's starting level (a slur's carried, else its thumb's: the line's, BowHand.startDb).
      const hb = [...this.held.values()].find((x) => x.bow && x.t0 === this.evTs)?.bow;
      const db = p.bowDb ?? nx?.db ?? hb?.startDb ?? (freeBowNow() ? 0 : undefined);
      args[4] = { ...p, bow: p.bow ?? (nx ? nx.colour : hb?.free ? hb.start : 0), ...(nx && p.legato ? { slur: true } : {}), ...(db !== undefined ? { bowDb: db } : {}) };
    }
    // D1061-D1065 (MECH.guitar): the player's guitar note played by the guitarist's hands (Play.guitar: guitaring.ts guitarPlay).
    const gp = args[3]?.patch;
    if (guitarNow(gp)) {
      const p = args[4] ?? {};
      const gpl = guitarPlay(gp, p.guitar);
      // D1199: PSYCH's echo on the piece's beat.
      if (gpl.fx) gpl.fx = { ...gpl.fx, beat: 60 / Math.max(20, this.bpmAt(this.tickAt(args[1]))) };
      args[4] = { ...p, guitar: gpl };
      // D1063: a fresh pick's time, for the left hand's joins after it (the string's ring).
      if (!p.guitar?.lh) this.gtrPickAt = Math.max(args[1], this.chip.ctx.currentTime);
    }
    // D1158-D1159 (MECH.synth): the player's note on a synthesizer or chip played by the thumb's hands (Play.hands: synthing.ts).
    const hp = handsPlay();
    if (hp) args[4] = { ...(args[4] ?? {}), hands: this.handsCtx(hp, args[0], args[1], args[2]) };
    const sd = this.chip.note(...args);
    // D457: a take being recorded keeps every sound of the player's voice as it is asked for.
    return this.takeRec ? this.takeRec.note(args[0], args[1], args[2], args[3], args[4] ?? {}, sd) : sd;
  }
  /**
   * D1170: what round two's hands keep time and harmony by: the beat (s a quarter at the note's tick), whether the piece is a fugue,
   * and (GAME BOY's arpeggio) the pitches the band's voices sound while the note lasts, from the score, each change with its time.
   */
  handsCtx(hp: HandsPlay, midi: number, at: number, dur: number): HandsPlay {
    const tk = this.tickAt(at);
    // D1197: the beat at or before the note, on the audio clock (the grid the gestures' rhythms keep).
    const out: HandsPlay = { ...hp, beat: 60 / Math.max(20, this.bpmAt(tk)), grid: this.timeAt(Math.floor(tk / this.f.tpq) * this.f.tpq), fugue: this.f.kind === "fugue" && this.f.entries.length > 0 };
    if (hp.kind !== "gameboy") return out;
    const span = Math.max(1, dur * this.tps * this.rate(tk));
    const cuts = new Set<number>([tk]);
    const notes = this.f.voices.flatMap((v) => v.filter((n) => n[0] < tk + span && n[0] + n[1] > tk));
    for (const n of notes) if (n[0] > tk) cuts.add(n[0]);
    out.chord = [...cuts]
      .sort((a, b) => a - b)
      .map((c) => ({ at: Math.max(0, this.timeAt(c) - this.timeAt(tk)), m: notes.filter((n) => n[0] <= c && n[0] + n[1] > c && n[2] !== midi).map((n) => n[2]) }));
    return out;
  }
  /** D457, RECORD YOUR FUGUE: the player's voice recorded as it is played (takes/take.ts); null: not recorded. */
  takeRec: TakeRecorder | null = null;
  /** D1063: when the player's guitar was last picked (the audio clock), for a join's left hand (lhSkip). */
  gtrPickAt = -1;
  /** D1058: the join being sounded carries the bow on (its colour), for the event `ev` (touchNote). */
  bowNext: { ev: number | null; colour: number; db?: number } | null = null;
  /** D1055: the sounds a held thumb's bow reaches (its notes; in BLUETOOTH MODE the note it scored). */
  bowSounds(h: Held): Sounding[] {
    return h.armed?.state === "hit" ? [...h.sounds, ...h.armed.own] : h.sounds;
  }
  /** D1058: each voice's bow as its thumb lifted (a handover's join), and when (ms, evMs). */
  lastBow: (OutBow & { ms: number })[] = [];
  /** D457: a recorder on this game's clocks (the tick a time sounds at; the headphone delay). */
  takeRecorder(): TakeRecorder {
    const ch = this.chip;
    return new TakeRecorder({ tickAtTime: (t) => this.tickAtTime(t), current: () => ch.ctx.currentTime, behind: () => ch.ctx.currentTime - ch.heard() });
  }
  /**
   * D457: a take played back as the player's voice (LISTEN): its notes and what was done to them at
   * their times, the score's notes shown as the run judged them; nothing judged, no touch taken.
   */
  listen: TakePlayer | null = null;
  /**
   * D720, MY FUGUE: the player's own takes playing other voices (each the starred take of its voice), in
   * place of the band's (their voices muted in the band: Options.mute); with LISTEN or under a run.
   */
  backing: TakePlayer[] = [];
  /** D720: MY FUGUE's mixer, a level per voice (1 as recorded; 0 silent) for the takes; the band's through `labGain`. */
  mix: readonly number[] | null = null;
  /** A take's notes put on the schedule, and what was done to them, as their times come. */
  playTake(l: TakePlayer, horizon: number, asBand = true) {
    const ch = this.chip;
    const t = l.take;
    const base = voicing(t.voice, this.f.voices.length, true);
    const level = this.mix?.[t.voice] ?? 1;
    l.step(horizon, this.tickAt(ch.ctx.currentTime), (tick) => this.timeAt(tick), (n, at, dur) => (level <= 0 ? SILENT_SOUND : ch.note(n[2], at, dur, { ...base, pan: n[4].pan, gain: n[4].gain * level, ...(n[4].bass ? { bass: true } : {}) }, { ...(n[5] as Play), ...(asBand ? { asBand: true } : {}) })));
  }
  listenStep(horizon: number) {
    const l = this.listen!;
    const t = l.take;
    // A take heard alone sounds on the player's own bus, as it was played; with others (MY FUGUE), as theirs.
    this.playTake(l, horizon, this.backing.length > 0);
    // The box shows each note as the run judged it, as its time comes.
    this.tracks.forEach((tr, k) => {
      const row = t.out[k] ?? "";
      for (let i = 0; i < tr.notes.length; i++) {
        const n = tr.notes[i];
        if (n.state !== "pending" || n.on > this.now) continue;
        const o = row[i];
        if (o === "r") (n.state = "hit"), (n.at = n.on);
        else if (o === "w") (n.state = "miss"), (n.wrong = true), (n.at = n.on);
        else if (o === "m") (n.state = "miss"), (n.at = n.on);
      }
    });
  }

  /** One frame: the beat (or the band) and the others scheduled ahead; the window panned; notes gone by marked missed. True at the end. */
  step(): boolean {
    return step(this);
  }

  /**
   * The notes gone by unplayed, missed (the step's sweep). D1081: `now` and `before` let REPEAT's jump finish the section's
   * notes at its end (the clock is then at the section's start): only notes starting before `before` are judged.
   */
  sweepMisses(now: number, before = Infinity) {
    return sweepMisses(this, now, before);
  }

  /** D413: the silent moment before his demonstration begins (at most a beat, about half a second), in ticks. */
  demoLead(): number {
    return Math.min(this.beat, this.secT(DEMO_LEAD_S, this.entry));
  }

  countIn(): number {
    // D413: no count-in over his demonstration (the owner: "We don't need a countdown for Bach when he's the one playing").
    if (this.o.demo) return 0;
    // D491: the count after a pause, 3-2-1, while the box stands still.
    if (this.goAt !== null) {
      const left = this.goAt - this.chip.heard();
      if (left > 0) return Math.min(RESUME_COUNTS, Math.max(1, Math.ceil(left / this.countEach - 1e-6)));
    }
    return this.now < this.entry ? Math.ceil((this.entry - this.now) / this.beat) : 0;
  }

  keyNow(): string {
    return keyAt(this.f, this.now);
  }

  /** The next note to play (index) in a voice (the first by default), if any. */
  next(k = 0): number {
    const notes = this.tracks[k].notes;
    // D345: from the first note not yet too late (the notes in time order), not from the piece's first each frame.
    for (let i = firstAtOrAfter(notes, this.now - this.opt.late * (this.tmap ? this.tmap.maxRate : 1)); i < notes.length; i++) {
      const n = notes[i];
      if (n.state === "pending" && !n.ride && n.on >= this.now - this.lateAt(n.on) && !(i > 0 && notes[i - 1].on === n.on)) return i;
    }
    return -1;
  }

  /** D217: a voice's pending struck note nearest a tick within the window (none: -1), not taken. */
  nearestPending(k: number, t: number): number {
    let best = -1;
    this.tracks[k].notes.forEach((n, i) => {
      if (n.state !== "pending" || n.ride || t < n.on - this.earlyAt(n.on) || t > n.on + this.lateAt(n.on)) return;
      if (best < 0 || Math.abs(t - n.on) < Math.abs(t - this.tracks[k].notes[best].on)) best = i;
    });
    return best;
  }

  /** The voice a thumb plays. */
  trackOf(side: Side): number {
    if (this.hands) return 0;
    return this.tracks.length > 1 && side === "right" ? 1 : 0;
  }

  /** The thumbs down: side, height; D311: where across its bar it is now and where it landed (0 inner .. 1 outer: D314, places, whichever side is strong), on the bars. */
  heldSides(): { side: Side; y: number; across?: number; land?: number; armed?: boolean }[] {
    return [...this.held.values()].map((h) => ({ side: h.side, y: h.ay, ...(h.wait?.prep ? { armed: true } : {}), ...(h.land !== undefined && h.across !== undefined && this.proto.layout === "bars" ? { across: barAcross(h.across * this.touchW, this.touchW), land: strengthOf(h.land) } : {}) }));
  }
  /** D280: the thumbs down now: side, height, where across (0..1 of the width), shaking. */
  thumbsDown(): { side: Side; y: number; fx: number; shaking: boolean; t0?: number; was?: number; hard?: boolean }[] {
    return [...this.held.values()].filter((h) => !h.passive).map((h) => ({ side: h.side, y: h.trail.at(-1)?.y ?? h.ay, fx: h.across ?? 0.1, shaking: !!h.orn && !h.orn.done, t0: h.t0, was: wasAt(h.trail), ...(hardForAccent(h.strike?.value ?? null) ? { hard: true } : {}) }));
  }

  /**
   * D280: the plan of the thumbs for the voice played (fingering.ts): each note's touch (D370: its thumb by the music's intent), the
   * ornaments shaken, the loudness the dynamics lesson asks (soft bar 1, loud bar 2), rising steps slid
   * where sliding is taught.
   */
  get plan(): Touch[] {
    if (this.planMemo) return this.planMemo;
    const notes = this.tracks[0].notes;
    const heads = notes.map((n, i) => ({ n, i })).filter(({ n, i }) => !n.ride && !(i > 0 && notes[i - 1].on === n.on));
    // D379 (THE TUTORIAL's 6.4, colour): his demonstration lands a bar firm by the box, the next soft by the rim (an echo); heard as D311's landing, never the old full dynamic.
    const loud = (on: number) => (this.o.coach === "dynamics" ? (on < this.f.barTicks ? 0.2 : 0.85) : this.o.coach === "colour" ? (Math.floor((on - this.startTick) / this.f.barTicks) % 2 ? 0.15 : 0.9) : 0.5);
    // D282: with a reading, its articulation, accents and level on the subject's notes.
    const rd = this.o.reading;
    // D379 (6.5): a falling step's first note firm, its second soft (the struck sigh).
    const sigh = (k: number) => {
      if (this.o.coach !== "sigh") return null;
      const fall = (a?: { n: { midi: number } }, b?: { n: { midi: number } }) => !!a && !!b && a.n.midi - b.n.midi >= 1 && a.n.midi - b.n.midi <= 2;
      return fall(heads[k], heads[k + 1]) ? 0.9 : fall(heads[k - 1], heads[k]) ? 0.15 : null;
    };
    const planNotes: PlanNote[] = heads.map(({ n, i }, k) => {
      const o = this.ornaments.get(`${this.voiceOf(0, i)}:${n.on}`);
      const place = rd ? this.readingIndex().get(`0:${n.on}`) : undefined;
      // D422: under a whole-piece reading (BUSONI) his demonstration asks of every note what the box draws
      // (wholeAsks: the countersubjects and free voices too), not only the subject's entries.
      const wa = this.wholeAsking() ? this.wholeAskOf(0, i) : undefined;
      const rn = wa ? { join: wa.portato || wa.tenuto ? false : wa.join, short: wa.short, accent: wa.accent } : rd && place !== undefined ? rd.notes[place] : undefined;
      const d = rn?.accent ? 0.9 : !wa && rd?.level && place !== undefined ? LEVEL_D[rd.level] : (sigh(k) ?? loud(n.on));
      return { at: n.on, dur: n.dur, step: n.step, d, join: rn?.join ?? null, short: rn?.short ?? null, accent: rn?.accent ?? null, shake: o ? shakeOf(o) : null };
    });
    // D370: the thumbs by the music's intent (fingering.ts planFingerings: the best plan).
    const touches = planTouches(planNotes, { overlap: this.f.tpq / 16, slides: this.o.coach === "slide", sec: 1 / (this.tps * this.rate(this.entry)) });
    const planned = touches.map((t) => ({ ...t, i: heads[t.i].i }));
    // D379 (6.7, over-legato): the thumbs taking turns, each note held on past the next strike (a third of the gap), so it rings (D376).
    if (this.o.coach === "ring")
      planned.forEach((t, p) => {
        t.side = p % 2 ? "right" : "left";
        t.slid = false;
        const next = planned[p + 1];
        if (next) t.off = Math.max(t.off, next.on + (next.on - t.on) / 3);
      });
    // D373: one thumb only (the tutorial's "left thumb alone"): every touch that side, each let go before the next.
    const one = this.o.side;
    if (one)
      planned.forEach((t, p) => {
        t.side = one;
        t.slid = false;
        const next = planned[p + 1];
        if (next) t.off = Math.min(t.off, next.on - Math.max(this.f.tpq / 16, this.secT(0.07, next.on)));
      });
    // D409: the plan's sparse marks (fingering.ts suggestionMarks), on the thumbs as finally given (6.7's turns), keyed by the track's note.
    this.marksMemo = new Map(suggestionMarks(planNotes, planned, { sec: 1 / (this.tps * this.rate(this.entry)) }).map((m) => [m.i, m]));
    return (this.planMemo = planned);
  }
  private planMemo: Touch[] | null = null;
  private marksMemo: Map<number, SuggestMark> | null = null;
  /** D409: the notes (the track's index) where the plan's suggestion is marked, one thumb ● (A) and the other ○ (B); elsewhere alternation is implied. */
  get planMarks(): Map<number, SuggestMark> {
    if (!this.marksMemo) void this.plan;
    return this.marksMemo!;
  }
  /** D280: the demonstration's actions still to come (tick, what), in time. */
  demoQueue: { tick: number; act: () => void }[] | null = null;
  demoRun() {
    return demoRun(this);
  }

  /**
   * D342, THE MANUAL's demonstrations (Options.demoStyle): the plan as Herr Bach plays it. "one-thumb":
   * every note by the right thumb, each let go a moment before the next; "prepared": where a note is
   * joined to the one before and taken by the other thumb, that thumb lands early, a third of the way
   * from the note before (resting PREPARED on it, D334), and the thumb holding the note before lifts
   * exactly at the note's time: the pull-off sounds it; "held": every note before a rest held to its end.
   */
  demoPlan(): (Touch & { land?: number })[] {
    return demoPlan(this);
  }

  /** The places held now (columns, keys, rows). */
  heldCells(): number[] {
    return [...this.held.values()].flatMap((h) => (h.cell === undefined ? [] : [h.cell]));
  }

  holding(i: number, k = 0): boolean {
    for (const h of this.held.values()) if (h.k === k && h.chord.includes(i)) return true;
    return false;
  }

  /** The place under a touch: LADDER a row (a staff step), the PIANO a key. */
  cellAt(c: Contact): number | undefined {
    if (this.proto.id === "piano") return pianoKey(this.kb, c.x / c.w, c.y / c.h);
    if (this.proto.id === "ladder" && this.rows) return this.rows.stepAt(c.y);
    if (this.road) return this.laneOfX(c.x, c.w);
    return undefined;
  }

  /** D311: where across its bar a touch is, as strength, 0 the soft side to 1 the strong (D314: STRONG_SIDE; the bars only; elsewhere the middle). */
  landAt(c: Contact): number {
    return this.proto.layout === "bars" ? barDynamic(c.x, c.w) : TOUCH_NEUTRAL;
  }
  /** D311: each voice's latest landing (BLUETOOTH MODE schedules its next notes with it: their attack can no longer wait for the touch). */
  lastLand: number[] = [];
  /**
   * D311: the touch a note of track k at `on` carries (Play.touch): the thumb's landing, unless the run's
   * own dynamics are heard there (the dynamics lesson, a reading's level: the old full dynamic, D293/D296).
   * Never the verdict's: right or wrong, the same sound.
   */
  touchFor(land: number | undefined, k: number, on: number): number | undefined {
    // D385: on the piano the strip means the same everywhere: three zones about the reading's level (no second mapping on a reading's notes).
    const piano = styleOf(preset().id) === "piano";
    if (this.touchDynamics || (!piano && this.o.reading?.level && this.readingIndex().has(`${k}:${on}`))) return undefined;
    // D317: the lab may turn D311's expression off (every attack the bar's middle).
    if (!MECH.expression) return TOUCH_NEUTRAL;
    return land ?? TOUCH_NEUTRAL;
  }

  /** The dynamic of a touch, 0 (pp) to 1 (ff). */
  dynamicAt(c: Contact): number {
    if (this.proto.layout === "bars") return barDynamic(c.x, c.w);
    return 0.55;
  }
  /**
   * D293: the loudness a touch gives is heard only where the run asks for it (the dynamics lesson; D296: and a
   * reading's level, on the subject notes it marks: heardAt). Elsewhere the player's notes sound at the music's own level, wherever the thumb
   * lands (the owner: "the big volume changes when playing correctly and wrongly … kill the flow").
   * D311 revises this: elsewhere the landing still shapes the note, in a small range and by the instrument
   * (Play.touch: the piano ±4 dB, a stop, a colour; touchFor), never by the verdict, and the others never follow it.
   */
  get touchDynamics(): boolean {
    // D296: not every reading: play.html plays each fugue by a reading, which made all loudness the touch's.
    return this.o.coach === "dynamics";
  }
  heard(d: number): number {
    return this.touchDynamics ? d : NEUTRAL_D;
  }
  /** D296: the loudness heard for note `on` of track k: the touch's where the dynamics lesson or the reading (a subject note it sets a level for) asks. */
  heardAt(d: number, k: number, on: number): number {
    if (!this.touchDynamics && styleOf(preset().id) === "piano") return NEUTRAL_D;
    return this.touchDynamics || (this.o.reading?.level && this.readingIndex().has(`${k}:${on}`)) ? d : NEUTRAL_D;
  }

  /** The note struck before note i (the top of its chord; D191: the riding notes passed over), in a voice. */
  /**
   * D229, the computer's HIGHWAY: a repeated note (struck with SPACE) is drawn as a gem in the lane of
   * the note before, so the line goes on, marked SPACE (paint-proto.ts). The judging is as before.
   */
  spaceGem(i: number, k = 0): boolean {
    return this.proto.id === "keys" && this.before(i, k) >= 0 && isRepeat(this.tracks[k].moves[i]);
  }
  before(i: number, k = 0): number {
    const notes = this.tracks[k].notes;
    let j = i - 1;
    while (j >= 0 && (notes[j].on === notes[i].on || notes[j].ride)) j--;
    return j;
  }

  /** D332: the runs of each track (runs.ts), for MECH.runMinNotes and MECH.runIoiMs as they are. */
  private runsMemo: { key: string; rule: Map<number, Run>[]; member: Map<number, Run>[] } | null = null;
  runsOf(k: number): { rule: Map<number, Run>; member: Map<number, Run> } {
    const key = `${MECH.runMinNotes}:${MECH.runIoiMs}`;
    if (this.runsMemo?.key !== key) {
      const rule = this.tracks.map((t) => findRuns(t.notes, (a, b) => ((b - a) / (this.tps * this.rate((a + b) / 2))) * 1000, MECH.runMinNotes, MECH.runIoiMs));
      const member = rule.map((m) => {
        const all = new Map(m);
        for (const r of m.values()) all.set(r.notes[0], r);
        return all;
      });
      this.runsMemo = { key, rule, member };
    }
    return { rule: this.runsMemo.rule[k] ?? new Map(), member: this.runsMemo.member[k] ?? new Map() };
  }
  /** D332: the run note i of track k is judged under (RUNS "lenient", LADDER), if any. */
  runAt(k: number, i: number): Run | undefined {
    if (MECH.runs !== "lenient" || this.proto.id !== "ladder") return undefined;
    const notes = this.tracks[k]?.notes;
    if (!notes?.[i]) return undefined;
    const rule = this.runsOf(k).rule;
    return rule.get(i) ?? rule.get(chordOf(notes, i)[0]);
  }
  /** D332: each run's landings so far (t in s, y in px), and the runs already told. */
  runPts = new Map<string, { t: number; y: number }[]>();
  runTold = new Set<string>();
  /** D332: the last verdict passed a note by the run rule alone (the strict rule refused it). */
  runOnly = false;
  /** D332: the notes right by the run rule alone ("k:i"): their points, should the run's trend fail. */
  runAccepted = new Map<string, { pts: number; art: number; perfect: boolean; side: Side; legatoOf: boolean; legato: boolean; held: number; heldN: number; heldOfN: number; clean: number; cleanOf: number }>();
  /** D332: runs whose last note was just struck, told on the next frame (once that note is scored). */
  runDue: { k: number; run: Run }[] = [];
  private runMember(k: number, i: number): Run | undefined {
    if (MECH.runs !== "lenient" || this.proto.id !== "ladder" || i < 0) return undefined;
    return this.runsOf(k).member.get(i);
  }
  /** D332: a thumb's landing on a run's note, remembered for the run's trend; at its last note the run is told. */
  runLanding(k: number, i: number, y: number) {
    const run = this.runMember(k, i);
    if (!run) return;
    const key = `${k}:${run.id}`;
    if (i === run.notes[0]) {
      this.runPts.delete(key);
      this.runTold.delete(key);
      for (const j of run.notes) this.runAccepted.delete(`${k}:${j}`);
    }
    const pts = this.runPts.get(key) ?? [];
    pts.push({ t: this.secOf(this.now), y });
    this.runPts.set(key, pts);
    if (i === run.last) this.runDue.push({ k, run });
  }
  /** D332: a run's last note gone by unplayed: the run is told with the landings it had. */
  runMissed(k: number, i: number) {
    const run = this.runMember(k, i);
    if (run && i === run.last) this.runEnd(k, run);
  }
  /** D332: the runs due (their last note scored by now). */
  runsDue() {
    const due = this.runDue;
    this.runDue = [];
    for (const d of due) this.runEnd(d.k, d.run);
  }
  /**
   * D332: RUN ✓ / RUN ✗: the landings over the run must travel its way, by the least-squares fit, at
   * least RUN TRAVEL rows (drawn rows, a staff step each) per step of the run's span. On RUN ✗ every note
   * of the run right only by the run rule is re-judged WRONG: its points taken back, a slip, told.
   */
  private runEnd(k: number, run: Run) {
    return runEnd(this, k, run);
  }

  /** Judges a touch or a key on note i: right, or what to sound instead. */
  verdict(i: number, at: { c?: Contact; key?: KeyPress }, k = 0): Verdict {
    return verdict(this, i, at, k);
  }

  /**
   * D230, SCALE KEYS: the key of each of the line's notes (scale-keys.ts: the home row the home key's
   * scale, raised notes the row above, lowered below), or null when the layout is off.
   */
  get scale(): ScaleKey[] | null {
    if (!this.o.scale || this.proto.id !== "keys") return null;
    return (this.scaleMemo ??= scaleKeys(this.notes, this.f.key));
  }
  private scaleMemo?: ScaleKey[];
  /** D230: right if the key is a chord note's key (the tonic at home: A or K), or SPACE on a repeated pitch; a wrong key sounds its own pitch. */
  scaleVerdict(sk: ScaleKey[], i: number, code: string, prev: number): Verdict {
    const notes = this.notes;
    const chord = chordOf(notes, i);
    const n = notes[i];
    if (code === "Space") {
      // A pitch of the chord before sounded again (a chord: any of its notes).
      const before = prev >= 0 ? chordOf(notes, prev).map((j) => notes[j].midi) : [];
      return chord.some((j) => before.includes(notes[j].midi)) ? { ok: true } : { ok: false, wrong: before[0], why: "gesture" };
    }
    if (chord.some((j) => sk[j] && scaleFits(sk[j], code))) return { ok: true };
    return { ok: false, wrong: keyPitch(code, n.midi, this.f.key), why: "gesture" };
  }

  /** D207, HIGHWAY: the lane a tap falls in, and the lane tapped last (-1: none yet). */
  lastLane = -1;
  /** D217: the lane tapped last in each line (SUBJECT's two rows in a stretto). */
  readonly laneBy = [-1, -1];
  laneOfX(x: number, w: number): number {
    return Math.max(0, Math.min(this.laneCount - 1, Math.floor((x / Math.max(1, w)) * this.laneCount)));
  }
  get laneCount(): number {
    return this.road ? 5 : this.scale ? SCALE_LANES : HOME_LANES;
  }
  /** The lanes under the fingers now (HIGHWAY), and how far down each finger is (px; for the two rows of pads). */
  get heldLanes(): number[] {
    return [...this.held.values()].map((h) => h.cell ?? this.laneOfX(h.x0, this.touchW));
  }
  get heldPads(): { lane: number; y: number }[] {
    return [...this.held.values()].map((h) => ({ lane: h.cell ?? this.laneOfX(h.x0, this.touchW), y: h.trail.at(-1)?.y ?? h.ay }));
  }
  touchW = 1;



  down(id: number, c: Contact, ts: number) {
    return down(this, id, c, ts);
  }

  /**
   * D318: the thumb a touch is. A touch belongs to the half of the screen it lands in (thumbs.ts), but in
   * a slur the thumbs meet: the next thumb lands on the bar (or past the middle) where the other still
   * holds. On LADDER with one voice, a touch landing on a half whose thumb is down while the other half
   * has none is the other thumb (two thumbs, not two touches of one): it is judged and remembered as it.
   */
  thumbSide(c: Contact): Side {
    if (!MECH.thumbCross || this.proto.id !== "ladder" || this.tracks.length !== 1 || this.line || this.rollOf(c)) return c.side;
    const sides = [...this.held.values()].map((o) => o.side);
    return sides.length && sides.every((s) => s === c.side) ? (c.side === "left" ? "right" : "left") : c.side;
  }
  /** D318: a contact landing on a thumb still down (within SAME_THUMB_PX of where it is now): that thumb rolling, a second contact of its own. */
  rollOf(c: Contact, but?: Held): boolean {
    for (const o of this.held.values()) {
      if (o === but) continue;
      const y = o.trail.at(-1)?.y ?? o.ay;
      if (Math.abs(y - c.y) <= MECH.sameThumbPx && Math.abs((o.across ?? 0) * c.w - c.x) <= MECH.sameThumbPx) return true;
    }
    return false;
  }

  /** A computer key or a MIDI key goes down. */
  keyDown(id: number, k: KeyPress, ts: number) {
    if (this.pausedAt !== null) return;
    this.evTs = ts;
    // The same key again without its release (lost while the window was away): let the first go.
    if (this.held.has(id)) this.up(id, ts);
    if (this.pedalTake(id, keyPlace(k.code ?? "")?.col ?? -1)) return;
    this.finalStrike(id, ts);
    const d = k.velocity ?? 0.6;
    const struck = k.code;
    const h: Held = { side: k.side ?? "left", k: this.hands ? this.laneTrack(keyPlace(k.code ?? "")?.col ?? 8) : this.trackOf(k.side ?? "left"), x0: 0, ax: 0, ay: 0, note: -1, chord: [], sounds: [], midi: 0, cell: k.midi, d0: d, trail: [] };
    // D311: a MIDI key's velocity is the piano's touch; elsewhere (and the computer's keys) the bar's middle.
    h.land = k.touch !== undefined && touchKind(preset().id) === "piano" ? Math.max(0, Math.min(1, k.touch)) : TOUCH_NEUTRAL;
    this.held.set(id, h);
    this.strikeWith(id, h, ts, { key: k }, d);
    // Where the hand is now: the next key is judged from it.
    if (struck) (this.lastKey = struck), (this.keyBy[h.k] = struck);
  }

  /** EASY's DIRECTION: the key struck last. */
  lastKey: string | null = null;
  /** D252: each hand's last key (both hands). */
  readonly keyBy: (string | null)[] = [null, null];
  /**
   * A note the hand may take anywhere (an open bar across the road): D217, only the first, a new
   * contour's start (SUBJECT: an entry's first note, a stretto's first lower-row note), and a note
   * after a real rest: a beat at least (half a bar where a beat passes in under half a second). A long
   * note no longer frees the next (D187 freed it, and after any rest of a quarter beat: crossbars
   * everywhere); there the lanes recentre silently (`soft`).
   */
  isFree(i: number, k = 0): boolean {
    const t = this.tracks[k];
    const n = t.notes[i];
    if (!n || t.fresh?.has(n.on) || t.traces?.has(n.on)) return true;
    // D261: where each thumb plays only its own notes (Prelude 1's tops and bass), the gaps between
    // them are not rests: only a line's first note is free; the rest follow its contour lane by lane.
    if (this.arc?.strike && this.f.kind === "prelude") return t.notes.findIndex((x) => !x.ride) === i;
    return this.restBefore(i, k) >= this.restMinAt(this.tracks[k].notes[i]?.on ?? this.now);
  }
  /** D217: the rest before note i (from the end of whatever sounded last, the riding notes included), in ticks; Infinity for the first. */
  restBefore(i: number, k: number): number {
    const notes = this.tracks[k].notes;
    const j = this.before(i, k);
    if (j < 0) return Infinity;
    let end = -Infinity;
    for (let q = i - 1; q >= 0 && notes[q].on >= notes[j].on; q--) if (notes[q].on < notes[i].on) end = Math.max(end, notes[q].on + notes[q].dur);
    return notes[i].on - end;
  }
  private restMinAt(tick: number): number {
    return this.beat / (this.tps * this.rate(tick)) < 0.5 ? Math.max(this.beat, this.f.barTicks / 2) : this.beat;
  }
  /**
   * D217: a note where the lanes may recentre without an open bar: after a long note (a beat or more)
   * or a short rest (a quarter beat): the planner may take any lane the right way there (any lane
   * further right for a rise, further left for a fall), which DIRECTION accepts as it is.
   */
  soft(i: number, k: number): boolean {
    const j = this.before(i, k);
    if (j < 0) return false;
    // D261: no rests between a thumb's own notes there (see isFree): no recentring either.
    if (this.arc?.strike && this.f.kind === "prelude") return false;
    return this.tracks[k].notes[j].dur >= this.beat || this.restBefore(i, k) >= this.beat / 4;
  }
  /** What the box draws over each note in DIRECTION (none in TIMING). */
  get cues(): Arrow[] | undefined {
    const lvl = this.o.easy ?? "timing";
    if (this.proto.id !== "keys" || lvl === "timing" || this.scale) return undefined;
    return (this.cuesMemo ??= this.notes.map((_, i) => contourCue(this.moves[i], this.isFree(i), lvl === "leaps")));
  }
  private cuesMemo?: Arrow[];

  keyUp(id: number, ts: number) {
    this.up(id, ts);
  }

  /**
   * D318: a slur's second thumb landing early. D290 stops each note's window halfway to the note before
   * (at least 60 ms), and took a contact within DOUBLE_MS of a note just struck for that strike doubled:
   * so a second thumb rolling into a slur while the first still holds (the owner's II/18 report: MISS 79,
   * DOUBLE 30, STRAY 10 of 494, the slurred pairs' second notes) struck nothing, ignored or a stray, and
   * its note then went by missed. While the voice's note before is struck and still held by another thumb
   * (or just let go, within the legato window: a touch iOS took back), a contact that is not that thumb's
   * own (rollOf) can mean only the next note: it strikes it from SLUR_EARLY_SHARE of the way early (at most
   * SLUR_EARLY_MAX_MS); landed earlier, it waits, down, and strikes it then (slurWaits). Alone, or on a
   * note not yet struck, the windows are as they were.
   */
  slurNext(id: number, h: Held, c: Contact, tk: number): { i: number; open: number } | null {
    return slurNext(this, id, h, c, tk);
  }
  /** D318: thumbs waiting, down, for the note they landed early for (slurNext): each strikes it as its time comes. */
  slurWaits() {
    return slurWaits(this);
  }
  /**
   * D329, WHEN THE OTHER THUMB LIFTS (MECH.waitSounds "lift"): the thumb holding the note before lets go
   * at tick `tk`; a thumb resting early on the next note sounds it now, from that note's own early window
   * on (as a fresh strike could take it), judged at this moment: the connection made by the release.
   */
  liftSounds(h: Held, tk: number) {
    if (!h.sounds.length) return;
    for (const [wid, w] of this.held) {
      if (w === h || !w.wait || w.wait.prep || w.k !== h.k) continue;
      if ([...this.held.values()].some((o) => o !== w && o.k === w.k && !o.wait && o.sounds.length)) continue;
      if (this.tracks[w.k].notes[w.wait.i]?.state !== "pending" || tk < w.wait.lift) continue;
      this.strikeWaiting(wid, w, true, tk);
    }
  }
  /**
   * D318: a waiting thumb strikes its note now: on its time (`takeable`: a touch landing for it after all,
   * by its time and a little after, takes it over, slideTaken), or as the other thumb lands for what follows.
   */
  strikeWaiting(id: number, h: Held, takeable = true, at = this.now) {
    const w = h.wait;
    if (!w) return;
    const notes = this.tracks[h.k].notes;
    h.wait = undefined;
    if (notes[w.i].state !== "pending") return;
    for (const j of chordOf(notes, w.i)) if (notes[j].state === "pending") Object.assign(notes[j], { state: "hit", at, via: "touch" });
    const v = this.verdict(w.i, { c: w.c }, h.k);
    if (!v.ok) this.diagNote(`WRONG(${v.why ?? "?"})`, h.k, this.now, w.c, w.i);
    const own = this.lastBySide[h.side];
    const trail = this.trailBySide[h.side]?.length ?? 0;
    const chain = this.chain;
    // The thumb that played the note before: its next touch is for what follows, never this note.
    const prevSide = this.lastTouch?.side;
    this.play(id, h, w.i, v, false, h.d0);
    // D329: its own takeover window (D318 read the double contact's), RELATIVE scaled by the note's time between notes.
    if (v.ok && takeable) this.slid = { kind: "wait", k: h.k, i: w.i, id, holder: h, tick: at, until: notes[w.i].on + this.ticksOf(this.relAt(MECH.waitTakeMs, h.k, w.i), notes[w.i].on), own, trail, chain, prevSide };
  }

  /**
   * D334, PREPARED (MECH.prepare; THE LAB's B+): the owner's hands play like a guitarist's hammer-on and
   * pull-off. As one thumb strikes note n, the other leaves n−1 and comes down on n+1, about a note early,
   * and rests there. B took that landing for a stray. Here, when no note's window holds it, a landing
   * while the other thumb holds the voice's note before (not that thumb rolling) and from MECH.prepShare
   * of the gap early (or from the other's strike) rests PREPARED on the next note: no sound, no strike.
   * Returns that note, or -1.
   */
  prepareFor(id: number, h: Held, c: Contact, tk: number): number {
    return prepareFor(this, id, h, c, tk);
  }
  /** D334: how the prepared note now sounding was sounded ("pull-off", "press"); a landing while the other holds is a "hammer-on". */
  gesture: "pull-off" | "press" | null = null;
  /**
   * D334, PULL-OFF: the thumb holding the note before lets go at tick `tk`: a thumb prepared on the next
   * note sounds it now, judged at this moment (from the note's own early window on; let go before that, it
   * stays prepared and silent). MECH.prepLate "lift": the note waits past its late window for this.
   */
  prepLift(h: Held, tk: number): boolean {
    return prepLift(this, h, tk);
  }
  /** D364: the appoggiatura sounding now by the lift (prepLift → play): the held note's MIDI, short or long. */
  appo: { grace: number; short: boolean } | null = null;
  /**
   * D364: whether note i of track k may take the hold-over appoggiatura: where C. P. E. Bach's long
   * appoggiatura goes (Versuch I.2.2 §9; the ornament report's table): a single note on a strong beat,
   * a beat or more long, the note before (single) joined to it and a diatonic step away.
   */
  holdOverAt(k: number, i: number): boolean {
    const notes = this.tracks[k].notes;
    const n = notes[i];
    if (!n || n.ride || chordOf(notes, i).length > 1 || !strongBeat(this.f, n.on) || n.dur < this.beat) return false;
    const b = this.before(i, k);
    const p = notes[b];
    return !!p && chordOf(notes, b).length === 1 && p.on + p.dur === n.on && Math.abs(p.step - n.step) === 1 && p.midi !== n.midi;
  }
  /** D364: whether thumb h, lifting at tick tk, is holding the note before an armed hold-over (its lift the appoggiatura's resolution). */
  holdingOver(h: Held, tk: number): boolean {
    if (h.note < 0 || h.wait) return false;
    for (const w of this.held.values()) {
      const ho = w.wait?.prep?.hold;
      if (!ho || ho.at < 0 || tk > ho.until || w.k !== h.k || this.tracks[w.k].notes[w.wait!.i]?.state !== "pending") continue;
      const b = this.before(w.wait!.i, w.k);
      if (b >= 0 && chordOf(this.tracks[w.k].notes, b).includes(h.note)) return true;
    }
    return false;
  }
  /** D364: whether a note ends on a fermata (the chorales' pauses, or the piece's last note). */
  onFermata(n: LaneNote): boolean {
    return n.on + n.dur >= this.f.length || (this.f.fermatas ?? []).includes(n.on + n.dur);
  }
  /**
   * D364, THE HOLD-OVER ARMED: a thumb resting PREPARED on a note while the other still holds the note
   * before, once the note's PERFECT window has passed: where the note may take it (holdOverAt), the held
   * note goes on sounding over the beat as the appoggiatura (MECH.holdOverSound "struck": struck again
   * now), and the note is not missed while the lift may still come (MECH.holdOverShare of it, more on a
   * fermata). The owner's logs: 177 prepared rests, 0 lifted late (the report): never by accident.
   */
  holdOvers() {
    return holdOvers(this);
  }
  /**
   * D334, PRESS (MECH.prepPress, off: B+ rests on the hammer-on and the pull-off): the resting thumb
   * pressed, read as a small move down or inward (more than pressMovePx from where it settled,
   * pressSettleMs after landing). Not by the contact's size: the owner's SENSOR log (iOS 18.7, 146 taps)
   * shows it in steps of about 24 px, no softer or harder by it (AUC 0.56), and almost never changing
   * while a thumb rests still (8 size-only moves of 818). In the note's window it sounds now, the other
   * thumb still down (over-legato: both sound); before it, the press is spent (press once more).
   */
  prepPress(id: number, h: Held, c: Contact, ts: number) {
    return prepPress(this, id, h, c, ts);
  }

  trillNext = false;
  strikeWith(id: number, h: Held, ts: number, at: { c?: Contact; key?: KeyPress }, d: number) {
    return strikeWith(this, id, h, ts, at, d);
  }

  move(id: number, c: Contact, ts: number) {
    return move(this, id, c, ts);
  }

  /**
   * D278: a thumb shaken on an ornamented note. D353: read by the contour reader (free-ornament.ts
   * ShakeReader, its thresholds by the tempo): the sign decides what sounds, the thumb only has to make a
   * quick contour along the bar, either way first (D289). Its notes begin once a quick leg has turned back
   * (D319: a trill at the gesture's first leg), realised from then to the note's end (ornament-play.ts
   * freeOrnamentParts: a trill from the note above, going on while the legs keep coming, settling or
   * closing with the Nachschlag by MECH.trillEnding); done with `need` legs before the note's end: TRILL ✓
   * (MORDENT, TURN), counted but unscored (D338). Not done: the plain note, nothing lost. The thumb's moves
   * stay the ornament's to the note's written end (no slide meanwhile). BLUETOOTH MODE: the note sounds
   * from the schedule (arm), the whole default trill whatever the shaking.
   */
  ornamentShake(h: Held, c: Contact, t: number) {
    const o = h.orn!;
    if (t > o.by) return void (o.done = true);
    o.read.feed(c.x, c.y, this.evMs());
    this.ornamentLegs(h, t);
  }
  /** D278/D353: the written ornament's legs read so far: its notes begun, a trill kept going, done at `need`. */
  ornamentLegs(h: Held, t: number, lift = false) {
    return ornamentLegs(this, h, t, lift);
  }
  /** D353: the time of the event being handled (ms on the audio clock: a replay's own). */
  evMs(): number {
    return (this.evTs !== null ? this.chip.heard() - (this.wall() - this.evTs) / 1000 : this.chip.heard()) * 1000;
  }
  /** D353: the contour reader's thresholds at the tempo played (the beat of the metre, MECH's ORNAMENTS). */
  shakeTh(): ShakeThresholds {
    return shakeThresholds(this.beat / (this.tps * this.rate(this.now)), this.ladderRow);
  }
  /**
   * D314, FREE ORNAMENTS: on LADDER a held note struck right, alone, still due and without a written
   * ornament takes the player's own when the thumb mirrors one (D353's contour reader: two quick legs down
   * first a mordent; up first a Pralltriller, a Schneller or Bach's short Trillo, named by the music;
   * three legs or more a trill, from the note above, or a turn where the note has no room for it; a late
   * two-leg shake on a long note, the turn after the note). Its notes sound from now to the note's
   * written end, realised at the tempo (ornament-play.ts freeOrnamentParts); the note's judging is
   * untouched, nothing is earned: a small sign rises from the note. Not read on a run's notes (but its
   * last), on a note riders follow, on a chord, a sweep or a traced line, or on a note too short for a
   * gesture and its ornament. Not in BLUETOOTH MODE (the note sounds from the schedule) nor on a
   * computer's keys. True while a shake owns the thumb (no slide meanwhile).
   */
  freeShake(h: Held, c: Contact, t: number): boolean {
    if (h.reland || !this.freeReadable(h)) return false; // D1961: a re-landed touch reads no ornament
    const i = h.note;
    const n = this.tracks[h.k].notes[i];
    if (!h.free || h.free.note !== i) h.free = { r: this.freeReader(h.ax, h.ay, h.strikeMs ?? this.evMs()), note: i, legs: 0 };
    if (t >= n.on + n.dur) return !!h.free.r.kind;
    this.freeGesture(h, h.free.r.feed(c.x, c.y, this.evMs()), t);
    return !!h.free.r.kind;
  }
  /** D1396: a free ornament's reader (it reads the form as the thumb turns back: the ornament sounds a leg earlier). */
  freeReader(x: number, y: number, t: number): ShakeReader {
    const r = new ShakeReader({ x, y, t }, this.shakeTh());
    r.earlyRead = true;
    return r;
  }
  /**
   * D1396: after an ornament, the thumb at rest for REARM_MS (a trill: once it has settled) is read afresh from where it is,
   * so the same held note takes another (ornament, rest, ornament). A slide is free again (no reading under way).
   */
  freeRearm(h: Held, ms: number) {
    const fr = h.free;
    if (!fr || !fr.r.kind) return;
    const r = fr.r;
    const rest = ms - Math.max(r.last.t, r.lastLeg);
    if (r.fast || rest < (r.kind === "trill" ? REARM_TRILL_MS : REARM_MS)) return;
    if (r.kind === "trill" && h.trill && !h.trill.settled) return;
    h.free = { r: this.freeReader(r.last.x, r.last.y, ms), note: fr.note, legs: 0 };
  }
  /** D314/D353: a held note a free ornament may be read on (see freeShake). */
  freeReadable(h: Held): boolean {
    return freeReadable(this, h);
  }
  /** D353: what the free reader read: a two-leg form named (or the turn after the note), a trill; a further leg keeps a trill going. */
  private freeGesture(h: Held, g: Gesture | null, t: number) {
    return freeGesture(this, h, g, t);
  }
  freeOrnament(h: Held, asked: FreeKind, t: number, after = false) {
    return freeOrnament(this, h, asked, t, after);
  }
  /** D353: an ornament's notes from `t` (the last held), its main note's sound giving way; drawn as they sound (the overlay). */
  soundParts(h: Held, parts: [number, number, number][], t: number, v: ReturnType<typeof voicing>, play: Play, rec: Performed, detachLast = false) {
    return soundParts(this, h, parts, t, v, play, rec, detachLast);
  }
  /** D353: the performed ornament of the player's note (the overlay, the score sheet's count), anew. */
  perform(h: Held, kind: FreeKind, free: boolean): Performed {
    const n = this.tracks[h.k].notes[h.note];
    const rec: Performed = { kind, free, band: false, voice: this.voiceOf(h.k, h.note), step: n.step, midi: n.midi, on: n.on, end: n.on + n.dur, parts: [] };
    this.performed.set(`${h.k}:${h.note}`, rec);
    return rec;
  }
  /**
   * D319, THE PLAYER'S TRILL: started by the first leg (written, D278) or the third (free, D314), its
   * notes the realisation's from then to the note's end (from the note above, at the trill's speed:
   * MECH.trillPerSecond on the beat's grid), sounded a moment ahead as they come (trillStep), so that
   * it can stop: with MECH.trillFollowsShake, when no leg has come for MECH.trillStopMs the trill
   * settles on the main note, held (D353: with the Nachschlag where MECH.trillEnding's rule gives it one);
   * shaken through the whole note, it lasts the whole note.
   */
  startTrill(h: Held, parts: [number, number, number][], t: number, main: number, v: ReturnType<typeof voicing>, play: Play, rec?: Performed, nachschlag = false) {
    const now = this.chip.ctx.currentTime;
    // D385: on the piano a pianist's trill (piano-trill.ts); begun after the landing struck its upper note
    // (upperStruck), it goes on from the main note, and the upper note rings into it (no dry cut).
    const ptr = this.pianoTrillOf(parts, main, h.upperStruck || this.whole ? "main" : "upper", nachschlag);
    // D1040 draft: the shake's own voice (shake-voice.ts): a slur keeps the sounding note and moves its pitch.
    const sv = ptr ? null : shakeVoice(preset().id, v.patch);
    const carrier = sv?.kind === "slur" ? h.sounds.find((x) => x.glide) : undefined;
    for (const sd of h.sounds) if (sd !== carrier) sd.stop(now + (ptr ? PIANO_TRILL.overlap : 0.02));
    h.sounds = carrier ? [carrier] : [];
    h.upperStruck = false;
    h.trill = { parts: ptr?.parts ?? parts, next: 0, last: t, main, v, play: ornamentPlay(v, play), settled: false, live: carrier ? [{ sd: carrier, end: Infinity }] : [], nachschlag, rec, ...(ptr ? { piano: ptr } : {}), ...(carrier && sv?.kind === "slur" ? { carrier, tau: sv.tau } : {}), ...(sv?.kind === "hammer" ? { hammer: { level: sv.level, lp: sv.lp } } : {}) };
    this.trillStep(h, t);
  }
  /** D385: a trill's realisation as a pianist plays it, on the piano only (undefined elsewhere, or no room). */
  pianoTrillOf(parts: [number, number, number][], main: number, start: "upper" | "main", nachschlag?: boolean): PianoTrill | undefined {
    if (styleOf(preset().id) !== "piano" || parts.length < 4) return undefined;
    const tpsHere = this.tps * this.rate(parts[0][0]);
    return pianoTrill(parts, main, tpsHere, { start, nachschlag: nachschlag ?? parts.some((x) => x[2] < main), character: trillCharacter(this.beat / tpsHere) });
  }
  /** D385: a trill note's Play on the piano: its dB, the dampers half-seated, the other recording for its pitch. */
  trillPlay(r: NonNullable<Held["trill"]>, i: number, play: Play): Play {
    const p = r.piano;
    if (!p || i >= p.db.length) return play;
    return { ...play, level: (play.level ?? 1) * 10 ** (p.db[i] / 20), dampMul: PIANO_TRILL.dampMul, altSample: p.partner[i] };
  }
  /** D1040 draft: a hammered trill note's Play (shake-voice.ts "hammer"): softer and darker than the pluck. */
  hammerPlay(r: NonNullable<Held["trill"]>): Partial<Play> {
    return r.hammer ? { level: (r.play.level ?? 1) * r.hammer.level, lp: Math.min(r.play.lp ?? Infinity, r.hammer.lp) } : {};
  }
  /** D319: a leg of the shake: the trill goes on. */
  trillOn(h: Held, t: number) {
    if (h.trill && !h.trill.settled) h.trill.last = Math.max(h.trill.last, t);
  }
  /** D319: each frame, the trills under way: their next notes sounded, or settled once the shaking stopped. */
  trills() {
    for (const h of this.held.values()) if (h.trill && !h.trill.settled) this.trillStep(h, this.now);
  }
  private trillStep(h: Held, now: number) {
    return trillStep(this, h, now);
  }
  /**
   * D353: each frame, the shakes read on the game's clock (touches stop coming when a thumb is still: a
   * leg that stopped ends at rest), and the slides waiting to be confirmed.
   */
  shakeFrames() {
    const ms = this.chip.heard() * 1000;
    const keys = keysNow();
    for (const [id, h] of this.held) {
      // D1453: the thumb's keys (the developer view's harpsichord) read instead.
      if (keys && h.keys && h.keys.note === h.note) keysFrame(this, h, ms);
      else if (keys && keysWritten(h)) void 0;
      else if (h.orn && h.open && (!h.orn.done || (h.trill && this.now <= h.orn.by))) {
        if (this.now <= h.orn.by) (h.orn.read.tick(ms), this.ornamentLegs(h, this.now));
      } else if (!keys && h.free && h.free.note === h.note && this.freeReadable(h)) {
        const n = this.tracks[h.k].notes[h.note];
        if (this.now < n.on + n.dur) this.freeGesture(h, h.free.r.tick(ms), this.now);
        this.freeRearm(h, ms);
      }
      if (h.wait?.prep?.read) h.wait.prep.read.tick(ms);
      if (h.slidePend) this.trySlide(id, h, ms);
    }
    if (MECH.glenn) (this.glennFrames(ms), this.couleFrames(), this.harpFrames());
  }
  /** D353: slides wait for confirmation where a shake is read (LADDER on a phone, the gestures on, not BLUETOOTH MODE). */
  slideGuarded(): boolean {
    return MECH.slideConfirmMs > 0 && MECH.ornGestures && this.proto.platform === "mobile";
  }
  /**
   * D353, THE SLIDE GUARD: a slide that reached its note fires only once the thumb has not turned back
   * for MECH.slideConfirmMs and no leg is under way faster than reach / Lm (a large shake's first leg can
   * reach the next note's height: it is not a slide). Judged at the moment and place it reached the note.
   */
  trySlide(id: number, h: Held, ms: number) {
    const p = h.slidePend;
    if (!p) return;
    if (h.passive || h.handed || !this.held.has(id)) return void (h.slidePend = undefined);
    if (h.free?.r.kind) return void (h.slidePend = undefined);
    if (ms - p.ms < (MECH.glenn ? GLENN.slideConfirmMs : MECH.slideConfirmMs)) return;
    const th = this.shakeTh();
    // D486 (MECH.glenn): settled by its net movement (the sensor's jitter read as speed held a resting thumb's slide back forever).
    if (MECH.glenn ? !this.settled(h, ms) : h.mv && ms - h.mv.ms < 50 && h.mv.v > th.reach / th.Lm) return;
    if (MECH.glenn && this.rows && this.proto.id === "ladder") {
      const gl = this.glennLead(h, ms);
      h.slidePend = undefined;
      if (gl) this.glennFire(id, h, p.c, Math.max(p.t, this.tickAt(ms / 1000)), p.dir, gl);
      return;
    }
    h.slidePend = undefined;
    // D376 (MECH.glenn): judged where it sounds (the confirmation's moment), not where it reached the note.
    if (this.slideTo(id, h, p.c, MECH.glenn ? Math.max(p.t, this.tickAt(ms / 1000)) : p.t)) h.slideDir = p.dir;
  }
  /** D376 (MECH.glenn): over-legato's ringing notes (glenn.ts RingList). */
  readonly rings = new RingList();
  /** D486: why the last slide failed, shown at the thumb (paint-proto.ts slideCue): its words, when, which bar, at what height. */
  slideCue: { text: string; why: SlideMiss; at: number; side: Side; y: number } | null = null;
  /** D486: the failed slides by why (the tests, the lab). */
  readonly slideMisses: Partial<Record<SlideMiss, number>> = {};
  /** D486: thumbs lifted on the way to a slide's note (or waiting on it): told at the note's miss, unless another thumb plays it. */
  slLifted: { h: Held; k: number; on: number; why: SlideMiss }[] = [];
  /** D486: a failed slide told at the thumb (once a note). */
  slideMiss(h: Held, why: SlideMiss, on: number) {
    if (h.slCued === on) return;
    h.slCued = on;
    this.slideMisses[why] = (this.slideMisses[why] ?? 0) + 1;
    this.slideCue = { text: SLIDE_CUE[why], why, at: performance.now(), side: h.side, y: h.lastY ?? h.ay };
    this.tap?.({ kind: "slideMiss", tick: this.now, track: h.k, side: h.side, why, on });
  }
  /** D486: note i of track k went by unplayed: a slide that set off toward it and fell short is told so; one hardly begun may yet arrive late. */
  slideMissed(k: number, i: number) {
    return slideMissed(this, k, i);
  }
  /** D376: each voice's slide-slur (glenn.ts SlideSlur). */
  private readonly slideSlurs = new Map<number, SlideSlur>();
  slideSlurOf(k: number): SlideSlur {
    let s = this.slideSlurs.get(k);
    if (!s) this.slideSlurs.set(k, (s = new SlideSlur((tk) => nextStrongBeat(this.f, tk))));
    return s;
  }
  /** D376 (MECH.glenn): the next note a slide would take, its drawn height and the note slid from's, and whether the move began in the slide phase. */
  glennLead(h: Held, ms: number): { n: LaneNote; target: number; curY: number; want: 1 | -1; phase: boolean } | null {
    const notes = this.tracks[h.k].notes;
    const n = notes.find((x) => x.state === "pending" && !x.ride);
    const cur = h.note >= 0 ? notes[h.note] : undefined;
    if (!n || !cur || !this.rows || h.passive || h.handed) return null;
    const target = this.drawnY(n);
    const want = slideWay(h.ay, target);
    const startTick = this.tickAt((h.gStillMs ?? ms) / 1000);
    const phase = slidePhase(this.msOf(cur.on, startTick), 0, this.msOf(cur.on, n.on));
    return { n, target, curY: this.drawnY(cur), want, phase };
  }
  /** D486: where the thumb at `y` stands for its slide (slide-rule.ts slideReach), in its own frame. */
  reachOf(h: Held, y: number, gl: { target: number; curY: number }) {
    return slideReach({ y, curY: gl.curY, nextY: gl.target, off: h.slOff ?? h.ay - gl.curY, row: this.ladderRow });
  }
  /**
   * D486 (on D376's Glenn's slide, §4.4): one way; arrived once the thumb, in its own frame (its offset from
   * the note it landed on kept), has come at least halfway to the next note (SLIDE.share of the drawn
   * interval, at least SLIDE.minPx): an overshoot is no fault, a stop short past halfway arrives; begun in
   * the slide phase it sounds as it arrives, else it is confirmed once settled (40 ms, net movement under
   * the shake's reach) and judged then; arrived early, it waits for its note through pauses and jitter,
   * dropped only if the thumb comes back (SLIDE.backShare). A failed slide is told at the thumb (slideMiss).
   */
  glennSlide(id: number, h: Held, c: Contact, t: number, ms: number, gl: ReturnType<ProtoGame["glennLead"]>) {
    return glennSlide(this, id, h, c, t, ms, gl);
  }
  glennArrive(id: number, h: Held, c: Contact, t: number, ms: number, dir: 1 | -1, gl: NonNullable<ReturnType<ProtoGame["glennLead"]>>) {
    if (t < this.glennOpen(h.k, gl.n)) return void (h.gWait = { c, dir, on: gl.n.on });
    // D378: begun in its phase it sounds at once, unless a shake's leg was counted on the note before the slide set off: then confirmed (D353's guard).
    const shaking = h.free?.note === h.note && (h.gStillLegs ?? 0) > 0;
    if ((!gl.phase || shaking) && this.slideGuarded()) {
      h.slidePend = { c, t, ms, ext: c.y, dir };
      return this.trySlide(id, h, ms);
    }
    this.glennFire(id, h, c, t, dir, gl);
  }
  /** D486: the slide sounds, unless the thumb is too far past its note (told so; it sounds once the thumb comes back). */
  glennFire(id: number, h: Held, c: Contact, t: number, dir: 1 | -1, gl: NonNullable<ReturnType<ProtoGame["glennLead"]>>): boolean {
    if (this.reachOf(h, c.y, gl).tooFar) {
      this.slideMiss(h, "far", gl.n.on);
      return false;
    }
    if (!this.slideTo(id, h, c, t)) {
      // Arrived after its window closed (D290: halfway to the next note on LADDER): TOO LATE.
      if (t > gl.n.on) this.slideMiss(h, "late", gl.n.on);
      return false;
    }
    h.slideDir = dir;
    return true;
  }
  /** D486: the thumb has moved less than the shake's reach over the last SLIDE.settleMs (the sensor's jitter is not movement). */
  settled(h: Held, ms: number): boolean {
    const ys = h.ys ?? [];
    const y = ys.at(-1)?.y ?? h.lastY;
    if (y === undefined) return true;
    const reach = this.shakeTh().reach;
    return ys.every((p) => ms - p.ms > SLIDE.settleMs || Math.abs(p.y - y) < reach);
  }
  /**
   * D424, THE SLIDE'S PORTAMENTO (strings, voices, synths; under MECH.glenn): while a thumb travels toward
   * the next note, the note it holds follows it (fretless: the thumb's height between the departure row
   * and the arrival row as pitch, glenn.ts slidePitch, smoothed SLIDE_TRACK_TAU), landing on the note as
   * the slide arrives (play). Only the sound: the slide's judging (D376/D378) is unchanged. `y` null (a
   * shake took the thumb, no slide to make): back to the note held. Keyboards, the lute: never (touchFamily null).
   */
  /** D1072: the track's voice a bowed string (the consort's recorded violin, viola, cello: STRING CONSORT, BAROQUE BAND, ORCHESTRA & ORGAN). */
  bowedString(k: number): boolean {
    const pt = voicing(this.tracks[k].voice, this.f.voices.length, true).patch;
    return !!pt?.bow && BOWED_SAMPLES.has(pt.sample ?? "");
  }
  slideTrack(h: Held, y: number | null | undefined) {
    return slideTrack(this, h, y);
  }
  /**
   * D426, THE COULÉ (harpsichord, organ; under MECH.glenn): a slide toward a note a third or more away fills
   * in the scale steps between (glenn.ts couleFill: the key at the arrival, the accidentals in force in its
   * bar), quickly, just before the arrival, so that the arrival note stays on time (couleTiming: the
   * thumb's travel shared out, each no longer than Quantz's ornament unit, none before the departure note's
   * half; no time, no fill). Planned once the slide is seen going (as D424's portamento: in the slide
   * phase, or after D376's confirmation; not while a shake turns on the note), sounded each frame as each
   * is due (couleFrames). Only the sound: free, never judged; the arrival is struck and judged as before
   * (D376). A step: nothing here (the plain join). `y` null: a shake took the thumb, no fill.
   */
  couleTrack(h: Held, y: number | null | undefined) {
    return couleTrack(this, h, y);
  }
  /** D426: each frame, a coulé's notes as they come due: each takes over from the one before (which rings into it, the slur's ring). */
  private couleFrames() {
    const nowS = this.timeAt(this.now);
    for (const h of this.held.values()) {
      const c = h.coule;
      if (!c) continue;
      if (this.tracks[h.k].notes[c.i]?.state !== "pending" || h.passive || h.handed) {
        h.coule = undefined;
        continue;
      }
      while (!c.dead && c.next < c.at.length && nowS >= c.at[c.next]) {
        const t = this.chip.ctx.currentTime;
        for (const sd of h.sounds) sd.stop(t + slurRingS(preset().id));
        h.sounds = [this.touchNote(c.notes[c.next], t, HOLD_MAX, c.v, c.play)];
        c.next++;
      }
    }
  }
  /**
   * D1124, THE HARP'S GLISSANDO (MECH.harpGliss; FLUTE & HARP's harp): while the thumb slides toward a note a fourth or more away,
   * the strings between (harp-gliss.ts harpGliss: one per letter, as the pedals stand at the arrival) sound as the thumb passes
   * each on its way to where the slide arrives (slideReach: the strings evenly over the first HARP_GLISS.by of it), but none
   * before its time (harpSound: the sweep spread over the time left before the note is due), spread over the time between frames, each HARP_GLISS.db under the note slid from's level, left to its own decay (never stopped by the strikes after it). Seen going as
   * the coulé is (in the slide phase, or after D376's confirmation; not while a shake turns on the note). Only the sound: never
   * judged; the arrival is plucked and judged as before (slideTo). `y` null: a shake took the thumb, no more strings.
   */
  harpTrack(h: Held, y: number | null | undefined) {
    return harpTrack(this, h, y);
  }
  /** D1124: each frame, a glissando under way kept on as its time comes (harpSound). */
  private harpFrames() {
    for (const h of this.held.values()) {
      const hg = h.harp;
      if (!hg) continue;
      if (this.tracks[h.k].notes[hg.i]?.state !== "pending" || h.passive || h.handed || h.note !== hg.from) {
        h.harp = undefined;
        continue;
      }
      this.harpSound(h);
    }
  }
  /**
   * D1124: the glissando's strings the thumb has passed, but none before its time (harp-gliss.ts harpDue: the sweep spread from
   * its start to just before the note is due, so a slow drag sweeps slowly and the sweep ends as the note comes), sounded now,
   * spread over the time since the last (harpSpread), each HARP_GLISS.db under the note slid from.
   */
  harpSound(h: Held) {
    const hg = h.harp;
    if (!hg || !h.tone) return;
    const passed = Math.min(hg.reach, harpDue(hg.notes.length, hg.t0, hg.end, this.timeAt(this.now)));
    const now = this.chip.ctx.currentTime;
    if (passed > hg.done) {
      const offs = harpSpread(passed - hg.done, now - hg.last);
      const play: Play = { ...h.tone.play, legato: false, accent: 0, level: (h.tone.play.level ?? 1) * 10 ** (HARP_GLISS.db / 20) };
      for (let k = 0; k < offs.length; k++) this.touchNote(hg.notes[hg.done + k], now + offs[k], HARP_GLISS.stringS, h.tone.v, play);
      hg.done = passed;
    }
    hg.last = now;
  }
  /**
   * D426: a letter's alteration (semitones; 0 C … 6 B) at tick `on`: the latest note on it in its bar, in any voice, else the key
   * signature. D1124 (`local`): else the signature of the key at that moment (fugue.ts keyAt: a harp's pedals set for it).
   */
  alterAt(on: number, letter: number, local = false): number {
    const barOn = [...this.f.bars].reverse().find((b) => b.on <= on)?.on ?? 0;
    let best: [number, number] | null = null;
    for (const v of this.f.voices) for (const n of v) if (n[0] >= barOn && n[0] <= on && ((n[3] % 7) + 7) % 7 === letter && (!best || n[0] >= best[0])) best = [n[0], n[2]];
    const nat = [0, 2, 4, 5, 7, 9, 11][letter];
    if (best) return ((((best[1] % 12) + 12) % 12) - nat + 18) % 12 - 6;
    return keySignature(local ? keyAt(this.f, on) : signatureKeyAt(this.f, on))["CDEFGAB"[letter]] ?? 0;
  }
  /** D376: a slide arrived early sounds from here: half the note's PERFECT window before it. */
  glennOpen(k: number, n: LaneNote): number {
    const i = this.tracks[k].notes.indexOf(n);
    return this.tickAt(this.timeAt(n.on) - this.relAt(MECH.perfectMs, k, i) / 2000);
  }
  /** D376: each frame, a slide waiting for its note sounds when it opens. */
  private glennFrames(ms: number) {
    return glennFrames(this, ms);
  }
  /** D314: the free ornaments played this run (counted for the tests; they score nothing). D353: turns too; shorts the up-down forms. */
  readonly freeOrns = { mordents: 0, shorts: 0, trills: 0, turns: 0 };
  /** D1459: the ticks where a leaned note ends (its next note may come late, still PERFECT). */
  readonly keysLeanEnds = new Set<number>();
  /** D1458, D1459: the sideways gestures counted (flicks that cut a note, leans, late notes the lean made PERFECT). */
  readonly keysSides = { cuts: 0, leans: 0, relieved: 0 };
  /** D353 (D327): the ornaments the player performed ("track:note"), written or free, their notes as sounded: the box's overlay and the score sheet's count. */
  readonly performed = new Map<string, Performed>();
  /** D353: the band's ornaments as they are sounded (the overlay, fainter), the recent ones. */
  bandPerformed: Performed[] = [];
  /** D353: the ornaments the box draws now (the overlay): the band's and the player's, until faded (a second after their note). */
  overlay(): Performed[] {
    const gone = this.now - this.secT(1.2, this.now);
    const out: Performed[] = this.bandPerformed.filter((p) => p.end > gone && p.parts[0][0] <= this.now);
    for (const p of this.performed.values()) if (p.end > gone && p.parts.length && p.parts[0][0] <= this.now) out.push(p);
    return out;
  }
  /** D278: the ornaments a phone's player was given to play, and those played. */
  readonly shakes = { hit: 0, of: 0 };
  /** D314: the tick the run starts at (the bars' soft/strong hints fade out after it). */
  readonly startTick: number;
  /** D314: the ornament hint is shown (asked for, and no ornament shaken yet this run). */
  get ornHintOn(): boolean {
    return !!this.o.ornHint && this.shakes.hit === 0 && this.proto.platform === "mobile";
  }
  /** D314: an ornament of the player's to shake coming within `beats` beats (or one being shaken now). */
  ornamentNear(beats = 3): boolean {
    if ([...this.held.values()].some((h) => h.orn && !h.orn.done)) return true;
    const notes = this.tracks[0]?.notes ?? [];
    const until = this.now + beats * this.beat;
    for (let i = Math.max(0, this.next(0)); i < notes.length && notes[i].on <= until; i++) if (notes[i].state === "pending" && this.shakeAt(0, i)) return true;
    return false;
  }
  /** D314: the ornament to shake on track k's note i, if any (its kind, first way, moves). */
  shakeAt(k: number, i: number): Shake | null {
    const n = this.tracks[k]?.notes[i];
    const o = n ? this.ornaments.get(`${this.voiceOf(k, i)}:${n.on}`) : undefined;
    return o ? shakeOf(o) : null;
  }
  /** D278: the word for the ornament on track k's note i ("TR", "~|"…), or "". */
  ornamentAt(k: number, i: number): string {
    const n = this.tracks[k]?.notes[i];
    const o = n ? this.ornaments.get(`${this.voiceOf(k, i)}:${n.on}`) : undefined;
    return o && shakeOf(o) ? ornamentMark(o) : "";
  }

  /** D488: the slide-ins played (the tests). */
  slideIns = 0;
  /**
   * D488, THE SLIDE-IN (the owner: "slide TO A NOTE while not starting from a previous note … from downwards or
   * from upwards to the note that starts the melody"): a touch in a rest of the player's voice (or before its
   * first note), within SLIDE_IN.leadBeats beats (at least SLIDE_IN.leadMs) of the coming note, before that
   * note's window opens and at least SLIDE_IN.minRows judging rows from its drawn block, would be a STRAY: it
   * is a slide-in instead, silent and costing nothing. It sounds the note as a slide does (slideInMove).
   */
  slideInStart(h: Held, c: Contact, tk: number, inWin = false): boolean {
    return slideInStart(this, h, c, tk, inWin);
  }
  /** D488: a landing inside the note's window that did not slide in: the note struck from the landing (its time and place), as without D488. */
  slideInPlain(id: number, h: Held) {
    const si = h.slideIn!;
    const notes = this.tracks[h.k].notes;
    h.slideIn = undefined;
    const i = strike(notes, si.tLand, this.leanOpt(h.k), (j) => j === si.i);
    if (i < 0) return;
    notes[i].via ??= "touch";
    this.play(id, h, i, this.verdict(i, { c: si.c0 }, h.k), false, this.dynamicAt(si.c0));
    // On its way toward the note when struck: its frame the note's block, so the rest of the way is no slide on.
    if (si.best >= SLIDE.tryShare * si.need) h.slOff = 0;
  }
  /** D488: a slide-in's thumb moves: arrived halfway (or on the block) as a slide does, it sounds its note at its time; early, it waits. */
  slideInMove(id: number, h: Held, c: Contact, t: number) {
    const si = h.slideIn!;
    const notes = this.tracks[h.k].notes;
    const n = notes[si.i];
    if (!n || n.state !== "pending") return void (h.slideIn = undefined);
    const r = slideReach({ y: c.y, curY: si.y0, nextY: this.drawnY(n), off: 0, row: this.ladderRow });
    si.best = Math.max(si.best, r.travel);
    si.c = c;
    if (si.wait) {
      if (!r.back) return void (r.tooFar && this.slideMiss(h, "far", n.on));
      si.wait = false;
    }
    if (!r.arrived) return;
    if (r.tooFar) return this.slideMiss(h, "far", n.on);
    if (t < this.glennOpen(h.k, n)) return void (si.wait = true);
    this.slideInFire(id, h, c, t);
  }
  /** D488: the slide-in sounds its note (judged as a strike at this moment), its gesture entering from where the thumb is, about halfway. */
  slideInFire(id: number, h: Held, c: Contact, t: number) {
    return slideInFire(this, id, h, c, t);
  }
  /** A held thumb reaches another place: the next note there, if it is there and due. */
  slideTo(id: number, h: Held, c: Contact, t: number): boolean {
    return slideTo(this, id, h, c, t);
  }
  /**
   * D321, MECH.dragMeaning "connect": a slide sounds the instrument's own connection (drag.ts). A sound
   * that bends glides from the note held to the new one, as long as the drag took (capped by a share of
   * the note: glideMs), the pitch carried on each frame (glideStep); a keyboard plays the coulé or the
   * Schleifer (dragFill) and then the note, joined; a step on a keyboard is a plain joined note. False:
   * nothing to connect with (a chord, a sound that cannot glide: the slide sounds as before).
   */
  dragConnect(h: Held, i: number, to: number, expr: Play, v: ReturnType<typeof voicing>): boolean {
    return dragConnect(this, h, i, to, expr, v);
  }
  /** D486: the gestures the slides sounded (the tests; the last 64). */
  readonly slideGestures: { i: number; name: string; from: number; to: number }[] = [];
  /**
   * D486: a slide's own sound, by instrument (slide-sound.ts slideGesture): a glide timed by the interval on
   * a sound that bends, or quick notes into the written note (the harpsichord's Pralltriller and Schleifer,
   * the piano's acciaccatura and turn, the organ's coulé and mordent, the flute's appoggiatura, the chip's
   * arpeggio), the written note then held, all of it from the moment the slide arrived. False: a plain
   * legato (the keyboard's struck note, the glide as before), or a note with its own written ornament.
   */
  slideColour(h: Held, i: number, to: number, expr: Play, v: ReturnType<typeof voicing>, fresh = false): boolean {
    return slideColour(this, h, i, to, expr, v, fresh);
  }
  /** D321: each frame, the glides under way carried on (the pitch between the two notes, on a log scale). */
  glideStep() {
    const t = this.chip.ctx.currentTime;
    for (const h of this.held.values()) {
      const g = h.glider;
      if (!g) continue;
      const el = (t - g.t0) * 1000;
      if (!h.sounds.includes(g.sd)) h.glider = undefined;
      else if (el >= g.ms) (g.sd.glide?.(g.to), (h.glider = undefined));
      else g.sd.glide?.(between(g.from, g.to, glideAt(0, 1, el, g.ms)));
    }
  }
  /** D318: the last slide (its voice, note, touch, tick), and the thumb's memory and the chain before it. */
  slid: { kind: "slide" | "wait"; until?: number; prevSide?: Side; k: number; i: number; id: number; holder: Held; tick: number; own?: { y: number; step: number; tick: number; moved?: boolean }; trail: number; chain: number } | null = null;

  /**
   * D318: a slide the slur's own drift made. A thumb giving way rolls and drifts toward the next note as
   * the other comes down (0 to 30 px in simulation), and reaching that note's drawn height a moment before
   * the other thumb lands it slid onto it: the note taken early as a slide (no legato, the chain broken),
   * the landing then ignored as a second contact. A thumb landing on the note just slid onto, within
   * SLIDE_TAKE_MS and right by its own moves, while the sliding thumb still holds it, takes the note over:
   * its strike, joined (the sound the slide made goes on: no new attack), scored as the legato it was; the
   * drifting thumb only holds (handed), its memory back where it struck.
   */
  slideTaken(id: number, h: Held, c: Contact, tk: number): boolean {
    return slideTaken(this, id, h, c, tk);
  }

  /**
   * A touch or key let go. D249: `cancelled` when the system took the touch back (pointercancel: an
   * edge gesture, a sixth finger): its sound stops, but it is no release, so its end is not judged.
   */
  /**
   * D342, THE MANUAL's lens (never judged from here): every lift of a thumb that played a note: which note,
   * which thumb, when (ticks). The lessons' hold fill, touch meter and gap before a repeat read it.
   */
  readonly lifts: { k: number; i: number; side: Side; tick: number; tone?: Held["tone"]; cell?: number }[] = [];
  /** D342: THE MANUAL's lens watching this run (manual/lens.ts LensTally), its figures added to the results. */
  lens: { stats(r: Pick<RunResults, "right" | "of" | "stray" | "art" | "thumbs">): LensStats } | null = null;
  /** D342: the notes held now (a thumb down on a note it played), for THE MANUAL's hold fill. */
  heldNotes(): { k: number; i: number; side: Side }[] {
    return [...this.held.values()].filter((h) => h.note >= 0 && !h.passive && !h.wait).map((h) => ({ k: h.k, i: h.note, side: h.side }));
  }
  up(id: number, ts: number, cancelled = false) {
    return up(this, id, ts, cancelled);
  }

  /** Sounds note i (or what was asked for instead) and grades it. A slide glides on; the piano strikes again. */
  play(id: number, h: Held, i: number, v: Verdict, slide: boolean, d: number) {
    return play(this, id, h, i, v, slide, d);
  }

  /**
   * A slip. D249 (small mistakes don't cost the whole run): the streak and the combo lose a quarter (at
   * least SLIP_LOSS_MIN), and the multiplier falls a step only on a slip within SLIP_NEAR notes (right
   * ones) of the slip before. CON FUOCO lasts while the streak holds FUOCO_NOTES. The feats that mean
   * "no mistakes" count the slips themselves (`slips`, the wrong and missed notes), never the streak.
   */
  slip(worth = 0, span?: number) {
    this.slips++;
    this.chain = 0;
    // D445: the crowd hears it (a wrong note less badly than one let go by). D860: a tap on no note for STRAY_SPAN_S.
    this.hearCrowd(worth, span, true);
    const fuoco = this.streak >= FUOCO_NOTES;
    this.streak = slipLoss(this.streak);
    this.combo = slipLoss(this.combo);
    if (fuoco && this.streak < FUOCO_NOTES) this.banner = null;
    // D445: the streak bonus a step down (never to nothing at once), its next step counted afresh.
    this.streakLevel = Math.max(0, this.streakLevel - 1);
    this.stepRun = 0;
    this.mult = streakFactor(this.streakLevel);
    this.sinceSlip = 0;
  }
  /** D249: the right notes since the last slip (none yet: Infinity). */
  sinceSlip = Infinity;

  /** The entries of the subject in the voices played: captured once every note of one is played right; lost at a slip. */
  judgeEntries() {
    return judgeEntries(this);
  }

  /**
   * D217, SUBJECT: each stretto announced a beat before it begins (STRETTO!, the painter's two-row
   * cue), and cleared when every struck note of both lines within it is right: a bonus twice an
   * entry's (STRETTO ×2); its entries are captured as usual.
   */
  readonly strettoState: ("coming" | "open" | "cleared" | "lost")[] = [];
  judgeStrettos() {
    const ss = this.line?.strettos ?? [];
    ss.forEach((s, j) => {
      const st = this.strettoState[j] ?? "coming";
      if (st === "coming" && this.now >= s.on - this.beat && this.now < s.end) {
        this.strettoState[j] = "open";
        this.banner = { text: "STRETTO!", at: performance.now() };
      }
      if (this.strettoState[j] !== "open") return;
      const notes = this.tracks.flatMap((t) => t.notes.filter((n) => !n.ride && n.on >= s.on && n.on < s.end));
      if (notes.some((n) => n.state === "miss")) this.strettoState[j] = "lost";
      else if (notes.length && notes.every((n) => n.state === "hit")) {
        this.strettoState[j] = "cleared";
        this.earn("subjects", 40 * this.mult);
        this.banner = { text: "STRETTO ×2!", at: performance.now() };
      }
    });
  }

  /**
   * D194: a cadence reached while the player's run holds (no slip since the last one) is a small
   * bonus, named: the music's own punctuation, rewarded.
   */
  private cadenceAt = 0;
  judgeCadences() {
    const cads = this.f.cadences ?? [];
    while (this.cadenceAt < cads.length && cads[this.cadenceAt].on <= this.now) {
      const c = cads[this.cadenceAt++];
      // D249: the run held, four right notes at least since the last slip (the streak no longer falls to 0).
      if (c.on < this.entry || c.on > this.end || this.streak < 4 || this.sinceSlip < 4) continue;
      this.earn("cadences", 10 * this.mult);
      this.banner = { text: cadenceName(c), at: performance.now() };
    }
  }

  /**
   * D198, after Guitar Hero: the crowd (0 to 1; D445: the meter of the crowd listening to the last dozen
   * notes, scoring.ts Crowd; empty, the run fails); the hits' flames; the sustain (a long note held after it
   * is struck: D445, marked held, no points of its own: HELD pays it once at its release).
   */
  crowd = CROWD_START;
  /** D445: the crowd listening (scoring.ts Crowd); `crowd` is its meter, 0 the crowd leaving. */
  private listeners = new Crowd();
  /** D860: heard on the music's clock; `span`, the seconds a fault between the notes stands for (a note's own: the time since the last, scoring.ts Crowd). */
  hearCrowd(worth: number, span?: number, fault = false) {
    // A fault always cools the crowd, however cold it already is (never above half its level).
    this.listeners.hear(fault ? Math.min(worth, this.listeners.level / 2) : worth, this.timeAt(this.now), span);
    this.crowd = this.listeners.meter();
  }
  /** D445: the streak bonus's level (0..STREAK_STEPS) and the right notes toward its next step. */
  streakLevel = 0;
  stepRun = 0;
  failedAt: number | null = null;
  /** D239: lane: the lane struck (HIGHWAY), grade: its note's lane grade. */
  readonly flames: { i: number; at: number; k?: number; lane?: number; grade?: LaneGrade }[] = [];
  /** D239: the notes right in their planned lane, and right only by their direction. */
  readonly laneTally = { exact: 0, relative: 0 };
  private sustainAt = 0;
  sustain() {
    const dt = this.now - this.sustainAt;
    this.sustainAt = this.now;
    if (dt <= 0 || dt > this.beat) return;
    for (const h of this.held.values()) {
      if (h.note < 0 || !h.sounds.length) continue;
      const n = this.tracks[h.k].notes[h.note];
      if (n.state !== "hit" || n.dur < this.beat || this.now >= n.on + n.dur || this.now < n.on) continue;
      n.held = true;
      // D445: a held note is paid once, by HELD at its release (D218); the sustain earns nothing.
    }
  }
  /**
   * D218, articulation: legato where the score joins the notes (a bonus growing along an unbroken
   * chain), a note held its written length (HELD) or let go far too soon (SHORT), a rest respected
   * (CLEAN) or held through (REST!). Counted for the result screen.
   */
  readonly art: ArtStats = { legato: 0, legatoOf: 0, chain: 0, held: 0, heldOf: 0, clean: 0, cleanOf: 0 };
  /** The legato chain now (legato strikes in a row). */
  chain = 0;
  /** D325: the player's touch, inferred; the run of joins consistent with it (or with the reading's marks). */
  readonly sense = new TouchSense();
  /** D325b: the strikes PERFECT by expressive time, by grace; agogic delays taken back (the next note not back on the pulse). */
  readonly graces = { agogic: 0, breath: 0, broaden: 0, revoked: 0 };
  /** D325b: an agogic delay waiting for the next strike in its voice to come back on the pulse (its points' PERFECT half, to take back). */
  agogicDue: { k: number; refund: number } | null = null;
  /** D325b: how late note i of track k may be struck and be PERFECT, and why (intention.ts graceMs). */
  graceFor(k: number, i: number): { ms: number; why: Grace | null } {
    const n = this.tracks[k].notes[i];
    const strong = strongBeat(this.f, n.on);
    return graceMs({
      beatMs: this.msOf(n.on, n.on + this.beat),
      strong,
      dissonant: !strong && dissonantAt(this.f, this.voiceOf(k, i), n.on, n.midi),
      breath: this.breathAt(i, k),
      toEndBars: this.closeAt === null ? Infinity : (this.closeAt - n.on) / this.f.barTicks,
    });
  }
  /** D384: the tick this run broadens toward (the piece's end, a cadence closing it), or null (intention.ts broadenClose). */
  private closeMemo: number | null | undefined;
  private get closeAt(): number | null {
    if (this.closeMemo === undefined) this.closeMemo = broadenClose({ from: this.entry, until: this.end - this.beat, length: this.f.length, barTicks: this.f.barTicks, cadences: this.f.cadences, fermatas: this.f.fermatas });
    return this.closeMemo;
  }
  /** D325b: the window options for track k, an agogic note's late side leaning (lanes.ts LaneOptions.lean); on LADDER's split windows only. */
  private leanMemo: (LaneOptions | undefined)[] = [];
  leanOpt(k: number): LaneOptions {
    if (!this.opt.split || !MECH.agogicShare) return this.opt;
    const memo = this.leanMemo[k];
    if (memo && memo.early === this.opt.early && memo.late === this.opt.late) return memo;
    const notes = this.tracks[k]?.notes ?? [];
    const lean = new Map<number, number>();
    notes.forEach((n, i) => {
      if (n.ride || lean.has(n.on)) return;
      if (strongBeat(this.f, n.on) || dissonantAt(this.f, this.voiceOf(k, i), n.on, n.midi)) lean.set(n.on, MECH.agogicShare * this.beat);
    });
    return (this.leanMemo[k] = { ...this.opt, lean: (on: number) => lean.get(on) ?? 0 });
  }
  /** D325b: note i comes after a breath: a written rest before it (the run's first note too), or a cadence's arrival in the note before. */
  breathAt(i: number, k = 0): boolean {
    const notes = this.tracks[k].notes;
    if (this.restBefore(i, k) > 0) return true;
    const p = this.before(i, k);
    return p >= 0 && afterCadence(this.f, notes[p].on, notes[i].on);
  }
  /** The last articulation called (a short word under the verdict). */
  flash: ArtFlash | null = null;
  /** D384 (Mario 1): the last reading verdict (DETACHED ✓, ACCENT ✓, SHORT ✓), drawn over the articulation's word. */
  readingWord: ArtFlash | null = null;
  /** The legato strikes, for the slur drawn between the two notes (note a to note b of track k). */
  readonly ties: { k: number; a: number; b: number; at: number }[] = [];
  /** The last note let go (its track, index and tick): a strike just after it is still legato. */
  /** D376: `cancel`, ended by a touch the system took back (joined by the old window under MECH.glenn). */
  lastOff: { k: number; i: number; tick: number; cancel?: boolean } | null = null;
  /** Milliseconds between two ticks, as heard. */
  /** D261: a note drawn with a tail and held (a prelude's: PRELUDE_TAP_MS or more; elsewhere a beat or more). */
  tailed(n: { on: number; dur: number }): boolean {
    return this.f.kind === "prelude" ? this.msOf(n.on, n.on + n.dur) >= PRELUDE_TAP_MS : n.dur >= this.beat;
  }
  msOf(a: number, b: number) {
    return (this.timeAt(b) - this.timeAt(a)) * 1000;
  }
  /** D329: the passage's usual time between struck notes (ms, the median; track 0), RELATIVE's measure for the windows. */
  private ioiMedian = 360;
  /** D329: the thumb that struck each note (the double contact the same thumb's only: MECH.doubleSameThumb). */
  struckBy = new WeakMap<LaneNote, Side>();
  /** D329: the time (ms) from note i to its nearer struck neighbour in its track, RELATIVE's measure for a note's own windows. */
  private ioiOf(k: number, i: number): number {
    const notes = this.tracks[k]?.notes;
    const n = notes?.[i];
    if (!notes || !n) return this.ioiMedian;
    let prev = -Infinity;
    let next = Infinity;
    for (const x of notes) {
      if (x.ride) continue;
      if (x.on < n.on && x.on > prev) prev = x.on;
      if (x.on > n.on && x.on < next) next = x.on;
    }
    const a = prev > -Infinity ? this.msOf(prev, n.on) : Infinity;
    const b = next < Infinity ? this.msOf(n.on, next) : Infinity;
    const g = Math.min(a, b);
    return Number.isFinite(g) ? g : this.ioiMedian;
  }
  /** D329: a note's window (ms as set): ABSOLUTE as set, RELATIVE scaled by its own time between notes. */
  relAt(ms: number, k: number, i: number): number {
    return MECH.timing === "relative" ? relMs(ms, this.ioiOf(k, i)) : ms;
  }
  /** D370: note i joined from the note before inside one of the reading's slurs (the road's ⌒ only there). */
  slurredInto(i: number, k = 0): boolean {
    const n = this.tracks[k].notes[i];
    const role = n ? this.slurHere(k, n.on) : null;
    return role === "mid" || role === "last";
  }
  /** D218: note i joined in the score to the note before it (any note, the riders too; no rest between). */
  joinedAt(i: number, k = 0): boolean {
    const notes = this.tracks[k].notes;
    const n = notes[i];
    if (!n || n.ride || (i > 0 && notes[i - 1].on === n.on) || this.before(i, k) < 0) return false;
    // The note just before by onset (a chord by its longest).
    let end = -Infinity;
    let j = i - 1;
    while (j >= 0 && notes[j].on === n.on) j--;
    if (j < 0) return false;
    for (let q = j; q >= 0 && notes[q].on === notes[j].on; q--) end = Math.max(end, notes[q].on + notes[q].dur);
    return n.on - end < this.beat / 4;
  }
  /** The note after note i: whether it rides (D191: then the end of note i is not the player's), and the rest before it. */
  after(i: number, k: number): { riders: boolean; rest: number } {
    const notes = this.tracks[k].notes;
    let j = i + 1;
    while (j < notes.length && notes[j].on === notes[i].on) j++;
    if (j >= notes.length) return { riders: false, rest: 0 };
    return { riders: !!notes[j].ride, rest: restAfter(notes, i) };
  }
  /** D218: a held note gone on past the rest written after it (its tolerance included). */
  overstays(h: Held): boolean {
    const n = this.tracks[h.k].notes[h.note];
    if (!n) return false;
    const { riders, rest } = this.after(h.note, h.k);
    if (riders || rest < this.beat / 4) return false;
    const len = this.msOf(n.on, n.on + n.dur);
    const restMs = this.msOf(n.on + n.dur, n.on + n.dur + rest);
    return this.msOf(n.on, this.now) > releaseVerdict(len, len, restMs).deadline;
  }
  /** D218: the end of a note struck right (let go, given way to the next, or held into a rest), judged once. */
  judgeEnd(h: Held, off: number) {
    return judgeEnd(this, h, off);
  }
  /** The tempo, quarter notes a minute. */
  get bpm(): number {
    return (this.tps * 60) / this.f.tpq;
  }

  /**
   * HIGHWAY's lanes (D198; D208): the lane each note comes down, a fingering of the line planned over
   * the whole passage (protos.ts planLanes): on a computer the nine home-row keys, no finger twice
   * running; on a phone five lanes.
   */
  get lanes(): number[] {
    return this.lanesOf(0);
  }
  /** D217: a track's lanes (SUBJECT's second line has its own). */
  lanesOf(k: number): number[] {
    return lanesOf(this, k);
  }
  /** D262: a traced line's note's lane: its pitch across the hand's lanes (the line's lowest the first, its highest the last). */
  traceLane(midi: number, k = 0): number {
    const tr = this.tracks[k]?.traces;
    if (!tr) return 0;
    if (!this.traceSpan[k]) {
      const ms = [...tr.entries()].flatMap(([on, q]) => [this.tracks[k].notes.find((n) => n.on === on)?.midi ?? q[0]?.midi ?? 60, ...q.map((x) => x.midi)]);
      this.traceSpan[k] = { lo: Math.min(...ms), hi: Math.max(...ms) };
    }
    const { lo, hi } = this.traceSpan[k];
    const r = this.hands ? this.laneRegion(k) : { from: 0, count: this.laneCount };
    return r.from + (hi > lo ? Math.round(((midi - lo) / (hi - lo)) * (r.count - 1)) : Math.floor(r.count / 2));
  }
  private traceSpan: { lo: number; hi: number }[] = [];
  lanesMemo: number[][] = [];
  echoMemo: Set<number>[] = [];
  /** D250: the prelude's arc (arc.ts), if it has one. */
  readonly arc: Arc | undefined;
  /** D252: both hands played (the right hand track 0, the left track 1), each in its own lanes. */
  readonly hands: boolean = false;
  /** D252: a hand's lanes: the left hand the leftmost (two on a phone, four on the computer's keys), the right the rest. */
  laneRegion(k: number): { from: number; count: number } {
    const split = this.road ? 2 : 4;
    return k === 1 ? { from: 0, count: split } : { from: split, count: this.laneCount - split };
  }
  /** D252: the hand a lane belongs to (both hands), else the first track. */
  laneTrack(lane: number): number {
    return this.hands && lane < this.laneRegion(0).from ? 1 : 0;
  }
  /**
   * D254: the hand a touch plays (both hands, a phone): its lane's hand, but a touch in either lane by
   * the line between the hands goes to the other hand where only that one has a note due (the right
   * thumb beside the held pedal, a thumb a little over the line: a stray ✕ before, the owner's "errors"
   * tapping "at the right place").
   */
  touchTrack(lane: number, ts: number): number {
    const k = this.laneTrack(lane);
    const split = this.laneRegion(0).from;
    if (lane !== split - 1 && lane !== split) return k;
    return !this.dueAt(k, ts) && this.dueAt(1 - k, ts) ? 1 - k : k;
  }
  /** D254: a lane as a hand plays it (both hands: its own nearest lane). */
  handLane(k: number, lane: number): number {
    if (!this.hands) return lane;
    const r = this.laneRegion(k);
    return Math.min(r.from + r.count - 1, Math.max(r.from, lane));
  }
  /** D254: a hand has a note to strike within the window about now. */
  dueAt(k: number, ts: number): boolean {
    const tk = this.tickOf(ts);
    return !!this.tracks[k]?.notes.some((n) => n.state === "pending" && !n.ride && tk >= n.on - this.earlyAt(n.on) && tk <= n.on + this.lateAt(n.on));
  }
  /** D252: the row a note asks for (rows: the repeat of a figure within its bar on the lower row, 1), else 0. */
  rowOf(i: number, k = 0): 0 | 1 {
    // D262: the echo: the right hand's note again in the same bar, on the lower row (the second keyboard).
    if (this.arc?.echo) {
      const notes = this.tracks[k]?.notes;
      const n = notes?.[i];
      const p = notes?.[i - 1];
      if (k !== 0 || !this.road || !n || !p || n.ride) return 0;
      return p.midi === n.midi && barAt(this.f, p.on) === barAt(this.f, n.on) ? 1 : 0;
    }
    if (!this.arc?.rows || !this.road || !this.tracks[k]) return 0;
    const t = this.tracks[k];
    this.repeatMemo[k] ??= repeatHalves(this.f, t.notes, t.notes.map((n, j) => !n.ride && !(j > 0 && t.notes[j - 1].on === n.on)));
    return this.repeatMemo[k].has(i) ? 1 : 0;
  }
  private repeatMemo: Set<number>[] = [];
  /**
   * D250, THE PEDAL: the bass's long note held by the player in its own lane (the touch or key holding
   * it, from when, how long held so far, the share held at its end).
   */
  pedalList: { on: number; end: number; midi: number; name: string; lane: number; id: number | null; from: number | null; held: number; announced: boolean; done: boolean; share: number; sounds: Sounding[] }[] = [];
  /** The pedal now or next (D252: the first not yet over), or null. */
  get bassPedal() {
    return this.pedalList.find((p) => !p.done) ?? null;
  }
  /** D252: every pedal (the painter's and the tests'). */
  get pedals() {
    return this.pedalList;
  }
  /** D250: the final chord's onset (both thumbs together: a bonus), and the touches on it. */
  private finalOn: number | undefined;
  private finalTouches: { id: number; ts: number }[] = [];
  /** D250: the final chord's onset while its bonus is still to win (the painter's cue). */
  get finalCue(): number | undefined {
    return this.finalDone ? undefined : this.finalOn;
  }
  private finalDone = false;
  /** D250: a touch (key) on the pedal's lane takes the pedal: true if it did. */
  pedalTake(id: number, lane: number) {
    return pedalTake(this, id, lane);
  }
  /** D262: the arrival: the charge released (a bonus by it), the light's bloom from here. */
  arrive() {
    if (this.arrivedAt !== null) return;
    this.arrivedAt = this.now;
    const bonus = Math.round(40 * this.charge) * this.mult;
    this.earn("bonus", bonus);
    this.pops.push({ tick: this.now, step: 0, text: `HOME${bonus ? ` +${bonus}` : ""}`, at: performance.now(), gold: true });
  }
  /** D252: the pedal taken by a touch (key): the big pedal begins to sound, a 16′ and 8′ bourdon under the bass, to its end. */
  startPedal(p: NonNullable<ProtoGame["bassPedal"]>, id: number) {
    p.id = id;
    p.from = Math.max(this.now, p.on);
    const at = Math.max(this.chip.ctx.currentTime, this.timeAt(p.from));
    const until = this.timeAt(p.end);
    const v = { timbre: "triangle" as const, pan: 0, gain: 1, patch: PATCHES.pedalBourdon };
    if (until > at) p.sounds = [this.touchNote(p.midi, at, until - at, v, { level: 1.2, lead: true }), this.touchNote(p.midi - 12, at, until - at, v, { level: 0.9, lead: true })];
  }
  /** D250: the pedal let go: true if this touch (key) held it. */
  pedalLeave(id: number, ts: number) {
    const p = this.pedalList.find((x) => x.id === id);
    if (!p) return false;
    for (const sd of p.sounds) sd.stop();
    p.sounds = [];
    if (p.from !== null && !p.done) p.held += Math.max(0, Math.min(this.tickOf(ts), p.end) - p.from);
    p.id = null;
    p.from = null;
    return true;
  }
  /**
   * D252: each new thing announced as it first comes (one new mechanic at a time, taught where it
   * begins): the lower row, a beat before its first note; the left hand, a bar before it joins.
   */
  arcCues() {
    return arcCues(this);
  }
  cued = new Set<string>();
  /** D258: the sweep (two beats before the first spread chord) and the line handed over (a bar ahead). */
  arcCues2() {
    return arcCues2(this);
  }
  /**
   * D261: a held thumb still on the same note when that note comes again (Prelude 1's bass, struck
   * again each half bar) has played it, tied: the first judged held, the second its own.
   */
  tieStep() {
    if (!this.arc?.strike) return;
    for (const h of this.held.values()) {
      if (h.passive || h.note < 0) continue;
      const notes = this.tracks[h.k].notes;
      const j = notes.findIndex((n, q) => q > h.note && n.state === "pending" && !n.ride);
      const n = notes[j];
      // Only when the window to strike it again has gone by (a thumb lifting late and striking it again is not tied).
      if (!n || n.midi !== notes[h.note].midi || this.now < n.on + this.lateAt(n.on)) continue;
      if (h.open) this.judgeEnd(h, n.on);
      Object.assign(n, { state: "hit", at: n.on });
      h.note = j;
      h.open = true;
    }
  }
  /**
   * D262, THE CHARGE: the share of the first pedal held so far (0 to 1): it rises while the pedal is held
   * and stands still while it is let go.
   */
  get charge(): number {
    const p = this.arc?.charge ? this.pedalList[0] : undefined;
    if (!p) return 0;
    const now = p.from !== null && !p.done ? Math.max(0, Math.min(this.now, p.end) - p.from) : 0;
    return Math.min(1, (p.held + now) / Math.max(1, p.end - p.on));
  }
  /** D262: the tick the second pedal was pressed (the arrival), or null. */
  arrivedAt: number | null = null;
  /**
   * D262: the doublings now: the arc's lift, but from the first pedal to the arrival the charge drives
   * them (from the lift where the pedal begins up to the full), and after the arrival they bloom.
   */
  liftNow(tick: number): number {
    const base = liftAt(this.f, this.arc, tick);
    const p = this.arc?.charge ? this.pedalList[0] : undefined;
    if (!p || tick < p.on) return base;
    if (this.arrivedAt === null) {
      const from = liftAt(this.f, this.arc, p.on);
      return from + (1 - from) * this.charge;
    }
    return Math.max(base, 1 - 0.3 * Math.min(1, (tick - this.arrivedAt) / this.f.barTicks));
  }
  /** D262: the journey as the player drives it (the climb by the charge, the summit from the arrival), or nothing to change. */
  get journeyLive(): { climb?: number; summit?: number } | undefined {
    const p = this.arc?.charge ? this.pedalList[0] : undefined;
    if (!p || this.now < p.on) return undefined;
    if (this.arrivedAt === null) return { climb: this.charge, summit: 0 };
    const u = Math.min(1, (this.now - this.arrivedAt) / this.f.barTicks);
    return { climb: 0, summit: 1 - 0.3 * u };
  }
  /** D262: lines still sounding after the thumb let go (or their first note missed): they go on by themselves. */
  loose: Trace[] = [];
  /** D262: the line's next note sounds (for its written length); the last of a line mostly slid scores LINE. */
  traceNext(tr: Trace) {
    const q = tr.queue.shift();
    if (!q) return;
    const len = Math.max(0.12, this.timeAt(q.on + q.dur) - this.timeAt(q.on));
    const sd = this.touchNote(q.midi, this.chip.ctx.currentTime, len, tr.voice, tr.play);
    if (sd) this.band.push({ sd, until: this.chip.ctx.currentTime + len + 0.6 });
    if (tr.queue.length || tr.count === 0) return;
    if (tr.slid >= Math.ceil(tr.count * 0.75)) {
      this.earn("bonus", TRACE_POINTS * this.mult);
      this.flash = { text: "LINE", at: performance.now(), good: true, kind: "legato" };
    }
  }
  /** D262: a line's notes not slid sound by themselves, half a sixteenth after they are written at the latest. */
  traceStep() {
    const due = (tr: Trace) => {
      while (tr.queue.length && this.now >= tr.queue[0].on + this.f.tpq / 8) this.traceNext(tr);
    };
    for (const h of this.held.values()) if (h.trace?.queue.length) due(h.trace);
    for (const tr of this.loose) due(tr);
    this.loose = this.loose.filter((tr) => tr.queue.length);
  }
  /** D258: the chord's next note sounds (a slide's, or by itself); the last of a chord all slid scores SWEEP. */
  sweepNext(h: Held) {
    const sw = h.sweep;
    const m = sw?.queue.shift();
    if (!sw || m === undefined) return;
    const t = this.chip.ctx.currentTime;
    h.sounds.push(this.touchNote(m, t, HOLD_MAX, sw.voice, sw.play));
    sw.next = t + SWEEP_GAP_S;
    if (sw.queue.length) return;
    if (sw.slid >= h.sounds.length - 1) {
      const pts = SWEEP_POINTS * this.mult;
      this.earn("bonus", pts);
      this.flash = { text: "SWEEP", at: performance.now(), good: true, kind: "legato" };
    }
  }
  /** D258: a chord not slid sounds by itself, a note every SWEEP_GAP_S (a slide begun and stalled: SWEEP_WAIT_S). */
  sweepStep() {
    const t = this.chip.ctx.currentTime;
    for (const h of this.held.values()) {
      const sw = h.sweep;
      if (!sw?.queue.length) continue;
      if (t >= sw.next + (sw.slid ? SWEEP_WAIT_S - SWEEP_GAP_S : 0)) this.sweepNext(h);
    }
  }
  /** D250: the pedal's announcement two bars ahead, its end scored (a bonus by the share held). */
  pedalStep() {
    return pedalStep(this);
  }
  /** D250: a strike near the final chord: two touches (keys) together score its bonus. */
  finalStrike(id: number, ts: number) {
    if (this.finalOn === undefined || this.finalDone || Math.abs(this.now - this.finalOn) > this.beat) return;
    this.finalTouches = this.finalTouches.filter((x) => ts - x.ts < 150 && x.id !== id);
    this.finalTouches.push({ id, ts });
    if (this.finalTouches.length < 2) return;
    this.finalDone = true;
    const bonus = 20 * this.mult;
    this.earn("bonus", bonus);
    this.pops.push({ tick: this.finalOn, step: 0, text: `BOTH HANDS +${bonus}`, at: performance.now(), gold: true });
  }
  /** D414: where the box draws a note (its block's middle, D332's shift included): a slide aims there. */
  drawnY(n: { step: number; midi: number }): number {
    const rows = this.rows!;
    return rows.yOf(n.step) - (rows.lift?.(n.step, n.midi) ?? 0);
  }
  /** D247: LADDER's row for judging a touch: the box's, but no smaller than LADDER_ROW_MIN (the whole piece in the box). */
  get ladderRow(): number {
    return Math.max(this.rows?.rowH ?? MECH.ladderRowMin, MECH.ladderRowMin);
  }
  /** D244: the notes of a track that repeat the first half of their bar (their lanes the first half's). */
  echoOf(k = 0): Set<number> {
    this.lanesOf(k);
    return this.echoMemo[k] ?? new Set();
  }

  /** D213: the subject's sound (the cues, the fugue's effect, the LAB switches as the game began). */
  readonly subj: SubjectSound;
  /** D355: the piece's colour plan for the sound playing (colour.ts), null where it has none. */
  colour: ColourPlan | null = null;
  /** D602: the harpsichord's scripted manuals (the colour plan it plays), and each voice's registration last reported. */
  manuals: ColourPlan | null = null;
  manualSeen: (string | undefined)[] = [];
  /** D513: the fugue's subjects and episodes in the band's playing (fugue-form.ts), null for KIMIKO's recording. */
  form: FormLayer | null = null;
  /** D504: ZELENKA TRIO's continuo script for the piece (trio.ts: by its structure alone), null on any other sound. */
  continuo: ContinuoScript | null = null;
  /** D590: a staged sound's stages for the piece (stage.ts: by its form alone), null on any other sound. */
  stage: StageScript | null = null;
  /** D576: the entries' unison doubles (band-growth.ts unisonSpans), their spec; D577: the colour's growth with the form. */
  unisons: UnisonSpan[] = [];
  unisonSpec: UnisonSpec | null = null;
  growth: GrowthSpec | null = null;
  /** D614: the sound's episode mutes, null on any other sound. */
  mute: MuteSpec | null = null;
  /** D612: the low brass's length caps by note ("voice:onset"), null on any other sound. */
  lengthCaps: Map<string, number> | null = null;
  /** D576: a note's unison double (Play.unison), where its voice's entry is sounding. */
  unisonPlay(voice: number, tick: number, pan: number): Play {
    const u = this.unisonSpec ? unisonAt(this.unisons, voice, tick) : null;
    if (!u || !this.unisonSpec) return {};
    const k = this.unisonSpec;
    // D616: in its own instrument's seat (the full choir's, a phone's or a computer's), else beside the voice toward the middle.
    const seat = k.seat?.[u.patch];
    const to = seat !== undefined ? voicing(seat, k.seatCount ?? 5).pan : Math.max(-0.35, Math.min(0.35, pan + (pan > 0 ? -k.pan : k.pan)));
    return { unison: { patch: PATCHES[u.patch], level: k.level, late: unisonLate(k, voice, tick), pan: to, ...(k.detune ? { detune: k.detune } : {}) } };
  }
  /** D205: the piece's ornaments ("voice:onset"), and each other voice's last note (for the snapped trill). */
  ornaments: Map<string, Ornament>;
  lastOther = new Map<number, number>();

  /** D186: what the box draws of the player's playing: points, bursts, the zone. */
  readonly pops: Pop[] = [];
  readonly bursts: Burst[] = [];
  get zone(): "pleno" | "fuoco" | null {
    return this.streak >= FUOCO_NOTES ? "fuoco" : this.pleno ? "pleno" : null;
  }
  /** The voice's last entry (D208: no bosses in LADDER for now). */
  isBoss(e: { voice: number; on: number }) {
    if (this.proto.id === "ladder") return false;
    return e.on === Math.max(...this.entries.filter((x) => x.voice === e.voice).map((x) => x.on));
  }

  /** D445: the grade is the performance's (scoring.ts gradeFor, from the score sheet in `results`). */

  /** EASY (computer): the pedal down or up (up: what rang on stops). */
  pedal(down: boolean) {
    this.pedalDown = down;
    if (!down) {
      for (const sd of this.pedalled) sd.stop();
      this.pedalled = [];
    }
  }
  get pedalOn() {
    return this.pedalDown;
  }

  /** EASY (computer): Space flings the note sounding now off, with the swoosh. */
  swooshNow() {
    for (const h of [...this.held.values()].reverse()) {
      if (!h.sounds.length) continue;
      for (const sd of h.sounds) sd.stop(this.chip.ctx.currentTime + 0.02);
      h.sounds = [];
      this.chip.swoosh(h.midi, voicing(this.tracks[h.k].voice, this.f.voices.length, true), levelOf(this.heard(h.d0)));
      return;
    }
  }

  /** EASY (computer): the held notes bent (cents). */
  bendHeld(cents: number) {
    for (const h of this.held.values()) for (const sd of h.sounds) sd.bend(cents);
  }

  /** The window lost (blur, a hidden tab): every key and the pedal let go, as if released now. */
  /** D308: the tick where the game was paused (null: not paused). */
  pausedAt: number | null = null;
  /** D308: where the music takes up again after a pause (D491: the pause point itself). */
  resumeAt: number | null = null;
  /** D491: the tick the box stands still at during the count after a pause (null: the clock runs). */
  holdTick: number | null = null;
  /** D491: when (audio clock) the count after a pause ends and the music goes on; each count's length (s). */
  goAt: number | null = null;
  countEach = 1;
  /** D491: the count's clicks done at this tick, the beats return to the bar's grid. */
  snapBeat: number | null = null;
  /** D1291, LISTEN: the tick the drums count their bars from (the start of a whole run), so a run begun mid-piece keeps the pattern's bar; null: the run's own start. */
  barBase: number | null = null;
  /** D491: the notes already due at the pause point (onsets before it) keep a late window from it, until this tick. */
  overdue: { at: number; until: number } | null = null;
  /**
   * D491: a touch soon after the pause point, for a note already due when the game was paused: judged as if
   * that note had come at the pause point (its whole late window from there). Otherwise the touch's own tick.
   */
  overdueTick(k: number, tk: number): number {
    const od = this.overdue;
    if (!od || tk > od.until) return tk;
    const n = this.tracks[k].notes.find((x) => x.state === "pending" && !x.ride && x.on < od.at && x.on >= od.at - this.lateAt(x.on) - this.secT(SWEEP_GRACE_S, x.on));
    if (!n) return tk;
    const shifted = n.on + (tk - od.at);
    return shifted >= n.on - this.earlyAt(n.on) && shifted <= n.on + this.lateAt(n.on) ? shifted : tk;
  }
  get paused(): boolean {
    return this.pausedAt !== null;
  }
  /** D308: the bar's beats (the count-in after a pause is one bar). */
  get beatsPerBar(): number {
    return this.perBar;
  }
  get pausedTick(): number | null {
    return this.pausedAt;
  }
  /**
   * D308, PAUSE (the owner: "add pause button to rounds"; and the page hidden): the clock held where it
   * is; every touch let go unjudged, every sound stopped, nothing left on the schedule (the band's notes
   * ahead, BLUETOOTH MODE's), so nothing sounds or drifts while paused; no note goes by missed.
   */
  pause() {
    if (this.pausedAt !== null || this.failedAt !== null || this.now > this.end) return;
    // D1081: paused between the scheduler's jump and the clock's: the jump is made now (the pause point is the section's start).
    const landed = this.rep?.seam ? this.rep.from : null;
    if (landed !== null) this.repeatLand();
    this.now = landed ?? this.tickAt(this.chip.heard());
    this.pausedAt = Math.max(this.now, this.start);
    // D491: a count under way (paused again during it) starts afresh on the next resume.
    this.goAt = null;
    for (const p of this.pedalList) ((p.id = null), (p.from = null));
    this.pedalDown = false;
    this.keysDown.clear();
    this.stopAll();
  }
  /**
   * D308: on again after a pause. D491 (the owner: "Pausing and then playing again should not lead to a
   * moving countdown. The countdown should happen statically, with the music stopped exactly where the
   * player paused."): the box stands still at the pause point while 3-2-1 is counted (clicked, a beat
   * each, or more beats where a beat is quick), then the music goes on from exactly there: no rewind,
   * nothing scrolls during the count. The clock runs behind the still box, so a touch just before the
   * "go" is early for the first note, as at the start; a note already due at the pause keeps a whole late
   * window from the pause point. D413: his demonstration after its short silent lead (no count).
   */
  resume() {
    return resume(this);
  }

  // ---- D1081, REPEAT (the design: docs/research/TEMPO-AND-REPEAT-DESIGN.md) -----------------------------------
  /** The repeat in hand, or null (the flag off, or no section: the game is exactly as it was). */
  rep: RepeatRun | null = null;
  /** D1085: the sections after the one in hand. */
  repQueue: { from: number; to: number }[] = [];
  /** D2099: the first endings of this game's sections (first-endings.ts). */
  readonly endings: Ending[] = [];
  /** D2099: the note lists changed: what was worked out from them is worked out again. */
  forgetLists() {
    this.runsMemo = this.planMemo = this.marksMemo = null;
    this.scaleMemo = this.cuesMemo = undefined;
    this.leanMemo = [];
    this.lanesMemo = [];
    this.echoMemo = [];
    this.repeatMemo = [];
    this.readingMemo = null;
  }
  newRepeatRun(rp: { from: number; to: number }): RepeatRun {
    const opens = this.slowsIn(rp) ? Math.max(rp.from, this.slowFrom - 2 * this.f.barTicks) : repeatOpensAt(this.f, rp);
    // D2099: a bar and a beat before a first ending at the latest: the button is over a beat before it.
    const e = this.endings.find((x) => x.from === rp.from && x.to === rp.to);
    return { from: rp.from, to: rp.to, ...(e ? { first: true } : {}), opens: e ? Math.max(rp.from, Math.min(opens, e.at - this.beat - this.f.barTicks)) : opens, latched: false, pass: 1, seam: null, s1: null, notes: [], perf: null, levels: 0 };
  }
  /** D2097: the piece's final slowing falls in this section (its last). */
  private slowsIn(rp: { from: number; to: number }): boolean {
    return this.endsPiece(rp) && this.slowFrom < rp.to;
  }
  /** D2097: the piece's last section: its repeat sign an upbeat before the last note's written end, at it, or up to a beat past it (a last bar the print completes with a rest). */
  private endsPiece(rp: { from: number; to: number }): boolean {
    return rp.to > this.f.length - this.f.barTicks;
  }
  /** The scheduler's look-ahead (s). */
  lookS(): number {
    return isPhone() ? 0.5 : 0.25;
  }
  /** The tick after which REPEAT can no longer be pressed or cancelled: a beat before the section's end (D2097: in the last section, the piece's final slowing), or the look-ahead (plus a frame) before it if that is sooner. */
  repeatClosesAt(): number {
    const r = this.rep;
    if (!r) return -Infinity;
    // D2097: in the piece's last section, before the final slowing begins: pressed, the first pass goes on in time and only the repeat slows.
    const by = this.slowsIn(r) ? this.slowFrom : r.to;
    // D2099: and a beat before a first ending, which comes into its place as the button is pressed.
    const e = endingNow(this)?.at ?? Infinity;
    return Math.min(this.slowsIn(r) ? by : r.to - this.beat, e - this.beat, this.tickAt(this.timeAt(Math.min(by, e)) - this.lookS() - 0.05));
  }
  /** Which pass the repeat is in: 1 the first (or no repeat taken), 2 the repeated, 3 over (taken or not). 0: no repeat in this game. */
  get repeatPass(): number {
    return this.rep?.pass ?? 0;
  }
  /** The section as ticks, or null. */
  get repeatSection(): { from: number; to: number } | null {
    return this.rep ? { from: this.rep.from, to: this.rep.to } : null;
  }
  /** What the button shows: offered from the second-last bar to the closing beat, lit once pressed, else nothing. */
  repeatView(): RepeatView {
    const r = this.rep;
    if (!r || r.pass !== 1 || r.seam || this.pausedAt !== null) return "none";
    // D2099: a recorded band has one ending only.
    if ((this.recBand || this.prepLine) && endingNow(this)) return "none";
    const t = this.tickAt(this.chip.heard());
    if (t < r.opens || t >= this.repeatClosesAt()) return "none";
    return r.latched ? "latched" : "offered";
  }
  /** The button pressed: lights; pressed again before the closing beat it cancels. Returns whether it counted. */
  pressRepeat(): boolean {
    const r = this.rep;
    if (!r || this.repeatView() === "none") return false;
    // D1510: the developer view's harpsichord: each press the next way with the printed ornaments (1, 2, 3), then off.
    if (keysMoreNow()) {
      if (!r.latched) (r.latched = true), (this.repOrn = 1);
      else if (this.repOrn < 3) this.repOrn = (this.repOrn + 1) as 1 | 2 | 3;
      else r.latched = false;
    } else r.latched = !r.latched;
    this.steady(r.latched && this.slowsIn(r));
    setEnding(this, r.latched);
    return true;
  }
  /** D2097: the clock with the piece's final slowing, or without it: alike up to where it begins, so swapped before then nothing jumps. */
  private slowing: ReturnType<typeof ritard> | null = null;
  /** D2097: the first pass of the piece's last section, REPEAT pressed: the music goes round, so nothing ends here (the drums' closing neither). */
  get goesRound(): boolean {
    return this.slowing !== null;
  }
  private steady(on: boolean) {
    if (on && !this.slowing) (this.slowing = this.rit), (this.rit = this.ritSteady);
    else if (!on && this.slowing) (this.rit = this.slowing), (this.slowing = null);
  }
  /**
   * D1510, the repeat's way with the printed ornaments (the developer view's harpsichord): 1 the print's ornaments on both passes; 2 on
   * the repeat the player's own notes free (a printed ornament may be left out or replaced by the player's own: the keys follow the
   * thumb, never marked wrong); 3 as 2, and the game's other voices play their notes plain on the repeat (their printed ornaments left
   * to the player: the game never adds any).
   */
  repOrn: 1 | 2 | 3 = 1;
  /** D1510: in the repeat, under way 2 or 3 (the player's printed ornaments free). */
  /** D1510: the pips on the repeat key (0 off the harpsichord's thumb keys). */
  repeatWays(): number {
    return keysMoreNow() ? this.repOrn : 0;
  }
  get repeatFrees(): boolean {
    return keysMoreNow() && this.repeatPass === 2 && this.repOrn >= 2;
  }
  /** D1510: in the repeat, under way 3 (the game's voices plain). */
  get repeatPlain(): boolean {
    return keysMoreNow() && this.repeatPass === 2 && this.repOrn === 3;
  }
  /**
   * Stage one of the jump, when the scheduler's horizon reaches the section's end: from there the clock runs from the section's start (the
   * seam keeps the clock as it was until the end is heard), the band's notes still sounding past the end are cut at it, the beat, the band's
   * notes and the ornaments drawn go on from the start. Nothing past the end was scheduled; nothing of the first pass is scheduled twice.
   */
  repeatSeam() {
    const r = this.rep!;
    const te = this.timeAt(r.to);
    r.seam = { te, at: this.anchorAt, tick: this.anchorTick, rit: this.rit };
    this.steady(false);
    this.anchorAt = te;
    this.anchorTick = r.from;
    for (const b of this.band) if (b.end !== undefined && b.end > te + 1e-3) b.sd.stop(te);
    const i = this.others.findIndex((n) => n.on >= r.from);
    this.nextOther = i < 0 ? this.others.length : i;
    this.nextBeat = this.start + Math.ceil((r.from - this.start) / this.beat - 1e-6) * this.beat;
    // The line each voice came from at the section's start, as the first time.
    this.lastOther.clear();
    for (const n of this.others) if (n.on < r.from && !n.band) this.lastOther.set(n.voice, n.midi);
    this.bandPerformed = this.bandPerformed.filter((p) => p.on < r.from);
  }
  /**
   * Stage two, when the section's end is heard: the thumbs let go (at the end), the first pass finished and judged (its entries, its
   * strettos, the notes not yet struck missed), its score kept, and the section's notes made ready to be played again.
   */
  repeatLand() {
    return repeatLand(this);
  }
  /**
   * Stage three, when the second pass reaches the section's end (or the run is lost in it): its notes judged, then everything it earned
   * taken back (score, points, timing, touch, thumbs, ornaments) and the section's notes given back as the first pass left them, so
   * that the grade is the first pass's alone (D1079). Returns the tick a lost run counts as failed at: the section's end.
   */
  repeatSettle(failed: boolean): number {
    return repeatSettle(this, failed);
  }
  /** The counters the grade is made of, by name ("group|key"). */
  counterGroups(): Record<string, Record<string, unknown>> {
    const self = this as unknown as Record<string, unknown>;
    return { self, earned: this.earned, style: this.style, graces: this.graces, art: this.art as unknown as Record<string, unknown>, laneTally: this.laneTally, thumbs: this.thumbs, shakes: this.shakes, joined: this.styleBy.joined, apart: this.styleBy.apart, short: this.styleBy.short, accent: this.styleBy.accent };
  }
  gradeCounters(): Map<string, number> {
    const m = new Map<string, number>();
    const groups = this.counterGroups();
    for (const k of ["score", "perfects", "goods", "stray", "slides"]) m.set(`self|${k}`, Number(groups.self[k]) || 0);
    for (const [g, box] of Object.entries(groups)) if (g !== "self") for (const [k, v] of Object.entries(box)) if (typeof v === "number") m.set(`${g}|${k}`, v);
    return m;
  }

  releaseAll(ts: number) {
    for (const id of [...this.held.keys()]) this.up(id, ts);
    this.pedal(false);
    this.keysDown.clear();
  }

  /** The others' notes sounding or to sound (stopped on quitting; D184). */
  band: { sd: Sounding; until: number; end?: number }[] = [];
  /** D1318: the band as a recording (recorded-band.ts; CAPELLA · RECORDED on the Gloria), null: the live band. */
  recBand: RecordedBand | null = null;
  /** D1360: the player's line sung in advance (prepared-line.ts; POP CHOIR on Fugue I/1), null: the player's notes live. */
  prepLine: PreparedLine | null = null;

  stopAll() {
    return stopAll(this);
  }

  /** The notes (a chord once): played right, played wrong, missed; the score, the entries captured. */
  /** Strikes on no note. */
  stray = 0;
  /** D445: each entry of the voices played that has begun (before a failed run's end), by the share of its notes right. */
  entryShares(): number[] {
    const out: number[] = [];
    for (const e of this.entries) {
      if (this.failedAt !== null && e.on > this.failedAt) continue;
      const ns = (this.line ? this.tracks.flatMap((t) => t.notes.filter((n) => n.voice === e.voice)) : this.tracks[e.k].notes).filter((n) => !n.ride && e.ons.includes(n.on) && (this.failedAt === null || n.on <= this.failedAt));
      if (ns.length) out.push(ns.filter((n) => n.state === "hit").length / ns.length);
    }
    return out;
  }
  results(): RunResults {
    return results(this);
  }
  /** D268: the played notes' first onset and last end (ticks). */
  span(): { start: number; end: number } {
    let start = Infinity;
    let end = 0;
    for (const { notes } of this.tracks)
      for (const n of notes) {
        start = Math.min(start, n.on);
        end = Math.max(end, n.on + n.dur);
      }
    return start < end ? { start, end } : { start: 0, end: 1 };
  }
  /** D268: how far through the played notes a tick is, 0..1. */
  progressAt(tick: number): number {
    const { start, end } = this.span();
    return Math.max(0, Math.min(1, (tick - start) / (end - start)));
  }
  /**
   * D445: the PERFORMANCE so far (0..100, as the sheet weighs it: notes, timing, touch, the entries judged),
   * shown live on the right bar; null before any note is judged.
   */
  livePerformance(): number | null {
    const acc = this.liveAccuracy();
    if (acc === null) return null;
    const W = PERFORMANCE_WEIGHTS;
    const a = this.art;
    const tHit = a.held + a.clean + this.style.hit;
    const tOf = a.heldOf + a.cleanOf + this.style.of;
    const paid = this.entries.filter((e) => e.paid !== undefined).map((e) => e.paid as number);
    const parts: [number, number | null][] = [
      [W.notes, acc],
      [W.timing, this.perfects + this.goods ? (this.perfects + GOOD_TIMING * this.goods) / (this.perfects + this.goods) : null],
      [W.touch, tOf ? tHit / tOf : null],
      [W.entries, paid.length ? paid.reduce((x, y) => x + y, 0) / paid.length : null],
    ];
    const on = parts.filter(([, v]) => v !== null) as [number, number][];
    const ws = on.reduce((x, [w]) => x + w, 0);
    return Math.round((100 * on.reduce((x, [w, v]) => x + w * v, 0)) / ws);
  }
  /** D445: the streak bonus's progress toward its next step, 0..1 (1 at the top). */
  get streakProgress(): number {
    return this.streakLevel >= STREAK_STEPS ? 1 : this.stepRun / STREAK_STEP_NOTES;
  }
  /** D268: the share of the notes judged so far that were right (the right bar's live ACCURACY); null before any. */
  liveAccuracy(): number | null {
    let right = 0;
    let judged = 0;
    for (const { notes } of this.tracks)
      notes.forEach((n, i) => {
        if ((i > 0 && notes[i - 1].on === n.on) || n.ride) return;
        if (n.state === "hit") right++, judged++;
        else if (n.state === "miss") judged++;
      });
    judged += this.stray / 2;
    return judged > 0 ? right / judged : null;
  }

  /** D268: the points by where they came from (the score sheet), and the right notes' timing. */
  readonly earned: Record<ScoreSource, number> = { notes: 0, articulation: 0, held: 0, subjects: 0, cadences: 0, bonus: 0, reading: 0 };
  /** D272: the reading's asks met, of those judged (the score sheet's READING). */
  readonly style = { hit: 0, of: 0 };
  /** D359: the reading's asks by mark: ⌒ joined, | apart, the dot short, > the accent (each met, of judged). */
  readonly styleBy = { joined: { hit: 0, of: 0 }, apart: { hit: 0, of: 0 }, short: { hit: 0, of: 0 }, accent: { hit: 0, of: 0 } };
  private readingMemo: Map<string, number> | null = null;
  /** D272: each of the player's subject notes (track:onset) to its place in the subject (the reading's note). */
  readingIndex(): Map<string, number> {
    if (this.readingMemo) return this.readingMemo;
    const m = new Map<string, number>();
    // D373: a lesson's own marks, placed on the voice played's onsets.
    if (this.o.reading && this.o.readingAt) this.o.readingAt.forEach((on, j) => m.set(`0:${on}`, j));
    else if (this.o.reading) for (const e of this.entries) e.ons.forEach((on, j) => m.set(`${e.k}:${on}`, j));
    return (this.readingMemo = m);
  }
  /** D391: a whole-piece reading is asked note by note (not a lesson's own marks placed on its passage). */
  wholeAsking(): boolean {
    return !!this.whole && !this.o.readingAt;
  }
  /** D391: a whole-piece reading's asks of track k's note i (whole-marks.ts wholeAsks: as the box draws them). */
  wholeAskOf(k: number, i: number): BoxMark | undefined {
    const n = this.tracks[k].notes[i];
    return n && this.whole ? wholeAsks(this.whole).get(`${this.voiceOf(k, i)}:${n.on}`) : undefined;
  }
  /** D391: the join a whole-piece reading asks into track k's note i (the note before's way to it). */
  wholeJoinInto(k: number, i: number): boolean | null {
    const p = this.before(i, k);
    return p >= 0 ? (this.wholeAskOf(k, p)?.join ?? null) : null;
  }
  /** D425: the GOOD window about track k's note i (ms early, late): how far from its time a right note may be struck. */
  goodWinMs(k: number, i: number): { early: number; late: number } {
    const notes = this.tracks[k].notes;
    const n = notes[i];
    const w = windowOf(notes, n, this.leanOpt(k));
    return { early: this.msOf(n.on - w.early, n.on), late: this.msOf(n.on, n.on + w.late) };
  }
  /** D425: the reading asks an accent of track k's note i (">", "^", sfz, marcato; a subject reading's accent). */
  asksAccent(k: number, i: number): boolean {
    const n = this.tracks[k]?.notes[i];
    if (!n || !this.o.reading) return false;
    if (this.wholeAsking()) return !!this.wholeAskOf(k, i)?.accent;
    const place = this.readingIndex().get(`${k}:${n.on}`);
    return place !== undefined && !!this.o.reading.notes[place]?.accent;
  }
  /** D425: the run asks an accent somewhere (the calibration offered at its start). */
  asksAccents(): boolean {
    return this.tracks.some((t, k) => t.notes.some((_, i) => this.asksAccent(k, i)));
  }
  /** D425: the reading's accent weight on track k's note i on the piano (PLAYER_ACCENT_DB: ">" +4, "^" +6), where marked. */
  markDbAt(k: number, i: number): number | undefined {
    const own = styleOf(preset().id) === "piano" || expressiveAll(preset().id) ? this.lineAt(k, i).accentDb : undefined;
    return own ?? (this.asksAccent(k, i) ? PLAYER_ACCENT_DB.accent : undefined);
  }
  /** D385: a landing's strength is asked of an accent where the thumbs land on bars (a computer's keys cannot weigh a note). */
  strengthAsked(): boolean {
    return this.proto.layout === "bars";
  }
  /**
   * D503: Busoni's printed level at a tick, the voices' mean (dB; 0 without a whole-piece reading, or where Busoni does
   * not reach the sound): the brushes quieter in his p, a little busier in his f. The reading's place, never a verdict.
   */
  bandDynAt(tick: number): number {
    const W = this.whole;
    if (!W || !busoniReaches(preset().id)) return 0;
    const n = this.f.voices.length;
    let sum = 0;
    for (let v = 0; v < n; v++) sum += W.dynAt(v, tick);
    return n ? sum / n : 0;
  }
  /** D508: a note of the player's: its subject entry forward (PLAYER_ENTRY_DB), its tone (Play.tone) matched to the band's. */
  balanced(e: Play, voice: number, on: number): Play {
    const sn = this.subj.cues.note(voice, on);
    const fp = FAMILY.on ? famPlayer(this.f, this.subj.cues, voice, on) : null;
    if (fp) e = { ...e, ...fp.play, ...(fp.play.tone !== undefined ? { tone: (e.tone ?? 0) + fp.play.tone } : {}), level: (e.level ?? 1) * fp.lv };
    const lv = sn ? famEntryGain(true) ?? entryGain(true) : 1;
    if (lv === 1 && !this.tone) return e;
    return { ...e, ...(lv !== 1 ? { level: (e.level ?? 1) * lv } : {}), ...(this.tone ? { tone: (e.tone ?? 0) + this.tone } : {}) };
  }
  /**
   * D385: the piano's line at track k's note i (chip.ts Play.lineDb, accentDb, dampMul, roomMul): a whole-piece
   * reading's printed level, its phrase arch, its palette's weight, colour, dampers and room; a reading's accent
   * (">" +4, "^" +6 dB) given by the strong zone. Never by the verdict: the place in the music, not right or wrong.
   */
  lineAt(k: number, i: number): { lineDb?: number; accentDb?: number; dampMul?: number; roomMul?: number; terrace?: number; swell?: number } {
    const n = this.tracks[k].notes[i];
    if (!n) return {};
    const v = this.voiceOf(k, i);
    const W = this.whole;
    const out: { lineDb?: number; accentDb?: number; dampMul?: number; roomMul?: number; terrace?: number; swell?: number } = {};
    if (W) {
      const g = W.notes.get(`${v}:${n.on}`);
      const pal = W.paletteAt(v, n.on);
      const place = metricPlace((t) => inBar(this.f, t), n.on, this.beat);
      // TRIAL (sound.ts registerAll): the harpsichord's and the organ's terrace and swell (chip.ts noteNow).
      // D2022: not the terrace of the stops where each hand keeps its own (fugue-form.ts OWN_HAND_STOPS).
      if (W.levelAt && W.swellAt && registerAll(preset().id)) (OWN_HAND_STOPS.has(this.f.id) ? 0 : (out.terrace = W.levelAt(v, n.on))), (out.swell = W.swellAt(v, n.on) + pal.weight[place]);
      out.lineDb = W.lineDynAt(v, n.on) + pal.weight[place] + (g?.phrase ? phraseArchDb(g.phrase.x) : 0) + (v === this.f.voices.length - 1 ? pal.bassDb : 0) + (W.subject.has(`${v}:${n.on}`) ? pal.entryDb : pal.othersDb);
      if (pal.dampMul !== 1) out.dampMul = pal.dampMul;
      if (pal.roomMul !== 1) out.roomMul = pal.roomMul;
      if (g?.arts.has("marcato")) out.accentDb = PLAYER_ACCENT_DB.marcato;
      else if (g?.arts.has("accent")) out.accentDb = PLAYER_ACCENT_DB.accent;
    } else if (this.o.reading) {
      const place = this.readingIndex().get(`${k}:${n.on}`);
      if (place !== undefined && this.o.reading.notes[place]?.accent) out.accentDb = PLAYER_ACCENT_DB.accent;
    }
    return out;
  }
  slurHere(k: number, on: number): SlurRole | null {
    const place = this.o.reading ? this.readingIndex().get(`${k}:${on}`) : undefined;
    return place === undefined ? null : slurRole(this.o.reading, place);
  }
  /** D272: one of the reading's asks judged (met or not). */
  /** D1974: a join the reading marks, counted for THE MANUAL's lessons alone: no points, no word, no share of the TOUCH. */
  joinAsked(how: "joined" | "apart", met: boolean) {
    this.styleBy[how].of++;
    if (met) this.styleBy[how].hit++;
  }
  styled(met: boolean, at: number, word?: string) {
    this.style.of++;
    // D359: the same asks by the mark they answer (THE MANUAL's lessons on articulation read them apart).
    const by = this.styleBy[word === "SHORT ✓" ? "short" : "accent"];
    by.of++;
    if (met) by.hit++;
    if (!met) return;
    this.style.hit++;
    this.earn("reading", this.mult);
    // D384 (Mario 1): the reading's verdict has a slot of its own, so HELD or LEGATO coming at the same moment never hides it.
    if (word) this.readingWord = { text: word, at, good: true, kind: "legato" };
  }
  perfects = 0;
  goods = 0;
  /**
   * D271, THE TUTORIAL's measures: the thumbs (a quick note, an eighth or shorter after the one before,
   * struck by the other thumb than that one's: alternated) and each right strike's dynamic (0 pp to 1 ff).
   */
  readonly thumbs = { alt: 0, of: 0 };
  /** D271: notes played by a held thumb sliding on. */
  slides = 0;
  readonly levels: { on: number; d: number }[] = [];
  private lastStrike: { side: Side; on: number } | null = null;
  /** D370: the onsets the plan's same thumb takes after its note before (thumbNote). */
  private planSame: Set<number> | null = null;
  thumbNote(side: Side, on: number, d: number) {
    const last = this.lastStrike;
    // D370: a quick note the plan gives to the same thumb (detached, by the music's intent: fingering.ts) is not asked to alternate.
    this.planSame ??= new Set(this.plan.filter((t, p, a) => p > 0 && !t.slid && t.side === a[p - 1].side).map((t) => this.tracks[0].notes[t.i].on));
    if (last && on > last.on && on - last.on <= this.f.tpq / 2 && !this.planSame.has(on)) {
      this.thumbs.of++;
      if (side !== last.side) this.thumbs.alt++;
    }
    this.lastStrike = { side, on };
    this.levels.push({ on, d });
  }
  /** D271: the side the next quick note asks for (the other thumb than the last strike's), or null. */
  thumbNext(): Side | null {
    return this.lastStrike ? (this.lastStrike.side === "left" ? "right" : "left") : null;
  }
  earn(src: ScoreSource, pts: number) {
    if (!pts) return;
    this.score += pts;
    this.earned[src] += pts;
  }
  /**
   * D259, THE REPORT: every note not played exactly (a tap on no note, a wrong one, one only the right
   * way, a miss) where it came, which hand, the lane (and row) touched and asked, how early or late;
   * copied from the result for the owner to send ("I keep failing. Something is not working").
   */
  private diag: string[] = [];
  diagCounts: Record<string, number> = {};
  /** D290: touches the system took back (pointercancel), for the report. */
  cancels = 0;
  diagNote(kind: string, k: number, tick: number, c: Contact | undefined, i: number) {
    this.diagCounts[kind] = (this.diagCounts[kind] ?? 0) + 1;
    if (this.diag.length >= 400) return;
    const f = this.f;
    const bar = barAt(f, tick);
    const beat = (tick - barStart(f, bar)) / this.beat + 1;
    const notes = this.tracks[k]?.notes ?? [];
    let j = i;
    if (j < 0) {
      // A tap on no note: the nearest note to strike, how far off.
      let best = Infinity;
      notes.forEach((n, q) => {
        if (n.ride || (q > 0 && notes[q - 1].on === n.on)) return;
        if (Math.abs(n.on - tick) < best) (best = Math.abs(n.on - tick)), (j = q);
      });
    }
    const n = notes[j];
    const off = n ? Math.round(this.msOf(n.on, tick) * (tick < n.on ? -1 : 1)) : 0;
    // D290: a tap whose note was already taken: by what, and how long before.
    const taken = i < 0 && n?.state === "hit" && n.at !== undefined ? ` · note taken by ${n.via ?? "?"} ${Math.round(this.msOf(Math.min(n.at, tick), Math.max(n.at, tick)))} ms ${n.at <= tick ? "before" : "after"}` : "";
    const touched = c && this.road ? `L${this.laneOfX(c.x, c.w)}${this.arc?.rows ? (c.y >= c.h - PAD_SPLIT ? "lo" : "up") : ""}` : "";
    const asked = n && j >= 0 ? `L${this.lanesOf(k)[j]}${this.arc?.rows ? (this.rowOf(j, k) ? "lo" : "up") : ""}` : "";
    const hand = this.hands ? (k ? " LH" : " RH") : "";
    this.diag.push(`${bar}.${beat.toFixed(1)}${hand} ${kind}${touched ? ` touched ${touched}` : ""}${asked ? ` asked ${asked}` : ""}${n ? ` ${off >= 0 ? "+" : ""}${off}ms` : ""}${taken}`);
  }
  report(r: { right: number; of: number; score: number }): string {
    const counts = Object.entries(this.diagCounts).map(([k, v]) => `${k} ${v}`).join(", ") || "none";
    const head = [
      `${this.f.id} ${this.proto.id} ${this.o.easy ?? "timing"} ${Math.round(this.bpm)} bpm${this.hands ? " both hands" : ""} · sound delay ${this.chip.lag == null ? "as reported" : `${Math.round(this.chip.lag * 1000)} ms`}${this.bt ? " · BLUETOOTH MODE" : ""}`,
      `right ${r.right}/${r.of} score ${r.score}${this.failedAt !== null ? ` crowd left at bar ${barAt(this.f, this.failedAt)}` : ""} · slips ${this.slips} · screen ${Math.round(this.touchW)} px · touches cancelled ${this.cancels}`,
      this.pedalList.length ? `pedals held ${this.pedalList.map((p) => `${p.name} ${Math.round(p.share * 100)}%`).join(", ")}` : "",
      `not exact: ${counts}`,
    ].filter(Boolean);
    return [...head, ...this.diag].join("\n");
  }
}

/** D2009: the first beat on the bar's grid at or after a tick (the bar's start plus whole beats). Pure. */
export function gridBeatAtOrAfter(f: TouchFugue, tick: number, beat: number): number {
  const bar = tick - inBar(f, tick);
  return bar + Math.ceil((tick - bar) / beat - 1e-6) * beat;
}
