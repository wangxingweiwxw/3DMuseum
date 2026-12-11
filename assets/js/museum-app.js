import {YANCHENG_NOTES} from './yancheng-artifact-data.mjs';
import {JIAHU_BOOK_NOTES} from './jiahu-artifact-data.mjs';
import {SHANXI_ARTIFACTS} from './shanxi-artifact-data.mjs';
import {openPicturebook,closePicturebook} from './museum-picturebook.js';
import {restorePassport,record,saltStep} from './museum-state.mjs';
const $=s=>document.querySelector(s), key='museum-passport-v1';
let museums=[],current,item,photo=0,state,sceneAPI,scenePromise,audio,enterVersion=0;
const notes={
 ...JIAHU_BOOK_NOTES,
 ...YANCHENG_NOTES,
 ...Object.fromEntries(Object.entries(SHANXI_ARTIFACTS).map(([name,info])=>[name,info.introduction])),
 '七孔骨笛':'观察细长骨管上的音孔。贾湖骨笛存在不同孔数的形制；音高也与管长、孔位和演奏方式有关。互动音阶为现代合成示意，并非出土骨笛原声。',
 '阿根廷龙':'把目光从头部移向长颈、躯干和尾部。观察复原形象的身体结构，再到任务中辨认身体结构。图片不提供统一比例尺，不能直接据此推算真实尺寸。',
 '宋元切块盘铁':YANCHENG_NOTES['宋元切块盘铁']
};
function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch{$('#discovery-count').textContent='浏览器无法保存，当前进度仍可导出。';}$('#stamp-count').textContent=`${state.stamps.length}/4`;}
function button(label,fn,parent){const b=document.createElement('button');b.textContent=label;b.onclick=fn;parent.append(b);return b;}
function showPhoto(){const p=item.photos[photo];$('#artifact-photo').src=p.url;$('#artifact-photo').alt=item.name+' · 活动素材 '+(photo+1);$('#photo-count').textContent=`${photo+1} / ${item.photos.length}`;$('#photo-source').textContent='素材：'+current.name+' · 用户提供的活动文件';$('#original-photo').href=p.url;$('#prev-photo').disabled=$('#next-photo').disabled=item.photos.length===1;}
function selectItem(next,updateScene=true){if(!next)return;item=next;photo=current?.id==='shanxi'?(SHANXI_ARTIFACTS[item.name]?.photo||0):0;showPhoto();$('#artifact-name').textContent=item.name;$('#artifact-note').textContent=notes[item.name]||`仔细观察「${item.name}」的轮廓、表面与细节。可以切换已提供的素材视角，把自己的发现记入手册。展品名称据活动素材文件，尚未补充的年代、尺寸与用途不作推断。`;$('#observed').textContent=state.seen.includes(item.id)?'✓ 已记入发现手册':'';for(const b of $('#exhibit-list').children)b.classList.toggle('selected',b.dataset.id===item.id);if(updateScene)sceneAPI?.select(current.items.indexOf(item));}
async function enter(m){const version=++enterVersion;current=m;showView('tour');$('#stage').classList.remove('book');$('#mode-book').setAttribute('aria-pressed','false');$('#mode-3d').setAttribute('aria-pressed','true');$('#return-picturebook').onclick=()=>navigate('book/'+m.id);$('#catalog-title').textContent=m.name+' · 图鉴阅读';$('#museum-name').textContent=m.name;$('#museum-theme').textContent=m.theme;$('#museum-number').textContent=`GALLERY 0${museums.indexOf(m)+1} / 3D博物馆`;$('#exhibit-list').replaceChildren();for(const it of m.items){const b=button(it.name,()=>selectItem(it,false),$('#exhibit-list'));b.dataset.id=it.id;}selectItem(m.items[0],false);$('#model-status').textContent='准备展厅…';
 try{scenePromise??=import('./museum-scene.js').then(({createMuseumScene})=>createMuseumScene($('#hall'),n=>selectItem(current.items[n%current.items.length])));const api=await scenePromise;if(version!==enterVersion)return;sceneAPI=api;sceneAPI.resize();sceneAPI.setExhibits(current.items,current.id);sceneAPI.select(current.items.indexOf(item),false);}catch(e){scenePromise=null;$('#model-status').textContent='3D 展厅暂不可用，可继续阅读图鉴与完成任务。';console.error(e);}
}
function earn(){state=record(state,'stamps',current.id);save();$('#challenge-feedback').textContent='✓ 发现完成！「'+current.name+'」印章已收入观展护照。';}
function challenge(){const root=$('#challenge-body');root.replaceChildren();$('#challenge-feedback').textContent='';$('#challenge').showModal();
 if(current.id==='shanxi'){
  $('#challenge-title').textContent='器物侦探 · 鸟背上的秘密';$('#challenge-intro').textContent='鸟尊背上的小鸟连接着器盖。先揭开示意器盖，再判断：它的腹腔原本用于什么？';
  const drawing=document.createElement('div');drawing.className='vessel';drawing.innerHTML='<div class="lid">小鸟盖钮 / 器盖</div><div class="bowl">鸟形器腹</div>';root.append(drawing);
  button('提起器盖',e=>{drawing.classList.add('opened');e.currentTarget.disabled=true;const answers=document.createElement('div');root.append(answers);for(const [label,ok] of [['盛装祭祀用酒',true],['饲养小鸟',false],['储存灯油',false]])button(label,()=>ok?earn():$('#challenge-feedback').textContent='再看一眼器腹：鸟尊是一件与礼仪相关的盛酒器。',answers);},root);
  const note=document.createElement('p');note.className='small';note.textContent='结构动画为示意，不是文物的三维扫描。';root.append(note);
 }else if(current.id==='jiahu'){
  $('#challenge-title').textContent='远古回声 · 记住一段旋律';$('#challenge-intro').textContent='按顺序弹出 1 → 3 → 5 → 3 → 1，收集声音印章。七个按钮代表示意音阶，不对应真实骨笛的单孔指法。';
  let played=[];const seq=document.createElement('p');seq.className='sequence';seq.textContent='1 3 5 3 1';root.append(seq);const flute=document.createElement('div');flute.className='flute';root.append(flute);
  for(let n=1;n<=7;n++)button(String(n),async()=>{try{audio??=new AudioContext();await audio.resume();const osc=audio.createOscillator(),gain=audio.createGain();osc.type='sine';osc.frequency.value=[261.63,293.66,329.63,349.23,392,440,493.88][n-1];gain.gain.setValueAtTime(.001,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.15,audio.currentTime+.03);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.4);osc.connect(gain).connect(audio.destination);osc.start();osc.stop(audio.currentTime+.42);}catch{}played.push(n);if(n!==[1,3,5,3,1][played.length-1]){played=[];$('#challenge-feedback').textContent='旋律拐弯了，再从 1 开始。';}else if(played.length===5){earn();played=[];}else $('#challenge-feedback').textContent='已奏响：'+played.join(' → ');},flute);
 }else if(current.id==='shanghai'){
  $('#challenge-title').textContent='形态观察员 · 找到长颈巨兽';$('#challenge-intro').textContent='观察阿根廷龙素材，在下列描述中选择与画面形态相符的一项。';const pic=document.createElement('img');pic.src=current.items[0].photos[0].url;pic.alt='阿根廷龙复原形象素材';pic.style.cssText='width:100%;height:220px;object-fit:contain;background:white';root.append(pic);
  for(const [label,correct] of [['长颈、长尾，四肢支撑身体',true],['短颈，前肢变成翅膀',false],['无四肢，身体呈鱼形',false]])button(label,()=>correct?earn():$('#challenge-feedback').textContent='沿着身体轮廓从头看到尾，再观察身体下方的四肢。',root);
 }else{
  $('#challenge-title').textContent='盐的诞生 · 安排一轮制盐';$('#challenge-intro').textContent='把卤水变成盐，需要怎样的操作顺序？按步骤操作，留意水分的变化。此处是蒸发结晶原理演示。';
  let step=0;const progress=document.createElement('p');progress.className='sequence';progress.textContent='空盘 → ？';root.append(progress);
  for(const [id,label] of [['heat','加热蒸发'],['crystallize','收集结晶'],['brine','加入卤水']])button(label,()=>{const result=saltStep(step,id);step=result.step;progress.textContent=['空盘 → ？','盘中已有卤水','水分蒸发，盐逐渐析出','收获盐晶'][step];if(!result.correct)$('#challenge-feedback').textContent='顺序还不合适，已重置空盘，再试一次。';else if(step===3)earn();else $('#challenge-feedback').textContent='这一步完成，继续安排下一步。';},root);
 }
}
function passport(){const root=$('#stamps');root.replaceChildren();for(const m of museums){const el=document.createElement('div');el.className='stamp'+(state.stamps.includes(m.id)?' earned':'');el.textContent=m.name+(state.stamps.includes(m.id)?' · 已盖章':' · 待发现');root.append(el);}$('#discovery-count').textContent=`已记录 ${state.seen.length} / ${museums.reduce((s,m)=>s+m.items.length,0)} 组展品。`+(state.stamps.length===4?' 四馆之旅完成！你也可以继续寻找更多细节。':'');$('#passport-dialog').showModal();}
function showView(view){for(const d of document.querySelectorAll('dialog[open]'))d.close();closePicturebook();document.dispatchEvent(new CustomEvent('museum-view-change',{detail:{view}}));$('#landing').hidden=view!=='landing';$('#book-view').hidden=view!=='book';$('#tour').hidden=view!=='tour';window.scrollTo({top:0,behavior:'instant'});}
function navigate(route=''){if(location.hash.slice(1)===route)routeView();else if(route)location.hash=route;else{history.pushState(null,'',location.pathname+location.search);routeView();}}
function routeView(){if(!museums.length)return;++enterVersion;const route=location.hash.slice(1),id=route.startsWith('book/')?route.slice(5):route,m=museums.find(m=>m.id===id);
 if(m&&route.startsWith('book/')){showView('book');openPicturebook(m.id);}else if(m)enter(m);else showView('landing');}
