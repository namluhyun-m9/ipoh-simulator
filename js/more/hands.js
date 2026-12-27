// What people hold. A thing that is bought is handed over, carried, drunk or eaten bite by bite, thrown into a bin, put down, given away, or hangs from the hand in a shopping bag.
// Works on top of the walk: after a body has been animated, the arm of the hand that holds something is set anew (two-bone reach) and the thing is placed in that hand. Contract for others: api.more.hold, drop, held, take, give, bite, own, bag, has, lose, model, reach.
import * as T from 'three';
import * as PP from '../people.js';
import {MENU} from '../culture.js';
import {tip as tipOf,ride} from './eat_show.js';
import {thing,make,mouthful,size,shot,girth,packs,has as isModel} from './things.js';
const {PI,min,max,abs,sin,cos,hypot,atan2,exp,sqrt,acos}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Qn=()=>new T.Quaternion(),clamp=(v,a,b)=>min(b,max(a,v)),ease=k=>k<=0?0:k>=1?1:k*k*(3-2*k),wrap=a=>atan2(sin(a),cos(a)),mix=(a,b,k)=>a+(b-a)*k,seg=(t,a,b)=>ease((t-a)/(b-a));
const X_=V(1,0,0),Y_=V(0,1,0),Z_=V(0,0,1),v1=V(),v2=V(),v3=V(),v4=V(),v5=V(),v6=V(),q1=Qn(),q2=Qn(),q3=Qn(),m1=new T.Matrix4(),ONE=V(1,1,1);
let A=null,D=null,TT=0;const H=new Map(),SIDES=['R','L'];

// ---------- arms ----------
const basis=(x,y,z,q)=>q.setFromRotationMatrix(m1.makeBasis(x,y,z));
function solve(A_,B,C,to,pole,qA,qB){const S=v1.setFromMatrixPosition(A_.matrixWorld),k=v2.setFromMatrixColumn(A_.matrixWorld,0).length(),la=B.position.length()*k,lb=C.position.length()*k,u=v2.copy(to).sub(S),len=u.length(),d=clamp(len,abs(la-lb)+.02,(la+lb)*.998);u.normalize();
  const p=v3.copy(pole).addScaledVector(u,-pole.dot(u)).normalize(),cA=clamp((la*la+d*d-lb*lb)/(2*la*d),-1,1),X=v4.copy(u).multiplyScalar(cA).addScaledVector(p,sqrt(1-cA*cA)),E=v5.copy(X).multiplyScalar(la),F=v6.copy(u).multiplyScalar(d).sub(E).normalize(),Y=p.addScaledVector(X,-p.dot(X)).normalize(),Z=E.crossVectors(X,Y);
  basis(X,Y,Z,qA);basis(F,Y.crossVectors(Z,F),Z,qB);return max(0,len-d)}
const CURL=[['',1.15],['1',1.45],['2',.9]];
// hand to a point: grip = where the palm closes (world), f = way of the fingers, n = way the palm looks (world), k = weight of the arm, kh = of the hand
// G: what the fingers close round (clasp of js/body.js), gk 0..1 how far; at: the place in the hand that goes to grip; way: where sticks or a spoon point (world), the hand turns to them
function arm(P,side,grip,f,n,curl,k=1,kh=k,flat=0,G=null,gk=0,at=null,way=null){const N=P.N,U=N[`Bip01_${side}_UpperArm`],E=N[`Bip01_${side}_Forearm`],W=N[`Bip01_${side}_Hand`];if(!U||!E||!W||kh<=.003)return 0;
  U.updateWorldMatrix(true,true);const s=v1.setFromMatrixColumn(W.matrixWorld,0).length(),fd=V().copy(f).normalize(),nm=V().copy(n);nm.addScaledVector(fd,-nm.dot(fd)).normalize();const hz=side=='R'?1:-1;if(way&&gk>0){const d=V(PP.PEN.d[0],PP.PEN.d[1],PP.PEN.d[2]*hz).normalize(),z=V().crossVectors(fd,nm),t=V().addScaledVector(fd,d.x).addScaledVector(nm,d.y).addScaledVector(z,d.z);q1.setFromUnitVectors(t,v5.copy(way).normalize());q2.identity().slerp(q1,gk);fd.applyQuaternion(q2);nm.applyQuaternion(q2)}
  const w=V().copy(grip).addScaledVector(fd,-(at?at[0]:flat?9.5:8.6)*s).addScaledVector(nm,-(at?at[1]:flat?1.6:2.9)*s),r=(at?.[2]&&w.addScaledVector(V().crossVectors(fd,nm),-at[2]*s),P.root.getWorldQuaternion(q3)),sd=side=='L'?1:-1,pole=V(sd*.5,-1,-.38).applyQuaternion(r),qa=Qn(),qb=Qn(),miss=solve(U,E,W,w,pole,qa,qb);
  const pu=U.parent.getWorldQuaternion(Qn()).invert(),u0=U.quaternion,e1=qa.clone().invert().multiply(qb);u0.slerp(pu.multiply(qa),k);E.quaternion.slerp(e1,k);U.updateWorldMatrix(false,false);E.updateWorldMatrix(false,false);
  const eq=E.getWorldQuaternion(Qn()),lo=eq.invert().multiply(basis(fd,nm,V().crossVectors(fd,nm),Qn()));let tw=2*atan2(lo.x,lo.w);if(tw>PI)tw-=2*PI;if(tw<-PI)tw+=2*PI;const tq=Qn().setFromAxisAngle(X_,tw*.55*kh);E.quaternion.multiply(tq);W.quaternion.slerp(tq.invert().multiply(lo),kh);
  if(curl!=null)for(let i=1;i<5;i++)for(const[j,a]of CURL){const b=N[ $t`Bip01_${side}_Finger${i}${j}`];if(b)b.quaternion.slerp(q1.setFromAxisAngle(Z_,a*curl*(i==1&&curl>.8?.94:1)),kh)}
  if(G&&gk>.01){const C=PP.clasp(P,side,G);for(let i=0;i<15;i++){const b=N[ $t`Bip01_${side}_Finger${i/3|0}${i%3||''}`];if(b)b.quaternion.slerp(q1.set(C[i*4],C[i*4+1],C[i*4+2],C[i*4+3]),kh*gk)}}
  U.updateWorldMatrix(false,true);return miss}
const gripAt=(P,side,flat,out,at)=>(at?out.set(at[0],at[1],at[2]||0):out.set(flat?9.5:8.6,flat?1.6:2.9,0)).applyMatrix4(P.N[`Bip01_${side}_Hand`].matrixWorld);

// ---------- ways to carry. Measured from the shoulder joint in metres: [outward, up, ahead]; f fingers, n palm in the same frame; c how far the hand closes; sw how much of the natural swing stays ----------
const ST={
  cup:{p:[.0,-.31,.27],f:[-.35,.12,.93],n:[-.95,0,-.35],c:.62},
  loop:{p:[-.02,-.17,.27],f:[-.55,-.1,.83],n:[-.8,-.35,-.5],c:.86},
  hang:{p:[.09,-.6,.03],f:[0,-1,.09],n:[-1,0,.05],c:.88,sw:.4},
  under:{p:[-.02,-.31,.29],f:[-.25,.02,.97],n:[-.1,1,0],c:.16,flat:1},
  pinch:{p:[-.03,-.27,.28],f:[-.45,.05,.9],n:[-.8,-.45,-.4],c:.58},
  stick:{p:[0,-.3,.26],f:[-.4,.05,.9],n:[-.92,0,-.4],c:.95},
  low:{p:[.07,-.55,.1],f:[0,-.98,.2],n:[-1,0,0],c:.95,sw:.25},
  bunch:{p:[-.08,-.27,.25],f:[-.6,.05,.8],n:[-.8,0,-.6],c:.9},
  flat:{p:[-.05,-.27,.29],f:[-.3,.25,.92],n:[-.35,.9,-.25],c:.32,flat:1},
  arm:{p:[.05,-.47,.17],f:[-.25,-.25,.93],n:[-.93,.35,-.1],c:.3},
  pull:{p:[.2,-.57,-.1],f:[.05,-.95,-.3],n:[-.7,0,.7],c:.95},
  dish:{p:[-.1,-.33,.31],f:[-.4,.02,.92],n:[-.1,1,-.05],c:.12,flat:1},
  util:{p:[-.02,-.29,.29],f:[-.62,-.12,.75],n:[-.55,-.75,-.3],c:.7},
  pop:{p:[-.06,-.31,.29],f:[-.35,.1,.93],n:[-.93,.05,-.35],c:.42},
  cig:{p:[.09,-.47,.2],f:[-.1,-.55,.84],n:[-.95,.1,-.1],c:.34},
  both:{p:[-.02,-.33,.3],f:[-.3,.1,.95],n:[-.85,.45,0],c:.35}};
ST.fing=ST.hang;ST.saucer=ST.dish;
const styleOf=(s,side)=>{let st=s.st;if(st=='hang'&&(s.m=='dbag'||s.m=='fishbag'))return'loop';if(st=='stick'&&s.sz.max.y-s.sz.min.y>.45)return'low';return ST[st]?st:'under'};

// what the hand closes round for a slot: radius of the thing where it is held; thick things lie further out of the palm
const LOOPS=[.7,8.6,2.9],closes=sl=>{if(!sl||sl.obj&&!/^(hang|loop|fing)$/.test(sl.st))return null;if(sl.gs!==undefined&&sl.gn==sl.st)return sl.gs;const st=sl.st,s=sl.s;sl.gn=st;let g=null;if(/^(hang|fing|loop|pull)$/.test(st))g=LOOPS;else if(st=='util')g='pen';else if(/^(cup|pinch|stick|low)$/.test(st)){const r=girth(s,s.g[1])*100;if(r>.2&&r<4.7)g=[max(.5,r),8.6+min(.8,r*.25),max(2.9,1.55+r)]}return sl.gs=g};
// ---------- slots ----------
// a slot is one thing in one hand: {it, s (spec), g (group in the body of the holder), st, pen (hangs), temp, rot (tilt of a sip)}
const spec=it=>{if(it.sp)return it.sp;let s=thing(it.n)||(isModel(it.m)&&thing(it.m))||thing('box');if(it.dine&&!it.box&&s.m=='dbag')s={...thing('glass'),n:it.n,o:{c:s.o.c??0xa9774a}};if(it.box)s=it.box=='dbag'?{...thing('dbag'),n:it.n,o:{c:s.o.c??0xa9774a}}:{...thing('foodbox'),n:it.n,...(packs(s.o?.f)&&{o:{f:s.o.f}}),cls:'dish',st:'dish',sips:s.sips,util:s.util||'hand',end:0,rub:1};
  s={...s};s.sz=s.m&&!s.obj?size(s):new T.Box3(V(-.1,-.1,-.1),V(.1,.1,.1));if(!s.g){const z=s.sz;s.g=/^(hang|fing)$/.test(s.st)?[0,z.max.y,0]:s.st=='stick'?[0,z.max.y-z.min.y>.5?.1:min(.06,z.max.y*.2),0]:s.st=='bunch'?[0,.1,0]:s.st=='cup'||s.st=='pinch'?[0,(z.max.y-z.min.y)*.42,0]:[0,0,0]}
  Object.defineProperty(it,'sp',{value:s,enumerable:false,configurable:true,writable:true});return s};
