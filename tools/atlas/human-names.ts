// Game Atlas: human names for instruments (D1980). PRESENTATION ONLY: the code ids and the game's picker labels are untouched.
// ONE table. The page shows the human name, with the code id small beside it (and in the detail box), and searches both.
// Where the game's own picker label is already human (the sound names in instruments.json), the page reuses it as it is.
export const HUMAN: Record<string, string> = {
  violin: "Violin", violin2: "Violin, second line", viola: "Viola", cello: "Cello", oboe: "Oboe", flute: "Flute", clarinet: "Clarinet", bassoon: "Bassoon",
  viol: "Bass viol", gamba: "Viola da gamba", violone: "Violone", traverso: "Baroque flute (traverso)", theorbo: "Theorbo", lute: "Lute", harp: "Harp",
  lautenwerk: "Lautenwerk (gut-strung harpsichord)", sackbut: "Sackbut", clarino: "Clarino (baroque trumpet)", horn: "Horn", celesta: "Celesta", marimba: "Marimba",
  harpsichord: "Harpsichord, synthesized", harpsiBass: "Harpsichord, bass register, synthesized", harpsiSampled: "Harpsichord, recorded", harpsiBassSampled: "Harpsichord, bass register, recorded",
  organSampled: "Pipe organ, recorded", orgPleno: "Pipe organ, full, recorded", orgPedalPleno: "Pipe organ, pedal full, recorded",
  orgPrincipal: "Organ, principal", orgFlute: "Organ, flute stop", orgTrompete: "Organ, trumpet stop", orgPedal: "Organ pedal 16'", orgPedal8: "Organ pedal 8'", orgPedalSoft: "Organ pedal, soft",
  orgSubbass: "Organ, subbass 16'", orgPosaune16: "Organ, posaune 16'", organFlute: "Organ, flute", organReed: "Organ, reed", pedalBourdon: "Organ pedal, bourdon", rockOrgan: "Rock organ",
  leadGuitar: "Electric guitar, lead", rhythmGuitar: "Electric guitar, rhythm", bassGuitar: "Electric bass", nylonGuitar: "Classical guitar (nylon)", uprightBass: "Double bass, upright", softBass: "Bass, soft",
  acidTop: "Synth, soft sine top (MINIMAL)", acid303sq: "Acid bass synth, square", acidStab: "Synth stab, short", acid303: "Acid bass synth, saw",
  mutedTrumpet: "Trumpet, muted", vibraphone: "Vibraphone", jazzPiano: "Piano, jazz", rhodes: "Electric piano (Rhodes)", bells: "Bells",
  pianoFm: "Piano, FM synthesis", pianoFmBass: "Piano, bass register, FM synthesis", pianoSampled: "Piano, recorded", pianoBassSampled: "Piano, bass register, recorded", pianoInnerSampled: "Piano, inner voices, recorded",
  sopDah: "Soprano voice, “dah”", altoDoo: "Alto voice, “doo”", tenDah: "Tenor voice, “dah”", bassDm: "Bass voice, “dm”", choirOo: "Choir, “oo”",
  s16Violin: "Violin, recorded", s16Flute: "Flute, recorded", s16Harpsi: "Harpsichord, recorded (set 16)", s16Strings: "Viola, recorded", s16Cello: "Cello, recorded", s16Bassoon: "Bassoon, recorded",
  pwmLead: "Synthesizer lead, pulse-width", altoM3: "Oboe, alto line",
  subBass: "Sub bass", triBass: "Triangle-wave bass", pad: "Synthesizer pad", minimoog: "Minimoog-style lead", squareReed: "Square-wave reed", brass: "Synthesizer brass",
  modVibe: "Vibraphone, modern", anaVoice: "Analogue voice", anaString: "Analogue strings", anaWind: "Analogue wind", anaBrass: "Analogue brass", anaTimp: "Analogue timpani", anaBass: "Analogue bass",
  sidVoice: "Chip voice (SID)", sidString: "Chip strings (SID)", sidWind: "Chip wind (SID)", sidBrass: "Chip brass (SID)", sidTimp: "Chip timpani (SID)", sidFloor: "Chip floor tom (SID)",
  rcTenor: "Tenor, synthesized", lttpHarp: "Harp, game-style", lttpHorn: "Horn, game-style", lttpTrumpet: "Trumpet, game-style", lttpStrings: "Strings, game-style", smwMarimba: "Marimba, game-style",
  spLead: "Synthesizer lead (SYNTH POP)", spHook: "Synthesizer hook (SYNTH POP)", spStrings: "String machine (SYNTH POP)", spBell: "Synthesizer bell (SYNTH POP)", spBass: "Sequenced synth bass (SYNTH POP)",
  dwLead: "Synthesizer lead (DARKWAVE)", dwChoir: "Synthesizer choir (DARKWAVE)", dwSync: "Sync synthesizer (DARKWAVE)", dwBell: "Synthesizer bell (DARKWAVE)", dwBass: "Synth bass (DARKWAVE)",
};
/** Synthesizer families named by a short set prefix: the role comes from the id's tail. */
const SETS: Record<string, string> = { carlos: "Carlos", pk: "PK", gs: "GS", smb: "SMB", z: "Z", mm: "MM", cv: "CV", smw: "SMW", lttp: "LTTP", md: "MD", rc: "RC", gb: "GB", sid: "SID", sol: "SOL", ana: "Analogue", fm: "FM" };
const ROLES: Record<string, string> = { Lead: "lead", Harm: "harmony", Thin: "thin voice", Wave: "wave voice", Echo: "echo voice", Bass: "bass", Reed: "reed", Pluck: "pluck", Clarinet: "clarinet", Wood: "wood", Chug: "chug", Saw: "saw voice", Keys: "keys", Strings: "strings", Mid: "middle voice", Tri: "triangle voice", Square: "square voice", Nasal: "nasal voice", Bloop: "bloop voice", Bell: "bell", Clav: "clavinet", Marimba: "marimba" };

