/**
 * D1270 (trial), CAPELLA's singers: a sung syllable read as a singer sings it. The words come from the edition's underlay
 * (lyrics.ts); each syllable gives the vowel the recorded singer sings (one recording set per vowel: SampledInstrument.vowels),
 * the consonants sung before it (`onset`, placed a little before the beat, as singers do) and those closing it (`coda`, sung
 * at the end of the syllable's last note). Pronunciation: the German Latin of Bach's Leipzig and Dresden singers (c before e,
 * i, y, ae, oe as "ts"; ti before a vowel "tsi"; qu "kv"; y as i, the nearest vowel recorded; ae and oe as e). A diphthong
 * (au, ei, eu) sings its first vowel and moves to its second at the syllable's end (`glide`).
 */
export type Vowel = "a" | "e" | "i" | "o" | "u";

/** A consonant sound the engine makes (chip/vox-cons.ts). */
export type Cons = "k" | "t" | "p" | "g" | "d" | "b" | "s" | "ts" | "f" | "v" | "h" | "m" | "n" | "l" | "r" | "j";

export interface SungSyllable {
  vowel: Vowel;
  /** The diphthong's second vowel, reached at the syllable's end. */
  glide?: Vowel;
  onset: Cons[];
  coda: Cons[];
}

const VOWEL_OF: Record<string, Vowel> = { a: "a", e: "e", i: "i", o: "o", u: "u", y: "i", æ: "e", œ: "e", á: "a", é: "e", í: "i", ó: "o", ú: "u" };
const isV = (c: string | undefined) => !!c && c in VOWEL_OF;

/** The consonant letters of a cluster read as sounds (`next`: the letter after the cluster, for c and g). */
function sounds(letters: string, next: string | undefined): Cons[] {
  const out: Cons[] = [];
  for (let i = 0; i < letters.length; i++) {
    const c = letters[i];
    const after = letters[i + 1] ?? next;
    const soft = after === "e" || after === "i" || after === "y" || after === "æ" || after === "œ";
    if (c === "q") {
      out.push("k");
      if (letters[i + 1] === "u") i++;
      out.push("v");
    } else if (c === "c") {
      if (letters[i + 1] === "h") {
        out.push("k");
        i++;
      } else out.push(soft ? "ts" : "k");
    } else if (c === "x") out.push("k", "s");
    else if (c === "z") out.push("ts");
    else if (c === "t") {
      if (letters[i + 1] === "h") i++;
      out.push("t");
    } else if (c === "p" && letters[i + 1] === "h") {
      out.push("f");
      i++;
    } else if (c === "g") out.push("g");
    else if (c === "j") out.push("j");
    else if (c === "w") out.push("v");
    else if ("kpdbsfvhmnlr".includes(c)) out.push(c as Cons);
  }
  // A doubled letter sung once.
  return out.filter((s, k) => k === 0 || s !== out[k - 1]);
}

/**
 * A syllable as the edition writes it ("Ky", "ri", "e,", "lei", "son.", "Spi", "ri", "tu"), `next` the following syllable's text in
 * the same word (for a "ti" before a vowel, and c or g before its vowel), read as a singer sings it.
 */
export function sungSyllable(raw: string, next?: string): SungSyllable {
  const w = raw.toLowerCase().replace(/[^a-zæœáéíóúj]/g, "").replace(/ae/g, "æ").replace(/oe(?!$)/g, "œ");
  if (!w) return { vowel: "a", onset: [], coda: [] };
  let k = 0;
  while (k < w.length && !isV(w[k])) k++;
  // "qu" and "gu" before a vowel: the u is the consonant's.
  if ((w.slice(k - 1, k + 1) === "qu" || (w.slice(k - 1, k + 1) === "gu" && isV(w[k + 1]))) && isV(w[k + 1])) k++;
  if (k >= w.length) return { vowel: "a", onset: sounds(w, undefined), coda: [] };
  let onsetLetters = w.slice(0, k);
  // "ti" before a vowel (gratias, etiam): "tsi".
  const nextFirst = next?.toLowerCase().replace(/[^a-zæœ]/g, "")[0];
  let onset = sounds(onsetLetters, w[k]);
  if (onsetLetters.endsWith("t") && w[k] === "i" && w.length === k + 1 && isV(nextFirst) && onset[onset.length - 1] === "t") onset = [...onset.slice(0, -1), "ts"];
  if (onsetLetters === "") onsetLetters = "";
  // The nucleus: one vowel, or a diphthong (au, ei, eu) as a vowel and its glide.
  const v1 = VOWEL_OF[w[k]];
  let j = k + 1;
  let glide: Vowel | undefined;
  const pair = w.slice(k, k + 2);
  if (pair === "au" || pair === "ei" || pair === "eu") {
    glide = VOWEL_OF[w[k + 1]];
    j = k + 2;
  }
  // Any further vowel letters (a hiatus the edition did not split): ignored; the coda is the consonants after.
  while (j < w.length && isV(w[j])) j++;
  const coda = sounds(w.slice(j), nextFirst);
  return { vowel: v1, ...(glide ? { glide } : {}), onset, coda };
}

/** How long a consonant is sung, s (its part before the vowel). */
export const CONS_S: Record<Cons, number> = { k: 0.05, t: 0.045, p: 0.05, g: 0.045, d: 0.04, b: 0.045, s: 0.085, ts: 0.075, f: 0.075, v: 0.055, h: 0.06, m: 0.07, n: 0.065, l: 0.055, r: 0.045, j: 0.05 };

/** The time a syllable's onset takes before its vowel (s): its consonants', a cluster a little quicker than its parts. */
export const onsetSeconds = (cs: readonly Cons[]): number => (cs.length ? cs.reduce((a, c) => a + CONS_S[c], 0) * (cs.length > 1 ? 0.8 : 1) : 0);
