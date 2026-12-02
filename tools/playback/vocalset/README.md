# The four soloists from VocalSet (P16)

Source: VocalSet (J. Wilkins, P. Seetharaman, A. Wahl, B. Pardo, "VocalSet: A Singing Voice Dataset",
ISMIR 2018), zenodo.org/records/1442513, CC BY 4.0.

Singers: f2 (soprano) for the soprano, f5 (mezzo-soprano) for the alto, m11 (tenor), m8 (bass); vowel "a".
Material: long tones (straight, forte, pp), slow scales and arpeggios in C and F (forte, piano),
straight and vibrato scales and arpeggios.

1. `fetch.py OUT FULL/...wav ...`: takes single files out of VocalSet11.zip without downloading it (remotezip).
2. `SEGOUT=segs-f2.json segs.py FILES`: YIN pitch track (10 ms), averaged over 0.2 s (a vibrato cycle);
   a note is a stretch of at least 0.3 s within 40 cents of one semitone.
3. `build.py SCRATCH OUT`: for each pitch, the best stretch (long, steady, straight tones preferred);
   retuned to the exact pitch with ffmpeg's rubberband (formant preserved); levelled; tiled by
   correlation-aligned crossfades into 3.25 s, of which 1.0-3.0 s is one seamless loop; MP3 96 kbit/s.
   Pitches VocalSet does not reach are shifted from the nearest sung note (formant preserved):
   the alto's F3-A3 from C4, the bass's D2-A2 from C3, the tenor's A4 from F#4.

## D305: straight tone (`build_straight.py`)

SOLO VOICES' owner asked for straight, one-singer-per-part voices (no vibrato). The parts were rebuilt
from VocalSet's straighter singers: f7 (soprano), f8 (alto), m3 (tenor), m8 (bass), from their
`straight` scales/arpeggios/long tones and their `slow_piano`/`slow_forte` scales and arpeggios ("a").

1. `fetch.py` as above, for those files (`FULL/<singer>/{long_tones,scales,arpeggios}/...`).
2. `segs2.py OUT.json FILES` (as `segs.py`, YIN at 5 ms, each note's
   vibrato and wander measured).
3. `build_straight.py SEGS.json VOCALSET_DIR OUT [parts...]`: per semitone, the steadiest note within 4
   semitones (straight takes preferred), its pitch held steady (read at a varying rate that undoes its
   wobble), its level held steady, shifted with rubberband (formant preserved), tiled into the same
   3.25 s / 1.0-3.0 s loop layout; writes `report.json` (source, shift, wobble before/after, tuning).
   Measured (3-9 Hz pitch wobble over the loop): 33 → 0.9 cents (soprano), 18 → 0.9 (alto),
   14 → 1.9 (tenor), 11 → 2.0 (bass).

## D313: no copy and paste (`build_sustain.py`)

The owner heard D305's loop ("copy paste") and still a tremolo: the 2 s loop and the half-second tile
inside it (a dip of up to 6 dB at each seam, the level moving 0.6 dB at 1-9 Hz). Now:

1. `THR=0.02 segs2.py OUT.json FILES`: the same notes, their quieter ends kept (more takes).
2. `build_sustain.py SEGS.json OUT [parts...]`: per semitone, up to ten takes of the singer within 4
   semitones (a take the shift spoilt left out), each pitch-steadied, shifted and its spectrum held to the
   takes' mean; the note made of their pieces (never the same take twice running), joined by 280 ms
   crossfades aligned to the period at constant power for their correlation; a slow 4-cent pitch wander;
   the level held within 0.5 dB; the same 3.25 s / 1.0-3.0 s loop layout (the chorales). `--mode grain`
   and `--mode synth` are the two alternatives measured and rejected (DECISIONS D313).
   The touch game no longer loops these files (chip.ts `chainOn`).

## Vowels (`build_vowels.py`)

The same four singers (f7, f8, m3, m8) on all five vowels a e i o u, for the game's Latin words: folders
`voxSop_a` ... `voxBas_u` in public/samples, one note every 2 semitones from the part's lowest note, and its top note.

1. `fetch.py` (or a retrying copy: zenodo's server answers 500 now and then) for `FULL/<singer>/{scales,arpeggios}/{straight,slow_forte,slow_piano}`
   and `long_tones/{straight,forte,pp,messa}`, every vowel (70 files a singer).
2. `THR=0.02 segs2.py segs-<singer>.json FILES`, the four merged into one JSON.
3. `build_vowels.py SEGS.json OUT VOWEL [Sop Alt Ten Bas]`: build_sustain.py's chain, for the takes of that vowel only;
   a take whose 24-band mel envelope is far from the vowel's median (over all the singer's takes of it) is rejected first;
   a note short of takes within 4 semitones reaches 7, then 9; each note's level set to the K-weighted level (ITU-R BS.1770)
   of the singer's soloXxx set (measured on the decoded MP3s over 0.2-3.1 s), after one trial encoding so that the MP3 itself,
   decoded, lands on it. `report-<part>-<vowel>.json` lists each note's takes and shifts.
