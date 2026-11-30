// Move big methods of a class out into functions `NAME(self, ...params)` in other files; the method stays as a one-line
// delegate. The body is the method's own text with every `this` that means the instance written `self` (not inside a
// nested `function` or class). usage: node extract.cjs <file> <Class> <spec.json> [--write]
//   spec: { dir, d, groups: [{ file, about, methods: [names] }] }
const ts = require(process.cwd() + '/node_modules/typescript'); const fs = require('fs'), path = require('path');
const [file, cls, specFile, write] = process.argv.slice(2);
const spec = JSON.parse(fs.readFileSync(specFile, 'utf8'));
const prog = ts.createProgram([file], { allowImportingTsExtensions: true, noEmit: true, module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, target: ts.ScriptTarget.ES2022, strict: true });
const chk = prog.getTypeChecker(); const sf = prog.getSourceFile(path.resolve(file)); const src = sf.text;
const klass = sf.statements.find((s) => ts.isClassDeclaration(s) && s.name?.text === cls);
const base = path.dirname(path.resolve(file));
const relFrom = (fromAbs, toAbs) => { let r = path.relative(path.dirname(fromAbs), toAbs).split(path.sep).join('/'); return r.startsWith('.') ? r : './' + r; };
// imports of the hub
const importOf = new Map();
for (const im of sf.statements.filter(ts.isImportDeclaration)) { const cl = im.importClause; if (!cl) continue;
  if (cl.namedBindings && ts.isNamedImports(cl.namedBindings)) for (const e of cl.namedBindings.elements) importOf.set(e.name.text, { mod: im.moduleSpecifier.text, imported: (e.propertyName || e.name).text, typeOnly: cl.isTypeOnly || e.isTypeOnly });
  if (cl.name) importOf.set(cl.name.text, { mod: im.moduleSpecifier.text, imported: 'default', typeOnly: cl.isTypeOnly }); }
