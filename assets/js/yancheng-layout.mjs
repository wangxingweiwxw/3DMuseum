// A compact, authored visitor route. These are not measured museum floor plans.
export const YANCHENG_OFFICIAL='https://www.chinahymuseum.com/';
export const YANCHENG_BAIKE='https://baike.baidu.com/item/盐城市博物馆/1631632';
export const YANCHENG_OUTLINE=[[-28,-22],[28,-22],[28,19],[8,19],[8,25],[-8,25],[-8,19],[-28,19]];
export const YANCHENG_FLOORS=[{id:'L1',title:'盐城 · 主题展厅',color:'#967752'}];
export const YANCHENG_ZONES=[
 {id:'history',title:'天下盐城',subtitle:'八件文物 · 读懂一座城',x:-17,z:4,color:'#9b7650'},
 {id:'sea',title:'海之韵',subtitle:'湿地与生命',x:19,z:-11,color:'#5b8a82'},
 {id:'water',title:'水之秀',subtitle:'舟船与百工',x:19,z:0,color:'#877354'},
 {id:'city',title:'盐之翼',subtitle:'面向海洋的城市',x:19,z:11,color:'#658290'}
];
// Positions are case centres; inspection points are 3.1 units to the south.
export const YANCHENG_PLACEMENTS={
 'yancheng-2':{x:-10,z:7,zone:'history',floor:'L1'},
 'yancheng-0':{x:-10,z:-2,zone:'history',floor:'L1'},
 'yancheng-1':{x:-22,z:7,zone:'history',floor:'L1'},
 'yancheng-3':{x:-22,z:15,zone:'history',floor:'L1'},
 'yancheng-4':{x:6,z:-17,zone:'history',floor:'L1'},
 'yancheng-5':{x:-22,z:-3,zone:'history',floor:'L1'},
 'yancheng-6':{x:-22,z:-16,zone:'history',floor:'L1'},
 'yancheng-7':{x:-8,z:-17,zone:'history',floor:'L1'}
};
export const YANCHENG_REFERENCES=[
 ['site.webp','区位参考 · 越河与建军西路'],['waterfront.webp','滨水建筑与重檐楼阁'],
 ['tower.webp','楼阁梁柱、飞檐与栏杆'],['entry.webp','灰白石墙与主入口'],
 ['facade.webp','入口广场与阶梯'],['iron-case.webp','切块盘铁 · 玻璃展柜与格栅'],
 ['censer-case.webp','青铜博山炉 · 暖色台座'],['figurines-case.webp','木俑展陈 · 台座层次与背景线描']
];
