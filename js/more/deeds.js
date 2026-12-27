// Deeds: small situations that happen live around the player, in the street, in shops and in the mall. Nothing stops: people act, the player acts with the body or walks on.
// The situations stand in deeds_list.js as generators (one yield = one frame), the things in deeds_things.js. The record in the save and the calls for others: S/r4/deeds.md.
import * as T from 'three';import * as W from '../world.js';import * as Body from '../people.js';import {makeCar,makeBike,place} from '../vehicles.js';import {worldHooks} from '../life.js';import {STORY} from '../content.js';import {thing,makeDog} from './deeds_things.js';import {LIST,BACK} from './deeds_list.js';
import {LIST2,BACK2} from './deeds_list2.js';import {WIDE2,OFF2} from './deeds_things2.js';import * as Marks from './deeds_marks.js';
const{hypot,atan2,sin,cos,PI,min,max,abs,random}=Math,clamp=(v,a,b)=>max(a,min(b,v)),wrap=a=>atan2(sin(a),cos(a)),pick=a=>a[random()*a.length|0],$=i=>document.getElementById(i);
let a=null,hooks=null,cur=null,olds=[],wait=75,indoor=0,since=0,paused=0,force=null,box=null,lastBack=-1e9;
const V=()=>new T.Vector3(),v1=V(),v2=V(),q1=new T.Quaternion(),q2=new T.Quaternion(),m1=new T.Matrix4(),UP=new T.Vector3(0,1,0),ONE=new T.Vector3(1,1,1),FLAT=new T.Matrix4().makeRotationZ(PI/2).setPosition(-.012,.01,.035),WIDE={dd_tray:.8,dd_gas:.34,dd_model:.6,dd_map:.5,dd_guitar:.5,dd_box:.44,dd_tarpF:.5,dd_tinbox:.2},OFF={dd_gas:new T.Matrix4().setPosition(0,-.24,-.05),dd_box:new T.Matrix4().setPosition(0,.02,-.16),dd_guitar:new T.Matrix4().makeRotationZ(.38).setPosition(.02,.05,-.17),dd_model:new T.Matrix4().setPosition(0,0,-.03)};
LIST.push(...LIST2);Object.assign(BACK,BACK2);Object.assign(WIDE,WIDE2);for(const k in OFF2)OFF[k]=new T.Matrix4().setPosition(...OFF2[k]);
const press=(P,n,p)=>{P.over=n;if(p)P.at={x:p.o.x,y:p.root.position.y+1.1,z:p.o.z}};
const rec=(S=a?.S)=>{const m=S?.more?S.more:S?S.more={}:{};const r=m.deeds??={v:1,done:[],due:[],msgs:[],ppl:{},price:null};return r};
const m=(p,q)=>hypot(p.x-q.x,p.z-q.z);
// in the picture and near enough to be noticed
const seen=(x,y,z,far=70)=>{const c=a.cam;v1.set(x,y+1,z);if(v1.distanceTo(c.position)>far)return false;v1.project(c);return v1.z<1&&abs(v1.x)<1.12&&abs(v1.y)<1.3};
// ---------- where: a straight piece of road, seen from one kerb ----------
// at(along, out): out > 0 on the walk beside the road, < 0 on the road
function roadFrame(r,i,t,side){const p=r.p,ax=p[2*i],az=p[2*i+1],dx=p[2*i+2]-ax,dz=p[2*i+3]-az,L=hypot(dx,dz)||1,ux=dx/L*side,uz=dz/L*side,nx=uz,nz=-ux,w=r.w,x0=ax+dx/L*t,z0=az+dz/L*t;/* u: the way the traffic on this side drives */return{kind:'road',r,i,t,L,w,side,ux,uz,nx,nz,out:atan2(nx,nz),ry:atan2(-nx,-nz),along:atan2(ux,uz),at:(l,o)=>[x0+ux*l+nx*(w+o),z0+uz*l+nz*(w+o)]}}
const frontFrame=f=>{const ox=sin(f.ry),oz=cos(f.ry);return{kind:'front',ry:f.ry,out:f.ry+PI,along:f.ry+PI/2,w:3,at:(l,o)=>[f.x+oz*l-ox*o,f.z-ox*l-oz*o]}};
// a place that a deed remembers: an answer days later can stand exactly there. Kept as three points of the frame, for a road and for a house front alike
const r2=v=>Math.round(v*100)/100,r4=v=>Math.round(v*1e4)/1e4,keepF=F=>{const o=F.at(0,0),l=F.at(1,0),n=F.at(0,1);return[F.kind=='front'?1:0,r2(o[0]),r2(o[1]),r4(l[0]-o[0]),r4(l[1]-o[1]),r4(n[0]-o[0]),r4(n[1]-o[1]),r2(F.w),r4(F.ry),r4(F.out),r4(F.along)]};
const openF=([k,x,z,ux,uz,nx,nz,w,ry,out,along])=>({kind:k?'front':'road',ux,uz,nx,nz,w,ry,out,along,at:(l,o)=>[x+ux*l+nx*o,z+uz*l+nz*o]});
const clear=(x,z,r,road)=>hooks.free(x,z,r,road)&&!a.life?.talk?.({x,z},r+2.4);
const near=o=>{const n=STORY[a.S.node];if(n&&!a.S.end&&a.abs()>=a.S.open){const s=n.at=='station'?{x:47,z:3.2}:a.SP[n.at];if(s&&m(s,o)<45)return true}return!!a.Tales.near(o,32)}; // a story scene waits here: keep away
// can the player see that place from here? A column or a lamp post in between is all right, a house is not
const sight=(x,z)=>{const o=a.P.o,l=hypot(x-o.x,z-o.z),n=l/1.4|0;let hit=0;for(let i=2;i<n-1;i++){const k=i/n;if(W.collide({x:o.x+(x-o.x)*k,z:o.z+(z-o.z)*k},.12)&&++hit>2)return false}return true};
function*findSpot(d){const o=a.P.o,f0=a.P.root.rotation.y,R=d.range||[26,46],need=d.clear||[[0,1.1,.6]];
  if(d.kind=='front'){const L=(a.life?.fronts?.(o.x,o.z,R[1]+8)||[]).filter(f=>f.d>min(R[0],16)&&(a.S.x,1));for(const f of L.slice(0,14)){const F=frontFrame(f);if(!near(f)&&sight(...F.at(0,-1))&&need.every(([l,q,r,rd])=>{const[x,z]=F.at(l,q);return clear(x,z,r,rd!==1)}))return F;yield}return null}
  for(let k=0;k<200;k++){const an=f0+(random()-.5)*(k<60?1.9:6.28),D=R[0]+random()*(R[1]-R[0]),x=o.x+sin(an)*D,z=o.z+cos(an)*D,q=W.roadAt(x,z,20,r=>r.c>=(d.road?.[0]??2)&&r.c<=(d.road?.[1]??8)&&!(r.f&1)&&r.w>1.6&&r.w<9);
    if(q){const p=q.r.p,i=q.i,dx=p[2*i+2]-p[2*i],dz=p[2*i+3]-p[2*i+1],L=hypot(dx,dz),half=d.half||4;if(L>half*2+1){const t=clamp(((x-p[2*i])*dx+(z-p[2*i+1])*dz)/L,half,L-half);for(const s of q.r.f&4?[1]:random()<.5?[1,-1]:[-1,1]){const F=roadFrame(q.r,i,t,s),[X,Z]=F.at(0,1);if(m({x:X,z:Z},o)<R[0]*.8||near({x:X,z:Z})||!sight(X,Z))continue;if(d.cars&&[-half,0,half].some(l=>{const[x,z]=F.at(l,-1);return W.roadAt(x,z,9,e=>e!==q.r&&e.c<9)}))continue;/* no parked cars on a junction */if(need.every(([l,u,r,rd])=>{const[x,z]=F.at(l,u);return clear(x,z,r,rd!==1)}))return F}}}if(k%4==3)yield}
  return null}
