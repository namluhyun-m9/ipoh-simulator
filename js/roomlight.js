// Light and shade of a room that belong to its own windows, lamps and furniture (used by js/interior.js).
// 1. Soft light: every window, skylight and lit lamp gives light to the walls, floor, things and faces near it. No shadow maps, a few sums per pixel.
// 2. Contact shade: a small picture of the floor, worked out from the furniture itself, dark where things stand and softer the higher they hang. One flat sheet, so phones have it too.
import * as T from 'three';import {LITE,TINY} from './lite.js';
import {Fn,uniform,texture,renderGroup,float,vec3,max,dot,uv,positionWorld} from 'three/tsl';
const {min,abs,hypot,ceil,floor,sqrt}=Math,big=Math.max,N=TINY?3:LITE?4:6;
const un=v=>uniform(v).setGroup(renderGroup),V4=()=>new T.Vector4(0,-99,0,1),L=Array.from({length:N},()=>({p:un(V4()),n:un(V4()),c:un(new T.Vector3())}));
// p.w = area of a window in m2 (a lamp: softness), n = the way it faces, n.w 1 = a lamp, which shines to all sides. Same scale as the soft light of the probe
export const soft=Fn(([n])=>{const s=vec3(0).toVar();for(const l of L){const d=l.p.xyz.sub(positionWorld).toVar(),q=dot(d,d).toVar(),i=q.add(.02).inverseSqrt().toVar(),face=max(dot(d,l.n.xyz).negate().mul(i),l.n.w);s.addAssign(l.c.mul(max(dot(d,n).mul(i).mul(.85).add(.15),0)).mul(max(face,0)).mul(l.p.w).div(q.mul(3.14).add(l.p.w)))}return s});
// ---- floor shade
const blank=new T.DataTexture(new Uint8Array([0]),1,1,T.RedFormat);blank.needsUpdate=true;
const SHADE=texture(blank);let sheetM=null;const sheet=()=>sheetM??=(()=>{const m=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,fog:false});m.colorNode=vec3(0);m.opacityNode=SHADE.sample(uv()).r;m.name='shade';return m})();
const NOT=/^(f(kopi|terr|tile|wood|cement|vinyl|soil|_\w+)|blob|glass|lamp|glow|water|sign|signlit|out|leaf)$/;
// size of a shape and whether it is round, seen from above
const BOX=new WeakMap(),box=g=>{let b=BOX.get(g);if(b)return b;const p=g.p;let a=1e9,c=-1e9,d=1e9,e=-1e9,f=1e9,h=-1e9;for(let i=0;i<p.length;i+=3){const x=p[i],y=p[i+1],z=p[i+2];if(x<a)a=x;if(x>c)c=x;if(y<d)d=y;if(y>e)e=y;if(z<f)f=z;if(z>h)h=z}
  const X=(a+c)/2,Z=(f+h)/2,u=(c-a)/2||1,w=(h-f)/2||1;let r=0;for(let i=0;i<p.length;i+=3)r=big(r,hypot((p[i]-X)/u,(p[i+2]-Z)/w));BOX.set(g,b=[a,c,d,e,f,h,r<1.12]);return b};
