// Body language: one table of poses that everybody calls by name.
//   const p=api.more.act(P,'eat_chopsticks',{at:{x,y,z}});  await p -> true when it ran to its end, false when it was cut off;  p.stop() ends it softly;  api.more.act(P,null) stops what runs
// Works for the player and for anybody else, standing or sitting. Trunk, legs and head go through js/acts/body.js, arms and things through js/more/hands.js.
// A pose without a length runs until stop(); the player ends it by walking away. Names and options: S/r4/hands.md.
import * as T from 'three';import {solve,size as solveSize,clamp,lerp,ease} from '../acts/body.js';import {lookAt} from '../people.js';import {make,thing,size} from './things.js';
const{PI,sin,cos,min,max,abs,hypot,exp,random,atan2}=Math,V=(...a)=>new T.Vector3(...a),Qn=()=>new T.Quaternion(),q1=Qn(),Y_=V(0,1,0),seg=(t,a,b)=>ease(clamp((t-a)/(b-a),0,1)),pick=l=>l[random()*l.length|0],wrap=x=>atan2(sin(x),cos(x));
let A=null,L=null,Q=Qn();const LAST=new Map();
const B=(x,y,z)=>V(x,y,z).applyQuaternion(Q),/* where the body stands: after getting up it is a step before its root */foot=P=>V(0,0,P.B?.fwd||0).applyMatrix4(P.root.matrixWorld),bone=(P,n)=>V().setFromMatrixPosition(P.N[n].matrixWorld);
const seated=P=>P.pose=='sit'||P===A.P&&/^(sit|ground)$/.test(A.more.MORE?.acts?.now||'');
const W=(r,x,y,z)=>B(x,y,z).multiplyScalar(r.sc).add(foot(r.P)),sh=(r,s,o,u,a)=>B((s=='L'?1:-1)*o,u,a).multiplyScalar(r.sc).add(bone(r.P,`Bip01_${s}_UpperArm`));
const pt=o=>!o?null:o.isVector3?o:o.root?bone(o,'Bip01_Head'):Array.isArray(o)?V(...o):V(o.x,o.y??1,o.z),table=r=>(r.P.table??(r.sit?.74:.92))+foot(r.P).y;
// a hand: to = where the palm closes, or tip = what finger i touches; f fingers, n palm, both [outward, up, ahead] from the body; c how far it closes
// a passer-by of js/crowd.js with a bag or a cup: that arm stays with the thing, the other one talks
const loaded=P=>{const i=P.agent?.itN;return i&&i!='towel'};
const hand=(r,s,o)=>{const h=r.h;if(s=='R'&&loaded(r.P))return;let to=o.to;if(o.tip)to=tipTo(r.P,s,o.tip,o.f,o.n,o.c,o.i||1);if(o.via)to.lerp(o.via,1-o.k);if(r.dish&&(r.t<.34||r.out)){to=W(r,s=='L'?.21:-.21,0,.2);to.y=table(r)+.1}/* from the lap round the edge of the table, not through it */
  // a hand starts softly, also when its goal jumps to another place
  const q=(r.hs??={})[s]??={t:-9,t0:0,to:to.clone()};if(r.t-q.t>.12||q.to.distanceTo(to)>.1)q.t0=r.t;q.t=r.t;q.to.copy(to);h.ov[s]={to,f:o.f,n:o.n,c:o.c,flat:o.flat,r:(o.r??15)*(.16+.84*seg(r.t-q.t0,0,.34)),lean:0}};
const AN=[1.15,1.45,.9],e1=Qn(),Z_=V(0,0,1);
function tipTo(P,s,at,f,n,c,i){const b=j=>P.N[`Bip01_${s}_Finger${i}${j}`];const m=P.N[`Bip01_${s}_Hand`].matrixWorld,u=V().setFromMatrixColumn(m,0).length(),k=i==1&&c>.8?.94:1;const p=V(2.2,0,0).applyQuaternion(e1.setFromAxisAngle(Z_,AN[2]*c*k)).add(b('2')?.position||V(2,0,0)).applyQuaternion(e1.setFromAxisAngle(Z_,AN[1]*c*k)).add(b('1')?.position||V(3,0,0)).applyQuaternion(e1.setFromAxisAngle(Z_,AN[0]*c*k)).add(b('').position);
  const sd=s=='L'?1:-1,F=B(f[0]*sd,f[1],f[2]).normalize(),N=B(n[0]*sd,n[1],n[2]);N.addScaledVector(F,-N.dot(F)).normalize();const X=V().crossVectors(F,N);return pt(at).clone().addScaledVector(F,-(p.x-8.6)*u).addScaledVector(N,-(p.y-2.9)*u).addScaledVector(X,-p.z*u)}
export const tips=(P,s,i=1)=>{const b=P.N[`Bip01_${s}_Finger${i}2`];return V(2.2,0,0).applyMatrix4(b.matrixWorld)};
const it=(n,m,o)=>({i:0,n,m,left:1,...(o&&{o})}),hold=(r,s,n,st,o)=>{const h=r.h;if(h[s]&&!h[s].temp)h.me?L.stash(h,s):L.clear(h,s);const i=it(n,thing(n)?.m,o),sl=L.put(h,s,i,{temp:1,style:st});(r.own??=[]).push([s,sl]);return sl},let_=(r,s)=>{const o=r.own?.find(q=>q[0]==s&&r.h[s]===q[1]);if(o)L.clear(r.h,s)};
// the head: to its left, up, ahead
const axes=P=>{const up=V().setFromMatrixColumn(P.N.Bip01_Head.matrixWorld,0).normalize(),sd=B(1,0,0);up.applyQuaternion(q1.setFromAxisAngle(sd,-.24));sd.addScaledVector(up,-sd.dot(up)).normalize();return[sd,up,V().crossVectors(sd,up)]};
const tool=(r,s,n)=>{const sl=hold(r,s,n,'util');sl.s={...sl.s,g:[0,0,0]};return sl};
const extra=(r,o)=>{(r.ex??=[]).push(o);o.userData.held=1;(r.P.root.parent||A.scene).add(o);A.post?.prepare?.(o);return o};
const knee=(s,p=[-.01,.075,-.06])=>({knee:s,p:s=='L'?p:[-p[0],p[1],p[2]],f:[s=='L'?-.25:.25,-.35,1],n:[0,-1,-.2],c:.25,flat:1,pole:[s=='L'?1:-1,-.5,-.6]});

