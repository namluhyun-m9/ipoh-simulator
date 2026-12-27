// The grandmother when no scene asks for her: a few words in the shop, a slow walk with the stick, a visit at her bed in the hospital, above the shop or in your own room. Everything is offered once, nothing is asked for.
// Where she is: granAt in js/road.js. What she says: gran_words.js. MORE.gran.talk(person), .stick(person), .here() = she, when she lies in your room.
import * as T from 'three';
import {kit} from '../interior.js';import {has,granAt,habit} from '../road.js';import {WARD,BED,lying} from '../road/gran2.js';import * as W from './gran_words.js';
const {sin,cos,PI,min,max,hypot,atan2}=Math,wrap=a=>atan2(sin(a),cos(a)),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),m4=new T.Matrix4,hp=V(),up=V(0,1,0),dv=V();
let A,X=null,B=null,sat=null,busy=0,tick2=0;const S=()=>A.S,M=()=>A.more.MORE,P=()=>A.P,nm=()=>A.CAST.gran.n(S()),mem=()=>S().more.gran??={},at=()=>granAt(S()),D=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const ctx=()=>({h:A.hr(),rain:A.sky.st.rain>.1,d:S().day,w:S().cal?.w??0,has:has(S()),back:at()=='back',stick:S().day>9});
const pick=L=>{const c=ctx(),q=L.filter(l=>typeof l=='string'||l[0](c)).map(l=>typeof l=='string'?l:l[1]);return A.said.H.pick(q,{any:1})};
const voice=t=>{const e=A.$('heard');if(!e)return;e.classList.remove('on','own');void e.offsetWidth;e.innerHTML= $t`<b>${A.esc(nm())}</b> `+A.esc(t);e.classList.add('on')};
// ---------- the stick ----------
// a bent handle, a dark shaft, a rubber foot; the top follows the hand, the foot stands still on the ground until the next step
const canes=[],LEN=.80;
const cane=()=>{const g=new T.Group();g.add(...kit(k=>{k.cy('wood',0x5a3320,0,.03,0,.0105,LEN-.09,.0085);k.tu('wood',0x5a3320,[[0,LEN-.07,0],[0,LEN-.015,-.004],[0,LEN+.012,-.035],[0,LEN+.004,-.075],[0,LEN-.03,-.098]],.0115,8);k.cy('matte',0x2a2826,0,0,0,.0155,.036,.012);k.cy('shine',0xb9a25c,0,LEN-.125,0,.0112,.014,.0112)}));return g};
export function stick(p){if(canes.some(c=>c.p===p))return;const g=cane();p.over='cane';canes.push({p,g,x:null,z:0,k:1});p.root.parent?.add(g)}
export function unstick(p){const i=canes.findIndex(c=>c.p===p);if(i<0)return;canes[i].g.removeFromParent();canes[i].g.traverse(o=>o.geometry?.dispose());canes.splice(i,1);if(p.over=='cane')p.over=null}
function walkCanes(dt){for(const c of[...canes]){const p=c.p,R=p.root,par=R.parent;if(!par){unstick(p);continue}if(c.g.parent!==par)par.add(c.g);const y=R.rotation.y,sit=p.pose=='sit',f=sit?.40:.27,s=sit?-.28:-.25,q=R.position,wx=q.x+sin(y)*f+cos(y)*s,wz=q.z+cos(y)*f-sin(y)*s;
  if(c.x===null||hypot(wx-c.x,wz-c.z)>1.2){c.x=wx;c.z=wz;c.k=1}
  if(c.k>=1&&hypot(wx-c.x,wz-c.z)>(sit?.08:.2)){c.k=0;c.ox=c.x;c.oz=c.z}if(c.k<1){c.k=min(1,c.k+dt*3.2);const e=c.k*c.k*(3-2*c.k),l=sit?0:.12;c.x=c.ox+(wx+sin(y)*l-c.ox)*e;c.z=c.oz+(wz+cos(y)*l-c.oz)*e}
  const gy=par===A.scene?A.W.groundY(c.x,c.z,q.y):q.y,h=c.k<1?sin(c.k*PI)*.05:0;A.grip(p,'R',m4);hp.setFromMatrixPosition(m4);par.worldToLocal?.(hp);c.g.position.set(c.x,gy+h,c.z);dv.copy(hp).sub(c.g.position);p.cy=LEN*.985;p.cz=.20;const l=dv.length();if(l<.4)continue;c.g.quaternion.setFromUnitVectors(up,dv.divideScalar(l)).multiply(new T.Quaternion().setFromAxisAngle(up,y));c.g.scale.y=max(.88,min(1.12,l/LEN))}}
