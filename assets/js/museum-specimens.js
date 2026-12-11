import * as THREE from 'three';
import {GLTFLoader} from './museum-gltf.js';
import {DRACOLoader,DRACO_GLTF_CONFIG} from 'three/addons/loaders/DRACOLoader.js';

export const SPECIMENS=[
  {id:'triceratops',name:'三角龙',latin:'Triceratops horridus',number:'USNM PAL 500000',floor:'L1',x:-2,z:-18,yaw:0,files:['triceratops.glb'],license:'公有领域（馆方开放条目）',source:'https://www.si.edu/object/triceratops-horridus-marsh-1889:nmnhpaleobiology_3572783',description:'来自史密森的三角龙装架模型。馆方说明这套展陈骨架使用复制与组合材料；这里保留模型本身的姿态和比例。它是上海馆主题空间中的延伸比较标本，并非上海馆馆藏。'},
  {id:'trex',name:'霸王龙',latin:'Tyrannosaurus rex',number:'USNM PAL 555000',floor:'B1',x:-20,z:1,yaw:Math.PI/2,files:['trex-p1.glb','trex-p2.glb','trex-p3.glb','trex-p4.glb'],license:'限非商业、教育及个人用途',source:'https://access.si.edu/edan-record/3d_package:d8c62d28-4ebc-11ea-b77f-2e728ce88125',description:'来自史密森官方组合场景的四个霸王龙组件，按共有坐标拼合。保留低头姿态，单独布展以便绕行观察；未拉直尾部，也未把装架包围盒当作物种的最大体长。它是对上海馆暴龙主题的延伸比较，并非上海馆标本扫描。'}
];

