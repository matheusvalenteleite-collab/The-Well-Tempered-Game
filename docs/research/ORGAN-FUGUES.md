# Bach's organ fugues (BWV 531-551, 574-579) and the A minor prelude BWV 543 in the game: first research

Research only, written 28-30 November 2026 by the second account's session (branch `claude/organ-fugues-research`). Nothing was
built, no game code changed, no decision number taken. Method and layout follow `docs/research/ORGAN-TRIO-SONATAS.md`. BWV 552
is left to the Clavier-Übung III session. Files and checks: `data/sources/organ-fugues/SOURCE.md`.

## The owner's rulings (30 November 2026)

- **The five:** BWV 578, 542, 537, 543 (prelude and fugue) and 544, as suggested in section 5.
- **Both sounds to hear first:** organ and a brass band, on a listening page, before either becomes the default.
- **Historically accurate organ performance** to guide the sound: section 7 (what Bach's organs and playing were like, and what
  that means for the game's organ and brass).
- **IMSLP files:** the owner downloads them by hand and puts them in Google Drive; the precise links are in section 8. Done 30 Nov
  (the Neue Bach-Ausgabe scans of all five; nothing more for now): the check is section 9.

Open still: questions 3-6 of section 6 (the 543 prelude's line, the fugues without sources, the pedal as a player's part, the
section's name).

## Summary

1. **The fugues suit the game well: four real voices (one has five layers), the pedal one of them**, entering one at a time,
   like the WTC fugues the game was built on. No chords to divide except a few final bars (D363 covers those).
2. **Free, machine-readable scores exist for 13 of the 27 works**: Mutopia (public domain or CC BY-SA) for 533, 536, 542, 544;
   PDMX (CC0 or public domain) for 531, 537, 540, 541, 542, 543, 549, 578; and only a piano version for 532. **Nothing clean for
   534, 535, 538, 539, 545, 546, 547, 548, 550, 551, 574, 575, 576, 577, 579** (some have files behind IMSLP's human check).
3. **Quality, where checked against a second file, is high**: BWV 542's two independent scores agree on 99.4% of their notes;
   578's 97-99%; 537 98.8% and 543 96% against MIDI files. Several PDMX files write the pedal an octave low (16-foot pitch): a
   one-line fix when building, not a note error.
4. **The game's fugue analysis works on them**, with one limit: it finds subject, answer and entries by itself in 531, 537, 540,
   542, 544, 549 and 578; in 533 and 536 it needs the subject given by hand (the game already allows this, D751's `theme`);
   in the fugues with long, figured subjects (541, 543, 578) it finds more entries when told to look for a shorter head.
5. **Authorship:** IMSLP flags BWV 534 ("uncertain") and 576 ("spurious", after Grove). The literature also doubts 577, and the
   organ version of 539's fugue is an arrangement of the violin fugue BWV 1001 by an unknown hand (**these two not verified
   here**: Wikipedia and Bach Digital were blocked from this session). None of the doubtful ones has a clean source anyway.
6. **Suggested first slice (five): BWV 578, 542, 537, 543 (prelude and fugue), 544.** Reasons in section 5.

## 1. Sources

Cheap routes only (files that already hold the notes). Detail and file names: `data/sources/organ-fugues/SOURCE.md`.

| Source | What it has for these works | Rights |
|---|---|---|
| **Mutopia** (github.com/MutopiaProject/MutopiaProject, `ftp/BachJS/`) | 533 (BG), 536 (BG), 542 (Peters, Urs Metzger, the typesetter of the clean trio sonata 529), 544 (Peters, Metzger); 549's prelude only | 533, 542: public domain; **536, 544: CC BY-SA 3.0** (credit line, as for D366's precedent) |
| **PDMX** (Zenodo 15571083; 40 rows for these numbers) | organ scores of 531, 537, 540, 541, 542, 543, 549, 578 (four of 578); 532 only as a piano version; 546 only as arrangements (viola duet, brass) | CC0 / public domain |
| **IMSLP** (work pages read through its API, 30 Nov) | typeset files behind the download check for 532, 538, 541, 543, 544, 545, 550, 576, 577, 578, 579 (mostly Werner Icking Archive); several are arrangements; licences CC BY, CC BY-SA, or NonCommercial | listed in SOURCE.md; **not opened** |
| **GitHub** | no Humdrum, OpenScore or DCML organ fugues; MIDI files (Dean Lampe 1996, Gary Bricault, others) in ianbacus/midi-and-guitar-tabs | MIDI: rights unclear, **cross-check only** (D366) |

## 2. Fugue by fugue

Measured from the files (bars, voices, the pedal's entry and pace, entries found) where a source exists; the rest from the
general literature, marked *(lit.)*, **not verified**. "Notes/q": notes per quarter while the voice is playing. Durations are
estimates at usual tempi, not timings.

| BWV | fugue | source | voices | the pedal | subject and entries (game's analysis) | stands alone? |
|---|---|---|---|---|---|---|
| 531 C | 74 bars, 4/4, ~3 min | PDMX (CC0) | 4 | enters bar 23, sparse (0.4 notes/q), one subject entry (b. 36) | **automatic**: repeated-note subject of 33 notes; 13 entries | yes, an early piece, short and lively |
| 532 D | 137 bars, alla breve, ~5½ min | PDMX piano version only | 4 *(lit.)* | famous, virtuosic, with the subject *(lit.)* | fails on the piano version (octaves mixed in) | **yes**: Bach also left it separately (BWV 532a, per IMSLP) |
| 533 e | 36 bars, ~2 min | Mutopia (PD) | 4 (+ the pedal taking over the bass) | from bar 12, plain (0.7) | subject needs giving by hand (its repeated-note head varies in rhythm); then 10 entries | yes, but very short |
| 534 f | | none | 5 *(lit.)* | | | **doubtful authorship** (IMSLP) |
| 535 g | | none | 4 *(lit.)* | | | ends in a free toccata coda *(lit.)* |
| 536 A | 182 bars, 3/4, ~4½ min | Mutopia (CC BY-SA) | 4 | from bar 33, plain (0.5) | the answer's head is changed in rhythm, so the automatic subject fails; by hand: 18 entries | yes, a gentle dance-like fugue |
| 537 c | 131 bars, 2/2, ~4½ min | PDMX (PD) | 4 | enters bar 11 with the subject; plain (0.5) | **automatic**: 17-note subject, 11 entries; a chromatic middle section and a return (da capo) | yes |
| 538 d "Dorian" | 222 bars *(lit.)* | none | 4 *(lit.)* | | stile antico, long notes *(lit.)* | yes |
| 539 d | | none (MIDI only) | 4 *(lit.)* | | | an arrangement of the violin fugue BWV 1001; **the organ version's arranger doubtful** *(lit.)* |
| 540 F | 170 bars, 2/2, ~6 min | PDMX (CC0) | 4 | enters bar 18; long notes (0.35) | **automatic** for the first subject (8 notes in half notes, 13 entries); it is a double fugue: the second subject needs giving by hand | yes |
| 541 G | 83 bars, 4/4, ~3½ min | PDMX (CC0) | 4 | from bar 8, **lively** (1.6) | automatic: 6 entries; with a shorter head, 12 | yes |
| 542 g "Great" | 115 bars, 4/4, ~6 min | Mutopia (PD) + PDMX (CC0) | 4 | from bar 14, **lively** (1.4), states the subject | **automatic**: 38-note subject (the Dutch song), 17 entries, all four voices | **yes, most of all**: copied separately from the fantasia in many old sources *(lit.)* |
| 543 a | 151 bars, 6/8, ~4½ min | PDMX (CC0) | 4 | from bar 26 with the subject, lively (1.3), a **pedal solo** near the end *(lit.)* | automatic: 50-note running subject, 7 entries; with a shorter head, 13 (a few spurious) | yes; ends in its own toccata flourish |
| 544 b | 88 bars, 4/4, ~5 min | Mutopia (CC BY-SA) | 4 | from bar 8 with the subject; walking (1.0) | **automatic**: 20 notes, 9 entries | yes, calm and long-breathed |
| 545 C | | none clean (orchestration on IMSLP) | 4 *(lit.)* | | | yes |
| 546 c | | arrangements only | 5? *(lit., uncertain)* | | | the pairing with its prelude may be later *(lit.)* |
| 547 C | | none | 4 + pedal *(lit.)* | the pedal enters only near the end, with the subject in augmentation *(lit.)* | would be a fine test of `findTransformed` | yes |
| 548 e "Wedge" | 231 bars *(lit.)* | none | 4 *(lit.)* | | da capo fugue with toccata episodes *(lit.)* | yes, but long (~8 min) |
| 549 c | 59 bars, 4/4, ~3 min | PDMX (CC0) | 4 in the manuals, + the pedal | **enters only at bar 40, with the subject**, then flourishes (1.5) | **automatic**: 39-note subject, 9 entries incl. the pedal's | yes |
| 550 G | | none clean | 4 *(lit.)* | | | yes |
| 551 a | | none | | | several fugal sections inside one piece *(lit.)* | **no**: the sections run on into each other |
| 574 c (Legrenzi) | | none | 4 *(lit.)* | | double fugue on two themes, then combined; a cadenza (574a is the version without it, per IMSLP) | yes |
| 575 c | | none | 4 *(lit.)* | | | yes |
| 576 G | | none clean (NC file) | | | | **doubtful**: Grove "spurious" (IMSLP) |
| 577 G "Gigue" | | none clean (CC BY-SA MusicXML behind the check) | 3 *(lit.)* | | 12/8 | **doubtful** *(lit.)* |
| 578 g "Little" | 68 bars, 4/4, ~4 min | PDMX (CC0, 3 independent files) | 4 | enters bar 17 with the subject; moderate (0.9) | **automatic**: 51-note subject, 7 entries (8 with a shorter head) | **yes**, written as a fugue alone |
| 579 b (Corelli) | | none clean (NC file) | 4 *(lit.)* | | on Corelli's op. 3 no. 4 (IMSLP) | yes |

**Ornaments** are in the files (e.g. 578: 12 trills and a mordent; 543: 13 signs; 549: 19; 533: 19 mordents; 536: none) and would
be checked against the Bach-Gesellschaft print as for the fugues before (D206).

**What the voices give the player:** the top voices run at 2-2.7 notes per quarter in the lively fugues (542, 543, 578), like a
busy WTC fugue; inner voices 1-1.3. The pedal is a real line, a player's part, in 541, 542, 543 and 549 (and 532, without a
source); in 531, 533, 536, 537 and 540 it is slow or sparse and by the "no dull lines" rule stays with the band.

## 3. The prelude of BWV 543

53 bars, 4/4, ~3½ min; PDMX (CC0, 94.7-95.2% against two MIDI files). Its shape, measured bar by bar:
- bars 1-9: a single line of semiquavers for the manuals alone (first the right hand, then the left);
- bars 10-23: the line over a long pedal note, the two hands answering each other;
- bars 24-28: **a pedal solo** (bars 26-27 the pedal alone, 16 notes a bar);
- bars 30-35: fast manual runs; bars 36-45: sequences in four parts over a walking pedal; bars 46-47 a second short pedal solo;
- bars 48-53: a closing toccata in chords.

For the game: mostly **one virtuoso line passed between the hands and the feet**, not four voices. It plays like the game's
single-line pieces (a prelude, the lute pieces) rather than a fugue: the player could take "the line" (whichever hand or the pedal
has the running notes), which needs the line to be joined from the layers by hand (where it moves between staves), and the final
chords divided (D363). The two pedal solos are a gift for a pedal player. Two passages (bar 23, bars 37-45) have several layers at once and need
checking (chords and doubled notes in the file). No tempo change inside it. **Rough work: medium**, mostly that joining.

## 4. Fit with the owner's rules

- **Whole works, no added notes:** each fugue whole; preludes and fantasias not taken (except 543's, as asked). The prelude-less
  fugues are complete pieces (section 2's last column); 551 is the only one that cannot be cut out.
- **The bass stays audible:** the pedal is the bass; the usual balance check (bass-phone, D1046) applies, with the PDMX pedals
  raised to their real octave first.
- **MORE BACH behind the ricercar, real names:** a new section, e.g. ORGAN FUGUES.
- **Sound:** these are organ works; PIPE ORGAN was remade after "flat and dull" (D302) and the owner found the old organ trio
  "horrible" (D437). Unlike the trio sonatas, these fugues are rarely played by ensembles, but the PDMX arrangements (brass,
  clarinets, saxophones of 578 and 542) show they work for winds: BACH BRASS is a natural one to hear. **The owner listens first.**
- **Repeats and tempo changes:** none inside the fugues measured. 537's fantasia is in 6/4 and its fugue in 2/2, but they are
  separate pieces.

## 5. Suggested first slice: 578, 542, 537, 543, 544

| rank | fugue | why | rough effort |
|---|---|---|---|
| 1 | **578 "Little" G minor** | the best-known organ fugue; CC0; three independent files agree; analysis automatic; four clear entries, the pedal one of them; 4 minutes | small |
| 2 | **542 "Great" G minor** | two independent clean scores (99.4%); 17 entries found by themselves; a lively pedal part; copied alone in Bach's time | small |
| 3 | **537 C minor** | clean (98.8%); automatic analysis; a different character (slow, with a chromatic middle and a return); 4½ minutes | small |
| 4 | **543 A minor, prelude and fugue** | asked for; the fugue clean (96%) with a pedal solo; the prelude the first "single line" organ piece | medium (the prelude's line) |
| 5 | **544 B minor** | Mutopia's Peters edition by the same reliable typesetter; automatic analysis; calm; CC BY-SA (credit line) | small, but no second witness |

Alternates: 531 (short, clean, automatic, but no second witness and a dull pedal) and 549 (clean, automatic, the pedal's late
entry is dramatic). 540 waits for its second subject to be given by hand; 532 and the others wait for sources.

Common work for any of them: entries in the piece table (`tools/touch/more-bach.ts`, its `xmlVoices`, `xmlRanges` for the fugue's
bars, the pedal's octave), checking ornaments against the print, editorial tempi, card pictures, tests in the style of the
Musical Offering's, and a sound choice with a listening page.

## 6. Questions for the owner

1. ~~Sound~~: both, organ and brass, to hear first (ruled 30 Nov; section 7).
2. ~~Slice~~: the five (ruled 30 Nov).
3. BWV 543's prelude: worth the work of a "single line" part, or the fugue only for now?
4. The fugues without free sources (532, 538, 547, 548 are the famous ones): download IMSLP files by hand (a few clicks each, some
   are arrangements or NonCommercial), or leave them for now?
5. Is the pedal offered as a player's part where it is lively (541, 542, 543, 549), and left to the band where it is plain?
6. MORE BACH section name: ORGAN FUGUES, or other?

## 7. The historical organ, for the sound choice (researched 30 November 2026)

What Bach's organs sounded like and how he played them, against what the game's PIPE ORGAN does now (`src/touch/registration.ts`,
`instrument-tuning.ts`; D322, D327, D349, D357). Sources: Forkel's biography (1802; Terry's translation, 1920, archive.org
`johannsebastianb00forkuoft`), Spitta's *Bach* (English, 1884-99, vol. 1, archive.org `johannsebastianb01spituoft`, which prints
Bach's own organ plans), Haynes, *A History of Performing Pitch* (2002; its chapters "Germany 1700-1730: Cammerton, Chorton,
Cornet-ton" and "Sebastian Bach and Pitch", DOI 10.5040/9798216407690.ch-006; **the chapter's text not read here**), and Boren 2021
on the Thomaskirche's acoustics (already used by D349). Wikipedia, Bach Digital and the scholarly search sites blocked or
rate-limited this session; points marked *(lit.)* are general organ scholarship, **not verified against a text**.

| | Bach's practice | the game's PIPE ORGAN now | for the listening page |
|---|---|---|---|
| **Registration of a fugue** | Full organ. Forkel: after improvising on solo stops, "last came a Fugue, with full Organ". BWV 544 is headed *pro Organo pleno* (in the Peters text Mutopia follows). The *plenum* = the principal chorus (16', 8', 4', 2', quint) crowned by mixtures *(lit.)*. One registration for the whole fugue: these organs had no swell box *(lit.)*. | default PRINCIPAL (Principal 8' + Octave 4'): lighter than a plenum. Its MIXTURE stop (VCSL's recorded Principal-to-Mixture chorus) is the plenum. | **the historical clip on MIXTURE**, unchanged from the first bar to the last; PRINCIPAL as now for comparison. For 578 a lighter chorus is also usual today *(lit.)*: hear both. |
| **The pedal** | Weight and a reed. Bach's plan for Mühlhausen (1708, printed by Spitta): a 32-foot wood Untersatz, "which gives to the whole organ the greatest weight", and the Posaune (pedal trombone) rebuilt "by which means a much greater gravity of tone can be got". His Arnstadt organ (1703) had a pedal Posaune too. Forkel: Bach tested a new organ by drawing every stop, "to find out whether the instrument had good lungs". | Subbass 16', Octavbass 8', Choralbass 4' (flue pipes only); under MIXTURE, VCSL's recorded pedal. | the pedal of the plenum **with a 16' reed** (the game has a Trompete; a Posaune 16' would be new, or the Trompete an octave down: to test by ear). Balance by the bass-phone check (D1046): the pedal audible, never louder than the rule allows. |
| **Pitch** | Church organs stood at **Chorton**, higher than chamber pitch; in Leipzig about a semitone above today's A = 440, i.e. near A = 465 *(Haynes's subject; the figure from general knowledge)*. Bach's cantatas were written out a tone apart for organ and for strings because of it *(lit.)*. | A = 415 ("baroque pitch", Kammerton): about **a whole tone lower** than Bach's Leipzig organs. D327's own note says "Chorton for the organ". | **clip at A = 465 against A = 415.** The music sounds a tone higher and brighter at 465. A pitch change for the organ is a sound change: the owner decides by ear. |
| **Temperament** | A circulating well temperament, not meantone: these fugues need every key. Example from our files: 544's subject begins B-A♯-B and its answer F♯-E♯-F♯; a meantone organ has no in-tune A♯ or E♯. Bach is reported (Kirnberger, via Marpurg) to have tuned all major thirds a little sharp *(lit.)*; Silbermann's organs, which Bach played, used a milder, meantone-like tuning that the two reportedly disagreed about *(lit.)*. | Werckmeister III (1691) at 415. | **keep Werckmeister III.** It is a defensible choice, and no change is needed. (Neidhardt's temperaments, used in Leipzig's circle, are an alternative: not needed for a first test.) |
| **Touch** | Notes distinct, "neither too long nor too short" (Forkel on Bach's touch; the same applies to the organ, he says, with a different style). The modern unbroken legato is a 19th-century ideal *(lit.)*. A pipe speaks with a short noise at its start (the "chiff") *(lit.)*. | D302's "legato and detached" (every sound); D349 gives each joined note its own pipe attack. | the band's voices slightly detached at the historical clip. The owner's rule is untouched: the **player's** legato is still the thumb-to-thumb pass (CLAUDE.md); this concerns only how the band's notes end. |
| **Room** | The Thomaskirche, occupied, about 2.3 s of reverberation (Boren 2021). Arnstadt and Mühlhausen were smaller churches *(lit.)*. | CHURCH, 2.6 s (1.7 s on a phone). | as now. |
| **Wind** | Wedge bellows worked by hand: the wind (and so the pitch) gives slightly under full chords *(lit.)*. | steady wind. | optional and subtle; it would change pitch, never loudness (the loudness rule, D508). Not for the first page. |
| **Tempo** | None marked in these five. | editorial (as for the trio sonatas). | moderate editorial tempi; the same in every clip so only the sound differs. |

**The brass band, historically.** Organ fugues on brass are a 20th-century arrangement tradition (the PDMX arrangements of 542
and 578 for brass, clarinets and saxophones show how common it is). Bach's own brass were Leipzig's town musicians: the trumpet,
and **the cornett with alto, tenor and bass trombones**, the consort that doubled the chorale voices in his cantatas and played
from the church towers *(lit.)*. Such brass played with the organ, at Chorton *(lit.)*. The game has:
- **BACH BRASS**: University of Iowa recordings of a modern trumpet, horn, tenor and bass trombone (D502, D579, D613), A = 415,
  Vallotti. The pedal line (MIDI 36-62 in our files) lies within the bass trombone's recordings (from B♭1).
- **Synthesized cornett and sackbut patches** (`sound.ts` `cornetto`, `sackbut`; no recordings). A recorded cornett was not
  looked for here. The cornett's usual compass stops near A5; 578's top line reaches C6, so a few notes would sit above it.

**Suggested listening page** (for whoever builds it; nothing built here). The same excerpts in every clip: 578, bars 1-22 (all
four entries, the pedal's last), and 544, bars 1-12 (its A♯s, a test of the tuning). Clips:
1. PIPE ORGAN as now (PRINCIPAL, Werckmeister III, A = 415, CHURCH).
2. The historical organ: MIXTURE plenum with a reed in the pedal, Werckmeister III, **A = 465**, the band slightly detached, CHURCH.
3. As 2, but at A = 415 (so the owner hears the pitch alone).
4. BACH BRASS as now (A = 415).
5. A town-musicians' consort: cornett and three trombones (the game's synthesized cornett until a recording is found), at A = 465
   with the organ's tuning.

The owner picks the organ clip and the brass clip; nothing ships before (CLAUDE.md: no sound change without listening).

## 8. Files for the owner to download (IMSLP), for Google Drive

Each link opens the IMSLP file page; its download button leads through IMSLP's "verify you are human" step. Every file was
checked to exist (IMSLP's API, 30 Nov). Suggested Drive folder: **WTC sources / organ-fugues**, keeping the file names as they are.

**Needed: the Bach-Gesellschaft print (1867-91, public domain)**, to read the ornament signs and settle the few notes where our
files disagree (as for the WTC fugues, D206):

| for | file page | what |
|---|---|---|
| BWV 537 | https://imslp.org/wiki/File:BWV0537.pdf | BG vol. 15, pp. 128-135 |
| BWV 542 | https://imslp.org/wiki/File:BWV0542.pdf | BG vol. 15, pp. 177-186 |
| BWV 543 | https://imslp.org/wiki/File:PMLP111731-BWV_543_last_page.pdf | BG vol. 15, pp. 189-198, **its last page missing** |
| BWV 544 | https://imslp.org/wiki/File:BWV0544.pdf | BG vol. 15, pp. 199-211 |
| BWV 578 | https://imslp.org/wiki/File:Bach_-_BGA_-_BWV_578.pdf | BG vol. 38, pp. 116-120 |

**For 543's missing last page** (a private check only: a modern edition, the Neue Bach-Ausgabe, 1972; IMSLP marks it public
domain, which may not hold in Europe, so never a source for the game, D366):
https://imslp.org/wiki/File:PMLP111731-Bach-orgelwerke05_praeludium-et-fuga-A-minor_BWV543_pp186-197.pdf

**Useful: two typeset editions that may hold machine-readable notes** (a second witness where we have only one file):

| for | file page | by, licence |
|---|---|---|
| BWV 544 | https://imslp.org/wiki/File:PMLP111732-bach_prelfug544_typeset.zip | Jean-Pierre Coulon, 2019, CC BY-SA 4.0 (the only second witness for 544; probably LilyPond, **not verified**) |
| BWV 543 | https://imslp.org/wiki/File:PMLP111731-bach_bwv543.zip | "Kapurai" after the BG, 2015, CC BY 4.0 (a third witness) |

Work pages, for anything else: https://imslp.org/wiki/Prelude_and_Fugue_in_A_minor,_BWV_543_(Bach,_Johann_Sebastian) and the
same pattern for the others (e.g. `Fugue_in_G_minor,_BWV_578_(Bach,_Johann_Sebastian)`,
`Fantasia_and_Fugue_in_G_minor,_BWV_542_(Bach,_Johann_Sebastian)`).

Nothing else is needed for the five: 578, 542 and 537 already have clean free files, checked against second witnesses.

## 9. The five checked against the Neue Bach-Ausgabe (30 November 2026)

The owner put IMSLP's scans of the Neue Bach-Ausgabe (NBA IV/5-6, Kilian) in Google Drive. A modern critical edition, better than
the 1867 print for this purpose; **used only as a private check, never as the game's source** (D366). Every place where our files
disagree with another witness was read in the scan (detail, with every bar: `data/sources/organ-fugues/check/NBA-CHECK.md`).

| fugue | source for the game | verdict | to do when building |
|---|---|---|---|
| **578** | PDMX 4197871 (CC0) | **confirmed**: right at all 15 disputed bars | ornaments: add a short trill (b. 2), two trills become mordents (b. 27 pedal, b. 65) |
| **542** | Mutopia (PD) | **confirmed**: right at all 8 disputed bars read (of 16) | add the trill on b. 77's long G |
| **537** | PDMX 2699226 (PD) | **usable with 8 note fixes** (b. 32, 34, 41, 65, 91, 115, 122) | the fixes (D751's `fixes`), the b. 102 trill moved to the top note |
| **543** | PDMX 5081090 (CC0) | **not yet usable**: 58 bars where both MIDI files disagree with it; the 3 sampled all went the MIDIs' way | read the 58 bars in the print (about an hour; the list is ready), or get the CC BY typeset file later |
| **544** | Mutopia (CC BY-SA) | **spot-checked** (b. 35-36, 88: exact) | none known |

So the build can start with **578, 542, 537 and 544**, and 543 follows once its 58 bars are read. The game's existing correction
mechanism (`fixes` in `tools/touch/more-bach.ts`, D751) takes the fixes as they are listed.

## Not verified (nothing above rests on it)

Authorship beyond IMSLP's two flags (577, 539's arrangement); voices and lengths of the works without sources (marked *lit.*);
whether 541's and 533's lower MIDI agreement (80-86%) hides errors in the scores; every entry list against the print; durations.
For section 7: Haynes's pitch figures (the chapter not read), the Kirnberger report on Bach's tuning, Silbermann's temperament,
the plenum's usual make-up and reeds, the town musicians' brass at Chorton: general scholarship, to be confirmed from the texts
if a decision rests on them.
