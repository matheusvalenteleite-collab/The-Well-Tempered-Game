# Articulation in the game: medium-detailed report (5 Dec 2026)

> **Cover note for the owner, from the author (a Sonnet 5.5 worker; research only, nothing was changed).**
> The game decides how long each band note is held in three layers: a printed or edited reading of the whole piece (68 pieces have one), "articulation by the music" (6 sets of pieces only), and a fixed table per instrument (everything).
> Your five-piece test ("moderately positive, but sometimes dubious") is fair: the method is sound, but it counts beats wrongly in 3/4, 6/8 and 12/8, and it can cancel Bach's own printed slurs.
> I recommend we repair those two faults first (no sound change for the organ fugues you liked), then make one listening page across four instrument families before turning it on anywhere else.
> Pieces without a reading (about 270) would get it only after you hear that page.
> **One question: shall I proceed this way, with the by-the-music layer as the future default for every piece without a reading, after you have heard the page? I will assume yes unless you say otherwise.**

*Articulation* here means how long each note is held before the next: joined, slightly apart, clearly apart. Loudness is never part of it (standing rule; your own loudness gestures are free, D1383, but the band's articulation is by length only).
Sources: docs/ARTICULATION-REPORT.md, ARTICULATION-AUDIT.md, ARTICULATION-PERIOD-RULES.md, ARTICULATION-LISTENING-TEST.md, `src/touch/music-articulation.ts`, `src/touch/practice.ts`, `src/touch/readings.ts`, decisions D309, D1164-D1189, D1309, D1318.

---

## 1. The three layers (and the order they should have)

| # | Layer | What decides | Applies to |
|---|---|---|---|
| 1 | **The piece's own reading** | Busoni (WTC, 48 fugues), Bach's print (Art of Fugue, 19 pieces), or period rules (one prelude) | 68 pieces, all sounds (period rules withheld on some, §3) |
| 2 | **Articulation by the music** (`music-articulation.ts`) | The notes: repeated note, leap, step, subject entries, beat, words | 5 organ fugues (on organ and Bach brass) and the Mass in B minor (on CAPELLA's sounds) |
| 3 | **The instrument's table** (`practice.ts`) | Kind of sound: harpsichord, piano or organ | **Every piece, every sound** |

The *intended* priority, which the audit recommends and the code does not yet follow: Bach's own marks first, then the music's rules for everything he left unmarked, then the instrument's habits as the fallback. Today layer 2 shortens notes **before** the reading is consulted, so a note it has shortened looks "before a rest" and the reading's slur or dot on it is ignored (and long notes get shortened twice). This only bites in the Mass on CAPELLA, since that is the only place layers 1 and 2 meet.

## 2. The pieces studied, and the pieces not

### Studied (their own articulation work)

| Piece(s) | What they get | Decisions |
|---|---|---|
| **48 WTC fugues** | Busoni's printed reading (slurs, dots), a character per fugue, plus the table | D385-D394, D309 |
| **Art of Fugue** (19 pieces; not Contrapunctus XIV) | "The Print": Bach's slurs and dots from the 1751 edition, kept only where two independent encodings agree (152 slurs, 134 dots/fermatas in all: fewer than ten slurs a piece) | D871 |
| **WTC II prelude 1** | PERIOD RULES: C.P.E. Bach (1753) and Türk (1789) applied by hand. One piece of 68 with a reading. Not on piano, string consort, DDSP strings, orchestra & organ, flute & harp, Bach brass, wind quintet (NOT_PERIOD, D1188; your words: piano is modern, and so is the consort) | D1166, D1187, D1188 |
| **Organ fugues BWV 537, 542, 543, 544, 578** | By the music, full version "SM" (subject + metre), on PIPE ORGAN and BACH BRASS only | D1164 (E: "much greater"), D1169 (SM), D1173 |
| **Mass in B minor** (27 movements) | Bach's marks plus the **words rule** (melisma joined, new syllable a fresh start, stressed syllable held a little longer) on CAPELLA only, with quick notes let go 0.3 more; the recorded Gloria halved after you said "too much detaching" | D1189, D1251, D1309, D1318 |
| **Harpsichord concertos** | Written-out trills played (ornaments, not articulation) | D367 |

### Not studied

All the rest, **about 270 pieces**: 47 other preludes, Inventions, Sinfonias, Goldberg (its 1741 print articulation was noted "to follow", D867, and never done), the suites, concertos, motet, cantata, most organ works. They have only the instrument table plus the print's ornaments. The research files for Clavier-Übung III, the keyboard suites and the Mass (`docs/research/`) hold source knowledge not yet used.

## 3. The general rules, one by one

**Printed readings (layer 1).** One whole reading per piece, never stacked: Busoni first, else Bach's print, else period rules. Always on (the BUSONI'S MARKINGS switch was removed, D1255). Busoni is a 1894 *piano* edition yet plays on harpsichord and organ too; this is a known contradiction in the audit (period rules are withheld from modern sounds, but a modern edition is not). The audit recommends Busoni become a choice you make where you play, with Bach's print always on.

**By the music (layer 2): the four rules.**
- **E, interval:** a repeated note let go 25% early (at most an eighth), a leap 15% (at most a sixteenth), a step 5% (at most a thirty-second); before a rest, as written.
- **S, the subject:** its first statement is planned once (a quarter or longer 25%, a quick note 5%, 20% where it closes a beat) and copied to every entry, so the ear recognises it. Bach does this in his marked fugues (Butt 1990).
- **M, the metre:** a note on a strong beat held longer (half the release), off the beat shorter (1.3 times). Quantz's "good and bad notes", by length only.
- **W, the words (Mass):** as above. Replaces E and S on a sung line.

Sources behind them: C.P.E. Bach, Versuch I.3 §22 (unmarked notes held about half their value, his north-German norm), Marpurg 1755, Türk 1789 (almost full length), Couperin 1716 (little silences instead of accents, which is why the game ties articulation to length), Quantz 1752 XI and XVII, Laukvik 1996, Ritchie & Stauffer 1992. The game's 5% step sits at the legato end of the range, on purpose.

**The instrument tables (layer 3).** Each band note is held a share of the time to the next onset, by what follows it:

| Table | Steps | Leaps (fourth+) | Other |
|---|---|---|---|
| Harpsichord | 94% (slow steps 93%) | 72% (clamp 40-130 ms) | quick leaps 90%; octaves 55%; repeats 55-65% |
| Piano | 93%, a little more joined | more apart, octaves wider | the lively mode lets leaps go a little more |
| Organ | 92% | 72% (clamp 40-140 ms) | repeats about 50%; quick leaps 90% |

On every table a dissonance is joined to its resolution, a voice arriving at a cadence lifts before the next start, and the bass's leaps are a little apart. Only these three exist. Plucked sounds (harp, guitar, lute) borrow the harpsichord's; **every sustained sound (strings, winds, brass, voices, synths) borrows the organ's**. All three were measured from 84 modern piano recordings of WTC fugues (ASAP data set): a "sounds human" average, not Baroque practice and not any family's.

**Period rules (D1187/D1188).** Stated plainly, since this was unclear: they exist for **one piece**, WTC II prelude 1. They are the last choice (Busoni, then print, then period). They play on harpsichord, organ, period bands and synthesizers, and not on the seven NOT_PERIOD sounds listed above. By the music is a separate layer applied after them; the two have never met on one piece.

## 4. What your five-piece test showed

Seed 20261204; five random pieces with no reading and no by-the-music articulation: bwv1079-8b (super16), bwv582 (chamber organ), bwv988-25 (vocal synth), wtc2p21 and wtc1p09 (baroque band). Each clip from bar 1, up to 25 s, A (today) against B (SM). Machine checks all passed: only lengths differ, no stolen notes, pitch clear in 94%+ of notes per line, hiss under 0.6%, level within 1.2 dB.
Your verdict: **"moderately positive, but sometimes dubious. not impressed, but there was progress."** The known faults that touch exactly those clips explain "dubious":
1. **Beats miscounted** in 3/4 (bwv582, bwv988-25), 6/8 and 12/8 (wtc1p09) and 12/16 (wtc2p21): the "strong beat" falls in the wrong places.
2. **An inverted entry** (bwv1079-8b) is copied by time, not by shape, so its repeated-note decisions are the original's.
3. **Organ-style gaps on every instrument:** a pipe stops dead, a plucked string is already decaying, a bowed string with a gap sounds like a hole unless it is a bow change.
4. **No entries on three pieces**, so subject copying was heard in only two.

I would not read "not impressed" as a verdict on the idea. It is a verdict on a prototype that was fully checked on organ fugues in 4/4 and then tried unchanged on pieces and sounds it was never built for.

## 5. Per family, today

- **Keys:** harpsichord and organ best served. Piano has its table and Busoni; a "modern" piano articulation, which you asked for, is not started (design only, D1350).
- **Strings (including STRING CONSORT):** organ's table, every joined note a new bow (D424), no bowing plan. This is most of why the consort feels like an organ with string samples. Not started.
- **Plucked:** harpsichord's table; classical-instrument limits kept (a harp never slides, D1108).
- **Winds:** since D1182/D1183 played "by the piece" in tone and vibrato, but *which* notes join still comes from the organ's table.
- **Brass:** BACH BRASS has SM on the organ fugues and a lip trill; elsewhere the organ's table.
- **Voices:** their own sung phrasing (D305); the words rule only in the Mass on CAPELLA.

## 6. Housekeeping the audit found (no sound change)

Three separate systems decide articulation (layer 2, the band's phrasing and tables, and the player's wind articulation in wind-art.ts); the interval releases are written three times in one file; a stale "default off" comment in wind-art.ts; HEAR THE SUBJECT plays the subject without layer 2, so the subject you are taught differs from the one in the fugue; the guitar quartet clips render with articulation switched off.

## 7. Recommended order

1. Fix the layer order (marks win). Audible only in the Mass on CAPELLA.
2. Fix beat counting for 3/4, 3/8, 6/8, 9/8, 12/8.
3. Match the subject plan by shape (inversion, augmentation).
4. One interval table; correct comments; HEAR THE SUBJECT uses layer 2.
5. **One machine-checked listening page**, about 8 pieces across four families (keys, plucked, bowed, wind/voice), A today against B by-the-music translated per family. Only then decide the default.
Steps 1 to 4 are small and need no listening for the organ fugues; step 5 needs your ear (standing rule).

---

# Joker (answers at the end, as asked)

**(1) What a top professional would do that was not asked.**
A historical-performance articulation specialist would not start from rules but from **evidence of how the player actually articulates**, then check the rules against it. Three extras: (a) measure the *gaps* in recordings by period keyboardists (harpsichord and organ, not the 84 modern piano performances now behind the tables) and refit the tables, because the current tables are a modern pianist's average and every non-keyboard sound borrows them; (b) separate the question "which notes are joined" (a musical decision, per piece) from "how that is executed" (bow, tongue, key, breath), as the audit already hints, and give each family its own execution; (c) write down, for every piece, **how sure the reading is** (printed by Bach, edited, by rule, guessed), so the game never presents a guess as Bach's.

**(2) The rawest material they would start from.**
Bach's autographs and first prints themselves, not editions: the Bach Digital facsimiles (the Art of Fugue 1751 print, the Goldberg 1741 print, the autograph of the Mass, the organ fugues' manuscripts and copies by pupils such as Kellner and Krebs where they carry slurs), plus the primary treatises (C.P.E. Bach 1753, Quantz 1752, Couperin 1716, L. Mozart 1756, Hotteterre 1707) and Butt's catalogue of marks in the sources. The audit itself says its bar-by-bar print locations were never checked against a facsimile.