const respec=it=>{delete it.sp;return spec(it)};
const selfFed=s=>!!(s.sips&&(s.tip||s.ytip||s.st=='pinch')&&s.st!='saucer');
const me=()=>{const P=A.P;if(!P)return me.no??={P:{root:new T.Group(),N:{}},a:{},ov:{},R:null,L:null,C:null,W:[]};let h=H.get(P);if(!h){for(const[Q,o]of H)if(o.me){H.delete(Q);h=o;h.P=P;h.a={};for(const s of SIDES)if(h[s])P.root.add(h[s].g);if(h.C)P.root.add(h.C.g);for(const w of h.W)P.root.add(w.g);H.set(P,h);return h}h=mk(P);h.me=1}return h};
const mk=P=>{const h={P,a:{},ov:{},R:null,L:null,C:null,W:[],lean:0,nod:0};H.set(P,h);return h},of=P=>!P||P===A.P?me():H.get(P)||mk(P);
const shell=o=>{const g=new T.Group();g.matrixAutoUpdate=false;g.matrixWorldAutoUpdate=false;if(o)g.add(o);return g};
function fill(sl){const s=sl.s;sl.g.clear();if(sl.obj)sl.g.add(sl.obj);else{const o=make(sl.alt?{...s,...sl.alt}:s,sl.it.left??1);o.userData.held=1;sl.g.add(o)}sl.left=sl.it.left}
function put(h,side,it,o={}){clear(h,side);const s=o.obj?{m:'',obj:1,st:o.style||'cup',g:[0,0,0],sz:new T.Box3().setFromObject(o.obj),cls:'thing'}:o.style?{...spec(it),st:o.style}:spec(it),sl={it,s,obj:o.obj,temp:o.temp,g:shell(),side,rot:0,age:0};
  if(side=='R'&&s.st=='saucer'){sl.alt={m:'cuponly'};sl.s={...s,st:'cup',g:[0,.036,0]}}sl.st=styleOf(sl.s,side);if(o.from)sl.from=o.from.clone();fill(sl);h.P.root.add(sl.g);h[side]=sl;if(h.me&&!o.temp)it.at=side;A.post?.prepare?.(sl.g);hud(1);return sl}
function clear(h,side){const sl=h[side];if(!sl)return null;h[side]=null;sl.g.removeFromParent();hud(1);return sl}

// ---------- where a thing is in the hand ----------
const pP=V(),pQ=Qn(),bodyQ=Qn();
function pendulum(sl,at,len,dt,sit){const p=sl.pen??={q:V().copy(at).add(v1.set(0,-len,0)),o:V().copy(at).add(v1.set(0,-len,0))};if(p.q.distanceTo(at)>len*3){p.q.copy(at);p.q.y-=len;p.o.copy(p.q)}const n=max(1,Math.ceil(dt/.02)),d=min(.05,dt)/n;for(let i=0;i<n;i++){v1.copy(p.q).sub(p.o).multiplyScalar(exp(-d*3.2));v1.clampLength(0,.06);p.o.copy(p.q);p.q.add(v1);p.q.y-=9.8*d*d;v2.copy(p.q).sub(at);p.q.copy(at).add(v2.setLength(len));if(p.q.y>at.y-len*.55){p.q.y=at.y-len*.55}}return v3.copy(at).sub(p.q).normalize()}
// writes pP and pQ: place and turn of the model's origin
function place(h,sl,side,dt){const P=h.P,sd=side=='L'?1:-1,s=sl.s,st=sl.st,S=ST[st],g=gripAt(P,side,S.flat,V(),sl.at);pQ.copy(bodyQ);
  if(/^(hang|fing|loop)$/.test(st)){const up=pendulum(sl,g,max(.12,s.g[1]*.6),dt),ah=v4.set(st=='loop'?sd:0,0,st=='loop'?0:1).applyQuaternion(bodyQ);if(st=='loop'||s.m=='shoes')ah.set(1,0,0).applyQuaternion(bodyQ);const x=V().copy(ah).addScaledVector(up,-ah.dot(up)).normalize();basis(x,up,V().crossVectors(x,up),pQ);if(sl.up)pQ.slerp(q1.copy(bodyQ).multiply(q2.setFromAxisAngle(X_,-(sl.rot||0))),sl.up)}
  else if(st=='pull'){const y0=P.root.position.y,L=s.g[1],hh=max(.2,g.y-y0),bk=sqrt(max(.01,L*L-hh*hh)),b=V(0,0,-bk).applyQuaternion(bodyQ),up=V(-b.x,hh,-b.z).normalize(),x=V(1,0,0).applyQuaternion(bodyQ);basis(x,up,V().crossVectors(x,up),pQ)}
  else if(st=='low')pQ.multiply(q1.setFromAxisAngle(X_,1.42));
  else if(st=='bunch')pQ.multiply(q1.setFromEuler(new T.Euler(.35,0,sd*.12)));
  else if(st=='stick')pQ.multiply(q1.setFromAxisAngle(X_,.1-(sl.rot||0)));
  else if(st=='flat'){const tall=s.sz.max.y>s.sz.max.z*1.3;pQ.multiply(q1.setFromEuler(new T.Euler(tall?-.75:.35,tall?PI:0,0,'YXZ')))}
  else if(st=='arm'){const b=s.sz.getSize(v1),c=s.sz.getCenter(V()),U=P.N[`Bip01_${side}_UpperArm`],w=min(b.x,b.y,b.z),o=V(sd*(.02+w/2),-.33,.02).applyQuaternion(bodyQ).add(v2.setFromMatrixPosition(U.matrixWorld));if(b.x>=b.z&&b.x>=b.y)pQ.multiply(q1.setFromAxisAngle(Y_,PI/2));if(b.y>b.z&&b.y>b.x)pQ.multiply(q1.setFromAxisAngle(X_,PI/2));else if(b.y<b.x*.5)pQ.multiply(q1.setFromAxisAngle(Z_,PI/2));pP.copy(o).sub(c.applyQuaternion(pQ));return}
  else if(st=='both'){pP.copy(sl.mid||g);return}
  else if(st=='util'){if(sl.rest)sl.dir=body(P,.35,-.5,.75);if(sl.dir)pQ.setFromRotationMatrix(m1.lookAt(v1.set(0,0,0),sl.dir,Y_))}
  else if(st=='cig'){sl.s.pose(h,side,pP,pQ);return}
  else if(sl.rot)pQ.multiply(q1.setFromAxisAngle(X_,-sl.rot));
  if(sl.yaw)pQ.multiply(q1.setFromAxisAngle(Y_,sl.yaw));if(st=='under'&&s.st=='pinch')pP.set(0,0,0);else pP.set(...s.g);pP.applyQuaternion(pQ).multiplyScalar(-1).add(g)}
const setM=(sl,p,q,dt)=>{const m=sl.g.matrixWorld;if(sl.from){sl.age+=dt;const k=ease(sl.age/.2),a=V(),b=Qn(),c=V();sl.from.decompose(a,b,c);if(k>=1)sl.from=null;else{a.lerp(p,k);b.slerp(q,k);m.compose(a,b,ONE);for(const c of sl.g.children)c.updateMatrixWorld(true);return}}m.compose(p,q,ONE);for(const c of sl.g.children)c.updateMatrixWorld(true)};

