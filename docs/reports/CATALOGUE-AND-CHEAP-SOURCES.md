# The catalogue, and adding pieces without reading PDFs

Analyst report, 5 Dec 2026. Read-only research; nothing in the game was changed.

## Summary for the owner (plain English)

1. **Reading a PDF is not how pieces get into the game.** The notes come from free score files (MuseScore/MusicXML, Mutopia/LilyPond, Humdrum). A session reads the print only to check small things: ornament signs, repeats, places where two files disagree.
2. **So the cheap route already exists and is mostly in use.** Of 712 pieces in the game, 370 are chorales from a free Humdrum file; the Well-Tempered Clavier, Goldberg, concertos and most others come from free MuseScore files.
3. **The expensive part is ornaments.** The best free MuseScore files write trills out as ordinary notes and carry no ornament signs. Your rule (ornaments from the print, written trills always played) means someone must compare with the print. That comparison is a check, not a full read.
4. **The check can be a spot-check** for pieces with few ornaments (chorales, most organ fugues). It must be a fuller check for dance suites and for French-style music, where ornaments are the point.
5. **The second account's catalogue** lists all 712 pieces and shows where our knowledge has holes. It is a planning tool, not a source of music. It would tell us what is missing, but it does not yet hold the whole of Bach (only chapter totals).
6. **Free sources exist for a lot of Bach, but I could not confirm coverage for most of it.** Stanford's kern site and CCARH were down (503) today, as they were on 28 Nov.
7. **Recommendation:** keep the route we have (MuseScore CC0 files for notes, Mutopia text files for ornament signs, a spot-check of the print). First three: the keyboard suites still outstanding, the organ chorale preludes and free organ works (Mutopia, MuseScore), and the rest of the Bach-Gesellschaft cantata/Passion music via bach-cantatas.com (non-commercial licence, so only if the game stays free).
8. **Decision for you:** are you content that a "spot-check" (a sample of bars, plus every ornament sign present) replaces a full read for plain-texture pieces?
9. **Cost per piece:** a few hours of one Sonnet session for a whole suite or small collection; the sources already exist in the repo.
10. Details and uncertainties follow.

---

## 1. The catalogue (branch claude/second-account-batch)

**What it is.** A plan, a data shape and a phone mock-up for one page listing every Bach piece in the game and how much we know about each. Files: `docs/catalogue/PLAN.md`, `schema.json`, `bach-map.json`, `mockup.html`, `tools/catalogue/build-mockup.cjs`. Stage 1 (inventory, 712 pieces) and stage 2 (this plan) are done; the real build is stage 3 (about 2 hours of one builder).

