const ts = require(process.cwd() + '/node_modules/typescript'); const fs = require('fs');
const [orig, cls, ...files] = process.argv.slice(2);
const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:"'])\/\/[^\n]*/g, '$1').replace(/\s+/g, '');
const o = ts.createSourceFile('o.ts', fs.readFileSync(orig, 'utf8'), 99, true);
const k = o.statements.find((s) => ts.isClassDeclaration(s) && s.name.text === cls);
const om = new Map(k.members.filter((m) => ts.isMethodDeclaration(m)).map((m) => [m.name.getText(o), m]));
let n = 0, bad = 0;
for (const f of files) { const sf = ts.createSourceFile(f, fs.readFileSync(f, 'utf8'), 99, true);
  for (const s of sf.statements) if (ts.isFunctionDeclaration(s) && om.has(s.name.text)) { n++; const m = om.get(s.name.text);
    const a = strip(m.body.getText(o).replace(/\bthis\b/g, 'self')), b = strip(s.body.getText(sf));
    const pa = strip(m.parameters.map((p) => p.getText(o)).join(',')), pb = strip(s.parameters.slice(1).map((p) => p.getText(sf)).join(','));
    const ra = m.type ? strip(m.type.getText(o)) : '', rb = s.type ? strip(s.type.getText(sf)) : '';
    if (a !== b || pa !== pb || ra !== rb) { bad++; let i = 0; while (a[i] === b[i]) i++; console.log('DIFF', s.name.text, a === b ? '' : a.slice(i - 40, i + 40) + ' || ' + b.slice(i - 40, i + 40), pa === pb ? '' : 'params', ra === rb ? '' : 'ret'); } } }
console.log(n, 'functions,', bad, 'differ');
