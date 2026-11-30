# Schübler Chorales 645, 648, 650: ornament signs checked against the NBA (30 November 2026)

The owner's scan of the Neue Bach-Ausgabe IV/1 (Löhlein, 1983; Google Drive,
"IMSLP852600-PMLP10093-bachNBAIV,1sechschoraelevonverschiedenerartBWV645-650.pdf", pp. 86-89, 94, 98-102) read bar by bar
against Mutopia's LilyPond files. A check only, never shipped (D366). The NBA prints the 1748 print's signs in roman type and
its own suggestions in italics or with dotted slurs; only the roman signs count as the print's. Bar numbers are the NBA's
(in 645 the NBA gives both endings of the repeat the number 21; the unfolded piece is NBA bars 1-21a, 2-20, 21-53).

## 648: agrees

One trill (bar 14, the alto's E) and two appoggiaturas (bar 23, E before D and C before B) in both. Nothing to change.

## 650: one extra trill in Mutopia

Agree: bar 4 right hand, F♯ (tr; also in the written-out return, NBA bar 57); pedal bars 15 (F♯), 17 (F♯ held), 27 (F♯ held),
53 (A held). **Mutopia only: bar 30, right hand, the trill on the quarter C (the end of the bar). Not in the print: remove it.**
Bar 44 has an NBA *ossia* ("Oley's conjecture", a variant reading of the right hand); Mutopia follows the main text, as it
should. The return (dal segno) in the NBA runs bars 55-66 = bars 2-13 with the fermata, as the import plan says.

## 645: several differences

**The reader drops signs that Mutopia's file has** (tools/wtc/lily.py: a sign written on a tied continuation, e.g.
`g8~ g16\trill fis`, is lost in the tie-merge; and the hymn's `f\trill` inside the repeat's two endings is lost too). These
are all in the print, so they must sound:

| NBA bar | line | sign (print) | Mutopia file | the reader's output |
|---|---|---|---|---|
| 21 (1st ending) and 21 (2nd ending) | hymn | tr on F | `f\trill` | lost |
| 39 | right hand | tr on G (beat 4, tied in) | `g8~ g16\trill` | lost |
| 40 | right hand | tr on C (beat 3, tied in) | `c8~ c16\trill` | lost |
| 49 | right hand | tr on E♭ (beat 4, tied in) | `es8~ es16\trill` | lost |
| 50 | right hand | tr on A♭ (beat 3, tied in) | `as8~ as16\trill` | lost |

**Where the file's sign differs from the print** (Mutopia follows the 1878 Bach-Gesellschaft edition):

| NBA bar | line | print (NBA, roman) | Mutopia | change for the print |
|---|---|---|---|---|
| 10 (both passes) | right hand | no sign (the NBA's *italic* tr is its own suggestion) | appoggiatura F before the E♭ | remove the appoggiatura |
| 27 | right hand | tr on the E♭ (beat 2) | appoggiatura F before it | the appoggiatura becomes a trill on E♭ |
| 12 (both passes) | right hand | appoggiatura A♮, **tr** on A♮ | appoggiatura, double mordent | the double mordent becomes a trill |
| 29 | right hand | **tr** on A♮, no appoggiatura | appoggiatura, double mordent | remove the appoggiatura; double mordent becomes a trill |
| 18 (both passes) | hymn | **tr** on the dotted C | double mordent | becomes a trill |
| 30 | right hand | appoggiatura C before the B♭ (beat 3) | trill on that B♭ | the trill becomes an appoggiatura C |
| 48 | right hand | appoggiatura B♭ before the A♭ (beat 1) | trill on that A♭ | the trill becomes an appoggiatura B♭ |

Agree: bars 7, 8, 17, 18, 24, 25, 38, 39, 49, 52 (appoggiaturas, right hand), 20 (appoggiatura, hymn), 8 (the hooked trill on
the last E♭; not repeated in bar 25, in both), 9, 11, 26, 28, 41 (right-hand trills), 30, 33, 35, 45, 48 (hymn trills).
Bars 1-6 have no signs in either. No note differences were looked for; only signs.

Every change removes, moves or renames a sign on a note already there: no note is added.
