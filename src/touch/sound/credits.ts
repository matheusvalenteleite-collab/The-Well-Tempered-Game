/** Retired and withdrawn sounds and the recordings' credits. Moved from sound.ts (code audit, Phase 2, D1119); move only. */
import type { Preset } from "./presets.ts";

/**
 * D249: the sampled organ, out of the players' choices (PRESETS) until the new organs come
 * (ROADMAP Batch 2); set only as a preset object (setPreset(ORGAN_SAMPLED)), by the tests.
 */
export const ORGAN_SAMPLED: Preset = { id: "organSampled", name: "ORGAN (SAMPLED)", slots: ["organSampled", "organSampled", "organSampled", "organSampled", "organSampled"], room: 0.24 };

/** D249: presets withdrawn, and what a stored choice of one opens as instead. */
/** D288: the sampled ensembles withdrawn (muddled on a phone speaker): a choice of one plays classic chip. */
/** D292: every sound but the five withdrawn: the harpsichord-like to the recorded harpsichord, the rest to classic chip. */
export const RETIRED: Readonly<Record<string, string>> = {
  // D1265: VAUDEVILLE retired (the owner: "ought to be retired immediately"; the xylophone, clarinet, bassoon and tuba of a pit band): a stored choice opens on ZELENKA TRIO, the woodwind trio (oboes and bassoon). ACCORDION was never offered to players: a stored choice (a developer's) opens on the pipe organ, the nearest keyboard of held reeds.
  vaudeville: "oboeTrio",
  accordion: "chamberOrgan",
  organSampled: "harpsichordSampled",
  harpsichord: "harpsichordSampled",
  stringsReal: "chip",
  reedTrio: "chip",
  windTrio: "chip",
  clarinetTrio: "chip",
  windsReal: "chip",
  galantTrio: "chip",
  strings: "chip",
  baroque: "chip",
  winds: "chip",
  consort: "chip",
  bossa: "chip",
  // D294: the two sounds replaced, and the withdrawn ones they grew from, open on their successors.
  chipRound: "gameboy",
  pianoFm: "analog",
  carlos: "analog",
  chipPocket: "gameboy",
  chipGold: "gameboy",
  chipPlumber: "chip",
  chipHyrule: "chip",
  chipBomber: "chip",
  chipVampire: "chip",
  chipDino: "chip",
  chipLight: "chip",
  chipBlur: "chip",
  // D302: the N64 presets remade; D304: withdrawn (the owner gave FOREST 64 and PARTY 64 a 0): a stored
  // choice opened on NOCTURNE 32-BIT (sampled instruments of the next console generation, the nearest kin); D510: on
  // SUPER 16-BIT now, NOCTURNE 32-BIT's own stand-in.
  temple64: "super16",
  agent64: "super16",
  forest64: "super16",
  party64: "super16",
  // D433: BLEEPS AND BLOOPS retired (the owner: "bleeps and bloops is bad, retire"): a stored choice opens on CLASSIC CHIP.
  modular: "chip",
  // D430: the trial BAROQUE BAND, offered under its own id; D437: the trial ORGAN TRIO dropped ("organ trio sounds horrible"): the organ.
  trialBaroque: "baroqueBand",
  trialOrganTrio: "chamberOrgan",
  // D501: the trial CLAVICHORD, offered under its own id; D510: withdrawn with it (below).
  trialClavichord: "pianoSampled",
  // D502: the trial BACH BRASS remade and offered.
  trialBrass: "bachBrass",
  // D503: the trial MODERN JAZZ QUARTET remade and offered as JAZZ QUARTET.
  trialJazz: "jazzQuartet",
  // D510, three sounds withdrawn (the owner: LUTE "sucks balls"; CLAVICHORD "an uninteresting synth with no distinctive
  // features"; NOCTURNE 32-BIT "the mix doesn't work"): a stored choice opens on the nearest kept sound: the lute on the
  // recorded harpsichord (a plucked keyboard of the same music), the clavichord on the recorded piano (the touch-sensitive
  // keyboard: its dynamics, the three zones), NOCTURNE 32-BIT on SUPER 16-BIT (the console sound of the same palette:
  // violin, harpsichord, strings, the echo; its patches and recordings gone with it).
  lute: "harpsichordSampled",
  clavichord: "pianoSampled",
  nocturne32: "super16",
  // D560, the bands' v2s approved (the owner, on the before/after page: "All good") and promoted: each replaced its original
  // under the original's id and name (a stored choice of the band opens on the new one); the Sound Lab's "<BAND> v2" ids,
  // stored by its A/B, open on the band.
  krautrockV2: "krautrock",
  abbeyRoadV2: "abbeyRoad",
  beatlesV2: "beatles", // D1262 (the band chains test: every band has a retired v2 id)
  salsaV2: "salsa",
  bossaNovaV2: "bossaNova",
  chorinhoV2: "chorinho",
  jazzQuartetV2: "jazzQuartet",
  baroqueBandV2: "baroqueBand",
  bachBrassV2: "bachBrass",
  oboeTrioV2: "oboeTrio",
};
/**
 * D890, THREE SOUNDS WITHDRAWN (the owner's decision): PET SOUNDS, TRACKER and MEGA FM (and the Sound Lab's "PET SOUNDS v2"
 * id). No stand-in: a stored choice of one opens the piece on its own sound (piece-sound.ts soundFor), anywhere else
 * CLASSIC CHIP (playerSound). MEGA FM's lead (PATCHES.fmLead) is kept as a donor, seated by no offered sound.
 */
