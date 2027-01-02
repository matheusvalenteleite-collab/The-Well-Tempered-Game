import { DEVELOPER_ONLY_SOUNDS, WITHDRAWN_D890, playerSound, trialSoundFor } from "./sound.ts";
import { unlocked } from "../bench/unlock.ts";
import { fugueOfPrelude, preludeReady } from "./prelude-plan.ts";

/**
 * D246: each piece's own sound (the owner: "choose a default preset for every piece, the one which
 * suits it the most"). The player's choice for a piece (the pop-up's SOUND, ⚙ SOUND) is kept for that
 * piece; this is the sound before any choice. Read by character:
 *   ORGAN: the stile antico and the ricercar, five voices, pedal points, the long learned fugues
 *     (I/1, 4, 8, 12, 16, 20, 22, 24; II/2, 5, 7, 9, 14, 22, 23). D249: on the HARPSICHORD for now,
 *     until the new organs exist (ROADMAP Batch 2); the sampled organ is withdrawn.
 *   STRINGS: the arioso, the sarabande, the lament, the sighing lines (I/4, 8, 12, 22 preludes).
 *   BAROQUE BAND: the concerto and the French overture, a tune over a continuo (I/5 fugue, I/10, 17,
 *     24 preludes).
 *   WINDS: the pastoral (I/9, 19, 23 preludes).
 *   CONSORT: the intimate dance, three parts in conversation (I/11, 13, 23 fugues; I/18 prelude).
 *   HARPSICHORD: the keyboard's own figuration, the invention, the crisp fugue (I/1 prelude, I/2 fugue).
 *   BOSSA NOVA: a lilting compound metre (I/13 prelude in 12/16; II/7 in 9/8, II/11, II/13).
 *   WENDY CARLOS: Prelude and Fugue I/7, as on Switched-On Bach (1968).
 *   THE CONSOLES: the perpetual motion and the toccata, by temper: driving minor VAMPIRE KILLER (I/2
 *     prelude), bouncing major PLUMBER BROS (I/3), relentless BLUE BOMBER (I/5 prelude, I/10 fugue),
 *     dungeon minor HYRULE (I/6 prelude), bright LIGHT WORLD (I/15 prelude), light POCKET MONSTERS
 *     and GOLD & SILVER, lively DINOSAUR LAND, brilliant BLUE BLUR.
 * Book II follows the same reading, less closely studied.
 */
/**
 * D266: Book I's fugues anew, from research (recordings and arrangements, Ledbetter, Dirst's notes for Ars
 * Lyrica), on recorded instruments (sampled.ts), each part within its instrument's compass:
 *   STRINGS (trio, quartet or quintet by the voices): 1, 4, 14, 16, 18, 24 (Förster's quartets, the
 *     Emerson Quartet's "Bach: Fugues", 2008; 4 and 22 with two violas, as there and as Beethoven scored 22,
 *     Hess 38), 6 and 8 (string trio: 8 is K.404a's first fugue, Mozart's circle, 1782), 10 (violin and
 *     cello: a Vivaldian unison), 11 and 12 (Phantasm's viols; strings stand in), 15 (gigue, concerted);
 *   HARPSICHORD: 2, 9, 19 (keyboard wit, a puzzle of skips and rests), 20 (the composer's own showpiece);
 *   BAROQUE BAND (oboe, violin, viola, bassoon): 5 (the French overture), 17 (a Vivaldian Spielfuge);
 *   OBOE, VIOLA & BASSOON: 3 (a bourrée); WIND TRIO (flute, oboe, bassoon): 13 ("joyful progress");
 *   FLUTE, CLARINET & BASSOON: 7 (light, "gently burbling"); FLUTE, VIOLA & CELLO: 21 (galant);
 *   WIND QUARTET: 23 ("wears its learning lightly").
 */
/**
 * D275: Book II's fugues likewise (now on play.html), each part within its instrument's compass:
 *   STRINGS: 5, 7, 8, 9 (four of the five Mozart arranged for string quartet, K.405, 1782; the fifth, 2,
 *     has a tenor below the viola's compass and stays on the harpsichord), 4 (a gigue, concerted),
 *     10, 14, 18 (the long and the double subjects, sustained lines), 16, 22 (the stile antico, as
 *     Book I's 1 and 22), 24 (a passepied in three parts);
 *   HARPSICHORD: 1, 2, 6, 15, 20 (keyboard figuration: the toccata-like and the virtuoso);
 *   BAROQUE BAND: 17 (a festive concerto subject);
 *   OBOE, VIOLA & BASSOON: 3, 19 (light three-part dances);
 *   FLUTE, VIOLA & CELLO: 11, 12, 21 (the galant ones); FLUTE, CLARINET & BASSOON: 13 (a gavotte);
 *   WIND QUARTET: 23 (four voices in long notes, as Book I's 23).
 */
/**
 * D288: every fugue on CLASSIC CHIP for now (the owner: "some kind of generic classic chip for default for
 * now"); D266 and D275's recorded ensembles withdrawn: on a phone speaker they muddled the voices ("I lost
 * all pleasure and couldn't discern any of the polyphony"). The sampled harpsichord stays a choice.
 */
