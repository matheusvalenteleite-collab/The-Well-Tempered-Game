# Source: Bach, French Overture in B minor, BWV 831 (D1684)

Fetched 5 December 2026 from PDMX, "PDMX: A Large-Scale Public Domain MusicXML Dataset for Symbolic Music
Processing" (Zenodo, 2025-06-01, DOI 10.5281/zenodo.15571083; the dataset CC BY 4.0), its file kept as
`pdmx/5103414.mxl` with its MuseScore metadata as `pdmx/5103414.json` (the dataset's row says `license: cc-zero`).
Read by `tools/touch/more-bach.ts` into `data/touch/more-bach.json` (play.html's MORE tab, section FRENCH OVERTURE,
developer view only, D1684) as `bwv831-1` to `bwv831-11`.

| item | detail |
|---|---|
| Score page | https://musescore.com/user/272961/scores/5103414 (MuseScore answers 403 to this machine: the licence was **not re-read live**; the record is the dataset's) |
| Typeset by | MuseScore user "edward.maurath" (user 272961; his "More Bach" site, bach.ejmaurath.com) |
| Licence | CC0 1.0 (metadata `cc-zero`). The dataset itself is CC BY 4.0 (credited). |
| Notation | One harpsichord part, two staves, 931 measures, repeats of the dances written out, da capo returns written out; title "BWV 831: French Overture in b minor". No source edition is named. |

The notes, bar counts, halves and ornament signs were read against the Bach-Gesellschaft print on 2 Jan 2027 (D2162; the last section below). Not compared: the first print of 1735, the manuscripts, or a modern critical edition.

## Movements (one building step each; the paired dances are joined in the game, see below)

| game id | movement | file measures (from 1) | notes |
|---|---|---|---|
| bwv831-1 | Ouverture | 1-184 | slow section, fugue, return; the file's repeat flags are left unmarked |
| bwv831-2 | Courante | 185-233 | 3/2 |
| bwv831-3 | Gavotte I | 234-282 | |
| bwv831-4 | Gavotte II | 282-330 | the da capo return is left out |
| bwv831-5 | Passepied I | 378-441 | 3/8 |
| bwv831-6 | Passepied II | 442-490 | 3/8; the da capo return is left out |
| bwv831-7 | Sarabande | 555-610 | 3/4 |
| bwv831-8 | Bourrée I | 610-657 | |
| bwv831-9 | Bourrée II | 658-713 | the da capo return is left out |
| bwv831-10 | Gigue | 762-858 | 3/4 |
| bwv831-11 | Echo | 859-931 | 2/4; both halves repeated as the file marks them |

Where a dance's upbeat sits in the tail of the previous dance's last bar, that bar is read from the upbeat only, and
a dance's last chord that sits in the next dance's bar is read up to the chord (`skip` and `cut`, tools/touch/more-bach.ts).

## Checked against

The Bach-Gesellschaft print, 2 Jan 2027 (D2162; below).

## Checked against: second witness (Altnikol, 6 Dec)

- 831: second witness PDMX 6286907, 12 differing bars, left open then (docs/reports/WITNESS-BATCH2.md); the print has since decided every bar (D2162)

## Repeats in play (28 Dec 2026, D2097)
The Ouverture offers none for now: its first ending is left out of the game, and the second leads straight into the fugue, so the music would come back a quarter early. Passepied I takes its upbeat from the file's second time (an eighth); the first time writes it as a quarter, in the bar left over from the Gavotte.

**Read against the print 2 Jan 2027 (D2162):** `signs/print/edits.tsv` lists every difference between the file and the print (292 rows); the game plays the print. The passage above on ornament signs "not yet lined up" is history. Small uncertain readings:
- Gigue bar 16, right hand: a hooked sign, read as a mordent;
- Gigue bar 48: a faint sign, read as a short trill;
- Courante bar 21, left hand: a smudge over the E, not read as a sign;
- Sarabande bar 4: the print's sharp sits on the G line, the game keeps the file's A sharp.

**First endings:** both halves of the Sarabande and of Bourrée I, and the first half of the Echo (`SUITE_FIRST_ENDINGS`). The Ouverture's slow opening is played once, with no REPEAT button; its second part's repeat is not offered either (it holds two metres and two speeds).

**Recordings** (`data/tempi/831-recordings.csv`): fifteen; lengths from the albums' pages, releases' years as the pages give them. Repeats are worked out from the lengths, not heard. Hewitt's Passepied and Gould's Bourrées and Echo are listed and not used.

The Echo's printed piano and forte marks are not used in the game.

**Joined (D2162):** Gavotte I and II (bwv831-3), Passepied I and II (-5), Bourrée I and II (-8), each followed by the first dance again, as the print asks; -4, -6 and -9 are only building steps.
