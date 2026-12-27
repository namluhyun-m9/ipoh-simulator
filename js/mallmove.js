// What moves in the mall besides the steps: the lift cars with their doors, and the visitors who ride up and down or sit down for a while.
// Lift: two cars side by side in one shaft, glass in the doors, so one sees the floors go by. Frame of a lift: people wait at -z, the shaft lies at +z.
import * as T from 'three';
import {S,picS,Rec,into,at,tilt,world,box,face,cyl,tube,pane,words,hash,setFloor,LV,CE,NF} from './mallkit.js';
import * as M from './mallparts.js';
const {PI,min,max,abs,sin,cos,hypot,sqrt,sign,round,floor,atan2}=Math;
const CX=[-1.06,1.06],DW=1.16,DH=2.2,DZ=.12,CZ0=.46,CZ1=2.36,CW=.9,BR=0x4a4440,ST=0xb9bcbe,NAMES=['B1','G','1','2','3','4','5'];
const top=k=>k<NF-1?LV[k+1]-LV[k]:CE[k]+.3;

// ---------- the fixed part on one floor, drawn at the lift with here() ----------
export function liftFront(L,k,sh,I,solid){const h=top(k),first=L.ks[0]==k,open=k==6||k==5;
  box(S.gloss,BR,0,DH,.17,4.4,h-DH,.34);for(const[x,w]of[[-1.92,.56],[0,.96],[1.92,.56]]){box(S.gloss,BR,x,0,.17,w,DH,.34);solid.push(M.sbox(M.world2(x,.17),w,.34,1))}
  for(const c of CX){for(const s of[-1,1])box(S.metal,ST,c+s*(DW/2+.02),0,.0,.08,DH+.05,.09);box(S.metal,ST,c,DH-.03,.0,DW+.12,.08,.09);box(S.metal,0x9a9d9f,c,-.004,.2,DW,.012,.5);box(S.gloss,0x101113,c,DH+.14,-.02,.62,.24,.05)}
  // the shaft: concrete, guide rails, a lamp on every floor
  const y0=first?-1.2:0,H=h-y0;box(S.wall,0x5a5c60,0,y0,2.52,4.4,H,.08,32);for(const s of[-1,1]){box(S.wall,0x54565a,s*2.12,y0,1.4,.08,H,2.2);solid.push(M.sbox(M.world2(s*2.12,1.4),.1,2.3,1))}box(S.wall,0x4a4c50,0,y0,1.4,.12,H,2.1);
  for(const c of CX)for(const s of[-1,1])box(S.metal,0x8a8d90,c+s*.94,y0,1.4,.05,H,.08);for(const c of CX)box(S.lamp,0xf4f8ff,c,.9,2.47,.05,1.3,.03,63);
  if(first)box(S.wall,0x3a3b3d,0,-1.2,1.4,4.2,.05,2.2,4);if(L.ks.at(-1)==k)box(S.wall,0x3a3b3d,0,h-.1,1.4,4.2,.05,2.2,8);
  solid.push(M.sbox(M.world2(0,1.4),.14,2.2,1),M.sbox(M.world2(0,2.54),4.4,.14,1));
  if(open){box(S.paint,k==6?0x9a8f82:0xb8b6b0,0,0,2.6,4.6,CE[k],.06);for(const s of[-1,1])box(S.paint,k==6?0x9a8f82:0xb8b6b0,s*2.2,0,1.42,.06,CE[k],2.42)}
  // call buttons, number of the floor
  at(0,1.05,-.0,PI,()=>{box(S.metal,0xc8cacc,0,0,.012,.15,.34,.02);for(const y of[.1,.22])tilt(0,y,.022,PI/2,0,0,()=>{cyl(S.metal,0xdfe2e4,0,0,0,.034,.012,.03,14);cyl(S.lamp,0xffb050,0,.012,0,.02,.002,.02,12)})});
  at(0,CE[k]-.52,-.0,PI,()=>{const y=min(.2,CE[k]-3.1);face(picS(0,.5),0xffffff,-.5,-.18,.02,.4,.4,I.liftp);words(sh.text($c(["LEVEL ",0],NAMES[k]),'700'),0xf4f0e6,.42,.02,.02,.21,.6)})}

// ---------- one car, drawn round its own middle at floor height 0; the name board of its floors on the panel ----------
function carShape(L,ci,sh,I){const c=CX[ci],zc=(CZ0+CZ1)/2,d=CZ1-CZ0,H=2.34,W=CW*2,rs=ci?1:-1;
  box(S.marble,0x4a443e,c,-.06,zc,W+.06,.06,d+.06,63);box(S.metal,0xb8924c,c,.0,zc,W-.3,.003,.02,4);
  // back: mirror over a rail, sides: brushed steel in panels, warm wood band
  box(S.metal,0xa8abad,c,0,CZ1+.02,W+.06,H,.04,32|16);face_(c,CZ1-.004,PI,()=>face(S.chrome,0xd4dadd,0,.98,0,W-.16,1.16));
  for(const s of[-1,1]){box(S.wood,0x7a5030,c+s*(CW+.02),0,zc,.04,.88,d,63);box(S.metal,0xb4b7b9,c+s*(CW+.02),.88,zc,.04,H-.88,d,63);for(const q of[-1,0,1])box(S.metal,0x8a8d90,c+s*(CW-.003),.9,zc+q*d/3,.008,H-.95,.012);tube(S.chrome,0xd4d8da,[[c+s*(CW-.07),.9,CZ0+.25],[c+s*(CW-.07),.9,CZ1-.12]],.02,8);for(const z of[CZ0+.4,CZ1-.3])box(S.metal,0x9a9d9f,c+s*(CW-.035),.89,z,.07,.02,.03)}
  tube(S.chrome,0xd4d8da,[[c-CW+.12,.9,CZ1-.07],[c+CW-.12,.9,CZ1-.07]],.02,8);
  // front returns, ceiling with light
  for(const s of[-1,1])box(S.metal,0xa8abad,c+s*(DW/2+CW)/2,0,CZ0-.0,CW-DW/2,H,.04,63);box(S.metal,0xa8abad,c,DH,CZ0,DW,H-DH,.04,63);box(S.metal,0x9a9d9f,c,H,zc,W+.06,.08,d+.06,63);box(S.lamp,0xfff4e0,c,H-.03,zc,W*.62,.02,d*.62,63);for(const s of[-1,1])box(S.cove,0xffe6c0,c+s*(W/2-.06),H-.02,zc,.05,.015,d-.1,63);
  // buttons, a poster in a frame
  face_(c+rs*(DW/2+CW)/2,CZ0+.024,0,()=>{box(S.metal,0xd8dadc,0,.86,0,.2,.8,.01,63);box(S.gloss,0x101113,0,1.5,.006,.17,.12,.006,63);L.ks.forEach((k,i)=>{const y=.95+i*.085;box(S.lamp,0xffd9a0,-.04,y,.008,.045,.045,.004,63);words(sh.text(NAMES[k],'700'),0x1c1c1c,-.04,y+.022,.0135,.03,.0,.04);words(sh.text(NAMES[k],'700'),0x2a2a2a,.045,y+.022,.0105,.04,0,.06)})});
  face_(c-rs*(CW-.006),zc+.1,rs*PI/2,()=>{box(S.metal,0x2a2826,0,1.12,0,.56,.88,.02,63);face(picS(0,.55),0xffffff,0,1.15,.012,.5,.82,I[$c(["post",0],ci?2:3)])})}
