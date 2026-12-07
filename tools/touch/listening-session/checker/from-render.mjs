#!/usr/bin/env node
// Emit a checker manifest from render.cjs output (D1382's SCORE=1 json: score[v] = [start,end,midi]).
// usage: node from-render.mjs <out manifest.json> <A clip id> <spec.json>
// spec: [{ "id","label","mix":"x.f32","differsFromA":true,"parts":[{"name","voice":2,"json":"x.json","solo":"x-bass.f32","rest":"x-rest.f32"}] }]  (paths relative to the spec)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve, relative } from 'node:path';
const [out, a, specF] = process.argv.slice(2), spec = JSON.parse(readFileSync(specF, 'utf8')), base = dirname(resolve(specF));
const clips = spec.map((c) => ({ id: c.id, label: c.label, file: c.mix, differsFromA: !!c.differsFromA, sameAsA: !!c.sameAsA,
  parts: (c.parts ?? []).map((p) => ({ name: p.name, solo: p.solo, rest: p.rest,
    notes: JSON.parse(readFileSync(resolve(base, p.json), 'utf8')).score[p.voice].filter(([s, e]) => e - s >= 0.2).map(([s, e, m]) => ({ at: s, dur: e - s, midi: m })) })) }));
const o = resolve(out); writeFileSync(o, JSON.stringify({ sampleRate: 32000, a, clips }, null, 1));
console.log('wrote', relative(process.cwd(), o));
