/**
 * D2096: the places where Bach's print and a movement's note file differ, read by eye and kept as one table per work
 * (data/sources/bach-<bwv>/signs/print/edits.tsv), put into the notes as the importer reads them (more-bach.ts, readXmlRanges).
 * The file writes many ornaments out as notes; the print has one note with a sign. The table takes the written-out notes away
 * and puts the print's note and sign there (D1151: the game never adds notes, and an ornament comes from the print).
 *
 * Columns: movement, bar (as in the game, 0 = upbeat), staff (R, L), out, in, sure (y or n), note. Places are quarters from
 * the start of the bar; items are separated by spaces.
 *   out:  1.25:A4            one struck note
 *         0..1.5:F#4,G4      every struck note of these pitches from 0 up to (not at) 1.5; each pitch must be there
 *         1:Ab4(g)           a small note (appoggiatura)
 *   in:   0:G4:1.5*DR/1      a note, its length ("=": the length of the note taken out), the sign on it, the file's voice
 *         1:G4*W             a sign on a note that is there already
 *         1:C5(g)>Bb4        a small note, and the note it leans on
 *         1:arp              a chord sign, which the game lists but does not play
 * Signs are the game's letters (more-bach.ts, KERN_SIGN); a small m after a hooked sign makes its lower note a half step, where the
 * bar itself does not show it (the Prelude's bars 22 and 202: G with F sharp). A note that begins "second ending only" keeps the row out of
 * the first ending (D2123: 811's Double ends in minor the first time, in major the second); "first ending only" keeps
 * it out of the second (D2162). Anything that does not match the file exactly stops the build.
 */
import { parsePitch } from "../../src/music/pitch.ts";
import type { XmlPart } from "./musicxml.ts";

type XNote = XmlPart["notes"][number];
type XGrace = XmlPart["graces"][number] & { host?: string };
export type PrintEdit = { id: string; bar: number; staff: 1 | 2; out: string[]; in: string[]; sure: boolean; note: string; line: number };

export function readPrintEdits(text: string): PrintEdit[] {
  const rows: PrintEdit[] = [];
  text.split("\n").forEach((l, i) => {
    if (!l.trim() || l.startsWith("#") || l.startsWith("movement\t")) return;
    const f = l.split("\t");
    if (f.length !== 7 || !/^\d+$/.test(f[1]) || !/^[RL]$/.test(f[2]) || !/^[yn]$/.test(f[5])) throw new Error(`print edits, line ${i + 1}: not a row (${l})`);
    const items = (t: string) => t.split(" ").filter(Boolean);
    rows.push({ id: f[0], bar: Number(f[1]), staff: f[2] === "R" ? 1 : 2, out: items(f[3]), in: items(f[4]), sure: f[5] === "y", note: f[6], line: i + 1 });
  });
  return rows;
}

export type PrintEdited = { notes: XNote[]; graces: XGrace[]; signs: XmlPart["ornaments"]; made: Set<XNote>; gone: Set<XNote>; report: { out: number; in: number; signs: number; warn: string[] } };

