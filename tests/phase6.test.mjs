import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {realpathSync} from 'node:fs';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {PDFDocument,degrees} from 'pdf-lib';
import {toKhmerLunarDate,formatKhmerDate} from 'khmer-chhankitek-calendar';
const require=createRequire(realpathSync(resolve('node_modules/wrangler/package.json')));
const {build}=require('esbuild');
const tmp=await mkdtemp(join(tmpdir(),'everyday-'));after(()=>rm(tmp,{recursive:true,force:true}));
const outfile=join(tmp,'phase6.mjs');
await build({stdin:{contents:"export {apps} from './data/apps';export * from './data/phase6/catalog';export * from './lib/everyday';export * from './lib/directory';export {practiceLessons} from './data/phase3';",resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',outfile});
const {apps,phaseSixApps,utilityIds,practiceLessons,pageSelection,fitImage,webLink,replaceSelection,isoDate,monthCells,filterDirectory,initialFilters,directoryMeta}=await import(pathToFileURL(outfile).href);
test('six everyday tools extend the 49 original records without replacing or duplicating them',()=>{
 assert.equal(apps.length,146);assert.equal(phaseSixApps.length,6);assert.equal(new Set(apps.map(x=>x.id)).size,146);
 assert.deepEqual(apps.filter(x=>x.id!=='khmer-maps'&&!utilityIds.includes(x.id)&&!x.id.startsWith("life-")&&!x.id.startsWith("atlas-")).map(x=>x.id).sort(),practiceLessons.map(x=>x.id).sort());
 for(const a of phaseSixApps){assert.ok(a.title.en);assert.match(a.title.km,/[\u1780-\u17ff]/);assert.ok(a.url.startsWith('/everyday/'));assert.equal(a.offlineReady,false);assert.equal(directoryMeta(a).external,false);assert.equal(directoryMeta(a).connection,'online');assert.ok(filterDirectory(apps,{...initialFilters,q:a.title.km},[]).find(x=>x.id===a.id));}
});
test('all new routes and Khmer descriptions indexed',async()=>{
 const pages=JSON.parse(await readFile('data/publicSearch.generated.json','utf8'));
 for(const a of phaseSixApps){const page=pages.find(p=>p.href===a.url);assert.ok(page,a.id);assert.ok(page.fields.some(f=>/[\u1780-\u17ff]/.test(f)),a.id);assert.ok(await readFile('app'+a.url+'/page.tsx','utf8'));}
 assert.ok(pages.find(p=>p.href==='/everyday'));
});
test('PDF page selections are ordered and de-duplicated, with exact range validation',()=>{
 assert.deepEqual(pageSelection('',3),[0,1,2]);assert.deepEqual(pageSelection('3,1-2,3',4),[2,0,1]);
 for(const input of ['0','5','3-1','1,,2','1.2','x','1-99'])assert.throws(()=>pageSelection(input,4));
});
test('PDF-Lib merges pages from different files, extracts and rotates; output reopens',async()=>{
 const a=await PDFDocument.create(),b=await PDFDocument.create();
 a.addPage([200,300]);a.addPage([300,400]);b.addPage([400,500]);
 const out=await PDFDocument.create();
 for(const page of await out.copyPages(a,pageSelection('2',2))){page.setRotation(degrees(90));out.addPage(page);}
 for(const page of await out.copyPages(b,pageSelection('',1)))out.addPage(page);
 const reopened=await PDFDocument.load(await out.save());
 assert.equal(reopened.getPageCount(),2);assert.equal(reopened.getPage(0).getWidth(),300);assert.equal(reopened.getPage(0).getRotation().angle,90);assert.equal(reopened.getPage(1).getWidth(),400);
});
test('image resizing never upscales and preserves aspect ratio',()=>{
 assert.deepEqual(fitImage(4000,3000,1200),{width:1200,height:900});assert.deepEqual(fitImage(300,700,1200),{width:300,height:700});assert.deepEqual(fitImage(200,900,450),{width:100,height:450});assert.throws(()=>fitImage(0,4,4));
});
test('QR reader exposes only explicit HTTP(S) links, never credentials or arbitrary schemes',()=>{
 assert.equal(webLink('https://example.org/test'),'https://example.org/test');
 for(const s of ['javascript:alert(1)','data:text/html,test','file:///a','tel:123','https://name:password@example.org','KHQR payment','www.example.org'])assert.equal(webLink(s),null);
});
test('Khmer cursor editing preserves codepoints and subscript sequences',()=>{
 assert.deepEqual(replaceSelection('ក',1,1,'្រ'),{text:'ក្រ',caret:3});assert.deepEqual(replaceSelection('កខគ',1,2,'ង'),{text:'កងគ',caret:2});assert.deepEqual(replaceSelection('ក😀',3,3,'',true),{text:'ក',caret:1});
});
test('calendar grid handles leap years, weekday alignment and known Khmer dates',()=>{
 assert.equal(isoDate(2026,12,20),'2026-12-20');assert.equal(monthCells(2024,2).filter(Boolean).length,29);assert.equal(monthCells(2025,2).filter(Boolean).length,28);assert.equal(monthCells(2026,12).filter(x=>x===null).length,2);
 const value=toKhmerLunarDate('2026-12-20');assert.equal(value.gregorianDate,'2026-12-20');assert.equal(value.dayOfWeek,'អាទិត្យ');assert.ok(value.moonDay>0&&value.moonDay<=15);assert.match(formatKhmerDate('2026-12-20',{locale:'km'}),/[\u1780-\u17ff]/);assert.match(formatKhmerDate('2026-12-20',{locale:'en'}),/Sunday/);
});
test('OCR uses same-origin model/runtime and no file upload endpoint',async()=>{
 const source=await readFile('components/phase6/DocumentScanner.tsx','utf8');assert.match(source,/langPath:location.origin\+base/);assert.match(source,/workerPath:location.origin\+base/);assert.match(source,/w\.recognize\(canvas\)/);assert.ok(!source.includes('fetch('));assert.ok(!source.includes('FormData'));
});
