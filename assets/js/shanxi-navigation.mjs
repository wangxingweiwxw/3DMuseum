export const mapWalls=true;
export const STOREY=6,FLOOR_IDS=['L1','L2','L3','L4'];
export const HALL_OUTLINE=[[-25,-25],[25,-25],[25,25],[-25,25]];
export const ATRIUM=[[-3.7,-9],[3.7,-9],[9,-3.7],[9,3.7],[3.7,9],[-3.7,9],[-9,3.7],[-9,-3.7]];
export const landing={x:-18.25,z:8.7},spawnPoint={x:0,z:10.5};
export const STAIR={left:-21,right:-15.5,near:6,far:-6,width:2.6};
export function floorHeight(id){return FLOOR_IDS.indexOf(id)*STOREY;}
export function arrivalFloor(p){const i=Math.round(p.y/STOREY);return i>=0&&i<4&&Math.abs(p.y-i*STOREY)<.01&&p.x>-23&&p.x< -13.5&&p.z>=6.1&&p.z<10.5?FLOOR_IDS[i]:null;}
function inAtrium(x,z){return Math.abs(x)<9&&Math.abs(z)<9&&Math.abs(x)+Math.abs(z)<12.7;}
export function onFloor(id,x,z){if(!FLOOR_IDS.includes(id)||Math.abs(x)>24.7||Math.abs(z)>24.7)return false;if(id!=='L1'&&inAtrium(x,z))return false;if(x> -23&&x< -13.5&&z> -8.2&&z<6.1)return false;return true;}
export function walkable(id,x,z,obstacles=[],radius=.3){if(!onFloor(id,x,z))return false;for(let i=0;i<12;i++){const a=i*Math.PI/6;if(!onFloor(id,x+Math.cos(a)*radius,z+Math.sin(a)*radius))return false;}for(const b of obstacles){const dx=Math.max(b.minX-x,0,x-b.maxX),dz=Math.max(b.minZ-z,0,z-b.maxZ);if(dx*dx+dz*dz<radius*radius)return false;}return true;}
export function findSafePoint(id,x,z,obstacles=[]){if(walkable(id,x,z,obstacles))return {x,z};for(let r=.5;r<55;r+=.5)for(let n=0;n<32;n++){const a=n*Math.PI/16,px=x+r*Math.cos(a),pz=z+r*Math.sin(a);if(walkable(id,px,pz,obstacles))return {x:px,z:pz};}return null;}
export function findPath(id,start,end,obstacles=[]){const step=.5,key=(x,z)=>x+','+z,toCell=p=>[Math.round(p.x/step),Math.round(p.z/step)],cache=new Map();const valid=(x,z)=>{const k=key(x,z);if(!cache.has(k))cache.set(k,walkable(id,x*step,z*step,obstacles));return cache.get(k);};
 function nearby(p){const c=toCell(p);for(let r=0;r<5;r++)for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++)if(valid(c[0]+x,c[1]+z))return [c[0]+x,c[1]+z];return null;}
 const safe=findSafePoint(id,end.x,end.z,obstacles),s=nearby(start),e=safe&&nearby(safe);if(!s||!e)return [];const target=key(...e),open=[{x:s[0],z:s[1],g:0,f:0}],best=new Map([[key(...s),0]]),parents=new Map(),closed=new Set();
 while(open.length&&closed.size<13000){open.sort((a,b)=>b.f-a.f);const c=open.pop(),k=key(c.x,c.z);if(closed.has(k))continue;if(k===target){const path=[];let n=k;while(n){const [x,z]=n.split(',').map(Number);path.push({x:x*step,z:z*step});n=parents.get(n);}return path.reverse().concat(safe);}closed.add(k);
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){if(!dx&&!dz)continue;const x=c.x+dx,z=c.z+dz,n=key(x,z);if(closed.has(n)||!valid(x,z)||!walkable(id,(c.x+dx*.5)*step,(c.z+dz*.5)*step,obstacles))continue;const g=c.g+Math.hypot(dx,dz);if(g>=(best.get(n)??Infinity))continue;best.set(n,g);parents.set(n,k);open.push({x,z,g,f:g+Math.hypot(e[0]-x,e[1]-z)});}
 }return [];}
