/**
 * The Atlas LISTEN seek bar (Dnew-claude-atlas-listen-2): thumb-sized. The whole 48 px band takes the finger; the track shown is 12 px,
 * the handle 28 px; a tap jumps there, a drag shows the bar and jumps on release (as the game's map, ListenTransport.tsx).
 */
import { useEffect, useRef, useState, type MutableRefObject, type PointerEvent as RPointerEvent } from "react";
import { barAt, type TouchFugue } from "../touch/fugue.ts";
import { scrubTick } from "../bench/listen.ts";

export function SeekBar({ f, pos, seek, ink }: { f: TouchFugue; pos: MutableRefObject<number>; seek: (tick: number) => void; ink: string }) {
  const box = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const drag = useRef<number | null>(null);
  const [bar, setBar] = useState<{ n: number; x: number } | null>(null);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const x = drag.current ?? pos.current;
      if (fill.current) fill.current.style.width = `${x * 100}%`;
      if (knob.current) knob.current.style.left = `${x * 100}%`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [pos]);

  const at = (e: RPointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    return Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
  };
  const show = (x: number) => setBar({ n: barAt(f, scrubTick(f, x)), x });
  const end = (x: number | null) => {
    drag.current = null;
    setBar(null);
    if (x !== null) seek(scrubTick(f, x));
  };
  return (
    <div
      ref={box}
      className="al-seek"
      id="al-seek"
      role="slider"
      aria-label="Seek"
      aria-valuemin={1}
      aria-valuemax={f.bars.length}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = at(e);
        show(drag.current);
      }}
      onPointerMove={(e) => {
        if (drag.current === null) return;
        drag.current = at(e);
        show(drag.current);
      }}
      onPointerUp={(e) => drag.current !== null && end(at(e))}
      onPointerCancel={() => end(null)}
    >
      <div className="al-track">
        <div className="al-fill" ref={fill} style={{ background: ink }} />
      </div>
      <div className="al-knob" ref={knob} style={{ borderColor: ink }} />
      {bar && (
        <div className="al-seek-bar" style={{ left: `${Math.max(8, Math.min(92, bar.x * 100))}%` }}>
          BAR {bar.n} / {f.bars.length}
        </div>
      )}
    </div>
  );
}
