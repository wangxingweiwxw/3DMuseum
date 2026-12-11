// Floor names and themes follow the five user-supplied official plans.
// Coordinates are an interpretive layout, not surveyed exhibit locations.
export const SHANGHAI_FLOORS = [
  {id:'L2',level:4,color:'#849fb8',title:'起源之谜',english:'MYSTERY OF ORIGINS',start:184,end:358,inner:14,
    description:'沿上层回廊追问宇宙与生命的起点，从开放的中庭俯瞰自然之旅。',zones:[['起源之谜',-16,-14]],plan:'l2.webp'},
  {id:'L1',level:3,color:'#d69670',title:'生命长河',english:'RIVER OF LIFE',start:160,end:364,inner:13.5,
    description:'在跨层开放的生命长河展区，观察形态各异的生命，感受生物的多样性。',zones:[['生命长河',-17,-10]],plan:'l1.webp'},
  {id:'B1',level:2,color:'#bba15a',title:'演化之道 · 未来之路',english:'THE WAY OF EVOLUTION',start:125,end:472,inner:12,
    description:'沿中庭环廊寻找生命演化的线索，再把目光投向人与自然共同的未来。',zones:[['演化之道',-18,-10],['未来之路',9,-19]],plan:'b1.webp'},
  {id:'B2M',level:1,color:'#5bafaa',title:'上海故事',english:'SHANGHAI STORY',start:184,end:352,inner:17,
    description:'这是一层局部夹层。沿狭长回廊，认识上海的自然环境与身边的生命。',zones:[['上海故事',-13,-18]],plan:'b2m.webp'},
  {id:'B2',level:0,color:'#a2b16b',title:'生态万象 · 自然探索',english:'A WORLD OF ECOLOGIES',start:0,end:360,inner:10,
    description:'围绕中庭展开六个主题区域：从生态与生存策略，到矿物、环境与动手探索。',zones:[['探索中心',-22,-17],['大地探珍',-8,-20],['人地之缘',16,-18],['缤纷生命',22,1],['生态万象',10,20],['生存智慧',-20,5]],plan:'b2.webp'}
];
export const SHANGHAI_PLACEMENTS = {
  '阿根廷龙':{floor:'L1',x:-20,z:7},
  '暴龙':{floor:'B1',x:-20,z:2},
  '多棘沱江龙':{floor:'B1',x:-13,z:16},
  '刃齿虎':{floor:'B1',x:2,z:20},
  '披毛犀':{floor:'B1',x:15,z:16},
  '美洲大地懒':{floor:'B1',x:22,z:4},
  '东北虎':{floor:'B2',x:17,z:14},
  '小熊猫':{floor:'B2',x:-18,z:7},
  '獐':{floor:'B2M',x:-8,z:-20}
};
export const PLAN_ROOT='./assets/museum/shanghai-plans/';
