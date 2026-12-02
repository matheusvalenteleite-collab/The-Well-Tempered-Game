// D1362: POP CHOIR's score for any piece (its words where the edition has them), from the game itself (a vite dev server on port 5300), ready for ds_any.py.
// usage: node tools/playback/popchoir/score.cjs <piece id> <out dir> [step ...]   (steps: slow default fast; default all three)
// Writes <out dir>/<id>-<step>.json: the notes (ds_any's format: tpq, bars, voices[].notes, secAt) on the game's own clock at that
// step (timeAt, the final ritard included), each printed ornament realised as the game realises it (ornament-play.ts realiseNote: the
// later notes flagged 'm', sung on one vowel), a chord within a line reduced to its top note; and <id>-<step>-div<v>.json for each line
// with chords: the same file with that line's other chord notes alone (a divisi, sung by the same singer). Also <id>-info.json.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const [id, out, ...stepsArg] = process.argv.slice(2);
const steps = stepsArg.length ? stepsArg : ['slow', 'default', 'fast'];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  p.on('pageerror', (e) => console.error('ERR', e.message));
  await p.goto('http://localhost:5300/bench.html');
  await p.waitForTimeout(2500);
  const r = await p.evaluate(async ([id, steps]) => {
    const fm = await import('/src/touch/fugue.ts');
    await fm.loadExtras();
    await fm.loadPiece(id);
    const f = fm.fugueById(id);
    const chipM = await import('/src/touch/chip.ts');
    const { setPreset, setBacking } = await import('/src/touch/sound.ts');
    setPreset('chip');
    setBacking(true);
    const { ProtoGame } = await import('/src/bench/proto-game.ts');
    const { protoById, easyOf } = await import('/src/bench/protos.ts');
    const T = await import('/src/bench/tempo-steps.ts');
    const OM = await import('/src/touch/ornament-play.ts');
    const { tempoMapSpecOf } = await import('/src/bench/tempo-map-flag.ts');
    const st = T.stepTempi(id);
    const spec = tempoMapSpecOf(id);
    const orns = OM.ornamentsOf(f);
    const { lyricsOf } = await import('/src/touch/lyrics.ts');
    const { sungSyllable } = await import('/src/touch/vox.ts');
    const lyr = f.voices.map((_, v) => { const ly = lyricsOf(f, v); return ly ? ly.map((x, i) => ({ ...x, sung: sungSyllable(x.text, ly[i + 1]?.text) })) : null; });
    const res = { id, steps: st, voiceNames: f.voiceNames, files: {} };
    for (const k of steps) {
      const bpm = st[k];
      const Real = window.AudioContext;
      window.AudioContext = function () { return new OfflineAudioContext(2, 44100, 44100); };
      const ch = new chipM.Chip();
      window.AudioContext = Real;
      const proto = protoById('ladder');
      const g = new ProtoGame(f, [0], 0, proto, { bpm, legato: false, easy: easyOf(proto.id), fail: false, until: f.length, ornHint: false, scale: false, demo: true, ...(spec ? { tempoMap: { spec, defaultBpm: bpm } } : {}) }, ch);
      g.wall = () => 0;
      const secAt = [];
      for (let t = 0; t <= f.length; t += f.tpq / 4) secAt.push(g.timeAt(t) - g.timeAt(0));
      const voices = [], divs = {};
      f.voices.forEach((vs, v) => {
        const main = [], div = [];
        for (let j = 0; j < vs.length; j++) {
          const n = vs[j];
          const same = vs.filter((x) => x[0] === n[0]);
          if (same.length > 1 && same.reduce((a, x) => (x[2] > a[2] ? x : a))[2] !== n[2]) { div.push([...n]); continue; }
          if (same.length > 1 && main.length && main[main.length - 1][0] === n[0]) continue;
          const o = orns.get(`${v}:${n[0]}`);
          if (o && same.length === 1) {
            const parts = OM.realiseNote(f, o, n[0], n[1], n[2], j > 0 ? vs[j - 1][2] : undefined, g.bpmAt(n[0]));
            parts.forEach(([on, du, m], q) => main.push(q ? [on, du, m, n[3], 'm'] : [on, du, m, n[3]]));
          } else main.push([...n]);
        }
        // the words where the edition has them (vox.ts's reading, as dump.cjs), else null (made-up syllables)
        voices.push({ notes: main, lyrics: lyr[v] });
        if (div.length) divs[v] = div;
      });
      const base = { tpq: f.tpq, bpm, meter: f.meter, voiceNames: f.voiceNames, bars: f.bars, length: f.length, secAt, voices };
      res.files[k] = { base, divs };
    }
    return res;
  }, [id, steps]);
  fs.mkdirSync(out, { recursive: true });
  const info = { id, steps: r.steps, voiceNames: r.voiceNames, bars: 0, divs: {} };
  for (const [k, { base, divs }] of Object.entries(r.files)) {
    fs.writeFileSync(`${out}/${id}-${k}.json`, JSON.stringify(base));
    info.bars = base.bars.length;
    info.secs = info.secs || {};
    info.secs[k] = base.secAt[base.secAt.length - 1];
    for (const [v, notes] of Object.entries(divs)) {
      const d = { ...base, voices: base.voices.map((x, i) => (i === +v ? { notes, lyrics: x.lyrics } : x)) };
      fs.writeFileSync(`${out}/${id}-${k}-div${v}.json`, JSON.stringify(d));
      info.divs[v] = notes.length;
    }
  }
  fs.writeFileSync(`${out}/${id}-info.json`, JSON.stringify(info, null, 1));
  console.log(JSON.stringify(info));
  await b.close();
})();
