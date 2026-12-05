# Strings: the bow's length — handoff (Pisendel, 5 Dec)

**Built (developer view only, nothing to players; D1520).** A held bow now has a length: about 8 seconds at a medium level, halved for every 6 dB louder, kept between 2.5 and 20 seconds (`BOW_LENGTH`, `bowUseRate` in src/touch/bow.ts). The share used is a plain field (`BowHand.used` in src/bench/bowing.ts), refilled by any bow change. Modes (`BOW_LENGTH.mode`):
- "endless": as before, the bow never turns.
- "a": the bow turns quietly on the next note once it is used up.
- "b", the default in the developer view: once 60% is used, the bow turns at the first natural spot (a leap of a fourth or more, a note after a longer one, a note on a beat), and it is forced at 100%.

A turn adds no note and re-strikes nothing. It is a quiet bow change on the next written note, and it never makes a note softer. Tests: test/d1520-bow-length.test.ts. Tools: tools/touch/strings-free/render-bowlen.sh and check_bowlen.py.

**The page (awaiting the owner's ear):** https://claude.ai/artifact/8R9SA8LoCmLVX34dnaXWbh compares endless, A and B on Invention 1 (violin) and Fugue I/4 (cello). It was machine-checked and every check passed: B's 8 turns all fall on natural spots; 3 of A's 5 fall on none.

**Next step.**
1. If the owner approves B, ship it to players as the strings' easy layer. It rides on the free bow (MECH.freeBow), which is off for players today, so it ships with that.
2. If he prefers A or endless, set `BOW_LENGTH.mode`.
3. After that comes the advanced layer: the bow meter plus the tap-and-hold fade, which are one idea. See docs/reports/STRINGS-CONTINUOUS-BOW.md, sections 6 and 7. One ruling is needed from the owner first: whether the player's own bass line may die away when held still (I propose a floor).

Next free decision numbers in this block: D1521–D1529.

## OWNER'S VERDICT ON THE endless/A/B PAGE (5 Dec, relayed by CPE Bach after Pisendel stopped; D1521)
"Tell Pisandel and his people that I couldn't hear any difference between the three samples (endless, a, and b). I think the whole bowing sound effect is too shy or inaudible, and must be worked on so that it is more sophisticated, leading to a clearer musical experience."
Next strings session, first job: make the bow itself audible and characterful (the bite of a stroke, an audible but not ugly bow change, moving bow vs resting bow), tied to the tap-and-hold idea (report section 7). Diagnose first why the turns were inaudible though every machine check passed. The next page must prove by machine that its versions differ by a margin a listener would hear, not merely measurably (MISSES, 5 Dec). Open ruling for the owner from Pisendel: may the player's own bass line die away when held still (he proposes a floor so the bass stays).

