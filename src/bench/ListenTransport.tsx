// D1295: LISTEN's transport (phase 1, developer view; docs/design/LISTEN-MODE.md, design A): the thumbs' columns become the controls
// (left: the voices to follow, ⏮ ⏭ SECTION; right: BAR n / N and the section's name (fading), ❚❚ / ▶, PLAY FROM HERE, ✕) and a miniature
// map of the piece along the foot of the box is the scrubber. Words live here, never on the roll; nothing flashes; every control is 44 px or more.
import { useEffect, useRef, useState, type MutableRefObject, type PointerEvent as RPointerEvent } from "react";
import { tr } from "../i18n/index.ts";
import { barAt, type TouchFugue } from "../touch/fugue.ts";
import { inkOf } from "../touch/voice-inks.ts";
import { mapOf, rateAt, rateBpm, stepRates, scrubTick, sectionAt, sectionsOf, xOfRate } from "./listen.ts";

export interface ListenView {
  bar: number;
  playing: boolean;
  section: string;
  voice: number;
  /** D1336: the tempo as a rate over the game's tempo (`base`, quarter notes a minute); `steps`: a pre-recorded band (three steps, no slider). */
  rate: number;
  base: number;
  steps: boolean;
  /** The section's name shown (fades three seconds after the last touch or section change). */
  named: boolean;
}

/** The scrubber: the piece's map; a drag shows the bar and the section, the jump comes on release. It sits in the box's foot (the legend's slot). */
export function ListenMap({ f, voice, pos, seek }: { f: TouchFugue; voice: number; pos: MutableRefObject<number>; seek: (tick: number) => void }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const past = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const drag = useRef<number | null>(null);
  const [badge, setBadge] = useState<{ bar: number; name: string; x: number } | null>(null);

  useEffect(() => {
    const c = cv.current;
    const el = box.current;
    if (!c || !el) return;
    const draw = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      c.style.width = `${w}px`;
      c.style.height = `${h}px`;
      const g = c.getContext("2d")!;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      const m = mapOf(f, Math.max(40, Math.min(400, Math.floor(w / 2))));
      const n = m.lines.length;
      const pad = 8;
      const lane = Math.max(2, Math.min(5, (h - 2 * pad) / Math.max(1, n)));
      const top = (h - lane * n) / 2;
      const cell = w / m.lines[0].length;
      m.lines.forEach((line, v) => {
        const ink = inkOf(v, n);
        const mine = v === voice;
        for (let i = 0; i < line.length; i++) {
          if (!line[i]) continue;
          g.globalAlpha = line[i] === 2 ? 1 : mine ? 0.7 : 0.34;
          g.fillStyle = ink;
          g.fillRect(Math.floor(i * cell), top + v * lane, Math.ceil(cell), line[i] === 2 || mine ? Math.max(2, lane - 1) : Math.max(1, lane - 2));
        }
      });
      g.globalAlpha = 0.9;
      g.fillStyle = "#e8e4ff";
      for (const x of m.sections) g.fillRect(Math.round(x * w), 4, 1, h - 8);
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => ro.disconnect();
  }, [f, voice]);

  // The handle moves continuously with the music (no React per frame).
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const x = drag.current ?? pos.current;
      if (past.current) past.current.style.width = `${x * 100}%`;
      if (handle.current) handle.current.style.left = `${x * 100}%`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [pos]);

  const at = (e: RPointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    return Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
  };
  const show = (x: number) => {
    const tick = scrubTick(f, x);
    const s = sectionAt(sectionsOf(f), tick);
    setBadge({ bar: barAt(f, tick), name: s?.name ?? "", x });
  };
  return (
    <div
      ref={box}
      className="ls-map"
      id="ls-map"
      role="slider"
      aria-label={tr("BAR {n} / {m}", { n: 1, m: f.bars.length })}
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
      onPointerUp={(e) => {
        if (drag.current === null) return;
        const x = at(e);
        drag.current = null;
        setBadge(null);
        seek(scrubTick(f, x));
      }}
      onPointerCancel={() => {
        drag.current = null;
        setBadge(null);
      }}
    >
      <div className="ls-past" ref={past} />
      <canvas ref={cv} />
      <div className="ls-handle" ref={handle} />
      {badge && (
        <div className="ls-badge" style={{ left: `${Math.max(12, Math.min(88, badge.x * 100))}%` }}>
          {tr("BAR {n} / {m}", { n: badge.bar, m: f.bars.length })}
          {badge.name ? ` · ${tr(badge.name)}` : ""}
        </div>
      )}
    </div>
  );
}

/**
 * The two columns, over the thumbs' bars (bench.css .ls-left, .ls-right). D1302 (the owner, on trying LISTEN): the voices fold into ONE small
 * button (the voice followed) that unfolds a small vertical list; ❚❚ / ▶ is small, at the bottom right beside the map; PLAY FROM HERE small,
 * tucked in the top corner; no LOOP. Every control stays 44 px or more.
 */
