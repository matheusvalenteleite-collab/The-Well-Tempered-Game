# Build report: desktop Atlas, Tabs look (D1971)

**Built.** `tools/atlas/build-page.ts` now fills `tools/atlas/atlas-page.html` (the ported Tabs prototype, Desk look and its switch removed) from the generated JSON and writes `docs/catalogue/atlas/index.html` (`npm run atlas`). The page is self-contained (no fonts or scripts from outside), light and dark.
- BWV tab (default): all 1128 works, one row each with the coverage mark; 13 category dividers, closed by default, each with BWV range and count.
- INSTRUMENTS tab: playable instruments and bands by status, then every instrument by family; all 38 sounds listed.
- Popup boxes (work, sound, instrument, decision), stacked with a back step; click outside or Esc closes the top one. Sound and instrument boxes also show recordings, credits and the owner's notes (decisions open as boxes).
- Data: only the generated JSON plus the decision log. `pieces.json` gained `works.list` (number, title, group, coverage) because it held only totals. The Schmieder section ranges are a fixed reference table in the page.
- Dropped: the old phone-first tabs (families, sounds, recordings, pieces, review, mechanics, collections). Their JSON is still generated; the page no longer shows it.

**Checks.** Playwright at 1440x900 and 390x844, light and dark: opens on BWV; 0 categories open; one click opens a category, then a work box, then a sound box, then an instrument box; back step; click outside and Esc close; decision box opens; INSTRUMENTS lists 38/38 sound ids; no horizontal scroll; no console errors; no external requests. All passed. New hard test in `test/atlas-fresh.test.ts` (tabs, no Desk, self-contained, every sound and work present); index.html staleness stays a warning, as before, because import sessions rebuild the catalogue.

**Gaps.** The Review, Mechanics and Collections views are not in the Atlas any more (owner's brief did not list them; say if they should come back as tabs). Phone layout is only "usable" (no horizontal scroll), not designed.

## LISTEN tab roadmap (D2002; owner's long-term goal, not built)
A sixth tab, **LISTEN**: the game's own listen mode carried into the Atlas artifact, so the owner can listen on a computer without opening the game. It needs (1) the game's instrument picker, with the instrument changeable at will, mid-listen; (2) a tempo control. Built by a new Opus session ("Atlas LISTEN").
- Where to hook in: `tools/atlas/atlas-page.html` holds the whole page; add a tab in `TABS` (`['B','I','V','M','C']`), a `#tL` tab button and `#sL`/`#pL` sheet in the markup, and a `renderX('L')` branch (renderX dispatches on the tab letter; `I` is routed to `renderI`). Data comes through `buildPage()` in `tools/atlas/build-page.ts` (`slim`), which substitutes `__DATA__`.
- Obstacles for embedding the game's audio: the page is deliberately self-contained (a test forbids external scripts and links) and the artifact is a single HTML file under 16 MB (it is about 1.2 MB now); the game's sound engine (`src/touch/sound/`, Web Audio) and its recordings/samples are separate files and large, so either bundle a small engine plus short clips into the page, or load the live game in an iframe from the Pages site (needs the artifact sandbox to allow it). Neither was tried.
- Human instrument names (`tools/atlas/human-names.ts`) already give the picker labels the LISTEN tab can reuse.

## LISTEN, next edition: SIMPLE and ADVANCED views (owner's brief, 6 Dec; D2007; not built)
The owner, 6 December, after hearing the first LISTEN tab (Atlas version 5): LISTEN is already more complex than it needs to be. Two views:
- **SIMPLE (the default):** minimal and friendly. The layering option (the per-voice mixer's doubling) comes out of it.
- **ADVANCED**, opened by an "Advanced" button inside LISTEN: full, Ableton-like control over the voices and their sounds, including sub-instruments from other sources (any sound's instruments on any voice, not only the current sound's). The per-voice mixer and the layering move here.
- **Drums** (owner, 6 Dec, added to the brief): their own control, separate from the instruments and independent of them. SIMPLE: a basic drums control (on/off, perhaps a style). ADVANCED: fuller drum control.
- **Plan and mock-up first**, shown to the owner for approval, before any build.
- **Layout** (owner, 6 Dec): the player controls (play/pause, seek bar, tempo) sit on top, above the instrument choice and other less relevant settings.
