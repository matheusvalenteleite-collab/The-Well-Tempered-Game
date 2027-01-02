/** The card of the piece chosen, before play: its voices, sound, tempo and PLAY. */
import { MissingSound } from "../MissingSound.tsx";
import type { Dispatch, SetStateAction } from "react";
import { tr } from "../../i18n/index.ts";
import { PistonSettings } from "../../touch/RegistrationStops.tsx";
import type { Chip } from "../../touch/chip.ts";
import type { TouchFugue } from "../../touch/fugue.ts";
import type { BtMode } from "../../touch/headphones.ts";
import { tuningShort } from "../../touch/instrument-tuning.ts";
import { hasStops } from "../../touch/registration.ts";
import { presetById } from "../../touch/sound.ts";
import { voicesFrom } from "../../touch/voice-mode.ts";
import { PlayPop, popTitle } from "../PlayPop.tsx";
import { TempoBar } from "../TempoBar.tsx";
import { APP } from "../config.ts";
import type { HerMap } from "../her-clock.ts";
import { hymnLink } from "../hymn-links.ts";
import { type Run, TRACKS } from "../lessons.ts";
import { liteExtra, RULE_LEVELS } from "../lite.ts";
import type { Platform, Proto } from "../protos.ts";
import { saveRate } from "../tempo-range.ts";
import { stepTempi } from "../tempo-steps.ts";
import { herState } from "../with-her.ts";
import type { Phase, Pick } from "./choice.ts";
import { HerSwitch } from "./small-parts.tsx";
import { HER_CREDIT, herLine } from "./words.ts";

/** What it is given by the main screen (src/bench/BenchApp.tsx), under the same names. */
export interface TitleCard {
  missing: { sets: string[]; trying: boolean };
  fetchMissing: () => void;
  btLite: (ctx?: AudioContext | undefined) => boolean;
  clearKnob: { on: boolean; toggle: () => void; } | undefined;
  f: TouchFugue;
  from: number;
  full: boolean;
  herHere: boolean;
  hm: HerMap | null;
  home: () => void;
  hp: { record(l: number | null): void; changed: boolean; dismiss: () => void; mode: BtMode; setMode(m: BtMode): void; visual: number; attach(ch: Chip): void; setVisual(v: number): void; btFor(lag: number | null): boolean; };
  kimiko: boolean;
  lag: number | null;
  lesson: { pl: Platform; n: number; run: Run; } | null;
  note: string;
  open: (piece: string) => void;
  opensTempo: (id: string) => boolean;
  pick: Pick;
  platform: Platform;
  premade: boolean;
  proto: Proto;
  rate: number;
  setLag: (l: number | null) => void;
  setPhase: Dispatch<SetStateAction<Phase>>;
  setPick: (p: Partial<Pick>, then?: () => void) => undefined;
  setSound: (id: string) => void;
  setTempoRates: Dispatch<SetStateAction<Record<string, number>>>;
  sound: string;
  soundNow: string;
  start: (now?: boolean, warned?: boolean) => void;
  startListen: (at?: { id?: string; tick?: number; voice?: number; }) => undefined;
  tuning: { id: string; a: number; };
}

export const titleCard = ({ missing, fetchMissing, btLite, clearKnob, f, from, full, herHere, hm, home, hp, kimiko, lag, lesson, note, open, opensTempo, pick, platform, premade, proto, rate, setLag, setPhase, setPick, setSound, setTempoRates, sound, soundNow, start, startListen, tuning }: TitleCard) =>
  <PlayPop id={f.id} voice={pick.voice} singing={voicesFrom(f, from)} setVoice={(v) => setPick({ voice: v })} play={() => start()} {...{ listen: () => startListen() }} close={home} rules={RULE_LEVELS[proto.id]} {...(APP.lite ? { sound, setSound, tuning: tuningShort(tuning), plain: !full } : {})} learn={APP.dev && TRACKS[platform].some((l) => l.mode === proto.id) ? () => setPhase({ kind: "lessons", focus: proto.id }) : undefined}>
    {/* D420: what each thumb piston holds (the single stops, TUTTI, ROOM, the pedal's 16′), set before the run. */}
    {hasStops(presetById(soundNow).id) && !lesson && <PistonSettings presetId={presetById(soundNow).id} piece={f.id} />}
    {opensTempo(f.id) && !lesson && (
      // D1480: the card's TEMPO slider, here too (D351's one button cycling three steps before).
      <div id="pop-tempo" className="tb-pop-tempo-bar">
        <TempoBar id={f.id} rate={rate} steps={premade && !!stepTempi(f.id)} set={(r) => setTempoRates(saveRate(f.id, r))} />
      </div>
    )}
    {clearKnob && !kimiko && !lesson && (
      // D1223: CLEAR VOICE before the run (MORE BACH's pieces: the Mass's choruses), TEMPO's dress; also in the pause.
      <button type="button" id="pop-clear" className={`tb-pop-tempo tb-pop-clear${clearKnob.on ? " on" : ""}`} role="switch" aria-checked={clearKnob.on} aria-label={`${tr("CLEAR VOICE")}: ${clearKnob.on ? tr("ON") : tr("OFF")}`} onClick={clearKnob.toggle}>
        <span className="tb-pop-tempo-k">{tr("CLEAR VOICE")}</span> <b>{clearKnob.on ? tr("ON") : tr("OFF")}</b>
      </button>
    )}
    {APP.lite && !lesson && (() => {
      // D1115: the hymn first: an Orgelbüchlein prelude's plain hymn in CHORALES, and the hymn's prelude back.
      const link = hymnLink(f.id, liteExtra);
      return link ? (
        <button type="button" id="pop-hymn" className="tb-pop-help tb-pop-hymn" onClick={() => open(link.to)}>
          ♪ {tr(link.kind === "hymn" ? "THE HYMN FIRST" : "ITS ORGAN PRELUDE")} · {popTitle(link.to)}
        </button>
      ) : null;
    })()}
    {herHere && <HerSwitch pick={pick} setPick={setPick} />}
    {kimiko && <p className="tg-card-sub tb-her">{herLine(hm ? herState(hm) : null)}</p>}
    {kimiko && <p className="tg-card-sub tb-her-credit">{HER_CREDIT}</p>}
    {note && <p className="tg-note">{note}</p>}
    {missing.sets.length > 0 && !kimiko && <MissingSound again={fetchMissing} trying={missing.trying} />}
    {lag !== null && lag > 0.02 && (
      // D260: a delay in force is never hidden: shown where the game is started, with a way out.
      <p className="tg-note tb-lag-note" id="lag-note">
        {tr("HEADPHONE DELAY {ms} MS IS ON", { ms: Math.round(lag * 1000) })}
        {(APP.lite ? btLite() : hp.btFor(lag)) ? ` · ${tr("BLUETOOTH MODE")}` : ""} ·{" "}
        <button type="button" id="lag-off" className="tg-link" onClick={() => setLag(null)}>
          {tr("TURN OFF")}
        </button>
      </p>
    )}
  </PlayPop>;
