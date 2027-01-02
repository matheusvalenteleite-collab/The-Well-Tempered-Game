# Decision numbers: assigned at merge (6 Dec 2026)

**No session claims a block any more.** A branch writes each new decision as a row `Dnew-<branch>-<n>` in the right range file (the branch name with its slash made a dash, for example the slug of `claude/foo` is `claude-foo`; n counts 1, 2, 3 on that branch), and the code and tests cite the same placeholder. Placeholders never reach dev.

**Whoever merges a branch into dev** (normally the session that did the work) runs, after `git fetch` and the merge, before the commit is finished:

```bash
node tools/decisions/assign.mjs --dry   # prints the mapping
node tools/decisions/assign.mjs         # replaces the placeholders across docs/ src/ test/
```

The numbers are the highest D row on dev plus 1, in order of branch name then n; the same placeholder everywhere gets the same number. Put the mapping in the merge commit message. Rows land in the range file that holds the highest numbers (open `D1900-D1999.md`, or start the next range file when it passes D1999). A row whose number is already cited in prose elsewhere (docs, BACKLOG) is renumbered the same way: write the placeholder there too.

**Last hand-claimed ranges (still on unmerged branches):** D1979-D1988 (claude/rules-controls-review) and D1989 upward (Fasch, claude/minimal-sound; taken as far as D1999). Real numbers resume above them: the tool starts at the larger of (highest row on dev) and the floor below, plus 1, so the first assigned number is D2000. Once both branches are merged and nothing claimed is left above the highest row on dev, delete the floor line.

<!-- assign-floor: 1999 -->

Test: `test/decisions-assign.test.ts`. The scheme itself is the row recorded on 6 Dec (Agricola 2).

---

# History: hand-claimed blocks (until 6 Dec 2026, kept for reference; next free was D1979, taken by the ranges above)

Take the next number from the end of the newest range file (it was D1210 when this was written; the blocks below are far past it) and say which. Before taking a number, `git fetch` and check the newest range file: numbers clashed six times on 1 Dec.

**Blocks while several sessions run (agreed 1 Dec):** the instrument project D1181-D1189, then D1210-D1219, then on in tens past the others' blocks; the gesture session D1190-D1199, then D1240-D1249 (agreed with the instrument session, 1 Dec; the instrument project D1230-D1239); the organ fugues D1200-D1209 (the range file `D1200-D1299.md`); the many-voice session D1220-D1229; the coordinator D1250-D1259 (agreed with the instrument session, 1 Dec; the instrument project's next tens block starts at D1260); the Baroque singers session D1270-D1274 and the Baroque orchestra session D1275-D1279; the other account's instrument work D1280-D1289; LISTEN mode D1290-D1299 and D1300-D1304 (range file D1300-D1399.md); CAPELLA 2 D1305-D1314; the Baroque orchestra D1315-D1319 and D1325-D1334 (the recorded pilot); the other account D1320-D1324 (singing routes); POP CHOIR (the singing session) D1340-D1346 and D1360-D1369 (D1347-D1348 the BEATLES work's); the instrument queue session D1350-D1359; LISTEN D1335-D1339; a session outside these takes the next number after the highest in use. Before taking a number, `git fetch` and check the newest range file: numbers clashed six times on 1 Dec.

**4 Dec night (Coordinator 4):** night revamp D1400-D1449; French ornament research D1450-D1459.

**5 Dec (full-tempo design session):** D1460-D1469.

**5 Dec (Coordinator 3):** D1490-D1499 (coordinator rulings). Tempo build and strings sessions: claim the next free blocks (D1470-D1489 left for them).

**5 Dec (strings with free expression):** D1470-D1479.

**5 Dec (full-tempo build, moved up: the strings session holds D1470-D1479):** D1480-D1489.

**5 Dec (CPE Bach, coordinator):** D1500-D1509 (range file D1500-D1599.md). Other sessions: the next free tens after D1509.

