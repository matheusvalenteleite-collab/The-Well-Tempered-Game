// D1294: LISTEN's jumps, before and after (phase 0's listening page). Each case: the piece heard from bar FROM for about LEAD_S
// seconds, then a jump to bar TO (chosen where the most notes are held across the bar line, unless given), heard for AFTER_S.
//   A ("today"): the jump as the SOUND LAB does it: everything stopped at once, the game built anew at TO, the notes begun before
//                 TO dropped.
//   B ("LISTEN"):  the output faded out (60 ms, D1293), the game built anew at TO with the notes sounding there carried in (D1292),
//                 kept silent until 40 ms before the landing, then faded back in (30 ms).
//   C ("carried, room left ringing"): B's carried notes without the fades (the stopped notes' tails and the room heard as in A).
// All three play every line by the band (Options.allBand, D1291). Writes <out>/<case>-A.f32, -B.f32 (stereo 32 kHz) and <case>.json
// (bars, the jump's time in the clip, the notes carried, and B's check: every note begun after the jump sounded at its time).
// usage: PORT=5300 node render-jumps.cjs <out dir> [case ...]   (a dev server that does not reload: npx vite --port 5300)
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const { SRC } = require('../render-check/standin.cjs');
const PORT = process.env.PORT || '5300', SR = 32000, LEAD_S = 5, AFTER_S = 9;
const CASES = JSON.parse(fs.readFileSync(process.env.LIST || `${__dirname}/jumps.json`, 'utf8'));
const [outDir, ...only] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const c of CASES) {
    if (only.length && !only.includes(c.name)) continue;
    for (const variant of ['A', 'B', 'C']) {
      const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
      const p = await ctx.newPage();
      p.on('pageerror', (e) => console.error('pageerror', c.name, e.message));
      await p.goto(`http://localhost:${PORT}/bench.html`);
      await p.addScriptTag({ content: SRC });
      await p.waitForTimeout(1500);
      const r = await p.evaluate(async ([c, variant, SR, LEAD_S, AFTER_S]) => {
        const N = 512, dt = N / SR;
        const fm = await import('/src/touch/fugue.ts');
        await fm.loadExtras(); await fm.loadPiece(c.id);
        const f = fm.fugueById(c.id);
        const chipM = await import('/src/touch/chip.ts');
        const { setPreset, setBacking, playerSound } = await import('/src/touch/sound.ts');
        const PS = await import('/src/touch/piece-sound.ts');
        const sound = playerSound(PS.PIECE_SOUND[c.id] ?? 'chip');
        const { setDrumStyle } = await import('/src/touch/drum-library.ts');
        const { ProtoGame } = await import('/src/bench/proto-game.ts');
        const { protoById } = await import('/src/bench/protos.ts');
        const { playReading } = await import('/src/touch/readings.ts');
        const { tempoOf } = await import('/src/touch/tempi.ts');
        const { loadColours } = await import('/src/touch/colour.ts');
        await loadColours().catch(() => {});
        setPreset(sound); setBacking(!!c.drums); setDrumStyle(f.id, 'home');
        const bpm = tempoOf(f.id);
        const { tempoMapSpecOf } = await import('/src/bench/tempo-map-flag.ts');
        const spec = tempoMapSpecOf(f.id), tempoMap = spec ? { spec, defaultBpm: bpm } : undefined;
        const reading = playReading(f.id, sound);
        // The jump's bar: given, or where the most notes are held across the bar line (at least half a beat left), after FROM + 2.
        const beat = fm.beatOf(f).ticks ?? f.tpq;
        const across = (bar) => { const t = fm.barStart(f, bar); return f.voices.flat().filter(([on, d]) => on < t && on + d >= t + beat / 2).length; };
        let to = c.to;
        if (!to) { let best = -1; for (let bar = c.from + 3; bar < (f.bars.at(-1)?.n ?? 2) - 2; bar++) { const k = across(bar); if (k > best) (best = k), (to = bar); } }
        const from = fm.barStart(f, c.from), jump = fm.barStart(f, to);
        const carried = across(to);
        const Real = window.AudioContext; let ac = null;
        const total = LEAD_S + AFTER_S + 3;
        window.AudioContext = function () { ac = new OfflineAudioContext(2, Math.ceil(SR * total), SR); return ac; };
        const ch = new chipM.Chip(); window.AudioContext = Real; ch.lag = 0;
        await ch.prepare(f.voices.flat().map((n) => n[2]), f.voices[0].map((n) => n[2]), chipM.openingOf(f));
        const proto = protoById('ladder');
        const opts = (carry) => ({ bpm, legato: false, fail: false, reading, ornHint: false, allBand: true, carry, ...(tempoMap ? { tempoMap } : {}) });
        let g = new ProtoGame(f, [0], from, proto, opts(false), ch);
        g.wall = () => 0;
        const t0 = g.timeAt(from);
        const jumpAt = t0 + LEAD_S;
        let phase = 0, g2 = null, log = null, landAt = 0;
        let k = 1, done = false;
        const tick = () => {
          const now = ac.currentTime;
          if (phase === 0 && now >= jumpAt) {
            if (variant === 'B') { ch.jumpOut(0.06); phase = 1; }
            else phase = 2;
          }
          if (phase === 1 && now >= jumpAt + 0.06) phase = 2;
          if (phase === 2) {
            g.stopAll();
            g2 = new ProtoGame(f, [0], jump, proto, opts(variant !== 'A'), ch);
            g2.wall = () => 0;
            log = window.__wtc.watch(ch);
            landAt = g2.timeAt(jump);
            // Opened just before the landing: the stopped notes' own releases and the room's tail stay unheard (opened at once, they
            // came back as a bump after the fade).
            if (variant === 'B') ch.jumpIn(landAt - 0.04, 0.03);
            g = g2; phase = 3;
          }
          if (!done) done = g.step();
          k++;
          if (k * dt < total - dt) ac.suspend(k * dt).then(tick);
          ac.resume();
        };
        ac.suspend(dt).then(tick);
        const buf = await ac.startRendering();
        const L = buf.getChannelData(0), R = buf.getChannelData(1);
        const i0 = Math.round(t0 * SR), n = Math.min(L.length - i0, Math.round((LEAD_S + AFTER_S) * SR));
        const st = new Float32Array(n * 2);
        for (let i = 0; i < n; i++) { st[2 * i] = L[i0 + i] ?? 0; st[2 * i + 1] = R[i0 + i] ?? 0; }
        const u8 = new Uint8Array(st.buffer); let s = '';
        for (let j = 0; j < u8.length; j += 0x8000) s += String.fromCharCode(...u8.subarray(j, j + 0x8000));
        const untilT = landAt + AFTER_S - 2, until = g2 ? g2.tickAt(untilT) : jump;
        const check = g2 ? window.__wtc.check(f, g2, log, jump, until, [...f.voices.keys()], untilT) : null;
        // The notes held across the jump's bar line: how many sounded at the landing (same pitch, within 70 ms).
        const heldPitches = f.voices.flat().filter(([on, d]) => on < jump && on + d >= jump + beat / 2).map((nt) => nt[2]);
        const carriedHeard = log ? heldPitches.filter((m) => log.some(([lm, at]) => lm === m && Math.abs(at - landAt) < 0.07)).length : 0;
        return { name: c.name, id: c.id, sound, bpm, fromBar: c.from, toBar: to, carried, carriedHeard, jumpInClip: +(jumpAt - t0).toFixed(2), landInClip: +(landAt - t0).toFixed(2), check, stolen: ch.stolen, pcm: btoa(s) };
      }, [c, variant, SR, LEAD_S, AFTER_S]).catch((e) => ({ error: String(e) }));
      if (r.error) { console.log(c.name, variant, 'ERROR', r.error); await ctx.close(); continue; }
      fs.writeFileSync(`${outDir}/${c.name}-${variant}.f32`, Buffer.from(r.pcm, 'base64')); delete r.pcm;
      fs.writeFileSync(`${outDir}/${c.name}-${variant}.json`, JSON.stringify(r));
      console.log(c.name, variant, JSON.stringify(r));
      await ctx.close();
    }
  }
  await b.close();
})();
