/** The worlds' pixel characters and the textures they stand on. Moved from stage-bg.ts (code audit, Phase 2, D1128); move only. */
import { type Pal, specks } from "./draw.ts";
import { hash } from "./kit.ts";

// D656: the characters.
export const IMP = [
  "..h......h..",
  "..hr....rh..",
  "...rrrrrr...",
  "..rrrrrrrd..",
  "..rYkrrYkd..",
  "..rrrrrrrd..",
  "...rwmwmd...",
  "....rrdd....",
  ".a.rrrrdd.a.",
  "..arrrrrdda.",
  "....rrrdd...",
  "....rr.dd..t",
  "...rr...dd.t",
  "..bb....bbt.",
] as const;
export const IMP_UP = [
  "a.h......h.a",
  "a.hr....rh.a",
  ".a.rrrrrr.a.",
  ".arrrrrrrda.",
  "..rYkrrYkd..",
  "..rrrrrrrd..",
  "...rwmwmd...",
  "....rrdd....",
  "...rrrrdd...",
  "...rrrrrd...",
  "....rrrdd...",
  "....rr.dd..t",
  "...rr...dd.t",
  "..bb....bbt.",
] as const;
export const IMP_PAL: Pal = { h: "#efe0b8", r: "#cf3a2e", d: "#86202a", Y: "#ffe85a", k: "#1a0006", w: "#ffffff", m: "#2a0006", a: "#cf3a2e", t: "#86202a", b: "#3a0a0e" };
export const BAT_A = ["b.....b", "bb.b.bb", "..bbb.."] as const;
export const BAT_B = ["...b...", ".bbbbb.", "b.....b"] as const;
export const MOURNER = [
  "..hhh..",
  ".hhhhh.",
  ".hfffh.",
  ".hfffh.",
  "hhhhhhh",
  "hhhhhhd",
  "hhhhhhd",
  "hhhhhhd",
  "hhhhhhd",
  "hhhhhhd",
  "hhhhhhd",
  "hhhhhdd",
  "hhhhhdd",
] as const;
export const KNEELER = [
  "..hhh..",
  ".hhhhh.",
  ".hfffh.",
  "hhhhhhd",
  "hhhhhhd",
  "hhhhhhd",
  "hhhhhhd",
  "hhhhhhhd",
].map((r) => r.slice(0, 7));
export const FAUST = [
  "...ccc...",
  "..ccccc..",
  "..sssss..",
  "..sksks..",
  "..swwws..",
  "...www...",
  "..rwwwr..",
  ".rrwwwrr.",
  ".rrrwrrd.",
  "rrrrrrrdd",
  "srrrrrrds",
  ".rrrrrdd.",
  ".rrrrrdd.",
  ".rrrrrdd.",
  ".rrrrrdd.",
  "rrrrrrddd",
  "rrrrrrddd",
  ".bb...bb.",
] as const;
export const FAUST_UP = [
  "s.......s",
  "s..ccc..s",
  "r.ccccc.r",
  "r.sssss.r",
  "r.sksks.r",
  "r.swwws.r",
  "rr.www.rd",
  ".rrwwwrd.",
  ".rrwwwrr.",
  ".rrrwrrd.",
  ".rrrrrdd.",
  ".rrrrrdd.",
  ".rrrrrdd.",
  ".rrrrrdd.",
  ".rrrrrdd.",
  "rrrrrrddd",
  "rrrrrrddd",
  ".bb...bb.",
] as const;
export const FAUST_PAL: Pal = { c: "#2a1a3a", s: "#e8c8a0", k: "#20101a", w: "#e8e4dc", r: "#6a2a30", d: "#40161c", b: "#1a0c0c" };
export const CROC = [
  "......gggggggggg..........",
  "ggg.gggggggggggggggggggg..",
  "gGggggggggggggggggggggggww",
  ".g..gg.........gg...gggg..",
] as const;
export const BOOK_A = ["pp.pp", "ppppp", ".c.c."] as const;
export const BOOK_B = [".....", "ppppp", "ccccc"] as const;

