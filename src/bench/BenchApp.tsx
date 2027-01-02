import "./drum-presets-link.ts";
import { bandFor, loadRecorded, recordedFailed, recordedUrl } from "./game/recorded-band.ts";
import { setRecordedVoices } from "../touch/sound.ts";
/**
 * The testbench (D170; D175; D178; D179-D180): prototypes of the instrument tried on the game itself,
 * judged. ⚙ chooses the prototype (protos.ts), the piece (D192: a wheel of the fugues' cards,
 * FuguePicker.tsx), the ensemble
 * (sound.ts), the tuning (tuning.ts) and the sound's delay; the title the voice and where to start; ?
 * says how each is played. Each prototype lays the screen out its own way. A computer's keys and a MIDI
 * keyboard play too. D219: a phone's modes LADDER and SUBJECT, each WITH KIMIKO ISHIZAKA as a switch
 * (her recording the only accompaniment, the player's voice on its own sound); failing always on; TUNING
 * and LAB folded into one button each; every mode's rules drawn (ModeDiagram.tsx).
 * D233: opens on HOME (Home.tsx); the platform guessed from the pointer (home.ts; ⚙ PLAY ON overrides
 * it); the title card trimmed (the piece, the stage, the voices, PLAY; ⚙ ? and LEARN as icons); no
 * levels, no LAB; SOUND folded; WITH KIMIKO an unlockable (the feat KIMIKO ISHIZAKA); MIDI CONTROLLER
 * offered while a MIDI input is connected.
 * D237: streamlined: a piece chosen opens a small pop-up over the cards (its formal title, the voice,
 * ▶ PLAY straight into the count-in); CONTINUE and ▶ NEXT start at once; the result is the grade, the
 * score, AGAIN, NEXT and ✕. The tutorial's entry points only with `?dev=1`. The minimal page for
 * friends (play.html, `APP.lite`): the card grid (LiteGrid.tsx) instead of HOME, the platform as
 * detected, its own progress (lite.ts), ⚙ with the volume, the sound's delay and (phone only) the interface.
 */
import { keyWordsIn, lang, partKey, setLang, tr, type Lang } from "../i18n/index.ts";
import { ornamentMark, ornamentsOf } from "../touch/ornament-play.ts";
import { BachTalk } from "./Bach.tsx";
import { TRACKS, type Line, type Run } from "./lessons.ts";
import { answer, askFirst, nextLesson, skipLesson, triesAt } from "./tutorial.ts";
import { LessonMap, PlayedBefore } from "./LessonMap.tsx";
import { tempoOf } from "../touch/tempi.ts";
import { presetById, setBacking, setPreset } from "../touch/sound.ts";
import { soundFor } from "../touch/piece-sound.ts";
import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { LegendMap } from "./LegendMap.tsx";
import { builds } from "./journey.ts";
import { floorOf, ladderGeometry, MusicBox, rollRect, inkOf, type Frame } from "../touch/MusicBox.tsx";
import { ListenMap, ListenSides, type ListenView } from "./ListenTransport.tsx";
import { playFrom, prevSectionTick, nextSectionTick, scrubX, sectionsOf, rateBpm, RECORDED_SOUNDS } from "./listen.ts";
import { chromaLiftPx, signatureOf } from "../touch/chroma.ts";
import { saveGuitarTilt, saveNewMech, saveSynth } from "./new-mech.ts";
import { handsOf } from "../touch/synth-hands.ts";
import { tempoMapSpecOf } from "./tempo-map-flag.ts";
import { RepeatKey } from "./RepeatKey.tsx";
import { keepPendingScene, takePendingScene, type TestScene } from "./test-scenes.ts";
import { askTilt } from "./guitaring.ts";
import { BOXV, variantRows } from "../touch/box-variants.ts";
import { BOX_PLAYHEAD, BOX_PX, aheadBars, chooseBars, initialRange, planZoom, ZOOM, type ZoomView } from "../touch/box-zoom.ts";
import { MECH } from "./mechanics.ts";
import { PlayArea, type Painter, type ThumbEvents } from "../touch/PlayArea.tsx";
import { loadDrums, Panel, Tapper } from "../touch/Panels.tsx";
import { stageMode as stageBgMode } from "../touch/stage-bg.ts";
import { canonsMode } from "../touch/canon-ribbon.ts";
import { sfxOn } from "../touch/world-sfx.ts";
import { Home } from "./Home.tsx";
import { detectedPlatform, platformOf, type PlatformPref } from "./home.ts";
import { keepBtLag, useHeadphones } from "./Headphones.tsx";
import { BtWarn, btWarnNow } from "./BtWarn.tsx";
import { RouteNotice, useRoute } from "./RouteWatch.tsx";
import { latOfSetup } from "../touch/route.ts";
import { Chip, openingOf, voicing, type Sounding } from "../touch/chip.ts";
import { barAt, beatOf, fugueById, keyAt, keyName, cadenceName, everyNote, loadAnyPiece, loadPiecePair, pieceReady } from "../touch/fugue.ts";
import { showFamilies } from "../touch/voice-inks.ts";
import { arcOf } from "./arc.ts";
import { laneNotes } from "../touch/lanes.ts";
import { setTuning } from "../touch/tuning.ts";
import { accompaniment, startTick, stepRange, subjectMarks, entrySpans } from "../touch/voice-mode.ts";
import { ProtoGame, type KeyPress } from "./proto-game.ts";
import { forgetFailures } from "../touch/sampled.ts";
import { useScreenLit } from "./screen-lit.ts";
import { lineKey, subjectLine } from "./subject-line.ts";
import { FuguePicker } from "./FuguePicker.tsx";
import { resolveTuning, tuningPrefOf, type TuningPref } from "../touch/instrument-tuning.ts";
import { SideHint, SideLegend } from "./SideNotes.tsx";
import { wholeBox } from "../touch/whole-marks.ts";
import { herMap } from "./her-clock.ts";
import { herState, loadHer, releaseHer } from "./with-her.ts";
import { cardById } from "./cards.ts";
import { herUnlocked, locked, paired, preludeOf, stageMode } from "./stages.ts";
import { Achievements } from "./Achievements.tsx";
import { APP } from "./config.ts";
import { nextIn } from "./flow.ts";
import { HearSubject, type Performed } from "./HearSubject.tsx";
import { applyDrumPreset, applyLiteDrums, forgetDrumPreset, liteDrums } from "./LiteDrums.tsx";
import { homeFor, setDrumStyle } from "../touch/drum-library.ts";
import { ornamented } from "./hear-sound.ts";
import { markOf, playReading, readingsOf, type MarkNote } from "../touch/readings.ts";
import { ACTS, ACTS_READY, FINALE, beatFor, stagePassed as basicsPassed, type Stage } from "./basics/plan.ts";
import { basicsRun, nextAt, stageOf, type BasicsAt } from "./basics/runner.ts";
import { type MissShown } from "./basics/aids2.ts";
import { BasicsHost, type HostView } from "./basics/BasicsHost.tsx";
import { ClipSound, clipScore } from "./basics/clip-sound.ts";
import { glennShown } from "./glenn-host.ts";
import { filmOf } from "./films.ts";
// Code audit, Phase 2: Glenn's film is the developer view's, so its code is fetched only when a film is opened.
const GlennFilm = lazy(() => import("./GlennFilm.tsx").then((m) => ({ default: m.GlennFilm })));
import { LabRecorder } from "./run-log/log.ts";
import { LITE_HINT, forgetLastVoice, litePlatform, readLite, soundUnlocked, startHere, writeLite } from "./lite.ts";
import { LiteGrid } from "./LiteGrid.tsx";
import { HowTo, type ClipNote } from "./HowTo.tsx";
import { oneLine } from "../touch/one-line.ts";
import { Intro } from "./Intro.tsx";
import { InstallHint } from "./InstallHint.tsx";
import { INTRO_LOAD_WAIT_MS, INTRO_PRESET, introPitches, playIntro, type IntroPlaying } from "./intro-sound.ts";
import { unlocked } from "./unlock.ts";
import { UPRIGHT_QUERY } from "./Sideways.tsx";
import { stepTempi } from "./tempo-steps.ts";
import { bpmAtRate, forgetRate, hasTempoRange, nearestStep, rangeOf, rateOfBpm, readRates, usesSteps } from "./tempo-range.ts";
import { setPlayedTempo } from "../touch/played-tempo.ts";
import { practiceRun, readTools, type PracticeRun, type ToolsState } from "./practice.ts";
import { tt } from "./tools-i18n.ts";
import { tierCards } from "./tiers.ts";
import { bookCards } from "./cards.ts";
import { btAuto, latencyOf, setupKey } from "../touch/headphones.ts";
import { askMotion } from "../touch/motion.ts";
import { HardTapCalibrate } from "../touch/HardTapPanel.tsx";
import { RegistrationStops } from "../touch/RegistrationStops.tsx";
import { ConsortStops } from "../touch/ConsortStops.tsx";
import { hasConsortStops } from "../touch/consort-stops.ts";
import { type Take } from "./takes/take.ts";
import { clearStopChanges, hasStops, voicePatch } from "../touch/registration.ts";
import { CLEAR, clearOffered, clearOn, setClearOn } from "../touch/chip/player-clear.ts";
import { dynamic, offered, protoById, roadAlone, takesHer, type Platform } from "./protos.ts";
import { VoiceLegend } from "./main-screen/VoiceLegend.tsx";
import { BASICS_STRIP, TUT_FLOOR, ZOOM_NOTES, ZOOM_ROWS } from "./main-screen/box-layout.ts";
import { DEFAULT, DEFAULT_SOUND, HER_SOUND, HER_SOUND_KEY, HINTS_KEY, LAG_KEY, LITE_TUNING_KEY, load, type Phase, type Pick, PICK_KEY, PLATFORM_KEY, sane, save, saveSessionLag, sessionLag, sessionLagSetup, SOUND_KEY, TUNING_KEY } from "./main-screen/choice.ts";
import { liteTitle } from "./main-screen/words.ts";
import { playTake } from "./main-screen/play-take.ts";
import { resultScreen } from "./main-screen/result-screen.tsx";
import { settingsScreen } from "./main-screen/settings-screen.tsx";
import { workshopSettings } from "./main-screen/workshop-settings.tsx";
import { pauseScreen } from "./main-screen/pause-screen.tsx";
import { titleCard } from "./main-screen/title-card.tsx";
import { selectionScreen } from "./main-screen/selection-screen.tsx";
import { listenToMidi } from "./main-screen/midi-input.ts";
import { listenToKeys } from "./main-screen/computer-keys.ts";