// points along the walk beside the road, for people who go away or run
function along(x,z,dir,len,off=1.15){const q=W.roadAt(x,z,30,r=>r.c>1&&r.c<12);if(!q)return[];let{r,i}=q,L=0;const P=[],s0=(()=>{const p=r.p,dx=p[2*i+2]-p[2*i],dz=p[2*i+3]-p[2*i+1];return((x-p[2*i])*dz-(z-p[2*i+1])*dx)>0?1:-1})(),dn=(dx,dz)=>dx*sin(dir)+dz*cos(dir);let p=r.p,d=dn(p[2*i+2]-p[2*i],p[2*i+3]-p[2*i+1])>=0?1:-1,j=d>0?i:i+1,sd=s0*d;let px=x,pz=z;
  for(let g=0;g<40&&L<len;g++){const n=j+d;if(n<0||n>=r.p.length/2){const o=W.nextRoads(r,j).flatMap(([q,k])=>[1,-1].map(e=>[q,k,e])).filter(([q,k,e])=>q.c>1&&q.c<12&&k+e>=0&&k+e<q.p.length/2&&!(q===r&&e==-d));if(!o.length)break;const h=atan2(r.p[2*j]-r.p[2*(j-d)],r.p[2*j+1]-r.p[2*(j-d)+1]);o.sort((A,B)=>{const w=([q,k,e])=>abs(wrap(atan2(q.p[2*(k+e)]-q.p[2*k],q.p[2*(k+e)+1]-q.p[2*k+1])-h));return w(A)-w(B)});[r,j,d]=o[0];continue}
    p=r.p;const dx=p[2*n]-p[2*j],dz=p[2*n+1]-p[2*j+1],l=hypot(dx,dz)||1,w=(r.w+off)*sd;for(let k=6;k<l;k+=9){const X=p[2*j]+dx*k/l+dz/l*w,Z=p[2*j+1]+dz*k/l-dx/l*w;if(P.length||dn(X-x,Z-z)>1)P.push([X,Z])}const X=p[2*n]+dz/l*w,Z=p[2*n+1]-dx/l*w;P.push([X,Z]);L+=hypot(X-px,Z-pz);px=X;pz=Z;j=n}return P}
