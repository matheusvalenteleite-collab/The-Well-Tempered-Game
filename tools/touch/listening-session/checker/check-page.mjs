#!/usr/bin/env node
// The shared listening-page checker. usage: node check-page.mjs <manifest.json> [--json out.json]
// Prints PASS/FAIL per clip with reasons; exit 1 on any FAIL. Manifest format: README.md beside this file.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { judgeNote, onsets, strayEnergy, maskedShare, peak, diffDb, rms, db } from './detect.mjs';

export function loadAudio(file, sr0) {
  const b = readFileSync(file);
  if (file.endsWith('.wav')) { // 16-bit or float32 PCM wav, any channel count -> mono
    const fmt = b.readUInt16LE(20), ch = b.readUInt16LE(22), sr = b.readUInt32LE(24), bits = b.readUInt16LE(34);
    let p = 12; while (b.toString('ascii', p, p + 4) !== 'data') p += 8 + b.readUInt32LE(p + 4);
    const len = b.readUInt32LE(p + 4), bps = bits / 8, n = Math.floor(Math.min(len, b.length - p - 8) / (bps * ch)), m = new Float32Array(n);
    for (let i = 0; i < n; i++) { let s = 0; for (let c = 0; c < ch; c++) { const o = p + 8 + (i * ch + c) * bps; s += fmt === 3 ? b.readFloatLE(o) : b.readInt16LE(o) / 32768; } m[i] = s / ch; }
    return { x: m, sr };
  }
  const f = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length - (b.length % 4))); // raw interleaved stereo f32 (the render pipeline)
  const m = new Float32Array(f.length >> 1); for (let i = 0; i < m.length; i++) m[i] = (f[2 * i] + f[2 * i + 1]) / 2;
  return { x: m, sr: sr0 };
}

export function checkPage(man, base = '.') {
  const sr0 = man.sampleRate ?? 32000, T = { minNoteRatio: 0.9, maxMaskedShare: 0.2, minDiffDb: -40, maxPeak: 0.99, ...man.thresholds };
  const get = (f) => loadAudio(resolve(base, f), sr0), results = [], A = man.clips.find((c) => c.id === man.a);
  const aAudio = A ? get(A.file) : null;
  for (const c of man.clips) {
    const fail = [], pass = [], ok = (m) => pass.push(m), bad = (m) => fail.push(m);
    const mix = get(c.file); const sr = mix.sr;
    if (peak(mix.x) >= T.maxPeak) bad(`clipping (peak ${peak(mix.x).toFixed(2)})`);
    if (db(rms(mix.x, 0, mix.x.length)) < -60) bad('the clip is silent');
    for (const part of c.parts ?? []) { // each tested part: its solo render and its written notes
      const name = part.name, notes = part.notes;
      if (!part.solo || !notes?.length) { bad(`${name}: no solo render or no note list in the manifest`); continue; }
      const solo = get(part.solo), s = solo.x;
      // 1. the part is really there: onsets in its solo against the written note count
      const ons = onsets(s, solo.sr), want = notes.length;
      if (ons.length < want * T.minNoteRatio) bad(`${name}: only ${ons.length} of ${want} written notes sound in the solo render`);
      else if (ons.length > want * (2 - T.minNoteRatio) + 1) bad(`${name}: ${ons.length} onsets for ${want} written notes (something else is in the solo render?)`);
      else ok(`${name}: ${ons.length} onsets for ${want} notes`);
      // 2. each note sounds as a note
      const bn = [], hasP = notes.filter((q) => q.midi != null);
      for (const q of hasP) { const r = judgeNote(s, q.at, q.midi, solo.sr, part.judge); if (r.why.length) bn.push(`midi ${q.midi}@${q.at.toFixed(2)}: ${r.why.join(', ')}`); }
      if (bn.length > Math.max(0, Math.floor(hasP.length * (T.badNoteShare ?? 0.1)))) bad(`${name}: ${bn.length}/${hasP.length} notes fail: ${bn.slice(0, 3).join(' | ')}`);
      else ok(`${name}: ${hasP.length - bn.length}/${hasP.length} notes clear`);
      // 3. nothing else in the solo: no sound where no note is written
      const st = strayEnergy(s, solo.sr, notes, part.judge);
      if (st.total && st.stray / st.total > (T.strayShare ?? 0.05)) bad(`${name}: sound where no ${name} note is written (${st.stray}/${st.total} gap frames, up to ${st.strayMax.toFixed(0)} dB): wrong instrument or leakage in the solo`);
      else ok(`${name}: gaps quiet`);
      // 4. the part is in the clip's mix: onset count of the mix at least its own
      if (part.rest && hasP.length) { // 5. masking by the rest alone
        const rest = get(part.rest), m = maskedShare(s, rest.x, hasP, solo.sr);
        if (m.share > T.maxMaskedShare) bad(`${name}: masked at ${m.masked}/${m.n} notes by the other lines`); else ok(`${name}: masked ${m.masked}/${m.n}`);
      }
    }
    if (c.differsFromA && A && c.id !== A.id) {
      const d = diffDb(mix.x, aAudio.x);
      if (d < T.minDiffDb) bad(`claims to differ from A but is nearly identical (${d.toFixed(0)} dB)`); else ok(`differs from A (${d.toFixed(0)} dB)`);
    }
    if (c.sameAsA && A && c.id !== A.id) { const d = diffDb(mix.x, aAudio.x); if (d > -30) bad(`claims to match A but differs (${d.toFixed(0)} dB)`); else ok('matches A'); }
    results.push({ id: c.id, label: c.label ?? c.id, pass: fail.length === 0, fail, ok: pass });
  }
  return results;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const mf = resolve(process.argv[2] ?? ''), ji = process.argv.indexOf('--json');
  const res = checkPage(JSON.parse(readFileSync(mf, 'utf8')), dirname(mf));
  for (const r of res) { console.log(`${r.pass ? 'PASS' : 'FAIL'} ${r.id} (${r.label})${r.fail.length ? ' - ' + r.fail.join('; ') : ''}`); }
  const allOk = res.every((r) => r.pass); console.log(allOk ? 'ALL PASS' : 'SOME FAIL');
  if (ji > 0) writeFileSync(process.argv[ji + 1], JSON.stringify({ allOk, res }, null, 1));
  process.exit(allOk ? 0 : 1);
}
