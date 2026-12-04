# Player ornaments: why they are slow, and why they can't repeat (findings, 4 Dec 2026)

**For the owner (plain English):**
- Both of your observations are real, and both come from one design: the game waits to *see* a finished gesture (two or three quick legs, then a 50 ms stop) before it plays anything.
- So a mordent can never sound at the note's start: the plain note sounds first, the ornament comes about 150-400 ms later, and it is built from that moment to the note's end.
- Ornament, release, ornament again is impossible because the gesture reader lives and dies with one touch on one note, and decides only once per touch.
- Three ways out are in section C. My pick is Option 1 (read at once, per touch, re-armed after each ornament); it is a medium job.
- **You decide:** whether an ornament may *replace* the plain note's start (the note is then re-struck as the ornament), or only follow it; and whether to hear a listening page with A/B clips of Option 1.

Nothing in `src/` was changed. Line numbers are for dev at commit 29508de.

## A. How an ornament gesture is recognised today, and where the delay comes from

**The reader.** `ShakeReader` (`src/touch/free-ornament.ts:111`) follows one thumb along the bar. It cuts the movement into *legs*: a leg ends when the thumb reverses by the reach (`:187-190`) or stops for `STALL_MS` = 50 ms (`:35`, `closeAtRest` `:234`). A leg counts only if it is long enough (reach = max(3 px, 0.15 row), `:79`), steep (along ≥ 1.5 × across, `steepLeg` `:222`) and quick (at most `Lm` = 0.3 beat, clamped 90-220 ms, `:81`; slower legs are dropped and everything before them forgotten, `:271-274`).

**What it decides, and when** (`counted`, `:247-296`):
- Two counted legs → a two-leg form (mordent if down first, up first = Pralltriller/Schneller). Decided only when the *second* leg has ended, i.e. at the second reversal or 50 ms after the thumb stops (`:281-287`).
- Three legs, mean leg ≤ `Lt` (0.2 beat, 70-160 ms) → trill (`:288-294`).
- The first leg must begin within `S` of the landing (0.6 beat, 180-500 ms, `:83`) or the two-leg form is called "late" (the turn after the note).

**Where it is wired.** Written ornaments: `play.ts:309-331` makes a `ShakeReader` at the strike; `ornamentShake`/`ornamentLegs` (`proto-game.ts:1428`, `game/ornaments.ts:17-46`) start the ornament only after a leg has turned back, two legs, or one clear stopped leg (`ornaments.ts:26`). Free ornaments: `freeShake` (`proto-game.ts:1458`) feeds the reader on every move; `freeGesture` (`ornaments.ts:79`) turns its verdict into `freeOrnament` (`:100`), which builds the notes with `freeOrnamentParts` (`ornament-play.ts:275`) **from the current time `t` to the note's end**, and `soundParts` (`ornaments.ts:129`) stops the plain note and plays them. Each frame `shakeFrames` (`proto-game.ts:1543-1550`) ticks the reader so a stopped leg can close.

**Where the delay comes from (all stacked):**
1. The gesture must *finish* before anything sounds: two legs of 90-220 ms each at most, plus the 50 ms rest to close the last leg. Realistically 150-400 ms after the landing; a trill needs three legs.
2. The plain main note has already sounded at the strike (`play.ts:337`; `ornaments.ts:114`). The ornament then *replaces* it mid-note (`soundParts` stops the sounds, `:143`).
3. The ornament is realised from `t` onward (`ornament-play.ts:275`, `from`), so a mordent "at the start" actually begins late, and a short note may have no room left (`until - from < q/8` returns nothing, `:276`).
4. On a phone, slides wait a further `slideConfirmMs` (60 ms; `proto-game.ts:1555`, `mechanics.ts:151`) so a shake is not mistaken for a slide.

**Why a mordent at a note's start is hard or impossible:**
- The first leg is measured from the landing point, and the thumb has to go *down* a clear 3 px or more within the quick-leg limits, then come back. The settling roll of a thumb that has just landed is the same size and speed as a tiny mordent, which is why the thresholds are tight and a slow or small first leg is dropped (`:271-274`).
- `freeReadable` (`ornaments.ts:49-76`) refuses the note altogether when it is: a note with a written ornament, a chord, a run's non-final note, a note riders follow, a note not yet judged "hit", or too short (needs ≥ 2 × 50 ms + two ornament units, `:75`). Fast passages are therefore mostly excluded; a mordent at the start of a short note is impossible by rule.
- Because the verdict comes only after the gesture is complete, the ornament can only begin after the note's start; the "start" mordent is therefore a late mordent.

## B. Why ornament, release, ornament again is impossible

1. **One reader per touch, one verdict.** The reader is stored on the held touch (`Held.free`, `held.ts:63`) and created for one note index (`proto-game.ts:1462`). Once it has decided, `kind` is set and never cleared; the two-leg branch is guarded by `!this.kind` (`free-ornament.ts:281`) and the trill branch by `kind !== "trill"` (`:288`). A second mordent on the same touch is just more legs appended to the same list.
2. **A lift destroys it.** `up` (`touch-input.ts:303`) deletes the held touch (`:310`), and with it the reader. Nothing remembers that the note was ornamented.
3. **A new touch on the same note is not an ornament candidate.** `freeReadable` requires the touch's note to be "hit" (`ornaments.ts:61`) and the thumb to be the one that struck it. A re-landing on a note just struck is ignored as a "double" (`touch-input.ts:105-109`, `MECH.doubleMs`), and a later one is judged as a stray or the next note (`:114`). So the second ornament has no touch to ride on.
4. **The lift ends the sounds.** The main note is cut when the touch lets go (`held.sounds`, `touch-input.ts:303-381`), so there is nothing left to ornament.

