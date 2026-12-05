// D1453-D1459, D1500: THE THUMB'S KEYS, all eight gestures, A/B renderer (harpsichord). The same scripted thumb on the same checkout,
// the old reader (label before: MECH.thumbKeys off) and the thumb's keys (label after: on). Steps carry dx (sideways) too; a note in
// `slideIn` is reached by the previous note's thumb sliding onto it; `late` strikes a note that many ms after its written time.
// usage: PORT=5310 node keys8-ab.cjs <out dir> <before|after>
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const PORT = process.env.PORT || '5310', SR = 32000;
const [outDir, label] = process.argv.slice(2);
const leg = (dy, ms, dx = 0) => ({ dy, ms, dx });
const mordent = (at) => ({ at, steps: [leg(7, 40), leg(-7, 40)] });
const trill = (at, legs) => ({ at, steps: legs.map((ms, i) => leg(i % 2 ? 6 : -6, ms)) });
const F1 = { id: 'wtc1f01', voice: 1, start: 0, count: 8 };
const CLIPS = {
  trill:   { ...F1, title: '1. Trill (thumb up first), quick then slower', focus: 3, per: { 3: [trill(30, [35, 35, 40, 45, 55, 65, 80, 95])] } },
  mordent: { ...F1, title: '2. Mordent (thumb down and back) on three notes', focus: 1, per: { 1: [mordent(30)], 3: [mordent(30)], 6: [mordent(30)] } },
  stop:    { ...F1, title: '1b. Trill stopped on the upper note', focus: 3, per: { 3: [trill(30, [40, 40, 40])] } },
  turn:    { ...F1, title: '3. Turn: up, down past the note, back', focus: 3, per: { 3: [{ at: 30, steps: [leg(-7, 35), leg(17, 70), leg(-10, 50)] }] } },
  port:    { ...F1, title: '4. Port de voix (slide up a step) and cheute (slide down a step)', focus: 1, slideIn: [1, 6] },
  coule:   { id: 'wtc1f02', voice: 1, start: 2, count: 6, title: '5. Coulé: slide across a third (the passing note is yours)', focus: 3, slideIn: [3] },
  coupe:   { ...F1, title: '6. Son coupé: a quick sideways flick cuts the long note short', focus: 3, per: { 3: [{ at: 260, steps: [leg(0, 50, 70)] }] } },
  suspend: { ...F1, title: '7. Suspension: lean on the long note, the next note comes late', focus: 6, per: { 6: [{ at: 250, steps: [leg(0, 220, 36)] }] }, late: { 7: 140 } },
  inegal:  { ...F1, start: 8, count: 8, title: '8. Inégalité: sway through the even run, long-short', focus: 2, per: { 2: [{ at: 80, steps: [leg(0, 150, 36)] }], 4: [{ at: 80, steps: [leg(0, 150, -36)] }], 6: [{ at: 80, steps: [leg(0, 150, 36)] }] }, late: { 3: 120, 5: 120, 7: 120 } },
  lift:    { ...F1, title: 'Control: the same note let go (thumb lifted) where the flick cuts it', focus: 3, upAt: { 3: 310 } },
  plain:   { ...F1, title: 'Plain taps and a slow slide (stay plain)', focus: 2, per: { 2: [{ at: 80, steps: [leg(7, 420)] }] } },
};
if (require.main === module) (async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  for (const [key, clip] of Object.entries(CLIPS).filter(([k]) => !process.env.ONLY || process.env.ONLY.split(",").includes(k))) {
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => console.error('pageerror', key, e.message));
    await p.goto(`http://localhost:${PORT}/bench.html`);
    await p.waitForTimeout(1500);
    const r = await p.evaluate(async ([SR, clip, LABEL]) => {
      const ID = clip.id, VOICE = clip.voice, NOTES = clip.count, S0 = clip.start;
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
      const notes = f.voices[VOICE].slice(S0, S0 + NOTES);
      const from = notes[0][0], until = notes[NOTES - 1][0] + notes[NOTES - 1][1];
      const dur = 11;
      const Real = window.AudioContext; let ac = null;
      window.AudioContext = function () { ac = new OfflineAudioContext(2, Math.ceil(SR * dur), SR); return ac; };
      const ch = new chipM.Chip(); window.AudioContext = Real; ch.lag = 0;
      await ch.prepare(f.voices.flat().map((n) => n[2]), f.voices[VOICE].map((n) => n[2]), chipM.openingOf(f));
      Object.defineProperty(performance, 'now', { value: () => ac.currentTime * 1000, configurable: true, writable: true });
      const log = []; const n0 = ch.note.bind(ch);
      ch.note = (midi, at, d, v, pl = {}) => { log.push({ midi, at, dur: d, lead: !!pl.lead }); return n0(midi, at, d, v, pl); };
      const g = new ProtoGame(f, [VOICE], from, protoById('ladder'), { bpm: tempoOf(ID), legato: false, until, fail: false, wait: false, solo: true, ornHint: false, scale: false }, ch);
      const rowH = 18, st = g.tracks[0].notes.slice(0, NOTES).map((n) => n.step), y0 = 200 + ((Math.min(...st) + Math.max(...st)) / 2) * rowH;
      g.rows = { yOf: (s) => y0 - s * rowH, stepAt: (y) => Math.round((y0 - y) / rowH), rowH, xOf: () => 0 };
      const taps = []; g.tap = (e) => taps.push({ ...e, at: +(ac.currentTime).toFixed(3) });
      const tr = g.tracks[0].notes, first = g.timeAt(from);
      // the scripted thumb: a timeline of [time s, fn]
      const tl = [];
      const slideIn = new Set(clip.slideIn ?? []), late = clip.late ?? {};
      let id = 100, th = null;
      tr.forEach((n, i) => {
        if (i >= NOTES) return;
        const on = g.timeAt(n.on) + (late[i] ?? 0) / 1000, end = g.timeAt(n.on + n.dur) - 0.045, prog = clip.per?.[i] ?? [];
        const ny = g.rows.yOf(n.step);
        if (slideIn.has(i)) {
          // the previous note's thumb slides onto this one, arriving at its written time
          const T = th, n_ = 6;
          tl.push([on - 0.05, () => { T.y1 = T.y; }]);
          for (let k = 1; k <= n_; k++) tl.push([on - 0.05 + (0.055 * k) / n_, () => { T.y = T.y1 + ((ny - T.y1) * k) / n_; g.move(T.id, { ...T.c, x: T.x, y: T.y }, performance.now()); }]);
        } else {
          const side = i % 2 ? 'right' : 'left';
          const c = { side, x: side === 'left' ? 60 : 784, y: ny, w: 844, h: 390 };
          const T = (th = { id: ++id, c, x: c.x, y: ny });
          tl.push([on, () => { T.x = c.x; T.y = ny; g.down(T.id, { ...c }, performance.now()); }]);
        }
        const T = th;
        let cursor = on;
        for (const part of prog) {
          let tt = Math.max(cursor, on + part.at / 1000);
          for (const s of part.steps) { const n_ = Math.max(2, Math.round(s.ms / 10)); for (let k = 1; k <= n_; k++) tl.push([tt + (s.ms / 1000) * k / n_, () => { T.y += s.dy / n_; T.x += s.dx / n_; g.move(T.id, { ...T.c, x: T.x, y: T.y }, performance.now()); }]); tt += s.ms / 1000; }
          cursor = tt + 0.004;
        }
        // a note before a late one is held on till then (the suspension: the long note waits for its resolution)
        if (!slideIn.has(i + 1)) tl.push([clip.upAt?.[i] !== undefined ? on + clip.upAt[i] / 1000 : end + (late[i + 1] ?? 0) / 1000, () => g.up(T.id, performance.now())]);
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
        perfects: g.perfects, goods: g.goods, sides: { ...g.keysSides }, slides: g.slideGestures.map((q) => ({ i: q.i, name: q.name, from: q.from, to: q.to })), focus: clip.focus, taps: taps.filter((e) => e.kind !== 'frame').slice(0, 80),
        performed: [...g.performed.entries()].map(([k2, q]) => ({ k: k2, kind: q.kind, free: q.free, n: q.parts.length })), diag: g.diagCounts };
    }, [SR, clip, label]).catch((e) => ({ error: String(e) }));
    if (r.error) { console.log(key, 'ERROR', r.error); await ctx.close(); continue; }
    fs.writeFileSync(`${outDir}/${key}-${label}.f32`, Buffer.from(r.pcm, 'base64')); delete r.pcm;
    fs.writeFileSync(`${outDir}/${key}-${label}.json`, JSON.stringify({ ...r, title: clip.title }));
    console.log(key, label, 'sounded', r.sounded.length, 'perf', r.perfects, 'good', r.goods, JSON.stringify(r.sides), JSON.stringify(r.slides), JSON.stringify(r.performed), JSON.stringify(r.diag));
    await ctx.close();
  }
  await b.close();
})();
exports.CLIPS = CLIPS;