// ---------- a dish on the table, and the way of a bite from it to the mouth ----------
function dish(r,n){if(r.dish)return;const o=r.o;if(o.at){r.dish=pt(o.at).clone();return}const s={...thing(n)},f=W(r,0,0,.40);f.y=table(r);const g=make(s,.75);g.position.copy(f);g.quaternion.copy(Q);extra(r,g);r.bowl=g;r.dish=f.add(V(0,s.m=='bowl'?.05:.03,0))}
// between the lips; d = how far before them, the way the face looks
const lips=(r,d=0)=>{const[,up,ah]=axes(r.P);return L.mouth(r.P).addScaledVector(up,-.013*r.sc).addScaledVector(ah,.006+d)};
// u: how far a bite is 0..1; done(1) at the mouth
const bites=(r,t,T0)=>{const n=Math.floor(t/T0),u=t/T0-n;if(r.n!==n){r.n=n;r.did=0;r.j=random()*2-1;r.k=random()}return u};
const mors=(r,m,o,at,on)=>{if(on&&!r.mo)r.mo=extra(r,make({m,o},1));if(r.mo){r.mo.visible=on;if(on){r.mo.position.copy(at);r.mo.quaternion.copy(Q)}}};
const took=(r,s='plate')=>{if(r.did)return;r.did=1;if(r.h.me)A.Snd.hit?.(s,.09);r.o.bite?.(r.n+1);if(r.o.bites&&r.n+1>=r.o.bites)r.last=r.t+.5};
const EAT=(u,a,b,c,d)=>seg(u,a,b)*(1-seg(u,c,d));

// ---------- smoke ----------
let SM=null;function puff(at,v,s=.05,k=1){const S=SM??=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,255,255,.8)');g.addColorStop(.5,'rgba(255,255,255,.28)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);return{i:0,l:Array.from({length:14},()=>{const o=new T.Sprite(new T.SpriteMaterial({map:t,color:0xc9ccd0,transparent:true,opacity:0,depthWrite:false}));o.visible=false;o.userData.held=1;return{o,t:9}})}})();
  const p=S.l[S.i++%S.l.length];p.t=0;p.v=v;p.s=s;p.k=k;p.o.position.copy(at);(A.inside?.scene||A.scene).add(p.o)}
const drift=dt=>{if(SM)for(const p of SM.l){if(p.t>2.4){if(p.o.visible){p.o.visible=false;p.o.removeFromParent()}continue}p.t+=dt;p.v.multiplyScalar(exp(-dt*2.2));p.o.position.addScaledVector(p.v,dt);p.o.position.y+=dt*.09;p.o.scale.setScalar(p.s*(1+p.t*2.6));p.o.visible=p.t>.02;p.o.material.opacity=.3*p.k*(1-p.t/2.4)**1.5}};
// the cigarette lies between two fingers and shows out of the palm, the filter on the side of the palm
const cigAt=(h,s,p,q)=>{const m=h.P.N[`Bip01_${s}_Hand`].matrixWorld,u=V().setFromMatrixColumn(m,0).length(),a=bone(h.P,`Bip01_${s}_Finger12`).lerp(bone(h.P,`Bip01_${s}_Finger22`),.5),y=V().setFromMatrixColumn(m,1).normalize(),F=V().setFromMatrixColumn(m,0).normalize();const ax=y.multiplyScalar(-1).addScaledVector(F,.25).normalize();q.setFromUnitVectors(Y_,ax);p.copy(a).addScaledVector(ax,-1.7*u)};

// ---------- drinking: the sip itself is the one of js/more/hands.js; here only a thing to drink from and the pauses ----------
const drink=(n,o)=>({up:1,start(r){r.sl=r.h.R&&!r.h.R.temp||r.h.L&&!r.h.L.temp?null:0;const f=r.h.me&&L.food(r.h);if(f&&f.s.cls=='drink'&&!r.o.show)r.real=1;else r.sl=hold(r,thing(n).st=='saucer'||HAND[n]=='L'?'L':'R',r.o.name||n,undefined,o);r.next=r.o.quick??.35},
  arms(r,t){if(r.h.act||t<r.next)return;if(!r.real&&!r.h[r.sl.side]){r.out=1;return}const left=()=>{r.k=(r.k||0)+1;r.next=t+1.6+random()*3.2;if(r.o.sips&&r.k>=r.o.sips)r.last=r.t+.5};r.next=t+99;
    L.chew(r.h,r.real?null:{sl:r.sl,on(c){c.it.left=max(.12,c.it.left-(r.o.k??.16));r.o.bite?.(r.k||1)}}).then(ok=>{r.next=r.t+.1;if(ok)left();else r.out=1})}}),HAND={};
// ---------- gestures while talking: [seconds, hands] ; b beats up and down with the words ----------
const G={open:[1.5,(r,s,b)=>hand(r,s,{to:sh(r,s,.05,-.30+b*.025,.33),f:[-.15,.22,1],n:[-.25,.95,-.1],c:.16})],
  chop:[1.2,(r,s,b)=>hand(r,s,{to:sh(r,s,-.04,-.25+b*.05,.36),f:[-.1,.3,1],n:[-1,0,-.1],c:.12,r:20})],
  pinch:[1.3,(r,s,b)=>hand(r,s,{to:sh(r,s,-.05,-.2+b*.03,.33),f:[-.25,.55,.8],n:[-.8,.1,-.35],c:.62})],
  chest:[1.5,(r,s,b)=>hand(r,s,{tip:bone(r.P,'Bip01_Spine2').add(B(s=='L'?-.05:.05,.03,.17*r.sc+b*.004)),f:[-.93,.25,.05],n:[-.05,.1,-1],c:.2,i:2})],
  away:[1.3,(r,s,b)=>hand(r,s,{to:sh(r,s,.2,-.22+b*.03,.38),f:[.35,.25,.9],n:[-.45,.8,.2],c:.18})],
  both:[1.7,(r,s,b)=>{for(const q of['R','L'])hand(r,q,{to:sh(r,q,.08,-.29+b*.02*(q==s?1:.6),.31),f:[-.05,.2,1],n:[-.45,.88,0],c:.18})}],
  frame:[1.5,(r,s,b)=>{for(const q of['R','L'])hand(r,q,{to:sh(r,q,.01+b*.03,-.24,.35),f:[-.1,.3,.95],n:[-1,.1,-.1],c:.28})}],
  count:[1.8,(r,s,b)=>{const o=s=='R'?'L':'R',p=sh(r,o,-.15,-.27,.29);hand(r,o,{to:p,f:[-.5,.55,.6],n:[-.35,.35,-.85],c:.18});hand(r,s,{tip:p.add(B(0,.075+b*.012,.02)),f:[-.8,.2,.5],n:[-.35,-.75,-.4],c:.32})}]};
const face=r=>pt(r.o.with||r.o.at);
// clavicles up
const shrug=(P,k)=>{for(const s of['L','R']){const c=P.N[`Bip01_${s}_Clavicle`],u=P.N[`Bip01_${s}_UpperArm`];if(!c||!u||k<.01)continue;c.updateWorldMatrix(true,true);const a=V().setFromMatrixPosition(c.matrixWorld),d=V().setFromMatrixPosition(u.matrixWorld).sub(a),ax=V().crossVectors(d,Y_).normalize(),pq=c.parent.getWorldQuaternion(Qn()),wq=c.getWorldQuaternion(Qn());wq.premultiply(q1.setFromAxisAngle(ax,k));c.quaternion.copy(pq.invert().multiply(wq));c.updateWorldMatrix(false,true)}};
const skull=(P,x,y,z)=>{const[sd,up,ah]=axes(P),k=P.root.scale.y;return bone(P,'Bip01_Head').addScaledVector(sd,x*k).addScaledVector(up,y*k).addScaledVector(ah,z*k)};

