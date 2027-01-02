/** One run of play (a game, a lesson, a practice run, LISTEN or a take heard again): builds the game for it, draws it frame by frame, ends it; what it returns undoes it all when play is left. The main screen's effect on `phase`. */
import { safely } from "../../touch/fatal.ts";
import type { Dispatch, MutableRefObject, RefObject, SetStateAction } from "react";
import { tr } from "../../i18n/index.ts";
import { type Frame, rollFoot } from "../../touch/MusicBox.tsx";
import type { Painter } from "../../touch/PlayArea.tsx";
import type { Span } from "../../touch/box-fx.ts";
import { AUTO } from "../../touch/box-variants.ts";
import { BOX_PLAYHEAD, BoxZoom, type ZoomPlan, type ZoomView } from "../../touch/box-zoom.ts";
import type { Chip } from "../../touch/chip.ts";
import { CLEAR, clearOn } from "../../touch/chip/player-clear.ts";
import { forgetDrumStyle, homeFor, setDrumStyle } from "../../touch/drum-library.ts";
import { barAt, barStart, beatOf, type TouchFugue } from "../../touch/fugue.ts";
import { calOffered, loadHardCal, markCalOffered, motionStrikes } from "../../touch/hard-tap.ts";
import type { BtMode } from "../../touch/headphones.ts";
import { laneNotes } from "../../touch/lanes.ts";
import { gameMotion, hardTapDevice } from "../../touch/motion.ts";
import { resetLive } from "../../touch/music-events.ts";
import { ornamentMark } from "../../touch/ornament-play.ts";
import type { MarkNote, Reading } from "../../touch/readings.ts";
import { presetById, recordedVoicesNow, setBacking, setRecordedVoices } from "../../touch/sound.ts";
import { tempoOf } from "../../touch/tempi.ts";
import { setTuning } from "../../touch/tuning.ts";
import { accompaniment, type OtherNote, stepRange } from "../../touch/voice-mode.ts";
import { firstOn, glossLine, type WholeBox } from "../../touch/whole-marks.ts";
import type { ListenView } from "../ListenTransport.tsx";
import { applyLiteDrums, liteDrums } from "../LiteDrums.tsx";
import { popTitle } from "../PlayPop.tsx";
import { type MissShown, paintBasics2, paintCue, paintInstruction } from "../basics/aids2.ts";
import { LensTally } from "../basics/lens.ts";
import { beatFor, type Stage } from "../basics/plan.ts";
import { type BasicsAt, versionAt } from "../basics/runner.ts";
import { cardById, readBest, recordBest } from "../cards.ts";
import { APP } from "../config.ts";
import { earnFeats } from "../feats.ts";
import { nextIn } from "../flow.ts";
import { PreparedLine } from "../game/prepared-line.ts";
import { type BandAudio, isStems, loadRecorded, PLAYER_LIFT_DB, playsPreparedLine, RecordedBand, recordedReady, recordedSeconds, recordedUrl } from "../game/recorded-band.ts";
import { herClock, type HerMap } from "../her-clock.ts";
import { accuracy, passed, type Run, TRACKS } from "../lessons.ts";
import { rateBpm, RECORDED_SOUNDS, scrubX, sectionAt, sectionsOf } from "../listen.ts";
import { liteNextOrder, type LiteState, readLite, recordLite, recordLiteBest, recordLiteSlow, saveLastVoice } from "../lite.ts";
import { MECH } from "../mechanics.ts";
import { paintProto } from "../paint-proto.ts";
import { mineGain, practiceOptions, type PracticeRun, readTools } from "../practice.ts";
import { ProtoGame } from "../proto-game.ts";
import { arrowOf, easyOf, type Platform, type Proto } from "../protos.ts";
import { entriesRound, RepeatDraw } from "../repeat-view.ts";
import { repeatSectionsOf } from "../repeat.ts";
import type { RevealPlan } from "../reveal.ts";
import { keepRun, LabRecorder } from "../run-log/log.ts";
import { judgeSeal, readSeals, recordSeal } from "../seals.ts";
import { beatenFugues, fugueOf, recordFugue, recordPrelude } from "../stages.ts";
import { gains, readMix } from "../takes/myfugue.ts";
import { type Take, TakePlayer } from "../takes/take.ts";
import { tempoMapSpecOf } from "../tempo-map-flag.ts";
import { keptApart, shareOfNormal } from "../tempo-range.ts";
import { isWtcFugue, stepBeat, stepTempi } from "../tempo-steps.ts";
import type { Tier } from "../tiers.ts";
import { recordLesson } from "../tutorial.ts";
import { unlocked } from "../unlock.ts";
import { VERSION } from "../version.ts";
import { Her, HER_FADE, herBuffer } from "../with-her.ts";
import { autoplay } from "./autoplay.ts";
import { BASICS_DRESS, BASICS_STRIP, CADENCE_ROOM, LEGEND_S } from "./box-layout.ts";
import { MINE, type Phase, type Pick } from "./choice.ts";