/**
 * D292: five sounds only (sound.ts PRESETS), so every piece opens on one of them. The fugues stay on
 * CLASSIC CHIP (D288). The preludes: those on the harpsichord stay there (the keyboard's own
 * figuration: I/1, 14, 20; II/1, 2, 3, 10, 18, 21), joined by those written as two- and three-part
 * inventions or as a toccata (I/7, 13, 18, 19; II/8, 19, 20, 24; once WENDY CARLOS, BOSSA NOVA, CONSORT,
 * WINDS, STRINGS); the perpetual motions once on the consoles go to CLASSIC CHIP, their nearest kin
 * among the five, and so do the arioso, the pastoral, the concerto and the dance (once STRINGS,
 * WINDS, BAROQUE, CONSORT, BOSSA NOVA). The pianos are new choices; no piece opens on them yet.
 */
/**
 * D355: every fugue its own sound again, tailored (the owner: "every fugue needs a default sound chosen,
 * tailored to it"), among the fifteen the players have: by its character (Keller's and Bodky's readings,
 * docs/wtc/readings), its texture and tessitura, and how it carries on a phone's speaker; each with its
 * reason, and the sound's colour plans, in tools/touch/colour-plans/ (test/d355-colour-plans.test.ts keeps
 * the two in step). The friends' page plays each piece in this sound.
 * D435 (the owner: "i accept allocation"): BAROQUE BAND (D430) where the bass enters last, with the continuo (I/9,
 * II/16, II/17, II/21); D502: BACH BRASS for I/5 (The Coronation: a French overture, trumpets in D) and II/5 (The Bell
 * Tower: a maestoso brass chorale); STRING CONSORT for I/4 (a five-voice ricercar, a viol consort's music) and II/8 (Mozart's
 * K. 405 quartet); LUTE for I/14; SID 64 for I/21; BLEEPS AND BLOOPS' I/11 and II/12 (D433: retired) on SUPER
 * 16-BIT and TRACKER. Every sound a fugue opens on is one the players have.
 * D504: ZELENKA TRIO (two oboes, the bassoon, a continuo entering at the music's key moments) for I/13 (the
 * euphonious "little brook": two oboes in conversation; I/11 then on TOMITA, its passepied on synthesized flutes and
 * whistles) and II/23 (a singing double fugue in long notes: the reeds' breath and
 * their swells), each with its continuo script (trio-continuo.ts).
 * D503: JAZZ QUARTET for I/19 (the delicate 9/8 scherzo: the Modern Jazz Quartet played Bach) and II/12 (caprice and
 * humour, swung by the vibes), each with its brushes' scripted fills (jazz-drums.ts DRUM_SCRIPTS).
 * D510: LUTE, CLAVICHORD and NOCTURNE 32-BIT withdrawn (the owner's verdicts): their fugues reassigned with the owner's
 * requests: I/14 and II/18 on JAZZ QUARTET, II/17 on CLASSIC CHIP, I/12 on VOCAL SYNTH, I/10 on SOLO VOICES (its soprano
 * and bass, measured the best-blended pair); JAZZ QUARTET also for I/6 (3/4), II/4 (12/16) and II/24 (3/8), SID 64 for II/3
 * and II/6, STRING CONSORT for I/24, SUPER 16-BIT for II/19 (tools/touch/colour-plans: each reason).
 * D520: SALSA for II/10 (2/2 in quaver triplets: salsa's cut time under the 6/8 bell; the impatient E minor subject's
 * repeated notes and leaps on trumpet, piano and baby bass), with its percussion's scripted moments (latin-drums.ts LATIN_SCRIPTS).
 * D522: CHORINHO for II/1 (2/4, choro's own metre, Keller's high spirits: flute, piano and the seven-string), with its
 * percussion's scripted moments.
 */
/** D523: I/2 and I/16 on ABBEY ROAD; D525: I/20 on KRAUTROCK (tools/touch/colour-plans: each reason). */
/**
 * D585-D590, the owner's verdicts after 2.50 (each reason in tools/touch/colour-plans): from the Sound Lab's IDEAS he liked,
 * I/1 on the grand (the lo-fi combination "worked out better than the organ") and II/4 on GAME BOY (its glitch); I/2 on BERLIN
 * SCHOOL (ABBEY ROAD "didn't fit at all": "analog synth sounds"); I/19 on VAUDEVILLE ("a more Stooges-y fugue, slapsticky");
 * II/18 on FLUTE & HARP ("flow like the sea … beautiful but also not overly assuming"); I/24 on ORCHESTRA & ORGAN, staged
 * (stage.ts: "a much more involved and ambitious setup"); II/24 on SWITCHED-ON ("this fugue works great with synth sounds").
 * Each fugue's own drums with it (drum-library.ts FUGUE_STYLES).
 */
