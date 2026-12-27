// The street scenes of js/road, put on their feet: where they happen (a pavement with room, never the carriageway), everybody who speaks is there, the things the words speak of,
// one wide picture of all of them, and afterwards people walk away or go on with their work instead of being gone. js/more/road.js hands over its api through wrap() and tells which scene waits with watch(); one person without things is left as he is. No download of its own.
import * as T from 'three';import * as W from '../world.js';import {THING,makeThing,paint as c,worldHooks} from '../life.js';import {CAST} from '../content.js';import {makeBike,place as park} from '../vehicles.js';
const {hypot,atan2,sin,cos,min,max,abs,PI}=Math,wrap=a=>atan2(sin(a),cos(a)),D=(a,b)=>hypot(a.x-b.x,a.z-b.z),V=(...a)=>new T.Vector3(...a);
let A=null,hooks=null,along=null,cur=null;const gone=new Set(); // cur: the scene that waits or is told now; gone: its people on their way afterwards
// ---------- things: underside at 0, or the grip at 0 when a hand holds it ----------
const rnd=(a,b=0)=>{const s=sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)},ICE=c(0xdfeaf0,.12,0,8),STEEL=c(0xb4b8ba,.32,.75,10),IRON=c(0x2b2b2c,.6,.4),CANE=c(0xc79f62,.8,0,4),PALE=c(0xb98d5a,.7,0,1),WOOD=c(0x8a5a30,.5,0,1),WHITE=c(0xf7f3e6,.6),MARI=c(0xe8871c,.7,0,5),ROSE=c(0xb3263a,.6,0,5),LEAF=c(0x3f7a3a,.6),CARD=c(0xb58d5c,.95),RED=c(0xb8261d,.4),BLUE=c(0x2a62a8,.6,0,3),GREEN=c(0x2f6b4a,.6),BLACK=c(0x17181a,.5);
const string=(k,x,y,z,L,A_,B_)=>{const n=Math.round(L/.028);for(let i=0;i<n;i++)k.ball(i%7==3?B_:A_,x+.008*sin(i*2.1),y-i*.028,z+.008*cos(i*2.1),i%7==3?.02:.017,1,.8,1,6)},wheel=(k,x,z,r=.09)=>k.ring(BLACK,x,r,z,r-.018,.018,0,PI/2,14).cyl(STEEL,x-.012,r-.02,z,.02,.04,.02,8);
const furled=(k,x,y,z,ry,h)=>k.at(x,y,z,ry,q=>q.bar(STEEL,[0,.03,-.45],[0,.03,.42],.005,5).bar(h,[0,.03,-.3],[0,.03,.34],.036,8,.014).bar(WOOD,[0,.03,.42],[0,.03,.5],.011,6));
Object.assign(THING,{
 rs_fish(k){k.counter(1.7,.6,.74,c(0x9fb3b8,.4,.2),c(0x2f6f8a,.8,0,3));k.add(ICE,new T.BoxGeometry(1.62,.06,.62,18,1,6),0,.81,.02,0,.16);for(let i=0;i<70;i++)k.add(ICE,new T.IcosahedronGeometry(.014+rnd(i)*.012,0),(rnd(i,2)-.5)*1.58,.845-(rnd(i,3)-.5)*.09,.02+(rnd(i,3)-.5)*.54,i);for(let i=0;i<7;i++)k.fish(-.72+i*.105,.86-.014*(i%2),.06+(i%2)*.09,.2+rnd(i)*.15,.25,i%3?0x7f8f9b:0x9aa7a6);for(let i=0;i<5;i++)k.fish(.14+i*.13,.85,.08+(i%2)*.06,-.15+rnd(i,4)*.2,.31,0xc4685a);
  k.at(-.35,.9,-.2,0,w=>w.box(PALE,0,0,0,.42,.04,.22)).fish(-.33,.945,-.2,1.4,.3,0x8d9aa3).at(.5,.9,-.22,0,q=>q.box(STEEL,0,0,0,.24,.05,.2).cyl(STEEL,0,.05,0,.1,.02,.13,16));k.on(-1.15,-.35,0,q=>q.brolly(0x2f6fa8,0xf0ece0,1.3,2.15));k.bucket(1.1,-.1)},
 rs_jasmine(k){k.ftable(1.5,.62,c(0x4a7a5a,.6));const heap=(x,z,m,r,n)=>{k.at(x,.75,z,0,q=>q.basket(0,r,.08));for(let i=0;i<n;i++){const a=i*2.4,q=r*.8*Math.sqrt(i/n);k.ball(m,x+cos(a)*q,.80+(1-i/n)*.07,z+sin(a)*q,.017,1,.8,1,5)}};heap(-.5,.05,WHITE,.17,60);heap(-.1,.08,MARI,.15,44);heap(.27,.06,ROSE,.13,36);for(let i=0;i<14;i++)k.bar(LEAF,[.5+rnd(i)*.16,.765+rnd(i,3)*.03,-.1+rnd(i,2)*.2],[.58+rnd(i,4)*.12,.77+rnd(i,5)*.03,.05+rnd(i,6)*.15],.008,4,.002);k.cyl(CANE,.6,.75,-.2,.028,.06,.028,10).cyl(WHITE,.6,.757,-.2,.031,.045,.031,10);
  for(const x of[-.92,.92])k.bar(IRON,[x,0,-.25],[x,2.0,-.25],.014,6);k.bar(IRON,[-.92,1.98,-.25],[.92,1.98,-.25],.012,6);const P=[[WHITE,ROSE],[MARI,LEAF],[WHITE,MARI],[ROSE,WHITE]];for(const[i,x]of[-.86,-.78,-.70,-.62,.62,.70,.78,.86].entries())string(k,x,1.96,-.25,.62+.09*(i%3),...P[i%4])},
 rs_garland(k){for(let i=0;i<34;i++){const t=(i/33-.5)*2;k.ball(i%8==4?ROSE:WHITE,t*.10,-.03-.34*(1-t*t),.01*sin(i*2),.015,1,.85,1,6)}k.ball(ROSE,0,-.40,0,.026,1,1.2,1,8)},
 rs_trolley(k){k.box(c(0x3a5f8a,.5,.2),0,.2,0,.62,.03,.95);for(const x of[-.27,.27]){for(const z of[-.38,.38])wheel(k,x,z);k.bar(IRON,[x,.2,-.47],[x,1.0,-.6],.014,8)}k.bar(IRON,[-.27,1.0,-.6],[.27,1.0,-.6],.016,8);k.at(-.12,.23,.18,.2,q=>q.stool(0x2f6fb0)).at(-.12,.33,.18,.5,q=>q.stool(0xb3271f)).at(.17,.23,-.22,.3,q=>{q.box(c(0xc8a24a,.35,.5),0,0,0,.2,.13,.2);q.box(RED,0,.13,0,.21,.014,.21)});furled(k,.16,.23,.2,.1,c(0x24406e,.45,0,3));furled(k,.23,.23,.16,-.06,c(0x7a2f4a,.45,0,3));furled(k,.19,.29,.2,.0,GREEN);furled(k,.25,.30,.14,.12,BLACK)},
 rs_cart(k){k.box(IRON,0,.2,0,.7,.03,1.15);for(const x of[-.3,.3]){for(const z of[-.45,.45])wheel(k,x,z,.1);k.bar(IRON,[x,.2,-.57],[x,1.02,-.72],.014,8)}k.bar(IRON,[-.3,1.02,-.72],[.3,1.02,-.72],.016,8);for(let i=0;i<17;i++)k.box(i%5==3?c(0x8f7a5a,.95):i%4==2?c(0xc9a878,.95):CARD,(rnd(i)-.5)*.1,.23+i*.045,(rnd(i,2)-.5)*.12,.62+rnd(i,3)*.16,.04,.95+rnd(i,4)*.2,(rnd(i,5)-.5)*.14);k.bar(RED,[-.42,.98,.1],[.42,1.0,.12],.005,4).bar(RED,[-.42,.98,.1],[-.40,.24,.1],.005,4).bar(RED,[.42,1.0,.12],[.40,.24,.1],.005,4)},
 rs_slippers(k){const H=[0x2f6fb0,0xb3271f,0x1d1e22,0x5a3a26,0x3f7a4a,0xd9a62c,0x8a8d92,0x6a3a6a].map(h=>c(h,.8));for(let i=0;i<72;i++){const x=(i%18-8.5)*.25+(rnd(i)-.5)*.07,z=(i/18|0)*.3+(rnd(i,2)-.5)*.09,h=H[rnd(i,3)*8|0];for(const s of[-1,1])k.at(x+s*.055,0,z,(rnd(i,s+4)-.5)*.5,q=>q.box(h,0,0,0,.085,.016,.24).bar(BLACK,[-.035,.02,.0],[0,.034,.07],.006,4).bar(BLACK,[.035,.02,.0],[0,.034,.07],.006,4))}},
 rs_papers(k){for(let i=0;i<3;i++)k.at(0,i*.003,.05,(i-1)*.05,q=>{q.add(WHITE,new T.BoxGeometry(.21,.0016,.297));for(let j=0;j<11;j++)q.add(c(0x4a4e5a,.9),new T.BoxGeometry(.15-rnd(j)*.04,.0005,.004),-.006,.0014,-.12+j*.021)})},
 rs_basket(k){k.basket(-.44,.17,.2).tube(PALE,[[-.16,-.26,0],[-.12,-.05,0],[0,0,0],[.12,-.05,0],[.16,-.26,0]],.009,16).greens(-.02,-.33,0,.4,.3)},
});
// ---------- the scenes: [along the pavement, towards the road] from the one who waits, in metres ----------
// men: who else is there, and where · me: where you stand · put: [thing, along, out, turn] · hold: who: [thing, how] · bike · cat · alone: he is not there in this life, only his message · cue: [words of a line, what changes then] · stay: they go on with their work afterwards · rain
const tr=(S,h)=>h('trickster');
export const STAGE={
 sh_cat:{men:{pereira:[1.15,.2]},me:[.45,1.45],hold:{pereira:['rs_papers','under']},cat:[-.75,.35,.5],alone:tr,do:'Look at the small shop',stay:1},
 sh_glass:{stay:1},sh_place:{},sh_window:{alone:tr,do:'Look at the small shop',stay:1},shut:{alone:tr,stay:1},
 lv_marry:{men:{vani:[-1.35,0]},me:[-.6,1.5],put:[['rs_jasmine',-1.35,.62,0]],hold:{vani:['rs_garland','hang']},stay:1},
 gr_fish1:{men:{gran:[-.85,1.45]},me:[.25,1.6],put:[['rs_fish',0,.64,0]],hold:{gran:['rs_basket','hang']},stay:1},
 gr_fish2:{men:{gran:[-.85,1.45]},me:[.25,1.6],put:[['rs_fish',0,.64,0]],hold:{gran:['rs_basket','hang']},stay:1},
 gr_give2:{me:[.35,1.35],men:{rs_post:[1.75,.95]},put:[['rs_trolley',-1.05,.25,.4],['dd_stool',1.75,.1,0]],bike:['kapcai',0xb3271f,3.5,.55],cue:[[/^He sits/,s=>s.sit('rs_post',1.75,.1)]]},
 gr_row1:{hold:{gran:['rs_basket','hang']}},
 g2_bike:{me:[.55,1.3],bike:['bicycle',0x2f6b4a,.35,-.55]},
 sh_kiew:{me:[.4,1.35],put:[['rs_cart',-1.05,.1,PI/2]]},
 tw_thai:{me:[.4,1.7],put:[['rs_slippers',.2,.42,0]]},
 lv_sun:{hold:{manjit:['dd_umb','stick']}},lv_sun2:{hold:{manjit:['dd_umb','stick']}},
 rain:{rain:.72,roof:1,me:[-1.15,.05]},tw_bus1:{rain:.72,roof:1},
};
CAST.rs_post??={n:()=>'The postman',l:()=>({g:'m',e:'m',a:'m',outfit:'work',seed:.44})};
export const plan=e=>STAGE[e.id]||{},alone=(e,S,h)=>!!plan(e).alone?.(S,h);
// everybody who says something in these lines, apart from you
export const speakers=(e,L)=>[...new Set([...L.map(l=>l[0]).filter(k=>k!='*'&&k!='me'&&CAST[k]),...Object.keys(plan(e).men||{})])];
// ---------- where ----------
const off=(x,z,m=.15)=>!W.onRoads(x,z,-m).length,okAt=(x,z,r)=>{if(!off(x,z)||W.isWater(x,z)||W.collide({x,z},r)||!hooks.free(x,z,min(r,.42),true))return false;for(const s of A.life?.on?.values?.()||[])if(s.ok)for(const q of s.solid)if(hypot(q[0]-x,q[1]-z)<q[2]+r+.2)return false;const m=A.myCar;return!(m&&!A.car&&hypot(m.x-x,m.z-z)<r+2)};
function frame(x,z){const a=W.roadAt(x,z,34,r=>r.c>0&&r.c<13);let nx=0,nz=1,d=99;if(a){const p=a.r.p,i=a.i,u=p[2*i+2]-p[2*i],v=p[2*i+3]-p[2*i+1],t=max(0,min(1,((x-p[2*i])*u+(z-p[2*i+1])*v)/(u*u+v*v||1))),X=p[2*i]+u*t-x,Z=p[2*i+1]+v*t-z,l=hypot(X,Z)||1;nx=X/l;nz=Z/l;d=l-a.r.w}return mk(x,z,nx,nz,d)}
const mk=(x,z,nx,nz,d=9)=>({x,z,nx,nz,d,ry:atan2(nx,nz),at:(l,o)=>({x:x+nz*l+nx*o,z:z-nx*l+nz*o})});
// the nearest free place for everything a scene needs; need: [[along, out, radius], ...]
export function room(x,z,need=[[0,0,.4]],R=16){for(let i=0;i<420;i++){const a=i*2.4,q=.62*Math.sqrt(i);if(q>R)break;const X=x+cos(a)*q,Z=z+sin(a)*q;if(!okAt(X,Z,need[0][2]))continue;const F=frame(X,Z),y=W.groundY(X,Z);if(F.d<.35)continue;if(need.every(([l,o,r])=>{const p=F.at(l,o);return okAt(p.x,p.z,r)&&abs(W.groundY(p.x,p.z)-y)<.4}))return F}return null}
export const needs=(e,n=1)=>{const g=plan(e),L=[[0,0,.38]];if(g.me)L.push([...g.me,.35]);else L.push([0,1.25,.3]);for(const k in g.men||{})L.push([...g.men[k],.35]);if(!g.men&&n>1)L.push([1.05,.2,.35]);for(const[k,l,o]of g.put||[])L.push([l,o,k=='dd_stool'?.25:.5]);if(g.bike&&g.bike[0]!='bicycle')L.push([g.bike[2],g.bike[3],.6]);return L};
// for somebody who simply meets you: on a pavement some way ahead, so that nobody comes out of the air in front of you, and never on the carriageway
export function place(o,yaw,need){for(const r of[23,18,28,14,34])for(const a of[0,.35,-.35,.8,-.8,1.4,-1.4,2.4,-2.4,PI]){const x=o.x+sin(yaw+a)*r,z=o.z+cos(yaw+a)*r,F=room(x,z,need,5);if(F&&D(F,o)>11)return F}return room(o.x,o.z,need,24)||room(o.x,o.z,[[0,0,.35]],24)}
// ---------- walking ----------
const step=(p,dt)=>{dt=min(dt,.1);const o=p.o;let sp=0;if(p.way?.length){const[x,z]=p.way[0],ex=x-o.x,ez=z-o.z,l=hypot(ex,ez)||1e-6;if(l<(p.way.length>1?.6:.12))p.way.shift();else{const ry=atan2(ex,ez),w=wrap(ry-p.root.rotation.y),m=min(l,p.v1*dt)*max(.2,cos(w));p.root.rotation.y+=w*min(1,dt*6);const x0=o.x,z0=o.z;o.x+=sin(p.root.rotation.y)*m;o.z+=cos(p.root.rotation.y)*m;W.collide(o,.26);sp=hypot(o.x-x0,o.z-z0)/max(dt,.001);p.stuck=sp<p.v1*.3?(p.stuck||0)+dt:0;if(p.stuck>1.4){p.stuck=0;p.way.shift()}}if(!p.way.length)p.way=null}
  else if(p.turnTo!=null){const w=wrap(p.turnTo-p.root.rotation.y);p.root.rotation.y+=w*min(1,dt*3)}
  p.v0=(p.v0||0)+(sp-(p.v0||0))*min(1,dt*7);A.settleOn(p,dt);A.animate(p,dt,p.v0<.05?0:p.v0)};
