import json
css=open('base.css').read()
head='''<title>Game Guide</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:wght@500;600&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
/* VOICE plain, for one reader who has lost the map of his own game
   IDEA a programme booklet: first the house plan, then six short notes
   PICTURE numbered stations of the tour, buttons drawn as small keys
   COLOUR the review pages' paper and ink; brick rule marks a correction
   TYPE EB Garamond for titles, Inter for text
   LAYOUT one column: tour, then the answers, each ending in a tap */
'''
extra='''
.tour{counter-reset:st;margin:0;padding:0;list-style:none}
.tour li{counter-increment:st;display:grid;grid-template-columns:2em 1fr;gap:10px;padding:10px 0;border-bottom:1px solid var(--rule)}
.tour li::before{content:counter(st);font:600 20px/1.2 "EB Garamond",Georgia,serif;color:var(--mute)}
.k{font:500 12px/1 Inter,sans-serif;letter-spacing:.04em;border:1px solid var(--rule);border-radius:4px;padding:2px 5px;white-space:nowrap}
.box{border:1px solid var(--rule);border-radius:10px;padding:12px 14px;margin:14px 0;font-size:15px}
.ans h3{font:600 20px/1.25 "EB Garamond",Georgia,serif;margin:0 0 6px}
.ans p{margin:6px 0}
.lbl{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--mute);margin-right:6px}
.fix{border-left:3px solid var(--no);padding-left:10px}
'''
body='''
</style>
<div class="wrap">
<h1>Your game, explained</h1>
<p class="lede">First a walk through the game as it stands, screen by screen. Then plain answers to the lines you asked about: band, room, trill (and your "spin"), f3 and f5, and from page 1 save, tn, r4 and your question on passing notes. Where my earlier line was wrong, I say so. Each answer ends with one question to tap.</p>
<div class="status" id="status">Connecting…</div>
<h2>A walk through the game</h2>
<p class="why">As on the live site (version 3.88), seen from a player's phone.</p>
<ol class="tour">
<li><div><b>The piece list</b> (first screen). <span class='k'>BEGIN</span> starts Glenn's lessons; then the collection tabs (WTC Book I, WTC Book II, The Art of Fugue, Inventions and Sinfonias, Goldberg Variations), the language, <span class='k'>SETTINGS</span>, <span class='k'>HOW TO PLAY</span> and <span class='k'>NEW</span> (what changed).</div></li>
<li><div><b>The piece card</b> (after you tap a piece). Its picture, the <span class='k'>PRELUDE</span>/<span class='k'>FUGUE</span> switch, how many voices, your best score, <span class='k'>YOUR VOICE</span> (the line you play), the tempo, <span class='k'>SOUND</span> (the instrument picker), <span class='k'>HEAR THE SUBJECT</span>, <span class='k'>DRUMS</span>, <span class='k'>PLAY</span>, and your saved performances.</div></li>
<li><div><b>The sound picker</b>. About 26 sounds: chips and synths (CLASSIC CHIP, GAME BOY, SWITCHED-ON, TOMITA…), keyboards (HARPSICHORD, PIANO, PIPE ORGAN), voices, and bands (STRING CONSORT, BAROQUE BAND, ZELENKA TRIO, BACH BRASS, JAZZ QUARTET, SALSA, CHORINHO, BOSSA NOVA, FLUTE &amp; HARP, ORCHESTRA &amp; ORGAN, the Beatles and Berlin styles). For players it opens on a fugue only after an A or B on it.</div></li>
<li><div><b>Playing</b>. Your line runs between two thumb bars at the sides; you pass it from thumb to thumb. The band plays the other voices. Sway shapes loudness and colour; a shake makes ornaments.</div></li>
<li><div><b>The result</b>. Score and grade, stars to rate the run, <span class='k'>SAVE THIS PERFORMANCE</span>, <span class='k'>COPY REPORT</span>, then <span class='k'>AGAIN</span> or <span class='k'>NEXT</span>. (Saving will be hidden, as you decided.)</div></li>
<li><div><b>Settings</b>. Language, volume, stage, canons and fugues, world sounds, pistons, a headphone timing check, install as an app.</div></li>
</ol>
<div class="box"><b>Only on your phone</b> (the unlocked developer view): <span class='k'>TOOLS</span> (the practice loops, below), the MORE BACH and CHORALES tabs, the "unlocked" section in Settings, and some test sounds. Players never see these, so on your phone you are seeing two games at once.</div>
<h2>The answers</h2>
<div id="list">ITEMS</div>
<h2>From page 1: save, tn, r4, and your passing-note question</h2>
<div id="list2">ITEMS2</div>
<p class="note">Facts read from the code on 6 December (dev branch, with the files and lines in docs/reviews/explain-page/ on the review branch).</p>
</div>
'''
ans=[
("band","Band: what the band does in the loudness lesson",
 "In the lesson <i>Loud and soft</i>, the band plays a little louder when you play loud and a little softer when you play soft: about 12% either way. Nowhere else does it do this.",
 "The catch: it only listens to your <b>right</b> notes. On a wrong note it ignores how hard you played. So whether the band follows you depends on being right, which ties loudness to the score, against your rule.",
 None,"Should the band follow how hard you play on every note, wrong ones too?",["Yes, every note","No, leave it"]),
("room","Room: “the band making room” and “free breath”",
 "<b>Free breath</b>: on a wind instrument, holding a note and swaying your thumb makes a real swell, soft to loud and back, like a player's breath. <b>The band making room</b>: while you swell, the band lines near you get a little louder and your note's harsh edge is softened, so you never drown them.",
 "<b>Which sounds have them:</b> the wind players of <b>ZELENKA TRIO</b> (oboes, bassoon), <b>FLUTE &amp; HARP</b> (flute, bassoon), <b>CHORINHO</b> (flute) and <b>BOSSA NOVA</b> (flute, sax). The band making room wakes only when you swell, so it works with those same four. On your phone only, <b>STRING CONSORT</b> has it too, through the free bow. No other sound has either.",
 "I wrote that both were already live for every player. Not so: they are switched on in the next version, not in the live 3.88. No player has them yet.",
 "Keep both away from players until you have heard them on the listening page (f7 puts them there)?",["Off until I hear them","Let them go out"]),
("trill","Trill: what happens today",
 "On a note with a printed trill, rock your thumb up and down: the trill runs as long as you keep shaking. Stop for a quarter of a second and it settles on the main note. Two quick rocks give a mordent; a late one gives a turn.",
 "<b>Your wish, checked:</b> once a trill has settled, shaking again does nothing until the next note. So today you cannot get back into a trill midway, and one pause ends it, which is why a long trill is tiring.",
 "I wrote that a trill on a very short note still gets all its notes. Wrong: on a note too short for a trill the game plays a turn instead, or nothing. That line is dropped; ornaments go to the ornament study.",
 "In the ornament study, let a trill start again in the same note when you shake again?",["Yes, try it","No"]),
("spin","Spin: what do you mean by it?",
 "You wrote that you rarely get a “spin”. Nothing in the game has that name, so I won't guess. My best guess is the turn: four quick notes curling round the main note (above, main, below, main).",
 None,None,"Is your spin the turn?",["Yes, the turn","Something else (comment)"]),
("f3","f3: do you still play several voices, or switch?",
 "<b>No.</b> You play one voice for the whole run. You choose it on the piece card (<span class='k'>YOUR VOICE</span>) before you start, and it never changes during the piece. Both thumbs share that one line. No mode gives you two voices at once.",
 "If you don't choose, the game picks: your last choice; otherwise, in WTC fugues, the easiest voice; in a fugue you haven't finished, the second voice to come in. Dull lines are never offered.",
 "My f3 line ended with “then two voices at once”. Out of date: dropped.",
 "Keep only a gentle path through a piece's voices (easier first, then harder), one voice at a time?",["Yes","No, leave it as it is"]),
("f5","f5: where the practice loops are",
 "In <span class='k'>TOOLS</span>, the button next to <span class='k'>SETTINGS</span> on the piece list, <b>on your phone only</b>. There you pick a piece, set the bars (from, to), turn <span class='k'>LOOP</span> on to repeat them, slow the tempo (50 to 100%), turn on <span class='k'>WAIT FOR ME</span>, and solo or mute the other voices. Practice runs are not scored.",
 "My f5 line, still open, would add loops by the piece's own sections, each getting a little faster on its own as you play it right. Players cannot reach TOOLS at all today.",
 None,"Give TOOLS to every player, with the section loops of f5?",["Yes","Not yet"]),
]
def item(a):
    id,h,p1,p2,fix,q,lb=a
    s=f'<div class="item ans" id="it-{id}"><div class="txt"><h3>{h}</h3><p>{p1}</p>'
    if p2: s+=f'<p>{p2}</p>'
    if fix: s+=f'<p class="fix"><span class="lbl">Correction</span>{fix}</p>'
    s+=f'<p><b>{q}</b></p><div class="acts"><button class="y" data-id="{id}" data-v="accept">{lb[0]}</button><button class="n" data-id="{id}" data-v="reject">{lb[1]}</button><button class="c" data-id="{id}" data-v="comment">Comment</button></div><div class="cbox" id="cb-{id}"><textarea id="ta-{id}" aria-label="Comment" placeholder="Your comment"></textarea><div class="saved" id="sv-{id}"></div></div></div></div>'
    return s

