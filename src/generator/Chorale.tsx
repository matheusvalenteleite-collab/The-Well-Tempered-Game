/**
 * The chorale generator: a hymn and a key; three stages (plain, harmony, figuration), each written for
 * the whole chorale or for one phrase, each redone at will (src/chorale/generate/studio.ts); the score;
 * play, pause, play from a phrase or a bar; the sound.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { HYMNS, keysFor, linesOf, pieceOf, trainStudio, writeStage, type Draft, type Piece, type Studio } from "../chorale/generate/studio.ts";
import { playChorale } from "../audio/chorale-performance.ts";
import { WtcPage, type WtcScoreVoice } from "../ui/notation/WtcScore.tsx";
import { pageRows, useRowBars } from "../ui/notation/page-rows.ts";
import { rng } from "../counterpoint/choices/cantus.ts";
import { audio, store, stored } from "../ui/shared.ts";
import type { Step } from "../music/pitch.ts";
import { applySound, DEFAULT_CHOICE, INSTRUMENTS, TEMPERAMENTS, type SoundChoice } from "./sound.ts";

const STAGES = [
  { n: 1, name: "Plain", about: "Chords, bass and inner voices, in crotchets: the most usual choices." },
  { n: 2, name: "Harmony", about: "Richer chords from Bach's practice, near the plain ones; cadences kept." },
  { n: 3, name: "Figuration", about: "Passing notes, suspensions and quavers in the lower voices." },
] as const;
const VOICE_NAMES = ["Soprano", "Alto", "Tenor", "Bass"];
const MAJOR_BY_SIG: Record<number, string> = { [-7]: "Cb", [-6]: "Gb", [-5]: "Db", [-4]: "Ab", [-3]: "Eb", [-2]: "Bb", [-1]: "F", 0: "C", 1: "G", 2: "D", 3: "A", 4: "E", 5: "B", 6: "F#", 7: "C#" };
const signatureOf = (n: number): Record<Step, number> => {
  const sig: Record<Step, number> = { C: 0, D: 0, E: 0, F: 0, G: 0, A: 0, B: 0 };
  const order: Step[] = n > 0 ? ["F", "C", "G", "D", "A", "E", "B"] : ["B", "E", "A", "D", "G", "C", "F"];
  for (let i = 0; i < Math.abs(n); i++) sig[order[i]] += n > 0 ? 1 : -1;
  return sig;
};
const keyName = (tonic: string, mode: string) => `${tonic.replace("b", "♭").replace("#", "♯")} ${mode}`;
const INK = { soprano: "#1d1b17", lower: "#1d1b17" };

let studio: Studio | null = null;
const getStudio = () => (studio ??= trainStudio());

/** Bar numbers as the score counts them (an upbeat is bar 0). */
function barsOf(piece: Piece) {
  const [num, den] = piece.meter.split("/").map(Number);
  const barUnits = (32 * num) / den;
  const shift = piece.pickup ? barUnits - piece.pickup : 0;
  const barOf = (u: number) => Math.floor((u + shift) / barUnits);
  const bars = Math.ceil((piece.length + shift) / barUnits);
  return { barUnits, shift, barOf, bars, label: (b: number) => b + (piece.pickup ? 0 : 1) };
}

