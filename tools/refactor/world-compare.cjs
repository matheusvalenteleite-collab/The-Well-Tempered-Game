const ts = require(process.cwd() + '/node_modules/typescript'); const fs = require('fs');
const strip = (t) => t.replace(/\s+/g, '');
const o = ts.createSourceFile('o.ts', fs.readFileSync(process.argv[2], 'utf8'), 99, true);
let bad = 0, n = 0;
for (const s of o.statements) if (s.declarationList) for (const d of s.declarationList.declarations) if (d.name.getText() === 'WORLDS')
  for (const p of d.initializer.properties) {
    const k = p.name.getText(); n++;
    const nf = ts.createSourceFile('n.ts', fs.readFileSync(`src/touch/stage/worlds/${k}.ts`, 'utf8'), 99, true);
    const st = nf.statements.find((x) => x.declarationList && x.declarationList.declarations[0].name.getText() === k);
    const lead = (sf, node) => strip(sf.text.slice(node.getFullStart(), node.getStart()).replace(/^,/, ''));
    if (strip(st.declarationList.declarations[0].initializer.getText(nf)) !== strip(p.initializer.getText(o)) || lead(nf, st) !== lead(o, p)) { bad++; console.log('DIFF', k); }
  }
console.log(n, 'worlds,', bad, 'differ');
