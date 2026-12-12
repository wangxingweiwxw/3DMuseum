import {build} from 'esbuild';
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
// Bundle the dynamic 3D import separately; the homepage never downloads Three.js.
const bundled=await build({entryPoints:[path.join(root,'assets/js/museum-app.js')],outdir:path.join(out,'assets/app'),bundle:true,splitting:true,format:'esm',minify:true,target:'es2022',entryNames:'[name]-[hash]',chunkNames:'chunk-[hash]',metafile:true,alias:{'three/addons':path.join(root,'assets/vendor/three/examples/jsm'),'three':path.join(root,'assets/vendor/three/runtime/three.module.js')},plugins:[{name:'stable-decoder-urls',setup(b){b.onLoad({filter:/\.js$/},async args=>{let contents=fs.readFileSync(args.path,'utf8');if(contents.includes('import.meta.url'))contents=contents.replace(/new URL\(\s*(['"])([^'"]+)\1,\s*import\.meta\.url\s*\)/g,(_,q,relative)=>{const absolute=path.resolve(path.dirname(args.path),relative);const url='./'+path.relative(root,absolute).split(path.sep).join('/')+(relative.endsWith('/')?'/':'');return `new URL(${JSON.stringify(url)},document.baseURI)`;});return {contents,loader:'js'};});}}]});
const entry=Object.entries(bundled.metafile.outputs).find(([,value])=>value.entryPoint?.endsWith('museum-app.js'))[0];
const entryUrl='./'+path.relative(out,path.resolve(entry)).split(path.sep).join('/');
fs.writeFileSync(path.join(out,'index.html'),html.replace('./assets/js/museum-app.js',entryUrl));
console.log('Production entry:',entryUrl);
const files=fs.readdirSync(out,{recursive:true,withFileTypes:true}).filter(e=>e.isFile());
for(const e of files){const full=path.join(e.parentPath,e.name);if(fs.statSync(full).size>25*1024*1024)throw Error(`Pages asset exceeds 25 MiB: ${full}`);}
console.log(`Built ${files.length} static files, including Three.js runtime and Draco decoder.`);
