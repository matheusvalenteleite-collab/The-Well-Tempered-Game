#!/usr/bin/env node
// The books of the assistant's bus (docs/assistant/DISPATCHER.md). A script, not a model, checks that every capture has
// exactly one ledger row. Run from the bus checkout: `node tools/assistant/reconcile.mjs` (add --json for machine output).
// Prints: NEW ids (no ledger row yet), HELD rows, rows DUE now, Tureck rows released >3 days without ACK, and ERRORS
// (ledger rows without a capture, duplicate rows, bad states). Exit 1 if ERRORS.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
const root = new URL('../../', import.meta.url).pathname;
const rd = (p) => (existsSync(root + p) ? readFileSync(root + p, 'utf8') : '');
const STATES = new Set(['held', 'released', 'taken', 'done', 'dropped']);
const OWNERS = new Set(['backlog', 'tureck', 'main', 'other', 'budget', 'context']);
const captures = new Map();
for (const f of readdirSync(root + 'inbox').filter((f) => f.endsWith('.md'))) {
  const t = readFileSync(root + 'inbox/' + f, 'utf8');
  const head = Object.fromEntries(t.split('\n---\n')[0].split('\n').map((l) => l.split(/:\s*(.*)/s).slice(0, 2)));
  captures.set(f.slice(0, -3), { kind: head.kind, now: head.now === 'yes', at: head.at, text: t.split('\n---\n')[1]?.trim() });
}
const rows = new Map(); const errors = [];
for (const line of rd('docs/assistant/LEDGER.tsv').split('\n').slice(1)) {
  if (!line.trim()) continue;
  const [id, state, owner, release, changed, note] = line.split('\t');
  if (rows.has(id)) errors.push(`duplicate ledger row ${id}`);
  // A derived row (one item his capture named, e.g. the 2nd thing of an order) is <capture id>.<n>.
  if (!captures.has(id.replace(/\.\d+$/, ''))) errors.push(`ledger row without capture ${id}`);
  if (!STATES.has(state)) errors.push(`bad state ${state} for ${id}`);
  if (!OWNERS.has(owner)) errors.push(`bad owner ${owner} for ${id}`);
  rows.set(id, { state, owner, release, changed, note });
}
const acked = new Set(rd('docs/assistant/ACK-tureck.md').split('\n').map((l) => l.match(/^- (\S+)/)?.[1]).filter(Boolean));
const fresh = [...captures.keys()].filter((id) => !rows.has(id)).sort();
const held = [...rows].filter(([, r]) => r.state === 'held');
const stale = [...rows].filter(([id, r]) => r.state === 'released' && r.owner === 'tureck' && !acked.has(id)
  && Date.now() - Date.parse(r.changed) > 3 * 864e5).map(([id]) => id);
const out = { captures: captures.size, ledger: rows.size, new: fresh, held: held.map(([id, r]) => `${id} ${r.owner} ${r.release}`),
  unackedTureck3d: stale, errors };
if (process.argv.includes('--json')) console.log(JSON.stringify(out, null, 1));
else {
  console.log(`captures ${out.captures} · ledger ${out.ledger} · new ${fresh.length} · held ${held.length} · unacked>3d ${stale.length} · errors ${errors.length}`);
  for (const id of fresh) console.log(`NEW ${id} [${captures.get(id).kind}${captures.get(id).now ? ', now' : ''}] ${captures.get(id).text.slice(0, 160).replace(/\n/g, ' ')}`);
  for (const h of out.held) console.log(`HELD ${h}`);
  for (const id of stale) console.log(`UNACKED ${id}`);
  for (const e of errors) console.log(`ERROR ${e}`);
}
process.exit(errors.length ? 1 : 0);
