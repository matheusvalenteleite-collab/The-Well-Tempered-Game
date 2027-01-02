# Keyboard suites: articulation dossier

English Suites BWV 806-811, French Suites BWV 812-817, Partitas BWV 825-830. House format of the Goldberg dossier. Research only; no code changed.

**Honest summary first.**
- No suite movement has an articulation reading in code. `src/touch/music-articulation.ts` lists only organ fugues and the Mass; `src/touch/figure-readings.ts` stops at BWV 805. Every suite movement is played by the instrument table alone (the plain-notes default), plus the few ornament signs in `data/touch/more-bach.json`.
- **No slur or staccato mark has been verified for any movement.** The repo's by-eye reading of the Bach-Gesellschaft (BG) scans (docs/research/KEYBOARD-SUITES-PRINT-READING.md) recorded ornament signs, fermatas, tempo words and metres only. The BG is a 19th-century edition, not Bach's own print (Clavier-Uebung I, 1726-31, for the Partitas) nor a manuscript copy (English and French Suites). Where this dossier says "print", it means only what that reading recorded.
- **Round 2 verification status (6 Dec).** The treatises (Quantz/Reilly, C.P.E. Bach/Mitchell, Mattheson/Harriss, Tuerk/Haggh), Little and Jenne, Ledbetter, Schulenberg, Fabian and Bazzana could **not** be read in this session: the books are not freely online and IMSLP is blocked. So the period rules below are still from memory unless a line says "checked". What was checked is listed in section V, with where I found it. **The percentages in the hold proposals are my own proposals: I found no source that gives a percentage for any dance, and no consensus figure.** Only the qualitative claims carry sources.
- Bach's keyboard suites are almost entirely unslurred in the sources that survive: the evidence is that he left articulation to the player, so the right-hand-rule is "the print first, then the dance, then the instrument". This is the audit's own ordering (docs/ARTICULATION-AUDIT.md). The owner's rules hold throughout: no added notes; ornaments only from the print; the player's loudness gestures are free; no sound change ships without the owner listening.

## 1. How to read the proposals

The Goldberg dossier's note-class lengths are the starting point: repeated note about 70% of its value, step 90-95%, leap about 85%, strong long note about 95%, last note of a slur 50-60%, staccato dot 40-50%. The existing layer-2 cuts in code are smaller (step 5%, leap 15%, repeated note 25% shaved), which is the same idea in mirror image. Each dance below gives a **hold** (percent of the written value that sounds) per class. These are proposals for a listening page, not settings. Slur and staccato rows apply only where a verified mark exists; today none does, so they are dormant.

A note on **inequality** (notes inegales). French players of Bach's day made some even notes long-short in certain dances; whether Bach wanted this in his suites is contested, and the sources I know that bear on it are French, not German. Quantz speaks of unequal playing in a French manner, for the French style, and C.P.E. Bach, as I remember it, is not enthusiastic about it for the clavier. The repo's position (D1454, D1459) is that inegalite and its opposite, suspension, are the player's gestures, not the game's default. **This dossier proposes no default inegalite for any movement.** Where a French dance is a candidate (courante, sarabande, loure, air), it is listed as an option for the player's own gesture.

## V. What was verified in round 2 (and what was not)

**Checked, from reachable text (all secondary):**
- Xun Zheng, "Analysis of J. S. Bach's Keyboard Partita No. 2 in C minor BWV 826: Differences in Realization of Expression on Harpsichord and Piano", DMus document, Indiana University Jacobs School of Music, 2023 (https://scholarworks.iu.edu/iuswrrest/api/core/bitstreams/f0b94116-dbb2-4620-a5d6-85a21b01a49b/content). One performer-scholar's argument about **one** partita, not a consensus. It cites Little and Jenne (2001 expanded ed.) and Couperin's L'art de toucher le clavecin (1716). Page numbers below are Zheng's own printed pages.
  - Allemande (pp. 14-17): a keyboard allemande in the broken (style brise) manner; "slow and steady pacing", needs legato; on the harpsichord a "finger pedal" (holding a group of notes and releasing together; "over legato") with no gap between groups; on the piano over-legato is "mostly unnecessary" because the sound does not decay as fast. Limited rubato.
  - Courante (pp. 18-21): French courante serious, grand, noble (Zheng p. 19, citing Little and Jenne pp. 114-5); beat 1 and beat 3 emphasised because the dance steps cross the bar line (p. 19); take "enough gap" for the downbeat on the harpsichord, a "slightly smaller" gap on the piano (p. 21); chords broken on both instruments. The Italian corrente: fast, 3/4 or 3/8, running, virtuoso, simple texture (p. 18, citing Grove "Courante", Little and Cusick 2001).
  - Sarabande (pp. 22-25): slow triple, dotted rhythm on beats 2 and 3, "accenting the second beat by shortening the note before" (p. 23); suspended rhythmic figures; ornament the repeats.
  - Sinfonia (pp. 5-14): the overture's dotted rhythm may be over-dotted (he names Schiff as doing so, Argerich and Gould as playing it as written); broken chords on both instruments; harpsichord: strong and weak notes made by length (Couperin's "aspiration" and "suspension", Couperin p. 14-15 as quoted by Zheng); fast running notes grouped in twos and threes, the strong held longer and the last note of the group left early; on the piano the same notes "short and clean", not over-held (pp. 13-14).
