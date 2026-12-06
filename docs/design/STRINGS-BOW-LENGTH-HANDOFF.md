# Strings: the bow's length — handoff (Pisendel, 5 Dec)

**Built (developer view only, nothing to players; D1520).** A held bow now has a length: about 8 seconds at a medium level, halved for every 6 dB louder, kept between 2.5 and 20 seconds (`BOW_LENGTH`, `bowUseRate` in src/touch/bow.ts). The share used is a plain field (`BowHand.used` in src/bench/bowing.ts), refilled by any bow change. Modes (`BOW_LENGTH.mode`):
- "endless": as before, the bow never turns.
- "a": the bow turns quietly on the next note once it is used up.
- "b", the default in the developer view: once 60% is used, the bow turns at the first natural spot (a leap of a fourth or more, a note after a longer one, a note on a beat), and it is forced at 100%.

A turn adds no note and re-strikes nothing. It is a quiet bow change on the next written note, and it never makes a note softer. Tests: test/d1520-bow-length.test.ts. Tools: tools/touch/strings-free/render-bowlen.sh and check_bowlen.py.

**The page (awaiting the owner's ear):** https://claude.ai/artifact/8R9SA8LoCmLVX34dnaXWbh compares endless, A and B on Invention 1 (violin) and Fugue I/4 (cello). It was machine-checked and every check passed: B's 8 turns all fall on natural spots; 3 of A's 5 fall on none.

**Next step.**
1. If the owner approves B, ship it to players as the strings' easy layer. It rides on the free bow (MECH.freeBow), which is off for players today, so it ships with that.
2. If he prefers A or endless, set `BOW_LENGTH.mode`.
3. After that comes the advanced layer: the bow meter plus the tap-and-hold fade, which are one idea. See docs/reports/STRINGS-CONTINUOUS-BOW.md, sections 6 and 7. One ruling is needed from the owner first: whether the player's own bass line may die away when held still (I propose a floor).

Next free decision numbers in this block: D1521–D1529.

## OWNER'S VERDICT ON THE endless/A/B PAGE (5 Dec, relayed by CPE Bach after Pisendel stopped; D1521)
"Tell Pisandel and his people that I couldn't hear any difference between the three samples (endless, a, and b). I think the whole bowing sound effect is too shy or inaudible, and must be worked on so that it is more sophisticated, leading to a clearer musical experience."
Next strings session, first job: make the bow itself audible and characterful (the bite of a stroke, an audible but not ugly bow change, moving bow vs resting bow), tied to the tap-and-hold idea (report section 7). Diagnose first why the turns were inaudible though every machine check passed. The next page must prove by machine that its versions differ by a margin a listener would hear, not merely measurably (MISSES, 5 Dec). Open ruling for the owner from Pisendel: may the player's own bass line die away when held still (he proposes a floor so the bass stays).

## Pisendel 2 (strings, audible bow): diagnosis and plan; stopped at compaction, nothing built (5 Dec)

**Why the turns were inaudible though every check passed.** A turn at `aud` 0.5 (`bowChangeShape` in src/touch/bow.ts, `bowCmd` "change" in src/touch/chip/sampled-note.ts) is a dip of about 5 dB lasting about 15 ms, with a 0.6 dB accent and no change of timbre. It falls exactly on a new note's onset, so the note's own attack masks it. The checker (check_bowlen.py) took the deepest 5 ms window on the solo render and asked for 3 dB. An extreme value over 5 ms rewards a dip far too short to hear, and the check never looked at the mix. All three clips also used a moving bow, so there was never a resting bow to contrast with.

**Planned design (developer view, MECH.freeBow only):**
- (a) **A real bite.** At a stroke start or a bow change, start a fresh source of the ff (or mf) sample from its onset, the way `spiccAt` does in sampled-note.ts: about 5 ms rise, about 60 ms hold, then 100 ms into the sustain, about +2.5–3 dB. Optionally add a little rosin noise, band-limited to 4 kHz or below so it passes the hiss check. Today's bite only crossfades to the ff layer's sustain, so it has no attack at all.
- (b) **A bow change you can hear.** A smooth dip of about 12 dB lasting 40–50 ms, followed by the fresh bite. Raise the floor of `turnAudibility`, so that even a quick turn is heard.
- (c) **Tap-and-hold (report §7 (i)).** A still thumb plays one stroke of natural length, then the note rings off (bow lifted): over about 0.6–1 s on the violin, longer on the cello. A moving thumb sustains, fuller.
- (d) **The bass floor (decided by the owner, record as D1522).** When the player's line is the lowest voice, a still note thins only to about −9/−10 dB and never dies.

**Planned page and checks.** The page compares old and new for each of: the bite; the bow change and turns; still vs moving bow (the level at the ends of long notes); and a held bass with its floor. For each claimed difference, it measures the depth and duration of the change at the bow change against the note body, both solo and in the mix, and shows the margin on the page (suggested bar: at least 6 dB and 30 ms solo, at least 4 dB in the mix). Anything below the bar is not sent. The usual checks also apply: note counts, clear notes, masking and hiss. Render with tools/touch/strings-free/render-bowlen.sh. For a still thumb (tap-and-hold), leave out BOWLINE_PASS and BOWLINE_GEST.

D1522–D1529 are still unused. The next strings session starts from this plan.

## Pisendel 3 (strings, audible bow): (a)-(d) built in the developer view, no page yet; stopped at compaction (5 Dec)

**Built and pushed (D1522-D1526, all full checks green):** every piece sits behind `AUDIBLE_BOW` in src/touch/bow.ts (`on: false` gives the old free bow; renders of the old version set it through PRE, e.g. `PRE='(await import("/src/touch/bow.ts")).AUDIBLE_BOW.on=false'`; check the PRE syntax in render.cjs).
- (a) Bite, D1523: `biteAt` in src/touch/chip/sampled-note.ts, a fresh ff onset (5/60/100 ms, +1 dB) on "bite", on "lifted" set-down and after every change.
- (b) Change, D1524: `freeChangeShape(aud)` dip of 10-15 dB, held 16-28 ms, then the bite (sampled-note.ts bowCmd, only when `bowDyn` is set, i.e. the free bow).
- (c) Still bow rings off, D1525 (FreeBowLevel.step); restart bite, D1526 (BowHand.apply, `rung`).
- (d) Bass floor, D1522: FreeBowLevel/BowHand take `bass`; touch-input.ts and render.cjs pass "lowest voice".
- test/d1470-free-bow.test.ts updated: ring-off, bass floor, old behaviour with `on=false`.

**Not done: the A/B page (Job 2) and its machine checks (Job 3).** Render with tools/touch/listening-session/render.cjs (dev server on PORT 5300; see tools/touch/strings-free/render-bowlen.sh), old = PRE switch off:
1. Bite: cello wtc1f04 voice 4 bars 1-9, BOWLINE_PASS=div, BOWLINE_GEST=1, alone and in the mix.
2. Change and turns: same, PASS=conv (aud 1) and PASS=right (turns, aud 0.5); violin bwv772 voice 0 bars 1-7.
3. Still against moving: an upper line with long notes, no GEST (still thumb) old against new, plus new with GEST.
4. Held bass: voice 4 still. Old −8 dB against new −10 dB is too small to claim; present "new without the floor (rings off) / new with the floor", old for reference.
Checks to print on the page: note counts per clip, each part alone clear (fundamental at the written pitch, low noise), no masking, and for each claimed difference a margin over ≥ 30 ms windows (the dip ≥ 6 dB solo and ≥ 4 dB in the mix; the bite's level and high-band energy over 60 ms; the level at the ends of long notes). Drop any clip whose margin isn't plainly audible. Existing checkers: tools/touch/strings-free/check*.py, page-data.py, encode*.sh.

## Pisendel 4 (strings, audible bow): measured, refined (D1527-D1529), the A/B page made (5 Dec)

**Judged by measurement (sessions cannot hear), refined, all still developer view behind `AUDIBLE_BOW.on`:**
- D1527: the change's dip held 30/42 ms (was 16/28: only 17 ms at 6 dB under, too short to hear in the mix); a still bow's ringing note darkens as a free string does (BowCmd "ring", lowpass down to 2.5 × the pitch; upper lines only).
- D1528: the bite follows the note's vibrato/muffle/detune (no beating).
- D1529: a note given way from a rung-off bow (OutBow.rested) starts afresh at 0 dB with a bite, not at the dying level (the old way: notes up to 18 dB under). Fixed in bench/game/touch-input.ts AND render.cjs; render.cjs's bass test also counted standIn's added line (now `n0 - 1`).
- Musical judgement: a baroque player's change is a small softness, not a gap; a stopped bow lets the string ring and darken briefly, then it is silent; the bass is bowed through (continuo never dies). Those are what the model now does.

**Page tools:** tools/touch/strings-audible/render.sh (clips change, violin, lifted, still, bass; O = AUDIBLE_BOW off, N = on, M = moving thumb, F = no bass floor), check.py (margins: dip ≥ 6 dB/30 ms alone, ≥ 4 dB mix; ends of long notes; starts ≥ −3 dB; masking; notes identical), encode.sh and page-data.py. render.cjs SKIPS keys whose .json exists: delete before re-rendering; restart vite after source edits.

**Not done:** a test for the touch-input rested start (source grep via test/*-src.ts); the owner's verdict; nothing ships until he has listened.

**Page:** https://claude.ai/artifact/SNhFfvDUmRUJAsbpRni1tC (change, violin alone, still O/N/M, bass O/N/F; lifted dropped: −3.6 dB, below the bar).

**OWNER'S VERDICT (5 Dec, direct to Pisendel 4):** "audible bow much better now." Still top line: C (moving thumb) promising but "a bit shaky, the bowing not smooth enough in the sampled audio"; improve that before any playable prototype. Bass held still: B (the floor) a good conservative idea for beginners; wants an analogue of B for top lines held still: tap-and-hold sounds the music, but less beautifully than playing with the horizontals (sways). Next: (1) find and smooth C's shake (level/vibrato steps from the thumb's motion? layer crossfades?); (2) a floor for upper lines held still (no ring-off to silence; a plainer, flatter sustain), then a page C-smooth vs C and still-with-floor vs moving.

## Pisendel 4, second round: smoother moving bow, floor for still top lines (D1560-D1563, 5 Dec)

**Built (developer view, behind `AUDIBLE_BOW`):** D1560 a sway's turn inside a held note is seamless (`inNote`: a 3 dB dip, no bite; sampled-note.ts/damping.ts); D1561 FreeBowLevel holds the level `levelHoldS` (0.18 s) through a turn; D1562 a top line held still falls to a floor, not to silence (`topFloor`); D1563 a change read later than `joinLateMs` (80 ms) after a note began (the join, and the first stroke on a carried bow, src/bench/bowing.ts) is seamless: this removed the sharp ~20 dB V 0.28 s into joined notes after a slow start. Tests in test/d1470-free-bow.test.ts.

**Measured** (tools/touch/strings-audible, clip `smooth`, Fugue I/4 bars 14-22, voice 0; S still/ring-off, T still/floor, C moving/old, D moving/new): sudden dips (≥ 6 dB for 30 ms under the local level) C 20, D 0; level-step p90 4.8 → 1.6 dB; in the mix D 8.6 dB fuller at C's dips at the line's own pitch; floor: S's ends 38 dB under T's alone, 5.9 dB in the mix. Masking and note counts OK. (The dip measure uses the LOCAL level so the gesture's slow swell does not count as shake.)

**Page (awaiting the owner's ear):** https://claude.ai/artifact/VkdHCkujyF7GUyr4iV2NJm. Next after his verdict: a playable prototype of the moving bow; T is the beginner's tap-and-hold for top lines.
