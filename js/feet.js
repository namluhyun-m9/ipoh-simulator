// Feet on the ground: runs after the motion clip of every person. The lowest sole goes exactly onto the floor, the other foot keeps the height the clip gives it,
// and on kerbs, steps and slopes each foot finds its own ground: the hips follow the lower foot, the other knee bends.
import * as T from 'three';
// P.ground(x,z) gives the height of the ground in map metres for somebody outdoors (js/main.js); without it (rooms, stages, in the air) the floor is flat at the person's own zero
const V=()=>new T.Vector3(),Q=()=>new T.Quaternion(),SOLE=new WeakMap(),NAMES=['Bip01_Pelvis','Bip01_Spine','Thigh','Calf','Foot','Toe0'],U=.01;
const p1=V(),p2=V(),A=V(),B=V(),C=V(),D=V(),E=V(),K=V(),W=V(),q0=Q(),qs=Q(),dq=Q(),qi=Q();
// up to fourteen points under each shoe, with the bones that carry them
function soles(P){let m=null;P.root.traverse(o=>{if(o.isSkinnedMesh&&!m&&(o.userData.part=='body'||o.material.name=='body'))m=o});if(!m)return null;const g=m.geometry,had=SOLE.get(g);if(had)return had;const bs=m.skeleton.bones,pos=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,ix=g.index?new Set(g.index.array):null,out=[];
  for(const f of['L','R']){const own=bs.map(b=>b.name==`Bip01_${f}_Foot`||b.name==`Bip01_${f}_Toe0`),L=[];let lo=1e9,z0=1e9,z1=-1e9;
    for(let i=0;i<pos.count;i++){if(ix&&!ix.has(i))continue;let b=0,w=-1;for(let j=0;j<4;j++){const q=sw.getComponent(i,j);if(q>w){w=q;b=si.getComponent(i,j)}}if(!own[b])continue;const y=pos.getY(i),z=pos.getZ(i);L.push(i);lo=Math.min(lo,y);z0=Math.min(z0,z);z1=Math.max(z1,z)}
    if(L.length<4)return null;const cx=L.reduce((a,i)=>a+pos.getX(i),0)/L.length,bin={};for(const i of L){const k=Math.min(4,(pos.getZ(i)-z0)/(z1-z0)*5|0)+(pos.getX(i)>cx?5:0),y=pos.getY(i);if(y<lo+.05&&(!(k in bin)||y<pos.getY(bin[k])))bin[k]=i}
    for(const i of L)if(pos.getY(i)<lo+.05){const z=pos.getZ(i),x=pos.getX(i);if(!('c'in bin)||x<pos.getX(bin.c))bin.c=i;if(!('d'in bin)||x>pos.getX(bin.d))bin.d=i;if(!('a'in bin)||z<pos.getZ(bin.a))bin.a=i;if(!('b'in bin)||z>pos.getZ(bin.b))bin.b=i} // heel, tip and sides
    out.push([...new Set(Object.values(bin))].map(i=>{const v=V().fromBufferAttribute(pos,i).applyMatrix4(m.bindMatrix),l=[];let s=0;for(let j=0;j<4;j++){const w=sw.getComponent(i,j),n=si.getComponent(i,j),b=bs[n].name,k=b.endsWith('Foot')?1:b.endsWith('Toe0')?2:b.endsWith('Calf')?0:-1;if(w>.01&&k>=0){l.push([k,w,v.clone().applyMatrix4(m.skeleton.boneInverses[n])]);s+=w}}for(const e of l)e[1]/=s;return l}))}
  SOLE.set(g,out);return out}
// places and turns of the leg bones in the person's own space, before the scale of the whole person
const chain=(F,hip)=>{q0.copy(hip.quaternion).multiply(F.b[0].quaternion);p1.copy(F.b[0].position).multiplyScalar(U).applyQuaternion(hip.quaternion).add(hip.position);p1.add(p2.copy(F.b[1].position).multiplyScalar(U).applyQuaternion(q0));qs.copy(q0).multiply(F.b[1].quaternion);
  for(const l of F.l){let p=p1,q=qs;for(let i=0;i<4;i++){l.p[i].copy(l.b[i].position).multiplyScalar(U).applyQuaternion(q).add(p);l.q[i].copy(q).multiply(l.b[i].quaternion);p=l.p[i];q=l.q[i]}
    for(let i=0;i<l.s.length;i++){const o=l.v[i].set(0,0,0);for(const[k,w,v]of l.s[i])o.addScaledVector(W.copy(v).multiplyScalar(U).applyQuaternion(l.q[k+1]).add(l.p[k+1]),w)}}};