// ---------- every frame, after the bodies have moved ----------
const W3=(a,sd,out)=>out.set(a[0]*sd,a[1],a[2]);
const stowed=h=>{const P=h.P,p=P.pose;return p=='drive'||p=='ride'||!h.keep&&(p=='work'||P.over)||h.me&&A.mode=='cine'};
function run(h,dt){const P=h.P,N=P.N;if(!P.root.parent||!N.Bip01_R_Hand)return;const hide=stowed(h),bikes=P.pose=='ride';P.root.updateWorldMatrix(true,false);P.root.getWorldQuaternion(bodyQ);const bq=bodyQ.clone(),sc=P.root.scale.y,sit=P.pose=='sit',tel=/^(phone|text)$/.test(P.pose)&&!h.busy,hid=d=>hide&&!((h[d]?.temp||h.R?.st=='both'&&h.R.temp)&&!/drive|ride/.test(P.pose)&&A.mode!='cine')||tel&&d=='R';
  if(h.act){h.at=(h.at||0)+dt*(h.slow??1);h.act(dt*(h.slow??1))}else{h.at=0;h.pz?.(dt)}bodyQ.copy(bq);
  if(P.item&&!tel&&(h.R||h.busy)&&P.item.visible){P.item.visible=false}
  // the back bends when a hand has to go far, the head follows what happens
  if(h.lean>.004)for(const b of['Bip01_Spine','Bip01_Spine1','Bip01_Spine2'])N[b]?.quaternion.multiply(q1.setFromAxisAngle(Z_,h.lean/3));if(abs(h.nod)>.004){N.Bip01_Head?.quaternion.multiply(q1.setFromAxisAngle(Z_,h.nod*.65));N.Bip01_Neck?.quaternion.multiply(q1.setFromAxisAngle(Z_,h.nod*.35))}
  h.nod+=((h.nodTo||0)-h.nod)*min(1,dt*9);let far=0;
  if(h.R?.rest&&!h.L&&!h.R.keep)clear(h,'R');const two=h.R?.st=='both'?h.R:null;if(two){const z=two.s.sz,U=v1.setFromMatrixPosition(N.Bip01_R_UpperArm.matrixWorld).add(v2.setFromMatrixPosition(N.Bip01_L_UpperArm.matrixWorld)).multiplyScalar(.5),hh=z.max.y-z.min.y;two.mid=V(0,sit?-.42:-.36-min(.16,hh*.35),.2+(z.max.z-z.min.z)/2).applyQuaternion(bq).add(U)}
  for(const side of SIDES){const sd=side=='L'?1:-1,sl=h[side],ov=h.ov[side],a=h.a[side]??={p:V(),f:V(),n:V(),c:.4,k:0,sw:0,flat:0};let S=null;
    if(!hid(side)||ov?.go){if(ov)S=ov;else if(two)S=ST.both;else if(sl)S=ST[sl.st];else if(side=='L'&&h.C&&!h.C.arm)S=ST.hang;else if(side=='L'&&h.C)S=ST.dish}
    a.on=S?min(1,(a.on||0)+dt*3.5):0;a.off=S?0:min(1,(a.off||0)+dt*3.5);/* a hand starts and lets go softly */const r=1-exp(-dt*(ov?ov.r||20:3+7*a.on));
    if(S){const Uw=v1.setFromMatrixPosition(N[`Bip01_${side}_UpperArm`].matrixWorld);let p;const f=W3(S.f,sd,v3),n=W3(S.n,sd,v4);
      if(ov?.to)p=v2.copy(ov.to).sub(Uw).applyQuaternion(q1.copy(bq).invert());else if(two&&!ov){const z=two.s.sz,w=(z.max.x-z.min.x)/2,low=w>.2;p=v2.set(sd*(low?w*.7:w+.012),low?z.min.y-.0:(z.max.y-z.min.y)*.3,-.02).applyQuaternion(bq).add(two.mid).sub(Uw).applyQuaternion(q1.copy(bq).invert());if(low){f.set(-sd*.35,.05,.9);n.set(0,1,0)}}
      else p=v2.set(S.p[0]*sd,S.p[1],S.p[2]).multiplyScalar(sc);
      if(!ov&&S===ST.hang&&sl?.s.m=='shoes')p.x+=sd*.05;if(sit&&!ov&&S===ST.hang)p.set(sd*.2,-.4,.2);
      if(a.k<.02){a.p.copy(p);a.f.copy(f);a.n.copy(n);a.c=S.c;a.flat=S.flat||0}else{a.p.lerp(p,r);a.f.lerp(f,r).normalize();a.n.lerp(n,r).normalize();a.c+=(S.c-a.c)*r;a.flat=S.flat||0}a.k+=(1-a.k)*(ov?r*.8:r);a.sw+=((S.sw||0)-a.sw)*r}else a.k=a.k<.01?0:a.k*(1-min(1,dt*(1.4+4.8*a.off)));
    const want=ov&&(ov.c??.4)<.3||hid(side)?null:closes(sl);if(want&&S){if(a.G!==want&&a.gk>.05)a.gk-=min(a.gk,dt*7);else{a.G=want;a.gk=min(1,(a.gk||0)+dt*(a.k<.3?9:6))}}else if(S)a.gk=max(0,(a.gk||0)-dt*7);
    const pen=a.G=='pen',gk=a.G?ease(a.gk||0):0,to=pen?PP.PEN.at:a.G,ix=pen?0:1,fl=ST[sl?.st]?.flat;if(sl){sl.at=gk>0&&!fl?[mix(8.6,to[ix],gk),mix(2.9,to[ix+1],gk),pen?to[2]*gk*(side=='R'?1:-1):0]:null}
    if(a.k>.003){const Uw=V().setFromMatrixPosition(N[`Bip01_${side}_UpperArm`].matrixWorld),m=arm(P,side,V().copy(a.p).applyQuaternion(bq).add(Uw),V().copy(a.f).applyQuaternion(bq),V().copy(a.n).applyQuaternion(bq),a.c,a.k*(1-a.sw),a.k,a.flat,a.G,gk,sl&&!a.flat?sl.at:null,pen&&sl?.dir);if(ov?.to&&ov.lean!==0)far=max(far,m)}
    if(ov)h.ov[side]=null}
  h.lean=clamp(h.lean+(far>.004?far*min(1,dt*9)*(h.lmax?2.6:1.6):-dt*1.1),0,h.lmax||.42);
  for(const side of SIDES){const sl=h[side];if(!sl)continue;if(sl.left!==sl.it.left&&!sl.obj)fill(sl);sl.g.visible=!hid(side);if(!sl.g.visible)continue;bodyQ.copy(bq);place(h,sl,side,dt);setM(sl,pP,pQ,dt)}
  if(h.C){const c=h.C;c.arm=!!(h.L&&!h.C.swap||two);c.g.visible=!hide;if(!hide){if(sit){const u=V(.4,0,.05).applyQuaternion(bq);setM(c,V(P.root.position.x+u.x,P.root.position.y,P.root.position.z+u.z),bq,dt);c.pen=null}
      else{const at=V();if(c.arm){const e=v1.setFromMatrixPosition(N.Bip01_L_Forearm.matrixWorld),w=v2.setFromMatrixPosition(N.Bip01_L_Hand.matrixWorld);at.copy(e).lerp(w,.22);at.y-=.03}else gripAt(P,'L',0,at);const up=V().copy(pendulum(c,at,.3,dt)),x=V(0,0,1).applyQuaternion(bq);x.addScaledVector(up,-x.dot(up)).normalize();basis(x,up,V().crossVectors(x,up),pQ);pP.set(0,-c.y,0).applyQuaternion(pQ).add(at);setM(c,pP,pQ,dt)}}}
  for(const w of h.W){w.g.visible=P.pose!='drive';w.at(P,bq,w)}
  if(!h.me&&!h.keep&&!h.pz&&!h.R&&!h.L&&!h.act&&h.lean<.01&&!(h.a.R?.k>.01)&&!(h.a.L?.k>.01)&&!h.C)H.delete(P)}
const ticker={tick(dt){TT+=dt;gest(dt);for(const h of[...H.values()]){if(!h.me)for(let o=h.P.root;o;o=o.parent)if(o.hold)o.hold=false;try{run(h,dt)}catch(e){if(!run.told){run.told=1;console.warn('hands',e.stack||e)}}}fly(dt)}};

// ---------- a sip, a bite ----------
const mouth=P=>{const b=P.N.Bip01_MUpperLip||P.N.Bip01_MJaw||P.N.Bip01_Head;P.N.Bip01_Neck.updateWorldMatrix(true,true);const m=V().setFromMatrixPosition(b.matrixWorld);if(b===P.N.Bip01_Head)m.add(V(0,.03,.1).applyQuaternion(bodyQ));return m};
const body=(P,x,y,z)=>V(x,y,z).applyQuaternion(bodyQ);
// what can be eaten now: in the right hand by itself, or from the left hand with the right
const food=h=>{const g=s=>s&&!s.temp&&s.s.sips&&!s.it.rub&&s.it.left>.004;return g(h.R)&&(selfFed(h.R.s)||h.R.alt)?h.R:g(h.L)?h.L:g(h.R)?h.R:null};
const sips=()=>{const h=me(),c=food(h);return c?Math.ceil(c.it.left*c.s.sips-.01):0};
function eat1(h,c){const it=c.it,s=c.s,k=1/s.sips,last=it.left-k<.02,fx=it.fx||{},f={};it.left=last?0:it.left-k;for(const[q,v]of Object.entries(fx))if(q!='money'){if(/^(hunger|energy|mood|social)$/.test(q))f[q]=v*k;else if(last)f[q]=v}A.apply(f);const dr=s.cls=='drink';
  if(last){if(s.rub||s.end=='dish'){it.rub=1;it.dish=s.end=='dish'&&!it.box?1:0;it.fx=null}else{const sd=h.R===c?'R':'L';it.gone=1;clear(h,sd);lose(it)}A.toast(it.say?it.say:last&&!dr?LAST[TT*7%LAST.length|0]:DRY[TT*7%DRY.length|0]);A.save()}hud(1)}
