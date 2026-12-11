import {SHANGHAI_FLOORS as FLOORS,PLAN_ROOT} from './shanghai-layout.mjs';

export function createShanghaiGuide(api){
  const $=s=>document.querySelector(s);
  const guide=document.createElement('section');guide.id='shanghai-guide';guide.hidden=true;guide.setAttribute('aria-label','上海馆楼层导览');
  guide.innerHTML='<div class="guide-heading"><span>FLOOR DIRECTORY</span><button id="shanghai-all">五层总览 ↗</button></div><div id="floor-buttons"></div><p class="guide-note">五层连续步行 · 暴龙馆方骨架 + 8 组 AI 外形复原；照片在观察点按 E 打开。</p>';
  document.querySelector('#tour-controls').append(guide);
  const info=document.createElement('section');info.id='shanghai-info';info.hidden=true;
  info.innerHTML='<div class="floor-copy"><div class="eyebrow" id="floor-english"></div><h2><b id="floor-id"></b><span id="floor-title"></span></h2><p id="floor-description"></p><div id="floor-zones" aria-label="定位展区"></div><p class="layout-note">建筑与展位为主题化示意；具体位置、尺度以馆方现场为准。 <a href="https://www.snhm.org.cn/cszl/virtualRoaming.htm" target="_blank" rel="noopener">官方虚拟展厅 ↗</a></p></div><button id="floor-plan-open" aria-haspopup="dialog"><img id="floor-plan-thumb" alt=""><span>对照本层平面图 ↗</span></button>';
  $('#catalog-extra').append(info);
  const dialog=document.createElement('dialog');dialog.id='floor-plan-dialog';dialog.innerHTML='<button class="close" aria-label="关闭平面图">×</button><div class="eyebrow">OFFICIAL FLOOR PLAN / 原图对照</div><h2 id="floor-plan-title"></h2><img id="floor-plan-image" alt=""><p>原图由用户提供；网页 3D 采用简化结构与主题关联布展。</p><a href="https://www.snhm.org.cn/cszl/virtualRoaming.htm" target="_blank" rel="noopener">打开官方虚拟展厅 ↗</a>';
  document.body.append(dialog);dialog.querySelector('.close').onclick=()=>dialog.close();$('#floor-plan-open').onclick=()=>dialog.showModal();
  for(const f of FLOORS){const b=document.createElement('button');b.dataset.floor=f.id;b.style.setProperty('--floor-color',f.color);b.innerHTML=`<b>${f.id}</b><span>${f.title}</span><small></small>`;b.onclick=()=>api.floor(f.id);$('#floor-buttons').append(b);}
  $('#shanghai-all').onclick=()=>api.overview();
  const badge=document.createElement('div');badge.id='shanghai-view-badge';badge.hidden=true;$('#canvas-wrap').append(badge);
  return {
    activate(value){guide.hidden=info.hidden=badge.hidden=!value;$('#tour').classList.toggle('shanghai-tour',value);$('#reset-view').textContent=value?'五层总览':'全馆鸟瞰';$('#inside-view').textContent=value?'近看本层':'进入展厅';$('#hall').setAttribute('aria-label',value?'上海自然博物馆五层三维展厅，可拖动旋转；步行时楼层按钮沿坡道导航':'可旋转缩放的三维展厅');},
    update({floor:f,all,counts}){if(!f)return;$('#floor-id').textContent=f.id;$('#floor-title').textContent=f.title;$('#floor-description').textContent=f.description;$('#floor-english').textContent=f.english;info.style.setProperty('--floor-color',f.color);
      $('#floor-buttons').querySelectorAll('button').forEach(b=>{b.setAttribute('aria-pressed',!all&&b.dataset.floor===f.id);const n=counts[b.dataset.floor]||0;b.querySelector('small').textContent=n?`${n} 展品`:'主题展区';});$('#shanghai-all').setAttribute('aria-pressed',all);
      $('#floor-zones').replaceChildren();for(const [name] of f.zones){const b=document.createElement('button');b.textContent=name+' ↗';b.onclick=()=>{document.querySelector('#catalog-dialog').close();api.floor(f.id);api.focusZone(name);};$('#floor-zones').append(b);}
      const src=PLAN_ROOT+f.plan;$('#floor-plan-thumb').src=$('#floor-plan-image').src=src;$('#floor-plan-thumb').alt=$('#floor-plan-image').alt=`上海自然博物馆 ${f.id} 层原始导览图`;$('#floor-plan-title').textContent=`${f.id} · ${f.title}`;
      badge.textContent=all?'5 FLOORS / 连续螺旋展馆':`${f.id} / 单层探索`;$('#model-status').textContent=all?'展厅已就绪 · 选择主角沿坡道连续游览':'展厅已就绪 · '+f.id+' · 立体展位 · 靠近观察点按 E 查看照片';
      document.querySelector('#canvas-wrap .scene-label>span').textContent='上海自然博物馆 · 中庭与回廊';
      $('#hall').dataset.floor=all?'all':f.id;document.querySelector('.scene-controls span').textContent='拖动环视 · 双指/滚轮缩放 · 点击展品或楼层';
    }
  };
}
