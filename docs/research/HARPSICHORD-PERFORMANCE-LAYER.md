# The harpsichord's performance layer: diagnosis (7 Dec 2026; design note, no sound change)

Measured from the code and the sample files on dev (d1d0cae9b), plus the LIVE STRIKE branch read with `git show` (not merged). Nothing here was heard: sessions cannot hear. Facts about real harpsichords are marked "uncertain" because no source was checked in this session; they are general knowledge to be verified.

## For the owner (plain English)

The "toy" feel has three causes, in this order: (1) every strike of a key is the same recording, to the sample, so a repeated note machine-guns; (2) on a phone only about every third key has its own recording, and the rest are a neighbour pitched up or down, which smears the tone; (3) the registration is one fixed colour except in one piece (WTC II/2). Loudness is not a cause: a real harpsichord has no touch-loudness either (uncertain), which is why LIVE STRIKE (already built) varies onset, tuning and brightness instead. Recommendation: hear LIVE STRIKE against the old sound first (its clip is public/audition/harpsichordLive.mp3 on that branch), then decide whether new recordings are worth the memory.

## 1. What the code does today

| Question | Answer (where) |
|---|---|
| Samples per key | One. 57 keys, A1 to F6 (VCSL "Harpsichord, Unk", Harpsi4; tools/playback/harpsichord/README.md, src/touch/sampled-data.ts), each 3 to 6.5 s, stereo, retuned by a measured `cents` per key (up to 7.9). public/samples/harpsichord holds the 57 notes in three encodings, 10 MB in all. |
| Registers recorded | One (an 8' as far as I can tell; the library does not say: uncertain). The stops are simulated, see below. |
| Velocity layers | None; the set is one dynamic. A harpsichord has essentially no touch dynamics (uncertain), so this is not a gap in itself. |
| Round robin / repeat variation | None. Same buffer, same offset, same tuning on every strike. Only the key position differs (HARPSI_ONE: pan span 0.3, 0.8 cent). A repeated note is bit-identical except for what ornaments and timing do. |
| Phone (slim) | BAND_SLIM / KEYS_SLIM (presets.ts:151-157): mono, 24 kHz, notes cut at 3 s, `stride: 3` = a recording every third key (about 19 of 57), one layer. A key between two recorded ones is the neighbour re-played up to a semitone away, which also shifts its attack speed and body. This is the most audible fault after repetition. |
| Release / quill return | One key-up recording per key (public/samples/harpsichordRel, 57 files of about 5 KB; `release: "harpsichordRel"`, sampled.ts:902), played at the note's end at the same playback rate, at `peak * 0.9 * exp(-held / (life/3))` (softer the longer the string rang), skipped if the note had already ended (sampled-note.ts ~656-667). The damper and jack noise exist but are identical every time. |
| Stops | registration.ts: `unison`, `four`, `lute`. 8' alone is the recording. Second 8' (UNISON) = the same sample again at gain 0.72, 3 cents sharp, 5 ms later, +2 dB shelf. 4' (FOUR) = the same sample an octave up, gain 0.34, +1.5 dB shelf. LUTE = a 2 kHz lowpass (LUTE_LP). No stop is a second recording, only a filtered copy. Dynamics map to stops (registration.ts:210: pp lute, p 8', mp 8'+4', mf 8'+8', f and ff all). The player's stops and TUTTI win over the band's. |
| Manuals | The two-manual script (harpsi-manuals.ts) covers WTC II/2 only (`SCRIPTED = { harpsichordSampled: ["wtc2f02"] }`): lower manual for entries, upper otherwise, changed at form points. Every other piece plays one fixed registration. |
| Timing | INSTRUMENT-PROJECT.md says the time is "shaped only +/-18 ms"; I did not find that constant in the code (not verified). No rubato, no spread chords, no agogic accent. Written ornaments play per the print. |

## 2. LIVE STRIKE (origin/claude/harpsichord-strike-variation, commit 54f800786)

