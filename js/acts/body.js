// The body of a person bent to a purpose, on top of the motion clips: hips, feet, back, hands, head and mouth reach for exact places.
// solve(P,pose,w,dt) after animate(P). A pose is in the person's own frame: x to their left, y up, z ahead, metres. w 0..1 = how far they are into it.
import * as T from 'three';
const{PI,sin,cos,atan2,hypot,abs,min,max,floor}=Math;
export const clamp=(v,a,b)=>min(b,max(a,v)),lerp=(a,b,k)=>a+(b-a)*k,ease=k=>k*k*(3-2*k),mix3=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)];
const V=(...a)=>new T.Vector3(...a),Qn=()=>new T.Quaternion(),a1=V(),a2=V(),a3=V(),a4=V(),a5=V(),a6=V(),q1=Qn(),q2=Qn(),m1=new T.Matrix4(),ONE=V(1,1,1),X_=V(1,0,0),Y_=V(0,1,0),Z_=V(0,0,1);
const BUTT=.135,basis=(x,y,z,q)=>q.setFromRotationMatrix(m1.makeBasis(x,y,z)),bend=(b,ax,a)=>b.quaternion.multiply(q1.setFromAxisAngle(ax,a));
// two bones to a point in the world; bones run along local x and bend about local z (as in js/life.js)
function reach(A,B,C,to,pole,sg,qB){const S=a1.setFromMatrixPosition(A.matrixWorld),k=a2.setFromMatrixColumn(A.matrixWorld,0).length(),la=B.position.length()*k,lb=C.position.length()*k,u=a2.copy(to).sub(S),len=u.length(),d=clamp(len,abs(la-lb)+.02,(la+lb)*.998);u.normalize();
  const p=a3.copy(pole).addScaledVector(u,-pole.dot(u)).normalize(),cA=clamp((la*la+d*d-lb*lb)/(2*la*d),-1,1),X=a4.copy(u).multiplyScalar(cA).addScaledVector(p,Math.sqrt(1-cA*cA)),E=a5.copy(X).multiplyScalar(la),F=a6.copy(u).multiplyScalar(d).sub(E).normalize();
  const Y=p.addScaledVector(X,-p.dot(X)).normalize().multiplyScalar(-sg),Z=E.crossVectors(X,Y);basis(X,Y,Z,q1);A.parent.getWorldQuaternion(q2);A.quaternion.copy(q2.invert()).multiply(q1);basis(F,Y.crossVectors(Z,F),Z,qB);B.quaternion.copy(q1.invert()).multiply(qB);return max(0,len-d)}
