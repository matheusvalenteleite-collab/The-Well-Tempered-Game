/**
 * The level mixer (the listener's own setting, mixer.ts): one strip a voice and one for the drums, each with a level, a pan, a mute
 * and a solo, and a meter. Left alone it changes nothing: the game's own balance plays.
 */
import { useEffect, useReducer, useRef } from "react";
import { DRUMS, MIX_LEVEL_MAX, onMixer, resetMixer, setStrip, stripOf, mixerActive } from "../touch/chip/mixer.ts";
import type { ListenEngine } from "./engine.ts";

export interface Lane {
  v: number;
  name: string;
  ink: string;
}

function Meter({ engine, v }: { engine: ListenEngine; v: number }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let raf = 0;
    let shown = 0;
    const tick = () => {
      const p = engine.chip?.meterOf(v) ?? 0;
      shown = Math.max(p, shown * 0.9);
      if (el.current) el.current.style.height = `${Math.min(100, Math.round(Math.sqrt(shown) * 100))}%`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [engine, v]);
  return (
    <span className="al-meter" aria-hidden="true">
      <span ref={el} />
    </span>
  );
}

export function LevelMixer({ engine, lanes }: { engine: ListenEngine; lanes: Lane[] }) {
  const [, bump] = useReducer((n: number) => n + 1, 0);
  useEffect(() => onMixer(bump), []);
  const set = (v: number, s: Partial<ReturnType<typeof stripOf>>) => {
    setStrip(v, s);
    engine.mixerChanged();
  };
  return (
    <div className="al-glass al-levels" role="group" aria-label="Levels">
      {lanes.map((l) => {
        const s = stripOf(l.v);
        return (
          <div className="al-lane" key={l.v} style={{ ["--ink" as string]: l.ink }} role="group" aria-label={l.name}>
            <span className="al-lname">{l.name}</span>
            <div className="al-fader">
              <Meter engine={engine} v={l.v} />
              <input type="range" className="al-vfader" min={0} max={MIX_LEVEL_MAX} step={0.01} value={s.level} onChange={(e) => set(l.v, { level: Number(e.target.value) })} aria-label={`${l.name} level`} />
            </div>
            <input type="range" className="al-pan" min={-1} max={1} step={0.05} value={s.pan} onChange={(e) => set(l.v, { pan: Number(e.target.value) })} onDoubleClick={() => set(l.v, { pan: 0 })} aria-label={`${l.name} pan`} />
            <div className="al-ms">
              <button type="button" className={s.mute ? "on" : ""} aria-pressed={s.mute} onClick={() => set(l.v, { mute: !s.mute })}>
                M
              </button>
              <button type="button" className={s.solo ? "on solo" : ""} aria-pressed={s.solo} onClick={() => set(l.v, { solo: !s.solo })}>
                S
              </button>
            </div>
          </div>
        );
      })}
      <button type="button" className="al-reset" aria-label="Levels back to the game's own balance" disabled={!mixerActive()} onClick={() => (resetMixer(), engine.mixerChanged())}>
        ↺
      </button>
    </div>
  );
}

export { DRUMS };
