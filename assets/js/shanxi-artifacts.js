import {GLTFLoader} from './museum-gltf.js';
import {SHANXI_ARTIFACTS,SHANXI_ARTIFACT_NOTE} from './shanxi-artifact-data.mjs';
const loader=new GLTFLoader();
export function artifactInfo(item){const data=SHANXI_ARTIFACTS[item.name];return {...data,previewPhoto:item.photos[data.photo].url,introduction:data.introduction,model:{note:SHANXI_ARTIFACT_NOTE,source:'./assets/museum/shanxi-artifacts/SOURCES.md',sourceLabel:'查看模型制作与参考说明 ↗',license:'',file:data.file+'.glb'}};}
export async function loadShanxiArtifact(item,parent,index,hits){const data=SHANXI_ARTIFACTS[item.name],gltf=await loader.loadAsync('./assets/museum/shanxi-artifacts/'+data.file+'.glb');gltf.scene.traverse(o=>{if(o.isMesh){o.userData={...o.userData,index,artifact:data.file};hits.push(o);}});parent.add(gltf.scene);return gltf.scene;}
