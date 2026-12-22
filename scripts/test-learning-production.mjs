// Checks server rendering in the real Workers runtime after `pnpm build`.
// No browser, microphone, live Azure request or remote Cloudflare write is involved.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {realpathSync,readdirSync} from 'node:fs';
import {resolve} from 'node:path';
const require=createRequire(realpathSync('node_modules/wrangler/package.json'));
const {Miniflare}=require('miniflare');
const root=resolve('dist/server');
const files=['index.js',...readdirSync(root,{recursive:true}).filter(f=>/\.(m?js)$/.test(f)&&f!=='index.js')];
const mf=new Miniflare({modules:files.map(f=>({type:'ESModule',path:resolve(root,f)})),modulesRoot:root,compatibilityDate:'2026-05-15',compatibilityFlags:['nodejs_compat'],durableObjects:{QUIZ_ROOMS:{className:'QuizRoom',useSQLite:true}}});
const pages={'/guide':'How to use Khmer One','/classroom':'Classroom','/everyday/stock':'Inventory','/everyday/fuel':'Motorcycle fuel','/everyday/chat':'Messaging practice','/everyday/contact':'Emergency contact card','/everyday/market':'At the counter','/everyday/farm':'Rice field notebook','/everyday/books':'The Asia Foundation','/everyday/qr-reader':'QR Code Reader','/':'Search by name or browse by category.', '/pathways':'Build a useful skill', '/community':'Community learning', '/offline-guide':'Learning with less internet', '/school-connect':'School Connect Cambodia', '/cambodia-tomorrow':'Cambodia Tomorrow', '/learning':'Small discoveries.','/learning/dictionary':'Talking STEM Dictionary','/learning/speaking':'English Speaking Practice','/learning/quiz-maker':'Listening Quiz Maker','/learning/stories':'Bilingual Story Library','/learning/announcements':'School Announcement Maker','/learning/translation':'Lesson Translation Workbench','/learning/live-quiz':'Live Classroom Quiz','/learning/exchange':'School Connect Exchange','/teacher-audio':'teacher-audio-shell'};
try{
 const search=await mf.dispatchFetch('https://khmerone.test/search?q=photosynthesis');assert.equal(search.status,200);assert.ok((await search.text()).includes('Search Khmer One'));console.log('PASS /search');
 for(const [path,expected] of Object.entries(pages)){
  const response=await mf.dispatchFetch('https://khmerone.test'+path);
  assert.equal(response.status,200,path);const html=await response.text();assert.ok(html.includes(expected),`${path}: expected visible content`);assert.ok(!html.includes('Internal Server Error'),path);console.log(`PASS ${path}`);
  if(path==='/'){
   const actions=html.split('class="we-actions"')[1]?.split('</div>')[0] ?? '';
   assert.deepEqual([...actions.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),[
    '/?category=english-reading#directory','/?category=science-math-computing#directory',
    '/?view=workbench','/khmer-maps/','/everyday/document-scanner','/?category=work-money-skills#directory'
   ],'Six homepage actions must be available before hydration');
   for(const href of ['/?view=town','/?view=tools#directory','/?view=tools#search-tools','/?saved=1#directory','/?view=classic']){
    assert.ok(html.includes(`href="${href}"`),`Missing homepage link ${href}`);
   }
  }
 }
 const missing=await mf.dispatchFetch('https://khmerone.test/learning/not-a-tool');assert.equal(missing.status,404);await missing.body?.cancel();console.log('PASS unknown tool returns 404');
}finally{await mf.dispose();}
