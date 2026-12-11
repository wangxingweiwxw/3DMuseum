import * as THREE from 'three';
import * as NAV from './shanxi-navigation.mjs';
import {artifactInfo,loadShanxiArtifact} from './shanxi-artifacts.js';
import {SHANXI_FLOORS as FLOORS,SHANXI_PLACEMENTS as PLACEMENTS,SHANXI_MODEL_NOTE,SHANXI_OFFICIAL,roomWalls} from './shanxi-layout.mjs';

const material=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.68,...extra});
function mesh(parent,geometry,mat,x=0,y=0,z=0){const m=new THREE.Mesh(geometry,mat);m.position.set(x,y,z);parent.add(m);return m;}
function box(p,w,h,d,x,y,z,m){return mesh(p,new THREE.BoxGeometry(w,h,d),m,x,y,z);}
function tube(p,points,r,m){return mesh(p,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v))),32,r,8,false),m);}
function ball(p,x,y,z,sx,sy,sz,m){const o=mesh(p,new THREE.SphereGeometry(1,20,12),m,x,y,z);o.scale.set(sx,sy,sz);return o;}
function plaque(text,color='#594b3c',width=5){const c=document.createElement('canvas');c.width=768;c.height=144;const g=c.getContext('2d');g.fillStyle='#fff9ec';g.beginPath();g.roundRect(3,3,762,138,12);g.fill();g.strokeStyle=color;g.lineWidth=4;g.stroke();g.font='600 65px "Microsoft YaHei", sans-serif';g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(text,384,74,728);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:true}));s.scale.set(width,width*144/768,1);return s;}
function slab(parent,outline,holes,mat){const shape=new THREE.Shape();outline.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();for(const poly of holes){const h=new THREE.Path();poly.forEach(([x,z],i)=>i?h.lineTo(x,-z):h.moveTo(x,-z));h.closePath();shape.holes.push(h);}const g=new THREE.ExtrudeGeometry(shape,{depth:.35,bevelEnabled:false});g.rotateX(-Math.PI/2);return mesh(parent,g,mat,0,-.35,0);}
function tileTexture(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fbf5e7';g.fillRect(0,0,128,128);g.strokeStyle='#ded5c2';g.strokeRect(.5,.5,127,127);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(.25,.25);return t;}

// Deliberately simplified teaching models. No geometry is presented as a scan.
function artifact(kind){const g=new THREE.Group(),bronze=material('#55766a',{metalness:.55}),gold=material('#bf9957',{metalness:.55}),clay=material('#be9874'),stone=material('#d1c1a6'),ink=material('#59372d'),white=material('#efe3c4'),jade=material('#91ad90',{metalness:.15});
 const vase=(x=0,z=0,m=bronze)=>{const pts=[[.25,0],[.5,.2],[.65,.65],[.5,1.15],[.22,1.4],[.26,1.55]].map(v=>new THREE.Vector2(...v));mesh(g,new THREE.LatheGeometry(pts,24),m,x,0,z);};
 const person=(x,z,h=1,m=clay)=>{const body=mesh(g,new THREE.ConeGeometry(.25*h,.9*h,12),m,x,.5*h,z);ball(g,x,1.13*h,z,.16*h,.2*h,.16*h,m);return body;};
 if(kind==='bird'||kind==='owl'||kind==='dragon'){
  ball(g,0,.85,0,.65,.62,.85,bronze);for(const x of [-.35,.35])box(g,.16,.45,.17,x,.22,0,bronze);
  if(kind==='bird'){tube(g,[[0,1,-.3],[0,1.5,-.65],[0,1.85,-.6]],.23,bronze);ball(g,0,1.9,-.62,.29,.24,.3,bronze);mesh(g,new THREE.ConeGeometry(.15,.45,8),gold,0,1.86,-.95).rotation.x=-Math.PI/2;tube(g,[[0,.8,.55],[0,.5,1.15],[0,.1,1.25]],.13,bronze);ball(g,0,1.5,.25,.22,.22,.3,gold);}
  else if(kind==='owl'){ball(g,0,1.48,-.1,.6,.45,.55,bronze);for(const x of [-.28,.28]){ball(g,x,1.55,-.57,.23,.23,.07,gold);ball(g,x,1.55,-.64,.08,.08,.03,ink);mesh(g,new THREE.ConeGeometry(.2,.35,8),bronze,x,1.9,-.05);}const handle=mesh(g,new THREE.TorusGeometry(.65,.07,8,32,Math.PI),bronze,0,1.65,.05);handle.rotation.y=Math.PI/2;}
  else{ball(g,0,1.35,-.72,.38,.37,.5,bronze);for(const x of [-.27,.27])mesh(g,new THREE.ConeGeometry(.1,.6,8),gold,x,1.85,-.75);tube(g,[[.5,.8,.3],[.95,1,.6],[.65,1.4,.4]],.09,bronze);}
  for(const x of [-.62,.62])for(const z of [-.25,.1,.45]){const ring=mesh(g,new THREE.TorusGeometry(.16,.035,6,20),gold,x,.95,z);ring.rotation.y=Math.PI/2;}
 }else if(kind==='basin'){mesh(g,new THREE.CylinderGeometry(1.12,.72,.38,32),bronze,0,.38,0);mesh(g,new THREE.CylinderGeometry(.93,.93,.03,32),gold,0,.59,0);for(let i=0;i<6;i++){const a=i*Math.PI/3;ball(g,Math.cos(a)*.62,.73,Math.sin(a)*.62,.12,.13,.2,bronze);}for(const x of [-1.15,1.15])mesh(g,new THREE.TorusGeometry(.2,.05,8,24),gold,x,.55,0).rotation.y=Math.PI/2;
 }else if(kind==='cart'){box(g,1.5,.65,1.5,0,.8,0,bronze);for(const x of [-.9,.9])for(const z of [-.55,.55]){const w=mesh(g,new THREE.TorusGeometry(.32,.09,8,24),bronze,x,.35,z);w.rotation.y=Math.PI/2;}for(const x of [-.5,0,.5])box(g,.08,.5,.08,x,1.37,-.65,gold);person(.3,0,.55,gold);
 }else if(kind==='oath'){for(let i=0;i<7;i++){const o=box(g,.33,.06,1.1,-.9+(i%4)*.6,.15+Math.floor(i/4)*.1,(i>3?.5:-.3),i%2?stone:jade);o.rotation.y=i*.23;for(let j=0;j<5;j++)box(g,.16,.012,.025,o.position.x,.23+Math.floor(i/4)*.1,o.position.z-.3+j*.12,ink);}
 }else if(kind==='lacquer'||kind==='screen'){box(g,2.2,1.7,.14,0,1,0,ink);for(let i=0;i<4;i++){box(g,.035,1.6,.02,-.8+i*.53,1,-.09,gold);person(-.77+i*.52,-.14,.7,gold);}box(g,2.5,.12,.5,0,.1,0,stone);
 }else if(kind==='camel'){ball(g,0,.85,0,.75,.4,.32,clay);for(const x of [-.5,.5])for(const z of [-.25,.25])box(g,.13,.7,.13,x,.35,z,clay);for(const x of [-.3,.3])ball(g,x,1.2,0,.25,.3,.3,clay);tube(g,[[.6,.8,0],[.9,1.35,0],[.95,1.65,0]],.13,clay);ball(g,1.04,1.6,0,.3,.15,.16,clay);person(0,0,.6,ink);g.children.at(-1).position.y+=1;
 }else if(kind==='sarcophagus'||kind==='architecture'||kind==='shop'||kind==='stage'){box(g,2.7,.2,1.8,0,.1,0,stone);box(g,2.3,1.1,1.4,0,.75,0,kind==='sarcophagus'?stone:ink);const roof=mesh(g,new THREE.CylinderGeometry(1.15,1.65,.5,4),kind==='sarcophagus'?stone:bronze,0,1.55,0);roof.rotation.y=Math.PI/4;roof.scale.z=.7;for(const x of [-.85,0,.85])box(g,.12,1,.1,x,.8,-.76,gold);if(kind==='stage')for(const x of [-.6,0,.6])person(x,-.9,.5,clay);
 }else if(kind==='actors'){for(let i=0;i<5;i++){person((i-2)*.5,0,.9,i%2?clay:ink);box(g,.35,.12,.24,(i-2)*.5,1.12,0,gold);}
 }else if(kind==='buddha'){person(0,0,1.4,stone);const halo=mesh(g,new THREE.TorusGeometry(.65,.08,8,40),gold,0,1.4,.2);ball(g,0,.35,0,.7,.25,.4,stone);
 }else if(kind==='jade'||kind==='coin'){const ring=mesh(g,new THREE.TorusGeometry(.65,.18,12,40),kind==='jade'?jade:gold,0,.9,0);box(g,.16,.6,.2,0,.3,0,ink);
 }else{vase(-.6,0,kind==='porcelain'?white:clay);const p=ball(g,.65,.5,0,.5,.5,.5,kind==='porcelain'?white:clay);for(let i=0;i<3;i++)box(g,.7,.025,.06,.65,.45+i*.2,-.43,ink);}
 return g;
}

export function createShanxiHall({scene,camera,controls,onSelect,onChange}){
 const root=new THREE.Group();root.visible=false;root.name='shanxi-four-storey';scene.add(root);const floors=new Map(),hits=[],labels=[],tags=[],exhibits=[],obstacles=new Map(FLOORS.map(f=>[f.id,[]]));let active='L1',all=true,walk=null,items=[],built=false,move=null,selected=0;
 const ivory=material('#dccbb1'),wood=material('#735541'),bronze=material('#a18452',{metalness:.6}),glass=material('#b9d6ce',{transparent:true,opacity:.12,depthWrite:false}),tile=tileTexture();
 function solid(g,id,w,h,d,x,y,z,mat){const o=box(g,w,h,d,x,y,z,mat);obstacles.get(id).push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2,height:y+h/2});return o;}
 function addLabel(g,text,x,y,z,width,data={}){const s=plaque(text,'#5b4a32',width);s.position.set(x,y,z);s.userData=data;g.add(s);labels.push(s);if(Object.keys(data).length)hits.push(s);return s;}
 for(const f of FLOORS){const g=new THREE.Group();g.position.y=NAV.floorHeight(f.id);g.userData.floorId=f.id;root.add(g);floors.set(f.id,g);
  const holes=[[[-23,-8.2],[-13.5,-8.2],[-13.5,6.1],[-23,6.1]]];if(f.id!=='L1')holes.push(NAV.ATRIUM);
  const deck=slab(g,NAV.HALL_OUTLINE,holes,material('#e4d7be',{map:tile}));deck.userData={floor:f.id};hits.push(deck);
  for(const [x,z,w,d,h] of [[0,-25,50,.35,4.6],[-25,0,.35,50,2.5],[25,0,.35,50,2.5],[0,25,50,.35,.8]])box(g,w,h,d,x,h/2,z,ivory);
  if(f.id!=='L1')for(let i=0;i<8;i++){const a=NAV.ATRIUM[i],b=NAV.ATRIUM[(i+1)%8];tube(g,[[a[0],1.12,a[1]],[b[0],1.12,b[1]]],.045,bronze);for(let n=0;n<5;n++){const t=n/5;box(g,.05,1.12,.05,a[0]+(b[0]-a[0])*t,.56,a[1]+(b[1]-a[1])*t,bronze);}}
  for(const [x,z] of [[-10,-10],[10,-10],[-10,10],[10,10]]){solid(g,f.id,.45,5.7,.45,x,2.85,z,ivory);box(g,.08,5.5,.05,x-.25,2.8,z,bronze);}
  for(const r of f.rooms){const [name,x,z,w,d,theme]=r;const roomColor=theme==='service'?'#cab89f':f.color;box(g,w-.3,.06,d-.3,x,.02,z,material(new THREE.Color(roomColor).lerp(new THREE.Color('#f4e4c9'),.65)));
   for(const p of roomWalls(r))solid(g,f.id,p.w,2.6,p.d,p.x,1.3,p.z,material(roomColor));
   const zone={floor:f.id,zone:name,x:Math.abs(z)<10?x-2:x,z:Math.abs(z)<10?z:z+(z<0?3:-3)};addLabel(g,name,x,3.25,z,Math.min(w-1,8),zone);
   // Light strips and a patterned back panel give each room depth without large photos.
   const back=z<0?z-d/2+.2:z+d/2-.2;if(Math.abs(z)>10){box(g,w-1,.06,.12,x,2.5,back,material('#fff0bd',{emissive:'#fff0bd',emissiveIntensity:.7}));for(let n=-2;n<=2;n++)box(g,.035,1.9,.05,x+n*(w/6),1.3,back-.05,bronze);}
   const hasFeatured=Object.values(PLACEMENTS).some(p=>p.floor===f.id&&p.zone===name);
   if(!hasFeatured&&theme!=='service')for(const shift of [-w*.22,w*.22]){const cx=x+shift,cz=z;solid(g,f.id,2.8,.7,2,cx,.35,cz,wood);const art=artifact(theme);art.scale.setScalar(.8);art.position.set(cx,.72,cz);g.add(art);box(g,2.8,2.1,2,cx,1.75,cz,glass);}
   if(theme==='service'){solid(g,f.id,w*.55,.8,1.4,x,.4,z+2,wood);for(const dx of [-2,2])solid(g,f.id,1.5,.5,.7,x+dx,.25,z-2,ivory);}
  }
  // West-side circulation is kept clear between the two exhibition wings.
  for(const z of [-10,10]){box(g,1.2,2.2,1.3,-23.5,1.1,z,wood);addLabel(g,'电梯',-23.5,2.6,z,2.2);}
  box(g,9.2,.055,3.9,-18.25,.035,8.1,material(f.color));addLabel(g,f.id+' · 进入本层',-18.25,3.6,8.5,7,{floor:f.id,entrance:true});
  const arrow=addLabel(g,'→ 展厅',-13,1.1,9.8,3.3);arrow.material.depthTest=true;
  if(f.id==='L1'){const medallion=mesh(g,new THREE.CylinderGeometry(6.3,6.3,.06,8),material('#bba47b'),0,.06,0);medallion.rotation.y=Math.PI/8;const ring=mesh(g,new THREE.TorusGeometry(4.7,.05,8,80),bronze,0,.12,0);ring.rotation.x=-Math.PI/2;addLabel(g,'晋 魂',0,2.2,0,8);addLabel(g,'入口 · 从这里开始',0,2,23,7);}
  const tag=plaque(f.id+' / '+f.title,f.color,10);tag.position.set(27,1,20);tag.userData={floor:f.id};tag.material.depthTest=false;g.add(tag);tags.push(tag);hits.push(tag);
 }
 const stairs=new THREE.Group();root.add(stairs);
 for(let level=0;level<3;level++){const group=new THREE.Group();stairs.add(group);group.userData.level=level;group.position.y=level*NAV.STOREY;for(let n=0;n<24;n++){const h=(n+1)*3/24,z=6-(n+.5)*.5;box(group,2.6,.17,.5,-21,h-.085,z,ivory);box(group,2.6,.02,.05,-21,h+.01,z+.22,bronze);box(group,2.6,.17,.5,-15.5,3+h-.085,-z,ivory);box(group,2.6,.02,.05,-15.5,3+h+.01,-z-.22,bronze);}
  box(group,8.1,.25,2,-18.25,2.875,-7,ivory);
  for(const x of [-22.3,-19.7]){tube(group,[[x,1,6],[x,4,-6]],.055,bronze);for(let n=0;n<=6;n++)box(group,.07,1,.07,x,.5+n*.5,6-n*2,bronze);}
  for(const x of [-16.8,-14.2]){tube(group,[[x,4,-6],[x,7,6]],.055,bronze);for(let n=0;n<=6;n++)box(group,.07,1,.07,x,3.5+n*.5,-6+n*2,bronze);}
  tube(group,[[-22.3,4,-6],[-22.3,4,-8],[-14.2,4,-8],[-14.2,4,-6]],.055,bronze);
 }
 function emit(){onChange({floor:FLOORS.find(f=>f.id===active),all,counts:Object.fromEntries(FLOORS.map(f=>[f.id,items.filter(it=>PLACEMENTS[it.name]?.floor===f.id).length]))});}
 function apply(){const walking=walk?.active();for(const [id,g] of floors)g.visible=all||walking||active===id;stairs.visible=true;stairs.children.forEach(g=>g.visible=all||walking||g.userData.level===NAV.FLOOR_IDS.indexOf(active)||g.userData.level===NAV.FLOOR_IDS.indexOf(active)-1);labels.forEach(s=>s.visible=!all);tags.forEach(s=>s.visible=all);emit();}
 function fly(pos,target){move={from:camera.position.clone(),to:new THREE.Vector3(...pos),a:controls.target.clone(),b:new THREE.Vector3(...target),time:performance.now()};}
 function overview(){walk?.stop();all=true;apply();const f=Math.max(1,1.15/camera.aspect);fly([68*f,53*f,76*f],[0,8,0]);}
 function floor(id){if(!floors.has(id))return;if(walk?.active()){walk.goToFloor(id);return;}active=id;all=false;apply();const f=Math.max(1,1.05/camera.aspect),y=NAV.floorHeight(id);fly([37*f,y+52*f,52*f],[0,y,0]);}
 function focusZone(name){const r=FLOORS.find(f=>f.id===active).rooms.find(r=>r[0]===name);if(!r)return;const x=r[1],z=r[2]+(r[2]<0?3:-3);if(walk?.active())walk.goTo({x,z},active);else{all=false;apply();const y=NAV.floorHeight(active);fly([x+8,y+9,z+13],[x,y+1,z]);}}
 function select(index,focus=true){const e=exhibits[index];if(!e)return;selected=index;exhibits.forEach((e,i)=>e.marker.material.color.set(i===index?'#ffe0a0':'#b39153'));if(focus){if(walk?.active())walk.goTo(e,e.floor);else{active=e.floor;all=false;apply();const y=NAV.floorHeight(active);fly([e.x+5,y+6,e.z+8],[e.x,y+1.6,e.z-3]);}}}
 function updateModelStatus(){const n=exhibits.filter(e=>e.loaded).length,failed=exhibits.filter(e=>e.loadError).length;document.querySelector('#hall').dataset.shanxiModels=String(n);document.querySelector('#shanxi-models-status').textContent=failed?'文物模型 '+n+' / 10 · 部分未载入，可阅读照片':'文物模型 '+n+' / 10'+(n===10?' · 已载入':' · 载入中');}
 function setExhibits(next){items=next;if(!built){built=true;items.forEach((it,index)=>{const p=PLACEMENTS[it.name];if(!p)return;const g=floors.get(p.floor);solid(g,p.floor,3.2,.8,2.6,p.x,.4,p.z,wood);box(g,3.25,.05,2.65,p.x,.83,p.z,bronze);const art=new THREE.Group();art.position.set(p.x,.86,p.z);g.add(art);loadShanxiArtifact(it,art,index,hits).then(()=>{exhibits[index].loaded=true;updateModelStatus();}).catch(()=>{exhibits[index].loadError=true;updateModelStatus();});box(g,3.2,2.55,2.6,p.x,2.15,p.z,glass);const marker=mesh(g,new THREE.CylinderGeometry(.45,.45,.08,24),material('#b39153'),p.x,.09,p.z+3.1);marker.userData={index};hits.push(marker);addLabel(g,it.name+' · 参考模型',p.x,3.75,p.z,4.8,{index});exhibits[index]={...p,...artifactInfo(it),z:p.z+3.1,index,name:it.name,marker,loaded:false};});}updateModelStatus();active='L1';overview();}
 function pick(ray){const visible=hits.filter(o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;});const h=ray.intersectObjects(visible,false)[0];if(!h)return;const d=h.object.userData;if(d.index!==undefined){onSelect(d.index);return;}if(d.zone){if(walk?.active())walk.goTo({x:d.x,z:d.z},d.floor);else{active=d.floor;focusZone(d.zone);}return;}if(d.floor){if(walk?.active())walk.goTo(d.entrance?NAV.spawnPoint:h.point,d.floor);else floor(d.floor);}}
 controls.addEventListener('start',()=>move=null);
 return {root,setExhibits,select,floor,overview,focusZone,pick,
  initWalk(canvas,walkFactory){walk=walkFactory({scene,camera,controls,canvas,getFloor:()=>active,getObstacles:id=>obstacles.get(id||active),getTargets:()=>exhibits.filter(e=>e.floor===active),onMode:enabled=>{all=false;move=null;apply();if(!enabled)floor(active);},onSelect:t=>onSelect(t.index),onFloor:floor,onProgress:id=>{active=id;emit();}},{navigation:NAV,floors:FLOORS,name:'三晋',routeName:'西侧折返楼梯',hint:'四层步行相连 · 走近展品按 E 观察',cameraOffset:[5,4.5,7],nearbyPreview:true});},
  activate(v){root.visible=v;walk?.activate(v);if(!v)move=null;},
  inside(){if(exhibits[selected]?.floor===active)select(selected);else focusZone(FLOORS.find(f=>f.id===active).rooms[0][0]);},
  update(dt,time){walk?.update(dt,time);if(move){const t=Math.min(1,(performance.now()-move.time)/650),s=1-(1-t)**3;camera.position.lerpVectors(move.from,move.to,s);controls.target.lerpVectors(move.a,move.b,s);if(t===1)move=null;}const occupied=[],world=new THREE.Vector3(),height=controls.domElement.clientHeight,width=controls.domElement.clientWidth;
   for(const s of [...tags,...labels]){const tag=tags.includes(s),id=s.parent.userData.floorId;s.visible=tag?all:!all&&(!walk?.active()||id===active);if(!s.parent.visible||!s.visible)continue;s.getWorldPosition(world);if(walk?.active()&&world.distanceTo(walk.root.position)>20){s.visible=false;continue;}
    const pixels=tag?112:width<600?82:110,ratio=144/768,scale=2*camera.position.distanceTo(world)*Math.tan(camera.fov*Math.PI/360)*pixels/height;s.scale.set(scale,scale*ratio,1);const screen=world.clone().project(camera),x=(screen.x+1)*width/2,y=(1-screen.y)*height/2,r={l:x-pixels/2,r:x+pixels/2,t:y-pixels*ratio/2,b:y+pixels*ratio/2};
    if(screen.z>1||screen.z< -1||r.l<4||r.r>width-4||r.t<100||r.b>height-70||occupied.some(o=>r.l<o.r+4&&r.r>o.l-4&&r.t<o.b+4&&r.b>o.t-4)){s.visible=false;continue;}occupied.push(r);
   }},
  getState(){return {museum:'shanxi',floor:active,all,selected,player:walk?.root.position.toArray(),obstacles:Object.fromEntries(obstacles),exhibits:exhibits.map(({floor,x,z,index,name,loaded,loadError,model})=>({floor,x,z,index,name,loaded,loadError,file:model.file})),visibleFloors:[...floors].filter(([,g])=>g.visible).map(([id])=>id)};}
 };
}
