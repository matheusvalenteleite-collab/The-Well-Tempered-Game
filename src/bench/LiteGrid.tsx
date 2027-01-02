/**
 * D237, the minimal page's only screen besides the game: Book I's pairs of the tiers shown as cards
 * side by side (each pair's prelude, then its fugue, both open), Prelude 1 in C major first and marked
 * START HERE; a ✓ on each piece finished; one line saying how many more open the next tier; a small ⚙.
 */
import { lang, LANGS, pieceName, tr, type Lang } from "../i18n/index.ts";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type SyntheticEvent } from "react";
import { extrasLoaded, fugueById, loadExtras, loadPiece, pieceReady } from "../touch/fugue.ts";
import { PIECE_SOUND } from "../touch/piece-sound.ts";
import { presetById } from "../touch/sound.ts";
import { Emblem } from "./FuguePicker.tsx";
import { keyLabel } from "./emblem.ts";
import { pieceWord } from "./piece-word.ts";
import { BEFORE_JUDGING, bestScore, CHORALE_IDS, foldOf, foldsOf, gridIds, liteAll, liteExtra, liteLevel, liteTabOf, liteTabs, startHere, type LiteTab } from "./lite.ts";
import { popTitle } from "./PlayPop.tsx";
import { keyTint } from "../touch/MusicBox.tsx";
import { MoreBar, MoreBody, navOf, storeNav, storedNav, useFamilies, validNav, type MoreNav } from "./MoreBrowse.tsx";

/** D265: a sound's name as the list shows it. */
export const soundName = (id: string): string => presetById(id).name.replace(/ \(SAMPLED\)$/, "");

/** D276: the book tab shown, kept on the device (D340: and the MORE BACH and CHORALES tabs). */
const TAB_KEY = "tb-lite-book-v1";
/** D371: and the selection screen's (Selection.tsx), the same key. */
export function storeTab(t: LiteTab) {
  try {
    localStorage.setItem(TAB_KEY, t);
  } catch {
    /* this visit only */
  }
}
/**
 * The owner, 30 November 2026 (D1132): back from a piece, the MORE BACH and CHORALES lists
 * open as the player left them: the folders they had opened stay open (kept on the device), the folder holding the
 * piece just chosen opens, and the list returns to where it was scrolled (this visit), not to the top, all closed.
 */
const FOLD_KEY = "tb-lite-folds-v1";
const SCROLL_KEY = "tb-lite-scroll-v1";
function readJson<T>(store: () => Storage, key: string, empty: T): T {
  try {
    const v = JSON.parse(store().getItem(key) ?? "null");
    return v && typeof v === "object" ? (v as T) : empty;
  } catch {
    return empty;
  }
}
function writeJson(store: () => Storage, key: string, value: unknown) {
  try {
    store().setItem(key, JSON.stringify(value));
  } catch {
    /* this visit only */
  }
}
const storedFolds = (): string[] => {
  const v = readJson<unknown>(() => localStorage, FOLD_KEY, []);
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
};
const storedScroll = (): Record<string, number> => readJson<Record<string, number>>(() => sessionStorage, SCROLL_KEY, {});
// D1131: the folders a piece is listed in (lite.ts, so that tests can import them without the .tsx).
export { foldOf, foldsOf };

export function storedTab(): LiteTab {
  try {
    const v = localStorage.getItem(TAB_KEY);
    return liteTabs().some(([t]) => t === v) ? (v as LiteTab) : "I";
  } catch {
    return "I";
  }
}

/**
 * D340: the editions the MORE BACH and CHORALES tabs are made from, as their licences ask (CC BY-SA 3.0
 * for Inventions 1, 6, 9 and 12; CC BY-NC-SA 4.0 for the chorales: credit, and the note data derived
 * from them under the same licence). Each piece's own line is on its pop-up.
 */
