// After the Atlas LISTEN build (vite.atlas-listen.config.ts): the page renamed index.html (the Atlas's LISTEN tab opens listen/index.html).
import fs from "node:fs";
const d = process.argv[2] || "docs/catalogue/atlas/listen";
fs.renameSync(`${d}/atlas-listen.html`, `${d}/index.html`);
