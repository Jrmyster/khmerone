// Keep the original pinned renderer, its controls and license on the Worker.
import {mkdir,copyFile} from 'node:fs/promises';
const root='public/engine-v170';
await mkdir(root+'/controls',{recursive:true});
for(const [source,target] of [['build/three.module.min.js','three.module.min.js'],['examples/jsm/controls/OrbitControls.js','controls/OrbitControls.js'],['LICENSE','LICENSE.txt']]){
 await copyFile('node_modules/three/'+source,root+'/'+target);
}
await import('./prepare-atlas.mjs');
