import * as THREE from 'three';
import {rampPoint,RAMP_RADIUS,RAMP_WIDTH,STOREY,FLOOR_IDS,LANDING_PAD} from './museum-navigation.mjs';
import {SHANGHAI_FLOORS} from './shanghai-layout.mjs';

function entranceSign(f){
  const c=document.createElement('canvas');c.width=1024;c.height=256;const ctx=c.getContext('2d');
  ctx.fillStyle='#f9f5e9';ctx.fillRect(0,0,1024,256);ctx.fillStyle=f.color;ctx.fillRect(0,0,230,256);
  ctx.fillStyle='#203f37';ctx.textBaseline='middle';ctx.textAlign='center';ctx.font='bold 92px sans-serif';ctx.fillText(f.id,115,128);
  ctx.textAlign='left';ctx.font='bold 46px "Microsoft YaHei",sans-serif';ctx.fillText(f.title,270,92,710);ctx.font='34px "Microsoft YaHei",sans-serif';ctx.fillText('↑ 进入本层展厅 / GALLERY',270,175,710);
  const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(6.6,1.65),new THREE.MeshBasicMaterial({map:texture}));
}

// Architectural interpretation: four full turns, level landings and gallery bridges.
export function createSpiral(parent,label){
  const root=new THREE.Group();parent.add(root);
  const stone=new THREE.MeshStandardMaterial({color:'#eee6d5',roughness:.84,side:THREE.DoubleSide});
  const bronze=new THREE.MeshStandardMaterial({color:'#a48a58',metalness:.5,roughness:.35});
  const strip=new THREE.MeshBasicMaterial({color:'#e6c078'});
  for(let turn=0;turn<4;turn++){
    const positions=[],indices=[],left=[],right=[],middle=[];
    for(let i=0;i<=160;i++){
      const t=turn+i/160;
      for(const r of [RAMP_RADIUS-RAMP_WIDTH/2,RAMP_RADIUS+RAMP_WIDTH/2]){const p=rampPoint(t,r);positions.push(p.x,p.y+.015,p.z);}
      if(i<160){const n=i*2;indices.push(n,n+1,n+2,n+1,n+3,n+2);}
      const a=rampPoint(t,RAMP_RADIUS-RAMP_WIDTH/2),b=rampPoint(t,RAMP_RADIUS+RAMP_WIDTH/2),m=rampPoint(t);
      left.push(new THREE.Vector3(a.x,a.y+1.08,a.z));right.push(new THREE.Vector3(b.x,b.y+1.08,b.z));middle.push(new THREE.Vector3(m.x,m.y+.035,m.z));
      if(i%4===0){for(const p of [a,...(i>16&&i<144?[b]:[])]){const post=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,1.08,6),bronze);post.position.set(p.x,p.y+.54,p.z);root.add(post);}}
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,stone);mesh.userData.ramp=true;mesh.receiveShadow=true;root.add(mesh);
    for(const points of [left,right.slice(16,-16)]){const rail=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),160,.045,6,false),bronze);root.add(rail);}
    const path=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(middle),160,.035,4,false),strip);root.add(path);
    // Warm underside band gives the continuous ribbon a visible thickness.
    const edge=left.map(p=>new THREE.Vector3(p.x,p.y-1.18,p.z));root.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge),160,.11,6,false),stone));
  }
  for(let i=0;i<5;i++){
    const f=SHANGHAI_FLOORS.find(f=>f.id===FLOOR_IDS[i]),y=i*STOREY;
    const pad=new THREE.Mesh(new THREE.BoxGeometry(LANDING_PAD.maxX-LANDING_PAD.minX,.28,LANDING_PAD.maxZ-LANDING_PAD.minZ),new THREE.MeshStandardMaterial({color:f.color,roughness:.8}));
    pad.position.set(1,y-.12,(LANDING_PAD.minZ+LANDING_PAD.maxZ)/2);pad.userData.floor=f.id;root.add(pad);
    // The level threshold has its own colour and a generous flat decision space.
    for(const x of [-3.2,5.2]){const edge=new THREE.Mesh(new THREE.BoxGeometry(.06,1.05,4),bronze);edge.position.set(x,y+.525,-8);root.add(edge);}
    for(const x of [-1.55,3.55]){const post=new THREE.Mesh(new THREE.BoxGeometry(.13,6.3,.13),bronze);post.position.set(x,y+3.15,-10.4);root.add(post);}
    const sign=entranceSign(f);sign.position.set(1,y+5.5,-10.4);sign.userData={floor:f.id,entrance:true};root.add(sign);
    const back=sign.clone();back.rotation.y=Math.PI;back.position.z-=.03;root.add(back);
    const arrowShape=new THREE.Shape();arrowShape.moveTo(-.22,-1);arrowShape.lineTo(.22,-1);arrowShape.lineTo(.22,.25);arrowShape.lineTo(.7,.25);arrowShape.lineTo(0,1);arrowShape.lineTo(-.7,.25);arrowShape.lineTo(-.22,.25);arrowShape.closePath();
    for(const z of [-7.7,-11.7,-15]){const arrow=new THREE.Mesh(new THREE.ShapeGeometry(arrowShape),new THREE.MeshBasicMaterial({color:'#fff9e7',side:THREE.DoubleSide}));arrow.rotation.x=-Math.PI/2;arrow.position.set(1,y+.055,z);root.add(arrow);}
    for(const [x,text] of [[5.2,i<4?`上行 ${FLOOR_IDS[i+1]} →`:'已到顶层'],[-3.2,i>0?`← 下行 ${FLOOR_IDS[i-1]}`:'参观起点']]){const s=label(text,'#675634',1.5);s.material.depthTest=true;s.position.set(x,y+1.7,-8.7);root.add(s);}
  }
  return root;
}
