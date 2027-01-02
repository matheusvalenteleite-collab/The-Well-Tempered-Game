/** The score screen after a game: the grade, the score, AGAIN, NEXT, and back to the cards. */
import type { Dispatch, RefObject, SetStateAction } from "react";
import { createPortal } from "react-dom";
import { tr } from "../../i18n/index.ts";
import type { TouchFugue } from "../../touch/fugue.ts";
import { fugueOfPrelude } from "../../touch/prelude-plan.ts";
import { tempoOf } from "../../touch/tempi.ts";
import { FeatToast } from "../Achievements.tsx";
import { GRADE_INK } from "../LiteGrid.tsx";
import { RateStars } from "../RateStars.tsx";
import { SheetCard } from "../SheetCard.tsx";
import { APP } from "../config.ts";
import type { Run } from "../lessons.ts";
import { hearFrom } from "../listen.ts";
import { laneLine } from "../proto-game.ts";
import type { Platform } from "../protos.ts";
import { dayOf, ratingsCsv, readRatings } from "../ratings.ts";
import { saveFile } from "../save-file.ts";
import { VERSION } from "../version.ts";
import type { Phase } from "./choice.ts";

/** What it is given by the main screen (src/bench/BenchApp.tsx), under the same names. */
export interface ResultScreen {
  begin: (piece: string) => void;
  bpm: number;
  f: TouchFugue;
  from: number;
  full: boolean;
  home: () => void;
  lesson: { pl: Platform; n: number; run: Run; } | null;
  phase: Phase;
  played: number[];
  resultBody: RefObject<HTMLDivElement>;
  run: Run | undefined;
  setPhase: Dispatch<SetStateAction<Phase>>;
  soundNow: string;
  start: (now?: boolean, warned?: boolean) => void;
  startListen: (at?: { id?: string; tick?: number; voice?: number; }) => undefined;
  voice: number;
}

export const resultScreen = ({ begin, bpm, f, from, full, home, lesson, phase, played, resultBody, run, setPhase, soundNow, start, startListen, voice }: ResultScreen) =>
  phase.kind === "result" && createPortal(
    // D237: the result, minimal: the grade (or where the crowd left), the score, AGAIN, NEXT, ✕ back to the cards.
    // D499b (main board; the owner, again: the score screen "leaves a gap in the bottom of screen"): drawn on the
    // page itself (a portal to <body>), never inside the music box, so no ancestor can bound it on any browser.
    <div className="tg-card tg-card-low tb-result" role="dialog" aria-label="Result">
      <button type="button" id="result-close" className="tg-x tb-result-x" aria-label="Back to the cards" onClick={home}>
        ✕
      </button>
      <div className="tb-result-body" ref={resultBody}>
      {phase.sheet ? (
        <SheetCard
          head={phase.failedBar !== null ? <h1 className="tb-grade tb-failed">{tr("THE CROWD LEFT")}</h1> : <h1 className="tb-grade" style={{ color: GRADE_INK[phase.grade] }}>{phase.grade}</h1>}
          sheet={phase.sheet}
          score={phase.score}
          failed={phase.failedBar !== null}
          failedBar={phase.failedBar}
          lastBar={phase.lastBar ?? 0}
          progress={phase.progress ?? 1}
          maxStreak={phase.maxStreak}
          best={phase.best}
          free={phase.free}
        />
      ) : (
        <>
          {phase.failedBar !== null ? <h1 className="tb-grade tb-failed">{tr("THE CROWD LEFT")}</h1> : <h1 className="tb-grade" style={{ color: GRADE_INK[phase.grade] }}>{phase.grade}</h1>}
          {phase.failedBar !== null && <p className="tg-card-sub">{tr("BAR {n}", { n: phase.failedBar })}</p>}
          <p className="tb-score">{phase.score.toLocaleString("en")}</p>
        </>
      )}
      {phase.lanes && laneLine(phase.lanes) && (
        <p className="tb-lane-line" id="lane-line" title="LANE: the note's own lane (full points) · DIRECTION: another lane the right way (half)">
          {laneLine(phase.lanes)}
        </p>
      )}
      {phase.tempo && (
        // D356: the tempo the run was played at; at SLOW (a WTC fugue) its best kept apart.
        <p className="tb-lane-line tb-result-tempo" id="result-tempo">
          {tr("TEMPO")} · {phase.tempo.beat} · {phase.tempo.pct}%
          {phase.tempo.apart ? ` · ${tr("KEPT APART FROM YOUR BEST")}` : ""}
        </p>
      )}
      {phase.stage?.won && <p className="tb-result-seal tb-stage-line earned">PRELUDE BEATEN · FUGUE UNLOCKED</p>}
      {phase.opened?.map((t) => (
        <p key={t} id={`tier-toast-${t.toLowerCase()}`} className={`tb-tier-toast tb-tier-${t.toLowerCase()}`} role="status">
          {tr("{tier} UNLOCKED!", { tier: tr(t) })}
        </p>
      ))}
      {!APP.lite && phase.feats && phase.feats.length > 0 && <FeatToast fresh={phase.feats} open={() => setPhase({ kind: "achievements", fresh: phase.feats })} />}
      {phase.report && full && (
        // D259: what went wrong, to copy and send (the owner's reports from the phone).
        <button
          type="button"
          id="copy-report"
          className="tb-report"
          onClick={(e) => {
            const btn = e.currentTarget;
            const text = `${VERSION} · ${navigator.userAgent}\n${phase.report}`;
            navigator.clipboard?.writeText(text).then(
              () => (btn.textContent = tr("REPORT COPIED")),
              () => window.prompt("Copy the report:", text),
            ) ?? window.prompt("Copy the report:", text);
          }}
        >
          {tr("COPY REPORT")}
        </button>
      )}
      {/* D1740: RATE YOUR EXPERIENCE: only a piece played whole to its end; one optional tap, kept on the device. */}
      {phase.failedBar === null && from === 0 && !run && !lesson && !APP.glenn && (
        <RateStars
          key={`${f.id}-${phase.score}-${phase.right}`}
          full={full}
          make={(stars) => ({ stars, piece: f.id, voice: played[0] ?? voice, sound: soundNow, bpm, tempoPct: Math.round((100 * bpm) / tempoOf(f.id)), app: VERSION, day: dayOf(new Date()) })}
          send={() => saveFile("wtc-ratings.csv", ratingsCsv(readRatings()), "text/csv")}
        />
      )}
      <div className="tb-result-nav">
        <button type="button" id="again" className="tb-play" autoFocus onClick={() => start()}>
          ▶ {tr("AGAIN")}
        </button>
        {full && phase.failedBar !== null && (
          // D1300 (LISTEN, developer view): after the crowd left, the piece heard from two bars before, the voice just played followed.
          <button type="button" id="hear-from" className="tb-play ls-hear" onClick={() => startListen({ tick: hearFrom(f, phase.failedBar!), voice: played[0] ?? voice })}>
            {tr("♪ HEAR IT FROM BAR {n}", { n: Math.max(1, phase.failedBar - 2) })}
          </button>
        )}
        {phase.next && (
          <button type="button" id="next" className="tb-play" onClick={() => begin(phase.next!)}>
            {/* D980: a prelude's NEXT is its fugue, named so. */}
            ▶ {f.kind === "prelude" && phase.next === fugueOfPrelude(f.id) ? tr("FUGUE") : tr("NEXT")}
          </button>
        )}
      </div>
      </div>
    </div>
  , document.body);
