import * as T from 'three';
import * as NAV from './yancheng-navigation.mjs';
import {YANCHENG_ZONES as ZONES,YANCHENG_FLOORS as FLOORS,YANCHENG_PLACEMENTS as PLACEMENTS} from './yancheng-layout.mjs';
import {createYanchengArtifact,yanchengInfo} from './yancheng-artifacts.js';
const mat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.83,...extra});
const stone=mat('#c7c9bd'),white=mat('#ebe6d9'),wood=mat('#534737'),red=mat('#844b40'),gold=mat('#b79761'),dark=mat('#334349'),pad=mat('#ebd8ad'),roofMat=mat('#344247',{side:T.DoubleSide}),glass=mat('#c1dcd4',{transparent:true,opacity:.09,depthWrite:false,roughness:.3});
function mesh(g,geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o;}
function box(g,w,h,d,x,y,z,m){return mesh(g,new T.BoxGeometry(w,h,d),m,x,y,z);}
function tube(g,pts,r,m){return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),pts.length*4,r,6,false),m);}
function ell(g,x,y,z,a,b,c,m){const o=mesh(g,new T.SphereGeometry(1,16,10),m,x,y,z);o.scale.set(a,b,c);return o;}
function sign(text,color='#725b3d',width=5){const c=document.createElement('canvas');c.width=1024;c.height=160;const x=c.getContext('2d');x.fillStyle='#f6eddb';x.fillRect(0,0,1024,160);x.fillStyle=color;x.fillRect(0,0,10,160);x.font='600 56px "Microsoft YaHei",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(text,512,81,980);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:tex}));s.scale.set(width,width*160/1024,1);return s;}
// Four curved roof slopes with raised corners; a visual interpretation of the supplied photos.
function hipRoof(g,x,y,z,w,d,h){const points=[],indices=[],N=16,M=12;for(let side=0;side<4;side++)for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const u=-1+2*i/N,t=j/M,r=.08+.92*t;let a,b;if(side===0){a=u;b=-1;}else if(side===1){a=1;b=u;}else if(side===2){a=-u;b=1;}else{a=-1;b=-u;}points.push(x+a*w*.5*r,y+h*(1-t)**1.7+.5*Math.abs(u)**6*t**5,z+b*d*.5*r);}
 for(let s=0;s<4;s++)for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=s*(M+1)*(N+1)+j*(N+1)+i;indices.push(a,a+N+1,a+1,a+1,a+N+1,a+N+2);}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(indices);geo.computeVertexNormals();mesh(g,geo,roofMat);
 for(let s=0;s<4;s++){const edge=[];for(let i=0;i<=N;i++){const a=(s*(M+1)*(N+1)+M*(N+1)+i)*3;edge.push(points.slice(a,a+3));}tube(g,edge,.11,red);}
 const tilePoints=[];for(let s=0;s<4;s++)for(let i=0;i<=N;i++)for(let j=0;j<M;j++){for(const jj of [j,j+1]){const a=(s*(M+1)*(N+1)+jj*(N+1)+i)*3;tilePoints.push(points[a],points[a+1]+.014,points[a+2]);}}const lines=new T.BufferGeometry();lines.setAttribute('position',new T.Float32BufferAttribute(tilePoints,3));g.add(new T.LineSegments(lines,new T.LineBasicMaterial({color:'#657076'})));
}
function rail(g,x,z,w,alongZ=false,y=0){const r=new T.Group();r.position.set(x,y,z);if(alongZ)r.rotation.y=Math.PI/2;g.add(r);for(let a=-w/2;a<=w/2;a+=1.3){box(r,.16,1.1,.16,a,.55,0,white);mesh(r,new T.SphereGeometry(.14,8,6),white,a,1.15,0);}for(const yy of [.3,.9])box(r,w,.13,.13,0,yy,0,white);}
export function createYanchengHall({scene,camera,controls,onSelect,onChange}){
 const root=new T.Group();root.name='yancheng-waterfront-museum';root.visible=false;scene.add(root);
 const architecture=new T.Group(),facade=new T.Group(),labels=[],hits=[],exhibits=[],obstacles=[];root.add(architecture,facade);
 let walk,built=false,selected=0,zone='history',exterior=false,move=null;
 function solid(w,h,d,x,y,z,m){const o=box(root,w,h,d,x,y,z,m);obstacles.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2,height:y+h/2});return o;}
 function label(text,x,y,z,width=5,color,meta={}){const s=sign(text,color,width);s.position.set(x,y,z);s.userData=meta;root.add(s);hits.push(s);labels.push(s);return s;}
 function ground(w,d,x,z,m){const o=box(root,w,.2,d,x,-.1,z,m);o.userData={ground:true};hits.push(o);return o;}
 // An abstract riverside island surrounds the visitor route; water is outside the walk mesh.
 box(root,87,.4,80,0,-1.6,0,mat('#7eaaa6',{roughness:.32}));box(root,65,.6,61,1,-.7,2,mat('#b7bbac'));
 ground(56,41,0,-1.5,mat('#9b9e94'));ground(16,6,0,22,stone);
 ground(36,38,-9,-1,mat('#9c9e94')).position.y+=.012;ground(17,39,19,-1,mat('#9cac9e')).position.y+=.012;
 // Slim brass joints and a broad stone circulation band tie the rooms together.
 for(let x=-27;x<28;x+=3)box(root,.022,.012,40,x,.018,-1.5,mat('#acafa4'));
 for(let z=-21;z<20;z+=3)box(root,56,.012,.022,0,.018,z,mat('#acafa4'));
 for(const x of [-16,10])box(root,.11,.018,39,x,.035,-1,gold);
 box(root,8,.02,35,0,.025,1,stone);box(root,53,.02,4,0,.025,-10,stone);
 // Cutaway facade: low wall in gallery view, complete facade in the exterior view.
 for(const [w,d,x,z] of [[56,.45,0,-22],[.45,41,-28,-1.5],[.45,41,28,-1.5],[20,.45,-18,19],[20,.45,18,19]]){box(facade,w,4.8,d,x,2.4,z,stone);}
 for(let x=-25;x<=25;x+=5){for(const z of [-22.3,19.3]){if(z>0&&Math.abs(x)<8)continue;box(facade,2.5,2,.15,x,2.65,z,wood);for(let a=-.9;a<=1;a+=.45)box(facade,.05,1.9,.17,x+a,2.65,z,white);}}
 for(const x of [-8,8]){box(facade,.6,4.8,.6,x,2.4,20,stone);box(architecture,.6,2.1,.6,x,5.8,20,red);}
 box(architecture,17,1.2,.8,0,5.4,20,white);const name=sign('盐 城 市 博 物 馆','#464c46',12);name.position.set(0,5.5,20.5);architecture.add(name);
 hipRoof(architecture,-18,5.9,-2,23,46,2.4);hipRoof(architecture,18,5.9,-2,23,46,2.4);hipRoof(architecture,0,6.5,-2,18,42,2.8);hipRoof(architecture,0,6.7,17,19,12,2);
 // Stone joints and side windows remain legible under the broad eaves.
 for(const x of [-28.3,28.3])for(let z=-18;z<=16;z+=5){box(facade,.15,2,2.5,x,2.65,z,wood);for(let a=-.9;a<=1;a+=.45)box(facade,.17,1.9,.05,x,2.65,z+a,white);}
 for(const z of [-22.32,19.32]){for(const y of [1.1,2.3,3.5,4.7])box(facade,56,.025,.02,0,y,z,mat('#9a9e94'));for(let x=-27;x<=27;x+=3){if(z>0&&Math.abs(x)<8)continue;box(facade,.025,4.8,.02,x,2.4,z,mat('#9a9e94'));}}
 // The tower is exterior scenery, not a claim about accessible gallery storeys.
 const tx=-13,tz=-7;for(let level=0;level<5;level++){const yy=8.3+level*3.5,w=15-level*1.35,d=13-level*1.1;box(architecture,w,2.8,d,tx,yy+1.4,tz,white);for(const zz of [-d/2-.03,d/2+.03]){box(architecture,w*.82,1.2,.05,tx,yy+1.9,tz+zz,wood);for(let a=-w*.38;a<w*.4;a+=.65)box(architecture,.07,1.2,.09,tx+a,yy+1.9,tz+zz,red);}for(const xx of [-w/2-.03,w/2+.03]){box(architecture,.05,1.2,d*.82,tx+xx,yy+1.9,tz,wood);for(let a=-d*.38;a<d*.4;a+=.65)box(architecture,.09,1.2,.07,tx+xx,yy+1.9,tz+a,red);}for(const xx of [-w/2,w/2])for(const zz of [-d/2,d/2])box(architecture,.38,3.1,.38,tx+xx,yy+1.55,tz+zz,red);for(const zz of [-d/2,d/2]){box(architecture,w,.24,.3,tx,yy+2.5,tz+zz,red);rail(architecture,tx,tz+zz+.45,w+1,false,yy+.3);}for(const xx of [-w/2,w/2])rail(architecture,tx+xx,tz,d,true,yy+.3);hipRoof(architecture,tx,yy+2.9,tz,w+3,d+3,1.6);}
 mesh(architecture,new T.ConeGeometry(.28,2.2,12),gold,tx,28.7,tz);ell(architecture,tx,27.7,tz,.36,.4,.36,gold);
 for(let n=0;n<6;n++)box(root,15+n*.6,.12,1.0,0,-.06-n*.12,25.4+n*.55,white);
 for(const x of [-25,-16,16,25]){rail(root,x,27,7);box(root,2,.7,1.6,x,-.1,24,wood);ell(root,x,.7,24,1.1,.8,.8,mat('#5c7c57'));}
 rail(root,-31,-2,49,true,-.3);for(let z=-23;z<25;z+=4){box(root,.6,1.3,.6,-30,.3,z,wood);box(root,.8,.1,.8,-30,1,z,white);}
 // Gallery furniture follows the references: dark screens, cream display beds and glass edges.
 function screen(x,z,w,rot=false){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot?Math.PI/2:0;root.add(g);for(let a=-w/2;a<=w/2;a+=.3)box(g,.07,3.2,.07,a,1.6,0,wood);for(const y of [.12,3.15])box(g,w,.1,.12,0,y,0,wood);obstacles.push({minX:x-(rot?.12:w/2),maxX:x+(rot?.12:w/2),minZ:z-(rot?w/2:.12),maxZ:z+(rot?w/2:.12),height:3.2});}
 for(const [x,z,w,r] of [[9,-16,9,true],[9,6,14,true],[-16,12,4,true],[-16,-2,6,true],[-22,-9,6,false],[-2,-15,4,true],[19,-10,12,false],[19,1,12,false]])screen(x,z,w,r);
 for(const [x,z] of [[-26,-20],[-14,-20],[0,-20],[12,-20],[26,-20],[-26,17],[12,17],[26,17]]){solid(.32,3.9,.32,x,1.95,z,red);box(root,2.2,.12,.35,x,3.8,z,wood);}
 // A salt-crystal installation marks the central court without putting photos in the space.
 solid(5.5,.35,5.5,0,.175,3,wood);for(let i=0;i<7;i++){const a=i*2.4,r=i?1.5:0;const o=box(root,.8+(i%2)*.4,.8+(i%3)*.5,.8,Math.cos(a)*r,.75+(i%3)*.25,3+Math.sin(a)*r,mat('#e8e4d1',{roughness:.35}));o.rotation.y=a;o.rotation.z=.15;}
 label('以盐立城',0,3.7,3,5,'#9a7649',{zone:'history'});
 for(const [x,z] of [[4,13],[-4,13]]){solid(2.6,.5,.65,x,.25,z,wood);box(root,2.6,.08,.75,x,.53,z,pad);}
 // Three themed miniatures introduce the other permanent exhibitions.
 const sea=mat('#83b4b1'),reed=mat('#89976b'),bird=mat('#e9e6da');
 solid(12,.6,5.2,19,.3,-16,wood);box(root,11.8,.05,5,19,.63,-16,sea);
 for(let i=0;i<25;i++){const x=14+(i*1.37)%10,z=-18+(i*.83)%3.8;box(root,.04,.7+(i%4)*.15,.04,x,1.0,z,reed);}
 for(const [x,z] of [[17,-16],[21,-17]]){for(const a of [-.14,.14])box(root,.035,.7,.035,x+a,1,z,dark);ell(root,x,1.5,z,.5,.23,.25,bird);tube(root,[[x+.3,1.5,z],[x+.5,1.8,z],[x+.55,2.2,z]],.065,bird);ell(root,x+.55,2.24,z,.13,.1,.09,red);const beak=mesh(root,new T.ConeGeometry(.05,.38,8),dark,x+.8,2.24,z);beak.rotation.z=-Math.PI/2;}
 solid(12,.6,5.2,19,.3,-5,wood);box(root,11.8,.05,5,19,.63,-5,sea);const boat=new T.Shape();boat.moveTo(-3,0);boat.quadraticCurveTo(0,-1.1,3,0);boat.quadraticCurveTo(0,1.1,-3,0);const bg=new T.ExtrudeGeometry(boat,{depth:.4,bevelEnabled:false});bg.rotateX(-Math.PI/2);mesh(root,bg,wood,19,1,-5);box(root,.1,2.2,.1,19,1.9,-5,wood);const sail=mesh(root,new T.PlaneGeometry(1.3,1.5),pad,19.7,2.2,-5);sail.material=mat('#dfcfa7',{side:T.DoubleSide});
 // Small stepped figures echo the case arrangement without assigning unknown object identities.
 for(let n=0;n<5;n++){const x=15+n*1.8;box(root,.8,.18,.7,x,.82,-6.5,pad);mesh(root,new T.CylinderGeometry(.13,.22,.48,8),wood,x,1.16,-6.5);ell(root,x,1.52,-6.5,.13,.17,.12,wood);}
 solid(12,.6,5.2,19,.3,6,wood);box(root,11.8,.05,5,19,.63,6,mat('#b2c1b7'));for(let i=0;i<13;i++){const x=14+(i*1.6)%7,z=4.3+Math.floor(i/5)*1.2,h=.4+(i%4)*.4;box(root,.6,h,.6,x,.67+h/2,z,i%2?white:stone);}for(const x of [23,25]){mesh(root,new T.CylinderGeometry(.04,.09,2.4,10),white,x,1.9,5.5);for(let i=0;i<3;i++){const a=i*Math.PI*2/3;const o=box(root,.09,1.4,.06,x+Math.sin(a)*.65,3.1+Math.cos(a)*.65,5.6,white);o.rotation.z=-a;}}
 for(const q of ZONES){label(q.title+' · '+q.subtitle,q.id==='history'?-17:q.x,4.1,q.id==='history'?0:q.z-5,7,q.color,{zone:q.id});}
 label('主题小景 · 湿地',19,2.9,-16,4,'#537e78');label('主题小景 · 舟船与百工',19,3.5,-5,5,'#806d49');label('主题小景 · 城市与海洋',19,3.6,6,5,'#607f8c');
 label('入口 · 沿廊自由探索',0,3.6,21,6,'#765b42',{entry:true});
 function emit(){if(root.visible)onChange({zone,exterior,total:exhibits.length});}
 function apply(){architecture.visible=exterior;facade.scale.y=exterior?1:.24;emit();}
 function fly(pos,target){move={from:camera.position.clone(),to:new T.Vector3(...pos),a:controls.target.clone(),b:new T.Vector3(...target),time:performance.now()};}
 function overview(){walk?.stop();exterior=false;apply();const f=Math.max(1,1.15/camera.aspect);fly([36*f,53*f,62*f],[0,0,0]);}
 function showExterior(){walk?.stop();exterior=true;apply();const f=Math.max(1,1.15/camera.aspect);fly([60*f,44*f,72*f],[-2,7,-2]);}
 function focusZone(id){const q=ZONES.find(q=>q.id===id);if(!q)return;zone=id;exterior=false;apply();if(walk?.active())walk.goTo(q,'L1');else fly([q.x+9,16,q.z+17],[q.x,1,q.z-3]);}
 function select(index,focus=true){const e=exhibits[index];if(!e)return;selected=index;exhibits.forEach((e,n)=>e.marker.material.color.set(n===index?'#f3c877':'#a68956'));if(focus){zone=e.zone;exterior=false;apply();if(walk?.active())walk.goTo(e,'L1');else fly([e.x+3.5,5.5,e.z+5],[e.x,1.8,e.z-3.1]);}}
 function setExhibits(items){if(!built){built=true;items.forEach((item,index)=>{const p=PLACEMENTS[item.id];if(!p)return;solid(4,.8,3.1,p.x,.4,p.z,wood);box(root,4.05,.08,3.15,p.x,.84,p.z,gold);box(root,3.85,.08,2.95,p.x,.92,p.z,pad);box(root,3.1,.12,2.35,p.x,1.02,p.z,white);const model=createYanchengArtifact(item.id);model.position.x=p.x;model.position.y+=1.1;model.position.z=p.z;root.add(model);model.traverse(o=>{if(o.isMesh){o.userData={index};hits.push(o);}});
  // Low clear case panels leave the reference model readable from the follow camera.
  for(const a of [-1,1]){box(root,.018,2.55,3.05,p.x+a*1.98,2.2,p.z,glass);box(root,3.98,2.55,.018,p.x,2.2,p.z+a*1.52,glass);for(const b of [-1,1])box(root,.035,2.6,.035,p.x+a*1.98,2.2,p.z+b*1.52,wood);}box(root,3.95,.018,3.05,p.x,3.5,p.z,glass);
  const marker=mesh(root,new T.CylinderGeometry(.38,.38,.035,24),mat('#a68956'),p.x,.065,p.z+3.1);marker.userData={index};hits.push(marker);label(item.name,p.x,3.65,p.z,5,'#6c593c',{index});box(root,2.5,.035,.12,p.x,.95,p.z+1.54,mat('#ffdf98',{emissive:'#ffcb76',emissiveIntensity:.35}));exhibits[index]={...p,...yanchengInfo(item),index,name:item.name,z:p.z+3.1,marker};});}overview();}
 function pick(ray){const visible=hits.filter(o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;});const h=ray.intersectObjects(visible,false)[0];if(!h)return;const d=h.object.userData;if(d.index!==undefined)onSelect(d.index);else if(d.zone)focusZone(d.zone);else if((d.ground||d.entry)&&walk?.active())walk.goTo(d.entry?NAV.spawnPoint:h.point,'L1');}
 controls.addEventListener('start',()=>move=null);
 return {setExhibits,select,pick,overview,showExterior,focusZone,
  initWalk(canvas,factory){walk=factory({scene,camera,controls,canvas,getFloor:()=> 'L1',getObstacles:()=>obstacles,getTargets:()=>exhibits,onMode:()=>{move=null;exterior=false;apply();},onSelect:e=>onSelect(e.index),onFloor:()=>walk.goToFloor('L1'),onProgress:()=>{}},{navigation:NAV,floors:FLOORS,name:'盐城',routeName:'展厅连廊',hint:'四个主题相连 · 走近文物按 E 观察',cameraOffset:[4,4.5,7],nearbyPreview:true});},
  activate(v){root.visible=v;walk?.activate(v);if(!v)move=null;},inside(){select(selected);},
  update(dt,time){walk?.update(dt,time);if(move){const t=Math.min(1,(performance.now()-move.time)/650),s=1-(1-t)**3;camera.position.lerpVectors(move.from,move.to,s);controls.target.lerpVectors(move.a,move.b,s);if(t===1)move=null;}
   const occupied=[],world=new T.Vector3(),width=controls.domElement.clientWidth,height=controls.domElement.clientHeight;
   for(const s of labels){s.visible=!exterior;s.getWorldPosition(world);if(!s.visible)continue;if(walk?.active()&&world.distanceTo(walk.root.position)>16){s.visible=false;continue;}const pixels=s.userData.zone?158:118,k=2*camera.position.distanceTo(world)*Math.tan(camera.fov*Math.PI/360)*pixels/height;s.scale.set(k,k*160/1024,1);const p=world.clone().project(camera),x=(p.x+1)*width/2,y=(1-p.y)*height/2,r={l:x-pixels/2,r:x+pixels/2,t:y-15,b:y+15};if(p.z>1||p.z< -1||r.l<3||r.r>width-3||r.t<(walk?.active()?150:70)||r.b>height-80||occupied.some(o=>r.l<o.r&&r.r>o.l&&r.t<o.b&&r.b>o.t)){s.visible=false;continue;}occupied.push(r);}
  },
  getState(){return {museum:'yancheng',floor:'L1',exterior,zone,player:walk?.root.position.toArray(),obstacles:{L1:obstacles},exhibits:exhibits.map(({index,name,x,z,floor,zone})=>({index,name,x,z,floor,zone}))};}
 };
}
