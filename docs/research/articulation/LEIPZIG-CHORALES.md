# The Leipzig Chorales (BWV 651-668) and nine other organ chorales: articulation dossier

Researcher dossier, 7 Dec 2026. Research and docs only: no code changed. Same format as GOLDBERG.md and ORGELBUECHLEIN.md (read that one first: the organ habit and the hymn-line rule are stated there and not repeated at length). Decision rows, if any, use `Dnew-<branch>-<n>`.

## In plain words (for the owner)

1. **27 pieces**: the Great Eighteen (collection "leipzig", 651-668) and nine others ("ochorale": 693, 720, 721, 723, 724, 727, 734, 735, 751). All are Mutopia or PDMX typesettings, "provisional": ornaments are as the file prints them, not compared with the print.
2. **The only print marks in our data are ornament signs**, and they are very uneven. The Great Eighteen's ornamented-hymn pieces are loaded: 654 has 60, 662 has 58, 652 has 46, 664 has 46, 653 has 39, 659 has 18, 660 has 14; pieces with 0: 661, 666 (and 721, 723, 724, 734, 751 of the others). No slurs or dots exist in the data.
3. **Authority order** for these: Bach's marks (ornament signs; I could not see any autograph slur), then the shape (a hymn tune among moving lines, or a trio), then the organ's habit (touch, never loudness). The shape decides most.
4. **Three kinds of piece need three rules**: plain hymn with accompaniment (the Orgelbüchlein rule), florid solo hymn over a steady bass (where the ornaments are the articulation), and trios and fantasias (figure rules). Section "Per piece" sorts all 27.

## Sources: what I saw and what I did not

| Source | Seen? | What it gave |
|---|---|---|
| data/touch/more-bach.json (27 pieces) | **Yes** | metre, bars, voice names, ornament counts |
| data/sources/orgel-leipzig/SOURCE.md and the other organ-chorale SOURCE.md files | **Yes** | editions: Urs Metzger (Peters, Bach-Album, autograph for 651 and 664), Gérard Gréco (BG 1893 for 658; 668), Hans Fugal (751); licences |
| docs/research/articulation/ORGELBUECHLEIN.md; docs/research/ORGAN-FUGUES.md section 7 | **Yes** | the organ habit (Forkel on touch "neither too long nor too short" via the earlier session), the game's organ settings |
| The autographs (I recall the Great Eighteen survive in Bach's own late fair copy, Berlin P 271), Peters, BG, NBA | **No** | Not reachable; whether Bach's copy has slurs is **unverified** |
| Treatises (Quantz, C. P. E. Bach, Türk, Adlung) | **No (memory)** | general habit only |

Two edition notes that matter for the print question: 651 and 664 are typeset from the autograph, per Mutopia's record (SOURCE.md); the rest from Peters, the Bach-Album or the BG. So 651 and 664 are the only two whose ornament signs I can call "from Bach's hand" on the typesetter's word; the others come through an editor.

## What the print marks (as far as the data shows)

Ornament signs only, counted above. Per the owner's rules: written ornaments are always played; the game adds none. Mutopia files carry no slurs or dots into the data. Hypothesis, unverified: the autograph marks few or no slurs (organ-chorale writing leaves touch to the player), so the ornamented hymns' articulation is mostly in the ornaments.

## The music's shape: three families

| Family | Pieces | Shape |
|---|---|---|
| **A. Florid hymn over steady lines** | 652, 653, 654, 659, 662, 663 (some of it), 668 | the hymn tune in the soprano is ornamented with long melismas and signs; the lower voices walk or flow. 654 (3/4, 129 b), 662 (4/4, 57 b), 652 (3/4, 201 b) the densest in signs |
| **B. Plain or semi-plain hymn with moving parts** | 655, 656 (five voices, 3/2), 657, 658, 665, 666, 667, 661 (pedal hymn), 651 (fantasia) | the hymn is clear; the other lines imitate or flow. The ones with 0-2 signs |
| **C. Trios** | 660, 664 | two manual lines and a pedal bass, the hymn a manual or pedal line; figure rules, like the Orgelbüchlein trio 639 |

The other organ chorales: 693, 721, 723, 724 and 727 are four-voice settings with few or no signs; 720, 734 and 751 are three-line settings (RH, LH, pedal; 720 has 16 signs); 735 has two right-hand lines and pedal. 751 ("In dulci jubilo") I recall as doubtfully authentic; check before anyone builds on it.

## Instrument habit

The game's organ (D340 and the chorale tabs). The same as in ORGELBUECHLEIN.md: non-legato on running notes, the tune joined, repeated notes separated, no accent by loudness, the line end shortened for the breath. For the florid pieces the surface is the melody itself: the melisma is shaped by its ornament signs and its stepwise joins, and a long hymn note is held to its value. I add one thing the Orgelbüchlein dossier did not need: in the Great Eighteen several settings are written for two manuals and pedal, with the hymn on its own manual (memory; the titles say so in the sources I recall, not checked). A pipe organ has no swell, so the A/B clip should keep one registration for the whole piece and vary only touch.

## Proposal (nothing is built)

1. **Family A**: the signed ornaments played as printed; the connecting notes between signs joined (stepwise) or detached (leaps) by the usual rules; each hymn-line end shortened a little. This family is the one where the ornament work (trills, D1164) matters more than articulation.
2. **Family B**: the Orgelbüchlein rule: the tune sung, the other lines lightly detached by figure, the pedal lighter and shorter.
3. **Family C (660, 664)**: figure rules per line, as the Inventions and Sinfonias have.
4. **651 and 664 first** for any print check, since the autograph is their source.

## Open questions for the owner's ear

1. **Florid hymn (654 or 662)**: how short should the connecting notes between ornaments be? (The ear decides how "sung" an organ line may sound.)
2. **Does the hymn line's last note shorten** for the breath in all 27, or only in the plain hymns? Congregational practice says yes for plain ones; for florid ones the cadence is part of the ornament.
3. **Trios 660 and 664**: one touch for both manual lines, or a different touch for the hymn line?
4. Check whether to leave 751 in the group at all until its authenticity is looked up.

## Per piece (ornament signs in the data in brackets)

651 Fantasia Komm, Heiliger Geist [5], 4/4, 106 b, from the autograph · 652 [46], 3/4, 201 b · 653 [39], 3/4, 83 b · 654 [60], 3/4, 129 b · 655 [9], 4/4, trio plus pedal · 656 [11], 3/2, five voices · 657 [7], 4/4 · 658 [2], 4/4, 39 b · 659 [18], 4/4, 34 b · 660 trio [14], 4/4, 42 b · 661 pedal hymn [0], 2/2, 92 b · 662 [58], 4/4, 57 b · 663 [8], 3/2, 127 b · 664 trio [46], 4/4, 97 b, from the autograph · 665 [2], 4/4, five voices · 666 [0], 12/8, 38 b · 667 [1], 12/8, 27 b · 668 [1], 4/4, 45 b. Others: 693 [1] · 720 [16] · 721 [0] · 723 [0] · 724 [0] · 727 [1] · 734 [0] · 735 [2] · 751 [0].

## Not verified

The autographs and every print; which editions' signs are Bach's; whether the hymn tune lies where the game's `defaultVoice` puts it in each piece (not checked); the claim that 751 is doubtful; all treatise wording.
