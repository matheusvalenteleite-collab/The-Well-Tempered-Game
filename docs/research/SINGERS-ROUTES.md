# CAPELLA's singers: routes to singing rendered in advance (D1320-D1322, 2 Dec 2026)

**The question.** The owner finds CAPELLA's singers still "artificial", without "personality". Today they are built live in the
phone from recorded single vowels (VocalSet's four soloists, the Choral Singing Dataset's sections) with consonants, glides and
vibrato added around them (D1270, D1273, D1305-D1308). The orchestra session is testing whether rendering each line in advance as
finished audio sounds far better than building it live. This is the same question for the singers: which freely usable systems can
sing Bach's Latin, from the score, ahead of time, and how good are they?

**Short answer.** Neural singing synthesis can now do it, on this container's own CPU, with no paid software. A free multilingual
DiffSinger voice (Chiaki, released 30 Nov 2026) has Ecclesiastical Latin built in; driven note by note from the game's own score and
underlay it sang Soprano I of Kyrie I (bars 37-40, where she enters inside bars 28-40) on the written pitches at A = 415 Vallotti,
with the words, breaths and melismas, in about 40 seconds of CPU. Its voice is a young pop/anime voice, not a Baroque soprano, so
this clip judges the *method* (a whole sung line, joined, with real consonants and transitions) rather than the final voice. Listening
page: https://claude.ai/artifact/1txLWTQ4M5qrP2mCaBbei9

## Ranked recommendation

1. **DiffSinger (neural), rendered in advance: recommended route.** Prototype built (D1321). Next, if the owner hears promise in the
   method: (a) a Baroque timbre, by one of 2 or 3 below; (b) a renderer for whole movements, every sung line, each tempo step.