export function ListenSides(p: {
  f: TouchFugue;
  view: ListenView;
  follow: (v: number) => void;
  prev: () => void;
  next: () => void;
  toggle: () => void;
  playHere: () => void;
  rate: (r: number) => void;
  close: () => void;
  touched: () => void;
}) {
  const { f, view } = p;
  const n = f.voices.length;
  const [open, setOpen] = useState(false);
  const chip = (v: number) => (
    <>
      <i style={{ background: inkOf(v, n) }} />
      {v + 1}
    </>
  );
  return (
    <>
      <div className="ls-col ls-left" id="ls-left" onPointerDown={p.touched}>
        <div className="ls-fold">
          <button type="button" id="ls-voice" className="ls-btn ls-voice on" style={{ ["--ink" as string]: inkOf(view.voice, n) }} aria-expanded={open} aria-label={`${tr("FOLLOW")} ${view.voice + 1}`} onClick={() => setOpen(!open)}>
            {chip(view.voice)}
            <b>{open ? "▴" : "▾"}</b>
          </button>
          {open &&
            f.voices.map((_, v) =>
              v === view.voice ? null : (
                <button key={v} type="button" id={`ls-voice-${v}`} className="ls-btn ls-voice" style={{ ["--ink" as string]: inkOf(v, n) }} aria-label={`${tr("FOLLOW")} ${v + 1}`} onClick={() => (setOpen(false), p.follow(v))}>
                  {chip(v)}
                </button>
              ),
            )}
        </div>
        <div className="ls-skip">
          <button type="button" id="ls-prev" className="ls-btn" aria-label={tr("PREVIOUS SECTION")} onClick={p.prev}>
            ⏮
          </button>
          <button type="button" id="ls-next" className="ls-btn" aria-label={tr("NEXT SECTION")} onClick={p.next}>
            ⏭
          </button>
        </div>
      </div>
      <div className="ls-col ls-right" id="ls-right" onPointerDown={p.touched}>
        <div className="ls-top">
          <button type="button" id="ls-here" className="ls-btn ls-here" onClick={p.playHere}>
            ▶ {tr("PLAY FROM HERE")}
          </button>
          <button type="button" id="ls-close" className="ls-btn ls-close" aria-label="Quit" onClick={p.close}>
            ✕
          </button>
        </div>
        <div className="ls-info">
          <span className="ls-bar" id="ls-bar">
            {tr("BAR {n} / {m}", { n: view.bar, m: f.bars.length })}
          </span>
          <span className={`ls-name${view.named && view.section ? " on" : ""}`} id="ls-name">
            {view.section ? tr(view.section) : ""}
          </span>
        </div>
        {view.steps ? <TempoSteps id={f.id} view={view} apply={p.rate} /> : <TempoSlider view={view} apply={p.rate} />}
        <button type="button" id="ls-play" className="ls-btn ls-pause" aria-label={view.playing ? tr("PAUSE") : tr("LISTEN")} onClick={p.toggle}>
          {view.playing ? "❚❚" : "▶"}
        </button>
      </div>
    </>
  );
}

/**
 * D1336: LISTEN's tempo: a small horizontal slider. The centre (marked) is the game's tempo; left slows it continuously down to STUDY (half),
 * right speeds it up to 1.6×. The tempo shows while dragging (the beat's number and the share of the game's), and is applied on release.
 */
function TempoSlider({ view, apply }: { view: ListenView; apply: (r: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const rate = drag !== null ? rateAt(drag) : view.rate;
  const x = drag !== null ? drag : xOfRate(view.rate);
  const at = (e: RPointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    return Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
  };
  const word = rate <= 0.5 ? tr("STUDY") : rate === 1 ? tr("GAME'S TEMPO") : `${Math.round(rate * 100)}%`;
  return (
    <div
      ref={box}
      id="ls-tempo"
      className={`ls-tempo${drag !== null ? " drag" : ""}`}
      role="slider"
      aria-label={tr("TEMPO")}
      aria-valuemin={50}
      aria-valuemax={160}
      aria-valuenow={Math.round(rate * 100)}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setDrag(at(e));
      }}
      onPointerMove={(e) => drag !== null && setDrag(at(e))}
      onPointerUp={(e) => {
        if (drag === null) return;
        const r = rateAt(at(e));
        setDrag(null);
        apply(r);
      }}
      onPointerCancel={() => setDrag(null)}
    >
      <span className="ls-tempo-read" id="ls-tempo-read">
        ♩ {Math.round(rateBpm(view.base, rate))} · {word}
      </span>
      <span className="ls-tempo-track">
        <i className="ls-tempo-mid" />
        <i className="ls-tempo-thumb" style={{ left: `${x * 100}%` }} />
      </span>
    </div>
  );
}

/** D1336: a pre-recorded band's tempo: the three steps, SLOW · NORMAL · FAST (no slider: a recording cannot be dragged to any tempo). */
function TempoSteps({ id, view, apply }: { id: string; view: ListenView; apply: (r: number) => void }) {
  const r = stepRates(id, view.base);
  const steps: [string, number][] = [[tr("SLOW"), r.slow], [tr("NORMAL"), r.normal], [tr("FAST"), r.fast]];
  return (
    <div className="ls-steps" id="ls-steps">
      {steps.map(([w, v]) => (
        <button key={w} type="button" className={`ls-btn ls-small${Math.abs(view.rate - v) < 0.01 ? " on" : ""}`} aria-pressed={Math.abs(view.rate - v) < 0.01} onClick={() => apply(v)}>
          {w}
        </button>
      ))}
    </div>
  );
}