// moves an ankle by dy with the knee, the foot keeps its turn
function leg(l,dy){A.copy(l.p[0]);B.copy(l.p[1]);C.copy(l.p[2]);const a=A.distanceTo(B),b=B.distanceTo(C);D.copy(C);D.y+=dy;E.copy(D).sub(A);const d=Math.min(E.length(),(a+b)*.9995);E.normalize();K.copy(C).sub(A).normalize();W.copy(B).sub(A);W.addScaledVector(K,-W.dot(K));if(W.lengthSq()<1e-8)W.set(0,0,1);W.addScaledVector(E,-W.dot(E)).normalize();
  const c=Math.min(1,(a*a+d*d-b*b)/(2*a*d)),s=Math.sqrt(1-c*c);D.copy(A).addScaledVector(E,d);K.copy(A).addScaledVector(E,a*c).addScaledVector(W,a*s); // K the new knee, D the new ankle
  const t=l.q[0],k=l.q[1],f=l.q[2];C.sub(B).normalize();dq.setFromUnitVectors(B.sub(A).normalize(),E.copy(K).sub(A).normalize());t.premultiply(dq);dq.setFromUnitVectors(C,E.copy(D).sub(K).normalize());k.premultiply(dq);
  l.b[0].quaternion.copy(qi.copy(qs).invert()).multiply(t);l.b[1].quaternion.copy(qi.copy(t).invert()).multiply(k);l.b[2].quaternion.copy(qi.copy(k).invert()).multiply(f)}
