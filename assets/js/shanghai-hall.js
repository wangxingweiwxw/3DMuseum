import * as THREE from 'three';
import {createSpecimens} from './museum-specimens.js';
import {createMuseumWalk} from './museum-walk.js';
import {HALL_OUTLINE,floorHeight,STOREY,landing} from './museum-navigation.mjs';
import {createSpiral} from './museum-spiral.js';
import {loadAnimal,ANIMAL_MODELS} from './museum-animals.js';
import {SHANGHAI_FLOORS as FLOORS,SHANGHAI_PLACEMENTS as PLACEMENTS} from './shanghai-layout.mjs';

const OUTLINE=HALL_OUTLINE;
const RAD=Math.PI/180;
const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.78,...extra});
function terrazzo(){const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');ctx.fillStyle='#f8f6ef';ctx.fillRect(0,0,256,256);ctx.strokeStyle='#dddacf';ctx.strokeRect(.5,.5,255,255);for(let i=0;i<600;i++){ctx.fillStyle=i%2?'#e7e4da':'#efede6';ctx.fillRect((i*73)%256,(i*139)%256,1.5,1.5);}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(.22,.22);return t;}
function block(parent,w,h,d,x,y,z,material){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.userData.solid=h>=.35;parent.add(m);return m;}
function line(parent,points,color=0xb9c5bf){const g=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p)));const l=new THREE.Line(g,new THREE.LineBasicMaterial({color}));parent.add(l);return l;}
function outerPoint(a){const dx=Math.cos(a),dz=Math.sin(a);let distance=100;
  for(let i=0;i<OUTLINE.length;i++){const p=OUTLINE[i],q=OUTLINE[(i+1)%OUTLINE.length],ex=q[0]-p[0],ez=q[1]-p[1],den=dx*ez-dz*ex;if(Math.abs(den)<1e-8)continue;
    const t=((p[0]-1)*ez-(p[1]-2)*ex)/den,u=((p[0]-1)*dz-(p[1]-2)*dx)/den;if(t>0&&u>=0&&u<=1)distance=Math.min(distance,t);}
  return [1+dx*distance,2+dz*distance];
}
function curve(f,inner=false){const points=[];for(let d=f.start;d<=f.end+.01;d+=Math.min(4,f.end-d||4)){const a=d*RAD;points.push(inner?[1+Math.cos(a)*f.inner,2+Math.sin(a)*f.inner*.88]:outerPoint(a));if(d===f.end)break;}return points;}
function deck(group,outer,inner,material){const shape=new THREE.Shape();outer.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));[...inner].reverse().forEach(([x,z])=>shape.lineTo(x,-z));shape.closePath();const geometry=new THREE.ExtrudeGeometry(shape,{depth:.45,bevelEnabled:false});geometry.rotateX(-Math.PI/2);const mesh=new THREE.Mesh(geometry,material);mesh.position.y=-.45;group.add(mesh);return mesh;}
function label(text,color='#254d49',size=5){
  const c=document.createElement('canvas');c.width=size<=4?256:640;c.height=128;
  const ctx=c.getContext('2d');ctx.fillStyle='#faf8f0';ctx.beginPath();ctx.roundRect(3,3,c.width-6,122,14);ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle=color;ctx.font='600 80px "Microsoft YaHei", sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,c.width/2,66,c.width-30);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false}));sprite.scale.set(size,size*c.height/c.width,1);sprite.renderOrder=5;return sprite;
}