export const WITHDRAWN_D890: ReadonlySet<string> = new Set(["petSounds", "petSoundsV2", "tracker", "megaFm"]);
/** D292: the recorded piano's credit (CC BY 3.0 asks for it), shown wherever the sound is chosen. */
export const PIANO_CREDIT = "PIANO: SALAMANDER GRAND PIANO V3 · ALEXANDER HOLM · CC BY 3.0";
/** The credit a sound owes, if any. */
/** D302: SOLO VOICES' singers (VocalSet, CC BY 4.0). (D890: FluidR3's choir "aah" went with TRACKER, and its credit.) */
export const VOICES_CREDIT = "VOICES: VOCALSET · J. WILKINS, P. SEETHARAMAN, A. WAHL, B. PARDO · CC BY 4.0";
// D358: SOLO VOICES sings without FluidR3's choir now (its second soprano a soprano): VocalSet's credit alone.
/** D358, D365: STRING CONSORT's recordings (CC BY asks for credit). (D510: LUTE's credit gone with it.) */
/** D1011: STRING CONSORT's strings all TinySOL's (violinSolo/, violaSolo/, celloSolo/). */
export const CONSORT_CREDIT = "STRINGS: VIOLIN, VIOLA, CELLO TINYSOL, IRCAM · CC BY 4.0";
/** The strings BAROQUE BAND and ORCHESTRA & ORGAN keep (D358's: the VSO2 violin, the Freesound cello, TinySOL's viola). */
export const BAND_STRINGS_CREDIT = "STRINGS: VIOLIN VERSILIAN STUDIOS VSO2 CE · CELLO FREESOUND 12408, FLCELLOGRL · CC BY 3.0 · VIOLA TINYSOL, IRCAM · CC BY 4.0";
/** TRIALS' recordings (VSCO 2 CE is CC0, credit encouraged; VSO2 CE, the cello and TinySOL ask for it). */
export const VSCO_CREDIT = "VS CHAMBER ORCHESTRA 2 CE · VERSILIAN STUDIOS · CC0";
/** D430: BAROQUE BAND's (the consort's strings, VSCO's oboe, VCSL's harpsichord). */
// D1031: BAROQUE BAND's oboe TinySOL's (oboeSolo/); its strings D358's.
export const BAROQUE_CREDIT = `${BAND_STRINGS_CREDIT} · OBOE TINYSOL, IRCAM · CC BY 4.0 · HARPSICHORD VCSL · VERSILIAN STUDIOS · CC0`;
export const WINDS_CREDIT = `WINDS: FLUTE, HORN, BASSOON VERSILIAN STUDIOS VSO2 CE · CC BY 3.0 · OBOE, CLARINET ${VSCO_CREDIT}`;
export const JAZZ_QUARTET_CREDIT = `VIBRAPHONE, BASS: UNIVERSITY OF IOWA ELECTRONIC MUSIC STUDIOS · ${PIANO_CREDIT} · TENOR SAX (I/6): KARORYFER SAMPLES VIA TONEJS-INSTRUMENTS · CC BY 3.0 · BRUSHES: SWIRLY DRUMS · KARORYFER SAMPLES · CC0`;
/** D547 (D521's before it): BOSSA NOVA's (Iowa's alto flute, guitar and bass: free for any use; the tenor sax via tonejs-instruments: CC BY 3.0; the brushes and Big Rusty's kit: CC0). */
export const BOSSA_CREDIT = "ALTO FLUTE, GUITAR, BASS: UNIVERSITY OF IOWA ELECTRONIC MUSIC STUDIOS · TENOR SAX: KARORYFER SAMPLES VIA TONEJS-INSTRUMENTS · CC BY 3.0 · DRUMS: SWIRLY DRUMS, BIG RUSTY DRUMS · KARORYFER SAMPLES · CC0";
/** D502: BACH BRASS's (University of Iowa MIS: free for any use, credit given as asked of good practice). */
export const BRASS_CREDIT = "BRASS: TRUMPET, HORN, TENOR AND BASS TROMBONE · UNIVERSITY OF IOWA ELECTRONIC MUSIC STUDIOS, MUSICAL INSTRUMENT SAMPLES · MUTED TRUMPET: VSCO 2 COMMUNITY EDITION, VERSILIAN STUDIOS / SAM GOSSNER (CC0)";
/** D504: ZELENKA TRIO's (Iowa's oboe and bassoon: no licence terms beyond "used for any projects, without restrictions"; credited all the same). */
export const TRIO_CREDIT = `OBOE I, BASSOON: UNIVERSITY OF IOWA ELECTRONIC MUSIC STUDIOS · OBOE II ${VSCO_CREDIT} · CELLO FREESOUND 12408, FLCELLOGRL · CC BY 3.0 · HARPSICHORD VCSL · VERSILIAN STUDIOS · CC0`;
/** D546 (D520's before it): SALSA's recordings (no piano: the tres the classical guitar's). */
export const SALSA_CREDIT = "TRUMPET, TROMBONE, BASS: UNIVERSITY OF IOWA ELECTRONIC MUSIC STUDIOS · TRES: GUITAR FREESOUND 11573, QUARTERTONE · CC BY 3.0 · PERCUSSION: VCSL · VERSILIAN STUDIOS · CC0";
/** D548 (D522's before it): CHORINHO's recordings (the bandolim Karoryfer's steel-strung guitar; no piano). D1183: the pandeiro
 * MeanRaccoon's (Freesound 844751, CC0: no credit owed, given all the same). */
