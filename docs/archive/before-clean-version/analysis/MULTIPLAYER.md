# Multiplayer for The Well-Tempered Game: a short analysis

Written 6 Dec 2026. Plain-English view; nothing here is built or decided.

## What the game already gives us
- A piece is a set of separate voices. One voice is "yours"; the rest are played by the game. Taking a second voice as a human is therefore a natural extension, not a new idea.
- Every piece is a fixed, timed score. All timing runs on one Web Audio clock, and the game already judges your taps against it.
- The game already saves each performance ("takes": the player's voice as played) and can export it. That is most of what an asynchronous mode needs.
- The site is static (GitHub Pages). There is no server of our own and none is wanted.

## 1. Five shapes

| # | Shape | What it feels like | Pieces that suit it |
|---|---|---|---|
| A | **Two players, one phone** | Two people share one sideways phone, one thumb each (or one player per pad). Each takes one voice, or one hand of a two-voice piece. Close, silly, intimate. | Two-part Inventions; the two-voice sections of the preludes (hands). Too cramped for three voices. |
| B | **Pass-and-play** | Same phone, taken in turns: you play the soprano, hand it over, your friend plays the alto against your recorded take. Every round is one voice added. | Any fugue; best for 3-4 voice fugues, one voice per person per round. |
| C | **Two phones, live duet/trio** | Each friend holds their own phone and takes a different voice of the same piece. Each phone plays the other voices as usual, so the sound is complete even if the link drops. You see the other's hits and hear their notes. | Fugues with 3-4 voices, Inventions, Sinfonias, the trio sonatas. The most "game-like" form. |
| D | **Asynchronous: play against a friend's line** | Record your voice, send a link, the friend takes another voice and plays against your take. No clock sync needed. Can chain into a whole fugue built by friends over days. | Everything; strongest for the 48 fugues. |
| E | **Teacher and student** | The teacher's phone shows the piece and the student's results (or teacher plays the other voice live). Fits the owner's own teaching and counterpoint use. | Inventions, chorales, Art of Fugue; the BASICS lessons. |

## 2. Feasibility on a static site

**The key idea for live play (C, E).** Phones do not need to share a clock in real time. Both start the piece at an agreed moment, then each phone judges only its own thumbs against its own clock. The other player's notes would arrive as "he played note N at time T" messages. Because the piece is fixed, a delay of 50-150 ms in hearing a partner's note is less critical than it sounds: the partner's voice is already known to every phone. The other phone could simply play that voice from the score, as the game does today, and use the partner's real playing only for shading (when his taps are early, late, or missing) and for the score.

**Connecting two phones.** WebRTC data channel, phone to phone, no server for the music itself. It still needs a small "introduction" step:
- Scan a QR code or paste a short code: phone A shows a code, phone B scans it and shows a reply code, A scans that. No server at all (manual signalling). Clumsy but free and works on any static host.
- Or use a free signalling service (e.g. PeerJS cloud, a free tier of a hosted relay). Smoother, but an outside party the owner would be depending on, and it can disappear.
- Home or school wifi is fine. Some mobile networks block direct links; a relay (TURN) would then be needed, and that costs money.

**Latency.** A data message between phones on the same wifi is typically 10-40 ms; over mobile data 50-150 ms. Bluetooth headphones add their own 100-200 ms (the game already warns about this). Starting both phones together is the real problem: use a countdown agreed over the link, with each phone starting at its own clock plus a measured round trip.

| Shape | Needs network | Reuses | Needs changing | Size |
|---|---|---|---|---|
| A. One phone, two players | No | Voice choice, pads, scoring | A second "player" slot in the scoring and screen; thumbs of two people on one 667x375 phone; split the pad | **Small-medium** |
| B. Pass-and-play | No | Takes (saved performance), the mixer for "my fugue" | A screen that says whose turn; play a saved take as one of the "other" voices | **Small** |
| C. Two phones live | WebRTC + pairing | Clock, voice choice, takes, scoring | Pairing screen, a start handshake, message format, two scores, what to do if the link drops | **Large** |
| D. Asynchronous | A link only (or none: a file) | Takes, their export, the mixer | A way to send a take (link with the notes packed in, or a file the friend loads); import and use as a voice | **Small-medium** |
| E. Teacher/student | WebRTC (live) or links (later) | As C and D | A teacher view; results sent back | **Medium-large** live; **small** if built on D |

Note: a take is only the notes the player played, with timing and touch; it contains no audio, so it is tiny and fits in a URL or a file.

## 3. Conflicts with the owner's rules

| Rule | Effect |
|---|---|
| Never add notes | No conflict. Each person plays only notes of the score. A partner's take, replayed as a voice, is that voice as the partner played it, not added notes. Careful with "improvised" extras: the existing "player adds passing notes" trial (harpsichord only) should be off in multiplayer. |
| Loudness never tied to score | Needs care. A competitive mode tempts "the winner is louder" or "the loser is quieter". Keep each player's loudness free (their own gestures) and never raise or lower a voice for ranking. The bass stays audible whoever takes it. |
| Thumb reach at 932x430 and 667x375 | Real problem for A: two people on one phone means four thumbs on a phone sized for two. Possible only with the pad rearranged and likely only on the larger phone. C, D, E have no problem: one player per phone as now. |
| No words drawn in play | Rules out "PLAYER 2 ENTERS", "WINNER", ready/countdown text during the piece. Whose turn and who is who must be shown by colour and place (as voices already are), and any text kept to the screens before and after the piece. |
| Legato = passing a note between thumbs | A stays compatible only if each person keeps both thumbs; if a thumb is shared, legato gestures are lost. In C, D, E nothing changes. |
| Other standing rules | No strobe (avoid flash cues for sync). Listening pages and "no sound change without the owner's ear" apply to any new balance when a voice is a human take. |

## 4. Recommendation

Prototype **D, with B built in (take-and-pass, asynchronous)** first. It reuses the saved takes the game already has, needs no server, no pairing and no clock sync, and breaks none of the owner's rules; the work is mostly a way to send a take (a link or a file) and to play it as one of the other voices. It is also the cheapest honest test of whether people like hearing a friend's voice in the fugue, which the live modes depend on. If it works, **C (two phones, live)** is the natural next step: it adds the pairing and start handshake, but the music, the scoring and the voice choice stay as they are. Leave **A (one phone, two players)** for last or drop it; thumb reach is the problem.