// ---------- one running situation ----------
class Live{
  constructor(d,o={}){this.d=d;this.id=d.id;this.o=o;this.in=a.inside;this.t=0;this.dt=0;this.ac={};this.th={};this.cars={};this.L=null;this.words=[];this.state='find';this.gen=o.f?function*(){return openF(o.f)}():findSpot(d);this.extra=[];this.off=[]}
  get api(){return a} along(...q){return along(...q)}
  get S(){return a.S} get P(){return a.P} get me(){return a.P.o} get x(){return this.c?.[0]??0} get z(){return this.c?.[1]??0}
  scene(){return this.in?this.in.scene:a.scene}
  y(x,z){return this.in?(this.in.kind=='mall'?(a.P.o.h||0):this.in.floorAt?.({x,z})??0):W.groundY(x,z)}
  at(l,o){return this.F.at(l,o)}
  ang(f,x,z){return f===undefined||f=='road'?this.F.ry:f=='wall'?this.F.out:f=='along'?this.F.along:f=='back'?this.F.along+PI:f=='me'?atan2(this.me.x-x,this.me.z-z):Array.isArray(f)?(([X,Z])=>atan2(X-x,Z-z))(this.at(...f)):f}
  async load(){const d=this.d,L=[];const n=v=>typeof v=='function'?v(this):v;for(const[k,c]of Object.entries(n(d.cast)||{}))L.push(this.person(k,c));await Promise.all(L);for(const[k,c]of Object.entries(n(d.things)||{}))this.put(k,...this.at(...c.at),{k:c.k,ry:this.ang(c.ry??'road',0,0)+(c.r||0),y:c.y||0});for(const[k,c]of Object.entries(n(d.cars)||{}))this.car(k,c);
    const g=[...Object.values(this.ac).map(p=>p.root),...Object.values(this.th).map(t=>t.g)];for(const q of g)try{await a.post.prepare?.(q)}catch{}if(this.dead)return;if(d.kind!='mall'||1)for(const q of g)this.scene().add(q);this.state='run';this.gen=d.run(this,this.o);this.main??=Object.values(this.ac)[0]||Object.values(this.th)[0]}
  async person(k,c){const l=typeof c.l=='function'?c.l(this.S):c.l,p=await a.makePerson(l,!!c.hi),[x,z]=c.xz||this.at(...c.at);Object.assign(p,{o:{x,z},n:typeof c.n=='function'?c.n(this.S):c.n||'',look0:l,role:k,base:c.pose||'idle',v0:0,sayT:0,y0:c.y||0,y:c.y||0,D:this});if(!this.in){a.afoot(p);a.settleOn(p)}else p.root.position.set(x,this.y(x,z)+p.y0,z);p.turn=p.root.rotation.y=this.ang(c.face,x,z);if(c.rec)p.rec=c.rec;p.pose=p.base;for(let i=0;i<12;i++)a.animate(p,1/24,0);
    p.o.tick=0;const e={o:p.o,tick:dt=>this.step(p,min(dt,.06)*(dt>.06?min(3,dt/.06):1))};p.ex=e;a.extras.push(e);this.ac[k]=p;return p}
  put(k,x,z,o={}){const g=thing(o.k||k),t=this.th[k]={g,o:{x,z},k:o.k||k,key:k};g.position.set(x,this.y(x,z)+(o.y||0),z);g.rotation.y=o.ry||0;if(this.state!='find'&&this.state!='load')this.scene().add(g);return t}
  swap(k,kind){const t=this.th[k],g=thing(kind);g.position.copy(t.g.position);g.quaternion.copy(t.g.quaternion);g.visible=t.g.visible;t.g.parent?.add(g);free(t.g);t.g=g;t.k=kind;if(t.in){t.in.g=g;g.matrixAutoUpdate=false}return t}
  car(k,c){const[x,z]=this.at(...c.at),q=makeCar(c.k||'hatch',c.c??0xb8bcc0);Object.assign(q,{x,z,v:0,steer:0,yaw:this.F.along+(c.dir==-1?PI:0)+(c.r||0)});place(q);this.scene().add(q.g);const e={o:q,tick(){}};q.ex=e;a.extras.push(e);this.cars[k]=q;return q}
  bike([x,z]){const q=makeBike(0x2b5c8a);Object.assign(q,{x,z,v:0,steer:.25,yaw:this.F.along});place(q);if(q.sh?.rider)q.sh.rider.visible=false;this.scene().add(q.g);const e={o:q,tick(){}};q.ex=e;a.extras.push(e);return this.cars.bike=q}
  drop(k){const t=this.th[k];if(!t)return;if(t.in)this.unhand(t);free(t.g);delete this.th[k]}
  // ---------- hands. who = an actor, or nothing for the player; how: flat (a small flat thing) stick hang both
  hold(k,who,how='hang'){const t=this.th[k];if(!t)return;if(t.in)this.unhand(t);const p=who||a.P,g=t.g;t.in={g,p,how};g.visible=true;this.scene().add(g);g.matrixAutoUpdate=false;g.scale.setScalar(1);
    if(how=='both'){t.w0=p.wide;p.wide=WIDE[t.k]||.34}t.ov=how=='flat'?p===a.P?'bagHand':'give':{both:'carry',stick:'umbrella',hang:'bagHand'}[how];p.over=t.ov;p.empty=1;this.grips(p)}
  unhand(t){const h=t.in;t.in=null;if(!h)return;const p=h.p;if(!Object.values(this.th).some(q=>q.in?.p===p)){if(p.over===t.ov||p.over=='give'||p.over=='take')p.over=null;p.empty=0;p.load=0}if(h.how=='both')p.wide=t.w0;t.g.matrixAutoUpdate=true}
  lay(k,x,z,o={}){const t=this.th[k];if(!t)return;this.unhand(t);t.o={x,z};t.g.position.set(x,this.y(x,z)+(o.y||0),z);t.g.quaternion.setFromAxisAngle(UP,o.ry??a.P.root.rotation.y);t.g.visible=true}
  has(k){return this.th[k]?.in?.p===a.P}
  // called right after a body has moved: its things go where the hands are now
  grips(p){if(!p.N)return;for(const t of Object.values(this.th)){const h=t.in;if(!h||h.p!==p)continue;const g=t.g;Body.grip(p,h.how=='both'?'both':'R',m1);if(h.how=='flat')m1.multiply(FLAT);const f=OFF[t.k];if(f&&h.how=='both')m1.multiply(f);g.matrix.copy(m1);if(h.how=='hang'){v1.setFromMatrixPosition(m1);g.quaternion.setFromAxisAngle(UP,p.root.rotation.y);g.matrix.compose(v1,g.quaternion,ONE)}g.matrix.decompose(g.position,g.quaternion,v2);g.matrixWorldNeedsUpdate=true;t.o={x:p.o.x,z:p.o.z}}}
  // ---------- people ----------
  step(p,dt){if(a.inside!==this.in||p.gone)return;const o=p.o;let sp=0,tx,tz;if(p.talking){a.animate(p,dt,0);return}
    if(p.fol){const f=p.fol,q=f.who?f.who.o:a.P.o,r=(f.who||a.P).root.rotation.y,s=f.side??.75,b=f.back??.2;tx=q.x+cos(r)*s-sin(r)*b;tz=q.z-sin(r)*s-cos(r)*b;const d=hypot(tx-o.x,tz-o.z),dq=hypot(q.x-o.x,q.z-o.z);sp=d<(p.v0>.1?.15:.55)||dq<.62&&d<1.1?0:min(f.sp||1.6,max(.55,d*1.5));if(f.far&&dq>f.far)sp=0}
    else if(p.way?.length){[tx,tz]=p.way[0];const d=hypot(tx-o.x,tz-o.z);if(d<(p.way.length>1?.7:.18)){p.way.shift();if(!p.way.length){p.way=null;p.sp1=0}else[tx,tz]=p.way[0]}if(p.way)sp=p.way.length>1?p.sp1:min(p.sp1,max(.5,d*1.6))}
    if(p.hold)sp=0;p.v0+=clamp(sp-p.v0,-5*dt,3.4*dt);if(!sp&&p.v0<.12)p.v0=0;
    if(p.v0>0&&tx!==undefined){const h=atan2(tx-o.x,tz-o.z);p.turn+=wrap(h-p.turn)*min(1,dt*(p.v0>2.5?8:5));const x=o.x,z=o.z,k=max(.25,cos(wrap(h-p.turn)));o.x+=sin(p.turn)*p.v0*dt*k;o.z+=cos(p.turn)*p.v0*dt*k;if(p.way||p.fol){if(this.in)this.in.collide(o,.24);else if(!p.ghost)W.collide(o,.28)}const g=hypot(o.x-x,o.z-z);p.stuck=g<p.v0*dt*.3?(p.stuck||0)+dt:max(0,(p.stuck||0)-dt);if(p.stuck>1.6){p.stuck=0;if(p.way){p.way.shift();if(!p.way.length)p.way=null}}}
    else{const l=p.see,q=l===undefined||l==='me'?a.P.o:l&&(l.o||l);if(q&&q.x!==undefined&&!p.fix){const w=wrap(atan2(q.x-o.x,q.z-o.z)-p.turn);if(abs(w)>.5||p.tw){p.tw=abs(w)>.08;p.turn+=clamp(w,-2.6*dt,2.6*dt)}}else if(p.aim!==undefined)p.turn+=clamp(wrap(p.aim-p.turn),-2.6*dt,2.6*dt)}
    p.sayT-=dt;const say=p.sayT>0;if(p.pose!=='sit')p.pose=p.v0>.12?'idle':say?'talk':p.base;p.root.rotation.y=p.turn;if(this.in)p.root.position.set(o.x,this.y(o.x,o.z)+p.y0,o.z);else a.settleOn(p,dt);
    const q=p.see===undefined||p.see=='me'?a.P:p.see;if(p.lk!==q){p.lk=q;Body.lookAt(p,q?.root?q:q?.o||q||null)}
    const far=hypot(o.x-a.cam.position.x,o.z-a.cam.position.z);p.nf=(p.nf||0)+1;p.ad=(p.ad||0)+dt;if(far>38&&p.nf%2){p.root.hold=true;return}p.root.hold=false;a.animate(p,p.ad,p.v0);p.ad=0;this.grips(p)}
  go(p,way,sp=1.15){if(!p)return;p.fol=null;p.hold=0;p.way=(Array.isArray(way[0])?way:[way]).map(w=>[...w]);p.sp1=sp}
  stop(p){p.way=p.fol=null}
  follow(p,f={}){p.way=null;p.fol=f}
  leave(p,sp=1.2,dir){if(!p||this.in&&this.in.kind!='mall'&&!this.exit)return;p.base='idle';p.over=null;p.see=null;p.fix=0;if(this.in){const e=this.exit||[p.o.x+sin(p.turn)*14,p.o.z+cos(p.turn)*14];this.go(p,e,sp);return}const o=p.o,b=dir??atan2(o.x-a.P.o.x,o.z-a.P.o.z);const w=along(o.x,o.z,b,70);if(w.length)this.go(p,w,sp);else this.go(p,[o.x+sin(b)*30,o.z+cos(b)*30],sp)}
  // ---------- words ----------
  say(who,t,sec){const p=who&&who!='me'&&who.root?who:null;sec??=clamp(1.3+t.length*.052,1.9,6.5);if(p){p.sayT=sec;const d=m(p.o,a.P.o);if(d>(p.loud||24)){this.sayEnd=this.t+min(sec,2);return sec}}
    let n=who=='me'?a.S.name||'You':p?p.n:typeof who=='string'?who:'';if(p){const w=wrap(atan2(p.o.x-a.P.o.x,p.o.z-a.P.o.z)-a.yaw-PI);if(abs(w)>.95)n=$c([0,1],n,abs(w)>2.4?' (behind you)':w>0?' (on your left)':' (on your right)')}
    show(n,t,sec,!who);this.sayEnd=this.t+sec;return sec}
  *tell(who,t,sec){const s=this.say(who,t,sec);yield*this.wait(s+.15)}
  *talk(L){for(const[w,t,x]of L){if(x)x(this);yield*this.tell(w=='me'||!w?w:this.ac[w]||w,t)}}
  *wait(s){const e=this.t+s;while(this.t<e)yield}
  *until(f,s=30){const e=this.t+s;while(!f(this)){if(this.t>e)return false;yield}return true}
  *walk(p,way,sp){this.go(p,way,sp);const e=this.t+60;while(p.way&&this.t<e)yield}
  // ---------- what the player can do. One list; the first one is on E, others on 1, 2, 3 or a tap. auto: the body itself decides (standing in the road, walking past)
  *choose(L,o={}){const t0=this.t,far=o.far||46;this.pick=null;this.L=L;let i=0,bt=this.t+(o.first??3.5);
    for(;;){if(this.pick){const q=this.pick;this.pick=null;if(!q.stay)this.L=null;q.fn?.(this);if(q.say)yield*this.tell('me',q.say);if(!q.stay)return q.id;this.L=L}
      for(const q of L)if(q.auto&&(!q.if||q.if(this))&&q.auto(this)){this.L=null;return q.id}
      if(o.each)o.each(this,this.dt);const d=o.from?m(o.from.o||o.from,a.P.o):this.dist();if(d>far){this.L=null;return'gone'}if(o.ttl&&this.t-t0>o.ttl){this.L=null;return'late'}
      if(o.barks&&this.t>bt&&this.t>(this.sayEnd||0)+.6&&d<22){const b=o.barks[i++%o.barks.length];if(i<=o.barks.length*(o.rep||1))this.say(this.ac[b[0]]||b[0],b[1]);bt=this.t+(o.gap||6)+random()*2}yield}}
  list(){const o=a.P.o;return(this.L||[]).filter(q=>{if(!q.t||q.if&&!q.if(this))return false;if(q.cost&&a.S.money<q.cost)return false;const p=q.at===undefined?this.main:typeof q.at=='function'?q.at(this):q.at;if(!p||p=='any')return true;const c=p.o||(Array.isArray(p)?{x:p[0],z:p[1]}:p),d=hypot(c.x-o.x,c.z-o.z);return d<(q.r||2.3)}).slice(0,5)}
  // keeps the body busy for some seconds; walking off stops it. true when it was finished
  *work(label,sec,o={}){const x=a.P.o.x,z=a.P.o.z;let t=0;this.bar=[label,0];const f=o.face?.o||o.face;if(f)a.P.root.rotation.y=atan2(f.x-x,f.z-z);while(t<sec){if(hypot(a.P.o.x-x,a.P.o.z-z)>(o.r||.7)){this.bar=null;if(o.over&&a.P.over==o.over)a.P.over=null;return false}if(a.P.sp<.2){a.P.pose=o.pose||'work';if(o.over)a.P.over=o.over}t+=this.dt;this.bar=[label,t/sec];o.each?.(t,this.dt);yield}this.bar=null;if(o.over&&a.P.over==o.over)a.P.over=null;a.P.pose='idle';return true}
  *grab(k,how){const t=this.th[k];if(!t)return;a.P.root.rotation.y=atan2(t.o.x-a.P.o.x,t.o.z-a.P.o.z);const low=t.g.position.y-(a.P.root.position.y)<.45;if(low)a.P.pose='crouch';yield*this.wait(low?.55:.2);a.Snd.fx?.('cloth');this.hold(k,null,how);yield*this.wait(.25);if(low&&a.P.pose=='crouch')a.P.pose='idle'}
  // the thing in the player's hand goes to somebody
  *hand(k,p,how='hang'){yield*this.pass(k,a.P,p,how)}
  // somebody gives something to the player
  *get(k,p,how='hang'){if(!this.th[k])this.put(k,p.o.x,p.o.z);if(this.th[k].in?.p!==p)this.hold(k,p,how);yield*this.pass(k,p,a.P,how)}
  // from one pair of hands into the other; both reach out and look
  *pass(k,A,B,how){const t=this.th[k],n=A===a.P?B:A;if(!t)return;n.see='me';n.way=n.fol=null;if(m(n.o,a.P.o)<3){a.P.root.rotation.y=atan2(n.o.x-a.P.o.x,n.o.z-a.P.o.z);n.turn=atan2(a.P.o.x-n.o.x,a.P.o.z-n.o.z)}
    const two=how=='both'?1:0;A.two=B.two=two;const x0=a.P.o.x,z0=a.P.o.z;press(A,'give',B);press(B,'take',A);yield*this.wait(.55);if(!this.th[k])return;this.unhand(t);this.hold(k,B,how);const ov=t.ov;press(B,'take',A);a.Snd.fx?.('cloth');yield*this.wait(.35);A.two=B.two=0;A.at=B.at=null;if(A.over=='give')A.over=null;if(t.in?.p===B)B.over=ov}
  // passers-by stop and look
  gawk(r=16,s=6){if(this.in)return;const c=this.main?.o||this;for(const p of a.peds)if(m(p.o,c)<r&&!(p.stop>s)){p.stop=s*(.6+random()*.7);p.pose=random()<.25?'phone':'look';p.root.rotation.y=atan2(c.x-p.o.x,c.z-p.o.z)}}
  dist(p=this.main){return p?m(p.o||p,a.P.o):hypot(this.x-a.P.o.x,this.z-a.P.o.z)}
  // the player stands on the carriageway, within n metres along the road of the point l
  inRoad(l=0,n=5){const o=a.P.o,[x,z]=this.at(l,0),F=this.F,dx=o.x-x,dz=o.z-z;return F.kind=='road'&&abs(dx*F.ux+dz*F.uz)<n&&dx*F.nx+dz*F.nz<-.45&&dx*F.nx+dz*F.nz>-2*F.w}
  seen(p){return seen(p.o.x,p.root?.position.y??0,p.o.z)}
  fx(f){a.apply(f)}
  fxs(n,o){a.Snd.fx?.(n,o)}
  tone(...x){a.Snd.tone(...x)}
  end(how,o={}){if(this.over)return;this.over=how;done(this.id,how,{...o,D:this})}
  // ---------- each frame ----------
  tick(dt){this.dt=dt;this.t+=dt;
    if(this.state=='find'){let r;for(let i=0;i<2;i++){r=this.gen.next();if(r.done)break}if(r.done){if(!r.value){this.dead=1;this.none=1;return}this.F=r.value;this.c=this.F.at(0,.5);this.state='load';this.load().catch(e=>{console.warn('deed',this.id,e.stack||e);this.dead=1})}return}
    if(this.state=='load')return;if(a.inside!==this.in){if(!this.out)this.out=this.t;if(!this.over&&(this.in||this.t-this.out>90))this.quit();if(this.in)this.clean();else if(this.over)this.clean();return}this.out=0;
    if(this.gen){let r;try{r=this.gen.next()}catch(e){console.warn('deed',this.id,e.stack||e);r={done:1}}if(r.done){this.gen=null;this.L=null;this.bar=null;if(!this.over)this.nobody();for(const k in this.th)if(this.has(k)&&!this.th[k].keep)this.drop(k);this.arms();for(const p of Object.values(this.ac))if(!p.way&&!p.stay)this.leave(p)}}
    for(const f of this.extra)f(this,dt);this.solid();this.grips(a.P);if(!this.met&&this.dist()<18)this.met=1;if(!this.gen)this.fade(dt)}
  // people and cars do not stand inside the player
  solid(){const o=a.P.o;if(a.car)return;for(const p of Object.values(this.ac)){if(p.gone||p.y0>.3)continue;const dx=o.x-p.o.x,dz=o.z-p.o.z,d=hypot(dx,dz);if(d<.5&&d>1e-3&&!p.thru){const k=.5-d;if(p.fol||p.way){p.o.x-=dx/d*k;p.o.z-=dz/d*k}else{o.x+=dx/d*k;o.z+=dz/d*k}}}
    for(const c of Object.values(this.cars)){const s=sin(c.yaw),k=cos(c.yaw),dx=o.x-c.x,dz=o.z-c.z;let u=dx*k-dz*s,v=dx*s+dz*k;const A=c.wid/2+.28-abs(u),B=c.len/2+.28-abs(v);if(A>0&&B>0){if(A<B)u+=Math.sign(u||1)*A;else v+=Math.sign(v||1)*B;o.x=c.x+u*k+v*s;o.z=c.z-u*s+v*k}}}
  // after the end everybody goes on with the day; bodies and things go only when nobody looks
  fade(){this.end0??=this.t;const old=this.t-this.end0;let left=0;const o=a.P.o,go=(x,y,z)=>{const d=hypot(x-o.x,z-o.z);return d>62||d>(this.in?9:20)&&!seen(x,y,z)||old>150&&!seen(x,y,z)||old>400};
    for(const[k,p]of Object.entries(this.ac)){if(p.o&&go(p.o.x,p.root.position.y,p.o.z)||this.exit&&!p.way&&hypot(p.o.x-this.exit[0],p.o.z-this.exit[1])<.9)this.bye(k);else left++}
    for(const[k,t]of Object.entries(this.th)){if(t.in?!this.ac[t.in.p.role]&&t.in.p!==a.P:go(t.o.x,t.g.position.y,t.o.z))this.drop(k);else left++}
    for(const[k,c]of Object.entries(this.cars)){if(c.drive){c.drive(this.dt)}if(go(c.x,0,c.z)){this.uncar(k)}else left++}
    if(!left)this.dead=1}
  bye(k){const p=this.ac[k];if(!p)return;p.gone=1;for(const[q,t]of Object.entries(this.th))if(t.in?.p===p)this.drop(q);p.root.parent?.remove(p.root);p.root.traverse(o=>o.isSkinnedMesh&&o.skeleton.dispose());const i=a.extras.indexOf(p.ex);if(i>=0)a.extras.splice(i,1);delete this.ac[k]}
  uncar(k){const c=this.cars[k];a.scene.remove(c.g);const i=a.extras.indexOf(c.ex);if(i>=0)a.extras.splice(i,1);delete this.cars[k]}
  // a situation that the player never came near has not happened to him: it may come again
  nobody(){if(this.met||this.in)this.end('ignored',{s:0});else this.over='unseen'}
  quit(){if(!this.over)this.d.quit?this.d.quit(this):this.nobody();this.gen=null;this.L=null;this.bar=null;for(const k in this.th)if(this.has(k))this.drop(k);this.arms()}
  // the player's arms are his own again
  arms(){const P=a.P;if(['give','take','carry','photo','point','throw','eat','ear','clap','dance'].includes(P.over))P.over=null;P.two=P.load=0;P.at=null}
  clean(){if(!this.over||this.gen)this.arms();for(const f of this.off)try{f(this)}catch{}this.off=[];for(const k in this.th)this.drop(k);for(const k in this.ac)this.bye(k);for(const k in this.cars)this.uncar(k);this.dead=1}
}
const free=g=>{g.parent?.remove(g);g.traverse(o=>{if(o.userData.own)o.geometry.dispose()})};
// ---------- words on the screen: the line where the town is overheard ----------
let line=null;function show(n,t,sec,own){const e=$('heard');if(!e)return;line={n,t,own,end:performance.now()+sec*1000,html:(n? $t`<b>${a.esc(n)}</b> `:'')+a.esc(t)};put()}
function put(){const e=$('heard');e.classList.remove('on');e.innerHTML=line.html;line.is=e.innerHTML;e.classList.toggle('own',!!line.own);e.style.animation='none';e.style.opacity=1}
function lines(){if(!line)return;const e=$('heard');if(performance.now()>line.end){e.style.opacity='';e.style.animation='';e.classList.remove('on');line=null}else if(e.innerHTML!=line.is)put()}
// the other things one can do, as buttons beside the prompt
let html='';function chips(){let h='';const D=cur;if(D&&a.mode=='play'&&!a.car&&!talking()){if(D.mark){const[q,t]=D.mark,p=q.o||q,w=wrap(atan2(p.x-a.P.o.x,p.z-a.P.o.z)-a.yaw-PI);h+= $t`<span class="ddb">${a.esc(t)}, ${Math.max(1,Math.round(m(p,a.P.o)/3)*3)} m, ${abs(w)<.45?'straight on':abs(w)>2.5?'behind you':w>0?'to the left':'to the right'}</span>`}if(D.bar)h+= $t`<span class="ddb"><i style="transform:scaleX(${D.bar[1].toFixed(2)})"></i>${a.esc(D.bar[0])}</span>`;const L=D.list();if(!D.bar)h+=rest(L).map((q,i)=> $t`<button data-i="${i}"><kbd>${i+1}</kbd>${a.esc(q.t)}</button>`).join('')}
  if(!box){box=document.createElement('div');box.id='deed';$('low')?.append(box);const s=document.createElement('style');s.textContent='@media(max-width:1200px){body:not(.touch) #heard{bottom:74px;width:min(620px,38vw)}}#deed{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:8px}#deed:empty{margin:0}#deed button,#deed span{pointer-events:auto;position:relative;overflow:hidden;background:var(--glass);color:inherit;border:1px solid var(--line);box-shadow:var(--thick);border-radius:14px;padding:7px 14px 7px 8px;font:inherit;font-size:15.5px;text-align:left;min-height:42px}#deed .ddb{padding:8px 16px}#deed .ddb i{position:absolute;inset:0;background:rgba(255,190,80,.30);transform-origin:0 50%}@media(max-width:760px){#deed{gap:6px}#deed button,#deed span{font-size:14.5px}}';document.head.append(s);
    box.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();e.stopPropagation();choose(+b.dataset.i)})}
  if(h!=html){html=h;box.innerHTML=h}}