/** What it is given by the main screen (src/bench/BenchApp.tsx), under the same names. */
export interface PlayTake {
  bas: BasicsAt | null;
  basDrums: MutableRefObject<string[]>;
  basicsDone: (r: ReturnType<ProtoGame["results"]>) => void;
  basJoin: MutableRefObject<{ at: number; y: number; } | null>;
  basMiss: MutableRefObject<MissShown | null>;
  basMisses: MutableRefObject<number>;
  benchNext: (id: string) => string | null;
  boxFloor: 0 | 0.2 | 0.3;
  boxPlan: { bars: number; plan: ZoomPlan; on: boolean; };
  boxRows: (barTicks: number, now: number, zv: ZoomView, bars: number) => { xOf: (tick: number) => number; lift?: ((step: number, midi: number) => number) | undefined; yOf: (step: number) => number; stepAt: (y: number) => number; rowH: number; } | null;
  bpm: number;
  bStage: Stage | undefined;
  btLite: (ctx?: AudioContext | undefined) => boolean;
  chip: MutableRefObject<Chip | null>;
  clearLowest: MutableRefObject<boolean>;
  count: RefObject<HTMLDivElement>;
  f: TouchFugue;
  frame: MutableRefObject<Frame>;
  from: number;
  game: MutableRefObject<ProtoGame | null>;
  glossAt: MutableRefObject<number>;
  glossRef: RefObject<HTMLParagraphElement>;
  hintRef: RefObject<HTMLParagraphElement>;
  hintSeen: string[];
  hm: HerMap | null;
  hp: { record(l: number | null): void; changed: boolean; dismiss: () => void; mode: BtMode; setMode(m: BtMode): void; visual: number; attach(ch: Chip): void; setVisual(v: number): void; btFor(lag: number | null): boolean; };
  keyShown: (k: string) => void;
  kimiko: boolean;
  lag: number | null;
  legendRef: RefObject<HTMLDivElement>;
  lesson: { pl: Platform; n: number; run: Run; } | null;
  listenBacking: MutableRefObject<Take[]>;
  listenBpm: MutableRefObject<number | null>;
  listening: MutableRefObject<Take | null>;
  lsPos: MutableRefObject<number>;
  lsSec: MutableRefObject<string>;
  lsShowName: () => void;
  lstn: MutableRefObject<{ tick: number; voice: number; paused: boolean; fade: boolean; now: number; rate: number; } | null>;
  marks: { whole?: WholeBox | undefined; spans: Span[]; names: string[]; cadences: { on: number; text: string; }[]; ornaments: Map<string, string>; readingMarks: Map<string, MarkNote>; subject: Set<string>; entries: { voice: number; on: number; step: number; }[]; };
  opensTempo: (id: string) => boolean;
  overTakes: MutableRefObject<Take[] | null>;
  paint: MutableRefObject<Painter | null>;
  phase: Phase;
  pick: Pick;
  placeHint: (el: HTMLElement, g: ProtoGame, from: number, ownFade: boolean) => void;
  platform: Platform;
  played: number[];
  playedRate: number;
  practice: MutableRefObject<PracticeRun | null>;
  prelude: boolean;
  prepared: MutableRefObject<() => void>;
  proto: Proto;
  reading: Reading | null;
  recRef: MutableRefObject<LabRecorder | null>;
  revealPlan: RevealPlan | undefined;
  run: Run | undefined;
  seenId: (id: string) => void;
  setCalOffer: Dispatch<SetStateAction<boolean>>;
  setLite: Dispatch<SetStateAction<LiteState>>;
  setLsView: Dispatch<SetStateAction<ListenView | null>>;
  setPaused: Dispatch<SetStateAction<boolean>>;
  setPhase: Dispatch<SetStateAction<Phase>>;
  setWatching: Dispatch<SetStateAction<boolean>>;
  sound: string;
  soundNow: string;
  study: { ranges: { lo: number; hi: number; }[]; } | { ranges?: undefined; };
  subjectMode: boolean;
  tempoWordRef: RefObject<HTMLDivElement>;
  tuning: { id: string; a: number; };
  voice: number;
  watching: boolean;
  zoomBox: (start: number, tps: number) => { bars: number; plan: ZoomPlan; on: boolean; };
}