// D658: batch 1's characters.
export const SINGER = [
  "..hhh..",
  ".hhhhh.",
  ".hsssh.",
  "..sms..",
  "...s...",
  ".wwwww.",
  "rrrrrrd",
  "rrrrrrd",
  "srrrrds",
  ".rrrrd.",
  ".rrrrd.",
  ".rrrrd.",
  ".rrrrd.",
  ".rrrrd.",
  "..b.b..",
] as const;
export const HOOD = [
  "..rrr..",
  ".rrrrr.",
  "rrsssrr",
  "rrsksrr",
  "rrrsrrd",
  "rrrrrrd",
  ".rrrrd.",
  ".rwwwd.",
  ".rwwwd.",
  ".rrrrd.",
  "..l.l..",
  "..b.b..",
] as const;
export const HOOD_THROW = [
  "..rrr.s",
  ".rrrrrs",
  "rrsssrs",
  "rrsksr.",
  "rrrsrrd",
  "rrrrrrd",
  ".rrrrd.",
  ".rwwwd.",
  ".rwwwd.",
  ".rrrrd.",
  "..l.l..",
  "..b.b..",
] as const;
export const KID = [
  ".hhh.",
  ".sss.",
  ".sks.",
  "ccccc",
  "scccs",
  ".ccc.",
  ".ccc.",
  ".l.l.",
  ".b.b.",
] as const;
export const RAIDER = [
  "..ddd..",
  ".ddddd.",
  ".dkkkd.",
  ".ddddd.",
  "ddddddd",
  "sdddddd",
  "ddddddd",
  ".ddddd.",
  ".ddddd.",
  ".ddddd.",
  ".dd.dd.",
  ".b...b.",
] as const;
export const PILGRIM = [
  "..hhhhh..",
  "hhhhhhhhh",
  "...sss...",
  "...sss...",
  "..ccccc..",
  ".cccccdd.",
  ".cccccdd.",
  "scccccdd.",
  ".cccccdd.",
  ".cccccdd.",
  "..cccdd..",
  "..cccdd..",
  "..cc.dd..",
  "..b...b..",
] as const;
export const PILGRIM_B = [...PILGRIM.slice(0, 12), "...cdd...", "...bb...."] as const;
export const SPARROW = ["....bb.", "...bbky", "bbbbbb.", ".bwwb..", "..l.l.."] as const;
export const SPARROW_FLY = [".b...b.", "..b.b..", "bbbbbky", "..www..", "......."] as const;
export const HORSE_A = [
  "......r.........",
  ".....rrr........",
  ".....rrr.....hh.",
  "...hhhrhhhhhhhhh",
  "..hhhhhhhhhhhh..",
  ".thhhhhhhhhhh...",
  "t..hh.....hh....",
  "..h.h.....h.h...",
  ".h...h...h...h..",
] as const;
export const HORSE_B = [
  "......r.........",
  ".....rrr........",
  ".....rrr.....hh.",
  "...hhhrhhhhhhhhh",
  "..hhhhhhhhhhhh..",
  ".thhhhhhhhhhh...",
  "t...hh...hh.....",
  "....hh...hh.....",
  "...h.h...h.h....",
] as const;
/** Velvet: soft vertical folds. */
export function velvet(g: CanvasRenderingContext2D, s: number) {
  for (let x = 0; x < s; x++) {
    g.fillStyle = `rgba(0,0,0,${0.12 + 0.18 * (0.5 + 0.5 * Math.sin((x / s) * Math.PI * 4))})`;
    g.fillRect(x, 0, 1, s);
  }
  specks(["rgba(255,255,255,0.04)"], 30, 21)(g, s);
}
/** Grass: blades and specks. */
export function grass(g: CanvasRenderingContext2D, s: number) {
  specks(["rgba(0,0,0,0.18)", "rgba(255,255,200,0.08)", "rgba(20,60,20,0.25)"], 140, 31, 1, 2)(g, s);
}
/** Roof tiles: rows of scallops. */
export function tiles(g: CanvasRenderingContext2D, s: number) {
  for (let y = 0; y < s; y += 4) for (let x = (y / 4) % 2 ? 3 : 0; x < s; x += 6) {
    g.fillStyle = "rgba(0,0,0,0.25)";
    g.fillRect(x, y + 3, 6, 1);
    g.fillStyle = "rgba(255,200,170,0.08)";
    g.fillRect(x + 1, y, 4, 1);
  }
}