// down on the heels: heel of the back foot up, hips low, a long back and the face in sight. The clip below differs from body to body (3 to 30 degrees), so back and head get what is missing to the same angle
const far=(r,s,q)=>bone(r.P,`Bip01_${s}_UpperArm`).distanceTo(q)-.6*r.sc,slope=(P,u)=>{const f=u.clone().applyQuaternion(qc.copy(Q).invert());return Math.atan2(f.z,f.y)},qc=Qn();
const low=(r,t,d,free)=>{const P=r.P,n=min(1,1-Math.exp(-(t-(r.t0??t))*9)),sw=sin(t*.8+r.v*6)*.02;r.t0=t;P.root.updateWorldMatrix(true,true);const a=slope(P,bone(P,'Bip01_Neck').sub(bone(P,'Bip01_Pelvis'))),b=slope(P,V().setFromMatrixColumn(P.N.Bip01_Head.matrixWorld,0));r.a=clamp((r.a||0)+(d>0?d:-.02)*.07,0,.2);const l=.36+r.a*.9-a,h=.56+r.a*.3-b-l;r.ln=r.ln===undefined?l:lerp(r.ln,l,n);r.hd=r.hd===undefined?h:lerp(r.hd,h,n);
  const arm=s=>free(s)&&{[s]:{knee:s,p:s=='L'?[-.07,0,.10]:[.05,.05,.05],f:[s=='L'?-.45:.35,-.75,.5],n:[s=='L'?-.7:.7,-.2,-.6],c:.35,pole:[s=='L'?.7:-.7,-1,-.3]}};
  return{abs:1,seat:.13,lean:r.ln+sw,nod:r.hd+sin(t*.55+r.v*5)*.03,fwd:r.a*.8,turn:sw,feet:{L:{0:.12,1:.085,2:.16+r.a*.6},R:{0:-.10,1:.12,2:-.04,pitch:.6}},knee:{L:[.35,.8,1],R:[-.45,.2,1]},step:'R',hands:{...arm('L'),...arm('R')}}};
