/** The phone's selection screen (Selection.tsx), with everything the main screen hands it. */
import { MissingSound } from "../MissingSound.tsx";
import type { Dispatch, SetStateAction } from "react";
import { type Lang, setLang, tr } from "../../i18n/index.ts";
import { needsPicker } from "../../touch/band/picks.ts";
import { drumMenuFor } from "../../touch/drum-library.ts";
import type { TouchFugue } from "../../touch/fugue.ts";
import { ownSoundFor } from "../../touch/piece-sound.ts";
import { presetById } from "../../touch/sound.ts";
import { voicesFrom } from "../../touch/voice-mode.ts";
import type { Performed } from "../HearSubject.tsx";
import { chooseDrumPreset, cycleDrumPreset, drumPresetOf, setLiteDrums } from "../LiteDrums.tsx";
import { Selection } from "../Selection.tsx";
import { soundsFor } from "../capella-sounds.ts";
import { APP } from "../config.ts";
import { glennShown } from "../glenn-host.ts";
import { BOOK_TWO_SEEN, bookTwoNews, type LiteState, readLite, soundUnlocked, writeLite } from "../lite.ts";
import { hasTempoRange, saveRate } from "../tempo-range.ts";
import { stepTempi } from "../tempo-steps.ts";
import { unlocked } from "../unlock.ts";
import { beginner, type Phase, type Pick } from "./choice.ts";
import { quickDrums } from "./small-parts.tsx";

/** What it is given by the main screen (src/bench/BenchApp.tsx), under the same names. */
export interface SelectionScreen {
  missing: { sets: string[]; trying: boolean };
  fetchMissing: () => void;
  note: string;
  basicsAct: (act: number) => void;
  begin: (piece: string) => void;
  clearKnob: { on: boolean; toggle: () => void; } | undefined;
  drumsOn: boolean;
  f: TouchFugue;
  from: number;
  full: boolean;
  lag: number | null;
  lite: LiteState;
  open: (piece: string) => void;
  opened: string | undefined;
  pick: Pick;
  playSubject: (notes: Performed, v: number) => Promise<number>;
  premade: boolean;
  rate: number;
  setDrumsOn: Dispatch<SetStateAction<boolean>>;
  setDrumTick: Dispatch<SetStateAction<number>>;
  setFilm: Dispatch<SetStateAction<string | null>>;
  setHearing: Dispatch<SetStateAction<string | null>>;
  setHowTo: Dispatch<SetStateAction<boolean>>;
  setLite: Dispatch<SetStateAction<LiteState>>;
  setOpened: Dispatch<SetStateAction<string | undefined>>;
  setPhase: Dispatch<SetStateAction<Phase>>;
  setPick: (p: Partial<Pick>, then?: () => void) => undefined;
  setSound: (id: string) => void;
  setTempoRates: Dispatch<SetStateAction<Record<string, number>>>;
  sound: string;
  soundAt: (id: string) => string;
  start: (now?: boolean, warned?: boolean) => void;
  startListen: (at?: { id?: string; tick?: number; voice?: number; }) => undefined;
  stopHearing: () => void;
}

