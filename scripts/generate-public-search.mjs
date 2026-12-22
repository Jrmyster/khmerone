// Regenerate the text index of self-contained public HTML pages before every build.
import { readdir, readFile, writeFile, access } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import ts from 'typescript';

const decode = value => value.replace(/&(?:#(x[\da-f]+|\d+)|(amp|lt|gt|quot|apos|nbsp));/gi, (match, numeric, named) => {
  if (numeric) { const code = numeric[0].toLowerCase() === 'x' ? parseInt(numeric.slice(1), 16) : Number(numeric); return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ' '; }
  return ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' })[named.toLowerCase()];
});
const pages = [];
const normalizedPath = file => file.replace(/\\/g, '/');
const toolComponents = { dictionary: 'reading', stories: 'reading', speaking: 'speaking', 'quiz-maker': 'creation', announcements: 'creation', translation: 'creation', 'live-quiz': 'live-quiz', exchange: 'exchange' };
const sourceCache = new Map();
async function sourceFile(file) {
  if (!sourceCache.has(file)) sourceCache.set(file, ts.createSourceFile(file, await readFile(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX));
  return sourceCache.get(file);
}
function propertyName(node) { return node.name && (ts.isIdentifier(node.name) || ts.isStringLiteral(node.name)) ? node.name.text : ''; }
function readableStrings(source) {
  const strings = [];
  function visit(node) {
    if (ts.isJsxText(node)) strings.push(decode(node.text));
    if (ts.isStringLiteralLike(node)) {
      const parent = node.parent;
      if (ts.isJsxAttribute(parent) && ['title', 'alt', 'placeholder', 'aria-label'].includes(propertyName(parent))) strings.push(node.text);
      if (ts.isCallExpression(parent) && ts.isIdentifier(parent.expression) && (['tr', 'bi', 'text', 'choose'].includes(parent.expression.text) || ((source.fileName.includes('/components/phase2/') || source.fileName.includes('/components/phase5/') || source.fileName.includes('/components/phase6/')) && parent.expression.text === 't'))) strings.push(node.text);
      if (ts.isPropertyAssignment(parent) && parent.initializer === node) {
        let localized = false;
        for (let ancestor = parent; ancestor; ancestor = ancestor.parent) if (ts.isPropertyAssignment(ancestor) && ['en', 'km'].includes(propertyName(ancestor))) localized = true;
        if (localized || ['title', 'description'].includes(propertyName(parent))) strings.push(node.text);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  return strings.map(text => text.replace(/\s+/g, ' ').trim()).filter(Boolean);
}
async function pageText(file, route, seen = new Set()) {
  file = normalizedPath(resolve(file));
  if (seen.has(file)) return [];
  seen.add(file);
  const source = await sourceFile(file);
  const fields = readableStrings(source);
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
    const name = statement.moduleSpecifier.text;
    const base = name.startsWith('@/') ? name.slice(2) : name.startsWith('.') ? resolve(dirname(file), name) : '';
    if (!base) continue;
    const path = normalizedPath(resolve(base));
    if (!/\/(components|locales)\//.test(path) || /\/components\/ui\//.test(path)) continue;
    if (path.includes('/components/phase6/')) {
      const selected={'document-scanner':'DocumentScanner','pdf-tools':'PdfOrganizer','image-compressor':'ImageCompressor','khmer-keyboard':'KhmerKeyboard','qr-reader':'QrReader','khmer-calendar':'KhmerCalendar'}[route.split('/')[2]];
      if (!['EverydayToolkit','shared',selected].some(c=>c&&path.endsWith('/'+c))) continue;
    }
    if (path.includes('/components/learning/')) {
      const selected = toolComponents[route.split('/')[2]];
      if (!['LearningApp', 'common', selected].some(component => component && path.endsWith('/' + component))) continue;
    }
    for (const extension of ['.tsx', '.ts']) {
      try { await access(path + extension); fields.push(...await pageText(path + extension, route, seen)); break; } catch (error) { if (error.code !== 'ENOENT') throw error; }
    }
  }
  return fields;
}
for (const file of (await readdir('app', { recursive: true })).map(normalizedPath).filter(file => /(^|\/)page\.tsx$/.test(file)).sort()) {
  if (file.includes('everyday/[id]')) {
    const tools=JSON.parse(await readFile('data/life.json','utf8'));
    for(const r of tools)pages.push({href:'/everyday/'+r.id,title:r.title.en,fields:[r.title.en,r.title.km,r.summary.en,r.summary.km,r.tags,r.provider].filter(Boolean)});
    continue;
  }
  if (file.includes('courses/[id]')) continue; // Indexed individually below.
  if (file.includes('practice/[id]')) continue; // Indexed individually below.
  if (file.includes('[brandAlias]')) continue; // Aliases resolve to the already indexed home page.
  const route = '/' + file.replace(/(^|\/)page\.tsx$/, '');
  const ministrySlugs = route === '/ministries/[slug]' ? (await Promise.all(['community','economy','people'].map(name => readFile('data/ministry-guides/'+name+'.ts', 'utf8')))).flatMap(source => [...source.matchAll(/slug:\s*'([^']+)'/g)].map(match => '/ministries/'+match[1])) : [];
  const routes = route === '/ministries/[slug]' ? ministrySlugs : route === '/learning/[tool]' ? Object.keys(toolComponents).map(tool => '/learning/' + tool) : [route];
  if (routes.some(path => path.includes('['))) throw new Error(`Add concrete public destinations for ${route} to the search generator.`);
  for (const href of routes) {
    const indexed = await pageText('app/' + file, href);
    const phaseData = { '/vocabulary-review':['vocabulary'], '/hygiene-learning':['hygieneSteps','hygieneQuestions'], '/cambodia-geography':['provinces','regions','geographyQuestions'] }[href];
    if (phaseData) {
      const content = await sourceFile(normalizedPath(resolve('data/phase2/lessons.ts')));
      function collect(node) { if (ts.isStringLiteralLike(node)) indexed.push(node.text); ts.forEachChild(node, collect); }
      for (const statement of content.statements) if (ts.isVariableStatement(statement)) for (const declaration of statement.declarationList.declarations) if (ts.isIdentifier(declaration.name) && phaseData.includes(declaration.name.text) && declaration.initializer) collect(declaration.initializer);
    }
    const fields = [...new Set(indexed)];
    const source = await sourceFile(normalizedPath(resolve('app/' + file)));
    let title = href === '/' ? 'Khmer One' : href.split('/').pop().replace(/-/g, ' ');
    function findTitle(node) { if (ts.isPropertyAssignment(node) && propertyName(node) === 'title' && ts.isStringLiteralLike(node.initializer)) title = node.initializer.text; ts.forEachChild(node, findTitle); }
    findTitle(source);
    pages.push({ href, title, fields });
  }
}
// Each tool-specific companion lesson gets only its own bilingual search text.
for (const name of ['language','stem','life','community']) {
  const source = await sourceFile(normalizedPath(resolve('data/phase3/'+name+'.ts')));
  function visitPractice(node) {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'l') {
      const [id,title,concept,task] = node.arguments;
      if (!ts.isStringLiteral(id) || !ts.isArrayLiteralExpression(title)) throw new Error('Invalid practice lesson');
      const fields = [];
      function collect(node) { if (ts.isStringLiteralLike(node)) fields.push(node.text); ts.forEachChild(node, collect); }
      for (const field of [title,concept,task]) collect(field);
      pages.push({href:'/practice/'+id.text,title:title.elements[0].text+' · Guided practice',fields:[...new Set(fields)]});
    }
    ts.forEachChild(node, visitPractice);
  }
  visitPractice(source);
}
// Index each pathway's bilingual objectives, activities and final project.
for (const name of ['language','science','teaching','work','health','community']) {
  const source = await sourceFile(normalizedPath(resolve('data/phase4/'+name+'.ts')));
  function visitCourse(node) {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'c') {
      const [id,category,level,title,summary,objective,steps,project,criteria] = node.arguments;
      if (!ts.isStringLiteral(id) || !ts.isArrayLiteralExpression(title)) throw new Error('Invalid course');
      const fields = [];
      function collect(node) { if (ts.isStringLiteralLike(node)) fields.push(node.text); ts.forEachChild(node, collect); }
      for (const field of [title,summary,objective,steps,project,criteria]) collect(field);
      pages.push({href:'/courses/'+id.text,title:title.elements[0].text+' · Learning pathway',fields:[...new Set(fields)]});
    }
    ts.forEachChild(node, visitCourse);
  }
  visitCourse(source);
}
// Atlas routes are generated directories. Index the actual lesson text once at its canonical URL.
const atlas=JSON.parse(await readFile('data/atlas.json','utf8'));
pages.push({href:'/atlas/',title:'3D studio',fields:['3D studio','ស្ទូឌីយោ 3D']});
for(const d of atlas)pages.push({href:'/atlas/'+d.id+'/',title:d.title.en,fields:d.items.flatMap(row=>row.slice(0,6))});
for (const file of (await readdir('public', { recursive: true })).filter(file => file.endsWith('.html') && !normalizedPath(file).startsWith('atlas/') && !file.includes('/vendor/') && !file.includes('/node_modules/')).sort()) {
  if(file==='khmer-life.html')continue;
  const html = await readFile('public/' + file, 'utf8');
  const text = decode(html.replace(/<!--[^]*?-->/g, ' ').replace(/<(script|style)\b[^>]*>[^]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
  const fields = [text];
  // The engine lab stores both languages in JavaScript objects. Index their text
  // values too, including the examples that are revealed after changing a tab.
  for (const match of html.matchAll(/<script\b[^>]*>([^]*?)<\/script>/gi)) {
    const source = ts.createSourceFile(file + '.js', match[1], ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
    function visit(node) {
      if (ts.isStringLiteralLike(node) && ts.isPropertyAssignment(node.parent) && node.parent.initializer === node) fields.push(node.text);
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
  const title = decode(/<title[^>]*>([^]*?)<\/title>/i.exec(html)?.[1] || file.replace(/\.html$/, ''));
  pages.push({ href: file === 'khmer-maps/index.html' ? '/khmer-maps/' : '/' + file.replace(/\\/g, '/'), title, fields: [...new Set(fields)].filter(Boolean) });
}
pages.push({href:'/khmer-life.html',title:'Offline daily tools',fields:['Offline HTML kit','កញ្ចប់ឧបករណ៍ក្រៅបណ្ដាញ']});
await writeFile('data/publicSearch.generated.json', JSON.stringify(pages, null, 2) + '\n', 'utf8');
console.log(`Indexed public text from ${pages.length} page destinations, including embedded HTML learning copy.`);