// ---------- the table. sec: length (none = until stop); up: only arms and head, one may walk; body -> pose for solve(); arms: after the trunk has moved ----------
export const POSES={
  eat_chopsticks:{start(r){dish(r,'Hor fun soup');r.c=tool(r,'R','chop');if(r.o.spoon!==0)r.s=tool(r,'L','spoon')},
    body(r,t){const u=bites(r,t,r.T??=3.1+random()*.7),m=r.m=EAT(u,.34,.5,.62,.78);return{lean:.13+.13*m,nod:.10-.02*m,free:r.sit,side:r.j*.02,gaze:m<.25?{w:r.dish.toArray()}:null,mouth:.13*seg(u,.45,.5)*(1-seg(u,.58,.63))+(u>.66||u<.2?.035*max(0,sin(t*8.5)):0)}},
    arms(r,t){const u=t/r.T-r.n,m=r.m,e=r.dish.clone().add(B(.012+.012*r.j,.012,-.01));if(u>.12&&u<.3)e.add(B(sin(u*62)*.012,.004,0));const lift=.05*seg(u,.26,.34),mp=lips(r,.004);e.y+=lift;const x=e.clone().lerp(mp,m);x.add(B(-.02*sin(m*PI),0,.03*sin(m*PI)));
      const d=B(.5,-.78,.36).normalize().lerp(B(.74,.02,-.62).normalize(),m).normalize();r.c.dir=d;hand(r,'R',{to:x.clone().addScaledVector(d,-.155),f:[-.62,-.12+.4*m,.74-.2*m],n:[-.5,-.72+.35*m,-.45],c:.68,r:22});
      const on=u>.27&&u<.6;mors(r,'strand',{c:r.o.c},x,on);if(on&&r.mo)r.mo.scale.y=1-.75*seg(u,.52,.6);
      if(r.s){const k=seg(u,.27,.36)*(1-seg(u,.7,.84)),low=r.dish.clone().add(B(.05,.0,-.015)),hi=x.clone().add(B(.004,-.068,.012));if(m>.02)hi.y=max(hi.y,r.dish.y+.05);const e2=low.lerp(hi,k),d2=B(-.5,-.72,.42).normalize().lerp(B(-.93,-.2,.1).normalize(),k).normalize();r.s.dir=d2;hand(r,'L',{to:e2.addScaledVector(d2,-.118),f:[-.62,-.1,.75],n:[-.5,-.75+.5*k,-.3],c:.7,r:22})}
      if(u>.56)took(r)}},
  eat_fork:{start(r){dish(r,'Nasi goreng');r.c=tool(r,'R','spoon');r.s=tool(r,'L','fork')},
    body(r,t){const u=bites(r,t,r.T??=3+random()*.7),m=r.m=EAT(u,.36,.52,.62,.78);return{lean:.11+.11*m,nod:.10-.02*m,free:r.sit,gaze:m<.25?{w:r.dish.toArray()}:null,mouth:.14*seg(u,.47,.52)*(1-seg(u,.58,.62))+(u>.66||u<.2?.035*max(0,sin(t*8.5)):0)}},
    arms(r,t){const u=t/r.T-r.n,m=r.m,p=seg(u,.06,.3),e=r.dish.clone().add(B(-.035+.03*p+.01*r.j,.006,-.01)),x=e.clone().lerp(lips(r,.004),m);x.y+=.05*seg(u,.3,.36)*(1-m)*(u<.7?1:0);const d=B(.62,-.62,.4).normalize().lerp(B(.86,-.1,-.42).normalize(),max(m,seg(u,.27,.34)*(1-seg(u,.72,.8))*.6)).normalize();
      r.c.dir=d;hand(r,'R',{to:x.clone().addScaledVector(d,-.118),f:[-.65,-.1+.3*m,.72],n:[-.5,-.7+.5*m,-.4],c:.7,r:22});
      const f=r.dish.clone().add(B(.065-.05*p*(1-seg(u,.32,.42)),.012+.03*seg(u,.32,.45)*(1-seg(u,.85,1)),.0)),g=B(-.56,-.68,.46).normalize();r.s.dir=g;hand(r,'L',{to:f.addScaledVector(g,-.136),f:[-.62,-.15,.75],n:[-.5,-.78,-.3],c:.7,r:20});
      mors(r,'morsel',{c:r.o.c??0xf4e2b8},x.clone().add(V(0,.007,0)),u>.24&&u<.58);if(u>.56)took(r)}},
  eat_hand:{start(r){dish(r,'Banana leaf rice')},
    body(r,t){const u=bites(r,t,r.T??=3.2+random()*.8),m=r.m=EAT(u,.38,.54,.64,.8);return{lean:.14+.13*m,nod:.10-.02*m,free:r.sit,gaze:m<.25?{w:r.dish.toArray()}:null,mouth:.16*seg(u,.47,.53)*(1-seg(u,.6,.64))+(u>.68||u<.2?.035*max(0,sin(t*8.5)):0),...(r.sit&&{hands:{L:knee('L',[.02,.08,-.1])}})}},
    arms(r,t){const u=t/r.T-r.n,m=r.m,a=u*19,c=1-seg(u,.05,.3),e=r.dish.clone().add(B(-.03+.02*cos(a)*c+.01*r.j,.004,.015*sin(a)*c)),x=e.clone().lerp(lips(r,.004),m);x.add(B(0,.03*sin(m*PI),.03*sin(m*PI)));const k=.55+.13*(1-c);
      hand(r,'R',{tip:x,i:2,f:[lerp(-.25,-.55,m),lerp(-.86,.72,m),lerp(.45,-.1,m)],n:[lerp(-.35,-.25,m),lerp(-.35,.1,m),-.88],c:k,r:20});mors(r,'morsel',{c:r.o.c??0xf4e2b8},x,u>.24&&u<.6);if(u>.58)took(r)}},
  drink_cup:drink('White coffee'),drink_glass:drink('Teh tarik',{c:0xb5601c}),drink_packet:drink('Iced lemon tea'),
  // something low: down to .5 m one bends, below that one goes down on the heels. touch:1 the hand goes to it
  look_low:{still:1,start(r){r.p=pt(r.o.at)||W(r,-.05,r.o.low??.25,.62);r.y=(r.p.y-foot(r.P).y)/r.sc;r.deep=r.o.crouch??r.y<.5;r.a=0;r.s=(r.h.R||loaded(r.P))&&!r.h.L?'L':r.h.L?'R':random()<.7?'R':'L';lookAt(r.P,null)},
    body(r,t){const g={w:r.p.toArray()},v=r.v,o=r.s=='R'?'L':'R',sw=sin(t*.8+v*6)*.025;if(r.deep){r.h.lmax=.04;return low(r,t,r.o.touch&&r.t>.3?far(r,r.s,r.p):0,s=>s!=r.s||!r.o.touch)}
      if(r.o.touch&&r.t>.3)r.a=clamp(r.a+(bone(r.P,`Bip01_${r.s}_UpperArm`).distanceTo(r.p)-.66*r.sc)*.09,0,.45);/* as far as the arm needs */const b=clamp(1.18-r.y*.62,.4,1);return{lean:b+sw+r.a,drop:.05+.05*b+r.a*.25,fwd:-.2*b+r.a*.3,turn:sw*.6,gaze:g,hands:{[o]:knee(o,[.01,.1,-.1]),...(!r.o.touch&&(v<.6?{[r.s]:knee(r.s,[.01,.1,-.1])}:{[r.s]:{p:r.s=='R'?[-.05,.93,-.24]:[.05,.93,-.24],f:[r.s=='R'?.85:-.85,-.35,-.1],n:[0,.1,-1],c:.4,pole:[r.s=='R'?-1:1,-.2,-.6]}}))}}},
    arms(r,t){if(!r.o.touch)return;const k=seg(t,.35,.85);if(k<.02)return;const p=r.p.clone().add(B(0,.01+.1*(1-k)+(t>1?.012*abs(sin(t*2.1)):0),-.1*(1-k)));hand(r,r.s,{tip:p,f:[-.12,-.62,.78],n:[-.1,-.72,-.6],c:.2});if(!r.did&&k>.98){r.did=1;r.o.then?.()}},end(r){r.h.lmax=0}},
  // P.pose=='crouch' of the player (animals, things on the ground): heel up, hips low, back long, the face stays in sight. The clip alone rounds the back, and a far hand bent it until the head was gone
  crouch:{still:1,start(r){r.a=0;r.h.lmax=.04},
    body(r,t){const h=r.h;let d=0;for(const s of['R','L']){const q=h.ov[s]?.to;if(q)d=max(d,far(r,s,q))}return low(r,t,d,s=>!h.ov[s]&&!h[s]&&!h.C)},
    end(r){r.h.lmax=0}},
  // something on a wall or far off: weight on one leg, hands behind the back or one at the chin
  look_at:{up:1,start(r){r.p=pt(r.o.at)||W(r,0,1.6,1.5);lookAt(r.P,null);r.a=r.h.L||r.h.R||r.h.C||r.sit?0:r.v<.55?1:2},
    body(r,t){return{free:1,lean:.10+.03*sin(t*.5),side:.06*sin(t*.42+r.v*6),turn:.04*sin(t*.6),gaze:{w:[r.p.x,r.p.y,r.p.z]},...(r.a==1&&{hands:{L:{p:[.03,.93,-.17],f:[-.85,-.5,-.05],n:[0,.1,-1],c:.4,pole:[1,-.3,-.5]},R:{p:[-.04,.97,-.165],f:[.85,-.5,-.05],n:[0,.1,-1],c:.4,pole:[-1,-.3,-.5]}}})}},
    arms(r,t){if(r.a!=2)return;const m=bone(r.P,'Bip01_Spine1');hand(r,'L',{to:foot(r.P).add(B(-.05,0,.19*r.sc)).setY(m.y),f:[-.98,.1,.12],n:[0,.15,-1],c:.3,r:11});hand(r,'R',{tip:L.mouth(r.P).add(B(-.012,-.062,0)),f:[-.35,.85,0],n:[-.25,.2,-1],c:.55,r:11})}},
  // over a counter or a glass case: h its top, d its edge ahead of the feet, at what is looked at
  lean_counter:{still:1,start(r){const o=r.o;r.y=(o.h??.95)+foot(r.P).y;r.d=o.d??.3;r.p=pt(o.at)||W(r,0,(o.h??.95)/r.sc-.22,r.d/r.sc+.35);r.two=o.two??random()<.6;lookAt(r.P,null)},
    body(r,t){const up=bone(r.P,'Bip01_Head').y-r.y,l=clamp(.32+(up-.55)*.5,.25,.62);return{lean:l,drop:.02,fwd:-.06-.2*l,turn:sin(t*.6+r.v*6)*.06,side:sin(t*.43)*.03,gaze:{w:r.p.toArray()}}},
    arms(r,t){const a=r.v<.5?'R':'L';for(const s of['R','L']){const x=(s=='L'?1:-1)*(s==a?.24:.2),p=foot(r.P).add(B(x,0,r.d+.075+(s==a?.03:0)));p.y=r.y+.017;if(s==a||r.two)hand(r,s,{to:p,f:[-.35,-.04,.94],n:[0,-1,-.02],c:.06,flat:1,r:12});else if(t%6>1.2&&t%6<4.4){const g=r.p.clone();g.y=r.y+.012;const q=foot(r.P).add(B(x*.4,0,r.d+.2));g.x=q.x;g.z=q.z;g.add(B(.03*sin(t*1.4),abs(sin(t*4))*.012,0));hand(r,s,{tip:g,f:[-.3,-.55,.78],n:[-.1,-.8,-.5],c:.3})}}}},
  // up to a shelf; take: the name of what comes down in the hand
  reach_shelf:{sec:2.6,still:1,start(r){r.p=pt(r.o.at)||W(r,-.12,1.86,.4);const l=r.p.clone().sub(foot(r.P)).applyQuaternion(Q.clone().invert());r.s=r.o.hand||(l.x>.06?'L':'R');lookAt(r.P,null)},
    body(r,t){const k=r.k=seg(t,.1,.7)*(1-seg(t,1.35,2.1)),s=bone(r.P,`Bip01_${r.s}_UpperArm`),far=clamp((s.distanceTo(r.p)-.6*r.sc)*1.1,0,.10)*k,sg=r.s=='L'?1:-1;r.up=lerp(r.up||0,far,.3);return{rise:r.up,...(r.up>.012&&{feet:{L:[.1,.085+r.up*.9,-.02,0],R:[-.1,.085+r.up*.9,.02,0]}}),lean:.05*k,side:-sg*.07*k,gaze:k>.05?{w:[r.p.x,r.p.y-.22,r.p.z]}:null}},
    arms(r,t){const k=r.k;if(t<1.0||!r.o.take&&t<1.35)hand(r,r.s,{tip:r.p,f:[-.05,.62,.78],n:[-.15,-.75,.6],c:t>.8?.42:.16,r:3+13*k});else if(t<2.1)hand(r,r.s,{to:r.p.clone().lerp(sh(r,r.s,-.02,-.3,.28),1-k),...L.ST[r.h[r.s]?.st||'cup'],r:14});
      if(!r.did&&t>.98){r.did=1;if(r.o.take){const n=r.o.take,i=typeof n=='string'?it(n,thing(n)?.m):n;const sl=L.put(r.h,r.s,i,{temp:r.o.keep?0:1});sl.from=new T.Matrix4().compose(r.p,Q,V(1,1,1));if(!r.o.keep)(r.own??=[]).push([r.s,sl])}r.o.then?.()}}},
  // what is in the hand is turned before the eyes
  look_hand:{sec:3.6,up:1,start(r){const h=r.h;let s=['R','L'].find(s=>h[s]&&(!r.o.hand||r.o.hand==s));if(!s){s=r.o.hand||'R';if(r.o.take)hold(r,s,r.o.take)}r.s=s},
    body(r,t){const k=r.k=seg(t,.05,.5)*(1-seg(t,(r.o.seconds||3.6)-.6,(r.o.seconds||3.6)-.05));return{nod:.16*k,lean:.05*k,side:(r.s=='L'?.04:-.04)*k,free:1}},
    arms(r,t){const sl=r.h[r.s],k=r.k,sg=r.s=='L'?1:-1,p=L.mouth(r.P).add(B(sg*.05,-.13,.27)),a=sin(t*1.9+r.v*3);if(sl){const S=L.ST[sl.st];if(k>.03)hand(r,r.s,{to:sh(r,r.s,...S.p).lerp(p,k),f:S.f,n:S.n,c:S.c,flat:S.flat,r:13});sl.yaw=a*.7*k}else if(k>.03)hand(r,r.s,{to:p,f:[-.5,.75,.2],n:[-.2*a,.25,-1],c:.15,r:13});
      const o=r.s=='L'?'R':'L';if(sl&&!r.h[o]&&r.v<.65&&k>.3&&t>.7)hand(r,o,{tip:p.clone().add(B(-sg*.035,-.005+.012*a,.0)),f:[-.6,.45,.6],n:[-.75,.0,-.5],c:.35})},end(r){const sl=r.h[r.s];if(sl)sl.yaw=0}},
  // small gestures between the words, never the same twice in a row
  talk:{up:1,start(r){r.g=null;r.w8=.15;r.o.with&&lookAt(r.P,r.o.with)},
    body(r,t){const b=r.b=sin(t*5.3+r.v*6)*.6+sin(t*8.1)*.4,on=r.o.mute?0:1;return{free:1,nod:.03*b*on,turn:.04*sin(t*.9+r.v*5),side:.025*sin(t*.63),lean:.03,smile:r.o.smile??.15,mouth:on*max(0,sin(t*13)*.5+sin(t*7.3)*.5)*.13*clamp(sin(t*1.3+r.v)*1.7+1.2,0,1)}},
    arms(r,t){const busy=s=>s=='R'&&loaded(r.P)||r.h[s]&&!r.h[s].temp||s=='L'&&r.h.C;if(!r.g&&t>r.w8){const free=['R','L'].filter(s=>!busy(s));if(!free.length)return;const n=Object.keys(G).filter(n=>n!=r.was&&(free.length>1||!/both|frame|count/.test(n)));r.g=r.was=pick(n);r.t0=t;r.s=random()<.68&&free.includes('R')?'R':free.at(-1);r.len=G[r.g][0]*(.85+random()*.5)}
      if(r.g){G[r.g][1](r,r.s,r.b);if(t-r.t0>r.len){r.g=null;r.w8=t+(random()<.35?.05:.4+random()*1.3)}}}},
  listen:{up:1,start(r){r.o.with&&lookAt(r.P,r.o.with);r.a=r.sit||loaded(r.P)||r.h.R||r.h.L||r.h.C?0:random()<.45?1:random()<.4?2:0;r.nx=.6},
    body(r,t){if(t>r.nx+1){r.nx=t+1.2+random()*2.8;r.two=random()<.4}const k=t>r.nx?sin(clamp((t-r.nx)/(r.two?.9:.5),0,1)*PI*(r.two?2:1))**2:0;return{free:1,nod:.12*k,side:.07*sin(t*.37+r.v*6),turn:.03*sin(t*.5),lean:.04,smile:r.o.smile??.18}},
    arms(r,t){if(!r.a)return;const m=bone(r.P,'Bip01_Spine1');if(r.a==1){for(const s of['R','L'])hand(r,s,{to:foot(r.P).add(B(s=='R'?-.012:.014,0,.165*r.sc+(s=='R'?.032:0))).setY(m.y-.12*r.sc+(s=='R'?.012:0)),f:[-.9,-.3,.2],n:[0,-.05,-1],c:.25,r:11})}
      else{hand(r,'L',{to:foot(r.P).add(B(-.05,0,.19*r.sc)).setY(m.y+.0),f:[-.98,.1,.12],n:[0,.15,-1],c:.3,r:11});hand(r,'R',{tip:L.mouth(r.P).add(B(-.012,-.062,.0)),f:[-.35,.85,.0],n:[-.25,.2,-1],c:.55,r:11})}}},
  laugh:{sec:2.5,up:1,start(r){r.a=loaded(r.P)||r.h.R||r.h.L?0:random()<.4?1:random()<.5?2:0;r.o.with&&lookAt(r.P,r.o.with)},
    body(r,t){const k=seg(t,0,.25)*(1-seg(t,1.9,2.5)),s=sin(t*21)*(.5+.5*sin(t*4.4+1.2));return{free:1,rate:30,lean:lerp(-.12,.2,seg(t,.35,1))*k+.018*s*k,nod:(-.18+.2*seg(t,.5,1.1))*k+.02*s,side:.05*k*(r.v-.5),smile:k,mouth:k*(.13+.05*s),drop:0}},
    arms(r,t){if(t<.2||t>2)return;if(r.a==1)hand(r,'R',{to:foot(r.P).add(B(-.04,0,.17*r.sc)).setY(bone(r.P,'Bip01_Spine1').y-.02),f:[-.95,.05,.2],n:[0,0,-1],c:.2,flat:1,r:12});else if(r.a==2)hand(r,'R',{to:L.mouth(r.P).add(B(-.015,-.045,.095)),f:[-.55,.82,.0],n:[-.1,.1,-1],c:.35,r:13})}},
  shrug:{sec:1.5,up:1,body(r,t){const k=r.k=seg(t,0,.3)*(1-seg(t,.95,1.4));return{free:1,side:(r.v<.5?.1:-.1)*k,nod:-.04*k,smile:.25*k}},
    arms(r,t){shrug(r.P,.3*r.k);if(t<1.1)for(const s of['R','L'])if(!r.h[s])hand(r,s,{to:sh(r,s,.13,-.29,.25),f:[.45,.15,.85],n:[-.15,1,.05],c:.14,r:13})}},
  scratch_head:{sec:2.5,up:1,start(r){r.s=(r.h.R||loaded(r.P))&&!r.h.L?'L':'R';r.b=random()<.4},
    body(r,t){const k=r.k=seg(t,0,.45)*(1-seg(t,1.8,2.4)),sg=r.s=='L'?1:-1;return{free:1,side:sg*.07*k,nod:.09*k,turn:-sg*.05*k}},
    arms(r,t){if(t>2.15)return;const sg=r.s=='L'?1:-1,w=t>.5?sin(t*24)*.011:0;hand(r,r.s,{tip:r.b?skull(r.P,sg*.045,.10+w,-.085):skull(r.P,sg*.066,.17+w*.3,.0+w),i:2,f:r.b?[-.72,.45,-.35]:[-.75,.5,.25],n:r.b?[-.35,-.1,.9]:[-.55,-.8,-.15],c:.4+(t>.5?.08*sin(t*24):0),r:t<.6?8:14,via:sh(r,r.s,.16,-.02,.3),k:seg(t,.12,.5)*(1-seg(t,1.85,2.1))})}},
  // paying: out of the pocket, over to at (a hand, a tray, a reader), back
  pay_note:pay('note'),pay_card:pay('card'),pay_phone:pay('phone'),
  // one cigarette, about five draws. For grown-ups who want to; what people and the law say comes from below
  smoke:{up:1,start(r){if(young(r.P))return'no';r.c=hold(r,'R','cig','cig');r.c.s={...r.c.s,pose:cigAt};r.nx=1.1;r.k=0;r.lit=0;r.wh=0},
    body(r,t){if(!r.d&&t>r.nx){r.d=t;r.len=2.7+random()*.6}let m=0,ex=0;if(r.d){const u=(t-r.d)/r.len;m=seg(u,.02,.26)*(1-seg(u,.5,.72));ex=seg(u,.66,.72)*(1-seg(u,.95,1));r.dr=u>.3&&u<.48;if(r.dr&&!r.lit)r.lit=1;if(ex>.3&&(r.pf=(r.pf||0)+1)%3==0){const p=lips(r,.02);puff(p,B((random()-.5)*.12,.02,.55),.045,.9)}if(u>1){r.d=0;r.k++;r.c.it.left=max(.05,1-r.k/(r.o.draws??5));r.nx=t+2.5+random()*3.5;if(r.k>=(r.o.draws??5))r.last=t+1}}r.m=m;r.ash=!r.d&&r.k&&r.nx-t<1.5&&r.nx-t>1;return{free:1,nod:-.05*ex+.03*m,side:r.sit?0:.03*sin(t*.4),turn:.05*sin(t*.33),mouth:.05*ex}},
    arms(r,t){const m=r.m,S=L.ST.cig,p0=r.sit?W(r,-.2,.80,.36):sh(r,'R',...S.p);if(r.ash)p0.y+=sin(t*22)*.006;const f=[lerp(-.1,-.78,m),lerp(-.55,.6,m),lerp(.84,.1,m)],n=[lerp(-.95,-.05,m),.05,lerp(-.1,-1,m)];let to=p0;if(m>.01){const x=lipTip(r,f,n);to=p0.clone().lerp(x,m);to.add(B(-.03*sin(m*PI),0,.05*sin(m*PI)))}hand(r,'R',{to,f,n,c:r.m>.4?.22:.32,r:20});
      if(r.lit&&(r.wh+=1)%14==0){const g=r.c.g.matrixWorld,e=V(0,.03+.04*r.c.it.left,0).applyMatrix4(g);puff(e,B(0,.06,0),.012,.5)}},
    end(r){if(r.h.me&&r.k>0&&!r.o.show){const i=A.more.own('butt');i.rub=1;i.left=0;L.make_room(r.h,'R');L.put(r.h,'R',i);L.sack()}}}};
