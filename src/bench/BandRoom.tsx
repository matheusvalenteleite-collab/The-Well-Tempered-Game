/**
 * D1775, THE BAND ROOM (D1772, owner's variant C; the band picker D1773): PSYCH and the other bands with more players than a piece has
 * voices ask which of them play. The players loiter on the floor; a tap sends one up to the lit stage, where they stand in register
 * order (high voice on the left); a tap on the stage sends one back. The drummer at the back is dimmed: the drums always play.
 * BAND'S CHOICE (bottom left) lets the band seat itself as it always has; OK (bottom right) keeps the picks. Pixel art, drawn by
 * src/touch/band/sprite.ts. Sized in the frame's own units (cqw/cqh) so that it is the same at 932×430 and 667×375.
 */
import { useEffect, useMemo, useState } from "react";
import { tr } from "../i18n/index.ts";
import { presetById } from "../touch/sound.ts";
import { byRegister, picksOf, rosterOf, setPicks, togglePick } from "../touch/band/picks.ts";
import { BAND_PLAYERS, DRUMMER } from "../touch/band/roster.ts";
import { spriteSvg } from "../touch/band/sprite.ts";

const FLOOR_X = (i: number, n: number) => 50 + (i - (n - 1) / 2) * 10.5;
const STAGE_X = (i: number, n: number) => (n < 2 ? 40 : 16 + (i * 52) / (n - 1));

export function BandRoom({ preset, count, close }: { preset: string; count: number; close: (changed: boolean) => void }) {
  const pr = presetById(preset);
  const roster = useMemo(() => rosterOf(pr), [pr]);
  const [picks, setLocal] = useState<string[]>(() => picksOf(pr, count));
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && (e.stopPropagation(), close(false));
    window.addEventListener("keydown", esc, true);
    return () => window.removeEventListener("keydown", esc, true);
  }, [close]);
  const ready = picks.length === count;
  const onStage = byRegister(pr, picks);
  const sprite = (id: string, w: number) => <span className="br-spr" style={{ width: `${w}cqw` }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: spriteSvg(BAND_PLAYERS[id]!.sprite) }} />;
  return (
    <div className="br-veil">
      <div className="br-room" role="dialog" aria-modal="true" aria-label={tr("WHO PLAYS?")} id="band-room">
        <div className="br-wall" />
        <div className="br-floor" />
        <div className="br-plat" />
        <h2 className="br-hdr">
          {tr("WHO PLAYS?")} <span className="br-sub">{picks.length}/{count}</span>
        </h2>
        <button type="button" className="br-x" id="band-room-close" aria-label="Close" onClick={() => close(false)}>
          ✕
        </button>
        {Array.from({ length: count }, (_, i) => (
          <span key={`m${i}`} className={`br-mark${i < onStage.length ? " on" : ""}`} style={{ left: `${STAGE_X(i, count)}cqw` }} />
        ))}
        {Array.from({ length: count }, (_, i) => (
          <span key={`s${i}`} className="br-mlab" style={{ left: `${STAGE_X(i, count)}cqw` }}>
            {i === 0 ? tr("HIGH") : i === count - 1 ? tr("LOW") : " "}
          </span>
        ))}
        <span className="br-pe br-drums" style={{ left: "86cqw", bottom: "44cqh", width: "9cqw" }} aria-label={tr("DRUMS ALWAYS PLAY")}>
          <span className="br-spr" style={{ width: "100%" }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: spriteSvg(DRUMMER) }} />
          <span className="br-nm">{tr("DRUMS")}</span>
        </span>
        {roster.map((id, i) => {
          const at = onStage.indexOf(id);
          const up = at >= 0;
          const pl = BAND_PLAYERS[id]!;
          const left = up ? STAGE_X(at, count) : FLOOR_X(i, roster.length);
          return (
            <button
              key={id}
              type="button"
              id={`band-${id}`}
              className={`br-pe${up ? " on" : ""}`}
              style={{ left: `${left}cqw`, bottom: up ? "44cqh" : "12cqh" }}
              aria-pressed={up}
              aria-label={pl.label}
              onClick={() => setLocal((cur) => togglePick(cur, id, count))}
            >
              {sprite(id, 10)}
              <span className="br-nm">{tr(pl.short)}</span>
            </button>
          );
        })}
        <button
          type="button"
          id="band-choice"
          className="br-btn br-left"
          onClick={() => {
            setPicks(pr, count, []);
            close(true);
          }}
        >
          {tr("BAND'S CHOICE")}
        </button>
        <button
          type="button"
          id="band-ok"
          className={`br-btn br-right${ready ? "" : " off"}`}
          disabled={!ready}
          onClick={() => {
            setPicks(pr, count, picks);
            close(true);
          }}
        >
          {tr("THESE PLAY")}
        </button>
      </div>
    </div>
  );
}
