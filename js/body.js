// How a body moves: takes a motion clip, then adds weight, arms with a purpose, eyes, breath, and feet that stay where they stand.
// Everything is worked out on plain number arrays and written straight into the bones: no objects are made per frame.
// Space of a person: x to their left, y up, z ahead, metres before root.scale. Bones run along their x; +z of a finger, spine or neck bone bends it forward, +x turns it to the left.
import * as T from 'three';import {face as faceOn} from './face.js';
const {sin,cos,sqrt,abs,min,max,atan2,hypot,PI,exp,random}=Math,TAU=PI*2,lerp=(a,b,k)=>a+(b-a)*k,cl=(v,a,b)=>v<a?a:v>b?b:v,ease=k=>{k=cl(k,0,1);return k*k*(3-2*k)},wrap=a=>{while(a>PI)a-=TAU;while(a<-PI)a+=TAU;return a};
// order of the bones in people/moves.bin
const HIP=0,HEAD=1,NECK=25,PEL=26,SP=50,SP1=51,SP2=52,N_=53,LEG={L:[22,2,19,23],R:[47,27,44,48]},ARM={L:[3,24,20,21],R:[28,49,45,46]},FIN={L:4,R:29},SIDES=['L','R'];
const PAR=[];PAR[PEL]=HIP;PAR[SP]=PEL;PAR[SP1]=SP;PAR[SP2]=SP1;PAR[NECK]=SP2;PAR[HEAD]=NECK;for(const s of SIDES){const l=LEG[s],a=ARM[s];PAR[l[0]]=SP;PAR[l[1]]=l[0];PAR[l[2]]=l[1];PAR[l[3]]=l[2];PAR[a[0]]=NECK;PAR[a[1]]=a[0];PAR[a[2]]=a[1];PAR[a[3]]=a[2]}
const q=new Float64Array(N_*4),G=new Float64Array(N_*4),X=new Float64Array(N_*3),t4=new Float64Array(4),u4=new Float64Array(4),v3=new Float64Array(3),w3=new Float64Array(3);
const mul=(o,k,a,i,b,j)=>{const ax=a[i],ay=a[i+1],az=a[i+2],aw=a[i+3],bx=b[j],by=b[j+1],bz=b[j+2],bw=b[j+3];o[k]=aw*bx+ax*bw+ay*bz-az*by;o[k+1]=aw*by-ax*bz+ay*bw+az*bx;o[k+2]=aw*bz+ax*by-ay*bx+az*bw;o[k+3]=aw*bw-ax*bx-ay*by-az*bz};
const inv=(o,a,i)=>{o[0]=-a[i];o[1]=-a[i+1];o[2]=-a[i+2];o[3]=a[i+3]};
const rot=(o,a,i,x,y,z)=>{const qx=a[i],qy=a[i+1],qz=a[i+2],qw=a[i+3],tx=2*(qy*z-qz*y),ty=2*(qz*x-qx*z),tz=2*(qx*y-qy*x);o[0]=x+qw*tx+qy*tz-qz*ty;o[1]=y+qw*ty+qz*tx-qx*tz;o[2]=z+qw*tz+qx*ty-qy*tx};
const norm=(a,i)=>{const l=1/sqrt(a[i]*a[i]+a[i+1]*a[i+1]+a[i+2]*a[i+2]+a[i+3]*a[i+3]);a[i]*=l;a[i+1]*=l;a[i+2]*=l;a[i+3]*=l};
// a[i] goes a part k of the way to b[j]
const mix=(a,i,b,j,k)=>{const s=a[i]*b[j]+a[i+1]*b[j+1]+a[i+2]*b[j+2]+a[i+3]*b[j+3]<0?-k:k,h=1-k;a[i]=a[i]*h+b[j]*s;a[i+1]=a[i+1]*h+b[j+1]*s;a[i+2]=a[i+2]*h+b[j+2]*s;a[i+3]=a[i+3]*h+b[j+3]*s;norm(a,i)};
// turns bone b in its own frame: x twist to the left, y to the side, z forward (small angles together, exact alone)
const bend=(b,x,y,z)=>{const l=sqrt(x*x+y*y+z*z);if(l<1e-5)return;const s=sin(l/2)/l;t4[0]=x*s;t4[1]=y*s;t4[2]=z*s;t4[3]=cos(l/2);const i=b*4,ax=q[i],ay=q[i+1],az=q[i+2],aw=q[i+3];u4[0]=ax;u4[1]=ay;u4[2]=az;u4[3]=aw;mul(q,i,u4,0,t4,0)};
const fk=(P,b)=>{const p=PAR[b],o=P.B.at,i=b*3;mul(G,b*4,G,p*4,q,b*4);rot(v3,G,p*4,o[i],o[i+1],o[i+2]);const j=p*3;X[i]=X[j]+v3[0];X[i+1]=X[j+1]+v3[1];X[i+2]=X[j+2]+v3[2]};
// quaternion from three axes that stand square to each other
const basis=(o,k,ax,ay,az,bx,by,bz,cx,cy,cz)=>{const t=ax+by+cz;let x,y,z,w,s;if(t>0){s=.5/sqrt(t+1);w=.25/s;x=(bz-cy)*s;y=(cx-az)*s;z=(ay-bx)*s}else if(ax>by&&ax>cz){s=2*sqrt(1+ax-by-cz);w=(bz-cy)/s;x=.25*s;y=(bx+ay)/s;z=(cx+az)/s}else if(by>cz){s=2*sqrt(1+by-ax-cz);w=(cx-az)/s;x=(bx+ay)/s;y=.25*s;z=(cy+bz)/s}else{s=2*sqrt(1+cz-ax-by);w=(ay-bx)/s;x=(cx+az)/s;y=(cy+bz)/s;z=.25*s}o[k]=x;o[k+1]=y;o[k+2]=z;o[k+3]=w};
// two bones a,b reach with the end of b (joint c) for x,y,z; the joint between them points to the pole. Writes G of a and b and q of both. Returns the metres missed.
const reach=(P,a,b,c,x,y,z,px,py,pz)=>{const o=P.B.at,la=hypot(o[b*3],o[b*3+1],o[b*3+2]),lb=hypot(o[c*3],o[c*3+1],o[c*3+2]),i=a*3;let ux=x-X[i],uy=y-X[i+1],uz=z-X[i+2];const len=hypot(ux,uy,uz)||1e-6,d=cl(len,abs(la-lb)+.03,(la+lb)*.9985);ux/=len;uy/=len;uz/=len;
  let k=px*ux+py*uy+pz*uz;px-=k*ux;py-=k*uy;pz-=k*uz;k=1/(hypot(px,py,pz)||1);px*=k;py*=k;pz*=k;const cA=cl((la*la+d*d-lb*lb)/(2*la*d),-1,1),sA=sqrt(1-cA*cA);
  const ax=ux*cA+px*sA,ay=uy*cA+py*sA,az=uz*cA+pz*sA,ex=ax*la,ey=ay*la,ez=az*la;let fx=ux*d-ex,fy=uy*d-ey,fz=uz*d-ez;k=1/hypot(fx,fy,fz);fx*=k;fy*=k;fz*=k;
  k=px*ax+py*ay+pz*az;let bx=px-k*ax,by=py-k*ay,bz=pz-k*az;k=1/(hypot(bx,by,bz)||1);bx*=k;by*=k;bz*=k;const cx=ay*bz-az*by,cy=az*bx-ax*bz,cz=ax*by-ay*bx;
  basis(G,a*4,ax,ay,az,bx,by,bz,cx,cy,cz);basis(G,b*4,fx,fy,fz,cy*fz-cz*fy,cz*fx-cx*fz,cx*fy-cy*fx,cx,cy,cz);inv(t4,G,PAR[a]*4);mul(q,a*4,t4,0,G,a*4);inv(t4,G,a*4);mul(q,b*4,t4,0,G,b*4);
  X[b*3]=X[i]+ex;X[b*3+1]=X[i+1]+ey;X[b*3+2]=X[i+2]+ez;X[c*3]=X[i]+ux*d;X[c*3+1]=X[i+1]+uy*d;X[c*3+2]=X[i+2]+uz*d;return max(0,len-d)};
