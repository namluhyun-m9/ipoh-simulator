// What two people do after an answer: walk along side by side, hold hands, a kiss on the cheek, a hug, one short wire for two ears. And how somebody goes when the talk is over.
// An answer of js/road/*.js says do:'walk'|'hand'|'kiss'|'hug'|'ear'; js/more/road.js calls begin(A,do,p) when the words appear and the function it gives back when they are read.
// Everybody here is grown up and dressed; the camera keeps its distance.
import * as T from 'three';
const {sin,cos,atan2,hypot,min,max,abs,PI,exp}=Math,ease=k=>k*k*(3-2*k),cl=(v,a,b)=>min(b,max(a,v)),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),wrap=x=>atan2(sin(x),cos(x));
const floor=(A,x,z,y)=>A.inside?A.P.root.position.y:A.W.groundY(x,z,y);
// may somebody walk here: no wall, no water, no carriageway, no step down
const wayFree=(A,x,z,y,r=.3)=>{const o={x,z};if(A.inside){A.inside.collide?.(o,r);return hypot(o.x-x,o.z-z)<.02}if(A.W.collide(o,r)||hypot(o.x-x,o.z-z)>.02||A.W.isWater(x,z))return false;const q=A.W.roadAt(x,z,14,q=>q.c>0&&q.c<9);return!(q&&q.d<q.r.w+.2)&&abs(A.W.groundY(x,z)-y)<.3};
// a way on foot from x,z, wide enough for w metres, that begins about in the direction a and bends when it must
export function path(A,x,z,a,far,w=.35){const L=[[x,z,a]];let y=A.inside?0:A.W.groundY(x,z),l=0;while(l<far){let ok=0;for(const d of[0,.12,-.12,.28,-.28,.5,-.5,.8,-.8]){const b=a+d,X=x+sin(b)*.6,Z=z+cos(b)*.6;let f=1;for(const s of w>.5?[-w/2,w/2]:[0])if(!wayFree(A,X+cos(b)*s,Z-sin(b)*s,y)){f=0;break}if(f){a=b;x=X;z=Z;ok=1;break}}if(!ok)break;if(!A.inside)y=A.W.groundY(x,z);l+=.6;L.push([x,z,a])}L.l=l;return L}
const best=(A,x,z,a0,far,w)=>{let b=null,m=-1;for(let i=0;i<14;i++){const a=a0+(i%2?-1:1)*Math.ceil(i/2)*PI/7,L=path(A,x,z,a,far,w),v=L.l-abs(wrap(a-a0))*.9;if(v>m){m=v;b=L}}return b};
const along=(L,s)=>{const f=min(s/.6,L.length-1.001),i=max(0,f|0),k=f-i,a=L[i],b=L[i+1]||a;return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,b[2]]};
// the hand on the side of the other one: arm down, palms together, fingers round each other. M = the place between the two palms, a = the way both look, s = +1 when the other one is on the left
const hold=(p,s,M,a,back)=>{const h=s>0?'L':'R',lx=cos(a),lz=-sin(a),q=back?-.017:.017;p.over='place';p.hands={[h]:{p:{x:M.x+sin(a)*q,y:M.y,z:M.z+cos(a)*q},f:[lx*s*.30,-1,lz*s*.30],u:back?[lx*s,.1,lz*s]:[-lx*s,.1,-lz*s],c:.5}}};
const mouth=(p,o)=>{const m=p.B?.mouth;return m?p.root.localToWorld(o.set(m[0],m[1],m[2])):p.root.getWorldPosition(o).setY(1.5)},head=(p,o)=>{const h=p.N?.Bip01_Head;return h?h.getWorldPosition(o):o.copy(p.root.position).setY(p.root.position.y+1.6)};
// where the camera has room: the first free place of a list of [ahead, to the left, height]
const place=(A,c,a,y,L,at)=>{let b=null,m=-1;for(const[f,s,h]of L){const q=V(c[0]+sin(a)*f+cos(a)*s,y+h,c[1]+cos(a)*f-sin(a)*s),d=q.distanceTo(at),k=(A.sight?min(A.sight(at,q),d):d)/d;if(k>.98)return[f,s,h];if(k>m){m=k;b=[f*k*.9,s*k*.9,h]}}return b};
export function begin(A,kind,p){const P=A.P;if(!p?.N||!P?.N||P.root.parent!==p.root.parent)return()=>{};
  const a0=atan2(p.o.x-P.o.x,p.o.z-P.o.z),mid=[(P.o.x+p.o.x)/2,(P.o.z+p.o.z)/2],X=A.extras.indexOf(p),lift=q=>{if(A.inside)q.root.position.set(q.o.x,(q.o.h||0)+(q.y||0),q.o.z);else A.settleOn(q)},walks=kind=='walk'||kind=='hand';
  if(X>=0)A.extras.splice(X,1);P.mine=1;let t=0,s=0,v=0,way=null,a=a0,c=mid,side=1,shotA=null,on=1,wire=null;const m1=V(),m2=V(),M=V(),fin=[];
  if(walks||kind=='ear'){way=best(A,mid[0],mid[1],a0+PI/2,kind=='ear'?.6:13,1.25);a=way[0][2];/* who stands on the left now stays there */side=(P.o.x-mid[0])*cos(a)-(P.o.z-mid[1])*sin(a)>0?1:-1}
  const go=walks&&way.l>3,gap=kind=='ear'?.24:kind=='hand'?.275:.36,put=()=>{for(const[q,k]of[[P,side],[p,-side]]){q.o.x=c[0]+cos(a)*k*gap;q.o.z=c[1]-sin(a)*k*gap;q.root.rotation.y=a}};
  if(way){P.now=p.now=1;put()}P.pose=p.pose='idle';
  const y0=()=>floor(A,c[0],c[1],P.root.position.y),shot=(f,at,L,near)=>{const g=y0(),q=place(A,c,a,g,L,V(c[0],g+at,c[1]));shotA={q,at,f,t:0,near};A.shot({t:0,dur:1e4,focus:near||2.4,fn(){}})};
  A.shot(null);
  if(kind=='hand')shot(30,.84,[[1.15,.30,1.02],[1.15,-.30,1.02],[-1.1,.3,1.1]],1.2);else if(walks)shot(38,1.28,[[2.7,1.0,1.42],[2.7,-1.0,1.42],[-2.4,.9,1.6],[-2.4,-.9,1.6]]);
  else if(kind=='ear')shot(33,1.36,[[1.75,.45,1.45],[1.75,-.45,1.45],[1.3,1.2,1.5],[1.3,-1.2,1.5]]);
  if(kind=='kiss'||kind=='hug'){c=[p.o.x,p.o.z];a=p.root.rotation.y;}
  if(kind=='ear'){const g=new T.CylinderGeometry(.0016,.0016,1,4);wire=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:0xf2f0ea,roughness:.5}),16);wire.frustumCulled=false;wire.userData.room=1;P.root.parent.add(wire);fin.push(()=>{wire.removeFromParent();g.dispose();wire.material.dispose();wire.dispose?.()})}
  // side of the face that is kissed: where the camera is not
  const K={x:P.o.x,z:P.o.z,k:0};if(kind=='kiss'||kind=='hug'){const g=y0(),at=V(c[0]+sin(a)*.12,g+1.42,c[1]+cos(a)*.12),q=kind=='kiss'?place(A,c,a,g,[[1.25,.75,1.5],[1.25,-.75,1.5],[.9,1.15,1.5],[.9,-1.15,1.5]],at):place(A,c,a,g,[[.35,2.0,1.5],[.35,-2.0,1.5],[1.6,1.3,1.55],[1.6,-1.3,1.55]],at);K.s=q[1]>0?-1:1;shotA={q,at:kind=='kiss'?1.46:1.30,f:kind=='kiss'?32:36,t:0};A.shot({t:0,dur:1e4,focus:1.6,fn(){}})}
  const cam=dt=>{const Q=shotA;Q.t+=dt;const g=y0(),[f,l,h]=Q.q,k=A.calm?0:ease(min(1,Q.t/9)),ff=f*(1-.10*k),x=c[0]+sin(a)*ff+cos(a)*l,z=c[1]+cos(a)*ff-sin(a)*l;Q.y=Q.y==null?g:Q.y+(g-Q.y)*(1-exp(-dt*5));A.cam.position.set(x,Q.y+h,z);A.cam.lookAt(c[0],Q.y+Q.at,c[1]);A.lens(A.fovFor(Q.f))};
  const step=dt=>{if(!on)return;t+=dt;dt=min(dt,.1);
    if(walks){if(kind=='hand'&&shotA.near&&t>1.9){shot(38,1.28,[[2.7,1.0,1.42],[2.7,-1.0,1.42],[-2.4,.9,1.6],[-2.4,-.9,1.6]])}
      const w=go&&t>(kind=='hand'?1.2:.35)&&s<way.l-.9?.86:0;v+=(w-v)*min(1,dt*3);if(v<.05&&!w)v=0;s+=v*dt;const q=along(way,s);c=[q[0],q[1]];a+=wrap(q[2]-a)*min(1,dt*2.5);put();
      const look=(t%7)<2.6;A.lookAt(p,look?P:null);A.lookAt(P,(t%7)>1.2&&(t%7)<3.4?p:null)}
    else if(kind=='ear'){put();A.lookAt(P,t%8>5?p:null);A.lookAt(p,t%8>5.8?P:null)}
    else if(kind=='kiss'){// one step nearer, the head a little to the side, a moment, and back
      const u=t<.9?ease(t/.9):t<2.1?1:t<3?1-ease((t-2.1)/.9):0;K.k=u;const d=a+K.s*1.15,far=.62;
      if(u>0||t<3.2){head(p,m2);M.set(m2.x+sin(d)*.098,m2.y+.012,m2.z+cos(d)*.098);mouth(P,m1);const ex=M.x-m1.x,ez=M.z-m1.z;K.dx=(K.dx??p.o.x+sin(d)*.42)+(u>.5?ex*min(1,dt*6):0);K.dz=(K.dz??p.o.z+cos(d)*.42)+(u>.5?ez*min(1,dt*6):0);
        const sx=p.o.x+sin(d)*far,sz=p.o.z+cos(d)*far,e=t<.9?u:1;P.o.x=(t<.9?K.x:sx)*(1-u)+K.dx*u;P.o.z=(t<.9?K.z:sz)*(1-u)+K.dz*u;P.root.rotation.y+=wrap(atan2(p.o.x-P.o.x,p.o.z-P.o.z)-P.root.rotation.y)*min(1,dt*9*e)}
      const dy=cl((m1.y||0)-M.y,-.16,.16);P.over='place';P.hands={lean:.14*u,nod:cl(dy,0,.16)*1.1*u,roll:.05*u*K.s,drop:cl(dy,0,.08)*.6*u,[K.s>0?'R':'L']:{p:{x:p.o.x+sin(d)*.17,y:p.root.position.y+1.12*p.root.scale.y,z:p.o.z+cos(d)*.17},f:[-sin(d),.5,-cos(d)],u:[0,1,0],c:.25,w:u}};if(u<.02&&t>3)P.over=null;
      if(dy<0)p.over='place',p.hands={lean:-dy*.55*u,nod:0};else if(p.over=='place')p.over=null;
      A.lookAt(P,p);A.lookAt(p,t<2.0?{x:p.o.x+sin(a)*4,y:p.root.position.y+1.3,z:p.o.z+cos(a)*4}:P);if(t>2.4)p.pose='idle'}
    else if(kind=='hug'){const u=ease(min(1,t/1)),d=a,r=.60-.33*u,k=K.s*.085*u;P.o.x=p.o.x+sin(d)*r+cos(d)*k;P.o.z=p.o.z+cos(d)*r-sin(d)*k;P.root.rotation.y=d+PI;const tall=(P.B?.eyeY||1.6)*P.root.scale.y>(p.B?.eyeY||1.6)*p.root.scale.y;
      for(const[q,o,up]of[[P,p,!tall],[p,P,tall]]){const b=q.root.rotation.y,y=o.root.position.y+(up?1.30:1.10)*o.root.scale.y,bk=.135;/* the taller one's arms go lower round the back, the other one's higher */const one=h=>({p:{x:o.o.x+sin(b)*bk+cos(b)*h*.075,y:y+(h>0?.05:-.03),z:o.o.z+cos(b)*bk-sin(b)*h*.075},f:[-cos(b)*h,.18,sin(b)*h],u:[0,1,0],c:.12,w:u,e:[h*1.1,-.35,.2]});q.over='place';q.hands={lean:.09*u,nod:.10*u,roll:0,L:one(1),R:one(-1)};q.lookY=0;A.lookAt(q,{x:q.o.x+sin(b+K.s*.42)*3,y:q.root.position.y+1.35,z:q.o.z+cos(b+K.s*.42)*3})}}
    lift(P);lift(p);
    if(kind=='hand'){const g=max(P.root.position.y,p.root.position.y),sw=sin(t*2.7)*.03*min(1,v*1.4);M.set(c[0]+sin(a)*(.03+sw),g+.80,c[1]+cos(a)*(.03+sw));hold(P,-side,M,a,0);hold(p,side,M,a,1)}
    A.animate(P,dt,v);A.animate(p,dt,v);
    if(wire){const e=(q,k,o)=>head(q,o).add(V(cos(a)*k*.075,.03,-sin(a)*k*.075)),A1=e(P,-side,m1),B1=e(p,side,m2),q1=V(),q2=V(),W=new T.Matrix4,Qn=new T.Quaternion,U=V(0,1,0),pt=(k,o)=>o.lerpVectors(A1,B1,k).add(V(sin(a)*.05*sin(k*PI),-.34*4*k*(1-k)*.8,cos(a)*.05*sin(k*PI)));for(let i=0;i<16;i++){pt(i/16,q1);pt((i+1)/16,q2);const l=q1.distanceTo(q2);Qn.setFromUnitVectors(U,q2.clone().sub(q1).normalize());W.compose(q1.add(q2).multiplyScalar(.5),Qn,V(1,l,1));wire.setMatrixAt(i,W)}wire.instanceMatrix.needsUpdate=true}
    cam(dt)};
  const ex={tick:step};A.extras.push(ex);step(0);
  return()=>{if(!on)return;on=0;const i=A.extras.indexOf(ex);if(i>=0)A.extras.splice(i,1);A.shot(null);P.mine=0;for(const q of[P,p]){if(q.over=='place')q.over=null;q.hands=null;q.pose='idle';A.lookAt(q,null)}for(const f of fin)f();if(X>=0&&!A.extras.includes(p))A.extras.push(p)}}