// E is for the thing under the hands. What costs money, harms somebody (q:1) or can be done anywhere is on 1, 2, 3 (or a tap), so that E never does it by accident
const eOf=L=>L.find(q=>q.e||!q.cost&&!q.q&&q.at!='any'),rest=L=>{const e=eOf(L);return L.filter(q=>q!==e)};
const choose=i=>{const q=cur&&rest(cur.list())[i];if(!q)return false;a.Snd.ui();cur.pick=q;chips();return true};
// ---------- the record, and what comes back ----------
export function done(id,how,o={}){const r=rec(),S=a.S,D=o.D,w=D?.main?.n||o.who||'';const saw=o.seen??(o.g?1:0);
  r.done.push({id,how,s:o.s||0,day:S.day,min:S.min|0,at:o.at||placeName(),x:D?.x|0||a.P?.o.x|0,z:D?.z|0||a.P?.o.z|0,who:o.who??w,...(o.g&&{g:o.g}),seen:saw,told:0});if(r.done.length>80)r.done.splice(0,r.done.length-80);S.flags['d_'+id]=how;const L=LIST.find(d=>d.id==id)?.abc?.[how];S.flags[ $t`d_${id}_${L||(how=='ignored'?'n':how)}`]=1;
  if(o.fx)a.apply(o.fx);if(o.tr)for(const k in o.tr)S.tr[k]=clamp(S.tr[k]+o.tr[k],0,100);
  if(o.like&&D)for(const[k,v]of Object.entries(o.like)){const p=D.ac[k];if(!p)continue;const q=r.ppl[id+'_'+k]??={n:p.n,l:p.look0,like:0};q.like=clamp(q.like+v,-50,50);q.last=S.day;a.more.MORE.talk?.change?.(p.rec?.id||id+'_'+k,{trust:v})}
  for(const q of o.due||[]){const p=q.k=='meet'&&!q.l&&D?.ac[q.who?.slice(id.length+1)];if(p){q.l=p.look0;q.n??=p.n}}for(const q of o.due||[])r.due.push({...q,...(q.here&&D?.F&&!D.in&&{f:keepF(D.F)}),at:a.abs()+(q.h||24)*60,re:id});if(o.post)a.more.MORE.phone?.deed?.(o.post[0],{at:placeName(),x:o.post[1]});S.log.length<400&&o.log&&S.log.push([S.day,...o.log]);a.save()}