**What it already knows** (read from the mock-up's data block):
- 712 pieces: 677 live, 35 developer-view only.
- By collection: chorales 370, Well-Tempered Clavier 96 (preludes and fugues), harpsichord concertos 42, Goldberg 31, Mass in B minor 27, Clavier-Übung III 23, Art of Fugue 20, Orgelbüchlein 19, Musical Offering 16, Inventions 15, Sinfonias 15, keyboard pieces 8, French Suite 5 (7), Schübler 6, organ fugues 5, duets 4, concertos 3, motets 2, cantatas 2, Little Preludes 1.
- Licences: 372 non-commercial (chorales mostly), 172 CC0, 85 public domain, 48 CC BY, 32 CC BY-SA.
- The HOLES view: seven basic facts per piece. On its provisional reading, 386 pieces have no holes (370 chorales and 16 fugues); none is fully checked by hand. Biggest holes: sections (246 pieces), countersubjects (72) and cadences (63).
- ALL BACH view: 49 chapters of BWV 1-1128 with a bar showing what share is in the game. Chapter totals only, not work by work.

**What it is good for.** Seeing at a glance what is missing and what is well documented; choosing which pieces may appear on listening pages (the "no holes" rule); and, for our question, choosing the next collection.

**Weak points.**
- It is a mock-up; nothing is built. The ALL BACH list is chapter-level (taken from Wikipedia) and is not yet checked against Bach Digital (site blocked from sessions).
- The "holes" figures are provisional; many facts are marked "script-guessed".
- Outside the WTC every piece is filed as a "fugue", so form is a guess.
- "Under way" status needs a hand-kept list; none exists yet.
- It lists the keyboard suites as one French Suite 5, though the repo has source folders for the English Suites, Partitas and other French Suites (research and print-reading state, not yet shipped); the status list will need those added.
- It does not list sources of free scores for pieces we lack; it says what is missing, not where to get it.

## 2. How pieces enter the game today

**Readers** (from `docs/research/KEYBOARD-SUITES.md` section 1.1 and `tools/`):
- **MusicXML**: `tools/touch/musicxml.ts` (MuseScore exports; the main route for more Bach).
- **LilyPond**: `tools/touch/lily_json.py` (Mutopia, and Kyle Rother's WTC fugues).
- **Humdrum kern**: `tools/chorales/` and `tools/fux_import/kern.py` (the 370 chorales; the Fux dataset).
- A MuseData reader exists only as scratch, for checks. MIDI and MEI are not read; neither is needed.

**Per piece the build does:** a table says which bars and which written layers are the voices; a joined line when it changes hand; hand-entered "fixes" where a note is wrong against the print; `foldTrills` folds a written-out trill back into one note with a trill sign (no note added); `keepOrnaments` keeps the edition's signs and small notes. Then the game wrapper: section, collection name, tempo, picture, sound, credits, translations, a test. Each source gets `data/sources/<name>/SOURCE.md` with licence and what was checked against what.

**Why sessions have read print PDFs.** From `KEYBOARD-SUITES-PRINT-READING.md`: not to get the notes, but because (a) the best MuseScore files (verits99, CC0) have no ornament signs at all, (b) a written-out ornament may not be recognised as a sign, (c) bars where two sources disagree were settled by eye (the first Partita 2 run found real wrong pitches in the MuseScore file, nearly always where the other file agreed with the print), and (d) tempo words, repeats and metre changes. This is a very costly task (about 200 pages, about 15 runs, now paused as low priority).

**Rules that bite.** Whole works only; never add notes; ornaments from the print; written trills always played. The first means a source must be a complete piece. The last three mean a MusicXML file with trills written as notes is fine for sounding, but it must not be trusted to lack ornaments the print has.

**Licence precedent.** CC0 and public domain: free to use. CC BY / BY-SA: credit line shown (Inventions precedent). Rights-reserved files (CCARH's Humdrum and MuseData files) are used only as a private cross-check, never shipped. Non-commercial files (the chorales, CC BY-NC-SA) are in, on the basis that the game stays free.

## 3. Free machine-readable Bach: the survey

"Checked" means I read a page on 5 Dec 2026 or the repo's own notes; "unverified" means I could not confirm.

| Source | Format | Bach coverage | Editorial quality | Licence |
|---|---|---|---|---|
| **MuseScore, via the PDMX dataset** (Zenodo 15571083) | MusicXML | Large and uneven; per-uploader. Already used: WTC preludes, Book II, concertos, BWV 998, Musical Offering, all 18 keyboard suites (verits99), Clavier-Übung III fugue (checked in earlier repo research) | Notes good but with real errors found against the print; trills written as notes, no ornament signs (verits99); other uploaders (pental, markpearse) do mark signs | CC0 per uploader, but PDMX flags about 12% with a metadata conflict; check each file |
| **Mutopia Project** | LilyPond + MIDI (+PDF) | Bach list read in full on 28 Nov (417 entries): Partitas 1, 4, 5 whole, French Suites 3, 5, 6, parts of English Suites, Schübler 645-650, many others; entries from the Bach-Gesellschaft | Signs typeset as text (`\prall`, `\mordent`), so they can be extracted by script. Gaps: French Suite 5's Courante has none | Public domain mostly; some CC BY-SA |
| **Craig Sapp / Humdrum on GitHub** | kern | Checked today: 370 chorales, Art of the Fugue, Musical Offering. Also the Brandenburgs (musedata org, Feb 2024) and 185 chorales | Clean, with metadata; ornament coverage not confirmed | Chorales CC BY-NC-SA; others unverified |
| **CCARH MuseData / KernScores** | MuseData, kern | Their data page says four-voice chorales and cantatas are included. Whole-Bach scope **unverified**; the sites returned 503 today and on 28 Nov | Scholarly (many from the Bach-Gesellschaft) | Rights reserved to CCARH (check only, never shipped) |
| **music21 corpus** | MusicXML | About 110 files, almost all chorale movements from cantatas (bwv1.6 to bwv227.11) with a few keyboard files (e.g. bwv846) | Chorale-style, no ornament interest | BSD for the corpus; individual score licences vary, **unverified** |
| **bach-cantatas.com scores** | MuseScore, MusicXML, MIDI, PDF | Cantatas BWV 1-224, other vocal 225-249, chorales 250-438, Geistliche Lieder 439-507, 508-524 and 1081-1127 (checked today). Instrumental section exists, range not confirmed | Engraved from the Bach-Gesellschaft; piano reductions are Todt (Breitkopf), not Bach's own, so they would be ignored | "Private non-commercial collection"; credit line required; the sources are public domain, the engravings are not |
| **OpenScore** (MuseScore) | MusicXML | Repos are string quartets and Lieder. No Bach keyboard found on 28 Nov | Good | CC0 |
| **IMSLP** | Scans (PDF) | Every Bach work as a scan. For the Partitas, zero MusicXML/MIDI | The print itself | Public domain (old prints); NBA/Henle urtext may be restricted |
| **Bach Digital** (Leipzig) | catalogue, scans | Not reached (503); whether it offers MEI/MusicXML unverified | Authority for BWV data | Unknown |
| **Kunst der Fuge, Classical Archives** | MIDI | Large; cannot give ornaments or slurs, and have use limits | Performance-like, not scores | Restricted |

**Conclusion of the survey.** There is no single free source of the whole of Bach in a clean score format. The usable pieces are MuseScore uploads (CC0, wide but uneven), Mutopia (text, with ornament signs, narrower) and Humdrum (small sets, very clean). MIDI is no use: it carries no ornament signs or slurs.

## 4. What could come in, and at what cost

Cross of the catalogue's map with the sources above. "Check" = what must still be compared with the print.

| Collection (not yet in the game, or only partly) | Source that exists | Per-piece cost | Check against the print |
|---|---|---|---|
| **Keyboard suites** (English, French, Partitas; 18 suites, 121 movements). The repo already holds source folders for them | verits99 MuseScore (CC0) + Mutopia signs | Already researched; the build is about a suite per run | Highest: dance music is ornament-heavy. Partitas 2 and 6 had real wrong notes in the MuseScore file. Recommendation: full print check of the sign list for Partitas, a spot-check for the plainer movements (Sarabandes aside) |
| **Organ chorale preludes** (Leipzig 18, "Great Eighteen", Orgelbüchlein done, Schübler done) | Mutopia/MuseScore; coverage **unverified** | Small pieces, one hour each or less | Moderate: ornaments appear mostly in Sarabande-like cantus firmus lines |
| **Organ fugues and toccatas** (BWV 531-552; 5 in the game) | MuseScore uploads, Mutopia; coverage **unverified**; a Humdrum Novello file exists but it is rights-reserved | Longer pieces, several hours | Low: few ornaments; a spot-check of two or three pages is fair |
| **Trio sonatas, chamber (BWV 1001-1040)** | Mostly MuseScore uploads; the game has no violin/flute engine, so it is a bigger project | High | Moderate |
| **Brandenburg concertos** | CCARH/Humdrum repo exists (rights status unverified) and MuseScore | Several parts per piece; fits the game only if a band-style mode is wanted | Low |
| **Cantata/Passion movements** | bach-cantatas.com (Bach-Gesellschaft, non-commercial), the Mass in B minor already in | Mixed (text, voices, instruments) | Low for the notes; the text has its own work |
| **Remaining chorales (BWV 250-438 beyond the 370)** | bach-cantatas.com / music21 | Cheap | Low: no ornaments |

## 5. Can the print check be a spot-check?

Yes, for plain-texture pieces. Proposed rule (for the owner to approve):
- **Always:** compare every ornament sign the free file has with the print, and every bar the two best free sources disagree on. This is mechanical.
- **Spot-check:** pages at the start, middle and a cadence of each piece, plus any bar where a trill is written out as notes. About 10 percent of the pages.
- **Full read** only where the sources are known to differ (suites) or the piece is ornament-driven (French style, dances, solo instrumental).

A cheaper first pass is automatic: line two sources up bar by bar (as the Partita 2 run did) and let the machine list every disagreeing bar. The previous work found about 620 such bars across the suites; that list, not the whole print, is what the human or session has to look at.

## 6. Recommendation

**The cheapest good route:** take the notes from a free CC0 or public-domain file; extract ornament signs from Mutopia's text files where Mutopia has the piece; have the machine list the disagreeing bars; look at the print only for those bars and a sample of pages. Do not read the print from end to end. Record each decision in `data/sources/<name>/SOURCE.md` and give each piece a catalogue row, so the catalogue shows what was checked and how.

**First three collections** (my recommendation; coverage claims for the second and third are unverified, so the first thing to do is a one-hour listing):
1. **The keyboard suites** (English and French, then the Partitas). The source files exist and the machine can list disagreeing bars; much of the research is done. Most valuable per hour already spent.
2. **Organ chorale preludes and free organ works** (the Great Eighteen first), from Mutopia and MuseScore, with ornament signs checked by spot-check.
3. **Cantata and Passion movements and the remaining chorale harmonisations** from the Bach-Gesellschaft-based files at bach-cantatas.com. Cheap, few ornaments, but under a non-commercial licence; do this only if the game stays free, as the chorales already assume.

**Before building any:** (a) ask the owner if sessions may reach bach-digital.de (the catalogue plan asks the same); (b) have a Sonnet analyst list Mutopia's Bach entries for organ works and check PDMX's metadata for organ-work uploaders (not read today).

## Sources read

- Catalogue branch: PLAN.md, schema.json, bach-map.json, mockup data block.
- Repo: docs/research/KEYBOARD-SUITES.md, KEYBOARD-SUITES-SOURCES.md, KEYBOARD-SUITES-PRINT-READING.md; tools/chorales/fetch_bach.sh; decision log rows on D366 (licences) and the Schübler/Clavier-Übung III imports.
- Web, 5 Dec 2026: music21 corpus bach folder on GitHub; musedata GitHub org; craigsapp repository list; bach-cantatas.com MuseScore page; PDMX/Zenodo record; kern.humdrum.org and ccarh.org/lab/data.html (both returned 503).
