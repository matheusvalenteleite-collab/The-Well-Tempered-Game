# Two phones, one piece, live: viability (shape C)

Written 6 Dec 2026. Plain English; nothing here is built or decided. Builds on docs/analysis/MULTIPLAYER.md.

## 1. Verdict

**Viable, and cheaper than it looks, if we keep one design choice: each phone keeps playing the whole piece from the score on its own clock, and the link carries only small "he tapped here" messages.** The music never depends on the link, so a bad link costs shading, not sound. No server of our own is needed.

| Setting | Verdict |
|---|---|
| Same wifi (home, school) | Good. Messages arrive in 10-40 ms. The recommended setting. |
| Mobile data | Works for most pairs; some carriers block direct phone-to-phone links (then it fails, or needs a paid relay). 50-150 ms messages. Acceptable because the score already holds the partner's notes. |
| Bluetooth headphones | Playable but each phone adds its own 100-200 ms delay, different per phone. The two friends would hear each other's room differently. Fine if both wear the same kind or both use speakers/wired; otherwise warn, as the game already does. |
| Both in the same room, speakers | Works, but two phones sounding the same piece together is a muddle: use headphones each. |

The reason it is viable: the game already runs everything on one Web Audio clock (`src/audio/engine.ts` uses `ctx.currentTime` for all scheduling and for judging taps), and the piece is a fixed score. Two phones that start the same piece at the same wall-clock moment stay together by themselves (see drift below).

## 2. The hard problems

**Pairing the phones**

| Option | Cost | Risk |
|---|---|---|
| QR code / short code both ways (manual WebRTC handshake) | Free, no outside party | Clumsy: two scans, and the camera permission on both phones. Needs a QR reader and scanner library (small). Works on any static host. |
| Free signalling service (PeerJS cloud, or a public WebRTC broker) | Free | Smoothest (type a 4-letter code). An outside party that can vanish or throttle; a code typed by strangers can collide. Pre-agree a fallback to QR. |
| Tiny paid relay (TURN/signalling, e.g. a small hosted service) | A few dollars a month at our scale | Needed only when mobile networks block direct links. A paid account and a key to look after, against the "no server" wish. |

Recommendation: ship with the QR/code route first (nothing to run), add the free service as a convenience, and only pay for a relay if testing shows real failures.

**Starting together.** Phone A sends "start in 3 seconds" plus its own clock reading; B answers; they measure round trip (a few quick ping-pongs, take the shortest) and each computes the same moment on its own audio clock. Aim: within about 20-30 ms. Counting in is shown by the existing pre-roll, not words.

**Staying together over 5 minutes.** Phone clocks are accurate to roughly 50 parts per million, so drift over 5 minutes is at most about 15 ms: small next to the other uncertainties. A light re-check every 30 seconds (same ping-pong) corrects it anyway. The real risk is not drift but a phone that is paused (screen locks, tab hidden); see below.

**What the player hears of the partner.** Two choices:

| Choice | Pros | Cons |
|---|---|---|
| Partner's real notes, sent live and played on arrival | Feels truly live; the friend's slips and rubato are heard | Arrives 10-150 ms late, so it lands off the beat against your own voice; one lost message is a hole; sound differs between phones |
| **Score's notes, shaded by the partner's playing (recommended)** | Always complete, always on the beat; the owner's "whole works only" rule is kept trivially; a drop-out is invisible | You hear the partner's expression (loudness, touch, how early or late) but not an exact take of it |

Compromise: play the score note on schedule, and apply the partner's message to it a moment later (loudness, articulation, small timing nudge within a limit). This is the same data a saved "take" already holds.

**Link drops mid-piece.** The partner's voice falls back to plain score playing (as when no friend is there) and the piece goes on. When the link returns, the shading resumes. Nothing is drawn; a small colour change in the partner's voice marker is enough. Scores are kept per phone.

**iPhone vs Android**

| Issue | iPhone Safari | Android Chrome |
|---|---|---|
| WebRTC data channels | Work (iOS 11+), but background tabs die quickly | Work well |
| Audio unlock | Needs a tap to start audio; the game already does this at the first gesture. Silent switch can mute sound on older iOS | Same tap rule, no switch problem |
| Screen sleep | Locking the screen stops audio and the link. Wake Lock API works on iOS 16.4+ (not found in the game yet: needs adding) | Wake Lock works |
| Direct link through restrictive networks | Same limits both sides | Same |
| Pairing by QR | Camera permission prompt; fine | Fine |

