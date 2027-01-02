/**
 * D351: the word on a MORE BACH or CHORALES piece's picture, after its key (emblem.ts keyLabel), in the
 * language of Bach's own title pages as the WTC's PRAELUDIUM and FUGA are (the owner: the concerto cards
 * still said "· FUGA"; "change to what is most appropriate"):
 *   - a fugue keeps FUGA (the Contrapuncti, the unfinished fugue, BWV 1061's finale, the motet's fugue);
 *   - the Art of Fugue's canons CANON; the Musical Offering's ricercars RICERCAR;
 *   - the Inventions INVENTIO and the Sinfonias SINFONIA (Bach's own words in the 1723 fair copy);
 *   - a concerto movement its tempo word, as written (ALLEGRO, ADAGIO, LARGO, VIVACE, PRESTO, ANDANTE,
 *     LARGHETTO, SICILIANO/SICILIANA: "ALLA SICILIANA" by its noun; one word, the qualifiers left to the
 *     title: "ADAGIO E PIANO SEMPRE" ADAGIO);
 *   - the motet's double-choir opening MOTETTE; the cantata's numbers ARIA; a chorale CHORAL.
 */
import type { TouchFugue } from "../touch/fugue.ts";

/** The words a concerto movement's title may start with (after its numeral and an editor's parenthesis). */
const TEMPO_WORDS = ["ALLEGRO", "ADAGIO", "LARGO", "LARGHETTO", "VIVACE", "PRESTO", "ANDANTE", "SICILIANO", "SICILIANA", "FUGA"];

export function pieceWord(f: Pick<TouchFugue, "id" | "kind" | "collection" | "short" | "title">): string {
  if (f.kind === "prelude") return "PRAELUDIUM";
  switch (f.collection) {
    case "chorale":
      return "CHORAL";
    case "aof":
      return /^bwv1080-c\d\d$/.test(f.id) ? "CANON" : "FUGA";
    case "mo":
      // D964: the Offering whole: its ricercars, the Fuga canonica, its canons, the sonata's movements (their tempo word).
      if (/ric\d$/.test(f.id)) return "RICERCAR";
      if (f.id === "bwv1079-4") return "FUGA";
      if (/-8[a-d]$/.test(f.id)) return (f.title.toUpperCase().match(/\b(LARGO|ALLEGRO|ANDANTE)\b/)?.[1] ?? "SONATA");
      return "CANON";
    case "inv":
      return "INVENTIO";
    case "sin":
      return "SINFONIA";
    case "goldberg":
      // D2107: the print's own headings ("Aria", "Variatio 1.").
      return f.id === "bwv988-00" ? "ARIA" : "VARIATIO";
    case "motet":
      return /fugue/i.test(f.title) ? "FUGA" : "MOTETTE";
    case "keyboard":
      // D1117: the Passacaglia and Fugue opens with its passacaglia.
      return f.id === "bwv582" ? "PASSACAGLIA" : "FUGA";
    case "orgel":
    case "leipzig":
    case "ochorale":
      // D1114: the Orgelbüchlein's chorale preludes (Bach's own heading in the autograph names each by its hymn).
      return "CHORAL";
    case "schuebler":
      // D1120: the Schübler Chorales (Bach's print: "Sechs Choräle von verschiedener Art").
      return "CHORAL";
    case "cu3":
      // D1144: Clavier-Übung III: the St Anne prelude (Bach's heading "Praeludium pro Organo pleno") PRAELUDIUM, its fugue FUGA; D1143: the chorale
      // preludes CHORAL (Bach's title page: "verschiedene Vorspiele über die Catechismus- und andere Gesaenge").
      return f.short === "PRELUDE" ? "PRAELUDIUM" : f.id === "bwv552-2" ? "FUGA" : "CHORAL";
    case "ofugue":
      // D1155: the organ fugues.
      return "FUGA";
    case "little":
      // D1101: LITTLE PRELUDES.
      return "PRAELUDIUM";
    case "mass":
      // D1089: the Mass in B minor: Kyrie II is a fugue.
      return "FUGA";
    case "cantata":
      return "ARIA";
    case "concerto":
    case "hconcerto": {
      // "BWV 1052 · I. ALLEGRO", "CONCERTO · II. LARGO MA NON TANTO", "BWV 1063 · II. ALLA SICILIANA", "BWV 1054 · I. (ALLEGRO)".
      const mv = (f.short ?? f.title).toUpperCase().match(/\b[IV]+\.\s*\(?([^)·]*)/)?.[1] ?? "";
      const word = mv.split(/\s+/).find((w) => TEMPO_WORDS.includes(w));
      return word ?? "CONCERTO";
    }
    default:
      return "FUGA";
  }
}