const face_=(x,z,r,f)=>at(x,0,z,r,f);

// the shape of one leaf of a door, in the frame of the lift: steel edge, glass
const LW=DW/2;function leaf(){box(S.metal,0xc4c7c9,0,.012,0,LW-.006,.2,.036,63);box(S.metal,0xc4c7c9,0,DH-.12,0,LW-.006,.12,.036,63);for(const s of[-1,1])box(S.metal,0xc4c7c9,s*(LW/2-.04),.21,0,.074,DH-.33,.036,51);box(S.metal,0x9a9d9f,0,1.06,.0,LW-.15,.03,.03,63)}
const leafGlass=()=>pane(0,.21,0,LW-.14,DH-.33,0xb8d0ca,.10);

// ---------- all lifts ----------
// env: {scene, LIFTS, sh, I, MAT()}. y of a car is metres above the ground floor
export function makeLifts({scene,LIFTS}){const cars=[],G=LIFTS.map((L,li)=>({...L,li,c:cos(L.ry),s:sin(L.ry),cars:CX.map((cx,i)=>{const c={L,li,i,cx,ks:L.ks,k:L.ks[(i*2+1)%L.ks.length],door:0,ph:'idle',t:0,v:0,dir:1,Q:new Set(),block:0,rid:[],to:null};c.y=LV[c.k];cars.push(c);return c})}));
  const toW=(g,x,z)=>[g.x+g.c*x+g.s*z,g.z-g.s*x+g.c*z],toL=(g,x,z)=>{const dx=x-g.x,dz=z-g.z;return[dx*g.c-dz*g.s,dx*g.s+dz*g.c]};
  const P={cars,G,toW,toL,rang:[],me:null};
  // ----- drawing
  const M4=new T.Matrix4();let disp=null,dispKey='';
  P.draw=(sh,I)=>{for(const c of cars){const o=new Rec(3000),g=new Rec(16);into(o,g,()=>{setFloor(0);const q=G[c.li];at(q.x,0,q.z,q.ry,()=>carShape(q,c.i,sh,I))});c.rec=[o,g]}for(const g of G){const o=new Rec(600),p=new Rec(16);into(o,p,()=>{setFloor(0);at(g.x,0,g.z,g.ry,()=>{leaf();leafGlass()})});g.rec=[o,p];g.n=(g.ks.length+1)*4}};
  P.mesh=(MAT,big)=>{for(const c of cars){c.m=c.rec.map((r,i)=>{const m=r.mesh(i?MAT.glass:MAT.solid);if(!m)return null;m.userData.lift=1;m.renderOrder=i?2:.015;if(big)m.layers.enable(1);scene.add(m);return m}).filter(m=>m);c.rec=null}
    for(const g of G){g.m=g.rec.map((r,i)=>{const b=r.mesh(i?MAT.glass:MAT.solid),m=new T.InstancedMesh(b.geometry,b.material,g.n);m.userData.lift=1;m.matrixAutoUpdate=false;m.renderOrder=i?2.5:.016;m.frustumCulled=false;if(big)m.layers.enable(1);scene.add(m);return m});g.rec=null}
    disp=display();scene.add(disp);P.pose(true)};
  // in the picture of the shiny floor the cars wear the simple material: the full one reads that very picture
  P.plain=(M,on)=>{const f=m=>{const g=m.renderOrder>=2;m.material=on?g?M.mGlass:M.mSolid:g?M.glass:M.solid};for(const c of cars)c.m?.forEach(f);for(const g of G)g.m?.forEach(f)};
  // digits over the doors and in the cars: one small picture, one draw
  const GL=[...NAMES,'\u25B2','\u25BC',''];function display(){const c=document.createElement('canvas');c.width=640;c.height=64;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,640,64);x.fillStyle='#ff9a3a';x.textAlign='center';x.textBaseline='middle';x.font='800 50px Arial';GL.forEach((t,i)=>x.fillText(t,i*64+32,34,60));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
    const D=[];for(const g of G)for(const c of g.cars){for(const k of g.ks)D.push([g,c,k]);D.push([g,c,-1])}const n=D.length*2,g=new T.BufferGeometry(),p=new Float32Array(n*12),u=new Float32Array(n*8),ix=[];for(let i=0;i<n;i++)ix.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setIndex(ix);const m=new T.Mesh(g,new T.MeshBasicMaterial({map:t,fog:false,side:T.DoubleSide}));m.frustumCulled=false;m.matrixAutoUpdate=false;m.D=D;return m}
  const quad=(i,g,x,y,z,s,cell,inside)=>{const p=disp.geometry.attributes.position.array,u=disp.geometry.attributes.uv.array,d=inside?1:-1;for(let q=0;q<4;q++){const a=(q==1||q==2?1:-1)*s*.5*d,b=(q>1?1:-1)*s*.5,w=toW(g,x+a,z);p[i*12+q*3]=w[0];p[i*12+q*3+1]=y+b;p[i*12+q*3+2]=w[1];u[i*8+q*2]=(cell+(q==1||q==2?.96:.04))/10;u[i*8+q*2+1]=q>1?.98:.02}};
  P.pose=all=>{for(const g of G){if(!all&&!g.cars.some(c=>c.dirty))continue;let n=0;for(const c of g.cars){for(const k of[...g.ks,-1]){const o=k==c.k&&c.ph!='move'||k<0?c.door:0,e=o*o*(3-2*o),y=k<0?c.y:LV[k],z=k<0?.40:DZ;for(const s of[-1,1]){const w=toW(g,c.cx+s*(LW/2+e*(LW-.03)),z);M4.makeTranslation(w[0]-g.x,y,w[1]-g.z);for(const m of g.m)m.setMatrixAt(n,M4);n++}}for(const m of c.m){m.position.y=c.y;m.updateMatrix()}}for(const m of g.m)m.instanceMatrix.needsUpdate=true}
    const key=cars.map(c=>near_(c)+(c.ph=='move'?c.dir:0)).join()+cars.map(c=>c.dirty?c.y.toFixed(3):'').join();if(all||key!=dispKey){dispKey=key;disp.D.forEach(([g,c,k],i)=>{const f=near_(c),a=c.ph=='move'?(c.dir>0?7:8):9;if(k<0){const x=c.cx+(c.i?1:-1)*(DW/2+CW)/2,y=c.y+1.56,z=CZ0+.034;quad(i*2,g,x+.03,y,z,.1,f,1);quad(i*2+1,g,x-.045,y,z,.08,a,1)}else{const y=LV[k]+DH+.26;quad(i*2,g,c.cx-.08,y,-.05,.2,f);quad(i*2+1,g,c.cx+.13,y,-.05,.15,a)}});disp.geometry.attributes.position.needsUpdate=disp.geometry.attributes.uv.needsUpdate=true}for(const c of cars)c.dirty=0};
  const near_=c=>{let b=c.ks[0];for(const k of c.ks)if(abs(LV[k]-c.y)<abs(LV[b]-c.y))b=k;return b};
  P.show=(cam,all)=>{for(const g of G){const d=hypot(g.x-cam.x,g.z-cam.z),v=all||d<60;for(const m of g.m)m.visible=v;for(const c of g.cars)for(const m of c.m)m.visible=all||d<42&&abs(c.y-cam.y+1.4)<6}};
  // ----- moving
  P.call=(li,k)=>{const g=G[li];let b=null,m=1e9;for(const c of g.cars){const q=c.Q.has(k)?-9:abs(c.y-LV[k])+c.Q.size*5+(c.ph=='move'&&(LV[k]-c.y)*c.dir<0?8:0)+(c.rid.length>2?6:0)+(P.me?.car==c?3:0);if(q<m){m=q;b=c}}if(b.k==k&&b.ph!='move'){if(b.ph=='idle'||b.ph=='close')b.ph='open';b.t=max(b.t,2)}else b.Q.add(k);return b};
  P.go=(c,k)=>{if(k!=c.k||c.ph=='move')c.Q.add(k);if(c.ph=='hold')c.t=min(c.t,1.1)};
  P.step=dt=>{for(const c of cars){const t0=c.y+c.door;if(c.ph=='open'){c.door=min(1,c.door+dt/1.1);if(c.door>=1){c.ph='hold';c.t=max(c.t,3.6)}}
      else if(c.ph=='hold'){c.t-=dt;if(c.block>0)c.t=max(c.t,.6);if(c.t<=0)c.ph='close'}
      else if(c.ph=='close'){if(c.block>0)c.ph='open';else{c.door=max(0,c.door-dt/1.2);if(!c.door)c.ph='idle'}}
      else if(c.ph=='idle'){c.Q.delete(c.k);if(c.Q.size){const L=[...c.Q],up=L.filter(k=>(k-c.k)*c.dir>0);if(!up.length)c.dir*=-1;const a=up.length?up:L;c.to=a.reduce((p,q)=>abs(q-c.k)<abs(p-c.k)?q:p);c.dir=sign(c.to-c.k);c.ph='move';c.v=0}}
      else if(c.ph=='move'){for(const k of c.Q)if((k-c.to)*c.dir<0&&(LV[k]-c.y)*c.dir>c.v*c.v/2+.3)c.to=k;const d=(LV[c.to]-c.y)*c.dir;c.v=min(1.9,c.v+dt*1.1,sqrt(max(.0004,2*1.0*d)));const s=min(d,c.v*dt);c.y+=s*c.dir;if(d-s<.004){c.y=LV[c.to];c.k=c.to;c.Q.delete(c.k);c.ph='open';c.t=0;P.rang.push(c)}}
      c.block=max(0,c.block-dt);if(c.y+c.door!=t0)c.dirty=1}
    if(disp)P.pose(false)};
  // ----- the player: o.car while he stands in a car. true when the lift has placed him
  P.collide=(o,r)=>{if(o.car){const c=o.car,g=G[c.li],p=toL(g,o.x,o.z),open=c.door>.8&&c.ph!='move',gap=abs(p[0]-c.cx)<DW/2-r*.55;let[x,z]=p;z=min(z,CZ1-r);if(open&&z<CZ0+r){if(gap){if(z<.2){o.car=null;P.me=null;o.k=c.k;o.h=LV[c.k];return false}c.block=.5}else z=CZ0+r}else if(!open)z=max(z,CZ0+r-.0);if(z>CZ0+.05)x=max(c.cx-CW+r,min(c.cx+CW-r,x));else x=max(c.cx-DW/2+r*.55,min(c.cx+DW/2-r*.55,x));const w=toW(g,x,z);o.x=w[0];o.z=w[1];o.h=c.y;o.k=c.ph=='move'?o.k:c.k;return true}
    for(const g of G){if(abs(o.x-g.x)+abs(o.z-g.z)>5||!g.ks.includes(o.k)||abs((o.h??LV[o.k])-LV[o.k])>.5)continue;const p=toL(g,o.x,o.z);for(const c of g.cars){if(abs(p[0]-c.cx)>DW/2||p[1]<.12-r||p[1]>1)continue;if(c.k==o.k&&c.ph!='move'&&c.door>.75){c.block=.5;const x=max(c.cx-DW/2+r*.55,min(c.cx+DW/2-r*.55,p[0]));const w=toW(g,x,p[1]);o.x=w[0];o.z=w[1];if(p[1]>.3){o.car=c;P.me=o;o.h=c.y;if(o.want!=null){P.go(c,o.want);o.want=null}}return true}
        const w=toW(g,p[0],.12-r);o.x=w[0];o.z=w[1];return false}}return false};
  // is this place of the air closed for the eye of a player who rides?
  P.blocked=(c,x,y,z,m)=>{const g=G[c.li],p=toL(g,x,z);if(p[1]>CZ0-.02)return abs(p[0]-c.cx)>CW-m||p[1]>CZ1-m||y<c.y+m||y>c.y+2.3-m;if(c.door<.8||c.ph=='move')return true;if(p[1]>-.02)return abs(p[0]-c.cx)>DW/2-m||y>c.y+DH-m||y<c.y+m;return null};
  // for everybody else: a closed door is a wall
  P.shut=(x,y,z,m)=>{for(const g of G){if(abs(x-g.x)+abs(z-g.z)>6)continue;const p=toL(g,x,z);if(p[1]<.06-m||p[1]>2.6||abs(p[0])>2.2)continue;for(const c of g.cars)if(abs(p[0]-c.cx)<CW&&c.door>.8&&y>c.y&&y<c.y+DH)return false;return true}return false};
  P.dispose=()=>{for(const g of G)for(const m of g.m||[])m.geometry.dispose()};
  // places to stand in a car, the first free one; walls behind the back, face to the door
  P.spot=(c,me)=>{const L=[[-.5,1.95],[.48,1.98],[-.52,1.25],[.5,1.28]];for(let i=0;i<4;i++){if(c.rid.some(r=>r.i==i))continue;const w=toW(G[c.li],c.cx+L[i][0],L[i][1]);if(me&&hypot(w[0]-me.x,w[1]-me.z)<.5)continue;return i}return-1};
  P.spotAt=(c,i)=>toW(G[c.li],c.cx+[-.5,.48,-.52,.5][i],[1.95,1.98,1.25,1.28][i]);
  return P}

