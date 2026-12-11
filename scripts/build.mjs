import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const required=['index.html','assets/vendor/three/runtime/three.module.js','assets/vendor/three/runtime/three.core.js','assets/vendor/three/examples/jsm/loaders/GLTFLoader.js','assets/vendor/three/examples/jsm/loaders/DRACOLoader.js','assets/vendor/three/examples/jsm/libs/draco/gltf/draco_decoder.wasm'];
for(const file of required)if(!fs.existsSync(path.join(root,file)))throw Error(`Missing runtime asset: ${file}`);
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
if(!html.includes('assets/vendor/three/runtime/three.module.js'))throw Error('Three.js import map must point to the committed runtime directory');
const out=path.join(root,'dist');
fs.mkdirSync(out,{recursive:true});
for(const file of ['index.html','assets','media'])fs.cpSync(path.join(root,file),path.join(out,file),{recursive:true});
for(const file of ['_headers','404.html'])fs.copyFileSync(path.join(root,'cloudflare',file),path.join(out,file));
const files=fs.readdirSync(out,{recursive:true,withFileTypes:true}).filter(e=>e.isFile());
for(const e of files){const full=path.join(e.parentPath,e.name);if(fs.statSync(full).size>25*1024*1024)throw Error(`Pages asset exceeds 25 MiB: ${full}`);}
console.log(`Built ${files.length} static files, including Three.js runtime and Draco decoder.`);