// ---------- a few words ----------
export async function talk(p){if(A.busy||busy)return;busy=1;A.busy=true;let go=0;const was=p.pose,b=at()=='back';try{A.open_();A.face(p);p.speak=true;await A.say(nm(),pick(b?W.BACK:W.TALK),false,p);
  const c=await A.ask([{t:'“Have you eaten?”',m:'warm',k:1},{t:'Stay with her a minute.',m:'quiet',k:2},{t:'“I have to go.”',m:'practical',k:3},...may()?[{t:'“Come, let’s walk a little.”',m:'playful',k:4}]:[]]);if(c.k==4){go=1;return}await A.say('',pick(c.k==1?W.EATEN:c.k==2?(b?W.BACKMIN:W.MINUTE):W.GO),true);
  const m=mem(),n=m.talk!=S().day;m.talk=S().day;A.apply({social:n?8:3,mood:n?5:1});if(n)S().rel.gran=min(100,S().rel.gran+1);if(c.k==2){A.pass(12);habit(S(),'sat_gran_n')}else A.pass(4)}
  finally{p.speak=false;p.pose=was;A.close_();A.busy=false;busy=0;if(go)void start()}}
// ---------- she got up again: a chair in front of the counter ----------
async function sitDown(I){sat=null;if(!I.b?.fam||at()!='back'||A.hr()<6||A.hr()>=21)return;await I.ready;if(A.inside!==I)return;const w=I.people.find(p=>p.pose=='work'),c=w?w.root.position:{x:0,z:-I.D/2+1},free=I.acts.filter(a=>a.t=='sit'&&a.seat&&!I.people.some(p=>p.pose=='sit'&&hypot(p.root.position.x-a.seat[0],p.root.position.z-a.seat[1])<.5)).sort((a,b)=>hypot(a.seat[0]-c.x,a.seat[1]-c.z)-hypot(b.seat[0]-c.x,b.seat[1]-c.z))[0];if(!free)return;
  // sideways on the chair, towards the side with more floor: so the stick has room, and she sees who comes in
  const[x,z,r0]=free.seat,off=r=>{const q={x:x+sin(r)*.6,z:z+cos(r)*.6},a=q.x,b=q.z;I.collide(q,.2);return hypot(q.x-a,q.z-b)-cos(r)*.05},r=off(r0+PI/2)<off(r0-PI/2)?r0+PI/2:r0-PI/2,p=await I.put(A.CAST.gran.l(S()),x,z,r,'sit');if(A.inside!==I)return;I.acts.splice(I.acts.indexOf(free),1);p.eye=P();sat=p}
// ---------- the walk ----------
// She goes at her own speed on your right hand; you slow down by yourself while you are beside her, and are free to leave at any time.
const cool=()=>{const h=A.hr();return h>=6.5&&h<11||h>=16.8&&h<19.7},may=()=>S().day>=6&&['shop','back'].includes(at())&&mem().walk!=S().day&&cool()&&!ctx().rain&&!X&&!S().flags.left&&!(S().need.energy<8);
async function start(){if(busy||A.busy)return;busy=1;try{const o=A.SP.shop;if(A.inside){await A.leave();sat=null}const p=A.afoot(await A.makePerson(A.CAST.gran.l(S()),false)),q=P(),y=q.root.rotation.y;p.o={x:q.o.x-cos(y)*.75,z:q.o.z+sin(y)*.75};A.W.collide(p.o,.28);if(D(p.o,q.o)<.5){p.o.x=q.o.x+cos(y)*.75;p.o.z=q.o.z-sin(y)*.75;A.W.collide(p.o,.28)}
  A.settleOn(p);p.root.rotation.y=y;p.pose='idle';p.v0=0;p.turn=y;p.bare=1;A.scene.add(p.root);A.extras.push(p);stick(p);X={p,o:{x:o.x,z:o.z},len:0,t:0,next:9,n:0,st:'out',far:0,arm:0};mem().walk=S().day;voice(pick(W.START))}finally{busy=0}}
