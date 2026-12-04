# Articulation audit (4 Dec 2026)

> **Cover note for the owner, from the author.** I recommend yes to all three questions.
> 1. **Should Bach's own marks always win?** Today a later step can quietly cancel the slurs and dots from Bach's print or Busoni's edition (it happens in the Mass on CAPELLA). I recommend this order: Bach's marks first, then the articulation decided from the music itself, then each instrument's habits. Fixing it is cheap and changes nothing you have already approved, apart from the Mass on CAPELLA, where you would hear before and after.
> 2. **Can "articulation by the music" become the default for every piece and every sound?** This is what you liked on the organ fugues: repeated notes clearly separated, leaps a little, steps hardly at all, and the subject phrased the same at every entry. Yes, but only after three small repairs: the layer order above, the beat counting in 3/8 and 6/8, and recognising inverted or stretched entries. Each family of instruments must also play it its own way: bows and tongues, not organ gaps. You would hear it on one listening page, checked by machine first, before anything ships.
> 3. **Should Busoni's piano edition stop being the hidden default on harpsichord and organ?** I recommend making it a choice you pick where you play, not something behind the Settings switch, with Bach's print always on.
>
> Nothing changes until you say so. The summary below gives the reasons; section E gives the cost of each step.

Read-only audit of how the game decides how long each note is held (articulation). Nothing was changed in the code or the sound.
Code paths are given so a builder can act; the owner can read the summary alone.

## One-page summary

