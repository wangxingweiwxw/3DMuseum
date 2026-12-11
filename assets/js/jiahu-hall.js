import * as T from 'three';
import * as NAV from './jiahu-navigation.mjs';
import {JIAHU_ZONES as ZONES,JIAHU_FLOORS as FLOORS,JIAHU_PLACEMENTS as PLACEMENTS,JIAHU_OUTLINE} from './jiahu-layout.mjs';
import {jiahuInfo,referenceArtifact,loadOfficialArtifact} from './jiahu-artifacts.js';
const material=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.85,...extra});
const sand=material('#ddd0b5'),earth=material('#b29375'),wood=material('#715a42'),cream=material('#f0e5cf'),bronze=material('#947a4c'),roofMat=material('#918d7c');
const glass=material('#b7d9d4',{transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide});
function mesh(g,geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o;}
function box(g,w,h,d,x,y,z,m){return mesh(g,new T.BoxGeometry(w,h,d),m,x,y,z);}
function disk(g,r,y,x,z,m){const o=mesh(g,new T.CircleGeometry(r,64),m,x,y,z);o.rotation.x=-Math.PI/2;return o;}
function tube(g,points,r,m){return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),points.length*2,r,6,false),m);}
function label(text,color='#6e5942',width=5){const c=document.createElement('canvas');c.width=768;c.height=144;const x=c.getContext('2d');x.fillStyle='#fff8e9';x.beginPath();x.roundRect(2,2,764,140,14);x.fill();x.strokeStyle=color;x.lineWidth=5;x.stroke();x.fillStyle=color;x.font='600 58px "Microsoft YaHei",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(text,384,73,730);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:true}));s.scale.set(width,width*144/768,1);return s;}
function footprint(g,mat,y,holes=[]){const s=new T.Shape();JIAHU_OUTLINE.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));s.closePath();for(const radius of holes){const h=new T.Path();h.absarc(0,0,radius,0,Math.PI*2,true);s.holes.push(h);}const geo=new T.ExtrudeGeometry(s,{depth:.25,bevelEnabled:false,curveSegments:64});geo.rotateX(-Math.PI/2);return mesh(g,geo,mat,0,y-.25,0);}
export function createJiahuHall({scene,camera,controls,onSelect,onChange}){
 const root=new T.Group();root.name='jiahu-courtyard-museum';root.visible=false;scene.add(root);
 const roofs=new T.Group(),outer=new T.Group(),labels=[],hits=[],exhibits=[],obstacles=[];root.add(roofs,outer);
 let walk=null,built=false,selected=0,exterior=false,zone='entry',move=null;
 function solid(w,h,d,x,y,z,m){const o=box(root,w,h,d,x,y,z,m);obstacles.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2,height:y+h/2});return o;}
 function addLabel(text,x,y,z,width,color,meta={}){const s=label(text,color,width);s.position.set(x,y,z);s.userData=meta;root.add(s);labels.push(s);hits.push(s);return s;}
 // The aerial photograph supplies the exterior vocabulary, not measured floor plans.
 const landscape=disk(root,54,-.35,0,0,material('#82936a'));
 const water=mesh(root,new T.CircleGeometry(1,64),material('#73978f',{roughness:.3}),-38,-.32,16);water.rotation.x=-Math.PI/2;water.scale.set(8,18,1);
 const floor=footprint(root,sand,0);floor.userData={ground:true};hits.push(floor);
 const court=disk(root,10.9,.015,0,0,cream);court.userData={ground:true};hits.push(court);
 for(const r of [3.5,6.2,8.8,10.8]){const ring=mesh(root,new T.RingGeometry(r,r+.09,96),bronze,0,.025,0);ring.rotation.x=-Math.PI/2;}
 footprint(roofs,roofMat,4.3,[11.5]);
 tube(roofs,JIAHU_OUTLINE.concat([JIAHU_OUTLINE[0]]).map(([x,z])=>[x,4.35,z]),.15,earth);
 const rim=[];for(let i=0;i<=96;i++){const a=i*Math.PI/48;rim.push([Math.cos(a)*11.5,4.3,Math.sin(a)*11.5]);}tube(roofs,rim,.17,earth);
 for(let i=0;i<JIAHU_OUTLINE.length;i++){const a=JIAHU_OUTLINE[i],b=JIAHU_OUTLINE[(i+1)%JIAHU_OUTLINE.length],x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;if(z>20&&Math.abs(x)<3.2)continue;const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);const wall=box(outer,len+.03,3.8,.18,x,1.9,z,i%6===0?earth:glass);wall.rotation.y=-Math.atan2(dz,dx);if(i%6===0)mesh(root,new T.CylinderGeometry(.12,.12,4.2,8),wood,x,2.1,z);}
 for(let n=0;n<24;n++){const a=n*Math.PI/12,x=Math.cos(a)*11.5,z=Math.sin(a)*11.5;mesh(root,new T.CylinderGeometry(.1,.1,4.2,8),wood,x,2.1,z);}
 for(const q of ZONES){if(q.id!=='entry'){disk(root,q.r-.4,.012,q.x,q.z,material(new T.Color(q.color).lerp(new T.Color('#f1e4c8'),.7)));}
  const r=q.id==='entry'?2.4:3.4;const drum=mesh(roofs,new T.CylinderGeometry(r,r,1.25,48,true),earth,q.x,4.85,q.z);drum.material=material('#ac8b6e',{side:T.DoubleSide});disk(roofs,r,5.49,q.x,q.z,material('#d4dfda',{roughness:.35}));const ring=mesh(roofs,new T.TorusGeometry(r,.1,6,48),cream,q.x,5.5,q.z);ring.rotation.x=Math.PI/2;
  addLabel(q.title+' · '+q.subtitle,q.x,3.5,q.z,7,q.color,{zone:q.id});
 }
 for(const [x,z,r] of [[-10,19,1.6],[-26,9,1.9],[-25,-14,2],[-7,-25,1.6],[16,-22,2.1],[29,2,1.8],[13,21,1.5]]){if(!Array.from({length:12},(_,i)=>NAV.onFloor('L1',x+Math.cos(i*Math.PI/6)*(r+.2),z+Math.sin(i*Math.PI/6)*(r+.2))).every(Boolean))continue;mesh(roofs,new T.CylinderGeometry(r,r,.7,32,true),earth,x,4.65,z);disk(roofs,r,5.02,x,z,glass);}
 // Wide radial gateways keep the circular court connected to every exhibition wing.
 for(let n=0;n<8;n++){const a=n*Math.PI/4,x=Math.cos(a)*13.3,z=Math.sin(a)*13.3;const strip=box(root,.15,.035,2,x,.04,z,bronze);strip.rotation.y=-a+Math.PI/2;}
 for(const [x,z] of [[-5,-4],[5,-4],[-5,4],[5,4]]){solid(2.5,.45,.6,x,.225,z,wood);}
 // A small archaeological teaching scene in the origins wing; deliberately schematic.
 solid(7,.25,4.5,-19,.125,13,earth);box(root,6.4,.04,3.9,-19,.27,13,material('#9e7e5b'));
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){const x=-21.8+i*1.4,z=11.5+j*1.4;box(root,.03,.025,4.1,x,.3,13,cream);box(root,6.5,.025,.03,-19,.3,z,cream);}
 for(const [x,z] of [[-22,18],[-16,18]]){mesh(root,new T.CylinderGeometry(1.3,1.3,1.1,20),earth,x,.55,z);mesh(root,new T.ConeGeometry(1.7,1.5,20),material('#8c7756'),x,1.8,z);obstacles.push({minX:x-1.7,maxX:x+1.7,minZ:z-1.7,maxZ:z+1.7,height:2.6});box(root,.5,.8,.08,x,.4,z+1.3,wood);}
 addLabel('聚落与考古 · 示意场景',-19,2.7,18,6,'#856a4b');
 // Reeds and trees remain outside the navigation surface.
 for(let i=0;i<22;i++){const a=i*Math.PI*2/22,x=Math.cos(a)*43,z=Math.sin(a)*39;if(z>26&&Math.abs(x)<15)continue;mesh(root,new T.CylinderGeometry(.16,.23,2.1,8),wood,x,.7,z);const crown=mesh(root,new T.IcosahedronGeometry(1.8,1),material('#57765a'),x,2.7,z);crown.scale.y=1.4;}
 function emit(){if(root.visible)onChange({zone,exterior,loaded:exhibits.filter(e=>e.loaded).length,total:exhibits.filter(e=>e.official).length});}
 function apply(){roofs.visible=exterior;outer.scale.y=exterior?1:.32;emit();}
 function fly(pos,target){move={from:camera.position.clone(),to:new T.Vector3(...pos),a:controls.target.clone(),b:new T.Vector3(...target),time:performance.now()};}
 function overview(){walk?.stop();exterior=false;apply();const f=Math.max(1,1.18/camera.aspect);fly([51*f,64*f,72*f],[0,0,-2]);}
 function showExterior(){walk?.stop();exterior=true;apply();const f=Math.max(1,1.18/camera.aspect);fly([55*f,42*f,70*f],[0,1,-2]);}
 function focusZone(id){const q=ZONES.find(q=>q.id===id);if(!q)return;zone=id;exterior=false;apply();const p={x:q.x,z:q.z+4};if(walk?.active())walk.goTo(p,'L1');else fly([q.x+13,17,q.z+19],[q.x,1,q.z]);}
 function select(index,focus=true){const e=exhibits[index];if(!e)return;selected=index;exhibits.forEach((e,n)=>e.marker.material.color.set(n===index?'#ffe0a0':'#b39153'));if(focus){zone=e.zone;exterior=false;apply();if(walk?.active())walk.goTo(e,'L1');else fly([e.x+3.5,5.5,e.z+6],[e.x,1.6,e.z-3.1]);}}
 function setExhibits(items){if(!built){built=true;items.forEach((item,index)=>{const p=PLACEMENTS[index];if(!p)return;solid(3.2,.8,2.5,p.x,.4,p.z,wood);box(root,3.25,.05,2.55,p.x,.83,p.z,bronze);const group=new T.Group();group.position.set(p.x,.86,p.z);root.add(group);const fallback=referenceArtifact(item.name);group.add(fallback);fallback.traverse(o=>{if(o.isMesh){o.userData={index};hits.push(o);}});const info=jiahuInfo(item,index);const marker=mesh(root,new T.CylinderGeometry(.4,.4,.06,24),material('#b39153'),p.x,.06,p.z+3.1);marker.userData={index};hits.push(marker);const title=addLabel(item.name,p.x,2.9,p.z,4,'#705c44',{index});exhibits[index]={...p,...info,index,name:item.name,z:p.z+3.1,marker,loaded:false};if(info.official)loadOfficialArtifact(info.official,group,index,hits).then(()=>{fallback.visible=false;exhibits[index].loaded=true;emit();}).catch(()=>{exhibits[index].loadError=true;exhibits[index].model.note='官方标本暂未载入，当前显示活动素材参考形体；可通过下方链接查看官方模型。';emit();});});}overview();}
 function pick(ray){const visible=hits.filter(o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;});const h=ray.intersectObjects(visible,false)[0];if(!h)return;const d=h.object.userData;if(d.index!==undefined)onSelect(d.index);else if(d.zone)focusZone(d.zone);else if(d.ground&&walk?.active())walk.goTo(h.point,'L1');}
 controls.addEventListener('start',()=>move=null);
 return {setExhibits,select,pick,overview,showExterior,focusZone,
  initWalk(canvas,factory){walk=factory({scene,camera,controls,canvas,getFloor:()=> 'L1',getObstacles:()=>obstacles,getTargets:()=>exhibits,onMode:v=>{move=null;exterior=false;apply();},onSelect:e=>onSelect(e.index),onFloor:()=>walk.goToFloor('L1'),onProgress:()=>{}},{navigation:NAV,floors:FLOORS,name:'贾湖',routeName:'环庭连廊',hint:'单层环庭相连 · 走近展品按 E 观察',cameraOffset:[4,4.5,7],nearbyPreview:true});},
  activate(v){root.visible=v;walk?.activate(v);if(!v)move=null;},
  inside(){select(selected);},
  update(dt,time){walk?.update(dt,time);if(move){const t=Math.min(1,(performance.now()-move.time)/650),s=1-(1-t)**3;camera.position.lerpVectors(move.from,move.to,s);controls.target.lerpVectors(move.a,move.b,s);if(t===1)move=null;}const occupied=[],world=new T.Vector3(),width=controls.domElement.clientWidth,height=controls.domElement.clientHeight;
   for(const s of labels){s.visible=!exterior;s.getWorldPosition(world);if(!s.visible)continue;if(walk?.active()&&world.distanceTo(walk.root.position)>16){s.visible=false;continue;}const pixels=s.userData.zone?155:100,ratio=144/768,k=2*camera.position.distanceTo(world)*Math.tan(camera.fov*Math.PI/360)*pixels/height;s.scale.set(k,k*ratio,1);const p=world.clone().project(camera),x=(p.x+1)*width/2,y=(1-p.y)*height/2,r={l:x-pixels/2,r:x+pixels/2,t:y-15,b:y+15};if(p.z>1||p.z< -1||r.l<3||r.r>width-3||r.t<(walk?.active()?150:70)||r.b>height-80||occupied.some(o=>r.l<o.r&&r.r>o.l&&r.t<o.b&&r.b>o.t)){s.visible=false;continue;}occupied.push(r);}
  },
  getState(){return {museum:'jiahu',floor:'L1',exterior,zone,player:walk?.root.position.toArray(),obstacles:{L1:obstacles},exhibits:exhibits.map(({index,name,x,z,floor,zone,loaded,official,loadError})=>({index,name,x,z,floor,zone,loaded,official:official?.title,loadError}))};}
 };
}
