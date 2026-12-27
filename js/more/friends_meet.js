// Kawan: who is free, and really coming. An answer comes out of the person's own plan (js/more/people_day.js), nature, the hour, the rain and what you did last time.
// Who says yes gets a place in his day (a slot with .f), so people_day.js walks the body there, everybody else sees him there, and nobody is in two places.
import {PERSONS,PLACES,LATE} from './friends_people.js';import * as Y from './friends_say.js';import {habit} from '../road.js';
const {hypot,atan2,sin,cos,min,max,abs,PI}=Math,wrap=a=>atan2(sin(a),cos(a)),D=(a,b)=>hypot(a.x-b.x,a.z-b.z);
let A,W,F,K;const by=id=>PERSONS.find(r=>r.id==id),PD=()=>A.more.MORE.people_day,body=id=>PD()?.body?.(id)||null,me=()=>A.car||A.P.o,out=()=>A.inside?A.outPos:me();
export const LEAD=22,GRACE=40,LIMIT=25;export const slots=new Map(); // id -> the slot that stands first in his day now
// dice that do not change with loading: words and a counter in the save
export const dice=(...k)=>{let h=2166136261;for(const c of F.salt+'|'+k.join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return(h>>>0)/4294967296};
const ofList=(L,...k)=>L[Math.floor(dice(...k)*L.length)%L.length],from=(L,k,o)=>{let i=0;return A.said.H.pick(L,{...o,rnd:()=>dice(...k,'r'+i++)})};
// one of a list by those dice. Sentences go through js/heard.js: never heard first, then a short one; somebody has to answer, so one always comes out
export const one=(L,...k)=>typeof L[0]=='string'&&A?.said?.H?from(L,k,{any:1,wait:75}):ofList(L,...k);
// the same for what nobody has to say: '' when all of it was heard
export const bit=(L,...k)=>L?.length?typeof L[0]=='string'&&A?.said?.H?from(L,k,{wait:75})||'':ofList(L,...k):'';
export const fill=(t,o)=>$r(t,'replace',/{(\w+)}/g,(m,k)=>o[k]??m);
export const clock=t=>A.clock12(t%1440).replace(':00','');
export function setup(api,st,kit){A=api;W=api.W;F=st;K=kit}
export const trust=id=>A.more.MORE.talk?.mem?.(id)?.trust??PD()?.note?.(id)?.tr??0;
// one memory: whoever was a friend before talk.js ever spoke with him begins there with the trust he has, not as a stranger
export function same(id){const t=A.more.MORE.talk,n=PD()?.note?.(id);if(!t?.change||!n)return null;let m=t.mem(id);if(!m){m=t.change(id,{trust:(n.tr||0)>8?n.tr-8:0});m.met=n.met?1:0}if(n.friend&&!m.num&&by(id)){m.num=1;m.name=1;m.n=by(id).n}return m}
export const warm=(id,n,why)=>{same(id);PD()?.did?.(id,n,why)};
// how often you two sat or walked together, wherever it was: the phone, a bench, a table (js/more/talk.js and js/road.js count into the same number)
export const times=id=>A.S.road?.n?.[$c(["with_",0,"_n"],id)]||0;
const words=Y.words,beside=id=>A.more.MORE.talk?.friend?.()?.rec?.id==id;
export const touch=id=>{(F.p[id]??={}).last=A.S.day};
// ---------- the plan of somebody, read forward ----------
const slotAt=(r,t)=>PD().slot(r,(t%1440)/60,Math.floor(t/1440)%7,false),late=r=>LATE[r.id]??1,old=r=>r.l?.a=='o';
const shift=(r,t)=>{const h=t%1440/60,d=Math.floor(t/1440)%7;return d>0&&d<6&&h>=9&&h<16.5};
export function busy(r,t,len=60){if(r.made){for(const u of[0,len/2,len])if(shift(r,t+u))return{s:{busy:1},end:Math.floor((t+u)/1440)*1440+990};return null}for(const u of[0,len/2,len]){const s=slotAt(r,t+u);if(s?.busy){let e=t+u;while(e<t+u+960&&slotAt(r,e)?.busy)e+=6;return{s,end:Math.round(e/30)*30}}}return null}
export const asleep=(r,t)=>{const h=(t%1440)/60;return(h>=23.2||h<6.4)&&!slotAt(r,t)};
const taken=(id,t)=>F.M.find(m=>!m.over&&m.g.some(g=>g.id==id&&!g.gone&&g.st!='no')&&abs(m.t-t)<150);
// one person's answer: {yes,k,x,say,eta,at?}. t = the time asked for, now = the time of asking. at: he writes only then
export function answer(r,what,t,now,n){const L=late(r),c={say:L==2?5:L?15:20,clock:clock(t)},soon=t-now<40,q=k=>dice('a',r.id,what,n,k),no=(k,o)=>({id:r.id,yes:0,k,get x(){return fill(one(Y.ans(r.id,k),r.id,n,k),{...c,...o})}}),p=F.p[r.id]||{};
  if(beside(r.id))return no('beside');
  if(asleep(r,now))return Object.assign(no('sleep'),{at:Math.floor(now/1440)*1440+(now%1440>1300?1440:0)+415+q('w')*70});
  const b=busy(r,t+(soon?15:0));if(b)return no(soon&&busy(r,now)?'work':'workt',{end:clock(b.end)});
  if(asleep(r,t+(soon?20:0)))return no('no');
  const o=taken(r.id,t);if(o)return no('met',{who:by(o.g.find(g=>g.id!=r.id)?.id)?.n||A.S.name||'you'});
  if(what=='rally'&&(r.age||30)>58)return no('knee');
  if(p.stood&&A.S.day-p.stood<3&&q('s')<.4)return no('stood');
  if(p.cold&&q('c')<.65)return no('cold');
  const rain=soon?A.sky.st.rain||0:0;if(rain>.35&&what!='supper'&&q('r')<.65)return no('rain');
  const lk=(r.likes||[]).join(),like=what=='supper'?.12:what=='rally'?/badminton|lifts/.test(lk)?.3:-.1:what=='hills'?/hill|river|walk/.test(lk)?.2:0:.05;
  if(q('p')>.3+trust(r.id)/170+(r.tr?.warm||60)/420+like)return no('no');
  // the real minute of arrival: on the minute, about then, or "5 min"
  const e=q('e'),eta=soon?now+(L==2?20.5+e*3:L?14.5+e*4:18.5+e*1.5):t+(L==2?14+e*9:L?-2+e*9:-4+e*3);
  return{id:r.id,yes:1,k:'yes',get x(){return fill(one(Y.ans(r.id,soon?'yes':'at',L),r.id,n,'x'),c)},say:soon?now+c.say:t,eta}} // x is made when it is said, not before: a line that nobody hears is not used up
// ask some of them. They come to where you are; with pl (a key of PLACES) to that place. mine: they had the idea themselves. The answers arrive one after the other
export function ask(ids,what,t,{pl,mine}={}){const now=A.abs(),n=++F.n,soon=t-now<40,cap=what=='rally'?1:A.touch?1+(ids.length>1):2,m={id:n,what,t:soon?now+15:t,g:[],here:pl?0:1};if(pl){m.at=PLACES[pl].at;m.n=PLACES[pl].n}if(soon)m.soon=1;const all=[];let u=now+1;
  for(const id of ids){const r=by(id);if(!r)continue;touch(id);let a=answer(r,what,t,now,n);if(mine&&!a.yes&&/^(no|rain)$/.test(a.k))for(let i=1;i<9&&!a.yes;i++)a=answer(r,what,t,now,n+'m'+i);if(a.yes&&m.g.length>=cap)a={id,yes:0,k:'full',get x(){return one(Y.ans('','full'),id,n)}};all.push(a);
    u+=.6+dice('d',id,n)*2.4;if(!mine||!a.yes)F.due.push({at:a.at||u,k:'say',id,x:a.x});if(a.yes)m.g.push({id,say:a.say,eta:a.eta,st:'way',...(dice('x',id,n)<.05&&!soon&&{no:a.eta-6})})}
  // somebody who talks a lot does not come alone when he is the only one
  if(m.g.length==1&&cap>1&&what!='hills'){const r=by(m.g[0].id),f=(r.friend||[]).map(by).find(f=>f&&!ids.includes(f.id)&&!busy(f,m.t)&&!asleep(f,m.t)&&!taken(f.id,m.t));if(f&&(r.tr?.talk||0)>60&&dice('b',r.id,n)<.22)m.g.push({id:f.id,say:m.g[0].say,eta:m.g[0].eta+1,st:'way',with:r.id})}
  if(!m.g.length)return{m:null,all};F.M.push(m);if(pl)promise(m);return{m,all}}
// what you promised stands in the diary of the day, quietly. Whether you go there is yours
export const promise=m=>K.note?.(m);
// ---------- where: the table of the nearest shop with food, or two steps from you ----------
export function table(o,far=75){let b=null,m=far;for(const[k,p]of Object.entries(PLACES))if(p.set=='table'&&!/^m\d|^f_rf/.test(k)){const d=hypot(p.at[0]-o.x,p.at[1]-o.z);if(d<m){m=d;b={at:[p.at[0]+3,p.at[1]+2],n:p.n}}}const q=W.findPlace(o.x,o.z,p=>/cafe|coffee|kopitiam|restaurant|eatery|food_court/.test(p[1]||''),m);const f=q&&W.frontOf(q.b,3.2);if(f&&hypot(f[0]-o.x,f[1]-o.z)<far){b={at:[f[0],f[1]],n:$c(["the table outside ",0],q.name)}}return b}
export const street=o=>W.roadAt(o.x,o.z,60,r=>r.n)?.r.n||'the road';
// not on top of another table
const crowded=(k,c)=>Object.entries(PLACES).some(([j,p])=>{if(j==k||!p.set&&!p.kit||hypot(p.at[0]-c.x,p.at[1]-c.z)>14)return false;const q=PD().center(j);return q&&!q.none&&hypot(q.x-c.x,q.z-c.z)<2.6});
let mk=0;function site(m){const o=m.at&&!m.here?{x:m.at[0],z:m.at[1]}:out(),set=m.what=='supper'?'table':undefined,L=[];
  // a table that stands here anyway and is free for the next hour comes first: beside it there is often no room for a second one
  if(set){let b=null,v=m.at&&!m.here?8:45;const t=A.abs();for(const[k,p]of Object.entries(PLACES)){const d=p.set=='table'&&!/^m\d|^f_rf/.test(k)?hypot(p.at[0]-o.x,p.at[1]-o.z):99;if(d<v&&![0,30,60].some(u=>PERSONS.some(r=>slotAt(r,t+u)?.p==k))){const c=PD().center(k);if(c&&!c.none&&!off(m,k,[c.x,c.z])){b=[k,p,c];v=d}}}if(b){Object.assign(m,{k:b[0],n:b[1].n,set,at:[b[2].x,b[2].z]});return true}}
  if(m.at&&!m.here)L.push([m.at,m.n]);else if(set){const t=table(o);if(t)L.push([t.at,t.n]);L.push([[o.x,o.z],$c(["a table on ",0],street(o))])}else{const y=A.inside?A.outPos.r:A.P.root.rotation.y;L.push([[o.x+sin(y)*2.4,o.z+cos(y)*2.4],street(o)])}
  const nm=L.at(-1)[1],r=W.roadAt(o.x,o.z,60);if(r)L.push([[r.r.p[2*r.i],r.r.p[2*r.i+1]],nm]);const f=L[0][0];for(const d of[4,10])for(const a of[0,1.6,3.1,4.7])L.push([[f[0]+sin(a)*d,f[1]+cos(a)*d],nm]);
  for(const s of set?['table',undefined]:[undefined])for(const[at,n]of L){const k='m'+m.id+'_'+(++mk);PLACES[k]={n,at,set:s};const c=PD().center(k);if(c?.none||c&&(crowded(k,c)||off(m,k,[c.x,c.z]))||!c&&off(m,k,at)){delete PLACES[k];continue}Object.assign(m,{k,n,set:s,at:c?[c.x,c.z]:at});return true}return false}
const off=(m,k,at)=>m.here&&hypot(at[0]-out().x,at[1]-out().z)>70; // a table that found its room streets away is not beside you
// ---------- his day, for as long as this lasts ----------
export const seen=(x,z)=>{const c=A.cam;if(!c)return false;const e=c.matrixWorld.elements,dx=x-c.position.x,dz=z-c.position.z,l=hypot(dx,dz)||1;if((-e[8]*dx-e[10]*dz)/l/(hypot(e[8],e[10])||1)<.35)return false;for(let s=1.5;s<l;s+=1.5){const X=c.position.x+dx/l*s,Z=c.position.z+dz/l*s;if(W.nearB(X,Z,0,1).some(b=>W.pip(b.p,X,Z)))return false}return true};
// where he turns up: a corner you are not looking at, at most as far as he can walk in the time that is left
const corner=(m,g)=>()=>{const left=g.eta-A.abs();if(left<4)return null;const a=m.at,o=out(),far=min(34,left*1.5);let b=null,v=-1e9;for(let i=0;i<24;i++){const t=i*2.4,q=min(far,11+i%4*7),X=a[0]+sin(t)*q,Z=a[1]+cos(t)*q,r=W.roadAt(X,Z,16);if(!r)continue;const p=r.r.p,j=r.i,u=p[2*j+2]-p[2*j],w=p[2*j+3]-p[2*j+1],l=hypot(u,w)||1,s=max(0,min(1,((X-p[2*j])*u+(Z-p[2*j+1])*w)/(l*l))),k=(r.r.w||3)+1.2,e={x:p[2*j]+u*s-w/l*k,z:p[2*j+1]+w*s+u/l*k},d=hypot(e.x-a[0],e.z-a[1]);if(d>far+3||d<6||D(e,o)<8||W.collide({...e},.35))continue;const f=(seen(e.x,e.z)?-40:0)-abs(d-far*.8);if(f>v){v=f;b=e}}for(let i=0;!b&&i<30;i++){const t=i*2.4,q=min(far,8+i%5*5),e={x:a[0]+sin(t)*q,z:a[1]+cos(t)*q};if(!W.collide({...e},.35)&&!W.isWater?.(e.x,e.z)&&!seen(e.x,e.z)&&D(e,o)>8)b=e}/* nothing hidden near the place: from behind you, never out of the air before your eyes */for(let i=0;!b&&i<48;i++){const t=i*2.4,q=14+i%4*8,e={x:o.x+sin(t)*q,z:o.z+cos(t)*q};if(!W.collide({...e},.35)&&!W.isWater?.(e.x,e.z)&&!seen(e.x,e.z))b=e}return b};
export function mount(m,g){const r=by(g.id);if(!r||!PD())return false;if(!m.k||!PLACES[m.k])if(!site(m))return false;drop(g.id);const p=PLACES[m.k],h=A.abs()%1440/60,s={h:[(h+23.5)%24,(h+7)%24],p:m.k,do:m.set?'sit':'wait',at:m.at,n:p.n,m:m.id,from:corner(m,g),f:w=>{let L=0;for(let i=1;i<w.length;i++)L+=hypot(w[i][0]-w[i-1][0],w[i][1]-w[i-1][1]);const v=L/max(5,g.eta-A.abs()-1.5);return min(old(r)?1.5:3.2,max(.7,v))}};r.day.unshift(s);r.own=p=>meet(m,p);r.lab=()=>label(m,r);slots.set(g.id,s);g.set=1;return true}
export function drop(id){const s=slots.get(id),r=by(id);if(s){const i=r.day.indexOf(s);if(i>=0)r.day.splice(i,1);slots.delete(id)}if(r){delete r.own;delete r.lab}}
export const active=id=>F.M.find(m=>!m.over&&m.g.some(g=>g.id==id&&g.set&&g.st!='no'));
const say=(id,x)=>K.msg(id,x,null,{re:1}),who=g=>by(g.id)?.n||'Somebody',here=m=>m.g.filter(g=>g.st=='here');
export function leave(m,why){m.over=why;if(m.on)for(const g of here(m))if(!/^rf/.test(g.id)&&times(g.id)<=(m.w0?.[g.id]??1e9))habit(A.S,$c(["with_",0,"_n"],g.id));for(const g of m.g){if(g.w)unfollow(g);if(g.set)drop(g.id);g.gone=1}F.M=F.M.filter(q=>q!==m);for(const k in PLACES)if(k.startsWith('m'+m.id+'_'))setTimeout(()=>{if(!F.M.some(q=>q.k==k))delete PLACES[k]},6e4);/* the made spot is free for the next meeting */F.done.unshift({what:m.what,day:A.S.day,min:A.S.min|0,at:m.n,who:here(m).map(g=>g.id),why});F.done.length=min(F.done.length,14);if(cur===m)cur=null;if(F.go?.m==m.id)F.go=null}
// what he says when he stands before you
function up(m,g){const r=by(g.id),d=g.arr-g.say,k=g.with?null:d>9?'late':d<2.1?'on':'mid',b=m.g.find(x=>x.with==g.id&&x.st=='here');return A.sky.st.rain>.4&&dice('u',m.id,g.id)<.6?bit(Y.UP.wet,m.id,g.id):b?fill(bit(Y.UP.bring,m.id),{who:who(b)}):k&&bit([...(Y.UPV[g.id]?.[k]||[]),...Y.UP[k]],m.id,g.id,'u')}
// one step of the plan, about twice a second; also when you are far away or inside, and after loading
export function tick(dt){const now=A.abs(),o=out(),open=!A.inside;for(const m of[...F.M]){
    // the days went by meanwhile: it is over, and one line is enough
    if(!m.on&&now>max(m.t,m.t0||0)+GRACE+60){for(const g of m.g)if(g.st!='no')g.st='here';if(m.pr!==0){const g=m.g[0];gone(m);if(g&&now-m.t<4320)say(g.id,one(Y.GONE,m.id))}leave(m,'stood');continue}
    for(const g of m.g){const r=by(g.id),p=body(g.id);if(g.set&&!slots.has(g.id)&&!m.over){const h=m.here;if(m.at)m.here=0;mount(m,g);m.here=h} // loaded from the save
      if(g.st=='way'){if(g.no&&now>=g.no){g.st='no';g.why='cancel';say(g.id,one(Y.ans('','cancel'),g.id,m.id));continue}
        if(!g.set&&now>=g.eta-(p&&!p.away?min(LEAD,hypot(p.o.x-(m.here?o.x:m.at[0]),p.o.z-(m.here?o.z:m.at[1]))*1.1+2):LEAD+(old(r)?5:0))){if(m.here&&!m.g.some(q=>q.set))m.k=null;if(!mount(m,g)){g.st='no';g.why='lost';say(g.id,one(Y.ans('','lost'),g.id,m.id));continue}}
        if(!g.set)continue;/* the same man as a passer-by of talk.js: one body only */{const i=A.peds.findIndex(q=>q.rec?.id==g.id);if(i>=0&&!p&&!seen(A.peds[i].o.x,A.peds[i].o.z)){A.scene.remove(A.peds[i].root);A.peds.splice(i,1)}}const last=(m.soon?m.t-15:g.eta-15)+LIMIT-2,mine=p?.s?.m==m.id&&p.q&&p.path,far=mine?D(p.o,p.q):0; // something held him: he walks faster, stays where he is if that is beside you, and is there before anybody has to wait longer
        if(mine&&now>g.eta){p.v0=max(p.v0,min(old(r)?2.1:3.4,far*1.3/max(.5,last-now)));if(!m.set&&(p.skip||p.held>.8)&&open&&D(p.o,me())<6){p.q={...p.q,x:p.o.x,z:p.o.z};p.path=[[p.o.x,p.o.z]]}}
        // too early: he stands at the corner with his phone, then walks on
        if(mine&&p.path.length&&now<g.eta-1){let L=0,a=[p.o.x,p.o.z];for(const q of p.path){L+=hypot(q[0]-a[0],q[1]-a[1]);a=q}const v=L/max(.6,g.eta-now-.6);if(p.v0?v<.62:v<1.05){p.v0=0;p.pose='text'}else{if(!p.v0)p.pose='idle';p.v0=min(old(r)?1.5:3.2,max(.7,v))}}else if(mine&&!p.v0){p.v0=1.2;p.pose='idle'}
        if(mine&&far>.8&&now>g.eta-1&&(now>last||!seen(p.o.x,p.o.z)&&!seen(p.q.x,p.q.z))){p.o.x=p.q.x;p.o.z=p.q.z;p.path=[[p.q.x,p.q.z]]}
        if(p?.s?.m==m.id?p.q&&D(p.o,p.q)<.7:now>=g.eta){g.st='here';g.arr=now;g.saw=!!p}
        else if(p?.s?.m==m.id&&!g.hi&&open&&D(p.o,me())<9){g.hi=1;A.lookAt?.(p,A.P);if(p.path?.length&&!A.car)A.gesture?.(p,'wave',{seconds:1.6})?.catch?.(()=>{})}}
      if(g.st=='here'&&!m.on){const d=hypot(m.at[0]-o.x,m.at[1]-o.z);if(p){g.miss=0;if(!g.said&&open&&!A.busy&&D(p.o,me())<8){const t=up(m,g);g.said=1;if(t)K.murmur(p,t)}}
        else if(open&&d<40&&!A.car&&(g.miss=(g.miss||0)+dt)>6){g.miss=-9;m.k=null;const h=m.here;m.here=1;mount(m,g);m.here=h}}} // the place turned out to have no room: two steps from you
    if(m.over)continue;const L=here(m),w=m.g.filter(g=>g.st=='way');if(!L.length&&!w.length){leave(m,'none');continue}if(w.length||m.on)continue;
    m.t0??=max(now,m.t);if(hypot(m.at[0]-o.x,m.at[1]-o.z)<14)m.near=1;if(m.soon&&!m.near&&!m.ask&&now>m.t0+9){m.ask=1;say(L[0].id,one(Y.WAIT,m.id))}
    if(now>m.t0+GRACE){if(!m.near)gone(m);if(m.pr!==0&&!m.ask)say(L[0].id,one(m.near?Y.LEFT:Y.GONE,m.id));leave(m,m.near?'left':'stood')}}
  walkTick(dt)}
// not coming is an answer. They mind a little, once; who was only told of a plan and never said yes owes nothing (m.pr = 0)
function gone(m){if(m.pr===0)return;for(const g of here(m)){(F.p[g.id]??={}).stood=A.S.day;warm(g.id,-3)}}
// ---------- together ----------
export let cur=null;const names=m=>$j(here(m).map(who),' and ');
export const label=(m,r)=>!here(m).some(g=>g.id==r.id)? $t`Say hello to ${r.n}`:m.set? $t`Sit down with ${names(m)}`:m.what=='rally'&&!m.on? $t`Play with ${r.n}`:m.on? $t`Talk to ${r.n}`: $t`Go with ${names(m)}`;
async function meet(m,p){if(A.busy)return;A.more.MORE.deeds?.hold?.(120);for(const q of m.g){const b=body(q.id);if(q.st=='way')if(b&&(b===p||D(b.o,p.o)<12)){q.st='here';q.arr=A.abs()}else q.st='no';touch(q.id)}
  if(m.on)return together(m,p);m.on=1;cur=m;m.w0=Object.fromEntries(m.g.map(g=>[g.id,times(g.id)]));K.met(m);if(F.go?.m==m.id||m.g.some(g=>g.id==F.go?.id))F.go=null;if(m.set)return supper(m);if(m.what=='rally')return K.rally(m,p,()=>{m.what='walk';go(m)});go(m)}
// seat number i of a table, as people_day.js counts them
const SEAT=[0,PI*.62,-PI*.62],place=(c,i)=>{const a=c.ry+PI+SEAT[i];return{x:c.x+sin(a)*.62,z:c.z+cos(a)*.62,ry:a+PI}};
export function evening(m,L){if(m.date)return K.date(m,L[0]);const o=[],ids=L.map(r=>r.id),n=m.id,used=F.used??={},r=L[0],b=L[1],p=F.p[r.id]??={},rc=p.mem&&Object.keys(p.mem).find(k=>Y.RECALL[k]&&!p.mem['_'+k]&&p.memDay<A.S.day);
  if(rc){const t=Y.RECALL[rc][p.mem[rc]];o.push([r.id,t]);p.mem['_'+rc]=1;(F.memo.log??=[]).push({w:r.id,d:A.S.day,how:'at the table',t,why:`what you answered when ${r.n} asked: “${Y.QUEST.find(q=>q.id==rc)?.t}” (day ${p.memD?.[rc]??p.memDay})`})}else if(Y.COUNT2[times(r.id)+1])o.push([r.id,bit(Y.COUNT2[times(r.id)+1],n)]);else{const t=remember(r.id,'at the table');o.push([r.id,t||bit(words(r,'food'),n,'f')])}
  if(b){const key=ids.slice().sort().join(),I=Y.DUET.map((d,i)=>[d,i]).filter(([d,i])=>!used[i]&&A.said.H.never(d.l.reduce((a,q)=>q[1].length>a.length?q[1]:a,''))&&(!d.if||d.if.every(q=>ids.includes(q)))),q=I.find(([d])=>d.if)||I[Math.floor(dice('du',n)*I.length)];if(q){used[q[1]]=1;for(const l of q[0].l)A.said.H.mark(l[1]);const x=q[0].if||ids;for(const[w,t]of q[0].l)o.push([w=='a'?x[0]:x[1],t])}else o.push([b.id,remember(b.id,'at the table')||bit(words(b,'small'),n)])}
  for(const t of K.truth(ids).slice(0,b?1:2))o.push([ids[(o.length+1)%ids.length],t]);
  const free=Y.QUEST.filter(q=>!Object.values(F.p).some(p=>p.mem?.[q.id])&&A.said.H.never(q.t)),Q=one(free.length?free:[null],r.id,A.S.day);/* each question is asked by one friend, once in a life */if(Q)o.push(['?',Q,r.id]);else{const z=L.at(-1);o.push([z.id,bit(words(z,'friend'),n,'z')||bit(words(z,'small'),n,'y')])}return o.filter(q=>q[1])} // nothing new to say: then nobody says it
// something this friend has kept of you (js/more/friends_memory.js), or ''
export const remember=(id,how)=>K.remember?.(id,how)||'';
async function supper(m){const L=here(m).filter(g=>body(g.id)),B=Object.fromEntries(L.map(g=>[g.id,body(g.id)])),R=L.map(g=>by(g.id)),P=A.P,c=PD().center(m.k),S=A.S,first=B[L[0]?.id];if(!first||!c){m.on=0;return}A.busy=true;for(const p of Object.values(B))p.hush=1;
  try{const s=place(c,min(2,L.length));await A.fade(async()=>{P.o.x=s.x;P.o.z=s.z;A.settleOn(P);P.root.rotation.y=s.ry;P.pose='sit';P.now=1;for(const g of L){const p=B[g.id];if(p.path&&p.q){p.path=null;p.o.x=p.q.x;p.o.z=p.q.z;p.root.rotation.y=p.q.ry;p.now=1}p.pose=p.q?.sit?'sit':'idle';p.over='sip'}A.open_();A.face(first,1);P.pose='sit'});
    const speak=(id,t)=>A.say(by(id)?.n||'',t,false,B[id]||first),dish=Y.MENU(A.hr()).filter(d=>d[1]*(L.length+1)<=max(S.money,8));A.cutTo(null);const f=await A.ask((dish.length?dish:[['Plain water. It’s free here',0]]).map(d=>({t:$c([0,". ",1],d[0],d[1]?A.rm(d[1]):''),d})));A.apply({hunger:18+f.d[1]*3});P.pose='sit';
    for(const q of evening(m,R)){if(q[0]=='?'){const Q=q[1];await speak(q[2],Q.t);const a=await A.ask(Q.a);if(Q.id)for(const r of R){const p=F.p[r.id]??={};(p.mem??={})[Q.id]=a.v;p.memDay=(p.memD??={})[Q.id]=S.day}await speak(q[2],a.r)}else await speak(...q)}
    const all=Math.round(f.d[1]*(L.length+1)*2)/2,r=R[0],p=F.p[r.id]??={};
    if(!all);else if(!p.owe&&(r.tr?.thrift||50)<62&&trust(r.id)>24&&dice('bill',m.id)<.5){p.owe=1;await speak(r.id,one(Y.BILL.mine,m.id))}
    else{const a=await A.ask([{t: $t`Pay for everybody. ${A.rm(all)}`,k:'me',c:all},{t: $t`Everybody pays their own. ${A.rm(f.d[1])}`,k:'split',c:f.d[1]},...(p.owe&&S.money>=f.d[1]?[]:[{t: $t`Let ${r.n} pay`,k:'he',c:0}])].map(a=>a.c?{...a,fx:{money:-a.c}}:a));if(a.c){A.apply({money:-a.c});K.pay(a.c,$c(["A meal with ",0],names(m)))}if(a.k!='split')for(const r of R)(F.p[r.id]??={}).pay=[a.k,S.day];if(a.k=='me'){p.owe=0;for(const r of R)warm(r.id,3);await speak(r.id,one(Y.BILL.yours,m.id))}else if(a.k=='split')await speak(r.id,one(Y.BILL.split,m.id));else{p.owe=1;warm(r.id,-1);await speak(r.id,one(Y.PAYS,m.id))}}
    A.apply({social:26,mood:14,energy:4})}
  finally{const x=c.x+sin(c.ry+PI)*2,z=c.z+cos(c.ry+PI)*2;for(const p of Object.values(B)){p.hush=0;p.over=null}A.close_();A.busy=false;P.o.x=x;P.o.z=z;W.collide(P.o,.4);A.pass(45)}
  L.forEach((g,i)=>{warm(g.id,6);const q=same(g.id);if(q){q.food=S.day;q.rem=[...(q.rem||[]).filter(x=>x.k!='ate'),{k:'ate',v:'',d:S.day}].slice(-4)}K.murmur(B[g.id],bit(words(by(g.id),'bye'),m.id),i*5)});if(L.length>1)F.three=(F.three||0)+1;leave(m,'good');A.save()}
// ---------- walking with you ----------
export function go(m){m.on=1;cur=m;m.end=A.abs()+170;for(const g of here(m))if(body(g.id))follow(m,g);const g=here(m).find(g=>body(g.id)),r=g&&by(g.id);if(g)K.murmur(body(g.id),m.what=='hills'?'Where did you park the car?':remember(g.id,'on the way')||bit(words(r,'small'),m.id));if(m.what=='hills'&&!m.saw&&!m.pd){m.pd=1;K.note({...m,t:A.abs()+60,at:PLACES.lang.at,n:PLACES.lang.n})}A.save()}
function follow(m,g){const p=body(g.id);if(!p||p.w)return;p.hush=1;p.w={old:p.tick,m,g};g.w=1;p.over=null;p.pose='idle';p.path=null;p.tick=dt=>step(p,min(dt,.1))}
function unfollow(g){const p=body(g.id);g.w=0;if(!p?.w)return;p.tick=p.w.old;p.w=null;p.hush=0;p.root.visible=true;p.want=null;p.q=p.q||{x:p.o.x,z:p.o.z,ry:p.root.rotation.y};A.lookAt?.(p,null)}
const SIDE=[[.95,-.2],[-.95,-.25],[0,-1.25]];
function step(p,dt){const{m,g}=p.w,P=A.P,o=p.o,r=p.root,car=A.car;if(p.talking){A.settleOn(p,dt);A.animate(p,dt,0);return}
  if(car){r.visible=false;o.x=car.x;o.z=car.z;p.inCar=1;return}if(p.inCar){p.inCar=0;const n=m.g.indexOf(g),q=P.root.rotation.y;o.x=P.o.x+cos(q)*(1.6+n*.7);o.z=P.o.z-sin(q)*(1.6+n*.7);W.collide(o,.35);r.visible=true}
  const s=SIDE[m.g.filter(q=>q.w).indexOf(g)]||SIDE[2],y=P.root.rotation.y,q={x:P.o.x+cos(y)*s[0]+sin(y)*s[1],z:P.o.z-sin(y)*s[0]+cos(y)*s[1]};W.collide(q,.3);const dx=q.x-o.x,dz=q.z-o.z,d=hypot(dx,dz),e=D(o,P.o),x0=o.x,z0=o.z;
  if(d>(p.on?.18:.75)){p.on=1;const v=min(d*1.7+.4,e>8?6:(P.sp||0)>3?5.6:max(1.2,(P.sp||0)*1.25)),k=min(d,v*dt);o.x+=dx/d*k;o.z+=dz/d*k;W.collide(o,.28);r.rotation.y+=wrap(atan2(dx,dz)-r.rotation.y)*min(1,dt*7);const mv=hypot(o.x-x0,o.z-z0);p.st=mv<k*.35?(p.st||0)+dt:0;if((p.st>1.6||e>24)&&(e>9||p.st>4)&&!seen(o.x,o.z))for(const f of[3.2,2.2,4.5]){const t={x:P.o.x-sin(y)*f,z:P.o.z-cos(y)*f};if(!W.collide({...t},.35)&&!seen(t.x,t.z)){o.x=t.x;o.z=t.z;p.st=0;break}}}
  else{p.on=0;r.rotation.y+=wrap(((P.sp||0)<.2?atan2(P.o.x-o.x,P.o.z-o.z):y)-r.rotation.y)*min(1,dt*3)}
  const v=hypot(o.x-x0,o.z-z0)/max(dt,1e-3);p.go=(p.go??v)+(v-(p.go??v))*min(1,dt*8);A.settleOn(p,dt);if(!p.over)p.pose='idle';A.animate(p,dt,p.go<.05?0:p.go);A.lookAt?.(p,(P.sp||0)<.3?P:null)}
let talkT=9,still=0;function walkTick(dt){const m=cur;if(!m||m.over||!m.on||m.set||A.mode!='play'||A.busy)return;const G=here(m),P=A.P,now=A.abs();if(A.inside){for(const g of G)g.w=0;return}
  for(const g of G)if(!g.w&&!A.car)follow(m,g);const L=G.map(g=>body(g.id)).filter(p=>p?.w);if(!L.length){if(now>m.end)leave(m,'good');return}if(!A.car&&L.every(p=>D(p.o,P.o)>75)){say(G[0].id,one(Y.LOST,m.id));return leave(m,'lost')}
  m.at=[L[0].o.x,L[0].o.z];for(const p of L){const s=slots.get(p.rec.id);if(s){s.at=[p.o.x,p.o.z];s.n=$c(["with you, ",0],street(p.o))}}
  still=(P.sp||0)<.2?still+dt:0;talkT-=dt;const p=L[Math.floor(dice('w',m.id,now|0)*L.length)];
  if(m.what=='hills'&&!m.saw&&!A.car&&hypot(P.o.x-PLACES.lang.at[0],P.o.z-PLACES.lang.at[1])<70){m.saw=1;if(F.go?.m==m.id)F.go=null;return void hills(m,L)}
  if(talkT<0){talkT=(A.car?13:15)+dice('t',now|0)*9;const x=(A.car?Y.CAR:K.road(still)).filter(t=>!(m.x??=[]).includes(t));if(x.length){const t=bit(x,m.id,now|0);if(t){m.x.push(t);K.murmur(p,t)}}}
  const b=!A.car&&busy(p.rec,now+5,10);if(b||now>m.end&&!A.car){for(const q of L)warm(q.rec.id,5);K.murmur(p,b?bit(['I have to go to work. Don’t go walking without me tomorrow. Okay, you can.','I have to go to work. I’d like to stay, but I need the money.','I have to go to work.','I have to run, my shift is starting.'],m.id):bit(words(p.rec,'bye'),m.id));A.apply({social:18,mood:10});leave(m,'good');A.save()}}
async function hills(m,L){const p=L[0],r=p.rec;A.busy=true;A.open_();A.face(p);try{const again=!A.said.H.never(Y.HILLS[0][1]);if(again)for(let i=0;i<2;i++){const t=(!i&&remember(r.id,'at the hills'))||bit(Y.HILLS2,m.id,i);if(t)await A.say(r.n,t,false,p)}else for(const q of Y.HILLS)if(q[0]=='ask'){const a=await A.ask(q[1]);await A.say(r.n,a.r,false,p)}else await A.say(r.n,A.said.H.mark(q[1]),false,p);if(Y.VIEW[r.id]&&A.said.H.never(Y.VIEW[r.id])&&A.said.H.mark(Y.VIEW[r.id]))await A.say(r.n,Y.VIEW[r.id],false,p);A.apply({mood:16,social:16})}finally{A.close_();A.busy=false}for(const q of L)warm(q.rec.id,6,'drove {me} out to see the hills');F.hills=(F.hills||0)+1}
// a word in between: where to, eat, or goodbye
async function together(m,p){const r=p.rec,n=m.id+'.'+(m.c=(m.c||0)+1);let k='';A.busy=true;p.talking=true;A.open_();A.face(p);try{await A.say(r.n,bit(words(r,m.c%2?'small':'friend'),n)||bit(words(r,'small'),n)||'Hm?',false,p);k=(await A.ask([{t:'“What’s new in town?”',k:'news'},{t:'“Let’s sit down somewhere and eat.”',k:'eat'},{t:'“Let’s walk a bit more.”',k:'on'},{t:'“I have to go.”',k:'bye'}])).k;if(k=='news')for(const t of[...K.truth(m.g.map(g=>g.id)).slice(0,1),bit(r.gossip||[],n)||'Nothing new.'])await A.say(r.n,t,false,p);if(k=='bye')await A.say(r.n,bit(words(r,'bye'),n)||'Okay, bye.',false,p)}finally{A.close_();A.busy=false;p.talking=false}
  touch(r.id);if(k=='bye'){for(const g of here(m))warm(g.id,5);A.apply({social:18,mood:10});leave(m,'good')}
  else if(k=='eat'){const G=here(m);for(const g of G)if(g.w)unfollow(g);cur=null;Object.assign(m,{what:'supper',here:1,on:0,k:null,t:A.abs()+1,t0:null,near:0});for(const g of G.slice(0,2)){g.st='way';g.eta=A.abs()+20;g.say=g.eta;g.said=1;mount(m,g)}K.toast( $t`${names({g:G.map(g=>({...g,st:'here'}))})} will be waiting at ${m.n}.`)}}
export function left(){const m=cur;if(m&&m.on&&!m.set){m.k=null;m.here=1;const w=m.what;m.what='walk';for(const g of here(m)){g.eta=A.abs();mount(m,g)}m.what=w}}
