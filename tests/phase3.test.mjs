import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {realpathSync} from 'node:fs';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const require=createRequire(realpathSync(resolve('node_modules/wrangler/package.json')));
const {build}=require('esbuild');
const tmp=await mkdtemp(join(tmpdir(),'practice-'));after(()=>rm(tmp,{recursive:true,force:true}));
const outfile=join(tmp,'phase3.mjs');
await build({stdin:{contents:"export {apps} from './data/apps'; export * from './data/phase3'; export * from './lib/practice'; export {vocabulary,geographyQuestions,provinces} from './data/phase2/lessons';",resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',outfile});
const {apps,practiceLessons,practiceHref,practiceId,questionOptions,readProgress,progressKey,vocabulary,geographyQuestions,provinces}=await import(pathToFileURL(outfile).href);
test('exactly 49 existing apps and 49 distinct companion lessons, including 15 external listings',()=>{
 assert.equal(apps.length,146);assert.equal(practiceLessons.length,49);assert.equal(apps.filter(a=>a.url.startsWith('https://')).length,15);
 assert.deepEqual(practiceLessons.map(l=>l.id).sort(),apps.filter(a=>a.id!=="khmer-maps"&&!a.url.startsWith("/everyday/")&&!a.url.startsWith("/atlas/")).map(a=>a.id).sort());
 assert.equal(new Set(practiceLessons.map(l=>l.title[0])).size,49);
});
test('all 49 activities have bilingual concepts, tasks, models, and 98 unique contextual questions',()=>{
 const pairs=[]; const prompts=[];
 for(const l of practiceLessons){
  pairs.push(l.title,l.concept,l.task,l.model);assert.equal(l.questions.length,2);
  for(const q of l.questions){pairs.push(q.prompt,q.correct,...q.distractors,q.explanation);prompts.push(q.prompt[0]);assert.equal(new Set([q.correct,...q.distractors].map(x=>x[0])).size,3);}
 }
 assert.equal(prompts.length,98);assert.equal(new Set(prompts).size,98);
 for(const pair of pairs){assert.equal(pair.length,2);assert.ok(pair[0].trim()&&pair[1].trim());}
 for(const l of practiceLessons) assert.match(l.concept[1],/[\u1780-\u17ff]/);
});
test('answer display is deterministic, varied, and contains exactly one correct option',()=>{
 const positions=new Set();
 for(const l of practiceLessons)for(const [i,q] of l.questions.entries()){
  const shuffled=questionOptions(q,l.id,i);assert.deepEqual(shuffled,questionOptions(q,l.id,i));assert.equal(shuffled.length,3);
  const correct=shuffled.filter(x=>x.correct);assert.equal(correct.length,1);assert.deepEqual(correct[0].label,q.correct);positions.add(shuffled.findIndex(x=>x.correct));
 }assert.equal(positions.size,3);
});
test('all internal app paths lead to the appropriate practice route, with separate eye activity',()=>{
 for(const a of apps.filter(a=>a.id!=='khmer-maps'&&a.url.startsWith('/')&&!a.url.startsWith('/everyday/')&&!a.url.startsWith('/atlas/'))){const [path,hash]=a.url.split('#');assert.equal(practiceId(path,hash?'#'+hash:''),a.id);}
 assert.equal(practiceId('/practice/vocabulary-review'),null);assert.equal(practiceId('/'),null);
 assert.equal(practiceHref('eye-optics'),'/practice/eye-optics');assert.equal(practiceId('/ministries/education'),'ministries');
});
test('all static app entry points include reachable companion links',async()=>{
 for(const a of apps.filter(a=>a.url.includes('.html')&&a.url.startsWith('/'))){
  const html=await readFile('public'+a.url.split('#')[0],'utf8');assert.ok(html.includes('href="'+practiceHref(a.id)+'"'),a.id);
 }
});
test('device-only score keys are isolated, bounded and can recover bad storage',()=>{
 assert.notEqual(progressKey('body-works'),progressKey('brain-scan-explorer'));
 for(const raw of [null,'x','{}','{"version":1,"best":-1}','{"version":1,"best":3}','{"version":2,"best":2}'])assert.equal(readProgress(raw,2),null);
 for(const best of [0,1,2])assert.equal(readProgress(JSON.stringify({version:1,best}),2),best);
});
test('all practice pages are independently indexed, and original vocabulary and map records remain',async()=>{
 const pages=JSON.parse(await readFile('data/publicSearch.generated.json','utf8'));
 for(const lesson of practiceLessons){const page=pages.find(x=>x.href===practiceHref(lesson.id));assert.ok(page,lesson.id);assert.ok(page.fields.includes(lesson.concept[1]));}
 assert.equal(vocabulary.length,36);assert.equal(new Set(vocabulary.map(c=>c.id)).size,36);
 for(const [i,topic] of ['school','science','daily'].entries()){assert.equal(vocabulary.slice(i*8,i*8+8).filter(c=>c.topic===topic).length,8);assert.equal(vocabulary.filter(c=>c.topic===topic).length,12);}
 assert.equal(geographyQuestions.length,15);assert.equal(new Set(geographyQuestions.map(q=>q.answer)).size,15);for(const q of geographyQuestions)assert.ok(provinces.some(p=>p.id===q.answer));
});
