# SYNTH POP, round 2: handoff brief (Fasch, 6 Dec)

Parked by the coordinator (tokens short; the Atlas first). A later session picks this up. Not in the sound picker; nothing ships without the owner listening.

## Where round 1 is
- Branch `claude/synthpop-study` (not merged): `docs/design/synthpop/STUDY.md` (the study: what the Depeche Mode / New Order vibe is made of, and how to seat it on Bach without adding a note), the three candidate presets in `src/touch/sound/presets.ts` (`spMono` A1, `spHighBass` A2, `spSampler` A3) with their patches in `src/touch/sound/patches.ts` (`ml*`, `nh*`, `sm*`), the `synthpop` drum style, and the page tools `tools/touch/listening-session/synthpop-render.cjs` / `synthpop-check.cjs`. Its decision rows were hand-numbered D1980/D1981: turn them into `Dnew-<branch>-<n>` placeholders before merging.
- Round-1 page: https://claude.ai/artifact/Bxpnf7P54ooK9qahrudb3P (bars 1-9 of BWV 772, WTC I/2 fugue, WTC I/1 fugue; A = current sound).

## The owner's verdict (via CPE Bach, 6 Dec)
- **A2 "High bass" (New Order) is liked most**, but its voices are uneven, and it **did not sound good on the C minor fugue (WTC I/2, BWV 847)**.
- **A3 "Sampler" is bad as a concept**, but a few of its voices are interesting.

## Round 2: what to build
1. **Start from A2.** Keep only its strong voices. A2 is `nhLead` (thin pulse lead, top), `nhHook` (synthesized chorused high melodic bass, an inner voice), `nhStrings` (string machine, the other inner voices), `nhBass` (square sequencer bass with a sub). The owner didn't say which ones were strong: render each voice ALONE from the round-1 clips and ask the coordinator to get the owner's pick (one line: "which of lead / high bass / strings / bass?"), or offer per-voice swaps on the page.
2. **Salvage A3's good voices** (`smBell` FM metal bell, `smChoir` breathy choir, `smCrush` crushed pluck, `smBass` FM bass) as replacements for A2's weak ones. The same question to the owner applies.
3. **Fix the C minor fugue.** It's three voices with running semiquavers. The likely causes, to check by machine: the string-machine attack smears the running inner line (STUDY.md section 3.5: no pad on a running voice); and the three-voice seating (`by[3]`: lead, hook, bass) may put the chorused hook on the voice that carries the subject. Seat by what each voice does, not by its number.
4. **New influences: Stereolab**, plus 1980s-1990s synth pop more broadly. Stereolab means Farfisa/Vox combo-organ tones, Moog lines, a motorik (krautrock) pulse and dry analogue warmth. Consider a combo-organ voice and a motorik drum style. Check the facts; don't write from memory without flagging it.
5. **Same page format:** A/B against the current sound, the C minor fugue included again. Machine-check it before anyone hears it (the CLAUDE.md rule: note counts, each tested part alone sounds as notes, the variants differ, no masking).

## Rules that bite here
Never add notes (no octave-bouncing basses, no arpeggiated held notes). Loudness is never tied to the score. The new sound goes straight into the picker once approved. Opus is only for the design and listening judgement; the renders and checks can use a cheaper model.