const SIDE=['L','R'],ARM=f=>[`Bip01_${f}_UpperArm`,`Bip01_${f}_Forearm`,`Bip01_${f}_Hand`],FING=[];for(let i=1;i<5;i++)for(const j of['','1','2'])FING.push([i,j]);
// numbers that glide to their goal; one set per person
const glide=(st,k,to,r,dt)=>{const v=st[k];if(v===undefined)return st[k]=Array.isArray(to)?[...to]:to;const q=r>90?1:1-Math.exp(-dt*r);if(Array.isArray(to))for(let i=0;i<3;i++)v[i]+=(to[i]-v[i])*q;else st[k]+=(to-v)*q;return st[k]};
// how tall this body is against a man of 1.75 m: the poses below are written for him
export const size=P=>P.act?.k??((P.act??={}).k=P.root.scale.y*(P.g=='m'?1:.955));
export function solve(P,s,w=1,dt=.016){
  const N=P.N,root=P.root,sc=root.scale.y,st=P.act??={},k=s.abs?1:size(P),hip=P.bones[0],up=st.up??=new T.Matrix4(),inv=st.inv??=new T.Matrix4(),R=s.rate||9;
  root.updateMatrix();up.compose(root.position,root.quaternion,ONE);inv.copy(up).invert();root.updateWorldMatrix(true,true);const gq=Qn().copy(root.quaternion);
  // hips: to a seat height, or down from where the clip has them. The feet stay where they were
  const F={},K={};for(const f of SIDE){const ft=N[`Bip01_${f}_Foot`],l=V().setFromMatrixPosition(ft.matrixWorld).applyMatrix4(inv),e=s.feet?.[f];K[f]=ft.getWorldQuaternion(Qn());if(s.seat!==undefined&&!e)l.y=.085*sc;F[f]=l;if(e){const g=e.w?a1.set(...e.w).applyMatrix4(inv):a1.set(e[0]*k,e[1]*(s.abs?1:sc),e[2]*k);const h=l.y;l.lerp(g,w);if(w<1&&s.step)l.y=max(l.y,h+sin(w*PI)*.05*(f==s.step?1:.4))}}
  const y0=hip.position.y,to=s.seat!==undefined?(s.seat+BUTT*sc)/sc:y0+(s.rise||0)/sc-(s.drop||0)*k/sc;glide(st,'hy',to-y0,s.fast?99:14,dt);hip.position.y=y0+st.hy*w;hip.position.x+=glide(st,'hx',s.sway||0,s.fast?99:12,dt)*w/sc;hip.position.z+=glide(st,'hz',s.fwd||0,12,dt)*w/sc;
  const lean=glide(st,'ln',s.lean||0,s.fast?40:8,dt)*w,turn=glide(st,'tn',s.turn||0,s.fast?40:8,dt)*w,side=glide(st,'sd',s.side||0,s.fast?40:8,dt)*w;
  for(const b of['Bip01_Spine','Bip01_Spine1','Bip01_Spine2']){if(lean)bend(N[b],Z_,lean/3);if(turn)bend(N[b],X_,turn/3);if(side)bend(N[b],Y_,side/3)}hip.updateWorldMatrix(false,true);
  for(const f of SIDE){const ft=N[`Bip01_${f}_Foot`],keep=K[f],qb=Qn(),e=s.feet?.[f],kn=s.knee?.[f],sg=f=='L'?1:-1,q=a1.set(...(kn||[sg*(s.wide||.2),s.seat!==undefined&&s.seat<.35?.9:.2,1])).applyQuaternion(gq).clone();
    if(e?.pitch)keep.premultiply(Qn().setFromAxisAngle(a2.set(1,0,0).applyQuaternion(gq),e.pitch*w));if(e?.splay)keep.premultiply(Qn().setFromAxisAngle(Y_,e.splay*w));
    if(s.free)continue;reach(N[`Bip01_${f}_Thigh`],N[`Bip01_${f}_Calf`],ft,F[f].applyMatrix4(up),q,-1,qb);ft.quaternion.copy(qb.invert()).multiply(keep)}
  hip.updateWorldMatrix(false,true);
  // the head turns to a point: eyes first, then neck and head, within what a neck can do
  const gz=s.gaze&&isFinite((s.gaze.w||s.gaze).reduce((a,b)=>a+b,0))?s.gaze:null,hw=st.gw=lerp(st.gw||0,gz?1:0,1-Math.exp(-dt*7));if(gz)st.gz=gz;if(hw>.01&&st.gz){const g=st.gz.w?a2.set(...st.gz.w).applyMatrix4(inv):a2.set(...st.gz),hd=a1.setFromMatrixPosition(N.Bip01_Head.matrixWorld).applyMatrix4(inv),dx=g.x-hd.x,dy=g.y-hd.y-.08,dz=g.z-hd.z,yaw=clamp(atan2(dx,dz)-turn,-1.05,1.05),pit=clamp(atan2(-dy,hypot(dx,dz))-lean*.75,-.7,.65);glide(st,'yw',yaw,6,dt);glide(st,'pt',pit,6,dt);for(const[b,q]of[['Bip01_Neck',.4],['Bip01_Head',.6]]){bend(N[b],X_,st.yw*q*hw*w);bend(N[b],Z_,st.pt*q*hw*w)}N.Bip01_Neck.updateWorldMatrix(false,true)}
  if(s.nod)bend(N.Bip01_Head,Z_,s.nod*w);
  // hands
  for(const f of SIDE){const kw='w'+f,h=s.hands?.[f],W=st[kw]=lerp(st[kw]||0,h?1:0,1-Math.exp(-dt*(s.fast?14:8)));if(h){const e=st['h'+f]??={},r=h.rate??(s.rate||11);if(W<.03)for(const q in e)delete e[q];let p=h.p;if(h.knee){const c=N[`Bip01_${h.knee}_Calf`],q=a1.setFromMatrixPosition(c.matrixWorld).applyMatrix4(inv);p=[q.x+h.p[0],q.y+h.p[1],q.z+h.p[2]]}else if(h.w)p=a1.set(...h.w).applyMatrix4(inv).toArray();else if(!s.abs)p=[p[0]*k,p[1]*k,p[2]*k];glide(e,'p',p,r,dt);glide(e,'f',h.f||[0,0,1],r,dt);glide(e,'n',h.n||[0,-1,0],r,dt);glide(e,'c',h.c??.5,r,dt);glide(e,'o',h.pole||[f=='L'?.55:-.55,-1,-.35],r,dt);e.flat=h.flat;e.v=h.v}
    const e=st['h'+f];if(!e?.p||W<.01)continue;const[U,E,H]=ARM(f).map(n=>N[n]),old=[U,E,H].map(b=>b.quaternion.clone()),fd=V(...e.f).normalize(),nm=V(...e.n);nm.addScaledVector(fd,-nm.dot(fd)).normalize();const u=sc*.01,at=V(...e.p).addScaledVector(fd,-(e.flat?9.5:8.6)*u).addScaledVector(nm,-(e.flat?1.6:2.9)*u).applyMatrix4(up),pole=V(...e.o).applyQuaternion(gq),qb=Qn();reach(U,E,H,at,pole,-1,qb);
    fd.applyQuaternion(gq);nm.applyQuaternion(gq);const qh=basis(fd,nm,V().crossVectors(fd,nm),Qn()),lo=qb.clone().invert().multiply(qh);let tw=2*atan2(lo.x,lo.w);if(tw>PI)tw-=2*PI;if(tw<-PI)tw+=2*PI;const tq=Qn().setFromAxisAngle(X_,tw*.55);E.quaternion.multiply(tq);H.quaternion.copy(tq.invert()).multiply(lo);
    const m=W*w;if(m<.995)[U,E,H].forEach((b,i)=>{q2.copy(b.quaternion);b.quaternion.copy(old[i]).slerp(q2,m)});for(const[i,j]of FING){const b=N[ $t`Bip01_${f}_Finger${i}${j}`];if(b)b.quaternion.slerp(q2.setFromAxisAngle(Z_,(j==''?1.15:j=='1'?1.45:.9)*(e.v?i<3?.03:.95:e.c)),m)}}
  smile(P,s.smile||0,dt,w);if(s.mouth&&N.Bip01_MJaw)bend(N.Bip01_MJaw,Z_,s.mouth*w)}