/** The rows of one movement put into its notes. `barAt(n)`: where the game's bar n begins in the file, and its end. */
export function applyPrintEdits(rows: PrintEdit[], all: XNote[], small: XGrace[], barAt: (n: number) => { on: number; end: number }, tpq: number): PrintEdited {
  let notes = [...all];
  let graces = [...small];
  const signs: XmlPart["ornaments"] = [];
  const made = new Set<XNote>();
  const gone = new Set<XNote>();
  const report = { out: 0, in: 0, signs: 0, warn: [] as string[] };
  const near = (a: number, b: number) => Math.abs(a - b) <= 2;
  for (const r of rows) {
    const { on: b0, end } = barAt(r.bar);
    const bad = (why: string): never => { throw new Error(`${r.id} bar ${r.bar} (print edits, line ${r.line}): ${why}`); };
    const tick = (q: string) => {
      const t = b0 + Math.round(Number(q) * tpq);
      return Number.isFinite(t) && t >= b0 && t < end ? t : bad(`no place ${q} in the bar`);
    };
    const taken: XNote[] = [];
    for (const it of r.out) {
      const g = /^([\d.]+):([A-G][#b]*\d)\(g\)$/.exec(it);
      if (g) {
        const hit = graces.filter((q) => near(q.on, tick(g[1])) && q.pitch === g[2] && q.staff === r.staff);
        if (hit.length !== 1) bad(`${hit.length} small notes ${it}`);
        graces = graces.filter((q) => q !== hit[0]);
        continue;
      }
      const span = /^([\d.]+)\.\.([\d.]+):(\S+)$/.exec(it);
      const one = span ? null : /^([\d.]+):([A-G][#b]*\d)$/.exec(it);
      if (!span && !one) bad(`cannot read "${it}"`);
      const pitches = span ? span[3].split(",") : [one![2]];
      const a = tick((span ?? one!)[1]);
      const z = span ? b0 + Math.round(Number(span[2]) * tpq) : a;
      for (const p of pitches) {
        const hit = notes.filter((n) => n[3] === r.staff && n[2] === p && (span ? n[0] >= a - 2 && n[0] < z - 2 : near(n[0], a)));
        if (!hit.length || (one && hit.length !== 1)) bad(`${hit.length} notes for ${it} (${p})`);
        taken.push(...hit);
      }
    }
    if (new Set(r.out.filter((o) => o.includes("..")).length === 1 ? taken.map((n) => n[4]) : []).size > 1) report.warn.push(`${r.id} bar ${r.bar}: takes notes of voices ${[...new Set(taken.map((n) => n[4]))].join(", ")}`);
    for (const n of taken) gone.add(n);
    notes = notes.filter((n) => !gone.has(n));
    report.out += taken.length;
    for (const it of r.in) {
      const chord = /^([\d.]+):arp$/.exec(it);
      const g = /^([\d.]+):([A-G][#b]*\d)\(g\)(?:>([A-G][#b]*\d))?$/.exec(it);
      const m = /^([\d.]+):([A-G][#b]*\d)(?::([\d.]+|=))?(?:\*([A-Za-z]+))?(?:\/(\d+))?$/.exec(it);
      if (chord) {
        const on = tick(chord[1]);
        const top = notes.filter((n) => near(n[0], on) && n[3] === r.staff).sort((p, q) => parsePitch(q[2]).midi - parsePitch(p[2]).midi)[0];
        if (!top) bad(`no chord at ${it}`);
        signs.push({ on: top[0], pitch: top[2], staff: top[3], voice: top[4], signs: ["arpeggiate"] });
      } else if (g) {
        const on = tick(g[1]);
        const host = notes.filter((n) => near(n[0], on) && n[3] === r.staff && (!g[3] || n[2] === g[3]));
        // The note it leans on may come later in the same row: found when the graces are placed; here only its voice.
        graces.push({ on, pitch: g[2], staff: r.staff, voice: host[0]?.[4] ?? taken[0]?.[4] ?? "1", slash: false, ...(g[3] ? { host: g[3] } : {}) } as XGrace);
      } else if (m && !m[3]) {
        const hit = notes.filter((n) => near(n[0], tick(m[1])) && n[2] === m[2] && n[3] === r.staff);
        if (!m[4] || hit.length !== 1) bad(`${hit.length} notes for the sign ${it}`);
        signs.push({ on: hit[0][0], pitch: m[2], staff: r.staff, voice: hit[0][4], signs: [`@${m[4]}`] });
        report.signs++;
      } else if (m) {
        const on = tick(m[1]);
        if (m[3] === "=" && taken.length !== 1) bad(`"=" wants exactly one note taken out`);
        const dur = m[3] === "=" ? taken[0][1] : Math.round(Number(m[3]) * tpq);
        const close = notes.filter((n) => n[3] === r.staff).sort((p, q) => Math.abs(p[0] - on) - Math.abs(q[0] - on))[0];
        const voice = m[5] ?? taken[0]?.[4] ?? close[4];
        if (notes.some((n) => near(n[0], on) && n[2] === m[2] && n[3] === r.staff && String(n[4]) === String(voice))) bad(`${it} is there already`);
        const n = [on, dur, m[2], r.staff, typeof close[4] === "number" ? Number(voice) : voice] as unknown as XNote;
        notes.push(n);
        made.add(n);
        report.in++;
        if (m[4]) { signs.push({ on, pitch: m[2], staff: r.staff, voice: n[4], signs: [`@${m[4]}`] }); report.signs++; }
      } else bad(`cannot read "${it}"`);
    }
  }
  notes.sort((p, q) => p[0] - q[0]);
  return { notes, graces, signs, made, gone, report };
}
