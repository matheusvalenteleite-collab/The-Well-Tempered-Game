# Rate your experience: design note (D1740)

**Owner's ask (5 Dec 2026):** after a piece played to the end, 1 to 5 stars on the score screen, logged "somewhere handled by the feedback people".

## The constraint
The game is a static GitHub Pages site: no server, no database, no inbox. The only existing outward paths are (a) the Sound Lab's pre-filled GitHub new-issue link (`src/bench/soundlab/notes.ts`; needs a GitHub account), (b) COPY REPORT to the clipboard (D259), and (c) files the player saves or shares (takes, `saveFile`/`sendTake`). Nothing sends anything by itself, so a rating cannot reach the coordinator unless a service is added.

## Options
1. **On the device + export (built).** The rating is kept in the browser (`localStorage`, newest 500). A developer-view button SEND RATINGS saves `wtc-ratings.csv`. Costs nothing, sends nothing, fully private. Weakness: it only gathers the owner's own devices' ratings, not the friends'. Fine for the prototype; useless as "feedback from players".
2. **A free form endpoint (Google Form or similar), one anonymous POST per rating.** The only route by which friends' ratings reach the owner. Needs the owner's yes: it adds a third party that receives (piece, voice, sound, tempo, version, day) and, unavoidably, the player's IP address at the provider. It must also be offline-safe (queue, retry once, drop silently).
3. **Pre-filled GitHub issue / mailto.** Too much friction for one optional tap; reaches only people with an account. Not recommended.

**Recommendation:** ship option 1 now (done in this branch); decide option 2 only if the owner wants friends' ratings. The code isolates the write in `addRating` (src/bench/ratings.ts), so adding an endpoint is a ten-line change that sends the same record.

## What is logged
`stars` (1-5), `piece`, `voice`, `sound`, `bpm`, `tempoPct`, `version`, `day` (YYYY-MM-DD, no time). Nothing else.

## When it shows
Only on the result of a piece played whole to its end (not where the crowd left, not a section, a lesson or a practice run). One optional row, no popup, never blocks AGAIN or NEXT; the row is quiet (small label, five stars). Tapping another star changes the rating of the same run; a new run is a new rating.

## Privacy line
No names, no account, no identifier, no user agent, no time of day, no location. Ratings stay on the device unless the owner approves option 2, and then the record sent holds only the fields above.

## Where the owner finds them
Developer view (unlocked): SEND RATINGS on the result saves `wtc-ratings.csv` (columns: day, piece, voice, sound, bpm, tempoPct, version, stars).

## Open question for the owner
Option 2 (friends' ratings reach you, a third party sees them), yes or no?