export function ChoraleGenerator({ onBack }: { onBack(): void }) {
  const [ready, setReady] = useState(studio !== null);
  const [hymn, setHymn] = useState(() => stored("gen.hymn", HYMNS[0].no, (v) => HYMNS.some((h) => h.no === v)));
  const [tonic, setTonic] = useState<string | null>(() => stored<string | null>("gen.tonic", null));
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [menu, setMenu] = useState<number | null>(null);
  const [soundOpen, setSoundOpen] = useState(false);
  const [sound, setSound] = useState<SoundChoice>(() => stored("gen.sound", DEFAULT_CHOICE, (v) => typeof v === "object" && v !== null));
  const [playing, setPlaying] = useState(false);
  const [cursor, setCursor] = useState(-1);
  const [pausedAt, setPausedAt] = useState<number | null>(null);
  const rowBars = useRowBars();

  useEffect(() => {
    if (ready) return;
    const id = window.setTimeout(() => (getStudio(), setReady(true)), 30);
    return () => window.clearTimeout(id);
  }, [ready]);
  useEffect(() => store("gen.hymn", hymn), [hymn]);
  useEffect(() => store("gen.tonic", tonic), [tonic]);
  useEffect(() => {
    applySound(sound);
    store("gen.sound", sound);
  }, [sound]);
  useEffect(() => () => audio.stop(), []);

  const keys = useMemo(() => (ready ? keysFor(getStudio(), hymn) : []), [ready, hymn]);
  const key = keys.find((k) => k.tonic === tonic) ?? keys.find((k) => k.own) ?? null;
  const piece = useMemo(() => (ready && key ? pieceOf(getStudio(), hymn, key.tonic) : null), [ready, hymn, key?.tonic]);
  const id = piece ? `${piece.no}|${piece.key.tonic}` : "";
  const draft = drafts[id] ?? null;
  const lines = useMemo(() => (piece ? (draft ? linesOf(piece, draft) : [piece.surface, [], [], []]) : null), [piece, draft]);
  const meta = piece ? barsOf(piece) : null;

  const stop = () => {
    audio.stop();
    setPlaying(false);
    setCursor(-1);
    setPausedAt(null);
  };
  // a new hymn, key or draft stops the playback
  useEffect(() => stop(), [id]);

  const write = (stage: 1 | 2 | 3, phrase: number | null) => {
    if (!piece) return;
    setMenu(null);
    setError(null);
    setBusy(phrase === null ? `Writing stage ${stage}…` : `Writing stage ${stage}, phrase ${phrase + 1}…`);
    const wasPlaying = playing;
    if (wasPlaying) stop();
    window.setTimeout(() => {
      try {
        const next = writeStage(getStudio(), piece, draft, stage, phrase === null ? [] : [phrase], rng((Date.now() ^ (stage * 7919)) >>> 0));
        setDrafts((d) => ({ ...d, [id]: next }));
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
      setBusy(null);
    }, 30);
  };

  const view = useMemo(() => {
    if (!piece || !lines || !meta) return null;
    const quarters = (u: number) => (u + meta.shift) / 8;
    const voices: WtcScoreVoice[] = lines.map((notes, v) => ({
      staff: v < 2 ? 0 : 1,
      ink: v === 0 ? INK.soprano : INK.lower,
      editable: false,
      notes: notes.map(([at, dur, pitch, f]) => ({ pitch, at: quarters(at), dur: dur / 8, fermata: Boolean(f) && (v === 0 || v === 3) })),
    }));
    const rows = pageRows({ voices, barQ: meta.barUnits / 8, bars: meta.bars, rowBars, cursor, key: `${id}`, label: (a, z) => `Bars ${meta.label(a)}–${meta.label(z - 1)}` });
    return { rows };
  }, [piece, lines, meta, rowBars, cursor, id]);

  const play = (from: number | null = null) => {
    if (!piece || !lines || !meta) return;
    if (playing && from === null) {
      audio.stop();
      setPlaying(false);
      setPausedAt(Math.max(0, cursor));
      return;
    }
    audio.stop();
    applySound(sound);
    setPlaying(true);
    const start = from ?? pausedAt ?? 0;
    setPausedAt(null);
    playChorale(audio, { voices: lines, barUnits: meta.barUnits, pickup: piece.pickup }, (b) => {
      if (b < 0) return stop();
      setCursor(b);
    }, start);
  };

  const level = (j: number) => draft?.level[j] ?? 0;
  const stageOpen = (s: number) => s === 1 || (draft !== null && draft.level.some((l) => l >= s - 1));
  const phraseOpen = (s: number, j: number) => s === 1 || level(j) >= s - 1;
  const wholeOpen = (s: number) => s === 1 || (draft !== null && draft.level.every((l) => l >= s - 1));
  const phraseBars = (j: number) => (piece && meta ? `bars ${meta.label(meta.barOf(piece.phrases[j].start))}–${meta.label(meta.barOf(piece.phrases[j].end - 1))}` : "");
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (menu === null) return;
    const off = (e: PointerEvent) => menuRef.current && !menuRef.current.contains(e.target as Node) && setMenu(null);
    window.addEventListener("pointerdown", off);
    return () => window.removeEventListener("pointerdown", off);
  }, [menu]);

  const h = HYMNS.find((x) => x.no === hymn)!;
  return (
    <div className="gen-screen">
      <header className="gen-bar">
        <button className="gen-back" onClick={() => (stop(), onBack())} aria-label="Back to the generators">‹ Generators</button>
        <h1 className="gen-title">Chorale Generator</h1>
        <button className="gen-btn ghost" aria-expanded={soundOpen} onClick={() => setSoundOpen(!soundOpen)}>Sound</button>
      </header>

      <section className="gen-setup" aria-label="The chorale">
        <label className="gen-field">
          <span>Hymn</span>
          <select id="gen-hymn" value={hymn} onChange={(e) => (setHymn(Number(e.target.value)), setTonic(null))}>
            {HYMNS.map((x) => (
              <option key={x.no} value={x.no}>{x.title}</option>
            ))}
          </select>
        </label>
        <label className="gen-field gen-key">
          <span>Key</span>
          <select id="gen-key" value={key?.tonic ?? ""} disabled={!ready} onChange={(e) => setTonic(e.target.value)}>
            {keys.map((k) => (
              <option key={k.tonic} value={k.tonic}>{keyName(k.tonic, k.mode)}{k.own ? " (Bach's)" : ""}</option>
            ))}
          </select>
        </label>
        <p className="gen-gloss">{h.english}{piece ? ` · melody as Bach set it, BWV ${piece.bwv}` : ""}</p>
      </section>

      {soundOpen && (
        <section className="gen-sound" aria-label="Sound">
          <label className="gen-field">
            <span>Instrument</span>
            <select id="gen-instrument" value={sound.instrument} onChange={(e) => setSound({ ...sound, instrument: e.target.value })}>
              {INSTRUMENTS.map((i) => (
                <option key={i.id} value={i.id}>{i.name} · {i.note}</option>
              ))}
            </select>
          </label>
          <label className="gen-field">
            <span>Temperament</span>
            <select id="gen-temperament" value={sound.temperament} onChange={(e) => setSound({ ...sound, temperament: e.target.value as SoundChoice["temperament"] })}>
              {TEMPERAMENTS.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </label>
          <label className="gen-field gen-range">
            <span>Tempo <b>♩ = {sound.tempo}</b></span>
            <input id="gen-tempo" type="range" min={40} max={132} value={sound.tempo} onChange={(e) => setSound({ ...sound, tempo: Number(e.target.value) })} />
          </label>
          <label className="gen-field gen-range">
            <span>Volume <b>{sound.volume}%</b></span>
            <input id="gen-volume" type="range" min={0} max={100} value={sound.volume} onChange={(e) => setSound({ ...sound, volume: Number(e.target.value) })} />
          </label>
          <div className="gen-field">
            <span>Voices heard</span>
            <div className="gen-voices">
              {VOICE_NAMES.map((n, v) => (
                <button key={n} className="gen-chip" aria-pressed={sound.heard[v]} onClick={() => setSound({ ...sound, heard: sound.heard.map((x, u) => (u === v ? !x : x)) })}>{n[0]}<span className="gen-sr">{n}</span></button>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="gen-box" aria-label="Score">
        <div className="gen-paper">
          {piece && view && meta ? (
            <WtcPage fitWidth rows={view.rows} keySig={MAJOR_BY_SIG[piece.sig] ?? "C"} signature={signatureOf(piece.sig)} time={piece.meter} barQuarters={meta.barUnits / 8} selected={null} onSlot={() => undefined} />
          ) : (
            <p className="gen-wait">Reading Bach's chorales…</p>
          )}
        </div>
        {busy && <div className="gen-busy" role="status">{busy}</div>}
      </section>

      {piece && (
        <ol className="gen-phrases" aria-label="Phrases and the stage each has reached">
          {piece.phrases.map((_, j) => (
            <li key={j} className={`gen-phrase l${level(j)}`} title={`Phrase ${j + 1}, ${phraseBars(j)}: ${level(j) ? STAGES[level(j) - 1].name.toLowerCase() : "melody only"}`}>
              <span className="gen-phrase-n">{j + 1}</span>
              <span className="gen-pips" aria-hidden="true">{[1, 2, 3].map((s) => <i key={s} className={level(j) >= s ? "on" : ""} />)}</span>
            </li>
          ))}
        </ol>
      )}

      {error && <p className="gen-error" role="alert">{error}</p>}

      <section className="gen-stages" aria-label="Write">
        {STAGES.map((s) => (
          <div key={s.n} className="gen-stage" ref={menu === s.n ? menuRef : undefined}>
            <button className={`gen-btn stage${s.n === 1 && !draft ? " primary" : ""}`} disabled={!piece || !!busy || !stageOpen(s.n)} aria-expanded={menu === s.n} onClick={() => setMenu(menu === s.n ? null : s.n)}>
              <span className="gen-stage-n">{s.n}</span>
              <span className="gen-stage-text">
                <b>{s.name}</b>
                <small>{s.about}</small>
              </span>
            </button>
            {menu === s.n && piece && (
              <div className="gen-menu" role="menu">
                <button role="menuitem" disabled={!wholeOpen(s.n)} onClick={() => write(s.n, null)}>Generate the whole chorale</button>
                {piece.phrases.map((_, j) => (
                  <button key={j} role="menuitem" disabled={!phraseOpen(s.n, j)} onClick={() => write(s.n, j)}>
                    Generate phrase {j + 1} <small>{phraseBars(j)}</small>
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </section>

      <footer className="gen-transport" aria-label="Listen">
        <button className="gen-play" disabled={!piece} onClick={() => play()} aria-label={playing ? "Pause" : "Play"}>{playing ? "❚❚" : "▶"}</button>
        <label className="gen-field gen-from">
          <span>Play from</span>
          <select id="gen-from" value="" disabled={!piece || !meta} onChange={(e) => e.target.value !== "" && play(Number(e.target.value))}>
            <option value="">Choose…</option>
            {piece && meta && (
              <>
                <optgroup label="Phrases">
                  {piece.phrases.map((p, j) => (
                    <option key={`p${j}`} value={meta.barOf(p.start)}>Phrase {j + 1} ({phraseBars(j)})</option>
                  ))}
                </optgroup>
                <optgroup label="Bars">
                  {Array.from({ length: meta.bars }, (_, b) => (
                    <option key={`b${b}`} value={b}>Bar {meta.label(b)}</option>
                  ))}
                </optgroup>
              </>
            )}
          </select>
        </label>
        {(playing || pausedAt !== null) && <button className="gen-btn ghost" onClick={stop}>Stop</button>}
        <span className="gen-now">{playing && meta && cursor >= 0 ? `Bar ${meta.label(cursor)}` : pausedAt !== null && meta ? `Paused at bar ${meta.label(pausedAt)}` : ""}</span>
      </footer>
    </div>
  );
}
