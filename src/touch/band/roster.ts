/**
 * D1775, THE BAND'S PLAYERS (the band picker, D1772-D1773; the band on the stage later, D1774): for each patch a band's seats
 * use, the player who stands for it, with the name under the figure and the figure's own look. Original pixel art
 * (sprite.ts). A patch with no entry here has no figure, and its band shows no picker (picks.ts `pickable`).
 */
import type { SpriteSpec } from "./sprite.ts";

export interface BandPlayer {
  /** Under the figure, small (the picker's stage). */
  short: string;
  /** In full (the picker's header line). */
  label: string;
  sprite: SpriteSpec;
}

const SK = { a: "#f1c9a0", b: "#e8b88d", c: "#d9a67a", d: "#8a5a3b", e: "#f4d3b0" };
const p = (short: string, label: string, sprite: Omit<SpriteSpec, "hair"> & { hair?: SpriteSpec["hair"] }): BandPlayer => ({ short, label, sprite: { hair: "short", ...sprite } });

/** By patch id: PSYCH's five (D543), BOSSA NOVA's (D547), ABBEY ROAD's, the BEATLES', BERLIN SCHOOL's. */
export const BAND_PLAYERS: Readonly<Record<string, BandPlayer>> = {
  // PSYCH
  k2Tron: p("MELLOTRON", "MELLOTRON", { skin: SK.a, hair: "long", hc: "#7a4a28", band: true, shirt: "#8a4fb0", pants: "#3b5fa8", inst: "tron", pal: { K: "#9c6a3c" } }),
  k2Synth: p("ORGAN", "COMBO ORGAN", { skin: SK.b, hc: "#1d1a22", shades: true, shirt: "#e8892b", pants: "#5a3b2a", inst: "organ", pal: { K: "#7b2d26" } }),
  k2Clean: p("CLEAN GTR", "CLEAN GUITAR", { skin: SK.e, hc: "#e8c35a", shirt: "#f2f0e6", pants: "#2a3a6a", inst: "guitar", pal: { G: "#4cc9d8", N: "#c89a5a", D: "#1a2a30" } }),
  k2Fuzz: p("FUZZ GTR", "FUZZ GUITAR", { skin: SK.d, hair: "afro", hc: "#17121c", shirt: "#1f1b24", pants: "#7a2a8a", inst: "guitar", pal: { G: "#d9402f", N: "#c89a5a", D: "#401010" } }),
  k2Moog: p("MOOG BASS", "MOOG BASS", { skin: SK.c, hair: "bald", hc: "#4a2c1a", shirt: "#3f9a6b", pants: "#2b2b3b", inst: "moog", pal: { K: "#e6892b" } }),
  // BOSSA NOVA
  b2Flute: p("FLUTE", "ALTO FLUTE", { skin: SK.c, hc: "#1d1a22", shirt: "#f2d84a", pants: "#3b5a3a", inst: "flute" }),
  b2Rhodes: p("RHODES", "RHODES PIANO", { skin: SK.b, hc: "#4a2c1a", shirt: "#4a8fd0", pants: "#e9e4d8", inst: "piano", pal: { K: "#26222e" } }),
  b2Sax: p("SAX", "TENOR SAX", { skin: SK.d, hair: "afro", hc: "#17121c", shirt: "#e8574c", pants: "#e9e4d8", inst: "sax", pal: { N: "#d8b050" } }),
  b2Guitar: p("GUITAR", "NYLON GUITAR", { skin: SK.a, hc: "#5a3a22", shirt: "#3f9a6b", pants: "#e9e4d8", inst: "guitar", pal: { G: "#c8873a", N: "#4a2c1a", D: "#2a1a08" } }),
  b2Bass: p("BASS", "BASS", { skin: SK.e, hc: "#2a2018", shirt: "#f0902f", pants: "#2b2b3b", inst: "bass", pal: { B: "#8a4a2a", N: "#4a2c1a" } }),
  // D2090: two on one line (BWV 887): the player of the line's own instrument, both names
  b2FluteGuitar: p("FLUTE+GTR", "ALTO FLUTE AND NYLON GUITAR", { skin: SK.c, hc: "#1d1a22", shirt: "#f2d84a", pants: "#3b5a3a", inst: "flute" }),
  b2BassRhodes: p("BASS+RHODES", "BASS AND RHODES PIANO", { skin: SK.e, hc: "#2a2018", shirt: "#f0902f", pants: "#2b2b3b", inst: "bass", pal: { B: "#8a4a2a", N: "#4a2c1a" } }),
  // ABBEY ROAD
  a2Moog: p("MOOG", "MOOG", { skin: SK.a, hair: "long", hc: "#3a2418", shirt: "#e9e4d8", pants: "#e9e4d8", inst: "moog", pal: { K: "#c8c3b4" } }),
  a2Guitar: p("LEAD", "LEAD GUITAR", { skin: SK.b, hair: "long", hc: "#1d1a22", shirt: "#c9b27a", pants: "#3a3a4a", inst: "guitar", pal: { G: "#c0402f", N: "#c89a5a", D: "#401010" } }),
  a2Trumpet: p("TRUMPET", "TRUMPET", { skin: SK.e, hc: "#2a2018", shirt: "#4a8fd0", pants: "#2a2a3a", inst: "trumpet" }),
  a2Hammond: p("HAMMOND", "HAMMOND ORGAN", { skin: SK.c, hc: "#5a3a22", shirt: "#8a4fb0", pants: "#2a2a3a", inst: "organ", pal: { K: "#5a3a22" } }),
  a2Bass: p("BASS", "BASS", { skin: SK.a, hc: "#3a2418", shirt: "#e9e4d8", pants: "#2a2a3a", inst: "bass", pal: { B: "#8a4a2a", N: "#4a2c1a" } }),
  // BEATLES
  a3John: p("RHYTHM", "RHYTHM GUITAR", { skin: SK.b, hair: "long", hc: "#3a2418", shirt: "#e9e4d8", pants: "#2a2a3a", inst: "guitar", pal: { G: "#d8913a", N: "#c89a5a", D: "#2a1a08" } }),
  a3Vox: p("VOX", "VOICE", { skin: SK.a, hc: "#6a4a28", shirt: "#4a8fd0", pants: "#2a2a3a", inst: "small", pal: { G: "#c8c3b4", N: "#8a8a99", D: "#1a1a22" } }),
  a3Hofner: p("12-STRING", "TWELVE-STRING", { skin: SK.e, hc: "#17121c", shirt: "#8a4fb0", pants: "#e9e4d8", inst: "guitar", pal: { G: "#4cc9d8", N: "#c89a5a", D: "#1a2a30" } }),
  a3Bass: p("BASS", "HÖFNER BASS", { skin: SK.c, hc: "#2a1a10", shirt: "#c9b27a", pants: "#33333f", inst: "bass", pal: { B: "#a8662d", N: "#4a2c1a" } }),
  // BERLIN SCHOOL
  bsLead: p("LEAD", "LEAD SYNTH", { skin: SK.b, hair: "spiky", hc: "#e8c35a", shirt: "#4cc9d8", pants: "#2a2a3a", inst: "moog", pal: { K: "#2a3a6a" } }),
  bsSeq: p("SEQUENCER", "SEQUENCER", { skin: SK.d, hc: "#17121c", shades: true, shirt: "#d23a3a", pants: "#2a2a3a", inst: "keys", pal: { K: "#3b3a66" } }),
  bsStrings: p("STRINGS", "STRING MACHINE", { skin: SK.a, hair: "long", hc: "#b8b0a0", shirt: "#e9e4d8", pants: "#5a3b2a", inst: "organ", pal: { K: "#9a8a6a" } }),
  bsBass: p("BASS SYNTH", "BASS SYNTH", { skin: SK.c, hair: "bald", hc: "#4a2c1a", shirt: "#3f9a6b", pants: "#2b2b3b", inst: "tron", pal: { K: "#2a2a4a" } }),
};

/** The drummer (always playing, never a choice): dimmed at the back of the room. */
export const DRUMMER: SpriteSpec = { skin: SK.b, hair: "spiky", hc: "#1d1a22", shirt: "#d8d2c4", pants: "#2a2a3a", inst: "drums", band: true };
