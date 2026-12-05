// D1453: THE THUMB'S KEYS A/B renderer (harpsichord). The same scripted thumb on the same checkout, the old ornament reader
// (label before: MECH.thumbKeys off) and the thumb's keys (label after: on). usage: PORT=5310 node keys-ab.cjs <out dir> <before|after>
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const PORT = process.env.PORT || '5310', SR = 32000, ID = 'wtc1f01', VOICE = 1, NOTES = 8;
const [outDir, label] = process.argv.slice(2);
// Every gesture is [ms after the landing, dy px (down +), ms the move takes] steps, begun `at` ms after the landing of note `n`.
const leg = (dy, ms) => ({ dy, ms });
const mordent = (at) => ({ at, steps: [leg(7, 40), leg(-7, 40)] });
// up = negative dy. An uneven, thumb-timed trill: the legs' own lengths are the notes' lengths.
const trill = (at, legs) => ({ at, steps: legs.map((ms, i) => leg(i % 2 ? 6 : -6, ms)) });
const CLIPS = {
  mordent: { title: 'Mordent (thumb down and back) on three notes', per: { 1: [mordent(30)], 3: [mordent(30)], 6: [mordent(30)] } },
  trill:   { title: 'Trill (thumb up first), quick then slower', per: { 3: [trill(30, [35, 35, 40, 45, 55, 65, 80, 95])] } },
  stop:    { title: 'Trill stopped on the upper note (the thumb holds still up there)', per: { 3: [trill(30, [40, 40, 40])] } },
  plain:   { title: 'Plain taps and a slow slide (stay plain)', per: { 2: [{ at: 80, steps: [leg(7, 420)] }] } },
  fast:    { title: 'A quick slide away (no ornament should stay)', per: { 2: [{ at: 60, steps: [leg(-30, 110)] }] } },
};
if (require.main === module) (async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  for (const [key, clip] of Object.entries(CLIPS)) {
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => console.error('pageerror', key, e.message));
    await p.goto(`http://localhost:${PORT}/bench.html`);
    await p.waitForTimeout(1500);
    const r = await p.evaluate(async ([ID, VOICE, NOTES, SR, clip, LABEL]) => {
      const N = 128, dt = N / SR;
      const fm = await import('/src/touch/fugue.ts'); await fm.loadExtras(); await fm.loadPiece(ID);
      const f = fm.fugueById(ID);
      const chipM = await import('/src/touch/chip.ts');
      const { setPreset, setBacking, playerSound } = await import('/src/touch/sound.ts');
      const PS = await import('/src/touch/piece-sound.ts');
      const sound = 'harpsichordSampled'; void playerSound; void PS;
      const { ProtoGame } = await import('/src/bench/proto-game.ts');
      const { protoById } = await import('/src/bench/protos.ts');
      const { tempoOf } = await import('/src/touch/tempi.ts');
      const { loadColours } = await import('/src/touch/colour.ts'); await loadColours().catch(() => {});
      const M = await import('/src/bench/mechanics.ts'); M.MECH.thumbKeys = LABEL === 'after';
      setPreset('harpsichordSampled'); setBacking(true);
      const notes = f.voices[VOICE].slice(0, NOTES);
      const from = notes[0][0], until = notes[NOTES - 1][0] + notes[NOTES - 1][1];
      const dur = 8;
      const Real = window.AudioContext; let ac = null;
      window.AudioContext = function () { ac = new OfflineAudioContext(2, Math.ceil(SR * dur), SR); return ac; };
      const ch = new chipM.Chip(); window.AudioContext = Real; ch.lag = 0;
      await ch.prepare(f.voices.flat().map((n) => n[2]), f.voices[VOICE].map((n) => n[2]), chipM.openingOf(f));
      Object.defineProperty(performance, 'now', { value: () => ac.currentTime * 1000, configurable: true, writable: true });
      const log = []; const n0 = ch.note.bind(ch);
      ch.note = (midi, at, d, v, pl = {}) => { log.push({ midi, at, dur: d, lead: !!pl.lead }); return n0(midi, at, d, v, pl); };
      const g = new ProtoGame(f, [VOICE], from, protoById('ladder'), { bpm: tempoOf(ID), legato: false, until, fail: false, wait: false, solo: true, ornHint: false, scale: false }, ch);
      const rowH = 18, st = g.tracks[0].notes.map((n) => n.step), y0 = 200 + ((Math.min(...st) + Math.max(...st)) / 2) * rowH;
      g.rows = { yOf: (s) => y0 - s * rowH, stepAt: (y) => Math.round((y0 - y) / rowH), rowH, xOf: () => 0 };
      const tr = g.tracks[0].notes, first = g.timeAt(from);
      // the scripted thumb: a timeline of [time s, fn]
      const tl = []; let tid = 100;
      tr.forEach((n, i) => {
        if (i >= NOTES) return;
        const side = i % 2 ? 'right' : 'left', c0 = { side, x: side === 'left' ? 60 : 784, y: g.rows.yOf(n.step), w: 844, h: 390 };
        const on = g.timeAt(n.on), end = g.timeAt(n.on + n.dur) - 0.045;
        let id = ++tid, y = c0.y, t = on; const prog = clip.per[i] ?? [];
        tl.push([on, () => g.down(id, c0, performance.now())]);
        const doMoves = (steps, t0) => { let tt = t0; for (const s of steps) { const n_ = Math.max(2, Math.round(s.ms / 10)); for (let k = 1; k <= n_; k++) { const ty = s.dy / n_; tl.push([tt + (s.ms / 1000) * k / n_, () => { y += ty; g.move(id, { ...c0, y }, performance.now()); }]); } tt += s.ms / 1000; } return tt; };
        let cursor = on;
        for (const part of prog) {
          if (part.lift !== undefined) { const tu = cursor + part.lift / 1000; tl.push([tu, () => g.up(id, performance.now())]); cursor = tu + part.rest / 1000; const nid = ++tid; tl.push([cursor, () => { id = nid; y = c0.y; g.down(nid, c0, performance.now()); }]); continue; }
          cursor = doMoves(part.steps, Math.max(cursor, on + part.at / 1000)) + 0.004;
        }
        tl.push([end, () => g.up(id, performance.now())]);
      });
      tl.sort((a, b) => a[0] - b[0]);
      let k = 1, done = false, ti = 0;
      const tick = () => { const now = ac.currentTime; while (ti < tl.length && tl[ti][0] <= now + 1e-9) tl[ti++][1](); if (!done) done = g.step(); k++; if (k * dt < dur - dt) ac.suspend(k * dt).then(tick); ac.resume(); };
      ac.suspend(dt).then(tick);
      const buf = await ac.startRendering();
      const L = buf.getChannelData(0), R = buf.getChannelData(1), i0 = Math.max(0, Math.round((first - 0.15) * SR)), n = Math.min(L.length - i0, Math.round((g.timeAt(until) - first + 2.2) * SR));
      const out = new Float32Array(n * 2); for (let i = 0; i < n; i++) { out[2 * i] = L[i0 + i]; out[2 * i + 1] = R[i0 + i]; }
      const u8 = new Uint8Array(out.buffer); let s = ''; for (let j = 0; j < u8.length; j += 0x8000) s += String.fromCharCode(...u8.subarray(j, j + 0x8000));
      const t0 = i0 / SR;
      return { pcm: btoa(s), sound, t0, written: tr.slice(0, NOTES).map((q) => [g.timeAt(q.on) - t0, g.timeAt(q.on + q.dur) - t0, q.midi]),
        sounded: log.filter((x) => x.lead).map((x) => ({ midi: x.midi, at: x.at - t0, dur: x.dur })),
        performed: [...g.performed.entries()].map(([k2, q]) => ({ k: k2, kind: q.kind, free: q.free, n: q.parts.length })), diag: g.diagCounts };
    }, [ID, VOICE, NOTES, SR, clip, label]).catch((e) => ({ error: String(e) }));
    if (r.error) { console.log(key, 'ERROR', r.error); await ctx.close(); continue; }
    fs.writeFileSync(`${outDir}/${key}-${label}.f32`, Buffer.from(r.pcm, 'base64')); delete r.pcm;
    fs.writeFileSync(`${outDir}/${key}-${label}.json`, JSON.stringify({ ...r, title: clip.title }));
    console.log(key, label, r.sound, 'sounded', r.sounded.length, JSON.stringify(r.performed), JSON.stringify(r.diag));
    await ctx.close();
  }
  await b.close();
})();
exports.CLIPS = CLIPS;