const yawOf=(a,i)=>{rot(w3,a,i,0,1,0);return atan2(w3[0],w3[2])}; // the way a foot points: its y runs from heel to toe
const spin=(a,i,w)=>{const s=sin(w/2),c=cos(w/2),x=a[i],y=a[i+1],z=a[i+2],W=a[i+3];a[i]=c*x+s*z;a[i+1]=c*y+s*W;a[i+2]=c*z-s*x;a[i+3]=c*W-s*y}; // turns a model rotation about the vertical
// ---------- clips ----------
const CLIP={idle:['idle_neutral_01','idle_breathe_01'],look:['idle_look_around_01'],wait:['idle_waiting_01'],talk:['gestic_talk_neutral_02','gestic_talk_relaxed_01','gestic_talk_excited_01'],listen:['gestic_listen_accept_02','gestic_listen_relaxed_01'],work:['work_table','work_mid'],phone:['cell_phone_talk_01'],text:['cell_phone_textmessage'],wave:['wave_01'],drink:['drink_idle'],crouch:['crouch_idle'],sit:['sit_chair_idle_neutral_01','sit_table_idle_neutral_01'],drive:['sit_chair_idle_neutral_01'],ride:['sit_chair_idle_neutral_01'],sleep:['idle_neutral_01'],run:['run_neutral'],slow:['walk_slow_01'],stroll:['walk_stroll_01'],walk:['walk_neutral'],walk2:['walk_neutral_02']};
const STAND=['idle_neutral_01'],SIT={sit:1,drive:1,ride:1},HEEL=[.1016,-.05,0],BALL=[.1016,.1363,0];
function sample(c,f){const i=min(c.n-2,f|0),u=f-i,s=c.q,n=N_*4,a=i*n,h=1-u;for(let b=0;b<n;b++)q[b]=s[a+b]*h+s[a+n+b]*u;const r=c.root[i],p=c.root[i+1];X[0]=r[0]*h+p[0]*u;X[1]=r[1]*h+p[1]*u;X[2]=r[2]*h+p[2]*u;return i}
// once per clip: neighbouring frames on one side of the sphere, and where the feet stand
function prep(P,c){if(c.move)c.q=Float32Array.from(c.q);const n=N_*4,s=c.q;for(let i=1;i<c.n;i++)for(let b=0;b<N_;b++){const a=i*n+b*4,e=a-n;if(s[a]*s[e]+s[a+1]*s[e+1]+s[a+2]*s[e+2]+s[a+3]*s[e+3]<0)for(let k=0;k<4;k++)s[a+k]*=-1}
  if(c.move){const r=c.root,m=c.n-1,g=[r[0][0]-r[m][0],r[0][1]-r[m][1]];c.root=r.map((p,i)=>[p[0]+g[0]*i/m,p[1]+g[1]*i/m,p[2]]);for(let b=0;b<N_;b++){const a=m*n+b*4;let d=0;for(let k=0;k<4;k++)d+=s[a+k]*s[b*4+k];const e=[0,1,2,3].map(k=>(d<0?-1:1)*s[b*4+k]-s[a+k]);for(let i=1;i<=m;i++)for(let k=0;k<4;k++)s[i*n+b*4+k]+=e[k]*i/m}} // the end meets the beginning
  c.foot={L:[],R:[]};for(let i=0;i<c.n;i++){sample(c,i);for(let b=0;b<N_;b++)norm(q,b*4);X[1]*=P.scale;X[0]-=c.move?0:c.root[0][0];X[2]-=c.move?c.move*i/(c.n-1):c.root[0][2];for(let k=0;k<4;k++)G[k]=q[k];for(const b of[PEL,SP,...LEG.L.slice(0,3),...LEG.R.slice(0,3)])fk(P,b);for(const f of SIDES){const a=LEG[f][2],o=[];for(const p of[HEEL,BALL]){rot(v3,G,a*4,...p);o.push([X[a*3]+v3[0],X[a*3+1]+v3[1],X[a*3+2]+v3[2]])}c.foot[f].push({a:[X[a*3],X[a*3+1],X[a*3+2]],o,q:[...G.slice(a*4,a*4+4)],yaw:yawOf(G,a*4)})}if(!c.move)break}
  const fast=c.move/c.dur>2.2;if(c.move)for(const f of SIDES){const L=c.foot[f],n=c.n-1,lo=[0,1].map(k=>min(...L.map(p=>p.o[k][1])));
    for(let i=0;i<n;i++){const p=L[i],e=L[i+1],v=k=>abs((e.o[k][2]-p.o[k][2])/(c.dur/n)+c.move/c.dur);const down=k=>p.o[k][1]<lo[k]+(fast?.055:.034)&&v(k)<c.move/c.dur*(fast?.72:.45);p.on=down(0)||down(1)?1:0}
    // one stretch on the ground, one in the air: fill single gaps
    for(let r=0;r<2;r++)for(let i=0;i<n;i++)if(!L[i].on&&L[(i+n-1)%n].on&&(L[(i+1)%n].on||L[(i+2)%n].on))L[i].on=1;
    for(let i=0;i<n;i++){let k=0;while(!L[(i+k)%n].on&&k<n)k++;L[i].left=k;if(L[i].on&&!L[(i+n-1)%n].on)c[$c(["land",0],f)]=i/n}L[n]=L[0]}
  return c.ok=1}