/**
 * D594-D595, the owner after 2.52 ("Krautrock and the chip sets have become my favorite ones"): I/24 on SID 64 ("sucks right
 * now. Too slow and boring … change its instrument"; ORCHESTRA & ORGAN kept as a choice and in the IDEAS) with SYNTH KIT's
 * staged build, and II/22 on KRAUTROCK with LIEBEZEIT ("sounds much cooler as Krautrock"), both opening on FAST (tempi.ts
 * OPENING_STEP).
 */
/**
 * D893, the thirteen whose sound was withdrawn (D890: PET SOUNDS, TRACKER, MEGA FM), each anew by the voice probe's closest pair
 * among the remaining sounds (no more than two Inventions and Sinfonias a sound, D731; the sounds already on seven or more
 * pieces left out where another came near), the slow ones on sustained voices (the owner: TOMITA "absolute bliss" on
 * Contrapunctus 3; plucked ensembles disappoint in slow pieces): I/15 CHORINHO, I/17 FLUTE & HARP, II/15 ABBEY ROAD; the Art of
 * Fugue's 6, 10 and 14 TOMITA, 12 (rectus and inversus) BERLIN SCHOOL, Canon 16 SALSA; Inventions 11 and 15 ZELENKA TRIO,
 * Invention 13 the harpsichord, Sinfonia 5 BAROQUE BAND (tools/touch/colour-plans: each reason).
 */
const OWN_SOUND: Readonly<Record<string, string>> = {
  // Book I
  wtc1p01: "harpsichordSampled",
  wtc1f01: "pianoSampled",
  wtc1p02: "chip",
  wtc1f02: "berlinSchool",
  wtc1p03: "chip",
  wtc1f03: "gameboy",
  wtc1p04: "chip",
  wtc1f04: "stringConsort",
  wtc1p05: "chip",
  wtc1f05: "bachBrass",
  wtc1p06: "chip",
  wtc1f06: "jazzQuartet",
  wtc1p07: "harpsichordSampled",
  wtc1f07: "analog",
  wtc1p08: "chip",
  wtc1f08: "pianoSampled",
  wtc1p09: "chip",
  wtc1f09: "baroqueBand",
  wtc1p10: "chip",
  wtc1f10: "soloVoices",
  wtc1p11: "chip",
  wtc1f11: "tomita",
  wtc1p12: "chip",
  wtc1f12: "vocalSynth",
  wtc1p13: "harpsichordSampled",
  wtc1f13: "oboeTrio",
  wtc1p14: "harpsichordSampled",
  wtc1f14: "jazzQuartet",
  wtc1p15: "chip",
  wtc1f15: "berlinSchool", // D910: the owner: "Don't use chorinho for that fugue which had megafm. Go for some electronic instrument like classic chip."
  wtc1p16: "chip",
  wtc1f16: "abbeyRoad",
  wtc1p17: "chip",
  wtc1f17: "chorinho", // D2091: the owner, as he set it in Atlas
  wtc1p18: "harpsichordSampled",
  wtc1f18: "pianoSampled",
  wtc1p19: "harpsichordSampled",
  wtc1f19: "oboeTrio", // D1265: VAUDEVILLE retired; the woodwind trio
  wtc1p20: "harpsichordSampled",
  wtc1f20: "krautrock",
  wtc1p21: "chip",
  wtc1f21: "sid64",
  wtc1p22: "chip",
  wtc1f22: "soloVoices",
  wtc1p23: "chip",
  wtc1f23: "vocalSynth",
  wtc1p24: "chip",
  wtc1f24: "sid64",
  // Book II
  wtc2p01: "harpsichordSampled",
  wtc2f01: "chorinho",
  wtc2p02: "harpsichordSampled",
  wtc2f02: "harpsichordSampled",
  wtc2p03: "harpsichordSampled",
  wtc2f03: "sid64",
  wtc2p04: "chip",
  wtc2f04: "gameboy",
  wtc2p05: "chip",
  wtc2f05: "bachBrass",
  wtc2p06: "chip",
  wtc2f06: "sid64",
  wtc2p07: "chip",
  wtc2f07: "bossaNova",
  wtc2p08: "harpsichordSampled",
  wtc2f08: "stringConsort",
  wtc2p09: "chip",
  wtc2f09: "harpsichordSampled",
  wtc2p10: "harpsichordSampled",
  wtc2f10: "salsa",
  wtc2p11: "chip",
  wtc2f11: "chip",
  wtc2p12: "chip",
  wtc2f12: "jazzQuartet",
  wtc2p13: "chip",
  wtc2f13: "sid64",
  wtc2p14: "chip",
  wtc2f14: "pianoSampled",
  wtc2p15: "chip",
  wtc2f15: "abbeyRoad",
  wtc2p16: "chip",
  wtc2f16: "baroqueBand",
  wtc2p17: "chip",
  wtc2f17: "chip",
  wtc2p18: "harpsichordSampled",
  wtc2f18: "bossaNova", // D2090: the owner, as he set it in Atlas
  wtc2p19: "harpsichordSampled",
  wtc2f19: "super16",
  wtc2p20: "harpsichordSampled",
  wtc2f20: "analog",
  wtc2p21: "harpsichordSampled",
  wtc2f21: "baroqueBand",
  wtc2p22: "chip",
  wtc2f22: "krautrock",
  wtc2p23: "chip",
  wtc2f23: "oboeTrio",
  wtc2p24: "harpsichordSampled",
  wtc2f24: "analog",
  // The Art of Fugue (D708: Contrapunctus 14 on PET SOUNDS; D893: on TOMITA; the rest of the cycle in the D355 block below)
  "bwv1080-14": "tomita",
  ...moreBachSounds(),
};
/**
 * D980 (the owner, Q2: "yes"): a ready prelude (prelude-plan.ts `preludeReady`) opens on its fugue's sound, the world's:
 * I/5's prelude on BACH BRASS as THE CORONATION. Its own above is kept for a prelude not yet offered.
 */