- Wikipedia, Partita No. 4 (https://en.wikipedia.org/wiki/Partita_for_keyboard_No._4,_BWV_828): the Ouverture begins alla breve and "the rest of the movement" is 9/8; no metre is given there for the Courante.
- Web search summaries (snippets only, not opened): Quantz, as summarised in a German-language secondary source I could not identify, has articulated notes in an allegro played short ("gestossen", syllable "ti") and in slow movements sustained ("getragen", "di") (unverified; cite Quantz/Reilly directly before use); a secondary article says Mattheson gives the courante the affect of hopefulness (unverified, article not identified).

**Not checked (no reachable text):** Quantz, C.P.E. Bach, Mattheson, Tuerk themselves; Little and Jenne directly; Ledbetter; Schulenberg; Fabian; Bazzana. Everything the dances sections say on their authority remains "from memory, unverified".

## P. Performance tradition (very incomplete)

I could not listen to recordings, and found no published analysis of the named players' articulation in the suites. What exists is below; **no consensus per dance type can honestly be claimed.**

- **Gould (piano).** Described as favouring a "pointillistic", non-legato, staccato-leaning style without pedal (Qobuz magazine, https://www.qobuz.com/se-en/magazine/story/2022/09/25/glenn-gould-extravaganza/). A Gramophone review of another recording calls some articulation "fussy", "like Glenn Gould at his most eccentric (as in the D major courante)" (https://gramophone.co.uk/review/bach-partitas-bwv82530-piano; wording from search snippet, not read in full). Zheng p. 5 says Gould plays the Partita 2 overture dotting as written.
- **Perahia (piano).** A review praises "legato and detached articulations that are meaningful without exaggeration" (search snippet from a Gramophone review; the review page was not opened, so the attribution is unverified).
- **Schiff (piano).** Over-dots the Partita 2 overture (Zheng p. 6).
- **Harpsichord versus piano.** The only analysis I found is Zheng's (BWV 826): the harpsichord shapes with length and gaps (suspension, aspiration, "over legato"), the piano with weight, so the same gaps should be smaller on the piano (pp. 9-13, 16, 21).
- **Not found:** anything on Leonhardt, Gilbert, Rousset, Ross, Staier, Esfahani, Hantai, Busoni's edition, Tureck, Hewitt, Levit. Do not treat these as checked. Busoni's edition could be read from IMSLP by a person; the sessions cannot. Fabian's book and Bazzana's book need a library.

**Consequence for the hold proposals.** The only consensus I can support is this: all the sources I saw agree that the allemande and sarabande are played with sustained, joined lines, that the courante leans on beats 1 and 3, and that harpsichordists make accents with length and the piano with weight. The percentages stay proposals for a listening page.

## 2. By dance type

### Allemande (18 movements)

- **Dancer's step and metre:** 4/4 or 2/2, moderate, no upbeat or a short upbeat of one sixteenth.
- **Period rule (from memory, unverified unless marked; see section V):** Mattheson, as I remember, calls it a serious, ordered, contented music; the step is a grave, even walk. Quantz and the French-style writers treat it as a flowing, singing dance with running sixteenths. The player is meant to sustain a line, not bounce.
- **Hold proposal:** step 95%; leap 85-90%; repeated note 75%; strong beat long note 95%; upbeat sixteenth 90%; slurred group (verified slur only) 100% inside, 55% on the last note.
- **Exceptions:** The Partita allemandes (825-2, 826-2, 828-2, 829-2, 830-2) carry the most printed ornaments, so the ornament is the articulation there: do not shave a note that carries a trill. Broken-chord (style brise) passages: let each note ring into the next (the lute habit, unverified for Bach). Fermata chords hold in full.

### Courante (French) (15 movements)

- **Dancer's step and metre:** 3/2 or 6/4, with the famous hemiola at cadences; one beat is one half note. Grave to moderately quick.
- **Period rule (from memory, unverified unless marked; see section V):** Mattheson, as I remember, gives it a hopeful or sweet longing; the French courante was a stately, running step with hemiola, and the step suggests a gliding gait, not a hop. Whether its quavers should be played unequally is the contested point; no default.
- **Hold proposal:** step 95%; leap 85%; repeated note 70%; strong beat 95%; the hemiola pair (bars where 3/2 is felt as 2 x 3/4) lean on the first of each pair, not shorter; slurred group 55% on the last.
- **Exceptions:** The hemiola cadence is a rhythm, not an articulation: do not cut it. The courantes that open with an upbeat (e.g. 806-3) need the upbeat at 90%. The 828-3 metre label (3/2) is plausible; see section 4.

### Corrente (Italian) (4 movements)

- **Dancer's step and metre:** 3/4 or 3/8, running continuous eighths or sixteenths, quick.
- **Period rule (from memory, unverified unless marked; see section V):** The Italian corrente is a quick, evenly running piece in 3/4 or 3/8 (Mattheson, as I remember, contrasts it with the French courante). The step is a run, so the notes are even: **no inegalite**.
- **Hold proposal:** step 90%; leap 80-85%; repeated note 70%; strong beat 90%; slurred group 55% on the last.
- **Exceptions:** In the Partitas the title is "Corrente" in 825, 827, 829 and 830, and "Courante" in 826 and 828; the dance type follows the title and the metre, and the data labels 828-3 as 3/2, which is French. The game's `dtype` here is by title only, and the cross-check against the metre is the only guard.

### Sarabande (18 movements)

- **Dancer's step and metre:** 3/4 (or 6/4), slow, with the weight often on the second beat.
- **Period rule (from memory, unverified unless marked; see section V):** Mattheson, as I remember, gives it no joy, only ambition: a grave, ceremonial triple dance. Slow tempo, long notes, stress or lengthening of beat 2 is the French habit. Bach's sarabandes are often richly ornamented, so the ornament carries the expression.
- **Hold proposal:** step 100% (legato); leap 90%; repeated note 80%; strong long note 100%; beat-2 note full value; slurred group 60% on the last.
- **Exceptions:** Lean on beat 2 through a longer hold, not through loudness (loudness is free to the player, not tied to the score). 830-5 and 827-4 have the densest sign sets in the Partitas; every sign there is printed and must sound. Slow tempo makes any shortening audible, so keep cuts at the low end.

### Gigue / Giga (17 movements)

- **Dancer's step and metre:** 6/8, 12/8, 12/16, 9/16, 3/8 and 8/4 appear in the data; quick, skipping.
- **Period rule (from memory, unverified unless marked; see section V):** Mattheson, as I remember, gives it an impetuous, passionate character; the French and German gigue is dotted and skipping, the Italian giga is smoother and runs. Many of Bach's gigues are fugal with an inverted subject in the second half.
- **Hold proposal:** step 90%; leap 80%; repeated note 65%; strong beat 90%; the dotted long-short pair: the long note 90%, the short exactly as written; upbeat 85%.
- **Exceptions:** Do not shorten the short of a dotted pair. Gigues in 3/8 and 12/16 are close to "giga" running; there use step 95%. 828-7 has about 75 small notes in the print and no wavy signs: those small notes are the ornament; each must sound as printed.

### Minuet (and Trio, Tempo di Minuetto) (13 movements)

- **Dancer's step and metre:** 3/4, moderate, two bars to a step.
- **Period rule (from memory, unverified unless marked; see section V):** Mattheson, as I remember, calls it moderate gaiety; the step is two bars long, a light, even walk. Notes are separated a little more than in the allemande.
- **Hold proposal:** step 90%; leap 80-85%; repeated note 65%; strong beat 90%; upbeat 85%; slurred group 55% on the last.
- **Exceptions:** The Trio (814-6) is the same dance, often smoother. 829-5 is headed "Tempo di Minuetto" and is a dance of that kind with Bach's own title; treat it as a minuet in the lightness, not in the metre.

### Gavotte (8 movements)

- **Dancer's step and metre:** cut time (2/2 or 4/4 felt as 2/2) with a **half-bar upbeat** of two quarter notes.
- **Period rule (from memory, unverified unless marked; see section V):** Mattheson, as I remember, describes it as true rejoicing; the step has a skip, and the phrase begins on the third quarter, so the upbeat is the identifying feature.
- **Hold proposal:** step 90%; leap 80%; repeated note 65%; the two upbeat quarters 85%; the first beat after the upbeat 95%; slurred group 55% on the last.
- **Exceptions:** The data labels 808-5/6 and 815-4 as 4/4 and 811-6/7 as 2/2: both are the same feel. Do not shorten the half-bar upbeat further than the rule, it is the dance. 830-6 is headed "Tempo di Gavotta" and is a longer, more singing dance; hold steps at 95%.

### Bourree (6 movements)

- **Dancer's step and metre:** 4/4 or 2/2, quick, with a **quarter-note upbeat**.
- **Period rule (from memory, unverified unless marked; see section V):** Mattheson, as I remember, gives it a contented, easy, even a little unconcerned air; it is smooth and skipping, played in two. The upbeat is a single quarter.
- **Hold proposal:** step 90%; leap 80-85%; repeated note 70%; the upbeat quarter 85%; strong beat 95%; slurred group 55% on the last.
- **Exceptions:** Bourree II (806-9, 807-6) is often a smoother, sustained contrast; use step 95% there. Check 807-5/6 pair for the da-capo order (see section 4).

### Passepied (3 movements)

- **Dancer's step and metre:** 3/8 (or 6/8), quick, one beat per bar.
- **Period rule (from memory, unverified unless marked; see section V):** Mattheson, as I remember, gives it a frivolous, light character; the step is rapid and light. Bars are the beat, so legato across the bar line is the dance.
- **Hold proposal:** step 90%; leap 80%; repeated note 65%; strong beat 90%; slurred group 55% on the last.
- **Exceptions:** Passepied II (810-6) is a contrast; smooth. The 3/8 metre label is correct for the dance but easy to mistake for a gigue.

### Polonaise (1 movements)

- **Dancer's step and metre:** 3/4, moderate, with a long-short-short stress pattern.
- **Period rule (from memory, unverified unless marked; see section V):** The Polish dance is stately and even; the player stresses the first beat by length, not by cutting the others.
- **Hold proposal:** step 95%; leap 85%; repeated note 70%; strong beat 100%; slurred group 55% on the last.
- **Exceptions:** Only one movement (817-5). The sign set is not read in the repo notes: **unverified**.

### Air / Aria (4 movements)

- **Dancer's step and metre:** 2/2, 4/4 or 2/4; a song-like dance with a clear melody.
- **Period rule (from memory, unverified unless marked; see section V):** The air is a singing piece; the player articulates as the line breathes. The Partita 4 Aria (828-4) is in the Italian style, running and light. Bach's Air in Partita 6 is notated in cut time and is a lively dance, not a song.
- **Hold proposal:** step 95%; leap 85%; repeated note 70%; strong beat 95%; slurred group 55% on the last.
- **Exceptions:** The title "Air" covers two different feels in the set (a song in 813-4, a dance in 815-6 and 830-4). Treat by hearing, not by title.

### Prelude (8 movements)

- **Dancer's step and metre:** varies: 12/8 (806-1), 3/4 and 3/8 fugal pieces, 4/4 broken chord.
- **Period rule (from memory, unverified unless marked; see section V):** The prelude is the free piece: Mattheson and C.P.E. Bach, as I remember, both treat free preluding as the place where the player may break the dance rules. The fugal preludes (807-1, 809-1, 810-1) follow the fugue rules in the Goldberg and WTC dossiers (subject entries marked in `data/touch/suites-entries.txt`, D1836-D1838).
- **Hold proposal:** steps in a running line 90-95%; leaps 85%; repeated note 70%; entry note of a subject: the first note at 95%, the rest as the line.
- **Exceptions:** Broken-chord preludes (806-1): hold each note until the chord is complete, the lute-style habit (unverified for Bach; a listening page would test it). 825-1 Praeludium has 18 signs in the print and little else; the signs are the articulation.

### Overture (1 movements)

- **Dancer's step and metre:** slow dotted opening in 2/2, then a fugal section, then the slow music again (828-1).
- **Period rule (from memory, unverified unless marked; see section V):** The French overture is a double-dotted slow section. Quantz speaks of double-dotting in this context, as I remember; it is a performance practice, not a printed mark, so it is a **gesture**, not a default.
- **Hold proposal:** slow section: dotted long note 100%, the short note short; fugal section as a fugue: step 95%, leap 85%, repeated note 70%.
- **Exceptions:** The metre in the data changes inside the piece (alla breve, then 9/8 per Wikipedia; the return to the slow music is unverified); see section 4. The print has about 18 signs.

### Toccata (1 movements)

- **Dancer's step and metre:** cut time with a free opening, a fugue, and a free ending (830-1).
- **Period rule (from memory, unverified unless marked; see section V):** A toccata is the improvised-style piece. The player has the most freedom; the fugue part follows the fugue rules.
- **Hold proposal:** free section: as written, no shortening beyond the instrument table; fugue: step 95%, leap 85%, repeated note 70%.
- **Exceptions:** 22 signs in the print by the repo reading; fermatas on the chords.

### Sinfonia (1 movements)

- **Dancer's step and metre:** 4/4, three sections with tempo words (826-1).
- **Period rule (from memory, unverified unless marked; see section V):** The three sections in Partita 2 are a grave opening, an andante-like section and a fugue; tempo words are in the print, I did not verify them: **unverified**.
- **Hold proposal:** grave section: step 100%; andante: step 95%; fugue: step 95%, leap 85%, repeated note 70%.
- **Exceptions:** Fermatas at bar 28 and 91 are in the print by the repo reading. The metre label 4/4 in the data hides three sections with different feel.

### Fantasia (1 movements)

- **Dancer's step and metre:** 3/8, a two-voice invention (827-1).
- **Period rule (from memory, unverified unless marked; see section V):** The Fantasia is a free, running piece with two voices in imitation; the player reads it as an invention.
- **Hold proposal:** step 95%; leap 85%; repeated note 70%; slurred group 55% on the last.
- **Exceptions:** Two voices throughout; no added notes.

### Double (3 movements)

- **Dancer's step and metre:** 3/2, a running variation of the sarabande or courante (806-5/6, 811-5).
- **Period rule (from memory, unverified unless marked; see section V):** A double is the same harmony with running notes in a smaller value. The step is the same as its parent.
- **Hold proposal:** step 95%; leap 85%; repeated note 70%.
- **Exceptions:** Doubles are not in the Partitas. Data labels them 3/2, which fits a courante double.

### Character pieces (Rondeaux, Capriccio, Burlesca, Scherzo) (4 movements)

- **Dancer's step and metre:** various.
- **Period rule (from memory, unverified unless marked; see section V):** These are titled character pieces: Bach gives the title, which suggests a mood (burlesque, jest, capricious) but not an articulation. No period source I know prescribes one.
- **Hold proposal:** step 90%; leap 80%; repeated note 65%.
- **Exceptions:** none left: the Burlesca's and the Scherzo's signs are read since D2150 (2 Jan 2027).

### Anglaise (1 movements)

- **Dancer's step and metre:** 4/4 (814-4).
- **Period rule (from memory, unverified unless marked; see section V):** An English dance; the step is lively. Not in Mattheson's list as I remember it; **unverified**.
- **Hold proposal:** step 90%; leap 80%; repeated note 65%.
- **Exceptions:** Single movement.

### Loure (1 movements)

- **Dancer's step and metre:** 6/4 (816-6).
- **Period rule (from memory, unverified unless marked; see section V):** A slow French dance with a lilting, stately step, a cousin of the sarabande; **unverified** against a period source.
- **Hold proposal:** step 100%; leap 90%; repeated note 80%.
- **Exceptions:** Single movement.

## 3. Per-movement table

"Print / source marks" says what the repo's own reading of the BG scans recorded, and nothing more. "BG read" means the movement was read sign by sign; "BG spot check" means a partial read; "unverified" means no reading exists and the movement comes from a source file only. **No row has a verified slur or staccato mark.** "Game now" is read from `data/touch/more-bach.json` and the `src/` tables: no suite movement has a reading.

| id | suite | movement | dance type | metre | bars | print / source marks | game now |
|---|---|---|---|---|---|---|---|
| bwv816-1 | FS5 | Allemande | allemande | 4/4 | 25 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2138). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv816-2 | FS5 | Courante | courante | 3/4 | 33 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2138). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv816-3 | FS5 | Sarabande | sarabande | 3/4 | 40 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2138). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv816-4 | FS5 | Gavotte | gavotte | 4/4 | 25 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2138). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv816-5 | FS5 | Bourrée | bourree | 4/4 | 31 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2138). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv816-6 | FS5 | Loure | loure | 6/4 | 17 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2138). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv816-7 | FS5 | Gigue | gigue | 12/16 | 57 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2138). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv806-1 | ES1 | Prelude | prelude | 12/8 | 37 | BG read by eye (28 Dec 2026, notes and signs all in the game, D2117). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv806-2 | ES1 | Allemande | allemande | 4/4 | 33 | BG read by eye (28 Dec 2026, notes and signs all in the game, D2117). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv806-3 | ES1 | Courante I | courante | 6/4 | 21 | BG read by eye (28 Dec 2026, notes and signs all in the game, D2117). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv806-4 | ES1 | Courante II | courante | 6/4 | 25 | BG read by eye (28 Dec 2026, notes and signs all in the game, D2117). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv806-5 | ES1 | Double I | double | 3/2 | 25 | BG read by eye (28 Dec 2026, notes and signs all in the game, D2117). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv806-6 | ES1 | Double II | double | 3/2 | 25 | BG read by eye (28 Dec 2026, notes and signs all in the game, D2117). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv806-7 | ES1 | Sarabande | sarabande | 3/4 | 32 | BG read by eye (28 Dec 2026, notes and signs all in the game, D2117). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv806-8 | ES1 | Bourrée I | bourree | 4/4 | 49 | BG read by eye (28 Dec 2026, notes and signs all in the game, D2117). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv806-9 | ES1 | Bourrée II | bourree | 4/4 | 36 | BG read by eye (28 Dec 2026, notes and signs all in the game, D2117). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv806-10 | ES1 | Gigue | gigue | 6/8 | 41 | BG read by eye (28 Dec 2026, notes and signs all in the game, D2117). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv807-1 | ES2 | Prelude | prelude | 3/4 | 164 | BG read by eye (28 Dec 2026, notes and signs all in the game, D2114). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv807-2 | ES2 | Allemande | allemande | 4/4 | 25 | BG read by eye (28 Dec 2026, notes and signs all in the game, D2114). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv807-3 | ES2 | Courante | courante | 3/2 | 25 | BG read by eye (28 Dec 2026, notes and signs all in the game, D2114). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv807-4 | ES2 | Sarabande | sarabande | 3/4 | 56 | BG read by eye (28 Dec 2026, notes and signs all in the game, D2114). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv807-5 | ES2 | Bourrée I | bourree | 4/4 | 57 | BG read by eye (28 Dec 2026, notes and signs all in the game, D2114). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv807-6 | ES2 | Bourrée II | bourree | 4/4 | 24 | BG read by eye (28 Dec 2026, notes and signs all in the game, D2114). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv807-7 | ES2 | Gigue | gigue | 6/8 | 149 | BG read by eye (28 Dec 2026, notes and signs all in the game, D2114). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv808-1 | ES3 | Prelude | prelude | 3/8 | 213 | Read against the BG by eye, 28 Dec 2026 (D2096): notes and ornament signs. Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv808-2 | ES3 | Allemande | allemande | 4/4 | 25 | Read against the BG by eye, 28 Dec 2026 (D2096): notes and ornament signs. Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv808-3 | ES3 | Courante | courante | 3/2 | 33 | Read against the BG by eye, 28 Dec 2026 (D2096): notes and ornament signs. Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv808-4 | ES3 | Sarabande | sarabande | 3/4 | 48 | Read against the BG by eye, 28 Dec 2026 (D2096): notes and ornament signs. Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv808-5 | ES3 | Gavotte I | gavotte | 4/4 | 34 | Read against the BG by eye, 28 Dec 2026 (D2096): notes and ornament signs. Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv808-6 | ES3 | Gavotte II | gavotte | 4/4 | 16 | Read against the BG by eye, 28 Dec 2026 (D2096): notes and ornament signs. Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv808-7 | ES3 | Gigue | gigue | 12/8 | 45 | Read against the BG by eye, 28 Dec 2026 (D2096): notes and ornament signs. Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv809-1 | ES4 | Prelude | prelude | 4/4 | 108 | BG read by eye (28 Dec 2026, all in the game, D2112): 19 short signs plus 2 turns; no tempo word. | no reading; instrument table only; ornament signs in the game as printed; fugal-prelude entries marked (D1836-D1838), no articulation attached |
| bwv809-2 | ES4 | Allemande | allemande | 4/4 | 25 | BG read by eye (28 Dec 2026, all in the game, D2112): 12 short trill signs; no tempo word. | no reading; instrument table only; ornament signs in the game as printed |
| bwv809-3 | ES4 | Courante | courante | 3/2 | 21 | BG read by eye (28 Dec 2026, all in the game, D2112): 26 short trill signs; no tempo word. | no reading; instrument table only; ornament signs in the game as printed |
| bwv809-4 | ES4 | Sarabande | sarabande | 3/4 | 24 | BG read by eye (28 Dec 2026, all in the game, D2112): 10 short trill signs; no tempo word. | no reading; instrument table only; ornament signs in the game as printed |
| bwv809-5 | ES4 | Menuet I | minuet | 3/4 | 32 | BG read by eye (28 Dec 2026, all in the game, D2112): 10 short trill signs; no tempo word. | no reading; instrument table only; ornament signs in the game as printed |
| bwv809-6 | ES4 | Menuet II | minuet | 3/4 | 32 | BG read by eye (28 Dec 2026, all in the game, D2112): 8 short trill signs; no tempo word. | no reading; instrument table only; ornament signs in the game as printed |
| bwv809-7 | ES4 | Gigue | gigue | 12/8 | 53 | BG read by eye (28 Dec 2026, all in the game, D2112): 40 short trill signs; no tempo word. | no reading; instrument table only; ornament signs in the game as printed |
| bwv810-1 | ES5 | Prelude | prelude | 6/8 | 156 | BG read by eye (29 Dec 2026, notes and signs all in the game, D2120). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv810-2 | ES5 | Allemande | allemande | 4/4 | 25 | BG read by eye (29 Dec 2026, notes and signs all in the game, D2120). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv810-3 | ES5 | Courante | courante | 3/2 | 29 | BG read by eye (29 Dec 2026, notes and signs all in the game, D2120). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv810-4 | ES5 | Sarabande | sarabande | 3/4 | 24 | BG read by eye (29 Dec 2026, notes and signs all in the game, D2120). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv810-5 | ES5 | Passepied I | passepied | 3/8 | 81 | BG read by eye (29 Dec 2026, notes and signs all in the game, D2120). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv810-6 | ES5 | Passepied II | passepied | 3/8 | 24 | BG read by eye (29 Dec 2026, notes and signs all in the game, D2120). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv810-7 | ES5 | Gigue | gigue | 3/8 | 96 | BG read by eye (29 Dec 2026, notes and signs all in the game, D2120). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv811-1 | ES6 | Prelude | prelude | 9/8 | 195 | BG read by eye (29 Dec 2026, notes and signs all in the game, D2123). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv811-2 | ES6 | Allemande | allemande | 4/4 | 25 | BG read by eye (29 Dec 2026, notes and signs all in the game, D2123). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv811-3 | ES6 | Courante | courante | 3/2 | 33 | BG read by eye (29 Dec 2026, notes and signs all in the game, D2123). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv811-4 | ES6 | Sarabande | sarabande | 6/4 | 24 | BG read by eye (29 Dec 2026, notes and signs all in the game, D2123). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv811-5 | ES6 | Double | double | 3/2 | 24 | BG read by eye (29 Dec 2026, notes and signs all in the game, D2123). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv811-6 | ES6 | Gavotte I | gavotte | 2/2 | 33 | BG read by eye (29 Dec 2026, notes and signs all in the game, D2123). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv811-7 | ES6 | Gavotte II | gavotte | 2/2 | 24 | BG read by eye (29 Dec 2026, notes and signs all in the game, D2123). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv811-8 | ES6 | Gigue | gigue | 12/16 | 56 | BG read by eye (29 Dec 2026, notes and signs all in the game, D2123). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv812-1 | FS1 | Allemande | allemande | 4/4 | 25 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2126). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv812-2 | FS1 | Courante | courante | 6/4 | 25 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2126). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv812-3 | FS1 | Sarabande | sarabande | 3/4 | 24 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2126). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv812-4 | FS1 | Menuet I | minuet | 3/4 | 24 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2126). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv812-5 | FS1 | Menuet II | minuet | 3/4 | 40 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2126). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv812-6 | FS1 | Gigue | gigue | 2/2 | 28 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2126). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv813-1 | FS2 | Allemande | allemande | 4/4 | 19 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2129). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv813-2 | FS2 | Courante | courante | 3/4 | 57 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2129). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv813-3 | FS2 | Sarabande | sarabande | 3/4 | 24 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2129). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv813-4 | FS2 | Air | air | 2/2 | 16 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2129). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv813-5 | FS2 | Menuet | minuet | 2/2 | 25 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2129). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv813-6 | FS2 | Gigue | gigue | 3/8 | 85 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2129). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv814-1 | FS3 | Allemande | allemande | 4/4 | 25 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2132). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv814-2 | FS3 | Courante | courante | 6/4 | 29 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2132). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv814-3 | FS3 | Sarabande | sarabande | 3/4 | 24 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2132). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv814-4 | FS3 | Anglaise | anglaise | 4/4 | 32 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2132). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv814-5 | FS3 | Menuet | minuet | 3/4 | 36 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2132). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv814-6 | FS3 | Trio | minuet | 3/4 | 24 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2132). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv814-7 | FS3 | Gigue | gigue | 3/8 | 69 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2132). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv815-1 | FS4 | Allemande | allemande | 4/4 | 21 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2135). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv815-2 | FS4 | Courante | courante | 3/4 | 37 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2135). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv815-3 | FS4 | Sarabande | sarabande | 3/4 | 24 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2135). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv815-4 | FS4 | Gavotte | gavotte | 4/4 | 22 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2135). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv815-5 | FS4 | Menuet | minuet | 3/4 | 16 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2135). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv815-6 | FS4 | Air | air | 4/4 | 22 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2135). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv815-7 | FS4 | Gigue | gigue | 6/8 | 60 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2135). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv817-1 | FS6 | Allemande | allemande | 4/4 | 29 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2141). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv817-2 | FS6 | Courante | courante | 3/4 | 33 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2141). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv817-3 | FS6 | Sarabande | sarabande | 3/4 | 24 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2141). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv817-4 | FS6 | Gavotte | gavotte | 4/4 | 21 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2141). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv817-5 | FS6 | Polonaise | polonaise | 3/4 | 24 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2141). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv817-6 | FS6 | Menuet | minuet | 3/4 | 24 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2141). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv817-7 | FS6 | Bourrée | bourree | 4/4 | 43 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2141). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv817-8 | FS6 | Gigue | gigue | 6/8 | 49 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2141). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv825-1 | P1 | Praeludium | prelude | 4/4 | 21 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2144). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv825-2 | P1 | Allemande | allemande | 4/4 | 39 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2144). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv825-3 | P1 | Corrente | corrente | 3/4 | 90 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2144). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv825-4 | P1 | Sarabande | sarabande | 3/4 | 28 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2144). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv825-5 | P1 | Menuet I | minuet | 3/4 | 38 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2144). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv825-6 | P1 | Menuet II | minuet | 3/4 | 16 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2144). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv825-7 | P1 | Giga | gigue | 4/4 | 48 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2144). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv826-1 | P2 | Sinfonia | sinfonia | 4/4 | 91 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2147). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv826-2 | P2 | Allemande | allemande | 2/2 | 33 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2147). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv826-3 | P2 | Courante | courante | 3/2 | 25 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2147). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv826-4 | P2 | Sarabande | sarabande | 3/4 | 24 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2147). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv826-5 | P2 | Rondeaux | character | 3/8 | 113 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2147). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv826-6 | P2 | Capriccio | character | 2/4 | 192 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2147). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv827-1 | P3 | Fantasia | fantasia | 3/8 | 120 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2150). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv827-2 | P3 | Allemande | allemande | 4/4 | 16 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2150). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv827-3 | P3 | Corrente | corrente | 3/4 | 57 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2150). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv827-4 | P3 | Sarabande | sarabande | 3/4 | 28 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2150). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv827-5 | P3 | Burlesca | character | 3/4 | 40 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2150). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv827-6 | P3 | Scherzo | character | 2/4 | 33 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2150). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv827-7 | P3 | Gigue | gigue | 12/8 | 51 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2150). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv828-1 | P4 | Ouverture | overture | 2/2 | 128 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2153). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv828-2 | P4 | Allemande | allemande | 4/4 | 57 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2153). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv828-3 | P4 | Courante | courante | 3/2 | 41 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2153). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv828-4 | P4 | Aria | air | 2/4 | 53 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2153). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv828-5 | P4 | Sarabande | sarabande | 3/4 | 38 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2153). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv828-6 | P4 | Menuet | minuet | 3/4 | 28 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2153). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv828-7 | P4 | Gigue | gigue | 9/16 | 96 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2153). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv829-1 | P5 | Praeambulum | prelude | 3/4 | 95 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2156). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv829-2 | P5 | Allemande | allemande | 4/4 | 29 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2156). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv829-3 | P5 | Corrente | corrente | 3/8 | 65 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2156). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv829-4 | P5 | Sarabande | sarabande | 3/4 | 41 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2156). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv829-5 | P5 | Tempo di Minuetto | minuet | 3/4 | 52 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2156). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv829-6 | P5 | Passepied | passepied | 3/8 | 49 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2156). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv829-7 | P5 | Gigue | gigue | 6/8 | 65 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2156). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv830-1 | P6 | Toccata | toccata | 2/2 | 108 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2159). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv830-2 | P6 | Allemanda | allemande | 4/4 | 20 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2159). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv830-3 | P6 | Corrente | corrente | 3/8 | 116 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2159). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv830-4 | P6 | Air | air | 2/2 | 32 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2159). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv830-5 | P6 | Sarabande | sarabande | 3/4 | 36 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2159). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv830-6 | P6 | Tempo di Gavotta | gavotte | 2/2 | 32 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2159). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |
| bwv830-7 | P6 | Gigue | gigue | 8/4 | 52 | BG read by eye (2 Jan 2027, notes and signs all in the game, D2159). Slurs and staccato: not listed. | no reading; instrument table only; ornament signs in the game as printed |

