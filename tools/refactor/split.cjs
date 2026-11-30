// Move-only split of a TS module into chunk files by top-level statement start lines.
// usage: node split.cjs <file> <spec.json> [--write]
//   spec: { dir, chunks: [{ line, file|null }] }  file null = stays in the hub
const ts = require(process.cwd() + '/node_modules/typescript');
const fs = require('fs'), path = require('path');
const [file, specFile, write] = process.argv.slice(2);
const spec = JSON.parse(fs.readFileSync(specFile, 'utf8'));
const prog = ts.createProgram([file], { allowImportingTsExtensions: true, noEmit: true, module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, target: ts.ScriptTarget.ES2022 });
const chk = prog.getTypeChecker(); const sf = prog.getSourceFile(path.resolve(file)); const src = sf.text;
const lineOf = (pos) => sf.getLineAndCharacterOfPosition(pos).line + 1;
const stmts = sf.statements.filter((s) => !ts.isImportDeclaration(s));
const imports = sf.statements.filter((s) => ts.isImportDeclaration(s));
const starts = spec.chunks.map((c) => c.line);
// chunk index of each statement: by the line where its own text (with leading comment) starts
const stmtStart = (s) => lineOf(s.getStart(sf, true)); // includes JSDoc
const chunkOf = (s) => { let k = -1; const L = lineOf(s.getFullStart()) + 1; starts.forEach((st, i) => { if (L >= st) k = i; }); return k; };
const declNames = (s) => s.declarationList ? s.declarationList.declarations.map((d) => d.name.text) : s.name ? [s.name.text] : [];
const isExported = (s) => !!s.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
const isTypeDecl = (s) => ts.isInterfaceDeclaration(s) || ts.isTypeAliasDeclaration(s);
const owner = new Map(); // name -> {chunk, type, exported}
for (const s of stmts) for (const n of declNames(s)) owner.set(n, { chunk: chunkOf(s), type: isTypeDecl(s), exported: isExported(s), stmt: s });
// import bindings of the original file: local name -> {module, imported, typeOnly}
const importOf = new Map();
for (const im of imports) {
  const mod = im.moduleSpecifier.text; const cl = im.importClause; if (!cl) continue;
  const allType = cl.isTypeOnly;
  if (cl.name) importOf.set(cl.name.text, { mod, imported: 'default', typeOnly: allType });
  if (cl.namedBindings && ts.isNamedImports(cl.namedBindings)) for (const e of cl.namedBindings.elements) importOf.set(e.name.text, { mod, imported: (e.propertyName || e.name).text, typeOnly: allType || e.isTypeOnly });
}
// uses per chunk
const uses = spec.chunks.map(() => ({ local: new Map(), ext: new Map() }));
function visit(node, k) {
  if (ts.isIdentifier(node)) {
    const sym = ts.isShorthandPropertyAssignment(node.parent) && node.parent.name === node ? chk.getShorthandAssignmentValueSymbol(node.parent) : chk.getSymbolAtLocation(node);
    if (sym && sym.declarations) for (const d of sym.declarations) {
      if (d.getSourceFile() !== sf) continue;
      const n = node.text;
      if (owner.has(n)) { const top = owner.get(n).stmt; let p = d; while (p && p.parent !== sf) p = p.parent; if (p === top && owner.get(n).chunk !== k) uses[k].local.set(n, owner.get(n)); }
      else if (importOf.has(n)) { let p = d; while (p && !ts.isImportDeclaration(p)) p = p.parent; if (p) uses[k].ext.set(n, importOf.get(n)); }
    }
  }
  ts.forEachChild(node, (c) => visit(c, k));
}
for (const s of stmts) visit(s, chunkOf(s));
// report
const hubIdx = spec.chunks.map((c, i) => c.file ? -1 : i).filter((i) => i >= 0);
const fileOf = (k) => spec.chunks[k].file;
let bad = false;
spec.chunks.forEach((c, k) => {
  const deps = [...new Set([...uses[k].local.values()].map((o) => fileOf(o.chunk) || 'HUB'))];
  console.log(`chunk ${k} line ${c.line} -> ${c.file || 'HUB'} deps: ${deps.join(', ')}`);
  if (c.file && deps.includes('HUB')) { bad = true; console.log('   !! needs hub names: ' + [...uses[k].local].filter(([, o]) => !fileOf(o.chunk)).map(([n]) => n).join(', ')); }
});
// order check: a chunk file should depend only on earlier chunk files (top-level evaluation order)
spec.chunks.forEach((c, k) => { for (const o of uses[k].local.values()) if (c.file && fileOf(o.chunk) && o.chunk > k) console.log(`   note: ${c.file} uses later ${fileOf(o.chunk)} (${[...uses[k].local].filter(([,x])=>x.chunk===o.chunk).map(([n])=>n).join(',')})`); });
if (!write) process.exit(bad ? 1 : 0);
if (bad) { console.error('refusing to write'); process.exit(1); }
// text of each statement: from end of previous statement (keeps comments and blank lines)
const pieces = spec.chunks.map(() => []);
let prevEnd = imports.length ? imports[imports.length - 1].end : 0;
const headerEnd = imports.length ? imports[0].getStart(sf) : 0;
const header = src.slice(0, headerEnd);
for (const s of stmts) { pieces[chunkOf(s)].push(src.slice(prevEnd, s.end)); prevEnd = s.end; }
const tail = src.slice(prevEnd);
const rel = (fromFile, toFile) => { let r = path.relative(path.dirname(fromFile), toFile).split(path.sep).join('/'); return r.startsWith('.') ? r : './' + r; };
const base = path.dirname(path.resolve(file));
const extRel = (fromAbs, mod) => mod.startsWith('.') ? rel(fromAbs, path.resolve(base, mod)) : mod;
const importBlock = (fromAbs, k, extra) => {
  const lines = [];
  const byMod = new Map();
  const add = (mod, spec, typeOnly) => { if (!byMod.has(mod)) byMod.set(mod, []); byMod.get(mod).push({ spec, typeOnly }); };
  for (const [n, im] of uses[k].ext) add(extRel(fromAbs, im.mod), im.imported === n ? n : `${im.imported} as ${n}`, im.typeOnly);
  for (const [n, o] of uses[k].local) { const f = fileOf(o.chunk); if (f) add(rel(fromAbs, path.resolve(base, spec.dir, f)), n, o.type); }
  for (const [mod, l] of byMod) {
    const allT = l.every((x) => x.typeOnly);
    const names = [...new Set(l.map((x) => (allT || !x.typeOnly ? '' : 'type ') + x.spec))].sort((a, b) => a.replace('type ', '').localeCompare(b.replace('type ', '')));
    lines.push(`import ${allT ? 'type ' : ''}{ ${names.join(', ')} } from "${mod}";`);
  }
  return lines.join('\n');
};
// names that must be exported from chunk files because other chunks use them
const needExport = new Set(); uses.forEach((u) => { for (const [n, o] of u.local) if (fileOf(o.chunk)) needExport.add(n); });
const exportize = (text, s) => { const n = declNames(s); if (isExported(s) || !n.some((x) => needExport.has(x))) return text; const st = s.getStart(sf) - (s.end - text.length); return text.slice(0, st) + 'export ' + text.slice(st); };
// rebuild pieces with exportize
const pieces2 = spec.chunks.map(() => []); prevEnd = imports.length ? imports[imports.length - 1].end : 0;
for (const s of stmts) { const t = src.slice(prevEnd, s.end); pieces2[chunkOf(s)].push(fileOf(chunkOf(s)) ? exportize(t, s) : t); prevEnd = s.end; }
fs.mkdirSync(path.resolve(base, spec.dir), { recursive: true });
spec.chunks.forEach((c, k) => {
  if (!c.file) return;
  const abs = path.resolve(base, spec.dir, c.file); fs.mkdirSync(path.dirname(abs), { recursive: true });
  const head = `/** ${c.about} Moved from ${path.basename(file)} (code audit, Phase 2, ${spec.d}); move only. */\n`;
  fs.writeFileSync(abs, head + importBlock(abs, k) + '\n' + pieces2[k].join('').replace(/^\n+/, '\n') + '\n');
});
// hub: header, its own imports (needed by hub chunks), re-exports of the original public names in chunk order, its statements
const hubAbs = path.resolve(file);
const hubUses = { local: new Map(), ext: new Map() };
for (const k of hubIdx) { for (const [n, v] of uses[k].ext) hubUses.ext.set(n, v); for (const [n, v] of uses[k].local) hubUses.local.set(n, v); }
uses.push(hubUses); const H = uses.length - 1; spec.chunks.push({ file: null });
let out = header + importBlock(hubAbs, H) + '\n';
spec.chunks.slice(0, -1).forEach((c, k) => {
  if (!c.file) return;
  const pub = stmts.filter((s) => chunkOf(s) === k && isExported(s)).flatMap((s) => declNames(s).map((n) => (isTypeDecl(s) ? 'type ' : '') + n));
  if (pub.length) out += `export { ${pub.join(', ')} } from "${rel(hubAbs, path.resolve(base, spec.dir, c.file))}";\n`;
  else out += `import "${rel(hubAbs, path.resolve(base, spec.dir, c.file))}";\n`;
});
out += hubIdx.map((k) => pieces2[k].join('')).join('') + tail;
fs.writeFileSync(hubAbs, out);
console.log('written');