ans2=[
("save","Save: what exists today, and which you mean",
 "Two different things exist today. <b>(a) Recordings:</b> <span class='k'>SAVE THIS PERFORMANCE</span> on the result screen keeps your run, and the piece card lists your saved performances. <b>(b) Silent memory:</b> without asking, the game remembers on your phone your last voice and some per-piece choices such as tempo.",
 "My page-1 line was about (b): remember your choices only when you press a button (\u201cnever automatic\u201d = never remembered without your say). A preset you name and save (sound, tempo, voice) would be a new feature, which nobody has built. Your page-2 answer said to retire \u201cthe whole save mechanics\u201d and hide it. A builder has the hiding ready but holds it until you say which you meant.",
 None,"Hide the recordings (a) from the game for now?",["Yes, hide (a)","No: I meant the preset idea; keep (a)"]),
("tn","tn: what the \u201cinvented names\u201d test is",
 "A test is a check the computer runs by itself before every release; if it fails, the release stops. <b>tn</b> would check your rule that the 48 WTC pieces show only invented names: no BWV number, no key, no \u201cprelude\u201d or \u201cfugue\u201d in a name, and no two names alike. It changes nothing you see; it only stops a future change from breaking the rule by accident.",
 None,None,"Add this test?",["Yes","No"]),
("r4","r4: does the game lift your line when you play a subject?",
 "<b>Yes, slightly.</b> When your line states the subject, the game raises it a little (2 dB), right notes and wrong alike. Each band voice that states the subject gets a smaller lift (1 dB), even when you are not playing the subject.",
 "My r4 line proposed that the game should stop lifting your line on its own and treat yours like the others. You asked for the lift listening page (3 to 5 fugues: no lift, lift as now, your voice only, subtler kinds). r4 is settled there, by ear.",
 None,"Decide r4 on the lift listening page?",["Yes","No (comment)"]),
("r1b","Your question: why are passing notes counted as notes, not ornaments?",
 "Only because my line drew the border at printed signs: a trill or mordent sign tells the player which extra notes to play, so they come from the text, while a passing note filling a third has no sign. But the period itself did not draw the border there. French ornament tables list the <i>coul\u00e9</i> that fills a third, and Quantz (<i>Versuch</i>, 1752, ch. XIII) treats a player's own unwritten additions over plain intervals as part of the art of ornamenting.",
 "So the cheap fix is no clause at all. r1 already says \u201cyour own live ornaments are performance of the text\u201d; a passing note you add live in period style is one of them. The rule stays one sentence: the game never adds a note; you may ornament.",
 None,"Drop the r1b clause and let r1 cover your passing notes?",["Yes","No"]),
]
body=body.replace('ITEMS2',''.join(item(a) for a in ans2))
body=body.replace('ITEMS',''.join(item(a) for a in ans))
src=open('../foundations-page/foundations.html').read()
js=src[src.index('function paint(){'):src.rindex('</script>')]
i=js.index(' $("tally")'); j=js.index(' for(const [id] of ALL)')
js=js[:i]+js[j:]
js=js.replace('const go=e.target.closest("[data-go]");if(go){$("it-"+go.dataset.go).scrollIntoView({behavior:"smooth",block:"center"});return}\n','')
pre='<script>\n{\nconst ALL='+json.dumps([[a[0]] for a in ans+ans2])+';\nconst S={};let db=null;\nconst $=id=>document.getElementById(id);\nconst esc=s=>String(s).replace(/[&<>"\']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",\'"\':"&quot;","\'":"&#39;"}[c]));\n'
open('explain.html','w').write(head+css+extra+body+pre+js+'</script>\n')
