// Low things: crates, planters, benches, tables, counters, railings, gas bottles. Nobody lists them by hand: whatever is DRAWN between 22 cm and 1.25 m above the floor under it
// is noted on a grid of 10 cm, from the finished models of shops, landmarks and street furniture, as soon as they stand near the player. js/world.js asks hit() for everybody on foot.
// A place is worked out once and forgotten 300 m away.
import {floorAt} from './floor.js';import {back} from './lite.js';
const C=.1,TS=32,TL=C*TS,A=new Map(),{floor,ceil,min,max,hypot,sqrt,sin,cos,abs}=Math,key=(a,b)=>(a+20000)*65536+b+20000,LO=.22,HI=1.25;
let H=null,pool=null,job=null,skip=null,till=0,seen=new Map(),lx=1e9,lz=1e9;const queue=[];
export const stats={cells:0,ms:0,worst:0,jobs:0};
export const setup=(h,p)=>{H=h;pool=p};
const bit=(i,j)=>{const a=floor(i/TS),b=floor(j/TS),t=A.get(key(a,b));return t?t[i-a*TS]>>>(j-b*TS)&1:0};
let lk=-1,lt; // the grid square asked for last: neighbours in a triangle are neighbours on the grid
const put=(x,y,z)=>{const i=floor(x/C),j=floor(z/C),a=floor(i/TS),b=floor(j/TS),k=key(a,b);if(k!==lk){lk=k;lt=A.get(k)}if(lt&&lt[i-a*TS]>>>(j-b*TS)&1)return;const h=H(x,z);if(y<h+LO||y>h+2.6)return;const f=floorAt(x,z,y+.02,h);if(y<f+LO||y>f+HI)return;if(!lt)A.set(k,lt=new Uint32Array(TS));lt[i-a*TS]|=1<<(j-b*TS);stats.cells++};
// the same for a column of points over one place, y0+dy*j/m: an upright wall asks for the land once and stops at the first hit
const column=(x,z,y0,dy,m,e)=>{const i=floor(x/C),j=floor(z/C),a=floor(i/TS),b=floor(j/TS),k=key(a,b);if(k!==lk){lk=k;lt=A.get(k)}if(lt&&lt[i-a*TS]>>>(j-b*TS)&1)return;const h=H(x,z);for(let q=0;q<=m;q++){if(e+q/m>1.0001)return;const y=y0+dy*(q/m);if(y<h+LO||y>h+2.6)continue;const f=floorAt(x,z,y+.02,h);if(y<f+LO||y>f+HI)continue;if(!lt)A.set(k,lt=new Uint32Array(TS));lt[i-a*TS]|=1<<(j-b*TS);stats.cells++;return}};
// marks a triangle: points every 8 cm on the part that lies low enough
const V=new Float64Array(9);let hx=1e9,hz=1e9,hh=0;
function tri(){const y0=min(V[1],V[4],V[7]),y1=max(V[1],V[4],V[7]),mx=(V[0]+V[3]+V[6])/3,mz=(V[2]+V[5]+V[8])/3;if(abs(mx-hx)>3||abs(mz-hz)>3){hx=mx;hz=mz;hh=H(mx,mz)}if(y0>hh+4||y1<hh-.8)return;const h=H(mx,mz);if(y1<h+LO-.3||y0>h+2.9)return;const ux=V[3]-V[0],uy=V[4]-V[1],uz=V[5]-V[2],vx=V[6]-V[0],vy=V[7]-V[1],vz=V[8]-V[2],a=sqrt(ux*ux+uy*uy+uz*uz),b=sqrt(vx*vx+vy*vy+vz*vz),c=sqrt((ux-vx)**2+(uy-vy)**2+(uz-vz)**2);if(max(a,b,c)>60)return;const n=max(1,ceil(max(a,c)/.085)),m=max(1,ceil(max(b,c)/.085));if(n*m>40000)return;
  if(vx===0&&vz===0){for(let i=0;i<=n;i++){const p=i/n;column(V[0]+ux*p,V[2]+uz*p,V[1]+uy*p,vy,m,p)}return}
  if(ux===0&&uz===0){for(let j=0;j<=m;j++){const q=j/m;column(V[0]+vx*q,V[2]+vz*q,V[1]+vy*q,uy,n,q)}return}
  for(let i=0;i<=n;i++){const p=i/n;for(let j=0;j<=m;j++){const q=j/m;if(p+q>1.0001)break;put(V[0]+ux*p+vx*q,V[1]+uy*p+vy*q,V[2]+uz*p+vz*q)}}}