const O8=[0,1,2,3,4,5,6,7].map(i=>[Math.cos(i*Math.PI/4+.39),Math.sin(i*Math.PI/4+.39)]),SQ=[[-1,-1],[1,-1],[1,1],[-1,1]];
// three running means one after the other are nearly a soft round brush
const blur=(a,w,h,r)=>{const b=new Float32Array(a.length);for(let k=0;k<2;k++)for(const[n,m,s,t]of[[h,w,1,w],[w,h,w,1]]){const R=big(1,Math.round(r)),q=1/(2*R+1);b.set(a);for(let j=0;j<n;j++){let v=0;const o=j*t;for(let i=-R;i<=R;i++)v+=i>=0&&i<m?b[o+i*s]:0;for(let i=0;i<m;i++){a[o+i*s]=v*q;const y=i+R+1,z=i-R;v+=(y<m?b[o+y*s]:0)-(z>=0?b[o+z*s]:0)}}}return a};
// list: the recorded pieces {k,g,m}; half width, half depth, height of the floor. -> {w,h,d} one byte per cell, or null
export function floorShade(list,X,Z,y0=0){const cell=big(.05,2*X/(LITE?200:320),2*Z/(LITE?200:320)),w=ceil(2*X/cell),h=ceil(2*Z/cell),A=[0,1,2].map(()=>new Float32Array(w*h));let any=0;
  for(const{k,g,m}of list){if(NOT.test(k))continue;const e=m.elements;if(e[13]-y0>1.25)continue;const b=box(g),hx=(b[1]-b[0])/2,hy=(b[3]-b[2])/2,hz=(b[5]-b[4])/2,cx=(b[0]+b[1])/2,cy=(b[2]+b[3])/2,cz=(b[4]+b[5])/2;
    const y=e[1]*cx+e[5]*cy+e[9]*cz+e[13]-y0,dy=abs(e[1])*hx+abs(e[5])*hy+abs(e[9])*hz,lo=y-dy,hi=y+dy;if(lo>1.05||hi<.05||lo<-.6)continue;
    const x=e[0]*cx+e[4]*cy+e[8]*cz+e[12],z=e[2]*cx+e[6]*cy+e[10]*cz+e[14],P=[];
    // seen from above: a straight piece keeps its own corners, a tilted one takes the box round it
    if(abs(e[5])>.97*hypot(e[1],e[5],e[9]))for(const[u,v]of b[6]?O8:SQ)P.push(x+e[0]*u*hx+e[8]*v*hz,z+e[2]*u*hx+e[10]*v*hz);else{const ax=abs(e[0])*hx+abs(e[4])*hy+abs(e[8])*hz,az=abs(e[2])*hx+abs(e[6])*hy+abs(e[10])*hz;for(const[u,v]of SQ)P.push(x+u*ax,z+v*az)}
    let area=0,z0=1e9,z1=-1e9,x0=1e9,x1=-1e9;const n=P.length;for(let i=0;i<n;i+=2){const j=(i+2)%n;area+=P[i]*P[j+1]-P[j]*P[i+1];x0=min(x0,P[i]);x1=big(x1,P[i]);z0=min(z0,P[i+1]);z1=big(z1,P[i+1])}area=abs(area)/2;
    if(area<4e-5||lo>.12&&area<.02||x1<-X||x0>X||z1<-Z||z0>Z)continue;any=1;
    const F=lo<.05?A[0]:lo<.62?A[1]:A[2],v=lo<.05?1:lo<.62?1-lo/1.15:1,I0=big(0,floor((z0+Z)/cell)),I1=min(h-1,floor((z1+Z)/cell)),cov=min(1,big(.12,area/(cell*cell)));
    if(I0==I1||x1-x0<cell*1.5||z1-z0<cell*1.5){for(let j=I0;j<=I1;j++)for(let i=big(0,floor((x0+X)/cell));i<=min(w-1,floor((x1+X)/cell));i++)F[j*w+i]=big(F[j*w+i],v*cov);continue} // a chair leg is smaller than a cell
    for(let j=I0;j<=I1;j++){const zz=(j+.5)*cell-Z;let a=1e9,c=-1e9;for(let i=0;i<n;i+=2){const q=(i+2)%n,za=P[i+1],zb=P[q+1];if(za>zz==zb>zz)continue;const t=P[i]+(P[q]-P[i])*(zz-za)/(zb-za);if(t<a)a=t;if(t>c)c=t}if(c<a)continue;for(let i=big(0,ceil((a+X)/cell-.5)),E=min(w-1,floor((c+X)/cell-.5));i<=E;i++)if(F[j*w+i]<v)F[j*w+i]=v}}
  if(!any)return null;const near=blur(A[0].slice(),w,h,.045/cell),wide=blur(A[0],w,h,.2/cell),low=blur(A[1],w,h,.13/cell),top=blur(A[2],w,h,.26/cell),d=new Uint8Array(w*h);
  for(let i=0;i<d.length;i++)d[i]=255*(1-(1-.6*min(1,near[i]*1.3))*(1-.5*wide[i])*(1-.8*low[i])*(1-.55*top[i]));return{w,h,d}}
