export const JIAHU_PANORAMA='http://www.jiahugov.cn/qj/a461vjjiap/?scene_id=62643844';
export const JIAHU_MODELS='http://123.52.65.231:8081/#/';
// Theme names are from the official panorama; positions are an authored game layout.
export const JIAHU_ZONES=[
 {id:'entry',title:'序厅',subtitle:'从这里走进贾湖',x:0,z:19,r:8,color:'#a77b50',scene:62643847},
 {id:'origins',title:'远古探秘',subtitle:'寻梦贾湖',x:-19,z:14,r:10,color:'#9b795e',scene:62643895},
 {id:'home',title:'理想家园',subtitle:'聚居千年',x:-23,z:-3,r:11,color:'#a38b64',scene:62643883},
 {id:'forage',title:'渔猎采集',subtitle:'谋生之始',x:-15,z:-19,r:11,color:'#608b86',scene:62643875},
 {id:'farm',title:'农耕畜牧',subtitle:'人化自然',x:5,z:-23,r:11,color:'#8d995b'},
 {id:'craft',title:'技艺荟萃',subtitle:'匠心造物',x:23,z:-10,r:12,color:'#b18757'},
 {id:'music',title:'智慧之光',subtitle:'礼乐滥觞',x:21,z:12,r:11,color:'#8c706d',scene:62643857}
];
export const JIAHU_FLOORS=[{id:'L1',title:'贾湖 · 环庭游览',color:'#b29568'}];
const points={
 music:[[0,16,8],[1,22,8],[2,28,8],[3,16,15],[4,22,15],[5,28,15],[6,22,1]],
 home:[[8,-28,-7],[18,-22,-7],[19,-28,0],[29,-22,0]],
 forage:[[7,-22,-23],[21,-16,-23],[22,-10,-23],[23,-22,-16],[27,-16,-16],[28,-10,-16]],
 farm:[[9,-1,-27],[11,5,-27],[12,11,-27],[13,-1,-20],[14,5,-20],[15,11,-20]],
 craft:[[10,17,-14],[16,23,-14],[17,29,-14],[20,17,-7],[24,23,-7],[25,29,-7],[26,23,-21]]
};
export const JIAHU_PLACEMENTS=Object.fromEntries(Object.entries(points).flatMap(([zone,arr])=>arr.map(([index,x,z])=>[index,{zone,x,z,floor:'L1'}])));
// Continuous lobed footprint. Each wing overlaps the central circulation ring.
export const JIAHU_OUTLINE=Array.from({length:180},(_,i)=>{const a=i*Math.PI*2/180,dx=Math.cos(a),dz=Math.sin(a);let r=17;for(const q of JIAHU_ZONES){const dot=dx*q.x+dz*q.z,disc=q.r*q.r-q.x*q.x-q.z*q.z+dot*dot;if(disc>=0)r=Math.max(r,dot+Math.sqrt(disc));}return [dx*r,dz*r];});
