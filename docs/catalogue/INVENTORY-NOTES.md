# Project SCHMIEDER, stage 1: inventory notes (Kirnberger)

**What was read:** the dev branch `claude/wtc-touchscreen-game-pzwxs4`, commit `6cef618d` (5 Dec 2026), game version **WTC 3.82**. Read only; `src/` is untouched.
**How to refresh:** `node tools/catalogue/extract.cjs --root <checkout of the dev branch>` (Node 22+). It imports the game's own TypeScript modules, so the catalogue is generated from the game, not typed by hand. It stops with an error if the count or the cross-checks fail.

## The proof of "every piece exactly once"
| source | count |
|---|---|
| `data/touch/pieces.json` (48 preludes + 49 fugues; the 49th is Art of Fugue XIV, `bwv1080-14`) | 97 |
| `extras-index.json` "more" (MORE BACH + the harpsichord concertos) | 245 |
| `extras-index.json` chorales | 370 |
| **Registry the game loads** (`PIECES` + `MORE_BACH` + `CHORALES`) | **712**, 712 unique ids |

The 712 ids equal the ids in the data files, both ways (0 missing, 0 extra). Each piece sits in one of the game's seven tabs and has one id. By tab: I 48, II 48, AOF 20, INV 30, GOLD 31, MORE 165, CHORALES 370. Visible to everyone (I, II, AOF, INV, GOLD): 177. Behind the owner's unlock (MORE, CHORALES): 535, of which 35 (Mass 27, suites 7, Little Organ Book 1) are developer-view only.
**Not counted:** `inv01` (the tutorial's Invention 1, `data/touch/tutorial.json`): a lesson copy found by id, in no list. It is in the file under `tutorial`.

## Fields (`inventory.json`, one record per piece)
- **id, bwv, bwvNumber, kind, collection:** as the game has them (`collection` for the 48 is `wtc`).
- **tab, section, area, visibility:** where the piece appears in the game (`lite.ts`). `section` is empty for the WTC (tabs I and II) and the chorales.
- **title, short, gameName:** `gameName` is the invented name (en/pt/es) and exists **only for the 48 WTC fugues**, as the owner's rule requires. The catalogue shows no real title next to an invented one anywhere the game does not.
- **key, meter, bars, ticksPerQuarter, voices, voiceNames, bandVoices, defaultVoice, playable:** from the piece data; `bars` is a count.
- **entries, entriesInverted, countersubjects, cadences, sections, repeats, fermatas, ornaments, hasLyrics, reconstruction:** counts from the piece data. `ornaments` for the WTC comes from `data/wtc/ornaments.json`.
- **credit, source, licence, licenceNonCommercial, sourceIsMidi:** see "Doubtful" below.
- **difficulty, defaultSound, preludePlan, articulation:** the game's own tables (`liteLevel`, `PIECE_SOUND`, `PRELUDE_PLAN`, `MUSIC_ARTICULATION`).
- **decisions:** D-rows that name the piece id or its BWV number: a count, first and last number, up to 12 ids, and `firstDate` where a row states a date.

## What was hard to find
- **No per-piece status exists anywhere.** "Built / underway / parked" is not recorded per piece. What can be said: a piece is in the registry, so it is playable. `preludePlan.held` is false for all 48 preludes at this commit. Anything beyond that is a stage 2 question.
- **No usable dates.** The clone is shallow (154 commits, 4-5 Dec 2026), so git cannot say when a piece was added. Decision rows rarely carry dates; 115 pieces get a `firstDate` from a row, the rest only a D-number. D-numbers are the reliable order.
- **The decision log has no piece field.** Links are by text match (the id or `BWV n`). 492 pieces match no row; 360 of them are chorales, which the log treats as one group. **Collection-level decisions (e.g. "the Mass", "the chorales") are deliberately not attached** to each piece; that is stage 2.
- **WTC editions** are not in the piece data. I filled them by the rule table in `docs/wtc/SOURCES.md` (D366); `sourceNote` says so on each record.

## Gaps and doubtful data
1. **Orgelbüchlein: 19 of 46.** The game has BWV 599-617 (Advent to Candlemas). BWV 618-644 (Passiontide onward) are absent by the owner's ruling: "orgelbuchlein completion is now low priority" (BACKLOG, 1 Dec). A gap by decision, not an oversight.
2. **Mass in B minor: ids run 01-24, 22b, 26, 27; there is no 25.** *Guess:* 25 is the Osanna's da capo repeat, which needs no piece of its own. Not checked against the print; worth one line from the owner or the Bach-Gesellschaft table.
3. **Licences are the real catch.** The data has no licence field, so I read it from the credit text. **372 pieces are non-commercial (CC BY-NC-SA 4.0: the 370 chorales and 2 cantata pieces; CC BY-NC 3.0: the 2 motet pieces), and 31 are CC BY-SA** (Mutopia: 26 at 3.0, 5 at 2.5; one at 4.0). 5 organ chorales (BWV 684-689 range: 684, 685, 686, 688, 689) come from Wikimedia **MIDI** files, not a printed edition. `bwv1080-14` has no credit at all.
4. **`licence` is a reading of free text**, not an authority. Where the credit names none, it is empty.
5. **BWV 582** is in the game's "keyboard" list but shown under the organ area (`organpf`); I follow the game (section `organpf`). The Art of Fugue lists 20 here (19 from MORE + XIV from the WTC file).
6. **Developer-only sections** (Mass, suites, Little Organ Book) are marked `+developer-only` in `visibility`.

## Joker (extras)
Did: (a) the extractor is the single source, so the catalogue cannot drift from the game; (b) the licence reading above, which the owner did not ask for.
Only suggested (each touches no rule):
1. **Licence decision for the owner:** the game ships 372 non-commercial pieces. If the game is ever sold or ad-funded, these need the owner's yes or a swap. Cost: one question; the owner decides.
2. **A test that fails if the registry and the catalogue disagree** (re-run the extractor in CI). Who: a builder session on the dev branch. Cost: small (the script already checks).
3. **Stage 2 gap map against the whole of Bach (BWV list):** which works the game lacks. Who: a Sonnet reader. Cost: moderate; needs the BWV list as an outside source.