// D659: batch 2's characters.
export const SHEPHERDESS = [
  ".yyyyy.",
  "yyhhhyy",
  "..sss..",
  "..sks..",
  "...s...",
  ".wwwww.",
  "bwwwwwb",
  "swwwwws",
  ".bbbbb.",
  "bbbbbbb",
  "bbbbbbb",
  "bbbbbbb",
  "bbbbbbb",
  "..l.l..",
] as const;
export const LAMB = ["..ww...", "wwwwwkk", "wwwwwww", "wwwwww.", ".l..l.."] as const;
export const FISH = ["..ff..", "ffffkf", ".fffft", "..ff.."] as const;
export const PIERROT = [
  "..kkk..",
  ".wwwww.",
  ".wkwkw.",
  ".wwrww.",
  "rrrrrrr",
  ".rrrrr.",
  "wwwwwww",
  "wwwkwww",
  "swwwwws",
  ".wwkww.",
  ".wwwww.",
  ".wwwww.",
  ".ww.ww.",
  ".ww.ww.",
  ".kk.kk.",
] as const;
export const PIERROT_REACH = [
  "s.....s",
  "w.kkk.w",
  "wwwwwww",
  ".wkwkw.",
  ".wwrww.",
  "rrrrrrr",
  ".rrrrr.",
  ".wwwww.",
  ".wwkww.",
  ".wwwww.",
  ".wwkww.",
  ".wwwww.",
  ".ww.ww.",
  ".ww.ww.",
  ".kk.kk.",
] as const;
export const DIARIST = [
  "..hhh..",
  ".hhhhh.",
  ".hsssh.",
  ".hsksh.",
  "..sss..",
  ".ccccc.",
  "cccccc.",
  "cccccss",
  "ccccc..",
  ".cccc..",
] as const;
export const SLEEPER = [
  "sss.....",
  ".hhh....",
  ".hsss...",
  "..sks...",
  "wwwwwwss",
  "wwwwww..",
  ".wwwww..",
  ".wwwww..",
  ".wwwww..",
  ".wwwww..",
  ".wwwww..",
  ".wwwww..",
  "..s.s...",
] as const;
export const CAT_SIT = ["k...k..", "kk.kk..", "kykyk..", "kkkkk..", ".kkkk..", ".kkkkk.", ".kkkkkk", ".k.k..k"] as const;
export const CAT_STRETCH = ["......k...k", "......kkkkk", "k.....kykyk", "kkkkkkkkkk.", ".kkkkkkkk..", ".k.k...k.k."] as const;
export const CAT_SLEEP = ["...kk..", ".kkkkk.", "kkkkkkk", "kkkkkkk"] as const;
export const PUPPET_A = [
  "...hhh...",
  "...sss...",
  "...sks...",
  "....s....",
  "s.ccccc.s",
  ".cccccccc",
  "..ccccc..",
  "..ccccc..",
  "..dd.dd..",
  ".d.....d.",
  "b.......b",
] as const;
export const PUPPET_B = [
  "...hhh...",
  "s..sss..s",
  ".c.sks.c.",
  "..c.s.c..",
  "...ccc...",
  "..ccccc..",
  "..ccccc..",
  "..ccccc..",
  "...d.d...",
  "...d.d...",
  "...b.b...",
] as const;
export const BEARER = [
  "..ddd..",
  ".ddddd.",
  ".dsssd.",
  ".ddddd.",
  "ddddddd",
  "dddddds",
  "ddddddd",
  ".ddddd.",
  ".ddddd.",
  ".ddddd.",
  ".ddddd.",
  ".dd.dd.",
] as const;
/** Water caustics: soft bright threads. */
export function caustic(g: CanvasRenderingContext2D, s: number) {
  g.strokeStyle = "rgba(200,255,250,0.12)";
  for (let i = 0; i < 6; i++) {
    g.beginPath();
    g.moveTo(0, hash(i) * s);
    g.bezierCurveTo(s * 0.3, hash(i + 1) * s, s * 0.7, hash(i + 2) * s, s, hash(i) * s);
    g.stroke();
  }
}
/** Cobbles: offset rows of small stones. */
export function cobbles(g: CanvasRenderingContext2D, s: number) {
  g.fillStyle = "rgba(255,255,255,0.05)";
  for (let y = 0; y < s; y += 4) for (let x = (y / 4) % 2 ? 3 : 0; x < s; x += 6) g.fillRect(x, y, 5, 3);
}
/** Wallpaper: a small repeating sprig. */
export function wallpaper(g: CanvasRenderingContext2D, s: number) {
  for (let y = 0; y < s; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < s; x += 8) {
    g.fillStyle = "rgba(255,220,180,0.08)";
    g.fillRect(x, y, 1, 3);
    g.fillRect(x - 1, y + 1, 3, 1);
  }
}