// ---------- ways to walk: st stride, lean forward, sway of the trunk, twist of the shoulders against the hips, arm swing, knees, stoop ----------
const NEAR={sip:.35,eat:.5,sing:.5,photo:.2}; // the face stays with the thing in the hand
const GAIT={young:{st:1.04,lean:.0,sway:.6,twist:.05,arm:.08,wide:0,stoop:-.02},stroll:{st:.97,lean:-.01,sway:1,twist:.02,arm:-.04,wide:0,stoop:0},old:{st:.82,lean:.05,sway:1.5,twist:-.04,arm:-.2,wide:.012,stoop:.13},heavy:{st:.9,lean:-.035,sway:2.6,twist:.05,arm:0,wide:.03,stoop:0},hurry:{st:1.1,lean:.07,sway:.4,twist:.09,arm:.2,wide:-.005,stoop:.02},carry:{st:.88,lean:-.06,sway:1.3,twist:-.03,arm:0,wide:.015,stoop:-.02}};
const gaitOf=(P,v)=>GAIT[P.gait]||(CARRY[P.over]>.35?GAIT.carry:v>1.85&&v<2.7||P.hurry?GAIT.hurry:P.B.old?GAIT.old:P.plan?.fat>.024?GAIT.heavy:P.v%3==1?GAIT.stroll:GAIT.young),CARRY={carry:.4,tray:.15,bagHand:.3};
function pick(P,s){const p=P.pose;if(SIT[p]||p=='sleep')return CLIP[p];if(s>2.7)return CLIP.run;if(s>.12)return P.B.old||P.gait=='old'?CLIP.slow:P.gait=='stroll'||P.gait=='heavy'||!P.gait&&P.v%3==1?CLIP.stroll:P.v%3==2?CLIP.walk2:CLIP.walk;return CLIP[p]||(ARMS[p]?STAND:CLIP.idle)}
// ---------- arms with a purpose ----------
// one hand: p place of the palm (from the chest: x,y,z; abs=1: y is a height above the floor), f where the fingers point, u where the thumb points, e where the elbow goes, c how far the fingers are closed
const hand=()=>({w:0,p:[0,0,0],f:[0,0,1],u:[0,1,0],e:[0,-1,-.4],c:.3,one:0,g:null}),R=hand(),L=hand(),Bd={lean:0,yaw:0,roll:0,nod:0,drop:0,x:0,z:0,jaw:0,st:null};
const set=(h,px,py,pz,fx,fy,fz,ux,uy,uz,c,ex=0,ey=-1,ez=-.4)=>{h.w=1;h.one=0;h.g=null;h.p[0]=px;h.p[1]=py;h.p[2]=pz;h.f[0]=fx;h.f[1]=fy;h.f[2]=fz;h.u[0]=ux;h.u[1]=uy;h.u[2]=uz;h.c=c;h.e[0]=ex;h.e[1]=ey;h.e[2]=ez};
// the right hand goes where the tip of the sticks (13 cm before the fingers, see PEN) touches x,y,z
const penAt=(x,y,z)=>{let[a,b,c]=R.f,[u,v,w]=R.u,k=1/hypot(a,b,c);a*=k;b*=k;c*=k;k=a*u+b*v+c*w;u-=k*a;v-=k*b;w-=k*c;k=1/hypot(u,v,w);u*=k;v*=k;w*=k;const l=1/hypot(...PEN.d)*.128,X=(PEN.at[0]-8.6)*.01+PEN.d[0]*l,Y=(PEN.at[1]-2.9)*.01+PEN.d[1]*l,Z=PEN.at[2]*.01+PEN.d[2]*l;R.p[0]=x-a*X-(v*c-w*b)*Y-u*Z;R.p[1]=y-b*X-(w*a-u*c)*Y-v*Z;R.p[2]=z-c*X-(u*b-v*a)*Y-w*Z};
// a path through points [time 0..1, x,y,z], smooth
const K=(L,t,o)=>{let i=0;while(i<L.length-2&&t>L[i+1][0])i++;const a=L[i],b=L[i+1],k=ease((t-a[0])/(b[0]-a[0]));for(let j=0;j<a.length-1;j++)o[j]=lerp(a[j+1],b[j+1],k);return o},kp=[0,0,0,0];
const CUP=[3.05,9.4,4.6],ROD=[1,8.6,2.9],HANDLE=[1.4,8.6,2.9],LOOP=[.7,8.6,2.9],WHEEL=[1.6,8.6,3];/* what the hand closes round: radius and place in the hand, see clasp */
const face=(P,x,y,z,o)=>{o[0]=P.B.mouth[0]+x-X[SP2*3];o[1]=P.B.mouth[1]+y-X[SP2*3+1];o[2]=P.B.mouth[2]+z-X[SP2*3+2];return o};
const desk=P=>(P.table??(SIT[P.pose]?.74:.92))/P.root.scale.y-X[SP2*3+1];
const goal=(P,o,dx,dy,dz)=>{const a=P.at;if(!a){o[0]=dx;o[1]=dy;o[2]=dz;return}const r=P.root,c=cos(r.rotation.y),s=sin(r.rotation.y),k=r.scale.x,x=(a.x-r.position.x)/k,z=(a.z-r.position.z)/k;o[0]=x*c-z*s-X[SP2*3];o[1]=((a.y??1)-r.position.y)/r.scale.y-X[SP2*3+1];o[2]=x*s+z*c-X[SP2*3+2]};
// name: (P, t seconds since it began, d seconds of a single go or 0 while it lasts)
const once=(t,d,n)=>d?cl(t/d,0,1):(t/n)%1;
export const ARMS={
  // on roller skates. P.sk: {ph, e push 0..1, k skill 0..1, lean}: set by whoever moves the person. Arms swing against the leg that pushes; a beginner holds them out and saves himself now and then
  skate(P,t){const K=P.sk||(P.sk={ph:0,e:1,k:1}),B=P.B,k=K.k??1,n=1-k,o=(P.v||0)*2.1;K.ph0=K.ph||0;const a=sin(K.ph0),b=cos(K.ph0),e=K.e??1;
    const ev=max(0,sin(t*.83+o))**10*n,w=n*(sin(t*3.3+o)*.6+sin(t*5.7+o*2)*.4)+ev*1.7*sin(t*10.5);B.wob=w;
    Bd.x+=(.030+.045*k)*a*e+.012*w;Bd.drop+=.104+.012*k+.02*e*abs(b)+.05*ev;Bd.lean+=.16+.16*k*e+.05*n+.13*ev*sin(t*7.3+1);Bd.roll+=.05*a*e*(.4+k)+.085*w;Bd.yaw+=.17*b*e*k+.06*w;Bd.nod+=.17*n-.05*k;
    for(const[h,m]of[[R,-1],[L,1]]){const s=b*m*e,u=k*k*(3-2*k),wx=m*.52+.03*w,wy=-.20+.06*sin(t*4.1+m+o)*n+.24*ev*sin(t*9+m*1.3),wz=.17+.05*sin(t*2.7+m*2)*n;
      set(h,lerp(wx,m*(.25-.10*max(0,s)),u),lerp(wy,-.36+.15*max(0,s)+.04*max(0,-s),u),lerp(wz,.10+.30*s,u),lerp(m*.85,-m*.25*max(0,s),u),lerp(.12,-.55+.5*max(0,s),u),lerp(.5,.8,u),lerp(0,-m*.2,u),lerp(-.1,.8,u),lerp(1,.4,u),lerp(.14,.42,u),m*.8,-1,-.5)}},
  // the phone: looking down at it (thumb at work when P.tapping is set), and at the ear. Both also while walking
  read(P,t){const j=.004*sin(t*1.9)+(P.tapping?.004*sin(t*21):0);set(R,-.075,-.15+j,.30,.61,.57,.55,-.79,.44,.42,.2,-.7,-1,.05);if(P.tapping)set(L,.055,-.125+.006*sin(t*17),.30,-.45,.5,.74,.1,.7,-.7,.42,.75,-1,.05);R.g='phone';Bd.nod+=.2;P.B.busy=[-.05,-.03,.36]},
  ear(P,t){face(P,-.099,.017,-.047,v3);set(R,v3[0],v3[1],v3[2],-0.11,0.94,0.31,0.06,0.32,-0.94,.5,-.75,-1,.35);R.g='phone';Bd.nod-=.02;Bd.jaw=0},
  phone(P,t){ARMS.ear(P,t)}, // the body of the recorded call, the arm of ours: that phone lay across the neck
  carry(P){const w=(P.wide??.34)/2;set(R,-w,-.30,.36,.12,.05,1,-.35,.95,0,.22,-.45,-1,-.45);set(L,w,-.30,.36,-.12,.05,1,.35,.95,0,.22,.45,-1,-.45)},
  cradle(P,t){set(R,-.03,-.30,.25,.85,.05,.5,-.5,0,.85,.35,-.5,-1,-.3);set(L,.07,-.17,.31,-.85,.12,.35,.25,.85,.25,.35,.55,-1,-.2);Bd.nod+=.1+.03*sin(t*.7)}, // a small animal in both arms (js/more/pet.js)
  tray(P){set(R,-.34,.17,.10,-.75,.06,.55,-.6,0,-.8,.06,-.35,-1,.05)},
  bagHand(P){const s=P.B.sw*.35;set(R,-.275,-.615,.02+s*.09,.02,-1,.06+s*.2,.05,.06,1,.95,-.35,0,-1);Bd.roll+=.03*(P.load??.3)/.3;R.g=LOOP},
  // an old hand on a walking stick: P.cy height of the handle above the floor, P.cz how far ahead (js/more/gran.js). Seated it stands beside the knee
  cane(P,t){const y=(P.cy??.80)/P.root.scale.y-X[SP2*3+1],z=P.cz??.16;if(P.pose=='sit'){set(R,-.27,y,.34,.6,-.75,.2,.05,.1,1,.95,-.5,-.25,-1);R.g=HANDLE;return}set(R,-.255,y,z,.52,-.84,.16,.05,.1,1,.95,-.5,-.25,-1);R.g=HANDLE;Bd.lean+=.035;Bd.roll+=.02},
  umbrella(P,t){set(R,-.13,-.12+sin(t*1.7)*.004,.27,.55,.02,.83,0,1,0,1,-.4,-1,-.2);R.g=ROD},
  shade(P,t){set(R,-.20,.40+sin(t*9)*.004*min(1,P.sp||0),.10,.62,.30,.40,.35,-.1,-.93,.75,-.9,-.3,.2);Bd.nod+=.1;Bd.lean+=.04}, // a newspaper over the head in the rain (js/more/weather.js)
  eat(P,t){const y=desk(P),c=3.4,k=(t%c)/c,m=k<.3?0:k<.5?ease((k-.3)/.2):k<.64?1:k<.86?1-ease((k-.64)/.22):0,s=k<.3?sin(k/.3*TAU):0;face(P,-.058,-.05,.088,v3);const bx=-.03+s*.025,by=y+.115-abs(s)*.02,bz=.37;set(R,lerp(bx,v3[0],m),lerp(by,v3[1],m)+sin(m*PI)*.03,lerp(bz,v3[2],m),lerp(.55,.85,m),lerp(-.35,.2,m),lerp(.75,.35,m),lerp(.1,-.1,m),1,lerp(.25,-.35,m),.72,-.8,-.7,-.1);if(P.pen){/* sticks or a spoon between thumb and fingers: their tip goes from the bowl to the lips */face(P,.004,-.004,.012,v3);set(R,0,0,0,lerp(.55,.75,m),lerp(-.42,.15,m),lerp(.72,-.1,m),lerp(.1,-.1,m),1,lerp(.25,-.2,m),.6,-.85,-.75,-.05);R.g='pen';penAt(lerp(.0+s*.02,v3[0],m),lerp(y+.055-abs(s)*.015,v3[1],m)+sin(m*PI)*.02,lerp(.38,v3[2],m)+sin(m*PI)*.03)}set(L,.13,y+.05,.35,-.45,.05,.9,.1,1,.1,.38,.7,-.7,-.2);
    Bd.lean+=.12+.07*m;Bd.nod+=.16-.1*m;Bd.jaw=k>.44&&k<.6?.12*sin((k-.44)/.16*PI):k>.66||k<.22?.05*max(0,sin(t*9)):0;P.B.busy=m<.3?[0,y-.05,.4]:null},
  sip(P,t){const c=7.5,k=((t+2)%c)/c,m=k<.5?0:k<.6?ease((k-.5)/.1):k<.76?1:k<.87?1-ease((k-.76)/.11):0;face(P,-.028,-.065,.088,v3);const a=m>.98?.5*sin((k-.6)/.16*PI):0;set(R,lerp(-.17,v3[0],m),lerp(-.25,v3[1]+a*.03,m),lerp(.31,v3[2],m)+sin(m*PI)*.04,lerp(.55,.93,m),.02,lerp(.83,.3,m),0,1,-a,.62,lerp(-.35,-.9,m),-1,-.1);Bd.nod-=a*.32;R.g=P.grab||CUP},
  give(P,t,d){const m=d?K([[0,0],[.34,1],[.62,1],[1,0]],cl(t/d,0,1),kp)[0]:1;goal(P,v3,-.06,-.2,.6);const x=lerp(-.2,v3[0],m),y=lerp(-.26,v3[1],m),z=lerp(.24,v3[2],m);set(R,x,y,z,.05,.12,1,-.85,.55,0,.55,-.5,-1,-.2);if(P.two)set(L,x+.16,y,z,-.1,.12,1,.85,.55,0,.5,.5,-1,-.2);Bd.lean+=.1*m;Bd.nod+=.05*m},
  take(P,t,d){ARMS.give(P,t,d);const k=d?t/d:t/1.2;R.c=lerp(.12,.78,ease((k-.42)/.14));L.c=R.c},
  point(P,t,d){const m=d?K([[0,0],[.25,1],[.75,1],[1,0]],cl(t/d,0,1),kp)[0]:1;goal(P,v3,-.12,.12,3);const x=v3[0]+.17,y=v3[1]-.1,z=max(.12,v3[2]),l=1/hypot(x,y,z),r=lerp(.3,.6,m);set(R,-.17+x*l*r,lerp(-.25,.1+y*l*r,m),z*l*r,x*l,y*l+(1-m)*.4,z*l,.2,1,0,.1,-.6,-1,-.1);R.one=1;Bd.yaw+=cl(atan2(x,z)*.25,-.25,.25)*m},
  clap(P,t){const o=abs(sin(t*2.6*PI))**.7*.085;for(const[h,s]of[[R,-1],[L,1]])set(h,s*(-.006+o),-.1+(s<0?.015:0),.33,-s*.12,.72,.68,0,.7,-.72,.1,s*.9,-1,-.1);Bd.nod-=.03},
  sing(P,t){face(P,-.03,-.075,.085,v3);set(R,v3[0],v3[1],v3[2],.8,.15,.5,.05,.85,-.5,.92,-.8,-1,0);const a=sin(t*.9),b=sin(t*.53+1);set(L,.30+.08*b,-.16+.17*max(0,a),.27+.1*a,.25,.35+.3*a,.85,.75,.6,.1,.18,.6,-1,-.3);Bd.roll+=.045*sin(t*2.2);Bd.x+=.022*sin(t*2.2);Bd.nod-=.06+.06*max(0,a);Bd.jaw=.05+.12*max(0,sin(t*5.1)*.6+sin(t*3.1)*.5);R.g=[1.75,8.6,2.9]},
  throw(P,t,d){const k=once(t,d,2.4);K([[0,-.17,-.16,.32],[.34,-.36,.2,-.02],[.42,-.36,.24,-.03],[.56,-.13,.25,.5],[.74,.02,-.12,.45],[1,-.2,-.4,.2]],k,kp);const a=ease((k-.36)/.2);set(R,kp[0],kp[1],kp[2],.1,lerp(.9,.15,a)-ease((k-.56)/.15)*.7,lerp(-.25,1,a),.7,.1,-.1,k<.55?.75:.12,-1,-.35,-.25);set(L,.24,-.2+.12*(1-a),.3,.1,.2,.9,0,1,0,.25,.7,-1,-.1);Bd.yaw+=K([[0,0],[.38,-.42],[.58,.32],[1,0]],k,kp)[0];Bd.lean+=.1*a*(1-ease((k-.7)/.3));Bd.st=k>.2&&k<.9?[.02,.2,-.03,-.12]:null},
  bowl(P,t,d){const k=once(t,d,3.4);K([[0,-.1,-.12,.3],[.18,-.14,-.2,.46],[.44,-.28,-.42,-.5],[.63,-.22,-.6,.32],[.8,-.1,.12,.5],[1,-.2,-.35,.25]],k,kp);const a=ease((k-.44)/.18),b=ease((k-.62)/.18),dn=ease((k-.16)/.32)*(1-ease((k-.8)/.2));set(R,kp[0],kp[1],kp[2],.05,lerp(-1,.75,b),lerp(-.35+a*.5,.6,b),-.9,.2,0,k<.62?.55:.12,-.4,-.3,-1);if(k<.2)set(L,.1,-.14,.32+k*.6,-.3,.1,.9,.8,.5,0,.3,.6,-1,-.1);else set(L,.45*dn+.12,-.2+.1*dn,.1,.7,.1,.5,.3,.3,.9,.12,.4,-.5,-1);Bd.lean+=.62*dn;Bd.nod-=.05*dn;Bd.drop+=.17*dn;Bd.yaw+=-.22*dn+.35*dn*a;Bd.st=k>.2&&k<.88?[.0,.42,.12,-.42]:null},
  dance(P,t){const b=t*(P.bpm||104)/60*PI,s=sin(b),k=abs(sin(b)),h=sin(b/4);Bd.x+=.05*s;Bd.drop+=.018+.03*(1-k);Bd.yaw+=.16*sin(b/2);Bd.roll-=.07*s;Bd.nod+=.05*(1-k);for(const[H,m]of[[R,-1],[L,1]]){const a=.5+.5*sin(b+(m>0?0:PI)),u=m*h>0?.3*abs(h):0;set(H,m*(.2+.09*a),-.2+.13*a+u,.26+.07*(1-a),-m*.35,.55+u,.75,-m*-.1,.75,-.6,.55,m*.9,-1,-.25)}const f=(t*(P.bpm||104)/120)%2;Bd.st=f<1?[.05,.03,0,0]:[0,0,.05,.03]},
  pray(P,t){const b=P.palm?.05:.16*ease(sin(t*.9)*1.6-.4);for(const[h,m]of[[R,-1],[L,1]])P.palm?set(h,m*.072,-.06,.26,-m*.02,.42,.9,m,.1,0,.16,m*.7,-1,-.2):set(h,m*-.006,-.05,.235,-m*.06,.95,.3,0,.3,-.95,.03,m*1.1,-.6,.05);Bd.lean+=.03+b;Bd.nod+=.2+b*.5},
  // hands that touch somebody or something: P.hands={R:{p:{x,y,z} place of the palm in the world, f where the fingers point, u where the thumb points (world), c how closed, w 0..1, e elbow},L:{..},lean,nod,roll,drop} (js/more/tender.js)
  place(P){const H=P.hands||{},at=P.at,r=P.root.rotation.y,C=cos(r),D=sin(r);for(const[h,k,m]of[[R,'R',-1],[L,'L',1]]){const a=H[k];if(!a)continue;P.at=a.p;goal(P,v3);const e=a.e||[m*.55,-1,-.45];set(h,v3[0],v3[1],v3[2],a.f[0]*C-a.f[2]*D,a.f[1],a.f[0]*D+a.f[2]*C,a.u[0]*C-a.u[2]*D,a.u[1],a.u[0]*D+a.u[2]*C,a.c??.3,...e);h.w=a.w??1}P.at=at;Bd.lean+=H.lean||0;Bd.nod+=H.nod||0;Bd.roll+=H.roll||0;Bd.drop+=H.drop||0},
  sweep(P,t){const s=sin(t*3.6),x=s*.13,z=.05*cos(t*3.6);const ax=.24-x*.4,ay=.86,az=-.42-z*.5;set(L,.13+x*.62,-.03,.2,-.75,-.1,.6,ax,ay,az,.95,.8,-.8,-.2);set(R,-.05+x,-.36,.36+z,.7,-.25,.65,ax,ay,az,.95,-.7,-.9,-.3);Bd.lean+=.17;Bd.yaw+=x*1.1;Bd.nod+=.2;Bd.x+=x*.18;Bd.st=[.03,.09,-.02,-.08];R.g=L.g=HANDLE},
  wipe(P,t){const y=desk(P),a=t*4.2;set(R,-.12+.14*cos(a)+.05*sin(t*.6),y+.022,.43+.08*sin(a),.15,-.02,1,1,0,-.1,.1,-.9,-.5,-.4);set(L,.2,y+.02,.3,.1,-.02,1,-1,0,.1,.12,.8,-.5,-.5);Bd.lean+=.2;Bd.nod+=.22;Bd.yaw+=.05*cos(a);P.B.busy=[-.1,y,.45]},
  chop(P,t){const y=desk(P),b=t%3.2<2.5?max(0,sin(t*15)):0,m=t%3.2<2.5?0:sin((t%3.2-2.5)/.7*PI);set(R,-.07-.03*((t%3.2)/2.5),y+.085+.05*b+.03*m,.36,.3,-.8,.5,.12,.5,.85,.9,-.8,-.6,-.5);set(L,.09,y+.04,.4,-.55,-.2,.8,-.8,.1,-.5,.52,.8,-.5,-.4);Bd.lean+=.12;Bd.nod+=.24;P.B.busy=[0,y,.42];R.g=HANDLE},
  stir(P,t){const y=desk(P),a=t*5,f=max(0,sin(t*.8)-.75)*4;set(R,-.08+.09*cos(a),y+.2+.02*sin(a*2)+.06*f,.40+.06*sin(a),.3,-.45,.85,.1,.85,.5,.92,-.9,-.7,-.3);set(L,.25,y+.13+.05*f,.33,-.25,-.1,.95,-.95,.1,-.25,.92,.7,-.9,-.4);Bd.lean+=.08;Bd.nod+=.2;Bd.yaw+=.03*cos(a);P.B.busy=[0,y,.45];R.g=LOOP;L.g=HANDLE},
  type(P,t){const y=desk(P),g=t%5<3.9?1:0;for(const[h,m]of[[R,-1],[L,1]])set(h,m*.095+.012*sin(t*2.3+m),y+.055+.006*g*sin(t*17+m*2),.36+.012*sin(t*3.1+m*2),-m*.18,-.12,1,-m,.05,0,.3,m*.8,-1,-.35);Bd.lean+=.05;Bd.nod+=.1;P.B.keys=g;P.B.busy=[0,y+.12,.6]},
  drive(P){for(const[h,m]of[[R,-1],[L,1]])set(h,m*.2,.03,.53,-m*.3,.35,.9,-m*.35,.9,-.25,.8,m*.8,-1,-.1);R.g=L.g=WHEEL},
  ride(P){for(const[h,m]of[[R,-1],[L,1]])set(h,m*.31,-.07,.55,-m*.1,-.12,1,-m,0,0,.9,m*.8,-1,-.1);R.g=L.g=WHEEL},
  cheer(P,t){for(const[h,m]of[[R,-1],[L,1]])set(h,m*(.21+.03*sin(t*7+m)),.45+.05*sin(t*9),.1,m*.12,1,.12,-m,0,0,.55,m,-.2,-.3);Bd.nod-=.12;Bd.drop+=.01+.02*abs(sin(t*6))},ohno(P,t){face(P,0,0,0,v3);for(const[h,m]of[[R,-1],[L,1]])set(h,v3[0]+m*.105,v3[1]+.15,v3[2]-.1,-m*.4,.85,-.3,m*.12,-.3,-1,.22,m*1.1,.1,.1);Bd.nod+=.1;Bd.roll+=.03*sin(t*1.6)},tarik(P,t){const h=P.pull||0;set(R,-.17,lerp(-.24,.52,h),.36-.06*h,.5,.1,.85,.2+.5*h,.8,0,.9,-.7,-.7,-.2);set(L,.03,-.36,.37,-.6,0,.8,0,1,0,.9,.7,-.9,-.3);Bd.lean+=.03;Bd.nod+=.14-.2*h;R.g=L.g=HANDLE},
  photo(P,t){face(P,-.005,.05,.33,v3);const j=.004*sin(t*2.1);set(R,v3[0],v3[1]+j,v3[2],.61,.79,0,-.79,.61,0,.42,-.75,-1,.1);R.g='phone';set(L,v3[0]+.062,v3[1]+j-.03,v3[2]+.012,-.35,.93,.12,.9,.35,-.25,.42,.75,-1,.1);Bd.lean-=.03;P.B.busy=[v3[0],v3[1],v3[2]+.1]}};
