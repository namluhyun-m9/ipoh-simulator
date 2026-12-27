// What stays: marks that a deed leaves in the town (initials in cement, a letter on a shop board). They stand in the save as S.more.deeds.marks = [{id,k,x,z,y,ry,t,until}]
// and are there again whenever the player comes near. One draw call each, never more than MAX of them.
import {thing} from './deeds_things.js';import {kind} from './deeds_things2.js';
const MAX=14,NEAR=58,FAR=74,on=new Map();let t=0;
// k may be 'dd_cemtext:MT' or 'dd_sign:PAPAYA|RM 3': the part behind the colon is what is written on it
export const make=k=>{const i=k.indexOf(':');return thing(i<0?k:kind(k.slice(0,i),k.slice(i+1)))};
export function mark(r,m){const L=r.marks??=[],i=L.findIndex(q=>q.id==m.id);if(i>=0)L.splice(i,1);L.push(m);if(L.length>MAX)L.shift()}
const off=(i,o)=>{o.g.parent?.remove(o.g);o.g.traverse(q=>{if(q.userData.own)q.geometry.dispose()});on.delete(i)};
// busy(id): the situation itself still stands there with its own things
export function tick(dt,a,r,busy,show){if((t-=dt)>0)return;t=.4;const L=r.marks||[],o=a.inside?null:a.car||a.P.o,now=a.abs();for(const[m,q]of on)if(!L.includes(m)||busy(m.id)||o&&Math.hypot(m.x-o.x,m.z-o.z)>FAR)off(m,q);if(!o)return;
  for(let i=L.length-1;i>=0;i--){const m=L[i];if(m.until&&m.until<now){L.splice(i,1);continue}const d=Math.hypot(m.x-o.x,m.z-o.z);if(d<NEAR&&!on.has(m)&&!busy(m.id)){const g=make(m.k);g.position.set(m.x,a.W.groundY(m.x,m.z)+(m.y||0),m.z);g.rotation.y=m.ry||0;a.scene.add(g);on.set(m,{g});break}
    if(d<2.6&&on.has(m)&&m.t&&m.day!=a.S.day&&!a.car&&show(m.t))m.day=a.S.day}}