export function BenchApp() {
  // D233: the game opens on HOME.
  const [phase, setPhase] = useState<Phase>({ kind: "home" });
  /** D357: the phase as the stop row reads it (a stop change made while playing is kept with its bar). */
  const phaseRef = useRef<Phase["kind"]>("home");
  // D499c (main board; the owner, a third time: the score screen "still looks ugly and doesn't encompass the whole
  // screen, instead being compressed into the upper part"): the result's content is scaled to fill the screen it owns
  // (zoom, the largest that fits 94% of the height and 96% of the width, 1 to 2), re-fitted on every resize and turn.
  const resultBody = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = resultBody.current;
    if (!el) return;
    const fit = () => {
      const box = el.parentElement;
      if (!box) return;
      el.style.zoom = "1";
      el.style.minHeight = "0px";
      const cs = getComputedStyle(box);
      const availH = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const availW = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      // The content's own width (its widest block), not the body's 100%.
      const w = Math.max(1, ...[...el.children].map((c) => (c as HTMLElement).offsetWidth));
      const h = el.scrollHeight;
      if (h < 1) return;
      const z = Math.floor(Math.max(1, Math.min(2, (availH * 0.94) / h, (availW * 0.96) / w)) * 100) / 100;
      el.style.zoom = String(z);
      // The blocks spread over the whole height: the body as tall as the screen (in its own zoomed px).
      el.style.minHeight = `${Math.floor((availH * 0.96) / z)}px`;
    };
    fit();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(fit) : null;
    ro?.observe(el.parentElement ?? el);
    window.addEventListener("resize", fit);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", fit);
    };
  });
  // D357: a run begins: the stop changes of the last one forgotten (registration.ts stopChanges).
  useEffect(() => {
    if (phase.kind === "play") clearStopChanges();
  }, [phase.kind]);
  /** Where the panels (⚙, ?, ACHIEVEMENTS, the LESSON MAP) close to: HOME or the title card they were opened from. */
  const origin = useRef<"home" | "title">("home");
  if (phase.kind === "home" || phase.kind === "title") origin.current = phase.kind;
  const back = () => setPhase({ kind: origin.current });
  // D237: the minimal page keeps no pick (it opens on its grid; Prelude 1 its first card).
  const [pick, setPickRaw] = useState<Pick>(() => sane(APP.lite ? { ...DEFAULT, piece: startHere(litePlatform() === "mobile"), voice: -1 } : load(PICK_KEY, DEFAULT)));
  const setPickNow = (p: Partial<Pick>) =>
    setPickRaw((cur) => {
      // A new piece starts at its own tempo (D184; the slider moves it after).
      const next = sane({ ...cur, ...p, ...(APP.lite ? { share: 0, her: false } : {}) });
      if (!APP.lite) save(PICK_KEY, next);
      return next;
    });
  // D1054: a new piece is taken up once its notes are in (the browser build fetches each piece's notes when it is first wanted;
  // prefetchPieces has usually brought them already, and the piece's pair, which sane() may choose instead, comes with it).
  const [fetching, setFetching] = useState(false);
  const setPick = (p: Partial<Pick>, then?: () => void) => {
    if (p.piece === undefined || pieceReady(p.piece)) return void (setPickNow(p), then?.());
    // Not yet fetched (a slow connection, a tap before prefetchPieces got there): a see-through shield takes the taps meanwhile,
    // so the old piece's PLAY cannot be pressed while the new one is on its way.
    setFetching(true);
    void loadPiecePair(p.piece)
      // Not to be had (no connection, and never opened before): the piece in hand stays.
      .then(() => (setPickNow(p), then?.()), () => undefined)
      .then(() => setFetching(false));
  };
  // D237, the minimal page: its own progress, instruction lines seen and volume (lite.ts).
  const [lite, setLite] = useState(readLite);
  // D239: the bench shows the first game's one-line rule per mode too (START plays at once: no other place to read it).
  const [benchSeen, setBenchSeen] = useState<string[]>(() => load<string[]>(HINTS_KEY, []));
  // D260: on the minimal page the headphones' delay lasts for the visit only (a phone does not tell the
  // speaker from headphones: a delay tapped once stayed on without them, and every note was judged late:
  // the owner: "headphone delay was on even though I have no headphones on, that's maybe why I was failing").
  const [lag, setLagRaw] = useState<number | null>(() => (APP.lite ? sessionLag() : load<number | null>(LAG_KEY, null)));
  /** D308: a delay tapped since the page loaded (one restored from the visit is not, for BLUETOOTH MODE's AUTO). */
  const lagFresh = useRef(false);
  const applyLag = (l: number | null) => {
    setLagRaw(l);
    if (APP.lite) {
      lagFresh.current = l !== null;
      saveSessionLag(l, setupKey(chip.current ? latencyOf(chip.current.ctx) : undefined));
    }
    else save(LAG_KEY, l);
    if (chip.current) chip.current.lag = l;
  };
  // D223: a delay tapped is kept for the listening setup it was tapped with (not on the minimal page).
  const setLag = (l: number | null) => {
    applyLag(l);
    if (!APP.lite) hp.record(l);
    // D381: on play.html nothing asked any more. D494: nothing kept to be given back by itself (no book).
    else route.tapped();
    // D299: a Bluetooth delay kept on the device, to be offered again (never applied by itself).
    keepBtLag(l);
  };
  const [chosen, setChosen] = useState<Record<string, string>>(() => load<Record<string, string>>(SOUND_KEY, {}));
  // D1480: the tempo rate chosen for each piece (tempo-range.ts: a share of the tempo PLAY plays today), kept on the device (D351's three steps before).
  const [tempoRates, setTempoRates] = useState<Record<string, number>>(readRates);
  const [herSound, setHerSoundRaw] = useState<string>(() => load<string>(HER_SOUND_KEY, HER_SOUND));
  // D327: ⚙ TUNING: INSTRUMENT DEFAULT (the sound's own, instrument-tuning.ts) or a temperament at a pitch; applied below, once the sound is known.
  const [tuningPref, setTuningPrefRaw] = useState<TuningPref>(() => tuningPrefOf(load<unknown>(APP.lite ? LITE_TUNING_KEY : TUNING_KEY, null)));
  const changeTuning = (p: TuningPref) => {
    setTuningPrefRaw(p);
    save(APP.lite ? LITE_TUNING_KEY : TUNING_KEY, p);
  };
  useEffect(() => {
    // D344: the friends' DRUMS (a backing track, off by default) on play.html; the full pages' as before.
    if (APP.lite) applyLiteDrums();
    else loadDrums();
  }, []);
  // D233: the MIDI inputs connected (MIDI CONTROLLER offered while there is one).
  const [midi, setMidi] = useState<string[]>([]);
  // D182: mobile or computer. D233: guessed from the pointer (a finger and no hover: the phone's), ⚙ PLAY ON overrides it.
  const [detected] = useState(detectedPlatform);
  const [pref, setPrefRaw] = useState<PlatformPref>(() => load<PlatformPref>(PLATFORM_KEY, "auto"));
  // D263: the minimal page its own (⚙ PLAY ON, kept apart from the bench's).
  const platform = APP.lite ? litePlatform() : platformOf(pref === "mobile" || pref === "computer" ? pref : "auto", detected);
  // D343: play.html for the friends (Book I, no TOOLS, the fewest choices) unless unlocked on this device (unlock.ts); the bench always full.
  const [full] = useState(() => !APP.lite || unlocked());
  const setPref = (p: PlatformPref) => {
    setPrefRaw(p);
    save(PLATFORM_KEY, p);
  };
  // D225: Herr Bach's HAVE YOU PLAYED BEFORE?, right after opening, until answered on this platform.
  // D237: only with `?dev=1` (the tutorial withdrawn for now), never on the minimal page.
  const [asking, setAsking] = useState(() => APP.dev && !APP.lite && askFirst(platform));
  const [note, setNote] = useState("");
  // D192: the fugue wheel. D233: opened from HOME (CHOOSE PIECE); a piece chosen goes to its title card.
  const [wheel, setWheel] = useState(false);
  // D188: a lesson with Herr Bach plays its own passage, on EASY at the lesson's level.
  // D225: a lesson of a platform's track (TRACKS), in its own mode.
  const [lesson, setLesson] = useState<{ pl: Platform; n: number; run: Run } | null>(null);
  // D280: the tutorial's demonstration under way (the game plays the step, the thumbs shown).
  const [watching, setWatching] = useState(false);
  /** D457: a take being listened to (LISTEN), for the run being made. */
  const listening = useRef<Take | null>(null);
  /** D720, MY FUGUE: the starred takes heard with the take listened to (LISTEN TO MY FUGUE), at the set's tempo; or under a voice being recorded (RECORD). */
  const listenBacking = useRef<Take[]>([]);
  const listenBpm = useRef<number | null>(null);
  /** D1295: LISTEN (phase 1, the developer view): the game played by itself, the thumbs' columns the transport. `tick`: where the next build begins; `now`: where the music is. */
  const lstn = useRef<{ tick: number; voice: number; paused: boolean; fade: boolean; now: number; rate: number } | null>(null);
  const [lsView, setLsView] = useState<ListenView | null>(null);
  const lsPos = useRef(0);
  const lsNameT = useRef(0);
  const lsSec = useRef("");
  const overTakes = useRef<Take[] | null>(null);
  /** D457: the run just finished, as a take not yet saved (the score card's SAVE); then what saving said. */
  const practice = useRef<PracticeRun | null>(null);
  const recRef = useRef<LabRecorder | null>(null);
  // D689, BASICS v2 (design studio): where the tutorial is (act, stage, DO or PROVE, the misses, the tempo
  // notches), and what it shows between the takes (Glenn's card, a clip, a hint).
  const [bas, setBas] = useState<BasicsAt | null>(null);
  const [hostView, setHostView] = useState<HostView | null>(null);
  const basMiss = useRef<MissShown | null>(null);
  const basJoin = useRef<{ at: number; y: number } | null>(null);
  const basMisses = useRef(0);
  // D941: the pieces BASICS set a drum style for (forgotten at the next start).
  const basDrums = useRef<string[]>([]);
  const bStage = bas ? stageOf(bas) : undefined;
  const bRun = useMemo(() => (bas && bStage ? basicsRun(bStage, bas.phase, bas.notches, bas.v ?? 0) : undefined), [bas?.act, bas?.stage, bas?.phase, bas?.notches, bas?.v]);
  const run = lesson?.run ?? bRun;
  const f = fugueById(run?.piece ?? pick.piece);
  // D1096: a big chorus's colours by family while it is the piece shown (voice-inks.ts); every other piece sets none.
  showFamilies(f.families);
  // D229: a prelude on HIGHWAY (a phone's five lanes, a computer's keys), a fugue in the mode chosen.
  // D237: the minimal page: a phone's prelude on HIGHWAY, its fugue on LADDER; a computer's both on HIGHWAY (keys).
  const proto = protoById(run ? run.proto : stageMode(f, platform, APP.lite ? (platform === "computer" ? "keys" : "ladder") : offered(pick.proto, platform, midi.length > 0)));
  const prelude = !run && f.kind === "prelude";
  // D342: THE MANUAL's lessons on the box (their aids are drawn over it).
  const from = run ? run.from : startTick(f, pick.share);
  const voice = run ? run.voice : pick.voice;
  // D216, KIMIKO (D219: WITH KIMIKO ISHIZAKA, a switch in LADDER and SUBJECT): the player over Kimiko
  // Ishizaka's recording, the game on her time; only where she is timed (whatever pieces
  // data/recordings/ishizaka-ticks.json holds); her track let go when the switch or the piece is left.
  // D233: once unlocked (the feat KIMIKO ISHIZAKA: all 24 Book I fugues beaten).
  const unlockedHer = useMemo(() => !APP.lite && herUnlocked(), [phase.kind]);
  const herHere = unlockedHer && takesHer(proto.id) && !run && !!herMap(f.id);
  const kimiko = herHere && pick.her;
  const hm = kimiko ? herMap(f.id) : null;
  // D219: the sound playing: WITH KIMIKO, the player's voice's own (TRAVERSO unless changed in ⚙ SOUND).
  // D265's lock (a piece's own sound until an A or S) lifted by D327; play.html locks again until B on the fugue (D463, below).
  // D342 (the owner's decision 4): a lesson sounds on the instrument that makes its rudiment audible (D369: Parts 0–II the piano).
  // D351, D356: each tempo step once had its own sound (tempo-steps.ts). D434 (the owner: "keep each fugue own sound at
  // every tempo"): the piece's own sound, or the one the player chose for it, at every step.
  const soundAt = (id: string) => {
    // D463 (design studio; the owner: "friends can change the sound after earning B on the fugue"): the
    // friends' choice on the selection's SOUND counts once that fugue has a B or better (D417's unlock).
    const mine = full ? chosen : Object.fromEntries(Object.entries(chosen).filter(([p]) => soundUnlocked(p, lite)));
    return soundFor(id, mine, DEFAULT_SOUND);
  };
  const sound = bStage ? (bStage.sound ?? "pianoSampled") : soundAt(f.id);
  const soundNow = kimiko ? herSound : sound;
  // D1480 (D1460's design, the owner: "Yes about tempo work"): every piece with a tempo record has the TEMPO slider on its card:
  // a rate over the tempo PLAY plays today (tempoOf), from 40% to up to 200%, in steps of 5% (tempo-range.ts). D351's three steps
  // (SLOW · DEFAULT · FAST) remain for the pre-made sounds (a recording per step), which pick the nearest step to the rate.
  // D863: leaving a piece forgets its rate. D594: a piece that opens on FAST has that tempo as its centre (tempoOf).
  const opensTempo = (id: string) => APP.lite && hasTempoRange(id);
  const premade = !run && usesSteps(sound);
  const rate = opensTempo(f.id) && !run ? (tempoRates[f.id] ?? 1) : 1;
  const tempoCentre = tempoOf(f.id);
  const steppedNow = premade && !!stepTempi(f.id) ? nearestStep(f.id, tempoCentre, rate) : null;
  const bpm = run ? run.bpm : steppedNow ? steppedNow.bpm : bpmAtRate(tempoCentre, Math.max(rangeOf(f.id).min, Math.min(rangeOf(f.id).max, rate)));
  // The rate the run really has over the centre (a pre-made sound's step, else the stop chosen): what the 85% rule and the result read.
  const playedRate = run ? 1 : steppedNow ? rateOfBpm(tempoCentre, steppedNow.bpm) : rate;
  // D1480 (the audit): the drummer, the textures, the canon ribbon, the morph and the world's sfx read the played tempo, not tempoOf.
  const playedBefore = useRef<string | null>(null);
  if (playedBefore.current && playedBefore.current !== f.id) setPlayedTempo(playedBefore.current, null);
  setPlayedTempo(f.id, bpm);
  playedBefore.current = f.id;
  // D272: on play.html a fugue is played by its chosen reading (D274: at the recordings' tempo, never the
  // book's: the owner, "fugues should not be too fast").
  // D282: a tutorial step may name its reading.
  // D369: the friends too play the reading chosen on HEAR THE SUBJECT (D344's for the fugue until they choose).
  // D373: a tutorial step's own marks (its reading, placed on the passage's notes).
  // D385: on the piano BUSONI's whole-piece reading is the default where it exists (readings.ts bestReading).
  // D393: only BUSONI's, on every instrument, (always on, D1255).
  // D1187: a prelude too where it has a reading (WTC II/1's PERIOD RULES); playReading is null for every other prelude.
  // D462: the fugue's world behind the box (stage-bg.ts): FULL, QUIET or OFF.
  const [stageBg, setStageBg] = useState(stageBgMode);
  // D970: the canons' rolling ribbon, MORPH (the default) or OFF.
  const [canons, setCanons] = useState(canonsMode);
  const [sfx, setSfx] = useState(sfxOn);
  // D1223, CLEAR VOICE: the player's line a little more distinct (chip/player-clear.ts), by piece; re-read on a change.
  const [, setClearTick] = useState(0);
  const reading = run?.tut?.reading ? run.tut.reading : run?.reading ? ((readingsOf(run.piece).find((x) => x.id === run.reading) ?? null)) : APP.lite && !run ? playReading(f.id, soundNow) : null;
  // D327: the tuning in force: the sound's own (INSTRUMENT DEFAULT) or the one chosen; the samples retuned by tuning.ts hz() (sampled.ts rateFor).
  // D379: a tutorial step's own temperament (the fugue track's comparison), at the baroque A.
  const tuning = run?.tuning ? { id: run.tuning, a: 415 } : resolveTuning(tuningPref, soundNow, f.id);
  useEffect(() => {
    // (WITH KIMIKO her pitch is set while she plays; this one put back after.)
    if (phase.kind !== "play" || !hm) setTuning(tuning.id, tuning.a);
  }, [tuning.id, tuning.a]);
  const setSound = (id: string) => {
    if (kimiko) {
      setHerSoundRaw(id);
      save(HER_SOUND_KEY, id);
    } else {
      const next = { ...chosen, [f.id]: id };
      setChosen(next);
      save(SOUND_KEY, next);
    }
  };
  // D863: a piece's settings last only while it is the piece chosen (the owner: "the selections of sounds and
  // tempo and all go back to default when another fugue is selected. This helps avoiding the player messing up
  // all configs without noticing"): leaving a piece forgets its sound, tempo, drum style and voice.
  const pickedBefore = useRef(pick.piece);
  useEffect(() => {
    const old = pickedBefore.current;
    pickedBefore.current = pick.piece;
    if (!APP.lite || old === pick.piece) return;
    setChosen((c) => {
      if (!(old in c)) return c;
      const { [old]: _gone, ...rest } = c;
      save(SOUND_KEY, rest);
      return rest;
    });
    setTempoRates(forgetRate(old));
    forgetDrumPreset(old);
    forgetLastVoice(old);
  }, [pick.piece]);
  const [, herLoaded] = useState(0);
  /** A start asked for while her track loads: the game begins once it is ready (this piece's key). */
  const waitingHer = useRef<string | null>(null);
  /** Her track fetched and decoded (once a sound exists to decode it into); the title card follows. */
  const wantHer = () => {
    const ch = chip.current;
    if (!hm) return releaseHer();
    if (!ch) return;
    if (herState(hm) === "none") herLoaded((n) => n + 1);
    void loadHer(hm, ch.ctx).then(() => herLoaded((n) => n + 1));
  };
  useEffect(() => {
    setPreset(presetById(soundNow).id);
  }, [soundNow]);

  // D214, SUBJECT: every voice has the subject in turn.
  const subjectMode = proto.id === "subject";
  const played = subjectMode ? f.voices.map((_, i) => i) : [voice];
  // D247: LADDER: the box holds the whole piece's range at one scale, whatever the voice (the voice's
  // own range, D211's margins squeezing the rest, lost the fugue's architecture with the soprano or
  // the bass); the touches judged on rows no smaller than LADDER_ROW_MIN (proto-game.ts).
  // D375: a lesson's box is sized to its own passage (the owner: "the notes are so tiny in the tutorial
  // music box"): the rows span only the passage's notes (the voice's own when alone), at least
  // ZOOM_ROWS of them, and the time shown is the passage and a little more (at most the game's 3 bars).
  const zoom = useMemo(() => {
    if (!run) return null;
    let lo = Infinity;
    let hi = -Infinity;
    f.voices.forEach((ns, v) => {
      if (run.solo && v !== voice) return;
      for (const n of ns) if (n[0] >= run.from && n[0] < run.until) (lo = Math.min(lo, n[3])), (hi = Math.max(hi, n[3]));
    });
    if (lo > hi) return null;
    // The time shown also no wider than ZOOM_NOTES of the passage's typical (median) note of the voice played.
    const durs = f.voices[voice].filter((n) => n[0] >= run.from && n[0] < run.until).map((n) => n[1]).sort((a, b) => a - b);
    const typical = durs.length ? durs[durs.length >> 1] : f.barTicks;
    const pad = Math.max(0, ZOOM_ROWS - (hi - lo + 1));
    lo -= Math.ceil(pad / 2);
    hi += Math.floor(pad / 2);
    return { lo, hi, bars: Math.max(1.25, Math.min(3, (run.until - run.from) / f.barTicks + 0.5, (ZOOM_NOTES * typical) / f.barTicks)) };
  }, [f, run?.from, run?.until, run?.solo, voice]);
  const range = useMemo(() => {
    const r = zoom ?? stepRange(f);
    return proto.id === "ladder" ? { lo: r.lo - 1, hi: r.hi + 1 } : { lo: r.lo, hi: r.hi };
  }, [f, proto.id, zoom]);
  // D375: Herr Bach's words cover the box's foot through a tutorial step: the notes stay above them.
  // D402: once the hint card carries his words (3.6 on), nothing covers the box's foot.
  // D941: BASICS keeps a strip at the box's foot clear for the stage's line (no note drawn there).
  const boxFloor = bStage ? BASICS_STRIP : run?.tut ? TUT_FLOOR : 0;
  // D377: the box's zoom everywhere (box-zoom.ts), in CLASSIC's box (the interfaces and the engraving keep
  // their own geometry): the bars shown once per round (a lesson's as D375, at least 3 s ahead), the rows
  // narrowed rarely and eased (not in a lesson: its range is its passage's already).
  const zoomBox = (start: number, tps: number) => {
    const on = MECH.boxZoom === "auto" && !BOXV;
    const own = played.flatMap((v) => f.voices[v] ?? []).filter((n) => n[0] >= start && (!run || n[0] < run.until));
    const bars = !on ? (zoom?.bars ?? 3) : zoom ? Math.max(zoom.bars, Math.min(ZOOM.maxBars, aheadBars(f.barTicks, tps))) : chooseBars(own, f.barTicks, tps);
    const shown = run?.solo || kimiko ? own : everyNote(f);
    const plan = planZoom(shown, own, range, f.barTicks, start, run ? run.until : Infinity);
    return { bars, plan, on: on && !run };
  };
  const boxPlan = useMemo(() => zoomBox(from, (f.tpq * bpm) / 60), [f, voice, from, run, bpm, range, kimiko, proto.id]);
  const barsShown = boxPlan.bars;
  const range0 = boxPlan.on ? initialRange(boxPlan.plan, from, (f.tpq * bpm) / 60, (1 - BOX_PLAYHEAD) * barsShown * f.barTicks) : range;
  // The design study (box-variants.ts, `?boxv=N`): each voice's range, for the staves.
  const study = useMemo(() => (BOXV ? { ranges: f.voices.map((ns) => ({ lo: Math.min(...ns.map((n) => n[3])), hi: Math.max(...ns.map((n) => n[3])) })) } : {}), [f]);
  // A lesson's passage: only the entries it holds (alone: only the voice's own).
  const marks = useMemo(() => {
    // D373: no SUBJECT bands in the tutorial's first parts (the word comes later, explained).
    // D379: from 4.1 on (the word taught), and in the fugue track, the flags as in the game.
    const spans = run?.tut && !run.flags ? [] : entrySpans(f).filter((e) => !run || (e.on < run.until && e.end > run.from && (!run.solo || e.voice === run.voice)));
    const cadences = (f.cadences ?? []).filter((c) => !run || (c.on >= run.from && c.on <= run.until)).map((c) => ({ on: c.on, text: lang() === "en" ? cadenceName(c) : `${tr(cadenceName(c).split(" · ")[0])} · ${keyWordsIn(c.key)}` }));
    const ornaments = new Map([...ornamentsOf(f)].map(([k, o]) => [k, ornamentMark(o)]));
    // D272: the reading's marks on every entry of the subject in the voice played (each note by its place in the subject).
    let readingMarks = new Map<string, MarkNote>();
    // D391: a whole-piece reading (BUSONI) marks the player's whole line, every bar (whole-marks.ts wholeBox): its
    // note marks, arcs, levels, hairpins, words and caesuras; the band's voices nothing.
    const whole = reading && !run?.tut?.readingAt ? wholeBox(f, reading, played) : null;
    if (whole) readingMarks = whole.marks as Map<string, MarkNote>;
    else if (reading && run?.tut?.readingAt) run.tut.readingAt.forEach((on, j) => reading.notes[j] && readingMarks.set(`${run.voice}:${on}`, markOf(reading, j)!));
    else if (reading) for (const e of f.entries) if (!e.theme && played.includes(e.voice)) e.notes.forEach(([on], j) => reading.notes[j] && readingMarks.set(`${e.voice}:${on}`, markOf(reading, j)!));
    // D391: Busoni's optional trills shown as he prints them, in brackets.
    if (whole) for (const o of reading!.whole!.ornaments) if (o.optional && /tr/.test(o.sign) && ornaments.get(`${o.v}:${o.on}`) === "TR") ornaments.set(`${o.v}:${o.on}`, "(TR)");
    return { ...subjectMarks(f), spans, names: f.voiceNames.map((n) => partKey(f.kind, n)), cadences, ornaments, readingMarks, ...(whole ? { whole } : {}) };
  }, [f, run, reading?.id, voice]);
  const chip = useRef<Chip | null>(null);
  /** D308: BLUETOOTH MODE on AUTO (the minimal page): the reported latency, or the delay tapped for this output (btAuto). */
  const btLite = (ctx = chip.current?.ctx) => btAuto(lag, ctx ? latencyOf(ctx) : undefined, { setup: sessionLagSetup(), fresh: lagFresh.current });
  // D223: other headphones noticed (a setup seen before gets its delay back), BLUETOOTH MODE, the screen's delay.
  // D381: play.html watches the route itself (RouteWatch.tsx): D223's watcher off there.
  const hp = useHeadphones(chip, APP.lite ? () => {} : applyLag, !APP.lite);
  // D381: the headphones gone: D494, the player asked (USING SPEAKER?), the delay never changed by itself.
  const route = useRoute({
    chip,
    lag: () => chip.current?.lag ?? null,
    tappedAt: () => latOfSetup(sessionLagSetup()),
    apply: applyLag,
    pause: () => phaseNow.current === "play" && pauseNow(),
    on: APP.lite && !APP.glenn,
  });
  const [calib, setCalib] = useState(false);
  const game = useRef<ProtoGame | null>(null);
  const paint = useRef<Painter | null>(null);
  const frame = useRef<Frame>(preview());
  // D1002: the header's key as React state, set whenever the frame's key changes (the frame loop, a new preview): the
  // header read frame.current.key only when something else re-rendered it, so it could stay on the last piece's key.
  const [hudKey, setHudKey] = useState(() => frame.current.key);
  const hudKeyRef = useRef(frame.current.key);
  const keyShown = (k: string) => {
    if (k === hudKeyRef.current) return;
    hudKeyRef.current = k;
    setHudKey(k);
  };
  const count = useRef<HTMLDivElement>(null);
  const tempoWordRef = useRef<HTMLDivElement>(null);
  const legendRef = useRef<HTMLDivElement>(null);
  /** D391: the side bar's translation of the whole reading's word in force on the player's line (set by the frame loop). */
  const glossRef = useRef<HTMLParagraphElement>(null);
  const glossAt = useRef(-1);
  /** Design studio (D397): the first-round hint, in the box behind the gold line, fading as the first note reaches it. */
  const hintRef = useRef<HTMLParagraphElement>(null);
  const hintGone = useRef(false);
  const shownAt = useRef(0);

  function preview(): Frame {
    const b = beatOf(f);
    // D214: SUBJECT's line, and the fugue without it.
    const line = subjectMode ? subjectLine(f, from, run?.until) : null;
    const lane = (v: number) =>
      laneNotes(
        f.voices[v].filter(([on]) => on >= from && (!run || on < run.until)),
        b.ticks,
        v,
      );
    // D456: one note per onset in the player's line (one-line.ts), as the game will have it.
    const mineOne = oneLine(lane(voice), voice === f.voices.length - 1);
    const mineExtra = new Set(mineOne.extra.map((n) => lineKey(voice, n.on, n.midi)));
    return {
      now: from - b.ticks,
      tps: 1,
      // D700: BASICS's passages (6.4 starts at CP4's bar 50, C major there) name the piece's key, as the main game does.
      key: bStage ? f.key : keyAt(f, from),
      barTicks: f.barTicks,
      beatTicks: b.ticks,
      count: f.voices.length,
      lo: range0.lo,
      hi: range0.hi,
      bars: barsShown,
      floor: boxFloor,
      ...(proto.id === "ladder" ? { spill: stepRange(f), ...study } : {}),
      voice,
      notes: line ? [...line.notes, ...line.second].sort((a, c) => a[0] - c[0] || c[2] - a[2]).map(([on, dur, midi, step, v]) => ({ on, dur, midi, step, long: dur >= b.ticks, state: "pending" as const, voice: v })) : mineOne.kept,
      // D456: the player's extra notes at an onset drawn as the others' (the game plays them).
      others: run?.solo || kimiko ? [] : line ? accompaniment(f, from, -1).filter((n) => !line.keys.has(lineKey(n.voice, n.on, n.midi))) : accompaniment(f, from, mineExtra.size ? -1 : voice).filter((n) => (n.band || !played.includes(n.voice) || mineExtra.has(lineKey(n.voice, n.on, n.midi))) && (!run || n.on < run.until)),
      ...marks,
      piece: f.id,
    };
  }

  useEffect(() => {
    const unlock = () => ensureChip();
    for (const ev of ["touchend", "pointerup", "click", "keydown"]) window.addEventListener(ev, unlock, true);
    return () => {
      for (const ev of ["touchend", "pointerup", "click", "keydown"]) window.removeEventListener(ev, unlock, true);
    };
  }, []);

  useEffect(() => {
    shownAt.current = performance.now();
    if (phase.kind !== "play" && phase.kind !== "result") {
      frame.current = preview();
      keyShown(frame.current.key);
    }
  }, [phase, pick]);

  function ensureChip(): Chip {
    if (!chip.current) {
      chip.current = new Chip();
      chip.current.lag = lag;
      hp.attach(chip.current);
      // D381: the route's first reading, once the sound has started (again by the poll).
      window.setTimeout(route.started, 500);
      // D237: the minimal page's volume.
      if (APP.lite) chip.current.setVolume(readLite().volume);
      prepared.current();
      preparedRec.current();
    }
    void chip.current.resume();
    return chip.current;
  }

  // D190: a recorded ensemble loads the piece's recordings (every voice's pitches; the player's an
  // octave either side for ORGANO PLENO) once there is a sound to decode them into.
  const prepareTurn = useRef(0);
  function prepareSound() {
    // D1319: where the band will be a recording (recorded-band.ts), only the player's own instruments load, at full rate.
    const ch = chip.current;
    const ru = ch ? recordedUrl(f.id, soundNow, bpm, played, ch.phone) : null;
    setRecordedVoices(ru && !recordedFailed(ru) ? played : null);
    // D2172: what could not be downloaded is said on the piece's box (the last asked for has the say).
    const turn = ++prepareTurn.current;
    void ch?.prepare(
      everyNote(f).map((n) => n[2]),
      played.flatMap((v) => (f.voices[v] ?? []).map((n) => n[2])),
      // D542: the opening bars' recordings first.
      openingOf(f),
    ).then((sets) => turn === prepareTurn.current && setMissing({ sets, trying: false }));
  }
  /** D2172: the sound's recordings that could not be downloaded, and whether they are being asked for again. */
  const [missing, setMissing] = useState<{ sets: string[]; trying: boolean }>({ sets: [], trying: false });
  const fetchMissing = () => {
    forgetFailures();
    setMissing((m) => ({ ...m, trying: true }));
    prepared.current();
  };
  const missingNow = useRef(missing);
  missingNow.current = missing;
  // The connection back: asked for again by itself.
  useEffect(() => {
    const back = () => missingNow.current.sets.length > 0 && fetchMissing();
    window.addEventListener("online", back);
    return () => window.removeEventListener("online", back);
  }, []);
  // (ensureChip may run from the first render's listener: it reaches this render's piece through a ref.)
  const prepared = useRef(prepareSound);
  prepared.current = prepareSound;
  useEffect(prepareSound, [soundNow, f, voice]);
  // D1319: on a recorded piece's sound a new tempo step may change what loads (the recording's steps: the player's instruments alone).
  useEffect(() => {
    if (bandFor(f.id, soundNow)) prepareSound();
  }, [bpm]);
  // D1318: the recorded band's file for this piece, sound, tempo and voice fetched ahead (recorded-band.ts), as the sound's recordings are.
  function prepareRecorded() {
    const ch = chip.current;
    const u = ch ? recordedUrl(f.id, soundNow, bpm, played, ch.phone) : null;
    // (It cannot be had: the band's own recordings loaded after all, the live band plays.)
    if (ch && u) void loadRecorded(u, ch.ctx, ch.phone).then((b) => !b && prepared.current());
    // D1319: and its church for the player's line (Preset.ir).
    const ir = presetById(soundNow).ir;
    if (ch && ir) void ch.loadRoom(ir);
    // (D1364: POP CHOIR's set of singers' tracks holds the player's own line and the room too.)
  }
  const preparedRec = useRef(prepareRecorded);
  preparedRec.current = prepareRecorded;
  useEffect(prepareRecorded, [soundNow, f, voice, bpm]);
  // D458: how many takes each piece has (the pop-up's SAVED PERFORMANCES).
  useEffect(() => {
  }, []);

  useEffect(wantHer, [phase.kind, f.id, hm]);

  useEffect(() => playTake({ bas, basDrums, basicsDone, basJoin, basMiss, basMisses, benchNext, boxFloor, boxPlan, boxRows, bpm, bStage, btLite, chip, clearLowest, count, f, frame, from, game, glossAt, glossRef, hintRef, hintSeen, hm, hp, keyShown, kimiko, lag, legendRef, lesson, listenBacking, listenBpm, listening, lsPos, lsSec, lsShowName, lstn, marks, opensTempo, overTakes, paint, phase, pick, placeHint, platform, played, playedRate, practice, prelude, prepared, proto, reading, recRef, revealPlan, run, seenId, setCalOffer, setLite, setLsView, setPaused, setPhase, setWatching, sound, soundNow, study, subjectMode, tempoWordRef, tuning, voice, watching, zoomBox }), [phase]);

  /** The music box's rows and time, in the play area's coordinates (the bars line up with them). */
  function boxRows(barTicks: number, now: number, zv: ZoomView, bars: number) {
    // D415: the roll between the bars (it runs under them; the time scale and the play line are set there).
    const r = rollRect();
    const area = document.querySelector(".tg-play");
    if (!r || !area) return null;
    const a = area.getBoundingClientRect();
    // D473: the rows clear of what lies over the roll's foot (the legend, the stops), as MusicBox draws them.
    const fl = floorOf(r.height, boxFloor);
    const rh = r.height * (1 - fl);
    // D377: CLASSIC's rows exactly as drawn, the zoom's ease included (box-zoom.ts touchRows).
    const other = (BOXV ? variantRows({ lo: range.lo, hi: range.hi, spill: stepRange(f), ranges: study.ranges, voice }, rh) : null);
    const geo = other ?? ladderGeometry(zv.lo, zv.hi, r.height, fl, zv.from, zv.mix);
    // D414: CLASSIC draws an altered note a third of a row off its row (D332): a slide aims at the block as drawn.
    const sig = other ? null : signatureOf(f.key);
    const top = r.top - a.top;
    const y0 = top + geo.yOf(0);
    const span = bars * barTicks;
    return {
      yOf: (step: number) => y0 - step * geo.rowH,
      stepAt: (y: number) => Math.round((y0 - y) / geo.rowH),
      rowH: geo.rowH,
      ...(sig ? { lift: (step: number, midi: number) => chromaLiftPx(geo.rowH, step, midi, sig, BOX_PX) } : {}),
      xOf: (tick: number) => r.left - a.left + ((tick - (now - 0.25 * span)) / span) * r.width,
    };
  }

  /**
   * Design studio (D397, the owner chose placement A): the round's hint stands in the box behind the gold line,
   * the one empty place during the count-in, where the eye waits for the first note and no thumb plays. Full
   * through the count-in, it fades over the last 0.6 s before the round's first note (any voice) reaches the
   * line, and is then seen for good; a touch no longer clears it (the player read it to the end). THE TUTORIAL's
   * words keep their own fade (D359); only their place moves.
   */
  function placeHint(el: HTMLElement, g: ProtoGame, from: number, ownFade: boolean) {
    const r = rollRect();
    if (!r) return;
    el.style.left = `${Math.round(r.left + 8)}px`;
    el.style.top = `${Math.round(r.top + r.height * 0.28)}px`;
    el.style.width = `${Math.max(90, Math.round(r.width * 0.25 - 16))}px`;
    if (ownFade) return;
    let first = Infinity;
    for (const t of g.tracks) for (const n of t.notes) if (n.on >= from) { first = Math.min(first, n.on); break; }
    for (const n of g.others) if (n.on >= from && n.on < first) first = n.on;
    const k = first === Infinity ? 0 : Math.max(0, Math.min(1, (first - g.now) / (0.6 * g.tpsNow)));
    el.style.opacity = String(k);
    if (k === 0 && !hintGone.current) {
      hintGone.current = true;
      seen();
    }
  }

  /**
   * D494: the Bluetooth warning, before a fugue's PLAY or the TUTORIAL: shown (and `go` held until PLAY
   * ANYWAY) when the route reads Bluetooth, once per app session (BtWarn.tsx); else `go` at once.
   */
  const [btWarn, setBtWarn] = useState<(() => void) | null>(null);
  const warnFirst = (go: () => void): boolean => {
    if (!APP.lite || APP.glenn) return false;
    const ch = ensureChip();
    if (!btWarnNow(latencyOf(ch.ctx))) return false;
    setBtWarn(() => go);
    return true;
  };
  /** PLAY (the pop-up, AGAIN); `now`: CONTINUE and NEXT, which start at once (no guard against a double tap). */
  const start = (now = false, warned = false) => {
    practice.current = null;
    hintGone.current = false;
    stopHearing();
    if (!now && performance.now() - shownAt.current < 350) return;
    // D1065: PSYCH's tilt asked on the PLAY tap (only on PSYCH; iOS asks once), its neutral taken again for the piece.
    askTilt(presetById(soundNow).id);
    // D425: the hard tap's motion sensor asked on the PLAY tap (iOS asks only from a gesture), once; never waited for.
    void askMotion();
    const ch = ensureChip();
    if (!warned && warnFirst(() => start(true, true))) return;
    wantHer();
    const go = () => (setNote(""), setPhase({ kind: "play" }));
    // D216, KIMIKO: only with her track (loading: the game begins once it is ready; not to be had: tap to try again).
    if (kimiko && hm) {
      if (herState(hm) === "failed") releaseHer();
      if (herState(hm) !== "ready") {
        waitingHer.current = hm.key;
        herLoaded((n) => n + 1);
        void ch.resume();
        void loadHer(hm, ch.ctx).then((b) => {
          if (waitingHer.current !== hm.key) return;
          waitingHer.current = null;
          herLoaded((n) => n + 1);
          if (b && phaseNow.current === "title") go();
        });
        return;
      }
    }
    if (ch.ctx.state === "running") return go();
    ch.resume()
      .then(() => (ch.ctx.state === "running" ? go() : setNote(tr("The sound is still off: tap once more."))))
      .catch(() => setNote(tr("The sound is still off: tap once more.")));
  };
  /** D326, TOOLS: PRACTICE (unscored) or HEAR THE OTHERS, straight into the run. */
  const practise = (s: ToolsState, listen: boolean) => {
    stopHearing();
    askTilt(presetById(soundNow).id);
    void askMotion();
    const ch = ensureChip();
    setLesson(null);
    practice.current = practiceRun(f, s, pick.voice, bpm, listen);
    setNote("");
    void ch.resume().catch(() => {});
    setPhase({ kind: "play" });
  };
  // ---- D1295: LISTEN (phase 1, the developer view only; docs/design/LISTEN-MODE.md) -------------------------------------------------
  /** The section's name shown, fading three seconds after the last touch or section change. */
  const lsShowName = () => {
    setLsView((v) => (v ? { ...v, named: true } : v));
    window.clearTimeout(lsNameT.current);
    lsNameT.current = window.setTimeout(() => setLsView((v) => (v ? { ...v, named: false } : v)), 3000);
  };
  /** ♪ LISTEN on the selection: the piece from its start, the voice chosen on the card the one followed (never scored, nothing kept). */
  const startListen = (at?: { id?: string; tick?: number; voice?: number }) => {
    // D2106: a piece whose notes are not in yet: taken up first, then listened to.
    if (at?.id && !pieceReady(at.id)) return void setPick({ piece: at.id, share: 0, voice: -1 }, () => startListen(at));
    practice.current = null;
    stopHearing();
    const ch = ensureChip();
    const lf = at?.id && at.id !== f.id ? fugueById(at.id) : f;
    const first = at?.tick ?? lf.bars[0]?.on ?? 0;
    const want = at?.voice ?? (lf === f ? voice : 0);
    const v = lf.voices.some((_, i) => i === want) ? want : 0;
    if (lf !== f) setPick({ piece: lf.id, share: 0, voice: -1 });
    setOpened(lf.id);
    lstn.current = { tick: first, voice: v, paused: false, fade: false, now: first, rate: 1 };
    lsPos.current = scrubX(lf, first);
    lsSec.current = "";
    setLsView({ bar: barAt(lf, first), section: "", playing: true, voice: v, named: false, rate: 1, base: bpm, steps: RECORDED_SOUNDS.has(soundNow) });
    setNote("");
    ch.resume()
      .then(() => (ch.ctx.state === "running" ? setPhase({ kind: "play" }) : (lstn.current = null, setLsView(null), setNote(tr("The sound is still off: tap once more.")))))
      .catch(() => (lstn.current = null, setLsView(null), setNote(tr("The sound is still off: tap once more."))));
  };
  /**
   * A jump (a seek, a section, a voice changed): B of the jump page (D1294): the output faded out over 60 ms, the game stopped and built again at the
   * tick with the notes sounding carried in, the gate opened just before it lands (the build does it: ls.fade). Paused: only the box moves.
   */
  const lsJump = (tick: number) => {
    const ls = lstn.current;
    const ch = chip.current;
    if (!ls || !ch) return;
    ls.tick = Math.max(f.bars[0]?.on ?? 0, Math.min(f.length - 1, Math.round(tick)));
    ls.now = ls.tick;
    lsPos.current = scrubX(f, ls.tick);
    lsShowName();
    if (ls.paused) return setPhase({ kind: "play" });
    ch.jumpOut(0.06);
    window.setTimeout(() => {
      if (lstn.current !== ls) return ch.jumpIn(ch.ctx.currentTime, 0.01);
      ls.fade = true;
      setPhase({ kind: "play" });
    }, 60);
  };
  const lsToggle = () => {
    const ls = lstn.current;
    const g = game.current;
    if (!ls) return;
    if (ls.paused) {
      ls.paused = false;
      lsJump(ls.tick);
    } else {
      ls.tick = Math.max(ls.tick, Math.min(f.length - 1, Math.round(g?.now ?? ls.tick)));
      ls.paused = true;
      g?.stopAll();
      setLsView((v) => (v ? { ...v, playing: false } : v));
    }
  };
  /** D1336: the tempo slider's release (or a step): the game's tempo times `rate`, the same jump at the current tick. */
  const lsRate = (rate: number) => {
    const ls = lstn.current;
    if (!ls || rate === ls.rate) return;
    ls.rate = rate;
    lsJump(ls.paused ? ls.tick : Math.max(ls.tick, Math.round(game.current?.now ?? ls.tick)));
  };
  const lsFollow = (v: number) => {
    const ls = lstn.current;
    if (!ls || v === ls.voice) return;
    ls.voice = v;
    lsJump(ls.paused ? ls.tick : Math.max(ls.tick, Math.round(game.current?.now ?? ls.tick)));
  };
  const lsPrev = () => lstn.current && lsJump(prevSectionTick(f, sectionsOf(f), lstn.current.now, game.current?.tpsNow ?? f.tpq));
  const lsNext = () => {
    const ls = lstn.current;
    if (!ls) return;
    const t = nextSectionTick(sectionsOf(f), ls.now);
    if (t !== null) lsJump(t);
  };
  /** PLAY FROM HERE: bar 1, the ordinary scored PLAY; else an unscored run to the end from the current bar (one bar back in its first beat), the voice followed, the same sound and tempo. */
  const lsPlayHere = () => {
    const ls = lstn.current;
    if (!ls) return;
    const pf = playFrom(f, ls.now);
    const v = ls.voice;
    lstn.current = null;
    setLsView(null);
    if (pf.scored) {
      setPick({ share: 0, voice: v });
      return start(true);
    }
    practice.current = { piece: f.id, from: pf.from, until: f.length, bpm: rateBpm(bpm, ls.rate), loop: false, wait: false, listen: false, mute: [], bars: `${pf.bar}–${f.bars.length}`, fromListen: true };
    setPick({ voice: v });
    setNote("");
    void chip.current?.resume().catch(() => {});
    setPhase({ kind: "play" });
  };
  const lsClose = () => {
    lstn.current = null;
    setLsView(null);
    home();
  };

  /**
   * D1069, TEST SCENES (the developer view): a scene tapped sets its piece, sound and voice, then (once the page has them) starts
   * TOOLS' practice of its bars, looped. Its mechanics off (the developer view's switch): switched on and kept, the page reloaded,
   * the scene marked to be tapped again (the sound and the motion sensors need a tap to start).
   */
  const [scene, setScene] = useState<TestScene | null>(null);
  const [sceneReady] = useState(() => (APP.lite && full ? (takePendingScene()?.id ?? null) : null));
  const runScene = (s: TestScene) => {
    // D1190: a synth scene's sound not in the hands now (the switch off, or a lab-only sound): the switch to ALL SIX.
    const off = s.mech === "bow" ? !MECH.bow : s.mech === "synth" ? !MECH.synth || !handsOf(s.sound) : !MECH.guitar;
    if (off) {
      if (s.mech === "bow") saveNewMech(true);
      else if (s.mech === "synth") saveSynth("all");
      else saveGuitarTilt(true);
      keepPendingScene(s.id);
      window.location.reload();
      return;
    }
    stopHearing();
    askTilt(s.sound);
    void askMotion();
    void ensureChip().resume().catch(() => {});
    setChosen((c) => {
      const next = { ...c, [s.piece]: s.sound };
      save(SOUND_KEY, next);
      return next;
    });
    setPick({ piece: s.piece, voice: s.voice });
    setOpened(s.piece);
    setScene(s);
  };
  useEffect(() => {
    if (!scene || f.id !== scene.piece || pick.voice !== scene.voice || presetById(soundNow).id !== scene.sound) return;
    const s = scene;
    setScene(null);
    practise({ fromBar: s.fromBar, toBar: s.toBar, loop: true, tempo: s.tempo, wait: false, mute: [], solo: [], balance: readTools(f).balance }, false);
  }, [scene, f.id, pick.voice, soundNow]);
  const phaseNow = useRef(phase.kind);
  phaseNow.current = phase.kind;
  // D237: ✕ goes back to the cards (HOME, the wheel as it was left, the minimal page's grid).
  const home = () => ((basOn.current = false), setBas(null), setHostView(null), (waitingHer.current = null), (listening.current = null), (listenBacking.current = []), (overTakes.current = null), setLesson(null), setWatching(false), setPhase({ kind: "home" }));
  // D373: ✕ in a lesson goes back to the tutorial's selection screen, the lesson chosen there.
  const quit = () => (setPaused(false), home());
  /** D308: PAUSE (not with KIMIKO: her recording keeps the time; not in a lesson's step, which waits anyway). */
  const [paused, setPaused] = useState(false);
  /** D425: the hard tap's calibration offered over the run's start (the run held until it closes). */
  const [calOffer, setCalOffer] = useState(false);
  // D402: in the tutorial from THE REAL THING on (the full screen).
  const canPause = !kimiko && !lesson;
  /** `force` (D369): paused also in a lesson or KIMIKO, the phone turned upright on play.html. */
  /** D1223: CLEAR VOICE turned on or off for the piece (kept), and at once on the run playing (from the pause). */
  const clearLowest = useRef(false);
  const toggleClear = () => {
    const on = !clearOn(f.id, f.voices.length);
    setClearOn(f.id, on);
    setClearTick((t) => t + 1);
    if (game.current && chip.current && !kimiko) chip.current.setClear(on ? CLEAR.spec : null, clearLowest.current);
  };
  const clearKnob = clearOffered(f.voices.length) ? { on: clearOn(f.id, f.voices.length), toggle: toggleClear } : undefined;
  const pauseNow = (force?: unknown) => {
    const g = game.current;
    if (!g || g.paused || (!canPause && force !== true)) return;
    g.pause();
    setPaused(true);
  };
  const resumeNow = () => {
    const ch = chip.current;
    if (ch && ch.ctx.state !== "running" && ch.ctx.state !== "closed") void ch.resume();
    game.current?.resume();
    setPaused(false);
  };
  /** D237: a card chosen (the wheel, the grid): the pop-up over it (from its start unless it is the piece already chosen). */
  // D295: the piece last opened this visit, for the list to come back to.
  const [opened, setOpened] = useState<string | undefined>(undefined);
  const open = (piece: string) => {
    if (piece !== pick.piece) setPick({ piece, share: 0, voice: -1 });
    setOpened(piece);
    setPhase({ kind: "title" });
  };
  /** D237: CONTINUE, NEXT: straight into the count-in, no pop-up. */
  const begin = (piece: string) => {
    const go = () => (setOpened(piece), start(true));
    if (piece === pick.piece) return go();
    setPick({ piece, share: 0, voice: -1 }, go);
  };
  /** D237: the bench's NEXT: a prelude's fugue, then the next pair (the wheel's order), skipping what is locked; Book II in order. */
  function benchNext(id: string): string | null {
    const order = paired(id) ? tierCards().flatMap((c) => [preludeOf(c.id), c.id]) : bookCards(cardById(id)?.book ?? 2).map((c) => c.id);
    return nextIn(order, id, (x) => !locked(x));
  }
  /** D237: the minimal page's one-line instruction, at the start of the first game in each mode (played past: gone). */
  const hintSeen = APP.lite ? lite.seen : benchSeen;
  // D282: in a tutorial step, its goal (the demonstration: WATCH).
  // D442: THE REVEAL's prelude (the Glenn pilot): Glenn's word for each step in the hint card (set each frame).
  const revealPlan = APP.glennPilot && phase.kind === "play" && !lesson ? arcOf(f)?.reveal : undefined;
  const hintLine = revealPlan ? (revealPlan.steps[0].cue ?? "") : tr(phase.kind === "play" && lesson ? (watching ? "WATCH THE THUMBS" : (TRACKS[lesson.pl][lesson.n].goal ?? "")) : phase.kind === "play" && !hintSeen.includes(proto.id) ? (LITE_HINT[proto.id] ?? "") : "");
  const seen = () => {
    if (!hintLine) return;
    seenId(proto.id);
  };
  /** D314: a hint seen for good (a mode's line; "ornament": the first ornament shaken in a piece). */
  const seenId = (id: string) => {
    if (hintSeen.includes(id)) return;
    if (APP.lite) setLite(writeLite({ seen: [...readLite().seen, id] }));
    else {
      const next = [...benchSeen, id];
      setBenchSeen(next);
      try {
        localStorage.setItem(HINTS_KEY, JSON.stringify(next));
      } catch {
        /* this visit only */
      }
    }
  };
  const beginLesson = (pl: Platform, n: number) => {
    void askMotion();
    const l = TRACKS[pl][n];
    // D225: the lesson's mode (D233: the platform stays as guessed or set; the lesson's mode decides the play).
    setAsking(false);
    if (pl === platform) setPick({ proto: l.mode });
    setLesson({ pl, n, run: l.run() });
    setWatching(false);
    // D280: the phone's tutorial shows each step first.
    setPhase({ kind: "talk", lines: l.intro, next: pl === "mobile" && l.id !== "t-whole" ? "watch" : "play" });
  };
  /**
   * D689, BASICS v2 (the owner's plan): an act opens with Glenn's card (CONTINUE, or I KNOW THIS: the next act); each
   * idea with its clip (SHOW), then DO (the aids on, the music waiting at its first note), then PROVE (the aids
   * fading). A stage is left on success only; a take short of it brings the help its misses have earned (the
   * second miss a hint line, the third the clip again, the fourth a notch slower) and the same take again.
   */
  const basOn = useRef(false);
  function basicsAct(act: number) {
    basOn.current = true;
    setLesson(null);
    setWatching(false);
    setBas(null);
    const a = ACTS[act];
    const after = () => (act + 1 < Math.min(ACTS_READY, ACTS.length) ? basicsAct(act + 1) : basicsFinale());
    setHostView({ kind: "card", act: a.n, title: a.title, line: a.glenn, go: () => basicsIdea({ act, stage: 0 }), skip: after });
  }
  /**
   * D991: a stage's clip heard: its own notes on its sound, and its beat (a click, or the take's drums: the style set and
   * forgotten as a take's are), laid on the audio clock with the video kept on it (clip-sound.ts), until the clip is left.
   */
  const clipSoundFor = (st: Stage) => (video: HTMLVideoElement) => {
    const ch = ensureChip();
    const sound = st.sound ?? "pianoSampled";
    setPreset(presetById(sound).id);
    const score = clipScore(st);
    const beat = beatFor(st);
    setBacking(beat?.kind === "drums");
    if (beat?.kind === "drums") {
      setDrumStyle(score.piece.id, beat.style === "home" ? homeFor(score.piece.id, sound) : beat.style);
      basDrums.current = [...basDrums.current, score.piece.id];
      ch.drumsFor(score.piece);
    }
    let player: ClipSound | null = null;
    let gone = false;
    const pitches = score.notes.map((n) => n.midi);
    void ch
      .resume()
      .then(() => ch.prepare(pitches, pitches))
      .catch(() => {})
      .then(() => {
        if (gone) return;
        player = new ClipSound(ch, video, score, beat);
        player.start();
      });
    return () => {
      gone = true;
      player?.stop();
    };
  };
  function basicsIdea(at: { act: number; stage: number }) {
    const st = stageOf(at);
    const go = () => basicsTake({ ...at, phase: "do", misses: 0, notches: 0 });
    const show = () => (st.clip ? setHostView({ kind: "clip", stage: st.id, done: go, sound: clipSoundFor(st), ...(st.why ? { why: st.why } : {}) }) : go());
    // D994: a stage's own line from Glenn first (3.2: the thumbs' ● ○ introduced).
    if (st.intro) setHostView({ kind: "note", line: st.intro, done: show });
    else show();
  }
  function basicsTake(at: BasicsAt) {
    if (!basOn.current) return;
    const st = stageOf(at);
    if (fugueById(st.piece).id !== st.piece || !pieceReady(st.piece)) return void loadAnyPiece(st.piece).then(() => basicsTake(at));
    void askMotion();
    setHostView(null);
    basMiss.current = null;
    setBas(at);
    start(true);
  }
  function basicsFinale() {
    setBas(null);
    setHostView({ kind: "finale", line: FINALE, done: home });
  }
  function basicsDone(r: ReturnType<ProtoGame["results"]>) {
    if (!bas) return;
    const at = bas;
    const st = stageOf(at);
    const misses = basMisses.current;
    const takes = (at.takes ?? 0) + 1;
    // Act VI's stations: the idea tried a few times is enough (heard once, or three takes), and no PROVE.
    if (basicsPassed(st, r) || (st.light && takes >= 3)) {
      // D941: PROVE plays another version (never the same notes twice running).
      if (at.phase === "do" && !st.light && !st.noProve) return basicsTake({ ...at, phase: "prove", misses, takes: 0, v: (at.v ?? 0) + 1 });
      const nx = nextAt(at, ACTS_READY);
      if (!nx) return basicsFinale();
      if (nx.act !== at.act) return basicsAct(nx.act);
      return basicsIdea(nx);
    }
    // The help the misses of this take have earned (the highest step crossed), then the same take again.
    const crossed = (k: number) => at.misses < k && misses >= k;
    // D941: each take after another version (the help's clip still shows the first).
    const again = (o: Partial<BasicsAt> = {}) => basicsTake({ ...at, misses, takes, v: (at.v ?? 0) + 1, ...o });
    if ([4, 8, 12].some(crossed)) return again({ notches: at.notches + 1 });
    if (crossed(3) && st.clip) return setHostView({ kind: "clip", stage: st.id, done: () => again(), sound: clipSoundFor(st), ...(st.why ? { why: st.why } : {}) });
    if (crossed(2) || crossed(3)) return setHostView({ kind: "hint", text: st.hint, done: () => again() });
    again();
  }
  // For the studio's own checks (the developer view): an act or a take begun directly.
  if (unlocked()) Object.assign(window as unknown as Record<string, unknown>, { __wtgBasicsAct: basicsAct, __wtgBasicsTake: basicsTake });
  const talkDone = (next: "play" | "again" | "advance" | "watch") => {
    if (next === "watch") return setWatching(true), start(true);
    if (next !== "advance") return setWatching(false), start();
    if (lesson && lesson.n + 1 < TRACKS[lesson.pl].length) return beginLesson(lesson.pl, lesson.n + 1);
    quit();
  };
  /**
   * D289: a step not passed: TRY AGAIN, WATCH AGAIN (the demonstration, on a phone), and after three tries
   * SKIP FOR NOW (the step set aside, open to come back to; the next one opens).
   */
  const againChoices = () => {
    if (!lesson) return undefined;
    const l = TRACKS[lesson.pl][lesson.n];
    const out = [{ label: "TRY AGAIN", act: () => talkDone("again") }];
    if (lesson.pl === "mobile" && l.id !== "t-whole") out.push({ label: "WATCH AGAIN", act: () => talkDone("watch") });
    if (triesAt(lesson.pl, l.id) >= 3)
      out.push({ label: "SKIP FOR NOW", act: () => (skipLesson(lesson.pl, l.id), lesson.n + 1 < TRACKS[lesson.pl].length ? beginLesson(lesson.pl, lesson.n + 1) : quit()) });
    return out;
  };
  /** The subject, played to be heard (lesson 5): the piece's first entry, at the lesson's tempo. */
  const demo = (l: Line) => {
    if (l.demo === "detached" || l.demo === "legato") return demoLine(l.demo);
    if (l.demo !== "subject") return;
    const ch = ensureChip();
    const e = f.entries[0];
    if (!e) return;
    const tps = (f.tpq * bpm) / 60;
    const t0 = ch.ctx.currentTime + 0.3;
    // D284: with its ornaments, as the game plays them.
    for (const [on, dur, midi] of ornamented(f, e.voice, e.notes, bpm)) ch.note(midi, t0 + (on - e.on) / tps, (dur / tps) * 0.95, voicing(e.voice, f.voices.length, true), { lead: true });
  };

  /** D271: the lesson's first notes (two bars at most), each detached (a third of its length) or joined (a touch over it). */
  const demoLine = (how: "detached" | "legato") => {
    if (!run) return;
    const ch = ensureChip();
    const tps = (f.tpq * bpm) / 60;
    const t0 = ch.ctx.currentTime + 0.3;
    const ns = f.voices[run.voice].filter(([on]) => on >= run.from && on < Math.min(run.until, run.from + 2 * f.barTicks));
    for (const [on, dur, midi] of ns) ch.note(midi, t0 + (on - run.from) / tps, (dur / tps) * (how === "legato" ? 1.08 : 0.35), voicing(run.voice, f.voices.length, true), { lead: true });
  };
  /** D272, HEAR THE SUBJECT: the subject played as performed (its samples loaded first); returns when it starts, on the page's clock (s). */
  const [hearing, setHearing] = useState<string | null>(null);
  /** D450: DRUMS on the selection (ON/OFF kept on the device), and a tick to show a preset newly chosen. */
  const [drumsOn, setDrumsOn] = useState(liteDrums);
  const [, setDrumTick] = useState(0);
  // D450: the chosen piece's drum preset given to the backing.
  // D941: not under BASICS (its own beat, set as each take starts).
  useEffect(() => {
    if (APP.lite && !bStage) applyDrumPreset(f.id);
  }, [f.id, !!bStage]);
  /** D441: Glenn's film open (the Glenn pilot). */
  const [film, setFilm] = useState<string | null>(null);
  // D301: what HEAR THE SUBJECT has scheduled, stopped by anything that starts or changes the sound (the owner:
  // "it keeps on playing" when the round starts or another reading is chosen); `hearGen` drops a playback
  // whose samples were still loading when it was superseded.
  const hearSounds = useRef<Sounding[]>([]);
  const hearGen = useRef(0);
  const stopHearing = () => {
    hearGen.current++;
    const now = chip.current?.ctx.currentTime ?? 0;
    for (const sd of hearSounds.current) sd.stop(now);
    hearSounds.current = [];
  };
  const playSubject = async (notes: Performed, v: number): Promise<number> => {
    stopHearing();
    const gen = hearGen.current;
    const ch = ensureChip();
    await ch.prepare(notes.map((n) => n.midi), notes.map((n) => n.midi));
    if (gen !== hearGen.current) return performance.now() / 1000;
    const t0 = ch.ctx.currentTime + 0.15;
    // D302: joined notes joined (no gap, no new attack), as the reading asks.
    for (const n of notes) hearSounds.current.push(ch.note(n.midi, t0 + n.at, n.len, voicing(v, f.voices.length, true), { ...dynamic(n.d), lead: true, ...(n.legato ? { legato: true, from: n.from } : {}), ...(n.tie ? { tie: n.tie } : {}), ...(n.final ? { final: true } : {}), ...(n.apart ? { apart: true } : {}) }));
    return performance.now() / 1000 + 0.15 + (ch.lag ?? 0);
  };
  /** D452: HOW TO PLAY's examples: bars of a fugue, every voice, the player's led (the rest a little softer); returns when heard. */
  const playClip = async (notes: ClipNote[], voices: number, mine: number): Promise<number> => {
    stopHearing();
    const gen = hearGen.current;
    const ch = ensureChip();
    await ch.prepare(notes.map((n) => n.midi), notes.map((n) => n.midi));
    if (gen !== hearGen.current) return performance.now() / 1000;
    const t0 = ch.ctx.currentTime + 0.15;
    for (const n of notes) hearSounds.current.push(ch.note(n.midi, t0 + n.at, n.len, voicing(n.voice, voices, n.voice === mine), { ...dynamic(n.voice === mine || mine < 0 ? 0.6 : 0.4), lead: n.voice === mine }));
    return performance.now() / 1000 + 0.15 + (ch.lag ?? 0);
  };
  const [howTo, setHowTo] = useState(false);
  useEffect(() => {
    if (!hearing) stopHearing();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hearing]);
  /**
   * D371: play.html's title page (Intro.tsx), on every launch. Its first touch makes the sound (the phone's
   * gesture) and plays B♭–A–C–B♮ (intro-sound.ts); resolves with the seconds until it is heard. D935: on
   * the recorded piano, the subject's first six notes alone, softly, with light rubato, closing on D, which rings on into
   * the selection screen; a skip fades it out quickly. Its end gives the piece's sound back.
   */
  // D376: not in THE EXPRESSION LAB (straight to the selection screen).
  const [intro, setIntro] = useState(() => APP.lite && !APP.glenn);
  // D376: THE EXPRESSION LAB's badge moves out of the thumbs' way while a run plays (lab.css).
  useEffect(() => {
    if (APP.glenn || glennShown()) document.documentElement.classList.toggle("glenn-playing", phase.kind === "play");
  }, [phase.kind]);
  const introPlaying = useRef<IntroPlaying | null>(null);
  const introOver = useRef(false);
  const introBegin = async (): Promise<number> => {
    const ch = ensureChip();
    setPreset(INTRO_PRESET);
    // D500, D507: the intro is recordings (the piano): loaded first (a moment, at most INTRO_LOAD_WAIT_MS: any not
    // in by then synthesized), so the first note is its own; the picture waits for it (Intro.tsx).
    await Promise.race([ch.prepare(introPitches()).catch(() => {}), new Promise((r) => setTimeout(r, INTRO_LOAD_WAIT_MS))]);
    if (introOver.current) return 0;
    // D935: the first note after a breath (INTRO_BREATH_S); the picture waits for it.
    introPlaying.current = playIntro(ch);
    return introPlaying.current.t0 - ch.ctx.currentTime + (ch.lag ?? 0);
  };
  const introEnd = (skipped: boolean) => {
    introOver.current = true;
    // Not skipped: the chord rings on (and fades) over the selection screen.
    if (skipped) introPlaying.current?.fadeOut();
    introPlaying.current = null;
    setPreset(presetById(soundNow).id);
    setIntro(false);
  };
  const events: ThumbEvents = {
    // D280: during the demonstration the game's thumbs play; the player's touches wait.
    // D342: a manual take's touches go through its recorder (the take's lab log), which hands them on to the game.
    // D373: a touch while he plays: JUST WATCH FOR NOW; in 1.1's tour, each strip touched noted (and played, as in the game).
    // D379, SPOT: while he plays, a tap is the player's "there it is" (noted, flashed; it plays nothing).
    down: (id, side, x, y, w, h, ts) => (watching ? undefined : practice.current?.listen || listening.current || lstn.current ? undefined : (layout !== "bars" && seen(), recRef.current && game.current ? recRef.current.down(id, side, x, y, w, h, ts) : game.current?.down(id, { side, x, y, w, h }, ts))),
    move: (id, x, y, w, h, ts) => (recRef.current && game.current ? recRef.current.move(id, x, y, w, h, ts) : game.current?.move(id, { side: "left", x, y, w, h }, ts)),
    // D249: a touch the system took back (pointercancel) stops its note unjudged: no early let-go.
    up: (id, ts, cancelled) => (recRef.current && game.current ? recRef.current.up(id, ts, cancelled) : game.current?.up(id, ts, cancelled)),
  };

  // A MIDI keyboard (where the browser has Web MIDI: Chrome, Edge, Firefox; not Safari).
  const keyDownRef = useRef<(id: number, k: KeyPress, ts: number) => void>(() => {});
  keyDownRef.current = (id, k, ts) => {
    const g = game.current;
    if (g) (layout !== "bars" && seen(), g.keyDown(id, k, ts));
    else if (phase.kind === "title" || phase.kind === "result") start();
  };
  useEffect(() => listenToMidi({ game, keyDownRef, platform, setMidi }), [platform]);

  // The phone held the wrong way while playing (the notice up): the game paused with its sound, until
  // it is turned (D184).
  useEffect(() => {
    if (proto.platform !== "mobile" && !APP.lite) return;
    // D369: play.html is sideways only: a phone or tablet upright (Sideways.tsx's screen up) pauses the run,
    // lessons too; RESUME then needs a tap. The bench keeps D184's notice (the sound held until it is turned).
    const q = window.matchMedia(APP.lite ? UPRIGHT_QUERY : proto.layout !== "full" ? "(orientation: portrait) and (max-width: 500px)" : "(orientation: landscape) and (max-height: 500px)");
    const check = () => {
      const ch = chip.current;
      if (!ch || phase.kind !== "play") return;
      if (q.matches && APP.lite) {
        pauseNow(true);
        game.current?.releaseAll(performance.now());
        return;
      }
      if (q.matches) {
        game.current?.releaseAll(performance.now());
        void ch.ctx.suspend();
      } else if (ch.ctx.state !== "running" && ch.ctx.state !== "closed" && !document.hidden) void ch.resume();
    };
    check();
    q.addEventListener("change", check);
    return () => q.removeEventListener("change", check);
  }, [proto.platform, proto.layout, phase.kind]);

  // The window lost: every key let go (a key released elsewhere never sends its keyup); a hidden tab
  // pauses the game with the sound (the game's clock is the audio clock), and it resumes on return.
  useEffect(() => {
    const away = () => game.current?.releaseAll(performance.now());
    const shown = () => {
      const ch = chip.current;
      if (document.hidden) {
        // D308: a round paused (RESUME, a bar of count-in, on return), not taken up again mid-bar.
        if (phase.kind === "play") pauseNow();
        away();
        if (ch && phase.kind === "play") void ch.ctx.suspend();
      } else if (ch && ch.ctx.state !== "closed") void ch.resume(); // D191: also the iPhone's silent <audio>, paused by an interruption
    };
    window.addEventListener("blur", away);
    document.addEventListener("visibilitychange", shown);
    return () => {
      window.removeEventListener("blur", away);
      document.removeEventListener("visibilitychange", shown);
    };
  }, [phase.kind]);

  // The computer's keys; Escape quits.
  useEffect(() => listenToKeys({ asking, canPause, game, keyDownRef, paused, pauseNow, phase, proto, quit, resumeNow, run, wheel }));

  const playing = phase.kind === "play";
  // D2172: the phone does not dim while a piece plays.
  useScreenLit(playing && !paused);
  phaseRef.current = phase.kind;
  /** D230: SCALE KEYS chosen for the computer's HIGHWAY. */
  // D236: SCALE KEYS withdrawn from play (the owner: "a complete failure"); the home row only.
  const scaleOn = false;
  const layout = proto.layout;
  const wide = layout === "wide" || layout === "bars" || layout === "desk";
  // D373: between a tutorial lesson's steps the play screen stays as it is (the layout never changes).
  const onBars = playing;
  const own = (onBars && (layout === "full" || layout === "bars") ? ` tb-${layout}` : "") + ` tb-proto-${proto.id}` + (roadAlone(proto, playing) ? " tb-road" : "");
  // D322/D357: the stops for the player's voice (the harpsichord's, the organ's). D369: on the two bars at the bars' feet.
  // D402: in the tutorial from THE REAL THING on (the full screen). D696: never in BASICS (6.4 teaches the shake at the default stop).
  const stopsOn = hasStops(presetById(soundNow).id) && !lesson && !bStage && (full || playing);
  // D472 (design studio): STRING CONSORT's articulation stops (D512) at the bars' feet, as the pistons stand there.
  const consortOn = hasConsortStops(presetById(soundNow).id) && !lesson && layout === "bars" && playing;

  return (
    <div className={`tg-app${wide ? " tg-wide" : ""}${own}${onBars ? "" : " tg-away"}${(stopsOn && layout === "bars" && playing) || consortOn ? " tb-has-side-stops" : ""}`}>
      {consortOn && <ConsortStops presetId={presetById(soundNow).id} piece={f.id} />}
      {stopsOn && layout === "bars" && playing && <RegistrationStops sides presetId={presetById(soundNow).id} patch={voicePatch(soundNow, played[0] ?? 0, f.voices.length)} piece={f.id} voice={played[0] ?? 0} barNow={() => (phaseRef.current === "play" ? barAt(f, frame.current.now) : null)} />}
      {/* D1081: REPEAT (MECH.repeat; shown near the end of a section the print repeats). */}
      {MECH.repeat && layout === "bars" && playing && !lesson && <RepeatKey game={game} />}
      <MusicBox
        frame={frame}
        hud={
          <>
            <span className="tg-hud-title">{lesson ? `${tr("LESSON")} ${lesson.n + 1} · ${tr(TRACKS[lesson.pl][lesson.n].english)}` : APP.lite ? liteTitle(f) : `BENCH · ${proto.name}`}</span>
            {/* D700: BASICS names its piece's key when it renders (frame.current can still hold the screen before's). */}
            <span className="tg-hud-bar">{APP.lite && lang() !== "en" ? keyWordsIn(bStage ? f.key : hudKey) : keyName(bStage ? f.key : hudKey)}</span>
            {playing && practice.current && (
              // D326: a practice run (or THE OTHERS) named in the title bar.
              <span className="tb-tools-tag" id="tools-tag">
                {tt(practice.current.listen ? "THE OTHERS · BARS {bars}" : "PRACTICE · BARS {bars}", { bars: practice.current.bars })}
              </span>
            )}
            {/* D322: the stops for the player's voice (the harpsichord's, the organ's), beside ❚❚ and ✕. D357: one-touch, always there while playing, for the friends too. */}
            {stopsOn && layout !== "bars" && <RegistrationStops presetId={presetById(soundNow).id} patch={voicePatch(soundNow, played[0] ?? 0, f.voices.length)} piece={f.id} voice={played[0] ?? 0} barNow={() => (phaseRef.current === "play" ? barAt(f, frame.current.now) : null)} />}
            {playing && canPause && !lsView && (
              // D308: PAUSE, beside ✕.
              <button type="button" id="pause" className="tg-x tb-pause" aria-label={tr("Pause")} onClick={pauseNow}>
                ❚❚
              </button>
            )}
            {(playing || lesson) && !lsView && (
              <button type="button" id="quit" className="tg-x" aria-label="Quit" onClick={quit}>
                ✕
              </button>
            )}
          </>
        }
        legend={lsView && lstn.current ? <ListenMap f={f} voice={lstn.current.voice} pos={lsPos} seek={lsJump} /> : <>{playing && builds(f) && f.entries.length > 0 && <LegendMap game={game} />}<VoiceLegend names={f.voiceNames.map((n) => partKey(f.kind, n))} played={played} ink={(i) => inkOf(i, f.voices.length)} families={f.families} /></>}
      >
        <div className="tg-count" ref={count} aria-live="polite" />
        {/* D1083: Bach's own printed tempo word at a change of tempo (the tempo map's entries from his print only); nothing is rendered unless the piece has one. */}
        {MECH.tempoMap && tempoMapSpecOf(f.id)?.entries.some((e) => e.source === "print" && e.word) && <div className="tb-tempo-word" ref={tempoWordRef} aria-hidden="true" />}
        {phase.kind === "talk" && lesson && (
          <BachTalk key={`${lesson.n}-${phase.next}-${phase.lines[0]?.text}`} title={`${TRACKS[lesson.pl][lesson.n].title} · ${tr(TRACKS[lesson.pl][lesson.n].english)}`} lines={phase.lines} onLine={demo} onDone={() => talkDone(phase.next)} choices={phase.next === "again" ? againChoices() : undefined} />
        )}
        {phase.kind === "mtalk" && (
          <BachTalk key={`m-${phase.title}-${phase.lines.map((l) => l.text).join("|")}`} title={phase.title} lines={phase.lines} onLine={demo} onDone={() => phase.done?.()} choices={phase.choices} extra={phase.extra} />
        )}
        {resultScreen({ begin, bpm, f, from, full, home, lesson, phase, played, resultBody, run, setPhase, soundNow, start, startListen, voice })}
      </MusicBox>
      <PlayArea events={events} paint={paint} hint="" />
      {/* D1295: LISTEN's transport over the thumbs' columns (the scrubber is the box's legend slot, above). */}
      {playing && lsView && lstn.current && <ListenSides f={f} view={lsView} follow={lsFollow} prev={lsPrev} next={lsNext} toggle={lsToggle} playHere={lsPlayHere} rate={lsRate} close={lsClose} touched={lsShowName} />}
      {/* D688: BASICS v2's cards, clips and hint, over the play screen between the takes. */}
      {hostView && <BasicsHost view={hostView} />}
      {/* D469: on the bars no instructions at the start of a game (the tutorial's and THE REVEAL's words stay). */}
      {hintLine && (layout !== "bars" || revealPlan) && (layout === "bars" ? <SideHint key="hint" text={hintLine} fade={false} hintRef={hintRef} /> : (
        <p className="tb-lite-hint" id="lite-hint" role="status">
          {hintLine}
        </p>
      ))}
      {playing && layout === "bars" && marks.readingMarks.size > 0 && <SideLegend marks={marks.readingMarks.values()} whole={marks.whole} legendRef={legendRef} glossRef={glossRef} glossOnly />}
      {(layout === "full" || roadAlone(proto, playing)) && playing && (
        <button type="button" id="quit-full" className="tg-x tb-quit" aria-label="Quit" onClick={quit}>
          ✕
        </button>
      )}
      {(layout === "full" || roadAlone(proto, playing)) && playing && canPause && (
        <button type="button" id="pause-full" className="tg-x tb-quit tb-pause-full" aria-label={tr("Pause")} onClick={pauseNow}>
          ❚❚
        </button>
      )}
      {playing && paused && pauseScreen({ missing, fetchMissing, clearKnob, kimiko, quit, resumeNow })}
      {/* D380: iPhone Safari, not installed: ADD TO HOME SCREEN, once, on the selection only (never in play). */}
      {fetching && <div className="tb-fetching" aria-hidden="true" />}
      {APP.lite && !APP.glenn && <InstallHint busy={intro || phase.kind !== "home" || calib || !!film} />}
      {/* D381: the headphones gone or back (a brief notice), or USING SPEAKER? where the browser cannot tell. */}
      {APP.lite && !APP.glenn && <RouteNotice route={route} busy={playing && !paused} />}
      {hp.changed && !playing && !calib && (
        <div className="tb-hp-banner" role="status">
          <button type="button" id="hp-recalibrate" onClick={() => setCalib(true)}>
            {tr("HEADPHONES CHANGED? · RECALIBRATE (5 s)")}
          </button>
          <button type="button" id="hp-dismiss" className="tg-x" aria-label="Dismiss" onClick={hp.dismiss}>
            ✕
          </button>
        </div>
      )}
      {/* D494: Bluetooth seen at PLAY: PLAY ANYWAY, or SETTINGS with the sound's calibration open. */}
      {btWarn && (
        <BtWarn
          play={() => {
            const go = btWarn;
            setBtWarn(null);
            go();
          }}
          settings={() => (setBtWarn(null), setPhase({ kind: "settings" }), setCalib(true))}
        />
      )}
      {calOffer && <HardTapCalibrate offer done={() => (setCalOffer(false), game.current?.resume())} />}
      {calib && (
        <Panel title="SOUND DELAY" className="tb-calib-panel" close={() => (setCalib(false), hp.dismiss())}>
          <p className="tg-panel-note">With the headphones on: tap on each click, eight times.</p>
          <Tapper chip={ensureChip} done={(l) => (l !== null && setLag(l), setCalib(false), hp.dismiss())} />
        </Panel>
      )}
      {phase.kind === "settings" && APP.lite && settingsScreen({ back, btLite, canons, changeTuning, chip, detected, ensureChip, f, full, lag, lite, platform, runScene, sceneReady, setCanons, setLag, setLite, setSfx, setStageBg, sfx, soundNow, stageBg, tuningPref })}
      {phase.kind === "settings" && !APP.lite && workshopSettings({ back, changeTuning, detected, ensureChip, f, from, hp, kimiko, lag, midi, pick, platform, pref, prelude, proto, scaleOn, setLag, setPick, setPref, setSound, soundNow, tuningPref })}
      {(phase.kind === "home" || phase.kind === "title") && !asking && !APP.lite && !wheel && (
        <Home
          current={pick.piece}
          on={{ play: begin, choose: () => setWheel(true), tutorial: APP.dev ? () => setPhase({ kind: "lessons" }) : undefined, achievements: () => setPhase({ kind: "achievements" }), settings: () => setPhase({ kind: "settings" }) }}
        />
      )}
      {wheel && !APP.lite && (phase.kind === "home" || phase.kind === "title") && <FuguePicker current={pick.piece} close={() => setWheel(false)} pick={open} paused={phase.kind === "title"} />}
      {/* D308: ⚙ opens over the cards, which stay behind it (not the music box). */}
      {/* D371: on a phone (every device of the friends') the selection screen in three columns (Selection.tsx); the list where unlocked on a computer. */}
      {APP.lite && platform === "mobile" && (phase.kind === "home" || phase.kind === "title" || phase.kind === "settings") && selectionScreen({ missing, fetchMissing, note, basicsAct, begin, clearKnob, drumsOn, f, from, full, lag, lite, open, opened, pick, playSubject, premade, rate, setDrumsOn, setDrumTick, setFilm, setHearing, setHowTo, setLite, setOpened, setPhase, setPick, setSound, setTempoRates, sound, soundAt, start, startListen, stopHearing })}
      {APP.lite && intro && <Intro begin={introBegin} end={introEnd} />}
      {APP.lite && howTo && <HowTo sound={{ play: playClip, stop: stopHearing }} chip={ensureChip} restore={() => (setPreset(presetById(soundNow).id), prepareSound())} close={() => (stopHearing(), setHowTo(false))} />}
      {film && filmOf(film) && (
        <Suspense fallback={null}>
          <GlennFilm film={filmOf(film)!} chip={ensureChip} close={() => setFilm(null)} />
        </Suspense>
      )}
      {APP.lite && platform !== "mobile" && (phase.kind === "home" || phase.kind === "title" || phase.kind === "settings") && <LiteGrid soundOf={soundAt} beaten={lite.beaten} best={lite.best} scores={lite.scores} bestOld={lite.bestOld} scoresOld={lite.scoresOld} current={opened && pick.piece} open={open} hear={(id) => setPick({ piece: id, share: 0, voice: -1 }, () => setHearing(id))} settings={() => setPhase({ kind: "settings" })} setLang={(l: Lang) => (setLang(l), setLite(readLite()))} />}
      {APP.lite && hearing && phase.kind === "home" && <HearSubject id={hearing} play={playSubject} stop={stopHearing} close={() => setHearing(null)} />}
      {phase.kind === "title" && titleCard({ missing, fetchMissing, btLite, clearKnob, f, from, full, herHere, hm, home, hp, kimiko, lag, lesson, note, open, opensTempo, pick, platform, premade, proto, rate, setLag, setPhase, setPick, setSound, setTempoRates, sound, soundNow, start, startListen, tuning })}
      {phase.kind === "achievements" && <Achievements close={back} tab={phase.fresh?.length ? "feats" : "seals"} fresh={phase.fresh} />}
      {phase.kind === "lessons" && <LessonMap platform={platform} focus={phase.focus} play={beginLesson} close={back} />}
      {asking && (
        <PlayedBefore
          answer={(yes) => {
            answer(platform, yes);
            setAsking(false);
            if (!yes) beginLesson(platform, nextLesson(platform));
          }}
        />
      )}
      <div className="tg-upright" role="alert">
        {/* D239: why, and a way back (a newcomer sent to a fugue on LADDER by NEXT, the phone upright). */}
        <div className="tb-upright-box">
          <p className="tb-upright-title">{wide ? tr("TURN THE PHONE SIDEWAYS") : tr("TURN THE PHONE UPRIGHT")}</p>
          <p className="tb-upright-why">{wide ? (proto.layout === "bars" ? tr("This piece is played on two bars, a thumb on each.") : tr("This mode needs the phone held sideways.")) : tr("This mode needs the phone held upright.")}</p>
          {phase.kind !== "home" && (
            <button type="button" id="upright-back" className="tb-upright-back" onClick={home}>
              ✕ {tr("BACK TO THE CARDS")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
