const $=s=>document.querySelector(s);
const mount=$('#picturebook');
let book,ordered=[],index=0,request=0,bookRequest=0;
const byId=new Map();
function traverse(id,depth=0){const node=byId.get(id);if(!node)return;ordered.push({node,depth});book.nodes.filter(n=>n.parentId===id).forEach(n=>traverse(n.id,depth+1));}
function goto(id){const next=ordered.findIndex(e=>e.node.id===id);if(next>=0)show(next);}
async function show(next){
 if(!ordered.length)return;
 index=Math.max(0,Math.min(ordered.length-1,next));const node=ordered[index].node,version=++request;
 $('#book-enter-3d').hidden=index!==0;$('#book-overview').hidden=index===0;
 $('#book-title').textContent=node.title;$('#book-page').textContent=`${index+1} / ${ordered.length}`;
 $('#book-prev').disabled=index===0;$('#book-next').disabled=index===ordered.length-1;
 $('#book-introduction').textContent=node.introduction||'';$('#book-original').href=node.image;
 $('#book-hotspots').replaceChildren();$('#book-image').hidden=true;$('#book-image').alt=node.title;$('#book-status').textContent='正在打开绘本…';
 $('#book-frame').setAttribute('aria-busy','true');
 for(const b of $('#book-directory').querySelectorAll('button')){b.setAttribute('aria-current',b.dataset.id===node.id?'page':'false');}
 $('#book-children').replaceChildren();
 const children=book.nodes.filter(n=>n.parentId===node.id);
 for(const child of children){const b=document.createElement('button');b.textContent=child.title;b.onclick=()=>goto(child.id);$('#book-children').append(b);}
 $('#book-question').textContent=node.question?'观察一下 · '+node.question:'';
 $('#book-reference').hidden=!node.referenceImage;$('#book-reference').href=node.referenceImage||'#';
 $('#book-reference').textContent=node.referenceImages?.length?'对照活动展品素材 · '+node.referenceImages[0].title+' ↗':'对照活动展品素材 ↗';
 $('#book-extra-references').replaceChildren();for(const ref of (node.referenceImages||[]).slice(1)){const a=document.createElement('a');a.href=ref.url;a.target='_blank';a.rel='noopener';a.textContent='对照活动展品素材 · '+ref.title+' ↗';$('#book-extra-references').append(a);}
 $('#book-readings').replaceChildren();for(const reading of [...(node.officialSources||[]),...(node.readings||[])]){if(!/^https:\/\//.test(reading.url))continue;const row=document.createElement('div');const a=document.createElement('a');a.href=reading.url;a.target='_blank';a.rel='noopener';a.textContent=(reading.kind||'延伸阅读')+' · '+reading.title+(reading.author?' — '+reading.author:'')+' ↗';row.append(a);if(reading.note){const note=document.createElement('small');note.textContent=reading.note;row.append(note);}$('#book-readings').append(row);}
 try{const image=new Image();image.src=node.image;await image.decode();if(version!==request)return;
  const shown=$('#book-image');shown.src=node.image;shown.hidden=false;$('#book-frame').setAttribute('aria-busy','false');$('#book-status').textContent=children.some(n=>n.click)?'点击画面圆点或选择专题，继续阅读。':'使用目录或翻页按钮继续阅读，手机也可左右滑动。';
  for(const child of children.filter(n=>n.click)){const b=document.createElement('button');b.className='book-hotspot';b.style.left=child.click.x*100+'%';b.style.top=child.click.y*100+'%';b.setAttribute('aria-label',child.title);b.title=child.title;b.textContent='+';b.onclick=()=>goto(child.id);$('#book-hotspots').append(b);}
 }catch{if(version!==request)return;$('#book-frame').setAttribute('aria-busy','false');$('#book-status').textContent='图片未能加载，请点击重试。';const b=document.createElement('button');b.textContent='重新载入绘本';b.onclick=()=>show(index);$('#book-hotspots').append(b);}
}
$('#book-prev').onclick=()=>show(index-1);$('#book-next').onclick=()=>show(index+1);
$('#book-toc-toggle').onclick=()=>{const list=$('#book-directory');list.hidden=!list.hidden;$('#book-toc-toggle').setAttribute('aria-expanded',!list.hidden);};
mount.addEventListener('keydown',e=>{if(e.target.matches('button,a'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1));}});
let start;$('#book-frame').addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!e.target.closest('button'))start=[e.clientX,e.clientY];});
$('#book-frame').addEventListener('pointerup',e=>{if(!start)return;const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)show(index+(dx<0?1:-1));});
$('#book-frame').addEventListener('pointercancel',()=>{start=null;});
export async function openPicturebook(id){mount.dataset.book=id;ordered=[];byId.clear();$('#book-directory').replaceChildren();for(const selector of ['#book-children','#book-readings','#book-extra-references','#book-hotspots'])$(selector).replaceChildren();$('#book-question').textContent='';$('#book-reference').hidden=true;$('#book-page').textContent='— / 11';$('#book-enter-3d').href='#'+id;$('#book-enter-3d').hidden=false;$('#book-overview').hidden=true;$('#book-directory').hidden=true;$('#book-toc-toggle').setAttribute('aria-expanded','false');$('#book-image').hidden=true;$('#book-frame').setAttribute('aria-busy','true');$('#book-title').textContent='正在打开绘本…';$('#book-heading-title').textContent='';$('#book-summary').textContent='';$('#book-introduction').textContent='';const version=++bookRequest;++request;$('#book-status').textContent='正在载入绘本…';$('#book-prev').disabled=$('#book-next').disabled=true;
try{const response=await fetch(`./assets/museum/picturebook/${id}.json`);if(!response.ok)throw Error();const next=await response.json();if(version!==bookRequest)return;book=next;ordered=[];byId.clear();$('#book-directory').replaceChildren();book.nodes.forEach(n=>byId.set(n.id,n));traverse(book.rootId);
 mount.setAttribute('aria-label',book.name+'绘本');$('#book-heading-title').textContent=book.name+' · 绘本展览';$('#book-directory').setAttribute('aria-label',book.name+'绘本目录');$('#book-eyebrow').textContent=book.eyebrow||(id==='shanxi'?'PICTUREBOOK / 绘本里的山西':'PICTUREBOOK / 自然里的发现');$('#book-summary').textContent=book.summary||(id==='shanxi'?'1 页概览 · 10 页展品与专题':'1 页概览 · 9 种动物 · 1 页观察专题');

 for(const {node,depth} of ordered){const b=document.createElement('button');b.textContent=node.title;b.dataset.id=node.id;b.style.paddingLeft=12+depth*12+'px';b.onclick=()=>goto(node.id);$('#book-directory').append(b);}await show(0);
}catch{if(version===bookRequest)$('#book-status').textContent='绘本暂未载入，请重新选择展馆重试。';}}
$('#book-overview').onclick=()=>{show(0);mount.scrollIntoView({block:'start'});};
export function closePicturebook(){++bookRequest;++request;}

