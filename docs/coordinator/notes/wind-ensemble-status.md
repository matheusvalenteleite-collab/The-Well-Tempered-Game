# Wind ensemble: where we are (read 6 Dec 2026)

## 1. Is there a "WIND ENSEMBLE" project? No, not by that name.
No decision, BACKLOG item or session note uses "wind ensemble" or "wind band" as a project (grep of BACKLOG, decisions, INSTRUMENT-PROJECT, coordinator, SESSIONS). Only these touch it:

| What | Where | Status |
|---|---|---|
| WIND QUINTET preset (flute, oboe, clarinet, horn, bassoon) | src/touch/sound/presets.ts:930-947 (`trialWinds`, in TRIALS) | Built long ago, NOT offered: TRIALS are findable by id but not in the picker (patch-tuning.ts:86). No owner verdict found. D1589 notes it "still masked some notes" in a test. |
| AI-INSTRUMENTS research | docs/research/AI-INSTRUMENTS.md:10 | Calls STRING CONSORT + WINDS (VSO2 flute, oboe, bassoon) "the game's closest wind ensemble". Research only (D1375). |
| ZELENKA TRIO (oboe, oboe, bassoon, continuo) | D504 (owner asked for it, "Just implement it all"); stays by D1067 | Offered and liked enough to be protected. |
| BACKLOG line 14 | docs/BACKLOG.md:14 | Approved: ZELENKA TRIO woodwinds first, harpsichord never alone on a line, bassoon given a leading role (FLUTE & HARP bass worker). |
| Bassoon trial on origin/claude/flute-harp-bass | commit ff78470b, tools/touch/listening-session/flute-harp-bass/ (render-only) | Listening page for owner: https://claude.ai/artifact/3AjfhqXo1eZwTWWEEP4Ct9 . A = cello, B = bassoon, C = violone as FLUTE & HARP bass. Nothing in the game changes; no verdict recorded yet. |
| D1182 / D1183 windArt | docs/decisions/D1100-D1199.md:89 | Done: every wind played as its players do (slurs, tonguing, vibrato by piece), default on. |
| Capella's orchestra (D1275, D1277, D1278) | docs/decisions/D1200-D1299.md | Trial for the Mass, not offered: Bach's own winds (Iowa oboes/bassoon, flute) on wind lines. Owner liked page 3 ("i like it! cool!"). |

## 2. Wind voices in the game
| Voice (slot) | Presets | In picker? | Owner verdict |
|---|---|---|---|
| seaFlute | FLUTE & HARP (presets.ts:831-839, with seaViola, seaHarp, seaCello); the "nice flute" | yes | liked (harp glissando loved, D1141); flute itself no explicit quote found |
| traverso, organFlute | TRAVERSO (presets.ts:871: 3x traverso + 2x organFlute) | no: only with KIMIKO ISHIZAKA (D219, D292, D1403) | D1286: "traverso C" picked (breath at 40%); used for the figure-rules test clips (D1588) |
| trioOboe1, trioOboe2, trioBassoon, trioCello, trioHarpsi | ZELENKA TRIO `oboeTrio` (presets.ts:516-537) | yes | protected (D1067); owner asked for it (D504); D1589: masked top voice in some clips |
| bachTrumpet, bachTrumpetMute, bachHorn, bachTrombone, bachBass | BACH BRASS (presets.ts:544-577) | yes | protected (D1067) |
| trialFlute/Oboe/Clarinet/Horn/Bassoon | WIND QUINTET (trial) | no | none found |
| c2Flute, c2Clarinet (+ bandolim, cavaco, 7-string) | CHORINHO/choro (presets.ts:643-665) | yes | flute "puffed" (D1174), fixed by D1177; windArt done |
| s16Flute, s16Bassoon | SUPER 16-BIT (presets.ts:204-240) | yes | chip-style, not relevant |
| violin/oboe/viola/cello | BAROQUE BAND (presets.ts:490) | yes | liked; oboe the only wind |
| bassoon (new, flute-harp-bass branch) | not in any preset | no | awaiting owner's ear |

## 3. Woodwind-heavy presets and slots
| Preset | Slots by voice count (presets.ts) |
|---|---|
| ZELENKA TRIO | 2: oboe1, bassoon; 3: oboe1, oboe2, bassoon; 4: + cello; 5: + harpsichord (slots 523-531) |
| WIND QUINTET (trial) | 2: flute, bassoon; 3: flute, oboe, bassoon; 4: flute, oboe, clarinet, bassoon; 5: + horn (941-944) |
| BACH BRASS | 2: trumpet, bass; 3: + horn; 4: + trombone (trumpet alto on 2 pieces); 5: trumpet, muted trumpet, horn, trombone, bass |
| FLUTE & HARP | 2: flute, cello; 3: + harp; 4: flute, viola, harp, cello; 5: + second harp |
| BAROQUE BAND | violins, oboe, viola, cello + harpsichord (not a pure wind group) |

## Where it could go
Rule to keep: whole works only; owner must hear before any sound ships; no hidden setting (new sound goes into the picker, exact path given).

1. **Promote WIND QUINTET (cheapest).** Voices: 2 flute+bassoon; 3 flute, oboe, bassoon; 4 + clarinet; 5 + horn. Needs: a listening page with machine checks (each part alone, no masking: D1589 says it masked some notes, so a level/seat refit first), then add to PRESETS. Owner's ear decides.
2. **WIND QUINTET rebuilt on the best-liked recordings.** Swap trial slots for the Zelenka trio's Iowa oboe/bassoon (D504) and the seaFlute/Bach-winds colour (D1277), keep clarinet and horn from the trial. Needs: new slot mapping, per-voice level measuring, seats by range (octave-seats.ts, D632), and the 5-semitone rule (D635) checked on all pieces. Medium work.
3. **ZELENKA TRIO grown into a baroque wind band (period).** 2: oboe, bassoon; 3: oboe, oboe, bassoon; 4: flute (traverso), oboe, oboe, bassoon; 5: + a second bassoon or horn; continuo entries as in D504. Needs: traverso/seaFlute added to the trio's slots, the leading bassoon (BACKLOG:14), and the new bassoon from flute-harp-bass if the owner likes it. Keeps a protected preset, so extend, don't replace (D1067).
4. **Winds + brass "harmonie" (Bach's winds with horn/trumpet).** 2: flute, bassoon; 3: oboe, horn, bassoon; 4: flute, oboe, horn, bassoon; 5: flute, oboe, clarinet, horn, bassoon with bachHorn/bachTrumpet for climaxes. Needs: mixing BACH BRASS and trio slots in one preset, level audit, and the cathedral chain choice. Largest.
Sequence suggestion: wait for the owner's verdict on the bassoon page, then do option 1 as the first listening page.