export const CHORINHO_CREDIT = `BANDOLIM: BLACK AND GREEN GUITARS · KARORYFER SAMPLES · CC0 · FLUTE VERSILIAN STUDIOS VSO2 CE · GUITARS FREESOUND 11573, QUARTERTONE · CC BY 3.0 · CLARINET ${VSCO_CREDIT} · PERCUSSION: VCSL · VERSILIAN STUDIOS · CC0 · PANDEIRO: FREESOUND 844751, MEANRACCOON · CC0 · TAMBORIM: FREESOUND 844752, MEANRACCOON · CC0`;
/** D1184: the real tamborim's (MECH.choroTamborim "new", off for players): to join CHORINHO_CREDIT when it becomes the game's. */
export const CHORINHO_TAMBORIM_CREDIT = "TAMBORIM: FREESOUND 844752, MEANRACCOON · CC0";
/** D523, D543-D544: the rock bands' recordings (Karoryfer's CC0 guitar, bass and kit; the electric guitar via tonejs-instruments, CC BY 3.0); their organs, Moogs and the Mellotron's motor synthesized. */
const ROCK_DRUMS_CREDIT = "DRUMS: BIG RUSTY DRUMS · KARORYFER SAMPLES · CC0";
const EGUITAR_CREDIT = "ELECTRIC GUITAR: KARORYFER SAMPLES VIA TONEJS-INSTRUMENTS · CC BY 3.0";
/** D544: the Leslie guitar (Black And Green Guitars), the trumpet (Iowa), the flatwound bass (Black And Blue Basses), the kit. */
export const ABBEY_ROAD_CREDIT = `GUITAR: BLACK AND GREEN GUITARS · BASS: BLACK AND BLUE BASSES · ${ROCK_DRUMS_CREDIT} · TRUMPET: UNIVERSITY OF IOWA ELECTRONIC MUSIC STUDIOS`;
/** D543: the Mellotron's flute (VSO2's), the clean guitar (Black And Green Guitars), the fuzz guitar (tonejs-instruments'), the kit. */
export const KRAUTROCK_CREDIT = `MELLOTRON FLUTE: VERSILIAN STUDIOS VSO2 CE · CC BY 3.0 · ${EGUITAR_CREDIT} · CLEAN GUITAR: BLACK AND GREEN GUITARS · ${ROCK_DRUMS_CREDIT}`;
/** D588: VAUDEVILLE's xylophone (VSO2's), clarinet (VSCO's), bassoon and bass trombone (Iowa's). */
export const VAUDEVILLE_CREDIT = `XYLOPHONE: VERSILIAN STUDIOS VSO2 CE · CC BY 3.0 · CLARINET ${VSCO_CREDIT} · BASSOON, BASS TROMBONE: UNIVERSITY OF IOWA ELECTRONIC MUSIC STUDIOS`;
/** D589: FLUTE & HARP's alto flute (Iowa's), harp (VSO2's), the consort's viola and cello. */
export const FLUTE_HARP_CREDIT = "ALTO FLUTE: UNIVERSITY OF IOWA ELECTRONIC MUSIC STUDIOS · HARP: VERSILIAN STUDIOS VSO2 CE · CC BY 3.0 · VIOLA TINYSOL, IRCAM · CC BY 4.0 · CELLO FREESOUND 12408, FLCELLOGRL · CC BY 3.0";
/** D590: ORCHESTRA & ORGAN's strings (the consort's), woodwinds and horn (VSO2's and VSCO's); its organ synthesized. */
export const ORCHESTRA_CREDIT = `${BAND_STRINGS_CREDIT} · OBOE ${VSCO_CREDIT} · HORN, BASSOON VERSILIAN STUDIOS VSO2 CE · CC BY 3.0`;
/** D1262: BEATLES: ABBEY ROAD's recordings and the piano (the Salamander grand). */
export const BEATLES_CREDIT = `GUITARS: BLACK AND GREEN GUITARS (GRETSCH, HOFNER CLUB) · BASS: BLACK AND BLUE BASSES · ${ROCK_DRUMS_CREDIT} · ${VOICES_CREDIT}`;
export const CREDITS: Record<string, string> = { beatles: BEATLES_CREDIT, vaudeville: VAUDEVILLE_CREDIT, fluteHarp: FLUTE_HARP_CREDIT, orchestraOrgan: ORCHESTRA_CREDIT, abbeyRoad: ABBEY_ROAD_CREDIT, krautrock: KRAUTROCK_CREDIT, pianoSampled: PIANO_CREDIT, pianoB1: PIANO_CREDIT, pianoB2: PIANO_CREDIT, soloVoices: VOICES_CREDIT, stringConsort: CONSORT_CREDIT, baroqueBand: BAROQUE_CREDIT, bachBrass: BRASS_CREDIT, oboeTrio: TRIO_CREDIT, trialWinds: WINDS_CREDIT, jazzQuartet: JAZZ_QUARTET_CREDIT, salsa: SALSA_CREDIT, chorinho: CHORINHO_CREDIT, bossaNova: BOSSA_CREDIT };
