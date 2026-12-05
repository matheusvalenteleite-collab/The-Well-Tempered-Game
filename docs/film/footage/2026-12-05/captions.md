# Footage, 5 Dec 2026 (WTC 3.85 live; 3.83 and 3.84 also went live this day)

Recorded from the live site at 932x430, headless Chromium, ~19:10 UTC.

- `01-start.png`: the opening screen: WTC Book I, 24 fugues, version mark "WTC 3.85", BASICS with Glenn, collections on the left.
- `02-card-selected.png`: a piece card tapped (right-hand panel).
- `03-menu-after-second-tap.png`: the menu after a further tap.
- `menu-20s.webm`: about 20 s of the menu with taps.

**Gap:** the headless browser did not get a piece to start (a tap in the middle of the screen selected or deselected a card; PLAY was not reached), so there is no footage of a piece playing yet. A future run should tap a card, then press the PLAY button at the lower right of the right-hand panel (at about x=840, y=402 when THE TWO HORSEMEN was selected).

Listening pages made today: links are in the decision rows (e.g. D1572, D1588) and docs/coordinator/STATE.md; not re-verified here.

## Night recording, 22:49 UTC: WTC 3.88 live (3.86, 3.87 also went live after 19:06)
Same method, same gap: files `night-388-01-menu.png` (version mark 3.88; a new NEW button, bottom left, with an orange dot, D1721), `night-388-02-card-selected.png`, `night-388-03-after-play.png`, `night-388-04-later.png` and `night-3.88-menu-20s.webm`. After a card tap and a tap on the PLAY position the headless browser again shows the menu with no piece running; no footage of a piece playing. Needs another way in (a URL parameter or a script call), to be worked out by a future run or by the Glimpses session's tooling (tools/film/glimpse/, D1801, if it exists on this branch).
