# The CAPELLA CHOIR's sections (D1253)

`voxChoirS_a` ... `voxChoirB_u` in public/samples: per voice part (S, A, T, B) and vowel (a e i o u), one sample per pitch every
2 semitones (the same notes as `voxSop_a`, `voxAlt_a`, `voxTen_a`, `voxBas_a`), each sample a SECTION: the four singers of the
part, singing the note together, so one sample plays a choir part for the memory of one voice.

Source: the Choral Singing Dataset (H. Cuesta, E. Gomez, A. Martorell, F. Loaiciga, ICMPC/ESCOM 2018; zenodo.org/records/2649950),
CC BY-NC 4.0 (the game is non-commercial; the owner has ruled it usable, D1253). 16 singers of the Anton Bruckner Choir
(Barcelona), four to a part, each on its own cardioid close mic, 44.1 kHz, three pieces: Bruckner's "Locus iste" (LI, Latin),
"El Rossinyol" (ER, Catalan), Guerrero's "Nino Dios d'amor herido" (ND, Spanish). Per track: the singer's f0 (TONY, hand-corrected);
per section: a note list (start, mean f0, duration) and a MIDI file. No lyrics, no phoneme labels.

How it was recorded (README of the dataset): the four singers of a section sang TOGETHER (each on a mic, so their tracks are
time-aligned, with a little bleed of the other three in each); the four sections were recorded one after the other to one backing
track in one ear and a video of the conductor, so the sections are synchronized too. The singers are the same in the three pieces.
So no per-note alignment is needed: summing the four tracks of a section IS a section.

1. `python -I label_choir.py CSD_DIR work/events.json` (needs scikit-learn; reads the game's voxSop_.. sets): the notes held by
   at least 3 of the 4 singers (own f0 voiced > 80 %, within 80 cents of the section's note, spread < 60 cents) and lasting 0.35 s
   or more (1,121 of 1,300-odd), each with a vowel. The vowels are found acoustically (see the file's header): the pieces are
   mostly homophonic, so the four parts sing one syllable at a time; each note's guess from the soloists' vowel sets is pooled with
   the other parts' notes that begin within 0.4 s, and re-estimated by a shrinkage LDA per part on the choir's own spectra.
   (Tried and dropped: wav2vec2's free-run letters, which emit almost nothing on sung vowels and agreed 35 % of the time.)
   Check: LPC formants of the labelled notes lie in the usual triangle in every part (median F1/F2, Hz, bass: a 519/1059,
   e 416/1464, i 322/1775, o 432/860, u 362/835; soprano: a 696/1295, e 477/1887, i 374/2303, o 534/1053, u 412/895).
2. `python -I build_choir.py CSD_DIR work/events.json OUT [S A T B] [--vowels aeiou]`: the section takes and the notes (the file's
   header has the method; in short: the singers' stretches level-matched and summed, their own tuning and timing kept; pitch held
   steady and retuned as a whole; per target note up to 10 takes within 0.75 / 2 / 4 semitones; build_vowels.py's chain,
   3.25 s with 1.0-3.0 s a loop; K-level of the soloist set of that part and vowel; MP3 96 kbit/s mono). Writes
   `report-<part>-<vowel>.json`: per note the takes, their singer counts, the shifts, whether a take was within half a semitone
   ("real") or the note is filled by shifting, and the notes left empty (no take within 4 semitones).
3. `node tools/playback/codec/transcode.mjs` (the .webm and .m4a), `node tools/sample-manifest.mjs`.
4. `python -I check_choir.py public/samples OUT` (decoding, tuning, K-levels, formants, singers per note) and
   `python -I check_choir.py public/samples OUT --snippet > snippet.ts` (SAMPLE_SETS rows, tuning cents, lengths for sampled.ts).

Changed from the recordings: cut to the vowel stretch, rumble under 0.55 f0 filtered, the four singers summed, pitch held steady as
a whole and retuned (rubberband, formants preserved, at most 4 semitones), pieces of up to ten takes crossfaded, a 4-cent slow
wander, levels set, MP3.
