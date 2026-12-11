export const MUSEUM_IDS=['shanxi','shanghai','jiahu','yancheng'];
export function restorePassport(raw,validIds=[]){
  try{const s=JSON.parse(raw);if(s?.version!==1)throw Error();return {version:1,stamps:[...new Set((Array.isArray(s.stamps)?s.stamps:[]).filter(id=>MUSEUM_IDS.includes(id)))],seen:[...new Set((Array.isArray(s.seen)?s.seen:[]).filter(id=>validIds.includes(id)))]};}
  catch{return {version:1,stamps:[],seen:[]};}
}
export function record(state,key,id){return {...state,[key]:[...new Set([...state[key],id])]};}
export function saltStep(state,action){
  const expected=['brine','heat','crystallize'];
  if(action!==expected[state])return {step:0,correct:false};
  return {step:state+1,correct:true};
}
