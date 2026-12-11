import * as THREE from 'three';
import {GLTFLoader} from './museum-gltf.js';

// These are display dimensions of artistic reconstructions, not fossil measurements.
// Argentinosaurus is deliberately a reduced study to fit the gallery's headroom.
export const ANIMAL_MODELS={
  '阿根廷龙':{file:'argentinosaurus',extent:12,yaw:0,note:'缩尺外形研究 · 展示纵深 12 m；不是原大骨架'},
  '东北虎':{file:'siberian-tiger',extent:3,yaw:-Math.PI/3,note:'AI 外形复原 · 展示长轴约 3 m'},
  '刃齿虎':{file:'saber-toothed-cat',extent:2.3,yaw:Math.PI/2,note:'剑齿猫类外形参考 · 未确认到具体种'},
  '多棘沱江龙':{file:'tuojiangosaurus',extent:6,yaw:Math.PI/2,note:'沱江龙外形复原 · 非多棘沱江龙标本扫描'},
  '小熊猫':{file:'red-panda',extent:1,yaw:Math.PI/3,note:'AI 外形复原 · 展示长轴约 1 m'},
  '披毛犀':{file:'woolly-rhinoceros',extent:3.6,yaw:Math.PI/3,note:'AI 外形复原 · 展示长轴约 3.6 m'},
  '獐':{file:'chinese-water-deer',extent:1.1,yaw:-Math.PI/2,note:'AI 外形复原 · 展示长轴约 1.1 m'},
  '美洲大地懒':{file:'megatherium',extent:4,yaw:-Math.PI/4,note:'大地懒属外形参考 · 展示长轴约 4 m'}
};
const material=(color)=>new THREE.MeshStandardMaterial({color,roughness:.86});
export function loadAnimal(it,index,display,hits,onLoaded){
  const spec=ANIMAL_MODELS[it.name];if(!spec)return Promise.resolve(null);
  const loader=new GLTFLoader();return loader.loadAsync('./assets/museum/specimens/'+spec.file+'.glb').then(gltf=>{
    const model=gltf.scene,b=new THREE.Box3().setFromObject(model),s=b.getSize(new THREE.Vector3());
    model.scale.multiplyScalar(spec.extent/Math.max(s.x,s.z));model.updateMatrixWorld(true);
    const bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
    const small=spec.extent<1.5,baseY=small?.7:.18;model.position.set(-center.x,-bounds.min.y+baseY,-center.z);
    const mount=new THREE.Group();mount.rotation.y=spec.yaw;mount.add(model);display.add(mount);
    const base=new THREE.Mesh(new THREE.BoxGeometry(Math.max(size.x+.7,1.7),baseY,Math.max(size.z+.7,1.7)),material('#d5c7aa'));base.position.y=baseY/2;mount.add(base);base.userData.solid=true;
    const edge=new THREE.LineSegments(new THREE.EdgesGeometry(base.geometry),new THREE.LineBasicMaterial({color:'#887147'}));edge.position.copy(base.position);mount.add(edge);
    for(let m=0;m<=Math.floor(size.z);m++){const tick=new THREE.Mesh(new THREE.BoxGeometry(.24,.015,.035),material('#6f624b'));tick.position.set(size.x/2+.2,baseY+.01,-size.z/2+m);mount.add(tick);}
    // Discreet habitat material gives each bay depth without using photo billboards.
    if(small){const branch=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,1.3,8),material('#81735b'));branch.rotation.z=.9;branch.position.set(.25,.9,-.4);display.add(branch);}
    model.traverse(o=>{if(o.isMesh){o.userData.index=index;hits.push(o);o.castShadow=true;o.receiveShadow=true;}});
    const record={...spec,size:size.toArray(),source:'https://mint.gg/free-3d-models/'+spec.file,license:'CC0 1.0 · Mint AI 外形复原，非上海馆藏扫描'};
    display.userData.animal=record;onLoaded(record);return record;
  }).catch(error=>{display.userData.loadError=true;console.warn('Animal model unavailable',spec.file,error);onLoaded(null);return null;});
}
