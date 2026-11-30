// D1125, ROUND 4: a Mass chorus rendered whole through the real engine offline (tools/touch/audition/render.cjs's way and render-kyrie.cjs's: the
// piece from the game's own data, a phone context, Herr Bach's demonstration on the alto, no drums), one sound at a time. Writes
// <out>/<sound>.f32 (stereo float, 32 kHz: the passage's bars `fromBar`..`toBar` and 2.5 s after) and <out>/<sound>.json (the passage's
// seconds, the whole piece's stolen / stolenOwn / failed notes and the cap the chip held on a phone).
// usage: node render-chorus.cjs <port> <piece id> <alto line index> <out dir> <fromBar> <toBar> <sound> [sound ...]
// (a dev server with no hot reload on <port>: `npx vite --port 5321 --strictPort`).
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const [port, pieceId, altoS, outDir, fromS, toS, ...sounds] = process.argv.slice(2);
const { SRC } = require('../../../../tools/touch/render-check/standin.cjs');
const OLD = !!process.env.OLD; // OLD=1: the harness as it was (the demonstration on the alto), to measure its wrong notes
const SR = 32000;
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const sound of sounds) {
    if (fs.existsSync(`${outDir}/${sound}.json`)) continue;
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => console.error('pageerror', sound, e.message));
    await p.goto(`http://localhost:${port}/bench.html`);
    await p.addScriptTag({ content: SRC });
    await p.waitForTimeout(1500);
    const t0 = Date.now();
    const r = await p.evaluate(async ([sound, id, alto, SR, FROM, TO, OLD]) => {
      const N = 512, dt = N / SR;
      const fm = await import('/src/touch/fugue.ts');
      await fm.loadExtras();
      const f = fm.fugueById(id);
      const chipM = await import('/src/touch/chip.ts');
      const { setPreset, setBacking, presetById } = await import('/src/touch/sound.ts');
      const { ProtoGame } = await import('/src/bench/proto-game.ts');
      const { protoById, easyOf } = await import('/src/bench/protos.ts');
      const { playReading } = await import('/src/touch/readings.ts');
      const { tempoOf } = await import('/src/touch/tempi.ts');
      const { loadColours } = await import('/src/touch/colour.ts');
      await loadColours().catch(() => {});
      setPreset(sound);
      setBacking(true);
      const BPM = tempoOf(id);
      // D1142: every real line by the band (D1140's fix): the demonstration is on a silent stand-in line (the sound's line-up for the piece, a silent seat added).
      const n0 = f.voices.length, pr = presetById(sound);
      const voice = OLD ? alto : n0;
      if (!OLD) window.__wtc.standIn(f, pr, pr.pieces?.[f.id]?.[n0] ?? pr.by?.[n0]);
      const until = f.length;
      const beat = fm.beatOf(f);
      const secs = until / beat.ticks * 60 / BPM;
      const dur = secs + 8;
      const Real = window.AudioContext;
      let ac = null;
      window.AudioContext = function () { ac = new OfflineAudioContext(2, Math.ceil(SR * dur), SR); return ac; };
      const ch = new chipM.Chip();
      window.AudioContext = Real;
      ch.lag = 0;
      await ch.prepare(f.voices.flat().map((n) => n[2]), f.voices[voice].map((n) => n[2]), chipM.openingOf(f));
      const proto = protoById('ladder');
      const g = new ProtoGame(f, [voice], 0, proto, { bpm: BPM, legato: false, easy: easyOf(proto.id), fail: false, until, reading: playReading(f.id), ornHint: false, scale: false, demo: true }, ch);
      const capStart = ch.cap;
      g.wall = () => 0;
      const log = window.__wtc.watch(ch);
      { const st = g.notes.map((n) => n.step), mid = (Math.min(...st) + Math.max(...st)) / 2, rowH = 12, y0 = 200 + mid * rowH; g.rows = { yOf: (s) => y0 - s * rowH, stepAt: (y) => Math.round((y0 - y) / rowH), rowH, xOf: () => 0 }; }
      const first = g.timeAt(0);
      const a = g.timeAt(fm.barStart(f, FROM)), z = g.timeAt(fm.barStart(f, TO + 1));
      let k = 1, done = false;
      const tick = () => { if (!done) done = g.step(); k++; if (k * dt < dur - dt) ac.suspend(k * dt).then(tick); ac.resume(); };
      ac.suspend(dt).then(tick);
      const buf = await ac.startRendering();
      const L = buf.getChannelData(0), R = buf.getChannelData(1);
      const i0 = Math.round(a * SR), n = Math.min(L.length - i0, Math.round((z - a + 2.5) * SR));
      const st = new Float32Array(n * 2);
      for (let i = 0; i < n; i++) { st[2 * i] = L[i0 + i] ?? 0; st[2 * i + 1] = R[i0 + i] ?? 0; }
      const u8 = new Uint8Array(st.buffer);
      let s = '';
      for (let j = 0; j < u8.length; j += 0x8000) s += String.fromCharCode(...u8.subarray(j, j + 0x8000));
      const check = window.__wtc.check(f, g, log, fm.barStart(f, FROM), fm.barStart(f, TO + 1), OLD ? [alto] : [...Array(n0).keys()], dur - 1);
      return { check, calls: log.length, sound, id, bpm: BPM, secs, first, from: a, to: z, passage: z - a, stolen: ch.stolen, stolenOwn: ch.stolenOwn, failed: ch.failed, cap: ch.cap, capStart, phone: ch.phone, bigChorus: ch.bigChorus, pcm: btoa(s) };
    }, [sound, pieceId, +altoS, SR, +fromS, +toS, OLD]);
    fs.writeFileSync(`${outDir}/${sound}.f32`, Buffer.from(r.pcm, 'base64'));
    delete r.pcm;
    fs.writeFileSync(`${outDir}/${sound}.json`, JSON.stringify(r));
    console.log(sound, ((Date.now() - t0) / 1000).toFixed(0) + 's', JSON.stringify(r));
    await ctx.close();
  }
  await b.close();
})();