Mixed pairs (one iPhone, one Android) are the likeliest trouble and must be tested.

## 3. What it would cost to build

| Step | Builder-days |
|---|---|
| 1. **Sync prototype** (see below) | 1-2 |
| 2. Link layer: WebRTC data channel, message format (note index, time, loudness, touch), heartbeat, drop and reconnect | 2 |
| 3. Pairing screen: QR/code route, then free-service route; screens before the piece only | 2-3 |
| 4. Voice assignment: choose which voice each friend takes; the other phone plays that voice from the score | 1 |
| 5. Shading: apply the partner's loudness and touch to the score voice, with limits | 2 |
| 6. Fallbacks: link drop, wake lock, hidden tab, iPhone audio quirks | 2 |
| 7. Two-phone testing (iPhone/Android, wifi/data, headphones), listening page for the owner | 3 |
| **Total** | **about 13-15 builder-days** (this matches "Large" in the overview) |

**First prototype (1-2 days, proves the hardest part).** A throwaway page, not in the game: two phones pair by code, count in, and each plays a metronome plus a fixed 30-second line from the score. A tester taps along on both; the page logs how far apart the two phones' clicks are (measured by recording both phones' sound with one microphone, or by the taps' timestamps against the shared start). Pass mark: within 30 ms on wifi and within 80 ms on data, for 5 minutes, with iPhone and Android in the pair. If this fails, stop; nothing else is worth building.

**Outside services:** STUN servers (Google's public ones): free. Signalling (PeerJS cloud or similar): free, no guarantee. TURN relay: paid, optional, only if needed. QR library: free, bundled. GitHub Pages stays as it is.

## 4. How it could fail as an experience even if the sync works

- **Silent partner problem.** With the score voice always playing, the friend may not notice whether the other person is there at all. If shading is too subtle, the second phone feels like a solo with a ghost. The owner's rule that the player's loudness gestures are free helps: bold gestures carry across.
- **Beginner drags the other.** A weak player's wrong taps or misses should not wreck the friend's piece; scoring stays per phone and nobody's score depends on the partner.
- **Setup friction.** Two scans, camera permissions, waiting for the other: if pairing takes over a minute, friends give up. The code route must be under 20 seconds.
- **Headphone mismatch.** One friend on Bluetooth, one not: their ears disagree about what is on the beat; it feels "off" and nobody knows why.
- **Phones in one room.** Without headphones, two phones playing the same piece at once is mush.
- **Dull voices.** Pairing a friend with an inner voice nobody enjoys. Only offer voices that are good to play (the existing rule: no dull lines as the player's part).
- **Fugue length.** Five minutes with a locked screen or incoming call is easy to break; there is no pause that keeps two people together.

## 5. Rule conflicts

| Rule | Effect |
|---|---|
| Never add notes | No conflict: both phones play only score notes. Turn off the harpsichord "player adds passing notes" trial in a live pair. |
| No words drawn in play | The count-in, whose voice is whose, "partner connected/lost" must be colour, position and sound only. Words only on the pairing screen and results. |
| Loudness never tied to the score | Keep partner shading to the partner's own gestures (free). Never lower a voice because the partner played badly or because of ranking; keep the bass audible whoever takes it. No "who is winning" loudness. |
| Thumb reach (932x430, 667x375) | No change: one player per phone, as today. Pairing screens (QR view, code entry) must be tested at both sizes. |
| No strobe | Do not use flashes for sync cues; use the existing pre-roll. |
| No sound change without the owner listening | Any new balance when a voice is shaded by a partner needs a listening page, checked by machine first. |
| Nothing hidden behind a settings switch | The mode needs a visible entry point (for example on the piece card), with its exact path given to the owner. |

## Recommendation

Build the 1-2 day sync prototype first; it decides everything. If it passes, build C as "score plays, partner's playing shades it", on wifi, with QR pairing, for fugues and inventions only. Do the asynchronous take-sharing mode (D in the overview) in parallel or first: it tests whether people enjoy a friend's voice at all, at a fraction of the cost.