export function createSpecimens({floors,hits,colliders,onFocus,onLoaded}){
  const records=new Map(),loader=new GLTFLoader(),draco=new DRACOLoader().setDecoderPath(DRACO_GLTF_CONFIG).setWorkerLimit(2);loader.setDRACOLoader(draco);
  const panel=document.createElement('section');panel.id='specimen-panel';panel.hidden=true;panel.innerHTML='<div><div class="eyebrow">DIGITAL SPECIMENS / 真实比例</div><h2>和远古生命，站在一起。</h2><p>史密森官方模型 · 米制原比例 · 上海馆主题关联布展</p></div><div id="specimen-cards"></div><p id="specimen-status" role="status">准备加载 2 组标本…</p>';
  document.querySelector('#shanghai-info').after(panel);
  const dialog=document.createElement('dialog');dialog.id='specimen-dialog';dialog.innerHTML='<button class="close" aria-label="关闭标本介绍">×</button><div class="eyebrow">SMITHSONIAN / 延伸比较标本</div><h2 id="specimen-title"></h2><p id="specimen-description"></p><dl id="specimen-metadata"></dl><a id="specimen-source" target="_blank" rel="noopener">馆方来源与使用条件 ↗</a><p class="small">模型采用原始米制尺度。包围盒表示该装架姿态占用的空间，不等于动物沿脊柱测量的体长。建筑尺度为主题化估测。</p>';
  document.body.append(dialog);dialog.querySelector('.close').onclick=()=>dialog.close();
  function show(id){const record=records.get(id),s=SPECIMENS.find(s=>s.id===id);if(!s)return;document.querySelector('#specimen-title').textContent=s.name+' · '+s.latin;document.querySelector('#specimen-description').textContent=s.description;
    document.querySelector('#specimen-metadata').innerHTML=`<dt>标本编号</dt><dd>${s.number}</dd><dt>模型状态</dt><dd>${record?'已载入 · 1:1 米制':'尚未载入'}</dd><dt>当前装架占用空间</dt><dd>${record?record.size.map(v=>v.toFixed(2)).join(' × ')+' m（长轴 / 高 / 横向）':'加载后显示'}</dd><dt>使用条件</dt><dd>${s.license}</dd>`;document.querySelector('#specimen-source').href=s.source;dialog.showModal();}
  for(const s of SPECIMENS){const card=document.createElement('div');card.className='specimen-card';card.dataset.specimen=s.id;card.innerHTML=`<span>${s.floor} / ${s.number}</span><strong>${s.name}</strong><small>${s.latin}</small><p class="specimen-size">加载中…</p><button class="specimen-focus" disabled>定位标本 ↗</button><button class="specimen-detail">来源与比例</button>`;card.querySelector('.specimen-focus').onclick=()=>{document.querySelector('#catalog-dialog').close();onFocus(s);};card.querySelector('.specimen-detail').onclick=()=>show(s.id);document.querySelector('#specimen-cards').append(card);}
  const ready=Promise.allSettled(SPECIMENS.map(async s=>{
    const assets=await Promise.all(s.files.map(file=>loader.loadAsync('./assets/museum/specimens/'+file))),model=new THREE.Group();assets.forEach(a=>model.add(a.scene));
    // Source files use a Z-up pose; apply the provider's orientation as a rigid rotation.
    // No per-model fit-to-box scaling: one source metre remains one scene metre.
    model.quaternion.set(-.5,.5,.5,.5);model.updateMatrixWorld(true);
    const bounds=new THREE.Box3().setFromObject(model),center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3());model.position.set(-center.x,-bounds.min.y+.22,-center.z);
    const display=new THREE.Group();display.position.set(s.x,0,s.z);display.rotation.y=s.yaw;display.add(model);floors.get(s.floor).add(display);
    const base=new THREE.Mesh(new THREE.BoxGeometry(size.x+.9,.18,size.z+.9),new THREE.MeshStandardMaterial({color:'#d8cdb4',roughness:.9}));base.position.y=.09;display.add(base);
    const frame=new THREE.LineSegments(new THREE.EdgesGeometry(base.geometry),new THREE.LineBasicMaterial({color:'#907752'}));frame.position.copy(base.position);display.add(frame);
    // A physical metre ruler on the plinth makes the shared scale visible while walking.
    const ruler=new THREE.Group();display.add(ruler);for(let i=0;i<=Math.floor(size.x);i++){const tick=new THREE.Mesh(new THREE.BoxGeometry(.035,.015,.22),new THREE.MeshBasicMaterial({color:'#816e4f'}));tick.position.set(-size.x/2+i,.19,size.z/2+.27);ruler.add(tick);}
    display.traverse(o=>{if(o.isMesh){o.userData.specimen=s.id;hits.push(o);o.castShadow=true;o.receiveShadow=true;}});
    display.updateWorldMatrix(true,true);const footprint=new THREE.Box3().setFromObject(base);colliders.get(s.floor).push({minX:footprint.min.x,maxX:footprint.max.x,minZ:footprint.min.z,maxZ:footprint.max.z,height:.22,specimen:s.id});
    records.set(s.id,{...s,display,size:size.toArray()});const card=document.querySelector(`[data-specimen="${s.id}"]`);card.querySelector('.specimen-size').textContent=`装架占用 ${size.x.toFixed(2)} × ${size.y.toFixed(2)} × ${size.z.toFixed(2)} m`;
    card.querySelector('.specimen-focus').disabled=false;onLoaded(s);return s.id;
  })).then(results=>{const count=results.filter(r=>r.status==='fulfilled').length;document.querySelector('#specimen-status').textContent=count===2?'2 / 2 组标本已就绪 · 地台每个刻度间隔 1 m':`${count} / 2 组标本已载入；未载入的展位仍可阅读图鉴。`;
    document.querySelector('#hall').dataset.specimens=String(count);results.forEach((r,i)=>{if(r.status==='rejected'){console.warn('Specimen load failed:',SPECIMENS[i].id,r.reason);document.querySelector(`[data-specimen="${SPECIMENS[i].id}"] .specimen-size`).textContent='载入失败，请刷新重试';}});return results;});
  return {records,ready,show,activate(value){panel.hidden=!value;},targets(id){return SPECIMENS.filter(s=>s.floor===id&&records.has(s.id)).map(s=>({...s,specimen:s.id}));}};
}