const placeName=()=>{const o=a.inside?a.outPos:a.P.o;return o&&W.roadAt(o.x,o.z,60,r=>r.n)?.r.n||'town'};
const msg=(from,t,re)=>{const r=rec(),ph=a.more.MORE.phone;r.msgs.push({day:a.S.day,min:a.S.min|0,from,t,re,new:1});if(r.msgs.length>40)r.msgs.shift();a.Snd.fx?a.Snd.fx('buzz'):a.Snd.good();if(ph?.msg)ph.msg(from,t);else a.toast( $t`Message from ${from}: ${t}`)};
// things that need no meeting: a message, a price, a line from a passer-by, a bill
function comeBack(q){const r=rec();if(q.k=='msg'){msg(q.from,q.t,q.re);if(q.fx)a.apply(q.fx);return true}if(q.k=='price'){r.price={off:q.off,until:a.abs()+(q.days||4)*1440,n:q.n||'the stall',t:q.t};if(q.msg)msg(...q.msg,q.re);return true}if(q.k=='fine'){a.apply(q.fx);a.toast(q.t);return true}if(q.k=='job'){a.S.rep=clamp(a.S.rep+(q.rep||5),0,100);msg(q.from||a.job()?.boss||'Work',q.t,q.re);return true}
  if(q.k=='gossip'){if(a.inside||a.car)return false;const p=a.peds.filter(p=>m(p.o,a.P.o)<9&&!(p.stop>4)&&seen(p.o.x,p.root.position.y,p.o.z)).sort((x,y)=>m(x.o,a.P.o)-m(y.o,a.P.o))[0];if(!p)return false;p.stop=5;p.pose='talk';p.root.rotation.y=atan2(a.P.o.x-p.o.x,a.P.o.z-p.o.z);show('A passer-by',q.t,clamp(1.5+q.t.length*.055,2.5,7));return true}return null}
