/**
 * The track panel (Dnew-atlas-track-panel-2; the owner chose layout B, Ableton's track headers): one row a voice (a colour tab, the name,
 * the instrument picker, a level bar with its meter, a pan, M and S) and a DRUMS row whose picker holds every drummer. The levels are the
 * listener's own (mixer.ts, module state; left alone nothing is routed: the game's own sound), the instruments the engine's mix, the drums
 * the engine's choice (drums.ts): none of it is stored, none of it the game's setting.
 */
import { useEffect, useReducer, useState } from "react";
import { DRUMS, MIX_LEVEL_MAX, mixerActive, onMixer, resetMixer, setStrip, stripOf } from "../touch/chip/mixer.ts";
import type { PatchId } from "../touch/sound.ts";
import type { ListenEngine } from "./engine.ts";
import { drumOptions, type DrumOption } from "./drums.ts";
import { Meter } from "./levels.tsx";
import { shortName } from "./ranges.ts";

export interface TrackRow {
  v: number;
  name: string;
  hand?: string;
  ink: string;
  /** The instruments this voice may take (ranges.ts fitFor), the sound's own first. */
  choices: PatchId[];
  /** What plays now. */
  playing: PatchId[];
}

function Controls({ engine, v, name, ink }: { engine: ListenEngine; v: number; name: string; ink: string }) {
  const s = stripOf(v);
  const set = (p: Partial<typeof s>) => {
    setStrip(v, p);
    engine.mixerChanged();
  };
  return (
    <>
      <div className="al-level" style={{ ["--ink" as string]: ink }}>
        <Meter engine={engine} v={v} />
        <input type="range" min={0} max={MIX_LEVEL_MAX} step={0.01} value={s.level} onChange={(e) => set({ level: Number(e.target.value) })} onDoubleClick={() => set({ level: 1 })} aria-label={`${name} level`} />
      </div>
      <input type="range" className="al-pan" min={-1} max={1} step={0.05} value={s.pan} onChange={(e) => set({ pan: Number(e.target.value) })} onDoubleClick={() => set({ pan: 0 })} aria-label={`${name} pan`} />
      <div className="al-ms">
        <button type="button" className={s.mute ? "on" : ""} aria-pressed={s.mute} aria-label={`${name} mute`} onClick={() => set({ mute: !s.mute })}>
          M
        </button>
        <button type="button" className={s.solo ? "on solo" : ""} aria-pressed={s.solo} aria-label={`${name} solo`} onClick={() => set({ solo: !s.solo })}>
          S
        </button>
      </div>
    </>
  );
}

export interface TracksProps {
  engine: ListenEngine;
  piece: string;
  sound: string;
  rows: TrackRow[];
  flip: (v: number, id: PatchId) => void;
  /** Whether any voice has instruments other than the sound's own. */
  mixed: boolean;
  resetInstruments: () => void;
  /** The drums choice's select key (kept by the page: the same style may be offered twice, as a band's drummer and as a style). */
  drumKey: string;
  setDrumKey: (key: string, style: string | null) => void;
}

export function Tracks(p: TracksProps) {
  const { engine, rows } = p;
  const [, bump] = useReducer((n: number) => n + 1, 0);
  useEffect(() => onMixer(bump), []);
  const [open, setOpen] = useState<number | null>(null);
  const opts = drumOptions(p.piece, p.sound);
  const group = (g: DrumOption["group"]) => opts.filter((o) => o.group === g);
  const kit = (o: DrumOption) => (
    <option key={o.key} value={o.key}>
      {o.label}
      {o.fits === false ? " (other metre)" : ""}
    </option>
  );
  return (
    <section className="al-tracks" id="al-tracks" aria-label="Tracks">
      {rows.map((r) => {
        const multi = r.choices.length > 1;
        return (
          <div className="al-track" key={r.v} style={{ ["--ink" as string]: r.ink }} role="group" aria-label={`Track ${r.v + 1}`}>
            <span className="al-tab" aria-hidden="true" />
            <div className="al-thead">
              <span className="al-tname">{r.hand ?? `VOICE ${r.v + 1}`}</span>
              <button type="button" className="al-pick" aria-expanded={open === r.v} disabled={!multi} onClick={() => setOpen(open === r.v ? null : r.v)} title="Instruments">
                {r.name}
                {multi ? " ▾" : ""}
              </button>
            </div>
            <Controls engine={engine} v={r.v} name={r.name} ink={r.ink} />
            {open === r.v && multi && (
              <div className="al-choices" role="group" aria-label={`Instruments for track ${r.v + 1}`}>
                {r.choices.map((id) => {
                  const on = r.playing.includes(id);
                  return (
                    <button type="button" key={id} className={on ? "on" : ""} aria-pressed={on} onClick={() => p.flip(r.v, id)}>
                      {shortName(id)}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
      <div className="al-track al-drums" style={{ ["--ink" as string]: "#8a91b4" }} role="group" aria-label="Drums track">
        <span className="al-tab" aria-hidden="true" />
        <div className="al-thead">
          <span className="al-tname">DRUMS</span>
          <select
            id="al-drums"
            className="al-pick"
            aria-label="Drummer"
            value={p.drumKey}
            onChange={(e) => {
              const o = opts.find((x) => x.key === e.target.value);
              if (o) p.setDrumKey(o.key, o.style);
            }}
          >
            {kit(opts[0]!)}
            {kit(opts[1]!)}
            <optgroup label="BAND KITS">{group("kits").map(kit)}</optgroup>
            <optgroup label="THIS SOUND'S HOME">{group("sound").map(kit)}</optgroup>
            <optgroup label="EVERY STYLE">{group("all").map(kit)}</optgroup>
          </select>
        </div>
        <Controls engine={engine} v={DRUMS} name="DRUMS" ink="#8a91b4" />
      </div>
      <div className="al-trackfoot">
        <button type="button" className="al-reset" disabled={!mixerActive() && !p.mixed} aria-label="Levels and instruments back to the sound's own" onClick={() => (resetMixer(), engine.mixerChanged(), p.resetInstruments())}>
          ↺ RESET
        </button>
      </div>
    </section>
  );
}
