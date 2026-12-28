#!/usr/bin/env node
// Emit a checker manifest from render.cjs output (D1382's SCORE=1 json: score[v] = [start,end,midi]).
// usage: node from-render.mjs <out manifest.json> <A clip id> <spec.json>
// spec: [{ "id","label","mix":"x.f32","differsFromA":true,"parts":[{"name","voice":2,"json":"x.json","solo":"x-bass.f32","rest":"x-rest.f32"}] }]  (paths relative to the spec)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve, relative } from 'node:path';
const [out, a, specF] = process.argv.slice(2), spec = JSON.parse(readFileSync(specF, 'utf8')), base = dirname(resolve(specF));
const clips = spec.map((c) => ({ id: c.id, label: c.label, file: c.mix, differsFromA: !!c.differsFromA, sameAsA: !!c.sameAsA,
  parts: (c.parts ?? []).map((p) => {
    // every written note but the silent stand-in's (render-check/standin.cjs: one tick long); `others`: the other lines' notes, which must not sound in the solo
    const r = JSON.parse(readFileSync(resolve(base, p.json), 'utf8'));
    if (r.standIns?.length) { console.error(`${p.json}: ${r.standIns.length} note(s) played by a synthesized stand-in, their recordings not loaded: ${r.standIns.slice(0, 5).map(([m, at, s]) => `${s} ${m} at ${at} s`).join(', ')}`); process.exit(1); }
    const lines = r.score.map((v) => v.filter(([s, e]) => e - s >= 0.03).map(([s, e, m]) => ({ at: s, dur: e - s, midi: m })));
    return { name: p.name, solo: p.solo, rest: p.rest, notes: lines[p.voice], others: lines.filter((_, v) => v !== p.voice).flat() };
  }) }));
const o = resolve(out); writeFileSync(o, JSON.stringify({ sampleRate: 32000, a, clips }, null, 1));
console.log('wrote', relative(process.cwd(), o));