**What would have to change:** (a) the reader must re-arm after each decided ornament on the same touch (reset `kind`, `legs`, `form` and start a fresh reference at the thumb's current position); (b) a re-landing of the same thumb on a note it has just released, within its written length, must count as *an ornament onto that note* (an ornament-only strike, played from the note's own pitch) instead of a double or a stray; (c) the note's judging must stay as it is (as today, D338: ornaments earn nothing and never change the verdict).

## C. Options (all keep: legato = passing a note thumb to thumb; no words or tags drawn; hit-tests at 932×430 and 667×375; nothing added to the score)

### Option 1 - Read as the thumb moves, re-arm after every ornament (**recommended**)
- **How:** keep the contour reader but make it *incremental* and *repeatable*. A first quick leg of the right size (down = mordent, up = Pralltriller) sounds at once as an *ornament-in-progress*: the note below (or above) sounds the moment the first leg passes the reach; the return leg gives the main note back. A second leg turned back before the first ended can promote it to a trill (the notes already sounded stay). After the ornament ends (thumb at rest 50 ms, or the ornament's notes done) the reader re-arms from the thumb's current spot, so a second ornament, and a third, can follow on the same touch.
- **Lift and re-land:** a same-thumb landing on the same note within its length plays an ornament onto it (the note re-struck as the ornament's first note), with no judging change.
- **Cost:** medium. Touches `free-ornament.ts` (state reset, an "early" verdict) and `ornaments.ts`/`proto-game.ts` (sound the first leg as it happens; `freeOrnamentParts` takes a short form). The trill's existing "goes on while the thumb shakes" machinery (`trillStep`, `ornaments.ts:154`) already shows how.
- **Risk:** medium. The very reason the thresholds are tight is the landing roll and the slide guard (D353, D369): reading earlier will fire on some rolls. Mitigations: keep the reach and steepness, apply the early read only after the strike has settled (first leg beginning ≥ 20-30 ms after the landing), and only on notes `freeReadable` already allows. Needs the full test tier and the thumb-reach and selection-overlap checks.
- **What the owner must hear to approve:** an A/B page of the same eight notes: (A) today, (B) Option 1, with mordents placed at the start, in the middle, after a lift; a trill started at once; a plain tap and a slow slide that must stay plain. The machine check first (CLAUDE.md): each clip has its ornament notes, nothing masked, B differs from A where it claims to.

### Option 2 - A per-note ornament "lane" with the second thumb
- **How:** the held note keeps its own pitch; a tiny tap of the *other* thumb on the same bar (or a quick nudge of the first thumb up/down) fires the ornament at once, a whole ornament by one stroke (down = mordent, up = Pralltriller, quick second tap = trill). Allowed any time during the note, including after a release.
- **Cost:** medium-large (new touch handling and tests; interacts with legato hand-over and the prepared-thumb logic, D334, D364).
- **Risk:** high. Legato *is* passing a note from thumb to thumb, so a second thumb on the same note's bar collides with hand-overs and with the hold-over appoggiatura (D364). Could make legato fail on ornamented passages. Would need to be tried in the lab first.
- **To approve he must hear:** the same page plus a legato passage with an ornament in the middle, to be sure the hand-over still joins.

### Option 3 - Pre-arm by landing style (a decision at the strike)
- **How:** a landing that slides in a few pixels downward before the strike is judged (a "grace landing", the way a pianist's finger rolls onto the key) strikes the note *as* the ornament's first note. No waiting at all, because the choice is made at the landing; a mid-note and after-release ornament uses Option 1's re-arm.
- **Cost:** large. It needs new landing judging (the landing is judged at strike, D331-D334) and carries the biggest retraining burden: the player must learn a new landing.
- **Risk:** high: the landing area is already crowded (doubles, strays, prepared thumbs, slide-ins D488), and each addition has cost a regression before.
- **To approve he must hear:** that a normal landing never changes by accident, and the ornamented start sounds like a real ornament, not a stray.

**Recommendation:** Option 1. It answers both observations (start of a note; repeats), keeps legato intact, adds nothing drawn, and reuses the trill machinery. Option 3's idea can be added later on top if starts still feel late.

## D. Open questions for the owner
1. May an ornament *replace* the plain note's start (the note is re-struck as the ornament's first note, a few ms later), or only follow the plain note? Replacing is what makes a "mordent at the start" real; following is safer.
2. Short notes: today too short = no ornament. Accept shorter ones (the ornament squeezed to fit, as the print's own fast mordents are), or keep the rule?
3. Is an ornament after a lift meant to be a *re-strike* (a new attack) or should a release followed by a shake just play the ornament softly onto a ringing note? A harp or lute would re-pluck; a bow instrument would not (D1108).