// ================= the steps under the feet =================
const STEP=.62,ramp=(e,s)=>(LV[e.k1]-LV[e.k0])*min(1,max(0,(s-.45)/(e.run-.9)));
export const stepsOf=run=>round(run/.38);
// where the middle of the step nearest to s is now, and the height to stand at; edge: a short way from one step to the next
export const stepAt=(e,s,clock)=>{const L=e.run/stepsOf(e.run),ph=clock*STEP*e.up/L,f=s/L-ph,i=round(f);return(i+ph)*L};
export const stepY=(e,s,clock)=>{const L=e.run/stepsOf(e.run),c=stepAt(e,s,clock),d=(s-c)/L,a=abs(d),h=ramp(e,c);if(a<.34)return h;const k=(a-.34)/.32;return h+(ramp(e,c+sign(d)*L)-h)*k*k*(3-2*k)};

// how far from the foot the sloping belly is high enough to walk under
export const bellyAt=e=>.45+2.8/(LV[e.k1]-LV[e.k0])*(e.run-.9);
// the landing: 2 m, in the narrow bay of the basement as much as there is
export const landOf=e=>e.k0==0?1.15:2;
// the ground that belongs to an escalator: its body on both floors and the landing before and behind it, where people step on and off. Nobody else walks or stands there
export const escAt=(ESC,k,x,z,r,own)=>{for(const e of ESC){if(e===own||k!=e.k0&&k!=e.k1)continue;const dx=x-e.x,dz=z-e.z,s=dx*e.dx+dz*e.dz;if(abs(dx*e.dz-dz*e.dx)>.72+r)continue;const d=landOf(e)+r;if(k==e.k0?s>-d&&s<bellyAt(e)+r:s>e.run*.5&&s<e.run+d)return e}return null};
// the free width beside the round: for every half metre the way to the left and to the right, narrowing slowly before a narrow place
export function*lanes(WAY,onWay,free){const out=[],q={x:0,z:0,r:0},D=.5,W=2.3;for(let k=0;k<WAY.length;k++){const n=max(1,round(WAY[k].L/D)),d=WAY[k].L/n,lo=new Float32Array(n),hi=new Float32Array(n),bad=[];for(let i=0;i<n;i++){if(i%12==0)yield;onWay(k,i*d,q);const at=w=>free(k,q.x+cos(q.r)*w,q.z-sin(q.r)*w,.27);if(!at(0))bad.push(i);let w=0;while(w<W&&at(w+.1))w+=.1;hi[i]=w;w=0;while(w<W&&at(-w-.1))w+=.1;lo[i]=-w}
    for(const[A,g]of[[hi,1],[lo,-1]])for(let t=0;t<2*n;t++){const i=t%n,j=(i+1)%n;A[j]=g*min(g*A[j],g*A[i]+.45*d)}for(const[A,g]of[[hi,1],[lo,-1]])for(let t=2*n;t>0;t--){const i=t%n,j=(i+n-1)%n;A[j]=g*min(g*A[j],g*A[i]+.45*d)}out.push({n,d,lo,hi,bad})}return out}