function end(){if(!X)return;const p=X.p;unstick(p);p.root.removeFromParent();const i=A.extras.indexOf(p);if(i>=0)A.extras.splice(i,1);X=null}
async function home(){const x=X;if(!x||busy)return;busy=1;x.st='in';try{A.busy=true;await A.fade(async()=>{end()});A.open_();await A.say('',pick(W.HOME),true);A.close_();habit(S(),'walk_gran_n');S().rel.gran=min(100,S().rel.gran+2);A.apply({mood:9,social:10,energy:-2});A.save?.()}finally{A.close_();A.busy=false;busy=0}}
function walk(dt){const p=X.p,q=P(),o=p.o,d=D(o,q.o);if(A.inside||A.car){if(d<9||A.inside?.b?.fam){S().rel.gran=min(100,S().rel.gran+1);A.apply({mood:5,social:6})}end();return}if(A.busy)return;X.t+=dt;if(dt>0){const u=X.qx===undefined?0:min(2,hypot(q.o.x-X.qx,q.o.z-X.qz)/dt);X.pv=(X.pv||0)+(u-(X.pv||0))*min(1,dt*5);X.qx=q.o.x;X.qz=q.o.z}
  const r=q.root.rotation.y,near=d<3.4;if(near&&!q.fast)q.pace=min(q.pace||1,.46);
  // beside you, on your right; when the walls leave no room she comes behind
  const s=X.arm?-.5:-.68;let tx=q.o.x+cos(r)*s-sin(r)*.12,tz=q.o.z-sin(r)*s-cos(r)*.12;const w={x:tx,z:tz};A.W.collide(w,.26);if(hypot(w.x-tx,w.z-tz)>.25){tx=q.o.x-sin(r)*.85;tz=q.o.z-cos(r)*.85}
  const e=hypot(tx-o.x,tz-o.z);let v=e<(p.v0>.1?.12:.5)?0:min(.95,max(.35,X.pv*.97*max(0,cos(atan2(tx-o.x,tz-o.z)-r))+e*1.1));if(X.rest>0){X.rest-=dt;v=0}p.v0+=(v-p.v0)*min(1,dt*4);if(p.v0<.02)p.v0=0;
  if(p.v0>0){const h=atan2(tx-o.x,tz-o.z);p.turn+=wrap(h-p.turn)*min(1,dt*4);const k=max(.2,cos(wrap(h-p.turn))),x=o.x,z=o.z;o.x+=sin(p.turn)*p.v0*k*dt;o.z+=cos(p.turn)*p.v0*k*dt;A.W.collide(o,.24);const g=hypot(o.x-x,o.z-z);X.len+=min(g,p.v0*dt)}else{const h=d>2.4?atan2(q.o.x-o.x,q.o.z-o.z):r;p.turn+=wrap(h-p.turn)*min(1,dt*1.6)}
  p.root.rotation.y=p.turn;p.spd=p.v0;A.settleOn(p,dt);p.eye=near&&(p.v0<.1||X.t%11<3.5)?q:null;
  if((X.next-=dt)<0){X.next=13+(X.n%3)*3;if(d>6.5){if(!X.ah||X.t-X.ah>45){X.ah=X.t;voice(pick(W.AHEAD))}}else if(near){X.n++;if(X.len>22&&!X.arm){X.arm=1;voice(pick(W.ARM))}else if(X.len>55&&X.st=='out'){X.st='back';X.rest=3;voice(pick(W.TURN))}else if(X.n<9&&X.len>4){if(X.n%4==3)X.rest=4;voice(pick(W.WALK))}}}
  if(X.st=='out'&&X.len>25&&D(o,X.o)<5||X.st=='back'&&D(o,X.o)<5){void home();return}
  X.far=d>14?X.far+dt:0;if(X.far>30||d>70){voice(W.LOST);mem().lost=S().day;end()}}