// ---- one room's own light: windows [[x,y,z],[nx,ny,nz],area,strength], and the lamps found among its pieces
export function lampsOf(list,y0,H){const O=[];for(const{k,c,g,m}of list){if(k!='lamp'||!Array.isArray(c)||big(...c)<1.15)continue;const b=box(g),e=m.elements,v=[(b[0]+b[1])/2,(b[2]+b[3])/2,(b[4]+b[5])/2],s=hypot(e[0],e[1],e[2]),D=[b[1]-b[0],b[3]-b[2],b[5]-b[4]].map(q=>q*s).sort((p,q)=>q-p),a=D[0]*big(D[1],.02),t=big(...c),x=e[0]*v[0]+e[4]*v[1]+e[8]*v[2]+e[12],y=e[1]*v[0]+e[5]*v[1]+e[9]*v[2]+e[13],z=e[2]*v[0]+e[6]*v[1]+e[10]*v[2]+e[14];if(y<y0+.15||y>H+.3)continue;
    const p=O.find(o=>hypot(o.x-x,o.y-y,o.z-z)<.7);if(p){p.a+=a*t;continue}O.push({x,y,z,a:a*t,c:c.map(q=>.45+.55*q/t)})}return O.map(o=>({...o,k:min(1,.25+1.6*sqrt(o.a))}))}
let own=null;
export class Light{
  constructor({list,X,Z,y0,H,wins,shade}){this.w=wins;this.l=lampsOf(list,y0,H);this.n=0;this.pw=1;const f=shade&&floorShade(list,X,Z,y0);if(f){const t=this.t=new T.DataTexture(f.d,f.w,f.h,T.RedFormat);t.unpackAlignment=1;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;
      const g=new T.PlaneGeometry(2*X,2*Z);g.rotateX(-Math.PI/2);const uvs=g.attributes.uv;for(let i=0;i<4;i++)uvs.setY(i,1-uvs.getY(i));/* row 0 of the picture lies at the back wall */const o=this.mesh=new T.Mesh(g,sheet());o.position.y=y0+.018;o.renderOrder=1;o.userData.room=1}}
  // how much of the day comes in, 0 to 1: a room with windows needs its lamps less
  get day(){return min(1,this.w.reduce((s,q)=>s+q[2]*q[3],0)/4)}
  // night 0..1 as the sky says it: a low sun already counts .3 to .6
  set(night){this.n=night;if(own===this)this.put()}
  put(){own=this;SHADE.value=this.t||blank;const n=this.n,d=(1-n)**1.5,gold=min(1,n*3)*(1-n),day=[5*d*(1+.25*gold),5.1*d*(1-.12*gold),5.3*d*(1-.42*gold)],lamp=(.3+1.1*min(1,n*1.6))*this.pw,C=[];
    for(const[p,q,a,s]of this.w)C.push({p,n:[...q,0],a,c:day.map(v=>v*s),k:d*5*s*min(1.6,a)});for(const o of this.l)C.push({p:[o.x,o.y,o.z],n:[0,0,0,1],a:.8,c:o.c.map(v=>v*o.k*.95*lamp),k:o.k*lamp});
    // the strongest, and rather two apart than two side by side
    const U=[];while(U.length<N&&C.length){let b=0,m=-1;C.forEach((o,i)=>{let r=1;for(const u of U)r=min(r,.25+.4*hypot(u.p[0]-o.p[0],u.p[1]-o.p[1],u.p[2]-o.p[2]));if(o.k*r>m){m=o.k*r;b=i}});U.push(C.splice(b,1)[0])}
    L.forEach((l,i)=>{const o=U[i];if(!o)return l.c.value.set(0,0,0);l.p.value.set(...o.p,o.a);l.n.value.set(...o.n);l.c.value.set(...o.c)})}
  // the room's lamps: when a power cut or a film turns them down, their soft light goes with them
  watch(l){this.on=l;this.full=l.reduce((s,o)=>s+o.intensity,0)}
  use(){const p=this.full?min(1,this.on.reduce((s,o)=>s+o.intensity,0)/this.full):1;if(own!==this||abs(p-this.pw)>.03){this.pw=p;this.put()}}
  dispose(){this.t?.dispose();if(own===this){own=null;SHADE.value=blank;for(const l of L)l.c.value.set(0,0,0)}}}
