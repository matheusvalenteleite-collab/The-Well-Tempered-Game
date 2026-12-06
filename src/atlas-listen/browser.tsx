/**
 * The folder browser: collection > work > movement, with breadcrumbs, Back and a search across everything. The playing piece is marked,
 * and so is the folder that holds it. (The game's MORE BACH and WTC groupings; the tree is browse.ts.)
 */
import { useMemo, useState } from "react";
import { leaves, pathOf, walk, type BNode } from "./browse.ts";

const has = (n: BNode, id: string | undefined): boolean => !!id && (n.id === id || !!n.kids?.some((k) => has(k, id)));
const count = (n: BNode): number => (n.id ? 1 : (n.kids ?? []).reduce((a, k) => a + count(k), 0));

export function Browser({ root, playing, pick, title, bwv }: { root: BNode; playing: string | undefined; pick: (id: string) => void; title: (id: string) => string; bwv: (id: string) => string }) {
  const [path, setPath] = useState<string[]>(() => (playing ? (pathOf(root, playing) ?? []) : []));
  const [q, setQ] = useState("");
  const trail = walk(root, path);
  const here = trail[trail.length - 1];
  const words = q.trim().toLowerCase();
  const found = useMemo(
    () => (words ? leaves(root).filter((l) => `${title(l.id)} ${bwv(l.id)} ${l.id} ${l.name} ${l.where}`.toLowerCase().includes(words)) : []),
    [words, root],
  );
  const up = () => setPath(path.slice(0, -1));
  const piece = (id: string, name: string, sub?: string) => (
    <button type="button" key={id} role="option" aria-selected={playing === id} className={`al-piece${playing === id ? " on" : ""}`} onClick={() => pick(id)}>
      <span className="al-t">{name}</span>
      <span className="al-b">{sub ?? bwv(id)}</span>
    </button>
  );
  return (
    <aside className="al-list">
      <input className="al-search" type="search" placeholder="Search: title, BWV, key…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the pieces" />
      {!words && (
        <nav className="al-crumbs" aria-label="Folders">
          <button type="button" className="al-back" onClick={up} disabled={!path.length} aria-label="Back one folder">
            ◀
          </button>
          {trail.map((n, i) => (
            <button type="button" key={n.key + i} className={i === trail.length - 1 ? "here" : ""} onClick={() => setPath(path.slice(0, i))} aria-current={i === trail.length - 1 ? "location" : undefined}>
              {i === 0 ? "ALL" : n.name}
            </button>
          ))}
          {playing && pathOf(root, playing) && (
            <button type="button" className="al-now" onClick={() => setPath(pathOf(root, playing) ?? [])} aria-label="Show the playing piece's folder">
              ♪
            </button>
          )}
        </nav>
      )}
      <div className="al-scroll al-grid" role="listbox" aria-label="Pieces">
        {words ? (
          found.length ? (
            found.map((l) => piece(l.id, title(l.id) || l.name, l.where || bwv(l.id)))
          ) : (
            <p className="al-none">Nothing matches.</p>
          )
        ) : (
          (here.kids ?? []).map((k) =>
            k.id ? (
              piece(k.id, k.name)
            ) : (
              <button type="button" key={k.key} className={`al-folder${has(k, playing) ? " has" : ""}`} onClick={() => setPath([...path, k.key])}>
                <span className="al-t">▸ {k.name}</span>
                <span className="al-b">{count(k)}</span>
              </button>
            ),
          )
        )}
      </div>
    </aside>
  );
}
