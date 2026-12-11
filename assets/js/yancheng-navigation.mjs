import {YANCHENG_OUTLINE} from './yancheng-layout.mjs';
export const mapWalls=true,STOREY=6,FLOOR_IDS=['L1'],HALL_OUTLINE=YANCHENG_OUTLINE;
export const mapBounds={minX:-29,maxX:29,minZ:-23,maxZ:26};
export const landing={x:0,z:22},spawnPoint={x:0,z:22};
export const floorHeight=()=>0,arrivalFloor=()=>null;
export function onFloor(id,x,z){if(id!=='L1')return false;let inside=false;for(let i=0,j=HALL_OUTLINE.length-1;i<HALL_OUTLINE.length;j=i++){const [a,b]=HALL_OUTLINE[i],[c,d]=HALL_OUTLINE[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside;}return inside;}
export function walkable(id,x,z,obstacles=[],radius=.3){if(!onFloor(id,x,z))return false;for(let i=0;i<8;i++){const a=i*Math.PI/4;if(!onFloor(id,x+Math.cos(a)*radius,z+Math.sin(a)*radius))return false;}return !obstacles.some(b=>Math.max(b.minX-x,0,x-b.maxX)**2+Math.max(b.minZ-z,0,z-b.maxZ)**2<radius*radius);}
export function findSafePoint(id,x,z,obstacles=[]){if(walkable(id,x,z,obstacles))return {x,z};for(let r=.5;r<75;r+=.5)for(let n=0;n<32;n++){const a=n*Math.PI/16,p={x:x+r*Math.cos(a),z:z+r*Math.sin(a)};if(walkable(id,p.x,p.z,obstacles))return p;}return null;}
export function findPath(id,start,end,obstacles=[]){
 const step=.5,key=(x,z)=>x+','+z,cache=new Map(),valid=(x,z)=>{const k=key(x,z);if(!cache.has(k))cache.set(k,walkable(id,x*step,z*step,obstacles));return cache.get(k);};
 const cell=p=>{const x=Math.round(p.x/step),z=Math.round(p.z/step);for(let r=0;r<4;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(valid(x+a,z+b))return [x+a,z+b];};
 const safe=findSafePoint(id,end.x,end.z,obstacles),s=cell(start),e=safe&&cell(safe);if(!s||!e)return [];
 const open=[{x:s[0],z:s[1],g:0,f:0}],best=new Map([[key(...s),0]]),parent=new Map(),closed=new Set(),target=key(...e);
 while(open.length&&closed.size<25000){open.sort((a,b)=>b.f-a.f);const c=open.pop(),k=key(c.x,c.z);if(closed.has(k))continue;if(k===target){const path=[];let n=k;while(n){const [x,z]=n.split(',').map(Number);path.push({x:x*step,z:z*step});n=parent.get(n);}return path.reverse().concat(safe);}closed.add(k);
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){if(!dx&&!dz)continue;const x=c.x+dx,z=c.z+dz,n=key(x,z);if(closed.has(n)||!valid(x,z)||!walkable(id,(c.x+dx*.5)*step,(c.z+dz*.5)*step,obstacles))continue;const g=c.g+Math.hypot(dx,dz);if(g>=(best.get(n)??Infinity))continue;best.set(n,g);parent.set(n,k);open.push({x,z,g,f:g+Math.hypot(e[0]-x,e[1]-z)});}}
 return [];
}
export function surfaceAt(p,obstaclesFor=()=>[]){return Math.abs(p.y)<.26&&walkable('L1',p.x,p.z,obstaclesFor('L1'))?{...p,y:0,floor:'L1',kind:'gallery'}:null;}
export function moveContinuous(position,dx,dz,obstaclesFor=()=>[]){let p={x:position.x,y:0,z:position.z};const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.1));for(let i=0;i<n;i++){const a=surfaceAt({...p,x:p.x+dx/n,z:p.z+dz/n},obstaclesFor);if(a)p=a;else{const x=surfaceAt({...p,x:p.x+dx/n},obstaclesFor);if(x)p=x;const z=surfaceAt({...p,z:p.z+dz/n},obstaclesFor);if(z)p=z;}}return p;}
export function findContinuousPath(start,startFloor,end,endFloor='L1',obstaclesFor=()=>[]){if(startFloor!=='L1'||endFloor!=='L1'||!surfaceAt(start,obstaclesFor))return [];return findPath('L1',start,end,obstaclesFor('L1')).map(p=>({...p,y:0}));}
