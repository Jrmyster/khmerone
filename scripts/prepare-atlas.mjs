import {readFile, writeFile, mkdir,copyFile,realpath} from 'node:fs/promises';
import {createRequire} from 'node:module';
const {build}=createRequire(await realpath('node_modules/wrangler/package.json'))('esbuild');
const root='public/atlas/';
const read=async file=>JSON.parse(await readFile(file,'utf8'));
const lessons=await read('data/atlas.json');
const index=await read('data/atlas-index.json');
if(index.length!==lessons.length||lessons.some((d,i)=>Object.keys(index[i]).some(k=>JSON.stringify(d[k])!==JSON.stringify(index[i][k]))))throw Error('3D catalog mismatch');
const sources=await read(root+'sources.json');
await build({entryPoints:['atlas/scene.js'],bundle:true,format:'esm',minify:true,outfile:root+'renderer.js',legalComments:'inline'});
await copyFile('node_modules/three/LICENSE',root+'three.txt');
for(const lesson of [null,...lessons]){
  const folder=root+(lesson?lesson.id+'/':'');
  await mkdir(folder,{recursive:true});
  const title=lesson?.title.en||'3D Learning Studio';
  const credits=sources.filter(row=>lesson?.items.some(item=>item[6]===row[0]));
  const data=JSON.stringify({index,lesson,credits}).replaceAll('<','\\u003c');
  await writeFile(folder+'index.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#080f25"><title>${title} · Khmer One</title><link rel="stylesheet" href="/atlas/studio.css"></head><body><header></header><main><h1>${title}</h1><noscript>Enable JavaScript for these activities. សូមបើក JavaScript</noscript></main><footer></footer><script type="application/json" id="content">${data}</script><script type="module" src="/atlas/studio.js"></script></body></html>`);
}