const DUR={give:1.5,take:1.5,point:1.9,throw:1.1,bowl:1.9,wave:2.6,clap:2.4,sip:3,eat:3.4},CUE={throw:.55,bowl:.62};
// plays an arm pose once; the promise ends with it. It ends by the clock of the game: main.js calls gesture.tick every frame, so it also ends for a body
// that is not drawn, that stands in a room already left or that was taken away. a: seconds seen on the body, c: seconds of the game; the further one counts, never both
const LIVE=new Set(),told=e=>console.warn('gesture',e?.stack||e),on=g=>{g.t=max(g.a,g.c);if(g.then&&g.t/g.d>=g.cue){const f=g.then;g.then=null;try{f()}catch(e){told(e)}}if(g.t>=g.d)g.end()};
export function gesture(P,n,o={}){const b=P.B,d=o.seconds||DUR[n]||1.5;if(b?.once)b.once.end();return new Promise(r=>{const was=P.over,at=P.at;if(o.at)P.at=o.at;P.over=n;const g=(P.B||(P.B={})).once={n,d,t:0,a:0,c:0,cue:CUE[n]??.5,then:o.then,end(){if(!LIVE.delete(g))return;if(P.B?.once===g)P.B.once=null;if(P.over==n)P.over=was;if(o.at)P.at=at;const f=g.then;g.then=null;try{f?.()}catch(e){told(e)}r()}};LIVE.add(g)})}
gesture.tick=dt=>{for(const g of[...LIVE]){g.c+=dt;on(g)}};
// who: a person, {x,z}, {x,y,z} or null
export const lookAt=(P,who)=>{if(P)P.eye=who||null};
const m1=new T.Matrix4(),gx=new T.Vector3(),gy=new T.Vector3(),gz=new T.Vector3(),gp=new T.Vector3();
// place and turn of a held thing in the world, one unit = one metre
export function grip(P,w,m=new T.Matrix4){P.root.updateWorldMatrix(true,false);const one=s=>{const b=P.N[`Bip01_${s}_Hand`];b.updateWorldMatrix(true,false);const e=b.matrixWorld;gz.setFromMatrixColumn(e,0).normalize();gy.setFromMatrixColumn(e,2).normalize().multiplyScalar(s=='R'?1:-1);gx.crossVectors(gy,gz).normalize();if(P.pen&&s=='R'&&P.over=='eat'){gz.set(...PEN.d).transformDirection(e);gx.crossVectors(gy,gz).normalize();gy.crossVectors(gz,gx);gp.set(...PEN.at).applyMatrix4(e)}else gp.set(8.6,2.9,0).applyMatrix4(e)};
  if(w!='both'){one(w);return m.makeBasis(gx,gy,gz).setPosition(gp)}one('L');const lx=gp.x,ly=gp.y,lz=gp.z;one('R');const o=P.over||P.pose;if(o=='sweep'){gy.set(lx-gp.x,ly-gp.y,lz-gp.z).normalize();gz.set(sin(P.root.rotation.y),0,cos(P.root.rotation.y));gx.crossVectors(gy,gz).normalize();gz.crossVectors(gx,gy)}else{const e=P.root.matrixWorld;gx.setFromMatrixColumn(e,0).normalize();gy.setFromMatrixColumn(e,1).normalize();gz.setFromMatrixColumn(e,2).normalize()}gp.set((gp.x+lx)/2,(gp.y+ly)/2,(gp.z+lz)/2);return m.makeBasis(gx,gy,gz).setPosition(gp)}