// ---------- at her bed ----------
const bowls=h=>h?.bowlOf,day1=k=>{const m=mem(),q=m.v??={};if(q.d!=S().day){m.v={d:S().day};return day1(k)}const n=!q[k];q[k]=1;return n};
// one visit: she says something, you do what you like, up to four things, then you go. say(name,text,narrator), look('wide'|'her'|'both')
async function sitWith({say,look,ask,she,bowl,news,nap}){const w=at()=='away'?'hosp':at(),me=P();let n=0,ate=0,read=0,held=0;
  look('wide');await say('',nap?pick(W.HELLO.nap):pick(W.HELLO[w]||W.HELLO.above),true);
  for(;n<4;n++){const L=[];if(!nap&&!ate&&day1Free('meal'))L.push({t:w=='up'?'Bring her the porridge.':'Feed her the porridge.',m:'warm',k:'meal'});if(!nap&&!read)L.push({t:'Read her the newspaper.',m:'playful',k:'read'});if(w=='up'&&!L.up&&day1Free('steps'))L.push({t:'“Let’s walk ten steps, to the window.”',m:'bold',k:'steps'});if(!held)L.push({t:'Hold her hand.',m:'quiet',k:'hand'});L.push({t:n?'Leave quietly.':'Just look in, then go.',m:'practical',k:'go'});
    const c=await ask(L.slice(0,5));if(c.k=='go')break;day1(c.k);
    if(c.k=='meal'){ate=1;if(ctx().h<21){const un=bowl();look('both');await say(nm(),pick(w=='up'?W.MEAL.up:W.MEAL.a));if(w!='up'){A.gesture(me,'give');await A.wait(900);await say(nm(),pick(W.MEAL.b));A.gesture(me,'give');await A.wait(700)}await say('',pick(W.MEAL.z),true);un();S().rel.gran=min(100,S().rel.gran+1);A.apply({mood:3})}A.pass(20)}
    else if(c.k=='read'){read=1;const un=news();look('both');await say('',pick(W.READ),true);un();A.pass(12)}
    else if(c.k=='steps'){look('wide');await say('',pick(W.STEPS),true);A.pass(8)}
    else{held=1;look('her');A.gesture(me,'give');if(!nap)she.eye=me;await say('',pick(nap?W.STAY:W.HAND),true);A.pass(15)}}
  look('wide');if(!nap&&n)await say('',pick(W.NIGHT),true);habit(S(),'visit_gran_n');const m=mem(),f=m.visit!=S().day;m.visit=S().day;if(f&&n){S().rel.gran=min(100,S().rel.gran+2);A.apply({mood:6,social:8})}else A.apply({social:3})}
const day1Free=k=>{const q=mem().v;return!q||q.d!=S().day||!q[k]};
// the newspaper: two leaves held open between the hands
const paper=()=>{const g=new T.Group();g.add(...kit(k=>{for(const s of[-1,1])k.tilt(s*.135,0,0,0,s*.22,0,()=>{k.bx('matte',0xe9e5d8,0,-.18,0,.27,.37,.003,0,0);k.bx('matte',0x8f8b80,0,.13,.0025,.22,.03,.001,0,0);for(let i=0;i<9;i++)for(const c of[-.06,.06])k.bx('matte',0xb9b5a8,c,.10-i*.028,.0025,.10,.012,.001,0,0);k.bx('matte',0x8f8b80,0,.13,-.0025,.22,.03,.001,0,0)})}));return g};
const tools=(sc,me)=>({bowl(){const h=M().health,b=h&&bowls(h);if(!b||!B)return()=>0;const g=B();sc.add(g);b.p=me;b.g=g;return()=>{b.p=null;b.g=null;sc.remove(g)}},
  news(){const g=paper(),y=me.root.rotation.y,q=me.root.position,was=me.over;g.position.set(q.x+sin(y)*.47,q.y+(me.seat||.45)+.34,q.z+cos(y)*.47);g.rotation.set(-.55,y+PI,0,'YXZ');sc.add(g);me.over='carry';me.wide=.5;return()=>{sc.remove(g);me.over=was;me.wide=undefined}}});
async function visit(){if(busy||A.busy)return;busy=1;const w=at(),ward=w=='hosp'||w=='away',sitting=w=='up',b=ward?WARD:BED,H=A.hr(),nap=!sitting&&(H>=13&&H<14.5||H>=20.5);
  try{await A.Tales.setFor(b.in);const st=sitting?{me:[-.02,-1.45,-PI/2,'sit'],gran:[-1.02,-1.45,PI/2,'sit']}:b.stage;
    const n={...b,mode:b.mode,t:nap?'She’s asleep':'A chair by her bed',stage:st,cam:sitting?{wide:[[.95,1.55,.35],[-.75,.85,-1.5],46],her:[[-.10,1.32,-.75],[-1.0,1.02,-1.5],38],both:[[.55,1.45,-.35],[-.65,.85,-1.5],46]}:b.cam,first:'wide',l:()=>[],c:[],
      prep:c=>{const g=c.A.gran;if(sitting){g.seat=.58;g.now=1;/* her stick hangs over the end of the bed: js/sets/chapters.js */g.eye=c.P;const m=c.P.root.position;c.make(k=>k.stool(0x2a5a9a),m.x,0,m.z)}else ward?lying(-4.4,.62,.4,PI/2,0x6a9aa8,nap)(c):lying(-1.4,.58,-1.75,0,0xb9c9c2,nap)(c)},
      game:async c=>{const g=c.A.gran;await sitWith({she:g,nap,ask:L=>A.ask(L),look:k=>c.view(k),say:(who,t,nar)=>A.say(who,t,nar,null),...tools(c.room.scene,P())})}};
    await A.Tales.play({id:'gran',main:1,t:{n:nm()},n,r:{}})}finally{busy=0;const h=M().health,q=h&&bowls(h);if(q)q.p=null}}