// D660: batch 3's characters.
export const ORGANIST = [
  "..hhh..",
  ".hhhhh.",
  ".hhhhh.",
  "..hhh..",
  ".ccccc.",
  "ccccccc",
  "ccccccc",
  "ccccccc",
  "cccccccc",
  "bbbbbbbb",
] as const;
export const PERSON = [
  "..hhh..",
  ".hsssh.",
  "..sss..",
  ".ccccc.",
  "ccccccc",
  "scccccs",
  ".ccccc.",
  ".ccccc.",
  ".dd.dd.",
  ".dd.dd.",
  ".b...b.",
] as const;
export const SEATED = ["..hhh..", ".hsssh.", "..sss..", ".ccccc.", "ccccccc", "scccccs", "ccccccc", "bbbbbbb"] as const;
export const BFLY_A = ["ww.ww", "wwbww", ".wbw.", "ww.ww"] as const;
export const BFLY_B = ["..w..", ".wbw.", "..b..", "..w.."] as const;
export const DANCER = [
  "..hhh..",
  ".hmmmh.",
  ".hsssh.",
  "..sss..",
  ".ggggg.",
  "sgggggs",
  "..ggg..",
  ".ggggg.",
  ".ggggg.",
  "ggggggg",
  "ggggggg",
  "ggggggg",
  "ggggggg",
] as const;
export const PARTNER = [
  "..hhh..",
  ".hmmmh.",
  ".hsssh.",
  "..sss..",
  ".kwwwk.",
  "skkwkks",
  ".kkkkk.",
  ".kkkkk.",
  ".kk.kk.",
  ".kk.kk.",
  ".kk.kk.",
  ".kk.kk.",
  ".bb.bb.",
] as const;
export const SISTER = [
  "..hhh..",
  ".hhhhh.",
  ".hsssh.",
  ".hsksh.",
  "..sss..",
  ".ddddd.",
  "sdddddsx",
  ".ddddd.",
  "ddddddd",
  "ddddddd",
  "ddddddd",
  "ddddddd",
  "..b.b..",
].map((r) => r.slice(0, 7));
export const HOPPER = [
  "h.hhh.h",
  "h.hhh.h",
  "..sss..",
  "..sks..",
  ".ccccc.",
  "sccccc.",
  ".ccccc.",
  "ccccccc",
  "..l.l..",
  "..l.l..",
  "..b.b..",
] as const;
export const HOPPER_UP = [
  "h.hhh.h",
  "h.hhh.h",
  "s.sss.s",
  ".ssks.s",
  ".ccccc.",
  ".ccccc.",
  ".ccccc.",
  "ccccccc",
  "..l....",
  "..l.ll.",
  "..b....",
] as const;
export const PIGEON = ["..gg..", ".ggkg.", "gggggy", ".ggg..", "..l..."] as const;
/** Panelling: wood grain in vertical boards. */
export function panels(g: CanvasRenderingContext2D, s: number) {
  for (let x = 0; x < s; x += 8) {
    g.fillStyle = "rgba(0,0,0,0.25)";
    g.fillRect(x, 0, 1, s);
    g.fillStyle = "rgba(255,220,170,0.06)";
    g.fillRect(x + 1, 0, 1, s);
  }
  specks(["rgba(0,0,0,0.12)", "rgba(255,220,170,0.05)"], 60, 41, 1, 3)(g, s);
}
/** Parquet: a herringbone of short boards. */
export function parquet(g: CanvasRenderingContext2D, s: number) {
  for (let y = 0; y < s; y += 4) for (let x = (y / 4) % 2 ? 4 : 0; x < s; x += 8) {
    g.fillStyle = (x + y) % 16 ? "rgba(0,0,0,0.15)" : "rgba(255,220,170,0.06)";
    g.fillRect(x, y, 7, 3);
  }
}

