/**
 * D1470: the piece card's TEMPO slider (D1460's design, built): ‹ the bar › with the reading above it. Drag the bar (coarse),
 * tap ‹ › (one stop), tap the number (back to the centre). While a pre-made sound is chosen the bar is today's three steps.
 */
import { useRef, useState } from "react";
import { tr } from "../i18n/index.ts";
import { stepTempi, stepWord, type TempoStep } from "./tempo-steps.ts";
import { beatText, bpmAtRate, brownFrom, marksOf, nearestStep, nudgeRate, rangeOf, rateAtX, redFrom, xOfRate } from "./tempo-range.ts";

export interface TempoBarProps {
  id: string;
  /** The rate chosen for the piece (1 = the centre: what PLAY plays today). */
  rate: number;
  set: (rate: number) => void;
  /** A pre-made sound is chosen: SLOW · NORMAL · FAST instead of the bar. */
  steps?: boolean;
  /** Shown, not chosen (the unlocked view only). */
  locked?: boolean;
}

/** The word beside the number: DEFAULT at the centre, STUDY at the far left, "· SLOW" or "· FAST" at today's marks, else the percentage. */
export function rateWord(id: string, rate: number): string {
  const r = rangeOf(id);
  const pct = `${Math.round(rate * 100)}%`;
  if (Math.abs(rate - 1) < 1e-6) return stepWord("default");
  if (rate <= r.min + 1e-6) return tr("STUDY");
  const hit = marksOf(id, r).find((m) => Math.abs(rate - m.rate) < 0.025);
  return hit ? `${pct} · ${stepWord(hit.word)}` : pct;
}

const stepName = (s: TempoStep): string => (s === "default" ? tr("NORMAL") : stepWord(s));

export function TempoBar({ id, rate, set, steps, locked }: TempoBarProps) {
  const r = rangeOf(id);
  const track = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const shown = drag ?? rate;
  const at = (clientX: number): number => {
    const b = track.current?.getBoundingClientRect();
    return b ? rateAtX(r, (clientX - b.left) / Math.max(1, b.width)) : rate;
  };
  if (steps) {
    const st = stepTempi(id);
    const cur = nearestStep(id, r.centre, rate);
    return (
      <div className="sel-tempo recorded" id="sel-tempo" data-steps="1">
        <div className="sel-tempo-top">
          <span className="sel-tempo-k">{tr("TEMPO")}</span>
          <span className="sel-tempo-read" aria-live="polite">{beatText(id, cur.bpm)}</span>
        </div>
        {st && (
          <div className="sel-tempo-steps" role="group" aria-label={tr("TEMPO")}>
            {(["slow", "default", "fast"] as const).map((w) => (
              <button key={w} type="button" data-step={w} className={w === cur.step ? "on" : ""} disabled={locked} onClick={() => set(st[w] / r.centre)}>
                {stepName(w)}
                <i>{beatText(id, st[w])}</i>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }
  const bpm = bpmAtRate(r.centre, shown);
  const brown = brownFrom(r), red = redFrom(r);
  const zone = (a: number, b: number, cls: string) => (a < r.max ? <i className={`sel-tempo-zone ${cls}`} style={{ left: `${xOfRate(r, a) * 100}%`, right: `${100 - xOfRate(r, Math.min(b, r.max)) * 100}%` }} /> : null);
  const marks = marksOf(id, r);
  const nudge = (d: number) => !locked && set(nudgeRate(r, rate, d));
  return (
    <div className={`sel-tempo${drag !== null ? " drag" : ""}${locked ? " locked" : ""}`} id="sel-tempo">
      <div className="sel-tempo-top">
        <span className="sel-tempo-k">{tr("TEMPO")}</span>
        <button type="button" className="sel-tempo-read" id="sel-tempo-read" disabled={locked} aria-label={tr("BACK TO THE CENTRE TEMPO")} onClick={() => set(1)}>
          {beatText(id, bpm)} ·{" "}
          {Math.abs(shown - 1) < 1e-6 ? (
            // the centre: the word, or on a narrow card (it would not fit beside a three-digit tempo) 100%
            <>
              <span className="sel-tempo-wl">{rateWord(id, shown)}</span>
              <span className="sel-tempo-ws">100%</span>
            </>
          ) : (
            rateWord(id, shown)
          )}
        </button>
      </div>
      <div className="sel-tempo-row">
        <button type="button" className="sel-tempo-nudge" id="sel-tempo-less" disabled={locked || rate <= r.min + 1e-6} aria-label={tr("SLOWER")} onClick={() => nudge(-1)}>
          ‹
        </button>
        <div
          ref={track}
          className="sel-tempo-track"
          id="sel-tempo-track"
          role="slider"
          tabIndex={locked ? -1 : 0}
          aria-label={tr("TEMPO")}
          aria-valuemin={Math.round(r.min * 100)}
          aria-valuemax={Math.round(r.max * 100)}
          aria-valuenow={Math.round(shown * 100)}
          aria-valuetext={`${beatText(id, bpm)} · ${Math.round(shown * 100)}%`}
          onPointerDown={(e) => {
            if (locked) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            setDrag(at(e.clientX));
          }}
          onPointerMove={(e) => {
            if (drag === null) return;
            const n = at(e.clientX);
            if (n !== drag) setDrag(n);
          }}
          onPointerUp={() => {
            if (drag === null) return;
            set(drag);
            setDrag(null);
          }}
          onPointerCancel={() => setDrag(null)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") nudge(-1);
            if (e.key === "ArrowRight" || e.key === "ArrowUp") nudge(1);
          }}
        >
          <i className="sel-tempo-bed" />
          {zone(brown, red, "z2")}
          {zone(red, 99, "z3")}
          {marks.map((m) => (
            <i key={m.word} className="sel-tempo-tick" style={{ left: `${xOfRate(r, m.rate) * 100}%` }} />
          ))}
          <i className="sel-tempo-tick mid" style={{ left: "50%" }} />
          <i className="sel-tempo-thumb" style={{ left: `${xOfRate(r, shown) * 100}%` }} />
        </div>
        <button type="button" className="sel-tempo-nudge" id="sel-tempo-more" disabled={locked || rate >= r.max - 1e-6} aria-label={tr("FASTER")} onClick={() => nudge(1)}>
          ›
        </button>
      </div>
    </div>
  );
}
