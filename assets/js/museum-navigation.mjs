import {SHANGHAI_FLOORS} from './shanghai-layout.mjs';
export const HALL_OUTLINE=[[-29,-12],[-19,-25],[17,-25],[27,-17],[29,12],[20,24],[0,28],[-9,25],[-13,32],[-24,29],[-20,17],[-29,9]];
function polygon(x,z){let inside=false;for(let i=0,j=HALL_OUTLINE.length-1;i<HALL_OUTLINE.length;j=i++){const a=HALL_OUTLINE[i],b=HALL_OUTLINE[j];if(((a[1]>z)!==(b[1]>z))&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;}
export const STOREY=7, RAMP_RADIUS=8, RAMP_WIDTH=3;
export const FLOOR_IDS=['B2','B2M','B1','L1','L2'];
export const landing={x:1,z:2-RAMP_RADIUS*.88};
export const LANDING_FLAT=.085;
export const LANDING_PAD={minX:-3.2,maxX:5.2,minZ:-10,maxZ:-4.6};
export function arrivalFloor(p){const level=Math.round(p.y/STOREY);return level>=0&&level<5&&Math.abs(p.y-level*STOREY)<.001&&Math.abs(p.x-1)<3.4&&p.z>=-11&&p.z< -4.6?FLOOR_IDS[level]:null;}
export function floorHeight(id){return FLOOR_IDS.indexOf(id)*STOREY;}
export function onFloor(id,x,z){const f=SHANGHAI_FLOORS.find(f=>f.id===id);if(!f||!polygon(x,z))return false;
  // A three-metre bridge joins each partial gallery to the spiral's north landing.
  if(id==='L1'&&x>=-24&&x<=-16&&z>=0&&z<=15)return true;
  if(x>=LANDING_PAD.minX&&x<=LANDING_PAD.maxX&&z>=LANDING_PAD.minZ&&z<=LANDING_PAD.maxZ)return true;
  if(Math.abs(x-1)<=1.65&&z>=-20&&z<=landing.z+.5)return true;
  if(((x-1)/f.inner)**2+((z-2)/(f.inner*.88))**2<1)return false;const angle=(Math.atan2(z-2,x-1)*180/Math.PI-f.start+720)%360;return f.end-f.start>=359.9||angle<=f.end-f.start;}
export function walkable(id,x,z,obstacles=[],radius=.32){
  if(!onFloor(id,x,z))return false;
  for(let i=0;i<12;i++){const a=i*Math.PI/6;if(!onFloor(id,x+Math.cos(a)*radius,z+Math.sin(a)*radius))return false;}
  for(const b of obstacles){let dx,dz;if(b.angle!==undefined){const c=Math.cos(b.angle),s=Math.sin(b.angle),px=x-b.centerX,pz=z-b.centerZ;dx=Math.max(Math.abs(c*px-s*pz)-b.halfX,0);dz=Math.max(Math.abs(s*px+c*pz)-b.halfZ,0);}else{dx=Math.max(b.minX-x,0,x-b.maxX);dz=Math.max(b.minZ-z,0,z-b.maxZ);}if(dx*dx+dz*dz<radius*radius)return false;}return true;
}
export function findSafePoint(id,x,z,obstacles=[]){if(walkable(id,x,z,obstacles))return {x,z};for(let r=.5;r<65;r+=.5)for(let i=0;i<32;i++){const a=i*Math.PI/16,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;if(walkable(id,px,pz,obstacles))return {x:px,z:pz};}return null;}
export function moveWithCollision(id,position,dx,dz,obstacles=[]){const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.15));let {x,z}=position;for(let i=0;i<n;i++){if(walkable(id,x+dx/n,z+dz/n,obstacles)){x+=dx/n;z+=dz/n;}else{if(walkable(id,x+dx/n,z,obstacles))x+=dx/n;if(walkable(id,x,z+dz/n,obstacles))z+=dz/n;}}return {x,z};}
// Eight-neighbour A*: edges are checked at intermediate points to avoid cutting corners.
export function findPath(id,start,end,obstacles=[]){
  const step=.75,key=(x,z)=>`${x},${z}`,toCell=p=>[Math.round(p.x/step),Math.round(p.z/step)];
  const safe=findSafePoint(id,end.x,end.z,obstacles);if(!safe)return [];
  const startCell=toCell(start),endCell=toCell(safe),cache=new Map();
  const valid=(x,z)=>{const k=key(x,z);if(!cache.has(k))cache.set(k,walkable(id,x*step,z*step,obstacles));return cache.get(k);};
  function nearby(cell){if(valid(...cell))return cell;for(let r=1;r<=4;r++)for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++)if(valid(cell[0]+dx,cell[1]+dz))return [cell[0]+dx,cell[1]+dz];return null;}
  const s=nearby(startCell),e=nearby(endCell);if(!s||!e)return [];
  const target=key(...e),open=[{x:s[0],z:s[1],g:0,f:0}],best=new Map([[key(...s),0]]),parents=new Map(),closed=new Set();
  while(open.length&&closed.size<9000){open.sort((a,b)=>b.f-a.f);const cur=open.pop(),k=key(cur.x,cur.z);if(closed.has(k))continue;if(k===target){const path=[];let node=k;while(node){const [x,z]=node.split(',').map(Number);path.push({x:x*step,z:z*step});node=parents.get(node);}path.reverse();path.push(safe);return path;}
    closed.add(k);for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){if(!dx&&!dz)continue;const nx=cur.x+dx,nz=cur.z+dz,nk=key(nx,nz);if(closed.has(nk)||!valid(nx,nz)||!walkable(id,(cur.x+dx*.5)*step,(cur.z+dz*.5)*step,obstacles))continue;
      const g=cur.g+Math.hypot(dx,dz);if(g>=(best.get(nk)??Infinity))continue;best.set(nk,g);parents.set(nk,k);open.push({x:nx,z:nz,g,f:g+Math.hypot(e[0]-nx,e[1]-nz)});
    }
  }return [];
}

