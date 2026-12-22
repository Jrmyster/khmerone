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
const tmp=await mkdtemp(join(tmpdir(),'personal-'));after(()=>rm(tmp,{recursive:true,force:true}));
const outfile=join(tmp,'phase5.mjs');
await build({stdin:{contents:"export {apps} from './data/apps'; export {courses} from './data/phase4'; export {practiceLessons} from './data/phase3'; export * from './data/phase5'; export * from './lib/personal-learning'; export * from './lib/learning-materials'; export * from './lib/course-progress'; export {progressKey} from './lib/practice';",resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',outfile});
const {apps,courses,practiceLessons,diagnosticItems,reviewCards,schoolConnections,learningKeys,diagnosticOptions,readAssessment,recommendations,readReview,scheduleReview,dueReviews,resumeHref,makeMaterial,materialHtml,courseProgressKey,progressKey}=await import(pathToFileURL(outfile).href);
const day=86400000;
test('preserves all 49 tools, 15 pathways, 58 ordered steps and 98 knowledge questions',()=>{
 assert.equal(apps.length,146);assert.equal(courses.length,15);assert.equal(courses.flatMap(c=>c.steps).length,58);assert.equal(practiceLessons.length,49);assert.equal(reviewCards.filter(c=>c.kind==='knowledge').length,98);
});
test('diagnostic has twelve questions, six categories, exactly one correct option and varied answer positions',()=>{
 assert.equal(diagnosticItems.length,12);assert.equal(new Set(diagnosticItems.map(q=>q.category)).size,6);const positions=new Set();
 for(const item of diagnosticItems){assert.equal(diagnosticItems.filter(q=>q.category===item.category).length,2);assert.ok(courses.some(c=>c.category===item.category&&c.steps.some(s=>s.appId===item.appId)));const options=diagnosticOptions(item);assert.equal(options.filter(o=>o.correct).length,1);positions.add(options.findIndex(o=>o.correct));assert.match(item.question.prompt[1],/[\u1780-\u17ff]/);}
 assert.ok(positions.size>=2);
});
test('diagnostic answers and six course recommendations are bounded; missed topics drive suggestions',()=>{
 const answers=Object.fromEntries(diagnosticItems.map(i=>[i.id,diagnosticOptions(i).findIndex(o=>!o.correct)]));
 const recs=recommendations(diagnosticItems,answers,courses);assert.equal(recs.length,6);
 for(const r of recs){assert.equal(r.score,0);assert.equal(r.total,2);assert.equal(r.course.category,r.category);assert.ok(r.course.steps.some(s=>r.missed.includes(s.appId)));}
 const correct=Object.fromEntries(diagnosticItems.map(i=>[i.id,diagnosticOptions(i).findIndex(o=>o.correct)]));
 assert.equal(recommendations(diagnosticItems,correct,courses).reduce((n,r)=>n+r.score,0),12);
 assert.deepEqual(readAssessment(JSON.stringify({version:1,answers:{...correct,invalid:2}}),diagnosticItems),correct);
 assert.deepEqual(readAssessment('{"version":2}',diagnosticItems),{});assert.deepEqual(readAssessment('not json',diagnosticItems),{});
});
test('review has 170 unique bilingual cards, 72 vocabulary directed cards and knowledge coverage in six categories',()=>{
 assert.equal(reviewCards.length,170);assert.equal(new Set(reviewCards.map(c=>c.id)).size,170);
 assert.equal(reviewCards.filter(c=>c.kind==='vocabulary').length,72);
 assert.equal(new Set(reviewCards.flatMap(c=>c.categories)).size,6);
 for(const c of reviewCards){assert.ok(c.categories.length);assert.ok(apps.some(a=>a.id===c.appId));assert.equal(c.prompt.length,2);assert.equal(c.answer.length,2);assert.match(c.explanation[1],/[\u1780-\u17ff]/);}
});
test('spaced repetition intervals return missed cards after ten minutes, with 30-day cap',()=>{
 let entry;const now=1000000000000;
 for(const days of [1,3,7,14,30,30]){entry=scheduleReview(entry,true,now);assert.equal(entry.due,now+days*day);}
 assert.equal(entry.level,5);assert.equal(entry.reviews,6);entry=scheduleReview(entry,false,now);assert.equal(entry.level,0);assert.equal(entry.due,now+600000);
 const [card,other]=reviewCards;const schedule={[card.id]:entry};assert.deepEqual(dueReviews([card,other],schedule,now).map(c=>c.id),[other.id]);assert.ok(dueReviews([card,other],schedule,now+600000).some(c=>c.id===card.id));
 assert.deepEqual(readReview(JSON.stringify({version:1,entries:{...schedule,invalid:entry}}),reviewCards),schedule);
 assert.deepEqual(readReview(JSON.stringify({version:1,entries:{[card.id]:{level:99,due:1,reviews:1}}}),reviewCards),{});
});
test('local learning records cannot conflict with course or practice storage; resume links lead to next step',()=>{
 for(const c of courses){assert.notEqual(courseProgressKey(c.id),learningKeys.review);assert.notEqual(courseProgressKey(c.id),learningKeys.assessment);assert.equal(resumeHref(c,undefined),'/courses/'+c.id+'#step-'+c.steps[0].appId);}
 for(const a of apps)assert.ok(!Object.values(learningKeys).includes(progressKey(a.id)));
});
test('all 15 printable workbooks and teacher guides contain complete course material and separate answer keys',()=>{
 for(const c of courses){const student=makeMaterial(c,apps,practiceLessons,'student'),teacher=makeMaterial(c,apps,practiceLessons,'teacher');
 assert.equal(student.sections.length,c.steps.length);assert.equal(teacher.sections.length,c.steps.length);
 const html=materialHtml([student],'student','both'),key=materialHtml([teacher],'teacher','both');
 assert.match(html,/lang="en"/);assert.match(html,/lang="km"/);assert.match(html,/<div class="lines"/);assert.doesNotMatch(html,/<strong><span lang="en">/);assert.match(key,/<strong><span lang="en">/);
 assert.equal(teacher.sections.flatMap(s=>s.questions).length,c.steps.length*2);assert.ok(teacher.sections.every(s=>s.model));assert.ok(student.sections.every(s=>!s.model));}
});
test('standalone offline pack contains all concepts, 58 activities and 116 answerable prompts without runtime dependencies',()=>{
 const materials=courses.map(c=>makeMaterial(c,apps,practiceLessons,'offline'));
 const html=materialHtml(materials,'offline','both');
 assert.equal((html.match(/<article>/g)||[]).length,15);assert.equal((html.match(/<details><summary>/g)||[]).length,175);
 assert.doesNotMatch(html,/<script\b|<iframe\b|<img\b|<link\b|@import|url\(https?:/i);assert.ok(html.startsWith('<!doctype html>'));
 assert.ok(Buffer.byteLength(html)<1200000);assert.match(html,/does not contain interactive apps/);assert.match(html,/data:font\/woff2;base64,/);assert.match(html,/SIL OPEN FONT LICENSE/);
 assert.doesNotMatch(materialHtml([materials[0]],'offline','en'),/lang="km"/);
 assert.doesNotMatch(materialHtml([materials[0]],'offline','km'),/lang="en"/);
 const injected={...materials[0],title:['<script>alert(1)</script>','ខ្មែរ']};
 assert.doesNotMatch(materialHtml([injected],'offline','both'),/<script>/);
});
test('six external SCC recommendations connect valid local pathways to six distinct public destinations',()=>{
 assert.equal(schoolConnections.length,6);assert.equal(new Set(schoolConnections.map(c=>c.category)).size,6);assert.equal(new Set(schoolConnections.map(c=>c.url)).size,6);
 for(const c of schoolConnections){assert.equal(new URL(c.url).origin,'https://schoolconnectcambodia.com');assert.ok(courses.some(course=>course.id===c.courseId&&course.category===c.category));assert.match(c.activity[1],/[\u1780-\u17ff]/);}
});
test('personal hub is in global site search and linked from existing navigation and course pages',async()=>{
 const docs=JSON.parse(await readFile('data/publicSearch.generated.json','utf8'));
 assert.ok(docs.some(d=>d.href==='/my-learning'&&d.fields.includes('Spaced repetition review')));
 for(const file of ['app/page.tsx','components/PortalHeader.tsx','components/phase4/CourseIndex.tsx','components/phase4/CourseDetail.tsx'])assert.match(await readFile(file,'utf8'),/\/my-learning/);
});
