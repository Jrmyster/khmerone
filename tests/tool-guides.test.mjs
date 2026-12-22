import test, {after} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {realpathSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const {build}=createRequire(realpathSync(resolve('node_modules/wrangler/package.json')))('esbuild');
const dir=await mkdtemp(join(tmpdir(),'guides-'));
after(()=>rm(dir,{recursive:true,force:true}));
const outfile=join(dir,'test.mjs');
await build({stdin:{contents:"export * from './lib/tool-guides';export {apps} from './data/apps';export {getPractice} from './data/phase3';export {default as custom} from './data/classroom.json';export {default as prompts} from './data/class-prompts.json'",resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',outfile});
const {apps,toolGuides,guideId,guideHref,providerGuide,getPractice,custom,prompts}=await import(pathToFileURL(outfile).href);
test('all 146 tools have unique English and Khmer purposes and first steps',()=>{
 assert.equal(apps.length,146);assert.equal(Object.keys(toolGuides).length,146);
 assert.deepEqual(new Set(Object.keys(toolGuides)),new Set(apps.map(a=>a.id)));
 for(const field of ['purpose','action'])for(const l of ['en','km']){
 const texts=apps.map(a=>toolGuides[a.id][field][l]);
 assert.equal(new Set(texts).size,146);
 for(const s of texts){assert.ok(s.length>12);if(l==='km')assert.match(s,/[\u1780-\u17ff]/);}
 }
 for(const a of apps)assert.ok(custom[a.id]||getPractice(a.id)||prompts[a.id],a.id);
});
test('catalog links preserve tool identity and provider access',()=>{
 for(const a of apps){
  assert.equal(new URL(guideHref(a.id),'https://example.org').searchParams.get('tool'),a.id);
  if(a.url?.startsWith('/')){const url=new URL(a.url,'https://example.org');assert.equal(guideId(url.pathname,url.hash),a.id,a.url);}
  else assert.ok(providerGuide(a));
 }
});
test('static learning pages link to their own guide',async()=>{
 for(const [page,id] of Object.entries({'khmer-maps/index.html':'khmer-maps','engine-lab.html':'engine-lab','codap-lab.html':'codap-evidence-lab','learning-labs/index.html':'learning-labs','body-works/index.html':'body-works','brain-scan-explorer/index.html':'brain-scan-explorer','virtual-microscope/index.html':'virtual-microscope'}))
 assert.ok((await readFile('public/'+page,'utf8')).includes('/guide?tool='+id),page);
 assert.ok((await readFile('public/atlas/studio.js','utf8')).includes('/guide?tool=atlas-'));
});
