/**
 * D371 (Mario and Luigi's report, 2, option B): play.html's selection screen on a phone held sideways,
 * laid out as the play screen is (the hands already know it): three columns, 20% · 60% · 20%. LEFT, learn
 * and browse: the wordmark (wordmark.ts) and the version, the big TUTORIAL button (Herr Bach, the lessons
 * done, BEGIN or CONTINUE) and the collections play.html shows (Book I alone for the friends; all four
 * once unlocked). CENTRE: Book I's 24 fugues at once, 6 × 4 in Bach's order (C, c, C♯, c♯ …), no
 * scrolling, each tile its picture (emblem.ts, for now), number and key, level, grade or ✓, and D's NEXT
 * ribbon on the piece to play next (lite.ts liteSuggested); MORE BACH and CHORALES keep their scrolling
 * lists (LiteGrid, bare). RIGHT, do: SETTINGS and the language, the chosen piece (its picture, name,
 * level, voices, best), the voice to play, HEAR THE SUBJECT, OPTIONS (the pop-up: drums, tempo, how to
 * play) and a big ▶ PLAY under the right thumb. The first visit (nothing played, no lesson done): the
 * TUTORIAL glows, the grid is dimmed but works, and the right column says in one sentence where to start.
 */
import { WhatsNew } from "./WhatsNew.tsx";
import { BandRoom } from "./BandRoom.tsx";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { auditionUrl, soundBlurb } from "../touch/sound-blurbs.ts";
import { FugueAbout } from "./FugueAbout.tsx";
import type { Performed } from "./HearSubject.tsx";
import { lang, partName, pieceName, tr, type Lang } from "../i18n/index.ts";
import { extrasLoaded, fugueById, loadExtras } from "../touch/fugue.ts";
import { showFamilies } from "../touch/voice-inks.ts";
import { fugueName } from "../touch/fugue-names.ts";
import { fugueOfPrelude, preludeOfFugue, preludeReady, worldOf } from "../touch/prelude-plan.ts";
import { inkOf } from "../touch/MusicBox.tsx";
import { Portrait } from "./Bach.tsx";
import { FitEmblem } from "./FitEmblem.tsx";
import { versionLine, Wordmark } from "./Intro.tsx";
import { GRADE_INK, LiteGrid, PixelGear, storedTab, storeTab } from "./LiteGrid.tsx";
import { popTitle } from "./PlayPop.tsx";
import { filmOf } from "./films.ts";
import { TempoBar, type TempoBarProps } from "./TempoBar.tsx";
import { SOUND_GROUPS } from "./SoundSelect.tsx";
import { aofLabel, invOf } from "./aof-label.ts";
import { AOF_IDS, GOLD_IDS, INV_IDS, BEFORE_JUDGING, bestScore, liteAll, liteFirstVisit, liteLevel, liteSuggested, liteTabs, liteTabOf, type LiteTab } from "./lite.ts";

/** A piece named as the list names it (D283: in the language chosen; no BWV, D343). */
export function pieceTitle(id: string): string {
  const f = fugueById(id);
  if (/^wtc[12][fp]\d\d$/.test(id)) return lang() === "en" ? (popTitle(id).split(" · ").at(-1) ?? "") : pieceName(f.kind, f.key);
  // D750: an Invention or Sinfonia by its standard title, its key with it ("INVENTION 1 IN C MAJOR").
  const inv = invOf(id);
  if (inv) {
    if (lang() === "en") return f.title.toUpperCase();
    const k = keyWords(f.key);
    return `${tr(inv.kind)} ${inv.n} · ${k.tonic} ${k.mode}`;
  }
  return f.short ?? popTitle(id).split(" · ").at(-1) ?? f.title.toUpperCase();
}

/** The grid's pieces for a book tab (on a phone the fugues only). */
export const gridIds = (tab: LiteTab): string[] => (tab === "AOF" ? [...AOF_IDS] : tab === "INV" ? [...INV_IDS] : tab === "GOLD" ? [...GOLD_IDS] : liteAll(true).filter((id) => (id.startsWith("wtc2") ? "II" : "I") === tab));
/** D727: the tabs laid out as a grid of tiles (the books, THE ART OF FUGUE); the others as lists. */
export const gridTab = (t: LiteTab): boolean => t === "I" || t === "II" || t === "AOF" || t === "INV" || t === "GOLD";
/** D750: the grid tabs whose notes come with the extras (loaded when the tab opens). */
const extraTab = (t: LiteTab): boolean => t === "AOF" || t === "INV" || t === "GOLD";