const LAST=['Last bite. That was good.','All gone. You look at the empty place for a moment.','Finished. Your fingers still smell of it.','The last bite is the best one.'],DRY=['The last sip. Mostly foam, still good.','Empty. You could have another.','Down to the bottom.','All gone, and it is still hot outside.'];
// h, o: only for poses (js/more/poses.js): anybody, with the thing o.sl that is only shown; o.on(slot) instead of eating it
function bite(h=me(),o=null){const c=o?.sl||food(h),eaten=o?(h,c)=>o.on(c):eat1;if(!c||h.act||h.me&&A.car||P_busy(h))return Promise.resolve(false);if(h.R&&h.R!==c)(h.me?stash:clear)(h,'R');
  return new Promise(res=>{let t=0,did=0;const P=h.P,s=c.s,end=()=>{h.act=null;h.nodTo=0;h.busy=0;c.rot=0;c.up=0;res(true)};h.busy=1;const dr=s.cls=='drink',snd=()=>{if(h!==me())return;A.Snd.fx?.(dr?(c.st=='loop'||s.m=='pcup'?'straw':'sip'):/mee|noodle|hor fun|laksa|soup|porridge|congee|kway teow|bihun|ramen/i.test(c.it.n||'')?'slurp':'bite');A.Snd.fx?.(dr?'gulp':'chew',{wait:.45,v:.7})};
    if(h.R===c){const o=ST[c.st],tall=.12+(1-c.it.left)*.75*(s.tilt||1),straw=c.st=='loop'||s.m=='pcup';
      h.act=dt=>{t+=dt;if(!h[c.side]&&!did)return end();const k=seg(t,0,.42)*(1-seg(t,1.0,1.35)),sip=seg(t,.38,.55)*(1-seg(t,.9,1.05));c.rot=dr&&!straw?k*.12+sip*tall:sip*.08;c.up=k;h.nodTo=straw?.16*k:-.2*sip*(dr?1:0)+.08*k;
        if(k>.01&&h[c.side]===c){const m=mouth(P),q=bodyQ.clone().multiply(Qn().setFromAxisAngle(X_,-c.rot)),z=s.sz,tip=s.tip?V(...s.tip):s.ytip?V(0,s.ytip[0]+(s.ytip[1]-s.ytip[0])*c.it.left,-.012):V(0,(z.max.y-z.min.y)*.5,c.edge??=z.min.z);if(!s.tip&&!s.ytip)tip.z=z.min.z+(1-c.it.left)*(z.max.z-z.min.z)*.9;
          const to=m.add(body(P,0,s.tip?-.016:c.st=='pinch'?-.042:-.048,c.st=='pinch'?.04:s.tip?.003:.02)).sub(tip.sub(V(...s.g)).applyQuaternion(q)),a=h.a.R,now=V().copy(a.p).applyQuaternion(bodyQ).add(v1.setFromMatrixPosition(P.N.Bip01_R_UpperArm.matrixWorld));now.lerp(to,k<.999?.25+.75*k:1);h.ov.R={to:k>.05?to.clone().lerp(now,1-k):now,...(c.st=='pinch'?{f:[-.55,.2,-.8],n:[-.35,.92,.05]}:{f:[-.62,.34,.7],n:[-.78,-.05,-.62]}),c:c.st=='pinch'?o.c-.2*k:o.c,flat:o.flat,r:4+21*seg(t,0,.35),lean:0}}
        if(!did&&t>.62){did=1;snd();eaten(h,c)}if(t>1.35)end()}}
    else if(c.st=='saucer'||s.st=='saucer'){let cup=null; // the cup is lifted off its saucer with the other hand
      h.act=dt=>{t+=dt;if(h.L!==c){if(cup&&h.R===cup)clear(h,'R');return end()}const up=seg(t,.3,.72)*(1-seg(t,1.15,1.55)),sip=seg(t,.68,.82)*(1-seg(t,1.02,1.15)),dn=V(0,.044,0).applyMatrix4(c.g.matrixWorld),m=mouth(P),rot=sip*(.35+(1-c.it.left)*.75),q=bodyQ.clone().multiply(Qn().setFromAxisAngle(X_,-rot)),to=m.add(body(P,0,-.018,.002)).sub(V(0,.024,-.04).applyQuaternion(q)),hold=t>.28&&t<1.6;to.lerp(dn,1-up);
        if(t<1.75)h.ov.R={to:hold?to:dn.add(body(P,-.03*(1-seg(t,0,.28)),.05*(1-seg(t,0,.28)),0)),f:[-.72,.05+.25*up,.62],n:[-.6,-.1,-.75],c:.62,r:3+21*seg(t,0,.3)};h.nodTo=up*.05-sip*.14;
        if(hold&&!cup){cup=put(h,'R',{n:c.it.n,left:c.it.left,m:'cuponly'},{temp:1});cup.alt={m:'cuponly'};cup.s={...cup.s,st:'cup',g:[0,.036,0]};cup.st='cup';fill(cup);cup.from=c.g.matrixWorld.clone().multiply(new T.Matrix4().makeTranslation(0,.008,0));c.alt={m:'saucer'};fill(c)}
        if(cup){cup.rot=rot;if(did)cup.it.left=c.it.left}if(!did&&t>.85){did=1;snd();eaten(h,c);c.left=c.it.left}
        if(!hold&&cup){clear(h,'R');cup=null;c.alt=null;fill(c);A.Snd.hit?.('cup',.25)}if(t>1.8){if(c.alt){c.alt=null;fill(c)}end()}}}
    else{const u=s.util||'hand',tool=u=='chop'||u=='spoon'||u=='fork'||u=='skewer',len=u=='chop'?.155:.135;let ut=null,mo=null;const side=h.L===c?'L':'R';if(side=='R'){h.R=null;c.side='L';h.L&&(h.me?stash:clear)(h,'L');h.L=c;c.it.at='L'}
      h.act=dt=>{t+=dt;if(h.L!==c&&!did){mo?.removeFromParent();if(ut&&h.R===ut)clear(h,'R');return end()}const inr=seg(t,0,.32),up=seg(t,.52,.92)*(1-seg(t,1.2,1.5)),dn=V(-.02,max(.02,(c.s.sz.max.y-c.s.sz.min.y)*.45),0).applyMatrix4(c.g.matrixWorld),m=mouth(P).add(body(P,0,-.034,.024)),d0=body(P,.45,-.75,.25).normalize(),d1=body(P,.6,.12,-.8).normalize(),d=d0.lerp(d1,up).normalize(),e=dn.lerp(m,up);if(t>.32&&t<.52)e.add(body(P,sin((t-.32)*31)*.012,0,0));
        if(tool&&!ut&&(u!='skewer'||t>.45)){ut=put(h,'R',{n:u,m:u,left:1},{temp:1,style:'util'});ut.s={...ut.s,g:[0,0,.0]}}
        if(ut){ut.dir=d.clone();h.ov.R={to:e.clone().addScaledVector(d,-len),f:[-.62,-.12+.35*up,.74],n:[-.5,-.75+.35*up,-.45],c:.7,r:9+14*inr}}else h.ov.R={to:e.clone().addScaledVector(d,u=='hand'?-.062:-.03),f:[-.62,-.35+.7*up,.7-.5*up],n:[-.6,-.6,-.5-.4*up],c:.62,r:9+14*inr};
        h.nodTo=up*.12+.1*inr*(1-up);if(u=='skewer'){if(ut&&t>1.12)ut.it.left=.1}else if(t>.5&&t<1.12&&!mo){mo=new T.Group();mo.add(mouthful(s));if(!ut){mo=shell(mo);P.root.add(mo)}}
        if(mo){if(ut)ride(mo,ut,len,bodyQ);else{mo.matrixWorld.compose(tipOf(P,d),bodyQ,ONE);mo.children[0].updateMatrixWorld(true)}if(t>1.12){mo.removeFromParent();mo=null}}
        if(!did&&t>1.0){did=1;snd();eaten(h,c)}if(t>1.5){mo?.removeFromParent();if(ut&&(u=='skewer'||!(h.L&&food(h))))clear(h,'R');else if(ut){ut.rest=1}end()}}}})}
const P_busy=h=>!!(G&&h.me);

// ---------- from hand to hand ----------
let G=null;const gest=dt=>{if(G){const g=G;g.t=min(g.till??1e9,g.t+dt*g.sp);try{g.fn(g.t,dt*g.sp)}catch(e){console.warn('hands gesture',e.stack||e);g.end()}}for(let i=AFTER.length;i--;)if(AFTER[i](dt))AFTER.splice(i,1)},AFTER=[];
addEventListener('keydown',()=>{if(G&&G.t>.15)G.sp=4});addEventListener('pointerdown',()=>{if(G&&G.t>.15)G.sp=4});
const NOTE=rm=>({n:'note',m:'note',left:1,o:{n:rm>40?3:1}});
const floorY=()=>A.P.root.position.y,at3=W=>W.root.parent===scene()?W.root.position:W.root.getWorldPosition(V());
// o: from (who gives) or to (who gets), it, side of the player, rm (pays with a note), low (from a machine). Resolves when the thing has changed hands.
function pass(o){if(G)return Promise.resolve(false);const P=A.P,h=me(),W=o.from||o.to,hw=W?of(W):null,sd=o.side||'R',was=A.busy;A.busy=true;h.busy=1;if(hw)hw.keep=1;h.keep=1;const pose=W?.pose,wr=W?.root.rotation.y,wp=W?.root.position.clone(),nest=W&&W.root.parent!==scene(),room=A.inside&&A.inside.kind!='mall'&&!nest;if(W&&!nest&&/work|phone|text|look|wait/.test(pose))W.pose='idle';PP.lookAt?.(W,P);PP.lookAt?.(P,W);if(W&&'stop'in W)W.stop=max(W.stop||0,4);
  return new Promise(res=>{const cash=o.from&&o.rm>0&&!h.R,t0=cash?0:.9,s=o.it?spec(o.it):null,gy=s?.g[1]||0,hang=s&&/^(hang|fing)$/.test(s.st);let sl=null,got=0,paid=0;const M=V(),MS=V();
    const own=nest?W.root.parent.children.filter(q=>q!==W.root&&q.visible):[];for(const q of own)q.visible=false;const way=nest&&!cineOff()?standAt(W):null,start=[P.o.x,P.o.z];let ws=sd=='R'?'L':'R',leg=0,back2=0,cs=way?0:film(M,W);if(way)h.lmax=.5;if(hw)hw.lmax=.62;const done=ok=>{G=null;h.lmax=0;if(hw)AFTER.push((t=>dt=>(t+=dt)>1&&(hw.lmax=0,1))(0));for(const q of own)q.visible=true;if(cs){A.shot(null);A.lens(A.fovFor(56));A.setView(P.root.rotation.y+PI)}h.nodTo=0;h.busy=0;h.keep=0;A.busy=was;if(hw){let t=0;hw.nodTo=0;if(nest){hw.keep=0;PP.lookAt?.(P,null)}const back=W.root.position.distanceTo(wp)>.03;if(!nest)AFTER.push(dt=>{t+=dt;const k=min(1,dt*4);W.root.rotation.y+=wrap(wr-W.root.rotation.y)*k;if(back){W.spd=t<.8?.5:0;W.root.position.lerp(wp,k)}if(t>1.4){W.root.rotation.y=wr;W.root.position.copy(wp);W.spd=0;hw.keep=0;if(W.pose=='idle')W.pose=pose;PP.lookAt?.(W,null);PP.lookAt?.(P,null);return 1}})}hud(1);res(ok)};
    G={W,hw,t:t0,sp:1,end:()=>done(got),fn(t,dt){const y=floorY(),pp=P.root.position;let d=.9,ang=P.root.rotation.y;
      // to the place at the cart, and back at the end
      if(way&&(leg<way.path.length||back2)){const to=back2?back2<2&&way.path.length>1?way.path.at(-2):start:way.path[leg],x=to[0]-P.o.x,z=to[1]-P.o.z,l=hypot(x,z),st=min(l,dt*(back2?1.1:1.5));if(l>.001){P.o.x+=x/l*st;P.o.z+=z/l*st;P.sp=back2?.8:1.4;const q=at3(W),aim=!back2&&l>.5?atan2(x,z):atan2(q.x-P.o.x,q.z-P.o.z);P.root.rotation.y+=wrap(aim-P.root.rotation.y)*min(1,dt*9)}pp.x=P.o.x;pp.z=P.o.z;if(l<=st+.001){if(back2){if(back2<2&&way.path.length>1)back2=2;else{P.sp=0;return done(true)}}else if(++leg>=way.path.length){P.sp=0;const u=q=>v1.setFromMatrixPosition(W.N[`Bip01_${q}_UpperArm`].matrixWorld).distanceTo(v2.set(P.o.x,v1.y,P.o.z));if(abs(u('L')-u('R'))>.08)ws=u('L')<u('R')?'L':'R';G.new=1}}if(!back2)G.t=t0;return}
      const fin=()=>{if(way?.path.length){back2=1;if(cs){A.shot(null);A.lens(A.fovFor(56));cs=0;A.setView(P.root.rotation.y+PI)}}else done(true)};
      if(W){const q=at3(W);ang=atan2(q.x-pp.x,q.z-pp.z);d=hypot(q.x-pp.x,q.z-pp.z);P.root.rotation.y+=wrap(ang-P.root.rotation.y)*min(1,dt*9);if(!nest)W.root.rotation.y+=wrap(ang+PI-W.root.rotation.y)*min(1,dt*7);
        if(!way&&d>1.02&&t<t0+.75){const ox=P.o.x,oz=P.o.z,st=min(d-1,dt*1.15);P.o.x+=sin(ang)*st;P.o.z+=cos(ang)*st;(A.inside||A.W).collide(P.o,.28);if(!A.inside)A.life?.collide?.(P.o,.3);if(hypot(P.o.x-ox,P.o.z-oz)>st*.4)P.sp=1.1;pp.x=P.o.x;pp.z=P.o.z;
          if(room){const e={x:q.x-sin(ang)*st*.6,z:q.z-cos(ang)*st*.6};A.inside.collide(e,.22);const mv=hypot(e.x-q.x,e.z-q.z);if(mv>st*.2&&hypot(e.x-wp.x,e.z-wp.z)<.5){q.x=e.x;q.z=e.z;W.spd=.7}else W.spd=0}}else if(room)W.spd=0}
      const a=clamp(d*(way?.52:.48),.3,W?.72:.56),wide=d>1.0,cy=wide?1.02:.98;M.set(pp.x+sin(ang)*a,y+(o.low?.5:max(hang?1.12:1.1,cy+gy+(hang||s?.st=='loop'?.02:.04))),pp.z+cos(ang)*a);if(o.y)M.y=y+o.y;if(way){const sh=v1.setFromMatrixPosition(W.N.Bip01_L_UpperArm.matrixWorld).y-hw.lean*.12;M.y=min(y+1.38,max(sh+.08,y+1.0),max(M.y,at3(W).y+way.top(M.x,M.z)+gy+.07))}const sa=max(a,d-.8);MS.set(pp.x+sin(ang)*sa,M.y,pp.z+cos(ang)*sa);if(G.new){G.new=0;cs=film(M,W)}if(!W)M.y=o.low?M.y:min(M.y,y+1.08);
      const S=s?ST[styleOf(s)]||ST.under:ST.pinch,hf={f:hang||s?.st=='loop'?[-.25,-.05,.96]:S.flat?[-.2,.05,.97]:[-.35,.1,.93],n:hang||s?.st=='loop'?[-.85,-.4,0]:S.n,c:S.c,flat:S.flat,r:17},small=o.from&&s?.st=='pinch',low3=(Q,q)=>V((q=='L'?1:-1)*.22,.8,.3).applyQuaternion(Q.root.getWorldQuaternion(Qn())).add(at3(Q));
      // paying: a note goes over
      if(cash&&t<1.0){const n1=M.clone();n1.y=max(y+1.26,M.y);n1.x=(M.x+MS.x)/2;n1.z=(M.z+MS.z)/2;const mk=(hh,q)=>{const x=put(hh,q,NOTE(o.rm),{temp:1,style:'pinch'});return x};
        if(!paid&&!h.R){paid=1;mk(h,'R')}if(paid<2&&t<.72)h.ov.R={to:n1.clone().add(V(-sin(ang)*.05,0,-cos(ang)*.05)),...PIN,r:14};if(t>.22)hw.ov.L={to:(t<.66?n1:low3(W,'L')).clone().add(V(sin(ang)*.05,0,cos(ang)*.05)),...PIN,r:t<.66?14:11};
        if(paid==1&&t>.58){paid=2;const m=h.R?.g.matrixWorld.clone();clear(h,'R');const x=mk(hw,'L');if(m)x.from=m;A.Snd.hit?.('coin',.25)}}
      if(paid==2&&t>=.98&&hw.L?.it.n=='note'){paid=3;clear(hw,'L')}
      if(o.from){if(t>.95&&!got){const up=t>1.18;hw.ov[ws]={to:up?MS:low3(W,ws),...hf,...(small&&{f:[-.2,.05,.97],n:ST.under.n,c:ST.under.c,flat:1}),r:up?12:14};if(up&&!sl){sl=put(hw,ws,o.it,{temp:1,style:{both:'under',arm:'under',pinch:'under',pull:'hang'}[s.st]})}
          if(t>1.3){h.ov[sd]={to:small?M.clone().setY(M.y+gy+.025):M,...hf,c:t<1.75?.1:hf.c,r:13};h.nodTo=.22;hw.nodTo=.15}
          if(t>1.78){got=1;const m=sl.g.matrixWorld.clone();clear(hw,ws);o.done(m);A.Snd.hit?.(s.cls=='drink'?'cup':'plate',.18)}}
        else if(got&&t<1.95)h.ov[sd]={to:M,...hf,r:12};if(got&&t>2.0&&t<2.35)hw.nodTo=.3;if(t>2.45)fin()}
      else if(o.to){const tk=t-t0;if(!got){h.ov[sd]={to:M,...hf,r:12};if(tk>.25)hw.ov[ws]={to:MS,...hf,c:tk<.75?.1:hf.c,r:12};if(tk>.8){got=1;const sl0=h[sd],m=sl0?.g.matrixWorld.clone();clear(h,sd);sl=put(hw,ws,o.it,{temp:o.temp});if(m)sl.from=m;o.done?.(sl)}}else if(tk>1.05)hw.nodTo=.25;if(tk>1.5)done(true)}
      else{const tk=t-t0;if(tk<.55)h.ov[sd]={to:M,...hf,c:tk<.4?.1:hf.c,r:12};h.nodTo=.2;if(tk>.42&&!got){got=1;o.done(null);A.Snd.hit?.('plate',.15)}if(tk>.95)done(true)}}}})}
