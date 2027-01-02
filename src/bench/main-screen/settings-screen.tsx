/** The player's settings. */
import type { Dispatch, MutableRefObject, SetStateAction } from "react";
import { lang, LANGS, setLang, tr } from "../../i18n/index.ts";
import { HardTapSetting } from "../../touch/HardTapPanel.tsx";
import { Choice, LagSetting, Panel } from "../../touch/Panels.tsx";
import { PistonSettings } from "../../touch/RegistrationStops.tsx";
import { type CanonsMode, saveCanonsMode } from "../../touch/canon-ribbon.ts";
import type { Chip } from "../../touch/chip.ts";
import type { TouchFugue } from "../../touch/fugue.ts";
import { resolveTuning, type TuningPref } from "../../touch/instrument-tuning.ts";
import { hasStops } from "../../touch/registration.ts";
import { presetById } from "../../touch/sound.ts";
import { saveStageMode, type StageMode } from "../../touch/stage-bg.ts";
import { setSfxOn } from "../../touch/world-sfx.ts";
import { BtLite } from "../Headphones.tsx";
import { InstallButton } from "../InstallHint.tsx";
import { VersionTap } from "../Secret.tsx";
import { pieceTitle } from "../Selection.tsx";
import { TestScenes } from "../TestScenes.tsx";
import { TuningSelect } from "../TuningSelect.tsx";
import type { PlatformPref } from "../home.ts";
import { litePlatformPref, type LiteState, readLite, saveLitePlatform, writeLite } from "../lite.ts";
import { MECH } from "../mechanics.ts";
import { guitarTiltStored, newMechStored, saveGuitarTilt, saveNewMech, saveSlurs, saveSynth, saveTilt, slursStored, synthMode, tiltStored } from "../new-mech.ts";
import type { Platform } from "../protos.ts";
import { saveTempoMap, tempoMapStored } from "../tempo-map-flag.ts";
import type { TestScene } from "../test-scenes.ts";
import { setUnlocked } from "../unlock.ts";
import { VERSION } from "../version.ts";
import { CANONS_SWITCH, labLinkOn, SFX_SWITCH, STAGE_SWITCH } from "./words.ts";

/** What it is given by the main screen (src/bench/BenchApp.tsx), under the same names. */
export interface SettingsScreen {
  back: () => void;
  btLite: (ctx?: AudioContext | undefined) => boolean;
  canons: CanonsMode;
  changeTuning: (p: TuningPref) => void;
  chip: MutableRefObject<Chip | null>;
  detected: Platform;
  ensureChip: () => Chip;
  f: TouchFugue;
  full: boolean;
  lag: number | null;
  lite: LiteState;
  platform: Platform;
  runScene: (s: TestScene) => void;
  sceneReady: string | null;
  setCanons: Dispatch<SetStateAction<CanonsMode>>;
  setLag: (l: number | null) => void;
  setLite: Dispatch<SetStateAction<LiteState>>;
  setSfx: Dispatch<SetStateAction<boolean>>;
  setStageBg: Dispatch<SetStateAction<StageMode>>;
  sfx: boolean;
  soundNow: string;
  stageBg: StageMode;
  tuningPref: TuningPref;
}

