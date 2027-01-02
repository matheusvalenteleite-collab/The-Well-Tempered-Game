/** The pause screen over a game. */
import { MissingSound } from "../MissingSound.tsx";
import { tr } from "../../i18n/index.ts";

/** What it is given by the main screen (src/bench/BenchApp.tsx), under the same names. */
export interface PauseScreen {
  missing: { sets: string[]; trying: boolean };
  fetchMissing: () => void;
  clearKnob: { on: boolean; toggle: () => void; } | undefined;
  kimiko: boolean;
  quit: () => void;
  resumeNow: () => void;
}

export const pauseScreen = ({ missing, fetchMissing, clearKnob, kimiko, quit, resumeNow }: PauseScreen) =>
  <div className="tb-pop-veil tb-pause-veil" role="dialog" aria-label={tr("PAUSED")}>
    <div className="tb-pop tb-pause-box">
      <h1 className="tb-pause-title">{tr("PAUSED")}</h1>
      <button type="button" id="resume" className="tb-play" autoFocus onClick={resumeNow}>
        ▶ {tr("RESUME")}
      </button>
      {missing.sets.length > 0 && !kimiko && <MissingSound again={fetchMissing} trying={missing.trying} />}
      {clearKnob && !kimiko && (
        // D1223: CLEAR VOICE from the pause too (heard from RESUME on).
        <button type="button" id="pause-clear" className={`tb-pause-clear${clearKnob.on ? " on" : ""}`} role="switch" aria-checked={clearKnob.on} onClick={clearKnob.toggle}>
          {tr("CLEAR VOICE")}: <b>{clearKnob.on ? tr("ON") : tr("OFF")}</b>
        </button>
      )}
      <button type="button" id="pause-quit" className="tb-pause-quit" onClick={quit}>
        ✕ {tr("QUIT")}
      </button>
    </div>
  </div>;
