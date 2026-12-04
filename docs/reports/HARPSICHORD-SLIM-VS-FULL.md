# Harpsichord: slim against full, and what "full recordings" would take

*Read-only report, 4 December 2026. Everything below comes from the code, the decision log (D190, D540, D541, D542, D560, D561, D642) and the docs. Nothing was heard by ear and no code changed. Memory figures are quoted from D561, not re-measured today. An earlier, shorter report is docs/HARPSICHORD-REPORT.md; this one adds the numbers and the memory problem it did not raise.*

## Cover note for the owner

**What "slim" and "full" are.** There is only one recorded harpsichord in the game (a free set, 57 keys, one loudness). "Slim" is how the game *holds it in memory*; "full" is the same files held whole. "Full" does not mean better or more recordings. It means no thinning: all 57 keys (not every third), stereo, 44.1 kHz or the device's rate (not 24 kHz mono), each note ringing up to 6.5 s (not cut at 3 s).

**The catch you have not been told.** Full is not a cheap switch. The game's own memory rule (D540/D541: at most 25 MB of decoded audio per sound, 40 MB for the whole page, set for mid-range iPhones) is what slim was made to obey. The full harpsichord for the worst fugue is about **94 MB decoded (stereo)**, and still about 47 MB if folded to mono. Slim is 5.5 MB. So going full means either **breaking that rule for this one sound** or **a middle setting**. The A/B page you were going to hear compares slim with *full*; it does not tell you what a middle setting would sound like.

**What I recommend you decide**
1. **Hear the existing pair first** (WTC II/2 and BWV 816/1, slim against full, built with `UNSLIM=1`; it is the last section of the instrument listening page). If you cannot tell them apart, stop: keep slim and spend the effort on the performance layer. Measurement says they differ little in brightness, so I expect a small difference, and your word "robotic" more likely comes from every strike being the same recording (one loudness, no variation) than from the slimming.
2. **If you do hear it, choose a middle setting, not full**: every key (or every second key), mono, 32 kHz, notes to 5 s. About 15-25 MB, inside the budget as a single sound. I will have a Sonnet session build it and put it on the same A/B page as a third clip. Full as such stays for computers only (the code already has a bigger budget for computers, 320 MB against 96 MB on phones).
3. **A better set is a separate decision.** The harpsichord you have is a single anonymous CC0 recording (VCSL "Harpsichord, Unk"). "Full recordings" cannot make it more alive; only a better set, or variation on top of it, can. I would not start a hunt for a set until step 1 has told us whether the recording or the playing is at fault.

**Extra points (the joker)**, each marked done or only suggested:
- *Suggested, Sonnet 5.5, small:* before any switch, measure the harpsichord's decoded MB and load time on this build for the three bands that use it (ZELENKA TRIO, PET SOUNDS, TRACKER). They sit near the 25 MB limit (D642 had TRACKER at 23.9 MB after thinning its harpsichord to every fourth key), so un-slimming inside a band can push the band over. Not done; I did not run the budget test.
- *Suggested, you to rule:* "full" will not give velocity layers. The source has one layer; a harpsichord has no touch dynamics anyway, so this is not a loss, but **variation between strikes** (two or three recordings of the same key, rotated) is what would cure the machine-gun sameness, and it needs new recordings, which the present source does not have.
- *Suggested, Sonnet 5.5, small:* check whether the key-up noises (harpsichordRel, 0.9 MB, 57 files) follow the slimming. I did not trace this.

**Defaults I chose:** I treated "full recordings" as "the existing set without slimming", not "new recordings", because that is what the BACKLOG item and your earlier yes ("full recordings after the A/B test") refer to. If you meant a new recording set, section 4 is for that.

## 1. What each is, exactly

| | **Slim** (today, every device) | **Full** (what UNSLIM=1 renders) |
|---|---|---|
| Source | VCSL "Harpsichord, Unk" (Harpsi4), CC0, Versilian Studios; `public/samples/harpsichord/` (sustains), `harpsichordRel/` (key-up releases) | same files |
| Keys recorded | 57, A1 to F6 (every semitone) | 57 |
| Keys held in memory | every third semitone, plus the top one (`stride: 3`, `setZones`): about 19 recordings; a note between is a neighbour re-tuned by at most 1.5 semitones | all 57; a note not in the compass is re-tuned from the nearest |
| Velocity layers | one (the set has one; `oneLayer: true` is moot here) | one |
| Channels | mono (stereo folded, power kept) | stereo, unless the device is over budget (then mono) |
| Rate in memory | 24 kHz (the game's master low-pass is at 6.5 kHz, so little above 12 kHz survives anyway) | 44.1 or 48 kHz |
| Note length | cut at 3 s with a 60 ms fade (`pluckedS: 3`) | as recorded: 6.5 s in the bass to 3 s at the top, 0.6 s fade |
| Decoded memory, worst fugue | **5.5 MB** (D561) | **94.1 MB** stereo; about 47 MB mono (computed from that figure, not measured) |
| Applies to | `harpsichordSampled` preset: `slim: BAND_SLIM`; plus PET SOUNDS, ZELENKA and the other bands that carry the harpsichord (D561); TRACKER's own harpsichord is thinned further, every fourth key (D642) | none shipped |
| Source of the policy | D540 (budget), D560/D561 (everywhere), `src/touch/sound/presets.ts` lines 150-156 and 176 | |

Not a phone-only policy: the preset's `slim` is applied by `chip/plans.ts` on every device. The phone/computer difference is only the extra mono fold of the stereo set when a plan exceeds `BUDGET.phone` (96 MB) or `BUDGET.computer` (320 MB) (`sampled.ts` line 1331, `monoFor`).

## 2. Sizes and load time

**Files on the wire** (whole set, all 57 keys, all copies; `du` today): MP3 **4.3 MB** (stereo 128 kbit/s), AAC (.m4a, for Safari) **2.8 MB**, Opus (.webm) **2.9 MB**; key-up releases about **0.9 MB** (mono 64 kbit/s). The browser takes the first copy it can decode (D542).

**What a piece actually fetches.** A piece loads only the keys of its own range (and a little either side), not the whole set. Under slim that is about a third of those files; under full all of them in range. For a fugue of one octave and a half that is of the order of 1 to 1.5 MB under slim against 2 to 4 MB under full (my estimate from the file sizes; not measured per piece).

**Load time on a phone.** The only measurements are D542's, taken per preset on the worst fugue, in Playwright with throttled networks: time to the first real notes, slow 4G (Lighthouse profile, 1.6 Mbit/s, 150 ms RTT): median 1.6 s, max 3.4 s over all sounds; on mid 4G (9 Mbit/s, 85 ms): median 0.6 s, max 1.4 s. The opening's recordings arrive first and the rest stream in under the synthesizer's stand-in, so nobody waits in silence. D542 gives no harpsichord-only figure and none exists for full. By arithmetic, an extra 2 to 3 MB is 15 to 20 s of wire on slow 4G for the complete set, 3 s on mid 4G; the opening would still come first. **Decode and memory matter more than the download**: Safari drops a page that holds too much (the source notes about 150 MB of audio at most; the game's budget is far below that on purpose).

