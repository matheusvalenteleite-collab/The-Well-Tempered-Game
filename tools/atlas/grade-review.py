#!/usr/bin/env python3
"""Instrument review (D1933-D1937): writes docs/catalogue/atlas/review-notes.json, the Atlas's Quality,
Justification and Merits-improvement columns, from three sources: review.json (provenance, specs,
prominence, decision rows), measurements.json (tools/atlas/measure-samples.py) and the reviewer's grades
below (GRADES: the judgement, with what it rests on). Rerun after new measurements, then `npm run atlas`.
Grades: A = fit for its seat as it is; B = sound but limited (stretch, one layer, a flaw a player may hear);
C = a flaw most players will hear in its main use, or no evidence it was ever chosen; D = replace or retire.
"ear" = the grade rests partly on judgement only the owner's listening can settle (sessions cannot hear)."""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
A = os.path.join(ROOT, "docs", "catalogue", "atlas")
review = json.load(open(os.path.join(A, "review.json")))
meas = json.load(open(os.path.join(A, "measurements.json")))["folders"]

# Row id → (grade, ear?, merits improvement?, what to do (with cost), extra note on the evidence).
# Cost: S = an hour or two of a Sonnet session; M = a session-day with a listening page; L = several days.
G = {
  # ---- the two that carry the game (prominence weight 1932 and 986) ----
  "orgPrincipal": ("B", True, True, "Most prominent sound in the game (the organ manuals of 280+ pieces). Synthesised stops (D349, D423); the recorded VCSL organ exists (pipeOrgan) but carries few pieces. Next step: A/B the synthesised plenum against pipeOrgan on 3 organ chorales and a trio sonata (M), and measure onset/chiff consistency across the compass. Do not replace without the owner's ear.", "Synthesised: no artefacts to measure; idiom by design (registration as an organist draws it, D322/D349)."),
  "harpsichord": ("B", True, True, "Samples are clean (below). What limits it is the instrument model, not the recording: one recorded 8′ choir; the second 8′ and the 4′ are the same choir retuned from the neighbouring key (registration.ts D322), no plucking-point or quill variety, no round-robins (a repeated note is the identical waveform), flat levels (correct for a harpsichord). Work, in order: (1) a second recorded choir and a real 4′ from a CC0/CC-BY multi-stop harpsichord (L, 10-15 MB more on phones unless the 8′ set is thinned), (2) 2-3 round-robins per key from the same set (M), (3) the articulation and timing work in INSTRUMENT-REVIEW.md §W1 (M, a listening page). Tuning is already period (Werckmeister III at a = 415, instrument-tuning.ts).", "VCSL Harpsi4, CC0. 57 keys, one per semitone A1-F6; median pitch error 3 c (worst 9 c); onset 0.5 ms; harmonic-to-noise 18 dB; nothing clipped or late; full bandwidth (−60 dB at 15.5 kHz). Release (key-up) samples present."),
  "orgPedal": ("B", True, False, "Synthesised pedal (Subbass 16′ / Octavbass 8′, D423 lightened). Keep; check its loudness against each band's bass (§Loudness), S.", "Synthesised; D423 measured and lightened the 16′."),
  # ---- strings ----
  "cello": ("B", True, True, "34 pitches, close sampling (gap 2), clean onsets. Two notes are 17-38 c off (listed below): retune those files or add per-sample corrections (S, a pure tuning fix, still needs a listening check). One layer: no bow-pressure change; an mf/f layer from the same or a CC0 section set (M).", "Freesound flcellogrl, CC BY 3.0 (credit required: check the credits page carries it)."),
  "violaSus": ("B", True, True, "13 pitches for its whole range (gap 4 semitones): notes are stretched up to two semitones, which shifts formants (a viola sounding like a cello or a violin). Fill the gaps from the same VSCO2 CE set (it has more pitches; M, about +0.5 MB).", "VSCO2 CE, CC0. Pitch 1 c median, clean."),
  "violin": ("C", True, True, "Only 11 pitches across the range (gap 5 semitones): every note is stretched up to ±2.5 semitones; E5 sits 18 c sharp. It leads 117-weight worth of pieces. Replace with a denser CC0/CC-BY set (VSCO2 CE solo violin, or TinySOL violin already in the game as violinSolo, which has 17 pitches and three dynamics) and A/B (M).", "VSO2 (tonejs), CC BY 3.0."),
  "violaSolo": ("A", True, False, "TinySOL viola, close sampling (gap 2), three dynamics in sister folders (Pp, Ff); the Pp folder has 12 late onsets (>60 ms; a slow bow): trim or offset those (S).", "TinySOL, CC BY 4.0."),
  "violinSolo": ("B", True, True, "17 pitches, three dynamics; HNR 18 dB (bow noise, natural). Candidate to replace `violin` (see there).", "TinySOL, CC BY 4.0."),
  "celloSolo": ("B", True, False, "14 pitches, three dynamics. Keep.", "TinySOL, CC BY 4.0."),
  "celloPizz": ("B", False, False, "Pizzicato section, two layers; keep.", ""),
  "celloStac": ("C", False, False, "No decision row found; keep only if a band uses it (developer status).", ""),
  "violaPizz": ("C", False, False, "No decision row found; developer status; retire with its siblings unless a band adopts it.", ""),
  "violaStac": ("C", False, False, "No decision row found; developer status.", ""),
  "violinPizz": ("C", False, False, "No decision row found; developer status.", ""),
  "violinStac": ("B", False, False, "Used by D512 for short bow strokes; keep.", ""),
  # ---- keyboards ----
  "grand": ("A", False, False, "Salamander, two layers, 44 pitches; two notes 20+ c off (listed): per-sample correction (S). Piano is not a Bach-period instrument; it is a player's choice, so its quality matters less here.", "Salamander V3, CC BY 3.0."),
  "pipeOrgan": ("A", True, True, "Recorded VCSL organ, clean (1 c). Candidate to carry more of the organ repertoire (see orgPrincipal).", "VCSL, CC0."),
  "pipePedal": ("B", False, False, "Recorded pedal; HNR 7.6 dB is the wind noise of real pipes, not a defect. Keep.", "VCSL, CC0."),
  # ---- winds ----
  "flute": ("B", True, True, "10 pitches (gap 5) and two late onsets (≥60 ms: the note sounds after the beat). Trim onsets (S); replace with a denser set when the traverso project lands (D1588/9).", "VSO2, CC BY 3.0."),
  "altoFlute": ("C", True, True, "Pitch scattered: 8 of 12 files more than 15 c off, spread ±17 c (a per-sample error, not one offset); 3 late onsets. Per-sample tuning correction plus onset trim (S), or replace.", "Iowa MIS: free use, no formal licence."),
  "bassoon": ("C", True, True, "Only 7 pitches (gap 7 semitones: up to 3.5 semitones of stretch) and 4 late onsets (median 83 ms). The Iowa trioBassoon set (40 files, gap 2, clean) already in the game is better in every measure: point this sound at it (S) and A/B.", "VSO2, CC BY 3.0."),
  "trioBassoon": ("A", False, False, "Iowa, 40 files, 0.7 c, three articulations (Mf, Short). Keep.", "Iowa MIS: free use, no formal licence (see §Licences)."),
  "trioOboe": ("A", False, False, "Iowa, 0.4 c, gap 1, three articulations. Keep.", "Iowa MIS: free use, no formal licence."),
  "oboeSolo": ("B", False, False, "TinySOL oboe, 11 pitches; keep.", "TinySOL, CC BY 4.0."),
  "oboe": ("C", False, True, "9 pitches (gap 5); the trio oboe is better: retire or merge into trioOboe (S).", "CC0."),
  "clarinet": ("C", False, False, "Weight 0, 5 late onsets (median 54 ms). Parked with the accordion (D1265); retire unless a band adopts it.", ""),
  "horn": ("D", False, False, "Weight 0, hidden, 10 pitches with a 14-semitone gap. Retire (brassHorn replaces it).", ""),
  "sax": ("B", False, False, "Karoryfer, clean (0.2 c). Keep for the jazz bands.", "CC BY 3.0."),
  # ---- brass (Iowa) ----
  "brassTrumpet": ("B", True, False, "Iowa, gap 3, a 7 c offset (Iowa's reference pitch); the P layer has 3 late onsets. Keep.", "Iowa MIS: free use."),
  "brassTrumpetMf": ("B", False, False, "Layer of brassTrumpet; keep.", "Iowa MIS: free use."),
  "brassTrumpetMute": ("B", False, False, "Keep.", "VSCO2 CE, CC0."),
  "brassBass": ("C", True, True, "Two files 20-28 c off; its P layer (brassBassP) has 9 of 12 onsets late (median 72 ms): in a bass that drags the band. Trim and retune (S).", "Iowa MIS: free use."),
  "brassHorn": ("C", True, True, "Pitch spread ±17 c (4 files >15 c, one 48 c): per-sample correction (S).", "Iowa MIS: free use."),
  "brassTrombone": ("C", True, True, "3 files >15 c (worst 27 c); P layer 6 late onsets. Retune and trim (S).", "Iowa MIS: free use."),
  "brassTromboneMf": ("B", False, False, "Layer; keep.", "Iowa MIS: free use."),
  # ---- plucked ----
  "cleanGuitar": ("B", False, False, "16 pitches (gap 4), a 10 c offset. Keep; one global detune would fix the offset (S).", "CC0."),
  "guitar": ("B", False, False, "Keep.", "CC BY 3.0."),
  "eguitar": ("A", False, False, "Keep.", "CC BY 3.0."),
  "bossaGuitar": ("C", True, True, "The whole set sits 21 c flat (35 of 42 files beyond 15 c, spread ±7 c): one global correction of +21 c fixes it (S, a tuning fix; play it to the owner once).", "Iowa MIS: free use."),
  "cvGuitar": ("C", False, False, "Hidden; cvGuitarLow 16 c sharp on average with 18 files >15 c. Fix only if the hidden sound returns.", "CC BY 3.0."),
  "cvGuitarLow": ("C", False, False, "As cvGuitar.", "CC BY 3.0."),
  "harp": ("B", True, True, "22 files (gap 5), 3 files 15-30 c off; a harp never slides (D1108): check the slide tables exclude it (S).", "VSO2, CC BY 3.0."),
  "rickBass": ("B", False, False, "Keep.", "CC0."),
  "jazzBass": ("B", False, False, "Close sampling (gap 1); 3 files >15 c and one onset of 422 ms in the Hard layer: trim (S).", "Iowa? see source text: confirm the licence."),
  "jazzVibes": ("A", False, False, "+10 c throughout, spread 0.6 c: vibraphones are tuned to A = 442, so this is the instrument, not an error. Keep.", "Iowa MIS: free use."),
  # ---- voices ----
  "soloSoprano": ("A", True, False, "1 c, gap 1. Keep.", "CC BY 4.0."),
  "soloAlto": ("A", True, False, "Keep.", "CC BY 4.0."),
  "soloTenor": ("A", True, False, "Keep.", "CC BY 4.0."),
  "soloBass": ("A", True, False, "Keep; no decision row found for the bass singer itself (it came with the SOLO VOICES set, D358/D1178).", "CC BY 4.0."),
  "timpLoud": ("B", False, False, "Pitch reading is not meaningful for timpani (ignore the cents). Mis-filed as family 'voice' in the Atlas: correct the family to percussion.", "CC0."),
}
G["traverso"] = ("C", True, True, "The period-flute project (D1280, D1286, D1588-9): synthesised, hidden. A recorded traverso (none CC0 found yet) would serve the flute repertoire better than the modern VSO2 flute; keep hidden until a set is found (L).", "Synthesised.")
G["organFlute"] = ("C", False, False, "Hidden, weight 0; superseded by orgFlute in the registration. Retire (S).", "Synthesised.")
for v in ["accBass", "accClar"]:
  G[v] = ("C", True, False, "Parked by the owner with the accordion (D1263, D1265): leave parked, do not retire without asking.", "Synthesised.")
