import * as T from 'three';
import {GLTFLoader} from './museum-gltf.js';
import {JIAHU_OFFICIAL_ASSETS,JIAHU_MODEL_MAP,JIAHU_BOOK_NOTES} from './jiahu-artifact-data.mjs';
const loader=new GLTFLoader(),cache=new Map();
const mat=color=>new T.MeshStandardMaterial({color,roughness:.86});
const bone=mat('#d7c7a0'),dark=mat('#64513d'),clay=mat('#b08663'),stone=mat('#8e9690'),jade=mat('#54a69c');
function mesh(g,geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o;}
function ell(g,x,y,z,a,b,c,m){const o=mesh(g,new T.SphereGeometry(1,16,10),m,x,y,z);o.scale.set(a,b,c);return o;}
function stick(g,x,z,length=.9,r=.035){const o=mesh(g,new T.CylinderGeometry(r,r*.7,length,12),bone,x,.12,z);o.rotation.z=Math.PI/2;return o;}
function pot(g,x=0,z=0,scale=1){const points=[[0,0],[.22,0],[.55,.25],[.6,.65],[.36,.88],[.37,.98],[.3,.98],[.29,.89],[.5,.63],[.46,.28],[.15,.1],[0,.1]].map(p=>new T.Vector2(...p));const o=mesh(g,new T.LatheGeometry(points,32),clay,x,0,z);o.scale.setScalar(scale);return o;}
export function referenceArtifact(name){const g=new T.Group();
 if(name.includes('笛')){const pair=name.includes('双'),holes=name.includes('二孔')?2:7;for(let k=0;k<(pair?2:1);k++){stick(g,0,k*.3,2,.085);for(let i=0;i<holes;i++){const o=mesh(g,new T.CircleGeometry(.027,12),dark,-.7+i*1.4/(holes-1),.207,k*.3);o.rotation.x=-Math.PI/2;}}}
 else if(name.includes('陶片')){const shape=new T.Shape();shape.moveTo(-.6,-.4);shape.lineTo(.4,-.5);shape.lineTo(.65,.05);shape.lineTo(.1,.5);shape.lineTo(-.65,.2);shape.closePath();const o=mesh(g,new T.ExtrudeGeometry(shape,{depth:.1,bevelEnabled:true,bevelSize:.035,bevelThickness:.03,bevelSegments:1}),clay);o.rotation.x=-Math.PI/2;}
 else if(name.includes('稻')){const tray=mesh(g,new T.BoxGeometry(1.7,.07,1),dark);for(let i=0;i<23;i++)ell(g,Math.sin(i*13)*.7,.09,Math.cos(i*7)*.37,.07,.026,.025,bone);}
 else if(name.includes('鼎')||name.includes('壶')){pot(g);if(name.includes('组合')){pot(g,-.8,.3,.5);pot(g,.8,.3,.65);}else for(let n=0;n<3;n++){const a=n*Math.PI*2/3;mesh(g,new T.ConeGeometry(.12,.4,10),clay,Math.cos(a)*.35,-.1,Math.sin(a)*.35);}}
 else if(name.includes('龟')){for(let k=0;k<3;k++)ell(g,(k-1)*.55,.15,(k%2)*.25,.4,.16,.55,dark);}
 else if(name.includes('颌')){const pts=[];for(let i=0;i<=16;i++){const a=i*Math.PI/16;pts.push(new T.Vector3(Math.cos(a)*.7,.15,Math.sin(a)*.55));}mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),28,.1,8,false),bone);for(let i=1;i<9;i++){const a=i*Math.PI/9;mesh(g,new T.ConeGeometry(.05,.16,8),bone,Math.cos(a)*.7,.3,Math.sin(a)*.55);}}
 else if(name.includes('纺轮')||name.includes('石环')){const o=mesh(g,new T.TorusGeometry(.4,.15,12,32),name.includes('石')?stone:clay);o.rotation.x=-Math.PI/2;}
 else if(name.includes('绿松石')){ell(g,0,.1,0,.3,.08,.4,jade);}
 else if(name.includes('磨')){ell(g,0,.13,0,.8,.13,.55,stone);const o=mesh(g,new T.CylinderGeometry(.12,.12,1,12),stone,0,.3,0);o.rotation.z=Math.PI/2;}
 else if(name.includes('铲')||name.includes('镰')||name.includes('锛')||name.includes('石凿')){const o=mesh(g,new T.BoxGeometry(1.2,.13,name.includes('铲')?.6:.28),stone);o.rotation.y=.2;}
 else if(name.includes('网坠')){for(let n=0;n<3;n++)ell(g,(n-1)*.5,.12,0,.18,.12,.2,clay);}
 else if(name.includes('叉')){stick(g,0,0,1.3,.07);for(const z of [-.18,.18]){const b=stick(g,.5,z,.55,.045);b.rotation.y=z>0?-.45:.45;}}
 else if(name.includes('柄')){for(let n=0;n<(name.includes('成对')?2:1);n++)stick(g,0,n*.25,1.3,.09);}
 else if(name.includes('骨板'))mesh(g,new T.BoxGeometry(1.4,.08,.36),bone);
 else{const o=mesh(g,new T.ConeGeometry(name.includes('针')?.02:.08,1.5,12),bone);o.rotation.z=Math.PI/2;}
 return fit(g);
}
function fit(root){root.updateMatrixWorld(true);let b=new T.Box3().setFromObject(root),s=b.getSize(new T.Vector3());const wrapper=new T.Group();wrapper.add(root);wrapper.scale.setScalar(Math.min(2.25/s.x,1.65/s.y,1.65/s.z));b=new T.Box3().setFromObject(wrapper);const c=b.getCenter(new T.Vector3());wrapper.position.set(-c.x,-b.min.y,-c.z);return wrapper;}
export function jiahuInfo(item,index){const asset=JIAHU_OFFICIAL_ASSETS[JIAHU_MODEL_MAP[index]],intro=JIAHU_BOOK_NOTES[item.name]||`观察${item.name}的整体轮廓、加工痕迹与表面细节，再与活动照片对照。不同材质与器形记录着贾湖先民制作和使用器物的线索。展位按主题安排，具体年代、尺寸与用途以馆方研究为准。`;
 return {previewPhoto:item.photos[0].url,summary:intro.split('。').slice(0,2).join('。')+'。',introduction:intro,official:asset||null,model:{note:asset?`官方三维标本：${asset.title}。作为同类器物对照，不宣称与活动照片为同一件；展示尺寸已适配展柜。`:'根据活动素材制作的简化参考形体，非馆藏扫描；形状与展示尺寸不作为考古复原依据。',source:asset?.url||'./assets/museum/jiahu-reference/SOURCES.md',sourceLabel:asset?'查看这件官方三维标本 ↗':'查看建模参考说明 ↗'}};
}
export async function loadOfficialArtifact(asset,parent,index,hits){if(!cache.has(asset.file))cache.set(asset.file,loader.loadAsync('./assets/museum/jiahu-models/'+asset.file));const gltf=await cache.get(asset.file),root=gltf.scene.clone(true);if(asset.file==='scene317.glb'){const b=new T.Box3().setFromObject(root),s=b.getSize(new T.Vector3());if(s.y>s.x&&s.y>s.z)root.rotation.z+=Math.PI/2;}
 const fitted=fit(root);fitted.traverse(o=>{if(o.isMesh){const adapt=m=>{const c=m.clone();c.metalness=0;c.roughness=Math.max(.65,c.roughness);return c;};o.material=Array.isArray(o.material)?o.material.map(adapt):adapt(o.material);o.userData={index,official:true};hits.push(o);}});parent.add(fitted);return fitted;
}