## 3. Where each is used in the code

- `src/touch/sampled.ts`: `harpsichord` instrument (`set: "harpsichord"`, `release: "harpsichordRel"`, plucked, gain 1.8); `Slim` interface (line 1228); `zonesOf`/`setZones` (stride); `slimData` (mono, rate, cut and fade); `BUDGET` (96 MB phone, 320 MB computer).
- `src/touch/sound/presets.ts`: `BAND_SLIM` (24 kHz, 3 s, stride 3, one layer) and `KEYS_SLIM` (no one-layer) at lines 150-156; HARPSICHORD (SAMPLED) at line 176 uses `BAND_SLIM` with `phoneGain 1.12`. The phone gain was set on the slimmed sound (D561: slim fold changed the level), so **any change of slimming also needs a level refit**, which the owner's rules allow without listening only where it fixes a rule violation; here it would come with an A/B anyway.
- `src/touch/chip/plans.ts`: reads `preset().slim` and applies stride and layers to every sound the preset uses.
- `src/touch/budget.ts` (`slimSaving`, `presetBudget`) and `test/d540-budget.test.ts` (reports MB per preset and fails over budget): the test that a full harpsichord would fail.
- `tools/touch/listening-session/render.cjs`: `UNSLIM=1 SUF=-full` renders any sound without its slimming for A/B (README line 9).
- Bands that carry the harpsichord (D561, D552, D642): ZELENKA TRIO (continuo), PET SOUNDS, TRACKER (chromatic harpsichord), SUPER 16-BIT (a synthesized one, `harpsi16`, not the recording).

## 4. What "full recordings" would take

**Reading A, the existing set unslimmed (what the owner's "yes after the A/B" most likely means).**
- Sources and licence: nothing new; CC0 (VCSL), already credited in `public/samples/LICENSES.txt`.
- Work: small. A preset `slim` change, then (a) re-measure decoded MB and load time for the preset and each band that carries the harpsichord, (b) refit `phoneGain` (D561's +3 dB fold), (c) update the budget test's limit or exempt this sound, (d) run the full tier, the thumb-reach and selection-overlap checks, and ship only after the owner has heard it (standing rule). About one Sonnet 5.5 session.
- Risks: **memory** (94 MB decoded stereo on the worst fugue against the 25 MB per sound rule, 40 MB resident); mono fold on phones cuts to about 47 MB but still doubles the rule; a band that adds the harpsichord to a sound near its limit crosses it; a longer first load on slow 4G; the level refit.
- **Middle setting (my recommendation if full is audible):** every key, mono, 32 kHz, notes to 5 s. Estimated 15 to 25 MB. Same work as above plus one more clip on the A/B page.

**Reading B, a better recorded set.**
- Sources: none chosen. The repository has no named better harpsichord. Candidates would have to be found and checked (free licence that allows redistribution, credit, a real instrument with named maker and registration, preferably several round-robin takes and the 8-foot and 4-foot or the buff stop recorded separately). I did not search the web in this read-only task, so no candidate is named here and none should be trusted from memory.
- Licence: CC0 or CC BY only; anything non-commercial or no-redistribution cannot sit in a public GitHub Pages repository.
- Size and work: a set with round-robins and two or three registrations is typically several times larger than the present 4.3 MB on the wire; it would need the same trim, level, tune and encode chain as `tools/playback/harpsichord/build.py` (fetch.py downloads about 200 MB of WAVs for the current set), a tuning decision (the game's pitch standard) and a rewrite of the manual/stop logic in `harpsi-manuals.ts` to use real stops instead of simulated ones. Roughly a Sonnet session to find and prepare, a second to wire in, and the owner's ear on every step.
- Risks: licence mistakes; a set whose pitch or tuning differs from the game's (it has to be re-tuned, as the present set was); the memory budget again, now with more samples; and a better recording will not remove the sameness of every strike unless round-robin takes are used.

## 5. Open questions for the owner

1. After hearing the slim/full pair: can you tell them apart? (If no, stop here.)
2. If yes: middle setting for phones and full for computers, or exempt the harpsichord from the 25 MB rule?
3. Should a better recorded set be searched for at all, or only the playing improved first (the performance layer, already approved in small steps)?

*The standing rules touched: no sound change ships without the owner's listening (every step above is an A/B page first); the 25 MB per sound budget (D540) is the owner-approved limit and is not overridden here.*