export const settingsScreen = ({ back, btLite, canons, changeTuning, chip, detected, ensureChip, f, full, lag, lite, platform, runScene, sceneReady, setCanons, setLag, setLite, setSfx, setStageBg, sfx, soundNow, stageBg, tuningPref }: SettingsScreen) =>
  <Panel title="SETTINGS" close={back} className="tb-lite-settings">
    <div className="tg-set tb-lang-set">
      <span>{tr("LANGUAGE")}</span>
      <div className="tg-seg" role="group" aria-label="Language">
        {LANGS.map(([l, name]) => (
          <button key={l} type="button" id={`lang-${l}`} className={l === lang() ? "on" : ""} aria-pressed={l === lang()} onClick={() => (setLang(l), setLite(readLite()))}>
            {name}
          </button>
        ))}
      </div>
    </div>
    <label className="tg-from tb-volume">
      <span>{tr("VOLUME")} {Math.round(lite.volume * 100)}%</span>
      <input
        type="range"
        id="volume"
        min={0}
        max={100}
        step={5}
        value={Math.round(lite.volume * 100)}
        onChange={(e) => {
          const v = Number(e.target.value) / 100;
          setLite(writeLite({ volume: v }));
          chip.current?.setVolume(v);
        }}
      />
    </label>
    {/* D462 (design studio): each fugue's world behind its box. */}
    <Choice id="stage" label="STAGE" options={STAGE_SWITCH[lang()] ?? STAGE_SWITCH.en} value={stageBg} set={(v) => (saveStageMode(v), setStageBg(v))} />
    {/* D970 (canons session): the canons' rolling ribbon (canon-ribbon.ts): the leader's line morphing into the follower. */}
    <Choice id="canons" label="CANONS & FUGUES" options={CANONS_SWITCH[lang()] ?? CANONS_SWITCH.en} value={canons} set={(v) => (saveCanonsMode(v), setCanons(v))} />
    {/* D623 (instruments): the pilot worlds' sound effects (world-sfx.ts), heard only with STAGE FULL; their own off switch. */}
    <Choice id="world-sounds" label="WORLD SOUNDS" options={SFX_SWITCH[lang()] ?? SFX_SWITCH.en} value={sfx ? "on" : "off"} set={(v) => (setSfxOn(v === "on"), setSfx(v === "on"))} />
    {/* D265: one look (CLASSIC): the other interfaces withdrawn on play.html. */}
    {/* D452: the chosen fugue's PISTONS (D420), moved from the pop-up the selection no longer opens: only where its sound has stops. */}
    {hasStops(presetById(soundNow).id) && (
      <section className="tb-set-pistons" id="settings-pistons" aria-label={tr("PISTONS")}>
        <p className="tb-owner-head">
          {tr("PISTONS")} · {pieceTitle(f.id)}
        </p>
        <PistonSettings presetId={presetById(soundNow).id} piece={f.id} />
      </section>
    )}
    <LagSetting lag={lag} setLag={setLag} chip={ensureChip} />
    {/* D425: the hard tap's calibration (a phone with a motion sensor). */}
    {platform === "mobile" && MECH.hardTap && <HardTapSetting />}
    <p className="tg-panel-note">{tr("With headphones on, tap along to the clicks so the music and your taps line up.")}</p>
    {/* D299: BLUETOOTH MODE explained when on, the clearest sounds, the check, the last Bluetooth delay. */}
    <BtLite lag={lag} setLag={setLag} chip={ensureChip} on={btLite()} />
    {/* D380: Android's Chrome: INSTALL while the browser offers it. */}
    <InstallButton />
    {full && (
      // D343: the owner's (unlocked on this device): left in English.
      <section className="tb-owner-set" id="owner-settings" aria-label="Unlocked">
        <p className="tb-owner-head">UNLOCKED ON THIS DEVICE</p>
        {/* D263: the platform, should the guess be wrong (the page reloads in the other's modes). */}
        <Choice
          id="lite-platform"
          label="PLAY ON"
          options={[["auto", `AUTO · ${detected === "mobile" ? "MOBILE" : "COMPUTER"}`], ["mobile", "MOBILE"], ["computer", "COMPUTER"]]}
          value={litePlatformPref()}
          set={(p: PlatformPref) => {
            saveLitePlatform(p);
            window.location.reload();
          }}
        />
        {/* D1069: TEST SCENES: one tap to a piece, its sound, a voice and a moment worth testing. */}
        <TestScenes run={runScene} ready={sceneReady} />
        {/* D1059/D1060: NEW MECHANICS (the strings' bow, MECH.bow), kept on this device, ON by default (the game's); the page reloads. */}
        <Choice
          id="new-mechanics"
          label="NEW MECHANICS"
          options={[["off", "OFF"], ["on", "ON · STRING CONSORT BOWED"]]}
          value={newMechStored() ? "on" : "off"}
          set={(v: "on" | "off") => {
            saveNewMech(v === "on");
            window.location.reload();
          }}
        />
        {/* D1066: GUITAR HANDS (MECH.guitar), kept on this device, ON by default (the game's); the page reloads. */}
        <Choice
          id="guitar-tilt"
          label="GUITAR HANDS"
          options={[["off", "OFF"], ["on", "ON · EVERY GUITAR"]]}
          value={guitarTiltStored() ? "on" : "off"}
          set={(v: "on" | "off") => {
            saveGuitarTilt(v === "on");
            window.location.reload();
          }}
        />
        {/* D1158-D1159, D1190: SYNTH & CHIP HANDS (MECH.synth): every player has SWITCHED-ON's, GAME BOY's and TOMITA's; ALL SIX adds round one's CLASSIC CHIP, SID 64 and VOCAL SYNTH (the lab); OFF none; the page reloads. */}
        <Choice
          id="synth-hands"
          label="SYNTH & CHIP HANDS"
          options={[["off", "OFF"], ["players", "PLAYERS' THREE"], ["all", "ALL SIX (LAB)"]]}
          value={synthMode()}
          set={(v: "off" | "players" | "all") => {
            saveSynth(v);
            window.location.reload();
          }}
        />
        {/* D1193: the ornament slurs and the instruments' own sway, on for every player; the page reloads. */}
        <Choice
          id="ornament-slurs"
          label="ORNAMENT SLURS"
          options={[["on", "ON"], ["off", "OFF"]]}
          value={slursStored() ? "on" : "off"}
          set={(v: "on" | "off") => {
            saveSlurs(v === "on");
            window.location.reload();
          }}
        />
        {/* D1071: the tilt retired for now (PSYCH's lean and steer, MECH.tilt); kept here for research, OFF by default; the page reloads. */}
        <Choice
          id="tilt-research"
          label="TILT (PARKED)"
          options={[["off", "OFF"], ["on", "ON · PSYCH LEAN & STEER"]]}
          value={tiltStored() ? "on" : "off"}
          set={(v: "on" | "off") => {
            saveTilt(v === "on");
            window.location.reload();
          }}
        />
        {/* D1083: THE TEMPO MAP (the developer view only, OFF by default; the made-up slowdown of the test fugue, WTC I no. 2, bars 3-6): the page reloads. */}
        <Choice
          id="tempomap-dev"
          label="TEMPO MAP (DEV)"
          options={[["off", "OFF"], ["on", "ON · TEST FUGUE SLOWS AT BAR 3"]]}
          value={tempoMapStored() ? "on" : "off"}
          set={(v: "on" | "off") => {
            saveTempoMap(v === "on");
            window.location.reload();
          }}
        />
        {/* D327: the tuning, INSTRUMENT DEFAULT first. */}
        <TuningSelect value={tuningPref} set={changeTuning} own={resolveTuning("instrument", soundNow, f.id)} />
        {/* D317: THE LAB, for the owner only (once opened, or ?lab in the address). */}
        {labLinkOn() && (
          <a className="tb-lab-link" id="lab-link" href="./lab.html">
            LAB
          </a>
        )}
        <button type="button" id="lock-again" className="tb-lock-again" onClick={() => (setUnlocked(false), window.location.reload())}>
          LOCK AGAIN · THE FRIENDS' VIEW
        </button>
      </section>
    )}
    <p className="tb-set-version">
      <VersionTap className="tb-version-tap">{VERSION}</VersionTap>
    </p>
  </Panel>;
