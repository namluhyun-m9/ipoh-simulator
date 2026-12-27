// What stands in the street only at certain hours: the stalls of the night market, the parked cars of the day, the goods of the morning market.
// A landmark gives its parts a pair of hours with when(group,from,to), and its solids with info.hours=[[from,to,first,end],...] (places in info.solid). js/more/market_hours.js turns the clock.
export const inHours=(h,a,b)=>a<b?h>=a&&h<b:h>=a||h<b;
let now=null;const P=new Set();
const apply=g=>{const v=now===null||inHours(now,...g.userData.hours);if(g.visible!==v)g.visible=v};
export const when=(g,a,b)=>{g.userData.hours=[a,b];P.add(new WeakRef(g));apply(g);return g};
// every wall that is not there at this hour is put a million metres away: feet, cars and camera read the lists afresh in every picture
export function turn(h,list){now=h;for(const r of P){const g=r.deref();g?apply(g):P.delete(r)}
  for(const l of list||[])for(const[a,b,i,e]of l.hours||[]){const off=inHours(h,a,b)?0:1e6;for(let k=i;k<e;k++){const s=l.solid[k];s.x0??=s[0];s[0]=s.x0+off}}}
// cars stand on wheels: js/lm/feet.js must not pull their sills down to the road
export const wheels=g=>{g.userData.wheels=1;return g};
// the parts of another hour get their shaders ready together with the rest: open them for prepare(), close them again after it
export const openAll=g=>{const L=g.children.filter(c=>c.userData.hours&&!c.visible);for(const c of L)c.visible=true;return()=>{for(const c of L)apply(c)}};