export const PIECE_SOUND: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(OWN_SOUND).map(([id, s]) => [id, preludeReady(id) ? (OWN_SOUND[fugueOfPrelude(id)] ?? s) : s]),
);

/**
 * D340: the MORE BACH and CHORALES tabs (among the sounds the players have, sound.ts PRESETS): the Art
 * of Fugue on the HARPSICHORD as Contrapunctus 14 (Bach's open score, a keyboard work in the hands);
 * the Ricercar a 3 on the harpsichord (Bach improvised it at the keyboard), the Ricercar a 6 on the PIPE
 * ORGAN (D246: the ricercar, the stile antico, six voices); the Inventions and Sinfonias on the
 * harpsichord (D246: "the invention"); the Concerto for Two Violins on SUPER 16-BIT, the only sound
 * with bowed strings (its violin for the two solos, its strings for the band, its bassoon for the
 * continuo bass: sound.ts gives it a six-voice layout; no sampled string orchestra is offered, D288); the
 * chorales on the PIPE ORGAN (the organ leading a congregation; SOLO VOICES, the choir, a choice away).
 */
function moreBachSounds(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const n of ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12r", "12i", "13r", "13i", "c14", "c15", "c16", "c17"]) out[`bwv1080-${n}`] = "harpsichordSampled";
  out["bwv1079-ric3"] = "harpsichordSampled";
  out["bwv1079-ric6"] = "chamberOrgan";
  // D964: the Offering's canons and the Fuga canonica on the harpsichord (to be voiced by the Instruments session);
  // the trio sonata on SUPER 16-BIT as the concertos (D340's exception to D297): its flute, its violin, its cello on the bass alone.
  // D1045: voiced by the voice probe on every sound (closest pair, the harpsichord's in brackets), the loads spread, PSYCH and
  // BOSSA NOVA (on 12 and 9 pieces) and the sampled-strings sounds (being replaced) left alone where another probed close.
  Object.assign(out, {
    "bwv1079-2": "bachBrass", // Canon perpetuus super Thema Regium: 2.29 (0.82)
    "bwv1079-3a": "gameboy", // Canon cancrizans: 5.78 (0.45)
    "bwv1079-3b": "fluteHarp", // D1265: VAUDEVILLE retired (was 2.85 (0.87)); FLUTE & HARP (no strings among the canons, D1045: the consort was 0.76): in unisono (Bach's two violins): 2.85 (0.87); STRING CONSORT 0.76, BAROQUE BAND 0.70
    "bwv1079-3c": "salsa", // per motum contrarium: 3.83 (1.50)
    "bwv1079-3d": "berlinSchool", // per augmentationem, contrario motu: 3.85 (0.69)
    "bwv1079-3e": "abbeyRoad", // per tonos: 2.48 (1.20)
    "bwv1079-4": "oboeTrio", // D1265: VAUDEVILLE retired; the woodwind trio; was Fuga canonica in Epidiapente: 3.43 (0.95)
    "bwv1079-6": "bachBrass", // Canon a 2 (Quaerendo invenietis), low (D4 and C3 its voices' middles): 4.24 (0.89); JAZZ QUARTET 4.87 and SID 64 3.72 -35.1 and -34.4 LUFS whole on a phone, BACH BRASS -30.5
    "bwv1079-7": "vocalSynth", // Canon a 4 (the old style, sung): 1.66 (0.52); SALSA 3.27 lost its tenor on both paths
    "bwv1079-9": "chorinho", // Canon perpetuus (Bach's flute, violin and continuo): 2.28, its flute on top (0.79)
  });
  for (const n of ["8a", "8b", "8c", "8d"]) out[`bwv1079-${n}`] = "super16";
  for (let b = 772; b <= 801; b++) out[`bwv${b}`] = "harpsichordSampled";
  for (let m = 1; m <= 3; m++) out[`bwv1043-${m}`] = "super16";
  for (let c = 1; c <= 371; c++) out[`chor${String(c).padStart(3, "0")}`] = "chamberOrgan";
  // D341: the motet BWV 228 a cappella on SOLO VOICES (singers and the choir; an eight-voice layout, the
  // two choirs apart), the cantata BWV 54 on SUPER 16-BIT's strings as the concerto (the alto line on its strings).
  out["bwv228-1"] = out["bwv228-2"] = "soloVoices";
  out["bwv54-1"] = out["bwv54-3"] = "super16";
  // D348: the harpsichord concertos on SUPER 16-BIT too: its harpsichord for the solo part(s), its strings
  // for the violins and the viola, its bassoon for the continuo bass (sound.ts: a layout for each voice count).
  for (const b of [1052, 1053, 1054, 1055, 1056, 1057, 1058, 1059, 1060, 1061, 1062, 1063, 1064, 1065]) for (let m = 1; m <= 3; m++) out[`bwv${b}-${m}`] = "super16";
  // D708: the Art of Fugue's sounds chosen by the voices' distinctness (tools/touch/voice-probe), each with its HOME drums
  // (drum-library.ts FUGUE_STYLES, D712); D718: their player lift measured on these sounds (player-lift-data.ts OWN_LOUD).
  // D731: the Inventions and Sinfonias the same way (the voice probe's closest pair on every offered sound, at most two
  // pieces a sound; tools/touch/colour-plans/more.ts gives each reason), each with its HOME drums (D735).
  // D355 BEGIN: the Art of Fugue, the ricercars, the Inventions and Sinfonias, each its own sound (tools/touch/colour-plans: aof.ts, more.ts).
  Object.assign(out, {
    "bwv1080-01": "berlinSchool",
    "bwv1080-02": "jazzQuartet",
    "bwv1080-03": "tomita",
    "bwv1080-04": "krautrock",
    "bwv1080-05": "bossaNova",
    "bwv1080-06": "tomita",
    "bwv1080-07": "bossaNova",
    "bwv1080-08": "sid64",
    "bwv1080-09": "krautrock",
    "bwv1080-10": "tomita",
    "bwv1080-11": "tomita",
    "bwv1080-12r": "berlinSchool",
    "bwv1080-12i": "berlinSchool",
    "bwv1080-13r": "chip",
    "bwv1080-13i": "chip",
    "bwv1080-c14": "vocalSynth",
    "bwv1080-c15": "gameboy",
    "bwv1080-c16": "salsa",
    "bwv1080-c17": "berlinSchool",
    "bwv1079-ric3": "pianoSampled",
    "bwv1079-ric6": "chamberOrgan",
    "bwv772": "gameboy",
    "bwv773": "berlinSchool",
    "bwv774": "chorinho",
    "bwv775": "sid64",
    "bwv776": "jazzQuartet",
    "bwv777": "bossaNova",
    "bwv778": "bossaNova",
    "bwv779": "analog",
    "bwv780": "berlinSchool",
    "bwv781": "gameboy",
    "bwv782": "oboeTrio",
    "bwv783": "jazzQuartet",
    "bwv784": "harpsichordSampled",
    "bwv785": "analog",
    "bwv786": "oboeTrio",
    "bwv787": "super16",
    "bwv788": "tomita",
    "bwv789": "krautrock",
    "bwv790": "abbeyRoad",
    "bwv791": "baroqueBand",
    "bwv792": "chorinho",
    "bwv793": "tomita",
    "bwv794": "abbeyRoad",
    "bwv795": "pianoSampled",
    "bwv796": "sid64",
    "bwv797": "chip",
    "bwv798": "super16",
    "bwv799": "chip",
    "bwv800": "salsa",
    "bwv801": "krautrock",
    // D751: the Four Duets (D741: each its own sound by the voices' distinctness, no two alike; colour-plans/more.ts WHY).
    "bwv802": "berlinSchool",
    "bwv803": "gameboy",
    "bwv804": "jazzQuartet",
    "bwv805": "krautrock",
    // D753: the Chromatic Fugue (D771: FLUTE & HARP by the voices' distinctness; colour-plans/more.ts WHY).
    "bwv903-2": "fluteHarp",
    // D754: the Albinoni Fugue (D779: STRING CONSORT by the voices' distinctness and its alto's low B on a phone; colour-plans/more.ts WHY).
    "bwv951": "stringConsort",
    // D755: the C minor Fantasia and Fugue (D782: by the voices' distinctness among the kept sounds, the Fantasia's left hand on the piano, D781; colour-plans/more.ts WHY).
    "bwv906-1": "jazzQuartet",
    "bwv906-2": "abbeyRoad",
    // D757: the Goldberg Variations on the harpsichord; D901: each its own by the voice probe (at most three a sound, the slow ones
    // on held voices, the harpsichord kept on Variations 8, 15 and 27), no drums (D902).
    "bwv988-00": "super16",
    "bwv988-01": "berlinSchool",
    "bwv988-02": "krautrock",
    "bwv988-03": "krautrock",
    "bwv988-04": "abbeyRoad",
    "bwv988-05": "gameboy",
    "bwv988-06": "abbeyRoad",
    "bwv988-07": "jazzQuartet",
    "bwv988-08": "harpsichordSampled",
    "bwv988-09": "chorinho",
    "bwv988-10": "bossaNova",
    "bwv988-11": "jazzQuartet",
    "bwv988-12": "chorinho",
    "bwv988-13": "super16",
    "bwv988-14": "berlinSchool",
    "bwv988-15": "harpsichordSampled",
    "bwv988-16": "abbeyRoad",
    "bwv988-17": "gameboy",
    "bwv988-18": "krautrock",
    "bwv988-19": "bossaNova",
    "bwv988-20": "gameboy",
    "bwv988-21": "tomita",
    "bwv988-22": "tomita",
    "bwv988-23": "berlinSchool",
    "bwv988-24": "tomita",
    "bwv988-25": "vocalSynth",
    "bwv988-26": "salsa",
    "bwv988-27": "harpsichordSampled",
    "bwv988-28": "salsa",
    "bwv988-29": "vocalSynth",
    "bwv988-30": "bossaNova",
    // D756: "pour la luth ò cembal" (D789: by the voices' distinctness among the kept sounds; the harpsichord's lute stop measured and not taken; colour-plans/more.ts WHY).
    "bwv998-1": "chorinho",
    "bwv998-2": "salsa",
    "bwv998-3": "gameboy",
    // D1085: French Suite 5, all seven dances on the harpsichord (the keyboard's own sound, the existing default: no new voicing, nothing for the owner to hear first).
    ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [`bwv816-${n}`, "harpsichordSampled"])),
    ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((n) => [`bwv831-${n}`, "harpsichordSampled"])),
    // D1540: the keyboard suites of batch 1, every movement on the harpsichord (the keyboard's own sound, the existing default: no new voicing; BWV 806-811, 812-815, 817, 825-830, movements per suite below).
    ...Object.fromEntries(Object.entries({ 806: 10, 807: 7, 808: 7, 809: 7, 810: 7, 811: 8, 812: 6, 813: 6, 814: 7, 815: 7, 817: 8, 825: 7, 826: 6, 827: 7, 828: 7, 829: 7, 830: 7 }).flatMap(([b, m]) => Array.from({ length: m }, (_, i) => [`bwv${b}-${i + 1}`, "harpsichordSampled"]))),
    // D1590: the Italian Concerto, BWV 971 (3 movements), on the harpsichord: the keyboard's own sound, the existing default (no new voicing, nothing to hear first).
    ...Object.fromEntries([1, 2, 3].map((n) => [`bwv971-${n}`, "harpsichordSampled"])),
    // D1680: the Toccata in F-sharp minor, BWV 910 (batch 2), on the harpsichord: the existing default, no new voicing.
    "bwv910": "harpsichordSampled",
    // D1681: the other keyboard pieces of batch 2 (little preludes, BWV 895, 944, 952), the same.
    "bwv924": "harpsichordSampled",
    "bwv926": "harpsichordSampled",
    "bwv928": "harpsichordSampled",
    "bwv933": "harpsichordSampled",
    "bwv934": "harpsichordSampled",
    "bwv935": "harpsichordSampled",
    "bwv936": "harpsichordSampled",
    "bwv937": "harpsichordSampled",
    "bwv938": "harpsichordSampled",
    "bwv939": "harpsichordSampled",
    "bwv940": "harpsichordSampled",
    "bwv941": "harpsichordSampled",
    "bwv942": "harpsichordSampled",
    "bwv943": "harpsichordSampled",
    "bwv952": "harpsichordSampled",
    "bwv953": "harpsichordSampled",
    "bwv914": "harpsichordSampled", "bwv917": "harpsichordSampled",
    "bwv927": "harpsichordSampled",
    "bwv929": "harpsichordSampled",
    "bwv931": "harpsichordSampled",
    "bwv961": "harpsichordSampled",
    "bwv904": "harpsichordSampled", "bwv904-2": "harpsichordSampled", "bwv902-1": "harpsichordSampled", "bwv902-2": "harpsichordSampled", "bwv925": "harpsichordSampled",
    "bwv895-1": "harpsichordSampled",
    "bwv895-2": "harpsichordSampled",
    "bwv944-1": "harpsichordSampled",
    "bwv944-2": "harpsichordSampled",
    // D1101: the Prelude in G minor, BWV 930, on the harpsichord (the keyboard's own sound, the existing default: no new voicing, nothing for the owner to hear first).
    "bwv930": "harpsichordSampled",
    // D1118: the Orgelbüchlein's Christmas preludes on PIPE ORGAN, its default registration (as the chorales: no new voicing). The line-by-line colours (one a line, Bach's marks) wait for the owner's listening page.
    ...Object.fromEntries(["599", "600", "601", "602", "603", "604", "605", "606", "607", "608", "609", "610", "611", "612", "613", "614", "615", "616", "617"].map((n) => [`bwv${n}`, "chamberOrgan"])), // D1154: and Advent, New Year, Candlemas
    // D1845: the Orgelbüchlein's remaining preludes, BWV 618-644 (631 is id bwv631a), on the same organ.
    ...Object.fromEntries(["618", "619", "620", "621", "622", "623", "624", "625", "626", "627", "628", "629", "630", "631a", "632", "633", "634", "635", "636", "637", "638", "639", "640", "641", "642", "643", "644"].map((n) => [`bwv${n}`, "chamberOrgan"])),
    // D1847: the Leipzig Chorales, BWV 651-668, on the same organ.
    ...Object.fromEntries(Array.from({ length: 18 }, (_, i) => [`bwv${651 + i}`, "chamberOrgan"])),
    // D1117, D1118, D1139: the Passacaglia and Fugue on PIPE ORGAN, the full organ throughout (its line-up in sound/presets.ts).
    "bwv582": "chamberOrgan",
    // D1129, D1130: the St Anne fugue on PIPE ORGAN, on the full organ (D1138: its line-up in presets.ts `pieces`).
    "bwv552-2": "chamberOrgan",
    // D1144: and its prelude, on the same full organ.
    "bwv552-1": "chamberOrgan",
    // D1155: the organ fugues on PIPE ORGAN, its default registration, until the owner has heard the listening page (the plenum at Chorton; BACH BRASS).
    ...Object.fromEntries(["bwv537", "bwv542", "bwv543-2", "bwv544", "bwv578", "bwv533-1", "bwv533-2", "bwv536-1", "bwv536-2", "bwv565", "bwv568", "bwv693", "bwv720", "bwv721", "bwv723", "bwv724", "bwv734", "bwv735", "bwv751", "bwv727", "bwv531-1", "bwv531-2", "bwv540-1", "bwv540-2", "bwv549-1", "bwv549-2", "bwv569", "bwv572"].map((id) => [id, "chamberOrgan"])),
    // D1700: the organ trio sonatas on PIPE ORGAN, the default organ until the owner has heard them.
    ...Object.fromEntries([1, 2, 3].flatMap((n) => [`bwv525-${n}`, `bwv526-${n}`, `bwv527-${n}`, `bwv528-${n}`, `bwv529-${n}`, `bwv530-${n}`]).map((id) => [id, "chamberOrgan"])),
    // D1702: the flute trio sonata (1039), two flutes and continuo, on SUPER 16-BIT (its flute and cello, as the concertos) until the owner has heard it.
    ...Object.fromEntries([1, 2, 3, 4].map((n) => [`bwv1039-${n}`, "super16"])),
    // D1865: the solo violin partita BWV 1002 on SUPER 16-BIT (its violin, as the concertos) until the owner has heard it.
    ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((n) => [`bwv1002-${n}`, "super16"])),
    ...Object.fromEntries([1, 2, 3, 4].map((n) => [`bwv1001-${n}`, "super16"])),
    ...Object.fromEntries([1, 2, 3, 4].map((n) => [`bwv1003-${n}`, "super16"])),
    ...Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`bwv1004-${n}`, "super16"])),
    ...Object.fromEntries([1, 2, 3, 4].map((n) => [`bwv1005-${n}`, "super16"])),
    ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [`bwv1006-${n}`, "super16"])),
    ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [`bwv1006a-${n}`, "harpsichordSampled"])), // D2049: the keyboard suite 1006a, as the other new Mutopia keyboard pieces
    ...Object.fromEntries([1, 2, 3, 4].map((n) => [`bwv1027-${n}`, "harpsichordSampled"])), "bwv1000-1": "harpsichordSampled", // D2050: the gamba sonata 1027 and the lute fugue 1000 (PDMX), the default keyboard sound, no sound change
    ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [`bwv1007-${n}`, "super16"])),
    ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [`bwv1008-${n}`, "super16"])),
    ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`bwv1009-${n}`, "super16"])),
    ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [`bwv1010-${n}`, "super16"])),
    ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [`bwv1011-${n}`, "super16"])),
    ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [`bwv1012-${n}`, "super16"])),
    // D1877: the Flute Sonata BWV 1030.
    ...Object.fromEntries([1, 2, 3].map((n) => [`bwv1030-${n}`, "super16"])),
    // D1878: the Violin Sonata BWV 1017.
    ...Object.fromEntries([1, 2, 3, 4].map((n) => [`bwv1017-${n}`, "super16"])),
    ...Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`bwv997-${n}`, "super16"])), // D1944: the Lute Suite 997
    bwv994: "super16", // D1943: Applicatio, as the other new Mutopia keyboard pieces
    // D2043..6: BWV 999, 1042, 1047, 1014, 1015 on the default (no sound change).
    bwv999: "super16",
    ...Object.fromEntries([1, 2, 3].map((n) => [`bwv1042-${n}`, "super16"])),
    ...Object.fromEntries([1, 2, 3].map((n) => [`bwv1047-${n}`, "super16"])),
    ...Object.fromEntries([1, 2, 3, 4].map((n) => [`bwv1014-${n}`, "super16"])),
    ...Object.fromEntries([1, 2, 3, 4].map((n) => [`bwv1015-${n}`, "super16"])),
    // D1143: Clavier-Übung III's "Allein Gott" trio (676) and fughetta (677) on PIPE ORGAN (their line-ups, chosen D1149, in presets.ts `pieces`, for the owner's ear).
    "bwv676": "chamberOrgan",
    "bwv677": "chamberOrgan",
    // D1160: and the ten manualiter settings of Clavier-Übung III, on the same organ (registration B, presets.ts `pieces`).
    ...Object.fromEntries(["672", "673", "674", "675", "679", "681", "683", "685", "687", "689"].map((n) => [`bwv${n}`, "chamberOrgan"])),
    // D1202: and its six large settings with the hymn as a cantus (669-671, 678, 680, 682; their line-ups in presets.ts `pieces`).
    ...Object.fromEntries(["669", "670", "671", "678", "680", "682", "684", "686", "688"].map((n) => [`bwv${n}`, "chamberOrgan"])),
    // D1120: the Schübler Chorales on the PIPE ORGAN (organ works; the registration, one colour per manual, D1110, chosen by the owner by ear on the listening page).
    "bwv645": "chamberOrgan",
    // D1122: and 649, 650.
    "bwv649": "chamberOrgan",
    "bwv650": "chamberOrgan",
    // D1123: and 646, 647, 648.
    "bwv646": "chamberOrgan",
    "bwv647": "chamberOrgan",
    "bwv648": "chamberOrgan",
    "bwv1043-2": "super16",
    "bwv228-2": "soloVoices",
    // D1088: Kyrie II on SOLO VOICES with the doubling instruments (BAROQUE BAND, 6 dB under the voices) on their own seats (sound.ts, 13 seats).
    "bwv232-03": "soloVoices",
    // D1092: Gratias and Dona nobis pacem: provisional, ORCHESTRA & ORGAN (the owner dislikes SOLO VOICES; the owner is choosing; no line-up for the doublings: silent).
    "bwv232-07": "orchestraOrgan",
    "bwv232-27": "orchestraOrgan",
    // D1094: the arias and smaller choruses: the same provisional sound (the owner choosing the Mass's); no line-up for the doublings (silent).
    ...Object.fromEntries(["02", "06", "08", "10", "11", "13", "15", "16", "19", "20", "24", "26"].map((n) => [`bwv232-${n}`, "orchestraOrgan"])),
    // D1096: Kyrie I, the first big chorus (13 lines, seated by family on every sound: seats/more-bach.ts): the same provisional sound (D1092); the one doubling (flute I) silent.
    // (D1192: now SWITCHED-ON, below.)
    // D1100: the remaining choruses (the Mass complete): the same provisional sound (D1092), the doublings silent; seated by family on every sound (seats/more-bach.ts).
    // (D1192: all but the Crucifixus now on the synthesized sounds, below.)
    "bwv232-17": "orchestraOrgan",
    "bwv54-3": "super16",
    // D1192: the Mass's big choruses (10+ lines, seated by family) on the three synthesized sounds the owner liked on D1125's page (the
    // owner, 1 Dec 2026: "O1 sounds super cool for kyrie. O2 and O3 sound nice too and deserve being used. the orchestra sound … may be
    // used"; "we can choose different sounds for different pieces and fit them well"). My fit: SWITCHED-ON (its family timbres) for the
    // pillars and the slow choruses, CLASSIC CHIP for the bright festive ones, SID 64 for the driving fugal ones; a pair that runs on
    // (Gloria and Et in terra, Sanctus and Pleni) keeps one sound; the Crucifixus keeps ORCHESTRA & ORGAN (the lament's weight); the
    // smaller movements (under 10 lines) stay as they were (the synthesized sounds' family seating is for 10+ lines).
    "bwv232-01": "analog",
    "bwv232-04": "chip",
    "bwv232-05": "chip",
    "bwv232-09": "analog",
    "bwv232-12": "sid64",
    "bwv232-14": "sid64",
    "bwv232-18": "chip",
    "bwv232-21": "sid64",
    "bwv232-22": "analog",
    "bwv232-22b": "analog",
    "bwv232-23": "chip",
  });
  // D355 END
  return out;
}