// ---------- in your own room ----------
// The bed with the handle came on a lorry, and stands where there is room for it and for a stool; yours stays yours.
let R0=null;const pt=(b,x,z)=>{const c=cos(b.r),n=sin(b.r);return[b.x+x*c+z*n,b.z-x*n+z*c]};
function room(I){const o={x:0,z:0},ok=(x,z,r=.3)=>{o.x=x;o.z=z;I.collide(o,r);return hypot(o.x-x,o.z-z)<.01},Xh=I.W/2,Zh=I.D/2;let best=null,bs=-1e9;for(let x=-Xh+.6;x<=Xh-.6;x+=.2)for(let z=-Zh+.6;z<=Zh-1.6;z+=.2)for(const r of[0,PI/2,-PI/2,PI])for(const s of[1,-1]){const b={x,z,r,s,w:.9,h:.52};let good=true;for(const u of[-.2,.2])for(const v of[-.75,-.25,.25,.75])if(good&&!ok(...pt(b,u,v)))good=false;if(!good)continue;for(const v of[-.35,.25])if(good&&!ok(...pt(b,s*.95,v),.24))good=false;if(!good)continue;for(const a of I.acts)if(hypot(a.x-x,a.z-z)<(a.t=='exit'?2.1:.9))good=false;if(!good||hypot(P().o.x-x,P().o.z-z)<1.5)continue;
    const wall=(u,v)=>{const q=pt(b,u,v);return min(Xh-Math.abs(q[0]),Zh-Math.abs(q[1]))},sc=-wall(0,-.95)*3-wall(-s*.45,0)*1.5;if(sc>bs){bs=sc;best=b}}return best}
async function atHome(I){R0=null;if(at()!='home')return;await I.ready;if(A.inside!==I)return;const b=room(I);if(!b){console.warn('gran: no room for a bed');return}const g=new T.Group();g.add(...kit(k=>{k.bx('steel',0xb8c0c2,0,.34,0,.9,.05,1.95);for(const s of[-1,1]){for(const q of[-1,1]){k.cy('steel',0xa8b0b2,s*.4,.05,q*.86,.018,.3);k.ball('matte',0x3a3a3a,s*.4,.04,q*.86,.04)}k.bx('steel',0xc4cacc,0,.34,s*.99,.9,s<0?.62:.42,.03,0,.01)}k.bx('cloth',0xe8ece8,0,.39,0,.88,.13,1.9,0,.05);k.bx('cloth',0xf2f4f0,0,.51,-.70,.6,.11,.36,0,.05);k.bx('cloth',0x8a9a6a,0,.50,.45,.86,.41,1.07,0,.14);k.bx('cloth',0xf2efe6,0,.52,-.12,.84,.25,.12,0,.05);
    const e=b.s*.95;k.at(e,0,-.05,0,()=>k.stool(0x2a5a9a));}));g.position.set(b.x,0,b.z);g.rotation.y=b.r;I.scene.add(g);I.solid?.push([b.x,b.z,.95,2.05,b.r]);
  const p=await I.put(A.CAST.gran.l(S()),b.x,b.z,b.r,'sleep');if(A.inside!==I)return;p.seat=b.h;p.now=1;p.awake=true;p.eye=P();p.root.position.set(b.x,0,b.z);const h=A.hr(),q=pt(b,b.s*.95,0);R0={I,p,b,q,nap:h<6||h>=21||h>=13&&h<14.5};if(R0.nap){p.awake=false;p.eye=null}}