// how fingers and thumb close round a thing: G = [r, x, y] a round thing along the thumb axis of the hand (cm in the frame of the hand bone: x to the fingers, y out of the palm), or 'pen' = sticks, spoon, pen
// between thumb, index and middle finger. Each finger bends joint by joint until it touches; the thumb looks for the nearest place on the surface. Worked out once for a body and a thing, then kept. Gives 15 turns of the finger bones
const GR=new WeakMap(),FT=[.85,.78,.7];export const PEN={at:[11.4,4.5,1.7],d:[.80,.46,-.38]};
// a flat phone across the hand: index finger behind it, the others round its far edge, the thumb over the near one. a: its long side turned from the fingers to the thumb
export const PHONE={at:[8.6,2,.6],a:.66};const FLAT=[0,[.08,.16,.14],[.14,.52,.55],[.26,1.02,.75],[.32,1.12,.85]];
export function clasp(P,s,G){let M=GR.get(P);if(!M)GR.set(P,M={});const key=s+G;if(M[key])return M[key];const out=new Float64Array(60),sd=s=='R'?1:-1,at=P.B?.at,f0=FIN[s],v=(i,j,k)=>at?at[(f0+i*3+j)*3+k]*100:P.N[ $t`Bip01_${s}_Finger${i}${j||''}`].position.getComponent(k),flat=G=='phone',pen=G=='pen'||flat,[r,cx,cy]=pen?[.35,PEN.at[0],PEN.at[1]]:G;
  const seg=(ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,t=cl(((cx-ax)*dx+(cy-ay)*dy)/(dx*dx+dy*dy),0,1);return hypot(ax+dx*t-cx,ay+dy*t-cy)},caps=[];
  for(let i=1;i<5;i++){let x=v(i,0,0),y=v(i,0,1),a=0;const z=v(i,0,2)*sd,len=[v(i,1,0),v(i,2,0),i==4?1.7:2.2],mx=flat?FLAT[i]:pen?i==1?[.62,.72,.45]:i==2?[.80,.80,.5]:[1.15,1.4,.9]:[1.35,1.6,1.05],mn=pen?mx:[.12,.1,.05];
    for(let j=0;j<3;j++){let w=mn[j],nx,ny;for(;;w+=.03){nx=x+cos(a+w)*len[j];ny=y+sin(a+w)*len[j];if(w>=mx[j]||pen)break;/* the next step would go into the thing: stop here */const m=a+w+.03;if(seg(x,y,x+cos(m)*len[j],y+sin(m)*len[j])<r+FT[j])break}
      a+=w;caps.push([x,y,z,nx,ny,z,FT[j]]);x=nx;y=ny;const o=((i*3)+j)*4;out[o+2]=sin(w/2);out[o+3]=cos(w/2)}}
  // the thumb: two ways of the root and one bend, by looking for the least cost
  const o0=[v(0,0,0),v(0,0,1),v(0,0,2)*sd],l1=v(0,1,0),l2=v(0,2,0),l3=2.6,qt=new Float64Array(4),X=new Float64Array(3),Y=new Float64Array(3);
  const pose=(a,b,t,w)=>{/* a: from the fingers to the thumb side, b: out of the palm, t: about itself */const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b);X[0]=ca*cb;X[1]=sb;X[2]=sa*cb;/* the way it bends: over the palm, towards the fingers */let y0=cos(t)*-sb*ca+sin(t)*sa,y1=cos(t)*cb,y2=cos(t)*-sb*sa-sin(t)*ca;Y[0]=y0;Y[1]=y1;Y[2]=y2;const p=[o0],W=[0,w,w*.9];let e=0;for(let j=0;j<3;j++){e+=W[j];const l=[l1,l2,l3][j],c=cos(e),q=sin(e),k=p[j];p.push([k[0]+(X[0]*c+Y[0]*q)*l,k[1]+(X[1]*c+Y[1]*q)*l,k[2]+(X[2]*c+Y[2]*q)*l])}return p};
  const pt=(p,c)=>{/* from a point to the middle line of a finger bone */const dx=c[3]-c[0],dy=c[4]-c[1],dz=c[5]-c[2],t=cl(((p[0]-c[0])*dx+(p[1]-c[1])*dy+(p[2]-c[2])*dz)/(dx*dx+dy*dy+dz*dz),0,1);return hypot(c[0]+dx*t-p[0],c[1]+dy*t-p[1],c[2]+dz*t-p[2])};
  const cost=q=>{const p=pose(...q);let k=.5*(q[0]-.72)**2+.5*(q[1]-.42)**2+.35*(q[2]-.5)**2+.25*(q[3]-.45)**2;if(q[3]<0)k+=9*q[3]*q[3];if(q[3]>1.1)k+=9*(q[3]-1.1)**2;if(q[0]<-.1)k+=9*(q[0]+.1)**2;
    for(let j=0;j<3;j++)for(let h=1;h<=3;h++){const u=h/3,a=p[j],b=p[j+1],m=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u],w=[1.05,.9,.8][j];if(!pen){const d=hypot(m[0]-cx,m[1]-cy)-r-w;if(d<0)k+=3*d*d}for(const c of caps){const d=pt(m,c)-c[6]-w;if(d<0)k+=2.5*d*d}}
    const e=p[3];if(pen)k+=1.5*((e[0]-PEN.at[0]+.9)**2+(e[1]-PEN.at[1]-.1)**2+(e[2]-PEN.at[2]-.9)**2);else{const d=hypot(e[0]-cx,e[1]-cy)-r-.8;k+=r>1.4?.8*d*d:.25*d*d;/* against the fingers, not beside them */k+=.12*(e[2]-1.6)**2}return k};
  let b=flat?[.24,.52,.5,.22]:[.72,.42,.5,.45],kb=flat?0:cost(b);for(let st=flat?0:.32;st>.012;st*=.62)for(let n=0;n<4;n++)for(let i=0;i<4;i++)for(const g of[-st,st]){const c=b.slice();c[i]+=g;const k=cost(c);if(k<kb){kb=k;b=c}}
  pose(...b);const z0=X[1]*Y[2]-X[2]*Y[1],z1=X[2]*Y[0]-X[0]*Y[2],z2=X[0]*Y[1]-X[1]*Y[0];/* mirrored for the left hand: z of the frame turns, the bend stays */
  if(sd>0)basis(out,0,X[0],X[1],X[2],Y[0],Y[1],Y[2],z0,z1,z2);else basis(out,0,X[0],X[1],-X[2],Y[0],Y[1],-Y[2],-z0,-z1,z2);
  out[6]=sin(b[3]/2);out[7]=cos(b[3]/2);out[10]=sin(b[3]*.45);out[11]=cos(b[3]*.45);out.cost=kb;out.b=b;return M[key]=out}
// solves the arm of side s for hand h; the result is mixed in by its weight
const kq=new Float64Array(8);
function arm(P,s,h,wt){const[cla,a,b,c]=ARM[s],sd=s=='L'?1:-1;let[fx,fy,fz]=h.f,[ux,uy,uz]=h.u;let k=1/hypot(fx,fy,fz);fx*=k;fy*=k;fz*=k;k=fx*ux+fy*uy+fz*uz;ux-=k*fx;uy-=k*fy;uz-=k*fz;k=1/(hypot(ux,uy,uz)||1);ux*=k;uy*=k;uz*=k; // n: out of the palm
  const nx=-sd*(uy*fz-uz*fy),ny=-sd*(uz*fx-ux*fz),nz=-sd*(ux*fy-uy*fx),px=X[SP2*3]+h.p[0]-fx*.086-nx*.029,py=X[SP2*3+1]+h.p[1]-fy*.086-ny*.029,pz=X[SP2*3+2]+h.p[2]-fz*.086-nz*.029;
  for(let i=0;i<4;i++){kq[i]=q[a*4+i];kq[4+i]=q[b*4+i]}for(let i=0;i<4;i++)u4[i]=q[c*4+i];const k0=u4[0],k1=u4[1],k2=u4[2],k3=u4[3];
  fk(P,cla);fk(P,a);reach(P,a,b,c,px,py,pz,h.e[0],h.e[1],h.e[2]);
  // the hand as wished; half of its twist is taken by the forearm
  const gzx=fy*nz-fz*ny,gzy=fz*nx-fx*nz,gzz=fx*ny-fy*nx;basis(G,c*4,fx,fy,fz,nx,ny,nz,gzx,gzy,gzz);inv(t4,G,b*4);mul(u4,0,t4,0,G,c*4);const tw=wrap(2*atan2(u4[0],u4[3]))*.55;t4[0]=sin(tw/2);t4[1]=t4[2]=0;t4[3]=cos(tw/2);const x=q[b*4],y=q[b*4+1],z=q[b*4+2],w=q[b*4+3];v4[0]=x;v4[1]=y;v4[2]=z;v4[3]=w;mul(q,b*4,v4,0,t4,0);t4[0]*=-1;mul(q,c*4,t4,0,u4,0);
  if(wt<1){v4[0]=k0;v4[1]=k1;v4[2]=k2;v4[3]=k3;mix(kq,0,q,a*4,wt);mix(kq,4,q,b*4,wt);mix(v4,0,q,c*4,wt);for(let i=0;i<4;i++){q[a*4+i]=kq[i];q[b*4+i]=kq[4+i];q[c*4+i]=v4[i]}}
  const f0=FIN[s],B=P.B;if(h.g&&!h.one){const C=clasp(P,s,h.g);for(let i=0;i<15;i++)mix(q,(f0+i)*4,C,i*4,wt)}else for(let i=0;i<5;i++){let g=h.c;if(h.one&&i>1)g=.95;else if(h.one&&i==1)g=.03;if(B.keys&&i)g+=.22*sin(B.t*19+i*2.4+sd*1.3+sin(B.t*3+i)*2)**9;for(let j=0;j<3;j++){const e=(f0+i*3+j)*4,an=i?g*[1.15,1.45,.9][j]:j?g*.55:0;if(!i&&!j)continue;t4[0]=t4[1]=0;t4[2]=sin(an/2);t4[3]=cos(an/2);mix(q,e,t4,0,wt)}}}