export function playTake({ bas, basDrums, basicsDone, basJoin, basMiss, basMisses, benchNext, boxFloor, boxPlan, boxRows, bpm, bStage, btLite, chip, clearLowest, count, f, frame, from, game, glossAt, glossRef, hintRef, hintSeen, hm, hp, keyShown, kimiko, lag, legendRef, lesson, listenBacking, listenBpm, listening, lsPos, lsSec, lsShowName, lstn, marks, opensTempo, overTakes, paint, phase, pick, placeHint, platform, played, playedRate, practice, prelude, prepared, proto, reading, recRef, revealPlan, run, seenId, setCalOffer, setLite, setLsView, setPaused, setPhase, setWatching, sound, soundNow, study, subjectMode, tempoWordRef, tuning, voice, watching, zoomBox }: PlayTake) {
  if (phase.kind !== "play" || !chip.current) return;
  // D216, KIMIKO: on her time and at her pitch (equal temperament, her A), her track from the
  // count-in; the player's notes at YOUR VOICE's level; all restored after.
  const ch = chip.current;
  const prac = practice.current;
  // D1295: LISTEN: nobody plays, every voice the band's; begun at `ls.tick` (a jump, or the start).
  const ls = lstn.current;
  // D457: a take listened to: its own span and tempo, nothing judged, nothing kept.
  const lt = listening.current;
  const herBuf = herBuffer(hm);
  if (kimiko && (!hm || !herBuf)) return setPhase({ kind: "title" });
  const clock = hm && herBuf ? herClock(hm, f, from) : undefined;
  if (hm) setTuning("equal", hm.a);
  ch.mine.gain.value = kimiko ? MINE[pick.mine] : mineGain(readTools(f).balance, prac);
  // D219: failing always on (D225: in the lessons from the fourth on); WITH KIMIKO, the game sounds only the player's voice.
  setPaused(false);
  // D344: the friends' backing drums on a piece only (never in a lesson, a drill's click or TOOLS practice).
  if (APP.lite) applyLiteDrums(liteDrums() && !run && !prac);
  // D941: BASICS's beat (plan.ts beatFor): a stage's drums the library's own (ROCK; Act VI the station's sound's, as the
  // game plays them for the piece), set for this take and forgotten after (the player's own choice for the piece kept).
  const bBeat = bStage ? beatFor(bStage) : null;
  for (const id of basDrums.current) if (id !== f.id || bBeat?.kind !== "drums") forgetDrumStyle(id);
  basDrums.current = [];
  if (bStage) {
    setBacking(bBeat?.kind === "drums");
    if (bBeat?.kind === "drums") {
      setDrumStyle(f.id, bBeat.style === "home" ? homeFor(f.id, sound) : bBeat.style);
      basDrums.current = [f.id];
    }
  }
  // D369: the voice played kept for the piece (offered again once it is finished).
  if (APP.lite && !run && !prac && !lt && !ls) saveLastVoice(f.id, voice);
  // D720: MY FUGUE's takes behind (theirs the voices muted in the band).
  const backs = lt ? listenBacking.current : (overTakes.current ?? []);
  // D1129: a piece's own tempo map (its metre changes: the St Anne fugue) in every mode but KIMIKO and BASICS; other maps in the game proper only (D1083).
  const g = new ProtoGame(f, ls ? [ls.voice] : played, ls ? ls.tick : lt ? lt.from : prac ? prac.from : from, proto, { bpm: lt ? (listenBpm.current ?? lt.bpm) : bpm, legato: pick.legato, easy: run?.easy ?? easyOf(proto.id), fail: run ? run.fail : true, her: kimiko, bt: APP.lite ? btLite(ch.ctx) : hp.btFor(lag), scale: false, ...(run ? { until: run.until, wait: run.wait, solo: run.solo, coach: run.coach, demo: watching, guide: !watching && run.proto === "ladder" && lesson?.pl === "mobile", ...(run.click ? { click: run.click } : {}), ...(run.demoStyle ? { demoStyle: run.demoStyle } : {}), ...(run.quiet ? { quiet: run.quiet } : {}), ...(run.tut ?? {}), ...(bStage ? { dress: BASICS_DRESS } : {}) } : {}), reading, ornHint: run ? !!run.ornHint : !hintSeen.includes("ornament"), ...(clock ? { clock } : {}), ...(prac ? practiceOptions(prac) : {}), ...(lt ? { fail: false, until: lt.until, ornHint: false } : {}), ...(backs.length ? { mute: backs.map((t) => t.voice) } : {}), ...(lt && backs.length ? { until: f.length } : {}), ...(!run && !prac && !lt && !watching && !kimiko && !bStage && !ls && !backs.length && repeatSectionsOf(f).length ? { repeat: repeatSectionsOf(f) } : {}), ...(((!run && !prac && !lt && !watching && !backs.length) || tempoMapSpecOf(f.id)?.own) && !kimiko && !bStage && tempoMapSpecOf(f.id) ? { tempoMap: { spec: tempoMapSpecOf(f.id)!, defaultBpm: (opensTempo(f.id) && stepTempi(f.id)?.default) || tempoOf(f.id) } } : {}), ...(ls ? { allBand: true, carry: true, fail: false, ornHint: false, bpm: rateBpm(bpm, ls.rate) } : {}) }, ch);
  // D457: LISTEN: the take as the player's voice.
  if (lt) g.listen = new TakePlayer(lt);
  // D720: MY FUGUE: the other voices' takes, and the mixer (the takes', the band's, the live voice's levels).
  const myFugue = backs.length > 0 || (!!overTakes.current && !lt);
  const mixGains = myFugue ? gains(readMix(f.id, f.voices.length)) : null;
  if (myFugue && mixGains) {
    g.backing = backs.map((t) => new TakePlayer(t));
    g.mix = mixGains;
    g.labGain = mixGains;
  }
  // D485: the game open to the hit-tests (`?dev=1` only).
  // D487: the player's voice never quieter than the others: its lift on the player's own bus, with TOOLS' balance.
  if (!kimiko) ch.mine.gain.value = mineGain(readTools(f).balance, prac) * g.lift * (mixGains && !lt ? (mixGains[played[0] ?? voice] ?? 1) : 1);
  // D1223: CLEAR VOICE as set for the piece (not WITH KIMIKO: her recording is the band); the lowest line keeps its bottom.
  clearLowest.current = played.length === 1 && played[0] === f.voices.length - 1;
  ch.setClear(!kimiko && clearOn(f.id, f.voices.length) ? CLEAR.spec : null, clearLowest.current);
  // D862: and under the TWO HANDS prototype's flag (its live check reads the thumbs held).
  if (APP.dev || (APP.lite && unlocked())) (window as unknown as { __wtgGame?: ProtoGame }).__wtgGame = g;
  const h = hm && herBuf ? new Her(ch, hm) : null;
  if (h && herBuf) h.begin(g, herBuf);
  // For the measurements (the bench's own checks): the game and her playing.
  (globalThis as { __kimiko?: unknown }).__kimiko = h ? { g, her: h, ctx: ch.ctx, map: hm } : undefined;
  const arrows = proto.id === "arrows" ? g.moves.map(arrowOf) : g.cues;
  game.current = g;
  // D477: a new run: the sound's reported events (music-events.ts) start again with its ticks.
  resetLive();
  // D1318: the band as a recording (CAPELLA · RECORDED on the Gloria; recorded-band.ts): at once where it has arrived, else from
  // where the game is when it arrives (the live band until then). Not under KIMIKO, a take, MY FUGUE's takes or a tempo map.
  const rurl = !kimiko && !lt && !backs.length && !tempoMapSpecOf(f.id) ? recordedUrl(f.id, presetById(soundNow).id, g.bpm, ls ? null : played, ch.phone, { mute: g.o.mute }) : null;
  // D1319: a run the recording cannot play (a practice speed, a muted voice) while only the player's instruments are loaded: all of them now.
  if (!rurl && recordedVoicesNow()) {
    setRecordedVoices(null);
    prepared.current();
  }
  if (rurl) {
    const take = (buf: BandAudio | null, late: boolean) => {
      if (!buf || game.current !== g || g.recBand) return;
      g.recBand = new RecordedBand(ch, buf, recordedSeconds(f.id, g.bpm, presetById(soundNow).id), late ? g.tickAt(ch.ctx.currentTime + g.lookS()) : -Infinity);
      if (!ls) ch.mine.gain.value *= 10 ** (PLAYER_LIFT_DB / 20);
      // D1360, D1364: the player's line sung in advance (prepared-line.ts), its own track in the set (until it arrives, the live singer).
      // D1381: only on a sound that plays it prepared; an `also` sound (DDSP STRINGS + YOU) keeps the player's line live over the band.
      if (!ls && isStems(buf) && buf.skip !== null && playsPreparedLine(f.id, presetById(soundNow).id)) g.prepLine = new PreparedLine(ch, buf, buf.skip);
    };
    const ready = recordedReady(rurl, ch.phone);
    if (ready) take(ready, false);
    else void loadRecorded(rurl, ch.ctx, ch.phone).then((b) => take(b, true));
  }
  // D425, THE HARD TAP: each touchdown's strength from the motion sensor (by the calibration kept); none: the strong zone.
  const hardCal = loadHardCal();
  // D506: only with the Lab's hard tap on (MECH.hardTap); off (the game's), the strong zone and no sensor at all.
  if (platform === "mobile" && MECH.hardTap) g.strikes = motionStrikes(gameMotion(), () => hardCal);
  // D425: the calibration offered once, at the start of the first run with accents on a phone whose sensor answers.
  if (platform === "mobile" && !watching && !prac && hardCal.from === "default" && hardTapDevice() && gameMotion().live && !calOffered() && g.asksAccents()) {
    markCalOffered();
    g.pause();
    setCalOffer(true);
  }
  // D220: the game under way, for the bench's own checks (driving the keys in a browser).
  (globalThis as { __bench?: unknown }).__bench = g;
  // D223: drawn with the screen's delay taken in.
  // D376: THE EXPRESSION LAB records every take too (the Lab's log, tagged GLENN, kept with the Lab's RUNS).
  const glennTake = APP.glenn && !watching;
  // D1975: play.html no longer records its runs as takes (the saved performances are retired; only the Lab's GLENN log is kept).
  const rec =
    glennTake && !watching
      ? new LabRecorder(
          g,
          () => ch.heard(),
          {
            app: VERSION,
            at: new Date().toISOString(),
            passage: { piece: f.id, voice, fromBar: barAt(f, from), toBar: barAt(f, Math.max(from, (run?.until ?? f.length) - 1)), bpm, tempoPct: Math.round((100 * bpm) / tempoOf(f.id)), proto: proto.id === "ladder" ? "ladder" : "keys", wait: !!run?.wait, bt: !!g.bt, reading: reading?.id ?? null, sound: soundNow, },
            device: { w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio || 1, ua: navigator.userAgent, lag: ch.lag },
            area: { w: 0, h: 0 },
          },
        )
      : null;
  // D378: a take with Glenn's mechanics (the game's) tagged so; one with MECHANICS: CLASSIC not.
  if (rec && glennTake && MECH.glenn) rec.log.glenn = true;
  let glennKept = false;
  const keepGlenn = (stopped: boolean) => {
    if (!rec || !glennTake || glennKept) return;
    glennKept = true;
    const log = rec.finish(stopped);
    const t = log.result;
    keepRun(log, `${MECH.glenn ? "PLAY" : "CLASSIC"} · ${popTitle(f.id)} · ${presetById(soundNow).name} · ♩ ${Math.round(bpm)}${t ? ` · ${t.right}/${t.of} right · ${t.legato}/${t.legatoOf} joined · ${t.slides} slides` : ""}${stopped ? " · stopped" : ""}`);
  };
  recRef.current = rec;
  // D689, BASICS v2: the take's lens (its pass rule reads it); each miss counted (the help steps), and the move
  // made against the move needed kept for a moment (the aids show them side by side).
  const bs = bStage && bas ? { st: bStage, at: bas } : null;
  if (bs) {
    const bLens = new LensTally(g);
    g.lens = bLens;
    basMisses.current = bs.at.misses;
    g.tap = (e) => {
      bLens.feed(e);
      // D693: a join credited (thumb to thumb, no gap): the bridge lit a moment (6.2).
      if (e.kind === "note" && e.ok && e.legato?.ok) basJoin.current = { at: performance.now(), y: g.lastBySide[e.side]?.y ?? 0 };
      if (!(e.kind === "miss" || (e.kind === "note" && !e.ok))) return;
      basMisses.current += 1;
      if (e.kind === "note" && e.ladder?.steps !== undefined && e.ladder.movedPx !== undefined) {
        const last = g.lastBySide[e.side];
        const made = Math.abs(e.ladder.movedPx) < (e.ladder.needPx ?? 6) ? 0 : Math.sign(e.ladder.movedPx);
        // The touch before: the ring the arrows start from (movedPx is + up; the screen's y runs down).
        const y = last?.y ?? 0;
        basMiss.current = { side: e.side, needed: Math.sign(e.ladder.steps), made, y0: y + e.ladder.movedPx, y, at: performance.now() };
      }
    };
  }
  // D1295: LISTEN's box is drawn from the whole piece: the followed voice's notes before the jump (played), the others' too, then the game's from
  // the jump on (the followed voice is the band's too under allBand: not drawn twice). Built once per build.
  let lsNotes = g.notes;
  let lsOthers = g.others;
  if (ls) {
    const before = laneNotes(f.voices[ls.voice].filter(([on]) => on < ls.tick), beatOf(f).ticks, ls.voice);
    for (const n of before) ((n.state = "hit"), (n.at = n.on));
    lsNotes = [...before, ...g.notes];
    const earlier: OtherNote[] = accompaniment(f, 0, ls.voice).filter((n) => n.on < ls.tick);
    lsOthers = [...earlier, ...g.others.filter((n) => (n.band || n.voice !== ls.voice) && !n.carried)];
    // The jump lands: the output's gate open again just before the new bar (it was faded out for the jump).
    if (ls.fade) {
      ch.jumpIn(g.timeAt(ls.tick) - 0.04, 0.03);
      ls.fade = false;
    }
  }
  paint.current = ls ? (ctx, w, h) => ctx.clearRect(0, 0, w, h) : (ctx, w, h) =>
    g.view(() => {
      paintProto(ctx, w, h, g, marks.subject);
      // D687: BASICS's aids, on in DO, fading over PROVE's first notes.
      if (bs) paintBasics2(ctx, w, h, g, { aids: bs.st.aids, alpha: bs.at.phase === "do" ? 1 : Math.max(0, 1 - g.tracks[0].notes.filter((n) => n.state !== "pending").length / 3), ...(bs.st.side ? { side: bs.st.side } : {}), miss: basMiss.current, join: basJoin.current, beat: beatOf(f).ticks });
      // D941: the cue at its version's bar (a later take, a later entry); the stage's line kept on at the foot meanwhile.
      const cueOn = bs?.st.cue ? (f.bars[(versionAt(bs.st, bs.at.v ?? 0).cueBar ?? bs.st.cue.bar) - 1]?.on ?? 0) : null;
      const cueing = cueOn !== null && g.now >= cueOn && g.now <= cueOn + 3 * f.barTicks;
      if (bs?.st.cue && cueOn !== null) paintCue(ctx, w, h, g, { text: tr(bs.st.cue.text), on: cueOn, off: cueOn + 3 * f.barTicks });
      if (bs && !cueing) paintInstruction(ctx, w, h, tr(bs.st.hint), { top: h * (1 - BASICS_STRIP), bottom: h - rollFoot() - (f.cadences?.length ? CADENCE_ROOM : 0) });
    });
  const b = beatOf(f);
  const auto = { id: 9000, held: null as { id: number; end: number } | null, last: -1 };
  // D377: the box's zoom for this round (its width fixed; its range eased rarely; drawing and touch alike).
  // D1083: the tempo map: the box is sized for the tempo where play begins (no map: g.tps).
  const tpsFrom = g.tps * g.rate(prac ? prac.from : from);
  const box = prac ? zoomBox(prac.from, tpsFrom) : { ...boxPlan, bars: zoomBox(from, tpsFrom).bars };
  const aheadTicks = (1 - BOX_PLAYHEAD) * box.bars * f.barTicks;
  // D399: the opening narrowed only if its way back out falls at a seam of the player's line.
  const zoomer = new BoxZoom(box.plan, prac ? prac.from : from, b.ticks, box.on, tpsFrom, aheadTicks);
  // D2097: the box's lists, the section laid again round its repeat sign while a repeat is taken.
  // D2099: with a first ending in place, the lists as the game has them (its written ornaments signed as the piece's are).
  const rounds = new RepeatDraw({ ...marks, notes: lsNotes, others: lsOthers, arrows }, () => ({
    notes: g.notes,
    others: g.others,
    arrows: proto.id === "arrows" ? g.moves.map(arrowOf) : g.cues,
    ornaments: new Map([...g.ornaments].map(([k, o]) => [k, marks.ornaments.get(k) ?? ornamentMark(o)])),
  }));
  let raf = 0;
  const loop = () => {
    rec?.frame();
    // D1295: LISTEN held (paused): the clock stands, nothing steps or sounds.
    const lsHeld = !!ls && ls.paused;
    const ended = lsHeld ? false : g.step();
    const done = ended;
    const ms = performance.now();
    zoomer.update(g.now, ms, g.tpsNow, aheadTicks, g.rep?.pass === 1 && g.rep.latched ? g.rep : null);
    const zv = zoomer.view(ms);
    frame.current = {
      now: lsHeld ? ls!.tick : g.viewNow,
      tps: g.tpsNow,
      key: bStage ? f.key : g.keyNow(),
      barTicks: f.barTicks,
      beatTicks: b.ticks,
      count: f.voices.length,
      // D377: the range as eased now (the touch rows below the same).
      lo: zv.lo,
      hi: zv.hi,
      bars: box.bars,
      floor: boxFloor,
      ...(zv.from ? { zoomFrom: zv.from, zoomMix: zv.mix } : {}),
      ...(proto.id === "ladder" ? { spill: stepRange(f), ...study } : {}),
      voice: ls ? ls.voice : voice,
      ...(ls ? { listen: true as const } : {}),
      ...rounds.view(g.rep),
      piece: f.id,
      marks: g.marks,
      entryState: entriesRound(new Map(g.entries.map((e) => [`${e.voice}:${e.on}`, e.state])), g.rep, "open"),
      // D208: no bosses in LADDER for now.
      bossFight: proto.id !== "ladder",
      // D359: THE MANUAL's practice room: no points or words rising from the notes, no bursts.
      pops: bs ? [] : g.pops,
      bursts: bs ? [] : g.bursts,
      zone: g.zone,
      // D353: the ornaments performed, drawn over their notes (the overlay).
      performed: g.overlay(),
      // D314: the ornament's first-time hint as one comes; the reading's marks explained at the start.
      banner: g.ornHintOn && g.ornamentNear() ? tr("A SIGN OVER A NOTE: TOUCH IT, THEN SHAKE YOUR THUMB") : undefined,
      // D327: on the two bars the legend stands in the right side bar (SideLegend), off the first subject.
      ...(proto.layout === "bars" ? {} : { legendUntil: from + LEGEND_S * tpsFrom }),
    };
    keyShown(frame.current.key);
    // D1295: LISTEN: where the music is (the scrubber's handle, the bar, the section); the view moves only when a bar or section does.
    if (ls) {
      const at = lsHeld ? ls.tick : Math.max(ls.tick, g.now);
      ls.now = at;
      lsPos.current = scrubX(f, at);
      const bar = barAt(f, at);
      const sec = sectionAt(sectionsOf(f), at)?.name ?? "";
      setLsView((v) => {
        if (v && v.bar === bar && v.section === sec && v.playing === !ls.paused && v.voice === ls.voice && v.rate === ls.rate && v.base === bpm) return v;
        return { bar, section: sec, playing: !ls.paused, voice: ls.voice, named: v ? v.named || (!!sec && sec !== v.section) : false, rate: ls.rate, base: bpm, steps: RECORDED_SOUNDS.has(soundNow) };
      });
      if (sec && lsSec.current !== sec) {
        lsSec.current = sec;
        lsShowName();
      }
    }
    // D442, THE REVEAL: Glenn's word for each new step, from a bar before it to a bar and a half into it.
    if (hintRef.current && proto.layout === "bars" && revealPlan) {
      placeHint(hintRef.current, g, from, true);
      const ahead = revealPlan.steps.find((s) => g.now >= barStart(f, s.bar) - f.barTicks && g.now < barStart(f, s.bar) + 1.5 * f.barTicks);
      if (ahead?.cue && hintRef.current.textContent !== ahead.cue) hintRef.current.textContent = ahead.cue;
      hintRef.current.style.opacity = ahead ? "1" : "0";
    } else if (hintRef.current && proto.layout === "bars") placeHint(hintRef.current, g, from, false);
    if (legendRef.current) legendRef.current.style.opacity = String(Math.max(0, Math.min(1, (from + LEGEND_S * tpsFrom - g.now) / (2 * tpsFrom))));
    // D391: the word in force on the player's line, translated in the side bar (changed only when another word is passed).
    if (glossRef.current && marks.whole) {
      const ws = (marks.whole.lines[0]?.words ?? []).filter((w) => !w.tempo); // D1080: no tempo words
      const wi = firstOn(ws, g.now + 1) - 1;
      if (wi !== glossAt.current || (wi >= 0 && !glossRef.current.textContent)) {
        glossAt.current = wi;
        glossRef.current.textContent = wi >= 0 ? glossLine(ws[wi]) : "";
      }
    }
    if (proto.layout === "bars") g.rows = boxRows(f.barTicks, g.now, zv, box.bars);
    if (rec && g.rows) rec.rows(g.rows.yOf(0), g.rows.rowH);
    if (AUTO) autoplay(g, auto);
    // D249: the centre holds the count-in only; the combo is by the score (paint-proto.ts scoreboard).
    // D379: no big count digit over his demonstration in a tutorial WATCH (it hid the first note and his arrow).
    if (count.current) count.current.textContent = g.countIn() ? String(g.countIn()) : "";
    if (tempoWordRef.current) {
      const word = g.tempoWord() ?? "";
      if (tempoWordRef.current.textContent !== word) tempoWordRef.current.textContent = word;
      tempoWordRef.current.style.opacity = word ? "0.85" : "0";
    }
    if (done) {
      // D376: THE EXPRESSION LAB's take kept.
      keepGlenn(false);
      // D216: a lost run: she fades out over a second; the end: her last chord rings on.
      h?.stop(g.failedAt !== null ? HER_FADE.fail : HER_FADE.end);
      game.current = null;
      paint.current = null;
      if (ls) {
        // D1295: LISTEN to its end: back to the selection; nothing recorded, nothing judged.
        lstn.current = null;
        setLsView(null);
        setPhase({ kind: platform === "mobile" ? "home" : "title" });
        return;
      }
      if (prac) {
        if (prac.fromListen) {
          // D1295: PLAY FROM HERE's unscored run to its end: back to the selection (nothing kept).
          practice.current = null;
          setPhase({ kind: platform === "mobile" ? "home" : "title" });
          return;
        }
        // D326: a practice run keeps nothing (no grade, no best, no retuned delay): again at once (LOOP), else home. D1975: no TOOLS panel any more.
        if (prac.loop) return void setPhase({ kind: "play" });
        practice.current = null;
        setPhase({ kind: "home" });
        return;
      }
      if (lt) {
        // D457: a take listened to its end: back to its fugue's saved performances.
        listening.current = null;
        listenBacking.current = [];
        setPhase({ kind: platform === "mobile" ? "home" : "title" });
        return;
      }
      const r = g.results();
      // D314: an ornament shaken: its first-time hint is done.
      if (r.shakes.hit > 0 && !run) seenId("ornament");
      // D299's retune of a Bluetooth delay after each run: D494, gone (the delay stays as the player tapped it).
      if (bs) {
        // D689, BASICS v2: on success the next phase or idea; else the help earned, and the same take again.
        basicsDone(r);
      } else if (lesson && watching) {
        // D280: the demonstration over: now the player, guided.
        setWatching(false);
        setPhase({ kind: "talk", lines: [{ text: "Now you. A thumb on the bars shows where each note lands, and which thumb." }], next: "play" });
      } else if (lesson) {
        // A lesson passed (its rule: by default the share right, a stray strike half a note) goes on; else once more.
        const l = TRACKS[lesson.pl][lesson.n];
        const ok = passed(l, r);
        recordLesson(lesson.pl, l.id, accuracy(r), ok);
        // D282: a step not passed says what fell short, in numbers.
        setPhase({ kind: "talk", lines: ok ? l.praise : [...l.again, ...(l.short ? [{ text: l.short(r) }] : [])], next: ok ? "advance" : "again" });
      } else if (APP.lite) {
        // D237: the minimal page keeps only the pieces finished (its own key), nothing of the bench's.
        // D264: nothing to unlock (all open): the piece kept as finished, no toast.
        // D356, D1480: a WTC fugue played under 85% of the tempo PLAY plays today (was: at SLOW): kept as finished, its grade and score apart (never its best, never what opens the tempo).
        const apart = keptApart(isWtcFugue(f.id), shareOfNormal(f.id, playedRate));
        // D376: THE EXPRESSION LAB's runs (Glenn's judging) never touch play.html's progress or bests.
        if (!APP.glenn) recordLite(f.id, r.failedBar !== null, platform === "mobile", apart ? undefined : r.grade);
        const opened: Tier[] = [];
        // D268: a whole piece finished: its final score against the best.
        const whole = r.failedBar === null && from === 0 && !APP.glenn;
        const best = whole ? (apart ? recordLiteSlow(f.id, r.grade, r.sheet.final) : recordLiteBest(f.id, r.sheet.final, played[0] ?? voice)) : null;
        // D356: the tempo played, on the result.
        const tempo = opensTempo(f.id) ? { beat: stepBeat(f.id, bpm), pct: Math.round(playedRate * 100), apart } : undefined;
        // D308: read after the best score is kept (the cards show it; it was read before, so they did not until a reload).
        setLite(readLite());
        setPhase({ kind: "result", ...r, best, seal: null, tempo, opened, next: nextIn(liteNextOrder(f.id, platform === "mobile"), f.id) });
      } else {
        // D214: SUBJECT's grade is not any one voice's.
        if (r.failedBar === null && !subjectMode) recordBest(f.id, played, r.grade);
        // D229: a prelude reached to its end is beaten: its fugue unlocked (no seal, no feats: those are the fugues').
        if (prelude) {
          const won = recordPrelude(f.id, r.grade, r.failedBar !== null);
          setPhase({ kind: "result", ...r, seal: null, stage: { won, fugue: fugueOf(f.id) }, next: benchNext(f.id) });
          return;
        }
        // D196: the fugue's seal, judged over the whole run.
        const card = cardById(f.id);
        const seal = card
          ? judgeSeal(card, { f, tracks: subjectMode ? played.map((v) => ({ voice: v, notes: g.tracks.flatMap((t) => t.notes).filter((n) => n.voice === v).sort((a, c) => a.on - c.on) })) : g.tracks.map((t) => ({ voice: t.voice, notes: t.notes })), entries: g.entries, beat: b.ticks, grade: r.grade, tuning: tuning.id, whole: from === 0 && r.failedBar === null })
          : null;
        if (seal?.earned) recordSeal(f.id, played);
        // D232: a Book I fugue beaten (whole, to its end) is kept; the tiers it opened toasted (before the feats, which remember it too).
        const opened = recordFugue(f.id, r.grade, r.failedBar !== null, from === 0);
        // D224: the feats, judged over the run and what is kept.
        const feats = earnFeats({ piece: f.id, mode: proto.id, whole: from === 0 && r.failedBar === null, ...r, strettos: g.strettoState.filter((s) => s === "cleared").length, her: !!h, tuning: hm ? "equal" : tuning.id }, readBest(), readSeals(), [...beatenFugues()]);
        setPhase({ kind: "result", ...r, her: !!h, seal: card && seal ? { kind: card.seal.kind, ...seal } : null, feats, opened, next: benchNext(f.id) });
      }
      return;
    }
    raf = requestAnimationFrame(turn);
  };
  // D2172: a fault in the loop froze the game without a word: the error screen.
  const turn = safely(loop);
  raf = requestAnimationFrame(turn);
  return () => {
    cancelAnimationFrame(raf);
    // D376: a take left before its end (QUIT, back to the cards) kept as stopped.
    keepGlenn(true);
    recRef.current = null;
    g.stopAll();
    h?.stop();
    if (hm) setTuning(tuning.id, tuning.a);
    ch.mine.gain.value = 1;
    ch.setClear(null);
    game.current = null;
    paint.current = null;
    if (count.current) count.current.textContent = "";
    // D1295: LISTEN left (not a jump's rebuild): the output's gate open again, whatever fade was under way.
    if (ls && !lstn.current) ch.jumpIn(ch.ctx.currentTime, 0.01);
  };
}