const pace=p=>p.look?.a=='o'?.8:p.look?.a=='m'?1.05:1.2,seen=p=>{const d=A.cam.getWorldDirection(V()),x=p.o.x-A.cam.position.x,z=p.o.z-A.cam.position.z,l=hypot(x,z)||1;return(x*d.x+z*d.z)/l>.5};
const drop=p=>{for(const s of['R','L'])if(p.rsHeld)try{A.more.drop?.(s,{who:p})}catch{}p.root.parent?.remove(p.root);gone.delete(p)};
// ---------- one scene ----------
class Scene{
 constructor(e,F,man,who){Object.assign(this,{e,g:plan(e),F,man,who,men:{},things:[],solid:[],beasts:[],dead:false,told:0});if(alone(e,A.S,this.has())){man.root.visible=false;this.void=1}else this.men[e.who]=man}
 has(){return A.more.MORE.road.has_()}
 get list(){return Object.values(this.men)}
 give(k,p){const h=this.g.hold?.[k];if(h&&A.more.hold){const g=makeThing(h[0]);p.rsHeld=g;A.more.hold(g,'R',{who:p,style:h[1],name:h[0]})}return p}
 man_(k,p,l,o,ry){const q=this.F.at(l,o);p.rsWho=k;p.o={x:q.x,z:q.z};p.pose='wait';A.settleOn(p);p.root.rotation.y=p.turnTo=ry;p.v1=pace(p);A.scene.add(p.root);this.men[k]=p;return this.give(k,p)}
 async build(body){const g=this.g,F=this.F,me=g.me&&F.at(...g.me),face=(x,z)=>g.put||!me?F.ry:atan2(me.x-x,me.z-z);if(!this.void){const m=this.man;m.root.rotation.y=face(m.o.x,m.o.z);if(g.stay)m.stays=1;this.give(this.e.who,m)}
  const add=(m,l,o,ry)=>{const q=F.at(l,o);m.position.set(q.x,W.groundY(q.x,q.z),q.z);m.rotation.y=F.ry+ry;A.scene.add(m);this.things.push(m);return q};
  for(const[k,l,o,ry]of g.put||[]){const q=add(makeThing(k),l,o,ry);if(k!='rs_slippers')this.solid.push([q.x,q.z,k=='dd_stool'?.2:.42])}
  if(g.bike){const[k,h,l,o]=g.bike,b=makeBike(h,k),q=F.at(l,o);Object.assign(b,{x:q.x,z:q.z,v:0,steer:.2,yaw:F.ry+PI/2});park(b);if(b.sh?.rider)b.sh.rider.visible=false;A.scene.add(b.g);this.things.push(b.g)}
  if(g.cat)import('../animals.js').then(m=>m.makeAnimal({kind:'cat',look:2,seed:64})).then(a=>{if(this.dead)return;const q=F.at(g.cat[0],g.cat[1]);a.root.position.set(q.x,W.groundY(q.x,q.z),q.z);a.root.rotation.y=F.ry+g.cat[2];a.set('sit');A.scene.add(a.root);this.things.push(a.root);this.beasts.push(a)}).catch(e=>console.warn('cat',e.message));
  const used=[[0,0],...g.me?[g.me]:[[0,1.25]]];if(!this.void)for(const k of this.who){if(k==this.e.who)continue;const p=await body(k);if(this.dead)return;
   const at=g.men?.[k]||[[1.05,.2],[-1.05,.2],[.95,.9],[-.95,.9],[1.9,.5],[-1.9,.5],[0,-1]].find(([l,o])=>{const q=F.at(l,o);return used.every(u=>hypot(u[0]-l,u[1]-o)>.7)&&!W.collide({x:q.x,z:q.z},.3)&&off(q.x,q.z)});if(!at)continue;used.push(at);const q=F.at(...at);this.man_(k,p,...at,face(q.x,q.z))}}
 get many(){return this.void||this.list.length>1||!!this.g.me}
 tick(dt){for(const p of this.list)if(p!==this.man||this.keep)step(p,dt);for(const a of this.beasts)a.tick(dt);if(A.mode=='play'&&!A.car){const o=A.P.o;for(const[x,z,q]of[...this.solid,/* and nobody walks through somebody */...this.list.filter(p=>p.root.visible&&p!==A.P).map(p=>[p.o.x,p.o.z,.2])]){const d=hypot(o.x-x,o.z-z),m=q+.25;if(d<m&&d>1e-3){o.x=x+(o.x-x)/d*m;o.z=z+(o.z-z)/d*m}}}}
 // you come to your place, everybody turns to the others
 begin(){const F=this.F,P=A.P;this.told=1;for(const k in this.men)A.more.MORE.people_day?.off?.(k);/* nobody stands here twice, once for the scene and once for his own day */if(this.g.me){const q=F.at(...this.g.me);if(!W.collide({...q},.25)){P.o.x=q.x;P.o.z=q.z;A.settleOn(P)}}if(this.void)return;const all=[...this.list,P];for(const p of all){let x=0,z=0;for(const q of all)if(q!==p){x+=q.o.x;z+=q.o.z}const k=all.length-1;p.root.rotation.y=p.turnTo=atan2(x/k-p.o.x,z/k-p.o.z)}}
 shot(s){this.mine=!!s;A.shot(s)}
 // before a line: the camera between the two it belongs to; everybody in one picture while nobody speaks. sp: a person, P, or null
 line(sp,text){for(const[r,f]of this.g.cue||[])if(r.test(text))f(this);if(!sp){if(!this.other)this.shot(this.wide());for(const q of this.list)A.lookAt(q,A.P);return}
  if(!this.other)this.shot(null);const b=sp===A.P?this.pair||this.list[0]:sp;if(b&&this.pair!==b){this.pair=b;A.face(b,true)}for(const q of this.list)if(q!==sp)A.lookAt(q,sp)}
 sit(k,l,o){const p=this.men[k];if(!p)return;const q=this.F.at(l,o);p.o.x=q.x;p.o.z=q.z;p.pose='sit';p.seat=.45;p.turnTo=p.root.rotation.y=this.F.ry;A.settleOn(p)}
 wide(){if(this.w&&this.w.n==this.list.length)return Object.assign(this.w,{t:0});const L=[A.P,...this.list],C=V();for(const p of L)C.add(p.root.position);C.divideScalar(L.length);let R=.6;for(const p of L)R=max(R,D(p.root.position,C));const y=C.y+1.0,d=max(3.6,R*1.7+2.3),k=V(C.x,y,C.z);let best=null;const all=[];for(let i=0;i<20;i++){const a=i*PI/10,q=V(C.x+sin(a)*d,y+.62,C.z+cos(a)*d);let s=0;for(const p of L){const h=V(p.o.x,p.root.position.y+1.45,p.o.z);s+=min(1,(A.sight(h,q)+.05)/h.distanceTo(q))/L.length}
   for(let m=0;m<L.length;m++)for(let n=m+1;n<L.length;n++){const w=abs(wrap(atan2(L[m].o.x-q.x,L[m].o.z-q.z)-atan2(L[n].o.x-q.x,L[n].o.z-q.z)));if(w<.13)s-=.22}/* nobody behind somebody */
   for(const p of this.list)s+=.16*cos(wrap(p.root.rotation.y-atan2(q.x-p.o.x,q.z-p.o.z)))/this.list.length;if(W.collide({x:q.x,z:q.z},.3))s-=.7;all.push([s,q])}
  /* the walls are known; tents, umbrellas and stalls are asked now, with the real shapes, for the five best places */all.sort((a,b)=>b[0]-a[0]);const cloth=stuff(C,d+3);let bs=-9;for(const[s,q]of all.slice(0,5)){let v=s;for(const p of L)v-=hidden(cloth,q,V(p.o.x,p.root.position.y+1.45,p.o.z))*.8/L.length;if(v>bs+1e-6){bs=v;best=q}}
  const q=best||V(C.x,y+.6,C.z+d),dir=k.clone().sub(q).normalize();return this.w={n:this.list.length,t:0,dur:14,focus:d,fn(e){A.cam.position.copy(q).addScaledVector(dir,.45*e);A.cam.lookAt(k);A.lens(A.fovFor(40))}}}
 clear(){this.dead=true;for(const m of this.things){m.parent?.remove(m);if(/^thing_/.test(m.name))m.traverse(o=>o.geometry?.dispose())}for(const a of this.beasts)a.dispose?.();this.things=[];this.beasts=[]}
 // it is over: some go on with their work, the others go their way; the first one is taken care of by road.js
 end(){this.t=0;const m=this.man;if(this.g.stay&&!this.void&&!m.root.parent){A.scene.add(m.root);m.pose='wait';m.turnTo=this.F.ry;this.keep=1}/* road.js has taken him away, but he works here */for(const p of this.list){if(p===this.man)continue;A.lookAt(p,null);if(p.pose!='sit')p.pose=this.g.stay?'wait':'idle';if(!this.g.stay)away(p)}after.add(this)}
 strike(){this.clear();for(const p of this.list)if(p!==this.man||this.keep)drop(p);this.men={}}
}
// the things of the street round a point, without houses and ground, and whether one of them stands between a and b
const RC=new T.Raycaster(),stuff=(C,r)=>{const L=[],c=V();A.scene.traverseVisible(o=>{if(!o.isMesh||o.isSkinnedMesh||o.material.transparent||!o.geometry?.attributes?.position)return;const g=o.geometry;if((g.index||g.attributes.position).count*(o.count||1)>24e4)return;if(o.isInstancedMesh&&!o.boundingSphere)o.computeBoundingSphere();if(!g.boundingSphere)g.computeBoundingSphere();const s=o.isInstancedMesh?o.boundingSphere:g.boundingSphere;c.copy(s.center).applyMatrix4(o.matrixWorld);if(c.distanceTo(C)<r+s.radius*o.matrixWorld.getMaxScaleOnAxis()){let q=o;while(q&&!q.isBone)q=q.parent;if(!q)L.push(o)/* what somebody wears or holds goes with him */}});return L},
 hidden=(L,a,b)=>{const d=b.clone().sub(a),l=d.length();RC.set(a,d.divideScalar(l));RC.near=.05;RC.far=l-.3;RC.camera=A.cam;return L.some(o=>{try{return RC.intersectObject(o,false).length>0}catch{return false}})?1:0};
