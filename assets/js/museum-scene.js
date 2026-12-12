import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from './museum-gltf.js';
import {createShanghaiHall} from './shanghai-hall.js';
import {createShanghaiGuide} from './shanghai-guide.js';
import {createShanxiHall} from './shanxi-hall.js';
import {createShanxiGuide} from './shanxi-guide.js';
import {createJiahuHall} from './jiahu-hall.js';
import {createJiahuGuide} from './jiahu-guide.js';
import {createYanchengHall} from './yancheng-hall.js';
import {createYanchengGuide} from './yancheng-guide.js';
import {createMuseumWalk} from './museum-walk.js';

export async function createMuseumScene(canvas,onSelect){
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.localClippingEnabled=true;
 const scene=new THREE.Scene();scene.background=new THREE.Color('#203831');scene.fog=new THREE.Fog('#203831',85,160);
 const camera=new THREE.PerspectiveCamera(42,1,.1,600);const controls=new OrbitControls(camera,canvas);controls.enableDamping=true;controls.maxPolarAngle=Math.PI*.49;controls.minDistance=4;controls.maxDistance=210;
 const ambient=new THREE.HemisphereLight(0xfff4df,0x526b60,2.7);scene.add(ambient);const light=new THREE.DirectionalLight(0xffecd1,2.5);light.position.set(-20,40,30);scene.add(light);
 const model=await new GLTFLoader().loadAsync('./assets/museum/hall.glb');const box=new THREE.Box3().setFromObject(model.scene),center=box.getCenter(new THREE.Vector3());model.scene.position.set(-center.x,-box.min.y,-center.z);
 model.scene.traverse(o=>{if(o.isMesh){o.geometry.computeVertexNormals();o.material.clippingPlanes=[new THREE.Plane(new THREE.Vector3(0,-1,0),3.6)];}});scene.add(model.scene);
 const floor=new THREE.Mesh(new THREE.BoxGeometry(61,.35,41),new THREE.MeshStandardMaterial({color:0x647263,roughness:1}));floor.position.y=-.4;scene.add(floor);
 const markers=new THREE.Group();scene.add(markers);let selected=0;
 let shanghaiActive=false,shanxiActive=false,jiahuActive=false,yanchengActive=false,sharedWalk=null;
 const currentHall=()=>shanghaiActive?shanghai:shanxiActive?shanxi:jiahuActive?jiahu:yanchengActive?yancheng:null;
 function walkFactory(options,profile){sharedWalk??=createMuseumWalk(options);return {...sharedWalk,activate(v){if(v)sharedWalk.configure(options,profile);sharedWalk.activate(v);}};}
 let shanghai,shanxi,jiahu,yancheng,guide,shanxiGuide,jiahuGuide,yanchengGuide;
 function ensureHall(id){
  if(id==='shanghai'&&!shanghai){shanghai=createShanghaiHall({scene,camera,controls,onSelect,onChange:s=>guide?.update(s)});guide=createShanghaiGuide(shanghai);shanghai.initWalk(canvas,walkFactory);}
  if(id==='shanxi'&&!shanxi){shanxi=createShanxiHall({scene,camera,controls,onSelect,onChange:s=>shanxiGuide?.update(s)});shanxiGuide=createShanxiGuide(shanxi);shanxi.initWalk(canvas,walkFactory);}
  if(id==='jiahu'&&!jiahu){jiahu=createJiahuHall({scene,camera,controls,onSelect,onChange:s=>jiahuGuide?.update(s)});jiahuGuide=createJiahuGuide(jiahu);jiahu.initWalk(canvas,walkFactory);}
  if(id==='yancheng'&&!yancheng){yancheng=createYanchengHall({scene,camera,controls,onSelect,onChange:s=>yanchengGuide?.update(s)});yanchengGuide=createYanchengGuide(yancheng);yancheng.initWalk(canvas,walkFactory);}
 }
 if(new URLSearchParams(location.search).has('museum-debug'))globalThis.__museumDebug={state:()=>currentHall()?.getState(),step:(dt,time)=>currentHall()?.update(dt,time)};
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
 function overview(){if(currentHall())return currentHall().overview();const factor=Math.max(1,1.3/(canvas.clientWidth/canvas.clientHeight));camera.position.set(48*factor,45*factor,56*factor);controls.target.set(0,0,0);controls.update();}
 function inside(){if(currentHall())return currentHall().inside();const p=markers.children[selected]?.position||new THREE.Vector3();camera.position.set(p.x+3,3.4,p.z+7);controls.target.copy(p);controls.update();}
 function setExhibits(items,museumId){ensureHall(museumId);shanghai?.activate(false);shanxi?.activate(false);guide?.activate(false);shanxiGuide?.activate(false);jiahu?.activate(false);jiahuGuide?.activate(false);yancheng?.activate(false);yanchengGuide?.activate(false);shanghaiActive=museumId==='shanghai';shanxiActive=museumId==='shanxi';jiahuActive=museumId==='jiahu';yanchengActive=museumId==='yancheng';const custom=!!currentHall();model.scene.visible=floor.visible=markers.visible=!custom;canvas.dataset.museum=museumId;
 ambient.intensity=custom?1.9:2.7;light.intensity=custom?1.65:2.5;scene.background.set(yanchengActive?'#e5e7df':jiahuActive?'#e8eadc':shanxiActive?'#eee6d8':shanghaiActive?'#e5e9e1':'#203831');scene.fog=custom?null:new THREE.Fog('#203831',85,160);
 if(custom){if(shanghaiActive)guide.activate(true);else if(shanxiActive)shanxiGuide.activate(true);else if(jiahuActive)jiahuGuide.activate(true);else yanchengGuide.activate(true);currentHall().activate(true);currentHall().setExhibits(items);return;}
 document.querySelector('#canvas-wrap .scene-label>span').textContent='虚拟策展空间';document.querySelector('#model-status').textContent='展厅已就绪 · 金色圆点对应当前馆展品 · 剖顶视图';delete canvas.dataset.floor;document.querySelector('.scene-controls span').textContent='拖动环视 · 滚轮缩放 · 点击金色展位';
 for(const child of [...markers.children]){child.geometry.dispose();child.material.dispose();markers.remove(child);}for(let i=0;i<items.length;i++){const marker=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,.18,24),new THREE.MeshStandardMaterial({color:0xd5ac65,emissive:0x54431a}));const columns=Math.min(6,items.length);marker.position.set(-21+(i%columns)*(42/Math.max(1,columns-1)),3.8,-11+Math.floor(i/columns)*5);marker.userData.index=i;markers.add(marker);}selected=0;overview();}
 function select(i,focus=true){if(currentHall())return currentHall().select(i,focus);selected=i;markers.children.forEach((o,n)=>{o.material.color.setHex(n===i?0xffffff:0xd5ac65);o.scale.setScalar(n===i?1.4:1);});}

 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();let start;
 canvas.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY];});canvas.addEventListener('pointerup',e=>{if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>6)return;const rect=canvas.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera);if(currentHall()){currentHall().pick(ray);return;}const hit=ray.intersectObjects(markers.children)[0];if(hit)onSelect(hit.object.userData.index);});
 new ResizeObserver(resize).observe(canvas.parentElement);overview();resize();let lastFrame=performance.now();renderer.setAnimationLoop(time=>{const dt=Math.min(.05,Math.max(.001,(time-lastFrame)/1000));lastFrame=time;if(!canvas.clientWidth||!canvas.clientHeight||document.hidden||!canvas.getClientRects().length)return;currentHall()?.update(dt,time);controls.update();renderer.render(scene,camera);});
 document.querySelector('#model-status').textContent='展厅已就绪 · 金色圆点对应当前馆展品 · 剖顶视图';
 return {setExhibits,select,resize,overview,inside};
}
