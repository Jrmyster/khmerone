// Copy approved, pinned OCR runtime and models to our own asset origin only.
import {mkdir,copyFile,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {dirname,join,resolve} from 'node:path';
const require=createRequire(import.meta.url);
const t=dirname(require.resolve('tesseract.js/package.json'));
const core=dirname(createRequire(join(t,'package.json')).resolve('tesseract.js-core/package.json'));
const out='public/everyday-ocr-v7';
await mkdir(out,{recursive:true});
for(const f of ['tesseract.esm.min.js','worker.min.js','tesseract.min.js.LICENSE.txt','worker.min.js.LICENSE.txt'])await copyFile(join(t,'dist',f),join(out,f));
for(const f of ['tesseract-core-lstm.wasm.js','tesseract-core-simd-lstm.wasm.js','tesseract-core-relaxedsimd-lstm.wasm.js'])await copyFile(join(core,f),join(out,f));
await copyFile(join(core,'LICENSE'),join(out,'CORE-LICENSE.txt'));
await copyFile(join(t,'LICENSE.md'),join(out,'TESSERACT-LICENSE.txt'));
for(const lang of ['khm','eng']){
 const pkg=dirname(require.resolve('@tesseract.js-data/'+lang+'/package.json'));
 await copyFile(join(pkg,'4.0.0_best_int',lang+'.traineddata.gz'),join(out,lang+'.traineddata.gz'));
}
await writeFile(join(out,'NOTICE.txt'),'Tesseract.js and Tesseract.js-core 7.0.0 (Apache-2.0); English and Khmer trained data from @tesseract.js-data packages 1.0.0, originating in Tesseract OCR trained data (https://github.com/tesseract-ocr/tessdata_best). See attached Apache license. Packages are downloaded at build time; user images stay on device.\n');
const licenses=[['pdf-lib','LICENSE.md'],['@zxing/browser','LICENSE'],['khmer-chhankitek-calendar','LICENSE']];
let credit='Khmer One Everyday Life Tools\n\n';
for(const [pkg,license] of licenses){
 const root=join('node_modules',pkg);
 const {readFile}=await import('node:fs/promises');
 credit+=pkg+'\n'+await readFile(join(root,license),'utf8')+'\n\n';
}
const zxingRoot=dirname(createRequire(require.resolve('@zxing/browser')).resolve('@zxing/library/package.json'));
credit+='@zxing/library\n'+await (await import('node:fs/promises')).readFile(join(zxingRoot,'LICENSE'),'utf8')+'\n';
await mkdir('public/everyday',{recursive:true});
await writeFile('public/everyday/licenses.txt',credit+'Tesseract.js runtime and models: /everyday-ocr-v7/NOTICE.txt\n');