// grip so that the filter end touches the lips
function lipTip(r,f,n){const P=r.P,at=lips(r,-.003),c=.22,a=tipTo(P,'R',V(),f,n,c,1),b=tipTo(P,'R',V(),f,n,c,2),u=.01*r.sc,F=B(-f[0],f[1],f[2]).normalize(),N=B(-n[0],n[1],n[2]);N.addScaledVector(F,-N.dot(F)).normalize();const g=a.lerp(b,.5).add(at);// finger tips at the lips; the filter end is 1.7 below the middle of the last joints, along the palm
  const tip=V().addScaledVector(F,-2.2*u*cos(AN[2]*c+AN[1]*c+AN[0]*c)).addScaledVector(N,-2.2*u*sin(AN[2]*c+AN[1]*c+AN[0]*c)),ax=N.clone().multiplyScalar(-1).addScaledVector(F,.25).normalize();return g.sub(tip).addScaledVector(ax,1.7*u)}
function pay(k){return{sec:k=='note'?2.1:2.5,start(r){const o=r.o;r.p=o.to?pt({x:foot(o.to).x,y:foot(o.to).y+1.08,z:foot(o.to).z}).lerp(foot(r.P).setY(foot(r.P).y+1.08),.46):pt(o.at)||W(r,-.1,1.04,.5);r.s=r.h.R&&!r.h.R.temp?'L':'R';if(k!='note'&&!o.at&&!o.to&&!o.bare){const g=extra(r,make({m:'reader',o:{}},1));g.position.copy(r.p);g.quaternion.copy(Q).multiply(q1.setFromAxisAngle(V(1,0,0),-1.05));r.p.add(B(0,.075,.02))}lookAt(r.P,o.to||null)},
  body(r,t){const m=r.m=seg(t,.75,1.15)*(1-seg(t,k=='note'?1.5:1.75,k=='note'?1.9:2.2));return{lean:.03+.1*m,nod:.10*seg(t,.4,.7)*(1-seg(t,1.7,2.1)),free:1}},
  arms(r,t){const s=r.s,pocket=W(r,(s=='L'?1:-1)*.185,.90,-.01);let sl=r.sl;if(t>.38&&!sl&&!r.paid){sl=r.sl=hold(r,s,k,k=='note'?'pinch':'cig',k=='note'?{n:r.o.rm>40?3:1,c:r.o.c}:undefined);if(k!='note')sl.s={...sl.s,pose:flatIn(k)}}
    if(t<.42)hand(r,s,{to:pocket,f:[-.05,-1,.12],n:[-1,0,-.1],c:.3,r:16});else if(t<(k=='note'?1.7:2.05)){const m=r.m,mid=sh(r,s,-.06,-.27,.3),f=k=='phone'?[-.35,.12,.93]:[-.28,.05,.95],n=k=='note'?[-.75,-.6,-.2]:k=='phone'?[-.35,.9,-.25]:[-.45,-.88,-.05],dip=k=='card'?.0:0,to=mid.clone();const goal=r.p.clone();if(k=='note')goal.add(B(0,.0,-.05));else if(k=='card')goal.add(B(s=='L'?.03:-.03,.03,-.085));else goal.add(B(s=='L'?.03:-.03,.03,-.08));to.lerp(goal,m);hand(r,s,{to,f,n,c:k=='phone'?.3:.55,flat:0,r:15})}
    if(!r.did&&t>(k=='note'?1.35:1.45)){r.did=1;if(k=='note'){r.paid=1;let_(r,s);if(r.h.me)A.Snd.hit?.('coin',.2)}else if(r.h.me)A.Snd.tone?.(1320,.09,.05,'sine');r.o.then?.()}
    if(k!='note'&&t>2.05&&t<2.3)hand(r,s,{to:pocket,f:[-.05,-1,.12],n:[-1,0,-.1],c:.3,r:14});if(k!='note'&&t>2.28)let_(r,s)}}}
