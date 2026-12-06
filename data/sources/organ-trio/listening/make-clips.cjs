// Dnew-claude-organ-trio-colours-1: the clips of the organ trio page. A today (the default line-up, every manual line the Principal), B and C
// the trio colours; the big preludes A today and B D1173's full organ (lines apart, the Posaune 16′, Chorton). Each line alone as well (solo).
// usage: node make-clips.cjs <clips.json>
const fs = require('fs');
const TRIO = {
  A: [['orgPrincipal', 0.05], ['orgPrincipal', -0.03], ['orgPedal', 0]],
  B: [['orgPrincipal', 0.06], ['orgFlute', -0.06], ['orgPedal', 0]],
  C: [['orgPrincipal', 0.06], ['orgFlute', -0.06], ['orgPedalSoft', 0, 1.6]],
};
const BIG = {
  A: [['orgPrincipal', 0.05], ['orgPrincipal', -0.02], ['orgPrincipal', 0.02], ['orgPedal', 0]],
  B: [['orgPleno', -0.35], ['orgPleno', 0.35], ['orgPleno', -0.15], ['orgPedalPleno', 0.1, 0.7]],
};
const REED = ['orgPosaune16', 0.1, 0.3];
const EX = [
  { id: 'bwv525-1', bpm: 100, from: 1, to: 11, kind: 'trio' },
  { id: 'bwv530-1', bpm: 120, from: 1, to: 25, kind: 'trio' },
  { id: 'bwv527-2', bpm: 60, from: 1, to: 8, kind: 'trio' },
  { id: 'bwv565', bpm: 80, from: 49, to: 56, kind: 'big', lift: { A: 1.4, B: 1.57 } },
  { id: 'bwv540-2', bpm: 104, from: 18, to: 27, kind: 'big' },
];
const clips = [];
for (const e of EX) {
  const vs = e.kind === 'trio' ? ['A', 'B', 'C'] : ['A', 'B'];
  for (const v of vs) {
    // The pedal's lift where it stood too far under on the phone model (BWV 565: A x1.4, B x1.57, its reed too).
    const k = e.lift?.[v] ?? 1;
    const slots = (e.kind === 'trio' ? TRIO : BIG)[v].map((sl, i, a) => (i === a.length - 1 && k !== 1 ? [sl[0], sl[1], +((sl[2] ?? 1) * k).toFixed(2)] : sl));
    const big = e.kind === 'big' && v === 'B';
    const base = { id: e.id, preset: 'chamberOrgan', tuning: ['werckmeister', big ? 465 : 415], bpm: e.bpm, from: e.from, to: e.to, slots, ...(big ? { reed: k !== 1 ? [REED[0], REED[1], +(REED[2] * k).toFixed(2)] : REED } : {}), ...(e.kind === 'trio' && v !== 'A' ? { ownStops: true } : {}) };
    clips.push({ ...base, name: `${e.id}-${v}` });
    for (let i = 0; i < slots.length; i++) clips.push({ ...base, name: `${e.id}-${v}-solo${i}`, solo: i });
  }
}
if (require.main === module) { fs.writeFileSync(process.argv[2], JSON.stringify(clips, null, 1)); console.log(clips.length, 'clips'); }
module.exports = { EX, TRIO, BIG };
