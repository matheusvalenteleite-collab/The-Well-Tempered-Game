# Backlog: fixes and ideas for later

Things the owner wants kept in view but not implemented now. Newest first. Move an item to
DECISIONS.md (or delete it) when it is done or dropped.

## To do: an AI SOUNDS category in sound selection (owner, 3 December 2026)

The owner: "pop choir and all the other new instruments we're creating with these new technologies are to be distinguished as an independent category of instruments in sound selection." So POP CHOIR (AI singers rendered in advance, D1360-D1365), DDSP STRINGS and DDSP STRINGS + YOU (MIDI-DDSP, D1376), and every later sound made with these new technologies (AI-rendered in advance) get their own group in every sound picker (src/bench/SoundSelect.tsx's groups: today POP CHOIR sits under VOICES; the play page's SOUND grid, the pop-up, ⚙ SOUND), named for the owner to approve (e.g. "AI"), with the paths in the blurbs and BACKLOG updated. Needs a decision number from the session that builds it.

## DONE: WTC 3.78 live, POP CHOIR on 38 pieces (D1365, 3 Dec 2026; PR #559). The steps below stay as the recipe for the next batch

The owner approved offering every machine-checked POP CHOIR piece ("yes, offer all"). On the dev branch, `tools/playback/popchoir/offered.txt` already lists them and `src/bench/game/pop-choir-pieces.ts` is regenerated (`python3 -I tools/playback/popchoir/build.py --register`); version WTC 3.78. To finish:
1. `git fetch`; check out `claude/wtc-touchscreen-game-pzwxs4`; `npx tsc --noEmit -p .`; `node --test test/d1360-pop-choir.test.ts` (checks every offered piece's files).
2. Open a PR dev → `claude/fux-gradus-two-voice-dataset-ouu87h` and merge it by the API (CLAUDE.md, D1196); confirm the Pages run passes and the live site shows WTC 3.78.
3. Tell the owner: POP CHOIR is live on the pieces in offered.txt (each piece › SOUND › VOICES › POP CHOIR).
Later (not needed for the deploy): sing the rest with `tools/playback/popchoir/run.py <id>` (BACKLOG's POP CHOIR handoff below; BANKS = the UFR pack), Fugues I/8, I/14 again (long: sung in sections), II/16-II/24, then Inventions, Sinfonias, Art of Fugue, the Mass; each that passes check.py: add to offered.txt, `--register`, deploy.

## BEATLES: waiting on two things (D1349, 2 Dec 2026)

Settled: three guitars (George, John, the refined twelve-string tenor), Paul's held bass, Ringo's drums; five voices keep the rock voice. Waiting: (1) a real 12-string recording: Kartenberg's ccMixter zip https://ccmixter.org/content/JeffSpeed68/JeffSpeed68_-_12_String_guitar_samples_2.zip (CC BY-NC 3.0; 403 from the container; the owner can download it and send it); (2) the fifth voice, from the other account's solo voices. Parked: Paul's Hofner bass rebuilt (hofnerBass/, `paulBass`: more thump, 6-11 dB to 10-14 dB peak-to-sustain; the owner chose not to take it, D1348).

## NEXT SESSION: POP CHOIR for every singable piece, in format E (handoff, 2 Dec 2026; D1340-D1346, D1360-D1363; this session's block D1360-D1369, next free D1364)

Read D1360-D1364 first (docs/decisions/D1300-D1399.md). **Done (D1364):** steps 1 and 2 (the game mixes the singers' tracks; Fugue I/1 in format E, 3.5 MB; the batch tool `tools/playback/popchoir/run.py <id>` with BANKS=<UFR singers' folder>, check.py, offered.txt). Rendering the WTC fugues one at a time, each that passes committed (files only; not offered until listed in offered.txt after the owner hears its batch). **Waiting for the owner's ear:** the first batch (Fugues I/16, I/11, Invention 1; Fugue I/1 slimmed for comparison) https://claude.ai/artifact/8sbgMpooRRqq7jqM499H7C. On a yes: add them to offered.txt, `build.py --register`, the checks, deploy with a version bump. **Live:** POP CHOIR on Fugue I/1 (WTC 3.76; Fugue I/1 › SOUND › VOICES › POP CHOIR). **The owner:** "it sounds incredibly great. much better than anything currently in the game"; format E chosen (D1363).
**The build, in order:**
1. **Slim files.** Store each piece's singers' own tracks only: `<step>-solo-v<n>.ogg` (Opus 16 kbps, mono, 24 kHz, dry, levelled, silences cut or not: measure), and have the game mix the band from them live: the seats (SOLO VOICES' row: 3 voices -0.15/0/0.15, 4 voices -0.18/-0.06/0.06/0.18, 5 voices -0.2/-0.08/0.04/0.16/0.06), one convolver on `public/recorded/ir/pop-plate.wav` (wet as prepared-line.ts WET_DB), the phone's filters (prepared-line.ts PHONE_*). Today `recorded-band.ts` plays ONE ready-mixed file (`RecordedBand`) and `prepared-line.ts` slices the player's own track; generalise to N stems in sync (the RecordedBand clock logic, one source per line, the player's line through PreparedLine as now). Replace wtc1f01's 75 MB of MP3 mixes with the slim set. Keep LISTEN ("all": every line sounds). Decode with ctx.decodeAudioData (a phone at 24 kHz, as loadRecorded); if decoding fails, the live SOLO VOICES singers as today.
2. **The batch tool.** `tools/playback/popchoir/score.cjs <id> <dir> [steps]` (any piece: the game's clock at each step, ornaments realised, chords split into divisi JSONs, words where the edition has them) then `tools/research/singers/ds_any.py` per line and step (bars 1..last; divisi from its first bar; `syl=words` where a line has lyrics, else `pop`; `temper=equal a=440`), cast: S Saiun `reiru_core` (Millefeuille_Saiun), A Mimosa `mimosa_core`, T Luther `luther_core`, B Tiger `tiger_royal` (TGM_TIGER), a fifth line (continuo) Tiger `tiger_mystic`; 3 voices S A B, 2 voices S B. Then a builder like `tools/playback/popchoir/build.py` writing the slim files and index.json (lengths, which voices). Research scripts of D1362 to start from: the mixers `mixone.py`/`mixvar.py` and the runner `run.py` are in this session's scratchpad (lost), but build.py has every function they used.
3. **Run it ONE render at a time** (a whole fugue at once takes about 7 GB; two at once ran out of memory; `ds_any.py` now vocodes in chunks). About real time: a 4-voice fugue at three tempos is about 30 minutes; all 48 WTC fugues about a day: split across sessions; commit each batch's files as it passes.
4. **Machine check per piece** (CLAUDE.md's listening-page rule): every line alone at its written pitches (the strict spectral test of D1360 passes 89-100% of notes; misses checked by pitch track: vibrato), each line's track present, the room and levels as Fugue I/1. Left out: a piece whose lines fail.
5. **Offer it:** capella-sounds.ts POP_CHOIR_PIECES (all built pieces), RECORDED_BANDS entries (sound popChoir, voices, seconds, prepared). Tests: test/d1360-pop-choir.test.ts generalised to every piece.
6. **Show the owner a batch before it goes live** (a page with two or three new pieces; he has heard I/2, I/21, II/9, Kyrie II, Sinfonia 9, Contrapunctus 1 already: https://claude.ai/artifact/5inWpfWMoRAtR1GaZi17ci, https://claude.ai/artifact/AWB2DAKUAv2DfLmbEwqVLy), then deploy (CLAUDE.md's checks; bump the version).
**Voice banks** (downloads, never committed): the UFR pack from https://utaufrance.com/en/diffsinger-ufr-pack-download/ (two Google Drive zips, ids 1RFiE0jFa2bUt3o0DsVOrmEhERHd3eDLO and 1Ve9cqJypDglNRPtjw-RoMqbin-xvU-WW: `pip install gdown; python3 -m gdown <id>`; unzip; the singers under UFR-V1.0/UFR-V1.0/). Needs `pip install onnxruntime pyyaml` if missing; ffmpeg has libopus.
**Space:** the site is about 520 MB of 1 GB; the singable pieces at E about 400 MB. Check `du -sh dist` after each batch.
**Terms (D1341, D1346, D1361):** credit each singer by exact name (the picker's blurb); never ship a voice bank or a set of single notes; sacred texts allowed (the owner).

## POP CHOIR live on Fugue I/1 (D1360, WTC 3.76: Fugue I/1 › SOUND › VOICES › POP CHOIR; sacred texts allowed, D1361). Next, when the owner asks: more pieces, SWINGLE SISTERS, POP BAND; before it the prototype and its rulings (D1343-D1346)

**Now (D1362):** compression and more pieces tested; the owner leans to B (AAC 32 kbps), E (Opus 16) to be given a chance; waiting for his phone's format check and ear on https://claude.ai/artifact/AWB2DAKUAv2DfLmbEwqVLy. Then: the game mixing the singers' tracks itself (slim files), and a batch of every singable piece.

**Now:** https://claude.ai/artifact/R6jbpjYDuwdbZY2ooH6Dhm (source `tools/research/singers/pop-choir-thumbs/`): the owner chose C (D1344);
missed notes stay silent; the early lift a smooth curved fade of about 0.25 s (D1345). Next: the build plan, shown before building. After the owner's pick: the build (Fugue I/1 first, the band on D1312's road, final audio rendered in OpenUtau or with the
singers' permission, D1341). The original handoff follows.

### The handoff (3 Dec 2026)

Read docs/research/SINGERS-ROUTES.md (rounds 1-5) and D1320-D1324, D1340-D1342 first. **Settled:** every POP CHOIR line is sung in
advance by the AI singers, the player's included (D1342; a live sampled voice was rejected: "awful"); cast Saiun (S), Mimosa (A),
Luther (T), Tiger Royal (B); Fugue I/1 first; the band's road is D1312's recorded pilot (three tempo steps). **To do:** a short
playable prototype, shown to the owner before any build, of how the player's prepared line answers the thumbs (a touch early or late,
an early lift, a miss), then the build. **Tools:** `tools/research/singers/` (dump.cjs for the score; ds_any.py renders any OpenUtau
DiffSinger voicebank, `syl=pop|swingle|plain|words`; mix.py; judge.py; README). The voicebanks are downloads, never committed: Chiaki
(huggingface.co/chiakic/chiaki-diffsinger), the UFR pack (utaufrance.com/en/diffsinger-ufr-pack-download/, two Google Drive zips), the
others' links in SINGERS-ROUTES.md. Rendering costs about one CPU-second per sung second; run 3 at once. **Terms (D1341):** Saiun and
Mimosa only "within OpenUtau" and no religious content (ask their makers before the Mass); render final POP CHOIR audio in OpenUtau or
with permission. **Open for the owner:** voice conversion to CAPELLA's recorded singers is blocked in this environment (D1322, D1324).

## AI SINGERS: POP CHOIR approved; then SWINGLE SISTERS, POP BAND; CAPELLA's Baroque cast (owner, 3 December 2026; D1320-D1323)

Free AI singers (DiffSinger voicebanks) rendered from the score "have drastically improved the quality of our vocal instruments".
Research and every page: docs/research/SINGERS-ROUTES.md (round 4). **Approved (3 Dec, on https://claude.ai/artifact/Qj7rPTqG77xEtR7n8qW3Az):**
the POP CHOIR cast (Saiun soprano, Mimosa alto, Luther tenor, Tiger Royal bass; "I like both A and B"); for CAPELLA's Baroque
direction, Baroque cast 2 for now (Saiun Mellow and Yura Opera sopranos, Chiaki alto, Aceloid tenor, Tiger Royal bass, setting E):
"a bit poppier than it should be, but not a problem for now … quite human and pleasing"; other combinations may be tried later.
**Next:** build POP CHOIR (a solo-voices band with a pop character, beside SOLO VOICES) on the recorded-band road of D1312 (band lines
at SLOW, NORMAL, FAST; the player's line live), Fugue I/1 first; plan and prototype shown before the build. Needs new decision
numbers. Then SWINGLE SISTERS and POP BAND. Voice notes: Chiaki is an alto; Denji dropped; Koe Kugo and Triton Deluge low priority.
**Low priority:** a JAPALOID instrument with TORIKO. Voice conversion to CAPELLA's own recorded singers is blocked in this
environment (D1322, D1324) until the owner allows it.

## HIGH PRIORITY, NEXT for the instrument work (jumps the queue, owner 2 Dec): build GUITAR QUARTET as a real sound in the picker (owner, 2 December 2026; D1283-D1289)

The owner picked clip [C] on round 6's page (https://claude.ai/artifact/FNTKD9jVZn1uF895ZAZcUJ). Read docs/INSTRUMENT-PROJECT.md
("Where things stand", item 2) and decision rows D1285, D1286, D1289 first. Clip C's exact settings are in
`tools/playback/vaquero/quartet-pre.js` and D1289's row: the upper two guitars on `cvGuitar` (+1.5 dB above 3 kHz), the lower two
on `cvGuitarLow` (−2 dB above 2.5 kHz); notes let ring (pedal tau 0.28); the vibrato from `src/touch/classical-vib.ts`; the spread
as `humanize` {ms 8, cents 1.5, db 0.5, tone 0.4} on the four patches; the salon room at 0.35; seats −0.3/−0.1/+0.1/+0.3; no drums.
To do:
1. A real preset in `presets.ts` with its own patches. **BOSSA NOVA does not change.** The bottom guitar is a seven/eight-string
   playing Bach's bass where written; only a note below its lowest string goes up an octave (D1283).
2. Line-ups for 1, 2, 3, 4 and 5 voices. For five voices, choose the best and say what was chosen.
3. The guitars' `extend` as the D633 test requires. Levels matched to the other sounds, on a phone and on a computer.
4. Into the sound picker and piece-sound (no settings switch). Credits: Carlos Vaquero (Freesound), CC BY-NC 4.0.
5. Before it ships: a listening page with the new sound on 3 or 4 pieces of different voice counts, **BWV 998 among them**.
   Nothing ships until the owner approves it by ear.
6. Then the usual checks (tsc, test:full, vite build, thumb-reach hit-tests), the next decision numbers, deploy with a version bump.


## To consider: BEATLES' double-tracked voices and backing vocals (owner, 2 December 2026; D1264, D1266)

The owner, after hearing the fourth-voice page (option B, a fuzz third guitar, chosen for now): "As for adding rock voices to BEATLES, this seems like a fair idea to consider too, but we need to wait until the other account does more work on the new voice instruments of the game. For now, BEATLES can be a three guitar + bass + Ringo Starr's drums for 4-voice settings. Backlog notices that we'll still consider adding beatles doubletracked voices and beatles backing vocals voices later." The listening page's option C (SOLO VOICES' tenor and baritone on "oh" through the double-tracking lane, one voice on four voices, two on five) is the starting sketch; the other account's new voice instruments come first.

## PARKED: ACCORDION, until real sampled accordion recordings exist (owner, 2 December 2026; D1263, D1265)

The owner, on the synthesized ACCORDION's listening page (clarinet, master, musette registers): "These ACCORDION options are sounding very badly and poor. Either we put some serious work into getting some real sampled sounds or it's not worth having ACCORDION as an instrument. Notice we're at a stage of game development where only good instruments earn their keep in the game. That's why we're going one by one and revamping them, sometimes retiring others." So: ACCORDION is out of every picker; its code (`accordion` in presets.ts PROTOTYPES, patches `accClar`, `accMaster`, `accMusette`, `accBass`, the free-reed wave) stays, unused. VAUDEVILLE, the sound it was to replace, is retired (D1265).
**To revive it:** real sampled accordion recordings, free or non-commercial (D1253 allows non-commercial), a multisampled concert accordion with a clarinet (8') register at least, ideally the master and bass reeds. Research so far (2 Dec, search results only, nothing downloaded or read): no free multisampled accordion turned up in the usual places (VCSL has none by its file list; Pianobook's "Accordion Double Reed" is synthesized; a paid SFZ pack exists; OpenGameArt has one CC0 clip). One lead not yet read: a GitHub repository `freepats/button-accordion-HN`, listed with a CC0-1.0 licence (the FreePats project): check its contents, the sample layout and its sound before anything else. If nothing real exists, the answer is that ACCORDION is not worth having. The research of how a classical accordionist plays Bach is in docs/INSTRUMENT-PROJECT.md ("ACCORDION: the research and the plan"): registers by the music, the bellows as a bow; Telari, Thuriot; Kujala's temperament.

## After GUITAR QUARTET (the owner, 2 Dec: "quartet should jump the queue"): TOMITA's trills, then trills on every instrument (owner, 2 December 2026; D1286)

The owner: "watch out how trills are sounding in TOMITA, they were horrible. we keep on finding problems with trills in the game."
Study TOMITA's trills first (renders, what goes wrong), then every instrument's (the tracker's cross-cutting item; D1164's organ
trills). A listening page before any change. docs/INSTRUMENT-PROJECT.md "Where things stand" has the order.
**D1287 (2 Dec):** found and two repairs built behind switches (off): a synth note shorter than its own swell played out of order (silent,
then a late click; TOMITA's choir, strings and flute), the whistle's scoop on every trill note, an echo onset per note. The owner chose C (D1288, WTC 3.74): the repair on every synth, the one-tone ornaments on TOMITA. Next: the player's own shaken trill
as one tone, then the other synths and instruments, each with a page.
## Low priority: MUZAK (owner, 2 December 2026; D1283)

The second half of BOSSA NOVA's split (a smooth easy-listening bossa preset) is dropped to low priority: "let's forget about muzak for now … we don't need a muzak sound." GUITAR QUARTET goes ahead (D1283); better instrument-project ideas later.

## HIGH PRIORITY: LISTEN mode (owner, 1 December 2026; design A approved, D1291; phase 1 built in the developer view and waiting for the owner to try it: D1295-D1298)

The owner: "something for backlog with high priority: add in main game a little button for LISTEN, so that the player can listen
to the piece played by the game, with all sophistication that the game has. this goes against the rule that the fugue ought to be
earned, but i found that this might help novice players who don't know bach beforehand, get acquainted with the piece. the LISTEN
environment has a draggable thing like a media player, allowing one to skip and jump to other sections etc throughout whole piece.
in any case, we will need a lot of preliminary analysis onf LISTEN mode before anything is built. so not only put this on backlog,
but also ensure that a lot of planning and structuring will be done on that project, in an optimal way, before any builds. do it
professionally."
Planning session: "LISTEN mode planning" (1 Dec), decision numbers D1290-D1299. The analysis goes to docs/design/LISTEN-MODE.md,
with mockups of three designs (https://claude.ai/artifact/1ZmRJSegLaoeCZVoescKew; source docs/design/listen-mode-mockups.html)
and a phased build plan, reported to the coordinator with three questions for the owner (D1290).
**Approved (D1291, the owner: "A, yes to Q2 and Q3, go ahead"):** design A; every piece a player can see, any time, never scored;
section names only in the LISTEN panel, fading. Phase 0 (the engine: D1291-D1293) is on dev; its listening page of jumps waits for
the owner's ear (D1294: https://claude.ai/artifact/Xtf8KcPHXEEmgnck6tUfa6, recommended B). Next: phase 1, the MVP in the developer
view only; players get LISTEN only after the owner has tried it.

## To try when the print reading resumes: LEGATO 2, an open sheet-music reader (owner, 2 December 2026; a trial, nothing adopted)

The owner asked whether https://github.com/guang-yng/legato is worth including. What it is (README, 2 Dec): "LEGATO 2" (NeurIPS 2026),
optical music recognition: a page image or PDF in, ABC notation out (MusicXML via MuseScore), text in the score too; a line detector
then a transcriber per system. Code MIT (the badge; LICENSE.md not read); weights released on Hugging Face (guang-yang/legato-2), their
licence not stated; needs a CUDA GPU (CPU works, slowly); claimed error (OMR-NED, lower better) 17-37 on its benchmarks, well ahead
of Audiveris but still far from error-free.
Why it may matter: the keyboard suites' print reading (docs/research/KEYBOARD-SUITES-PRINT-READING.md) is done by eye from the
Bach-Gesellschaft scans, page by page, and is the most token-hungry routine work in the project; LEGATO could give a machine first
pass of the notes and signs to diff against our other sources, so a session reads only the disagreements. It would never replace
the print as the authority (the owner's rules: notes and ornaments from the print), only point at where to look.
The trial (small, a cheaper model): run it on the BG pages already read by eye (Partita 4's Ouverture, Partita 6's Toccata) and
measure against our hand readings how many notes and ornament signs it gets right and how many it invents; check the weights'
licence; check whether it runs here without a GPU in reasonable time. Adopt only if it catches the signs reliably.

## The music box: choir and orchestra told apart (owner, 2 December 2026; analysis first; next when a design session is free)

The owner: "the music box ought somehow to distinguish between orchestra and choir in some kind of clever way. Inspiration may come
from how sheet music for these pieces are made (and how choir and orchestra is separated in them). I'm not sure how to do that so
we'll need analysis, hypotheses, planning etc." Also on the recorded Gloria pilot (WTC 3.76): "the orchestra has improved"; the
Mass as a whole waits for the new voices (the other account's singing routes).
Plan (the coordinator): one fresh design session on the strongest model, once a CAPELLA session frees (no build in its first step):
(1) how scores separate them: a full score's system order (trumpets and timpani on top, woodwinds, strings, the choir SATB grouped,
continuo at the foot; brackets and braces; the choir's text under its staves), vocal scores, the parts; (2) what the music box draws
today for the Mass (colours D1222, the subjects on top D1220, the rest gauge, CLEAR VOICE) and what it could borrow: a band or
shelf for the choir between the orchestra's groups, brackets, a different line style for sung lines (e.g. a breath shape, a filled
syllable stroke), the orchestra's families grouped by hue; (3) three or four hypotheses as phone-size mockups on a real Mass
passage (Gloria, Cum Sancto); (4) the owner's pick, then a build with the visual checks. Constraints: no words or tags drawn in play
(so not the text), no strobe, the player's own line always the clearest; it must also serve the cantatas and Passions later.

## Selection screen without the pop-up (owner, 2 December 2026; design first)

The owner: "i don't like the existence of the popup screen which shows when you click on a piece in the selection screen. instead.
i think this is how things should work: clicking on a piece in the middle screen highlights it, and changes the right column, which
is where you have the play button and everything else needed. thus, i believe we will completely eliminate the need for this
intermediary popupscreen." The coordinator agrees: one tap selects and shows everything; PLAY or LISTEN starts, so no accidental
starts and one screen fewer. To design: (1) what the pop-up holds today (MORE BACH's PlayPop: sound, tempo, drums, CLEAR VOICE, LISTEN,
the piece's notes) and where each goes in the right column; (2) room at 667x375 (a narrow right column: fold rarely used settings
under one button, as the owner asked for LISTEN's voice buttons); (3) the WTC selection, MORE BACH, the prelude/fugue pair and the
lessons made consistent; (4) the overlap check over every piece card (from LISTEN's round) kept. Mockups at phone size before a build.

## Favourites: a star on every piece, and a filter (owner, 2 December 2026; design first)

The owner: "the player can check a star on all pieces of the game (this is a 'favorites' feature). one can then restrict selection
pieces to one's liked pieces. think through this idea on how best to implement in coordination with the whole of the game." To
design with the pop-up's removal above: (1) the star in the right column of the selected piece (and perhaps on the card itself,
small, only once starred, as no words in play applies only to play); (2) one filter, FAVOURITES, beside the existing selection
views, across WTC, MORE BACH (all its areas) and the lessons, kept when the player moves between areas; (3) storage: the device's
saved progress (the same place as bests and takes), surviving updates, with the stars kept per piece id (stable ids, so renamed or
moved pieces keep their star); (4) an empty filter says how to star a piece, once, without clutter; (5) LISTEN and the favourites
together (a novice stars what they liked hearing). Mockups with the pop-up's removal, one build.

## To consider: BEATLES's fourth voice (owner, 2 December 2026; options first, nothing built)

The owner: "BEATLES sounds nice, but I'm not sure if PIANO was the best choice for the fourth voice. I think I'd have preferred a
different choice, since so many bands already have the piano. What are our options? For example, a third electric guitar of
distinct character to make BEATLES into a fully electric guitar-bass ensemble? Or maybe we could add two rock vocals to go along
with the two guitars and bass? [thus, in a four voice setting, we'd have 2 guitars 1 bass 1 voice; in a five voice settings, 2
voices; in a 3 voice setting, bass and two guitars] … Notice that Beatles did a lot of doubletracking for their vocals, so they
sound like electric instruments in some sense."
For the instrument queue (session "Instruments"): an options note and a listening page before any build, e.g. (a) a third guitar
of distinct character (a 12-string Rickenbacker jangle, a fuzz or Leslie lead, a slide), (b) double-tracked rock vocals singing
the lines on vowels ("ooh/aah", never added notes or words Bach didn't set), by voice count as the owner sketched, (c) a mix.

## TOP PRIORITY (instrument work): a canonic Baroque ensemble with real singers, for the Mass, the vocal works and the orchestral music (owner, 1 December 2026; plan approved, D1251)

The owner: "we still should attempt to have a canonic baroque instrument able to play through all of these pieces in a style close to
historically accurate preformance. the closest we have so far is the orchestra + organ instrument. but it is very low quality so far,
and requires substantial improvement. this ought to be a priority in instrument work. a crucial feature of this project is that we
ought to integrate the voices/singing in these pieces, to clearly mark the difference between orchestra and singers. but our singing
synths and samples so far have not pleased me satisfactorily."
Given to the instrument research session (1 Dec), together with the Mass articulation item below: ORCHESTRA & ORGAN rebuilt toward
historically informed performance; the sung parts clearly singers, the instrumental parts clearly the orchestra; the VOCAL SYNTH /
SOLO VOICES study raised from tier 4 (it had waited for the CHORINHO, PSYCH and fault rounds) to priority 1. A plan first, then a
listening page (today's sound against candidates, on Mass movements) before any build.

## A modern articulation for PIANO and STRING CONSORT (the owner, 1 December 2026; not started)

The owner: today's style, an improved version still to be worked out, not the period rules (D1187's period reading is withheld
from both: D1188, `readings.ts` NOT_PERIOD, which also withholds it from ORCHESTRA & ORGAN, FLUTE & HARP, BACH BRASS and the
WIND QUINTET trial). "Piano is a modern instrument and sounds better with today's style … but will not be identical to the
period rules"; STRING CONSORT "to my ears is more like a modern string quartet". A listening page before any build.

## Low priority (owner, 1 December 2026): the French and English Suites' print reading; the Orgelbüchlein's completion; organ work halted after Clavier-Übung III

The owner: "Let's make [the print reading split] low priority for now, as well as any work on the french and english suites";
"orgelbuchlein completion is now low priority. after finishing clavier ubung iii we can put organ work on a halt to focus on other
things like instruments." The print-reading session paused with its handoff (docs/research/KEYBOARD-SUITES-PRINT-READING.md); the
organ session finishes CU III (684, 686, 688 approved by ear, their ornaments; 689 bar 66; the prelude's bars 95-110; 676's signs)
and stops. Not yet planned at all: the other preludes and fugues (533, 536 …), the toccatas, the trio sonatas, the Leipzig
chorales, the fantasias.

## Low priority: Clavier-Übung III's six large hymn settings, less boring (owner, 1 December 2026; D1250)

The owner: "the hymns are sounding ok. the only issue is that they're quite boring. but making them sound better is not a high
priority task". BWV 669, 670, 671, 678, 680, 682 (D1202) approved as they are. Later: livelier registration, tempo and
articulation within the print and Bach's headings; a listening page first.

## Gestures idea: JAZZ QUARTET's piano, blues-y and jazz-y hands (owner, 1 December 2026; for a gesture batch, not started)

The owner: "the piano in jazz quartet's special mechanics might involve blues-y and jazz-y things, like blues notes, licks."
To design with the gesture map (docs/design/GESTURES-MAP.md: flick, push, shake on a held note; joins and slides between notes).
Two rules shape it, to put to the owner with the design:
- **A piano cannot bend** (classical instruments play only as their players can, D1108; a jazz pianist is no exception): the
  blue note on a piano is the crushed note (the minor third struck with the major and let go, the "crush"), the slide off a
  neighbour key, the rolled chord, a tremolo between two notes, the ghosted repeat; not a pitch bend.
- **Never add notes:** a lick, a crush or a grace note adds notes Bach did not write. Options as with GAME BOY's arpeggio (D1178,
  the owner's ruling for that sound): (a) only pitches the band is sounding at that moment; (b) the same pitch only (swing,
  ghost repeats, accents, the push as a touch from soft to hard, the shake as a tremolo with the next written note); (c) an
  explicit exception for JAZZ QUARTET's piano, the owner's call.
Possible grammar: the flick a crushed blue note into the written one (needs (c)) or a hard accent (b); the push from a soft,
voiced touch to a bright, percussive one; the shake a tremolo or a rolled voicing of the band's chord (a); a join swung (the
second note late and lighter). A listening page with candidates before any build.

## Next batch: drums offered on every piece, the organ pieces included (owner, 1 December 2026)

The owner: "why no possibility of activating drums and choosing for organ pieces? add it, and to any other pieces which have no
drums possibility". What the code does today (read 1 Dec, not yet checked on the owner's phone):
1. **The developer view hides DRUMS on every piece.** BenchApp passes the DRUMS on/off and STYLE knobs to the selection screen
   only when the device is not unlocked (`drums={!full ? … : undefined}`, D344: "the friends' drums on play.html"); an unlocked
   device (the owner's) sees no drums control at all, and `applyLiteDrums` runs only for players. Fix: show them there too.
2. **The organ's HOME is NO DRUMS** (D891 withdrew the PIPE ORGAN's timpani and field drums; drum-library.ts `chamberOrgan:
   ["none", "frame", "swell"]`), and 79 pieces are set to NO DRUMS by piece (drum-library.ts, D892-D894: slow canons, the Musical
   Offering, Contrapunctus 3, 10-13 …). A player can still choose a style in the full grid, but the quick choices offer little.
   Fix: keep NO DRUMS as the HOME where it was chosen, but give every piece, organ ones included, a few fitting styles in its
   quick list (for the organ: the frame drum, the swell, a processional march, a slow ballad kit, something modern to
   contrast), and check that no piece or sound leaves the DRUMS knobs out.
3. **To check on a phone first:** which of the two the owner meets, and whether any other screen (MORE BACH's picker, the
   ORGAN area, the lessons) leaves drums out. A listening page for the organ styles before they become quick choices.

## HIGH PRIORITY: the Mass in B minor's articulation and performance (owner, 1 December 2026)

The owner: "one key thing that we need to add to backlog with high priority is improving articulation and performance of the mass in b minor."
Today the Mass has only the generic instrument tables (practice.ts) and the print's ornaments: no researched articulation (the
WTC fugues have Busoni's, D385-D394; the Art of Fugue the print's, D871), no phrasing by the words, no breathing. To do, as the
instrument project's articulation workstream (docs/INSTRUMENT-PROJECT.md; D1165: researched articulation a priority) and its organ
fugues' route (D1169: the subject alike at every entry, the beat; E, S, M):
1. Research: historically informed performance of the Mass (choral and orchestral articulation, the text's syllables and
   stresses, breathing, the dances under Gloria, Domine Deus, Et in Spiritum; the stile antico of Kyrie II, Gratias, Credo,
   Confiteor), with sources; what the 1733 parts (Dresden) and the autograph mark.
2. A reading per movement (where the voices sing: by the words; where the instruments play: the slurs and dots of the parts).
3. Prototypes on a listening page (A today, B researched), on the sounds now fitted (D1192), the owner choosing.
Done: the research (docs/research/MASS-B-MINOR-ARTICULATION.md); the owner's rulings (1 Dec: *p*/*f* as modest terraced levels;
the Domine Deus in even notes). **Kyrie I's prototype rendered (D1189: the print's 618 slurs and six *p*/*f*, the words' melismas,
SM; clips A-D), waiting for the owner's ear**; next, by his pick, Et in terra pax (the study's order).
Related, open: the voices' colours too alike (below), the many-voice drawing (below).

## Mass in B minor: two voices drawn in the same or nearly the same colour (owner, 1 December 2026)

The owner: "in many pieces of the Mass in B minor there are repeated colours for two voices, or almost the same colours, for example alto and continuo, or alto and tenor". To do: audit every movement's voice colours (src/touch/colour.ts and the colour plans, tools/touch/colour-plans/, data/touch/colour-plans.json; test/d355-colour-plans.test.ts) for pairs too alike to tell apart on a phone (measure the difference, not by eye alone), then the rest of MORE BACH's many-voice pieces; fix so that every voice sounding together has a distinct colour. Not started.

## Many-voice pieces: subjects drawn on top, the player's voice distinct, "your voice returns in …" (owner, 1 December 2026; next batch)

For the Mass in B minor above all, and every piece with many voices.
1. **Subjects never hidden: DONE (D1220).** Where lines cross or interlock, a voice carrying the subject is drawn in front of every other
   band voice; only the player's own voice may cover it. Visual only, no sound change.
2. **DONE (D1223-D1224, 1 Dec 2026, on dev, not deployed): CLEAR VOICE.** The player's line a little more distinct by its
   colour, its loudness held (presence +5 dB at 2.8 kHz, the bottom -4 dB under 300 Hz but never on the lowest line, a
   little nearer the middle, each path's makeup); the switch in the selection's right column, MORE BACH's pop-up and the
   pause, on by default from five lines. Listening page public/dev/player-distinct/ (OFF, A, B, C) for the owner's ear.
3. **How long until the player's voice returns: the filling gauge (D1171), BUILT (D1221).** During a rest of 5 seconds or more,
   a thin ring in the player's colour, where the next note will arrive, fills with the music's clock and is full exactly
   at the entry; no numbers, words or blinking. Checked on the built game (Kyrie I, the alto).
4. **The Mass's voice colours too alike: DONE (D1222).** Audited (docs/audits/mass-colours/): six to eight lines no longer share
   one ivory; the instrument families' shades tuned against the Mass; lines that sit together now ΔE00 14.9+ apart (were 0-5).
**Where it stands (paused 1 Dec evening):** all four built and on dev, not deployed. Open: the owner's ear on CLEAR VOICE's
page (…/dev/player-distinct/ once deployed); then deploy. Nothing else pending in this item.

## THE INSTRUMENT RESEARCH PROJECT (opened 1 December 2026, D1165; the owner's top priority after the gestures)

Brief and every note of the owner's, instrument by instrument: **docs/INSTRUMENT-PROJECT.md** (CHORINHO incl. an improved II/1 prelude for the next listening page, its pandeiro and a subject-only cuíca; ABBEY ROAD as The Beatles; PSYCH's flute lag and alto; BOSSA NOVA's drum hiss and held bass, GUITAR QUARTET and MUZAK; VAUDEVILLE into ACCORDION; BWV 903's articulation and trills; FLUTE & HARP against the other ensembles; ORCHESTRA & ORGAN; the harpsichord). **Priority, the owner: researched articulation beyond the WTC fugues and the Art of Fugue** (PSYCH II/22 "sounds much better, even in band instruments"). Nothing analysed or changed yet; the listening page is https://claude.ai/artifact/KvWUeW39abytuQvo93rxRo (renderer: tools/touch/listening-session/).

## ORGAN WORKS: HANDOFF (organ session, 1 Dec 2026 evening) — HALTED by the owner after Clavier-Übung III; the Orgelbüchlein is low priority

**Done:** the five organ fugues live (WTC 3.61, D1200); seven organ works at their own tempo (D1201); Clavier-Übung III's six cantus settings (D1202, approved by the owner) and 684, 686, 688 (D1203, approved: "organ pieces sound good, go ahead"; listening page https://claude.ai/artifact/ERvFhsfMtkGsfPBduXqQmj). All on dev; they go out with the next deploy.
**Owner's ruling (1 Dec):** "orgelbuchlein completion is now low priority. after finishing clavier ubung iii we can put organ work on a halt to focus on other things like instruments." So: no Passiontide (618-624), no BWV 582 tempo points, no keyboard suites now. When organ work resumes, the order was: the Orgelbüchlein's Passiontide, the later seasons, BWV 582's Adagio of bar 291 and fermata of bar 285, the keyboard suites (docs/research/KEYBOARD-SUITES-PRINT-READING.md). Prefer livelier registration where Bach's heading allows (the owner found the hymn settings "quite boring").
**Open loose ends of CU III (blocked, small):** the St Anne prelude's bars 95-110 (BG p. 178 is missing from archive.org's scan; IMSLP's 1739 print sits behind a bot check), 676's bar 17 mark and the strokes of bars 65 and 102 (same need: a second print), the notes of 684, 686, 688 compared with the print by contour beyond the sampled bars (data/sources/clavier-uebung-3/CU3-MANUALITER-FIXES.md, last section).
**How (copy D1202):**
- A spec in tools/touch/more-bach.ts (CU3_CANTUS). Then regenerate: `node tools/touch/more-bach.ts`, `node tools/touch/extras-index.ts`, `node tools/tempi/more-bach.ts`, `node tools/touch/octaves/seats.ts`.
- Registration in presets.ts `pieces`; PIECE_SOUND; tempo in REFERENCE plus NEVER_SLOWED and SHARED_RUNS (never slow a piece for playability, the owner's ruling).
- Update the count tests: more-bach, d343, d1131/d1143/d1160 ids, d363, chip-presets/d297 regexes, d640 totals.
- Phone bass check: data/sources/organ-fugues/listening/render.cjs, then measure.py (pedal ≤ 6 LU), then encode.cjs for the page (clips like cu3-cantus.json).
**Traps:**
- Mutopia signs written on a tied note's continuation are silently dropped: set `signSplitsTie` (670).
- A sign on a note the band takes is lost unless `bandOrnaments` (680).
- Restart `npx vite --port 5321` after code changes before rendering (D1140).
- Page element ids must not start with a digit (prefix them).
- The BG Band 3 print: archive.org; BG page = PDF page − 16.
- A worker restart removes node_modules: `npm ci` first. Reader options for Commons MIDI: midiTracks, midiShift, midiCut, midiKeepOrder (D1203).
- Decision numbers: this work's block is D1200-D1209 (D1204 next); fetch first, numbers clash.

## Organ fugues (BWV 578, 542, 537, 543 prelude and fugue, 544): research merged, build begun (1 December 2026)

Research: docs/research/ORGAN-FUGUES.md (rulings, sections 5, 7, 9), data/sources/organ-fugues/ (sources; check/NBA-CHECK.md the fix lists, the NBA a private check only, D366). Built (D1155): MORE BACH › ORGAN › ORGAN FUGUES, on dev, not deployed. The owner chose organ 2 and brass 4 without percussion (D1156 page); the 543 prelude's line "fine for now" (D1157). **Built (D1173):** the owner's picks (organ 2 with the lines apart, A = 465, the 16′ reed; BACH BRASS without percussion; articulation SM on both). **Waiting (D1172):** the trills rebuilt, organ 1-3 and brass A-C on https://claude.ai/artifact/HenPyYwXZFUsmrwtVUhtUw; then build the chosen organ (plenum, 16′ reed, articulation, A = 465) for the five. 543's fugue at dotted crotchet 72 with shared runs; the organ trills by length (D1175). BACH BRASS's trills likewise by length (D1179). 533/536 and the rest wait.

## Clavier-Übung III (BWV 552, 669-689): the St Anne fugue and prelude, 676, 677 live (D1137, D1138, D1143, D1144, D1149, WTC 3.58); the ten manualiter settings built on dev (D1160-D1162, 1 December 2026)

Research: docs/research/CLAVIER-UEBUNG-III.md; rulings D1129-D1133. The ORGAN area (D1131) holds CLAVIER-ÜBUNG III (in the 1739 book's order), SCHÜBLER CHORALES, ORGELBÜCHLEIN, PRELUDES AND FUGUES (BWV 582).
**Built on dev, not deployed (D1160):** 672, 673, 674, 675, 679, 681, 683, 685, 687, 689, registration B on the flutes (hymn voices on the Principal, my choice, D1161). **Waits for the owner:** the listening page
(public/dev/cu3-manualiter/) and a yes to deploy. **Open at that build:** 689 is not proven bar by bar against the print (bar 66's two upper lines may be on the wrong tracks; data/sources/clavier-uebung-3/CU3-MANUALITER-FIXES.md
lists what was read and what not): a second source or a full read of pp. 239-241 would close it; 685 and 689 come from Commons MIDI whose licence is listed, not verified (https://commons.wikimedia.org/wiki/File:Organ-BWV685.mid,
https://commons.wikimedia.org/wiki/File:Organ-BWV689.mid); 675's and 681's signs as Peters typeset them, not re-read; the Clavier-Übung III listening harness stopped working (D1162).
**Unchecked from before:** the prelude's bars 95-110 (the archive.org BG 3 scan lacks p. 178): a scan of BG 3 or the 1739 print from
https://imslp.org/wiki/Clavier-%C3%9Cbung_III_(Bach,_Johann_Sebastian) would close it; 676's bar 17 mark and bars 65/102's signs likewise.
Next: the large cantus settings (669-671, 678, 680, 682, 684, 686, 688) once the owner has heard a band-played cantus; 684, 686, 688 are Commons MIDI only (the same read-against-the-print route as 685, 689).

## Orgelbüchlein (BWV 599-644): Advent, Christmas, New Year and Candlemas built and registered (D1126, D1136, D1154, live in WTC 3.60); next season Passiontide (1 December 2026)

Research merged (docs/research/ORGELBUECHLEIN.md, handoff/orgelbuechlein-pieces.json); rulings D1114-D1116, D1118: MORE BACH by season in Bach's order, the player on the inner lines and pedal (hymn only in 614, 622, 639, 641), each prelude linked to its hymn in CHORALES; organ, one colour per line.
**Now:** live: Christmas (WTC 3.55-3.56) and, since WTC 3.60, Advent, New Year and Candlemas (599-602, 613-617), 19 preludes in all in the section ORGELBÜCHLEIN (D1154); the Christmas registration was chosen by the owner's ear (B and C, D1136), the new ones by me on the same colours. BWV 600's pedal Trompete under the principals, as Bach marked it: the owner chose B (https://claude.ai/artifact/JsNAqZF4RGkRbdPpqAeU4j), as built. Next season: Passiontide (618-624: three canons among them, 618, 619, 620, 624, and the ornamented 622, at 5:20 the longest), registered the same way; then Easter, Pentecost and the Christian life.

## Passacaglia and Fugue in C minor (BWV 582): built (D1127), the full organ throughout (D1139) (30 November 2026)

Research: docs/research/PASSACAGLIA-582.md; rulings D1117-D1118. The owner chose B on https://claude.ai/artifact/Tmnf9C6eaoShHjXhWiv4T6: the plenum throughout, no lighter manual for 11, 13-15. On dev, not deployed. Still open: the Adagio of bar 291 and the fermata of bar 285 (the tempo map).

## PSYCH's tenor guitar (30 November 2026; done: A, the lighter crunch, D1106)

The fuzz guitar on the tenor of four (I/20: 6.8 LU under the loudest voice with the bus compressor out, the harpsichord
6.0) blurs into the band. Page: https://claude.ai/artifact/TYduJC9ujkDP8AXfirD3rD (I/20 from the tenor's entry, the band
on it and the player on it). A, recommended: lighter crunch (band-fx.ts krautrock guitar lane: input gain 22 -> 10 dB,
fuzz drive 6 -> 2.5, the gain after it 5 -> 14.1 dB, level-matched); B: clean guitar (k2Clean on the tenor of four, seat
level 0.75); C: the fuzz +3 dB (seat level 1.41). Nothing changed until the owner picks.

## Re-measure every band with its bus compressor out (30 November 2026; done: D1105, D1106, WTC 3.51)

D1104: the solo measure (D645's tool, the inner-voice audit) sends each voice alone through the band's bus compressor,
which squeezes it as it never is in the band; the true balance is the voices alone with the bus compressor out. On ABBEY
ROAD that showed Goldberg 4's Hammond over-raised (withdrawn) and the bass 6.6/6.1 LU under (past D645's 6). To do:
every sound with a compressor on its bus (ABBEY ROAD, PSYCH/KRAUTROCK and the others in band-fx.ts BAND_CHAINS), every
voice alone, compressor out; then the bass (D645) and the inner voices against the harpsichord again, and refits.

## Inner voices on a phone: alto and tenor measured (29-30 November 2026; done: D1097-D1099, see docs/audits/inner-voices/AFTER.md)

A player: "for one ensemble, the tenor line was not loud enough". Every piece with 3-6 voices (146, the chorales not) on its
own sound and on the sampled harpsichord as the neutral reference, each voice alone through the phone model (D645's tool):
docs/audits/inner-voices/ (SUMMARY.md, results.csv). Systematic: BERLIN SCHOOL's strings pad on the tenor of four (median
9.0 LU under the loudest voice, neutral 4.7; Art of Fugue 12 inverted 13.0) and ABBEY ROAD's Hammond on the tenor of four
(8.5 against 4.3, two pieces). Done: +3 dB each in that seat (D1097; the owner: no listening page). Single pieces only (alto):
TOMITA Contrapunctus 14, PIANO I/8, BAROQUE BAND I/9, SALSA Goldberg 28, VAUDEVILLE the trio sonata; SUPER 16-BIT's
inner voices on the six-voice concertos 6-11 LU under. PSYCH's tenor (D1070) is not quiet alone (4-5 LU): masked by the fuzz.

## Clavier-Übung II: the French Overture (BWV 831) and the Italian Concerto (BWV 971) (parked 29 November 2026)

A player's suggestion (BWV 831); the owner: put both in the backlog, don't work on them now. Whole works, from the 1735
print (its ornaments and its dotting as printed). **Decided:** the print's forte/piano marks (the Echo above all, and the
Italian Concerto's) are played as a change of instrument, as on a two-manual harpsichord (another manual or registration),
never as a change of loudness (the standing rule: loudness is never tied to the score).

## Mass in B minor (BWV 232): Kyrie II in the developer view (D1087-D1091, 29 November 2026; not deployed)

Built on the dev branch: the reader fixes (D1087), voices with the band (D1088: SOLO VOICES singing, BAROQUE BAND's instruments
doubling them 6 dB under, measured in the engine), the section MASS IN B MINOR (D1089), the Latin words (D1090), Kyrie II (D1091).
Deployed as WTC 3.43 (developer view only). **Owner (29 Nov, after 3.43): "I didn't like A1 though. I'm not the biggest fan of
solo voices"; trying the other sounds, will say later; "continue with the rest of mass in b minor".** Until then Kyrie II keeps
SOLO VOICES as its default (on any other sound the doublings are silent: the five lines alone). Gratias and Dona nobis pacem added
(D1092, nine lines, provisionally on ORCHESTRA & ORGAN, whose trumpets are violins); nine voices work (D1093). **Before the big
choruses (10-20 lines):** seating, colours/legend and the phone's note cap need a design shown to the owner (D1093). The arias and smaller
choruses done (D1094: twelve movements). Left: Kyrie I, Gloria/Et in terra, Qui tollis, Cum Sancto, Patrem, Crucifixus, Et resurrexit,
Et expecto, Sanctus, Osanna (10-20 lines each). Check Qui sedes's Adagio (bar 73, kuwitt's file) against the print.
**Kyrie I built as the big choruses' prototype (D1096, WTC 3.46); the owner then: "Build all the rest": the Mass complete (D1100,
WTC 3.47; Gloria/Et in terra and Sanctus/Pleni two pieces each: no metre change inside a piece).** Open: the Mass's sound; the phone
still cuts sung notes in the densest choruses (Osanna, Pleni, Cum Sancto) at the cap of 28 (D1100): owner's phone test first.
**BWV 930 in the developer view (D1101, WTC 3.48); checked against the NBA (D1107): the four readings as printed, the signs corrected.** (research: docs/research/BWV-930.md). Done: the print page
(IMSLP's BG/NBA scan, to Drive) to settle four readings (the printed signs accepted, all 22 sounding: D1102), and
the tempo (quarter = 120 provisional). ORCHESTRA & ORGAN cuts sung notes on a phone in big choruses (its organ): the Mass's sound pick decides. The Mass's default sound waits for
the owner's pick; the doubling design (D1088) stays available for whichever sound is chosen.
**Next:** Gratias and Dona nobis pacem (the transposing trumpets), then an aria; before any big chorus (10-20 lines), the
more-than-eight-voices test of the engine and the music box, including the phone's voice cap (D1088: Kyrie II with its eight
doublings already reaches it; the doublings give way first). Flutes play on BAROQUE BAND's oboe (it has no flute): say if that
should change.

## Mass in B minor (BWV 232) for MORE BACH: research only, second account, no D-number (28 November 2026; no build)

Report: docs/research/MASS-IN-B-MINOR.md (branch `claude/mass-in-b-minor-research`); files in data/sources/mass-b-minor/.
A complete CC0 full score of all 27 movements with the Latin words (kuwitt, musescore.com, via PDMX) agrees 97-100% per line
with CCARH's Bach-Gesellschaft encoding; two more free witnesses (sangerforum CC0, Mutopia CC BY-SA) agree as closely. Before any
build the MusicXML reader must skip invisible notes (750 placeholders) and apply a part's transposition (trumpets, horn).
**Owner's rulings (29 Nov): Kyrie II first; rights option (a), kuwitt's CC0 file credited to kuwitt; the Latin words shown
in the music box (as D347).** The main account takes the D-number when it builds. Later (29 Nov): **section name MASS IN B MINOR; the
big choruses included** (every line; needs a test of more than eight voices first). **Listening page for the sound made (29 Nov): public/dev/mass-kyrie-sound/** (Kyrie II bars 1-16 on eight of the game's
sounds, matched loudness; how it was made: data/sources/mass-b-minor/listening/). **Owner (29 Nov): A, SOLO VOICES, with the doubling instruments.**
Round 2 on the same page: SOLO VOICES with the doubling instruments on BAROQUE BAND, ORCHESTRA & ORGAN or STRING CONSORT,
softer or level (a mock-up: two renders mixed; the game cannot yet play two sounds in one piece, so the build needs that).
**Owner (29 Nov): A1, SOLO VOICES with BAROQUE BAND doubling the voices, 6 dB under them.** Handed to the main account.
## French Suite 5 (BWV 816): all seven dances in the developer view, DONE (D1085, D1086; not deployed)

MORE tab, section FRENCH SUITE 5 (developer view only; nothing in the main game; the existing harpsichord, no new sound). Notes from verits99's CC0 file,
each dance once through with the print's bar numbers; each half's repeat defined for the REPEAT button (which now takes several sections a piece).
**Owner to try:** the dances on the thumbs (REPEAT (DEV) on to see the button in the first half); the tempi are my guesses (♩ 66, 84, 60, 100, 108, 56,
132; the Gigue plays at 99 under the load cap). **Flags:** (1) the print's ornament signs are Mutopia's, which are sparse in the Courante (none), Gavotte
(one) and Gigue (one), and not read from the print by eye; the file writes most ornaments out as notes (they sound as written), so only five signs are put
on plain notes; (2) the second half of each dance (it ends where the piece ends) cannot be repeated yet: that needs the final slowing and a repeat of the
last section (step R3 of the design); (3) no note was read against the print, only against Mutopia (SOURCE.md); (4) the Gavotte and Bourrée are 4/4 as the
file has them (alla breve in print); (5) the middle voices that only fill in are not offered. **Next:** French Suite 6 and 3 are CC BY-SA on Mutopia (an owner
question, D1078); the other suites follow the same import (`fs5` in more-bach.ts is the pattern); R3 for the second halves.

## Tempo map: step 2 DONE behind a developer flag, off for players (D1083, D1084; not deployed)

The clock now takes a tempo map by the print's bars; every timing window stays the same number of milliseconds wherever the music is
(even across a change); click, drums, band, count-in, ornaments and REPEAT follow. Developer view: SETTINGS › TEMPO MAP (DEV); the
test map is WTC I no. 2 (invented: slow at bar 3, easing back by bar 6). SLOW has a floor (my guess, two constants, for the owner's
ear). **Resolved:** thumb-reach's REPEAT case failed only because its pauses outlasted the button's window (it closes a beat before the section ends); the pauses are shorter now and both sizes pass (the game was right). Bach's printed tempo words may show; none exists in the data yet. **Left:** first real piece with a map (needs the print's
tempi and the owner's ear for the ratios), metre changes inside a piece, FAST's cap and difficulty per section, BAND TIME with a map.

## REPEAT button: step 1 DONE behind a developer flag, off for players (D1081, D1082; not deployed)

The proof passed in the real engine: the clock jumps back to a section's start once, with band, click, drums and the music box intact, and the second pass never counts toward the grade. The REPEAT key is built (innermost piston slot, printed repeat sign, appears in the second-last bar, lights, cancels, closes a beat before the end). Developer view: SETTINGS › REPEAT (DEV), test section WTC I no. 2 bars 2-5. Left for the next REPEAT steps (R1-R3 in the design): the repeat sign drawn at the section's end in the box and a smoother swap of the notes beyond it, first and second endings (forward jump), the final slowing for a repeatable last section, da capo written out, real sections for French Suite 5, takes recorder by pass, and the owner trying it on his thumbs. The owner should play it once (flag on) before the tempo-map work.

## Keyboard suites in the developer game (owner's rulings 28 November 2026, D1078; research done, no build yet)

**Order (owner, 30 November 2026):** "finish means all those works are completed and deployed. so we finish organ works first,
then start with the suites. but you can do preliminary work on suites already to speed up process." So: no suite build or
deploy until every organ work (all Orgelbüchlein seasons, all of Clavier-Übung III, BWV 582's open tempo points) is built and
live. Preliminary work allowed now: sources, alignment of the ornament signs, reading the print, owner's rulings, designs;
nothing in shared game code while the organ and audit sessions are working in it.
**Settled (D1147, D1148):** tempo changes Bach requires are on for every player (D1147); the open questions chosen at the
owner's "choose the best" (D1148: sources, signs read against the print, bass lines, rhythm, da capos, one picture per suite,
a KEYBOARD SUITES area). Organ: BWV 582's Adagio (bar 291) can now have its map.
**Preliminary work done:** the sources pass (KEYBOARD-SUITES-SOURCES-PASS.md: 17 suites cut into 129 movements, sign lists,
manifests); lily.py's octave bug fixed; the print read for Partita 2's first three movements (KEYBOARD-SUITES-PRINT-READING.md).
**Now:** the print read where it matters (D1151), suite by suite, with tools/suites/print_signs.py. Done: Partitas 1 and 2,
Partita 6's Allemanda (verits99 often wrong at disagreement bars: Partita 2 has 21 wrong pitches, 8 missing notes; 6 written-out
ornaments the print lacks, to be played plain). The owner's choice (1 Dec): the session "Keyboard suites ornament reading"
carries on from Partita 6's Toccata; no other session reads the print.
**NEXT AFTER THE ORGAN WORKS (owner, 30 November 2026):** "when [the organ works are] finished, I'd like you to start the same type of
research, plan, design, implementation etc. workflow for the remaining keyboard suites in partitas, english suites, french suites."
Scope: the six Partitas (BWV 825-830), six English Suites (BWV 806-811), the other five French Suites (BWV 812-815, 817); French
Suite 5 is built (D1085-D1086). Same pipeline as the organ: research per collection (sources, print, ornaments) building on
KEYBOARD-SUITES.md and KEYBOARD-SUITES-SOURCES.md, rulings to the owner, a picker area like ORGAN's (D1131), listening pages
before any sound choice, then build collection by collection. Settle D1078's open questions first (bass lines, rhythm, picture-
worlds, rights incl. CC BY-SA). The suites need REPEAT R3 (second halves) and the tempo map out of the developer view.

Report: docs/research/KEYBOARD-SUITES.md. Owner: tempo changes inside a piece must be possible (no prohibition); first slice French
Suite 5 (BWV 816); ornament signs from Mutopia by a cheap text route; no repeats in play, but a REPEAT thumb button in the last two
bars (press = repeat, otherwise none); printed versions preferred; look harder for Partita sources. Open: bass lines, rhythm,
how many suites, picture-worlds, rights (Partita 1 metadata oddity; CC BY-SA files only as a check).

## Strings: dragging should glide, not swell: DONE (D1073, WTC 3.40)

The owner approved the glissando timed by the thumb after the listening page (D1072); `MECH.slideGlide` "speed" is the default
on STRING CONSORT, BAROQUE BAND and ORCHESTRA & ORGAN. Left open: whether the lute's long-leap glissando (D426) should follow.

## Gestures: standing principles (owner, 1 Dec 2026, D1240)
- **The shake gives the most noticeable effect of the three gestures on every instrument** (it is the hardest to do). Audit of the
  released shakes (SWITCHED-ON, GAME BOY, TOMITA) against it: in progress, a listening page before any change ships.
- **"Hold grows an echo" is a reusable idea** (PSYCH's guitar, D1199): to propose for other instruments the owner finds lacking,
  with the instrument research session where a sound itself changes; a listening page before shipping.

## PSYCH guitar: plain at the tap, effects by gesture (owner, 28 November 2026; RELEASED, WTC 3.64, D1199-D1242: the owner approved all but the wah, "too discreet"; the wah made bold, D1240)

The owner: "the psych guitar seems too much at its basic sound. Things like delay and big effects ought to be such that you can
add them by doing horizontal and vertical things, but not immediately on by simply tapping". Today the fuzz is baked into the
recording (k2Fuzz, sample rockGuitar2). Sketch shown to the owner: tap = plain, slightly crunchy guitar; a long hold grows a
delay/echo; sideways sway brings in fuzz in proportion, back-and-forth adds wah (bend/vibrato kept); slide = the glide, smeared by
the echo if on; lift = effects fade with the note. Vertical on a held note stays the ornaments. Colour and sustain only, never
level (D508). Sound change: prototype + A/B listening page before it ships.

## Instrument gestures, by batches (agreed 24 November 2026; the owner is short of tokens)

**Batch order changed (D1152, 1 Dec 2026):** Batch 3 is the synthesizers and chips; 4 voices and winds; 5 brass, organ, harpsichord,
piano. Design: docs/design/GESTURES-MAP.md (D1152-D1153).
**Batch 3 status (1 Dec 2026):**
- **Released to players (D1190, WTC 3.61):** SWITCHED-ON (flick the scoop, push the Moog ladder, shake vibrato → sample-and-hold →
  gate), GAME BOY (flick the echo, push duty and crush, shake a stutter growing into the arpeggiator over the band's sounding notes,
  every piece), TOMITA (flick the swoop, push the tape-echo throw / the distance, shake theremin → rotary → whirl). Rounds: D1158-D1159,
  D1170, D1178; code src/touch/synth-lab.ts, src/touch/chip/hands-bold.ts, vcf.ts; tools tools/touch/gesture/ (showcase.cjs, render-hands.cjs,
  calib-synth.cjs SET=bold, batch3c-page.cjs). The developer view's SYNTH & CHIP HANDS: OFF · PLAYERS' THREE · ALL SIX (LAB).
- **Lab only:** CLASSIC CHIP, SID 64, VOCAL SYNTH (round one's, not approved); they wait for the instrument project (SID 64's
  rebuild or retirement, a new voice engine, CLASSIC CHIP's voices), then a bolder round like round three.
- **Not built:** SUPER 16-BIT; BERLIN SCHOOL (the owner decides whether it becomes or spawns a DUB instrument: echo throws and
  drop-outs by gesture would reuse TOMITA's throw).
- **Oversights to fix next (found 1 Dec):** (1) DONE (D1197): the gate, the stutter, the sample-and-hold and the arpeggiator on the beat grid; (2) not measured on a real phone: TOMITA's throw (a ping-pong echo
  per note, ringing 5 s) and SWITCHED-ON's ladder (an audio worklet per note) may cost frames in fast passages; (3) players are not
  told the gestures exist (no words in play): the USER'S MANUAL below; (4) the owner has heard them, not yet played them.
- **Engine faults found on the way, handed to the instrument project:** the low click when a synthesized note is stopped (D1180,
  `STOP_LAB.smooth`, off) and the breath as a low rush (D1178, `BREATH_LAB.air`, off); both wait for the owner's ear
  (https://claude.ai/artifact/KkYgWWymNreQ3PXTcc8ZYs).
- **Next in gestures, proposed:** the beat lock; PSYCH's guitar plain at the tap with effects by gesture (approved 28 Nov, below;
  reuse the throw the owner liked); BERLIN SCHOOL; SUPER 16-BIT.

**A strong priority** (the owner, after playing 3.35: "having horizontal and vertical dynamics that can really let
the player improvise on sound is something that should be a strong priority of us ... I'm rediscovering the game,
and it rocks"). Batch 2's guitar hands (D1061-D1064, D1066) are live since WTC 3.37; the next is Batch 3 once the owner has
played them.

**Testing (WTC 3.38, D1069-D1070):** the developer view's SETTINGS › TEST SCENES. Measured: the hard pick is slight on every guitar
(+0.9 to +2.2 dB in 2-5 kHz over the first 100 ms) and the pick's place nearly lost on the fuzz (+1.8 dB edge to edge, +5 on a
clean guitar): a stronger flick, and a stronger place on the fuzz, would be sound changes (a listening page first) if the owner
wants them.

**Tilt, PARKED for research (D1071):** on the owner's phone lean and steer did nothing he could hear, and steering rotated the
screen and stopped the game (the page must not rotate or pause on a steer; investigate the sensor reading on a real
iPhone/Android before any retry). Off for every player since WTC 3.38; the developer view's TILT (PARKED) switch turns it on
(the code kept: src/touch/tilt.ts, the bloom and stompboxes in chip.ts). Kept for a retry, the per-family table once approved:
other guitars lean wah, steer neck/bridge pickup; flute lean rolling in/out, steer flattement; brass lean bell up/down, steer mute;
strings lean bow contact point, steer no vibrato / mute; organ lean swell, steer flute / reed; harpsichord steer one manual /
coupled; piano steer soft / sustain pedal; voices lean vowel, steer chest / head; synths lean mod wheel, steer glide off / chorus;
GAME BOY steer pulse / wave channel.

Batch 1 is done and live in WTC 3.35 (D1055-D1059: STRING CONSORT bowed by the held thumb, the Lab's OLD/NEW chooser, the
developer view's NEW MECHANICS switch, MECH.bow); since WTC 3.36 the main game's default for STRING CONSORT (D1060, the owner approved after playing it).
From now on new mechanics go in the developer view only (MECH flags), not the New Lab's free play.
Batch 2 (D1061-D1064, D1066): every guitar's pick place, hard pick, bend (a quarter tone), hammer-on/pull-off, glide
(`src/touch/guitar.ts`, `src/bench/guitaring.ts`, MECH.guitar), play.html's default for every player ("directly to main game, I
believe you"); the developer view's GUITAR HANDS switch turns it off. Left open: a guitar slide over more than a fifth is a fresh
pick, not a glide.
The common frame per family: on one note (landing place, landing flick, held back-and-forth sway, held
one-way push), between notes (tap with a gap, thumb-to-thumb join, set-and-release, slide); vertical shakes
stay the ornaments. Horizontal responses continuous wherever possible (no classifier). Never adds notes.
- **Batch 3** voices and winds; **4** brass, organ, harpsichord, piano; **5** synths and chips (designs to
  draft per family in the frame above, the owner to approve each).
- **Then: a USER'S MANUAL** with playable animations: the game and the music box shown, arrows drawn on or
  around the notes in sync with the thumbs' vertical and horizontal movements, extending over time as the
  sound does. Not started; after the mechanics are approved.
- **Open from Batch 1:** low cello notes
  swing about ±4 dB on headphones (fine on the phone model); PASSAGE bowing not driven live; BAROQUE BAND and
  ORCHESTRA & ORGAN strings not bowed (no pp/ff layers).

## Two-thumb test bench (`prototypes/bow-test2/`): sounds button (added 24 November 2026, not started)

The owner: add a sounds button to the touch-area prototype that switches between instruments, and bring in
some of the main game's good sounds and playing knowledge. Three instruments: one synth, one flute (the
game's flute), one piano (the game's piano). Use what the main game has learnt about playing, so the
prototype plays better. The prototype is throwaway (its own folder, not part of the game); the standing rule
on sound changes (the owner listens first) applies if anything moves into the game.

## Schübler Chorales (BWV 645-650): CHOSEN, FOR PLAYERS ON DEV, NOT YET DEPLOYED (30 November 2026)

Research merged (docs/research/SCHUEBLER.md, data/sources/schuebler/); the owner's rulings D1109-D1113. All six built (D1120-D1123;
645's and 650's signs as the NBA, D1121). Listening page public/dev/schuebler-organ/ (D1134, D1140). The owner: "u choose the best";
chosen (D1142): registration B for all six (flutes on the obbligato, the Trompete on the hymn, a soft 16′ Subbass), 646's bass +1 dB
more (phone bass gap 5.4), 650's pedal hymn in the 9/8 rhythm organists play (the Mutopia MIDI's), and the section out of the
developer view (MORE BACH › ORGAN › SCHÜBLER CHORALES). Next: the version bump and deploy (main session). **Later idea, not now:** a "cantata version" beside 645,
from verits99's CC0 file of cantata 140/4 (data/sources/schuebler/pdmx/457396.mxl; it matches the organ piece within about 1%).

## Code audit, Phase 2 (quick wins done 24 November 2026; giant-file splits under way 30 November)

Report: docs/audits/CODE-AUDIT-PHASE1.md. Done and live (WTC 3.28-3.33; D1050-D1053): deploy of #496/#498; quick/full test tiers
and hand-written JSON types (tsc needs no memory flag); the retired features deleted (MANUAL, TWO HANDS, unoffered readings,
FILM, SYNTH_LAYERS_SOUND, five skins); index.html is a redirect and the counterpoint app is no longer published
(`counterpoint.html`, developer only); lamejs and Glenn's film load when used; x.tmp.ts gone; DECISIONS.md split.
The play page's first download went from 1.67 to 1.41 MB compressed, the whole site's code from 10.6 to about 5.3 MB.
Also done (WTC 3.34, D1054): `pieces.json` split into stubs plus one chunk of notes per piece (play page first download 1.41 → 0.93 MB compressed).
Giant files (the owner, 30 Nov: "yes" to sound.ts first, then chip.ts and stage-bg.ts; Prettier and ESLint only on files as
they are touched; the bench-to-game rename dropped): sound.ts split, move only (D1119; tools/refactor/); stage-bg.ts split,
one file per world (D1128). chip.ts split, its big methods moved out as functions
(D1135). proto-game.ts split, its big methods moved out as functions (D1145). Left:
BenchApp.tsx (one 2,000-line React component: splitting it means new hooks and sub-components, not a move). Still open: frame rate on a real phone (needs the owner's phone); `public/scans` (3 MB) deleted (D1075; the old app's only);
`public/sheet` (11 MB) deleted with the SHEET display modes (D1077, WTC 3.41). Owner to do: run `tools/delete-merged-branches.sh` (see docs/audits/MERGED-BRANCHES.md); set GitHub's default
branch to the dev branch.

## Paused on 23 November 2026 (the owner: "I don't want to spend any tokens right now on these things, so add them to backlog")

All worker sessions were stopped at the owner's request; resume only when the owner says so.

- **Ornament slurs (shakes), APPROVED.** Instruments' gesture proposal (draft D1040,
  prototypes on `claude/instruments-gesture3-proto`, behind a flag that is off): an ornament plays as one slurred
  sound with the print's exact pitches and times: brass lip trill, GAME BOY pitch-command trill, SWITCHED-ON legato
  trill, guitar softer re-strike (hammer-on). Then winds and voices; strings' one-bow trill later; organ tremulant
  and brass lip vibrato onto sway. The owner: "Instrument shakes are good, I like them."
  **Status (28 Nov):** the four are built behind `SHAKE_PROTO` (off), D1074; listening page `public/dev/shake-slur/` (A today,
  B slurred, per instrument) waits for the owner's ear. Nothing flips until he has listened.
  **Status (28 Nov, later):** the rest is built behind the same switch, D1076: winds (oboe, flute, bassoon), sung voices (SOLO VOICES,
  VOCAL SYNTH), the strings' one-bow trill, and, onto the sway, PIPE ORGAN's tremulant and BACH BRASS's lip vibrato (instead of
  today's swell). Listening page `public/dev/shake-slur2/` (six trills, two sways; A today, B proposed). Nothing skipped. Waits
  for the owner's ear; defaults stay off.
- **Crab canon morph, option A ("the turn"), APPROVED.** The Canons prototype on `claude/crab-proto` (D977,
  `play.html?fm=crab`): each forward segment appears as a contour over its landing and turns back to front as it
  drops, colour in step. The owner: "I like the crab canon suggestion, build A."
- **Retiring FLUTE & HARP and ZELENKA: DROPPED (D1067).** Both stay; PR #499 closed. A player loves ZELENKA TRIO and BACH BRASS.
- **Prelude II/1's plucked bass line on a sustaining instrument:** an A/B the owner wants to hear ("Maybe yes. Try it out."). Not started.
- **Strings.** Synthesized strings REJECTED ("I hate the synthesized strings, they're pointless"); STRING CONSORT
  stays as it is. BAROQUE BAND keeps its old violin and cello with the new oboe; the sampled strings still need a
  better answer some day (stride, the 2–5 kHz share; see the strings research, D1034).
- **Also waiting:** the remaining audit items (SUPER 16-BIT strings, sung voices, BACH BRASS attacks, ORCHESTRA &
  ORGAN with no default piece); Instruments' per-instrument sway/slide/shake design beyond the ornaments; the
  Musical Offering trio sonata's real voicing (stopgap levels on SUPER 16-BIT are live); the owner's 1741 Goldberg
  print (Var. 9 bar 11, Var. 24 junctions) and BG 31.2 scan (Canon a 4 octaves) in Drive; the Fuga a 2 Clav. (no
  word yet); the prelude ABOUT notes (#474) and the preludes leaving the developer view (owner to try first).

## Chorales (22 November 2026)

- **Lyrics at the top of the music box, not the bottom.** The owner: "chorales lyrics should appear on top of
  music box, not bottom. possibly the lyrics could appear in the upper rectangle box which displays title of piece.
  but maybe it's a better idea to have them top of music box, below upper rectangle title box." Leaning: a line at
  the top of the box, just under the title bar (D679's words line moved up). Live hit-test at 932 and 667, and keep
  it clear of the cadence names and the ornament hint.

## Chorales (18 November 2026)

- **Fewer fermata slowdowns in the chorales.** The owner: "I want to eliminate the fermata slowing downs of the
  chorales, they're repetitive and disruptive. Maybe it's because they're excessive and so consistent. Perhaps they
  need be rarer and, sometimes, more subtle ... let's go for a simpler route and simply reserve them for the last
  fermatas. If there is some easy way of singling out some other important fermatas in the pieces by a general rule
  (thus avoiding the need for token intensive research into each particular chorale), you may also treat those as
  fermata worthy. The idea is that the chorales will flow more naturally now, less disruptions."
  Plan: the final fermata keeps its hold; every other fermata plays in time (at most a short breath). Candidate
  general rules for a few more, to put to the owner first: the fermata that closes the Stollen (before the repeat),
  and an interior fermata on a perfect cadence to the tonic. No per-chorale research.

## Touch game, play.html (open items, 26 October 2026)

- **The tutorial's Invention 1 subject should end on its resolving note.** The owner: "the subject
  of invention 1 in the tutorial ought to end in the concluding note for resolution. Right now it
  ends at a place which gives the impression that it still ought to finish by having one more
  note." Check every tutorial step's passage end (`toBar`, `until` in src/bench/lessons.ts), not
  only step 1, so each ends on a note of arrival.
- **Herr Bach's dialogue box covers the music box; the space below it lies empty.** The owner's
  screenshot (lesson 1, phone landscape): the box sits over the roll while the band under the
  legend is unused. Place it in the free band (or let the layout give it one) so the notes stay
  visible while he speaks. Part of the visual redesign below.
- **Visual redesign of the music box and the screens round it.** Audit and five directions made
  (Nocturne Roll, Engraved, Console Sixteen, Light and Ink, Two Scales); waiting on the owner's
  choice. The gold subject stripes are already gone (D287).
- **Sound: phases 1 to 3** (D288 is phase 0): a sound-check bench with a phone-speaker simulation
  and measurable rules (distinct spectra per voice, sharp attacks, a rich bass, dry on phones),
  three or four new presets built to them, a phone master chain, and the owner's listening
  verdicts (the Fugue Sound Trials page) to set the defaults.
- **Special challenges** for the 48 fugues and the tempo unlock (10 bpm to the fastest recording):
  table awaiting the owner's review; Book II Nos. 1 and 15 to decide.
- **Thinner entry tags** in the box (optional), and the **BGA ornament comparison** (optional).

## Well-Tempered Clavier (the goal; night of 9-10 October 2026)

The owner: the end goal of the whole game is a Well-Tempered Clavier mode. The lab session's work
towards it (branch claude/beautiful-mccarthy-7li5nv); the proposal is docs/wtc/CONCEPT.md (levels
0-8, preludes beside). The main session has its own first layer (D119, ASAP expositions, answer and
tonal two-voice engines) and builds the screen; the two readings were cross-checked
(docs/wtc/crosscheck.md).

- Data: the 48 preludes and fugues and the 30 Inventions and Sinfonias from the Humdrum encoding
  (Huron 1994; **rights to settle before any public build**: data/sources/bach-wtc/SOURCE.md).
- Analysis (src/wtc/): subject and answer, answer rules (Bach's head rule law-like: 17 of 17, 7 of
  7), entries through each fugue (by the subject's head where tails vary), the key of each entry,
  strettos, episodes and sequences, countersubjects, harmonic reduction of the preludes, tunings.
- Studies (docs/wtc/): answers, countersubjects, key plans, strettos and episodes, cross-check.
- Lab prototype: the WTC tab (map, period tunings, harmony of the preludes; exercises: find the
  entries, answer the subject, plan the keys).
- Open: countersubject invertibility needs a test with the bass; Book II no. 11's answer note 2 to
  check; entries in a few fugues are still under-found (Book I nos. 3, 6, 12; Book II no. 18).

## Study area (Lectio)

- **Facsimiles of the book.** Show page images of the *Gradus* where they look good, e.g. next to
  the Latin passages. The 1725 Vienna print is preferred (the upstream dataset's scans,
  `source_pdf/gap_pNNN.pdf`, printed page = file − 8, already cover pp. 45-138); Mann's edition
  would be a fallback, subject to copyright. (Owner wrote "Fictum"; read as the study area.)
- **Josephus's attempts.** Show his faulty first versions (e.g. Fig. 26 before Fig. 33; the
  first versions of Figs. 6, 12, 15) as images or as engraved scores with Aloysius's marks.

## Analysis, scoring and generation (plan agreed October 2026; steps in order)

Background: J. Ewing, *A Historical and Algorithmic Study of Fux's Approach to Counterpoint*
(BA thesis, New College of Florida, 2009) scored three-voice first species with weighted rules
and compared each choice with Fux's, bar by bar, given Fux's previous bar.

1. **Alternatives audit (test + report).** For every Fux solution and every slot, substitute
   each candidate pitch (mode notes, cadential sharps, B♭/E♭ where Fux uses them) into Fux's
   otherwise unchanged line and count the substitutions that raise no error. Snapshot the
   counts so a rule change shows how much it widens or narrows the game. Fux must remain legal
   at every slot (D39).
2. **Score vector.** Compare candidates lexicographically by tier, not by Ewing's powers of ten:
   errors (Fux's precepts) > Fux's recommendations (warnings) > Fux's stated counsel
   (singability, variety, look-ahead) > measured habits of Fux's solutions > modern additions
   (dev only). Never affects stars (D25).
3. **Measure Fux's habits** on all solutions in the dataset (leap rates per voice, bass vs upper
   voices, sixths by quality and direction, repeated notes, successive leaps, cadence chords),
   as data for tier 4. Done for three-voice first species (session of October 2026): bass skips
   0.65 of its moves against 0.41-0.43 in the upper voices; 21 melodic minor sixths in the whole
   corpus (13 up, 8 down), no major sixth.
4. **Fit and validate tier 4** against Fux's choices (agreement with Fux, leave-one-exercise-out);
   Ewing's text-only baseline matched Fux on 52% of chords.
5. **Hints from the audit:** "Fux had N legal choices here", the rank of the player's note.
6. **Generators** (D8): cantus firmus by the M1-REPORT §4 constraints; counterpoint by search
   under errors, ranked by the score vector; every cantus must admit a counterpoint (§4.15).
7. **Three voices:** compare-fux "singable" judged per voice with a bass allowance; motion rule
   scoped as Fux's solutions require (17 direct motions into perfect consonances, all with the
   bass, none between upper voices; 10 at the final cadence).
8. **Harmonic view toggle (modern, never graded).** Roman numerals / figured-bass labels under
   the score beside the note-name and interval views; from three voices on (two-voice dyads are
   ambiguous). Labelled as a modern lens (Rameau, Weber), not Fux's.

**State (9 October 2026): steps 1, 2, 4 and 6 built as a separate "Choices lab" page for the owner
to try; nothing in the game uses them yet, and no decision number is taken until the owner rules.**
Code: `src/counterpoint/choices/` (audit, score vector, habits, generators), `src/lab/` (the page,
`vite.lab.config.ts`, `tools/build-lab-artifact.mjs`), `test/choices.test.ts`; report:
`node tools/lab/choices-report.ts` → `docs/fux/choices-audit.md`. Two-voice species 1-5, and three
voices in first species (`choices/trio.ts`, on the game's `evaluateTrio`): the audit of Fux's 16
solutions, and "Add a third voice" (above, between, below) to a generated first-species exercise.
Fifth species since added (below). Not yet: three voices beyond first species (the game has no rules for them yet).
Findings and points for the owner:

- Fux's note is legal at every one of his 691 choices (species 1-4). Where more than one pitch
  is legal, the full score vector ranks his note first, alone, at 61% (first species), 74%
  (second), 78% (third), 69% (fourth); his stated counsel alone (no habits) at 40-66%.
- Three voices: Fux's note legal at all 374 choices; first alone where free at 73% (habits alone
  77%, counsel alone 55%). A middle voice often cannot be added to a two-voice exercise written
  for two voices: the lines lie a third or less apart, and doubling one of them twice makes
  parallel unisons; Fux spaces his three voices widely from the start. Some E-mode endings leave
  no bass at all (the cadence Fux calls impossible in the regular way).
- Sharps only at the cadence in both generators: every C♯, F♯, G♯ of Fux's two- and three-voice
  solutions stands in the last four bars (F♯ in A once: Fig. 42, rising to G♯).
- Fifths or octaves on successive downbeats, broken by the upbeat or the syncopation: allowed by
  the rules (Fux's Fig. 77 has one; p. 72 judges ligatures "retardatione sublata"), rare in his
  practice (3 of 118 successive downbeats in second species, 1 of 54 in fourth), and so scored
  as rare by the habits.
- Generator settings: counsel weight 0 and variety 1 by default, i.e. each move drawn about as
  often as Fux makes it (Gumbel-max sampling); generated first-species lines then match his
  rates of repetition, leaps and spacing (14%, 32%, 7.4 semitones; Fux 11%, 32%, 7.1).
- Fux's habits, measured (docs/fux/habits-study.md; the lab's "Fux's habits" tab): of eleven
  candidate habits, five predict his notes once the others are in, each exercise judged by a model
  learnt without it: the melodic move by voice position, the interval with the cantus, pairs of
  successive moves, how a downbeat is reached, the same fifth or octave on successive downbeats.
  Weighted, they cut the surprise at his notes from 1.24 to 0.96 bits per real choice (his note
  first 72%; 68% before; second species 63% → 75-78%). In words: perfect consonances on a
  downbeat reached by contrary motion 99% (oblique would mean a repeated note, legal only in first
  species, so this is partly the rules); after a leap of a fourth or
  more he turns back 76% (up) and 95% (down), after a downward one more often by another leap
  than by step. The audit and both generators use this model; the generator's variety is
  calibrated at 0.75 on his rates of leaps and spacing. Not yet modelled: first-species repeated
  notes (3% generated against his 11%).
- Three voices, the same method (docs/fux/trio-habits-study.md; same tab): of twelve candidate
  features, six predict Fux's notes once the others are in: the sonority (by far the strongest),
  the melodic move (pooled over staves: by staff adds nothing once the rest is in), pairs of moves,
  the chord member the voice takes, its motion with each other voice, and the opening sonority.
  Weighted, they cut the surprise at his notes from 1.00 to 0.72 bits (his note first 77% → 84% where the rules leave a
  choice). Spacing and the final chord's top note add nothing once these are in; the generated
  third voices still end with the final on top 84% of the time (Fux 88%), with his rates of leaps
  (47% against 43%) and repeated notes (14%). The audit and the third-voice generator use it.
- After a leap (docs/fux/leap-study.md): tested against von Hippel & Huron's regression to the
  mean (Music Perception 18/1, 2000). In whole-note lines (first species, three voices) the turn
  after a leap is accounted for by where the leap lands relative to the line's middle; leap size
  adds nothing measurable. In the running lines of species 2-5 leaps turn back far more than steps
  landing alike, even counting only consonant landings; whether that is a rule for leaps or the
  inertia of steps in scales, these data cannot say. The "habit" of the habits study is to be read
  accordingly.
- Independence of the precepts (docs/fux/independence-study.md): every precept of species 1-4 has
  a witness (a line, usually Fux's own with one or two notes changed, that breaks it alone), except
  `fs.final-octave-or-unison`, which the first-species cadence rule already contains (an encoding
  redundancy). Fifth species: the three rhythm precepts untested (pitches varied only). The
  witnesses show the precepts allow leaps beyond the octave (a thirteenth): check whether Fux
  forbids them.
- Motives and imitation (docs/fux/motives-study.md): Fux's species solutions imitate the cantus
  (displaced 1-4 bars, straight or inverted, at any transposition) and repeat their own
  three-interval figures no more than counterpoints generated without any notion of either
  (percentiles 33-69% against the generator's, mostly about 50%; the 3-interval "imitations" found
  are short scalar runs). Not a habit in the species exercises; Fux teaches imitation after
  Exercitium III. An imitative mode for the generators would be our addition, to be labelled so.
- Habits are measured per role (counterpoint above or below) and with register and crossing
  (a tenth is not a third; a crossed third is not a third).
- Ranking by the most typical move alone gives far fewer leaps than Fux writes (6-19% against
  his 32% in first species): hence the sampling above.
- D8 bands checked against Fux's own cantus firmi ("Fux is the last word"): the leap band
  widened from 25-60% to 20-62% (Fig. 42's A has 20%, the G 62%); "turn after a rising fourth"
  is soft (Fux's G does not turn once); outlined sixths allowed when they arpeggiate a triad
  (Fux's G: G-C-E); length 9-14 accepted (Fux's C variant has 9; generator default 10-14); and
  Ewing's antepenultimate degree 1 or 3 (true of all Fux's) added. Approved by the owner,
  9 October 2026 (docs/fux/cantus-constraints-amendment.md); decision number to be assigned.
- Fifth species, two voices (`choices/florid.ts`): the audit now covers Fux's twelve florid
  solutions (his note legal at all 299 choices; first where free 74% with the full score vector,
  habits learnt on his florid lines with the weights fitted on species 1-4). The generator draws
  each bar's rhythm from Fux's own middle bars under the grammar his solutions keep (the opening
  half rest and minim; the cadence bar a held minim and a minim; a tie into a bar only after a
  minim on the half bar; after two crotchets and a minim, a tie, so that the melody does not
  "limp", pp. 80-81), then the pitches by beam search judged by the game's fifth-species rules
  (D82), with Fux's counsel of variety against lines rocking between two notes (p. 77). 24 of 24
  trials (six finals, cantus below and above) found a line with no error. Not yet: writing your
  own florid line in the lab (rhythm entry), a habits study of florid rhythm beyond bar patterns.
- Three voices written together (`generateTrio` in `choices/trio.ts`; Generators, step 3, "write
  two voices together over the cantus"): the cantus on the top, middle or bottom staff, moved by
  octaves to where Fux writes it there; both added voices searched bar by bar as pairs, in his
  registers for that staff (from his solutions with the cantus on the same staff), ranked by the
  three-voice habits (the chord's own habits counted once), judged by the three-voice rules.
  52 of 54 trials (six finals, three staves, three cantus each) found a clean pair; the two
  failures were G and C with the cantus in the bass, positions Fux does not write. Generated
  sonorities at the default variety (0.75): 3 8 37%, 3 5 36%, 3 6 9% (Fux 33%, 41%, 14%).
  The three-voice habit model gained the opening sonority (weight 0.59; it predicts his notes once
  the others are in), which keeps the generator from opening on a sixth over the final.
- Harmonic view (plan step 8; `choices/harmony.ts`, lab `Harmony.tsx`): a "harmonic view
  (modern)" toggle under three-voice scores (the generated trio, Fux's sixteen in the audit):
  figures above the bass, stacked, and a Roman numeral relative to the final (upper case major,
  lower case minor, ° diminished, 6 and 6/4 for inversions, in brackets where an incomplete chord
  leaves the root a guess). Labelled a later lens; never graded. Not yet in the game.
- Write your own (lab tab; `choices/hints.ts`, step 5 of the plan): write on one of Fux's cantus
  firmi or a generated one; at each note the errors it causes (the game's hint text and Fux's
  page), the number of legal pitches given the rest of the line, the note's rank, and on request
  the most Fux-like note (habits learnt without the exercise) beside Fux's own. The engine judges
  whole lines only, so a line being written is judged in the stretch of written bars around the
  note, the opening and ending rules waiting until the stretch reaches them; the note at the
  frontier of the writing is judged with its best continuation to the next downbeat (searched
  steps first), so that a passing note is not read as a last note. Writing Fux's own lines left
  to right, his note is legal at every step in all four species. `hintAt` / `legalCounts` are
  ready for the game.
- Difficulty (docs/fux/difficulty.md; `choices/difficulty.ts`): freedom per choice, log2 of the
  legal pitches with the rest of a good line in place. Fux's species tighten steadily (2.17 bits in
  first species, 1.67, 1.57, 0.89 in fourth, where 53% of choices are forced; fifth loosens again
  per note, 1.75, its rhythm not counted); within a species his
  order goes through the modes and is not one of difficulty (weak correlations of both signs). For
  the game: order generated practice by it. Shown in the lab's audit lists and summaries.
- Two-voice generator: when no error-free line exists it returns the one breaking the fewest
  rules (as the third voice does), marked in red in the score.

## Rules

- Fig. 110, bar 6 (and Figs. 169, 170, bar 6): an unmarked B repeats the B♭ of bar 5 in the same
  voice. The dataset reads B♮ (a chromatic step found nowhere else in Fux); B♭ is far more likely.
  Decide the reading before three or four voices are built. (Now item 7 of docs/fux/open-questions.md.)
- The hint "leap a minor sixth (upward)" (pp. 59-60): the Latin gives no direction ("per saltum
  Sextae minoris, (qui licitus est)"), and Fux leaps a minor sixth downward 8 times. Check the
  examples on p. 60 and reword if needed.
- Settled by D143: warnings no longer withhold the star, so Fux's Figs. 14, 37 and 39 can earn it; whether the crossing warning (D2) should go at all is still open.

## Basso continuo

- Assess first (prompt for an external survey was drafted in the session of October 2026);
  open questions: final chord with or without the third, organ or harpsichord, timing.

## Data

- Report the upstream defects listed in docs/fux/open-questions.md, and the B♮ readings of
  Figs. 110, 169, 170, bar 6 (see Rules above) once decided.
- Check Fig. 42's A cantus against 1725 p. 62.

## For Batch 4 — "What is the Gradus?" (owner, 9 October 2026)

- Open the section with Fux's line (owner's English): "I will not be deterred by the most passionate haters of study, nor by the depravity of the present time." To verify against the 1725 preface ("Ad lectorem") before use, and give the Latin beside it.
- Reception (owner's note): Leopold Mozart is said to have taught Wolfgang from the Gradus; J. S. Bach and Beethoven held it in great esteem; Haydn worked out each of its exercises; in translation it remains in use for teaching counterpoint. Source: Alfred Mann (tr., ed.), *The Study of Counterpoint from Johann Joseph Fux's Gradus ad Parnassum* (New York: Norton, 1943; rev. 1965) — the owner consulted the 34th printing of the paperback. Cite without page numbers unless verified.
