// From tsc output: drop unused import specifiers/declarations (TS6133/TS6192) in <file>, and `private` on the members TS2341 names.
const ts = require(process.cwd() + '/node_modules/typescript'); const fs = require('fs');
const [file, tscOut] = process.argv.slice(2); const errs = fs.readFileSync(tscOut, 'utf8').split('\n');
let src = fs.readFileSync(file, 'utf8'); const sf = ts.createSourceFile(file, src, 99, true);
const unused = new Set(errs.filter((e) => e.startsWith(file) && e.includes('TS6133')).map((e) => e.match(/'([^']+)'/)[1]));
const privates = new Set(errs.filter((e) => e.includes('TS2341')).map((e) => e.match(/Property '([^']+)'/)[1]));
const edits = [];
for (const im of sf.statements.filter(ts.isImportDeclaration)) { const nb = im.importClause?.namedBindings; if (!nb || !ts.isNamedImports(nb)) continue;
  const keep = nb.elements.filter((e) => !unused.has(e.name.text)); if (keep.length === nb.elements.length) continue;
  const end = src[im.end] === '\n' ? im.end + 1 : im.end;
  edits.push([im.getStart(), end, keep.length ? `import ${im.importClause.isTypeOnly ? 'type ' : ''}{ ${keep.map((e) => e.getText(sf)).join(', ')} } from ${im.moduleSpecifier.getText(sf)};\n` : '']); }
for (const s of sf.statements) if (ts.isClassDeclaration(s)) for (const m of s.members) if (m.name && privates.has(m.name.getText(sf))) for (const mod of m.modifiers ?? []) if (mod.kind === ts.SyntaxKind.PrivateKeyword) edits.push([mod.getStart(), mod.end + 1, '']);
for (const [a, b, t] of edits.sort((x, y) => y[0] - x[0])) src = src.slice(0, a) + t + src.slice(b);
fs.writeFileSync(file, src); console.log('unused', unused.size, 'privates', privates.size, 'edits', edits.length);