/** D1373: a piece's own sound as a player has it: SID 64 (developer view only) becomes CLASSIC CHIP, the console family's default (D288). */
export const ownSoundFor = (id: string): string | undefined => {
  const s = PIECE_SOUND[id];
  return s !== undefined && DEVELOPER_ONLY_SOUNDS.has(s) && !unlocked() ? "chip" : s;
};
/** The sound a piece opens with: the player's choice for it, else its own, else the game's default. */
export function soundFor(id: string, chosen: Readonly<Record<string, string>>, fallback: string): string {
  // D86x: a piece trial (sound.ts PIECE_TRIALS, `?trial=`) plays the piece on its own sound.
  // D890: a choice of a withdrawn sound (PET SOUNDS, TRACKER, MEGA FM) falls back to the piece's own.
  const c = chosen[id];
  // D1373: a stored choice of a developer-view sound (SID 64, DDSP STRINGS, DDSP STRINGS + YOU) on a locked device opens on the piece's own.
  const gone = c !== undefined && DEVELOPER_ONLY_SOUNDS.has(c) && !unlocked();
  const s = trialSoundFor(id) ?? (c !== undefined && !gone && !WITHDRAWN_D890.has(c) ? c : undefined) ?? ownSoundFor(id) ?? fallback;
  // D249: a choice of a withdrawn preset (the organ, kept from before) opens on its stand-in;
  // D292: anything else not among the five (TRAVERSO, an unknown id) on CLASSIC CHIP.
  return playerSound(s);
}
