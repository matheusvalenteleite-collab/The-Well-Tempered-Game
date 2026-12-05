// CATCH listening clips (DUB concept B, easy layer + hold + siren) through the REAL game engine (batch branch; docs/design/DUB-INSTRUMENT-SPEC.md, 4.4). Not a simulation:
// ProtoGame plays the piece offline on a Chip (render-hands.cjs's way), the studio's patches are the engine's patches, and the desk
// (src/touch/dub-batch.ts) is Web Audio on that Chip. Gestures are SCRIPTED (the same times on every studio), taken from the
// written notes of the player's line. Stereo out, 32 kHz.
// usage: PORT=5300 node tools/touch/dub/render-catch.cjs <out dir> <jobs.json>
//  job: {name, piece, player, fromBar, secs, studio?: dub|dubArk|dubTechno, sound?: "berlinSchool", gestures: bool, drums: bool,
//        stem?: {voice: n} (only that band voice, the player off) | {player: true} (only the player's line)}
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const { execFileSync } = require('child_process');
const PORT = process.env.PORT || '5300';
const [outDir, jobsFile] = process.argv.slice(2);
const jobs = JSON.parse(fs.readFileSync(jobsFile, 'utf8'));
fs.mkdirSync(outDir, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const job of jobs) {
    const out = `${outDir}/${job.name}.wav`;
    if (fs.existsSync(out)) continue;
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => console.error('pageerror', job.name, e.message));
    p.on('console', (m) => { if (m.type() === 'error') console.error('console', job.name, m.text()); });
    await p.goto(`http://localhost:${PORT}/bench.html`);
    await p.waitForTimeout(1500);
    const r = await p.evaluate(async (job) => {
      const SR = 32000, N = 512, dt = N / SR, GOOD_EARLY = 0.14, GOOD_LATE = 0.03; // a note began within 140 ms before (or 30 ms after) the tap is caught
      const { fugueById, barStart, loadExtras } = await import('/src/touch/fugue.ts');
      await loadExtras();
      const chipM = await import('/src/touch/chip.ts');
      const sndM = await import('/src/touch/sound.ts');
      const { setPreset, setBacking } = sndM;
      const { ProtoGame } = await import('/src/bench/proto-game.ts');
      const { protoById, easyOf, BAR } = await import('/src/bench/protos.ts');
      const { playReading } = await import('/src/touch/readings.ts');
      const { tempoOf } = await import('/src/touch/tempi.ts');
      const { loadColours } = await import('/src/touch/colour.ts');
      const dub = await import('/src/touch/dub-batch.ts');
      const cat = await import('/src/touch/dub-catch.ts');
      await loadColours().catch(() => {});
      const f = fugueById(job.piece);
      dub.installDubPatches();
      setPreset(dub.DUB_PRESETS.dub);
      setBacking(false);
      const bpm = tempoOf(f.id);
      const reading = playReading(f.id);
      const from = barStart(f, job.fromBar);
      const Real = window.AudioContext;
      let ac = null;
      window.AudioContext = function () { ac = new OfflineAudioContext(2, Math.ceil(SR * (job.secs + 10)), SR); return ac; };
      const ch = new chipM.Chip();
      window.AudioContext = Real;
      ch.lag = 0;
      const pv = job.player;
      const spb = 60 / bpm;
      const echo = new cat.CatchEcho(ch, spb);
      await ch.prepare(f.voices.flat().map((n) => n[2]), f.voices[pv].map((n) => n[2]), chipM.openingOf(f));
      const all = f.voices.map((_, u) => u);
      const stem = job.stem;
      const playerOn = !stem || !!stem.player;
      const mute = !stem ? [] : stem.player ? all.filter((u) => u !== pv) : all.filter((u) => u !== stem.voice);
      const proto = protoById('ladder');
      const g = new ProtoGame(f, [pv], from, proto, { bpm, legato: false, easy: easyOf(proto.id), fail: false, bt: false, reading, ornHint: false, scale: false, mute }, ch);
      g.wall = () => 0;
      ch.mine.gain.value = g.lift ?? 1;
      const W = 844, H = 390, y0 = 330, rowH = 9, bw = W * BAR;
      g.rows = { yOf: (st) => y0 - st * rowH, stepAt: (y) => Math.round((y0 - y) / rowH), rowH, xOf: () => 0 };
      const xOf = (side, strength) => (side === 'left' ? strength * bw : W - strength * bw);
      const notes = g.tracks[0].notes.filter((n, i, a) => !n.ride && !(i > 0 && a[i - 1].on === n.on) && n.on >= from);
      const t0 = g.timeAt(from);
      const tEnd = t0 + job.secs;
      const rel = (tt) => tt - t0;
      // ---- every written note of the piece (all voices), in seconds, for the catch rule ----
      const written = [];
      f.voices.forEach((vs, u) => vs.forEach((n) => { const a = g.timeAt(n[0]); if (a >= t0 - 0.01 && a < tEnd) written.push({ u, m: n[2], a, d: g.timeAt(n[0] + n[1]) - a }); }));
      written.sort((x, y) => x.a - y.a);
      // ---- the scripted gestures of this variant (same slots for both pieces) ----
      const S = {
        A: [],
        B: [['tap', 4], ['tap', 8], ['tap', 12], ['miss', 16], ['tap', 20], ['tap', 25], ['tap', 29], ['miss', 33]],
        C: [['tap', 4], ['tap', 8], ['hold', 12, 4], ['tap', 19], ['tap', 23], ['hold', 27, 4.5], ['tap', 34]],
        D: [['tap', 4], ['tap', 8], ['siren', 12, 4.2], ['tap', 19], ['tap', 23], ['siren', 27, 4.5], ['tap', 34]],
      }[job.variant];
      const OFFS = [0.04, 0.07, 0.03, 0.09, 0.05, 0.06, 0.02, 0.08]; // the human lateness of each tap, seconds after the note began
      const band = all.filter((u) => u !== pv);
      const catches = [];
      let rot = 0;
      S.forEach(([kind, slot, len], si) => {
        const cutoff = t0 + slot;
        if (kind === 'miss') {
          // a tap where no note began lately but one is sounding: its quiet echo
          let tt = cutoff, src = null;
          for (; tt < cutoff + 6 && !src; tt += 0.02) {
            if (written.some((x) => x.a >= tt - GOOD_EARLY && x.a <= tt + GOOD_LATE)) continue; // something began lately: that would be a catch
            const snd = written.filter((x) => x.a < tt - 0.05 && x.a + x.d > tt + 0.3).sort((x, y) => (y.a + y.d) - (x.a + x.d))[0];
            if (snd) src = snd;
          }
          const c = { a: tt - 0.02 };
          catches.push({ kind, tap: c.a, hit: null, src, lvl: 0.5, cand: 0 });
          return;
        }
        let tgt = null;
        for (let tries = 0; tries < band.length && !tgt; tries++) {
          const u = band[(rot + tries) % band.length];
          tgt = written.find((w) => w.u === u && w.a > cutoff && w.d >= 0.28);
          if (tgt) rot = (rot + tries + 1) % band.length;
        }
        const tap = tgt.a + OFFS[si % OFFS.length];
        // the catch rule: the notes that began within the GOOD window of the tap; two together: the lane nearer the touch (the lane of the target)
        const cand = written.filter((w) => w.a >= tap - GOOD_EARLY && w.a <= tap + GOOD_LATE).sort((x, y) => Math.abs(x.u - tgt.u) - Math.abs(y.u - tgt.u));
        catches.push({ kind, tap, hit: cand[0], src: cand[0], lvl: 1, cand: cand.length, len });
      });
      // the echo's own gestures (hold, siren)
      for (const c of catches) {
        if (c.kind === 'hold') { echo.hold(c.tap, c.tap + c.len); }
        if (c.kind === 'siren') {
          const t = c.tap;
          echo.hold(t, t + c.len - 0.2);
          echo.siren([[t + 0.6, 0], [t + 1.8, 1], [t + 2.4, 1], [t + 3.6, -1], [t + c.len - 0.2, 0]]);
        }
      }
      // the catch: the caught note is played again into the echo (only its repeats are heard; the written note stays dry)
      const seenNotes = [], copies = [];
      { const n0 = ch.note.bind(ch);
        ch.note = (m, at, dur, v, pl = {}) => {
          seenNotes.push({ m, at: +at.toFixed(3), dur: +dur.toFixed(3), lead: !!pl.lead });
          const sd = n0(m, at, dur, v, pl);
          for (const c of catches) if (!c.done && c.src && Math.abs(at - c.src.a) < 0.02 && m === c.src.m && !pl.into) {
            c.done = true;
            const left = Math.max(0.12, c.src.a + c.src.d - c.tap);
            n0(m, c.tap, left, { ...v, gain: v.gain * c.lvl }, { ...pl, into: echo.input, lead: false });
            copies.push({ at: +rel(c.tap).toFixed(3), m, dur: +left.toFixed(3) });
          }
          return sd;
        }; }
      // ---- the player plays (the bass): the same scripted line as every clip ----
      let ni = 0, id2 = 0, held = null, done = false;
      const step = () => {
        const now = ac.currentTime;
        while (playerOn && ni < notes.length && g.timeAt(notes[ni].on) <= now + 1e-4 && g.timeAt(notes[ni].on) < tEnd) {
          const n = notes[ni++];
          id2++;
          const side = id2 % 2 ? 'left' : 'right';
          const y = g.rows.yOf(n.step);
          g.down(id2, { side, x: xOf(side, 0.5), y, w: W, h: H }, 0);
          if (held) g.up(held.id, 0);
          held = { id: id2, e: g.timeAt(n.on + n.dur) - 0.02 };
        }
        if (held && now >= held.e) { g.up(held.id, 0); held = null; }
        if (!done) done = g.step();
      };
      let k = 1;
      const tick = () => { step(); k++; if (k * dt < Math.min(tEnd + 1.5, job.secs + 10 - 2 * dt)) ac.suspend(k * dt).then(tick); ac.resume(); };
      ac.suspend(dt).then(tick);
      const buf = await ac.startRendering();
      const L = buf.getChannelData(0), R = buf.getChannelData(1);
      const i0 = Math.max(0, Math.round((t0 - 0.05) * SR)), n = Math.min(L.length - i0, Math.round((job.secs + 4.5) * SR));
      const pcm = new Float32Array(n * 2);
      for (let i = 0; i < n; i++) { pcm[2 * i] = L[i0 + i]; pcm[2 * i + 1] = R[i0 + i]; }
      window.__pcm = pcm;
      const seenIn = seenNotes.filter((x) => x.at >= t0 - 0.01 && x.at < tEnd);
      // expected note counts from the piece data, per voice (the player's own line is the played notes)
      const expect = {}; f.voices.forEach((_, u) => { expect[u] = written.filter((w) => w.u === u).length; });
      return { sr: SR, n, t0, bpm, spb, played: notes.filter((x) => g.timeAt(x.on) < tEnd).length, expect, voices: f.voices.length, player: pv,
        catches: catches.map((c) => ({ kind: c.kind, len: c.len, tap: +rel(c.tap).toFixed(3), noteAt: c.src ? +rel(c.src.a).toFixed(3) : null, voice: c.src ? c.src.u : null, m: c.src ? c.src.m : null, dur: c.src ? +c.src.d.toFixed(2) : null, cand: c.cand, caught: !!c.done })),
        copies, log: echo.log.map((x) => ({ at: +rel(x.at).toFixed(2), what: x.what })),
        notesSeen: seenIn.map((x) => ({ m: x.m, at: +rel(x.at).toFixed(3), dur: x.dur, lead: x.lead })) };
    }, job);
    const size = 1 << 20, bytes = r.n * 8, parts = [];
    for (let i = 0; i * size < bytes; i++) parts.push(Buffer.from(await p.evaluate(([i, s]) => { const a = new Uint8Array(window.__pcm.buffer, i * s, Math.min(s, window.__pcm.byteLength - i * s)); let x = ''; for (let j = 0; j < a.length; j += 0x8000) x += String.fromCharCode(...a.subarray(j, j + 0x8000)); return btoa(x); }, [i, size]), 'base64'));
    const raw = `${outDir}/${job.name}.raw`;
    fs.writeFileSync(raw, Buffer.concat(parts));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'f32le', '-ar', String(r.sr), '-ac', '2', '-i', raw, '-c:a', 'pcm_f32le', out]);
    fs.unlinkSync(raw);
    fs.writeFileSync(`${outDir}/${job.name}.json`, JSON.stringify({ job, ...r }));
    console.log(job.name, 'caught', r.catches.filter((c) => c.caught).length + '/' + r.catches.length);
    await ctx.close();
  }
  await b.close();
})();