const topNames = new Map(); for (const s of sf.statements) { const ns = s.declarationList ? s.declarationList.declarations.map((d) => d.name.text) : s.name ? [s.name.text] : []; for (const n of ns) topNames.set(n, s); }
const isTypeOnlyUse = (id) => { let p = id.parent; while (p) { if (ts.isTypeNode(p) || ts.isTypeReferenceNode(p) || ts.isExpressionWithTypeArguments(p) && ts.isHeritageClause(p.parent)) return true; if (ts.isExpression(p) && !ts.isIdentifier(p) && !ts.isQualifiedName(p)) return false; if (ts.isStatement(p) || ts.isParameter(p) || ts.isVariableDeclaration(p)) return false; p = p.parent; } return false; };
const methods = new Map(); for (const m of klass.members) if (ts.isMethodDeclaration(m) && m.body) { const n = m.name.getText(); if (methods.has(n)) throw new Error('overloaded ' + n); methods.set(n, m); }
const edits = []; // [start, end, text] in hub
const outFiles = [];
const thisSpans = (m) => { const out = []; const v = (node, inNested) => { if (node.kind === ts.SyntaxKind.ThisKeyword && !inNested) out.push(node); const nested = inNested || ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) || ts.isClassLike(node) || (ts.isMethodDeclaration(node) && node !== m) || ts.isGetAccessor(node) || ts.isSetAccessor(node) || ts.isConstructorDeclaration(node); ts.forEachChild(node, (c) => v(c, nested)); }; ts.forEachChild(m, (c) => v(c, false)); return out; };
for (const g of spec.groups) {
  const abs = path.resolve(base, spec.dir, g.file); const uses = new Map(); const bodies = [];
  for (const name of g.methods) {
    const m = methods.get(name); if (!m) throw new Error('no method ' + name);
    if (m.modifiers?.some((x) => x.kind === ts.SyntaxKind.StaticKeyword)) throw new Error('static ' + name);
    for (const p of m.parameters) if (!ts.isIdentifier(p.name)) throw new Error('destructured param in ' + name);
    // the identifiers it uses that the hub declares or imports
    const visit = (node) => { if (ts.isIdentifier(node) && !(ts.isPropertyAccessExpression(node.parent) && node.parent.name === node) && !(ts.isPropertyAssignment(node.parent) && node.parent.name === node)) {
        const sym = ts.isShorthandPropertyAssignment(node.parent) && node.parent.name === node ? chk.getShorthandAssignmentValueSymbol(node.parent) : chk.getSymbolAtLocation(node);
        for (const d of sym?.declarations ?? []) { if (d.getSourceFile() !== sf) continue; let p = d; while (p.parent && p.parent !== sf) p = p.parent;
          const n = node.text; const typeUse = isTypeOnlyUse(node);
          if (ts.isImportDeclaration(p) && importOf.has(n)) { const prev = uses.get(n); uses.set(n, { ...importOf.get(n), typeOnly: importOf.get(n).typeOnly || (prev ? prev.typeOnly && typeUse : typeUse) }); }
          else if (topNames.get(n) === p) { const prev = uses.get(n); uses.set(n, { mod: './' + path.basename(file), imported: n, typeOnly: prev ? prev.typeOnly && typeUse : typeUse }); } } }
      ts.forEachChild(node, visit); };
    m.parameters.forEach(visit); if (m.type) visit(m.type); if (m.typeParameters) m.typeParameters.forEach(visit); visit(m.body);
    // the body with `this` -> `self`
    const start = m.parameters.pos; const sigText = src.slice(m.parameters.pos, m.body.getStart());
    let body = m.body.getText(sf); const bodyStart = m.body.getStart();
    for (const t of thisSpans(m).filter((t) => t.pos >= bodyStart || t.getStart() >= m.parameters.pos).sort((a, b) => b.getStart() - a.getStart())) {
      const s0 = t.getStart(); if (s0 >= bodyStart) body = body.slice(0, s0 - bodyStart) + 'self' + body.slice(s0 - bodyStart + 4); }
    if (/\bself\b/.test(m.body.getText(sf))) throw new Error('`self` already used in ' + name);
    const tp = m.typeParameters ? '<' + m.typeParameters.map((x) => x.getText(sf)).join(', ') + '>' : '';
    const isAsync = m.modifiers?.some((x) => x.kind === ts.SyntaxKind.AsyncKeyword) ? 'async ' : '';
    let params = m.parameters.map((p) => p.getText(sf)).join(', ');
    if (thisSpans(m).some((t) => t.getStart() < bodyStart)) params = params.replace(/\bthis\b/g, 'self');
    const ret = m.type ? ': ' + m.type.getText(sf) : '';
    const doc = src.slice(m.getFullStart(), m.getStart()).replace(/^\n+/, '').split('\n').map((l) => l.replace(/^  /, '')).join('\n').trimEnd();
    bodies.push(`${doc ? doc + '\n' : ''}export ${isAsync}function ${name}${tp}(self: ${cls}${params ? ', ' + params : ''})${ret} ${body.split('\n').map((l, i) => (i && l.startsWith('  ') ? l.slice(2) : l)).join('\n')}`);
    const call = `${name}(this${m.parameters.length ? ', ' + m.parameters.map((p) => (p.dotDotDotToken ? '...' : '') + p.name.text).join(', ') : ''})`;
    edits.push([m.body.getStart(), m.body.end, `{\n    return ${call};\n  }`]);
    edits.push([0, 0, { importName: name, from: abs }]);
  }
  uses.set(cls, { mod: './' + path.basename(file), imported: cls, typeOnly: !(uses.get(cls) && !uses.get(cls).typeOnly) });
  // import block
  const byMod = new Map();
  for (const [n, u] of uses) { const mod = u.mod.startsWith('.') ? relFrom(abs, path.resolve(base, u.mod)) : u.mod; if (!byMod.has(mod)) byMod.set(mod, []); byMod.get(mod).push({ s: u.imported === n ? n : `${u.imported} as ${n}`, t: u.typeOnly }); }
  const imps = [...byMod].map(([mod, l]) => { const allT = l.every((x) => x.t); return `import ${allT ? 'type ' : ''}{ ${l.map((x) => (allT || !x.t ? '' : 'type ') + x.s).sort((a, b) => a.replace('type ', '').localeCompare(b.replace('type ', ''))).join(', ')} } from "${mod}";`; }).join('\n');
  outFiles.push([abs, `/** ${g.about} Moved out of ${cls} (${path.basename(file)}) as functions of the engine (code audit, Phase 2, ${spec.d}): each body as before, \`this\` written \`self\`; the method a one-line call. */\n${imps}\n\n${bodies.join('\n\n')}\n`]);
}
console.log(spec.groups.map((g) => `${g.file}: ${g.methods.join(', ')}`).join('\n'));
if (!write) process.exit(0);
let out = src; const textEdits = edits.filter((e) => typeof e[2] === 'string').sort((a, b) => b[0] - a[0]);
for (const [a, b, t] of textEdits) out = out.slice(0, a) + t + out.slice(b);
// hub imports of the functions
const byFile = new Map(); for (const e of edits.filter((e) => typeof e[2] !== 'string')) { const k = relFrom(path.resolve(file), e[2].from); if (!byFile.has(k)) byFile.set(k, []); byFile.get(k).push(e[2].importName); }
const lastImp = sf.statements.filter(ts.isImportDeclaration).pop(); const at = out.indexOf('\n', out.indexOf(lastImp.getText(sf))) + 1;
out = out.slice(0, at) + [...byFile].map(([k, ns]) => `import { ${ns.join(', ')} } from "${k}";\n`).join('') + out.slice(at);
fs.writeFileSync(file, out);
for (const [abs, t] of outFiles) { fs.mkdirSync(path.dirname(abs), { recursive: true }); fs.writeFileSync(abs, t); }
console.log('written');