export const MORE_CREDITS: readonly string[] = [
  "SCORES: THE MUTOPIA PROJECT (MUTOPIAPROJECT.ORG). THE ART OF FUGUE, THE RICERCARS: ARNAUD GOSSART (CONTRAPUNCTUS 1: PIERRE-LUC GAUTHIER), FROM BREITKOPF & HÄRTEL 1885, PUBLIC DOMAIN.",
  "INVENTIONS 1, 6, 9, 12: JEFF COVEY, FROM THE BACH-GESELLSCHAFT EDITION, CC BY-SA 3.0 (CREATIVECOMMONS.ORG/LICENSES/BY-SA/3.0); THE GAME'S NOTE DATA FOR THEM IS SHARED UNDER THE SAME LICENCE. INVENTIONS 2-5, 7, 8, 10, 11, 13-15: ALLEN GARVIN, PUBLIC DOMAIN. SINFONIAS: OLIVIER VERMERSCH, PUBLIC DOMAIN.",
  "CONCERTO FOR TWO VIOLINS, BWV 1043: DAVID CHAN, FROM THE BACH-GESELLSCHAFT EDITION (1874), PUBLIC DOMAIN.",
  // D348.
  "HARPSICHORD CONCERTOS, BWV 1052-1065: MUSESCORE.COM SCORES DEDICATED TO THE PUBLIC DOMAIN (CC0 1.0, CREATIVECOMMONS.ORG/PUBLICDOMAIN/ZERO/1.0), AS KEPT IN THE PDMX DATASET: VERITS99 (ALL BUT BWV 1056), ANDREY RONZHIN (BWV 1056). BWV 1059 IS A RECONSTRUCTION: BACH LEFT ONLY NINE BARS; VERITS99'S “TRIAL RECONSTRUCTION” COMPLETES IT FROM CANTATA 35 (ITS TWO SINFONIAS AND AN ARIA), NOT BACH'S OWN CONCERTO. WRITTEN-OUT TRILLS IN THE PARTS YOU PLAY ARE SHOWN AS THEIR NOTE.",
  // D341.
  "MOTET BWV 228, FÜRCHTE DICH NICHT: FRITZ BRODERSEN, WIMA EDITION (IMSLP.ORG), CC BY-NC 3.0 (CREATIVECOMMONS.ORG/LICENSES/BY-NC/3.0), FOR NON-COMMERCIAL USE.",
  "CANTATA BWV 54, WIDERSTEHE DOCH DER SÜNDE: RAMON CASADESUS-MASANELL (IMSLP.ORG, 2021), CC BY-NC-SA 4.0 (CREATIVECOMMONS.ORG/LICENSES/BY-NC-SA/4.0); THE GAME'S NOTE DATA FOR IT IS SHARED UNDER THE SAME LICENCE, FOR NON-COMMERCIAL USE.",
  // D2084.
  "FANTASIA AND FUGUE IN A MINOR, BWV 904: DAVIDE MADRISAN, OPEN-SCORES (GITHUB.COM/MADRISAN/OPEN-SCORES, 2022-2024), FROM THE BACH-GESELLSCHAFT EDITION (1890), CC BY-NC-SA 4.0 (CREATIVECOMMONS.ORG/LICENSES/BY-NC-SA/4.0), TWO NOTES RESTORED FROM THAT EDITION; THE GAME'S NOTE DATA FOR IT IS SHARED UNDER THE SAME LICENCE, FOR NON-COMMERCIAL USE.",
];
/** D366: the editions the 48 are made from (CC BY 4.0 for the fugues: credit). */
export const WTC_CREDITS: readonly string[] = [
  "THE 48 FUGUES: KYLE ROTHER, OPEN-SCORE EDITION AFTER THE BACH-GESELLSCHAFT EDITION (UNIVERSITY OF CAPE TOWN, 2015; OPEN.UCT.AC.ZA/HANDLE/11427/13106), CC BY 4.0 (CREATIVECOMMONS.ORG/LICENSES/BY/4.0), WITH THE GAME'S CORRECTIONS.",
  "BOOK I'S PRELUDES: THE OPEN WELL-TEMPERED CLAVIER, MUSESCORE EDITION (THE OPENGOLDBERG TEAM, MUSESCORE.COM, 2015), CC0 1.0; NO. 4: THE MUTOPIA PROJECT (DAVIDE CASTELLONE), PUBLIC DOMAIN. THEIR VOICES: NO. 9 AFTER THE MUTOPIA PROJECT, PUBLIC DOMAIN; NO. 12 AFTER THE MUTOPIA PROJECT (SVEN REICHARD), CC BY-SA 4.0 (CREATIVECOMMONS.ORG/LICENSES/BY-SA/4.0), THE GAME'S NOTE DATA FOR IT SHARED UNDER THE SAME LICENCE.",
  "BOOK II'S PRELUDES: VERITS99'S MUSESCORE.COM SCORES (CC0 1.0), AS KEPT IN THE PDMX DATASET; NOS. 1, 2, 6: THE MUTOPIA PROJECT (URS METZGER, JESSE MEHRBACH, GWENAËL JORET), PUBLIC DOMAIN.",
];
export const CHORALE_CREDITS: readonly string[] = [
  "THE 370 CHORALES: CRAIG STUART SAPP, BACH-370-CHORALES (GITHUB.COM/CRAIGSAPP/BACH-370-CHORALES), AFTER DÖRFFEL'S EDITION (BREITKOPF & HÄRTEL, C. 1875), CC BY-NC-SA 4.0 (CREATIVECOMMONS.ORG/LICENSES/BY-NC-SA/4.0). THE GAME'S NOTE DATA FOR THEM (FERMATAS HELD A BEAT) IS SHARED UNDER THE SAME LICENCE, FOR NON-COMMERCIAL USE.",
];