// the fasting month opens the bazaar of js/life.js in the late afternoon: 8 February to 9 March 2027
const ramadan=c=>!!c?.fast;
const cineOff=()=>film.off;
const PIN={f:[-.3,.05,.95],n:[-.75,-.6,-.2],c:.6};
// Where to stand at a cart so that both hands meet. The cart is laid on a grid of 6 cm once (what is solid between knee and chest, and how high things stand);
// then the shortest free way to a place near enough to the seller, round customers, stools and poles. Returns {path:[[x,z]..],top(x,z)} or null.
const CELL=.06,NC=110;
// done a little in every frame while the player comes near (near()), or at once when it is needed
const cartOf=(sc,ms=1e9)=>{if(sc.hold3)return sc.hold3;const g=sc.hold2??=laid(sc),t=performance.now();for(;;){const r=g.next();if(r.done)return sc.hold3=r.value;if(performance.now()-t>ms)return null}};
const sceneOf=W=>{for(const s of A.life?.on?.values?.()||[])if(s.ok&&s.scene.spots.some(q=>q.person===W))return s.scene;return null};
function*laid(sc){const g=sc.group,own=new Set(sc.actors.map(a=>a.g)),oc=new Uint8Array(NC*NC),tp=new Float32Array(NC*NC),inv=new T.Matrix4().copy(g.matrixWorld).invert(),m=new T.Matrix4(),a=V(),b=V(),c=V();
  const put=(x,y,z)=>{const i=(x/CELL+NC/2)|0,j=(z/CELL+NC/2)|0;if(i<0||j<0||i>=NC||j>=NC)return;const k=j*NC+i;if(y>.3&&y<1.45)oc[k]=1;if(y<1.5&&y>tp[k])tp[k]=y};
  const list=[],walk=o=>{if(own.has(o)||!o.visible)return;if(o.isMesh&&!o.isSkinnedMesh&&!o.isInstancedMesh&&!o.isSprite&&o.geometry.attributes.position&&!o.geometry.isInstancedBufferGeometry)list.push(o);for(const q of o.children)walk(q)};g.updateWorldMatrix(true,true);walk(g);let left=0;
  for(const o of list){m.multiplyMatrices(inv,o.matrixWorld);const q=o.geometry.attributes.position,I=o.geometry.index,n=I?I.count:q.count;for(let i=0;i<n;i+=3){if(++left>250){left=0;yield}for(const[v,k]of[[a,0],[b,1],[c,2]])v.fromBufferAttribute(q,I?I.getX(i+k):i+k).applyMatrix4(m);if(min(a.y,b.y,c.y)>1.5||max(a.y,b.y,c.y)<.1)continue;const e=max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a));if(e<CELL){put(a.x,a.y,a.z);continue}const k=min(60,Math.ceil(e/(CELL*.9)));for(let u=0;u<=k;u++)for(let w=0;w<=k-u;w++){const x=u/k||0,y=w/k||0,z=1-x-y;put(a.x*x+b.x*y+c.x*z,a.y*x+b.y*y+c.y*z,a.z*x+b.z*y+c.z*z)}}}
  return{oc,tp}}
function standAt(W){const sc=sceneOf(W);if(!sc)return null;const{oc,tp}=cartOf(sc),g=sc.group,M4=g.matrixWorld,inv=new T.Matrix4().copy(M4).invert(),R=NC/2,L=(x,z)=>{const v=V(x,0,z).applyMatrix4(inv);return[(v.x/CELL+R)|0,(v.z/CELL+R)|0]},Wd=(i,j)=>{const v=V((i+.5-R)*CELL,0,(j+.5-R)*CELL).applyMatrix4(M4);return[v.x,v.z]};
  const no=new Uint8Array(NC*NC),fat=(i,j,r)=>{const k=Math.ceil(r/CELL);for(let a=-k;a<=k;a++)for(let b=-k;b<=k;b++)if(hypot(a,b)*CELL<=r&&i+a>=0&&j+b>=0&&i+a<NC&&j+b<NC)no[(j+b)*NC+i+a]=1};
  for(let j=0;j<NC;j++)for(let i=0;i<NC;i++)if(oc[j*NC+i])fat(i,j,.14);const sq=at3(W),me=A.P.o,s0=L(sq.x,sq.z);for(const e of[...sc.spots.map(e=>e.person),...A.peds])if(e!==W){const q=at3(e),c=L(q.x,q.z);if(abs(q.x-me.x)+abs(q.z-me.z)<8)fat(c[0],c[1],.33)}fat(s0[0],s0[1],.6);
  let[i0,j0]=L(me.x,me.z);if(i0<1||j0<1||i0>=NC-1||j0>=NC-1)return null;const D=new Float32Array(NC*NC).fill(1e9),F=new Int32Array(NC*NC).fill(-1),k0=j0*NC+i0,free=k=>!no[k]||hypot(k%NC-i0,(k/NC|0)-j0)*CELL<.25,Q=[[0,k0]];D[k0]=0;const f=W.root.getWorldDirection(V()),yaw=atan2(f.x,f.z);let best=null,bc=1e9;
  const wall=(x,z)=>{const o={x,z};A.W.collide(o,.25);return hypot(o.x-x,o.z-z)>.02};
  while(Q.length){const top=Q[0],l=Q.pop();if(Q.length){let i=0;for(;;){let c=2*i+1;if(c>=Q.length)break;if(c+1<Q.length&&Q[c+1][0]<Q[c][0])c++;if(Q[c][0]>=l[0])break;Q[i]=Q[c];i=c}Q[i]=l}const[d,k]=top;if(d>D[k])continue;if(d>2.6||d>bc)break;const i=k%NC,j=k/NC|0,[x,z]=Wd(i,j),e=hypot(x-sq.x,z-sq.z);if(e<2.4){const an=abs(wrap(atan2(x-sq.x,z-sq.z)-yaw)),c=d+max(0,e-1.08)*7+max(0,.95-e)*4+max(0,an-1)*.9;if(!no[k]&&c<bc&&!wall(x,z)){bc=c;best=k}}
    for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(a||b){const p=i+a,q=j+b;if(p<0||q<0||p>=NC||q>=NC)continue;const z=q*NC+p;if(!free(z))continue;const nd=d+hypot(a,b)*CELL;if(nd<D[z]-1e-6){D[z]=nd;F[z]=k;let i=Q.length;const n=[nd,z];while(i>0){const u=(i-1)>>1;if(Q[u][0]<=nd)break;Q[i]=Q[u];i=u}Q[i]=n}}}
  if(best==null)return null;const cells=[];for(let k=best;k>=0;k=F[k])cells.unshift(k);
  // pull the way straight where nothing is between
  const open_=(a,b)=>{const n=Math.ceil(hypot(a%NC-b%NC,(a/NC|0)-(b/NC|0))*2);for(let i=1;i<n;i++){const t=i/n,x=Math.round((a%NC)*(1-t)+(b%NC)*t),y=Math.round((a/NC|0)*(1-t)+(b/NC|0)*t);if(!free(y*NC+x))return 0}return 1},path=[];for(let i=0;i<cells.length-1;){let j=cells.length-1;while(j>i+1&&!open_(cells[i],cells[j]))j--;path.push(Wd(cells[j]%NC,cells[j]/NC|0));i=j}
  return{path,top(x,z){const[i,j]=L(x,z);let t=0;for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)t=max(t,tp[(j+b)*NC+i+a]||0);return t}}}
