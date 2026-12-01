// D1177, A GESTURE SHOWCASE: a few held notes through the real engine offline (a phone context, the player's note alone, MECH.synth's
// Play.hands), each with a timeline of gestures, so every gradation of a gesture is heard on one long note (the owner, on round two:
// "Maybe the sample didn't showcase all gradations"). A `ramp` sends the shake (or the push) rising evenly from `from` to `to` over
// [t0, t1] s after the note's start, every 50 ms.
// usage: PORT=<port> node tools/touch/gesture/showcase.cjs <out dir> <jobs.json>
//   jobs: [{name, preset, voice, voices?, lab?, breathAir?, beat?, tail?, notes: [{midi, at, dur, chord?, cmds?: [[s, cmd]], ramp?: {kind, from, to, t0, t1}}]}]
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const { execFileSync } = require('child_process');
const [outDir, jobsFile] = process.argv.slice(2);
const jobs = JSON.parse(fs.readFileSync(jobsFile, 'utf8'));
fs.mkdirSync(outDir, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.error('pageerror', e.message));
  await p.goto(`http://localhost:${process.env.PORT || 5311}/bench.html`);
  await p.waitForTimeout(1500);
  for (const job of jobs) {
    const r = await p.evaluate(async (job) => {
      const SR = 24000;
      const chipM = await import('/src/touch/chip.ts');
      const snd = await import('/src/touch/sound.ts');
      const lab = await import('/src/touch/synth-lab.ts');
      const { HANDS_OF } = await import('/src/touch/synth-hands.ts');
      lab.setLab(job.lab || {});
      lab.BREATH_LAB.air = !!job.breathAir;
      snd.setPreset(job.preset);
      snd.setBacking(false);
      const end = Math.max(...job.notes.map((n) => n.at + n.dur)) + (job.tail ?? 1.5);
      const Real = window.AudioContext;
      let ac = null;
      window.AudioContext = function () { ac = new OfflineAudioContext(2, Math.ceil(SR * end), SR); return ac; };
      const ch = new chipM.Chip();
      window.AudioContext = Real;
      ch.lag = 0;
      const midis = job.notes.map((n) => n.midi);
      await ch.prepare(midis, midis);
      const kind = HANDS_OF[job.preset];
      const sched = [];
      for (const n of job.notes) {
        const hands = job.noHands ? undefined : { kind, beat: job.beat ?? 0.5, fugue: false, chord: n.chord ? [{ at: 0, m: n.chord }] : [] };
        const sd = ch.note(n.midi, n.at, n.dur, chipM.voicing(job.voice, job.voices ?? 3, true), { lead: true, touch: 0.5, ...(hands ? { hands } : {}) });
        for (const [dt, c] of n.cmds || []) sched.push([n.at + dt, () => sd.synth?.(c)]);
        const rp = n.ramp;
        if (rp) for (let x = rp.t0; x <= rp.t1 + 1e-6; x += 0.05) { const v = rp.from + ((rp.to - rp.from) * (x - rp.t0)) / Math.max(0.01, rp.t1 - rp.t0); sched.push([n.at + x, () => sd.synth?.(rp.kind === 'push' ? { kind: 'push', v } : { kind: 'shake', e: v })]); }
      }
      sched.sort((x, y) => x[0] - y[0]);
      const q = 128 / SR;
      const by = new Map();
      for (const [t, fn] of sched) { const tt = Math.ceil(t / q) * q; const k = tt.toFixed(6); if (!by.has(k)) by.set(k, { tt, list: [] }); by.get(k).list.push(fn); }
      for (const { tt, list } of by.values()) ac.suspend(tt).then(() => { for (const g of list) g(); ac.resume(); });
      const buf = await ac.startRendering();
      lab.setLab({});
      lab.BREATH_LAB.air = false;
      const L = buf.getChannelData(0), R = buf.getChannelData(1);
      const pcm = new Int16Array(L.length * 2);
      for (let i = 0; i < L.length; i++) { pcm[2 * i] = Math.max(-1, Math.min(1, L[i])) * 32767; pcm[2 * i + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; }
      let s = '';
      const u8 = new Uint8Array(pcm.buffer);
      for (let j = 0; j < u8.length; j += 0x8000) s += String.fromCharCode(...u8.subarray(j, j + 0x8000));
      return { b64: btoa(s), failed: ch.failed };
    }, job);
    const raw = `${outDir}/${job.name}.raw`;
    fs.writeFileSync(raw, Buffer.from(r.b64, 'base64'));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', '24000', '-ac', '2', '-i', raw, `${outDir}/${job.name}.wav`]);
    fs.unlinkSync(raw);
    console.log(job.name, r.failed ? `FAILED ${r.failed}` : 'ok');
  }
  await b.close();
})();