// ================= visitors who leave their round =================
// env: {WAY,onWay,free(k,x,z,r),ESC,lifts,seats[k]=[{x,z,ry}],clock(),me(),busy()}
export function makeTrips(env){const{WAY,onWay,ESC,lifts,seats}=env,B=LV.map(()=>[]),q={x:0,z:0,r:0};let free=env.free;/* env.wide while a way goes into a shop */const ok=(k,a,b,r=.24)=>{const d=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(d/.3));for(let i=0;i<=n;i++)if(!free(k,a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,r))return false;return true};
  // from a place beside the round to the round: the shortest straight way, or one with a corner in it
  const join=(k,p,r,far=1e9)=>{const L=WAY[k].L,C=[];for(let s=0;s<L;s+=.8){onWay(k,s,q);const d=hypot(q.x-p[0],q.z-p[1]);if(d<13)C.push([d,s,q.x,q.z])}C.sort((a,b)=>a[0]-b[0]);for(const c of C)if(ok(k,[c[2],c[3]],p,r))return{s:c[1],pts:[[c[2],c[3]]]};
    for(const c of C.slice(0,14))for(const m of[[c[2],p[1]],[p[0],c[3]],[(c[2]+p[0])/2+1.5,(c[3]+p[1])/2],[(c[2]+p[0])/2-1.5,(c[3]+p[1])/2],[(c[2]+p[0])/2,(c[3]+p[1])/2+1.5],[(c[2]+p[0])/2,(c[3]+p[1])/2-1.5]])if(ok(k,[c[2],c[3]],m,r)&&ok(k,m,p,r))return{s:c[1],pts:[[c[2],c[3]],m]};return search(k,p,r,far)};
  // round several corners: spreads over a grid of half metres until it meets the round, then pulls the way straight
  const search=(k,p,r,far)=>{const G=.5,N=60,W=2*N+1,from=new Int32Array(W*W).fill(-1),Q=[N*W+N],L=WAY[k].L,near=new Map();for(let s=0;s<L;s+=.5){onWay(k,s,q);const i=round((q.x-p[0])/G)+N,j=round((q.z-p[1])/G)+N;if(i>=0&&j>=0&&i<W&&j<W&&!near.has(i*W+j))near.set(i*W+j,s)}from[Q[0]]=Q[0];const at=c=>[p[0]+(floor(c/W)-N)*G,p[1]+(c%W-N)*G];
    for(let h=0;h<Q.length&&h<far;h++){const c=Q[h],s=near.get(c);if(s!==undefined){onWay(k,s,q);const P=[[q.x,q.z]];for(let e=c;e!=Q[0];e=from[e])P.push(at(e));P.push(p);const O=[P[0]];let i=0;while(i<P.length-1){let j=P.length-1;while(j>i+1&&!ok(k,P[i],P[j],r))j--;i=j;if(i<P.length-1)O.push(P[i])}return{s,pts:O}}const a=at(c);for(const d of[W,-W,1,-1]){const e=c+d;if(e<0||e>=W*W||from[e]>=0||abs(e%W-c%W)>1)continue;const b=at(e);if(!free(k,b[0],b[1],r+.05))continue;from[e]=c;Q.push(e)}}return null};
  const lost=[],pt=(e,s)=>[e.x+e.dx*s,e.z+e.dz*s];
  // where one waits: a line of places behind the ground of the escalator (escAt keeps that free), the first one a step before it
  function*build(){for(const e of ESC){yield;const up=e.up>0,k=up?e.k0:e.k1,to=up?e.k1:e.k0;if(!WAY[k]||!WAY[to]||k==5||to==5)continue;const h=landOf(e)+.3,QUE=[h,h+.7,h+1.4],at=(foot,d)=>pt(e,foot?-d:e.run+d);let i=null,o=null,n=0,m=0;
    for(n=QUE.length;n>0&&!i;n--)if(QUE.slice(0,n).every(d=>free(k,...at(up,d),.22)))i=join(k,at(up,QUE[n-1]),.24);n++;for(const d of[h+.4,h+.05])if(!o&&free(to,...at(!up,d),.22)){o=join(to,at(!up,d),.24);m=d}
    if(i&&o)B[k].push({t:'esc',k,to,e,s:i.s,in:i.pts,a:at(up,QUE[n-1]),b:at(!up,m),m,que:QUE.slice(0,n).map(d=>at(up,d)),q:[],s1:o.s,out:o.pts.slice().reverse()});else lost.push([e.name,k,to,!!i,!!o])}
  for(const g of lifts.G)for(const k of g.ks){yield;if(k==5)continue;const p=lifts.toW(g,0,-1.75),i=join(k,p);if(i){(g.J??={})[k]=i;B[k].push({t:'lift',k,g,s:i.s,in:i.pts,a:p})}else lost.push([$c(["lift ",0],g.id),k])}
  for(const[k,L]of seats.entries())if(WAY[k]&&k!=5)for(const c of L){yield;const f=[c.x+sin(c.ry)*.62,c.z+cos(c.ry)*.62],i=join(k,f,.2);c.f=f;if(i){c.j=i;B[k].push({t:'sit',k,c,s:i.s,in:i.pts,a:f})}else lost.push(['seat',k,+c.x.toFixed(1),+c.z.toFixed(1)])}yield*shops()}
  // ----- shops: a counter where one stands in line and is served, a shelf one looks at. Every way was walked once while building: free floor from the round to the thing
  const inS=f=>{free=env.wide;try{return f()}finally{free=env.free}},near22=(i,a)=>{if(!i)return null;let d=0,p=i.pts[0];for(const q of[...i.pts.slice(1),a]){d+=hypot(q[0]-p[0],q[1]-p[1]);p=q}return d<24?i:null},/* nobody walks round half the mall for one shelf */FOOD=/^(food|cafe|foodcourt|bakery|bubbletea)$/,GOODS=/^(fashion|shoes|sports|jewellery|optical|beauty|pharmacy|home|books|toys|electronics|phones|department|bags|diy)$/;
  const line=c=>{const f=[sin(c.ry),cos(c.ry)],at=(d,e)=>[c.x+f[0]*d+f[1]*e,c.z+f[1]*d-f[0]*e];let p=null;for(let d=.8;d<2.7&&!p;d+=.1){const w=at(d,0);if(free(c.k,...w,.23))p=d}if(!p)return null;let b=null;for(const[u,v]of[[1,0],[0,1],[0,-1]]){const L=[at(p,0)];for(let i=1;i<4;i++){const w=at(p+u*i*.7,v*i*.7);if(!free(c.k,...w,.23)||!ok(c.k,L.at(-1),w,.2))break;L.push(w)}if(!b||L.length>b.length)b=L}if(b.length<2)return null;const u=[b[1][0]-b[0][0],b[1][1]-b[0][1]];for(const e of[.95,-.95]){const w=[b[0][0]+u[1]*e,b[0][1]-u[0]*e];if(free(c.k,...w,.22)&&ok(c.k,b[0],w,.2)&&ok(c.k,w,b.at(-1),.2)){b.side=w;break}}return b};
  function*shops(){if(!env.wide)return;const all=[];for(const[k,L]of(env.slots||[]).entries())if(WAY[k]&&k!=5)for(const c of L){if(!c.staff||!FOOD.test(c.unit?.kind||'')||/cook/.test(c.pose||'')||all.some(o=>o.k==k&&hypot(o.x-c.x,o.z-c.z)<2.4))continue;yield;const x=inS(()=>{const Q_=line({...c,k});if(!Q_)return null;const i=near22(join(k,Q_.at(-1),.22,3500),Q_.at(-1));return i&&{t:'buy',k,s:i.s,in:i.pts,a:Q_.at(-1),que:Q_,q:[],ry:c.ry+PI}});if(x){all.push({k,x:c.x,z:c.z});B[k].push(x)}else lost.shop=(lost.shop||0)+1}
    for(const u of env.units()){if(!u.door||!GOODS.test(u.kind)||!WAY[u.k]||u.k==5)continue;yield;const x=inS(()=>{const c=cos(u.ry),s=sin(u.ry),P=(a,b)=>[u.x+a*c+b*s,u.z-a*s+b*c],m=(u.door[0]+u.door[1])/2,L=[];for(let i=0;i<26&&L.length<2;i++){const w=P(i<4?m+(i-1.5)*.4:(hash(u.seed*91,i)-.5)*(min(u.w,14)-1.2),L.length?1.4+hash(i,u.seed*37)*min(4.6,u.d-2.4):1.0+hash(i,u.seed*37)*1.8);if(free(u.k,...w,.26)&&(!L.length||hypot(w[0]-L[0][0],w[1]-L[0][1])>1.1&&ok(u.k,L[0],w,.23)))L.push(w)}if(!L.length)return null;const i=near22(join(u.k,L[0],.23,2600),L[0]);if(!i)return null;
        // he looks at the thing that stands nearest
        const to=w=>{let b=0,m=9;for(let j=0;j<8;j++){let d=.4;while(d<2.4&&free(u.k,w[0]+sin(j*PI/4)*d,w[1]+cos(j*PI/4)*d,.05))d+=.2;if(d<m){m=d;b=j*PI/4}}return b};return{t:'shop',k:u.k,s:i.s,in:i.pts,a:L[0],b:L[1]||null,ra:to(L[0]),rb:L[1]&&to(L[1]),c:0}});if(x)B[u.k].push(x);else lost.shop=(lost.shop||0)+1}}
  const share=(env.souls||[]).reduce((a,s)=>(a[s.k]++,a),LV.map(()=>0)),now=share.slice();
  // does this visitor turn off here? s0 before, s1 after this step
  const crowdy=(k,to)=>now[to]/(share[to]||1)<now[k]/(share[k]||1)+.05;
  // the way to the thing from where he stands beside the round; null: something is in between
  const from=(s,x,end)=>{const L=[...x.in.slice(1),end],p=[s.x,s.z];if(ok(s.k,p,L[0]))return L;return ok(s.k,p,x.in[0])?[x.in[0],...L]:null};
  function turn(s,a,b){const L=WAY[s.k].L,m=v=>((v%L)+L)%L;a=m(a);for(const x of B[s.k]){const d=m((b-a)<0?a-x.s:x.s-a);if(d>abs(b-a)||Math.random()>(x.t=='esc'?.34:x.t=='lift'?.16:x.t=='buy'?.14:x.t=='shop'?.07:.10))continue;if(x.t=='sit'){if(x.c.by)continue;const p=from(s,x,x.a);if(!p)continue;x.c.by=s;s.trip={x,n:0,pts:p,ph:'to'}}
      else if(x.t=='buy'){if(x.q.length>=x.que.length)continue;const p=inS(()=>from(s,x,x.a));if(!p)continue;x.q.push(s);s.trip={x,n:0,pts:p,ph:'to'}}
      else if(x.t=='shop'){if(x.c>1)continue;const p=inS(()=>from(s,x,x.a));if(!p)continue;x.c++;s.trip={x,n:0,pts:p,ph:'to'}}
      else if(x.t=='esc'){if(x.q.length>=x.que.length||!crowdy(s.k,x.to))continue;const p=from(s,x,x.a);if(!p)continue;x.q.push(s);s.trip={x,n:0,pts:p,ph:'to'}}
      else{const T=x.g.ks.filter(k=>k!=s.k&&x.g.J[k]&&crowdy(s.k,k));if(!T.length||x.g.w>5)continue;const W=x.g.W??={},wi=[0,1,2,3].map(i=>s.k*4+i).find(i=>!(W[i]?.trip?.wi==i&&/to|wait/.test(W[i].trip.ph)));if(wi===undefined)continue;const p=from(s,x,lifts.toW(x.g,[-.45,.5,-1.25,1.3][wi%4],[-1.55,-1.7,-2.05,-2.3][wi%4]));if(!p)continue;W[wi]=s;x.g.w=(x.g.w||0)+1;s.trip={x,wi,n:0,to:T[floor(Math.random()*T.length)],pts:p,ph:'to'}}return true}return false}
  // straight on to the next point; true when there
  const step=(s,p,v,dt)=>{const dx=p[0]-s.x,dz=p[1]-s.z,d=hypot(dx,dz),m=v*dt;if(d<max(.05,m)){s.x=p[0];s.z=p[1];return true}s.x+=dx/d*m;s.z+=dz/d*m;face(s,atan2(dx,dz),dt,7);return false},face=(s,r,dt,k=5)=>{let e=r-s.r;e=atan2(sin(e),cos(e));s.r+=e*min(1,dt*k)};
  const slide=(s,x,z,dt)=>{const d=hypot(x-s.x,z-s.z),m=min(1,.9*dt/(d||1));s.x+=(x-s.x)*m;s.z+=(z-s.z)*m};
  const walk=(s,t,dt)=>{const v=s.pace*(t.n==0?1:1);s.v_=v;if(step(s,t.pts[t.n],v,dt))t.n++;if(t.n>=t.pts.length){t.n=0;return true}return false};
  const home=(s,k,j)=>{s.trip={ph:'back',pts:j.pts.slice().reverse(),n:0,s:j.s,x:{}};s.k=k};
  // one step of a visitor who is on such a trip
  function go(s,dt){const t=s.trip,x=t.x;s.y=LV[s.k];s.pose='idle';s.v_=0;
    if(t.ph=='to'){if(t.wait>0){t.wait-=dt;return}if(!walk(s,t,dt))return;if(x.t=='esc')t.ph='queue';else if(x.t=='buy'){t.ph='line';t.t=t.w=0}else if(x.t=='shop'){t.ph='shop';t.t=7+Math.random()*16}else if(x.t=='sit'){t.ph='sit';t.t=22+Math.random()*50}else t.ph='wait'}
    // in line at a counter: up to the one before him, then he is served and walks off with what he bought
    else if(t.ph=='line'){const i=x.q.indexOf(s),me=env.me(),his=me&&me.k==s.k&&!me.car&&hypot(me.x-x.que[0][0],me.z-x.que[0][1])<.55;t.w+=dt;t.at??=x.que.length-1;let n=his?1:0;for(let j=i-1;j>=0;j--)if(x.q[j].trip.ph=='line'){n=max(n,(x.q[j].trip.at??x.que.length-1)+1);break}
      if(n<t.at){s.v_=s.pace*.7;if(step(s,x.que[t.at-1],s.v_,dt))t.at--;return}const g=t.at?x.que[t.at-1]:null;face(s,g?atan2(g[0]-s.x,g[1]-s.z):x.ry,dt);if(t.at){if(s.bag<0&&hash(s.n,6)<.4&&t.at>1)s.pose='phone'}else{t.t+=dt;if(t.t>1&&t.t<4)s.pose='talk'}
      if(t.t>6+8*hash(s.n,2)||t.w>80){x.q.splice(i,1);if(t.t>6&&s.bag<0&&Math.random()<.75)s.bag=floor(Math.random()*BAGS);home(s,s.k,{s:x.s,pts:[...x.in,x.que.at(-1),...(!t.at&&x.que.side?[x.que.side]:[])]})}}
    else if(t.ph=='shop'){if(t.mv){if(walk(s,t,dt))t.mv=0;return}face(s,t.leg?x.rb:x.ra,dt,4);s.pose=hash(s.n,9)<.6?'browse':'look';t.t-=dt;if(t.t<0){if(!t.leg&&x.b){t.leg=1;t.t=6+Math.random()*18;t.pts=[x.b];t.n=0;t.mv=1}else{x.c--;if(s.bag<0&&Math.random()<.4)s.bag=floor(Math.random()*BAGS);home(s,s.k,{s:x.s,pts:[...x.in,x.a]})}}}
    else if(t.ph=='queue'){const e=x.e,i=x.q.indexOf(s),r=atan2(e.dx*e.up,e.dz*e.up),c=env.clock();t.t=(t.t||0)+dt;
      // forward to the first free place of the line; nobody passes the one before him
      let n=x.que.length-1;for(let j=i-1;j>=0;j--)if(x.q[j].trip.ph=='queue'){n=min(n,(x.q[j].trip.at??x.que.length-1)+1);break}if(i==0||!x.q.slice(0,i).some(q=>q.trip.ph=='queue'))n=0;t.at??=x.que.length-1;if(n<t.at){s.v_=s.pace*.8;if(step(s,x.que[t.at-1],s.v_,dt))t.at--;return}
      face(s,r,dt);const me=env.me(),q=me&&me.k==s.k&&!me.car?(me.x-e.x)*e.dx+(me.z-e.z)*e.dz:0,mine=me&&me.k==s.k&&!me.car&&abs((me.x-e.x)*e.dz-(me.z-e.z)*e.dx)<.55&&(e.up>0?q>-landOf(e)-.3&&q<1:q<e.run+landOf(e)+.3&&q>e.run-1),there=me&&me.k==x.to&&!me.on&&hypot(me.x-pt(e,e.up>0?e.run+1:-1)[0],me.z-pt(e,e.up>0?e.run+1:-1)[1])<.9;
      if(t.at==0&&!mine&&!there&&c-(e.last??-9)>=1.3&&abs(atan2(sin(r-s.r),cos(r-s.r)))<.5){e.last=c;x.q.splice(i,1);t.ph='ride';t.s=e.up>0?-landOf(e)-.3:e.run+landOf(e)+.3;t.off=(hash(s.n,4)-.5)*.16;(e.r??=new Set()).add(s)}
      else if(t.t>9+3*hash(s.n,2)){x.q.splice(i,1);if(ok(s.k,[s.x,s.z],x.a,.2))home(s,s.k,{s:x.s,pts:x.in.concat([x.a])});else t.t=0,x.q.push(s)}}
    // one behind the other: the feet bring him to the step, the step carries him, the feet take him away from the landing before the next one comes
    else if(t.ph=='ride'){const e=x.e,c=env.clock(),on=t.s>.25&&t.s<e.run-.25;t.s+=(on?STEP:1.0)*e.up*dt;if(!on)s.v_=1.0;else{const m=stepAt(e,t.s,c);t.s+=max(-.3*dt,min(.3*dt,m-t.s))}const o=t.off*min(1,max(0,min(t.s,e.run-t.s)));s.x=e.x+e.dx*t.s+e.dz*o;s.z=e.z+e.dz*t.s-e.dx*o;s.y=LV[e.k0]+(t.s>0&&t.s<e.run?stepY(e,t.s,c):t.s<=0?0:LV[e.k1]-LV[e.k0]);face(s,atan2(e.dx*e.up,e.dz*e.up),dt,8);if(on&&s.bag<0&&hash(s.n,8)<.35)s.pose='phone';const k=t.s>e.run/2?e.k1:e.k0;if(k!=s.k){now[s.k]--;now[k]++;s.k=k}if(e.up>0?t.s>=e.run+x.m:t.s<=-x.m){e.r.delete(s);s.k=x.to;s.y=LV[s.k];home(s,x.to,{s:x.s1,pts:x.out.slice().reverse()})}}
    else if(t.ph=='wait'){const g=x.g;face(s,g.ry,dt);s.pose=s.bag<0&&hash(s.n,6)<.5?'phone':'look';if(!t.car||!t.car.Q.has(s.k)&&!(t.car.k==s.k&&t.car.ph!='move'))t.car=lifts.call(g.li,s.k);const c=t.car;if(c.k==s.k&&c.ph=='hold'&&c.door>.95&&c.t>.5){const i=lifts.spot(c,lifts.me);if(i<0||c.rid.length>2){t.t=(t.t||0)+dt;return}t.r={i,s};c.rid.push(t.r);t.ph='in';g.w--;t.pts=[lifts.toW(g,c.cx,-.35),lifts.toW(g,c.cx,.8),lifts.spotAt(c,i)];t.n=0}}
    else if(t.ph=='in'){t.car.block=.6;if(walk(s,t,dt)){t.ph='car';lifts.go(t.car,t.to)}}
    else if(t.ph=='car'){const c=t.car,g=x.g;s.y=c.y;face(s,g.ry+PI,dt,3);s.pose=s.bag<0&&hash(s.n,6)<.5?'phone':'idle';const k=c.ph=='move'?(c.y>(LV[c.k]+LV[c.to])/2==c.to>c.k?c.to:c.k):c.k;if(k!=s.k){now[s.k]--;now[k]++;s.k=k}if(c.k==t.to&&c.ph!='move'){if(c.door>.95){t.ph='out';t.pts=[lifts.toW(g,c.cx,.75),lifts.toW(g,c.cx,-.7),lifts.toW(g,0,-1.75)];t.n=0}}else if(!c.Q.has(t.to))c.Q.add(t.to)}
    else if(t.ph=='out'){const c=t.car;if(t.n<2)c.block=.6;if(walk(s,t,dt)){c.rid=c.rid.filter(r=>r!=t.r);home(s,t.to,x.g.J[t.to])}else if(t.n>1&&t.r){c.rid=c.rid.filter(r=>r!=t.r);t.r=null}}
    else if(t.ph=='sit'){const c=x.c;t.t-=dt;if(t.t>0){face(s,c.ry,dt,6);let d=c.ry-s.r;d=abs(atan2(sin(d),cos(d)));if(d<.5||t.d){t.d=1;slide(s,c.x,c.z,dt);s.pose='sit'}}else{slide(s,c.f[0],c.f[1],dt);if(t.t<-1){c.by=null;home(s,s.k,c.j)}}}
    else if(t.ph=='back'){if(walk(s,t,dt)){s.trip=null;s.s0=t.s;onWay(s.k,t.s,q);const r=q.r+(s.way<0?PI:0);s.at=(s.x-q.x)*cos(r)-(s.z-q.z)*sin(r);s.side=0;s.rest=0}}}
  const drop=s=>{const t=s.trip;if(!t)return;if(t.x.t=='sit'&&t.x.c.by==s)t.x.c.by=null;if(t.x.e?.r)t.x.e.r.delete(s);if(t.x.q){const i=t.x.q.indexOf(s);if(i>=0)t.x.q.splice(i,1)}if(t.r&&t.car)t.car.rid=t.car.rid.filter(r=>r!=t.r);if(t.x.t=='shop')t.x.c--;if(t.x.t=='lift'&&(t.ph=='to'||t.ph=='wait'))t.x.g.w--;s.trip=null};
  return{build,turn,go,B,lost,now,share,drop}}