// card and phone lie along the fingers, held by their lower end
const flatIn=k=>(h,s,p,q)=>{const m=h.P.N[`Bip01_${s}_Hand`].matrixWorld,u=V().setFromMatrixColumn(m,0).length(),F=V().setFromMatrixColumn(m,0).normalize(),N=V().setFromMatrixColumn(m,1).normalize(),up=k=='phone'?N.clone():N.clone().multiplyScalar(-1),X=V().crossVectors(F,up).normalize();q.setFromRotationMatrix(new T.Matrix4().makeBasis(X,F,up));L.gripAt(h.P,s,0,p);p.addScaledVector(F,k=='phone'?-.062:-.012).addScaledVector(N,k=='phone'?-.9*u:-.2*u)};
const young=P=>!!P.kid||P.root.scale.y<.8;

// ---------- one pose, frame by frame ----------
function act(P,name,o={}){if(P===undefined||P===null)P=A.P;const h=P?.root?L.of(P):null,old=LAST.get(P);if(old&&!old.gone){if(name&&old.name==name&&!o.again){Object.assign(old.o,o);old.out=0;return old.pr}
    // up from the heels or from a counter first, then the next pose
    if(name&&POSES[old.name].still&&old.w>.2){let off=0,q=null;old.out=1;const pr=old.pr.then(()=>off?false:q=act(P,name,o));pr.stop=()=>{off=1;q?.stop()};return pr}old.cut()}
  let res;const pr=new Promise(r=>res=r),d=POSES[name];pr.stop=()=>{};if(!d||!h||!P.N?.Bip01_R_Hand||h.act&&h.me||h.me&&(A.car||L.g)){res(false);return pr}
  const r={P,h,o,name,t:0,w:old?.name?old.w:0,v:random(),sc:P.root.scale.y,sit:seated(P),pr,over:P.over};P.root.getWorldQuaternion(Q);P.root.updateWorldMatrix(true,true);if(P.over&&!loaded(P))P.over=null;P.empty=1;
  const end=ok=>{if(r.gone)return;r.gone=1;h.pz=null;LAST.delete(P);try{d.end?.(r)}catch{}for(const[s,sl]of r.own||[])if(h[s]===sl)L.clear(h,s);for(const e of r.ex||[])e.removeFromParent();if(r.over&&!P.over)P.over=r.over;P.empty=0;res(ok)};
  r.cut=()=>end(false);pr.stop=()=>{r.out=1};if(d.start?.(r)==='no'){r.gone=1;res(false);return pr}LAST.set(P,r);
  const own=h.pa??={k:P.act?.k};h.pz=dt=>{r.t+=dt;P.root.getWorldQuaternion(Q);const nested=P.root.parent!==(A.inside?.scene||A.scene),sec=o.seconds??d.sec;
    if(h.me&&(A.car||L.g||A.mode=='cine'))return end(false);if(!r.out){if(sec&&r.t>=sec||r.last&&r.t>r.last){r.out=1;r.ok=1}else if((P.sp||0)>(d.up?2.6:.3)&&r.t>.25)r.out=1}
    r.w=clamp(r.w+(r.out?-dt/.32:dt/.26),0,1);if(r.out&&r.w<=0&&!(r.dish&&(r.o2=(r.o2||0)+dt)<.1))return end(!!r.ok);
    const s=d.body?.(r,r.t);if(s&&!nested){if(s.hands?.R&&loaded(P))delete s.hands.R;const was=P.act;own.mc=was?.mc;P.act=own;const fw=(P.B?.fwd||0)*r.sc/(s.abs?1:solveSize(P));if(fw>.01){for(const f in s.feet)s.feet[f]={...s.feet[f],2:s.feet[f][2]+fw};for(const q in s.hands)if(!s.hands[q].knee&&s.hands[q].p)s.hands[q].p=[s.hands[q].p[0],s.hands[q].p[1],s.hands[q].p[2]+fw]}if(d.up||r.sit||(P.y||0)>.02){s.free=1;delete s.feet;delete s.drop;delete s.rise;delete s.seat}solve(P,s,ease(r.w),dt);P.act=was;if(own.mc){(P.act??={}).mc=own.mc}}
    if(!r.out||r.dish&&r.w>.35)d.arms?.(r,r.t)};return pr}