// corners of the mouth and the cheeks go up; rest places are remembered once
export function smile(P,v,dt,w=1){const st=P.act??={},N=P.N;st.sm=lerp(st.sm||0,v,1-Math.exp(-dt*5));if(P.B?.F){P.sm=st.sm<.01?0:st.sm*w;return}/* js/face.js moves the lips */if(!st.mc){st.mc=[];const h=N.Bip01_Head;if(!h)return;h.updateWorldMatrix(true,true);const g=P.root.getWorldQuaternion(Qn());for(const f of SIDE)for(const[n,x,y]of[[`Bip01_${f}MouthCorner`,.55,.75],[`Bip01_${f}Cheek`,.15,.35]]){const b=N[n];if(!b)continue;const d=V((f=='L'?1:-1)*x,y,-.25).applyQuaternion(g),q=b.parent.getWorldQuaternion(Qn()).invert();st.mc.push([b,b.position.clone(),d.applyQuaternion(q).multiplyScalar(b.position.length()>.2?1:.01)])}}
  if(st.sm<.01&&!st.on)return;st.on=st.sm>=.01;for(const[b,p,d]of st.mc)b.position.copy(p).addScaledVector(d,st.sm*w)}

// ---------- poses: (t seconds, o) => pose ----------
const knees=(c=.25)=>({L:{knee:'L',p:[-.03,.055,-.07],f:[-.25,-.35,1],n:[0,-1,-.2],c,flat:1,pole:[1,-.5,-.6]},R:{knee:'R',p:[.03,.055,-.07],f:[.25,-.35,1],n:[0,-1,-.2],c,flat:1,pole:[-1,-.5,-.6]}});
const both=(x,y,z,f,n,c,e={})=>({L:{p:[x,y,z],f,n,c,...e},R:{p:[-x,y,z],f:[-f[0],f[1],f[2]],n:[-n[0],n[1],n[2]],c,...e,pole:e.pole&&[-e.pole[0],e.pole[1],e.pole[2]]}});
const FOLD={L:{p:[-.12,1.12,.145],f:[-1,.25,-.35],n:[0,.15,-1],c:.4,pole:[.6,-1,-.25]},R:{p:[.10,1.16,.175],f:[1,.1,-.45],n:[0,-.1,-1],c:.4,pole:[-.6,-1,-.25]}};
const BEHIND={L:{p:[.03,.93,-.17],f:[-.85,-.5,-.05],n:[0,.1,-1],c:.4,pole:[1,-.3,-.5]},R:{p:[-.04,.97,-.165],f:[.85,-.5,-.05],n:[0,.1,-1],c:.4,pole:[-1,-.3,-.5]}};
const tri=(t,a,b)=>clamp((t-a)/(b-a),0,1);
// one step per beat: right, close, left, close. Returns feet and where the body is
const STEP=[[.23,-.23],[-.01,-.23],[.23,-.23],[.23,.01]];
const twostep=b=>{const i=floor(b)%4,p=STEP[(i+3)%4],q=STEP[i],u=ease(min(1,(b%1)/.55)),F=(j)=>[lerp(p[j],q[j],u),.085+(p[j]!=q[j]?sin(u*PI)*.05:0),0];return[F(0),F(1),(lerp(p[0],q[0],u)+lerp(p[1],q[1],u))/2]};
export const DANCE=[
  // easy two-step, elbows loose
  b=>{const[L,R,x]=twostep(b),s=sin(PI*b),d=abs(sin(PI*b));return{feet:{L,R},sway:x+s*.03,drop:.035+.03*d,lean:.06+.03*d,turn:-s*.18,side:s*.07,nod:.10*d-.04,smile:.8,fast:1,wide:.35,hands:{L:{p:[.30,1.04+.07*s,.26+.05*s],f:[-.5,.35,1],n:[-1,0,.2],c:.6},R:{p:[-.30,1.04-.07*s,.26-.05*s],f:[.5,.35,1],n:[1,0,.2],c:.6}},rate:26}},
  // joget: small steps on the spot, hands open and turning at chest height
  b=>{const s=sin(PI*b),c=cos(PI*b),u=sin(PI*b*.5),d=abs(s);return{feet:{L:[.10,.085+max(0,s)*.07,.02+max(0,s)*.07],R:[-.10,.085+max(0,-s)*.07,.02+max(0,-s)*.07]},sway:-s*.045,drop:.03+.02*d,side:-s*.09,turn:u*.22,smile:.9,fast:1,wide:.25,hands:{L:{p:[.30+.06*c,1.20+.12*u,.32],f:[-.35,.55+.5*c,.8],n:[0,-.6*c,-1],c:.14},R:{p:[-.30+.06*c,1.20-.12*u,.32],f:[.35,.55-.5*c,.8],n:[0,.6*c,-1],c:.14}},rate:22}},
  // old disco: hip out, one finger to the sky and down
  b=>{const i=floor(b/2)%2,u=ease(min(1,(b%2)/.45)),q=i?1-u:u,s=i?1:-1,d=abs(sin(PI*b)),hi=mix3([.10,.86,.30],[-.46,1.88,.12],q),x=lerp(-.09,.09,q);return{feet:{L:[.17,.085,.02],R:[-.17,.085+.02*d*q,.02]},sway:x,drop:.03+.035*d,side:lerp(.12,-.12,q),turn:lerp(.25,-.2,q),nod:.08*d-.05,smile:.9,fast:1,wide:.4,gaze:[lerp(.3,-.5,q),lerp(1.1,2.1,q),1],hands:{R:{p:hi,f:mix3([.5,-.8,.3],[-.35,1,.1],q),n:[.2,0,1],c:.3,v:1},L:{p:[.20,.98,.06],f:[-.5,-.4,-.4],n:[-1,-.1,0],c:.35,pole:[1,-.1,-.6]}},rate:20}},
  // hands in the air, side to side, for a slow song or a crowd
  b=>{const s=sin(PI*b*.5),d=abs(sin(PI*b));return{feet:{L:[.12,.085,0],R:[-.12,.085,0]},sway:s*.07,drop:.02+.02*d,side:s*.16,smile:1,fast:1,hands:both(.24,1.86,.12,[0,1,0],[0,0,1],.12,{}),turn:0,rate:14,_s:s}}].map((f,i)=>i<3?f:b=>{const p=f(b);p.hands.L.p=[.24+p._s*.12,1.86,.12];p.hands.R.p=[-.24+p._s*.12,1.86,.12];return p});