// a short look from the side, when there is room for the camera
function film(M,W){if(!W||A.mode!='play'||film.off)return 0;const P=A.P,p=P.root.position,w=at3(W),mid=V((p.x+w.x)/2,floorY()+1.18,(p.z+w.z)/2),a=atan2(w.x-p.x,w.z-p.z);let b=null;film.n=-(film.n||1);for(const s of film.n>0?[1,-1]:[-1,1]){const d=V(cos(a)*s-sin(a)*.42,.2,-sin(a)*s-cos(a)*.42).normalize(),r=A.inside?.camRoom?A.inside.camRoom(mid,d,2.1):A.inside?1.7:2.1;let q=r;if(!A.inside)for(const e of[...(A.life?.spots||[]).map(e=>e.person),...A.peds])if(e!==W&&q==r){const c=at3(e),x=c.x-mid.x,z=c.z-mid.z,k=clamp((x*d.x+z*d.z)/(d.x*d.x+d.z*d.z),0,r+.4);if(hypot(x-d.x*k,z-d.z*k)<.5)q=r-1}if(!b||q>b.q+.35)b={d,r,q}}if(!b||b.r<1.15)return 0;
  const at=V(),q=V();A.shot({t:0,dur:2.6,focus:b.r,fn(k,t){at.copy(mid).addScaledVector(b.d,b.r-.12*k);q.copy(mid).lerp(M.lengthSq()?M:mid,.4);A.cam.position.copy(at);A.cam.lookAt(q);A.lens(A.fovFor(b.r<1.5?50:42))}});return 1}

// ---------- things that fly or lie somewhere ----------
const F=[];function fly(dt){for(let i=F.length;i--;){const f=F[i];f.t+=dt;const k=min(1,f.t/f.d);f.o.position.lerpVectors(f.a,f.b,k);f.o.position.y+=sin(k*PI)*f.h;f.o.rotation.x=f.o.rotation.x+dt*f.w;if(k>=1){F.splice(i,1);f.end?.()}}}
const scene=()=>A.inside?A.inside.scene:A.scene;
// the bins: in the mall, on the street, and one by the counter of every room that sells something to eat
const MB=[[163,50.4],[163,40.2],[207,50.4],[94.4,50.4],[119.6,39.3]].map(([n,w])=>[31.1-w,n]);let BIN=[],binT=-9;
function bins(){if(TT-binT<1.5)return BIN;binT=TT;const o=A.P.o;BIN=[];if(A.inside){const I=A.inside;if(I.kind=='mall'){if(mallN)for(const[x,n]of MB){const z=mallN(n);for(const f of[1,2,3,4])BIN.push([x,z,.95])}}else if(I.bin)BIN.push(I.bin)}else A.scene.traverse(g=>{const L=g.userData.bins;if(L)for(let i=0;i<L.length;i+=3)if(abs(L[i]-o.x)<60&&abs(L[i+2]-o.z)<60)BIN.push([L[i],L[i+2],L[i+1]+1.0-A.H(o.x,o.z)])});return BIN}
let mallN=null;import('../mallplan.js').then(m=>{if(m.Z)mallN=n=>m.Z(m.N(n))}).catch(()=>{});
const nearBin=(r=1.9)=>{const o=A.P.o;let b=null,m=r;for(const q of bins()){const d=hypot(q[0]-o.x,q[1]-o.z);if(d<m){m=d;b=q}}return b};
function roomBin(I){if(!I||I.kind=='mall'||I.bin||!I.scene)return;const a=(I.acts||[]).find(a=>a.t=='food');if(!a||!/cafe|restaurant|coffee|hawker|food|bar|bakery/.test((a.k||'')+I.kind))return;for(const dx of[1.25,-1.25,1.6,-1.6,2.1,-2.1])for(const dz of[-.2,.15,.6]){const o={x:a.x+dx,z:a.z+dz},x=o.x,z=o.z;I.collide(o,.24);if(hypot(o.x-x,o.z-z)<.01){const g=new T.Group(),m=(c,r)=>new T.MeshStandardMaterial({color:c,roughness:r});const b=new T.Mesh(new T.CylinderGeometry(.15,.12,.42,18,1,true),m(0x3f6a55,.5));b.material.side=2;b.position.y=.21;const l=new T.Mesh(new T.TorusGeometry(.152,.011,8,22),m(0x2c4a3c,.45));l.rotation.x=PI/2;l.position.y=.42;const i=new T.Mesh(new T.CylinderGeometry(.138,.138,.01,18),m(0x15181a,.9));i.position.y=.27;const f=new T.Mesh(new T.CircleGeometry(.12,18),m(0x2c4a3c,.6));f.rotation.x=PI/2;f.position.y=.002;g.add(b,l,i,f);g.position.set(x,0,z);g.traverse(q=>{q.castShadow=q.receiveShadow=true});I.scene.add(g);I.solid?.push([x,z,.3,.3,0]);I.bin=[x,z,.42];return}}}
function toBin(sl){const h=me(),b=nearBin(2.4);if(!sl)sl=h.R?.it.rub?h.R:h.L?.it.rub?h.L:null;if(!sl||h.act)return false;const P=h.P,side=sl.side;if(!b)return A.toast('No bin here. You keep it until you see one.'),true;let t=0,did=0;const yaw=atan2(b[0]-P.o.x,b[1]-P.o.z);
  h.busy=1;h.act=dt=>{t+=dt;if(!A.keys.KeyW)P.root.rotation.y+=wrap(yaw-P.root.rotation.y)*min(1,dt*9);const k=seg(t,0,.32);if(t<.62)h.ov[side]={to:V(P.o.x,floorY()+1.12,P.o.z).add(body(P,side=='L'?.12:-.12,0,.2+.36*k)),f:[-.2,.1+.3*k,.95],n:[-.9,-.2,-.2],c:t<.38?.6:.1,r:18};
    if(!did&&t>.38){did=1;const g=make(sl.s,0),m=sl.g.matrixWorld;g.position.setFromMatrixPosition(m);g.quaternion.setFromRotationMatrix(m);scene().add(g);lose(sl.it);if(h[side]===sl)clear(h,side);F.push({o:g,a:g.position.clone(),b:V(b[0],floorY()+b[2]-.12,b[1]),t:0,d:.42,h:.16,w:5,end(){g.removeFromParent();A.Snd.hit?.('plate',.3);A.apply({mood:1})}})}
    if(t>.8){h.act=null;h.busy=0}};return true}
// something to put a thing on: the first level face under the hand
const ray=new T.Raycaster(),NR=V();
function surface(){const P=A.P,y=floorY(),r=P.root.rotation.y;for(const d of[.55,.75,.4]){const x=P.o.x+sin(r)*d,z=P.o.z+cos(r)*d;ray.set(V(x,y+1.42,z),V(0,-1,0));ray.near=0;ray.far=1.3;if(A.inside){const L=ray.intersectObjects(A.inside.scene.children.filter(o=>o!==P.root&&o.visible),true).filter(q=>q.object.isMesh&&!q.object.isSkinnedMesh&&q.object.visible&&!inP(q.object)&&q.face);if(L[0]){NR.copy(L[0].face.normal).transformDirection(L[0].object.matrixWorld);if(abs(NR.y)>.8&&L[0].point.y>y+.3)return L[0].point}}}
  const x=P.o.x+sin(r)*.5,z=P.o.z+cos(r)*.5;return V(x,A.inside?y:(A.W.groundY?.(x,z)??A.H(x,z)),z)}
const inP=o=>{while(o){if(H.has(o)||o===A.P.root||o.userData?.held)return 1;o=o.parent}return 0};
const DOWN=[];// {it,g,x,y,z,in}
function lay(it,p,r){const s=spec(it),g=make(s,it.left);g.position.copy(p);if(s.sz.max.y-s.sz.min.y>.5&&s.st!='pull'&&s.m!='stool'){g.rotation.set(PI/2,0,0,'YXZ');g.position.y+=.04}g.rotation.y=r??A.P.root.rotation.y;scene().add(g);const q={it,g,x:p.x,y:p.y,z:p.z,in:A.inside};it.at='down';DOWN.push(q);return q}
function putDown(side='R'){const h=me(),sl=h[side];if(!sl||h.act)return false;const P=h.P,p=surface();let t=0,did=0;h.busy=1;const lowY=p.y-floorY()<.3;h.act=dt=>{t+=dt;const to=V(p.x,p.y+(sl.s.g[1]||0)+.02,p.z);if(t<.5)h.ov[side]={to,f:ST[sl.st].f,n:ST[sl.st].n,c:ST[sl.st].c,flat:ST[sl.st].flat,r:12};if(lowY)h.lean=min(1,h.lean+dt*3.4*(t<.45?1:-1));h.nodTo=.25;if(!did&&t>.45){did=1;if(h[side]===sl)clear(h,side);lay(sl.it,p);A.Snd.hit?.('cup',.2);A.save()}if(t>.75){h.act=null;h.busy=0;h.nodTo=0}};return true}
function pickUp(q){const h=me();DOWN.splice(DOWN.indexOf(q),1);const m=new T.Matrix4().compose(q.g.position,q.g.quaternion,ONE);q.g.removeFromParent();const side=sideFor(q.it);make_room(h,side);put(h,side,q.it,{from:m});A.save()}

