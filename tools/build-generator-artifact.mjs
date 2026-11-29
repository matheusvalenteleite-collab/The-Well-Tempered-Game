// Inline the generator page's Vite build (vite.generator.config.ts, into dist/generator) into one HTML body
// fragment, and gather the recorded instruments it uses beside it (dist/generator-artifact/samples/<set>/pack.mp3),
// to publish as the page's files. Usage: node tools/sample-manifest.mjs && npx vite build -c vite.generator.config.ts
// && node tools/build-generator-artifact.mjs <dir>
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
const out = process.argv[2];
if (!out) throw new Error("usage: node tools/build-generator-artifact.mjs <dir>");
const dir = "dist/generator/assets";
const files = readdirSync(dir);
const js = files.filter((f) => f.endsWith(".js"));
const css = files.filter((f) => f.endsWith(".css"));
if (js.length !== 1 || css.length !== 1) throw new Error(`expected one js and one css asset, got ${files.join(", ")}`);
const script = readFileSync(`${dir}/${js[0]}`, "utf8").replaceAll("</script", "<\\/script");
let style = readFileSync(`${dir}/${css[0]}`, "utf8").replaceAll("</style", "<\\/style");
// the fonts' stylesheet as a link (an @import inside an inline style may be dropped)
const fonts = /@import\s*(?:url\()?["']?(https:\/\/fonts\.googleapis\.com\/[^"')]+)["']?\)?;?/.exec(style);
style = style.replace(/@import\s*(?:url\([^)]*\)|"[^"]*"|'[^']*');?/g, "");
mkdirSync(out, { recursive: true });
writeFileSync(
  `${out}/index.html`,
  `<title>Bach Generators</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n${fonts ? `<link rel="stylesheet" href="${fonts[1]}">\n` : ""}<style>${style}</style>\n<div id="root"></div>\n<script type="module">${script}</script>\n`,
);
// the recorded sets the page's instruments use (src/generator/sound.ts)
for (const set of ["organ", "harmonium", "choirAahs", "oboe", "bassoon"]) {
  mkdirSync(`${out}/samples/${set}`, { recursive: true });
  copyFileSync(`public/samples/${set}/pack.mp3`, `${out}/samples/${set}/pack.mp3`);
}
console.log(`wrote ${out}`);