function*mesh(m){const g=m.geometry;let P=g?.attributes.position;if(!P||g.isInstancedBufferGeometry||m.isSkinnedMesh||!m.visible||!(m.layers.mask&1)||m.material.depthWrite===false||m.renderOrder>4)return;m.updateWorldMatrix(true,false);back(g);P=Object.create(P,{array:{value:P.array}});/* the work goes on over many pictures, the numbers may be let go of again meanwhile */const ix=g.index?.array,e=ix?ix.length:P.count,N=m.isInstancedMesh?m.count:1,E=new Float64Array(16),W=m.matrixWorld.elements;let c=0;g.computeBoundingSphere?.call(g,g.boundingSphere||0);
  for(let q=0;q<N;q++){if(m.isInstancedMesh){const I=m.instanceMatrix.array,o=q*16;for(let a=0;a<4;a++)for(let b=0;b<4;b++)E[a*4+b]=W[b]*I[o+a*4]+W[4+b]*I[o+a*4+1]+W[8+b]*I[o+a*4+2]+W[12+b]*I[o+a*4+3]}else E.set(W);
    const S=g.boundingSphere;if(S){const s=S.center,y=E[1]*s.x+E[5]*s.y+E[9]*s.z+E[13],r=S.radius*max(hypot(E[0],E[1],E[2]),hypot(E[4],E[5],E[6]),hypot(E[8],E[9],E[10])),h=H(E[0]*s.x+E[4]*s.y+E[8]*s.z+E[12],E[2]*s.x+E[6]*s.y+E[10]*s.z+E[14]);if(r<6&&(y-r>h+3.2||y+r<h))continue}
    for(let i=0;i+2<e;i+=3){for(let j=0;j<3;j++){const v=ix?ix[i+j]:i+j,x=P.getX(v),y=P.getY(v),z=P.getZ(v);V[j*3]=E[0]*x+E[4]*y+E[8]*z+E[12];V[j*3+1]=E[1]*x+E[5]*y+E[9]*z+E[13];V[j*3+2]=E[2]*x+E[6]*y+E[10]*z+E[14]}tri();if((++c&127)==0)yield}}}
function*tree(o){const L=[];o.traverse(m=>m.isMesh&&L.push(m));for(const m of L){const t=performance.now(),c=stats.cells;yield*mesh(m);if(stats.log)stats.log.push([m.name||m.material.name||m.type,(m.geometry.index?.count||m.geometry.attributes.position?.count)/3*(m.isInstancedMesh?m.count:1)|0,stats.cells-c,+(performance.now()-t).toFixed(1)])}}
// street furniture: the outline of each kind is worked out once
const SHAPE=new Map(),NO=new Set(['bird','birdf','poster','meter','manhole','slab','glow','lantern','aircon','washing','helmet']);
const shape=k=>{let s=SHAPE.get(k);if(s)return s;const g=pool[k]?.geo;if(!g)return[];const P=g.attributes.position,ix=g.index?.array,e=ix?ix.length:P.count,m=new Map();for(let i=0;i+2<e;i+=3){const p=[0,1,2].map(j=>{const v=ix?ix[i+j]:i+j;return[P.getX(v),P.getY(v),P.getZ(v)]}),[a,b,c]=p;if(min(a[1],b[1],c[1])>1.6)continue;const L=max(hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2]),hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2])),n=min(60,ceil(L/.07)||1);for(let u=0;u<=n;u++)for(let v=0;v<=n-u;v++){const f=u/n,q=v/n,w=1-f-q,x=a[0]*w+b[0]*f+c[0]*q,y=a[1]*w+b[1]*f+c[1]*q,z=a[2]*w+b[2]*f+c[2]*q;if(y<LO*.9||y>HI)continue;const K=Math.round(x/.07)*1000+Math.round(z/.07),r=m.get(K);if(!r||y<r[1])m.set(K,[x,y,z])}}SHAPE.set(k,s=[...m.values()]);return s};
function*things(l){let c=0;for(const[k,a]of l){if(NO.has(k))continue;const S=shape(k);if(!S.length)continue;yield;for(let i=0;i<a.length;i+=8){if(a[i+7]===0)continue;const r=a[i+3],s=a[i+7]>.2&&a[i+7]<4?a[i+7]:1,co=cos(r)*s,si=sin(r)*s;for(const p of S)put(a[i]+p[0]*co+p[2]*si,a[i+1]+max(LO+.03,p[1]*s),a[i+2]+p[2]*co-p[0]*si);if((++c&7)==0)yield}}}
// called every frame by js/world.js; ms: how long it may take; near: only things this close (while the page loads: the rest comes in the first minute of play, nearest first)
export function tick(x,z,chunks,marks,ms,near=1e9){if(!H)return;const t0=performance.now();
  if(hypot(x-lx,z-lz)>6||stats.again-->0&&stats.again%20==0){if(hypot(x-lx,z-lz)>6){lx=x;lz=z;stats.again=400;
      // what still waits is measured anew from here. A place left behind waits no longer (it held its whole piece of town in memory): coming back asks for it again
      let n=0;for(const q of queue){q[0]=hypot(q[3]-x,q[4]-z)-q[5];if(q[0]>75)seen.delete(q[2]);else queue[n++]=q}queue.length=n}
    for(const[k,g]of chunks){if(!g.userData)continue;const add=(id,X,Z,f)=>{if(!seen.has(id)){seen.set(id,[X,Z]);queue.push([hypot(X-x,Z-z),f,id,X,Z,0])}};for(const d of g.userData.det||[]){if(!d.m)continue;const X=min(max(x,d.x0),d.x1),Z=min(max(z,d.z0),d.z1);if(hypot(X-x,Z-z)<48)add('d'+d.x0.toFixed(1)+','+d.z0.toFixed(1),X,Z,()=>d.m&&tree(d.m))}
      const[a,b]=k.split(',').map(v=>v*250);if(g.userData.items){const X=min(max(x,a),a+250),Z=min(max(z,b),b+250);if(hypot(X-x,Z-z)<48)add('s'+k,X,Z,()=>things(g.userData.items))}}
    for(const l of marks){if(!l.near||!l.up||l.fj||hypot(l.x-x,l.z-z)-(l.hide||40)>30||seen.has(l.id))continue;seen.set(l.id,[l.x,l.z]);queue.push([hypot(l.x-x,l.z-z)-(l.hide||0),()=>l.near&&tree(l.near),l.id,l.x,l.z,l.hide||0])}
    queue.sort((a,b)=>a[0]-b[0]);
    if(A.size>1500)for(const k of A.keys()){const a=floor(k/65536)-20000,b=k%65536-20000;if(hypot(a*TL-x,b*TL-z)>300)A.delete(k)}lk=-1;for(const[k,q]of seen)if(hypot(q[0]-x,q[1]-z)>300)seen.delete(k)}
  while(performance.now()-t0<ms){if(!job){if(!(queue[0]?.[0]<=near))break;const q=queue.shift();job=q[1]();stats.jobs++;if(!job)continue}if(job.next().done)job=null}
  const t=performance.now()-t0;stats.ms+=t;if(t>stats.worst)stats.worst=t}