// the talk is over: the other one goes on, for a while still to be seen, and is taken away far off or behind your back
export function leaves(A,p,done){if(A.inside||!p?.o){done();return}const P=A.P,L=best(A,p.o.x,p.o.z,atan2(p.o.x-P.o.x,p.o.z-P.o.z),44,.3);if(L.l<5){done();return}p.over=p.hands=null;p.pose='idle';let t=0,s=0,v=0;
  const ex={o:p.o,tick(dt){t+=dt;dt=min(dt,.1);const end=s>L.l-.8;v+=((end?0:t<.9?0:1.22)-v)*min(1,dt*3);s+=v*dt;const q=along(L,s);p.o.x=q[0];p.o.z=q[1];p.root.rotation.y+=wrap(q[2]-p.root.rotation.y)*min(1,dt*4);A.settleOn(p,dt);if(t<1.4)A.lookAt(p,P);else if(t<1.7)A.lookAt(p,null);A.animate(p,dt,v);
    const o=A.car||A.P.o,d=hypot(o.x-p.o.x,o.z-p.o.z),e=A.cam,f=V(0,0,-1).applyQuaternion(e.quaternion),seen=(p.o.x-e.position.x)*f.x+(p.o.z-e.position.z)*f.z>0;if(A.inside||d>60||t>14&&!seen||d>26&&!seen||t>60&&end){const i=A.extras.indexOf(ex);if(i>=0)A.extras.splice(i,1);done()}}};A.extras.push(ex)}
