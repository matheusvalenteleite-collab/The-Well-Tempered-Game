/**
 * The Atlas LISTEN folder browser's tree: collection > (area >) work > movement, as the game's tabs and MORE BACH sections hold the
 * pieces. A work is a Well-Tempered pair (prelude and fugue) or the pieces sharing one BWV number (a concerto's movements, a suite's
 * dances); a piece alone is a leaf where it stands. Pure data: no view, no sound.
 */
import { bwvOf, type ListenGroup } from "./pieces.ts";

export interface BNode {
  /** Unique along the path (used in the breadcrumb path). */
  key: string;
  name: string;
  /** Children (a folder) or a piece id (a leaf). */
  kids?: BNode[];
  id?: string;
}

const WTC = /^wtc([12])[pf](\d\d)$/;

/** The work a piece belongs to within its collection (null: a piece of its own). */
export function workKey(id: string): string | null {
  const w = WTC.exec(id);
  if (w) return `wtc${w[1]}-${w[2]}`;
  const b = bwvOf(id);
  return b.startsWith("BWV") ? b : null;
}

/** Folds pieces sharing a work into a folder (when two or more); the order of first appearance is kept. */
function works(ids: string[], title: (id: string) => string): BNode[] {
  const by = new Map<string, string[]>();
  for (const id of ids) {
    const k = workKey(id);
    if (k) by.set(k, [...(by.get(k) ?? []), id]);
  }
  const done = new Set<string>();
  const out: BNode[] = [];
  for (const id of ids) {
    const k = workKey(id);
    const group = k ? by.get(k)! : [];
    if (group.length < 2) {
      out.push({ key: id, name: title(id), id });
    } else if (!done.has(k!)) {
      done.add(k!);
      const w = WTC.exec(group[0]);
      const name = w ? `No. ${Number(w[2])} · ${title(group.find((g) => g.includes("f")) ?? group[0])}` : `${k} · ${title(group[0])}`;
      out.push({ key: k!, name, kids: group.map((g) => ({ key: g, name: w ? (g.includes("p") ? "Prelude" : "Fugue") : title(g), id: g })) });
    }
  }
  return out;
}

export function buildTree(groups: ListenGroup[], title: (id: string) => string): BNode {
  const root: BNode = { key: "", name: "ALL", kids: [] };
  const folder = (parent: BNode, key: string, name: string) => {
    let n = parent.kids!.find((k) => k.key === key && k.kids);
    if (!n) parent.kids!.push((n = { key, name, kids: [] }));
    return n;
  };
  for (const g of groups) {
    let at = folder(root, g.tab, g.tab);
    if (g.section) {
      if (g.area) at = folder(at, `area:${g.area}`, g.area);
      at = folder(at, g.sectionId ?? g.section, g.section);
    }
    at.kids!.push(...works(g.ids, title));
  }
  return root;
}

/** The folders from the root down to a piece (the keys), or null. */
export function pathOf(root: BNode, id: string): string[] | null {
  for (const k of root.kids ?? []) {
    if (k.id === id) return [];
    const sub = k.kids ? pathOf(k, id) : null;
    if (sub) return [k.key, ...sub];
  }
  return null;
}

/** The folder a path of keys leads to (the root for an unknown path), with the folders passed on the way. */
export function walk(root: BNode, path: string[]): BNode[] {
  const trail = [root];
  for (const key of path) {
    const next = trail[trail.length - 1].kids?.find((k) => k.key === key && k.kids);
    if (!next) break;
    trail.push(next);
  }
  return trail;
}

/** Every piece under a node, with the folder names above it (the search's results). */
export function leaves(n: BNode, above: string[] = []): { id: string; name: string; where: string }[] {
  const out: { id: string; name: string; where: string }[] = [];
  for (const k of n.kids ?? []) {
    if (k.id) out.push({ id: k.id, name: k.name, where: above.join(" › ") });
    else out.push(...leaves(k, [...above, k.name]));
  }
  return out;
}