for v in ["voxAlt_a", "voxBas_a", "voxSop_a", "voxTen_a"]:
  G[v] = ("B", True, False, "Vowel sets for the choir (offered/hidden); pitch 1-3 c, clean. Keep while a choir sound uses them; else retire with the choir (saves ~12 MB across 20 vowel folders).", "CC BY 4.0.")
for v in ["voxChoirA_a", "voxChoirB_a", "voxChoirS_a", "voxChoirT_a"]:
  G[v] = ("B", True, False, "Choir vowels; licence reads 'see source text': confirm it before any wider release. Weight 0.", "Licence to confirm.")

SYN = {  # synthesised rows not above: (grade, merits, note)
  "organ": ("B", False, "Synthesised organ stop; part of the registration (D349). Keep."),
  "retro": ("B", False, "Retro / chip voice; free to be anything (D1108). Quality is the owner's taste; no measurement applies."),
  "dev": ("C", False, "Developer-only sound with no decision row: decide keep or retire when its family is next touched."),
  "hidden": ("D", False, "Hidden and unused (weight 0): retire to cut code and picker clutter."),
}

def folders_for(row):
  w = (row["provenance"].get("where") or "").split("/")
  base = w[2] if len(w) > 2 else None
  if not base or base not in meas: return []
  own = {r["provenance"].get("where", "").split("/")[2] for r in review["rows"] if len((r["provenance"].get("where") or "").split("/")) > 2}
  layer = ("P", "Mf", "Ff", "Pp", "Soft", "Hard", "Short")  # dynamic and articulation layers; key-up releases (…Rel) carry no pitch
  return [base] + sorted(f for f in meas if f != base and f.startswith(base) and f[len(base):] in layer and f not in own)