// the same inside a staged scene, both sitting side by side: he bends over, the mouth finds the cheek, a moment, and back
let tn=null;
export function near(A,k,kind,who){const P=k.P,p=k.A[who];if(kind!='cheek'||!p)return;const x0=P.root.position.x,s=Math.sign(p.root.position.x-x0),m=V(),h=V();let t=0,d=0,r=0,w=0;P.hands=null;P.over='place';P.hands={};
  tn={tick(dt){t+=dt;dt=min(dt,.1);const u=t<1.1?ease(t/1.1):t<3?1:t<4.1?1-ease((t-3)/1.1):0;mouth(P,m);head(p,h);h.x-=s*.098;h.z+=.035;h.y+=.01;if(u>.3&&t<3){d=cl(d+(h.x-m.x)*s*min(1,dt*5),0,.42);w=cl(w+(h.z-m.z)*min(1,dt*3.5),-.12,.12);r=cl(r+(m.y-h.y)*min(1,dt*3),-.1,.25)}const D=u*(.10+d);P.root.position.x=x0+s*min(D,.10);P.hands={roll:s*max(0,D-.10)*2.1*near.sg,lean:u*(.05+w),nod:u*r};P.o.x=P.root.position.x;A.lookAt(P,p);A.lookAt(p,t<2.7?{x:p.root.position.x,y:p.root.position.y+1.1,z:p.root.position.z+9}:P);tn.gap=m.distanceTo(h)}};A.extras.push(tn)}
near.sg=1;
export function rest(A){if(tn){const i=A.extras.indexOf(tn);if(i>=0)A.extras.splice(i,1);tn=null}const P=A.P;if(P.over=='place')P.over=null;P.hands=null}