// ---------- the player: a packet of cigarettes, where one may, who minds ----------
const NO=['“Outside, please. The fan brings it to everybody.”','“Not in here, boss. The sign is older than you.”','“Outside can. Inside, my wife can smell it from upstairs.”'],NEAR=['“Three metres from the tables, please. The yellow line.”','“People are eating here. Over there, can?”','“A bit further, boss. If the council comes, it’s my licence.”'],COUGH=['Somebody coughs, and does not mean the dust.','A woman moves her bag to the other shoulder and changes the side of the walkway.','A man looks at the smoke, then at you, then at his own empty pocket.','A boy asks his mother why. She says: “Later.”'];
const say=(t,p)=>{const e=A.$('heard');if(e){e.classList.remove('on');void e.offsetWidth;e.innerHTML=(p?`<b>${A.esc(p)}</b> `:'')+A.esc(t);e.classList.toggle('own',!p);e.classList.add('on')}};
const crowd=(m=4)=>{const o=A.P.o,L=A.inside?A.inside.people||[]:[...A.peds||[]];return L.filter(p=>p!==A.P&&p.root?.visible!==false&&hypot(p.root.position.x-o.x,p.root.position.z-o.z)<m).sort((a,b)=>hypot(a.root.position.x-o.x,a.root.position.z-o.z)-hypot(b.root.position.x-o.x,b.root.position.z-o.z))};
// a table with food within three metres: a stall of the street, or the tables put out before a coffee shop
const eatery=()=>{const o=A.P.o;try{for(const s of A.life?.spots||[]){const q=s.pos(V());if(hypot(q.x-o.x,q.z-o.z)<3&&/hawker|satay|roti|dim sum|tea|tau fu|kuih|stall/.test(s.role))return s.role}}catch{}return A.W?.eatery?.(o.x,o.z,3)||null};
let sv=null,run=null;const packs=()=>A.more.has?.(/^cigarettes/i);
function light(){const i=packs();if(!i)return false;if(run&&!run.gone)return true;if(A.car){return false}
  if(A.inside){const w=crowd(9).find(p=>p.duty||p.job?.staff||p.staff||p.pose=='work');if(w){lookAt(w,A.P);say(pick(NO),'')}else A.toast('Not in here. Outside.');return true}
  const e=eatery(),day=A.S.day;if(e&&sv.near!==day){sv.near=day;const w=crowd(5)[0];if(w){lookAt(w,A.P);act(w,'talk',{seconds:2.6,with:A.P})}say(pick(NEAR),'');return true}
  i.stk??=20;const p=act(A.P,'smoke',{});run={gone:0,e,t:0,seen:0};i.stk--;if(i.stk<=0)A.more.lose(i);A.save();p.then(()=>{run=null});run.p=p;return true}