2. **The same performance in CAPELLA's own soprano's voice, by voice conversion** (Seed-VC zero-shot, or an RVC model trained on
   VocalSet's f7, CC BY 4.0). Keeps DiffSinger's words and pitch, changes the timbre to the classical straight-tone singer CAPELLA
   already uses. Not run here: the session's safety check stopped the download and run of Seed-VC's code and models (D1322). Needs the
   owner's go-ahead to run here (CPU, slow but workable), or the owner's computer.
3. **Train a classical DiffSinger voice** on singing data the game may use (D1253): GTSinger's Italian soprano and bass (about 1.5 h
   each, CC BY-NC-SA 4.0, phoneme-aligned, techniques labelled), VocalSet (CC BY 4.0, 20 classically trained singers, but few words:
   only the "Dona nobis pacem", "Caro mio ben" and "Row your boat" excerpts), the Choral Singing Dataset and Dagstuhl ChoirSet (Bruckner's
   *Locus iste*, Latin; CC BY-NC). Best long-term quality and the only way to a true Baroque voice per part (S, A, T, B), but it needs a
   GPU for days (the owner's computer if it has an NVIDIA card, or a rented cloud GPU) and real data-preparation work.
4. **Today's live engine, improved.** Stays necessary for the player's own line (it must answer the thumb live, D1308) and as the
   fallback. Its ceiling is the recordings: single vowels cannot give the transitions that make a voice sound like a person.
5. **Concatenative synthesis (UTAU banks in OpenUtau; eCantorix/eSpeak).** Free, runs anywhere, but clearly worse than today's
   CAPELLA in timbre; not recommended.
6. **Commercial tools (for reference; not free):** Synthesizer V Studio 2 Pro, ACE Studio (choir mode, "opera choir" style; eight
   languages, no Latin), Cantai in MuseScore Studio / Dorico (about $300 or a subscription; choirs from the score), Voctro Labs'
   Cantāmus (Latin choir from MusicXML; a rehearsal service). Some may sound better today, but they cost money, most have no Latin,
   and their terms for putting the audio in a game would need reading.

## The routes in detail

| Route | Expected quality | Software licence | Voice licence | Latin | Follows a written melody with words exactly? | Runs |
|---|---|---|---|---|---|---|
| **DiffSinger + Chiaki** (built here) | Natural transitions, real consonants, breaths; a pop voice, not Baroque; occasional pitch scoops (fixed by anchoring every note to its pitch) | DiffSinger (OpenVPI): Apache-2.0; ONNX Runtime: MIT; our renderer: the repo's | Chiaki's terms: works may be published and even sold, with credit "Vocal: Chiaki"; may be embedded in games; no extracting weights; models trained on its output non-commercial only. Its vocoder Apache-2.0 | Ecclesiastical Latin phoneme set trained (`la/…`); we feed the game's own German-Latin reading (vox.ts) | Yes: every note's time and pitch from the score (measured: 28 of 29 notes within 30 cents of A = 415 Vallotti, median 5 cents); syllables from the edition's underlay | **Here** (CPU, about 1 s of CPU per second of singing) |
| Other DiffSinger voicebanks (OpenUtau community) | Similar engine; voices vary, mostly pop; few classical | as above | Each bank's own terms (many forbid redistribution; read each) | Mostly Japanese, Chinese, English; Latin only through a phonemizer mapping | Yes, same pipeline | Here, if the bank is downloadable and its terms allow |
| **Voice conversion** (Seed-VC, GPL-3.0; RVC, MIT) applied to a DiffSinger render | Could give CAPELLA's real soprano's timbre to a fluent performance; artefacts on fast runs possible | GPL-3.0 / MIT | The target singer's: VocalSet CC BY 4.0 | Inherited from the source render | Yes (pitch kept from the source) | Here on CPU with permission (slow); the owner's computer (fast with a GPU) |
| **Train our own classical DiffSinger voice** | Potentially the best free result; a Baroque timbre per part | Apache-2.0 | Data: GTSinger CC BY-NC-SA 4.0 (share-alike: the trained voice keeps that licence, in its own folder, D1253); VocalSet CC BY 4.0; Choral Singing Dataset, Dagstuhl ChoirSet CC BY-NC | Via the Latin phoneme set or an Italian one (close to Latin) | Yes | Needs a GPU: the owner's computer or a rented one; days |
| NNSVS / ENUNU (OpenUtau plug-in) | Good in Japanese | MIT | Japanese voicebanks with their own, often restrictive, terms | No (Japanese only) | Yes | Here (CPU) |
| UTAU (concatenative, OpenUtau) | Dated, buzzy joins | OpenUtau MIT | Per bank | Through Japanese syllables ("ki-ri-e") | Yes | Here or the owner's computer |
| eCantorix / eSpeak-NG | Robotic speech-singing | GPL | eSpeak's own | eSpeak-NG has a Latin voice | Yes (MIDI karaoke input) | Here |
| Today's CAPELLA (live, recorded vowels) | Real voices on held notes; joins and consonants built, so "artificial" | the game's | VocalSet CC BY 4.0; Choral Singing Dataset CC BY-NC 4.0 | German Latin, D1270 | Yes, live | The phone |
| Synthesizer V 2 Pro / ACE Studio / Cantai / Cantāmus | Commercial state of the art; ACE and Cantai do choirs | Paid | Per product | Cantāmus yes; Cantai claims Latin; ACE, SynthV no | Yes | The owner's computer or a web service |

## What was built (D1321)

- `tools/research/singers/dump.cjs`: reads Kyrie I from the running dev server (the game's own notes, underlay, German-Latin reading
  from `vox.ts`, tempo 66, A = 415 Vallotti from `instrument-tuning.ts`) into JSON.
- `tools/research/singers/ds_render.py`: renders one voice for given bars through a DiffSinger ONNX voicebank: each syllable a word
  whose vowel starts on its note and whose consonants are sung just before it (DiffSinger's own convention, the same as CAPELLA's
  onset-before-the-beat), melismas held on one vowel across their notes, a glottal re-attack between "Kyrie" and "eleison", a breath
  at a rest of a quarter second or more; the voicebank's own models predict the consonants' lengths (capped at 0.12 s), the natural
  pitch curve (then every note's middle anchored exactly to its tuned pitch), breathiness and tension. Downloads (the voicebank,
  450 MB) stay out of the repo; the script's header says how to get them.
- Measured: today's CAPELLA soprano 29 of 29 notes on pitch (median 4 cents); the neural voice 28 of 29 within 30 cents (median 5;
  one passing eighth 32 cents flat), the one unmeasured note a short one inside a run.
- **Clips** (all at -20 LUFS, MP3; the soprano alone from half a bar before her entry at bar 37 to bar 40's end, 18 s):
  A today's CAPELLA soprano as the game plays it (articulation and words as on the phone, the church room, headphones mix);
  B the neural voice (Chiaki), a plain room added so it is not heard dry;
  C the same with less expressive pitch (`expr` 0.35: less scoop and vibrato, nearer a Baroque straight tone).

## How it would fit the game (if chosen)

- **What can be rendered in advance:** every line the band sings, per movement and per tempo step (SLOW, DEFAULT, FAST; LISTEN's
  STUDY), per sound (CAPELLA's soloists; for CAPELLA CHOIR several renders a part, a little apart, or a choir-trained voice).
- **What stays live:** the player's own line (it must follow the thumbs, D1308); the bends; any tempo the player changes mid-piece.
  A pre-rendered band and a live player's line in different timbres would be heard, so route 2 or 3 (one timbre for both) matters.
- **Memory (D1274):** compressed audio is far lighter than today's vowel sets: a sung line of Kyrie I (about 8 minutes at the game's tempo) at 48 kbps
  mono is about 3 MB; five lines 15 MB, streamed, against today's 50-60 MB of recordings.
- **Rendering cost:** about one second of CPU per second of singing here; the whole Mass's sung lines (several hours of
  line-audio across all voices, times three tempo steps) is a night or two of batch work on this container.