const look=k=>{const{b,I}=R0,lim=(x,z)=>{const q=pt(b,x,z);return[max(-I.W/2+.25,min(I.W/2-.25,q[0])),max(-I.D/2+.25,min(I.D/2-.25,q[1]))]},s=b.s,K={wide:[1.75,1.55,1.5,.35,-.25,44],her:[.75,1.30,.05,.05,-.72,40],both:[1.7,1.45,.95,.3,-.45,48]}[k],c=lim(s*K[0],K[2]),l=pt(b,s*K[3],K[4]);A.shot({t:0,dur:12,focus:2,last:1,fn:()=>{A.cam.position.set(c[0],K[1],c[1]);A.cam.lookAt(l[0],b.h+(k=='her'?.18:.32),l[1]);A.lens(A.fovFor(K[5]))}})};
// you on the stool beside her; the way back stands you up where the stool leaves room
function onStool(){const p=P(),{q,b}=R0;sv={x:p.o.x,z:p.o.z,r:p.root.rotation.y};p.o.x=q[0];p.o.z=q[1];p.root.position.set(q[0],0,q[1]);p.root.rotation.y=b.r-b.s*PI/2;p.pose='sit';p.seat=.45;p.now=1;R0.p.awake=true;R0.p.eye=p;look('wide')}let sv=null;
function offStool(){const p=P();A.shot(null);A.lens(A.fovFor(56));if(sv){p.o.x=sv.x;p.o.z=sv.z;p.root.position.set(sv.x,0,sv.z);p.root.rotation.y=sv.r}sv=null;p.pose='idle';p.now=1}
export const here=()=>R0&&A.inside===R0.I?{p:R0.p,begin:onStool,end:offStool}:null;
async function homeVisit(){if(busy||A.busy||!here())return;busy=1;A.busy=true;try{await A.fade(async()=>{onStool();if(R0.nap)R0.p.awake=false});A.open_();await sitWith({she:R0.p,nap:R0.nap,ask:L=>A.ask(L),look,say:(who,t,nar)=>A.say(who,t,nar,null),...tools(R0.I.scene,P())})}catch(e){console.warn('gran',e)}finally{A.close_();await A.fade(async()=>offStool());A.busy=false;busy=0;const h=M().health,q=h&&bowls(h);if(q)q.p=null}}
// ---------- the feature ----------
const hours=()=>{const h=A.hr();return at()=='hosp'||at()=='away'?h>=8&&h<21:h>=6&&h<22.5};
export default {name:'gran',init(api){A=api;if(window.__g)window.__g.gran=this;import('./health.js').then(m=>B=m.BOWL).catch(()=>0)},talk,stick,unstick,here,start,visit,get walk(){return X},get bed(){return R0},homeVisit,
  entered(){const I=A.inside;sat=null;R0=null;if(!I)return;const e=x=>console.warn('gran',x);sitDown(I).then(()=>sat&&stick(sat)).catch(e);if(I.name=='Your home'||I.b?.n=='Your home')atHome(I).catch(e)},
  left(){R0=null;sat=null},
  tick(dt){if(!A.P)return;if(X){try{walk(dt)}catch(e){console.warn('gran walk',e);end()}}if(canes.length)walkCanes(dt)},
  key(c){if(c!='KeyG'||busy||A.busy)return false;const r=this.near(A.P.o);if(!r)return false;r[2]();return true},
  near(o){if(busy||A.car||S().end)return null;const I=A.inside,w=at();
    if(I){if(sat&&I.b?.fam&&D(sat.root.position,o)<1.9)return['G', $t`Talk to ${nm()}`,()=>talk(sat),{first:1}];if(I.b?.fam&&may())return['G', $t`Walk a little with ${nm()}`,start];if(here()&&hypot(R0.p.root.position.x-o.x,R0.p.root.position.z-o.z)<2.1)return['G', $t`Sit with ${nm()}`,homeVisit,{first:1}];return null}
    if(X)return null;const s=A.SP.shop,c=A.SP.clinic;
    if(hypot(s.x-o.x,s.z-o.z)<4.5){if(may())return['G', $t`Walk a little with ${nm()}`,start];if((w=='above'||w=='up')&&hours())return['G', $t`Go up and sit with ${nm()}`,visit]}
    if((w=='hosp'||w=='away')&&c&&hypot(c.x-o.x,c.z-o.z)<6&&hours())return['G', $t`Go up to the ward, and sit with ${nm()}`,visit];return null}};