// ================= a paper bag in the hand of somebody near you =================
const BAGC=[0xf2ede2,0xc23a34,0x2f5d8a,0xe0b04a,0x3a7a5a,0xd88a9a,0x2a2a2e,0xc9a27a];let BG=null;const BM={};
function bagShape(){if(BG)return BG;const V=[],C=[],I=[],N=[],q=(p,n,c)=>{const v=V.length/3;V.push(...p);for(let i=0;i<4;i++){N.push(...n);C.push(c,c,c)}I.push(v,v+1,v+2,v,v+2,v+3)},w=.13,h=.30,d=.055,y=-.44;for(const s of[-1,1]){q([-w*s,y,d*s,w*s,y,d*s,w*s,y+h,d*s,-w*s,y+h,d*s],[0,0,s],1);q([w*s,y,d*s,w*s,y,-d*s,w*s,y+h,-d*s,w*s,y+h,d*s],[s,0,0],.86);q([-w*.55*s,y+h*.38,(d+.001)*s,w*.55*s,y+h*.38,(d+.001)*s,w*.55*s,y+h*.62,(d+.001)*s,-w*.55*s,y+h*.62,(d+.001)*s],[0,0,s],.45)}
  q([-w,y+h-.02,d,w,y+h-.02,d,w,y+h-.02,-d,-w,y+h-.02,-d],[0,1,0],.8);q([-w,y,-d,w,y,-d,w,y,d,-w,y,d],[0,-1,0],.6);
  for(const s of[-1,1]){const P=[[-.055,y+h],[-.05,y+h+.09],[0,y+h+.135],[.05,y+h+.09],[.055,y+h]];for(let i=0;i<4;i++){const[a,b]=[P[i],P[i+1]],z=d*s*(1-i%4*0),z2=(p)=>p[1]>y+h+.05?d*s*.25:d*s,t=.004;q([a[0]-t,a[1],z2(a),b[0]-t,b[1],z2(b),b[0]+t,b[1]+t,z2(b),a[0]+t,a[1]+t,z2(a)],[0,0,s],.5)}}
  BG=new T.BufferGeometry();BG.setAttribute('position',new T.Float32BufferAttribute(V,3));BG.setAttribute('normal',new T.Float32BufferAttribute(N,3));BG.setAttribute('color',new T.Float32BufferAttribute(C,3));BG.setIndex(I);return BG}