def evidence(row):
  out = []
  for f in folders_for(row):
    s = meas[f]["summary"]
    bits = [f"{f}/: {s['files']} files", f"widest gap {s['maxGapSemis']} semitones" if s["maxGapSemis"] is not None else None,
            f"pitch error median {s['medianAbsCents']} c (worst {s['worstCents']} c)" if s["medianAbsCents"] is not None else None,
            f"{len(s['over15c'])} >15 c ({', '.join(s['over15c'][:4])}{'…' if len(s['over15c']) > 4 else ''})" if s["over15c"] else None,
            f"onset median {s['medianOnsetMs']} ms" + (f", {len(s['lateOnsets'])} late >60 ms" if s["lateOnsets"] else ""),
            f"harmonic-to-noise {s['medianHnrDb']} dB" if s["medianHnrDb"] is not None else None,
            f"{len(s['clippedFiles'])} clipped" if s["clippedFiles"] else None]
    out.append("; ".join(b for b in bits if b))
  return " | ".join(out)

notes = {}
for r in review["rows"]:
  rid, kind, w = r["id"], r["kind"], r["prominence"]["weight"]
  ds = [x["d"] for x in r["reasons"]]
  status = {s["status"] for s in r["sounds"]}
  just = ("Decision rows naming it: " + "; ".join(f"{x['d']} ({x['what'][:70].strip().rstrip('.:')})" for x in r["reasons"]) + "." if ds else "No decision row found: nothing in the log says why it was chosen.")
  if rid in G:
    q, ear, merits, what, ev = G[rid]
  elif kind == "synthesized":
    if status <= {"hidden"} or (w == 0 and "hidden" in status): k = "hidden"
    elif status <= {"developer"} and not ds: k = "dev"
    elif r["family"] == "organ": k = "organ"
    else: k = "retro"
    q, merits, what = SYN[k]; ear, ev = True, "Synthesised: judged by idiom and by whether a decision chose it."
    if not ds and k == "retro": q = "C"; what = "No decision row found. " + what
  else:
    q, ear, merits, what, ev = ("B", True, False, "Not reviewed individually.", "")
  m = evidence(r) if kind == "recorded" else ""
  notes[rid] = {
    "quality": q + (" (ear)" if ear else ""),
    "merits": "yes" if merits else "no",
    "justification": just,
    "improvement": what,
    "evidence": " ".join(x for x in [ev, m] if x).strip(),
  }

dst = os.path.join(A, "review-notes.json")
json.dump(notes, open(dst, "w"), indent=1, ensure_ascii=False)
from collections import Counter
print(len(notes), Counter(n["quality"][0] for n in notes.values()), sum(n["merits"] == "yes" for n in notes.values()))
