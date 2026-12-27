// The markets keep their hours in the street too (js/lm/hours.js): stalls at Gerbang Malam after six, parked cars there by day, the goods round Pasar Besar in the morning.
// While the night market stands, its street belongs to people on foot: traders behind their tables, walkers between the rows, no through traffic, and your parked car is pushed round the corner.
import {LANDMARKS} from '../landmarks.js';import {turn,inHours} from '../lm/hours.js';
import {NIGHT} from '../lm/gerbang.js';
const L=LANDMARKS.filter(l=>l.hours),GM=L.filter(l=>l.m.traders),NAME='Jalan Dato Tahwil Azar',{hypot,sin,cos,atan2}=Math;
export const street=r=>r.c==6&&r.n==NAME; // the four pieces between Jalan Sultan Iskandar and Jalan Sultan Idris Shah, 380 m
let api=null,t=0,on=null,held=false,told=0,posts=null;
const stands=()=>posts??=GM.flatMap(l=>{const c=cos(l.ry||0),s=sin(l.ry||0);return l.m.traders().map(([x,z,r])=>({x:l.x+x*c+z*s,z:l.z-x*s+z*c,yaw:r+(l.ry||0)}))});
const away=o=>{let m=1e9;for(const p of stands())m=Math.min(m,hypot(p.x-o.x,p.z-o.z));return m};
const mart=r=>!!on&&street(r);
const inside=c=>{const r=api.W.roadAt(c.x,c.z,9,street);return!!r&&r.d<r.r.w+2.6};
// a free place at the kerb of the next street: neatly at the side, not at a corner, nothing standing there
export function kerb(W,x,z,busy=[]){let best=null,m=1e9;const seen=new Set();for(let a=0;a<24;a++)for(const d of[25,50,80,120]){const q=W.roadAt(x+sin(a*.2618)*d,z+cos(a*.2618)*d,25,r=>r.c>=4&&r.c<=7&&r.w>=2.8&&!street(r));if(!q)continue;const p=q.r.p,i=q.i,k=p[2*i]+','+p[2*i+1]+q.r.w;if(seen.has(k))continue;seen.add(k);const dx=p[2*i+2]-p[2*i],dz=p[2*i+3]-p[2*i+1],l=hypot(dx,dz);
    for(let u=13;u<l-13;u+=3){const o=q.r.w-1,c={x:p[2*i]+dx/l*u+dz/l*o,z:p[2*i+1]+dz/l*u-dx/l*o,yaw:atan2(dx,dz)},D=hypot(c.x-x,c.z-z);if(D>=m||busy.some(b=>hypot(b.x-c.x,b.z-c.z)<6.5))continue;let ok=1;for(const e of[-1.5,0,1.5]){const v={x:c.x+dx/l*e,z:c.z+dz/l*e};if(W.collide(v,.85)||W.onRoads(v.x,v.z,0).some(([r])=>r!==q.r))ok=0}if(ok){m=D;best={...c,n:q.r.n}}}}return best}
function push(){const c=api.myCar,o=c&&kerb(api.W,c.x,c.z,api.traffic?.c);if(!o)return null;Object.assign(c,{x:o.x,z:o.z,yaw:o.yaw,v:0,steer:0});api.place(c);api.save?.();return o.n||'the next street'}
const where=n=> $t`Your car stands in ${n} now. Four traders pushed it there. One of them steered.`;
function set(v){on=v;if(api.W.toll)api.W.toll.f=r=>mart(r)&&api.car?8:1;const T=api.traffic,C=api.crowd;if(T)T.shut=mart;if(C){C.G.mart=mart;C.street(street)}
  // a car that drove here when the stalls came would stand among the people: gone behind the black picture, or out of sight
  if(v&&T?.drop){const o=api.P?.o;for(let i=T.c.length;i--;){const c=T.c[i];if((held||!o||hypot(c.x-o.x,c.z-o.z)>60)&&inside(c))T.drop(i)}}}
function mine(say){const c=api.myCar;if(!c||!on||api.car===c||!inside(c)||api.more.any('carheld'))return;if(say&&!api.busy&&api.mode=='play'&&hypot(c.x-api.P.o.x,c.z-api.P.o.z)<45){held=true;let n;return void api.fade(async()=>{n=push()}).then(()=>{if(n)api.toast(where(n))}).finally(()=>held=false)}const n=push();if(n&&say)api.toast(where(n))}
// six o'clock, or half past one, while you stand there: twenty minutes go by, nothing jumps out of the ground
async function change(v){held=true;try{let n;await api.fade(async()=>{api.pass(v?20:30);set(v);turn(api.hr()%24,L);const C=api.crowd;C.clear();C.filled=C.fillT=0;const c=api.myCar;if(v&&c&&api.car!==c&&inside(c)&&!api.more.any('carheld'))n=push();if(!api.inside){api.W.collide(api.P.o,.35);if(v)api.crowd.traders(stands(),1)}});
    api.toast(v?$c(["Six o’clock. Poles, canopies, lamps, shouting. Twenty minutes and the street is a market.",0],n?$c([" ",0],where(n)):''):'Half past one. The poles go into the lorries, and the street is a street again.')}finally{held=false}}
export default{name:'market_hours',init(a){api=a;turn(a.hr()%24,L)},
  tick(dt){if(held||(t-=dt)>0)return;t=1;const h=api.hr()%24,v=inHours(h,...NIGHT),o=api.P?.o,near=!!o&&!api.inside&&away(o)<70;
    if(on!==null&&v!==on&&near&&(v?h<21:h<3)&&!api.busy&&!api.car&&api.mode=='play'&&!api.ride)return void change(v);
    if(v!==on)set(v);turn(h,L);
    if(api.traffic&&api.traffic.shut!==mart||api.crowd&&api.crowd.G.mart!==mart)set(v);
    if(!v&&h>=17.4&&h<18&&told!=api.S.day&&near&&api.myCar&&api.car!==api.myCar&&inside(api.myCar)){told=api.S.day;api.toast('A trader looks at your red car, then at his watch. “We put up the stalls at six, boss.”')}
    mine(near);if(api.crowd&&!api.inside)api.crowd.traders(on?stands():[],0)}};
