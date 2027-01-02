// D1178, BATCH 3 ROUND THREE'S LISTENING PAGE (workshop/listening/batch3c-gestures/): the wavs tools/touch/gesture/render-hands.cjs rendered from
// the jobs in tools/touch/gesture/batch3c-jobs.json and showcase.cjs's batch3c-showcase.json, each matched in loudness to its section's TODAY through the phone model (two 600 Hz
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

const SHOW = 'One long held note; the shake grows steadily from nothing to the hardest over five seconds, so every stage is heard.';
const SECTIONS = [
  { id: 'son', name: 'SWITCHED-ON', where: 'Your picks are in: the Moog ladder for the push, the scoop for the flick. Here, the shake again, bolder.', ref: 'son-today', groups: [
    { name: 'Shake, graded, bolder', how: SHOW, clips: [
      ['sc-son-graded2', 'New · one note', 'Vibrato (to 50 cents), then the filter jumping to a new place on every sixteenth with its resonance raised (both filters now, the patch\'s own and the ladder: last time only the ladder moved, which is why it was shy), then a full gate chopping it on the sixteenths. Each stage starts sooner.'],
      ['sc-son-graded1', 'Round 2 · one note', 'Last time\'s graded shake on the same note, for comparison.'],
      ['son-graded2', 'New · in the fugue', 'Fugue II/20, top voice, bars 6 to 8, the player\'s line alone; the shake gentle, harder, hardest, note by note.'],
    ] },
  ] },
  { id: 'gb', name: 'GAME BOY', where: 'Your picks are in: the echo for the flick, duty and crush for the push. The shake rebuilt as you asked: no tremolo, a stutter from the start that becomes an arpeggiator, in every piece.', ref: 'gb-today', groups: [
    { name: 'Shake: stutter into arpeggiator', how: SHOW, clips: [
      ['sc-gb-arp', 'One note, a chord around it', 'A held C with the band sounding C, E, G and E: the note re-struck on the eighths, then the sixteenths, then an arpeggiator climbing through the band\'s notes on the sixteenths, then the chip\'s fast chord blur.'],
      ['sc-gb-arp-alone', 'One note, nothing near', 'The same with no band notes near: the stutter on the eighths, then the sixteenths, and it stays there (no pitch to borrow).'],
      ['gb-arp', 'In the fugue', 'Fugue II/4, top voice, bars 5 to 8, the player\'s line alone (the arpeggio takes the notes the band would be sounding).'],
      ['gb599-today', 'Chorale · today', 'BWV 599 with the band, no gesture.', 'gb599-today'],
      ['gb599-arp', 'Chorale · shake', 'BWV 599 with the band, the shake growing note by note.', 'gb599-today'],
    ] },
  ] },
  { id: 'tom', name: 'TOMITA', where: 'All three rebuilt from scratch.', ref: 'tom11-today', groups: [
    { name: 'Push toward the strong side: the tape echo thrown', how: 'The note thrown into a tape echo that bounces left and right on the dotted eighth and the quarter, with the tape\'s wow, each repeat darker and thinner, ringing on well past the note.', clips: [
      ['sc-tom-throw', 'Two notes thrown', 'Two whistle notes, each pushed: listen to the echoes after them.'],
      ['tom11-throw', 'Whistle, Fugue I/11', 'Top voice, bars 12 to 15: one long note pushed toward the strong side (thrown), the next toward the soft side (distance).'],
      ['tom-today', 'Bass · today', 'The unfinished fugue\'s bass, bars 17 to 20, no gesture.', 'tom-today'],
      ['tom-throw', 'Bass · thrown', 'The same bass, one long note thrown, the next into the distance.', 'tom-today'],
    ] },
    { name: 'Push toward the soft side: into the distance', how: 'One long note, pushed slowly toward the soft side.', clips: [
      ['sc-tom-distance', 'One note receding', 'Its highs close down to 900 Hz while the space\'s reverb and echo grow up to eight times: the note moves far away.'],
    ] },
    { name: 'Flick: the swoop', how: 'Five notes, each flicked; then the same five plain.', clips: [
      ['sc-tom-swoop', 'Swoop', 'Each note swoops up from an octave below (or from the note before), overshoots and settles, a resonant band sweeping up through it, and a burst of the space echo.'],
      ['sc-tom-noflick', 'Plain', 'The same notes without a flick.'],
      ['tom11-swoop', 'In the fugue', 'Fugue I/11, the whistle, every second note flicked.'],
    ] },
    { name: 'Shake: theremin, rotating speaker, whirl', how: SHOW, clips: [
      ['sc-tom-rotary', 'One note', 'A theremin\'s wide vibrato, then a rotating speaker (pitch, level and tone turning together), then the rotor speeding up with the tape echo whirling the note away.'],
      ['tom11-rotary', 'In the fugue', 'Fugue I/11, the whistle; the shake gentle, harder, hardest, note by note.'],
    ] },
  ] },
  { id: 'breath', name: 'THE LOW HISS', where: 'What I found: the synthesized "breath" noise of about 30 sounds is centred at twice the note\'s pitch, so on a low note it becomes a low rush rather than air; TOMITA\'s long reverb and echo then smear it between the notes. A candidate fix moves the breath above the note, as air. Nothing else changes.', ref: 'tom11f-today', groups: [
    { name: 'Breath: today against air', how: 'Fugue I/11, the player\'s line alone, no gestures.', clips: [
      ['tom11f-air', 'Flute · air', 'TOMITA\'s flute (the middle voice) with the breath as air. Compare with TODAY above.'],
      ['tom11-today', 'Whistle · today', 'The whistle as it is now.', 'tom11-today'],
      ['tom11-air', 'Whistle · air', 'The whistle with the breath as air.', 'tom11-today'],
    ] },
  ] },
  { id: 'click', name: 'THE LOW CLICK', where: 'What I found: it is a bug. When the thumb moves to the next note, the engine stops the old one with a browser call meant to freeze its level and fade it out; with most synthesized sounds the browser freezes the wrong level and the old note is cut off in a few milliseconds. The cut is the click, with a low thump, heard at the next note\'s attack. It affects most synthesized sounds (about 48 of 75 voices checked), loudest on sounds with a slow fade such as TOMITA\'s flute. The fix works the level out itself and fades from there. Loudness unchanged.', ref: 'click-flute-today', groups: [
    { name: 'TOMITA\'s flute: today against the fix', how: 'Fugue I/11, the middle voice alone. Listen at each change of note.', clips: [
      ['click-flute-smooth', 'Flute · fixed', 'The old note fades as it should: the low thump at the change about 23 dB quieter (measured).'],
    ] },
    { name: 'SWITCHED-ON: today against the fix', how: 'Fugue II/20, top voice, bars 6 to 8.', clips: [
      ['click-son-today', 'Today', 'As now.', 'click-son-today'],
      ['click-son-smooth', 'Fixed', 'The same with the fix (the thump about 8 dB quieter: a shorter fade by design).', 'click-son-today'],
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
  for (const g of s.groups) for (const [name, , , ref] of g.clips) {
    const b = { phone: phone(`${inDir}/${name}.wav`) };
    // a clip with its own reference (a passage with the band, another voice) matched to it instead
    const gain = (ref ? phone(`${inDir}/${ref}.wav`) : target) - b.phone;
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
    <h1>Batch 3, round three</h1>
    <p>Your picks are built in, and what you found shy is redone, louder in character, not in volume. Each gesture now has a showcase: one long note where the gesture grows from nothing to its hardest, so you hear every stage. Then the same gesture in a passage. Last, the low hiss and the low click you heard: what each is and a fix to compare.</p>
    <p class="muted">Every clip is matched in loudness to its TODAY through the phone model, so what you hear is colour and motion, not volume. The phone mix throughout (the iPhone speaker's mix): on headphones the bass sits lighter than it will on the phone. None of this is in the game for players; it sits behind the developer view's SYNTH &amp; CHIP HANDS switch.</p>
  </div>
${SECTIONS.map(section).join('')}
  <section class="lede">
    <h2>WHAT TO TELL ME</h2>
    <ol>
      <li>SWITCHED-ON's new graded shake: right now, or still shy?</li>
      <li>GAME BOY's stutter-to-arpeggiator: the steps and their speed.</li>
      <li>TOMITA: the throw, the distance, the swoop, the rotary: keep, change or drop each.</li>
      <li>The breath as air: better, worse, or no difference? If better, it can go to every synthesized sound with breath (the instrument project would check each).</li>
      <li>The click fix: if it sounds right, it should go to every synthesized sound (it is a bug fix).</li>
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
const head = `<title>Batch 3 Round Three</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600&family=IBM+Plex+Sans:wght@400;500;600&display=swap">`;
fs.writeFileSync(`${outDir}/fragment.html`, `${head}${style}${body}\n`);
fs.writeFileSync(`${outDir}/index.html`, `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="robots" content="noindex">${head}${style}</head><body>${body}</body></html>\n`);
console.log('wrote', outDir);