/** D308: a best grade's colour on its card (as the result's: S and A in gold, then down to red). */
/** D446 (the owner: "A is green of course. yellow is worse than green. C is reddish"): S gold, A green, B yellow, C orange-red, D red. */
export const GRADE_INK: Record<string, string> = { S: "#ffd23f", A: "#5fdc6a", B: "#e8c94a", C: "#f0784a", D: "#d8443a" };

/** D343: a gear drawn in pixels (the font has none; the ⚙ glyph fell back to the system's). */
const GEAR = ["....X....", ".X.XXX.X.", "..XXXXX..", ".XXX.XXX.", "XXX...XXX", ".XXX.XXX.", "..XXXXX..", ".X.XXX.X.", "....X...."];
export function PixelGear({ size = 18 }: { size?: number }) {
  return (
    <svg className="tb-gear" width={size} height={size} viewBox="0 0 9 9" shapeRendering="crispEdges" aria-hidden="true">
      {GEAR.flatMap((row, y) => [...row].map((c, x) => (c === "X" ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="currentColor" /> : null)))}
    </svg>
  );
}

/** D343: the language, on the first screen: a short code each, its own name as the label (the full names in ⚙ SETTINGS). */
export const LANG_CODES: Record<Lang, string> = { en: "EN", pt: "PT", es: "ES" };
export function LangPick({ value, set }: { value: Lang; set: (l: Lang) => void }) {
  return (
    <div className="tb-lang-pick" role="group" aria-label="Language · Idioma">
      {LANGS.map(([l, name]) => (
        <button key={l} type="button" id={`head-lang-${l}`} className={l === value ? "on" : ""} aria-pressed={l === value} aria-label={name} title={name} onClick={() => set(l)}>
          {LANG_CODES[l]}
        </button>
      ))}
    </div>
  );
}