// ---------- when ----------
const talking=()=>!!a.more.MORE.talk?.busy;
const calm=()=>a.mode=='play'&&!a.busy&&!a.ride&&!a.car&&a.S.seen.a1&&paused<=0&&!talking()&&!a.more.any?.('onduty'),hour=(h,w)=>!w||(w[0]<w[1]?h>=w[0]&&h<w[1]:h>=w[0]||h<w[1]);
const okNow=d=>{const S=a.S,h=a.hr(),raining=(a.sky.st.rain>.25),I=a.inside,k=I?I.kind=='mall'?'mall':'shop':'street';const own=d.kind=='shop'?'shop':d.kind=='mall'?'mall':'street';if(own!=k&&!(d.also||[]).includes(k))return false;if(k=='shop'&&(I.b?.job||I.b?.place&&!d.places||I.name=='Your home'||I.set?.kind==undefined&&/home|worship|classroom|clinic|factory|office|farm/.test(I.kind)))return false;if(d.rain===1&&!raining||d.rain===0&&raining)return false;if(!hour(h,d.h))return false;if(d.if&&!d.if(S,a))return false;const last=rec().done.filter(q=>q.id==d.id).pop();return!last||S.day-last.day>=(d.every||5)};
function next(){const L=LIST.filter(okNow);if(!L.length)return null;const D=rec().done,w=d=>(d.w||1)*(D.some(q=>q.id==d.id)?.35:1)*(d.sort&&d.sort==rec().sort?.35:1);let s=L.reduce((n,d)=>n+w(d),0)*random();for(const d of L)if((s-=w(d))<=0)return d;return L[0]}
export function begin(d,o){if(cur)return null;const D=new Live(d,o);if(d.kind=='shop'||d.kind=='mall'||a.inside){D.F={kind:'room',ry:0,out:PI,along:PI/2,w:0,at:(x,z)=>[x,z]};const e=a.inside.kind!='mall'&&a.inside.acts.find(q=>q.t=='exit');if(e)D.exit=[e.x,e.z+.2];const s=roomSpot(d);if(!s){D.dead=1;return null}D.c=s;D.F.at=(x,z)=>[s[0]+x,s[1]+z];D.state='load';D.load().catch(e=>{console.warn('deed',d.id,e.stack||e);D.dead=1})}rec().sort=d.sort;return cur=D}
// a place in a room for somebody who comes in: the door, or in the mall a free bit of floor behind the player
function roomSpot(d){const I=a.inside,o=a.P.o;if(I.kind!='mall'){const e=I.acts.find(q=>q.t=='exit');return e?[e.x,e.z]:[0,0]}const y=a.yaw;for(const R of d.close?[4.5,6,7.5]:[11,9,13,7])for(let i=0;i<14;i++){const an=y+(random()-.5)*(d.close?6.2:2.2),x=o.x+sin(an)*R,z=o.z+cos(an)*R,q={...o,x,z,on:null};I.collide(q,.45);if(hypot(q.x-x,q.z-z)<.02&&I.acts.every(c=>c.t!='exit'||hypot(c.x-x,c.z-z)>3)){const u=v1.set(o.x,(o.h||0)+1,o.z).clone(),w=v2.set(x,(o.h||0)+1,z).clone();if(!I.clearLine||I.clearLine(u,w)>R-.4)return[x,z]}}return null}
function tick(dt){if(!a.S)return;lines();for(let i=olds.length-1;i>=0;i--){olds[i].tick(dt);if(olds[i].dead)olds.splice(i,1)}
  if(cur){cur.tick(dt);if(cur.dead){if(!cur.none)cur.clean();else wait=6;cur=null}else if(!cur.gen&&cur.state=='run'){olds.push(cur);cur=null;wait=a.inside?120:150+random()*110}}chips();Marks.tick(dt,a,rec(),id=>cur?.id==id||olds.some(o=>o.id==id),t=>{if(line||cur&&cur.met)return false;show('',t,clamp(1.6+t.length*.055,2.6,7));return true});
  if(!a.busy)paused-=dt;if(cur)return;if(force&&force[0]!='change'){const[f,o]=force;force=null;begin({...(LIST.find(d=>d.id==f)||{...BACK[f],id:f}),...o?.d},o);return}if(!calm())return;wait-=dt;if(a.inside){indoor+=dt;if(indoor<5)return}else indoor=0;
  const now=a.abs(),r=rec();if((since-=dt)<0){since=2.5;for(let i=0;i<r.due.length;i++){const q=r.due[i];if(q.at>now||now-lastBack<(q.k=='msg'||q.k=='gossip'?60:180))continue;if(q.k=='meet'){if(a.inside&&a.inside.kind!='mall'||olds.length||near(a.P.o))continue;r.due.splice(i,1);lastBack=now;begin({...BACK.meet,range:q.range,cast:{who:{l:q.l||r.ppl[q.who]?.l||{g:'m',e:'c',a:'m',outfit:'shirt'},n:q.n||r.ppl[q.who]?.n||'Somebody',at:[0,1.2]}},kind:a.inside?'mall':'walk'},q);return}if(BACK[q.k]){if(a.inside||olds.length||!hour(a.hr(),BACK[q.k].h))continue;if(q.f){const l=hypot(q.f[1]-a.P.o.x,q.f[2]-a.P.o.z);if(l<18||l>48)continue}/* it waits where it happened */r.due.splice(i,1);lastBack=now;begin(BACK[q.k],q);return}const k=comeBack(q);if(k){r.due.splice(i,1);lastBack=now;return}if(k===null)r.due.splice(i--,1)}}
  if(wait>0||olds.length>1)return;if(!a.inside&&near(a.P.o)){wait=8;return}const d=next();if(d)begin(d);wait=d?5:25}