4. `node tools/playback/codec/transcode.mjs` (the .webm and .m4a), `node tools/sample-manifest.mjs` (the manifest and packs),
   `python -I vox_data.py > snippet.ts` (the tuning cents for sampled.ts's table, and the 3.25 s lengths).

### Borrowed notes (`build_fill.py`)

Notes that needed more than 3 semitones of shift from the main singer's takes were rebuilt from another VocalSet singer of
the same voice type who sang near the pitch (`build_vowels.py` in fill mode: `FROM=f2 NOTES=A5`). The borrowed note is set to
the main singer's K-weighted level and eased toward the main singer's three nearest published notes of the same vowel by a
mild EQ (half the gap in the harmonics' envelope, 250 Hz-6 kHz, at most 2.5 dB, smooth; no formant shift). It replaced the
main singer's only where its median shift was at least 1 semitone less and its envelope distance to the neighbours at most
1.5 dB more. `build_fill.py` holds the record (singer, shift, level and EQ applied, distance); in short, 16 notes (the
shift was the main singer's min / median, now the median of the borrowed takes):
- soprano, from f2 / f1 / f9: a A5 (f2); e Gs5, A5 (f1); i Gs5, A5 (f2); o Gs5, A5 (f9); u Fs5, Gs5, A5 (f9): 4-6 -> 0-4
  (u A5 8 -> 3, u Gs5 6 -> 2, u Fs5 5 -> 0.5);
- tenor, from m7 (a G4, A4) and m9 (e G4, A4; i A4): 4-7 -> 2-4;
- bass, from m4: a Fs4: 6 -> 1.
Kept as they were: the alto's F3 and G3 (no VocalSet woman sings below C4), the bass's D2 and G#2 (nobody lower than m8's F2),
the soprano's E5 on e and the bass's E4 on a (no singer with less shift and a near colour). Tuning, loudness and decoding
re-checked as for the first build (worst pitch 4.3 cents; K-level within 0.02 dB of the singer's level).

## Sung consonants (`build_cons.py`, `cons-table.json`)

For the CAPELLA singers' words: `voxCons_S/` (f7), `voxCons_A/` (f8), `voxCons_T/` (m3), `voxCons_B/` (m8) in public/samples, from VocalSet's
`excerpts` ("Dona nobis pacem", "Caro mio ben", "Row, row, row your boat": fetch `FULL/<singer>/excerpts/{straight,vibrato}/*.wav`;
VocalSet misnames m8's vibrato Caro `m9_caro_vibrato.wav` and its straight Row `row_straight.wav`; the script knows).

1. `python -I build_cons.py EXCERPTS_DIR OUT TABLE.json` (needs `pip install torch torchaudio` and librosa; the wav2vec2 model is
   fetched once). The letters of the lyric are CTC-aligned (English letters; Latin and Italian are spelt as sung), each consonant
   letter is refined by level, voicing, centroid and the 3-10 kHz band (fricative = unvoiced noise run, stop = the release's
   band jump, nasal/liquid = the voiced dip), cut with 5 ms fades (fricatives over 150 ms trimmed to 150), up to two takes
   per consonant and position. Pocketsphinx's phone alignment was tried first and rejected (it shortens the long vowels:
   consonants 0.4 s early); a phrase-by-phrase gap matching, rejected too (it named gaps by order only).
2. `node tools/playback/codec/transcode.mjs`, then `node tools/sample-manifest.mjs`: the voxCons_ folders are listed like the drum
   kits (no notes; each file's length under "pack"; no pack.mp3).
3. Files: `<consonant>[-end][-2].mp3` (`k`, `s-end`, `kr-2`): onset by default, `-end` a coda, `-2` the second take.
   `cons-table.json`: per folder, per file: consonant, position (onset/coda), duration, `rel_db_to_vowel` (the cut's RMS minus
   the RMS of the singer's own steady vowel after it (onset) or before it (coda), in dB: place it so against its vowel
   recording), source file, times, take (straight/vibrato).
4. Found per singer: see the table (no `v` anywhere: no v in the three texts; `st` and `tr` are inside `str`; the tenor has no g, l-end,
   f-end, r-end; the alto no f-end). Least sure: the onset `t`s (weakly released, a few close to vowel), `b`, `g`, `r`, `f-end` (very faint,
   about -25 dB), and the longest nasals/clusters (over 200 ms).

## Vibrato curves (D1273)

`build_vibrato.py` measures vibrato from real singers: pitch deviation (cents) and level deviation (dB) over 3.0 s at 100 points per second, from the note's onset (straight start, vibrato growing in). Input: VocalSet's `long_tones/forte|pp|messa` and `scales|arpeggios/vibrato` of female7 (S), female8 (A), male3 (T), male8 (B), fetched with `fetch.py`. Method: pyin at 5 ms, notes of 1.2 s or more, slow trend removed by a 300 ms median, six curves per singer chosen for spread in rate, depth and delay. Run: `python3 -I build_vibrato.py <dir containing FULL/> <outdir> --src-ts src/touch/vox-vibrato-data.ts`. The game file holds the LIGHT versions (depth mapped into +-12..18 cents, order kept; dB scaled alike); the full-depth curves are in `vibrato-curves-full.json`.