// ---------- own things ----------
const save=()=>D.items;let hudT=0;
const add=o=>{const s=thing(o.n)||(isModel(o.m)?thing(o.m):null)||{m:'box'};const it={i:++D.seq,n:o.n,m:s.m,left:1,...o};D.items.push(it);return it};
const lose=it=>{const i=D.items.indexOf(it);if(i>=0)D.items.splice(i,1);const h=me();for(const s of SIDES)if(h[s]?.it===it)clear(h,s);const w=h.W.findIndex(w=>w.it===it);if(w>=0){h.W[w].g.removeFromParent();h.W.splice(w,1)}for(let j=DOWN.length;j--;)if(DOWN[j].it===it){DOWN[j].g.removeFromParent();DOWN.splice(j,1)}sack();hud(1)};
const DISHY=s=>s.sips&&/^(dish|food|drink)$/.test(s.cls)&&!selfFed(s);
const sideFor=it=>{const s=spec(it);return DISHY(s)||s.st=='saucer'?'L':'R'};
// put what is in a hand away; food in an open dish is wrapped first
function stash(h,side){const sl=h[side];if(!sl)return;clear(h,side);const it=sl.it;if(sl.temp)return;if(it.rub&&it.dish)return lose(it);if(!it.rub&&(sl.s.end=='dish'||sl.s.st=='saucer'))it.box=sl.s.cls=='drink'?'dbag':'foodbox';respec(it);it.at='bag';sack()}
const make_room=(h,side)=>{if(h[side])stash(h,side);if(side=='L'&&h.R?.st=='both')stash(h,'R')};
// the shopping bag that hangs from the left hand while there is something in it
const LOOK=it=>it.b?{m:'paper',o:it.b}:/clothes|tailor|shoes|cosmetic|beauty|optical|jewel|gift|book|fashion|phones|electron|watch|toys|florist|sport/.test(it.kind||'')?{m:'paper',o:{}}:{m:'poly',o:{}};
const inBag=()=>D.items.filter(i=>i.at=='bag'&&!i.pocket);
function sack(){const h=me(),L=inBag();if(!L.length){if(h.C){h.C.g.removeFromParent();h.C=null}return}const f=clamp(.3+.14*L.length,.4,1),own=D.items.find(i=>i.at=='bag'&&/tote|reusable/i.test(i.n)),k=own?{m:'tote',o:thing(own.n).o}:LOOK(L.find(i=>i.b)||L[0]),live=L.find(i=>i.mk)?.mk,id=k.m+JSON.stringify(k.o)+(k.m=='poly'?f.toFixed(1):'')+!!live;if(h.C?.id==id)return;
  const old=h.C,o=live?live():make({m:k.m,o:{...k.o,f}},1),bx=new T.Box3().setFromObject(o),g=shell(o);h.C={g,id,y:live?bx.max.y-.02:{poly:.42,paper:.415,tote:.455}[k.m],pen:old?.pen,age:0};old?.g.removeFromParent();h.P.root.add(g);A.post?.prepare?.(g)}
const small=s=>/^(watch|jewel|wallet|key|phone|note|coin|paper1)$/.test(s.m)||(s.sz.max.y-s.sz.min.y<.13&&s.sz.max.x-s.sz.min.x<.1&&s.cls!='food'&&s.cls!='stock');
const direct=s=>/^(pull|both|arm|bunch|stick)$/.test(s.st)||s.st=='hang'&&s.m!='box'&&s.cls!='wear'&&/pack|gym|suitcase|tiffin|poly|garland|fishbag|balloon/.test(s.m);

// a thing has been paid: into the hand, or into the bag
let chain=Promise.resolve();
function bought(it){const s0=thing(it.n);if(it.held||it.stolen&&!it.n)return;if(!s0&&!it.model)return;const s=s0||thing('box');if(s.cls=='big'){it.held=1;chain=chain.then(()=>get({n:'Delivery slip',m:'slip',pocket:1},it,{bag:1}));A.toast('They will bring it to your home. You get a slip.');return}
  const eat=/^(drink|food|dish)$/.test(s.cls)&&s.sips;if(eat)it.later=1;it.held=1;const row={n:it.n,rm:it.rm,kind:it.kind,...(eat&&{fx:it.fx||{},...(it.x?.say&&{say:it.x.say})}),...(it.bag&&{b:{c:it.bag.c,t:it.bag.t}}),...(it.rm&&{rm:it.rm})};
  if(it.kind=='stall'&&s.cls=='dish'&&s.m!='bungkus')row.box='foodbox';
  chain=chain.then(()=>get(row,it,{bag:!eat&&!direct({...s,sz:size(s)})})).catch(e=>console.warn('hands',e.stack||e))}
// the sellers of the street (js/life.js) really sell: role -> what is on the cart, by id of the menu or [name, price, hunger, mood]
export const STALL={'satay man':['satay'],'char kuey teow hawker':['fried_kt'],'stall auntie':['fried_kt','soya'],'tau fu fah seller':['tau_fu_fah','soya'],'dim sum server':[['Dim sum, one basket',7,24,7]],'roti maker':[['Roti canai with dhal',2.5,22,6],['Teh tarik, in a bag',2.5,5,6]],'tea puller':[['Teh tarik, in a bag',2.5,5,6],['Kopi O, in a bag',2.2,4,6]],'kuih seller':['kuih',['Curry puff',1.5,11,5]],'drinks seller':[['Air bandung, in a bag',3,4,7],['Sugarcane juice, in a bag',3.5,5,7]],'ice cream man':[['Ice cream potong',2,8,9]],'flower seller':[['Jasmine garland',5,0,5],['Red rose',4,0,5]],'vegetable seller':[['Bananas, one comb',6,0,1],['Papaya, one ripe one',5,0,1]]};
const sv3=new T.Vector3(),stallOf=o=>{if(A.inside||!A.life||A.car)return null;let b=null,m=2.5;try{for(const s of A.life.spots)if(STALL[s.role]){const q=s.pos(sv3),d=hypot(q.x-o.x,q.z-o.z);if(d<m){m=d;b=s}}}catch{}return b};
function stall(s){const L=STALL[s.role].map(x=>{if(typeof x!='string')return{n:x[0],rm:x[1],h:x[2],m:x[3],x:''};const m=MENU.find(m=>m.id==x);return m&&{n:m.n,rm:m.rm,h:min(46,8+m.rm*3.2),m:6,x:m.x,d:m.diet}}).filter((x,i,a)=>x&&a.findIndex(y=>y?.n==x.n)==i),hi=A.near.find(r=>r[1]=='Say hello');
  A.panel('stall', $t`<h2>${A.esc(s.role[0].toUpperCase()+s.role.slice(1))}</h2><div class="opts food">${L.map((x,i)=> $t`<button id="f${i}" ${A.S.money<x.rm?'disabled':''}><span>${A.esc(x.n)}<small>${A.esc(x.x)}${x.d&&x.d!='varies'?$c([" ",0,"."],A.esc(x.d[0].toUpperCase()+x.d.slice(1))):''}</small></span><em>${A.rm(x.rm)}</em></button>`).join('')}</div>${hi?'<div class="row"><button id="fh">Just say hello</button></div>':''}`);if(hi)A.$('fh').onclick=()=>{A.closePanel();hi[2]()};
  L.forEach((x,i)=>A.$('f'+i).onclick=()=>{A.closePanel();const it={n:x.n,rm:x.rm,kind:'stall',by:s.person,fx:{hunger:x.h,energy:4,mood:x.m}};A.more.each('order',it);A.more.each('bought',it);A.apply({money:-x.rm,...(!it.later&&it.fx)});A.pass(3);A.Snd.good?.()})}
const seller=it=>{if(it.by)return it.by;const I=A.inside,p=A.P.root.position;if(it.kind=='vend'||!I)return null;let b=null,m=2.6;for(const q of I.people||[]){if(!q.root?.visible||q.pose=='sit'||q.root===A.P.root)continue;const o=q.root.position,staff=q.duty||q.job?.staff;if(I.kind=='mall'&&!staff)continue;const d=hypot(o.x-p.x,o.z-p.z)-(q.pose=='work'?1.4:staff?1:/idle|talk/.test(q.pose)?.4:-.8);if(abs(o.y-p.y)<1&&d<m){m=d;b=q}}return b};
async function get(row,o,k){const h=me();if(o.model){const it=add(row);Object.defineProperty(it,'mk',{value:o.model,enumerable:false});it.at='bag';const m=null;sack();hud(1);return}
  const it=add(row),s=spec(it),bagged=k.bag&&!row.pocket,side=bagged?(h.L?'R':'L'):sideFor(it),now=A.busy||A.mode!='play'||A.car;it.at='hand';
  const take=m=>{if(bagged){it.at='bag';const c=h.C;if(c){c.g.removeFromParent();h.C=null}sack();if(h.C){h.C.pen=null;if(m){h.C.from=m;h.C.age=0}}}else{make_room(h,side);const sl=put(h,side,it);if(m)sl.from=m;if(row.pocket)setTimeout(()=>{if(h[side]===sl)stash(h,side)},2600)}};
  if(now)take(null);else{if(!bagged||!h.C)make_room(h,side);const show=bagged?wrapIt(it):it;await pass({from:seller(o),it:show,side,rm:o.rm||0,low:o.kind=='vend',done:take})}
  A.save();if(!D.tip&&!bagged&&s.sips){D.tip=1;A.toast(A.touch?$c(["Tap the picture of it to ",0,"."],verb(s)):$c(["Press G to ",0,". B opens your bag."],verb(s)))}else if(!D.tipb&&bagged){D.tipb=1;A.toast(A.touch?'It is in your bag. Tap the bag to look inside.':'It is in your bag. Press B to look inside.')}}
// the closed bag as the seller holds it out
const wrapIt=it=>{const k=LOOK(it),w={n:k.m,m:k.m,left:1},s={...thing(k.m),o:{...k.o,f:.44},st:'hang'};s.sz=size(s);s.g=[0,{poly:.42,paper:.415}[k.m],0];Object.defineProperty(w,'sp',{value:s,enumerable:false,configurable:true});return w};
const verb=s=>s.cls=='drink'?'take a sip':'take a bite';

// ---------- the round button: what is in the hand ----------
let el=null,bel=null,shown='';
function hud(force){if(!el||!A?.P||!D)return;const h=H.get(A.P)||me(),f=food(h),sl=f||(h.R&&!h.R.temp?h.R:h.L&&!h.L.temp?h.L:null),vis=A.mode=='play'&&!A.car,n=inBag().length,key=[vis&&sl?.it.i,sl?.it.left,sl?.it.rub,n,vis&&nearBin(2.2)?1:0].join();if(key==shown&&!force)return;if(force&&key==shown)return;shown=key;
  el.hidden=!vis||!sl;const nb=D.items.filter(i=>!/^(home|down|hand|R|L)$/.test(i.at)).length;bel.hidden=!vis||!nb;bel.querySelector('i').textContent=nb;if(!el.hidden){shot(sl.alt?{...spec(sl.it)}:sl.s,sl.it.left,el.querySelector('canvas'));const s=spec(sl.it),l=sl.it.rub?(sl.it.dish?'Give back':nearBin(2.2)?'Throw away':'Find a bin'):f?$c([0," left"],$c([0,", "],s.cls=='drink'?'Sip':'Bite')+sips()):A.more.useWord?.(sl.it)||USE[s.cls]||'Take a break';el.querySelector('span').textContent=l;el.setAttribute('aria-label',$c([0,". ",1],nameOf(sl.it),l))}}
