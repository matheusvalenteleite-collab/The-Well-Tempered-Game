/**
 * D1672 (the owner chose layout A, D1671): the MORE BACH tab as a drill-down, FAMILY → WORK → MOVEMENT, with FIND.
 * The grouping is more-browse.ts's (pure, tables); this file is the screen: the bar under the tabs (BACK, the crumb, FIND),
 * and the body (family tiles, works on shelves, a work's movements, search results). A piece plays from a single-piece
 * work's card, from a movement, or from a FIND chip; a card's id stays `card-<piece id>` wherever the piece is shown.
 */
import { useMemo, type ReactNode } from "react";
import { tr } from "../i18n/index.ts";
import { fugueById } from "../touch/fugue.ts";
import { FAMILIES, OTHER, browseMore, findWorks, locate, type Family, type Movement, type PieceInfo, type Shelf, type Work } from "./more-browse.ts";

/** Where the player is: nothing (the families), a family, a family's work, or the search. */
export interface MoreNav {
  f?: string;
  w?: string;
  /** The search is open (its words are `q`). */
  find?: boolean;
}
export const NAV_KEY = "tb-more-nav-v1";
export function storedNav(): MoreNav {
  try {
    const v = JSON.parse(sessionStorage.getItem(NAV_KEY) ?? "null");
    return v && typeof v === "object" ? { f: typeof v.f === "string" ? v.f : undefined, w: typeof v.w === "string" ? v.w : undefined } : {};
  } catch {
    return {};
  }
}
export function storeNav(n: MoreNav) {
  try {
    sessionStorage.setItem(NAV_KEY, JSON.stringify({ f: n.f, w: n.w }));
  } catch {
    /* this visit only */
  }
}

/** What the grouping reads of a loaded piece. */
export function pieceInfo(id: string): PieceInfo {
  const f = fugueById(id);
  return { title: f.title, short: f.short, key: f.key, voices: f.playable?.length ?? f.voiceNames.length, bwv: f.bwv };
}
export const useFamilies = (ready: boolean): Family[] | null => useMemo(() => (ready ? browseMore(pieceInfo) : null), [ready]);

/** Where `nav` stands once checked against the families (a stale stored one falls back to the level above). */
export function validNav(families: readonly Family[], nav: MoreNav): MoreNav {
  const fam = families.find((x) => x.id === nav.f && x.nWorks > 0);
  if (!fam) return {};
  const work = nav.w ? fam.shelves.flatMap((s) => s.works).find((w) => w.id === nav.w && w.movements.length > 1) : undefined;
  return work ? { f: fam.id, w: work.id } : { f: fam.id };
}
/** Back from a piece: the screen it is on (its work if the work has movements, else its family). */
export function navOf(families: readonly Family[], id: string): MoreNav | null {
  const at = locate(families, id);
  if (!at) return null;
  return at.work.movements.length > 1 ? { f: at.family.id, w: at.work.id } : { f: at.family.id };
}

const worksOf = (f: Family) => f.shelves.flatMap((s) => s.works);
const workIn = (f: Family | undefined, id: string | undefined): Work | undefined => (f && id ? worksOf(f).find((w) => w.id === id) : undefined);

