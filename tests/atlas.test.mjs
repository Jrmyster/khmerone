import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const json=async p=>JSON.parse(await readFile(p,'utf8'));
const lessons=await json('data/atlas.json'),credits=await json('public/atlas/sources.json');
test('3D studio has ten distinct bilingual learning routes and 33 quiz prompts',async()=>{
  assert.equal(lessons.length,10);
  assert.equal(new Set(lessons.map(d=>d.id)).size,10);
  assert.equal(lessons.flatMap(d=>d.items).length,33);
  const pages=await json('data/publicSearch.generated.json');
  for(const d of lessons){
    const page=pages.find(p=>p.href==='/atlas/'+d.id+'/');
    assert.ok(page);
    assert.ok(d.items.length>=3);
    for(const i of [0,1]) assert.equal(new Set(d.items.map(row=>row[i])).size,d.items.length);
    for(const [n,row] of d.items.entries()){
      for(const i of [1,3,5])assert.match(row[i],/[\u1780-\u17ff]/);
      for(const field of row.slice(0,6))assert.ok(page.fields.includes(field));
      const poster=await readFile('public/atlas/views/'+d.id+n+'.webp');
      assert.equal(poster.toString('ascii',8,12),'WEBP');
    }
  }
});
test('every third-party model has credit, a known source and complete embedded geometry',async()=>{
  const files=lessons.flatMap(d=>d.items.map(r=>r[6]).filter(Boolean));
  assert.equal(files.length,15);
  for(const file of files){
    const [,name,author,license,link,,size]=credits.find(c=>c[0]===file);
    assert.ok(author&&name);
    assert.ok(license==='CC0-1.0'||(author==='NASA (3D Resources)'&&license.startsWith('NASA media')));
    assert.ok(link.startsWith('https://huggingface.co/datasets/'));
    const glb=await readFile('public/atlas/models/'+file+'.glb');
    assert.equal(glb.length,size);assert.equal(glb.readUInt32LE(8),size);
    assert.equal(glb.toString('ascii',0,4),'glTF');
    const scene=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
    assert.ok(scene.meshes.length>0);
    assert.ok([...scene.buffers,...(scene.images||[])].every(r=>!r.uri));
  }
});