**What the game does today.** Three things can shorten a note, applied one after another:
1. **The piece's own reading** (Busoni's edition, or Bach's print, or "period rules"), for pieces that have one. It is always on (the Settings switch was removed, D1255).
2. **Articulation by the music** (the organ fugues' "E / S / M" that the owner picked, and the Mass's "words" rule). It decides from the notes themselves: a repeated note is let go more, a leap less, a step hardly at all. The subject is articulated the same way at every entry, and strong beats are held a little longer. Today it is switched on for only 5 organ fugues (on PIPE ORGAN and BACH BRASS) and the Mass (on CAPELLA's sounds).
3. **The instrument's table** (practice.ts): average habits measured from modern pianists. One table each for harpsichord, piano and organ, and every other instrument borrows one of them.

**Verdict on the middle layer.** The idea is sound and well supported by Baroque sources. Ordinary notes are slightly detached. A repeated note needs a clear break. Strong beats are "good notes" held longer, as Quantz teaches. A subject's articulation is decided once and kept at every entry, which is Bach's own habit in his marked fugues. It is the best basis the game has for pieces without a reading. **But it is not ready to extend everywhere**, for four reasons:
- **It runs in the wrong order.** It shortens notes before the reading is consulted, so a shortened note looks "followed by a rest". Bach's or Busoni's printed slur or dot on that note is then **ignored**, and long notes are shortened a second time. This already happens in the Mass on CAPELLA.
- **It counts beats wrongly in 3/8, 6/8, 3/4 and 12/8** (it assumes quarter-note beats), so in the Gloria's 3/8 the "strong beat" rule falls in the wrong places.
- **The subject plan breaks on inverted, augmented or rhythmically changed entries** (it matches notes by time, not by shape).
- **It speaks keyboard.** Strings, winds and voices need it translated (bow changes, tonguing, breaths), not copied.

**The house.** There are two separate systems for the band's articulation and a third for the player's winds. Strings, winds, brass and voices all use the *organ's* table, and guitar and harp the *harpsichord's*. Busoni, a modern piano edition, is applied to harpsichord and organ, while "period rules" are withheld from modern sounds. Busoni and Bach's print sit behind a Settings switch, against the standing rule. HEAR THE SUBJECT plays the subject without the middle layer. The guitar quartet's scripts ignore articulation altogether. And a code comment says the wind articulation is off when it is on.

**The plan, in short** (details in section E):
1. Fix the order (the print's marks win), with no change to what the owner already approved.
2. Fix the beat counting.
3. Make the subject plan follow shape.
4. Clear the messes that change nothing audible.
5. Turn articulation by the music on for every piece without a reading, translated per instrument family, on **one machine-checked listening page**.

Steps 1 to 4 are cheap. Step 5 is the real improvement and needs the owner's ear.

**The one decision for the owner:** do you agree with this order of authority?
- **Bach's own print first.** Wherever Bach marked a note, that wins.
- **Then articulation by the music**, for every piece and every instrument, each family played its own way.
- **Then the instrument's habits.**
- **Busoni's piano edition only on modern instruments**, or only where you choose it.

If yes, steps 1 to 4 can be built now, and step 5 comes to you as one listening page.

---

## A. Is the middle layer musically sound?

### What it does (src/touch/music-articulation.ts)
- **E (by interval):**

  | Note | Let go early by | At most |
  |---|---|---|
  | Repeated note | 25% | an eighth |
  | Leap | 15% | a sixteenth |
  | Step | 5% | a thirty-second |
  | Before a rest | as written | |

- **S (the subject):** the first entry's articulation is planned once (a note of a quarter or more is detached more; a quick note that closes its beat a little more) and copied to every entry.
- **M (the metre):** on the bar's first or middle beat, let go half as much; off the beat, 1.3 times as much.
- **W (the words, the Mass):** a melisma is joined. A syllable's last note before a new syllable is a fresh start. A stressed syllable is held a little longer, never louder.
- **`short` / `scale`:** extra detachment of quick notes (the Mass on CAPELLA); everything halved (the recorded Gloria).

### What the sources say
- **The ordinary touch was slightly detached, not legato.**
  - C.P.E. Bach, *Versuch* (1753), I.3 §22: notes that are neither marked legato nor staccato are held for about half their value. That was his own north-German norm; many think it describes quick, light passages.
  - Marpurg (1755) also makes "ordinary" playing slightly lifted.
  - Türk (1789), writing later, says almost full length.
  - The game's 5% on a step is at the legato end of this range: safe for modern ears and for the owner's taste ("too much detaching", on the Gloria).
- **Couperin**, *L'art de toucher le clavecin* (1716): small silences ("silences d'articulation") mark the groups on the harpsichord, which cannot accent. Articulation by length is exactly the harpsichordist's and organist's tool, and it is why the game ties articulation to length and never to loudness. That fits the standing rule.
- **Quantz**, *Versuch* (1752), XI §12: "good" and "bad" notes (quantitas intrinseca). The note on the beat is inwardly longer and weightier, the one between beats lighter. That is M, rendered as length. XVII (on strings): the bow neither dragged nor hacked; quick notes light.
- **Repeated notes:** organ method books in the historical tradition, all modern, teach a clear break before a repeated note, and a leap detached more than a step. Examples: Laukvik, *Historical Performance Practice in Organ Playing* (1996); Ritchie & Stauffer, *Organ Technique: Modern and Early* (1992). That is E.
- **Bach's own marks:** John Butt, *Bach Interpretation* (1990), shows that where Bach marked articulation he often marked a figure once, or at the subject's first entries, and expected the player to carry it on. That is S. Butt also shows Bach slurring sighing pairs and step-wise groups, and separating leaps. That supports E.
- **Leopold Mozart** (1756) on bowing, and **Hotteterre** (1707) on tonguing: each instrument has its own way of grouping (bow strokes, tu/ru tonguing). The *principle* carries across; the *mechanism* does not.

### Verdict
- **E and M are sound in principle.** They are a cautious, modern-ear-friendly version of what the treatises describe.
- **S is plausible.** It is the right idea, with a fragile implementation.
- **W is sensible** (melismas joined, syllables re-articulated), and the stress rule is honestly labelled "rough".

### Is it well implemented? Four faults
1. **The order of the layers** (see B). This is the biggest fault.
2. **The metre** (`metre()`, lines 97-100) treats a quarter note as the beat and half a bar as the strong point. It is right in 4/4 and 2/2. It is wrong in 3/4 (half a bar falls mid-beat), and in 3/8, 6/8 and 12/8 (the beat is a dotted quarter or an eighth). The Gloria (3/8) and every gigue are affected. `closesBeat` in the subject plan (line 108) has the same fault.
3. **The subject plan** (lines 102-116) copies releases by *time from the entry's start*. An inverted entry still lines up, because the rhythm is the same, but the "repeated note" decision was made on the original's intervals. An augmented entry, an answer with a changed head, or a stretto fragment gets the wrong notes, or none. It needs to match by note index within the entry, and recompute the interval rule per entry.
4. **No family translation.** The same lengths go to an organ pipe (which stops dead), a plucked string (which is already decaying) and a bowed string (where a short gap sounds like a hole unless it is a bow change).

### Can it extend to every instrument and piece without a reading?
Yes, after the four fixes. It needs nothing from the score but notes, metre and entries, which the game already has for every piece. Rework is modest: fix the order, the metre and the plan, then add a small per-family translation:

| Family | Translation |
|---|---|
| Keyboard and organ | Lengths as now. |
| Plucked (harpsichord, lute, guitar, harp) | Smaller releases: decay already separates the notes. Repeated notes still re-plucked. |
| Bowed strings | Most releases become bow changes with no silence. Real gaps only on repeated notes, leaps of a sixth or more, and before strong beats. |
| Winds and brass | Tonguing grouping. wind-art.ts already knows the T/d patterns for the player, so reuse it for the band. |
| Voices | W where there are words. Without words, a vowel legato with breaths at phrase ends. |

---

## B. Why is it the middle layer, and is the layering right?

### How it is wired
In `src/bench/proto-game.ts` (around line 492), layer 2 *rewrites the note lengths* of the band's lines. Then `phrase()` (src/touch/phrasing.ts) runs layers 1 and 3 on the rewritten notes.

Inside `phrase()`, `marked()` first asks whether the next note starts after this one ends. If so, the note is "before a rest", and the reading's marks are **never looked at**. A note shortened by layer 2 now always looks like that. So:
- **A slur or dot from Busoni or Bach's print on that note is skipped.** The reading's slur needs the notes to touch (`gapLater`).
- **A note of a beat or more is held at 0.95 again** (0.92 on harpsichord), on top of layer 2's release. That is double shortening.

This bites wherever a piece has both a reading and layer 2 on the same sound: today, the Mass on CAPELLA, which has the CAPELLA reading. It will bite everywhere if layer 2 is extended.

It is "the middle layer" by history, not design: it was added later as a prototype, and the simplest place to insert it was before the existing phrasing.

### What should override what
1. **Bach's own marks** (the print, or an Urtext reading), wherever they exist. They are the composer's.
2. **Articulation by the music** (E/S/M/W, per family) for every note the print leaves unmarked, which is most notes.
3. **The instrument's own habits** (the table), only as a fallback and for things the music rules don't cover: the hold at a phrase end, and suspensions.
4. **An editor's reading** (Busoni) as a *choice*, a style the owner picks, not the default on period instruments.

**How to build it:** layer 2 should stop rewriting `dur`. Instead, give `phrase()` the layer-2 length as one more input and use it in a new branch: after the reading's marks are checked, before `decide()` is asked. The "before a rest" test must then look at the *written* score, not the rewritten one.

---

## C. Where the house is messy

### Duplicated or parallel systems
- Three systems decide articulation independently:
  - layer 2 (music-articulation.ts);
  - the band's phrasing and table (phrasing.ts and practice.ts, with their own constants: TOUCH, ART_HOLD, GAP_BEATS, OVERLAP_S, SLUR_SHAPE, GAP_MAX_SHARE);
  - the player's wind articulation (wind-art.ts, with five style families and T/d/s patterns).

  The band and the player never share rules, so a wind player and the band's wind can articulate the same figure differently.
- The interval releases are written three times in music-articulation.ts: E's table (line 137), W's table (line 131), and the plan (line 109). They should be one table.
- The bowed strings have a fixed "change bow on every join" rule (STRING_BOW_CHANGE) and no bowing plan. The player's bow (bow.ts) is expressive, but the band's bows are mechanical.

### Instruments borrowing the wrong table
- `patchKind()` in practice.ts sorts every sound into harpsichord (plucked or decaying), organ (sustained) or piano. So violins, flutes, oboes, trumpets and choirs use the **organ's** table, and guitar, lute and harp the **harpsichord's**.
- And all three tables were **measured from modern pianists** (the ASAP data set), not from historical players. That is usable as an average "sounds human" layer, but it is not Baroque practice, and it is not any family's.

### Contradictions
- **Busoni on period instruments, but period rules not on modern ones.** Busoni's markings, from a piano edition of 1894 onward, are played on harpsichord and organ (by design, so the owner hears them everywhere). "Period rules" are withheld from "modern" sounds (NOT_PERIOD in readings.ts).
- **BACH BRASS** is listed as "modern" (no period rules), yet it gets the organ fugues' articulation by the music.
- **(Fixed, D1255: the switch is removed, the markings are always on.) The Settings switch BUSONI'S MARKINGS** turned off Busoni, Bach's print *and* period rules together. It hides real musical content behind a switch, against the owner's rule ("I don't wanna have to go to settings"). It also means Bach's own print marks can be switched off by a toggle named after Busoni.

### Dead or stale
- **Stale comment.** The header of `src/touch/wind-art.ts` (and the comment near `windArt` in mechanics.ts) says the wind articulation is "default off". The code's default is `"piece"` (on).
- **A developer switch for the player's wind articulation** (`MECH.windArt`) still exists. Either keep it as a developer switch, documented as such, or remove it.
- **A promise never kept:** the Goldberg Variations' 1741 print articulation was noted as "to follow" and never done.

### Knowledge the game has and ignores
- **HEAR THE SUBJECT** (`performSubject` in readings.ts) plays the subject with the reading and the table but **without** articulation by the music. So the subject the player is taught sounds different from the subject in the fugue.
- **The guitar quartet scripts** render with articulation switched off (`"artic": null`, and quartet-pre.js ignores the articulation code), so their listening clips do not show the game's articulation at all.
- **The fugue analysis already knows** every entry, inversion and augmentation (f.entries), but the subject plan matches by time and ignores it.
- **The tempo and metre data** (barTicks, bars) are present, but the metre rule ignores the time signature's beat.
- **The research files** (docs/research/MASS-B-MINOR-ARTICULATION.md, ORGAN-FUGUES.md, CLAVIER-UEBUNG-III.md, KEYBOARD-SUITES-PRINT-READING.md) hold source-based articulation knowledge piece by piece. Only the Mass and five organ fugues use any of it.
- **docs/PIECE-KNOWLEDGE-REPORT.md** names families.ts as an articulation file. It holds only colours, legends and give-way counts. Correct that report.

---

## D. What Bach's 1751 print of the Art of Fugue actually marks (simply)

- The first edition (published 1751, after Bach's death, prepared from his engraving copy by his family and pupils) prints **almost no articulation**. Most notes carry no mark at all. The player was expected to know how to articulate.
- **What there is:**
  - **Slurs, mostly over pairs or small groups of notes:** the "sighing" two-note figures, and some step-wise groups. They tell the player to join those notes and lift after them.
  - **A few dots or strokes** over notes to be played short.
  - **Fermatas,** mostly at final chords.
  - The **French-style dotted rhythm** of the counterpoint marked "in Stylo Francese" (Contrapunctus 6). It is written in the rhythms themselves rather than with marks.
- **In the game's encoding** (the edition of 1878, which follows the print, kept only where two independent modern encodings agree), the 19 pieces carry **152 slurs and 134 dots or fermatas in all**. That averages fewer than ten slurs a piece across hundreds of notes.
- **What that means for the game:** Bach's print tells us *where* to join or separate in a handful of places, and leaves everything else to the player's knowledge of style. That knowledge is exactly what articulation by the music tries to supply. So the print and the middle layer don't compete: the print marks the exceptions, and the music rules fill the rest.
- *Caution:* specific bar-by-bar locations should be checked against a facsimile (for instance the Bach Digital facsimile of the 1751/52 print) before being quoted to anyone. This audit did not compare the encoding with the facsimile itself.

---

## E. Ranked cleanup and improvement plan

"Sound" means the step changes what players hear, so it needs a **machine-checked listening page and the owner's ear** before it ships (standing rule).

| # | Step | Cost | Risk | Sound? | What makes it safe |
|---|---|---|---|---|---|
| 1 | **Fix the order of the layers.** Layer 2 becomes an input to `phrase()`, not a rewrite of the notes. The print's and the reading's marks win, and "before a rest" reads the written score. | Small (one function, plus a test) | Low | Yes, but only in the Mass on CAPELLA (marks now honoured, no double shortening) | A test that a slurred note with layer 2 keeps its slur and is not shortened twice. A listening page with the Mass on CAPELLA, before and after: A/B, note counts, each line alone. |
| 2 | **Fix the beat counting** for 3/4, 3/8, 6/8, 9/8 and 12/8 (beat from the time signature; strong beats from the metre, not half a bar), and the same in `closesBeat`. | Small | Low | Yes: the Gloria and every triple or compound piece where layer 2 is on (today only the Gloria) | A unit test per metre. One clip of the Gloria. |
| 3 | **Subject plan by shape:** match the plan by note index within each entry, recompute "repeated note" per entry, and skip entries whose rhythm differs (augmentation, changed answer head) or scale them. | Small to medium | Low | Slight, on the 5 organ fugues | A test on a fugue with inversion and augmentation (Art of Fugue 5-7). Organ-fugue clips A/B. |
| 4 | **Clean the house (no sound change):** one interval table; correct the wind-art and mechanics comments; correct PIECE-KNOWLEDGE-REPORT on families.ts; record the Goldberg print as open in BACKLOG. | Tiny | None | No | `npm run test:full`, tsc and build. |
| 5 | **HEAR THE SUBJECT uses layer 2**, so the taught subject matches the fugue. | Tiny | Low | Yes, the subject preview only | One clip per family. |
| 6 | **Take the readings out from behind the Settings switch.** Bach's print always on where it exists; Busoni offered as a *choice* (a reading in the piece or sound picker), not a hidden switch. Decide whether Busoni plays on period instruments. | Small | Medium (changes what many pieces sound like by default) | Yes | The owner's decision first (it is a taste call). Then a page: the same piece with the print alone vs with Busoni, on harpsichord and piano. |
| 7 | **Per-family translation of layer 2** (keyboard, plucked, bowed, wind, voice), reusing wind-art's tonguing for the band's winds and adding a simple bowing plan for the band's strings. | Medium | Medium | Yes | **Experts:** a Baroque violinist or violist (bowing), a recorder or traverso player (tonguing), a lutenist or harpist (plucked releases). An AI reviewer prompted with Quantz XVII and L. Mozart could pre-check before human advice. **Machine checks:** each line alone sounds as notes; no gaps longer than X ms on a bowed step; note counts match. |
| 8 | **Turn articulation by the music on for every piece without a reading,** on every sound, in each family's version. | Small (once 1-7 are done) | **High** (changes almost every piece) | Yes, everywhere | One listening page: about 8 pieces × 4 families, A (today) / B (new), machine-checked by the standing checklist. The owner listens before anything ships. Roll out by family if he prefers. |
| 9 | **Replace the modern-pianist tables** for non-keyboard families with simple family defaults (or drop them where layer 2 covers the same ground). | Medium | Medium | Yes | After 8, the same page method. Keep the piano table for the piano. |
| 10 | **The Goldberg print**, and other prints the research files already cover (Clavier-Übung III, the keyboard suites): encode their marks as "the print" readings. | Medium per collection | Low | Yes, where marks exist | The same method as the Art of Fugue: two independent encodings must agree; spot-check against a facsimile. |
| 11 | **The guitar quartet scripts** render with the game's articulation, so their clips are honest. | Small | Low | Clips only | Re-render; note counts. |

### Experts and checks that would help most
- **A historically informed keyboardist or organist** to review E/S/M once (a half-hour listen to 5 clips) before step 8. Their verdict outweighs any treatise reading.
- **A Baroque string player and a wind player** for step 7.
- **Machine checks**, on every page (the standing checklist):
  - note counts per clip;
  - each line alone has a clear fundamental at the written pitches;
  - variants differ from A where claimed;
  - no line masks the others.

  New for articulation: the **gap lengths per family** (no silent holes in bowed or sung legato; repeated notes always audibly separated), measured from the render.

### Sources cited
- C.P.E. Bach, *Versuch über die wahre Art das Clavier zu spielen* (1753), I.3.
- F.W. Marpurg, *Anleitung zum Clavierspielen* (1755).
- D.G. Türk, *Klavierschule* (1789).
- F. Couperin, *L'art de toucher le clavecin* (1716).
- J.J. Quantz, *Versuch einer Anweisung die Flöte traversiere zu spielen* (1752), XI and XVII.
- L. Mozart, *Versuch einer gründlichen Violinschule* (1756).
- J. Hotteterre, *Principes de la flûte traversière* (1707).
- J. Butt, *Bach Interpretation: Articulation Marks in Primary Sources of J.S. Bach* (Cambridge, 1990).
- J. Laukvik, *Historical Performance Practice in Organ Playing* (1996).
- G. Ritchie & G. Stauffer, *Organ Technique: Modern and Early* (1992).
