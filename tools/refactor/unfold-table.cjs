// Turn `const NAME: Record<string, T> = { a: <arrow>, ... }` into top-level `const a: T = <arrow>;` statements and `const NAME: Record<string, T> = { a, ... };`.
const ts = require(process.cwd() + '/node_modules/typescript'); const fs = require('fs');
const [f, name, T] = process.argv.slice(2); const src = fs.readFileSync(f, 'utf8'); const sf = ts.createSourceFile(f, src, 99, true);
for (const s of sf.statements) if (s.declarationList) for (const d of s.declarationList.declarations) if (d.name.getText() === name) {
  const obj = d.initializer; const parts = []; const keys = [];
  for (const p of obj.properties) {
    if (!ts.isPropertyAssignment(p)) throw new Error('not a property assignment: ' + p.getText().slice(0, 60));
    const lead = src.slice(p.getFullStart(), p.getStart()).replace(/^,?/, ''); // comments before the property
    const k = p.name.getText(); keys.push(k);
    const body = p.initializer.getText(sf);
    // de-indent by two spaces (the object's indent)
    const dedent = (t) => t.split('\n').map((l) => l.startsWith('  ') ? l.slice(2) : l).join('\n');
    parts.push(dedent(lead).replace(/^\n*/, '\n') + `const ${k}: ${T} = ` + dedent(body) + ';\n');
  }
  const head = src.slice(s.getFullStart(), s.getStart());
  const out = head + parts.join('').replace(/^\n/, '') + `\nconst ${name}: Record<string, ${T}> = {\n  ${keys.join(',\n  ')},\n};`;
  fs.writeFileSync(f, src.slice(0, s.getFullStart()) + out + src.slice(s.end));
  console.log('worlds', keys.length);
}
