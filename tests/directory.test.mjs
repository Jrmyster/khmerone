import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { realpathSync } from 'node:fs';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const require = createRequire(realpathSync(resolve('node_modules/wrangler/package.json')));
const { build } = require('esbuild');
const temp = await mkdtemp(join(tmpdir(), 'directory-'));
after(() => rm(temp, {recursive:true,force:true}));
const outfile = join(temp, 'catalog.mjs');
await build({stdin:{contents:"export * from './lib/directory'; export * from './lib/directory-categories'; export {apps} from './data/apps';",resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',outfile});
const {apps, directoryCategories, directoryCategoryFor, directoryMeta, initialFilters, filterDirectory, parseDirectoryState, directoryQuery, parseSavedTools, collections} = await import(pathToFileURL(outfile).href);
const ids=apps.map(a=>a.id);
test('all 145 catalog tools retain unique records and reachable category homes',()=>{
 assert.equal(apps.length,145);assert.equal(new Set(ids).size,145);
 for(const a of apps){assert.ok(a.url);assert.ok(directoryCategories.some(c=>c.id===directoryCategoryFor(a)));assert.ok(filterDirectory(apps,{...initialFilters,category:directoryCategoryFor(a)},[]).some(x=>x.id===a.id));}
 assert.equal(apps.filter(a=>directoryMeta(a).external).length,15);
 for(const id of ['ministries','posts-and-telecommunications','interior','inspection','international-services','community-safety','government-services','social-support','typing-garden','learning-labs','eye-optics','virtual-microscope','brain-scan-explorer','body-works','phet-math','codap-evidence-lab']) assert.ok(ids.includes(id),id);
});
test('Phase 2 adds one bilingual record to each category without changing external listings',()=>{
 const expected={'vocabulary-review':'english-reading','science-measurement':'science-math-computing','classroom-tools':'teaching-classroom','spreadsheet-practice':'work-money-skills','hygiene-learning':'health-family','cambodia-geography':'cambodia-community-services'};
 for(const [id,category] of Object.entries(expected)){const app=apps.find(a=>a.id===id);assert.ok(app);assert.equal(directoryCategoryFor(app),category);assert.ok(app.title.en&&app.title.km);assert.equal(directoryMeta(app).external,false);assert.equal(app.offlineReady,false);}
});
test('anatomy appears in science and health without duplicate records; vocational and girls collections remain findable',()=>{
 for(const category of ['science-math-computing','health-family'])assert.ok(filterDirectory(apps,{...initialFilters,category},[]).some(a=>a.id==='anatomykh'));
 assert.deepEqual(filterDirectory(apps,{...initialFilters,audience:'girls'},[]).map(a=>a.id),['srey-enterprise','life-sisters']);
 assert.ok(filterDirectory(apps,{...initialFilters,category:'work-money-skills'},[]).some(a=>a.id==='khmer-vocation'));
});
test('URL state round trips filters and shared collections; untrusted IDs and invalid values are rejected',()=>{
 const state={...initialFilters,q:'កោសិកា English',category:'science-math-computing',grade:'high-school',language:'km',audience:'teacher',format:'simulation',connection:'online',saved:true,shared:['engine-lab']};
 assert.deepEqual(parseDirectoryState(directoryQuery(state),ids),state);
 const bad=parseDirectoryState('?category=bad&grade=bad&tools=engine-lab,engine-lab,javascript:alert(1)&saved=no',ids);
 assert.equal(bad.category,'all');assert.equal(bad.grade,'all');assert.deepEqual(bad.shared,['engine-lab']);assert.equal(bad.saved,false);
});
test('combined filters intersect; empty states are reversible and saved links contain only catalog IDs',()=>{
 assert.equal(filterDirectory(apps,{...initialFilters,q:'no-such-learning-tool',language:'km'},[]).length,0);
 assert.equal(filterDirectory(apps,initialFilters,[]).length,145);
 assert.deepEqual(filterDirectory(apps,{...initialFilters,saved:true},['teacher-toolkit']).map(a=>a.id),['teacher-toolkit']);
 assert.deepEqual(parseSavedTools(JSON.stringify({version:1,tools:['teacher-toolkit','unknown','teacher-toolkit']}),ids),['teacher-toolkit']);
 for(const raw of ['{','null','{}','[3]'])assert.throws(()=>parseSavedTools(raw,ids));
});
test('download labels are conservative and every suggested collection contains existing tools',()=>{
 assert.equal(directoryMeta(apps.find(a=>a.id==='teacher-toolkit')).connection,'download');
 assert.equal(directoryMeta(apps.find(a=>a.id==='school-connect-cambodia')).connection,'external');
 assert.equal(directoryMeta(apps.find(a=>a.id==='human-atlas')).languages.join(','),'en');
 for(const c of collections)for(const id of c.ids)assert.ok(ids.includes(id));
});
test('portal cache update never deletes lesson packs, drafts or unrelated app caches',async()=>{
 const handlers={};const deleted=[];
 vm.runInNewContext(await readFile('public/sw.js','utf8'), {self:{addEventListener:(n,f)=>handlers[n]=f,clients:{claim:async()=>{}}},caches:{keys:async()=>['khmerone-public-v42','khmerone-public-v43-directory','khmerone-teacher-toolkit-v1','khmerone-learning-labs-v1','some-other-site'],delete:async n=>deleted.push(n)}});
 let done;handlers.activate({waitUntil:p=>done=p});await done;
 assert.deepEqual(deleted,['khmerone-public-v42']);
});