export function stairPoints(level){const y=level*STOREY,p=[];const add=(x,z,h)=>p.push({x,z,y:y+h});add(STAIR.left,8,0);for(let i=0;i<=48;i++)add(STAIR.left,6-i/4,i/16);add(STAIR.left,-7,3);for(let i=1;i<=22;i++)add(STAIR.left+i/4,-7,3);add(STAIR.right,-6,3);for(let i=1;i<=48;i++)add(STAIR.right,-6+i/4,3+i/16);add(STAIR.right,8,6);return p;}
export function surfaceAt(p,obstaclesFor=()=>[]){const c=[];for(const id of FLOOR_IDS){const y=floorHeight(id);if(Math.abs(y-p.y)<.26&&walkable(id,p.x,p.z,obstaclesFor(id)))c.push({...p,y,floor:id,kind:'gallery'});}
 for(let i=0;i<3;i++){let y=null;const z=Math.max(-6,Math.min(6,p.z));if(p.z>=-6.25&&p.z<=6.5&&Math.abs(p.x-STAIR.left)<=1)y=i*6+(6-z)/4;else if(p.z>=-6.25&&p.z<=6.5&&Math.abs(p.x-STAIR.right)<=1)y=i*6+3+(z+6)/4;else if(p.z>=-7.9&&p.z<=-6&&p.x>=STAIR.left-1&&p.x<=STAIR.right+1)y=i*6+3;if(y!==null&&Math.abs(y-p.y)<.26)c.push({...p,y,floor:FLOOR_IDS[Math.round(y/6)],kind:'stair',level:i});}
 c.sort((a,b)=>Math.abs(a.y-p.y)-Math.abs(b.y-p.y));return c[0]||null;}
export function moveContinuous(position,dx,dz,obstaclesFor=()=>[]){let p={x:position.x,y:position.y,z:position.z};const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.10));for(let i=0;i<n;i++){const full=surfaceAt({...p,x:p.x+dx/n,z:p.z+dz/n},obstaclesFor);if(full)p=full;else{const a=surfaceAt({...p,x:p.x+dx/n},obstaclesFor);if(a)p=a;const b=surfaceAt({...p,z:p.z+dz/n},obstaclesFor);if(b)p=b;}}return p;}
export function findContinuousPath(start,startFloor,end,endFloor=startFloor,obstaclesFor=()=>[]){const surface=surfaceAt(start,obstaclesFor);if(!surface)return [];let from=FLOOR_IDS.indexOf(startFloor),to=FLOOR_IDS.indexOf(endFloor);if(from<0||to<0)return [];const result=[];let point=start;
 const appendFloor=(level,target)=>{const path=findPath(FLOOR_IDS[level],point,target,obstaclesFor(FLOOR_IDS[level]));if(!path.length)return false;result.push(...path.map(p=>({...p,y:level*STOREY})));point=target;return true;};
 // A click while on the stairs first joins the closest point on that same flight.
 if(surface.kind==='stair'){const pts=stairPoints(surface.level);let nearest=0,d=Infinity;pts.forEach((p,i)=>{const dist=Math.hypot(p.x-start.x,p.z-start.z,p.y-start.y);if(dist<d){d=dist;nearest=i;}});const up=to>surface.level;result.push(...(up?pts.slice(nearest):pts.slice(0,nearest+1).reverse()));from=surface.level+(up?1:0);point=result.at(-1);}
 while(from!==to){const up=to>from,pts=stairPoints(up?from:from-1);if(!up)pts.reverse();if(!appendFloor(from,pts[0]))return [];result.push(...pts.slice(1));point=pts.at(-1);from+=up?1:-1;}
 if(!appendFloor(to,end))return [];return result;}