**(3) Their specific methods and tools.**
- **Comparative analysis of marked sources:** list every slur and dot Bach or his copyists wrote in a fugue, and test the E/S/M rules *against those marks*. Where the rules disagree with Bach's marks in a marked piece, the rules are wrong, not Bach. This is a measurable score, and it needs no one's ear.
- **Gap measurement from audio:** onset and offset detection (for instance with a standard onset detector and a pitch tracker) on period recordings, to get gap distributions by interval type, per instrument, per tempo.
- **Per-family translation tables** with a short expert review (a Baroque violinist for bowing, a traverso or recorder player for tonguing, a lutenist for plucked releases), as the audit lists in step 7.
- **Machine checks the game already uses** (note counts, clear fundamental per line, variants differ, no masking), plus a new one the audit proposes: gap length per family, measured from the render (no silent holes in bowed or sung legato; repeated notes always audibly separated).

**(4) What, other than you or me, would show the result is right.**
Three independent witnesses: (a) **Bach's own marked passages**: if the rules reproduce his printed slurs and dots on pieces that have them (the Art of Fugue print, the organ fugues' copies), that is evidence from the composer himself; (b) **recordings by period specialists** (their measured gaps against the game's), which show whether B is closer to how the pieces are played by those who study this; and (c) **a blind listening by one or two performing Baroque keyboardists, a string player and a wind player**, each judging A against B without knowing which is which. I could not do (c), and you have said you are not an expert in naming your feelings; a specialist's verdict would outweigh any treatise reading. (a) and (b) can be done by machine first, so the specialists hear only what already passes.