const v4=new Float64Array(4);
// seated with only the right hand at work (a phone, a cup): the left one lies on its own thigh. The clip expects the trunk leaning back and would push it into the lap
const LAP=hand();
function rest(P,w){if(w<.01)return;const[a,b]=LEG.L;fk(P,a);fk(P,b);const i=a*3,j=b*3,s=SP2*3,dx=X[j]-X[i],dy=X[j+1]-X[i+1],dz=X[j+2]-X[i+2],k=.56,o=P.plan;set(LAP,X[i]+dx*k-X[s],X[i+1]+dy*k+.082+(o?.fat||0)*.6+(o?.skirt||P.id[2]=='m'&&P.g=='f'?.04:0)-X[s+1],X[i+2]+dz*k-X[s+2],dx-.10,dy,dz,-1,0,-.15,.2,.75,-.7,-.5);arm(P,'L',LAP,w)}
// ---------- one person, one frame ----------
const mk=P=>{const at=new Float64Array(N_*3);P.bones.forEach((b,i)=>{at[i*3]=b.position.x*.01;at[i*3+1]=b.position.y*.01;at[i*3+2]=b.position.z*.01});const old=/o/.test(P.id.slice(2))||!!P.plan?.old,ey={};for(const s of SIDES){const e=P.N[`Bip01_${s}Eye`];if(e)ey[s]=[e.quaternion.x,e.quaternion.y,e.quaternion.z,e.quaternion.w]}
  const h=()=>({on:1,x:0,z:0,y:0,yaw:0,st:0,dur:0,fx:0,fz:0,fyaw:0,dx:0,dz:0,dw:0,hx:0,hz:0,bx:0,bz:0,fb:0,q:new Float64Array(4),fy:0,gy:0});
  P.B={...P.B,at,old,ey,t:random()*50,last:new Float64Array(N_*4),off:new Float64Array(N_*4),h0:[0,0,0],hl:[0,0,0],fadeT:.4,L:h(),R:h(),v:0,yaw:0,wr:0,a:0,fwd:0,sw:0,mouth:[0,1.6,.1],R_:hand(),L_:hand(),Rd:hand(),Ld:hand(),ak:1,ay:0,ap:0,ey0:0,ep0:0,gl:[0,0],gt:1,x:null,y:0,puff:0,dip:0,brow:0,busy:null,air:0,hg:0,miss:0};return P.B};
const near=(o,s,l,k)=>{for(const n of['p','f','u','e'])for(let i=0;i<3;i++)o[n][i]=s[n][i]+(l?l[n][i]*k:0);o.c=s.c+(l?l.c*k:0);o.w=s.w+(l?l.w*k:0);o.one=s.one;o.g=s.g};
export function move(P,dt,speed=0){const B=P.B?.at?P.B:mk(P),{bones,mv,root:Rt}=P,pos=Rt.position,yaw=Rt.rotation.y;B.t+=dt;P.t+=dt;B.busy=null;B.keys=0;
  // what the root really did since the last frame
  let vm=speed,cut=B.x===null,moved=false,mx=0,mz=0;if(!cut){mx=pos.x-B.x;mz=pos.z-B.z;const d=hypot(mx,mz);if(d>max(.7,dt*9))cut=true;else if(dt>0){if(d>1e-5)B.went=1;moved=d>1e-5;if(speed>.02&&B.went)vm=min(d/dt,9)}}
  const changed=P.pose!==B.pose,nap=P.pose=='sleep',getup=changed&&B.pose=='sit'&&!SIT[P.pose]&&!nap,sitdown=changed&&P.pose=='sit'&&!SIT[B.pose];if(changed&&(getup||sitdown)&&!cut===false&&B.x!==null&&hypot(mx,mz)<1.3)cut=false;if(P.now||dt>0&&!B.live){if(dt>0)B.live=1;cut=true;P.now=0;B.fwd=0;B.v=0}
  const x0=B.x??pos.x,z0=B.z??pos.z,yaw0=B.x===null?yaw:B.yaw;B.x=pos.x;B.z=pos.z;B.yaw=yaw;
  const v1=B.v;if(cut){B.v=0;B.wr=0;B.a=0}else if(dt>0){B.v+=(vm-B.v)*min(1,dt*(vm<B.v?14:12));B.a+=(cl((B.v-v1)/dt,-9,9)-B.a)*min(1,dt*7);B.wr+=(cl(wrap(yaw-yaw0)/dt,-6,6)-B.wr)*min(1,dt*7)}
  P.sp=dt>0?B.v:P.sp;const s=dt>0?B.v:max(P.sp,speed);
  // somebody set to face another way from one picture to the next (a talk begins, a seat is taken): hips and trunk come round in their own time, the feet step after them
  if(cut||nap||P.feet===0||P.pose=='drive'||P.pose=='ride'||P.pose=='skate')B.tw=B.tw0=0;else{const j=wrap(yaw0-yaw);if(dt>0&&abs(j)>.3&&abs(j)>dt*12){B.tw0=wrap((B.tw||0)+j);B.tt=0;B.td=.26+.15*abs(B.tw0)}if(B.tw0){B.tt+=dt;B.tw=B.tw0*(1-ease(B.tt/B.td));if(B.tt>=B.td)B.tw=B.tw0=0}}
  // the clip, and a soft change to it: the difference to the last picture melts away
  const set_=pick(P,s),key=(P.g=='m'?'m_':'f_')+set_[(P.v|0)%set_.length],c=mv.clips[key];if(!c.ok)prep(P,c);const sit=P.pose=='sit',free=P.pose=='drive'||P.pose=='ride'||P.pose=='skate'||nap||P.feet===0;let melt=false;
  if(P.key!=key){const o=P.key&&mv.clips[P.key];if(P.key){melt=true;P.fade=0;P.ct=c.move&&o.move?(P.ct/o.dur-(o.landL||0)+(c.landL||0)+2)%1*c.dur:c.move?((c.landL||0)+((B.L.x-B.R.x)*sin(yaw)+(B.L.z-B.R.z)*cos(yaw)<-.03?.77:.27))%1*c.dur:random()*c.dur;B.fadeT=getup?1.15:sitdown?1.05+.12*abs(B.tw||0):nap?1.4:c.move?.3:o.move?.42:P.pose=='crouch'?.7:.5}else P.fade=1;P.key=key}
  if(getup){B.fwd=hypot(mx,mz)>.2?0:.40;B.up=1}else if(sitdown){B.fwd=0;B.up=-1}else if(changed)B.up=0;if(c.move&&B.fwd)B.fwd=max(0,B.fwd-dt*max(.4,s)*.45);B.pose=P.pose;if(cut){P.fade=1;melt=false}
  const gt=gaitOf(P,s),load=(P.load??CARRY[P.over]??0),v0=c.move?c.move/c.dur*P.scale:1;let k=1;
  if(c.move){k=cl(sqrt(s/v0)*gt.st*(1-load*.12),.45,1.35);P.ct+=dt*s/(v0*k)}else P.ct+=dt;P.ct%=c.dur;P.fade=min(1,P.fade+dt/B.fadeT);
  const f=P.ct/c.dur*(c.n-1),i=sample(c,f),n4=N_*4;if(!c.move){const tl=1-(c.n-1-f)/10;if(tl>0){const e=ease(tl);for(let b=0;b<N_;b++){const j=b*4;norm(q,j);v4[0]=c.q[j];v4[1]=c.q[j+1];v4[2]=c.q[j+2];v4[3]=c.q[j+3];norm(v4,0);mix(q,j,v4,0,e)}X[0]=lerp(X[0],c.root[0][0],e);X[1]=lerp(X[1],c.root[0][1],e);X[2]=lerp(X[2],c.root[0][2],e)}else for(let b=0;b<n4;b+=4)norm(q,b);X[0]-=c.root[0][0];X[2]-=c.root[0][2]}else{for(let b=0;b<n4;b+=4)norm(q,b);X[2]-=c.move*P.ct/c.dur}
  X[1]*=P.scale;X[2]+=B.fwd;const hx=X[0],hz=X[2];if(P.pose=='drive'||P.pose=='ride')X[1]=(P.seat??.5)+.1;
  // hips in the space the root lives in, so that a body glides from where it was
  const sy=Rt.scale.y,sx=Rt.scale.x,cy=cos(yaw),sn=sin(yaw);
  if(melt){const o=B.off,l=B.last;for(let b=0;b<n4;b+=4){inv(t4,q,b);mul(o,b,l,b,t4,0);if(o[b+3]<0){o[b]*=-1;o[b+1]*=-1;o[b+2]*=-1;o[b+3]*=-1}}const gx=x0-pos.x,gz=z0-pos.z,lx=(gx*cy-gz*sn)/sx,lz=(gx*sn+gz*cy)/sx,dw=wrap(yaw0-yaw),c1=cos(dw),s1=sin(dw);const wide=getup||sitdown;B.h0[0]=B.hl[0]*c1+B.hl[2]*s1+(wide?lx:0)-X[0];B.h0[1]=B.hl[1]-X[1];B.h0[2]=-B.hl[0]*s1+B.hl[2]*c1+(wide?lz:0)-X[2]}
  let rise=0;if(P.fade<1){const u=P.fade,z=1-ease(u),o=B.off;for(let b=0;b<n4;b+=4){v4[0]=o[b]*z;v4[1]=o[b+1]*z;v4[2]=o[b+2]*z;v4[3]=1-(1-o[b+3])*z;norm(v4,0);t4[0]=q[b];t4[1]=q[b+1];t4[2]=q[b+2];t4[3]=q[b+3];mul(q,b,v4,0,t4,0)}
    const ky=B.up>0?1-ease((u-.3)/.7):B.up<0?1-ease((u-.12-(B.tw0?.05*abs(B.tw0):0))/.8):z,kz=B.up>0?1-ease(u*1.7):B.up<0?1-ease(u*1.25):z;X[0]+=B.h0[0]*kz;X[1]+=B.h0[1]*ky;X[2]+=B.h0[2]*kz;if(B.up)rise=sin(PI*min(1,B.up>0?u*1.25:u))}
  // ---------- the trunk ----------
  const ph=c.move?(P.ct/c.dur-(c.landL||0))*TAU:0,wk=c.move?min(1,s/1.2)*(s>2.7?.6:1):0;B.sw=c.move?cos(ph):0;Bd.lean=Bd.yaw=Bd.roll=Bd.nod=Bd.drop=Bd.x=Bd.z=Bd.jaw=0;Bd.st=null;
  const oName=ARMS[P.over]?P.over:ARMS[P.pose]?P.pose:null,go=B.once;if(go&&dt>0){go.a+=dt;on(go)}
  // speed changes and curves are leant into; breath; a step's weight goes from one leg to the other
  const run=s>2.7;B.puff+=((run?1:0)-B.puff)*min(1,dt*(run?.25:.09));B.bre=(B.bre||0)+dt*(1.35+B.puff*3);const br=sin(B.bre)*(.011+B.puff*.022)*(nap?1.8:1);
  let lean=cl(B.a*.017,-.09,.12)+gt.lean*wk+rise*.5,roll=cl(-B.wr*min(s,4)*.02,-.12,.12);if(c.move){roll+=gt.sway*.012*sin(ph)*wk;Bd.yaw+=gt.twist*cos(ph)*wk;X[0]+=gt.sway*.006*sin(ph)*wk}
  if(P.y>.02&&P.vy!==undefined){B.air=min(1,B.air+dt*8);B.fall=P.vy}else{if(B.air>.5&&B.fall<-1)B.dip=cl(-B.fall*.02,.03,.1);B.air=max(0,B.air-dt*9)}B.dip*=exp(-dt*7);X[1]-=B.dip*(c.move?.6:1);
  X[1]-=max(0,k-1)*.07;for(let b=0;b<4;b++)G[b]=q[b];
  // arms: what the pose wants, plus what is left of the pose before
  const arms=oName||B.ak<1||B.aw;if(arms||!nap){fk(P,PEL);fk(P,SP);fk(P,SP1);fk(P,SP2)}
  R.w=L.w=0;if(arms){if(oName!==B.arm){B.at0=B.t;B.arm=oName;B.ak=0;B.now=1}
    if(oName)ARMS[oName](P,B.t-B.at0,go&&go.n==oName?go.d:0);
    for(const[h,l,d]of[[R,B.R_,B.Rd],[L,B.L_,B.Ld]]){if(!h.w){const w=h.w;near(h,l);h.w=w}else if(B.now&&l.w<.02){const w=l.w;near(l,h);l.w=w}if(B.now)for(const n of['p','f','u','e'])for(let i=0;i<3;i++)d[n][i]=l[n][i]-h[n][i];if(B.now){d.c=l.c-h.c;d.w=l.w-h.w}}B.now=0;if(cut)B.ak=1;B.ak=min(1,B.ak+dt/.38);const z=1-ease(B.ak);if(z>0){near(R,R,B.Rd,z);near(L,L,B.Ld,z)}near(B.R_,R);near(B.L_,L);B.aw=R.w>.001||L.w>.001}
  lean+=Bd.lean;roll+=Bd.roll;X[0]+=Bd.x;X[1]-=Bd.drop;
  const legs=!free;if(Bd.drop>.1)X[2]-=.05;if(legs){X[1]+=B.hg;for(const[f,m]of[['L',-1],['R',1]])if(B[f].st>0&&!c.move)X[0]+=m*.022*sin(B[f].st*PI)}
  // ---------- eyes first, then the head, then a little of the shoulders ----------
  let ty=0,tp=0,has=0;const e=P.eye;if(nap){}else if(e&&e!==P){const o=e.root?e.root.position:e,dx=o.x-pos.x,dz=o.z-pos.z;let y=e.root?o.y+(e.B?.eyeY??1.5)*(e.root.scale?.y||1):o.y;if(y===undefined)y=pos.y+1.45;if(hypot(dx,dz)>.15){ty=wrap(atan2(dx,dz)-yaw-(B.tw||0));tp=-atan2(y-pos.y-(B.eyeY||1.55)*sy,hypot(dx,dz));has=abs(ty)<2.1?1:0}}
  if(!has&&B.busy){tp=atan2(X[SP2*3+1]+.36-(X[SP2*3+1]+B.busy[1]),B.busy[2])*.75;ty=atan2(B.busy[0],B.busy[2]);has=2}
  if(!has){B.gt-=dt;if(B.gt<0){B.gt=1.2+random()*4.5;const w=c.move?.35:.6;B.gl[0]=random()<.4?0:(random()-.5)*2*w;B.gl[1]=(random()-.4)*.22}ty=B.gl[0];tp=B.gl[1]}else if(has==1){B.gt-=dt;if(B.gt<0){B.gt=.6+random()*2;B.gl[0]=(random()-.5)*.07;B.gl[1]=(random()-.5)*.06}ty+=B.gl[0];tp+=B.gl[1]}
  if(P.lookY){ty=P.lookY;has=1}const amt=(has==1?.8:has==2?.55:.35)*(NEAR[oName]||1),hyT=cl(ty*amt,-1.05,1.05),hpT=cl(tp*(has?.8:.5),-.5,.55),hk=1-exp(-dt*(has==1?5.5:3));if(cut||dt==0&&!B.seen){B.ay=has?hyT:0;B.ap=has?hpT:0}else{B.ay+=(hyT-B.ay)*hk;B.ap+=(hpT-B.ap)*hk}
  if(ty!==B.ty0&&abs(ty-(B.ty0??0))>.25&&P.blink>.2&&random()<.5)P.blink=0;B.ty0=ty;const sh=has==1?B.ay*.22:0;
  if(lean||roll||Bd.yaw||sh||br){bend(SP1,(Bd.yaw+sh)*.5,-roll*.5,lean*.5+br);bend(SP2,(Bd.yaw+sh)*.5,-roll*.5,lean*.5+br*.6+gt.stoop*(SIT[P.pose]?.5:1)*.6)}
  const hy=B.ay-sh-Bd.yaw*.6,hp=B.ap*.8-lean*.7+Bd.nod-br-gt.stoop*.3;bend(NECK,hy*.4,roll*.4,hp*.4);bend(HEAD,hy*.6,roll*.4,hp*.6);
  if(nap){const a=-PI/2*ease(P.fade);const w=(P.seat??.5)/sy+.12;u4[0]=sin(a/2);u4[1]=u4[2]=0;u4[3]=cos(a/2);for(let b=0;b<4;b++)t4[b]=G[b];mul(G,0,u4,0,t4,0);for(let b=0;b<4;b++)q[b]=G[b];X[1]=lerp(X[1],w,ease(P.fade));X[2]=.06}
  fk(P,PEL);fk(P,SP);fk(P,SP1);fk(P,SP2);fk(P,NECK);fk(P,HEAD);rot(v3,G,HEAD*4,.045,.118,0);B.mouth[0]=X[HEAD*3]+v3[0];B.mouth[1]=X[HEAD*3+1]+v3[1];B.mouth[2]=X[HEAD*3+2]+v3[2];
  if(arms){if(R.w>.001)arm(P,'R',R,ease(R.w));if(sit&&R.w>.001&&L.w<.99)rest(P,ease(R.w)*ease(P.fade*1.4-.4));if(L.w>.001)arm(P,'L',L,ease(L.w))}
  else if(c.move&&gt.arm&&!run)for(const[a,m]of[[24,1],[49,-1]])bend(a,0,0,gt.arm*m*cos(ph)*.5*wk);
  // a recorded movement with a phone: the hand closes round ours
  if(!(R.w>.5)&&P.pose=='text'&&!P.bare){const C=clasp(P,'R','phone');for(let i=0;i<15;i++)mix(q,(FIN.R+i)*4,C,i*4,1-R.w)}
  if(P.pose=='ride')pedals(P,c);else if(P.pose=='skate')strokes(P,c);
  const tw=B.tw||0,h0=q[0],h1=q[1],h2=q[2],h3=q[3];if(tw){spin(q,0,tw);for(let b=0;b<4;b++)G[b]=q[b];fk(P,PEL);fk(P,SP)}
  // ---------- feet ----------
  if(legs)feet(P,c,f,i,dt,cut,moved,k,s,v0,gt,X[0],X[2]);else B.L.on=B.R.on=0;
  // ---------- into the bones ----------
  const l=B.last;for(let b=0,j=0;b<N_;b++,j+=4){const o=bones[b].quaternion;o._x=l[j]=q[j];o._y=l[j+1]=q[j+1];o._z=l[j+2]=q[j+2];o._w=l[j+3]=q[j+3]}if(tw){l[0]=h0;l[1]=h1;l[2]=h2;l[3]=h3}const h=bones[0].position;h.x=B.hl[0]=X[0];h.y=B.hl[1]=X[1];h.z=B.hl[2]=X[2];
  if(!nap)B.eyeY=(X[HEAD*3+1]||1.5)+.1;faceOn(P,dt,ty,tp,has,nap,Bd.jaw);B.seen=1}