export function LiteGrid({ soundOf, beaten, best = {}, scores = {}, bestOld = {}, scoresOld = {}, open, settings, fuguesOnly = false, tutorial, hear, book: asked, current, beside, setLang, bare = false }: { soundOf?: (id: string) => string; beaten: readonly string[]; best?: Readonly<Record<string, string>>; scores?: Readonly<Record<string, number>>; bestOld?: Readonly<Record<string, string>>; scoresOld?: Readonly<Record<string, number>>; open: (id: string) => void; hear?: (id: string) => void; book?: LiteTab; settings: () => void; fuguesOnly?: boolean; tutorial?: { done: number; of: number; start: () => void }; current?: string; beside?: ReactNode; setLang?: (l: Lang) => void; bare?: boolean }) {
  const won = useMemo(() => new Set(beaten), [beaten]);
  // D263: on a phone the fugues only. D264: all open, each in its difficulty's colour. D265: a list from
  // the first to the last, numbered, the card on the left and what the piece is on the right (its voices,
  // its difficulty, its sound).
  // D270: THE TUTORIAL first (a phone's), START HERE until it is passed.
  const learning = !!tutorial && tutorial.done < tutorial.of;
  // D276: Book I and Book II in two tabs at the top (the tutorial on Book I's).
  // D295: back from a piece, the list opens on it (its book's tab, the card in view), not at the top.
  // D343: the tabs shown (Book I alone for the friends: no tab bar at all; all four once unlocked).
  const tabs = liteTabs();
  const shown = (t: LiteTab) => tabs.some(([x]) => x === t);
  const last = current && (liteAll(fuguesOnly).includes(current) || liteExtra(current)) && shown(liteTabOf(current)) ? current : null;
  const [tab, setTab] = useState<LiteTab>(() => (asked && shown(asked) ? asked : last ? liteTabOf(last) : storedTab()));
  const list = useRef<HTMLDivElement>(null);
  // D1672: the MORE BACH drill-down (family → work → movement, or the search), kept for this visit, and the words searched.
  const [rawNav, setRawNav] = useState<MoreNav>(storedNav);
  const [q, setQ] = useState("");
  const setNav = (n: MoreNav) => {
    setRawNav(n);
    storeNav(n);
  };
  // The owner, 30 Nov 2026: the folders as the player left them, and the chosen piece's folder open.
  const [folds, setFolds] = useState<ReadonlySet<string>>(() => {
    const s = new Set(storedFolds());
    for (const f of current ? foldsOf(current) : []) s.add(f);
    return s;
  });
  const toggle = (id: string) => (e: SyntheticEvent<HTMLDetailsElement>) => {
    const open = e.currentTarget.open;
    setFolds((was) => {
      if (was.has(id) === open) return was;
      const s = new Set(was);
      if (open) s.add(id);
      else s.delete(id);
      writeJson(() => localStorage, FOLD_KEY, [...s]);
      return s;
    });
  };
  // Remember where the list was scrolled, per tab (this visit), and return there once the tab's cards are drawn.
  const restored = useRef<string | null>(null);
  const extraTabShown = tab !== "I" && tab !== "II";
  const drawn = !extraTabShown || extrasLoaded();
  // D1672: MORE BACH keeps a scroll place per screen of the drill-down (the family, the work, the search), the other tabs one each.
  const families = useFamilies(tab === "MORE" && drawn);
  const nav: MoreNav = families ? (rawNav.find ? rawNav : validNav(families, rawNav)) : {};
  const scrollKey = tab === "MORE" ? `MORE|${nav.f ?? ""}|${nav.w ?? ""}|${nav.find ? "find" : ""}` : tab;
  // Back from a piece (D1132): the screen holding it opens, once, and its card is centred.
  const located = useRef(false);
  useLayoutEffect(() => {
    if (!families || located.current) return;
    located.current = true;
    const at = last && liteTabOf(last) === "MORE" ? navOf(families, last) : null;
    if (at) setNav(at);
  });
  useLayoutEffect(() => {
    const box = list.current;
    if (!box || !drawn || restored.current === scrollKey) return;
    restored.current = scrollKey;
    const at = storedScroll()[scrollKey];
    if (typeof at === "number" && at > 0) {
      box.scrollTop = at;
      return;
    }
    if (tab === "MORE") box.scrollTop = 0;
    // D295: else the list opens on the chosen piece (its card in view), not at the top.
    if (!last || liteTabOf(last) !== tab) return;
    const card = document.getElementById(`card-${last}`);
    if (card) box.scrollTop = Math.max(0, card.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - box.clientHeight / 2 + card.clientHeight / 2);
  });
  useEffect(() => {
    const box = list.current;
    if (!box) return;
    let frame = 0;
    const save = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (restored.current !== scrollKey) return;
        writeJson(() => sessionStorage, SCROLL_KEY, { ...storedScroll(), [scrollKey]: Math.round(box.scrollTop) });
      });
    };
    box.addEventListener("scroll", save, { passive: true });
    return () => (cancelAnimationFrame(frame), box.removeEventListener("scroll", save));
  }, [scrollKey]);
  const pick = (t: LiteTab) => {
    setTab(t);
    try {
      localStorage.setItem(TAB_KEY, t);
    } catch {
      /* this visit only */
    }
  };
  const start = learning ? null : startHere(fuguesOnly);
  // D343: the MORE BACH and CHORALES notes come only when one of their tabs is open (a chunk of their own).
  const extra = tab !== "I" && tab !== "II";
  const [, loaded] = useState(0);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!extra || extrasLoaded()) return;
    setFailed(false);
    loadExtras().then(
      () => loaded((n) => n + 1),
      () => setFailed(true),
    );
  }, [extra]);
  // D1337: the cards of Book I or II on the computer's grid are drawn once their notes are in (the browser build's pieces begin as light stubs, D1054:
  // a card reads their voices, entries and stars); the tab's pieces are brought in now and the grid re-drawn as they arrive.
  useEffect(() => {
    if (extra) return;
    const ids = liteAll(fuguesOnly).filter((id) => (id.startsWith("wtc2") ? "II" : "I") === tab);
    if (!ids.length) return;
    void Promise.all(ids.map(loadPiece)).then(
      () => loaded((n) => n + 1),
      () => {},
    );
  }, [tab, extra, fuguesOnly]);
  const waiting = extra && !extrasLoaded();
  return (
    <div className={`tb-lite${bare ? " tb-lite-bare" : ""}`} role={bare ? undefined : "main"} aria-label="Pieces" ref={list}>
      {/* D351: the title bar (the title, EN · PT · ES, SETTINGS) and the tabs stay at the top while the list scrolls under them. */}
      {!bare && (<div className="tb-lite-top" id="lite-top">
      <header className="tb-lite-head">
        <h1>{tr("THE WELL-TEMPERED GAME")}</h1>
        {/* D343: the language at hand (EN · PT · ES), then SETTINGS, labelled. D326: TOOLS (once unlocked) before them. */}
        {beside}
        {setLang && <LangPick value={lang()} set={setLang} />}
        <button type="button" id="lite-settings" className="tb-settings-btn" aria-label={tr("SETTINGS")} onClick={settings}>
          <PixelGear />
          <span>{tr("SETTINGS")}</span>
        </button>
      </header>
      {tabs.length > 1 ? (
        <div className="tb-lite-tabs" role="tablist" aria-label="Books">
          {tabs.map(([t, label]) => (
            <button key={t} type="button" role="tab" id={`tab-book-${t}`} aria-selected={tab === t} className={`tb-lite-tab${tab === t ? " on" : ""}`} onClick={() => pick(t)}>
              {t === "I" || t === "II" ? `WTC ${tr("BOOK")} ${t}` : tr(label)}
            </button>
          ))}
        </div>
      ) : null}
      {tab === "MORE" && families && <MoreBar families={families} nav={nav} setNav={setNav} q={q} setQ={setQ} />}
      </div>)}
      {bare && tab === "MORE" && families && <MoreBar families={families} nav={nav} setNav={setNav} q={q} setQ={setQ} />}
      {waiting && (
        <p className="tb-lite-line" id="extras-loading" role="status">
          {failed ? "COULD NOT LOAD · CHECK THE CONNECTION AND OPEN THE TAB AGAIN" : "LOADING…"}
        </p>
      )}
      {tab === "MORE" && !waiting && families && (
        // D1672 (the owner chose layout A, D1671): MORE BACH as a drill-down, family → work → movement, with FIND (more-browse.ts, MoreBrowse.tsx).
        // D727, D750: THE ART OF FUGUE and THE INVENTIONS AND SINFONIAS have their own tabs. The ricercar gate (liteTabs) is unchanged.
        <>
          <MoreBody families={families} nav={nav} setNav={setNav} q={q} won={won} best={best} open={open} sound={soundOf} />
          <Credits lines={MORE_CREDITS} />
        </>
      )}
      {(tab === "AOF" || tab === "INV" || tab === "GOLD") && !waiting && (
        // D2107: a computer's list for the three tabs a phone draws as tiles (Selection.tsx); they were empty here.
        <>
          <ol className="tb-lite-list">
            {gridIds(tab).map((id, k) => (
              <ExtraCard key={id} id={id} n={tab !== "GOLD" ? k + 1 : k || "A"} done={won.has(id)} grade={best[id]} score={bestScore(scores, id)} open={open} sound={soundOf?.(id)} />
            ))}
          </ol>
          <Credits lines={MORE_CREDITS} />
        </>
      )}
      {tab === "CHORALES" && !waiting && (
        // D340: the 370 chorales, compact (no picture: a chip in the key's colour), in Sapp's (Breitkopf's) numbering.
        <>
          <p className="tb-lite-line tb-lite-chorale-note">{tr("ANY VOICE · THE BAND WAITS FOR YOU AFTER EACH FERMATA")}</p>
          {/* D350: the chorales folded by the hundred (1–100, 101–200, …). */}
          {chunks(CHORALE_IDS, 100).map((ids, k) => (
            <details key={k} className="tb-lite-section tb-lite-fold" id={`chorales-${k + 1}`} open={folds.has(`chorales-${k + 1}`)} onToggle={toggle(`chorales-${k + 1}`)}>
              <summary className="tb-lite-book">
                {fugueById(ids[0]).number}–{fugueById(ids[ids.length - 1]).number}
              </summary>
              <ol className="tb-lite-list tb-lite-chorales">
                {ids.map((id) => (
                  <ExtraCard key={id} id={id} n={fugueById(id).number} done={won.has(id)} grade={best[id]} score={bestScore(scores, id)} open={open} compact />
                ))}
              </ol>
            </details>
          ))}
          <Credits lines={CHORALE_CREDITS} />
        </>
      )}
      {(tab === "I" || tab === "II") && (
      <ol className="tb-lite-list">
        {tutorial && tab === "I" && (
          <li key="tutorial">
            <button type="button" id="card-tutorial" className={`tb-lite-card tb-lite-tutorial${learning ? " tb-lite-here" : " done"}`} style={{ ["--tint" as string]: "#7fd6e8" }} onClick={tutorial.start}>
              <span className="tb-lite-pic-wrap">
                <span className="tb-lite-pic tb-lite-tutorial-pic" aria-hidden="true">
                  <span>♪</span>
                  {/* D343: what to tap first, said on the picture itself. */}
                  {learning && <span className="tb-lite-go">▶ {tr("BEGIN")}</span>}
                </span>
                {!learning && <span className="tb-lite-done">✓</span>}
              </span>
              <span className="tb-lite-info">
                {learning && <span className="tb-lite-start">{tr("START HERE")}</span>}
                <span className="tb-lite-title">{tr("TUTORIAL")}</span>
                <span className="tb-lite-meta">{tr("LEARN TO PLAY WITH TWO THUMBS")}</span>
                <span className="tb-lite-level" style={{ color: "#7fd6e8" }}>
                  {tutorial.done ? tr("{n} OF {m} LESSONS", { n: tutorial.done, m: tutorial.of }) : tr("{m} LESSONS", { m: tutorial.of })}
                </span>
                <span className="tb-lite-meta">{tr("WITH HERR BACH")}</span>
              </span>
            </button>
          </li>
        )}
        {tabs.length === 1 && (
          // D343: one book, so no tab bar: a plain heading between the tutorial and the pieces.
          <li key="head" className="tb-lite-list-head">
            <h2 className="tb-lite-book" id="lite-book-head">
              {tr("BOOK")} I · {fuguesOnly ? tr("{n} FUGUES", { n: 24 }) : tr("{n} PIECES", { n: 48 })}
            </h2>
          </li>
        )}
        {liteAll(fuguesOnly)
          .filter((id) => (id.startsWith("wtc2") ? "II" : "I") === tab && pieceReady(id))
          .map((id) => {
          const f = fugueById(id);
          const done = won.has(id);
          const here = id === start && !done;
          const lv = liteLevel(id);
          const n = Number(id.slice(-2));
          const title = popTitle(id);
          const en = title.includes(" · ") ? title.split(" · ")[1] : title;
          // D283: the piece named in the language chosen.
          const name = lang() === "en" ? en : pieceName(f.kind, f.key);
          return (
            <li key={id}>
              <button type="button" id={`card-${id}`} className={`tb-lite-card${here ? " tb-lite-here" : ""}${done ? " done" : ""}`} style={{ ["--tint" as string]: lv.ink }} onClick={() => open(id)}>
                <span className="tb-lite-pic-wrap">
                  <Emblem id={id} label={keyLabel(f.key, f.kind === "prelude" ? "prelude" : "fugue")} className="tb-lite-pic" />
                  <span className="tb-lite-num">{n}</span>
                  {/* D308: the best grade stamped on the picture (in place of the ✓ where there is one). */}
                  {best[id] ? (
                    <span className="tb-lite-grade" id={`grade-${id}`} style={{ ["--grade" as string]: GRADE_INK[best[id]] ?? "var(--tg-shine)" }} aria-label={tr("BEST GRADE {g}", { g: best[id] })}>
                      {best[id]}
                    </span>
                  ) : bestOld[id] ? (
                    // D337: a grade from before 1.52 (another judging), dimmed, until today's judging gives one.
                    <span className="tb-lite-grade tb-lite-old" id={`grade-${id}`} style={{ ["--grade" as string]: GRADE_INK[bestOld[id]] ?? "var(--tg-shine)" }} aria-label={`${tr("BEST GRADE {g}", { g: bestOld[id] })} · ${tr(BEFORE_JUDGING)}`} title={tr(BEFORE_JUDGING)}>
                      {bestOld[id]}
                    </span>
                  ) : (
                    done && <span className="tb-lite-done">✓</span>
                  )}
                </span>
                <span className="tb-lite-info">
                  {here && <span className="tb-lite-start">{tr("START HERE")}</span>}
                  <span className="tb-lite-title">{name}</span>
                  {/* D1975: the BWV number is back (owner, 6 Dec), small, under the invented name (D343 had dropped it). */}
                  <span className="tb-lite-bwv" id={`bwv-${id}`}>
                    BWV {f.bwv.split("/")[0]}
                  </span>
                  <span className="tb-lite-level" style={{ color: lv.ink }}>
                    {tr(lv.label)}
                  </span>
                  <span className="tb-lite-meta">{tr("{n} VOICES", { n: f.voiceNames.length })}</span>
                  {/* D308: the best score (a whole piece finished). */}
                  {bestScore(scores, id) !== undefined && (
                    <span className="tb-lite-best" id={`best-${id}`}>
                      {tr("BEST {n}", { n: (bestScore(scores, id) ?? 0).toLocaleString("en") })}
                    </span>
                  )}
                  {/* D337: the best from before 1.52 (another judging), apart. */}
                  {scoresOld[id] !== undefined && (
                    <span className="tb-lite-best tb-lite-old" id={`best-old-${id}`}>
                      {tr("BEST {n} · BEFORE 2.16", { n: scoresOld[id].toLocaleString("en") })}
                    </span>
                  )}
                </span>
              </button>
              {hear && (f.kind === "fugue" || f.entries.length > 0) && (
                // D272: the subject as the chosen reading plays it.
                <button type="button" id={`hear-${id}`} className="tb-hear-btn" onClick={() => hear(id)}>
                  ♪ {tr("HEAR THE SUBJECT")}
                </button>
              )}
            </li>
          );
        })}
      </ol>
      )}
      {(tab === "I" || tab === "II") && <Credits lines={WTC_CREDITS} />}
    </div>
  );
}

