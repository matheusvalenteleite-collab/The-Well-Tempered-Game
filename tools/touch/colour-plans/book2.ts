/**
 * D355: the Well-Tempered Clavier, Book II's fugues: each one's own sound and its colour plans, read as
 * Book I's (book1.ts): the repository's analysis and Ledbetter's sections, Keller's and Bodky's readings
 * (docs/wtc/readings, D275). Bodky gives a hand's registration where the hands differ; the plans follow his
 * right hand where his two hands agree in the bar, and a moment for the right hand alone only to soften it.
 */
import { at, beat, entry, H8, H84, H88, HFULL, HLUTE, OFLUTE, OFONDS, OPLENO, OPRIN, OWN, widths, type PieceColours } from "./kit.ts";

const E = entry;
const B = beat;

export const BOOK2: Record<string, PieceColours> = {
  wtc2f01: {
    // D522: CHORINHO (was MEGA FM).
    sound: "chorinho",
    soundWhy: "'Masculine humour, not too light; high spirits intensifying toward the close' (Keller), in 2/4, choro's and samba's own metre, its running semiquavers the pandeiro's: the flute on top, the bandolim in the middle, the seven-string guitar on Bach's bass (one to a voice), the regional's fills into the entries after its episodes and a break before the last.",
    character: "Long episodes (29-39, 61-68, 74-83), the cadence on G (21-22), a dominant pedal (50-52), an intensifying close.",
    plans: {
      harpsichordSampled: [at(B("wtc2f01", 22), H84, "After the cadence on G (22): 8′+4′."), at(29, H8, "The episode 29-39 on the 8′."), at(E("wtc2f01", 39), H84, "The entry."), at(74, HFULL, "The close: the manuals coupled.")],
      chamberOrgan: [at(1, OPRIN, "The organ-fugue figures (Bodky) on the principals."), at(29, OFLUTE, "The episode on the flutes."), at(E("wtc2f01", 39), OPRIN, "The entry."), at(74, OPLENO, "The close on the plenum.")],
    },
  },
  wtc2f02: {
    sound: "harpsichordSampled",
    soundWhy: "D524 (the owner: the harpsichord, an honoured core sound, given its fugues back): severe and reflective (Keller), a short subject in clear stretti and augmentation, a keyboard fugue Bodky plans for the pedal clavichord: the two manuals' terraces carry its four voices apart. PIPE ORGAN, its earlier sound, a choice away.",
    character: "Entries to 14, then stretti and the augmentations (from 14); Bodky's terraces f, p (14½), f (21¼), coupled (23⅝).",
    plans: {
      chamberOrgan: [at(1, OPRIN, "The principals."), at(14.5, OFLUTE, "Bodky's piano from 14½: the flutes."), at(21.25, OPRIN, "Bodky's forte from 21¼."), at(23.625, OPLENO, "Bodky couples the manuals at 23⅝: the plenum for the stretti in augmentation.")],
      harpsichordSampled: [at(1, H84, "Bodky: 8″+4″."), at(14.5, H8, "Bodky: 8′ from 14½."), at(21.25, H84, "Bodky: 8″+4″ from 21¼."), at(23.625, HFULL, "Bodky: coupled from 23⅝.")],
      stringConsort: [at(14.5, { tone: -2 }, "Mozart arranged it for strings (K.405, 1782): the strings' quieter span (Bodky 14½-21¼) darker."), at(21.25, OWN, "The full tone for the stretti.")],
    },
  },
  wtc2f03: {
    sound: "sid64",
    soundWhy: "D510 (SID 64 given more): short, bright, a wealth of stretti in three voices: SID 64's moving pulse lead, saw and filtered bass keep the close entries apart, crisp on a phone.",
    character: "Stretti and inversions; Bodky's terraces f, p (7⅝), f (11⅝), p (14⅝), f (25⅝); a dominant pedal (25-29) and the tonic pedal (33-35).",
    plans: {
      harpsichordSampled: [at(1, H84, "Bodky: 8″+4″."), at(7.625, H8, "Bodky: 8′ from 7⅝."), at(11.625, H84, "Bodky: 8″+4″ from 11⅝."), at(14.625, H8, "Bodky: 8′ from 14⅝."), at(25.625, H84, "Bodky: 8″+4″ from 25⅝, over the dominant pedal."), at(33, HFULL, "The tonic pedal: the manuals coupled.")],
      chamberOrgan: [at(1, OFLUTE, "Euphonious: the flutes."), at(11.625, OPRIN, "Bodky's forte from 11⅝."), at(14.625, OFLUTE, "Bodky's piano from 14⅝."), at(25.625, OPRIN, "The dominant pedal."), at(33, OPLENO, "The tonic pedal on the plenum.")],
      gameboy: [...widths(14.625, [0.125, 0.125], "Bodky's piano span on thinner pulses."), at(25.625, OWN, "The own widths over the pedal.")],
    },
  },
  wtc2f04: {
    // D585: GAME BOY (was JAZZ QUARTET, D510), the Sound Lab's "machine-idm" adopted.
    sound: "gameboy",
    soundWhy: "D585 (the owner, of the Sound Lab's glitch idea on the handheld: it worked out): a 12/16 perpetual motion in three voices, a double fugue: the Game Boy's two pulses and its wave channel keep the three lines apart on a phone; with DRUMS on, the IDM glitch's displaced kicks find the compound beat.",
    character: "A second exposition 16-24 and an inversion 24-35 (Ledbetter), the second subject from 35, both together from 48.",
    plans: {
      pianoSampled: [at(24, { layer: "soft" }, "The inversion (Ledbetter 24-35) in the soft layer."), at(E("wtc2f04", 35), OWN, "The second subject (35).")],
      harpsichordSampled: [at(B("wtc2f04", 16), H84, "After the cadence in C♯ minor (16): the second exposition on 8′+4′."), at(24, H8, "The inversion on the 8′."), at(E("wtc2f04", 35), H84, "The second subject."), at(48, H88, "Both subjects together (Ledbetter 48-71): the coupled unison.")],
      chamberOrgan: [at(1, OFLUTE, "The flutes."), at(E("wtc2f04", 35), OPRIN, "The second subject on the principals."), at(B("wtc2f04", 57), OFONDS, "After the cadence of 57: the foundations.")],
      tomita: [at(24, { room: 0.15 }, "The inversion in the space echo."), at(E("wtc2f04", 35), OWN, "Closer for the second subject.")],
      gameboy: [...widths(24, [0.125, 0.25], "D585: the inversion (Ledbetter 24-35) on thinner pulses."), at(E("wtc2f04", 35), OWN, "The second subject (35) on the own widths.")],
    },
  },
  wtc2f05: {
    // D502: BACH BRASS (was VOCAL SYNTH, D355).
    sound: "bachBrass",
    soundWhy: "The Bell Tower: a maestoso alla breve in D, a serious choral fugue (Keller) that is a brass chorale from a tower (the Stadtpfeifer's Abblasen): BACH BRASS's four players, each entry doubled, the stretti ringing in a church that grows toward the climax, the bass clean on a phone.",
    character: "Sections 1-10, 10-16, 20-27 (Ledbetter); Bodky's terraces (8′, 8″+4″, coupled, full) by his right hand.",
    plans: {
      vocalSynth: [at(16, { open: 0.35 }, "Bodky's quieter 16-22 on a closed vowel."), at(22, OWN, "Open again (22).")],
      // D502: Bodky's terraces as the brass's colour (the band only): mellower 16-22, the coupled spans brighter, the stretti in more of the church.
      bachBrass: [at(16, { tone: -2 }, "Bodky's quieter 16-22: the choir mellower."), at(22, OWN, "As written again (22)."), at(27, { tone: 1.5, room: 0.16 }, "Bodky's coupled span after the cadence (27-33): brighter, ringing."), at(33, OWN, "8″+4″ again (33-44)."), at(44, { tone: 2, room: 0.18 }, "The last stretti (44-45) blazing from the tower.")],
      harpsichordSampled: [at(1, H8, "Bodky: 8′."), at(10, H84, "Bodky: 8″+4″ (10-16)."), at(16, H8, "8′ (16-22)."), at(22, H84, "8″+4″ (22-27)."), at(27, HFULL, "Coupled after the cadence in F♯ minor (27-33)."), at(33, H84, "8″+4″ (33-44)."), at(44, HFULL, "The full work to the end (44).")],
      chamberOrgan: [at(1, OFLUTE, "Bodky's 8′: the flutes."), at(10, OPRIN, "The principals."), at(16, OFLUTE, "The flutes."), at(22, OPRIN, "The principals."), at(27, OPLENO, "Bodky's coupled span: the plenum."), at(33, OPRIN, "The principals."), at(44, OPLENO, "The full work to the end.")],
      soloVoices: [at(27, { room: 0.12 }, "The stretti after 27 in more of the hall."), at(33, OWN, "Closer."), at(44, { room: 0.12 }, "The last stretti (44-45).")],
    },
  },
  wtc2f06: {
    sound: "sid64",
    soundWhy: "D510 (SID 64 given more): a short work of great forcefulness and terseness (Keller), triplet runs and stretti: SID 64's pulses, crisp and driving, its bass a filtered pulse heard on a phone.",
    character: "Triplet runs, stretti throughout; Bodky's one exception, bar 20, beats 2-3, on 8″+4″.",
    plans: {
      harpsichordSampled: [at(1, HFULL, "Bodky: the full work throughout."), at(20.25, H84, "Bodky's option: bar 20, beats 2-3, on the upper manual."), at(20.75, HFULL, "The full work again.")],
      chamberOrgan: [at(1, OPLENO, "Bodky's full work: the plenum.")],
      chip: [...widths(21, [0.25, 0.5], "The last stretti (21-25): the pulses fuller.")],
    },
  },
  wtc2f07: {
    sound: "bossaNova",
    soundWhy: "Alla breve at a half of 62, the bossa nova's own cut time and tempo, and 'saturated with euphony' (Keller): four voices in long, serene notes over a soft bossa (alto flute, Rhodes, nylon guitar, upright bass), the calm of a slow Jobim song; the stretti at the close (59-60) out of a bar's break.",
    character: "Bodky's spans: full to 30¾, 8″+4″ to 55¼, full from 55¾ (his milder option one degree down); the last entries in stretto (59-60).",
    plans: {
      chamberOrgan: [at(1, OPRIN, "Bodky's milder option: the principals for his full work."), at(30.75, OFLUTE, "His lighter middle (30¾-55¼): the flutes."), at(55.75, OPRIN, "The principals again (55¾)."), at(59, OPLENO, "The last stretto (59-60): the plenum, a player's choice beyond Bodky's.")],
      harpsichordSampled: [at(1, HFULL, "Bodky: the full work."), at(30.75, H84, "Bodky: 8″+4″ from 30¾."), at(55.75, HFULL, "Bodky: the full work from 55¾.")],
      soloVoices: [at(30.75, { room: 0.1 }, "Choral: the middle span further away."), at(55.75, OWN, "Closer for the close.")],
    },
  },
  wtc2f08: {
    sound: "stringConsort",
    soundWhy: "Heavy melancholy and great seriousness (Keller), one of the fugues Mozart arranged for string quartet (K. 405, 1782): STRING CONSORT, a quartet one to a part, as Mozart scored it.",
    character: "Cadences in F♯ (30), A♯ minor (35), D♯ minor (43); an episode 36-40; the inversion in stretto at 43.",
    plans: {
      stringConsort: [at(36, { tone: -2 }, "The episode 36-40 darker."), at(E("wtc2f08", 40), OWN, "The bass's entry."), at(43, { room: 0.1 }, "The last stretto (43) further into the hall.")],
      harpsichordSampled: [at(1, H8, "The 8′."), at(B("wtc2f08", 30), H84, "After the cadence in F♯ (30): 8′+4′."), at(36, H8, "The episode."), at(E("wtc2f08", 40), H84, "The entry."), at(43, H88, "The last stretto: the coupled unison.")],
      chamberOrgan: [at(1, OPRIN, "The principals."), at(36, OFLUTE, "The episode on the flutes."), at(E("wtc2f08", 40), OPRIN, "The entry."), at(43, OFONDS, "The last stretto: the foundations.")],
      pianoSampled: [at(36, { layer: "soft" }, "The episode in the soft layer."), at(E("wtc2f08", 40), OWN, "The entry.")],
    },
  },
  wtc2f09: {
    sound: "harpsichordSampled",
    soundWhy: "D524 (the owner: the harpsichord, an honoured core sound, given its fugues back): 'pure, transfigured vocal beauty in the style of Palestrina' (Keller), the classic ricercar in 4/2 whose four clear lines a plucked string sets out note by note, the low stretti on the coupled unison. SOLO VOICES, its earlier sound, a choice away.",
    character: "Stretti of subject and countersubject 9-15, two new subjects 16-22, low stretti and diminutions 23-34, a final section 35-43 (Ledbetter).",
    plans: {
      soloVoices: [at(16, { room: 0.1 }, "The two new subjects (16-22) a little further away."), at(23, OWN, "Closer for the low stretti."), at(35, { room: 0.15 }, "The final section (35-43) in more of the hall.")],
      chamberOrgan: [at(1, OFLUTE, "Bodky's home organ: the flutes."), at(9, OPRIN, "The stretti (9-15)."), at(16, OFLUTE, "The new subjects."), at(23, OPRIN, "The low stretti."), at(35, OFONDS, "The final section: the foundations.")],
      harpsichordSampled: [at(1, H8, "The 8′."), at(23, H88, "The low stretti: the coupled unison."), at(35, H84, "The final section: 8′+4′.")],
      vocalSynth: [at(16, { open: 0.35 }, "The new subjects on a closed vowel."), at(23, OWN, "Open again.")],
    },
  },
  wtc2f10: {
    // D520: SALSA (was SID 64, D510).
    sound: "salsa",
    soundWhy: "A powerfully controlled allegro, an impatient subject pressing forward (Keller), in 2/2 written in quaver triplets: salsa's cut time with the Afro-Cuban 6/8 bell over it, the clave a bar; the E minor subject's repeated notes and leaps, as written, on the trumpet, the trombone and the baby bass (one to a voice), the timbales' fills into the entries after its episodes and a break before the bass's last entry.",
    character: "A tonic exposition 1-18 (Ledbetter), Bodky's spans f (to 23 10/12), p (to 49 10/12), f, coupled (71⅜); a dominant pedal 68-70.",
    plans: {
      sid64: [at(23.833, { pw: 0.2 }, "Bodky's piano span (23-49) on narrower pulses."), at(49.833, OWN, "The own sweep (49)."), at(71.375, { pw: 0.5 }, "Bodky's coupled close: the pulses square.")],
      harpsichordSampled: [at(1, H84, "Bodky: 8″+4″."), at(23.833, H8, "Bodky: 8′ from 23 10/12."), at(49.833, H84, "Bodky: 8″+4″ from 49 10/12."), at(71.375, HFULL, "Bodky: coupled from 71⅜.")],
      chamberOrgan: [at(1, OPRIN, "The principals."), at(23.833, OFLUTE, "Bodky's piano: the flutes."), at(49.833, OPRIN, "The principals."), at(71.375, OPLENO, "Bodky's coupled close: the plenum.")],
      chip: [...widths(23.833, [0.25, 0.125], "Bodky's piano span: the pulses' duty changed."), at(49.833, OWN, "The own widths.")],
    },
  },
  wtc2f11: {
    sound: "chip",
    soundWhy: "'Delicate charm, fleeting and light' (Keller after Kirnberger) in 6/16: the chip's thin pulses over its triangle, quick and clear on a phone (its bass a pulse there).",
    character: "Long episodes (25-52, 70-89) over held basses (61-65 on F, 76-82 on C).",
    plans: {
      chip: [...widths(25, [0.25, 0.125], "The long episode 25-52: the duties traded."), at(E("wtc2f11", 52), OWN, "The alto's entry."), ...widths(70, [0.25, 0.125], "The episode 70-89."), at(E("wtc2f11", 89), OWN, "The last bass entries.")],
      harpsichordSampled: [at(25, HLUTE, "The long episode on the buff."), at(E("wtc2f11", 52), H8, "The entry on the 8′."), at(70, HLUTE, "The episode 70-89 on the buff."), at(E("wtc2f11", 89), H84, "The last bass entries (89, 91): 8′+4′.")],
      chamberOrgan: [at(1, OFLUTE, "Light: the flutes."), at(E("wtc2f11", 89), OPRIN, "The last entries.")],
      gameboy: [...widths(25, [0.125, 0.125], "The long episode on thin pulses."), at(E("wtc2f11", 52), OWN, "The entry.")],
    },
  },
  wtc2f12: {
    // D503: JAZZ QUARTET (was TRACKER, D435).
    sound: "jazzQuartet",
    soundWhy: "Caprice and humour, swung by the vibes. 'With caprice and a certain humour, softening to ease in the episodes' (Keller): the vibraphone, piano and bass, the brushes' fills into the episodes.",
    character: "Episodes 15-24, 33-40, 54-71, 78-85; the relative major 24-31 (Ledbetter); dominant pedals 50-53 and 80-83.",
    plans: {
      harpsichordSampled: [at(1, H84, "8′+4′."), at(15, H8, "The episodes on the 8′ (Keller's softening)."), at(E("wtc2f12", 24), H84, "The entry."), at(54, H8, "The episode 54-71."), at(E("wtc2f12", 71), H84, "The last entries.")],
      chamberOrgan: [at(1, OPRIN, "The principals."), at(15, OFLUTE, "The episode on the flutes."), at(E("wtc2f12", 24), OPRIN, "The entry."), at(54, OFLUTE, "The episode 54-71."), at(E("wtc2f12", 71), OPRIN, "The entry."), at(80, OFONDS, "The dominant pedal (80-83).")],
    },
  },
  wtc2f13: {
    sound: "sid64",
    soundWhy: "High spirits, grace and playful lightness (Keller): a gavotte in 2/2 whose three clear lines the SID's three voices (each its own waveform, D297) keep apart, lively and bright; the episodes' two-bar echoes in the pulses' width. (D521: given to SID 64, the owner wanting it used more.)",
    character: "Expositions 1-12, 32-44, 64-84; episode 1 (12-20) and its return (44-52), episode 2 (24-32) and its return (56-64) (Ledbetter). The two-bar echoes are placed in episode 1 and its return (a reading of Keller).",
    plans: {
      sid64: [at(14, { pw: 0.2 }, "The echo (Keller's two bars piano): the SID's pulses narrower."), at(16, OWN, "Forte: the voices' own sweep."), at(46, { pw: 0.2 }, "The echo in the return."), at(48, OWN, "Forte.")],
      harpsichordSampled: [
        at(1, H84, "8′+4′."),
        at(14, H8, "Keller's gavotte echo: two bars forte (12-13), two piano (14-15)…"),
        at(16, H84, "…forte (16-17)…"),
        at(18, H8, "…piano (18-19)."),
        at(E("wtc2f13", 20), H84, "The soprano's entry."),
        at(46, H8, "The episode's return (44-52): the echo again."),
        at(48, H84, "Forte."),
        at(50, H8, "Piano."),
        at(E("wtc2f13", 52), H84, "The alto's entry."),
      ],
      chamberOrgan: [at(1, OPRIN, "The principals."), at(14, OFLUTE, "The echo on a second manual's flutes."), at(16, OPRIN, "The principals."), at(18, OFLUTE, "The echo."), at(E("wtc2f13", 20), OPRIN, "The entry."), at(46, OFLUTE, "The echo in the return."), at(48, OPRIN, "The principals."), at(50, OFLUTE, "The echo."), at(E("wtc2f13", 52), OPRIN, "The entry.")],
      chip: [...widths(14, [0.125, 0.125], "The echo on thinner pulses."), at(16, OWN, "Forte."), ...widths(18, [0.125, 0.125], "The echo."), at(E("wtc2f13", 20), OWN, "The entry.")],
    },
  },
  wtc2f14: {
    sound: "pianoSampled",
    soundWhy: "A three-subject fugue, 'thoughtful and capricious … terse … gently flowing' (Keller): the recorded grand, its three voices voiced apart.",
    character: "The first subject 1-20, the second from 20, the third from 36, all three together (Bodky's spans: p, f from 21, p from 37¼, f from 51).",
    plans: {
      pianoSampled: [at(1, { layer: "soft" }, "Bodky's piano first section: the soft layer."), at(21, OWN, "The second subject (Bodky's forte)."), at(37.25, { layer: "soft" }, "The third subject (Bodky's piano)."), at(51, OWN, "The subjects combined (51).")],
      harpsichordSampled: [at(1, H8, "Bodky: 8′."), at(21, H84, "Bodky: 8″+4″ for the second subject."), at(37.25, H8, "Bodky: 8′ for the third."), at(51, H84, "Bodky: 8″+4″ from 51.")],
      chamberOrgan: [at(1, OFLUTE, "The flutes."), at(21, OPRIN, "The second subject."), at(37.25, OFLUTE, "The third subject."), at(51, OFONDS, "The subjects combined: the foundations.")],
    },
  },
  wtc2f15: {
    // D893: ABBEY ROAD (was TRACKER, withdrawn: D890).
    sound: "abbeyRoad",
    soundWhy: "D893: a corrente-like 3/8, 'delicately moving' (Keller): ABBEY ROAD's Moog, Leslie guitar and flatwound bass, one to a voice, light and clear on a phone (the voice probe's closest pair 3.61 against TRACKER's 0.42; KRAUTROCK's 5.59 on seven pieces already), with its castanets.",
    character: "Stretti (25-31), an episode after the cadence in B minor (45-65) over a D pedal (56-59).",
    plans: {
      abbeyRoad: [at(B("wtc2f15", 45), { tone: -1.5 }, "The episode after the cadence in B minor a shade darker."), at(E("wtc2f15", 65), OWN, "The alto's entry (65).")],
      harpsichordSampled: [at(1, H84, "8′+4′."), at(B("wtc2f15", 45), H8, "The episode on the 8′."), at(E("wtc2f15", 65), H84, "The entry.")],
      chamberOrgan: [at(1, OFLUTE, "The flutes."), at(E("wtc2f15", 65), OPRIN, "The last entry.")],
    },
  },
  wtc2f16: {
    sound: "baroqueBand",
    soundWhy: "Molto feroce (Bodky), 'a hurled protest' (Keller), four voices: BAROQUE BAND, the bass entering last (bar 13) on the cello with the continuo harpsichord.",
    character: "Bodky's terraces (both hands): f, p 17, f 20, p 24, f 28, p 40, f 45; the right hand alone p 59-63; coupled 67.",
    plans: {
      harpsichordSampled: [
        at(1, H84, "Bodky: 8″+4″."),
        at(17, H8, "Bodky: 8′ (17-20)."),
        at(20, H84, "Forte (20)."),
        at(24, H8, "Piano (24-28)."),
        at(28, H84, "Forte (28)."),
        at(40, H8, "Piano (40-45)."),
        at(45, H84, "Forte (45)."),
        at(59, { ...H8, voices: [0, 1] }, "Bodky: the right hand alone on the 8′ (59-63)."),
        at(63, H84, "Both hands forte (63)."),
        at(67, HFULL, "Bodky: coupled from the cadence in G minor (67)."),
      ],
      chamberOrgan: [at(1, OPRIN, "The principals."), at(17, OFLUTE, "The flutes."), at(20, OPRIN, "The principals."), at(24, OFLUTE, "The flutes."), at(28, OPRIN, "The principals."), at(40, OFLUTE, "The flutes."), at(45, OPRIN, "The principals."), at(67, OPLENO, "Bodky's coupled close: the plenum.")],
      soloVoices: [at(67, { room: 0.12 }, "Bodky's 'chorus' (his Calvary scene): the close in more of the hall.")],
    },
  },
  wtc2f17: {
    sound: "chip",
    soundWhy: "D510 (the owner's choice: CLASSIC CHIP): a festive concerto subject (Keller), four voices: the 2A03's pulses over its triangle, Bodky's terraces in their widths.",
    character: "Bodky's terraces: f, p (10⅛), f (16), p (27), f (35), full (46).",
    plans: {
      super16: [at(10.125, { room: 0.18 }, "Bodky's piano span (10-16) in the SPC echo."), at(16, OWN, "Dry (16)."), at(27, { room: 0.18 }, "The piano span 27-35."), at(35, OWN, "Dry (35).")],
      harpsichordSampled: [at(1, H84, "Bodky: 8″+4″."), at(10.125, H8, "Bodky: 8′ from 10⅛."), at(16, H84, "Forte (16)."), at(27, H8, "Piano after the cadence in C minor (27)."), at(35, H84, "Forte (35)."), at(46, HFULL, "Bodky: the full work from 46.")],
      chamberOrgan: [at(1, OPRIN, "The principals."), at(10.125, OFLUTE, "The flutes."), at(16, OPRIN, "The principals."), at(27, OFLUTE, "The flutes."), at(35, OPRIN, "The principals."), at(46, OPLENO, "Bodky's full close: the plenum.")],
    },
  },
  wtc2f18: {
    // D2090: BOSSA NOVA (was FLUTE & HARP, D589; JAZZ QUARTET, D510: the owner, "you've turned one of my favorite fugues into this mess").
    sound: "bossaNova",
    soundWhy: "D2090 (the owner, who set it in Atlas: \"the first time I saw any promise to this fugue in our game\"): the alto flute with the nylon guitar on the soprano, the tenor saxophone on the alto, the bass with the Rhodes underneath, a dotted crotchet of 1.08 s in 6/8. Before it, FLUTE & HARP, D589 (the owner: \"let's try something different … flow like the sea. It's beautiful but also not overly assuming\"): galant, 'not exceeding mf' (Keller), 143 bars of 6/8 in G♯ minor: Debussy's trio's colours, the alto flute on top, the harp's ringing strings on the middle voice, the cello on the bass, in a dark hall; with DRUMS on, mallets on the toms and the cymbal's swells, the snare at a few structural moments only.",
    character: "Section 1 on the first subject (1-61), section 2 on the second (61-97), the double fugue (97-143) (Ledbetter); Bodky's 8″ (pp), 8′ (p), 8″+4″ (f) by section.",
    plans: {
      pianoSampled: [at(1, { layer: "soft" }, "Bodky's pp and p (1-97): the soft layer."), at(97, OWN, "The double fugue (97) in the full tone.")],
      harpsichordSampled: [at(1, HLUTE, "Bodky's softest register for the first section: here the buff."), at(61.625, H8, "Bodky: 8′ for the second subject (61⅝)."), at(97, H84, "Bodky: 8″+4″ for both subjects (97).")],
      chamberOrgan: [at(1, OFLUTE, "The flutes for the two single fugues."), at(97, OPRIN, "The double fugue on the principals.")],
      tomita: [at(61.625, { room: 0.15 }, "The second subject in the space echo."), at(97, OWN, "Closer for the double fugue.")],
      bossaNova: [at(61.625, { tone: -1.5 }, "The second subject (61⅝, Bodky's p) a shade darker."), at(97, OWN, "The double fugue (97) in the full colour.")],
      fluteHarp: [at(61.625, { tone: -1.5 }, "D589: the second subject (61⅝, Bodky's p) a shade darker."), at(97, OWN, "The double fugue (97) in the full colour."), at(135, { room: 0.26 }, "The final entries (135-143) further into the hall.")],
    },
  },
  wtc2f19: {
    sound: "super16",
    soundWhy: "D510 (NOCTURNE 32-BIT withdrawn, SUPER 16-BIT its stand-in): simple and unpretentious, 'a quiet walk' (Keller): SUPER 16-BIT's violin and harpsichord over the bassoon, mild in the SPC echo.",
    character: "Cadences in E (12) and A (16); the closing entries in stretto (23-27).",
    plans: {
      super16: [at(E("wtc2f19", 23), { room: 0.1 }, "The closing entries a little further into the hall.")],
      harpsichordSampled: [at(1, H8, "Mild: the 8′."), at(E("wtc2f19", 23), H88, "The closing entries: the coupled unison.")],
      chamberOrgan: [at(1, OFLUTE, "The flutes."), at(E("wtc2f19", 23), OPRIN, "The closing entries.")],
    },
  },
  wtc2f20: {
    sound: "analog",
    soundWhy: "'An extraordinary outburst of temper; heavy and powerful' (Keller), Bodky's full work throughout, the bass down to A1: SWITCHED-ON's snapping synth bass and resonant lead, dry and clear on a phone.",
    character: "Three voices, the subject's chromatic descent; the bass's last entry (25).",
    plans: {
      analog: [at(E("wtc2f20", 25), { tone: 2 }, "The bass's last entry: a shade brighter.")],
      harpsichordSampled: [at(1, HFULL, "Bodky: 'full work' throughout.")],
      chamberOrgan: [at(1, OPRIN, "The principals."), at(E("wtc2f20", 25), OPLENO, "The bass's last entry: the plenum.")],
      chip: [...widths(E("wtc2f20", 25), [0.5, 0.5], "The last entry: the pulses square.")],
    },
  },
  wtc2f21: {
    sound: "baroqueBand",
    soundWhy: "Lightly animated, with grace and serene unconcern (Keller), a 'cradle' (Bodky): BAROQUE BAND, the bass entering last (bar 13) on the cello with the continuo harpsichord.",
    character: "A first half 1-32 (Ledbetter) to the cadence in F; Bodky's spans pp, p (32), f (78).",
    plans: {
      super16: [at(1, { room: 0.12 }, "Bodky's pp first half in the SPC echo."), at(B("wtc2f21", 32), OWN, "Dry after the cadence in F (32).")],
      harpsichordSampled: [at(1, HLUTE, "Bodky's softest register (pp): the buff."), at(B("wtc2f21", 32), H8, "Bodky: 8′ after 32."), at(78, H84, "Bodky: 8″+4″ from 78.")],
      chamberOrgan: [at(1, OFLUTE, "The flutes."), at(78, OPRIN, "The principals from 78.")],
    },
  },
  wtc2f22: {
    // D595 (the owner: "sounds much cooler as Krautrock and fast tempo as default"); was the PIPE ORGAN (Bodky's reading, below).
    sound: "krautrock",
    soundWhy: "D595 (the owner: \"sounds much cooler as Krautrock and fast tempo as default\"): 'the most powerful' fugue of Book II (Keller), 101 bars of 3/2 in stretti recto and inverso, at FAST (a minim of 83, was 59) a trance that never lets up: KRAUTROCK's band, the Mellotron's flute, the Minimoog-style lead, the guitar and the Moog bass each on its own voice, and Jaki Liebezeit's interlocking loop on the minims (LIEBEZEIT, a variation every six bars, the high tom's call on each entry). (D275's reading, the organ: 'the most majestic fugue of volume II; the organ is more fitting', Bodky; a choice away.)",
    character: "Stretto recto 27-37, the inverted subject 42-63, stretto inverso 80-93, at the tenth 96-101 (Ledbetter); Bodky's ff and f spans.",
    plans: {
      krautrock: [at(27.75, { tone: -1.5 }, "D595: Bodky's lighter span (27¾-42) a shade darker."), at(42, OWN, "The inversion (42)."), at(67, { tone: -1.5 }, "Bodky's lighter 67-80."), at(80, OWN, "The stretto inverso and the close (80).")],
      chamberOrgan: [at(1, OPLENO, "Bodky's full work (with 16′): the plenum."), at(27.75, OPRIN, "Bodky's lighter span (27¾-42): the principals."), at(42, OPLENO, "The inversion (42): the plenum."), at(67, OPRIN, "Bodky's lighter 67-80."), at(80, OPLENO, "The stretto inverso and the close (80): the plenum.")],
      harpsichordSampled: [at(1, HFULL, "Bodky: the full work."), at(27.75, H84, "8″+4″ (27¾)."), at(42, HFULL, "The full work (42)."), at(67, H84, "8″+4″ (67)."), at(80, HFULL, "The full work (80).")],
      soloVoices: [at(80, { room: 0.12 }, "The last stretti in more of the hall.")],
    },
  },
  wtc2f23: {
    sound: "oboeTrio",
    soundWhy: "'Quietly flowing, singing; gentle euphony' (Keller), a double fugue in long notes: D504's ZELENKA TRIO, two oboes of different breath, the bassoon and the cello, each long note shaded by the reeds' swell, the harpsichord joining at the bass's entries, the stretto and the close.",
    character: "The second subject from 27; a long episode 63-75 (claims); Bodky's ff and f spans; a pedal on E (94-95).",
    plans: {
      tomita: [at(63, { room: 0.2 }, "The long episode 63-75 in the space echo."), at(E("wtc2f23", 75), OWN, "The bass's entry (75).")],
      harpsichordSampled: [at(1, HFULL, "Bodky: his full work minus the 8′ (here the coupled manuals)."), at(28, H84, "8″+4″ (28)."), at(49, HFULL, "Full (49)."), at(60, H84, "8″+4″ (60)."), at(86, HFULL, "Full (86).")],
      chamberOrgan: [at(1, OPRIN, "The principals."), at(28, OFLUTE, "The flutes (Bodky's lighter 28-49)."), at(49, OPRIN, "The principals."), at(60, OFLUTE, "The flutes (60-86)."), at(86, OPRIN, "The principals."), at(94, OFONDS, "The pedal on E (94-95): the foundations, gentle (Keller).")],
    },
  },
  wtc2f24: {
    // D587: SWITCHED-ON (was JAZZ QUARTET, D510: the owner, "this fugue works great with synth sounds").
    sound: "analog",
    soundWhy: "D587 (the owner: \"very bad idea to go for this Scarlatti sound. This fugue works great with synth sounds … develop it as a synthy one\"): a passepied in 3/8, 'comfortable grace' (Keller), three voices: SWITCHED-ON's clean analog voices (Carlos's way with Bach), the lead's filter closing for the long episodes and opening for the entries; with DRUMS on, the arcade's bouncing chip kit (the synth kit read from the score a choice away).",
    character: "A long episode 61-81 and the close 90-100.",
    plans: {
      gameboy: [...widths(61, [0.125, 0.125], "The long episode (61-81) on thin pulses."), at(E("wtc2f24", 81), OWN, "The soprano's entry (81).")],
      harpsichordSampled: [at(61, HLUTE, "The long episode on the buff."), at(E("wtc2f24", 81), H8, "The entry on the 8′.")],
      chamberOrgan: [at(1, OFLUTE, "A dance: the flutes throughout.")],
      analog: [
        at(B("wtc2f24", 22), { lp: 2600 }, "D587: the first episode (22-26) filtered, as Switched-On Bach changes colour between the entries."),
        at(E("wtc2f24", 26), OWN, "Open at the entry (26)."),
        at(B("wtc2f24", 61), { lp: 2200 }, "The long episode (61-70) further closed."),
        at(E("wtc2f24", 70), OWN, "The entry (70)."),
        at(B("wtc2f24", 88), { lp: 2600 }, "The episode 88-97 before the last entry."),
        at(E("wtc2f24", 97), { room: 0.12 }, "The last entry (97) open, a little of the room for the close."),
      ],
    },
  },
};