window.addEventListener('hashchange',routeView);
$('#home').onclick=()=>navigate();$('#book-back').onclick=()=>navigate();
$('#prev-photo').onclick=()=>{photo=(photo+item.photos.length-1)%item.photos.length;showPhoto();};$('#next-photo').onclick=()=>{photo=(photo+1)%item.photos.length;showPhoto();};
$('#observe').onclick=()=>{state=record(state,'seen',item.id);save();$('#observed').textContent='✓ 已记入发现手册';};$('#challenge-open').onclick=challenge;$('#passport').onclick=passport;
for(const b of document.querySelectorAll('dialog .close'))b.onclick=()=>b.closest('dialog').close();
function closeCatalog(){$('#catalog-dialog').close();}
$('#mode-book').onclick=()=>{if(!current)return;$('#catalog-dialog').showModal();$('#mode-book').setAttribute('aria-pressed','true');$('#mode-book').setAttribute('aria-expanded','true');$('#mode-3d').setAttribute('aria-pressed','false');};
$('#catalog-dialog').addEventListener('close',()=>{$('#mode-book').setAttribute('aria-pressed','false');$('#mode-book').setAttribute('aria-expanded','false');$('#mode-3d').setAttribute('aria-pressed','true');});
$('#catalog-return').onclick=closeCatalog;$('#mode-3d').onclick=()=>{closeCatalog();sceneAPI?.resize();};
$('#reset-view').onclick=()=>sceneAPI?.overview();$('#inside-view').onclick=()=>sceneAPI?.inside();
$('#export-passport').onclick=()=>{const content=['# 我的四馆观展护照','',...museums.map(m=>`## ${m.name} ${state.stamps.includes(m.id)?'✓ 已盖章':''}\n`+m.items.filter(i=>state.seen.includes(i.id)).map(i=>'- '+i.name).join('\n'))].join('\n');const url=URL.createObjectURL(new Blob([content],{type:'text/markdown;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='四馆观展护照.md';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
try{const response=await fetch('./assets/museum/catalog.json');if(!response.ok)throw Error('图鉴加载失败');museums=await response.json();let raw;try{raw=localStorage.getItem(key);}catch{}state=restorePassport(raw,museums.flatMap(m=>m.items.map(i=>i.id)));save();for(const [n,m] of museums.entries()){const card=document.createElement('a');card.href='#book/'+m.id;card.className='museum-card';card.dataset.book=m.id;card.setAttribute('aria-label','阅读'+m.name+'绘本');card.innerHTML=`<div class="cover-frame"><img src="./assets/museum/covers/${m.id}.webp" alt="${m.name}封面" width="1086" height="1448"></div><div class="card-copy"><span class="num">0${n+1}</span><h2>${m.name}</h2><span class="cover-link">翻开绘本 ↗</span></div>`;$('#museum-cards').append(card);}routeView();}catch(e){$('#error').hidden=false;$('#error').textContent='加载失败，请通过 npm start 启动网站后重试。'+e.message;}

// Share the researched Shanghai introductions with the artifact reader.
fetch('./assets/museum/picturebook/shanghai.json').then(r=>r.ok?r.json():null).then(book=>{if(!book)return;for(const node of book.nodes){const name=node.title.split('：')[0];notes[name]=node.introduction;}if(current?.id==='shanghai'&&item)$('#artifact-note').textContent=notes[item.name]||$('#artifact-note').textContent;}).catch(()=>{});
fetch('./assets/museum/picturebook/jiahu.json').then(r=>r.ok?r.json():null).then(book=>{if(!book)return;for(const node of book.nodes)for(const name of node.exhibitNames||[])notes[name]=node.introduction;if(current?.id==='jiahu'&&item)$('#artifact-note').textContent=notes[item.name]||$('#artifact-note').textContent;}).catch(()=>{});

fetch('./assets/museum/picturebook/yancheng.json').then(r=>r.ok?r.json():null).then(book=>{if(!book)return;for(const node of book.nodes)for(const name of node.exhibitNames||[])notes[name]=node.introduction;if(current?.id==='yancheng'&&item)$('#artifact-note').textContent=notes[item.name]||$('#artifact-note').textContent;}).catch(()=>{});