// for every talk in the street (js/main.js clearLine): how far one sees from a face to the camera past tents, stalls and boards. It costs at most 25 ms in one place
let near_=null;export function seeFar(a,b){const l=a.distanceTo(b),n=performance.now();if(!A||A.inside||l<.4)return l;if(!near_||near_.at.distanceTo(a)>2.5||n-near_.t>8e3)near_={at:a.clone(),t:n,ms:0,L:stuff(a,3.4).filter(o=>(o.geometry.index||o.geometry.attributes.position).count<6e4)};if(near_.ms>25)return l;const t0=performance.now();RC.set(a,b.clone().sub(a).divideScalar(l));RC.near=.3;RC.far=l;RC.camera=A.cam;let m=l;for(const o of near_.L)try{const h=RC.intersectObject(o,false)[0];if(h&&h.distance<m)m=h.distance}catch{}near_.ms+=performance.now()-t0;return m<l?max(.2,m-.15):l}
const after=new Set();
function away(p){if(p.pose=='sit')p.pose='idle';const o=p.o,dir=atan2(o.x-A.P.o.x,o.z-A.P.o.z);p.v1=pace(p);p.ta=0;p.way=along?.(o.x,o.z,dir,70)||[];if(!p.way.length)p.way=[[o.x+sin(dir)*30,o.z+cos(dir)*30]];gone.add(p)}
function tick(dt){dt=min(dt,.1);if(A.inside&&!cur&&!gone.size&&!after.size)return;if(!A.inside)cur?.tick(dt);
 for(const p of gone){step(p,dt);p.ta+=dt;const d=D(p.o,A.car||A.P.o);if(A.inside||d>60||p.ta>5&&!seen(p)&&d>9||!p.way&&p.ta>1&&(d>25||!seen(p))||p.ta>90)drop(p)}
 for(const s of after){if(s.g.stay)s.tick(dt);else for(const a of s.beasts)a.tick(dt);s.t+=dt;const d=D(s.F,A.car||A.P.o);if(A.inside||d>70||s.t>8&&d>16&&!seen({o:s.F})){s.g.stay?s.strike():s.clear();after.delete(s)}}}