// a rider's legs: knees ahead, feet on the board
function pedals(P,c){const o=P.B.at;for(const[f,m]of[['L',1],['R',-1]]){const[a,b,d]=LEG[f];fk(P,a);const la=hypot(o[b*3],o[b*3+1],o[b*3+2])/1.073,lb=hypot(o[d*3],o[d*3+1],o[d*3+2])/1.007,i=a*3,x=X[i],y=X[i+1],z=X[i+2];reach(P,a,b,d,x+m*(.22*la+.02*lb),y-.32*la-lb,z+la-.12*lb,m*.22,.3,1);const h=c.foot[f][0].q;inv(t4,G,b*4);mul(q,d*4,t4,0,h,0)}}
// legs on wheels: one leg glides under the weight with a bent knee, the other pushes out and back, comes off the floor behind and is brought in again. Without a push both roll, one a little ahead
function strokes(P,c){const o=P.B.at,K_=P.sk,k=K_.k??1,e=K_.e??1,w=P.B.wob||0;for(const[f,m]of[['L',1],['R',-1]]){const[a,b,d]=LEG[f],F=c.foot[f][0],p=((K_.ph0/TAU+(m>0?0:.5))%1+1)%1,big=.45+.55*k;
  const s=K([[0,.050,.070,.0,.12],[.42,.075,.0,0,.10],[.52,.10,-.03,0,.34],[.76,.36,-.24,0,.62],[.88,.20,-.31,.085,.35],[1,.050,.070,0,.12]],p,[0,0,0,0]),n=1-k,x=m*lerp(.10+.05*n,s[0]*lerp(1,big,p>.42?1:0)+.045*n,e)+.012*w,z=lerp(m*.075*sin(P.B.t*.5+1)+.02*n*w*m,s[1]*big,e)-.012,y=F.a[1]+s[2]*e*(.35+.65*k),yaw=m*lerp(.10+.10*n,s[3]*(.6+.4*k),e);
  fk(P,a);for(let j=0;j<4;j++)gq[j]=F.q[j];spin(gq,0,yaw-F.yaw);const up=s[2]*e*3.2*(.35+.65*k);if(up>.01){t4[0]=sin(up/2)*cos(yaw);t4[1]=0;t4[2]=-sin(up/2)*sin(yaw);t4[3]=cos(up/2);for(let j=0;j<4;j++)u4[j]=gq[j];mul(gq,0,t4,0,u4,0)}
  reach(P,a,b,d,x,y,z,m*.12+sin(yaw)*.5,.15,1);inv(t4,G,b*4);mul(q,d*4,t4,0,gq,0)}}