**5 Dec (d'Anglebert, harpsichord gestures; D1455-D1459 were reserved in D1454):** D1510-D1519 (D1500-D1509 collided with the coordinator's block; renumbered).

**5 Dec (Pisendel, strings: the bow's length):** D1520-D1529.

**5 Dec (BWV importer, Stage 1 batch 1, keyboard suites; D1501):** D1540-D1549. (D1530 was used by Rameau for 3.83.)

**5 Dec (Mattheson, thin-texture articulation research and its review; owner approved REVIEW-1):** D1550-D1559.

**5 Dec (Pisendel 4, strings: smoothing the moving bow, bass floor on held top lines):** D1560-D1569.

**5 Dec (Quantz, thin-texture trial listening page, TRIAL-PROPOSAL.md; owner started it early, a third builder for now):** D1570-D1579.

**5 Dec (Agricola, thin-texture articulation round 2: deeper rules, toward the game; owner approved Opus, D1503):** D1580-D1589.

**5 Dec (Walther, the /add-piece skill, proved on BWV 971; Sonnet):** D1590-D1599.

**5 Dec (Graupner, two small fixes: the cello under the harp in I/2, the G major prelude I/15 tempo ceiling; Sonnet):** D1600-D1609.

**5 Dec (Kittel, read-only survey: fugal preludes, subjects and entries, starting with BWV 852; Sonnet):** D1610-D1619.

**5 Dec (Hasse, triage and fix of the repair-pass faults, docs/catalogue/FAULTS.md on claude/second-account-batch; Sonnet):** D1620-D1629.

**5 Dec (Böhm, the E-flat prelude I/7 BWV 852 as a fugue: score check, subjects and entries; owner: high priority; Sonnet):** D1630-D1639.

**5 Dec (CPE Bach, coordinator: thumb's keys off, WTC 3.85):** D1640-D1649.

**5 Dec (Agricola 2, Sonnet: FIGURE RULES as players' default, release 3.86):** D1650-D1659.

**5 Dec (Hasse 2, Sonnet: easy fixes, D1641 repeats):** D1660-D1669.
**5 Dec (CPE Bach, coordinator: film crew):** D1670.
**5 Dec (Dürr 2, other account: batch 2 import, branch claude/batch2-keyboard):** D1680-D1699.
**5 Dec (CPE Bach, coordinator: MORE BACH layout A):** D1671.
**5 Dec (Kirnberger, Sonnet: build MORE BACH layout A, branch claude/more-bach-redesign):** D1672-D1679.
**5 Dec (Walther, Sonnet: batch 3 trio sonatas, branch claude/batch3-trio-sonatas):** D1700-D1719.
**5 Dec (Mattheson, Sonnet: NEW button / update digest, branch claude/whats-new):** D1720-D1729.
**5 Dec (Spitta, Sonnet: suite voice split, branch claude/suite-voice-split):** D1730-D1739 (D1730-D1733 used).
**5 Dec (Burney, Sonnet: Rate your experience, branch claude/rate-experience):** D1740-D1749.
**5 Dec (Quantz, Opus, owner approved: gesture improvisation round, branch claude/gesture-improv):** D1750-D1769.
**5 Dec (Mizler, Sonnet: band character picker mock-ups, branch claude/band-picker):** D1770-D1779.
**5 Dec (Agricola 3, Sonnet: FIGURE RULES per-piece default, dev builder):** D1780-D1789 (D1780-D1783 used).
**5 Dec (Mizler, second job: band room as gameplay background, mock-ups):** D1790-D1799. Next free: D1800.
**5 Dec (coordinator: film crew glimpses):** D1800-D1802. Next free: D1803.
**5 Dec night (coordinator):** D1810-D1819 claimed for Telemann (Berlin minimal + Detroit techno sounds, branch claude/techno-sounds). Next free: D1820.
**5 Dec (Mizler, third job: band inside the box):** D1803-D1806. D1807-D1809 unused. Next free: D1820.
**5 Dec (Telemann, Sonnet: techno sounds, branch claude/techno-sounds):** D1810-D1819 (D1810-D1816 used). Next free after: D1820.
**5 Dec night (coordinator):** D1820-D1829 claimed for Marpurg (Sonnet: import batch 2, rest of keyboard, branch claude/batch2-keyboard); D1830-D1839 for Kittel 2 (Sonnet: fugal preludes as fugues after BWV 852, branch claude/fugal-preludes). Next free: D1840.
**6 Dec night (coordinator):** D1840-D1844 claimed for Hiller (Sonnet: more-bach.json rebuild bar-number shift, branch claude/more-bach-rebuild-fix). Next free: D1845.
**6 Dec (coordinator, owner's word):** D1845-D1859 claimed for Forkel (Sonnet: import batch 4, everything missing, branch claude/batch4-imports); D1860-D1864 for Altnikol (Sonnet: second-witness check of batch 2, branch claude/batch2-witness). Next free: D1865.
**6 Dec ~07:05 (coordinator, owner: "import more if anything still hasn't"):** D1865-D1879 claimed for Forkel 3 (Sonnet: import batch 4b, non-organ groups, branch claude/batch4b-imports). Sweelinck (source hunt, report only) uses none. Next free: D1880.
**6 Dec ~07:08 (coordinator, owner approved an Opus job):** D1880-D1889 claimed for Praetorius (Opus 5.5: instrument project, next instruments, branch claude/instrument-next). Next free: D1890.
**6 Dec ~07:09 (coordinator, owner: yes to the page-reading trial):** D1890-D1894 claimed for Naumann (Sonnet: OMR trial on BWV 912, branch claude/omr-trial). Next free: D1895.
**6 Dec ~09:05 (coordinator, CPE Bach 2):** D1895-D1896 used (harp Resonant default; free breath + band makes room default). Next free: D1897.
**6 Dec ~09:45 (coordinator, CPE Bach 2):** D1897-D1898 used by the lead designer (claude/lead-designer); D1900, D1914-D1915 seen on branches, avoid. D1920-D1924 claimed for Atlas (Sonnet: Game Atlas, instruments phase, branch claude/game-atlas). Next free: D1925.
**6 Dec (Atlas):** D1920-D1921 used (Game Atlas phase 1: generated instruments catalogue + freshness test). D1922-D1923 used (Atlas phase 2: pieces). D1924 and D1930-D1932 used (instrument review). D1925-D1926 used (mechanics and rules). D1927 used (collections and modes). Next free in Atlas block: D1928-D1929.
**6 Dec (Couperin, Sonnet: FLUTE & HARP bassoon bass, ZELENKA TRIO seating plan, branch claude/flute-harp-bass):** my first block D1895-D1899 collided with the harp-damping and band-makes-room rows (D1895-D1896); the bassoon decision is D1899, D1925-D1929 claimed for the ZELENKA TRIO seating work. Check Next free above before using.
**6 Dec (Atlas):** D1920-D1921 used (Game Atlas phase 1: generated instruments catalogue + freshness test). D1922-D1923 used (Atlas phase 2: pieces). Next free in Atlas block: D1924.
**6 Dec ~10:40 (coordinator, CPE Bach 2):** D1924 and D1930-D1932 for Atlas (instrument review facts: provenance, specs, prominence, default counts). D1933-D1937 claimed for the Opus instrument reviewer. D1938-D1942 claimed for the Opus rules reviewer. Next free: D1943.
**6 Dec ~10:30 (coordinator, CPE Bach 2):** D1943-D1950 for Forkel 3 (imports, claude/batch4b-imports). Next free: D1951.
**6 Dec (Atlas):** D1920-D1921 used (Game Atlas phase 1: generated instruments catalogue + freshness test). D1922-D1923 used (Atlas phase 2: pieces). D1924 and D1930-D1932 used (instrument review). Next free in Atlas block: D1925-D1929.
**6 Dec ~11:35 (coordinator, CPE Bach 2):** D1951-D1960 claimed for the review sub-coordinator (WP1/WP4, branch claude/rules-controls-review). Next free: D1961.
**6 Dec (review builder):** D1951-D1960 entered in docs/decisions/D1900-D1999.md. Next free: D1961.
**6 Dec ~12:10 (coordinator, CPE Bach 2):** D1961-D1970 claimed for the ornaments + lift study lead (Opus, branch claude/study-ornaments-lift). Next free: D1971.
**6 Dec ~13:00 (Tureck, second-account coordinator, owner: "import them already"):** D1971-D1980 claimed for the PDMX organ-works import (BWV 531, 540, 541, 549, 569, 572, maybe 532/564/553), branch claude/second-account-batch. Next free: D1981 (dev's own next: D1979 now used by this row)
**6 Dec (second-account batch):** D2003 entered (shared row; D1971 was taken by the Atlas page) in docs/decisions/D1900-D1999.md. Next free: D1981 (dev's own next: D1979 now used by this row)
**6 Dec (Atlas desktop, builder 2):** D1971 used (desktop Tabs Atlas, claude/atlas-desktop). Next free: D1972.
**6 Dec (Gerber, no re-land):** D1961-D1962 entered in docs/decisions/D1900-D1999.md (carried from claude/study-ornaments-lift). Next free: D1972 stays as above.
**6 Dec ~13:00 (Telemann, Sonnet):** D1975-D1978 used (BWV back; TOOLS retired; recordings UI retired; band/f3 report). Next free: D1979.
**6 Dec (Gerber, consort buttons):** one decision used, written as a Dnew placeholder and numbered at merge (D2001; the D1954 row is on claude/rules-controls-review).
**6 Dec (Gerber, Atlas coverage):** D2002 used (coverage display, human instrument names, LISTEN roadmap). Next free after the D2000 block's last row.
**6 Dec (Fasch, MINIMAL):** one decision, placeholder numbered at merge: D2006.
**6 Dec (ornaments + lift study):** D1963-D1969 entered (carried from claude/study-ornaments-lift: ornament P1-P4a, the performer's lift per instrument, C for five instruments, chip no lift). D1970 released.
**7 Dec (live fix):** D1980 used.

**28 Dec (clean version, step 4):** claude/rules-controls-review brought in: D1938-D1942, D1972-D1974, D1979, D1981-D1988 as the branch has them; its D1980 (the score is one %) is D2085, because dev's D1980 is another decision. D2089-D2094 used (step 4's small jobs). D2095-D2098 used (step 5's first items). Next free: D2099. D2099 used (first endings). The file is full: the next rows go to docs/decisions/D2100-D2199.md. D2100-D2105 used (English Suite 3), D2106-D2107 (loading by work, the computer's empty tabs), D2108 (MORE BACH's shelves), D2109 (the organ trio sonatas' ornaments), D2110-D2113 (English Suite 4), D2114-D2116 (English Suite 2), D2117-D2119 (English Suite 1), D2120-D2122 (English Suite 5), D2123-D2125 (English Suite 6), D2126-D2128 (French Suite 1), D2129-D2131 (French Suite 2), D2132-D2134 (French Suite 3), D2135-D2137 (French Suite 4), D2138-D2140 (French Suite 5), D2141-D2143 (French Suite 6), D2144-D2146 (Partita 1), D2147-D2149 (Partita 2), D2150-D2152 (Partita 3), D2153-D2155 (Partita 4), D2156-D2158 (Partita 5), D2159-D2161 (Partita 6), D2162-D2164 (French Overture BWV 831). Next free: D2165.
D2165-D2169 used (2 Jan 2027: the checking rule; the clean-up's removals; pieces set aside; the workshop apart). D2170-D2173 used (2 Jan 2027: the main screen split; the checker; the error screen; the standing rules' tests). D2174 used (2 Jan 2027: 971, the Duets and 904 corrected from the print). D2175 used (2 Jan 2027: the Musical Offering corrected from the print). D2176-D2178 used (2 Jan 2027: the Passacaglia; five organ fugues; BWV 540). Next free: D2180.
