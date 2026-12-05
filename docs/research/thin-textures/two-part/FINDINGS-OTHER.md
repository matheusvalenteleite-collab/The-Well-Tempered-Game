# Findings: the other two-part pieces
Twelve pieces, one file each. Counts come from Python run on data/touch/more-bach.json.

Rules that held:
- Leaps detached and bass detached fit every piece and survive every canonic transformation, including the backwards (retrograde) one.
- Pairs slurred from the beat is backed by the Art of Fugue print where the print has marks: slurs on stepwise pairs and runs in c14, c15 (bars 50-55) and c17, and staccato dots on detached beat eighths in c15.
- Dissonances held full and breaths at cadences fit without trouble.
- The two voices already contrast in most pieces: in c14 and 1079-6 a running voice moves against a slow one, and in 906 triplets move against struck eighths.

Rules that failed or need a condition:
- In the crab canon (1079-3a) the second voice is the first played backwards. A rule tied to the beat therefore cannot give mirrored voices: a pair that starts on the beat in one voice ends on the beat in the other. Only length rules that read the same backwards survive (leaps, long notes).
- The print marks only some copies of each figure. In c15, 47 of 65 identical figures have a dot. Extending the marks to the bare copies is my judgement, not the source, and the recipes keep the two apart.
- c16's metre is suspect: the data says 12/8, but the figures group in twos and there are 720-tick groups. Checked 5 Dec: Mutopia's 12/8 against the Bach-Gesellschaft text's 4/4, same pitches (data/sources/art-of-fugue/SOURCE.md); the beat rules should read the dotted half as the beat.

What the lute pieces add (BWV 998):
- A plucked bass rings past its written rests: in the Prelude the left hand sounds only 43% of the time. A lute does the hold-over for free and a harpsichord imitates it, so hold-over is the capability most needed.
- In 12 of 48 bars the right hand enters after the bass on the downbeat. This is lute style; do not fill those gaps.
- Slurs are lute left-hand slurs, on steps only; every leap is a fresh pluck. In bars 36-37 a repeated pitch is played on different strings (campanella) and the notes ring together.

What the dances add (BWV 816):
- Rules at the level of the dance step, not the figure. The bourrée has a light upbeat and a quarter-plus-two-eighths figure, with two beats per bar. The corrente has running pairs, imitation between the hands and a one-in-a-bar feel.
- A "courante" in the French Suites may really be an Italian corrente. Classify it by its texture before applying French courante rules (hemiola, notes inégales).
- Notes inégales (playing equal eighths unevenly) would suit the bourrée in period style, but the format cannot change rhythms.

Encoding flags:
- The bourrée data holds trills already written out as notes (bars 1, 5, 11, 19). Leave them out of the figure rules.
- 906-1 has extra band notes, also to be left out.
