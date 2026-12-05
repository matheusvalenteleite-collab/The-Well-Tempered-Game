# Harpsichord gestures: handoff for a fresh session (d'Anglebert, 5 Dec 2026)

## The owner's verdict on the eight-gesture page (verbatim, relayed by CPE Bach; D1514)
Page: https://claude.ai/artifact/8B8nSpygskZkPkrVj5CXuY

> "B is improvement but sounds ought to be fine-tuned. This trill doesn't sound very musical yet. I think because all samples sound the same? I don't know. Can we improve our main trill?
> Mordent B is improvement.
> 1b trill is a nice idea and improvement.
> 3 Turn up B is great improvement.
> The slide ideas 4 B are improvement and in the right direction. They ought to have their musicality improved though. For example, the cheute, should it sound more like a sigh?
> Coulé 5b sounds like a good idea.
> Son coupé might be a good idea, I'm not sure. I didn't understand whether there's any significant difference between releasing tap and sliding sideways. If there isn't, we need to rethink what sliding sideways does on harpsichord to something else.
> Suspension is also an idea i'm not convinced of. I'm not sure if it worked nicely. Since there seems to be no musical difference here between simply playing the next note late, I think we ought to find something else for slow sideways movement to do. This is connected to my prior point about son coupé and sliding sideways. Instead of allowing for more sophisticated harpsichord playing, these sideway options have just been repeating what any player can do more simply. That was my impression. Same goes for the proposal about Inegalité. It's true that inegalité is an important feature of harpsichord playing, but is sideways the right way to implement it? And if so, can we do better? If not, can we think of alternatives?"

## What's built (developer view; all on dev)
- **Step 1 (approved by ear, D1500):** the trill and the mordent, written or free, on `MECH.thumbKeys`. The release worker turns this on for players.
- **Everything later, behind `MECH.keysMore`:** the turn (D1455), the slides (port de voix, cheute, coulé), the son coupé and the lean (D1458-D1459), and REPEAT's three ways (D1510). Fixes: D1511 and D1512. Layering: D1513. `keysMore` is on in the developer view only (`src/bench/new-mech.ts`). Promote a gesture only after the owner approves it by ear.
- **Tests:** `test/d1453-thumb-keys.test.ts` and `test/d1513-keys-layers.test.ts`.
- **Listening tools:** `tools/touch/listening-session/keys8-ab.cjs` (renders), `keys8-check.cjs` (machine checks) and `build-keys8-page.cjs`. Reuse them for the next page.

## Where the code lives
- **The trill:** `src/touch/thumb-keys.ts` is the driver; each turn of the thumb plucks the next note. `src/bench/game/thumb-keys-play.ts` `keysEvent` plays each note.
  - Every note is a fresh `self.touchNote(midi, now, HOLD_MAX, tone.v, {...play, legato: true})`, and the neighbours get `ornamentPlay(...)`.
  - That is likely why "all samples sound the same": each note has the same sample, velocity and pluck, and the previous note is stopped 12 ms later.
  - Things to try:
    - a slight variation of attack or velocity per pluck, as a real jack and quill give;
    - letting the previous string ring under the next instead of stopping it, as on a real harpsichord, where the damper falls only as the key rises;
    - a quieter release noise on the fast notes.
- **The slides:** `src/bench/slide-sound.ts` `keysGesture` names and times the port de voix, cheute and coulé. `src/bench/game/slides.ts` plays them. For a cheute "more like a sigh", try a longer appoggiatura on the upper note leaning into the main note: the timing and the release overlap, not loudness.
- **Sideways:** `keysSide` in `thumb-keys-play.ts`, called from `src/bench/game/touch-input.ts`.
- **REPEAT's ways:** `src/bench/proto-game.ts`: `pressRepeat`, `repeatWays`, `repeatFrees` and `repeatPlain`.

## My view: what sideways could do that a tap cannot
The owner is right that a cut and a lean only re-time a note, which a release or a late tap already does. Sideways should instead reach a resource of the instrument that tapping cannot.

The best candidate is **the other manual**. A harpsichordist changes manuals mid-phrase, for an echo or for a solo line against the accompaniment; it is period practice, and the hand moves sideways, from one keyboard to the other, to do it. A sway of the thumb could move the player's line to the second manual: a different stop or colour (for example the lute or buff stop, or a single 8' against the coupled 8'+8'). It would take effect on the next strike, never mid-note, as a real player can. It adds no notes and is not tied to the score. It does touch the "no loudness on the harpsichord" wall: a manual change shifts colour and somewhat level, in steps, not continuously. So ask the owner first, with a listening page.

The second candidate is **spreading a chord** (arpeggiando). A slow sway as the player strikes, where the game's voices sound together with the player's note, would spread those simultaneous notes, the bass first, at the sway's speed. That is the harpsichordist's main expressive resource on a sustained chord. The notes are the print's own; only their onsets are spread.

Inégalité belongs to the rhythm of a whole passage, not to a single note's gesture. It may fit better as one of REPEAT's ways (inégal on the repeat) than as a sway.

## Next step (fresh session)
1. Improve the main trill's musicality, then the slides (the cheute as a sigh). Build a listening page and machine-check it.
2. Propose the new sideways (the manual change, the spread chord) to the owner as prototypes or short clips before building.
3. Step 3 (doubles) still waits for the owner.

Free decision numbers: D1515-D1519, then a new block from docs/decisions/BLOCKS.md.
