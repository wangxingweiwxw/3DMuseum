// Room positions follow the four plans supplied by the user; metres are game scale.
export const SHANXI_OFFICIAL='https://shanximuseum.com.cn/sx/exhibition/net.html';
export const SHANXI_DIGITAL='https://jhxsz.chwhyun.com/';
export const SHANXI_FLOORS=[
 {id:'L1',title:'序厅与临展',color:'#b59b83',plan:'l1.webp',description:'围绕八角中庭进入博物馆。西侧为两处临时展厅，东北侧为贵宾厅与多功能厅，东南侧为商品部。服务空间按来图示意，临展不指定当前展览。',rooms:[['临时展厅',-14,-18,19,12,'pottery'],['临时展厅',-14,18,19,12,'screen'],['贵宾厅',9,-19,7,10,'service'],['多功能厅',20,-19,7,10,'service'],['商品部',15,18,18,12,'service']]},
 {id:'L2',title:'文明与晋国',color:'#9a6e45',plan:'l2.webp',description:'西北“文明摇篮”、东北“夏商踪迹”、南侧通长展厅“晋国霸业”，构成从早期文明到晋国历史的观展线索；东侧茶舍保留为休憩空间。',rooms:[['文明摇篮',-14,-18,19,12,'pottery'],['夏商踪迹',14,-18,19,12,'bronze'],['晋国霸业',0,18,47,12,'bronze'],['茶舍',19,0,9,19,'service']]},
 {id:'L3',title:'交融与人文',color:'#8d655d',plan:'l3.webp',description:'西北“民族熔炉”、东侧“佛风遗韵”、西南“天下晋商”、东南“戏曲故乡”。以文化交流、造像、商贸与戏曲为线索，连接不同类型的器物与生活故事。',rooms:[['民族熔炉',-14,-18,19,12,'screen'],['佛风遗韵',14,-18,19,12,'buddha'],['佛风遗韵',19,0,9,19,'buddha'],['天下晋商',-14,18,19,12,'shop'],['戏曲故乡',14,18,19,12,'stage']]},
 {id:'L4',title:'工艺与艺术',color:'#688c84',plan:'l4.webp',description:'西北“翰墨丹青”、东北“瓷苑艺葩”、东侧“方圆世界”、西南“土木华章”、东南“玉韫华夏”。书画、陶瓷、钱币、建筑与玉器在环廊四周展开。',rooms:[['翰墨丹青',-14,-18,19,12,'screen'],['瓷苑艺葩',14,-18,19,12,'porcelain'],['方圆世界',19,0,9,19,'coin'],['土木华章',-14,18,19,12,'architecture'],['玉韫华夏',14,18,19,12,'jade']]}
];
// Theme associations, NOT claims about present-day cabinet positions or actual scale.
export const SHANXI_PLACEMENTS={
 '晋侯鸟尊':{floor:'L2',x:-16,z:18,kind:'bird',zone:'晋国霸业'},
 '侯马盟书':{floor:'L2',x:-5,z:18,kind:'oath',zone:'晋国霸业'},
 '刖人守囿车':{floor:'L2',x:6,z:18,kind:'cart',zone:'晋国霸业'},
 '晋公盘':{floor:'L2',x:17,z:18,kind:'basin',zone:'晋国霸业'},
 '鸮卣':{floor:'L2',x:11,z:-19,kind:'owl',zone:'夏商踪迹'},
 '龙形觥':{floor:'L2',x:19,z:-19,kind:'dragon',zone:'夏商踪迹'},
 '吃饼骑驼俑':{floor:'L3',x:-20,z:-19,kind:'camel',zone:'民族熔炉'},
 '木板漆画':{floor:'L3',x:-13,z:-19,kind:'lacquer',zone:'民族熔炉'},
 '虞弘墓石椁':{floor:'L3',x:-6,z:-19,kind:'sarcophagus',zone:'民族熔炉'},
 '董明墓戏俑':{floor:'L3',x:14,z:18,kind:'actors',zone:'戏曲故乡'}
};
export const SHANXI_MODEL_NOTE='几何外形示意，非馆藏扫描；比例与柜位为游戏布展，不作考古复原。请结合活动实物照片观察。';

// A U-shaped room boundary with a generous opening towards the central promenade.
export function roomWalls(room){const [,x,z,w,d]=room,left=x-w/2,right=x+w/2,back=z<0?z-d/2:z+d/2,front=z<0?z+d/2:z-d/2,gap=4.4;
 if(Math.abs(z)<10)return [{x:right,z,w:.24,d},{x,z:z-d/2,w,d:.24},{x,z:z+d/2,w,d:.24},{x:left,z:z-d/4-gap/4,w:.24,d:d/2-gap/2},{x:left,z:z+d/4+gap/4,w:.24,d:d/2-gap/2}];
 return [{x,z:back,w,d:.24},{x:left,z,w:.24,d},{x:right,z,w:.24,d},{x:(left+x-gap/2)/2,z:front,w:(w-gap)/2,d:.24},{x:(right+x+gap/2)/2,z:front,w:(w-gap)/2,d:.24}];
}