// ---------- for others ----------
const SAY={2:'kind',1:'fair',0:'unknown'};
const F={name:'deeds',
  init(x){a=x;globalThis.__deeds=F;hooks=worldHooks(W);rec();const n=rec().done.length;wait=n?60+random()*60:70},
  tick,onduty:()=>!!cur&&!!cur.met&&!cur.over,near(){if(!cur||a.car||cur.bar||talking())return null;const q=eOf(cur.list());return q?['E',q.t,()=>{cur&&(cur.pick=q)},{first:true}]:null},
  key(c){if(!cur||a.car||talking())return false;const k=/^Digit([1-4])$/.exec(c);return k?choose(k[1]-1):false},
  entered(){indoor=0;if(wait<40&&random()<.6)wait=random()*8;else wait=max(wait,35)},left(){indoor=0;wait=max(wait,25)},
  bought(it){const r=rec(),S=a.S;if(r.price&&a.abs()>r.price.until)r.price=null;if(r.price&&it.rm>0&&/cafe|restaurant|food|shop|coffee/.test(it.kind||'')){const v=Math.max(.5,Math.round(it.rm*r.price.off*2)/2);setTimeout(()=>{a.apply({money:v});a.toast(r.price?.t|| $t`${a.rm(v)} comes back over the counter. “For you, this price.”`)},900)}
    const last=r.done.filter(q=>q.id=='change').pop();if(it.rm>0&&a.inside&&a.inside.kind!='mall'&&!cur&&(!last||S.day-last.day>6)&&(force?.[0]=='change'||S.shifts+r.done.length>0&&random()<.3)){force=null;setTimeout(()=>{if(!cur&&a.inside&&a.mode=='play')begin({...BACK.change},{it})},1500)}},
  get live(){return cur&&cur.state=='run'&&!cur.over?{id:cur.id,x:cur.x,z:cur.z}:null},
  hold(s){paused=max(paused,s)},add(o){done(o.id,o.how||'done',o)},
  probe(d){const g=findSpot(d);let r;do r=g.next();while(!r.done);return!!r.value},force(id,o){force=[id,o];wait=0},get cur(){return cur},get olds(){return olds},LIST,BACK,begin,
  gossip(S=a.S){const L=rec(S).done.filter(q=>q.g&&q.seen&&q.told<2&&(S.day*1440+S.min)-(q.day*1440+q.min)>90),q=L[L.length-1-(random()*min(3,L.length)|0)];if(!q)return null;q.told++;return{t:$c(["I heard ",0],q.g),id:q.id,s:q.s}},
  repute(S=a.S){const L=rec(S).done.filter(q=>q.seen).slice(-12);if(L.length<2)return'unknown';const s=L.reduce((n,q)=>n+q.s,0)/L.length;return s>.8?'kind':s>.2?'fair':s<-.8?'trouble':s<-.25?'careless':'unknown'},
  last:(S=a.S,n=1)=>rec(S).done.slice(-n),did:(S,id)=>rec(S).done.filter(q=>q.id==id).pop()||null,msgs:(S=a.S)=>rec(S).msgs,read(i){const q=rec().msgs[i];if(q)q.new=0},
  phone(){const r=rec(),L=r.msgs.slice(-6).reverse();for(const q of L)q.new=0;return L.length? $t`<h3>From people you met</h3><div class="list">${L.map(q=> $t`<div><b>${a.esc(q.from)}</b><span>Day ${q.day}</span><p>${a.esc(q.t)}</p></div>`).join('')}</div>`:''}
};
export default F;export{makeDog,place,along};