- **Rules:** no notes added (the renderer sings exactly the score's notes); loudness is not tied to the score (the clip is levelled
  as a whole); credits: "Vocal: Chiaki" for that voice, VocalSet / GTSinger as their licences require (D1253).

## Sources

- Chiaki DiffSinger voicebank and terms: https://huggingface.co/chiakic/chiaki-diffsinger (terms also in the voicebank's `terms.txt`)
- OpenUtau: https://github.com/openutau/OpenUtau ; DiffSinger (OpenVPI): https://github.com/openvpi/DiffSinger
- GTSinger: https://arxiv.org/abs/2409.13832 , https://huggingface.co/datasets/YGGYY/GTSinger
- VocalSet: https://zenodo.org/records/1442513 ; Choral Singing Dataset, Dagstuhl ChoirSet, ESMUC, Cantoría: D1273's licence check
- ChoralSynth (Latin choir data from Voctro Labs' system): https://arxiv.org/abs/2311.08350
- Seed-VC: https://github.com/Plachtaa/seed-vc (GPL-3.0); VocalSet f7's "Dona nobis pacem" excerpt (FULL/female7/excerpts/straight/f7_dona_straight.wav) is the reference prepared for it
- eCantorix: https://github.com/divVerent/ecantorix
- Synthesizer V free/trial editions: https://dreamtonics.com/download-free-trials ; ACE Studio languages: https://docs.acestudio.ai/singing-languages
- Cantai: https://www.musehub.com/muse-sounds/cantai , https://cantai.app/faq ; Cantāmus: https://www.upf.edu/web/mtg/news/-/asset_publisher/WM181VyAQipW/content/voctro-labs-launches-cantamus-a-successful-result-of-the-trompa-project

## Round 2 (D1323-D1324, 2 Dec 2026): the owner's reply, and casting a choir

**The owner on page 1:** B and C sound "like a thousand times more" like a person; too much like a pop singer (which could suit a
future POP BAND-style sound); the AI soprano "struggled on the highest notes"; "let me hear the next step", and other free AI singers
in every range.

**The next step (voice conversion to CAPELLA's own soprano) was blocked again** by the session's safety check (running Seed-VC's
downloaded code). Not worked around. It can run on the owner's computer (Seed-VC or RVC; the reference recording is ready:
VocalSet f7's "Dona nobis pacem", straight), or here if the owner allows it in the session's permission settings.

**Found: the UFR pack** (UTAU French Resources, free download: https://utaufrance.com/en/diffsinger-ufr-pack-download/): one
DiffSinger model ("Millefeuille", Italian phonemes among its 15 languages) with about 40 community singers and 113 voice colours,
each a small file. All are pop or character voices; one has an "Opera" colour (Yura), one is billed "a powerful soprano" (Saiun),
one an alto by design (Mimosa, E3-E5). **Terms differ by singer:** most allow non-commercial songs with credit; Saiun allows even
monetised songs with credit; the TGM voices (Tiger, Triton) need a paid licence only for commercial use; the Fraloids voices and
Juliet forbid use outside the OpenUtau editor and any AI training, so a game render of them would be made in OpenUtau or with
permission; none may be redistributed (the game would ship only rendered audio, credited). Other catalogue voices (UtauDB: Aceloid
tenor, Kiiro bass-baritone, Nishiren contralto) sit behind manual download hosts and were not tried.

**Casting, measured:** every voice tried (11 tenor/bass candidates on bars 1-4, 6 sopranos on bars 37-40) sang every note within
20 cents of A = 415 Vallotti (median 2-5 cents), one passing note excepted, high notes included; so the AI soprano's trouble at the
top is tone, not tuning. Tenors and basses were chosen for the lowest vocal-tract resonances (the deepest, fullest voices).

**Page 2:** https://claude.ai/artifact/UV6B6bXWzhjqtv6kb7RLrU: six sopranos on the high bars (today's, Chiaki as before, Chiaki
set darker and firmer: gender 0.15, tension +0.3, expressiveness 0.5; Yura Opera; Saiun; Juliet; Lyse); bars 1-4 by today's
CAPELLA singers against an AI choir (S1 Saiun, S2 Yura Opera, A Mimosa Adult, T Luther, B Triton Deluge); three candidates a part,
each alone.

**Where this points:** casting from community voices gives a convincing, human ensemble now, but a pop one. A Baroque one needs
route 2 (conversion to classically trained singers' timbres, VocalSet's twenty) or route 3 (training on classical data).
