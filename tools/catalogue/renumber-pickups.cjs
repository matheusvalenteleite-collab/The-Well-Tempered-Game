// D1621: bar-number DATA FIXES from the repair pass (Hasse). Never touches a note.
//  - pickup pieces numbered 1 -> pickup becomes bar 0 (bwv816-4 convention): every bar number -1
//  - bwv537: its first bar is a full bar numbered 0 -> every bar number +1
// Proof: voices (onsets, durations, pitches), length, barTicks, bar onsets must be byte-identical.
const fs = require('fs');
const FILE = 'data/touch/more-bach.json';
const raw = fs.readFileSync(FILE, 'utf8');
const data = JSON.parse(raw);
const SHIFT = { 'bwv812-1': -1, 'bwv813-1': -1, 'bwv814-1': -1, 'bwv815-1': -1, 'bwv817-1': -1, 'bwv232-23': -1, 'bwv537': +1 };
const noteSig = p => JSON.stringify([p.voices, p.length, p.barTicks, p.bars.map(b => b.on), p.fermatas, p.entries, p.tpq]);
const before = {}; for (const p of data) before[p.id] = { sig: noteSig(p), notes: p.voices.reduce((a, v) => a + (v.notes || v).length, 0) };
let changed = 0;
for (const p of data) {
  const d = SHIFT[p.id]; if (d === undefined) continue;
  if (d < 0 && p.bars[0].n !== 1) continue; if (d > 0 && p.bars[0].n !== 0) continue;   // idempotent
  for (const b of p.bars) b.n += d;
  for (const r of p.repeats || []) { r.fromBar += d; r.toBar += d; }
  for (const s of p.sections || []) { s.fromBar += d; s.toBar += d; }
  for (const c of p.cadences || []) if (typeof c.bar === 'number') c.bar += d;
  changed++;
}
let bad = 0;
for (const p of data) { const a = noteSig(p), n = p.voices.reduce((x, v) => x + (v.notes || v).length, 0); if (a !== before[p.id].sig || n !== before[p.id].notes) { bad++; console.log('NOTE CHANGE', p.id); } }
if (bad) { console.error('refused: notes changed'); process.exit(1); }
fs.writeFileSync(FILE, JSON.stringify(data));
console.log('renumbered', changed, 'pieces;', data.length, 'pieces, every note count and onset identical');