export interface SelectionProps {
  /** The piece chosen (BenchApp's pick), its voice and the voices that may be taken. */
  piece: string;
  voice: number;
  singing: readonly number[];
  setVoice: (v: number) => void;
  select: (id: string) => void;
  play: () => void;
  /** D1295 (phase 1, the developer view only): ♪ LISTEN beside PLAY: the piece played by the game, with a transport (BenchApp, ListenTransport.tsx). */
  listen?: (id?: string) => void;
  /** The pop-up (the credits; D452: no longer linked from the selection's right column). */
  options: () => void;
  /** D452: HOW TO PLAY, the guide, from the left column. */
  howTo?: () => void;
  /** A MORE BACH or CHORALES card: the pop-up straight away, as before. */
  open: (id: string) => void;
  hear?: (id: string) => void;
  beaten: readonly string[];
  best?: Readonly<Record<string, string>>;
  scores?: Readonly<Record<string, number>>;
  bestOld?: Readonly<Record<string, string>>;
  scoresOld?: Readonly<Record<string, number>>;
  soundOf?: (id: string) => string;
  settings: () => void;
  setLang?: (l: Lang) => void;
  /** D680 (design studio): BASICS with Glenn, the first of three tutorials, in the TUTORIAL slot; glowing while a beginner. D1004: for every player. */
  /** D1005: `soon`, the INTERMEDIATE and ADVANCED rows (UNDER CONSTRUCTION): the developer view only. */
  basics?: { beginner: boolean; start: () => void; soon?: boolean };
  /** TOOLS, once unlocked. */
  beside?: ReactNode;
  /** The piece last opened this visit (D295): back from it, it stays chosen. */
  current?: string;
  /** A line under the piece (the headphone delay in force, D260). */
  note?: ReactNode;
  /** D382: Book II just earned: the note is shown; called once it is seen (tapped, or BOOK II opened). */
  bookTwo?: () => void;
  /** D441, the Glenn pilot: Glenn's film of the chosen piece, where it has one. */
  learn?: (id: string) => void;
  /** D988 (the owner: "ship book I preludes to main game developer mode"): PRELUDE | FUGUE and the tiles' P, the developer view only for now. */
  preludes?: boolean;
  /** D442, the Glenn pilot: a key's prelude or fugue played (the fugue only once its prelude is finished). */
  playPiece?: (id: string) => void;
  /** Design studio (D463): the chosen piece's TEMPO, one button cycling SLOW · DEFAULT · FAST; `locked` until an A opens it (D356). */
  /** D1480: the TEMPO slider (TempoBar), or its three steps while a pre-made sound is chosen. */
  tempo?: TempoBarProps;
  /** D458: the chosen piece's SAVED PERFORMANCES (how many; opens them), under PLAY. */
  takes?: { n: number; open: () => void };
  /** D449: HEAR THE SUBJECT inside ABOUT THIS FUGUE: the sound's play, and its stop (the box closed). */
  subject?: { play: (notes: Performed, voice: number) => Promise<number>; stop: () => void };
  /** D1223: CLEAR VOICE, the player's own line a little more distinct (pieces of three lines or more), on or off for the piece. */
  clear?: { on: boolean; toggle: () => void };
  /** D450 (the owner: "Move the DRUMS button to the right column … 3 DRUM presets … the player can cycle through"): on or off, and the piece's presets. */
  drums?: {
    on: boolean;
    toggle: () => void;
    /** D453: the whole menu (drum-library.ts drumMenuFor: HOME first, then the sound's family, then every other style). */
    presets: readonly { id: string; name: string; family?: string; home?: boolean; fits?: boolean }[];
    preset?: string;
    /** D453: how many of the menu the quick round goes through (HOME and the sound's family); all where unset. */
    quick?: number;
    /** D453: the next of the quick round; D940: only where there is no grid (`choose`) to open. */
    cycle?: () => void;
    /** D453: a style chosen in the grid (D940: opened by the style's knob). */
    choose?: (id: string) => void;
  };
  /** Design studio (D463): the chosen piece's SOUND, a native list (the system's wheel on a phone). */
  sound?: { locked?: boolean; value: string; name: string; sounds: readonly (readonly [id: string, name: string])[]; own?: string; ownName?: string; set: (id: string) => void; band?: (id: string) => { preset: string; count: number } | null };
}

