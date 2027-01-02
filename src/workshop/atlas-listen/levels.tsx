/**
 * The level meter of a track row (the listener's own mixer, mixer.ts): the peak of one voice (or the drums, DRUMS) read off the chip's
 * strip, drawn inside the row's level bar. Left alone the mixer changes nothing: the game's own balance plays.
 */
import { useEffect, useRef } from "react";
import { DRUMS } from "../../touch/chip/mixer.ts";
import type { ListenEngine } from "./engine.ts";

export interface Lane {
  v: number;
  name: string;
  ink: string;
}

/** A horizontal meter (width) in a track row's level bar. */
export function Meter({ engine, v }: { engine: ListenEngine; v: number }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let raf = 0;
    let shown = 0;
    const tick = () => {
      const p = engine.chip?.meterOf(v) ?? 0;
      shown = Math.max(p, shown * 0.9);
      if (el.current) el.current.style.width = `${Math.min(100, Math.round(Math.sqrt(shown) * 100))}%`;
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

export { DRUMS };