export function createShanghaiHall({scene,camera,controls,onSelect,onChange}){
  const root=new THREE.Group();root.visible=false;scene.add(root);
  const floors=new Map(),exhibits=[],hits=[],labels=[],floorTags=[];let active='B2',all=false,selected=0,items=[],move=null,initialized=false,walk=null,specimens=null;const colliders=new Map(FLOORS.map(f=>[f.id,[]]));
  const floorTexture=terrazzo(),ivory=mat('#eeeae0'),rail=mat('#adbbb4',{metalness:.45,roughness:.4}),dark=mat('#29473e'),glass=mat('#c4e4df',{transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide});
  for(const f of FLOORS){
    const group=new THREE.Group();group.position.y=floorHeight(f.id);group.userData.floorId=f.id;root.add(group);floors.set(f.id,group);
    const floorMaterial=mat(new THREE.Color(f.color).lerp(new THREE.Color('#e9e5d8'),.72),{map:floorTexture});
    const outer=curve(f),inner=curve(f,true),surface=deck(group,outer,inner,floorMaterial);surface.userData={floor:f.id};hits.push(surface);
    const bridge=block(group,3.3,.3,15,1,-.12,-12.1,ivory);bridge.userData={floor:f.id};hits.push(bridge);
    for(const x of [-.65,2.65])line(group,[[x,1.05,-19],[x,1.05,-6.4]],'#ae956b');
    // A narrow continuous promenade connects the galleries around the atrium.
    const promenadeOuter=inner.map(([x,z])=>[1+(x-1)*1.14,2+(z-2)*1.14]);
    const promenade=deck(group,promenadeOuter,inner,mat('#dce0cd'));promenade.position.y=-.42;
    const route=inner.map(([x,z])=>new THREE.Vector3(1+(x-1)*1.07,.09,2+(z-2)*1.07));
    const routeLine=new THREE.Line(new THREE.BufferGeometry().setFromPoints(route),new THREE.LineDashedMaterial({color:'#768778',dashSize:.5,gapSize:.45}));routeLine.computeLineDistances();group.add(routeLine);
    // Pale edge bands and the continuous atrium balustrade give every partial deck a readable silhouette.
    for(const path of [outer,inner]){line(group,path.map(([x,z])=>[x,.05,z]),'#f4f4e7');let run=[];
      path.forEach(([x,z],i)=>{const doorway=path===inner&&Math.abs(x-1)<2.2&&z<2;if(doorway){if(run.length>1)line(group,run,'#b6c6bf');run=[];return;}run.push([x,1.05,z]);if(i%4===0)block(group,.075,1.05,.075,x,.53,z,rail);});if(run.length>1)line(group,run,'#b6c6bf');}
    
    // Rear service rooms and a shared lift core are deliberately kept low in this cutaway.
    for(let n=0;n<4;n++){block(group,4.2,.12,4,11+n*3.5,.08,-21,ivory);block(group,.16,1.5,4,9+n*3.5,.75,-21,ivory);}
    block(group,4,2.2,4,23,1.1,-12,ivory);const lift=label('↕', '#536f65',1.8);lift.position.set(23,3,-12);group.add(lift);
    // Small back wall sections frame the exhibit floor without hiding the galleries.
    for(let i=1;i<outer.length;i+=5){const a=outer[i-1],b=outer[Math.min(i+4,outer.length-1)],dx=b[0]-a[0],dz=b[1]-a[1];const height=(a[1]+b[1])/2<5?5.8:1.05;const wall=block(group,Math.hypot(dx,dz),height,.22,(a[0]+b[0])/2,height/2,(a[1]+b[1])/2,ivory);wall.rotation.y=-Math.atan2(dz,dx);}
    // Curved cellular glazing, open at the front as in an architectural cutaway.
    const cellSegments=[];
    for(let row=0;row<3;row++)for(let col=0;col<18;col++){
      const theta=(175+col*10+(row%2)*5)*RAD,coords=[];
      if(Math.abs(theta-Math.PI*1.5)<.25)continue;
      for(let k=0;k<=6;k++){const angle=k*Math.PI/3,t=theta+Math.cos(angle)*.085;coords.push([1+Math.cos(t)*(f.inner-.2),.7+row*1.18+Math.sin(angle)*.73,2+Math.sin(t)*(f.inner-.2)*.88]);}
      for(let n=1;n<coords.length;n++)cellSegments.push(...coords[n-1],...coords[n]);
    }
    const cells=new THREE.BufferGeometry();cells.setAttribute('position',new THREE.Float32BufferAttribute(cellSegments,3));group.add(new THREE.LineSegments(cells,new THREE.LineBasicMaterial({color:'#779b8c'})));
    const doorAngle=Math.asin(2.2/(f.inner-.25));for(const start of [Math.PI*.5,Math.PI+doorAngle]){const arc=new THREE.CylinderGeometry(f.inner-.25,f.inner-.25,3.8,24,1,true,start,Math.PI*.5-doorAngle);arc.scale(1,1,.88);const glazing=new THREE.Mesh(arc,glass);glazing.position.set(1,1.9,2);group.add(glazing);}
    // Vertical circulation is provided by the shared continuous spiral.
    
    f.zones.forEach(([name,x,z])=>{const s=label(name,'#294e45',6);s.position.set(x,3.6,z);s.userData={floor:f.id,zone:name,x,z};group.add(s);hits.push(s);labels.push(s);
      block(group,5,.13,2.2,x,.15,z+2,ivory);
      // Glass-topped display cases make the smaller themed areas legible.
      for(let j=0;j<2;j++){const cx=x-1.4+j*2.8;block(group,1.7,.7,1.1,cx,.55,z+2,dark);block(group,1.7,.65,1.1,cx,1.2,z+2,glass);
        for(let n=0;n<3;n++){const mineral=new THREE.Mesh(new THREE.IcosahedronGeometry(.16+n*.04,0),mat(['#d5bf91','#849c9c','#b7a3ba'][n]));mineral.scale.y=1.5;mineral.position.set(cx-.48+n*.48,1.1,z+2);group.add(mineral);}
      }
    });
    const tag=label(f.id, '#466352',4);tag.position.set(-29,1,8);group.add(tag);tag.userData={floor:f.id};hits.push(tag);floorTags.push(tag);
    // Radial partitions echo the six distinct lower galleries in the supplied plan.
    if(f.id==='B2')for(const degrees of [20,87,146,214,315]){const a=degrees*RAD,edge=outerPoint(a),inside=[1+Math.cos(a)*f.inner*1.2,2+Math.sin(a)*f.inner*.88*1.2],dx=edge[0]-inside[0],dz=edge[1]-inside[1];
      const partition=block(group,Math.hypot(dx,dz)*.72,.8,.16,(edge[0]+inside[0])/2,.4,(edge[1]+inside[1])/2,ivory);partition.rotation.y=-Math.atan2(dz,dx);
    }
    // Low cases and seating add depth along the rear galleries without inventing specimen models.
    for(const degrees of [218,320]){const a=degrees*RAD,o=outerPoint(a),x=1+(o[0]-1)*.83,z=2+(o[1]-2)*.83;
      if(f.id==='B2M'&&degrees===328)continue;
      for(let n=0;n<3;n++){block(group,1.1,.8,1.2,x+n*1.35,.4,z,ivory);block(group,.9,.15,1,x+n*1.35,.88,z,dark);}
      block(group,3,.45,.7,x,.23,z+2.3,mat('#b29d7c'));
    }
    for(const [x,z] of [[-19,-21],[18,-20]]){
      const canopy=block(group,6,.12,2.5,x,5.8,z,ivory);canopy.userData.solid=false;
      block(group,.18,5.8,.18,x-2.8,2.9,z,rail);block(group,.18,5.8,.18,x+2.8,2.9,z,rail);
      for(let k=0;k<4;k++){const gem=new THREE.Mesh(new THREE.IcosahedronGeometry(.22+k*.055,0),mat(['#739b9b','#9c866d','#b2a7ce','#bdbb7f'][k]));gem.position.set(x-1.5+k,1.05,z);group.add(gem);}
      const glow=block(group,4,.045,.12,x,5.69,z,mat('#fff1c6',{emissive:'#f4dba0',emissiveIntensity:.6}));glow.userData.solid=false;
    }
    // Floor-specific exhibits: an abstract orbital installation and a curved river display.
    if(f.id==='L2'){const globe=new THREE.Mesh(new THREE.SphereGeometry(1.7,24,16),mat('#729ca4',{metalness:.2}));globe.position.set(-17,2.5,-16);group.add(globe);for(let i=0;i<3;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(2.7+i*.5,.035,6,64),rail);ring.position.copy(globe.position);ring.rotation.set(Math.PI/3+i*.4,i*.6,0);group.add(ring);}}
    if(f.id==='L1'){const balcony=block(group,8,.45,15,-20,-.225,7.5,mat(f.color));balcony.userData={floor:f.id};hits.push(balcony);line(group,[[-24,1.05,15],[-16,1.05,15],[-16,1.05,6]],'#a48a58');}
    if(f.id==='B2'){const garden=new THREE.Mesh(new THREE.CylinderGeometry(9.7,9.7,.32,64),mat('#758c67'));garden.scale.z=.88;garden.position.set(1,-.4,2);group.add(garden);
      const pool=new THREE.Mesh(new THREE.CylinderGeometry(4.6,4.6,.06,64),mat('#8fc2be',{metalness:.2,roughness:.25}));pool.scale.z=.65;pool.position.set(2,-.2,4);group.add(pool);
      for(const [x,z] of [[-4,0],[6,-1],[-2,7],[7,7]]){block(group,.2,1.8,.2,x,.7,z,mat('#6a6650'));const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.5,1),mat('#819969'));crown.scale.y=.8;crown.position.set(x,2,z);group.add(crown);}
      const s=label('中央采光中庭','#526c54',6);s.position.set(1,.5,10);group.add(s);labels.push(s);
    }
  }

  function emit(){onChange({floor:FLOORS.find(f=>f.id===active),all,selected,counts:Object.fromEntries(FLOORS.map(f=>[f.id,items.filter(it=>PLACEMENTS[it.name]?.floor===f.id).length]))});}
  function fly(position,target){move={from:camera.position.clone(),to:new THREE.Vector3(...position),targetFrom:controls.target.clone(),targetTo:new THREE.Vector3(...target),start:performance.now()};}
  const spiral=createSpiral(root,label);spiral.traverse(o=>{if(o.userData.ramp||o.userData.floor)hits.push(o);});
  function apply(){const walking=walk?.active();for(const f of FLOORS){const g=floors.get(f.id);g.visible=all||walking||f.id===active;g.position.y=floorHeight(f.id);}spiral.visible=all||walking;labels.forEach(s=>s.visible=!all);floorTags.forEach(s=>s.visible=all);controls.maxDistance=walking?15:210;emit();}
  function overview(){walk?.stop();all=true;apply();const factor=Math.max(1,1.25/camera.aspect);fly([68*factor,60*factor,84*factor],[0,13,0]);}
  function floor(id){if(!floors.has(id))return;if(walk?.active()){walk.goToFloor(id);return;}active=id;all=false;apply();const factor=Math.max(1,1.15/camera.aspect),y=floorHeight(id);fly([47*factor,y+53*factor,63*factor],[0,y,-1]);}
  function focusZone(name){const f=FLOORS.find(f=>f.id===active),z=f.zones.find(z=>z[0]===name);if(!z)return;if(walk?.active()){walk.goTo({x:z[1],z:z[2]});return;}all=false;apply();const y=floorHeight(active);fly([z[1]+10,y+13,z[2]+18],[z[1],y+1,z[2]]);}
  function select(index,focus=true){if(!exhibits[index])return;selected=index;const e=exhibits[index];
    exhibits.forEach((entry,i)=>{entry.marker.material.color.set(i===index?'#fff0bb':'#bd9856');entry.marker.material.emissive.set(i===index?'#61502e':'#000000');entry.ring.visible=i===index;});
    if(focus){if(walk?.active()){walk.goTo({x:e.x,z:e.z},e.floor);return;}active=e.floor;all=false;apply();fly([e.x+10,floorHeight(e.floor)+10,e.z+16],[e.x,floorHeight(e.floor)+1.5,e.z]);}else emit();
  }
  function setExhibits(next){items=next;if(!initialized){initialized=true;items.forEach((it,index)=>{const p=PLACEMENTS[it.name];if(!p)return;const group=floors.get(p.floor),display=new THREE.Group();display.position.set(p.x,0,p.z);group.add(display);
      if(it.name!=='暴龙')loadAnimal(it,index,display,hits,record=>{exhibits[index].model=record;refreshColliders();document.querySelector('#hall').dataset.animals=String(exhibits.filter(e=>e.model).length);walk?.refreshFloor();});
      const marker=new THREE.Mesh(new THREE.CylinderGeometry(.65,.65,.16,32),mat('#bd9856'));marker.position.set(0,.12,2.5);marker.userData={index};display.add(marker);hits.push(marker);
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.88,.055,6,32),new THREE.MeshBasicMaterial({color:'#fff0bb'}));ring.rotation.x=-Math.PI/2;ring.position.copy(marker.position);ring.position.y+=.1;display.add(ring);
      const title=label(`${String(index+1).padStart(2,'0')}  ${it.name}${it.name==='暴龙'?' · 骨架':it.name==='阿根廷龙'?' · 缩尺':' · 复原'}`,'#38564b',4.8);title.position.set(0,2.8,2.5);title.userData={index};display.add(title);hits.push(title);labels.push(title);
      exhibits[index]={...p,z:p.z+3.7,marker,ring,display};
    });refreshColliders();}active='B2';all=false;apply();select(0,false);overview();}
  function pick(ray){const valid=hits.filter(o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;});const hit=ray.intersectObjects(valid,false)[0];if(!hit)return false;const d=hit.object.userData;
    if(d.specimen){const s=specimens.records.get(d.specimen);if(walk?.active())focusSpecimen(s);else specimens.show(d.specimen);}
    else if(d.index!==undefined){if(walk?.active())select(d.index);else onSelect(d.index);}
    else if(d.zone){if(!walk?.active())active=d.floor;walk?.active()?walk.goTo({x:d.x,z:d.z},d.floor):focusZone(d.zone);}
    else if(d.entrance&&walk?.active()){walk.goTo({x:1,z:-18},d.floor);}
    else if(d.ramp&&walk?.active()){walk.goTo(hit.point);}
    else if(d.floor){if(walk?.active())walk.goTo(hit.point,d.floor);else floor(d.floor);}
    return true;}
  controls.addEventListener('start',()=>{move=null;});
  function refreshColliders(){for(const [id,g] of floors){const list=colliders.get(id);const specimenBounds=list.filter(b=>b.specimen);list.length=0;g.updateWorldMatrix(true,true);g.traverse(o=>{if(!o.isMesh||!o.userData.solid)return;for(let p=o;p&&p!==g;p=p.parent)if(!p.visible)return;const b=new THREE.Box3().setFromObject(o),position=new THREE.Vector3(),quaternion=new THREE.Quaternion(),scale=new THREE.Vector3();o.matrixWorld.decompose(position,quaternion,scale);list.push({minX:b.min.x,maxX:b.max.x,minZ:b.min.z,maxZ:b.max.z,height:b.max.y-g.position.y,centerX:position.x,centerZ:position.z,halfX:o.geometry.parameters.width*scale.x/2,halfZ:o.geometry.parameters.depth*scale.z/2,angle:new THREE.Euler().setFromQuaternion(quaternion,'YXZ').y});});list.push(...specimenBounds);}}
  function focusSpecimen(s){if(walk?.active()){walk.goTo({x:s.x+4,z:s.z+4},s.floor);return;}active=s.floor;all=false;apply();const y=floorHeight(s.floor);fly([s.x+11,y+9,s.z+14],[s.x,y+1.8,s.z]);}
  return {root,setExhibits,select,floor,overview,focusZone,pick,
    initWalk(canvas,walkFactory=createMuseumWalk){
      specimens=createSpecimens({floors,hits,colliders,onFocus:focusSpecimen,onLoaded:()=>{refreshColliders();walk?.refreshFloor();}});
      walk=walkFactory({scene,camera,controls,canvas,getFloor:()=>active,onFloor:floor,onProgress:id=>{active=id;emit();},getObstacles:id=>colliders.get(id||active),getTargets:()=>[...exhibits.flatMap((e,i)=>e.floor===active?[{...e,index:i,name:items[i].name}]:[]),...specimens.targets(active).filter(s=>s.id!=='trex')],onMode:enabled=>{all=false;apply();move=null;if(!enabled)floor(active);},onSelect:target=>target.specimen?specimens.show(target.specimen):onSelect(target.index)});

    },
    inside(){const p=exhibits[selected];if(p&&p.floor===active){select(selected);}else{const f=FLOORS.find(f=>f.id===active);focusZone(f.zones[0][0]);}},
    activate(visible){root.visible=visible;walk?.activate(visible);specimens?.activate(visible);if(!visible)move=null;},
    update(dt=.016,time=performance.now()){walk?.update(dt,time);if(move){const t=Math.min(1,(performance.now()-move.start)/700),ease=1-(1-t)**3;camera.position.lerpVectors(move.from,move.to,ease);controls.target.lerpVectors(move.targetFrom,move.targetTo,ease);if(t===1)move=null;}
      const world=new THREE.Vector3(),height=controls.domElement.clientHeight,viewportWidth=controls.domElement.clientWidth,occupied=[];
      const priority=s=>s.userData.index===selected?0:s.userData.index!==undefined?1:2;
      for(const s of [...labels].sort((a,b)=>priority(a)-priority(b)).concat(floorTags)){
        const tag=floorTags.includes(s);s.visible=tag?all:!all;for(let p=s.parent;p;p=p.parent)if(!p.visible||(walk?.active()&&p.userData.floorId&&p.userData.floorId!==active))s.visible=false;if(!s.visible)continue;
        s.getWorldPosition(world);const pixels=tag?48:(height<550?84:110),ratio=s.material.map.image.height/s.material.map.image.width,width=2*camera.position.distanceTo(world)*Math.tan(camera.fov*Math.PI/360)*pixels/height;s.scale.set(width,width*ratio,1);
        const screen=world.clone().project(camera),x=(screen.x+1)*viewportWidth/2,y=(1-screen.y)*height/2,rect={left:x-pixels/2,right:x+pixels/2,top:y-pixels*ratio/2,bottom:y+pixels*ratio/2};
        if(screen.z>1||screen.z< -1||rect.top<105||rect.bottom>height-68||rect.right<0||rect.left>viewportWidth||occupied.some(r=>rect.left<r.right+4&&rect.right>r.left-4&&rect.top<r.bottom+4&&rect.bottom>r.top-4)){s.visible=false;continue;}occupied.push(rect);
      }
    },
    getState(){return {floor:active,all,selected,obstacles:Object.fromEntries(colliders),player:walk?.root.position.toArray(),animalModels:exhibits.filter(e=>e.model).map(e=>({name:items[exhibits.indexOf(e)].name,...e.model})),specimens:specimens?[...specimens.records.values()].map(s=>({id:s.id,size:s.size})):[],visibleFloors:[...floors].filter(([,g])=>g.visible).map(([id])=>id)};}
  };
}