function legsOf(P){let F=P.sole;if(F===undefined){const s=soles(P);F=s?{b:NAMES.slice(0,2).map(n=>P.N[n]),l:['L','R'].map((f,i)=>({s:s[i],b:NAMES.slice(2).map(n=>P.N[ $t`Bip01_${f}_${n}`]),p:[V(),V(),V(),V()],q:[Q(),Q(),Q(),Q()],v:s[i].map(V),u:0,lo:0})),run:0,x:1e9,z:1e9}:null;if(F&&(F.b.some(b=>!b)||F.l.some(l=>l.b.some(b=>!b))))F=null;P.sole=F}return F}
// for people who place their own feet (js/life.js): a sole that is in the ground is lifted out of it, nothing else changes. g(x,z): the ground in the space the root stands in
export function clear(P,g){const F=legsOf(P);if(!F)return;const r=P.root,c=Math.cos(r.rotation.y),s=Math.sin(r.rotation.y);chain(F,P.bones[0]);for(const l of F.l){let up=0;for(const v of l.v){const X=v.x*r.scale.x,Z=v.z*r.scale.z,x=r.position.x+X*c+Z*s,z=r.position.z-X*s+Z*c;if(v.gx===undefined||Math.abs(x-v.gx)+Math.abs(z-v.gz)>.008){v.gx=x;v.gz=z;v.gy=g(x,z)}up=Math.max(up,(v.gy-r.position.y)/r.scale.y-v.y)}if(up>.003&&up<.4)leg(l,up)}}
export function plant(P,dt){const po=P.pose;if(po=='drive'||po=='ride'||po=='skate')return;const F=legsOf(P);if(!F)return;
  const hip=P.bones[0],r=P.root,sy=r.scale.y;chain(F,hip);let low=1e9;for(const l of F.l){l.lo=1e9;for(const v of l.v)if(v.y<l.lo)l.lo=v.y;low=Math.min(low,l.lo)}
  // walking: the foot in the air does not carry the body. It takes its share over just before it lands, gives it back as it leaves, and in between its lowest point stays free of the ground
  const b=P.B,wk=!(P.sp>2.7)&&b?.L&&!b.air;if(wk&&b.L.fly&&b.R.fly&&F.kept!==undefined){low=F.kept;for(const i of[0,1]){const c=low+Math.max(.012,b[i?'R':'L'].lift)-F.l[i].lo;if(c>.001){leg(F.l[i],c);F.l[i].lo+=c}}}else if(wk&&(b.L.fly||b.R.fly)){const i=b.L.fly&&(!b.R.fly||b.L.wt<b.R.wt)?0:1,h=b[i?'R':'L'],w=F.l[i],o=F.l[1-i].lo;{low=w.lo<o?o+(w.lo-o)*h.wt:o;const c=low+h.lift-w.lo;if(c>.001){leg(w,c);w.lo+=c}}}F.kept=low;
  if(P.sp>2.7){F.run=Math.min(F.run+dt*.02,low);low=F.run;for(const[i,k]of[[0,'L'],[1,'R']]){const h=b?.[k],w=F.l[i],c=h?.fly?low+h.lift-w.lo:0;if(c>.001){leg(w,c);w.lo+=c}}}else F.run=low; // a runner leaves the ground: only the lowest moment of the stride touches it
  const g=P.ground,sit=po=='sit'&&!(P.sp>.12);
  if(!g||P.far){for(const l of F.l)l.u=0;F.x=1e9;if(sit){for(const[i,l]of F.l.entries()){const h=b?.[i?'R':'L'],d=(l.lo-low<.1?l.lo:low)-(h?.st>0?h.lift:0);/* a foot that is being moved goes through the air */if(Math.abs(d)>.004)leg(l,-d)}}else hip.position.y-=low;return}
  // on real ground: how far each foot must rise or sink so that it stands as high over its own ground as the clip has it over a flat floor
  const x=r.position.x,y=r.position.y,z=r.position.z,c=Math.cos(r.rotation.y),s=Math.sin(r.rotation.y),jump=!dt||Math.hypot(x-F.x,z-F.z)>1.2,ax=jump?0:(x-F.x)/dt*.09,az=jump?0:(z-F.z)/dt*.09,on=ax*ax+az*az>.002;F.x=x;F.z=z;
  const h=(X,Z)=>{const q=g(X,Z)-y;return Math.abs(q)>.5?0:q},hc=v=>{const X=x+v.x*r.scale.x*c+v.z*r.scale.z*s,Z=z-v.x*r.scale.x*s+v.z*r.scale.z*c;if(v.gx===undefined||Math.abs(X-v.gx)+Math.abs(Z-v.gz)>.008||(P.age|0)!=v.ga){v.gx=X;v.gz=Z;v.gy=g(X,Z);v.ga=P.age|0}const q=v.gy-y;return Math.abs(q)>.5?0:q};let dh=1e9;P.age=(P.age||0)+dt*2;
  for(const l of F.l){let need=-1e9,soon=-1e9,top=null;for(const v of l.v){const q=hc(v)-(v.y-l.lo)*sy;if(q>need){need=q;top=v}}
    // a kerb or a step just ahead: the foot rises before it gets there. On a slope the middle lies between, and nothing is needed
    if(on){const e=h(top.gx+ax,top.gz+az),q=top.gy-y;if(e-q>.03&&Math.abs(2*h(top.gx+ax/2,top.gz+az/2)-e-q)>.4*(e-q))soon=need+e-q}
    const to=Math.max(need,soon);l.u=jump?to:l.u+(to-l.u)*Math.min(1,dt*(to>l.u?30:11));if(l.u<need)l.u=need;dh=Math.min(dh,l.u)}
  if(sit){for(const[i,l]of F.l.entries()){const h=b?.[i?'R':'L'],d=l.u/sy-(l.lo-low<.1?l.lo:low)+(h?.st>0?h.lift:0);if(Math.abs(d)>.002)leg(l,d)}return}
  const m=dh/sy-low;hip.position.y+=m;for(const l of F.l){const d=(l.u-dh)/sy;if(d>.002){for(let i=0;i<4;i++)l.p[i].y+=m;leg(l,d)}}}