/** Band and ensemble sets: a prefix names the set (as the game's picker does), the tail names the instrument. */
const SET_LABEL: Record<string, string> = { cons: "string consort", band: "band", trio: "trio", trial: "trial band", bach: "Bach brass", jq: "jazz quartet", sal: "salsa band", cho: "choro band", ab: "bossa band", kr: "krautrock band", bn: "bossa nova band", s2: "ska band", b2: "bossa band II", c2: "choro band II", gq: "guitar quartet", k2: "krautrock band II", a2: "afrobeat band", a3: "afrobeat band III", bs: "sequencer band", mn: "sequencer band", dt: "sequencer band", vd: "vaudeville band", acc: "accordion", sea: "sea-shanty band", or: "string orchestra", cap: "cappella and orchestra", tom: "tomb band", voc: "vocal syllables", sing: "singers", mod: "modern band" };
const TAIL: Record<string, string> = { violin: "Violin", violin1: "Violin I", violin2: "Violin II", viola: "Viola", cello: "Cello", oboe: "Oboe", oboe1: "Oboe I", oboe2: "Oboe II", oboedamore: "Oboe d'amore", oboedamore2: "Oboe d'amore II", bassoon: "Bassoon", harpsi: "Harpsichord", flute: "Flute", clarinet: "Clarinet", horn: "Horn", trumpet: "Trumpet", trumpetmute: "Trumpet, muted", brasshorn: "Horn", trombone: "Trombone", bass: "Bass", vibe: "Vibraphone", vibes: "Vibraphone", basspizz: "Double bass, pizzicato", piano: "Piano", sax: "Saxophone", guitar: "Guitar", guitar2: "Guitar II", organ: "Organ", rhodes: "Electric piano (Rhodes)", hammond: "Hammond organ", moog: "Moog synthesizer", synth: "Synthesizer", fuzz: "Fuzz guitar", tron: "Mellotron-style keys", clean: "Guitar, clean", keys: "Keys", hofner: "Höfner bass", john: "Guitar", cavaco: "Cavaquinho", bandolim: "Mandolin (bandolim)", tres: "Tres guitar", xylo: "Xylophone", tuba: "Tuba", master: "Accordion, right hand", musette: "Accordion, musette", clar: "Accordion, clarinet reed", lead: "Lead", seq: "Sequencer", strings: "Strings", pad: "Pad", whistle: "Whistle", choir: "Choir", bongo: "Bongo", bell: "Bell", sop: "Soprano", alt: "Alto", ten: "Tenor", bas: "Bass voice", upper: "Upper voices", low: "Low voices", low2: "Low voices II", player2: "Player 2", player4: "Player 4", continuo: "Continuo", continuopizz: "Continuo, pizzicato", timpani: "Timpani", sopchoir: "Soprano choir", altchoir: "Alto choir", tenchoir: "Tenor choir", baschoir: "Bass choir", s: "Soprano", s2: "Soprano II", a: "Alto", t: "Tenor", b: "Bass voice", m3: "Alto, third", vox: "Voice", la: "“la”", mi: "“mi”", ro: "“ro”", ne: "“ne”", da: "“da”", violinspicc: "Violin, spiccato", violaspicc: "Viola, spiccato", cellospicc: "Cello, spiccato", violinpizz: "Violin, pizzicato", violapizz: "Viola, pizzicato", cellopizz: "Cello, pizzicato", "7": "Seven-string guitar", brass: "Brass", harp: "Harp" };
function setTail(id: string): string | null {
  const m = /^(cons|band|trio|trial|bach|jq|sal|cho|ab|kr|bn|s2|b2|c2|gq|k2|a2|a3|bs|mn|dt|vd|acc|sea|or|cap|tom|voc|sing|mod)([A-Z0-9].*)$/.exec(id);
  if (!m) return null;
  const t = TAIL[m[2].toLowerCase()];
  return t ? `${t} (${SET_LABEL[m[1]]})` : null;
}
/** The human name for a code id: the table first, then "Synthesizer <role> (<set> set)", then the id itself, never a guess about what it imitates. */
export function humanName(id: string, family?: string): string {
  if (HUMAN[id]) return HUMAN[id];
  const st = setTail(id);
  if (st) return st;
  const m = /^([a-z]+?)([A-Z][a-z]*)$/.exec(id);
  if (m && SETS[m[1]] && ROLES[m[2]]) return `Synthesizer ${ROLES[m[2]]} (${SETS[m[1]]} set)`;
  return family ? `${id} (${family})` : id;
}
export const HUMAN_REC: Record<string, string> = { pipeOrgan: "Pipe organ", pipePedal: "Pipe organ, pedal", grand: "Grand piano", harpsichord: "Harpsichord", violin: "Violin", flute: "Flute", cello: "Cello", bassoon: "Bassoon", violaSus: "Viola, sustained" };
