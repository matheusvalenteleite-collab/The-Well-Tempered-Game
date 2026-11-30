// multiset of top-level statement texts (no imports/re-exports, 'export ' stripped, whitespace-trimmed)
const ts = require(process.cwd() + '/node_modules/typescript'); const fs = require('fs');
const out = [];
for (const f of process.argv.slice(2)) { const sf = ts.createSourceFile(f, fs.readFileSync(f, 'utf8'), 99, true);
  for (const s of sf.statements) { if (ts.isImportDeclaration(s) || (ts.isExportDeclaration(s))) continue;
    out.push(s.getFullText(sf).replace(/^\s+/, '').replace(/(^|\n)(\s*)export /, '$1$2').trim()); } }
console.log(JSON.stringify(out.sort()));
