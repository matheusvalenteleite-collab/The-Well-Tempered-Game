/**
 * The Atlas LISTEN tab (docs/catalogue/atlas/listen/): every piece of the game, heard as the game's LISTEN plays it, on the game's
 * sounds (the selection's picker), at a chosen tempo, with play, pause and the piece's map to seek. A computer page first (1440 wide);
 * a phone's 390 stacks the list over the player. The game's own state is untouched: nothing here is stored.
 */
import { StrictMode, useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { APP } from "../bench/config.ts";
import { applyGuitarTilt, applyNewMech, applySlurs, applySynth } from "../bench/new-mech.ts";
import { applyRepeat } from "../bench/repeat.ts";
import { applyTempoMap } from "../bench/tempo-map-flag.ts";
import { applyLiteDrums } from "../bench/LiteDrums.tsx";
import { SoundSelect } from "../bench/SoundSelect.tsx";
import { soundsFor } from "../bench/capella-sounds.ts";
import { pieceTitle } from "../bench/Selection.tsx";
import { ListenMap } from "../bench/ListenTransport.tsx";
import { RATE_MAX, RATE_MIN, rateAt, scrubX, sectionAt, sectionsOf, xOfRate } from "../bench/listen.ts";
import { ownSoundFor, soundFor } from "../touch/piece-sound.ts";
import { barAt, fugueById, loadExtras } from "../touch/fugue.ts";
import { inkOf } from "../touch/voice-inks.ts";
import { ListenEngine, type ListenState } from "./engine.ts";
import { installPacks } from "./assets.ts";
import { bwvOf, listenGroups } from "./pieces.ts";
import "../bench/fonts/press-start-2p.css";
import "../touch/touch.css";
import "../bench/bench.css";
import "./atlas-listen.css";

installPacks();
APP.lite = true;
APP.dev = false;
applyNewMech();
applyGuitarTilt();
applySynth();
applySlurs();
applyRepeat();
applyTempoMap();
applyLiteDrums(false);

const engine = new ListenEngine();
(window as unknown as { __atlasListen?: ListenEngine }).__atlasListen = engine;
const soundOf = (id: string) => soundFor(id, {}, "harpsichordSampled");

function App() {
  const groups = useMemo(listenGroups, []);
  const [q, setQ] = useState("");
  const [st, setSt] = useState<ListenState | null>(null);
  const [note, setNote] = useState("");
  const [drag, setDrag] = useState<number | null>(null);
  const pos = useRef(0);
  const first = groups[0]?.ids[1] ?? groups[0]?.ids[0] ?? "wtc1f01";

  useEffect(() => {
    engine.onChange = (s) => {
      const f = engine.f;
      pos.current = f ? scrubX(f, s.tick) : 0;
      setSt((o) => (o && o.piece === s.piece && o.sound === s.sound && o.voice === s.voice && o.rate === s.rate && o.playing === s.playing && f && barAt(f, o.tick) === barAt(f, s.tick) ? o : s));
    };
    void engine.setPiece(first, soundOf(first));
    return () => engine.stop();
  }, []);

  const f = st ? fugueById(st.piece) : null;
  const words = q.trim().toLowerCase();
  const shown = groups
    .map((g) => ({ ...g, ids: words ? g.ids.filter((id) => `${pieceTitle(id)} ${bwvOf(id)} ${id} ${g.section} ${g.tab}`.toLowerCase().includes(words)) : g.ids }))
    .filter((g) => g.ids.length);

  const pick = (id: string) => {
    setNote("");
    void engine.setPiece(id, soundOf(id)).then(() => void engine.play().then((ok) => !ok && setNote("The sound is off: press ▶.")));
  };
  const toggle = () => {
    setNote("");
    const r = engine.toggle();
    if (r) void r.then((ok) => !ok && setNote("The sound is off: press ▶ again."));
  };
  const sounds = f ? soundsFor(f.id) : [];
  const sec = f && st ? sectionAt(sectionsOf(f), st.tick) : null;
  const rate = drag ?? st?.rate ?? 1;

  return (
    <div className="al-page">
      <aside className="al-list">
        <input className="al-search" type="search" placeholder="Search: title, BWV, key…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the pieces" />
        <div className="al-scroll" role="listbox" aria-label="Pieces">
          {shown.map((g) => (
            <section key={g.tab + g.section}>
              <h3>
                {g.tab}
                {g.section ? <span> · {g.section}</span> : null}
              </h3>
              {g.ids.map((id) => (
                <button type="button" key={id} role="option" aria-selected={st?.piece === id} className={st?.piece === id ? "on" : ""} onClick={() => pick(id)}>
                  <span className="al-t">{pieceTitle(id)}</span>
                  <span className="al-b">{bwvOf(id)}</span>
                </button>
              ))}
            </section>
          ))}
        </div>
      </aside>
      <main className="al-player">
        {f && st ? (
          <>
            <h2>
              {pieceTitle(f.id)} <span className="al-bwv">{bwvOf(f.id)}</span>
            </h2>
            <p className="al-sub">{f.title}</p>
            <div className="al-row">
              <SoundSelect id="al-sound" value={st.sound} set={(s) => void engine.setSound(s)} sounds={sounds} own={ownSoundFor(f.id)} />
            </div>
            <div className="al-row al-voices" role="group" aria-label="Voice followed">
              <span>FOLLOW</span>
              {f.voices.map((_, v) => (
                <button type="button" key={v} className={v === st.voice ? "on" : ""} style={{ borderColor: inkOf(v, f.voices.length) }} onClick={() => engine.setVoice(v)} aria-pressed={v === st.voice}>
                  {f.voiceNames[v] ?? `VOICE ${v + 1}`}
                </button>
              ))}
            </div>
            <div className="al-row al-tempo">
              <label htmlFor="al-rate">TEMPO</label>
              <input
                id="al-rate"
                type="range"
                min={0}
                max={1}
                step={0.005}
                value={xOfRate(rate)}
                onChange={(e) => setDrag(rateAt(Number(e.target.value)))}
                onPointerUp={() => drag !== null && (engine.setRate(drag), setDrag(null))}
                onKeyUp={() => drag !== null && (engine.setRate(drag), setDrag(null))}
                onBlur={() => drag !== null && (engine.setRate(drag), setDrag(null))}
              />
              <span className="al-bpm">
                ×{rate.toFixed(2)} · {Math.round(drag !== null ? (st.bpm / st.rate) * drag : st.bpm)} BPM
              </span>
              <button type="button" className="al-small" onClick={() => engine.setRate(1)} disabled={st.rate === 1}>
                GAME'S TEMPO
              </button>
            </div>
            <div className="al-row al-transport">
              <button type="button" onClick={() => engine.prev()} aria-label="Previous section">
                ⏮
              </button>
              <button type="button" className="al-play" id="al-play" onClick={toggle} aria-label={st.playing ? "Pause" : "Play"}>
                {st.playing ? "❚❚" : "▶"}
              </button>
              <button type="button" onClick={() => engine.next()} aria-label="Next section">
                ⏭
              </button>
              <span className="al-where">
                BAR {barAt(f, st.tick)} / {f.bars.length}
                {sec?.name ? ` · ${sec.name}` : ""}
              </span>
            </div>
            <div className="al-map">
              <ListenMap f={f} voice={st.voice} pos={pos} seek={(t) => engine.seek(t)} />
            </div>
            {note && <p className="al-note">{note}</p>}
            <p className="al-foot">
              The game's own LISTEN: its sounds, its band, its tempo (×1 is the game's). {RATE_MIN}× to {RATE_MAX}×.
            </p>
          </>
        ) : (
          <p className="al-note">Loading the pieces…</p>
        )}
      </main>
    </div>
  );
}

void loadExtras()
  .catch(() => undefined)
  .then(() =>
    createRoot(document.getElementById("root")!).render(
      <StrictMode>
        <App />
      </StrictMode>,
    ),
  );