/** D350: a list cut into runs of `n`. */
const chunks = <T,>(xs: readonly T[], n: number): T[][] => Array.from({ length: Math.ceil(xs.length / n) }, (_, k) => xs.slice(k * n, k * n + n));

/** D340: a MORE BACH or CHORALES card: as Book I's, or (a chorale) compact, a chip in the key's colour for the picture. */
function ExtraCard({ id, n, done, grade, score, open, hear, compact = false, sound }: { id: string; n: number | string; done: boolean; grade?: string; score?: number; open: (id: string) => void; hear?: (id: string) => void; compact?: boolean; sound?: string }) {
  const f = fugueById(id);
  const lv = liteLevel(id);
  // D351: the picture's word after the key: FUGA for a fugue, else the piece's own (ALLEGRO, SINFONIA, CHORAL…).
  const word = pieceWord(f);
  // The unfinished fugue (pieces.json, D169) has a card of its own: its formal title.
  const name = f.short ?? popTitle(id).split(" · ").at(-1) ?? f.title.toUpperCase();
  // D964: a card whose title is its label names its work: the Musical Offering's (the ricercars and the Canon a 4 read
  // DIE KUNST DER FUGE before), else the Art of Fugue's.
  const sub = !f.short ? "FUGA A 3 SOGGETTI · UNFINISHED" : f.title.toUpperCase() !== f.short ? f.title.toUpperCase() : f.collection === "mo" ? "MUSIKALISCHES OPFER" : "DIE KUNST DER FUGE";
  const stamp = grade ? (
    <span className="tb-lite-grade" id={`grade-${id}`} style={{ ["--grade" as string]: GRADE_INK[grade] ?? "var(--tg-shine)" }} aria-label={tr("BEST GRADE {g}", { g: grade })}>
      {grade}
    </span>
  ) : (
    done && <span className="tb-lite-done">✓</span>
  );
  return (
    <li>
      <button type="button" id={`card-${id}`} className={`tb-lite-card${done ? " done" : ""}${compact ? " tb-lite-compact" : ""}`} style={{ ["--tint" as string]: lv.ink }} onClick={() => open(id)}>
        <span className="tb-lite-pic-wrap">
          {compact ? <span className="tb-lite-chip" style={{ background: keyTint(f.key, 30) }} aria-hidden="true" /> : <Emblem id={id} label={keyLabel(f.key, word)} className="tb-lite-pic" />}
          <span className="tb-lite-num">{n}</span>
          {stamp}
        </span>
        <span className="tb-lite-info">
          <span className="tb-lite-title">{name}</span>
          <span className="tb-lite-meta">{sub}</span>
          <span className="tb-lite-meta">
            BWV {f.bwv.split("/")[0] || "—"} · {keyLabel(f.key, word).split(" · ")[0]}{compact ? ` · ${word}` : ""} · {f.collection === "concerto" ? tr("{n} SOLO PARTS", { n: f.playable?.length ?? 2 }) : f.collection === "hconcerto" ? tr("{n} PARTS", { n: f.playable?.length ?? 2 }) : tr("{n} VOICES", { n: f.playable?.length ?? f.voiceNames.length })}
          </span>
          <span className="tb-lite-level" style={{ color: lv.ink }}>
            {tr(lv.label)}
          </span>
          {!compact && <span className="tb-lite-meta">{tr("SOUND")}: {tr(soundName(sound ?? PIECE_SOUND[id] ?? "harpsichordSampled"))}</span>}
          {score !== undefined && (
            <span className="tb-lite-best" id={`best-${id}`}>
              {tr("BEST {n}", { n: score.toLocaleString("en") })}
            </span>
          )}
        </span>
      </button>
      {hear && (f.card?.entries ?? f.entries?.length ?? 0) > 0 && (
        <button type="button" id={`hear-${id}`} className="tb-hear-btn" onClick={() => hear(id)}>
          ♪ {tr("HEAR THE SUBJECT")}
        </button>
      )}
    </li>
  );
}

/** D340: the editions' credits under a tab, as their licences ask. */
function Credits({ lines }: { lines: readonly string[] }) {
  return (
    <section className="tb-lite-credits" id="lite-credits" aria-label="Sources and credits">
      <h2 className="tb-lite-book">{tr("SOURCES & CREDITS")}</h2>
      {lines.map((l) => (
        <p key={l} className="tb-lite-meta">
          {l}
        </p>
      ))}
    </section>
  );
}