export const busy=()=>!!job||queue.length>0;
// pushes o out of the low things; r: half the width of the body
export function hit(o,r){if(stats.off)return false;if(o===skip){if(performance.now()<till)return false;skip=null}let h=false;for(let n=0;n<4;n++){let m=r*r,X=0,Z=0,any=false;const i0=floor((o.x-r)/C),i1=floor((o.x+r)/C),j0=floor((o.z-r)/C),j1=floor((o.z+r)/C),a0=floor(i0/TS),a1=floor(i1/TS),b0=floor(j0/TS),b1=floor(j1/TS);
    for(let a=a0;a<=a1;a++)for(let b=b0;b<=b1;b++){const t=A.get(key(a,b));if(!t)continue;for(let i=max(i0,a*TS);i<=min(i1,a*TS+TS-1);i++){const w=t[i-a*TS];if(!w)continue;const x=(i+.5)*C-o.x;for(let j=max(j0,b*TS);j<=min(j1,b*TS+TS-1);j++)if(w>>>(j-b*TS)&1){const z=(j+.5)*C-o.z,d=x*x+z*z;if(d<m){m=d;X=x;Z=z;any=true}}}}
    if(!any)return h;h=true;const d=sqrt(m);if(d<1e-3)return h;const k=(r-d+.002)/d;o.x-=X*k;o.z-=Z*k}return h}
// somebody who stands in a ring of things (put there by a door, a car or a story) may climb out
export function release(o,solid,s=1800){const G=.2,q=[[0,0]],been=new Set(['0,0']);for(let n=0;n<q.length&&n<500;n++){const[a,b]=q[n];if(a*a+b*b>144)return false;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(a+u)+','+(b+v);if(been.has(k))continue;been.add(k);if(!solid(o.x+(a+u)*G,o.z+(b+v)*G))q.push([a+u,b+v])}}skip=o;till=performance.now()+s;return true}
export const at=(x,z)=>bit(floor(x/C),floor(z/C));
// something was carried or knocked away: the place where it stood is free. r: metres. again: look at the street things of that square once more
export function clear(x,z,r){const n=ceil(r/C),i0=floor(x/C),j0=floor(z/C);for(let i=i0-n;i<=i0+n;i++)for(let j=j0-n;j<=j0+n;j++){if(hypot((i+.5)*C-x,(j+.5)*C-z)>r)continue;const a=floor(i/TS),b=floor(j/TS),t=A.get(key(a,b));if(t)t[i-a*TS]&=~(1<<(j-b*TS))}lk=-1}
export function again(k){seen.delete('s'+k);lx=1e9}
