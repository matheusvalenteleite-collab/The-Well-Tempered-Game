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
import type { PatchId } from "../touch/sound.ts";
import { RATE_MAX, RATE_MIN, rateAt, scrubX, sectionAt, sectionsOf, xOfRate } from "../bench/listen.ts";
import { ownSoundFor, soundFor } from "../touch/piece-sound.ts";
import { barAt, fugueById, loadExtras } from "../touch/fugue.ts";
import { inkOf } from "../touch/voice-inks.ts";
import { ListenEngine, type ListenState } from "./engine.ts";
import { installPacks } from "./assets.ts";
import { bwvOf, listenGroups, whereInGame } from "./pieces.ts";
import { buildTree } from "./browse.ts";
import { Browser } from "./browser.tsx";
import { DRUMS, LevelMixer, type Lane } from "./levels.tsx";
import { download, encodeWav, exportName, renderPiece } from "./export.ts";
import { fitFor, shortName } from "./ranges.ts";
import { SeekBar } from "./seek.tsx";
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
  const root = useMemo(() => buildTree(groups, pieceTitle), [groups]);
  const [levelsOpen, setLevelsOpen] = useState(false);
  const [busy, setBusy] = useState<number | null>(null);
  const [st, setSt] = useState<ListenState | null>(null);
  const [note, setNote] = useState("");
  const [drag, setDrag] = useState<number | null>(null);
  /** The mixer (D2004): each voice's instruments, null where the sound's own plays; kept for one piece on one sound. */
  const [mix, setMixState] = useState<(PatchId[] | null)[]>([]);
  const [mixOpen, setMixOpen] = useState(false);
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
  const mixKey = st ? `${st.piece}|${st.sound}` : "";
  const mixFor = useRef("");
  if (mixFor.current !== mixKey) {
    mixFor.current = mixKey;
    if (mix.length) setMixState([]);
  }
  const own = useMemo(() => (st ? engine.ownInstruments() : []), [mixKey]);
  const playing = (v: number): PatchId[] => mix[v] ?? (own[v] ? [own[v]!] : []);
  const nameOf = (v: number) => {
    const ids = playing(v);
    return ids.length ? ids.map(shortName).join(" + ") : (f?.voiceNames[v] ?? `VOICE ${v + 1}`);
  };
  const choices = useMemo(
    () => (f && st ? f.voices.map((notes, v) => (own[v] && notes.length ? fitFor(st.sound, own[v], notes.map((n) => n[2])) : [])) : []),
    [mixKey, own],
  );
  const flip = (v: number, id: PatchId) => {
    const cur = playing(v);
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    if (!next.length) return;
    const m = f!.voices.map((_, i) => (i === v ? next : (mix[i] ?? null)));
    const clean = m.map((ids, i) => (ids && !(ids.length === 1 && ids[0] === own[i]) ? ids : null));
    setMixState(clean);
    void engine.setMix(clean.some(Boolean) ? clean : null);
  };
  const lanes: Lane[] = f ? [...f.voices.map((_, v) => ({ v, name: nameOf(v), ink: inkOf(v, f.voices.length) })), { v: DRUMS, name: "DRUMS", ink: "#8a91b4" }] : [];
  const exportWav = async () => {
    if (!f || !st || busy !== null) return;
    if (st.playing) engine.toggle();
    setNote("");
    setBusy(0);
    try {
      const r = await renderPiece({ piece: st.piece, sound: st.sound, voice: st.voice, rate: st.rate, mix: mix.some(Boolean) ? mix : null }, (d) => setBusy(d));
      const name = exportName(pieceTitle(f.id), bwvOf(f.id), st.sound, st.rate);
      download(encodeWav(r.left, r.right, r.rate), name);
      setNote(`Saved ${name}`);
    } catch (e) {
      setNote(`The export failed: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(null);
    }
  };
  const reset = () => {
    setMixState([]);
    void engine.setMix(null);
  };

  return (
    <div className="al-page">
      <Browser root={root} playing={st?.piece} pick={pick} title={pieceTitle} bwv={bwvOf} />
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
                  {nameOf(v)}
                  {f.voiceNames[v] ? <small className="al-hand">{f.voiceNames[v]}</small> : null}
                </button>
              ))}
              {choices.some((c) => c.length > 1) && (
                <button type="button" className={`al-mixdot${mixOpen ? " on" : ""}`} id="al-mixdot" aria-expanded={mixOpen} aria-label="Instruments per voice" onClick={() => setMixOpen(!mixOpen)}>
                  <i />
                </button>
              )}
            </div>
            {mixOpen && (
              <div className="al-glass" id="al-mixer" role="group" aria-label="Instruments per voice">
                {f.voices.map((_, v) => (
                  <div className="al-strip" key={v} style={{ ["--ink" as string]: inkOf(v, f.voices.length) }} role="group" aria-label={`Voice ${v + 1}`}>
                    {(choices[v] ?? []).map((id) => {
                      const on = playing(v).includes(id);
                      return (
                        <button type="button" key={id} className={on ? "on" : ""} aria-pressed={on} onClick={() => flip(v, id)} title={shortName(id)}>
                          {shortName(id)}
                        </button>
                      );
                    })}
                  </div>
                ))}
                <button type="button" className="al-reset" aria-label="The sound's own instruments" onClick={reset} disabled={!mix.some(Boolean)}>
                  ↺
                </button>
              </div>
            )}
            <div className="al-row">
              <button type="button" className={levelsOpen ? "on" : ""} aria-expanded={levelsOpen} onClick={() => setLevelsOpen(!levelsOpen)}>
                LEVELS
              </button>
              <button type="button" onClick={() => void exportWav()} disabled={busy !== null}>
                {busy === null ? "EXPORT WAV" : `RENDERING ${Math.round(busy * 100)}%`}
              </button>
            </div>
            {levelsOpen && <LevelMixer engine={engine} lanes={lanes} />}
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
            <SeekBar f={f} pos={pos} seek={(t) => engine.seek(t)} ink={inkOf(st.voice, f.voices.length)} />
            {note && <p className="al-note">{note}</p>}
            <p className="al-where-game">{whereInGame(f.id)}</p>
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
