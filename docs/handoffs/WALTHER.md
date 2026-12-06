# Walther handoff (5 Dec 2026): the /add-piece skill, proved on BWV 971

Done (D1590-D1592): `.claude/skills/add-piece/SKILL.md`; helpers `tools/addpiece/{fetch_mutopia.py,pdmx_find.py,check_import.ts}`; BWV 971 (three movements) in the MORE tab, provisional, no sound change; `data/sources/bach-971/SOURCE.md`; `test/d1590-italian-concerto.test.ts`; seven existing tests updated for the new counts.

Open (not done, needs a person or a later session):
- No second witness for BWV 971 (PDMX has fragments only): disagreeing bars unlisted. Fix: find a whole-score MusicXML or compare with the Bach-Gesellschaft scan (BGA Band 3, Plate B.W. III).
- Ornaments not compared with the print; tempi 112 / 60 / 176 are guesses.
- CC BY-SA 3.0 share-alike: coordinator informed.
- `npm test` takes over two minutes; run it in the background.