const wp=new T.Vector3();
// c: number of the colour, -1 none. Called after the body has moved; the bag hangs straight down and swings a little
export function carry(P,c,dt,v){let b=P.shop;if(c<0||c==null){if(b)b.visible=false;if(P.over=='bagHand')P.over=null;return}if(!b){b=P.shop=new T.Mesh(bagShape(),BM[c]);b.name='held';b.castShadow=b.receiveShadow=false;P.root.add(b)}b.material=BM[c]??=new T.MeshStandardMaterial({color:BAGC[c],roughness:.75,vertexColors:true,side:T.DoubleSide});b.visible=true;P.over??='bagHand';if(P.pose=='sit'){P.over=null;b.scale.setScalar(1);b.position.set(-.36,.445,.12);b.rotation.set(0,.3,0);return}
  const h=P.N.Bip01_R_Finger1||P.N.Bip01_R_Hand;if(!h)return;h.updateWorldMatrix(true,false);wp.setFromMatrixPosition(h.matrixWorld);P.root.worldToLocal(wp);b.position.copy(wp);const s=P.root.scale.y||1;b.scale.setScalar(1/s);const a=P.ang=(P.ang||0)+(((v>.2?sin((P.ct||0)*6)*.09:0))-(P.ang||0))*min(1,dt*5);b.rotation.set(a,PI/2+.12,0)}
export const BAGS=BAGC.length;