const USE={wear:'Put it on'};const nameOf=it=>it.m=='butt'?'cigarette end':it.rub?$c(["Empty ",0],{cup:'cup',glass:'glass',plate:'plate',bowl:'bowl',claypot:'claypot',dbag:'drink bag',pcup:'cup',bottle:'bottle',can:'can',ice:'stick',cone:'paper cone',bungkus:'wrapper'}[it.box=='foodbox'?'':it.box||it.m]||'box'):it.n;
function use(){const h=me();if(h.act||G)return true;const f=food(h);if(f){bite();return true}const sl=h.R&&!h.R.temp?h.R:h.L&&!h.L.temp?h.L:null;if(!sl)return false;if(sl.it.rub){if(sl.it.dish){if(!giveBack())putDown(sl.side)}else toBin(sl);return true}if(A.more.useIt?.(sl.it))return true;
  if(sl.s.cls=='wear'&&A.more.wear){A.more.wear(sl.it);return true}stash(h,sl.side);A.save();return true}
const counter=()=>{const I=A.inside,o=A.P.o;return I&&(I.acts||[]).find(a=>(a.t=='food'||a.type=='food'||a.type=='buy')&&hypot(a.x-o.x,a.z-o.z)<2.5)};
function giveBack(){const h=me(),sl=h.L?.it.dish&&h.L.it.rub?h.L:h.R?.it.dish&&h.R.it.rub?h.R:null;if(!sl)return false;const w=counter()?seller({}):null;if(w){pass({to:w,it:sl.it,side:sl.side,temp:1,done:x=>{lose(sl.it);AFTER.push((t=>dt=>{t+=dt;if(t>.9){const q=H.get(w);if(q){clear(q,x.side)}return 1}})(0))}});return true}return false}

// ---------- the contract ----------
const asItem=w=>!w?null:w.isObject3D?null:typeof w=='object'?w:D.items.find(i=>i.n==w&&i.at!='home')||null;
const api={
  hold(w,hand='R',o={}){const h=of(o.who),both=hand=='both',side=both?'R':hand;if(w&&w.isObject3D){const it={i:0,n:o.name||'thing',m:'',left:1};make_room(h,side);put(h,side,it,{obj:w,temp:1,style:o.style||(both?'both':undefined)});return it}if(w=='bag')w='poly';let it=typeof w=='object'?w:null;if(!it){const s=thing(w);if(!s)return null;it=!o.temp&&h.me?asItem(w)||add({n:w}):{i:0,n:w,m:s.m,left:o.left??1}}if(o.left!=null)it.left=o.left;make_room(h,side);const sp=both?'both':o.style;put(h,side,it,{temp:o.temp||!h.me,style:sp});if(h.me)sack();return it},
  drop(hand='R',o={}){const h=o.who?H.get(o.who):me();if(!h)return null;const side=hand=='both'?'R':hand,sl=h[side];if(!sl)return null;if(o.down&&!sl.temp){putDown(side);return sl.it}if(sl.temp||!h.me){clear(h,side);return sl.it}if(o.gone){lose(sl.it);clear(h,side);return sl.it}stash(h,side);return sl.it},
  held(hand,who){const h=who?H.get(who):me(),g=s=>h?.[s]?.it||null;return hand?g(hand=='both'?'R':hand):{R:g('R'),L:g('L')}},
  async take(w,o={}){const h=me(),s=typeof w=='string'?thing(w):null,it=typeof w=='object'?w:o.temp?{i:0,n:w,m:s?.m,left:1}:add({n:w}),side=o.hand||sideFor(it);make_room(h,side);await pass({from:o.from,it,side,rm:o.rm||0,done:m=>{const sl=put(h,side,it,{temp:o.temp});if(m)sl.from=m}});return it},
  async give(p,w){const h=me();let it=asItem(w)||h.R?.it||h.L?.it;if(!it||!p?.root)return false;let side=SIDES.find(s=>h[s]?.it===it);if(!side){side=sideFor(it);make_room(h,side);put(h,side,it);sack();await A.wait(260)}const tmp=h[side].temp;const ok=await pass({to:p,it,side,done(x){if(!tmp){const i=D.items.indexOf(it);if(i>=0)D.items.splice(i,1)}sack();AFTER.push((t=>dt=>{t+=dt;const q=H.get(p);if(!q)return 1;if(t>14){clear(q,x.side);return 1}})(0))}});A.save();return!!ok},
  bite:()=>bite(),sips,model:(n,l=1)=>make(n=='bag'?'poly':n,l),
  own(n,o={}){const it=add({n,rm:o.rm||0});if(o.hand){const h=me();make_room(h,o.hand);put(h,o.hand,it)}else{it.at='bag';sack()}A.save();return it},
  bag:()=>D.items,has:r=>D.items.find(i=>!i.rub&&(r.test?r.test(i.n):i.n==r))||null,lose,
  reach(P,side,p,o={}){const h=of(P),q=P.root.getWorldQuaternion(Qn()).invert(),sd=side=='L'?1:-1,b=v=>{if(!v)return null;const a=V(...v).applyQuaternion(q);return[a.x*sd,a.y,a.z]};h.ov[side]={to:Array.isArray(p)?V(...p):V(p.x,p.y,p.z),f:b(o.f)||[-.3,.05,.95],n:b(o.n)||[-.8,-.5,-.2],c:o.curl??.4,r:o.k!=null?20*o.k:20,go:o.go}},
  // for the bag panel
  hands:{me,of,chew:bite,mouth,gripAt,at3,ST,food,stash,put,clear,sack,putDown,toBin,giveBack,nameOf,spec,sideFor,make_room,nearBin,use,inBag,DOWN,shell,pass,bins,get g(){return G},get api(){return A}}};
function restore(){const h=me();for(const it of D.items){if(it.at=='hand')it.at='bag';if((it.at=='R'||it.at=='L')&&!h[it.at])put(h,it.at,it);else if(it.at=='R'||it.at=='L'||it.at=='down')it.at='bag'}sack()}
export default{name:'hands',
  init(a){A=a;if(!Object.isExtensible(a.more))a.more={...a.more};Object.assign(a.more,api);this.lab=a.more.hands;D=a.S.more.bag??={items:[],seq:0};D.items??=[];D.seq??=D.items.length;if(!A.extras.includes(ticker))A.extras.push(ticker);
    const st=document.createElement('style');st.textContent=`#hand,#sack{position:fixed;z-index:6;right:22px;bottom:80px;display:flex;align-items:center;gap:8px;padding:3px 14px 3px 5px;min-height:52px;border-radius:26px;background:var(--glass);border:1px solid var(--line);box-shadow:var(--thick);font:500 14px var(--ui);color:var(--cream)}#hand[hidden],#sack[hidden]{display:none}#hand canvas,#sack canvas{width:44px;height:44px}#sack{right:22px;bottom:140px;padding:3px 12px 3px 5px}#sack i{font-style:normal}body.touch #hand{bottom:292px;right:12px;flex-direction:column;gap:0;padding:4px 8px 6px;border-radius:22px;font-size:12px;max-width:84px;text-align:center}body.touch #sack{bottom:392px;right:12px;padding:3px 10px 3px 4px}body.touch #sack canvas{width:36px;height:36px}@media(max-width:980px){body:not(.touch) #hand{right:150px;bottom:22px}body:not(.touch) #sack{right:150px;bottom:82px}}@media(max-height:560px){body.touch #hand{bottom:24px;right:100px}body.touch #sack{bottom:24px;right:192px}}@media(max-height:480px){body.touch #hand{bottom:178px;right:12px}body.touch #sack{bottom:178px;right:104px}}`;document.head.append(st);
    const b=(id,h,f)=>{const e=document.createElement('button');e.id=id;e.innerHTML=h;e.hidden=true;e.onclick=()=>{e.blur();if(A.mode=='play'&&!A.busy)f()};document.body.append(e);return e};el=b('hand','<canvas width="88" height="88" aria-hidden="true"></canvas><span></span><kbd>G</kbd>',use);bel=b('sack','<canvas width="88" height="88" aria-hidden="true"></canvas><i></i><kbd>B</kbd>',()=>A.more.openBag?.());bel.setAttribute('aria-label','Open your bag');shot({...thing('poly'),o:{f:.6}},1,bel.querySelector('canvas'));setInterval(()=>hud(),220)},
  tick(){if(A.extras.at(-1)!==ticker){const i=A.extras.indexOf(ticker);if(i>=0)A.extras.splice(i,1);A.extras.push(ticker)}/* always last: after every body has moved */if(A.life)A.life.fest=ramadan(A.S.cal)?'ramadan':null;if(!D.up&&A.P){Object.defineProperty(D,'up',{value:1,enumerable:false});restore()}if(A.P&&!H.has(A.P))me();for(let i=DOWN.length;i--;)if(!DOWN[i].in&&hypot(DOWN[i].x-A.P.o.x,DOWN[i].z-A.P.o.z)>90)lose(DOWN[i].it)},
  key(c){if(c=='KeyG')return use();if(G){G.sp=4;return true}},
  entered(I){roomBin(I||A.inside);binT=-9},
  // out of the door: what is still in a cup or on a plate goes along in a bag or a box
  left(){const h=me();for(let i=DOWN.length;i--;)if(DOWN[i].in){DOWN[i].g.removeFromParent();lose(DOWN[i].it)}setTimeout(()=>{for(const s of SIDES){const sl=h[s];if(!sl||sl.temp)continue;const it=sl.it;if(it.rub&&it.dish){lose(it);continue}if(sl.s.end=='dish'||sl.s.st=='saucer'){const dr=sl.s.cls=='drink';clear(h,s);it.box=dr?'dbag':'foodbox';respec(it);put(h,dr?'R':'L',it);A.toast(dr?'They pour the rest into a bag with a straw for you.':'They pack the rest into a box for you.')}}},430)},
  bought,
  near(o){const h=me(),r=h.R?.it.rub?h.R:h.L?.it.rub?h.L:null;if(r&&!r.temp){if(!r.it.dish&&nearBin(1.9))return['E','Throw it in the bin',()=>toBin(r),{first:1}];if(r.it.dish&&counter())return['E',$c(["Give the ",0," back"],nameOf(r.it).replace('Empty ','')),giveBack,{first:1}]}
    let b=null,m=1.35;for(const q of DOWN){if(q.in!==A.inside)continue;const d=hypot(q.x-o.x,q.z-o.z);if(d<m){m=d;b=q}}let sv=stallOf(o);if(sv&&A.more.any('seated'))sv=null;/* one eats beside the cart */if(sv){const c=sceneOf(sv.person);if(c)cartOf(c,2)}if(sv&&!(b&&m<.9))return['E',$c(["Buy from the ",0],sv.role),()=>stall(sv),{first:1}];if(b)return['E',$c(["Pick up ",0],nameOf(b.it).toLowerCase()),()=>pickUp(b),{first:m<.9}];return null}};