/** The bar under the tabs: BACK and where you are (levels 1, 2 and the search), FIND at the right. */
export function MoreBar({ families, nav, setNav, q, setQ }: { families: readonly Family[]; nav: MoreNav; setNav: (n: MoreNav) => void; q: string; setQ: (q: string) => void }) {
  const fam = families.find((x) => x.id === nav.f);
  const work = workIn(fam, nav.w);
  const back = () => (nav.find ? setNav({ f: nav.f, w: nav.w }) : nav.w ? setNav({ f: nav.f }) : setNav({}));
  const level = nav.find || nav.f;
  return (
    <div className="tb-more-bar" id="more-bar">
      {level && (
        <button type="button" className="tb-more-btn" id="more-back" onClick={back}>
          ◂ {tr("BACK")}
        </button>
      )}
      {nav.find ? (
        <input className="tb-more-input" id="more-find-input" type="search" inputMode="search" autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder={tr("TITLE, BWV, KEY, MOVEMENT")} aria-label={tr("FIND")} value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
      ) : (
        <span className="tb-more-crumb" id="more-crumb">
          {tr("MORE")}
          {fam && (
            <>
              {" › "}
              <b>{tr(fam.name)}</b>
            </>
          )}
          {work && (
            <>
              {" › "}
              <b>{work.title.toUpperCase()}</b>
            </>
          )}
        </span>
      )}
      {!nav.find && (
        <button type="button" className="tb-more-btn tb-more-find" id="more-find" onClick={() => setNav({ ...nav, find: true })}>
          {tr("FIND")} ⌕
        </button>
      )}
    </div>
  );
}

interface Common {
  won: ReadonlySet<string>;
  best: Readonly<Record<string, string>>;
  open: (id: string) => void;
  sound?: (id: string) => string | undefined;
}

/** The movements' state mark: the best grade, else a ✓ when finished. */
function Mark({ id, won, best }: { id: string; won: ReadonlySet<string>; best: Readonly<Record<string, string>> }): ReactNode {
  return best[id] ? <span className="tb-more-g" id={`grade-${id}`}>{best[id]}</span> : won.has(id) ? <span className="tb-more-g">✓</span> : null;
}

function WorkCard({ work, shelf, set, ...c }: { work: Work; shelf?: Shelf; set: (n: MoreNav) => void } & Common & { fam: string }) {
  const multi = work.movements.length > 1;
  const first = work.movements[0];
  const meta = multi ? `${work.movements.length} ${tr("MOVEMENTS")} · ${work.key}` : `${work.key} · ${tr("{n} VOICES", { n: first.voices })}`;
  const done = work.movements.every((m) => c.won.has(m.id));
  const go = () => (multi ? set({ f: c.fam, w: work.id }) : c.open(first.id));
  return (
    <li>
      <button type="button" id={multi ? `work-${work.id}` : `card-${first.id}`} className={`tb-more-work${multi ? " multi" : ""}`} onClick={go} data-shelf={shelf?.title}>
        <span className="tb-more-wt">
          {work.title}
          <small>{meta}</small>
          {!multi && work.bwv && <small>BWV {work.bwv}</small>}
        </span>
        {!multi && <Mark id={first.id} won={c.won} best={c.best} />}
        {multi && done && <span className="tb-more-g">✓</span>}
        <span className="tb-more-go" aria-hidden="true">
          {multi ? "▸" : "▶"}
        </span>
      </button>
    </li>
  );
}

function MovementButton({ m, c }: { m: Movement; c: Common }) {
  return (
    <li>
      <button type="button" id={`card-${m.id}`} className="tb-more-mv" title={c.sound?.(m.id)} onClick={() => c.open(m.id)}>
        <span className="tb-more-n">{m.n}</span>
        <span className="tb-more-mt">
          {m.name}
          <small>
            {m.key} · {m.voices}♪
          </small>
        </span>
        <Mark id={m.id} won={c.won} best={c.best} />
        <span className="tb-more-go" aria-hidden="true">
          ▶
        </span>
      </button>
    </li>
  );
}

