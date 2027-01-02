/**
 * D1721, WHAT'S NEW: the digest the NEW button opens (WhatsNew.tsx), newest first, one entry per release.
 * Each deploy adds one entry at the top (docs/RELEASES.md "Release steps"), and bumps version.ts.
 * `p` = lines every player cares about (1-3, plain English: new pieces, sounds, gestures, big fixes; no internal,
 * test or docs-only changes). `d` = extra lines for the developer view (MORE imports, dev flags, provisional
 * features, listening pages; 1-4 lines, may name the piece or feature and where to find it). A player sees `p`
 * only; the developer view (unlock.ts `unlocked`) sees `p` and `d`, marked apart.
 * Source: docs/RELEASES.md and the decision rows it cites. Only versions recorded there are listed.
 */
export interface WhatsNewEntry {
  /** The version mark, as version.ts spells it ("WTC 3.85"). */
  v: string;
  /** The date (day month). */
  date?: string;
  p: string[];
  d?: string[];
}

export const WHATS_NEW: WhatsNewEntry[] = [
  {
    v: "WTC 3.91",
    date: "2 Jan",
    p: [
      "PIANO is now a concert grand recorded at four strengths: a harder strike changes its tone, not only its loudness.",
      "Passing a note from thumb to thumb joins it softly, and joins are no longer graded.",
      "Repeats can be played by everyone, with their first and second endings; the Four Duets have the ornaments of Bach's print.",
    ],
    d: [
      "MORE BACH, keyboard suites: English Suites 1 to 6 and French Suite 1 follow the old print note by note (ornaments, voices, endings), open at the pace of recordings, and play their paired dances as one piece.",
      "The six organ trio sonatas have the print's trills; BWV 904 is whole (Fantasia and Fugue).",
      "MORE BACH puts each work on the shelf of its own kind and loads it only when you open it.",
      "BACH BRASS and ORCHESTRA & ORGAN: a stray low note and cut-off notes fixed; Brandenburg 2's trumpet is an octave higher.",
    ],
  },
  {
    v: "WTC 3.90",
    date: "7 Dec",
    p: ["LISTEN is now in the main game; developer mode has the drums; the selection's right column scrolls."],
  },
  {
    v: "WTC 3.89",
    date: "6 Dec",
    p: [
      "CAPELLA singers sound more like singers: a smoother upper voice, notes joined legato, and a later, gentler vibrato.",
      "BEATLES has a Höfner bass, its guitars are labelled (lead, rhythm, 12-string), and a beat-group drummer plays the kit.",
      "Dance movements open at the pace of good recordings.",
    ],
    d: ["Atlas LISTEN: new track and mixer panel with a drums row; the Atlas follows the new BEATLES labels.", "Organ trio sonatas and big preludes have new registrations; BOSSA NOVA's lead is the tenor sax; Canon a 4's accidentals fixed."],
  },
  {
    v: "WTC 3.88",
    date: "5 Dec",
    p: ["After a piece played whole to its end, a quiet row of five stars lets you rate your experience; one optional tap, kept on your device only."],
    d: ["Rate your experience (D1740-D1743): stars stay on the device, SEND RATINGS exports wtc-ratings.csv.", "Suites: the eight fugal gigues now play as three real voices in the MORE tab (D1730).", "Developer view only, awaiting the owner's ear: the band makes room (D1750) and the free breath on winds (D1751)."],
  },
  {
    v: "WTC 3.87",
    date: "5 Dec",
    p: ["The READING of each piece is now chosen piece by piece: FIGURE RULES where it fits, THE GAME'S own where it plays better. The READING chip still lets you switch, and marks which one is the default."],
    d: ["Per-piece default (D1780-D1783): THE GAME'S on wtc1p05, p18, p22, p23 and bwv774 everywhere, and on the modern sounds for wtc2p07, p09, p10, p18, bwv775, 777, 781, 794, 802, 805; table in docs/research/thin-textures/PER-PIECE-DEFAULT.md."],
  },
  {
    v: "WTC 3.86",
    date: "5 Dec",
    p: ["FIGURE RULES, a reading of how the lines move, is now the default on the 56 pieces it serves; the READING chip on the piece's card lets you pick THE GAME'S own instead."],
    d: ["Agricola's thin-texture reading, lengths only, default on 56 pieces; READING chip in the piece's card (D1650-D1651)."],
  },
  {
    v: "WTC 3.85",
    date: "5 Dec",
    p: ["Harpsichord ornaments are the whole printed ornament again: trills and mordents play as Bach wrote them."],
    d: ["The thumb's keys (plucking a trill by the thumb's own moves, from 3.83) are switched off again for everyone (D1640)."],
  },
  {
    v: "WTC 3.84",
    date: "5 Dec",
    p: ["The strings sound smoother: a moving bow, with still top lines kept alive."],
    d: [
      "The keyboard suites, English, French and Partitas (121 movements), in MORE, marked provisional (D1540).",
      "The strings' audible bow (D1522-D1529) and the smooth moving bow with a floor for still top lines (D1560-D1563); both heard and approved.",
    ],
  },
  {
    v: "WTC 3.83",
    date: "5 Dec",
    p: ["The drums' feel now follows each piece's own tempo, not the slider's setting. (The thumb's-keys trills shipped here were withdrawn in 3.85.)"],
    d: [
      "The thumb's keys, step 1: on the harpsichord a trill or mordent plucked by the thumb's own moves (D1453, D1530); withdrawn again in 3.85.",
      "The later gestures (keysMore) and the free bow stay in the developer view.",
    ],
  },
  {
    v: "WTC 3.82",
    date: "5 Dec",
    p: ["The full TEMPO slider on every piece card: drums, textures and effects follow the tempo you play at."],
    d: [
      "Pisendel's two-thumb bow on STRING CONSORT, developer view only (D1470-D1479); players hear no change.",
      "Drums and textures are kept apart below 85% of the normal tempo (D1494); the French harpsichord B2 (D1490) stays off.",
    ],
  },
  {
    v: "WTC 3.81",
    date: "5 Dec",
    p: [
      "The sound picker is clearer: names and colours fixed, and the list shows the sound that is playing.",
      "Every band voice slides and joins as its own player could; the singers slide too.",
      "ORNAMENTS AT WILL: add your own ornaments while playing. DDSP STRINGS arrive.",
    ],
    d: [
      "The night revamp's repairs (D1401-D1406); ORNAMENTS AT WILL (D1396); the BUSONI'S MARKINGS switch gone (D1255).",
      "DDSP STRINGS (both) and SID 64 out of the players' picker (D1373, D1408).",
    ],
  },
  {
    v: "WTC 3.76",
    p: ["POP CHOIR on Fugue I/1: every line sung by AI singers, yours too (Fugue I/1 › SOUND › VOICES › POP CHOIR)."],
    d: ["Every line sung in advance (D1360)."],
  },
  {
    v: "WTC 3.63",
    p: ["The click on every synthesized note is gone; the gestures' rhythms sit on the beat."],
    d: ["D1194 (the click fix), D1197 (the gestures' rhythms on the beat grid)."],
  },
  {
    v: "WTC 3.62",
    p: [
      "CHORINHO's flute is played the way a choro flautist tongues and shades it; its percussion is rebuilt (a real pandeiro, tamborim, agogô, ganzá).",
      "Every wind plays in its own tradition; TOMITA breathes; the Mass's big choruses move by movement; ornaments slur for every player.",
    ],
    d: ["The instrument project's first round (D1177-D1186); TOMITA's breath D1191, the Mass's choruses D1192, the ornament slurs D1193."],
  },
  {
    v: "WTC 3.61",
    p: [
      "The organ fugues: BWV 537, 542, 543, 544, 578 on the full organ (MORE BACH › ORGAN › ORGAN FUGUES), and ten small organ settings of the Clavier-Übung III.",
      "New gestures on SWITCHED-ON, GAME BOY and TOMITA: flick, push, shake.",
    ],
    d: [
      "The organ at A = 465 with a 16′ reed, articulation SM, shared runs in 543, trills by length; BACH BRASS without percussion (D1155-D1179, D1200).",
      "The ten manualiter settings of CLAVIER-ÜBUNG III (D1160-D1161); Batch 3's gestures (D1190). CLASSIC CHIP, SID 64 and VOCAL SYNTH stay in the lab's hands.",
    ],
  },
  {
    v: "WTC 3.60",
    p: ["The Orgelbüchlein's Advent, New Year and Candlemas chorale preludes (BWV 599-602, 613-617)."],
    d: ["The ORGELBÜCHLEIN section (D1154)."],
  },
  {
    v: "WTC 3.59",
    p: ["The Schübler Chorales (MORE BACH › ORGAN › SCHÜBLER CHORALES); the sound picker's sample clips play the right notes."],
    d: ["Registration B (D1142); the listening pages re-rendered with every line by the band (D1140, D1146, D1150)."],
  },
  {
    v: "WTC 3.58",
    p: ["The St Anne prelude and 'Allein Gott' (BWV 676, 677) join the Clavier-Übung III."],
    d: ["D1143, D1144, D1149."],
  },
];
