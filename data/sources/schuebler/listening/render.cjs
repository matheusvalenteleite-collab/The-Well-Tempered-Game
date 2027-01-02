// D1134: the Schübler listening page's clips (workshop/listening/schuebler-organ/) through the real engine offline (render-kyrie.cjs's way, data/sources/mass-b-minor/
// listening/): the piece from data/touch/more-bach.json, PIPE ORGAN with the clip's line-up put in as the piece's own (Preset.pieces), Herr Bach's
// demonstration on the player's voice, a phone context. `solo`: that line alone (every other seat 80 dB down), for the bass check (D1046).
// usage: node render.cjs <port> <clips.json> <outDir>   (writes <name>.f32 stereo 32 kHz and <name>.json)
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const [port, clipsPath, outDir] = process.argv.slice(2);
const clips = JSON.parse(fs.readFileSync(clipsPath, 'utf8'));
const all = JSON.parse(fs.readFileSync(require('path').join(__dirname, '../../../touch/more-bach.json'), 'utf8'));
const SR = 32000;
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (let c of clips) {
    if (fs.existsSync(`${outDir}/${c.name}.json`)) continue;
    const piece = JSON.parse(JSON.stringify(all.find((x) => x.id === c.id)));
    // D1140: every line by the band. The demonstration (Herr Bach on the offered line, judged against this harness's stand-in rows)
    // sounded wrong notes in the first clips; the band plays the score as written. The game needs one line of the player's, so a
    // silent stand-in line (one note, its seat 120 dB down) is added and given to him.
    piece.id = `${piece.id}-band`; // registered afresh (the game's own copy of the piece has no stand-in line)
    piece.voices.push([[piece.voices[0][0][0], 1, 60, 0]]);
    if (piece.voiceNames) piece.voiceNames.push('stand-in');
    c = { ...c, voice: piece.voices.length - 1, slots: [...c.slots, ['orgFlute', 0, 1e-6]] };
    // A line alone: every other seat 80 dB down (the notes all played, so the game runs as it does).
    if (c.solo !== undefined) c.slots = c.slots.map((sl, i) => (i === c.solo ? sl : [sl[0], sl[1], (sl[2] ?? 1) * 1e-4]));
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => console.error('pageerror', c.name, e.message));
    await p.goto(`http://localhost:${port}/bench.html`);
    await p.waitForTimeout(1500);
    const t0 = Date.now();
    const r = await p.evaluate(async ([c, piece, SR]) => {
      const N = 512, dt = N / SR;
      const fm = await import('/src/touch/fugue.ts');
      fm.registerPieces([piece]);
      const f = fm.fugueById(piece.id);
      const chipM = await import('/src/touch/chip.ts');
      const { setPreset, setBacking, presetById } = await import('/src/touch/sound.ts');
      const { ProtoGame } = await import('/src/bench/proto-game.ts');
      const { protoById, easyOf } = await import('/src/bench/protos.ts');
      const { playReading } = await import('/src/touch/readings.ts');
      const { loadColours } = await import('/src/touch/colour.ts');
      await loadColours().catch(() => {});
      const pr = presetById('chamberOrgan');
      pr.pieces = { ...(pr.pieces ?? {}), [piece.id]: { [f.voices.length]: c.slots } };
      setPreset('chamberOrgan');
      setBacking(true);
      const voice = c.voice;
      const from = fm.barStart(f, c.from), until = fm.barStart(f, c.to + 1);
      // (ProtoGame's bpm counts quarter notes, whatever the metre.)
      const secs = (until - from) / f.tpq * 60 / c.bpm;
      const dur = secs + 5;
      const Real = window.AudioContext;
      let ac = null;
      window.AudioContext = function () { ac = new OfflineAudioContext(2, Math.ceil(SR * dur), SR); return ac; };
      const ch = new chipM.Chip();
      window.AudioContext = Real;
      ch.lag = 0;
      await ch.prepare(f.voices.flat().map((n) => n[2]), f.voices[voice].map((n) => n[2]), chipM.openingOf(f));
      const proto = protoById('ladder');
      const g = new ProtoGame(f, [voice], from, proto, { bpm: c.bpm, legato: false, easy: easyOf(proto.id), fail: false, until, reading: playReading(f.id), ornHint: false, scale: false, demo: true }, ch);
      g.wall = () => 0;
      { const st = g.notes.map((n) => n.step), mid = (Math.min(...st) + Math.max(...st)) / 2, rowH = 12, y0 = 200 + mid * rowH; g.rows = { yOf: (s) => y0 - s * rowH, stepAt: (y) => Math.round((y0 - y) / rowH), rowH, xOf: () => 0 }; }
      const first = g.timeAt(from);
      let k = 1, done = false;
      const tick = () => { if (!done) done = g.step(); k++; if (k * dt < dur - dt) ac.suspend(k * dt).then(tick); ac.resume(); };
      ac.suspend(dt).then(tick);
      const buf = await ac.startRendering();
      const L = buf.getChannelData(0), R = buf.getChannelData(1);
      const i0 = Math.round(first * SR), n = Math.min(L.length - i0, Math.round((secs + 2.5) * SR));
      const st = new Float32Array(n * 2);
      for (let i = 0; i < n; i++) { st[2 * i] = L[i0 + i] ?? 0; st[2 * i + 1] = R[i0 + i] ?? 0; }
      const u8 = new Uint8Array(st.buffer);
      let s = '';
      for (let j = 0; j < u8.length; j += 0x8000) s += String.fromCharCode(...u8.subarray(j, j + 0x8000));
      return { secs, first, stolen: ch.stolen, failed: ch.failed, pcm: btoa(s) };
    }, [c, piece, SR]);
    fs.writeFileSync(`${outDir}/${c.name}.f32`, Buffer.from(r.pcm, 'base64'));
    delete r.pcm;
    fs.writeFileSync(`${outDir}/${c.name}.json`, JSON.stringify(r));
    console.log(c.name, ((Date.now() - t0) / 1000).toFixed(0) + 's', JSON.stringify(r));
    await ctx.close();
  }
  await b.close();
})();
