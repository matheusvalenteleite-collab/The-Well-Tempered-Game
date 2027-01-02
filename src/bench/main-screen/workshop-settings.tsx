/** The settings on the workshop's page (bench.html), not the player's. */
import { HardTapSetting } from "../../touch/HardTapPanel.tsx";
import { Choice, Panel } from "../../touch/Panels.tsx";
import type { Chip } from "../../touch/chip.ts";
import type { TouchFugue } from "../../touch/fugue.ts";
import type { BtMode } from "../../touch/headphones.ts";
import { resolveTuning, type TuningPref } from "../../touch/instrument-tuning.ts";
import { ownSoundFor } from "../../touch/piece-sound.ts";
import { HeadphonesFold } from "../Headphones.tsx";
import { ModeHow } from "../ModeDiagram.tsx";
import { SoundFold } from "../SoundFold.tsx";
import { TuningSelect } from "../TuningSelect.tsx";
import { pieceExtraSounds } from "../capella-sounds.ts";
import type { PlatformPref } from "../home.ts";
import { MECH } from "../mechanics.ts";
import { menuOf, type Platform, type Proto } from "../protos.ts";
import type { Pick } from "./choice.ts";
import { From } from "./small-parts.tsx";

/** What it is given by the main screen (src/bench/BenchApp.tsx), under the same names. */
export interface WorkshopSettings {
  back: () => void;
  changeTuning: (p: TuningPref) => void;
  detected: Platform;
  ensureChip: () => Chip;
  f: TouchFugue;
  from: number;
  hp: { record(l: number | null): void; changed: boolean; dismiss: () => void; mode: BtMode; setMode(m: BtMode): void; visual: number; attach(ch: Chip): void; setVisual(v: number): void; btFor(lag: number | null): boolean; };
  kimiko: boolean;
  lag: number | null;
  midi: string[];
  pick: Pick;
  platform: Platform;
  pref: PlatformPref;
  prelude: boolean;
  proto: Proto;
  scaleOn: false;
  setLag: (l: number | null) => void;
  setPick: (p: Partial<Pick>, then?: () => void) => undefined;
  setPref: (p: PlatformPref) => void;
  setSound: (id: string) => void;
  soundNow: string;
  tuningPref: TuningPref;
}

export const workshopSettings = ({ back, changeTuning, detected, ensureChip, f, from, hp, kimiko, lag, midi, pick, platform, pref, prelude, proto, scaleOn, setLag, setPick, setPref, setSound, soundNow, tuningPref }: WorkshopSettings) =>
  <Panel title="SETTINGS" close={back}>
    <Choice id="platform" label="PLAY ON" options={[["auto", `AUTO · ${detected === "mobile" ? "PHONE" : "COMPUTER"}`], ["mobile", "PHONE"], ["computer", "COMPUTER"]]} value={pref} set={setPref} />
    {menuOf(platform, midi.length > 0).length > 1 && !prelude && (
      <div className="tg-grid3 tb-modes" role="group" aria-label="Mode">
        {menuOf(platform, midi.length > 0).map((p) => (
          <button key={p.id} type="button" id={`proto-${p.id}`} className={p.id === proto.id ? "on" : ""} onClick={() => setPick({ proto: p.id })} aria-pressed={p.id === proto.id}>
            {p.name}
          </button>
        ))}
      </div>
    )}
    {prelude && <p className="tg-panel-note tb-note">PRELUDE · PLAYED ON HIGHWAY</p>}
    <ModeHow id={proto.id} scale={scaleOn} />
    <From f={f} pick={pick} setPick={setPick} from={from} />
    <SoundFold key={kimiko ? "her" : "all"} value={soundNow} set={setSound} own={kimiko ? undefined : ownSoundFor(f.id)} extra={kimiko ? [] : pieceExtraSounds(f.id)} />
    {kimiko && <p className="tg-panel-note tb-note">WITH KIMIKO: this sets your voice only; equal temperament at her A.</p>}
    <TuningSelect value={tuningPref} set={changeTuning} own={resolveTuning("instrument", soundNow, f.id)} />
    <HeadphonesFold hp={hp} lag={lag} setLag={setLag} chip={ensureChip} />
    {/* D425: the hard tap's calibration (a phone with a motion sensor). */}
    {platform === "mobile" && MECH.hardTap && <HardTapSetting />}
    {platform === "computer" && (
      <div className="tg-set">
        <span>MIDI</span>
        <span className="tg-panel-val">{midi.join(", ") || "NONE FOUND"}</span>
      </div>
    )}
  </Panel>;