function watch(dt){if(!run)return;run.t+=dt;if(run.t<4)return;if(!run.seen){run.seen=1;const c=crowd(3.4).filter(p=>!p.talking);if(c.length){lookAt(c[0],A.P);if(c[0]!==A.P)act(c[0],pick(['scratch_head','listen']),{seconds:2.2});setTimeout(()=>lookAt(c[0],null),4200);say(pick(COUGH))}}
  // second time beside a table on one day: the council's paper, the usual compound
  if(run.e&&run.t>9&&!run.law){run.law=1;const w=crowd(8)[0];if(w)lookAt(w,A.P);A.apply({money:-250,mood:-6});A.more.own?.('Receipt, council, RM 250');say('“Smoking within three metres of an eating place. Compound, two hundred and fifty. Please sign here. And here.”','Council officer');run.p.stop()}}
// ---------- the player looks at a thing of a room or orders at a counter: the body that belongs to it, found from what stands there ----------
const ray=new T.Raycaster(),shut=o=>{while(o){if(o.userData?.held||o===A.P.root||!o.visible)return 1;o=o.parent}return 0};
const cast=(o,d,far)=>{ray.set(o,d);ray.near=0;ray.far=far;const S=A.inside?.scene;if(!S)return null;return ray.intersectObjects(S.children.filter(c=>c.visible&&c!==A.P.root&&!A.inside.people?.some(p=>p.root===c)),true).find(q=>q.object.isMesh&&!q.object.isSkinnedMesh&&!shut(q.object))||null};
function facing(x,z){const P=A.P,p=P.root.position,dx=x-p.x,dz=z-p.z,d=hypot(dx,dz),y0=p.y,yaw=d>.3?atan2(dx,dz):P.root.rotation.y,F=V(sin(yaw),0,cos(yaw)),f=cast(V(p.x,y0+.72,p.z),F,1.1),top=f&&cast(V(p.x,y0+1.7,p.z).addScaledVector(F,f.distance+.1),V(0,-1,0),1.6),at=cast(V(x,y0+1.9,z),V(0,-1,0),1.9);return{yaw,d,edge:f?.distance,top:top?top.point.y-y0:0,y:at?at.point.y-y0:0,F,y0,p}}
let see=null;function gazeAt(a,order){const P=A.P,h=L.of(P);if(h.act||seated(P)||!A.inside||A.inside.kind=='mall')return;const q=facing(a.x,a.z),turn=dt=>{P.root.rotation.y+=wrap(q.yaw-P.root.rotation.y)*min(1,dt*8)};let n,o;
  if(q.edge<.62&&q.edge>.12&&q.top>.78&&q.top<1.2){n='lean_counter';o={h:q.top,d:q.edge+.02,...(order&&{two:true})};if(!order)o.at={x:a.x,y:q.y0+max(.5,min(q.y||9,q.top)),z:a.z}}
  else if(order)return;else{let y=q.y,x=a.x,z=a.z;if(q.d<.3||y<.12){x=q.p.x+q.F.x*.65;z=q.p.z+q.F.z*.65;const c=cast(V(x,q.y0+1.9,z),V(0,-1,0),1.9);y=c?c.point.y-q.y0:0}
    if(y>.12&&y<1.12){n='look_low';o={at:{x,y:q.y0+y,z},touch:hypot(x-q.p.x,z-q.p.z)<.8&&random()<.45}}else{n='look_at';o={at:{x:q.p.x+q.F.x*1.5,y:q.y0+1.55,z:q.p.z+q.F.z*1.5}}}}
  see={t:0,turn,n,o,p:null,order}}
const seeing=dt=>{if(!see)return;const e=see;e.t+=dt;if(e.t<.5)e.turn(dt);if(!e.p&&e.t>.12)e.p=act(A.P,e.n,e.o);const on=A.busy||A.mode!='play';if(e.t>1&&!on||A.car||!A.inside){e.p?.stop();see=null}};
const down=()=>{const P=A.P;if(!P)return;const h=L.of(P);if(P.pose!='crouch'){if(h.pz&&LAST.get(P)?.name=='crouch')LAST.get(P).out=1}else if(!h.pz&&!h.act&&!(P.sp>.3)&&A.mode!='cine'&&!A.car)act(P,'crouch')};
const always={tick(dt){drift(dt);for(const r of[...LAST.values()])if(!r.P.root.parent)r.cut();/* a walker who went out of sight goes back to the pool with empty hands */seeing(dt);down()}};
export default{name:'poses',lab:{POSES,tips,LAST,act},light,
  init(a){A=a;a.extras.push(always);L=a.more.hands||a.more.MORE?.hands?.lab;sv=a.S.more.poses??={};if(!Object.isExtensible(a.more))a.more={...a.more};Object.assign(a.more,{act,poses:()=>Object.keys(POSES),smoke:light})},
  // hook of main.js: something of a room is used. The body follows; what happens is decided there
  act(a){try{if(a?.t=='look')gazeAt(a);else if(a?.t=='food')gazeAt(a,1)}catch(e){console.warn('poses',e.message)}},
  tick(dt){L??=A.more.hands;if(!A.extras.includes(always))A.extras.push(always);watch(dt)},
  key(c){if(c!='KeyG'||!run)return false;run.p.stop();return true},
  near(){if(A.car||run||A.inside||!packs()||A.P.sp>.4)return null;const h=L.me();return h.R||h.act||h.pz?null:['G','Smoke a cigarette',light]}};
