---
name: listening-page
description: Before publishing ANY listening page (A/B clips for the owner's ear), check it by machine with tools/touch/listening-session/checker. Use whenever you build, update or publish a page of audio clips, a sound trial, or an A/B for the owner. Sessions cannot hear; three pages failed on 2 Dec (a "trumpet alone" clip also had drums and harpsichord).
---

# listening-page: no page reaches the owner unchecked

CLAUDE.md rule: a listening page is checked by machine before the owner hears it. One shared checker does it: `tools/touch/listening-session/checker/` (README there has the manifest format).

1. **Render each tested part ALONE** (and the rest of the mix alone, for masking), as well as the clip itself. Every clip's claimed part needs its own solo file. Render with `WORLD_SFX=0`, or the scene's own sound effects are in every solo.
2. **Write the manifest**: clips, the part(s) each claims, the written notes (`at`, `dur`, `midi`; render.cjs with `SCORE=1` gives them, `checker/from-render.mjs` converts), the solo and rest files, which clip is A, which variants claim to differ from A.
3. **Run it**: `node tools/touch/listening-session/checker/check-page.mjs manifest.json --json verdict.json`. Any FAIL: fix the clip (never loosen a threshold to pass), re-render, rerun.
4. **Publish only on ALL PASS.** Put the checker's verdict next to each clip on the page (PASS, and the counts) so the owner can see it; say plainly that it is a machine check, not a listen.
5. Per-page checks for what the checker cannot know (an ornament's timing, a tempo) stay in the page's own check script; the shared checker runs as well, not instead.
6. No sound change ships without the owner listening (CLAUDE.md): the checker only decides whether the page is fit to be heard.
