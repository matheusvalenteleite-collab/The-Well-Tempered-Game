// D1170, BATCH 3 ROUND TWO'S LISTENING PAGE (workshop/listening/batch3b-gestures/): the wavs tools/touch/gesture/render-hands.cjs rendered from
// the jobs in tools/touch/gesture/batch3b-jobs.json, each matched in loudness to its section's TODAY through the phone model (two 600 Hz
// high-passes, ebur128: D508), as mp3s, with levels.json (each clip before and after the match: the gesture's own loudness change).
// Writes index.html (a whole page, for the repository) and fragment.html (the same body for a claude.ai artifact).
// usage: node tools/touch/gesture/batch3b-page.cjs <dir of wavs> <out dir>
const fs = require('fs');
const { execFileSync, spawnSync } = require('child_process');
const [inDir, outDir] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const lu = (file, af) => { const o = spawnSync('ffmpeg', ['-nostats', '-i', file, '-af', af, '-f', 'null', '-'], { encoding: 'utf8' }).stderr; const m = o.match(/I:\s+(-?[\d.]+) LUFS/g) || []; return parseFloat((m.pop() || 'I: -99').split(/\s+/)[1]); };
const phone = (f) => lu(f, 'highpass=f=600,highpass=f=600,ebur128');
const full = (f) => lu(f, 'ebur128');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const PUSH_HOW = 'On each long note the thumb leans out and slowly back, one note toward the strong side, the next toward the soft side.';
const SHAKE_HOW = 'The shake grows note by note: gentle, harder, hardest, then again.';
const SECTIONS = [
  { id: 'son', name: 'SWITCHED-ON', where: 'Fugue II/20 in A minor, the top voice, bars 6 to 8. The player\'s line alone.', ref: 'son-today', groups: [
    { name: 'Push: the tone knob', how: PUSH_HOW, clips: [
      ['son-old-push', 'Old grammar', 'Today\'s sideways playing (SYNTH & CHIP HANDS off): the wah and the swell.'],
      ['son-r1-push', 'Round 1 knob', 'The plain filter knob you heard last time, now turned slowly.'],
      ['son-ladder', 'A · Moog ladder', 'A Moog-style ladder filter: four stages that saturate, with resonance near the edge of whistling. Toward the soft side it sinks three and a half octaves and sings; toward the strong side it opens with a resonant peak.'],
      ['son-morph', 'B · Multimode', 'Toward the soft side a resonant low-pass going down; toward the strong side it morphs from low-pass through band-pass to high-pass (the Oberheim manner).'],
      ['son-phaser', 'C · Phaser', 'Six phase stages sweeping slowly, deeper and higher the further the push: the swirling colour of Jarre\'s records.'],
      ['son-ladder-big', 'Big · ladder overdriven', 'A big timbre change: the ladder pushed into self-oscillation and overdriven.'],
    ] },
    { name: 'Flick: the attack', how: 'Every second note is flicked; the others are plain. The spit you disliked is gone.', clips: [
      ['son-scoop', 'Scoop', 'A flick toward the strong side: the note glides in from the previous written note, a Moog portamento.'],
      ['son-bloom', 'Bloom', 'A flick toward the soft side: the filter starts closed and blooms open over a quarter of a second, a second oscillator a few cents sharp thickening the note as it opens.'],
    ] },
    { name: 'Shake: the motion', how: SHAKE_HOW, clips: [
      ['son-old-shake', 'Old grammar', 'Today\'s sideways playing (SYNTH & CHIP HANDS off): vibrato by distance.'],
      ['son-graded', 'Graded', 'Gentle: vibrato. Harder: sample-and-hold, the filter jumping to a new random place on every sixteenth note. Hardest: a rhythmic gate chopping the note on the sixteenths. Always the same pitch.'],
      ['son-ring', 'Big · ring modulation', 'A big timbre change: as Graded, but at the hardest shake ring modulation, a metallic, bell-like clang.'],
    ] },
  ] },
  { id: 'gb', name: 'GAME BOY', where: 'Fugue II/4 in C sharp minor, the top voice, bars 5 to 8. The player\'s line alone.', ref: 'gb-today', groups: [
    { name: 'Flick', how: 'Every second note is flicked; the others are plain.', clips: [
      ['gb-sweep', 'Sweep', 'The console\'s sweep: the note drops from an octave above into its pitch in 60 milliseconds.'],
      ['gb-echo', 'Echo', 'The delayed echo of Game Boy music: the note repeats on the eighth of the beat, each repeat quieter and darker. No new pitch.'],
    ] },
    { name: 'Push', how: PUSH_HOW, clips: [
      ['gb-old-push', 'Old grammar', 'Today\'s sideways playing (SYNTH & CHIP HANDS off): the pulse width in steps.'],
      ['gb-push', 'Duty and crush', 'Toward the strong side the pulse narrows (nasal, then thin); toward the soft side a bit-crusher, down to two bits.'],
    ] },
    { name: 'Shake, in a fugue: one pitch only', how: SHAKE_HOW, clips: [
      ['gb-same', 'Tremolo, then stutter', 'Gentle: tremolo. Hard: a stutter, the same note re-struck on every sixteenth.'],
    ] },
  ] },
  { id: 'gb599', name: 'GAME BOY on a chorale', where: 'Orgelbüchlein, "Nun komm, der Heiden Heiland" BWV 599, the hymn in the top voice, with the band. The arpeggio choice (a) against (b).', ref: 'gb599-today', groups: [
    { name: 'Shake', how: 'Harder shakes on each held hymn note.', clips: [
      ['gb599-chord', '(a) Arpeggio', 'Gentle: tremolo. Hard: a fast chip arpeggio through the notes the band is sounding at that moment, within an octave and a half of the hymn note. Only written, sounding pitches.'],
      ['gb599-same', '(b) Same pitch', 'Gentle: tremolo. Hard: the stutter on the one note.'],
    ] },
  ] },
  { id: 'tom', name: 'TOMITA', where: 'The unfinished fugue (Contrapunctus XIV), the bass, the first instrument you hear, bars 17 to 20. The player\'s line alone.', ref: 'tom-today', groups: [
    { name: 'Push: how present the echo is', how: 'One long note held toward the strong side, the next toward the soft side.', clips: [
      ['tom-old-push', 'Old grammar', 'Today\'s sideways playing (SYNTH & CHIP HANDS off).'],
      ['tom-echo', 'Echo', 'Toward the strong side the space echo up to six times as present; toward the soft side the note goes dry.'],
    ] },
    { name: 'Flick and shake', how: 'Flick: every second note. Shake: growing note by note.', clips: [
      ['tom-scoop', 'Flick: scoop', 'The note glides in from the previous written note.'],
      ['tom-shake', 'Shake: vibrato', 'A deeper vibrato, up to 45 cents.'],
    ] },
  ] },
  { id: 'tom11', name: 'TOMITA, the whistle', where: 'Fugue I/11 in F major, the top voice (the whistle), bars 12 to 15. The player\'s line alone.', ref: 'tom11-today', groups: [
    { name: 'Push: how present the echo is', how: 'One long note held toward the strong side, the next toward the soft side.', clips: [
      ['tom11-echo', 'Echo', 'As above, on the whistle.'],
    ] },
  ] },
];