/** The body: level 0 the families, level 1 the family's shelves of works, level 2 the work's movements, or the search. */
export function MoreBody({ families, nav, setNav, q, ...c }: { families: readonly Family[]; nav: MoreNav; setNav: (n: MoreNav) => void; q: string } & Common) {
  if (nav.find) return <Results families={families} q={q} setNav={setNav} {...c} />;
  const fam = families.find((x) => x.id === nav.f);
  const work = workIn(fam, nav.w);
  if (fam && work) {
    // The Mass is given in its parts (KYRIE, GLORIA, CREDO, SANCTUS · AGNUS DEI), each a heading over its movements.
    const groups: { g?: string; ms: Movement[] }[] = [];
    for (const m of work.movements) {
      const last = groups[groups.length - 1];
      if (last && last.g === m.group) last.ms.push(m);
      else groups.push({ g: m.group, ms: [m] });
    }
    return (
      <div className="tb-more-body" id="more-work">
        {groups.map((g, i) => (
          <section key={i}>
            {g.g && <h3 className="tb-more-shelf">{g.g}</h3>}
            <ol className="tb-more-mvs">
              {g.ms.map((m) => (
                <MovementButton key={m.id} m={m} c={c} />
              ))}
            </ol>
          </section>
        ))}
      </div>
    );
  }
  if (fam) {
    return (
      <div className="tb-more-body" id="more-family">
        {fam.shelves.map((sh) => (
          <section key={sh.id}>
            <h3 className="tb-more-shelf" id={`shelf-${sh.id}`}>
              {sh.title} <em>· {sh.works.length}</em>
            </h3>
            <ol className="tb-more-works">
              {sh.works.map((w) => (
                <WorkCard key={w.id} work={w} shelf={sh} set={setNav} fam={fam.id} {...c} />
              ))}
            </ol>
          </section>
        ))}
      </div>
    );
  }
  return (
    <div className="tb-more-fams" id="more-families">
      {[...FAMILIES, OTHER].map((def) => {
        const f = families.find((x) => x.id === def.id);
        if (!f || (def.id === OTHER.id && f.nWorks === 0)) return null;
        const soon = f.nWorks === 0;
        return (
          <button key={def.id} type="button" id={`family-${def.id}`} className={`tb-more-tile${soon ? " soon" : ""}`} disabled={soon} onClick={() => setNav({ f: def.id })}>
            <h3>{tr(def.name)}</h3>
            <span className="tb-more-count">{soon ? tr("SOON") : `${f.nWorks} ${tr("WORKS")} / ${f.nPieces} ${tr("PIECES")}`}</span>
            <span className="tb-more-sample">{def.sample}</span>
          </button>
        );
      })}
    </div>
  );
}

/** The search: works whose title, key, BWV, shelf or family — or whose movements — hold every word; the movements that matched are chips that play at once. */
function Results({ families, q, setNav, ...c }: { families: readonly Family[]; q: string; setNav: (n: MoreNav) => void } & Common) {
  const found = useMemo(() => findWorks(families, q), [families, q]);
  const shown = found.slice(0, 60);
  return (
    <div className="tb-more-body" id="more-results">
      <p className="tb-more-count" role="status">
        {q.trim() ? `${found.length} ${tr("WORKS")}` : tr("TYPE A WORD: A KEY (D MIN), A BWV NUMBER, A DANCE, A COMPOSER'S TITLE")}
      </p>
      <ol className="tb-more-works tb-more-hits">
        {shown.map(({ family, shelf, work, hits }) => {
          const multi = work.movements.length > 1;
          return (
            <li key={work.id}>
              <button type="button" id={multi ? `hit-${work.id}` : `card-${work.movements[0].id}`} className="tb-more-work" onClick={() => (multi ? setNav({ f: family.id, w: work.id }) : c.open(work.movements[0].id))}>
                <span className="tb-more-wt">
                  {work.title}
                  <small>
                    {tr(family.name)} · {shelf.title} · {work.key}
                  </small>
                </span>
                <span className="tb-more-go" aria-hidden="true">
                  {multi ? "▸" : "▶"}
                </span>
              </button>
              {hits.length > 0 && multi && (
                <div className="tb-more-chips">
                  {hits.slice(0, 8).map((m) => (
                    <button key={m.id} type="button" className="tb-more-chip" onClick={() => c.open(m.id)}>
                      {m.n} {m.name}
                    </button>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {found.length > shown.length && <p className="tb-more-count">{tr("{n} MORE: ADD A WORD", { n: found.length - shown.length })}</p>}
    </div>
  );
}