// ---------- what js/more/road.js uses ----------
const pour=n=>{const w=A.more.MORE.weather;if(w&&'wish'in w)w.wish=n?{rain:n,wet:1,wind:3,roll:.9,cum:1}:null};
// the waiting scene, asked every frame: e and man as stand() has them, or nothing
export function watch(e,man,who,body){if(cur&&(cur.man!==man||cur.e!==e)){cur.told?cur.end():cur.strike();cur=null;pour(0)}if(!man||cur||!e)return;const g=STAGE[e.id];
 const o=man.o,F0=frame(o.x,o.z),F=mk(o.x,o.z,F0.nx,F0.nz,F0.d);man.root.rotation.y=F.ry;cur=new Scene(e,F,man,who);if(g?.rain)pour(g.rain);cur.ready=cur.build(body).catch(x=>console.warn('stage',e.id,x.message))}
// a better place for a scene with an address of its own: room for all of it on a pavement near by. Kept in the save as the place where they wait
export function settle(e,q,n){const g=plan(e),L=needs(e,n);return g.roof&&roofed(q.x,q.z)||room(q.x,q.z,L,16)||room(q.x,q.z,[[0,0,.35]],14)}
// the api for road.js: the same, but in a scene of several people the right one speaks, and the camera sees all of them
const nameOf=(s,n)=>s.list.find(p=>{const k=Object.keys(s.men).find(k=>s.men[k]===p);return CAST[k]?.n(A.S)==n});
export function wrap_(api){A=api;hooks??=worldHooks(W);import('./deeds.js').then(m=>along=m.along,()=>{});const on=()=>cur&&cur.told&&!A.inside?cur:null,X=Object.create(api),def=o=>{for(const k in o)Object.defineProperty(X,k,{value:o[k],writable:true,configurable:true})},walk={o:{x:1e9,z:1e9},tick};
 def({face(p,k){if(cur&&!A.inside&&p===cur.man&&cur.many){cur.begin();if(!cur.void){cur.pair=p;api.face(p,true)}return}return api.face(p,k)},
  async say(n,t,nar,sp){const s=on();if(!s)return api.say(n,t,nar,sp);let p=nar?null:sp===A.P?sp:nameOf(s,n)||null;/* who belongs to the scene is still on the way here: wait for him, he is not on the phone */if(!p&&!nar&&s.ready&&s.who?.some?.(k=>CAST[k]?.n(A.S)==n)){await Promise.race([s.ready,A.wait?.(4e3)??s.ready]);p=nameOf(s,n)||null}s.line(p,t);return api.say(nar||p?n:$c([0,", on the phone"],n),t,nar,p)},
  ask(C){const s=on();if(s){if(s.list.length)s.line(A.P,'');else s.shot(null)}return api.ask(C)},
  shot(q){if(cur)cur.other=!!q;return api.shot(q)},
  close_(){if(cur?.mine){cur.mine=0;api.shot(null)}if(cur)cur.other=0;return api.close_()}});
 X.stageTick=()=>{if(!A.extras.includes(walk))A.extras.push(walk)};return X}
export const men=()=>cur?Object.entries(cur.men):[],scene=()=>cur,holds=k=>{if(cur?.men[k])return true;for(const p of gone)if(p.rsWho==k)return true;for(const s of after)if(s.men[k]&&s.g.stay)return true;return false};
const roofed=(x,z)=>{const s=A.more.MORE.weather?.shelter?.(x,z,26,.5);if(!s)return null;for(const l of[-1.15,1.15]){const F=mk(s.x,s.z,s.nx,s.nz),q=F.at(l,.05);if(okAt(s.x,s.z,.3)&&okAt(q.x,q.z,.3))return F}return null};
