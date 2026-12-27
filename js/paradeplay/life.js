// The people round you in the mall have something to do with their hands: they eat what stands before them, drink, talk across the table, take a thing from the shelf and turn it.
// Only the few nearest ones, and only what js/more/poses.js can already do; whoever is farther away sits or stands as before.
import {K,hypot,sin,cos,min,random} from './kit.js';
const on=new Map(),NEAR=8.5,rnd=(a,b)=>a+random()*(b-a);
const FOOD=/^(food|cafe|foodcourt|bakery|bubbletea)$/;
// what is on his table. x,z,kind come from the table itself (js/mallfit/food.js); a name of a shop says more
const eat=(j,y)=>{const e=j.eat,n=j.unit?.n||'',at=e?{x:e[0],y:y+.775,z:e[1]}:undefined,k=e?.[2];
  if(k=='tea'||/tea|juice|boost|chagee/i.test(n)&&!e)return['drink_packet',{}];if(k=='cup'||/coffee|zus|starbucks|kopi/i.test(n)&&random()<.6)return['drink_cup',{}];
  if(/sushi|noodle|boat|topokki|myeongdong|souper|ramen|japan/i.test(n))return['eat_chopsticks',{at}];if(/burger|a&w|marrybrown|chicken|subway|krispy|pastry|bread|bakin|topokki/i.test(n)&&k!='tray')return['eat_hand',{at}];return[k=='tray'||random()<.75?'eat_fork':'eat_chopsticks',{at}]};
const stop=P=>{const r=on.get(P);if(!r)return;on.delete(P);r.pr?.stop?.()};
const doing=P=>{const j=P.job;if(!j)return'';if(j=='walk')return P.soul?.trip?.ph=='shop'&&!P.soul.trip.mv?'shelf':'';if(j.staff)return'';if(j.pose=='sit')return FOOD.test(j.unit?.kind||'')?'table':'';return/browse|look/.test(j.pose||'')?'shelf':''};
const mate=P=>{for(const[Q,r]of on)if(Q!==P&&r.w=='table'&&hypot(Q.root.position.x-P.root.position.x,Q.root.position.z-P.root.position.z)<1.65)return Q;return null};
function next(P,r){const act=K.api.more.act,y=K.m.LV[P.k];if(r.w=='table'){const Q=mate(P),q=Q&&on.get(Q);r.pr?.stop?.();
    if(Q&&r.n%2&&random()<.7){r.t=rnd(4,8);r.pr=act(P,'talk',{with:Q});q.pr?.stop?.();q.t=r.t+rnd(0,1);q.n++;q.pr=act(Q,random()<.25?'laugh':'listen',{with:P})}
    else{const[n,o]=r.dish??=eat(P.job,y);r.t=/drink/.test(n)?rnd(9,18):rnd(14,28);r.pr=act(P,n,o)}}
  else{const v=random(),g=P.root.rotation.y,p=P.root.position;r.t=rnd(3.4,7);if(v<.5){r.pr=act(P,'reach_shelf',{at:{x:p.x+sin(g)*rnd(.42,.55)-cos(g)*.12,y:p.y+rnd(1.1,1.65),z:p.z+cos(g)*rnd(.42,.55)+sin(g)*.12}})}else if(v<.72)r.pr=act(P,'look_hand',{});else r.pr=null}
  r.n++}
let t0=0;export function tick(dt){const m=K.m,me=K.api.P?.o;if(!me||!m||!K.api.more.act)return;for(const[P,r]of on){r.t-=dt;if(P.stop>0||P.own||P.talking||doing(P)!=r.w||r.j!==P.job||P.k!==me.k||!P.root.visible)stop(P);else if(r.t<0)next(P,r)}
  if((t0-=dt)>0)return;t0=.6;const max_=m.quality>1?8:m.quality?5:2,L=[];for(const P of m.people){if(P.own||P.k!==me.k||!P.root.visible||P.stop>0||P.talking||!P.N)continue;const w=doing(P);if(!w)continue;const p=P.root.position,d=hypot(p.x-me.x,p.z-me.z);if(d<(on.has(P)?NEAR+1.5:NEAR))L.push([d,P,w])}
  L.sort((a,b)=>a[0]-b[0]);L.length=min(L.length,max_);for(const P of[...on.keys()])if(!L.some(q=>q[1]===P))stop(P);
  for(const[,P,w]of L)if(!on.has(P)){const r={w,j:P.job,t:0,n:random()*2|0,pr:null};on.set(P,r);next(P,r);r.t*=rnd(.3,1);return}}
export const leave=()=>{for(const P of[...on.keys()])stop(P);on.clear()};
export const state=()=>[...on].map(([P,r])=>[r.w,P.id||P.look?.id,r.n]);