const levels = {};
const enc = (name, gain) => {
  const src = `${inDir}/${name}.wav`;
  const dst = `${outDir}/${name}.mp3`;
  const before = { phone: phone(src), full: full(src) };
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-af', `volume=${gain.toFixed(2)}dB`, '-ac', '1', '-b:a', '128k', dst]);
  return before;
};
for (const s of SECTIONS) {
  const target = phone(`${inDir}/${s.ref}.wav`);
  levels[s.ref] = { before: enc(s.ref, 0), gainDb: 0 };
  for (const g of s.groups) for (const [name] of g.clips) {
    const b = { phone: phone(`${inDir}/${name}.wav`) };
    const gain = target - b.phone;
    levels[name] = { before: enc(name, gain), gainDb: +gain.toFixed(2) };
    console.log(name.padEnd(16), 'phone', b.phone.toFixed(2), 'gain', gain.toFixed(2));
  }
}
fs.writeFileSync(`${outDir}/levels.json`, JSON.stringify(levels, null, 1));
const files = Object.keys(levels).map((n) => `${n}.mp3`);
fs.writeFileSync(`${outDir}/files.json`, JSON.stringify(files));

const clip = (name, label, text) => `
      <div class="clip">
        <button class="play" type="button" data-src="${name}.mp3" aria-label="Play ${esc(label)}"><span class="ic" aria-hidden="true"></span>${esc(label)}</button>
        <p>${esc(text)}</p>
      </div>`;
const section = (s) => `
  <section class="sound" id="${s.id}">
    <header><h2>${esc(s.name)}</h2><p class="where">${esc(s.where)}</p></header>
    <div class="ref">${clip(s.ref, 'Today', 'How the game plays it now: the thumb lands and holds.')}</div>
    ${s.groups.map((g) => `
    <div class="group">
      <h3>${esc(g.name)}</h3>
      <p class="how">${esc(g.how)}</p>${g.clips.map((c) => clip(...c)).join('')}
    </div>`).join('')}
  </section>`;