// where each foot goes. Walking: a foot on the ground keeps its place, what it owes is paid back in the air. Standing: a foot stays until it is too far from home, then it steps.
const gq=new Float64Array(4),REL=.11;
function feet(P,c,f,i,dt,cut,moved,k,s,v0,gt,hx,hz){const B=P.B,r=P.root,pos=r.position,yaw=r.rotation.y,cy=cos(yaw),sn=sin(yaw),sx=r.scale.x,sy=r.scale.y,u=f-i,mvg=!!c.move,sw=B.clip!==c;let miss=0;
  for(const n of SIDES){let up=0;const h=B[n],m=n=='L'?1:-1,[a,b,d]=LEG[n],F=c.foot[n],p=mvg?F[i]:F[0],e=mvg?F[i+1]:p;let x=lerp(p.a[0],e.a[0],u),y=lerp(p.a[1],e.a[1],u),z=lerp(p.a[2],e.a[2],u);for(let j=0;j<4;j++)gq[j]=p.q[j];if(mvg)mix(gq,0,e.q,0,u);const fy=lerp(p.yaw,e.yaw,u);
    if(cut){h.fb=0;h.dx=h.dz=h.dw=0;h.st=0;h.on=0}h.fly=0;
    if(mvg){z=X[2]+k*(z-X[2]);x+=m*gt.wide;const run=s>2.7;y+=run?0:P.B.old?-.0:0;
      const wx=pos.x+(x*cy+z*sn)*sx,wz=pos.z+(-x*sn+z*cy)*sx;let was=h.on==1&&!cut;if(sw&&!cut){was=was&&!h.st;h.dx=h.x-wx;h.dz=h.z-wz;h.dw=wrap(h.yaw-yaw-fy);h.fb=1;h.fy=h.y-y;h.on=0;h.st=0;h.skip=0}if(h.skip>0)h.skip-=dt;
      const on=p.on&&(moved||h.on==1)&&!B.air&&!(h.skip>0),rt=s/(v0*k),tl=h.skip>0?h.skip:max(0,p.left-u)/(c.n-1)*c.dur/max(.2,rt),o=B[n=='L'?'R':'L'],rel=run?.06:REL;if(on&&h.on==1){const w=wrap(h.yaw-yaw-fy);h.dw=w;if(!run&&(abs(w)>.6&&!o.fly||abs(w)>1.9))h.skip=.24}else if(!on){const g=max(0,1-dt/max(dt,1e-4,tl+u/(c.n-1)*c.dur/max(.2,rt)));if(was&&dt>0&&moved){h.rel=0;h.ax=h.bx;h.az=h.bz;h.ox=h.dx;h.oz=h.dz}else if(!(h.rel<rel)){h.ox=h.dx;h.oz=h.dz}h.ox*=g;h.oz*=g;h.dx=h.ox;h.dz=h.oz;h.dw*=g}
      spin(gq,0,h.dw);const at=(o,t)=>{rot(v3,gq,0,o[0],o[1],o[2]);t[0]=wx+(v3[0]*cy+v3[2]*sn)*sx;t[1]=v3[1];t[2]=wz+(-v3[0]*sn+v3[2]*cy)*sx};at(HEEL,A3);at(BALL,B3);
      if(on){const q_=A3[1]<B3[1]?A3:B3;h.k=q_===B3;if(h.on==1||was){h.dx=(q_===A3?h.hx:h.bx)-q_[0];h.dz=(q_===A3?h.hz:h.bz)-q_[2];const l=hypot(h.dx,h.dz);if(run){if(l>.26){h.dx*=.26/l;h.dz*=.26/l}}else{const d=hypot(wx+h.dx-pos.x-(hx*cy+hz*sn)*sx,wz+h.dz-pos.z-(-hx*sn+hz*cy)*sx);if(l>.02&&(h.ms>.012&&!o.fly||h.ms>.03||d>.42*sy&&l>.12&&!o.fly))h.skip=.24}} /* the leg would be too long or crossed: the foot steps instead of being pulled along */else{P.tap=(P.tap||0)+1}h.on=1}else{h.on=2;if(moved){h.rel=(h.rel??9)+dt;up=run?min(.05,tl*1.5):min(.022,h.rel*.32,tl*.4);/* a running foot comes down steeply, it does not skim */h.lift=up;h.fly=1;h.wt=1-ease(min(h.rel/.1,tl/.12));if(h.rel<rel){const g=ease(h.rel/rel);h.dx+=(h.ax-B3[0]-h.dx)*(1-g);h.dz+=(h.az-B3[2]-h.dz)*(1-g)}}} // the tip of the shoe stays where it was until it is off the ground, and passes over it with two centimetres of air

      h.hx=A3[0]+h.dx;h.hz=A3[2]+h.dz;h.bx=B3[0]+h.dx;h.bz=B3[2]+h.dz;h.x=wx+h.dx;h.z=wz+h.dz;h.yaw=yaw+fy+h.dw}
    else{const t=Bd.st;z+=B.fwd;if(t){x+=t[m>0?0:2];z+=t[m>0?1:3]}
      // a seat taken from the side or from behind it: small steps under the hips as they come over, not both legs thrown at the seat at once
      if(B.up<0&&P.fade<1&&!cut){const st=h.st>0,w=cl((hypot((st?h.fx:h.x)-pos.x-(x*cy+z*sn)*sx,(st?h.fz:h.z)-pos.z-(-x*sn+z*cy)*sx)-.22)/.25,0,1)*(1-ease((P.fade+.2)*1.25));x+=B.h0[0]*w;z+=(B.h0[2]-.36)*w}
      const wx=pos.x+(x*cy+z*sn)*sx,wz=pos.z+(-x*sn+z*cy)*sx,o=B[n=='L'?'R':'L'];
      if(cut||B.air>0||h.on==0){h.x=wx;h.z=wz;h.yaw=yaw+fy;h.st=0;h.on=1;if(B.air>0)y+=.1*B.air}else{if(sw){h.fb=1;h.fy=h.y-y;if(h.on==2&&!h.st&&!(o.st>0)){h.st=1e-3;h.pin=false;h.dur=.3;h.fx=h.x;h.fz=h.z;h.fyaw=h.yaw;h.up=.01}h.still=0}
        h.still=(h.still||0)+dt;const er=hypot(h.x-wx,h.z-wz),ew=abs(wrap(h.yaw-yaw-fy));
        if(!h.st&&!(o.st>0&&o.st<(er>.28||ew>1?.55:.7)&&er<(B.up<0&&P.fade<1?2:.7))&&(er>(t?.03:h.still>1.5?.05:.1)||ew>(h.still>1.5?.22:.5))){h.st=1e-3;h.pin=false/* a slow picture may hold the whole step: it must not be put back */;h.dur=er>.28||ew>1?.24:h.still<.7?.29:.36;h.fx=h.x;h.fz=h.z;h.fyaw=h.yaw;h.up=.035+min(.07,er*.16)}
        if(h.st>0){h.st=min(1,h.st+dt/h.dur);const g=ease((h.st-.16)/.72)/* up first, then over, then down */;h.x=lerp(h.fx,wx,g);h.z=lerp(h.fz,wz,g);h.yaw=h.fyaw+wrap(yaw+fy-h.fyaw)*g;h.lift=max(.024,h.up)*min(1,sin(h.st*PI)*1.5);h.wt=1-ease(min(h.st,1-h.st)*h.dur/.07);h.fly=1;if(h.st>=1){h.fly=0;h.st=0;h.still=0;P.tap=(P.tap||0)+1}}h.on=1}
      spin(gq,0,wrap(h.yaw-yaw-fy))}
    if(h.fb>0){h.fb=max(0,h.fb-dt/(B.up?.9:mvg&&h.on==2?.2:.28));const g=ease(h.fb);y+=h.fy*g+(mvg&&h.on==2?.2*g*(1-g):0);for(let j=0;j<4;j++)u4[j]=h.q[j];spin(u4,0,wrap((h.qy??yaw)-yaw));/* it was turned that way on the ground, not in the body */mix(gq,0,u4,0,g)}
    {const at=o=>{rot(v3,gq,0,...o);v3[2]=(-v3[0]*sn+(w3[0]=v3[2])*cy)*sx;v3[0]=(v3[0]*cy+w3[0]*sn)*sx},pin=!cut&&!B.air; // a foot that tips or flattens does so on its ball or heel, not round its ankle
      if(mvg){if(h.fb>0&&pin){const b=h.k||h.on==2;at(b?BALL:HEEL);h.x=(b?h.bx:h.hx)-v3[0];h.z=(b?h.bz:h.hz)-v3[2]}h.pin=0}
      else{if(h.st>0)h.fb=min(h.fb,1-h.st);at(BALL);if(h.pin&&!h.st&&pin){h.x=h.bx-v3[0];h.z=h.bz-v3[2]}h.pin=!h.st;h.bx=h.x+v3[0];h.bz=h.z+v3[2];at(HEEL);h.hx=h.x+v3[0];h.hz=h.z+v3[2]}}
    rot(v3,gq,0,.1016,-.05,0);const v1=v3[1];rot(v3,gq,0,.1016,.1363,0);y=max(y,.007+up-min(v1,v3[1]));h.y=y;
    const lx=h.x-pos.x,lz=h.z-pos.z;fk(P,a);rot(v3,G,a*4,0,1,0);const kx=v3[0],ky=v3[1],kz=v3[2];let tx=(lx*cy-lz*sn)/sx,tz=(lx*sn+lz*cy)/sx,ms=reach(P,a,b,d,tx,y,tz,kx,ky,kz);
    // out of reach: the heel comes up, the ball of the foot stays
    if(ms>.0015){const w=h.yaw-yaw,q0=min(.75,ms*7)/2,ss=sin(q0);rot(v3,gq,0,...BALL);const px=v3[0],py=v3[1],pz=v3[2];t4[0]=cos(w)*ss;t4[1]=0;t4[2]=-sin(w)*ss;t4[3]=cos(q0);for(let j=0;j<4;j++)u4[j]=gq[j];mul(gq,0,t4,0,u4,0);rot(v3,gq,0,...BALL);tx+=px-v3[0];tz+=pz-v3[2];ms=reach(P,a,b,d,tx,y+py-v3[1],tz,kx,ky,kz)}
    h.ms=ms;if(h.on==1&&!h.st)miss=max(miss,ms);
    inv(t4,G,b*4);mul(q,d*4,t4,0,gq,0);h.qy=yaw;for(let j=0;j<4;j++)h.q[j]=gq[j]}
  B.clip=c;B.miss+=(min(.06,miss*1.6)-B.miss)*min(1,dt*(miss*1.6>B.miss?14:6));const w=-B.miss;B.hg+=(w-B.hg)*(cut?1:min(1,dt*9))}
const A3=[0,0,0],B3=[0,0,0];