## 4. What looks wrong or odd in the game's data

All of these are noted for the owner to decide; none was changed.

1. **Overture metre (828-1).** Settled (2 Jan 2027): the Bach-Gesellschaft print opens in the slow metre and turns to 9/8 for the quick part, and the game does the same.
2. **Partita 4 Courante (828-3).** Settled (2 Jan 2027): the Bach-Gesellschaft print has 3/2, as the game does.
3. **Sinfonia (826-1).** A single 4/4 label for three sections; since D2149 each has its own speed (23, 46, 100 quarter notes a minute).
4. **Gavotta and Gigue labels.** 830-6 is "Tempo di Gavotta" but typed 4/4 while 830-4 Air is 2/2 and gavottes elsewhere are 2/2 or 4/4; 830-7 Gigue is typed 8/4, which looks like a data oddity (check the print). 825-7 Giga is typed 4/4; the dance is skipping, so check.
5. **Dance type by title only.** The Partita 1, 3, 5 and 6 "Corrente" and the Partita 2 and 4 "Courante" follow the titles. The two types were not set from the music.
6. **Bourrees.** 807-5/6: one piece since D2114, Bourree I returning without its repeats.
7. **Counts.** The set in the data has 128 movements for BWV 806-830 (46 English Suite, 41 French Suite, 41 Partita), not 125; BWV 816 is the French Suite 5 in G (7 movements). BWV 831 (the French Overture) is out of scope here; its speeds and voices are in D2162-D2164.
8. **Signs in the print not in the game data.** For many movements the reading counted more printed signs than the ornament field holds (for example 825-1 and 830-2). That is the larger risk: the owner's rule is that written trills are always played.

## 5. Sources and what is still needed

- **Repo reading (done):** docs/research/KEYBOARD-SUITES-PRINT-READING.md, KEYBOARD-SUITES.md, KEYBOARD-SUITES-SOURCES.md, KEYBOARD-SUITES-SOURCES-PASS.md and FRENCH-ORNAMENTS-HARPSICHORD.md.
- **To read (not accessible from here; IMSLP blocks automated access):** Clavier-Uebung I (1726-31) first printing for the Partitas, for slurs, dots and dynamics; the Gerber and Kellner manuscript copies, and Johann Christian Bach and Anna Magdalena Bach copies, for the English and French Suites; the NBA critical reports (Series V); the Henle and Baerenreiter prefaces; Richard Jones, The Storm of Passion? and his Bach keyboard-performance writings (titles unverified); Ledbetter, Bach's Well-Tempered Clavier (for the genre of the suite, title unverified); David Schulenberg, The Keyboard Music of J. S. Bach.
- **Next step:** a listening page for four dances (allemande, corrente, sarabande, gigue) with A (plain), B (the proposal above), checked by machine as the owner requires. No change before the owner has heard it.