A twin sound `harpsichordLive` ("HARPSICHORD (LIVE STRIKE)"), same samples and slim policy, `phoneGain 1.12`. It switches on the existing `Patch.humanize` (voice-note.ts:258) with HARPSI_LIVE_HUMANIZE = { ms 2.5, cents 2.5, db 0, tone 1.2, skipMs 2.5, lead true } and a new `softIn`. Per strike, from a deterministic hash of pitch and onset time: onset +/-2.5 ms (the player's own line +/-0.8 ms), tuning +/-2.5 cents, brightness +/-1.2 dB, and the recording entered 0 to 2.5 ms in (a different catch of the quill), with a 1.5 ms fade-in so no click. Level is untouched (db 0), which keeps the "loudness is never tied to the score" rule; no notes are added. The branch widens the id checks through `isHarpsiSound` so stops and the manual script reach the twin (read from the diff, not run).

Limits: it perturbs one recording, so the partials and decay of a given key stay the same; the attack shape changes only by up to 2.5 ms. The hash is deterministic, so the same piece varies identically each run (good for tests). Whether the amounts are enough is for the owner's ear.

## 3. What a real harpsichord does (all uncertain: no source checked here)

- The quill plucks the string; harder pressing does not make it louder. Differences between strikes come from the catch of the quill and the string's leftover motion.
- Dynamics and colour come from registration (8'+8', 4', buff, couplers between manuals).
- Phrasing is made by timing: small delays, spread chords, key-release overlap and articulation.
- Undamped strings ring in sympathy with played notes; a single-note recording lacks this.
- The key-up damper/jack sound is audible and differs by register.

## 4. Candidate improvements, ranked

1. **Hear LIVE STRIKE first (cost: nothing, already built; a bigger setting is a constant edit).** A/B the old sound against it on a repeated-note passage (WTC I/1 prelude) and a fugue, plus a 2x variant. Owner hears: repeated notes stop sounding mechanical; risk: slight "out of tune" or "uneven" feel if too strong.
2. **More keys on a phone (cost: memory, a `stride` 1 or 2 in KEYS_SLIM; roughly double the sample bytes, about 2 to 4 MB more mono, estimated, not measured).** Removes the retuned-neighbour smear. Owner hears: tone changing smoothly along a run instead of in steps every third key. The existing UNSLIM=1 pair (WTC II/2, BWV 816/1) already tests this and was reported to differ little by measure; judge by ear before paying.
3. **A second recorded take, alternated (cost: new recordings of about 10 MB plus a licence search; code about a day: choose one of two buffers per key by hash in sampledNote).** True strike variation including partials and decay, which no perturbation gives. I did not check whether VCSL has a second take (not looked up). Needs the owner's yes on new assets. Owner hears: the machine-gun ends for good.
4. **A real second choir (cost: needs another recorded register or set; code small).** The 4' and second 8' are filtered copies of one pluck and comb against it; a real second string differs in attack and partials. Owner hears: the forte registration sounding like two strings, not a flanged copy. Availability of a set: uncertain.
5. **A historically informed timing layer (cost: medium, a few hundred lines; each part needs the owner's approval): spread chords a few ms apart bottom up, a small delay on long notes after leaps, key-release overlap by an articulation table.** No notes added, no loudness tied to the score. Owner hears: cadences and chords breathing, phrases less metronomic. Page: A today, B spread chords only, C spread plus agogic, machine-checked per CLAUDE.md. Related: docs/research/FRENCH-ORNAMENTS-HARPSICHORD.md (spread chords already proposed as its clip C).

Not recommended now: velocity layers (a harpsichord has none, uncertain); sympathetic-string resonance (promising, a model build of large cost, no source checked).

## 5. Test page for whichever is chosen

Same bars in A (today) and B (candidate). Machine checks before the owner hears it (CLAUDE.md): note counts per clip, each voice alone has a clear fundamental at the written pitch, B differs from A where it claims to (for repeated notes, per-strike waveform correlation below 1), and no line masks another. No sound change ships without the owner listening.