// D661: batch 4's characters.
export const FIDDLER = [
  "..hhh....",
  ".hsssh...",
  "..sks..ww",
  "..sss.wf.",
  ".cccccf..",
  "ccccccs..",
  "scccccc..",
  ".ccccc...",
  ".dd.dd...",
  ".dd.dd...",
  ".b...b...",
] as const;
export const BABY = ["..sss..", ".sksks.", "..sss..", "wwwwwww"] as const;
export const BABY_SLEEP = ["..sss..", ".sssss.", "..sss..", "wwwwwww"] as const;

// D662: the chess pieces (x the body, d its shade).
export const CHESS: Record<string, readonly string[]> = {
  p: ["..x..", ".xxd.", "..x..", ".xxd.", ".xxd.", "xxxxd", "xxxxd"],
  r: ["x.x.x", "xxxxd", ".xxd.", ".xxd.", ".xxd.", ".xxd.", "xxxxd", "xxxxd"],
  n: ["...x..", "..xxx.", ".xxxxd", "xxx.xd", "...xxd", "..xxxd", ".xxxxd", "xxxxxd"],
  b: ["..x..", ".xxd.", ".x.d.", ".xxd.", "..x..", ".xxd.", "xxxxd", "xxxxd"],
  q: ["x.x.x", "xxxxd", ".xxd.", "..x..", ".xxd.", ".xxd.", ".xxd.", "xxxxd", "xxxxd"],
  k: ["..x..", ".xxd.", "..x..", ".xxd.", ".xxd.", ".xxd.", ".xxd.", "xxxxd", "xxxxd"],
};
/** I/16's game: the white knight's tour of captures (Warnsdorff from b1), the squares kept clear of the other pieces. */
export const KNIGHT_PATH: [number, number][] = (() => {
  const busy = new Set(["4,0", "0,0", "7,0", "5,1", "6,1", "7,1", "4,7", "2,1"]);
  const moves = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  const seen = new Set<string>(["1,0"]);
  const path: [number, number][] = [[1, 0]];
  const ok = (c: number, r: number) => c >= 0 && c < 8 && r >= 0 && r < 8 && !busy.has(`${c},${r}`) && !seen.has(`${c},${r}`);
  const deg = (c: number, r: number) => moves.filter(([dc, dr]) => ok(c + dc, r + dr)).length;
  for (let i = 0; i < 20; i++) {
    const [c, r] = path[path.length - 1];
    const next = moves.map(([dc, dr]) => [c + dc, r + dr] as [number, number]).filter(([a, b]) => ok(a, b)).sort((a, b) => deg(a[0], a[1]) - deg(b[0], b[1]) || b[1] - a[1])[0];
    if (!next) break;
    seen.add(`${next[0]},${next[1]}`);
    path.push(next);
  }
  return path;
})();

// D662: the new art's characters.
export const TRUMPETER = ["..hhh..", ".hsssh.", "..sss..", ".ttttt.", "sttttts", ".ttttt.", ".ttttt.", ".tt.tt.", ".tt.tt.", ".b...b."] as const;
export const RIDER = [
  "...hhh...",
  "...hss...",
  "....j....",
  "...jjjs..",
  "..jjj..s.",
  "...jj....",
  "...ll....",
  "..l..l...",
] as const;
export const COMIC = [
  ".hhhhh.",
  "hhhhhhh",
  ".sssss.",
  ".sksks.",
  ".sssss.",
  "..sss..",
  ".kwwwk.",
  "skkwkks",
  ".kkkkk.",
  ".kkkkk.",
  ".kk.kk.",
  ".kk.kk.",
  "bbb.bbb",
] as const;
export const CROOK = [
  "..hhhh.",
  ".hhhhhh",
  "..sss..",
  "..sks..",
  ".ccccc.",
  "ccccccc",
  "sccccc.",
  "ccccccc",
  ".ccccc.",
  ".cc.cc.",
  ".cc.cc.",
  ".bb.bb.",
] as const;

// D663: the pilots' characters.
export const RUNNER_A = ["..hh.", "..ss.", ".jjjs", "sjjj.", "..jj.", ".l..l", "l...."] as const;
export const RUNNER_B = ["..hh.", "..ss.", "sjjj.", ".jjjs", "..jj.", "..ll.", "..l.."] as const;