export const POSE={
  // h seat height above the feet; o.v 0 hands on knees, 1 elbows on knees, 2 leaning back on the hands, 3 arms folded
  sit:(t,o)=>{const h=o.h,v=o.v,z=h<.32?.54-h*.35:.40,x=o.x||.12,p={abs:1,seat:h,step:'R',feet:{L:[x,.085,z],R:[-x,.085,z+(v==2?.12:.02)]},lean:.05+(h<.32?.16:0),hands:knees(),wide:.18};if(v==1){p.lean=.5;p.hands={L:{knee:'L',p:[-.10,.06,.10],f:[-.8,-.35,.4],n:[-.3,0,-1],c:.45,pole:[1,-.6,-.2]},R:{knee:'R',p:[.08,.08,.10],f:[.8,-.35,.4],n:[.3,0,-1],c:.45,pole:[-1,-.6,-.2]}}}if(v==2){p.lean=-.20;p.hands={L:{p:[.27,h+.03,-.17],f:[.5,-.25,-1],n:[0,-1,0],c:.12,flat:1,pole:[.8,0,-1]},R:{p:[-.27,h+.03,-.17],f:[-.5,-.25,-1],n:[0,-1,0],c:.12,flat:1,pole:[-.8,0,-1]}}}if(v==3){p.lean=.02;p.hands={L:{...FOLD.L,p:[-.16,h+.62,.20]},R:{...FOLD.R,p:[.15,h+.67,.22]}}}return p},
  // cross-legged on the ground
  ground:(t,o)=>({abs:1,seat:.02,step:'R',lean:.12,feet:{L:[-.13,.07,.27],R:[.15,.07,.40]},knee:{L:[1.2,.42,.55],R:[-1.2,.42,.55]},hands:knees(.3)}),
  squat:t=>({abs:1,seat:.12,lean:.5,feet:{L:{0:.17,1:.085,2:.08,splay:.28},R:{0:-.17,1:.085,2:.08,splay:-.28}},knee:{L:[.55,.9,1],R:[-.55,.9,1]},hands:{L:{knee:'L',p:[-.13,-.02,.15],f:[-.9,-.25,.35],n:[-.2,-.2,-1],c:.45,pole:[.6,-1,0]},R:{knee:'R',p:[.11,.01,.15],f:[.9,-.25,.35],n:[.2,-.2,-1],c:.45,pole:[-.6,-1,0]}}}),
  // back on the wall, one sole against it. The wall is o.d behind the root
  lean:(t,o)=>({abs:1,step:'R',lean:-.13,drop:.05,feet:{L:[.08,.085,.17],R:{0:-.10,1:.36,2:-(o.d-.16),pitch:1.15}},knee:{R:[-.25,.1,1],L:[.1,0,1]},hands:o.v?BEHIND:FOLD}),
  // forearms on a railing, its top at o.h, o.d ahead
  rail:(t,o)=>({abs:1,lean:clamp(1.42-o.h,.2,.62),feet:{L:[.10,.085,-.10],R:[-.12,.085,.06]},hands:{L:{p:[-.05,o.h+.06,o.d+.06],f:[-1,.05,.25],n:[0,-1,-.1],c:.35,pole:[1,-.25,-.35]},R:{p:[.06,o.h+.085,o.d+.03],f:[1,.05,.25],n:[0,-1,-.1],c:.35,pole:[-1,-.25,-.35]}}}),
  wave:t=>{const a=sin(t*9.5),k=ease(clamp(min(t/.4,(3-t)/.5),0,1));return{side:-.05*k,smile:1,gaze:null,hands:{R:{p:[-.36-.05*a,1.62,.22],f:[-.34*a-.1,1,.05],n:[0,0,1],c:.10,rate:20,pole:[-1,-.5,-.1]}}}},
  clap:t=>{const g=abs(sin(PI*2.5*t)),d=.012+.10*Math.pow(g,.8);return{smile:.9,nod:.05*g,fast:1,rate:60,hands:{L:{p:[d,1.23,.33],f:[-.25,.62,.75],n:[-1,0,-.1],c:.10,flat:1},R:{p:[-d,1.25,.33],f:[.25,.72,.65],n:[1,0,-.1],c:.12,flat:1}}}},
  stretch:t=>{const q=t%10.5,up=ease(tri(q,0,1.1))*(1-ease(tri(q,6.6,7.3))),s=ease(tri(q,2.6,3.4))*(1-ease(tri(q,4.1,4.7)))-ease(tri(q,4.7,5.4))*(1-ease(tri(q,6,6.6))),x=ease(tri(q,7.3,7.9))*(1-ease(tri(q,9.6,10.2))),y=ease(tri(q,.8,1.4))*(1-ease(tri(q,2.1,2.7)));
    if(q>7)return{lean:0,turn:.35*x,hands:{R:{p:mix3([-.25,.95,.1],[.34,1.33,.24],x),f:mix3([0,-1,.2],[1,.05,.05],x),n:[0,-.2,-1],c:.3},L:{p:mix3([.25,.95,.1],[-.02,1.31,.30],x),f:mix3([0,-1,.2],[-.55,.75,.1],x),n:[-.1,0,-1],c:.5}}};
    return{lean:-.13*up,side:s*.5,sway:-s*.06,rise:.055*y,feet:{L:{0:.12,1:.085+.045*y,2:0,pitch:.38*y},R:{0:-.12,1:.085+.045*y,2:0,pitch:.38*y}},nod:-.22*y,mouth:.30*y,hands:both(.045,lerp(1,1.98,up),lerp(.2,.0,up),[-.7,.7,0],[0,1,0],.4,{pole:[1,.1,-.2]})}},
  photo:t=>({hands:{R:{p:[-.075,1.50,.36],f:[.22,1,0],n:[.15,0,-1],c:.22},L:{p:[.075,1.47,.37],f:[-.3,.95,0],n:[-.15,0,-1],c:.3}},gaze:[0,1.5,1],lean:.03}),
  selfie:(t,o)=>({smile:1,side:-.06,turn:-.12,gaze:o.g||[-.3,1.75,1],hands:{R:{p:[-.26,1.66,.60],f:[0,1,.15],n:[.35,-.1,-1],c:.3,pole:[-.6,-1,-.1]},...(o.sign&&{L:{p:[.27,1.47,.20],f:[.1,1,.05],n:[-.15,0,1],c:.2,v:1,pole:[.8,-1,-.1]}})}}),
  sing:(t,o)=>{const p=t*.55,s=sin(p*2*PI),b=ease(clamp(sin(t*.7)*1.6,0,1)),m=max(0,sin(t*6.3)*.5+sin(t*2.7)*.6);return{sway:s*.035,side:s*.05,turn:sin(t*.8)*.15,nod:-.05-.12*b,mouth:.05+.17*m,smile:.5,hands:{L:{p:[.03,1.28,.15],f:[-.9,.25,.1],n:[0,.1,-1],c:.15,flat:1},R:{p:mix3([-.24,1.05,.30],[-.52,1.36,.34],b),f:mix3([.3,.2,1],[-.6,.35,.7],b),n:mix3([.3,1,-.2],[.2,1,0],b),c:.18}}}},
  // star jumps, then squats, then arm circles
  exercise:t=>{const q=t%27;if(q<9){const u=(q%.95)/.95,k=ease(u<.5?u*2:2-u*2),j=sin((u*2%1)*PI);return{fast:1,rate:40,rise:.09*j,feet:{L:{0:lerp(.09,.36,k),1:.085+.085*j,2:0,pitch:.4*j},R:{0:-lerp(.09,.36,k),1:.085+.085*j,2:0,pitch:.4*j}},drop:.04*(1-j),wide:.35,mouth:.05,hands:both(lerp(.30,.07,k),lerp(.86,1.96,k),.06,[lerp(.15,-.35,k),lerp(-1,1,k),0],[-1,0,.2],.15,{pole:[1,.1,-.2]})}}
    if(q<18){const u=((q-9)%2.2)/2.2,k=ease(clamp(1.3*sin(u*PI),0,1));return{fast:1,abs:0,drop:.42*k,fwd:-.17*k,lean:.55*k,feet:{L:{0:.17,1:.085,2:0,splay:.2},R:{0:-.17,1:.085,2:0,splay:-.2}},wide:.45,mouth:.05*(1-k),gaze:[0,1.4,2],hands:both(.16,lerp(1.0,1.18,k),lerp(.18,.60,k),[-.1,.05,1],[0,-1,0],.12)}}
    const a=(q-18)*3.6;return{feet:{L:[.13,.085,0],R:[-.13,.085,0]},drop:.02+.012*sin(a),fast:1,rate:40,hands:both(.55+.05*cos(a),1.36+.17*sin(a),.10+.17*cos(a),[1,.1*sin(a),.1],[0,-1,0],.2,{pole:[.2,-1,-.4]})}},
  // hands go down to o.at (in the own frame), the thing comes up with them
  pick:(t,o)=>{const k=ease(tri(t,0,.65))*(1-ease(tri(t,.95,1.65))),p=mix3([-.24,1.0,.24],[o.at[0],max(.05,o.at[1]+.04),o.at[2]],k);return{fast:1,drop:.36*k,lean:1.0*k,fwd:-.12*k,feet:{L:{0:.12,1:.085,2:.12},R:{0:-.12,1:.085+.03*k,2:-.14*k,pitch:.5*k}},wide:.4,rate:30,gaze:k>.1?[o.at[0],o.at[1],o.at[2]]:null,hands:{R:{p,f:mix3([.2,.1,1],[.1,-1,.35],k),n:[.2,-.2,-1],c:t>.8?.75:.2},...(k>.05&&{L:{knee:'L',p:[-.02,.06,-.04],f:[-.3,-.3,1],n:[0,-1,0],c:.2,flat:1}})}}},
  // crouched beside a cat, the right hand goes along its back; o.a,o.b ends of the stroke in the world
  pet:(t,o)=>{const u=(t%2.1)/2.1,k=ease(min(1,u/.62)),l=sin(max(0,(u-.62)/.38)*PI)*.07,p=o.hand?mix3(o.a,o.b,k):null;if(p)p[1]+=l+.012;return{abs:1,seat:.17,lean:.5,smile:.7,feet:{L:{0:.12,1:.085,2:.16},R:{0:-.10,1:.12,2:-.02,pitch:.55}},knee:{L:[.35,.8,1],R:[-.45,.3,1]},gaze:o.g&&{w:o.g},hands:{L:{knee:'L',p:[-.02,.05,-.05],f:[-.4,-.3,1],n:[0,-1,0],c:.25,flat:1},R:p?{w:p,f:o.f||[0,-.3,1],n:[0,-1,0],c:.18,flat:1,rate:22}:{p:[-.05,.30,.55],f:[0,-.1,1],n:[0,1,0],c:.25,rate:8}}}},
  kick:t=>{const b=ease(tri(t,0,.28)),k=ease(tri(t,.28,.44)),e=ease(tri(t,.62,1)),z=lerp(lerp(lerp(-.02,-.34,b),.50,k),0,e),y=lerp(lerp(lerp(.085,.27,b),.23,k),.085,e);return{fast:1,feet:{L:[.09,.085,0],R:{0:-.08,1:y,2:z,pitch:lerp(.7*b,-.25,k)*(1-e)}},sway:.05*(b-e),turn:(k-b*.5)*(1-e)*.4,lean:(.10*b-.2*k)*(1-e),drop:.03*(b-e),rate:26,hands:{L:{p:[.32,1.02,lerp(-.05,.34,b)-.38*k],f:[0,-.4,1],n:[-1,0,0],c:.5},R:{p:[-.36,1.02,lerp(.1,-.2,b)+.30*k],f:[0,-.4,1],n:[1,0,0],c:.5}}}},
  // left hand holds the bread, the right breaks off and throws; the crumbs leave at .55 of each 2.2 s
  feed:t=>{const u=(t%2.2)/2.2,a=ease(tri(u,.30,.42)),k=ease(tri(u,.46,.60)),e=ease(tri(u,.72,.95)),p=mix3(mix3(mix3([.02,1.10,.27],[-.26,1.02,.10],a),[-.30,1.10,.60],k),[.02,1.10,.27],e);return{lean:.12+.12*k*(1-e),turn:(-.18*a+.35*k)*(1-e),smile:.5,rate:24,gaze:[-.2,.1,2.2],hands:{L:{p:[.08,1.06,.26],f:[-.7,.1,.7],n:[0,1,-.2],c:.45},R:{p,f:mix3([.6,-.2,.7],[-.1,.1,1],k*(1-e)),n:mix3([0,-1,0],[.1,1,0],k*(1-e)),c:lerp(.6,.1,k*(1-e))}}}},
  look:t=>({lean:.26,drop:.03,hands:BEHIND,gaze:[0,1.35,1.2]}),
  // joss sticks: three bows, then still. o.k: joss palms fold open quiet
  pray:(t,o)=>{const b=o.k=='quiet'||o.k=='open'?0:[1.6,3.9,6.2].reduce((s,a)=>s+sin(tri(t,a,a+1.9)*PI),0),q=ease(clamp(b,0,1));if(o.k=='joss')return{lean:.42*q,nod:.10+.1*q,hands:both(.016,lerp(1.33,1.50,q),lerp(.30,.27,q),[-.12,.85,.5],[-1,0,0],.35)};if(o.k=='palms')return{lean:.26*q,nod:.16+.08*q,hands:both(.012,lerp(1.27,1.46,q),lerp(.20,.17,q),[-.05,1,.18],[-1,0,0],.05,{flat:1})};if(o.k=='open')return{nod:.18,hands:both(.10,1.20,.30,[-.15,.32,1],[-.1,1,-.35],.16)};
    return{nod:.24,lean:.04,hands:{L:{p:[.02,.97,.19],f:[-.8,-.55,.2],n:[0,-.1,-1],c:.3},R:{p:[-.02,.99,.215],f:[.8,-.5,.2],n:[0,-.1,-1],c:.3}}}},
  // legs gathered in the air
  air:(t,o)=>({fast:1,rate:20,feet:{L:{0:.10,1:.16,2:.10,pitch:.35},R:{0:-.10,1:.24,2:-.16,pitch:.7}},lean:.10,hands:{L:{p:[.38,1.18,.16],f:[.5,.1,1],n:[0,-1,0],c:.25},R:{p:[-.38,1.22,.10],f:[-.5,.1,1],n:[0,-1,0],c:.25}}}),
  balance:t=>({feet:{L:[.05,.085,.12],R:[-.05,.085,-.12]},side:sin(t*1.7)*.05,sway:sin(t*1.7+.5)*.02,drop:.02,hands:{L:{p:[.62,1.15+sin(t*1.7)*.10,.10],f:[1,0,.15],n:[0,-1,0],c:.12},R:{p:[-.62,1.15-sin(t*1.7)*.10,.10],f:[-1,0,.15],n:[0,-1,0],c:.12}},rate:9}),
  carry:t=>({hands:{R:{p:[-.24,.93,.20],f:[.1,-.25,1],n:[.8,.3,-.2],c:.7}}})
};
