// Builds the "by the music" articulation A/B listening page (4 Dec 2026). usage: node build-artic-page.cjs <mp3 dir> <check.json> <out.html>
// A = the game as played now, B = the same stretch with by-the-music articulation (src/touch/music-articulation.ts). Lengths only, never loudness.
const fs = require('fs');
const [mp3, checkFile, out] = process.argv.slice(2);
const chk = JSON.parse(fs.readFileSync(checkFile, 'utf8'));
const P = [
  { id: 'bwv1079-8b', name: 'Musical Offering, BWV 1079 (8b)', sound: 'Super 16', meter: '2/4, 3 voices, bars 1 to 17', listen: 'Does the running subject now breathe in groups, and does the inverted entry (upside-down subject) keep its own shape or just copy the first?', faults: 'Inverted entry: the plan is copied from the straight subject, so the upside-down entry may be shaped wrongly. 2/4 is counted correctly.' },
  { id: 'bwv582', name: 'Passacaglia, BWV 582', sound: 'Chamber organ', meter: '3/4, 4 voices, bars 1 to 9', listen: 'Almost all bass at first. Does the ground bass now sound like walking steps instead of a held line?', faults: '3/4: the strong beat is taken as the bar\'s first or middle, so the second beat of a 3/4 bar is miscounted. The upper lines enter late, so this clip tests the bass more than the voices.' },
  { id: 'bwv988-25', name: 'Goldberg Variation 25, BWV 988', sound: 'Vocal synth', meter: '3/4, 3 voices, bars 1 to 5', listen: 'The sighing slow line: do the notes now lift off before leaps and stay joined on steps?', faults: '3/4 metre miscount as above. No fugal entries here, so the subject copying is not exercised.' },
  { id: 'wtc2p21', name: 'WTC II, no. 21 (prelude)', sound: 'Baroque band', meter: '12/16, 2 voices, bars 1 to 8', listen: 'Quick figures: does the pulse now fall in four, with the off-beat sixteenths lighter in length?', faults: '12/16 is not a quarter-beat metre, so the strong-beat rule is wrong here (it can mark the wrong notes). No entries.' },
  { id: 'wtc1p09', name: 'WTC I, no. 9 (prelude)', sound: 'Baroque band', meter: '12/8, 3 voices, bars 1 to 6', listen: 'Does the lilt now feel like two big beats of three, or does it jolt?', faults: '6/8 and 12/8 are miscounted by the strong-beat rule (it sees the first and middle of the bar, not the dotted-quarter beats). No entries.' },
];
const b64 = (f) => fs.readFileSync(`${mp3}/${f}.mp3`).toString('base64');
const cards = P.map((p) => {
  const r = chk[p.id], n = r.notes;
  const pitch = Math.min(...r.lines.map((l) => Math.min(l.A.clearPitchShare, l.B.clearPitchShare)));
  const mix = Math.min(...r.lines.map((l) => l.inMixClearShare));
  return `<section class="card"><h2>${p.name}</h2><p class="meta">${p.sound} · ${p.meter}</p>
<div class="ab"><div><h3>A · as the game plays now</h3><audio controls preload="none" src="data:audio/mpeg;base64,${b64(p.id + '-A')}"></audio></div>
<div><h3>B · by the music</h3><audio controls preload="none" src="data:audio/mpeg;base64,${b64(p.id + '-B')}"></audio></div></div>
<p class="listen"><b>Listen for:</b> ${p.listen}</p>
<p class="faults"><b>Known fault touching this clip:</b> ${p.faults}</p>
<p class="checks"><b>Machine check:</b> ${n.sameNotes} of ${n.A} notes identical in pitch and time; ${n.lengthsChanged} lengths changed (${n.shorter} shorter, ${n.longer} longer, mean cut ${n.meanCutMs} ms); other fields changed: ${n.otherFieldsChanged}. Notes sounded: ${n.soundedRightA} of ${n.ofA}. Notes stolen: ${n.stolenA}/${n.stolenB}. Each line alone: pitch clear in at least ${Math.round(pitch * 100)}% of notes, hiss below 0.6%. In the mix, each line's pitch clear in ${Math.round(mix * 100)}% or more of notes; line levels within ${r.spreadDb} dB. Mix level B minus A: ${r.mix.levelDiffDb} dB (shorter notes, no gain change).</p></section>`;
}).join('\n');
const html = `<title>By the Music Listening Test</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
:root{--bg:#f5f4f1;--fg:#1d1c1a;--mut:#5d5a54;--card:#fffefb;--line:#d9d5cc;--acc:#8a3b1e;--accbg:#f3e6df}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#171614;--fg:#ece9e2;--mut:#a7a299;--card:#201e1b;--line:#3a3732;--acc:#e0a07f;--accbg:#2d221c;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#171614;--fg:#ece9e2;--mut:#a7a299;--card:#201e1b;--line:#3a3732;--acc:#e0a07f;--accbg:#2d221c;color-scheme:dark}
body{background:var(--bg);color:var(--fg);font:16px/1.55 Georgia,'Times New Roman',serif;padding-block:24px 48px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
main{max-width:760px;margin:0 auto;display:grid;gap:18px}
h1{font-size:1.7rem;line-height:1.2;margin:0;text-wrap:balance}
h2{font-size:1.2rem;margin:0}h3{font:600 .8rem/1.3 system-ui,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:var(--mut);margin:0 0 6px}
p{margin:0}.meta,.checks,.faults{font:.88rem/1.5 system-ui,sans-serif;color:var(--mut)}
.note{background:var(--accbg);border-left:3px solid var(--acc);padding:12px 14px;display:grid;gap:8px;min-width:0}
.card{background:var(--card);border:1px solid var(--line);padding:16px;display:grid;gap:10px;min-width:0}
.ab{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}.ab>div{min-width:0}
audio{width:100%}.listen{font-size:1rem}
code{font-family:ui-monospace,Menlo,monospace;font-size:.85em}
</style>
<main>
<h1>By the music: a first listen</h1>
<div class="note">
<p><b>What this is.</b> Five whole pieces that have no articulation of their own today, each played twice on its own default instrument. A is the game as it plays now. B is the same stretch with articulation worked out from the music: repeated notes shortest (a quarter of their value), leaps shorter (15%), steps barely (5%), a note before a rest as written, and the subject's shaping copied to each entry. Only the lengths change. Pitch, timing, loudness and instrument are the same. Nothing here is in the game yet.</p>
<p><b>How the pieces were chosen.</b> Seed <code>20261204</code>, a Fisher-Yates shuffle of the 269 pieces that have no reading and no by-the-music articulation (at least two voices), taking the first five that render cleanly. The first draw included BWV 1064 (movement 2, eleven voices); it overflowed the sound engine's note cap and dropped about 500 notes, so it was skipped and the next piece in the same order took its place. No piece was hand-picked.</p>
<p><b>Each clip</b> runs from bar 1 to the last whole bar ending inside 25 s (22 to 25 s of music). Both clips of a piece are levelled to the same loudness so you hear length, not volume.</p>
<p><b>Machine checks, all five pieces.</b> Same notes in A and B (a few ornament notes shift by a few milliseconds, listed per piece); only lengths differ, no loudness, pan or instrument field changed; every written note of 0.12 s or more sounds at its pitch when each line is played alone (at least 94% clear, no hiss, nothing silent); each line is still clear in the full mix; line levels within 7 dB of each other. I cannot hear, so this does not say B sounds good.</p>
<p><b>Limits of the test.</b> B's gaps are written for an organ and are applied to every instrument: no bowing or tonguing is modelled, so strings and winds may sound clipped in a way their players would not play. B's quieter mix level comes from shorter notes only. Metre handling is weak in 3/4, 6/8, 12/8 and 12/16 (see each piece). Three of the five pieces have no fugal entries, so the subject copying is heard in only two.</p>
</div>
${cards}
</main>`;
fs.writeFileSync(out, html); console.log(out, (html.length / 1e6).toFixed(2) + ' MB');
