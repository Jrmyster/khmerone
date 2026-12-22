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
const tmp=await mkdtemp(join(tmpdir(),'courses-'));after(()=>rm(tmp,{recursive:true,force:true}));
const outfile=join(tmp,'phase4.mjs');
await build({stdin:{contents:"export {apps} from './data/apps'; export * from './data/phase4'; export * from './lib/course-progress'; export {practiceLessons} from './data/phase3'; export {progressKey} from './lib/practice'; export {directoryCategories} from './lib/directory-categories';",resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',outfile});
const {apps,courses,getCourse,coursesForApp,practiceLessons,directoryCategories,progressKey,courseProgressKey,emptyCourseProgress,normalizeCourseProgress,parseCourseProgress,toggleCourseStep,toggleCriterion,courseStatus,coursePracticeHref,courseStepHref,safeCourseReturn}=await import(pathToFileURL(outfile).href);
test('15 structured pathways cover all six existing categories and every one of 49 catalog tools',()=>{
 assert.equal(courses.length,15);assert.equal(new Set(courses.map(c=>c.id)).size,15);assert.equal(apps.length,146);
 assert.deepEqual([...new Set(courses.map(c=>c.category))].sort(),directoryCategories.map(c=>c.id).sort());
 const steps=courses.flatMap(c=>c.steps);assert.equal(steps.length,58);assert.deepEqual([...new Set(steps.map(s=>s.appId))].sort(),apps.filter(a=>a.id!=="khmer-maps"&&!a.url.startsWith("/everyday/")&&!a.url.startsWith("/atlas/")).map(a=>a.id).sort());
 for(const c of courses){assert.ok(c.steps.length>=3);assert.equal(new Set(c.steps.map(s=>s.appId)).size,c.steps.length);assert.equal(getCourse(c.id),c);for(const s of c.steps){assert.ok(s.minutes>=5&&s.minutes<=60);assert.ok(practiceLessons.find(p=>p.id===s.appId));assert.ok(coursesForApp(s.appId).includes(c));}}
});
test('every objective, step, measurable outcome and final project has a Khmer and English version',()=>{
 for(const c of courses){assert.equal(c.criteria.length,3);for(const pair of [c.title,c.summary,c.objective,c.project,...c.criteria,...c.steps.flatMap(s=>[s.task,s.outcome])]){assert.equal(pair.length,2);assert.ok(pair[0].trim());assert.match(pair[1],/[\u1780-\u17ff]/);}}
});
test('self-marked progress requires all steps AND project review; supports resuming and unmarking',()=>{
 for(const c of courses){let progress=emptyCourseProgress();assert.equal(courseStatus(progress,c).next,c.steps[0].appId);for(const s of c.steps)progress=toggleCourseStep(progress,c,s.appId,true);
 assert.equal(courseStatus(progress,c).percent,100);assert.equal(courseStatus(progress,c).finished,false);for(let i=0;i<c.criteria.length;i++)progress=toggleCriterion(progress,c,i,true);
 assert.equal(courseStatus(progress,c).finished,true);assert.deepEqual(parseCourseProgress(JSON.stringify(progress),c),progress);
 progress=toggleCourseStep(progress,c,c.steps[0].appId,false);assert.equal(courseStatus(progress,c).finished,false);assert.equal(courseStatus(progress,c).next,c.steps[0].appId);}
});
test('invalid or duplicate stored progress is sanitized and existing practice scores use separate keys',()=>{
 const c=courses[0],id=c.steps[0].appId;
 assert.deepEqual(normalizeCourseProgress({version:1,completed:[id,id,'not-an-app',null],reviewed:[0,0,-1,3,0.4,'1']},c),{version:1,completed:[id],reviewed:[0]});
 for(const raw of ['not JSON','null','[]','{"version":2}'])assert.deepEqual(parseCourseProgress(raw,c),emptyCourseProgress());
 assert.notEqual(courseProgressKey(c.id),progressKey(c.id));assert.equal(new Set(courses.map(c=>courseProgressKey(c.id))).size,15);assert.equal(toggleCourseStep(emptyCourseProgress(),c,'unknown',true).completed.length,0);
});
test('guided practice returns only to a valid pathway containing that tool',()=>{
 for(const c of courses)for(const s of c.steps){assert.equal(coursePracticeHref(c.id,s.appId),'/practice/'+s.appId+'?course='+c.id);assert.equal(safeCourseReturn(c.id,coursesForApp(s.appId),s.appId),courseStepHref(c.id,s.appId));assert.equal(safeCourseReturn('https://example.com',coursesForApp(s.appId),s.appId),null);}
});
test('all pathway routes are indexed and homepage, original skill pathways and header link to courses',async()=>{
 const docs=JSON.parse(await readFile('data/publicSearch.generated.json','utf8'));
 for(const c of courses){const d=docs.find(d=>d.href==='/courses/'+c.id);assert.ok(d,c.id);for(const p of [c.title,c.summary,c.objective,c.project,...c.criteria,...c.steps.flatMap(s=>[s.task,s.outcome])])for(const text of p)assert.ok(d.fields.includes(text),c.id);}
 for(const file of ['app/page.tsx','components/PortalHeader.tsx','components/PortalPages.tsx'])assert.match(await readFile(file,'utf8'),/href="\/courses"/);
});