const style = `
<style>
  /* A patch sheet: one column of sounds, each a panel of clips; the play buttons are the only accent. */
  :root {
    --bg: #f3f1ec; --panel: #fbfaf7; --fg: #1d1c22; --muted: #5d5a66; --line: #d9d5cc; --accent: #b0441f; --accent-fg: #fff;
    --sans: "IBM Plex Sans", system-ui, -apple-system, "Segoe UI", sans-serif; --mono: "IBM Plex Mono", ui-monospace, Menlo, monospace;
  }
  @media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg: #16151b; --panel: #1f1e26; --fg: #ece8df; --muted: #a29eac; --line: #34323e; --accent: #e57a4f; --accent-fg: #16151b; color-scheme: dark; } }
  :root[data-theme="dark"] { --bg: #16151b; --panel: #1f1e26; --fg: #ece8df; --muted: #a29eac; --line: #34323e; --accent: #e57a4f; --accent-fg: #16151b; color-scheme: dark; }
  body { background: var(--bg); color: var(--fg); font: 16px/1.55 var(--sans); }
  main { max-width: 760px; margin: 0 auto; padding-block: 28px 72px; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); display: grid; gap: 22px; }
  h1 { font-size: 1.6rem; line-height: 1.2; margin: 0; text-wrap: balance; }
  h2 { font: 600 0.95rem/1.2 var(--mono); letter-spacing: 0.08em; margin: 0; }
  h3 { font-size: 1rem; margin: 0; }
  p { margin: 0; max-width: 65ch; }
  .lede { display: grid; gap: 10px; }
  .muted, .where, .how { color: var(--muted); font-size: 0.92rem; }
  .sound { background: var(--panel); border: 1px solid var(--line); border-radius: 8px; padding: 16px; display: grid; gap: 16px; }
  .sound header { display: grid; gap: 4px; }
  .group { display: grid; gap: 8px; border-top: 1px solid var(--line); padding-top: 12px; }
  .clip { display: grid; grid-template-columns: 11.5rem 1fr; gap: 12px; align-items: start; }
  .clip p { min-width: 0; font-size: 0.95rem; }
  @media (max-width: 520px) { .clip { grid-template-columns: 1fr; gap: 4px; } }
  button.play { display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 12px; border-radius: 6px; border: 1.5px solid var(--accent); background: transparent; color: var(--fg); font: 500 0.9rem var(--sans); text-align: left; cursor: pointer; }
  button.play .ic { width: 0; height: 0; border-left: 9px solid var(--accent); border-top: 6px solid transparent; border-bottom: 6px solid transparent; flex: none; }
  button.play.on { background: var(--accent); color: var(--accent-fg); }
  button.play.on .ic { border: none; width: 9px; height: 11px; background: linear-gradient(90deg, var(--accent-fg) 0 3px, transparent 3px 6px, var(--accent-fg) 6px 9px); }
  button.play:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  ol { margin: 0; padding-left: 1.3rem; display: grid; gap: 6px; max-width: 65ch; }
</style>`;
const body = `
<main>
  <div class="lede">
    <h1>Batch 3, round two: bolder gestures</h1>
    <p>Last time the flick, push and shake were too shy. Here every gesture changes the sound's character: filters that sing, glides, echoes, rhythmic motion. Under each sound, today's sound first, then the candidates on the same passage. The old sideways playing is there too, for comparison.</p>
    <p class="muted">Every clip is matched in loudness to its TODAY through the phone model, so what you hear is colour and motion, not volume. The phone mix throughout (the iPhone speaker's mix): on headphones the bass sits lighter than it will on the phone. None of this is in the game for players; it sits behind the developer view's SYNTH &amp; CHIP HANDS switch.</p>
  </div>
${SECTIONS.map(section).join('')}
  <section class="lede">
    <h2>WHAT TO TELL ME</h2>
    <ol>
      <li>SWITCHED-ON's push: A, B, C or the big one (or a mix, e.g. the ladder on one side and the phaser on the other).</li>
      <li>SWITCHED-ON's flick: the scoop, the bloom, both (one per direction), or neither.</li>
      <li>The shakes: graded, the ring, or the old vibrato.</li>
      <li>GAME BOY: sweep or echo; the push; and on the chorale, arpeggio (a) or same pitch (b).</li>
      <li>TOMITA: does the echo push do what you meant?</li>
      <li>Anything to drop, strengthen or soften.</li>
    </ol>
  </section>
</main>
<script>
(() => {
  let cur = null, curB = null;
  const stop = () => { if (cur) { cur.pause(); cur.currentTime = 0; } if (curB) curB.classList.remove('on'); cur = curB = null; };
  document.querySelectorAll('button.play').forEach((b) => {
    b.addEventListener('click', () => {
      if (curB === b) return stop();
      stop();
      const a = new Audio(b.dataset.src);
      a.addEventListener('ended', () => { if (curB === b) stop(); });
      a.play().catch(() => {});
      cur = a; curB = b; b.classList.add('on');
    });
  });
})();
</script>`;
const head = `<title>Batch 3 Round Two</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600&family=IBM+Plex+Sans:wght@400;500;600&display=swap">`;
fs.writeFileSync(`${outDir}/fragment.html`, `${head}${style}${body}\n`);
fs.writeFileSync(`${outDir}/index.html`, `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="robots" content="noindex">${head}${style}</head><body>${body}</body></html>\n`);
console.log('wrote', outDir);