// The rendered mesh, collision height and route all use this same helix function.
// Flat landing sectors provide a level transition into the gallery bridges.
export function rampPoint(progress,radius=RAMP_RADIUS){const turn=Math.min(3,Math.floor(progress)),t=progress-turn,a=-Math.PI/2+progress*Math.PI*2;const rise=Math.max(0,Math.min(1,(t-LANDING_FLAT)/(1-2*LANDING_FLAT)));return {x:1+Math.cos(a)*radius,y:(turn+rise)*STOREY,z:2+Math.sin(a)*radius*.88};}
export function rampProgress(p){const angle=((Math.atan2((p.z-2)/.88,p.x-1)+Math.PI/2)/(Math.PI*2)+1)%1;let best=null;
  for(let i=0;i<4;i++){const progress=i+angle,height=rampPoint(progress).y,error=Math.abs(height-p.y);if(!best||error<best.error)best={progress,error,height};}return best;}
export function surfaceAt(p,obstaclesFor=()=>[]){const candidates=[];
  for(const id of FLOOR_IDS){const y=floorHeight(id);if(Math.abs(y-p.y)<.24&&walkable(id,p.x,p.z,obstaclesFor(id)))candidates.push({x:p.x,z:p.z,y,floor:id,kind:'gallery'});}
  const radius=Math.hypot(p.x-1,(p.z-2)/.88),r=rampProgress(p);
  if(radius>=RAMP_RADIUS-RAMP_WIDTH/2+.37&&radius<=RAMP_RADIUS+RAMP_WIDTH/2-.37&&r.error<.24)candidates.push({x:p.x,z:p.z,y:r.height,floor:FLOOR_IDS[Math.round(r.height/STOREY)],kind:'ramp',progress:r.progress});
  candidates.sort((a,b)=>Math.abs(a.y-p.y)-Math.abs(b.y-p.y));return candidates[0]||null;
}
export function moveContinuous(position,dx,dz,obstaclesFor=()=>[]){let p={x:position.x,y:position.y,z:position.z};const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12));
  for(let n=0;n<steps;n++){const full=surfaceAt({...p,x:p.x+dx/steps,z:p.z+dz/steps},obstaclesFor);if(full)p=full;else{const x=surfaceAt({...p,x:p.x+dx/steps},obstaclesFor);if(x)p=x;const z=surfaceAt({...p,z:p.z+dz/steps},obstaclesFor);if(z)p=z;}}return p;}
export function findContinuousPath(start,startFloor,end,endFloor,obstaclesFor=()=>[]){
  const targetFloor=endFloor||startFloor,surface=surfaceAt(start,obstaclesFor),endSurface=Number.isFinite(end.y)?surfaceAt(end,obstaclesFor):null;
  const rampEnd=endSurface?.kind==='ramp',level=rampEnd?endSurface.progress:FLOOR_IDS.indexOf(targetFloor);if(level<0||!surface)return [];
  if(!rampEnd&&surface.kind==='gallery'&&startFloor===targetFloor)return findPath(targetFloor,start,end,obstaclesFor(targetFloor)).map(p=>({...p,y:floorHeight(targetFloor)}));
  const result=[];let progress;
  if(surface.kind==='ramp')progress=surface.progress;
  else{progress=FLOOR_IDS.indexOf(startFloor);const approach=findPath(startFloor,start,landing,obstaclesFor(startFloor));if(!approach.length)return [];result.push(...approach.map(p=>({...p,y:floorHeight(startFloor)})));}
  const steps=Math.ceil(Math.abs(level-progress)*128);for(let i=1;i<=steps;i++)result.push(rampPoint(progress+(level-progress)*i/steps));
  if(rampEnd){result.push(endSurface);return result;}
  const departure=findPath(targetFloor,landing,end,obstaclesFor(targetFloor));if(!departure.length)return [];result.push(...departure.map(p=>({...p,y:floorHeight(targetFloor)})));return result;
}