export const selectionScreen = ({ missing, fetchMissing, note, basicsAct, begin, clearKnob, drumsOn, f, from, full, lag, lite, open, opened, pick, playSubject, premade, rate, setDrumsOn, setDrumTick, setFilm, setHearing, setHowTo, setLite, setOpened, setPhase, setPick, setSound, setTempoRates, sound, soundAt, start, startListen, stopHearing }: SelectionScreen) =>
  <Selection
    piece={f.id}
    current={opened}
    voice={pick.voice}
    singing={voicesFrom(f, from)}
    setVoice={(v) => setPick({ voice: v })}
    // D376: THE EXPRESSION LAB: a piece chosen opens its card at once (the instrument, the tempo, then PLAY).
    select={(id) => (stopHearing(), APP.glenn ? open(id) : setPick({ piece: id, share: 0, voice: -1 }))}
    play={() => (setOpened(f.id), start(true))}
    {...{ listen: (id?: string) => startListen(id ? { id } : undefined) }}
    options={() => open(f.id)}
    open={open}
    hear={(id) => setPick({ piece: id, share: 0, voice: -1 }, () => setHearing(id))}
    beaten={lite.beaten}
    // D382: Book II just earned (every Book I fugue finished): a note on the selection until it is seen.
    bookTwo={!APP.glenn && bookTwoNews(lite) ? () => setLite(writeLite({ seen: [...readLite().seen, BOOK_TWO_SEEN] })) : undefined}
    best={lite.best}
    scores={lite.scores}
    bestOld={lite.bestOld}
    scoresOld={lite.scoresOld}
    soundOf={soundAt}
    settings={() => setPhase({ kind: "settings" })}
    setLang={(l: Lang) => (setLang(l), setLite(readLite()))}
    // D686 (design studio): BASICS v2, the owner's plan, in the old TUTORIAL slot, the developer view only for now; glowing while a beginner (no B or better yet).
    // D1004 (the owner: "add it to main game for all players"): BASICS in the TUTORIAL slot for everyone; D1005: its
    // INTERMEDIATE and ADVANCED (under construction) in the developer view only.
    basics={{ beginner: beginner(lite.best), start: () => basicsAct(0), soon: unlocked() }}
    // D441, the Glenn pilot: LEARN, Glenn's film of the piece.
    learn={glennShown() ? (id: string) => (stopHearing(), setFilm(id)) : undefined}
    // D442, the Glenn pilot: every prelude open, each fugue opened by finishing its prelude.
    playPiece={APP.glennPilot ? (id: string) => (stopHearing(), begin(id)) : undefined}
    // D988: PRELUDE | FUGUE in the developer view only, for now.
    preludes={unlocked()}
    // D449: HEAR THE SUBJECT inside ABOUT THIS FUGUE, silenced when the box closes.
    subject={{ play: playSubject, stop: stopHearing }}
    // D452: HOW TO PLAY, the guide, under SETTINGS.
    howTo={() => (stopHearing(), setHowTo(true))}
    // D450: DRUMS on the right column (moved from the pop-up): ON/OFF and the piece's presets.
    // D453: the whole drum library for this fugue in its sound (HOME first); the quick round HOME and the sound's family; MORE every style.
    drums={{ on: drumsOn, toggle: () => (setLiteDrums(!drumsOn), setDrumsOn(!drumsOn)), presets: drumMenuFor(f.id, presetById(sound).id), preset: drumPresetOf(f.id, presetById(sound).id), quick: quickDrums(f.id, presetById(sound).id), cycle: () => (cycleDrumPreset(f.id, presetById(sound).id, quickDrums(f.id, presetById(sound).id)), setDrumsOn(true), setDrumTick((t) => t + 1)), choose: (id: string) => (chooseDrumPreset(f.id, id), setDrumsOn(true), setDrumTick((t) => t + 1)) }}
    // D1223: CLEAR VOICE, on or off for the piece (from three lines).
    clear={clearKnob}
    // D458: the chosen fugue's SAVED PERFORMANCES.
    // D463 (design studio): TEMPO and SOUND on the selection's right column.
    // D980: a prelude offered at the slow tempo only (I/5, I/21) shows it, fixed; other preludes no TEMPO (D861).
    tempo={hasTempoRange(f.id) ? { id: f.id, rate, steps: premade && !!stepTempi(f.id), locked: !APP.lite, set: (r) => setTempoRates(saveRate(f.id, r)) } : undefined}
    sound={APP.lite ? { locked: !full && !soundUnlocked(f.id, lite), value: sound, name: tr(presetById(sound).name.replace(/ \(SAMPLED\)$/, "")) /* D1401: " · RECORDED" kept (CAPELLA · RECORDED was shown as CAPELLA) */, sounds: soundsFor(f.id), own: ownSoundFor(f.id), ownName: ownSoundFor(f.id) ? presetById(ownSoundFor(f.id)!).name : undefined, set: setSound, band: (sid) => (needsPicker(presetById(sid), f.voices.length, f.id) ? { preset: sid, count: f.voices.length } : null) } : undefined}
    note={
      <>
        {lag !== null && lag > 0.02 && (
          <p className="tg-note tb-lag-note sel-lag" id="sel-lag-note">
            {tr("HEADPHONE DELAY {ms} MS IS ON", { ms: Math.round(lag * 1000) })}
          </p>
        )}
        {note && <p className="tg-note sel-note">{note}</p>}
        {missing.sets.length > 0 && <MissingSound again={fetchMissing} trying={missing.trying} />}
      </>
    }
  />;
