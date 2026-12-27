// What comes out of a door: the kopitiam heard from the five-foot way, the wok of a restaurant, the two markets, and a lane at night behind its windows.
// Every sound stands at the place in the map it belongs to: loud at the door, half as loud some 6 metres on, gone after 25. No drawing, no DOM. Sounds: js/snd.js. Called by js/more/sounds.js.
import * as E from '../snd.js';
import {LITE} from '../lite.js';
const {min,max,hypot,sin,cos,abs}=Math,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,hash=(a,b=0)=>{const s=sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
// how full a place is by the hour: [hour, 0..1], ..
const FULL={kopi:[[5.8,0],[6.6,.6],[7.5,1],[10,1],[11,.75],[12.2,1],[13.6,1],[15,.5],[17,.4],[18,.15],[19,0]],food:[[7,0],[8,.3],[11,.5],[12.2,1],[13.8,.9],[15,.35],[17.5,.5],[19,1],[21,.9],[22.5,.3],[23.2,0]],late:[[5,.3],[7,.6],[10,.6],[12.5,1],[15,.5],[19,.8],[21,1],[25,.8],[27,.35],[29,.3]]};
export const full=(k,h)=>{const L=FULL[k];if(k=='late'&&h<5)h+=24;if(h<=L[0][0])return k=='late'?.3:0;for(let i=1;i<L.length;i++)if(h<L[i][0]){const[a,b]=L[i-1],[c,d]=L[i];return b+(d-b)*(h-a)/(c-a)}return L.at(-1)[1]};
// which kind a place on the map is; null: nothing to hear from the street (glass doors and air conditioning)
export const kindOf=([n,c]=[])=>/mamak|kandar|24 ?(hours|jam|h\b)/i.test(n)&&/restaurant|eatery|cafe|coffee/.test(c)?'late':/starbucks|coffee bean|\bzus\b|gigi|kenangan|mixue|mcd|mccaf|cake|\bkek\b|bis[ck]u|baker|gelato|dessert|salon|tealive|boba|ice ?cream|catering|katering|ketering/i.test(n)?null:/coffee_shop|casual_eatery|food_court/.test(c)||/kopitiam|kedai kopi|kedai makan|茶餐室|茶室/i.test(n)&&/cafe|restaurant|food/.test(c)?'kopi':/^restaurant$/.test(c)?'food':null;
let A,T=0;const H=new Map();
// the door of the n-th name of a house: its own bay of the front when the signs are up, else the middle of the front
export function door(b,name){const s=b.SP?.find(q=>q[5]==name);if(s){const[j,q2,L,m,e]=s,a=b.p[2*j],z=b.p[2*j+1],t=(e+.5)/m;return[a+(b.p[2*q2]-a)*t,z+(b.p[2*q2+1]-z)*t]}const e=b.E?.[b.front];return e?[(e.x+e.a)/2,(e.z+e.c)/2]:[(b.x0+b.x1)/2,(b.z0+b.z1)/2]}
// ---------- the two markets, as outlines in metres (js/lm/pasarbesar.js, js/lm/gerbang.js, js/places/night.js): the noise comes from the point of them nearest to the ear ----------
const PB={x:998.2,z:139.4,r:1.3085,w:52,d:74},GM=[[1278,119],[1245.5,234.5],[1215,334],[1163,524.5]];
export function pasar(x,z){const dx=x-PB.x,dz=z-PB.z,c=cos(PB.r),s=sin(PB.r),u=cl(dx*c-dz*s,-PB.w,PB.w),v=cl(dx*s+dz*c,-PB.d,PB.d);return[PB.x+u*c+v*s,PB.z-u*s+v*c]}
export function gerbang(x,z){let b,m=1e9;for(let i=1;i<GM.length;i++){const[a,c]=GM[i-1],p=GM[i][0]-a,q=GM[i][1]-c,t=cl(((x-a)*p+(z-c)*q)/(p*p+q*q)),X=a+p*t,Z=c+q*t,d=hypot(X-x,Z-z);if(d<m){m=d;b=[X,Z]}}return b}
export const MARKET=(x,z,h)=>{let b=null;for(const[f,v]of[[pasar,cl((h-5)*1.2)*cl((13.6-h)*1.2)],[gerbang,max(cl((h-18.2)*1.2)*cl(25.5-h),h<1.5?cl((1.5-h)*2):0)]]){if(v<.02)continue;const p=f(x,z),d=hypot(p[0]-x,p[1]-z);if(d<75&&(!b||d<b.d))b={at:p,d,v,night:f==gerbang}}return b};
// ---------- doors and windows round the player: the nearest of each kind ----------
export function around(B,x,z,h,day=0){const D=[],W={tv:[],cool:[],wash:[]};
  for(const b of B){const L=b.pl||[];for(let i=0;i<L.length;i++){const k=kindOf(L[i]);if(!k)continue;const f=full(k,h);if(f<.05)continue;const p=door(b,L[i][0]),d=hypot(p[0]-x,p[1]-z);if(d<24)D.push({id:'d'+Math.round(p[0]*2)+','+Math.round(p[1]*2),n:k=='food'?'wok_door':LITE?'kopi_door_s':'kopi_door',at:p,d,v:f*(.75+.35*hash(p[0],p[1]))})}
    // homes: a television behind a window, water and plates in a kitchen, the cooler on the wall. Which house does what stays the same, the hour of going to bed moves a little from day to day
    if((h>18.4||h<6.2)&&b.st<4&&b.E&&!(b.st==0&&L.length>1)){const e=b.E[b.front];if(!e)continue;const n=b.st==2?max(1,min(8,Math.round((e.L||8)/7))):1,few=b.st==0?.4:b.st==3?.8:1;for(let k=0;k<n;k++){const t=(k+.5)/n,p=[e.x+(e.a-e.x)*t,e.z+(e.c-e.z)*t],d=hypot(p[0]-x,p[1]-z);if(d>24)continue;const q=hash(p[0],p[1]),bed=22.2+1.6*hash(p[1],p[0]+day),o={d,id:Math.round(p[0]*2)+','+Math.round(p[1]*2)};
        if(q<.42*few&&h>18.9&&h<bed)W.tv.push({...o,id:'t'+o.id,n:'tv_wall',at:p,v:.8});else if(q>.42&&q<.62*few+.05&&h>18.4&&h<20.6)W.wash.push({...o,id:'w'+o.id,n:'wash_wall',at:p,v:.8});if(hash(p[1],7)<.4*few&&(h>bed-1.2||h<6.2))W.cool.push({...o,id:'c'+o.id,n:'cooler',at:[p[0]+(e.nx||0)*.6,p[1]+(e.nz||0)*.6],v:.7})}}}
  const by=(a,b)=>a.d-b.d,s=new Set(),o=[];for(const q of D.sort(by)){if(s.size>=(LITE?1:2)||s.has(q.id)||o.some(p=>hypot(p.at[0]-q.at[0],p.at[1]-q.at[1])<5))continue;s.add(q.id);o.push(q)}
  for(const k in W){const q=W[k].sort(by)[0];if(q&&!(LITE&&k!='tv'))o.push(q)}return o}
export function init(a){A=a}
// four times a second; list: houses near (only looked up every second). in: 0 in a room or a closed car
export function tick(dt,{open=1,car=0,rain=0}={}){T+=dt;if(T<.9)return;T=0;const want=new Map();
  if(open){const o=A.P.o,h=A.hr(),k=(car?.35:1)*(1-.45*rain);for(const q of around(A.W.nearB(o.x,o.z,24,1),o.x,o.z,h,A.S.day))want.set(q.id,{...q,v:q.v*k});const m=MARKET(o.x,o.z,h);if(m)want.set('m'+(m.night?'n':'d'),{n:m.night?'gerbang':'crowd_market',at:m.at,v:.9*m.v*k,far:14})}
  for(const[id,h]of H)if(h.dead)H.delete(id);else if(!want.has(id)){h.set(0,.9);if((h.out_=(h.out_||0)+1)>3){h.end(1);H.delete(id)}}
  for(const[id,q]of want){let h=H.get(id);if(!h){h=E.amb(q.n,{v:0,at:q.at,far:q.far||(/door/.test(q.n)?5:4.5),out:true});h.sky=1;H.set(id,h)}h.out_=0;h.move(...q.at);h.set(q.v,1.1)}}
export const now=()=>[...H].map(([k,h])=>[h.n,+h.v.toFixed(2),+(h.lv||0).toFixed(3)]);