export function Selection(p: SelectionProps) {
  const { piece, beaten, best = {}, scores = {}, bestOld = {}, scoresOld = {} } = p;
  const tabs = liteTabs();
  const shown = (t: LiteTab) => tabs.some(([x]) => x === t);
  const [tab, setTab] = useState<LiteTab>(() => (shown(liteTabOf(piece)) && gridTab(liteTabOf(piece)) ? liteTabOf(piece) : storedTab()));
  // D727: THE ART OF FUGUE's notes load with the extras, on demand (its tiles once they are in).
  const [aofReady, setAofReady] = useState(extrasLoaded());
  useEffect(() => {
    if (extraTab(tab) && !aofReady) void loadExtras().then(() => setAofReady(true), () => {});
  }, [tab, aofReady]);
  const pick = (t: LiteTab) => (setTab(t), storeTab(t), t === "II" && p.bookTwo?.());
  const won = new Set(beaten);
  // D1004: a first visit (nothing played) with BASICS. D1050: the old tutorial deleted.
  const first = !!p.basics && liteFirstVisit(beaten, 0);
  // The first visit: the right column says where to start until a tile is tapped.
  const [chosen, setChosen] = useState(!first || !!p.current);
  const grid = gridTab(tab) && (!extraTab(tab) || aofReady);
  const ids = grid ? gridIds(tab) : [];
  const next = grid ? liteSuggested(ids, won, first) : null;
  const choose = (id: string) => (setChosen(true), p.select(id));
  // D442, the Glenn pilot: a tile is a key (its prelude and fugue); the fugue open once the prelude is finished.
  // D980: and play.html's key for a WTC prelude, Book II's too (its tile is its fugue's).
  const pairKey = p.playPiece ? piece.replace(/^wtc1p/, "wtc1f") : fugueOfPrelude(piece);
  const fugueOpen = won.has(pairKey.replace(/^wtc1f/, "wtc1p")) || won.has(pairKey);
  return (
    <div className={`tb-sel${first ? " tb-sel-first" : ""}`} id="selection" role="main" aria-label="Pieces">
      <aside className="sel-col sel-left" id="sel-left">
        <div className="sel-brand">
          <h1 className="sel-title">
            <Wordmark unit={1.5} className="sel-mark" />
          </h1>
          <p className="sel-version" id="sel-version">
            {versionLine()}
          </p>
        </div>
        {p.basics && (
          <div className="sel-basics">
            <button type="button" id="card-basics" className={`sel-tutorial sel-basics-card${p.basics.beginner ? " sel-glow" : ""}`} onClick={p.basics.start}>
              <span className="sel-tut-head">
                <span className="sel-tut-face" aria-hidden="true">
                  <Portrait talking={false} who="glenn" />
                </span>
                <span className="sel-tut-words">
                  <span className="sel-tut-title">{tr("BASICS")}</span>
                  <span className="sel-tut-sub">{tr("WITH GLENN")}</span>
                </span>
              </span>
              <span className="sel-tut-go">▶ {tr("BEGIN")}</span>
            </button>
            {p.basics.soon && (
            <div className="sel-basics-later" aria-label={tr("UNDER CONSTRUCTION")}>
              {["INTERMEDIATE", "ADVANCED"].map((w) => (
                <span key={w} className="sel-basics-soon" aria-disabled="true">
                  <b>{tr(w)}</b>
                  <i>{tr("UNDER CONSTRUCTION")}</i>
                </span>
              ))}
            </div>
            )}
          </div>
        )}
        <nav className="sel-tabs" aria-label={tr("COLLECTIONS")}>
          <p className="sel-tabs-head">{tr("COLLECTIONS")}</p>
          <div role="tablist">
            {tabs.map(([t, label]) => {
              // Design studio (D463): each book its share finished, "BOOK I  42%", a bar under it.
              const pct = gridTab(t) ? Math.round((100 * gridIds(t).filter((id) => won.has(id)).length) / Math.max(1, gridIds(t).length)) : null;
              return (
                <button key={t} type="button" role="tab" id={`tab-book-${t}`} aria-selected={tab === t} className={`sel-tab${tab === t ? " on" : ""}`} onClick={() => pick(t)}>
                  <span className="sel-tab-name">{t === "I" || t === "II" ? `WTC ${tr("BOOK")} ${t}` : tr(label)}</span>
                  {pct !== null && (
                    <span className="sel-tab-pct" id={`pct-book-${t}`}>
                      {pct}%
                    </span>
                  )}
                  {pct !== null && (
                    <span className="sel-tab-bar" aria-hidden="true">
                      <i style={{ width: `${pct}%` }} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
        {/* Design studio (D463): the language, SETTINGS and TOOLS on the left (browse and set up); the right column is the piece's. */}
        <div className="sel-left-foot">
          {/* D446: the language lives in SETTINGS only (the owner: "fit language selection within settings, to save space and avoid clutter"). */}
          <div className="sel-top-row">
            {p.beside}
            <button type="button" id="lite-settings" className="tb-settings-btn sel-settings" aria-label={tr("SETTINGS")} onClick={p.settings}>
              <PixelGear size={12} />
              <span>{tr("SETTINGS")}</span>
            </button>
          </div>
          {/* D452: HOW TO PLAY, the game in words, under SETTINGS. */}
          {/* D1721: NEW (what's new, WhatsNew.tsx) beside HOW TO PLAY. */}
          <div className="sel-help-row">
            {p.howTo && (
              <button type="button" id="lite-howto" className="tb-settings-btn sel-settings sel-howto" onClick={p.howTo}>
                <span aria-hidden="true">?</span>
                <span>{tr("HOW TO PLAY")}</span>
              </button>
            )}
            <WhatsNew />
          </div>
        </div>
      </aside>
      <section className="sel-col sel-centre" id="sel-centre" aria-label={tr("BOOK")}>
        {p.bookTwo && (
          // D382: Book II opened by finishing every Book I fugue: a short celebration; a tap opens it.
          <button type="button" id="book2-news" className="sel-news" onClick={() => pick("II")}>
            <span className="sel-news-title">★ {tr("BOOK II UNLOCKED!")} ★</span>
            <span className="sel-news-line">{tr("You finished all 24 fugues of Book I. 24 more await.")}</span>
            <span className="sel-news-go">▶ {tr("OPEN BOOK II")}</span>
          </button>
        )}
        {grid ? (
          <>
            <header className="sel-strip">
              {/* D447 (the owner: "ought to include the name of the book, i.e. J. S. Bach's Well-Tempered Clavier BOOK I – 24 FUGUES"): the work's name over the book's. */}
              <h2 className="sel-strip-title" id="lite-book-head">
                <span className="sel-strip-work" id="lite-work-head">
                  {tab === "AOF" ? tr("J. S. BACH · THE ART OF FUGUE") : tab === "INV" ? tr("J. S. BACH · INVENTIONS AND SINFONIAS") : tab === "GOLD" ? tr("J. S. BACH · GOLDBERG VARIATIONS") : tr("J. S. BACH · THE WELL-TEMPERED CLAVIER")}
                </span>
                <span className="sel-strip-book">{tab === "AOF" ? `BWV 1080 · ${tr("{n} PIECES", { n: ids.length })}` : tab === "INV" ? `BWV 772–801 · ${tr("{n} PIECES", { n: ids.length })}` : tab === "GOLD" ? `BWV 988 · ${tr("{n} PIECES", { n: ids.length })}` : `WTC ${tr("BOOK")} ${tab} · ${tr("{n} FUGUES", { n: ids.length })}`}</span>
              </h2>
              <span className="sel-strip-order">{tab === "AOF" ? tr("ONE SUBJECT, IN D MINOR, IN BACH'S ORDER") : tab === "INV" ? tr("INVENTIONS 1–15 · SINFONIAS 1–15") : tab === "GOLD" ? tr("ARIA · 30 VARIATIONS") : tr("MAJOR · MINOR, BY KEY")}</span>
            </header>
            <ol className={`sel-grid${tab === "AOF" ? " sel-grid-aof" : tab === "INV" ? " sel-grid-inv" : tab === "GOLD" ? " sel-grid-inv" : ""}`} id="sel-grid">
              {ids.map((id) => (
                <Tile key={id} id={id} on={chosen && id === pairKey} done={won.has(id)} next={id === next} grade={best[id]} old={bestOld[id]} pick={choose} prelude={!!p.preludes && !p.playPiece && won.has(preludeOfFugue(id))} />
              ))}
            </ol>
          </>
        ) : extraTab(tab) ? (
          <p className="tb-lite-line" id="aof-loading" role="status">
            {tr("LOADING…")}
          </p>
        ) : (
          <LiteGrid key={tab} bare book={tab} current={piece} soundOf={p.soundOf} beaten={beaten} best={best} scores={scores} bestOld={bestOld} scoresOld={scoresOld} open={p.open} hear={p.hear} settings={p.settings} fuguesOnly />
        )}
      </section>
      <aside className="sel-col sel-right" id="sel-right">
        {chosen ? (
          <Chosen {...p} piece={p.playPiece ? pairKey : piece} scores={scores} scoresOld={scoresOld} best={best} bestOld={bestOld} pair={p.preludes && !p.playPiece && /^wtc[12]f\d\d$/.test(pairKey) ? { fugue: pairKey, prelude: preludeOfFugue(pairKey), choose: p.select } : undefined} />
        ) : (
          <p className="sel-hint" id="sel-hint">
            {p.basics ? tr("Pick a fugue in the middle, or learn first with BASICS on the left.") : tr("Pick a piece in the middle.")}
          </p>
        )}
        {chosen && p.note}
        {/* D1303: the actions (PLAY, LISTEN, saved performances, LEARN) stand in a footer of their own that keeps its height: the card's info above it
            gives way (the picture first, then it scrolls), so nothing is ever covered. test: tools/touch/selection-overlap.cjs */}
        {chosen && (
          <div className="sel-actions" id="sel-actions">
          {chosen && p.playPiece ? (
            <div className="sel-pair" id="sel-pair">
              <button type="button" id="sel-play-prelude" className="tb-play sel-play" onClick={() => p.playPiece!(pairKey.replace(/^wtc1f/, "wtc1p"))}>
                ▶ PRELUDE
              </button>
              <button type="button" id="sel-play-fugue" className="tb-play sel-play" disabled={!fugueOpen} onClick={() => p.playPiece!(pairKey)}>
                {fugueOpen ? "▶ FUGUE" : "🔒 FUGUE"}
              </button>
              {p.listen && (
                <>
                  <button type="button" id="sel-listen-prelude" className="tb-play sel-play sel-listen" onClick={() => p.listen!(pairKey.replace(/^wtc1f/, "wtc1p"))}>
                    ♪ {tr("LISTEN")}
                  </button>
                  <button type="button" id="sel-listen-fugue" className="tb-play sel-play sel-listen" onClick={() => p.listen!(pairKey)}>
                    ♪ {tr("LISTEN")}
                  </button>
                </>
              )}
              {!fugueOpen && <p className="sel-pair-note">Finish the prelude to open its fugue.</p>}
            </div>
          ) : (
            chosen && (
              <>
                <button type="button" id="sel-play" className="tb-play sel-play" onClick={p.play}>
                  ▶ {tr("PLAY")}
                </button>
                {p.listen && (
                  <button type="button" id="sel-listen" className="tb-play sel-play sel-listen" onClick={() => p.listen!()}>
                    ♪ {tr("LISTEN")}
                  </button>
                )}
              </>
            )
          )}
          {chosen && p.takes && p.takes.n > 0 && (
            <button type="button" id="sel-takes" className="tb-pop-help sel-takes" onClick={p.takes.open}>
              ● {tr("SAVED PERFORMANCES ({n})", { n: p.takes.n })}
            </button>
          )}
          {chosen && p.learn && filmOf(pairKey) && (
            <button type="button" id="sel-learn" className="tb-play sel-play sel-learn" onClick={() => p.learn!(pairKey)}>
              ♪ LEARN WITH GLENN
            </button>
          )}
          </div>
        )}
      </aside>
    </div>
  );
}

/** A key ("c#", "Eb") in words: the tonic in capitals ("C♯", "E♭") and the mode, MAJOR or MINOR (translated). */
export function keyWords(key: string): { tonic: string; mode: string } {
  const tonic = key[0].toUpperCase() + key.slice(1).replace("#", "♯").replace("b", "♭");
  return { tonic, mode: tr(key[0] === key[0].toLowerCase() ? "MINOR" : "MAJOR") };
}

/** A tile of the grid: the picture, its number and key, its level; the best grade (or ✓); NEXT. */
function Tile({ id, on, done, next, grade, old, pick, prelude }: { id: string; on: boolean; done: boolean; next: boolean; grade?: string; old?: string; pick: (id: string) => void; /** D980: its prelude finished. */ prelude?: boolean }) {
  const f = fugueById(id);
  const lv = liteLevel(id);
  const n = Number(id.slice(-2));
  // Design studio: the key in words, "C♯ major" / "C♯ minor", not the upper/lower-case convention.
  const key = keyWords(f.key);
  // D727: an Art of Fugue tile says its number and kind (all are in D minor).
  const aof = id.startsWith("bwv1080") ? aofLabel(id) : null;
  // D750: an Invention or Sinfonia: its own number and key, and its standard title (no invented name).
  const inv = invOf(id);
  // Design studio (D463): the whole name on the tile, its article back ("THE IMP"), on up to two lines.
  const full = fugueName(id, lang());
  const nick = full || (inv ? tr(inv.kind) : full);
  const name = full ? `${full} · ${pieceTitle(id)}` : pieceTitle(id);
  return (
    <li>
      <button type="button" id={`tile-${id}`} className={`sel-tile${on ? " on" : ""}${done ? " done" : ""}${next ? " next" : ""}`} style={{ ["--tint" as string]: lv.ink }} aria-pressed={on} aria-label={name} onClick={() => pick(id)}>
        <span className="sel-pic">
          <FitEmblem id={id} className="sel-emblem" />
          {grade ? (
            <span className="sel-grade" id={`grade-${id}`} style={{ ["--grade" as string]: GRADE_INK[grade] ?? "var(--tg-shine)" }} aria-label={tr("BEST GRADE {g}", { g: grade })}>
              {grade}
            </span>
          ) : old ? (
            <span className="sel-grade sel-old" id={`grade-${id}`} style={{ ["--grade" as string]: GRADE_INK[old] ?? "var(--tg-shine)" }} title={tr(BEFORE_JUDGING)} aria-label={`${tr("BEST GRADE {g}", { g: old })} · ${tr(BEFORE_JUDGING)}`}>
              {old}
            </span>
          ) : (
            done && <span className="sel-done">✓</span>
          )}
          {/* D980: the key's prelude finished: a small P at the picture's foot (the grade at its head is the fugue's). */}
          {prelude && (
            <span className="sel-ppip" id={`ppip-${id}`} aria-label={tr("PRELUDE")}>
              P
            </span>
          )}
          {next && (
            <span className="sel-next" id={`next-${id}`}>
              {tr("NEXT")}
            </span>
          )}
          {/* D446 (the owner: "i cannot see easy normal difficult on the fugue cards"): the level on every card, in its ink. */}
          <span className="sel-tile-level" id={`level-${id}`} style={{ background: lv.ink }}>
            {tr(lv.label)}
          </span>
          {/* D446 (the owner: "fit the name and key of fugue inside the miniature picture … make sure it's readable"): the words over the picture's foot, on a dark band. */}
        </span>
        {/* D499: the words in a band under the whole picture (no longer over its foot). */}
        <span className="sel-tile-words">
          <span className="sel-tile-key">
            {aof ? (
              <>
                <b>{aof.n}</b> <i>{aof.sub}</i>
              </>
            ) : (
              <>
                <b>{inv ? inv.n : n}</b> {key.tonic} <i>{key.mode}</i>
              </>
            )}
          </span>
          {nick && (
            <span className={`sel-tile-name${nick.length > 17 ? " long" : ""}`} id={`name-${id}`} data-word={longestWord(nick)}>
              {nick}
            </span>
          )}
        </span>
      </button>
    </li>
  );
}

/** D451: the letters of a name's longest word (split at spaces and after hyphens), 9 and under as "short": the card's name size follows it. */
export function longestWord(name: string): string {
  const n = Math.max(0, ...name.split(/[\s]+|(?<=-)/).map((w) => [...w].length));
  return n <= 9 ? "short" : String(Math.min(12, n));
}

/** D446: a voice's name short enough for four voices on one line (SOPRANO II → SOP II, TENOR → TEN). */
export function shortPart(name: string): string {
  return name.replace(/^SOPRANO\b/, "SOP").replace(/^TENOR\b/, "TEN").replace(/^CONTRALTO\b/, "ALTO").replace(/^SOPRANO\s/, "SOP ");
}

/** The right column's piece: its picture (? opens ABOUT THIS FUGUE), name, one line of book · number · level ·
 * voices, its best (D463: no secrets for now), the voice to play, TEMPO and SOUND, HEAR THE SUBJECT (design studio, D463). */
function Chosen({ piece, voice, singing, setVoice, hear, best, scores, bestOld, scoresOld, tempo, sound, subject, drums, clear, pair }: SelectionProps & { best: Readonly<Record<string, string>>; scores: Readonly<Record<string, number>>; bestOld: Readonly<Record<string, string>>; scoresOld: Readonly<Record<string, number>>; /** D980: a WTC key's two pieces, PRELUDE | FUGUE. */ pair?: { fugue: string; prelude: string; choose: (id: string) => void } }) {
  const f = fugueById(piece);
  // D1096: the voices named below in their families' colours where the piece is a big chorus (voice-inks.ts).
  showFamilies(f.families);
  const lv = liteLevel(piece);
  const wtc = /^wtc[12][fp]\d\d$/.test(piece);
  const name = pieceTitle(piece);
  // D980: a prelude shares its fugue's world: its name and picture.
  const nick = fugueName(worldOf(piece), lang());
  const grade = best[piece] ?? bestOld[piece];
  const [about, setAbout] = useState(false);
  // D453: DRUMS' grid open, and the style playing now.
  const [drumGrid, setDrumGrid] = useState(false);
  // D455: the sounds' grid open.
  const [soundGrid, setSoundGrid] = useState(false);
  const nowDrum = drums ? (drums.presets.find((d) => d.id === drums.preset) ?? drums.presets[0]) : undefined;
  // D980: and a ready prelude's ABOUT THIS PRELUDE.
  const aboutable = wtc && (f.kind === "fugue" || preludeReady(piece));
  // D445: the best in the voice chosen (another voice's is its own).
  const mine = bestScore(scores, piece, voice);
  const score = mine ?? scoresOld[piece];
  return (
    <div className="sel-piece" id="sel-piece">
      {/* D449, D452: the whole picture opens ABOUT THIS FUGUE, and the whole picture glows to say so (no ?). */}
      <span className={`sel-piece-pic${aboutable ? " sel-piece-pic-open" : ""}`} id="sel-piece-pic" role={aboutable ? "button" : undefined} tabIndex={aboutable ? 0 : undefined} aria-label={aboutable ? tr(f.kind === "prelude" ? "ABOUT THIS PRELUDE" : "ABOUT THIS FUGUE") : undefined} onClick={aboutable ? () => setAbout(true) : undefined}>
        <FitEmblem id={worldOf(piece)} className="sel-piece-emblem" cover />
        {grade && (
          <span className={`sel-grade${best[piece] ? "" : " sel-old"}`} style={{ ["--grade" as string]: GRADE_INK[grade] ?? "var(--tg-shine)" }}>
            {grade}
          </span>
        )}

      </span>
      {nick && (
        <p className="sel-piece-nick" id="sel-piece-nick">
          {nick}
        </p>
      )}
      {pair && (
        // D980 (the owner: each key PRELUDE and FUGUE, no lock; placed in the right column, the owner's Q1): the switch picks
        // which of the key's two pieces is chosen; the rest of the column (voices, tempo, sound, drums, best) follows it. A
        // new key starts on FUGUE (its tile chooses the fugue). A prelude not ready (held, or not yet planned) says COMING.
        <div className="sel-pair-switch" id="sel-stage" role="group" aria-label={`${tr("PRELUDE")} · ${tr("FUGUE")}`}>
          {preludeReady(pair.prelude) ? (
            <button type="button" id="sel-stage-prelude" className={piece === pair.prelude ? "on" : ""} aria-pressed={piece === pair.prelude} onClick={() => pair.choose(pair.prelude)}>
              {tr("PRELUDE")}
            </button>
          ) : (
            <button type="button" id="sel-stage-prelude" className="soon" disabled aria-disabled="true">
              {tr("PRELUDE")}
              <i>{tr("COMING")}</i>
            </button>
          )}
          <button type="button" id="sel-stage-fugue" className={piece === pair.fugue ? "on" : ""} aria-pressed={piece === pair.fugue} onClick={() => pair.choose(pair.fugue)}>
            {tr("FUGUE")}
          </button>
        </div>
      )}
      <p className="sel-piece-name" id="sel-piece-name">
        {name}
      </p>
      <p className="sel-piece-meta" id="sel-piece-meta">
        {wtc && (
          <>
            <span className="sel-book-word">{tr("BOOK")} </span>
            {piece[3] === "1" ? "I" : "II"} · {Number(piece.slice(-2))} ·{" "}
          </>
        )}
        <span style={{ color: lv.ink }}>{tr(lv.label)}</span> ·{" "}
        {/* D463: the voices as dots in their inks (the buttons below in the same colours), so the line fits on one line. */}
        <span className="sel-piece-dots" aria-label={tr("{n} VOICES", { n: f.voices.length })}>
          {f.voiceNames.map((vn, i) => (
            <i key={vn} style={{ background: inkOf(i, f.voices.length) }} />
          ))}
        </span>
      </p>
      <p className="sel-best-row">
        <span className={`sel-best${mine === undefined ? " sel-old" : ""}`} id={`best-${piece}`}>
          {score !== undefined ? tr("BEST {n}", { n: score.toLocaleString("en") }) : tr("BEST —")}
        </span>
      </p>
      {(f.kind !== "prelude" || preludeReady(piece)) && (
        <>
          <p className="sel-ask">{tr("YOUR VOICE")}</p>
          <div className="sel-voices" data-n={f.voiceNames.length} role="group" aria-label="Voice">
            {f.voiceNames.map((vn, i) => {
              const ink = inkOf(i, f.voices.length);
              const on = i === voice;
              return (
                <button key={vn} type="button" id={`sel-voice-${i}`} className={on ? "on" : ""} style={{ color: on ? "#14101a" : ink, background: on ? ink : undefined, borderColor: ink }} disabled={!singing.includes(i)} aria-pressed={on} onClick={() => setVoice(i)}>
                  {f.voiceNames.length >= 4 ? shortPart(partName(f.kind, vn)) : partName(f.kind, vn)}
                </button>
              );
            })}
          </div>
        </>
      )}
      {(tempo || sound) && (
        <div className={`sel-knobs${tempo ? " has-tempo" : ""}`}>
          {tempo && <TempoBar {...tempo} />}
          {sound && (
            // D455 (the owner: "sounds deserve a selection screen similar to drums, as opposed to this boring unfolding list"): a button opening the sounds' grid.
            <button type="button" className={`sel-knob${sound.locked ? " locked" : ""}`} id="sel-sound-knob" disabled={sound.locked} aria-haspopup="dialog" title={sound.locked ? tr("A B ON THIS FUGUE UNLOCKS SOUND") : undefined} onClick={() => setSoundGrid(true)}>
              <span className="sel-knob-k">{tr("SOUND")}</span>
              <b>
                {sound.locked ? "🔒 " : ""}
                {sound.name}
                {sound.locked ? "" : " ▦"}
              </b>
            </button>
          )}
        </div>
      )}
      {/* D449: a WTC fugue's subject lives in its ABOUT box; other fugues keep the button. */}
      {hear && f.kind === "fugue" && !aboutable && (
        <button type="button" id={`hear-${piece}`} className="sel-hear" onClick={() => hear(piece)}>
          <span aria-hidden="true">♪</span> {tr("HEAR THE SUBJECT")}
        </button>
      )}
      {drums && (
        // D940 (the owner: "improve the drums buttons on right column (specially the on/off toggle which looks like a temporary
        // stand-in right now, and we don't need a third button for grid drums selection, clicking on the main drums buttons
        // should already open the grid, similarly to how the buttons of instruments currently work)"): two knobs in SOUND's
        // language. DRUMS, ON or OFF with its lamp; the style, a tap opening every style (as SOUND opens the sounds).
        <div className="sel-drums" id="sel-drums" role="group" aria-label={tr("DRUMS")}>
          <button type="button" id="sel-drums-on" className={`sel-knob sel-drums-on${drums.on ? " on" : ""}`} role="switch" aria-checked={drums.on} aria-label={`${tr("DRUMS")}: ${drums.on ? tr("ON") : tr("OFF")}`} onClick={drums.toggle}>
            <i className="sel-lamp" aria-hidden="true" />
            <span className="sel-knob-k">{tr("DRUMS")}</span>
            {/* Spanish's DESACTIVADA, the longest of the words, a step smaller on a small phone. */}
            <b className={[...(drums.on ? tr("ON") : tr("OFF"))].length > 9 ? "long" : undefined}>{drums.on ? tr("ON") : tr("OFF")}</b>
          </button>
          {drums.presets.length > 1 && (
            <button type="button" id="sel-drums-preset" className={`sel-knob sel-drums-preset${drums.on ? "" : " off"}`} aria-haspopup={drums.choose ? "dialog" : undefined} aria-label={`${tr("DRUMS")}: ${nowDrum?.name ?? ""}`} onClick={drums.choose ? () => setDrumGrid(true) : drums.cycle}>
              <span className="sel-knob-k">{nowDrum?.home ? tr("HOME") : tr("STYLE")}</span>
              <b>
                {nowDrum?.name}
                {drums.choose ? " ▦" : " ↻"}
              </b>
            </button>
          )}
        </div>
      )}
      {clear && (
        // D1223: CLEAR VOICE, the player's line a little more distinct (its colour, not its loudness), on or off for the piece; DRUMS' knob.
        <div className="sel-drums sel-clear" id="sel-clear" role="group" aria-label={tr("CLEAR VOICE")}>
          <button type="button" id="sel-clear-on" className={`sel-knob sel-drums-on${clear.on ? " on" : ""}`} role="switch" aria-checked={clear.on} aria-label={`${tr("CLEAR VOICE")}: ${clear.on ? tr("ON") : tr("OFF")}`} onClick={clear.toggle}>
            <i className="sel-lamp" aria-hidden="true" />
            <span className="sel-knob-k">{tr("CLEAR VOICE")}</span>
            <b className={[...(clear.on ? tr("ON") : tr("OFF"))].length > 9 ? "long" : undefined}>{clear.on ? tr("ON") : tr("OFF")}</b>
          </button>
        </div>
      )}
      {drumGrid && drums?.choose && <DrumGrid drums={drums} close={() => setDrumGrid(false)} />}
      {soundGrid && sound && !sound.locked && <SoundGrid sound={sound} close={() => setSoundGrid(false)} />}
      {/* D452 (the owner: "this has become redundant now"): no OPTIONS link; HOW TO PLAY is the left column's own button. */}
      {about && <FugueAbout id={piece} subject={subject} close={() => setAbout(false)} />}
    </div>
  );
}

/** D453: the families in the drum library's order, their names (as the Sound Lab's pad, drum-pad.ts FAMILY_LABEL). */
const DRUM_FAMILIES: readonly [string, string][] = [
  ["rock", "ROCK"],
  ["jazz", "JAZZ"],
  ["latin", "LATIN · BRAZIL"],
  ["electronic", "ELECTRONIC"],
  ["orchestral", "ORCHESTRAL · PERIOD"],
];

/**
 * D453, DRUMS' MORE: every style of the drum library for this fugue and sound, as the Sound Lab's pad lays them out:
 * grouped by family, each a big button with its name, marked HOME (the sound's own) and FITS (idiomatic in the
 * fugue's metre), the one playing lit. A tap chooses it (and turns the drums on) and the grid stays, so another can
 * be tried; ✕, the veil or Escape closes it.
 */
function DrumGrid({ drums, close }: { drums: NonNullable<SelectionProps["drums"]>; close: () => void }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && (e.stopPropagation(), close());
    window.addEventListener("keydown", esc, true);
    return () => window.removeEventListener("keydown", esc, true);
  }, [close]);
  return (
    <div className="tb-pop-veil" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="sel-drumgrid" role="dialog" aria-modal="true" aria-label={tr("DRUMS")} id="drum-grid">
        <header className="sel-drumgrid-head">
          <h2>{tr("DRUMS")}</h2>
          <button type="button" id="drum-grid-off" className={`sel-drumgrid-off${drums.on ? "" : " on"}`} aria-pressed={!drums.on} onClick={() => drums.on && drums.toggle()}>
            {tr("OFF")}
          </button>
          <p className="sel-drumgrid-note">{tr("HOME: THIS SOUND'S OWN · FITS: SUITS THIS FUGUE'S METRE")}</p>
          <button type="button" id="drum-grid-close" className="tg-x" aria-label="Close" onClick={close}>
            ✕
          </button>
        </header>
        <div className="sel-drumgrid-body">
          {DRUM_FAMILIES.map(([fam, label]) => {
            const items = drums.presets.filter((d) => d.family === fam);
            if (!items.length) return null;
            return (
              <section key={fam} className="sel-drumgrid-fam" aria-label={tr(label)}>
                <h3>{tr(label)}</h3>
                <div className="sel-drumgrid-pad">
                  {items.map((d) => {
                    const on = drums.on && d.id === drums.preset;
                    return (
                      <button key={d.id} type="button" id={`drum-${d.id}`} className={`${on ? "on" : ""}${d.home ? " home" : ""}${d.fits ? " fits" : ""}`} aria-pressed={on} onClick={() => drums.choose?.(d.id)}>
                        <b>{d.name}</b>
                        <span className="sel-drumgrid-marks">
                          {d.home && <i className="home">{tr("HOME")}</i>}
                          {d.fits && <i className="fits">{tr("FITS")}</i>}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * D455, THE SOUNDS' GRID, in DRUMS' MORE grid's language (D453): every sound the friends may choose, grouped as the
 * list grouped them (SoundSelect.tsx SOUND_GROUPS: instruments, ensembles, game consoles, synthesizers, voices; the
 * rest under MORE), each a big card with its name, the fugue's own sound marked HOME, the one playing lit. A tap
 * chooses it (BenchApp's setSound, as the list did: the drums' HOME, the stops and the registration follow the
 * sound, and the choice is kept for the fugue) and the grid stays open, to try another; ✕, the veil or Escape closes it.
 */
/** D455 (the owner: "a colour per family"): each group's ink, readable on the dark ground (its tint under the card, its edge, its heading). */
const SOUND_FAMILY_INK: Readonly<Record<string, string>> = {
  INSTRUMENTS: "#e0a95a",
  ENSEMBLES: "#e57a8c",
  "GAME CONSOLES": "#4fd1d9",
  SYNTHESIZERS: "#b58cff",
  VOICES: "#6fdc8c",
  // D1402: D1382's group had no ink and fell to MORE's grey.
  "GENERATED VOICES": "#a8e8d0",
  MORE: "#8c88aa",
};

function SoundGrid({ sound, close }: { sound: NonNullable<SelectionProps["sound"]>; close: () => void }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && (e.stopPropagation(), close());
    window.addEventListener("keydown", esc, true);
    return () => window.removeEventListener("keydown", esc, true);
  }, [close]);
  // D455 (the owner: one fixed phrase per sound): a tap chooses the sound and plays its clip (Instruments'
  // sound-blurbs.ts auditionUrl: I/2's third entry, 3.5 s, fetched only on the tap); the next tap, the grid's
  // closing (and so PLAY, which the grid covers) stop it.
  const clip = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const stopClip = () => {
    clip.current?.pause();
    setPlaying(null);
  };
  useEffect(() => {
    // The element itself, kept for the closing (React clears the ref before this cleanup runs).
    const a = clip.current;
    return () => a?.pause();
  }, []);
  // D1775: a band with more players than the piece has voices asks who plays (the band room, D1772-D1773).
  const [room, setRoom] = useState<{ preset: string; count: number } | null>(null);
  const pick = (sid: string) => {
    sound.set(sid);
    const ask = sound.band?.(sid);
    if (ask) setRoom(ask);
    const url = auditionUrl(sid);
    const a = clip.current;
    if (!a || !url) return stopClip();
    a.pause();
    a.src = url;
    a.currentTime = 0;
    setPlaying(sid);
    void a.play().catch(() => setPlaying(null));
  };
  const blurbLang = (lang() === "pt" || lang() === "es" ? lang() : "en") as "en" | "pt" | "es";
  const placed = new Set<string>();
  // The fugue's own sound always offered (as the list did), even where the friends' list leaves it out.
  const all = sound.own && !sound.sounds.some(([id]) => id === sound.own) ? [...sound.sounds, [sound.own, sound.ownName ?? sound.own] as const] : sound.sounds;
  const groups: [string, (readonly [string, string])[]][] = SOUND_GROUPS.map(([group, ids]) => {
    const items = all.filter(([id]) => ids.includes(id));
    items.forEach(([id]) => placed.add(id));
    return [group, items];
  });
  const more = all.filter(([id]) => !placed.has(id));
  if (more.length) groups.push(["MORE", more]);
  return (
    <div className="tb-pop-veil" onClick={(e) => e.target === e.currentTarget && close()}>
      {room && <BandRoom preset={room.preset} count={room.count} close={(changed) => (setRoom(null), changed && sound.set(room.preset))} />}
      <div className="sel-drumgrid sel-soundgrid" role="dialog" aria-modal="true" aria-label={tr("SOUND")} id="sound-grid">
        <header className="sel-drumgrid-head sel-soundgrid-head">
          <h2>{tr("SOUND")}</h2>
          <p className="sel-drumgrid-note">{tr("HOME: THIS FUGUE'S OWN SOUND")}</p>
          <button type="button" id="sound-grid-close" className="tg-x" aria-label="Close" onClick={close}>
            ✕
          </button>
        </header>
        <audio ref={clip} preload="none" onEnded={() => setPlaying(null)} />
        <div className="sel-drumgrid-body">
          {groups.map(([group, items]) =>
            items.length ? (
              <section key={group} className="sel-drumgrid-fam sel-soundgrid-fam" aria-label={tr(group)} style={{ ["--fam" as string]: SOUND_FAMILY_INK[group] ?? "#8c88aa" }}>
                <h3>{tr(group)}</h3>
                <div className="sel-drumgrid-pad">
                  {items.map(([sid, nm]) => {
                    const on = sid === sound.value;
                    const home = sid === sound.own;
                    return (
                      <button key={sid} type="button" id={`sound-${sid}`} className={`${on ? "on" : ""}${home ? " home" : ""}${playing === sid ? " playing" : ""}`} aria-pressed={on} onClick={() => pick(sid)}>
                        <b>
                          {tr(nm)}
                          {playing === sid && <span className="sel-soundgrid-note-on" aria-hidden="true"> ♪</span>}
                        </b>
                        {soundBlurb(sid, blurbLang) && <span className="sel-soundgrid-blurb">{soundBlurb(sid, blurbLang)}</span>}
                        {home && (
                          <span className="sel-drumgrid-marks">
                            <i className="home">{tr("HOME")}</i>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            ) : null,
          )}
        </div>
      </div>
    </div>
  );
}
