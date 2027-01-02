// Real 3D goods for shelves, rails and tables. Models and sheets: tex/goods/ (own work, made in Blender).
// All goods of a shop go into a few merged pieces: one draw call each, far shapes beyond 3 m, near shapes made when you come close.
// The light is worked out in the one shared material (lamps overhead and in front of the shelf), so it works with and without lamps in the scene.
import {model} from './unpack.js';import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {attribute,positionWorld,cameraPosition,modelWorldMatrix,texture,uniform,varying,float,vec2,vec3,vec4,mix,smoothstep,clamp,max,abs,pow,dot,cross,normalize,reflect,sign,fract,sqrt,dFdx,dFdy,Fn} from 'three/tsl';
const {PI,sin,cos,floor,ceil,hypot,min:min_}=Math,LV=globalThis.__run?.lv??2,NEAR=[1.35,2.4,3.2][LV],SMALL=globalThis.__run?.lv===0?2.8:2; // SMALL: how much more than a room a row of goods may change (js/fine.js)
export const GOODS={};         // name -> {w,h,d,hook,variants,tris}: metres; hook = how far the bar lies above the underside (things on hangers)
const GEO={},MAT={},DARK={};   // near and far shapes; the material; the soft shadow under a thing
let once;
export const loadGoods=()=>once??=(async()=>{
  const L=new T.TextureLoader(),tx=async(n,srgb)=>{const t=await L.loadAsync(`tex/goods/${n}.webp`);t.flipY=false;t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
  const[g,C,N,M]=await Promise.all([model(new GLTFLoader(),'tex/goods/goods.glb'),tx('c',1),tx('n'),tx('m')]);
  g.scene.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes,s={p:a.position.array,n:a.normal.array,t:a.uv.array,a:a._ao.array,i:o.geometry.index.array},far=/_far$/.test(o.name),k=o.name.replace(/_far$/,''),q=GEO[k]??={};q[far?'far':'near']=s;
    if(!far){const u=o.userData,[w,h,d]=u.size;q.v=u.vars;GOODS[k]={w,h,d,hook:u.hook,variants:u.vars.length/2,tris:s.i.length/3}}});
  for(const k in GEO){const g=GEO[k].far;GOODS[k].far=g.i.length/3;GOODS[k].cut=[1,2].map(f=>ix(g,f).length/3)}
  makeMat(C,N,M)})().catch(e=>{once=null;throw e});

function makeMat(C,N,M){
  const turn=n=>varying(normalize(modelWorldMatrix.mul(vec4(n,0)).xyz)),P=positionWorld,uv=attribute('guv','vec2'),A=attribute('tint','vec4'),F=attribute('front','vec4');
  const lamp=uniform(new T.Color(1,1,1)).onObjectUpdate(({object})=>object.userData.light),n0=turn(attribute('nrm','vec4').xyz),f0=turn(vec3(F.x,0,F.y));
  const m=MAT.m=new T.MeshBasicNodeMaterial({fog:false});m.colorNode=Fn(()=>{
    const g=normalize(n0).toVar(),V=normalize(P.sub(cameraPosition)).toVar(),nt=texture(N,uv).toVar(),mt=texture(M,uv).toVar();
    // bend the surface by the normal sheet; the frame comes from how place and sheet change over the screen
    const q0=dFdx(P),q1=dFdy(P),s0=dFdx(uv),s1=dFdy(uv),a=cross(q1,g),b=cross(g,q0),k=sign(dot(cross(q0,q1),g)),tt=a.mul(s0.x).add(b.mul(s1.x)),bb=a.mul(s0.y).add(b.mul(s1.y)),un=t=>t.div(sqrt(max(dot(t,t),1e-20))),xy=nt.xy.mul(2).sub(1);
    const n=normalize(un(tt).mul(xy.x.mul(k)).add(un(bb).mul(xy.y.mul(k))).add(g.mul(sqrt(max(dot(xy,xy).oneMinus(),.05))))).toVar();
    // edges only a pixel wide would sparkle: the more the surface turns from pixel to pixel, the duller it is taken
    const d0=dFdx(g),d1=dFdy(g),edge=clamp(max(dot(d0,d0),dot(d1,d1)).mul(.7).sub(.004),0,.5),glow=mt.g,rough=sqrt(mt.g.mul(mt.g).add(edge)).toVar(),metal=nt.b,ao=max(mt.r,attribute('nrm','vec4').w).mul(A.a).toVar(),col=texture(C,uv).rgb.mul(mix(vec3(1),A.rgb.mul(A.rgb),mt.b)).toVar();col.assign(mix(vec3(dot(col,vec3(.299,.587,.114))),col,.88));
    // lamps above the aisle, to the right in front of the goods; the light that comes back from walls and floor
    const f=normalize(f0),l=normalize(f.mul(.62).add(vec3(0,.74,0)).add(vec3(f.z,0,f.x.negate()).mul(.34))).toVar(),key=max(dot(n,l),0),irr=key.mul(1.05).mul(mix(ao,1,.35)).mul(smoothstep(0,.35,ao)).add(mix(.20,.60,n.y.mul(.5).add(.5)).mul(ao)).toVar();
    // what shiny things see: rows of tubes in the ceiling, a paler wall, a darker floor
    const r=reflect(V,n).toVar(),nv=clamp(dot(V,n).negate(),0,1),c=P.xz.add(r.xz.mul(float(1.7).div(max(r.y,.08)))),cu=c.x.add(c.y).mul(.24).toVar(),tube=mix(smoothstep(rough.mul(.30).add(.17),rough.mul(-.06).add(.04),abs(fract(cu).sub(.5))),float(.2),smoothstep(.06,.3,max(abs(dFdx(cu)),abs(dFdy(cu))))).mul(smoothstep(.2,.65,r.y)).mul(mix(4.5,.7,smoothstep(0,.55,rough))),env=mix(.16,.62,smoothstep(-.35,.45,r.y)).add(tube);
    const base=mix(vec3(.04),col,metal),fr=base.add(max(rough.oneMinus().sub(base),0).mul(pow(nv.oneMinus(),5))),h=normalize(l.sub(V)),e=float(2).div(pow(max(rough,.24),4)).sub(1),hot=pow(max(dot(n,h),0),e).mul(e.add(8)).mul(.018).min(5).mul(key);
    const o=col.mul(metal.oneMinus()).mul(irr).add(fr.mul(env.mul(ao).add(hot)));
    return mix(o,col.mul(1.5),smoothstep(.05,.03,glow)).mul(lamp)})();
  const s=MAT.s=new T.MeshBasicNodeMaterial({fog:false,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),q=attribute('spot','vec4');s.colorNode=vec3(0);
  // spot: place in the patch (-1..1) and how much of it lies under the thing
  s.opacityNode=Fn(()=>{const d=max(abs(q.xy).sub(q.zw),0).div(q.zw.oneMinus()),k=clamp(dot(d,d).sqrt().oneMinus(),0,1);return k.mul(k).mul(.62)})()}

const C8=new T.Color(),TINT=new Map(),tint=c=>{let v=TINT.get(c);if(!v){C8.set(c);TINT.set(c,v=[C8.r,C8.g,C8.b].map(q=>Math.sqrt(q)*255))}return v};
const rng=s=>{let a=(s*7919.13+17)*1e4|0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
// things against a solid block need no back and no underside (face 1), with something on top no lid either (face 2)
const cut=(g,f)=>{const I=[],p=g.p;for(let i=0;i<g.i.length;i+=3){const[a,b,c]=[g.i[i]*3,g.i[i+1]*3,g.i[i+2]*3],ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=hypot(x,y,z)||1;if(z/l>-.25&&y/l>-.7&&(f<2||y/l<.7))I.push(g.i[i],g.i[i+1],g.i[i+2])}return I};
const ix=(g,f)=>f?g['f'+f]??=cut(g,f):g.i;
// a third shape for a thing across the street: the far one with edges drawn together, always the edge that bends the outline least, until about n triangles are left.
// A corner only moves onto a neighbour that is there already, so the picture on it stays where it was.
function*fewer_(g,n){const key=new Map(),W=[],P=[],m=g.p.length/3;for(let i=0;i<m;i++){const k=[0,1,2].map(a=>Math.round(g.p[i*3+a]*5e3)).join();let q=key.get(k);if(q===undefined){key.set(k,q=P.length);P.push([g.p[i*3],g.p[i*3+1],g.p[i*3+2]])}W[i]=q}
  let F=[];for(let i=0;i<g.i.length;i+=3){const c=[g.i[i],g.i[i+1],g.i[i+2]],w=c.map(v=>W[v]);if(w[0]!=w[1]&&w[1]!=w[2]&&w[0]!=w[2])F.push({c,w})}
  const nor=(a,b,c)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];return[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]},Q=P.map(()=>new Float64Array(10)),at=P.map(()=>new Set());
  for(const f of F){const x=nor(...f.w.map(w=>P[w])),l=hypot(...x)||1e-12,[a,b,c]=x.map(v=>v/l),d=-(a*P[f.w[0]][0]+b*P[f.w[0]][1]+c*P[f.w[0]][2]),q=[a*a,a*b,a*c,a*d,b*b,b*c,b*d,c*c,c*d,d*d];for(const w of f.w){at[w].add(f);for(let i=0;i<10;i++)Q[w][i]+=q[i]*l}}
  const err=(q,[x,y,z])=>q[0]*x*x+2*q[1]*x*y+2*q[2]*x*z+2*q[3]*x+q[4]*y*y+2*q[5]*y*z+2*q[6]*y+q[7]*z*z+2*q[8]*z+q[9],uv=(a,b)=>hypot(g.t[a*2]-g.t[b*2],g.t[a*2+1]-g.t[b*2+1]);
  // u goes to v: what it costs, and which corner of the picture each of its corners takes
  const move=(u,v)=>{let area=0,left=0;for(const f of at[u])if(f.w.includes(v))area-=hypot(...nor(...f.w.map(w=>P[w])));const to=new Map(),here=[...at[v]].flatMap(f=>f.c.filter((c,i)=>f.w[i]==v));let c=err(Q[u],P[v])+err(Q[v],P[v])+1e-9*hypot(P[u][0]-P[v][0],P[u][1]-P[v][1],P[u][2]-P[v][2]);
    for(const f of at[u]){const i=f.w.indexOf(u),j=f.w.indexOf(v);if(j>=0)to.set(f.c[i],f.c[j])}for(const f of at[u]){if(f.w.includes(v))continue;const i=f.w.indexOf(u),a=f.c[i];if(!to.has(a)){let b=here[0],e=9;for(const h of here)if(uv(a,h)<e){e=uv(a,h);b=h}to.set(a,b);c+=e*e*.002}
      const o=f.w.map(w=>P[w]),x=nor(...o);o[i]=P[v];const y=nor(...o),l=hypot(...x)*hypot(...y);if(x[0]*y[0]+x[1]*y[1]+x[2]*y[2]<.15*l||l<1e-16)c+=1;area-=hypot(...x);left+=hypot(...y)}
    return{u,v,c:c+max2(0,-area-left)*big*big*.012+(edge[u]>edge[v]?big**4*.0025*(edge[u]-edge[v]):0),to}};
  const lo=[0,1,2].map(a=>Math.min(...P.map(p=>p[a]))),hi=[0,1,2].map(a=>Math.max(...P.map(p=>p[a]))),big=Math.max(...hi.map((h,a)=>h-lo[a])),edge=P.map(p=>[0,1,2].reduce((n,a)=>n+(p[a]-lo[a]<big*.02||hi[a]-p[a]<big*.02?1:0),0)),E=new Map(),put=u=>{let b=null;const N=new Set();for(const f of at[u])for(const w of f.w)if(w!=u)N.add(w);for(const v of N){const e=move(u,v);if(!b||e.c<b.c)b=e}b?E.set(u,b):E.delete(u)};yield;for(let u=0;u<P.length;u++){put(u);if(!(u&15))yield}
  yield;let live=F.length,turn=0;while(live>n&&E.size){if(!(++turn&7))yield;let b=null;for(const e of E.values())if(!b||e.c<b.c)b=e;if(b.c>=1)break;const{u,v,to}=b,near=new Set([v]);for(const f of[...at[u]]){if(f.w.includes(v)){f.dead=1;live--;for(const w of f.w){at[w].delete(f);near.add(w)}continue}const i=f.w.indexOf(u);f.w[i]=v;f.c[i]=to.get(f.c[i]);at[v].add(f);for(const w of f.w)near.add(w)}at[u].clear();E.delete(u);near.delete(u);for(let i=0;i<10;i++)Q[v][i]+=Q[u][i];for(const w of near)put(w)}
  F=F.filter(f=>!f.dead);const ids=[...new Set(F.flatMap(f=>f.c))],nw=new Map(ids.map((v,i)=>[v,i])),take=(A,k)=>{const o=new A.constructor(ids.length*k);ids.forEach((v,i)=>{for(let j=0;j<k;j++)o[i*k+j]=A[v*k+j]});return o};return{p:take(g.p,3),n:take(g.n,3),t:take(g.t,2),a:take(g.a,1),i:F.flatMap(f=>f.c.map(c=>nw.get(c)))}}
const fewer=(g,n)=>{const i=fewer_(g,n);let r;do r=i.next();while(!r.done);return r.value};
// Fruit for the lightest game: so few triangles cannot make a ball that is seen from all sides, but they make a good one that is seen from the front and above, as a buyer sees it: a dome with a round edge. A heap keeps the fruit in front.
// n: triangles for all of them. null: this is not made of balls
function domes(g,n){const key=new Map(),W=[],up=[],m=g.p.length/3,root=i=>{while(up[i]!=i)i=up[i]=up[up[i]];return i};for(let i=0;i<m;i++){const k=[0,1,2].map(a=>Math.round(g.p[i*3+a]*5e3)).join();if(!key.has(k))key.set(k,i);W[i]=key.get(k);up[i]=i}
  for(let i=0;i<g.i.length;i+=3)for(const j of[1,2])up[root(W[g.i[i]])]=root(W[g.i[i+j]]);const B=new Map();for(let i=0;i<g.i.length;i+=3){const k=root(W[g.i[i]]);let b=B.get(k);if(!b)B.set(k,b={v:0,a:0,lo:[9,9,9],hi:[-9,-9,-9],q:new Set()});const[a,c,d]=[0,1,2].map(j=>[0,1,2].map(e=>g.p[g.i[i+j]*3+e])),u=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],x=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];b.a+=hypot(...x)/2;b.v+=(a[0]*x[0]+a[1]*x[1]+a[2]*x[2])/6;for(const p of[a,c,d])for(let e=0;e<3;e++){b.lo[e]=Math.min(b.lo[e],p[e]);b.hi[e]=max2(b.hi[e],p[e])}for(let j=0;j<3;j++)b.q.add(g.i[i+j])}
  let all=0,ball=0,L=[];for(const b of B.values()){all+=b.a;const s=b.hi.map((h,e)=>h-b.lo[e]);if(b.v>0&&b.a<4.836*b.v**(2/3)*1.16&&Math.min(...s)>max2(...s)*.5){ball+=b.a;b.c=b.lo.map((l,e)=>(l+b.hi[e])/2);b.r=s.map(v=>v/2*1.03);L.push(b)}}if(!L.length||ball<all*.8)return null;
  L.sort((a,b)=>b.c[1]*.8+b.c[2]-a.c[1]*.8-a.c[2]);const each=max2(5,Math.min(9,floor(n/L.length)));L=L.slice(0,max2(1,floor(n/each)));const o={p:[],n:[],t:[],a:[],i:[]},F=[0,.5,.866],U=[0,.866,-.5];
  for(const b of L){let q=0,best=-9;for(const i of b.q){const e=g.n[i*3+1]*F[1]+g.n[i*3+2]*F[2];if(e>best){best=e;q=i}}let ao=0;for(const i of b.q)ao+=g.a[i]/b.q.size;const s=o.p.length/3,put=(d,k)=>{for(let e=0;e<3;e++){o.p.push(b.c[e]+d[e]*b.r[e]);o.n.push(d[e])}o.t.push(g.t[q*2],g.t[q*2+1]);o.a.push(k)};put(F,Math.min(1,ao*1.25));for(let j=0;j<each;j++){const a=j/each*2*PI+PI/2,x=cos(a),y=sin(a);put([x,U[1]*y-F[1]*.12,U[2]*y-F[2]*.12],ao*(.72+.28*y))}for(let j=0;j<each;j++)o.i.push(s,s+1+j,s+1+(j+1)%each)}return o}
const low=n=>{const g=GEO[n],t=g.far.i.length/3;if(!LV&&g.low===undefined){const d=domes(g.far,max2(8,t*.125));if(d)g.low=d}return g.low??=t<31?g.far:fewer(g.far,globalThis.__run?.lv===0?max2(8,t*.125):max2(12,t*.31))},max2=Math.max;
// On a phone the shape for close by has half the triangles; side by side with the full one it looks the same. dim: the second line on a shelf, on a phone: mostly hidden, so two thirds are enough
const LESS={slim(g){const t=g.near.i.length/3;return LV>1||t<=(LV?200:130)?null:[g.near,t*(t>240?.5:.72)]},dim(g){const t=g.far.i.length/3;return t<20?null:[g.far,t*.62]}},
  less=k=>n=>{const g=GEO[n],w=g[k]?0:LESS[k](g);return g[k]??=w?fewer(...w):k=='slim'?g.near:g.far},slim=less('slim'),dimmed=less('dim');
// the same, a few milliseconds at a time: true when all shapes of this list are there, so that laying them out does not stop the picture
let job=null;export function shapesReady(L,ms=3){const end=performance.now()+ms;for(;;){if(job){let r;do{if(performance.now()>end)return false;r=job.i.next()}while(!r.done);job.g[job.k]??=r.value;job=null}
  const o=L.find(o=>{const g=GEO[o.n],k=o.back?'dim':'slim';return g&&!g[k]&&!(o.back&&LV)&&LESS[k](g)});if(!o)return true;const g=GEO[o.n],k=o.back?'dim':'slim';job={g,k,i:fewer_(...LESS[k](g))}}}
// near: -1 the lightest, 0 far, 1 close by
const shape=(o,near)=>near<0?low(o.n):o.back?LV?GEO[o.n].far:dimmed(o.n):near?slim(o.n):GEO[o.n].far;
// one merged piece from a list of things. Far shapes leave small parts out, so what those parts kept dark must not be black: the shadow there ends at about a half (dim)
function merge(list,near){let v=0,i=0;const pick=o=>shape(o,near);for(const o of list){const g=pick(o);v+=g.p.length/3;i+=ix(g,o.face).length}
  const P=new Float32Array(v*3),N=new Int8Array(v*4),U=new Uint16Array(v*2),C=new Uint8Array(v*4),D=new Int8Array(v*4),I=new Uint32Array(i);v=i=0;
  for(const o of list){const g=pick(o),V=GEO[o.n].v,du=V[o.v*2]||0,dv=V[o.v*2+1]||0,c=cos(o.ry),s=sin(o.ry),t=tint(o.c),m=g.p.length/3,dim=near>0&&!o.back?0:66,d=GOODS[o.n].d,q=o.tight||0,fx=sin(o.fr)*127,fz=cos(o.fr)*127,S=o.s||1,cz=cos(o.lean||0),sz=sin(o.lean||0);
    for(let j=0;j<m;j++){const a=v+j,j3=j*3,x0=g.p[j3],y0=g.p[j3+1],x=(x0*cz-y0*sz)*S,y=(x0*sz+y0*cz)*S,z=g.p[j3+2]*S,m0=g.n[j3],n0=g.n[j3+1],nx=m0*cz-n0*sz,ny=m0*sz+n0*cz,nz=g.n[j3+2];P[a*3]=o.x+x*c+z*s;P[a*3+1]=o.y+y;P[a*3+2]=o.z-x*s+z*c;N[a*4]=(nx*c+nz*s)*127;N[a*4+1]=ny*127;N[a*4+2]=(nz*c-nx*s)*127;N[a*4+3]=dim;U[a*2]=(g.t[j*2]+du)*65535;U[a*2+1]=(g.t[j*2+1]+dv)*65535;
      C[a*4]=t[0];C[a*4+1]=t[1];C[a*4+2]=t[2];C[a*4+3]=Math.min(255,255*g.a[j]*o.k*(1-q*.45*Math.abs(m0))*(1-q*.35*(.5-z/d)));D[a*4]=fx;D[a*4+2]=0;D[a*4+1]=fz}
    const q3=ix(g,o.face);for(let j=0;j<q3.length;j++)I[i+j]=v+q3[j];v+=m;i+=q3.length}
  const b=new T.BufferGeometry(),A=(n,a,s,k)=>b.setAttribute(n,new T.BufferAttribute(a,s,k));A('position',P,3);A('nrm',N,4,true);A('guv',U,2,true);A('tint',C,4,true);A('front',D,4,true);b.setIndex(new T.BufferAttribute(I,1));b.computeBoundingSphere();return b}
const mesh=(g,m,l)=>{const o=new T.Mesh(g,m);o.userData.light=l;o.matrixAutoUpdate=false;return o};
// a group of things that switches between far and near shapes by itself (three.js calls update() of anything that says it is a LOD)
let built=0;const V3=new T.Vector3(),MI=new T.Matrix4();
class Cell extends T.Object3D{
  constructor(list,light){super();this.isLOD=true;this.autoUpdate=true;this.matrixAutoUpdate=false;this.list=list;this.light=light;const b=this.box=new T.Box3();for(const o of list){const g=GOODS[o.n],r=hypot(g.w,g.d)/2;b.expandByPoint(V3.set(o.x-r,o.y,o.z-r));b.expandByPoint(V3.set(o.x+r,o.y+g.h,o.z+r))}this.add(this.far=mesh(merge(list,0),MAT.m,light))}
  update(cam){const d=this.box.distanceToPoint(V3.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(MI.copy(this.matrixWorld).invert())),on=d<(this.near?.visible?NEAR*1.16:NEAR);
    if(on&&!this.near){const t=performance.now();if(t-built<12)return;built=t;this.add(this.near=mesh(merge(this.list,1),MAT.m,this.light));this.near.updateMatrixWorld(true);this.fine?.add(this.near,{k:SMALL,face:this.fine.goods})}
    if(this.near)this.near.visible=on;this.far.visible=!on||!this.near}}

// Stalls along a lane, far too many for one kind of shape: each side is one long piece of the lightest shapes and one of the far shapes, laid down in the order of the lane.
// What is drawn of them are stretches: the stall in front of you in full, its neighbours in far shapes, the rest light. lim: {full: how many in full, near and far in metres, max: triangles of all goods together}
export class Lane extends T.Object3D{
  constructor(list,light){super();this.isLOD=true;this.autoUpdate=true;this.matrixAutoUpdate=false;this.light=light;this.lim={full:2,near:2.4,far:9,max:1e5};this.focus=null;this.list=list;const by=new Map();for(const o of list)(by.get(o.g)||by.set(o.g,[]).get(o.g)).push(o);
    this.sides=[[],[]];for(const[g,L]of by){const b=new T.Box3();for(const o of L){b.expandByPoint(V3.set(o.x,o.y,o.z));b.expandByPoint(V3.set(o.x,o.y+GOODS[o.n].h,o.z))}this.sides[b.min.x+b.max.x>0?1:0].push({g,L,b,x:(b.min.x+b.max.x)/2,z:(b.min.z+b.max.z)/2,r:(b.max.z-b.min.z)/2,lv:0,full:null,used:0})}
    const n=(L,k)=>L.reduce((s,o)=>s+ix(shape(o,[-1,0,1][k]),o.face).length/3,0);
    this.all=[];this.long=this.sides.map(S=>{S.sort((a,b)=>a.z-b.z);this.all.push(...S);const L=S.flatMap(s=>s.L);let a=0,b=0;for(const s of S){s.n=[n(s.L,0),n(s.L,1),n(s.L,2)];s.a=[a,b];a+=s.n[0];b+=s.n[1]}return[merge(L,-1),merge(L,0)]});this.pool=[]}
  // a stretch of a long piece: the same corners, its own part of the list of triangles
  part(i,side,k,a,n){let o=this.pool[i];if(!o){o=this.pool[i]=mesh(new T.BufferGeometry(),MAT.m,this.light);o.geos={};this.add(o);o.updateMatrixWorld(true)}const id=side+'_'+k;let g=o.geos[id];if(!g){const s=this.long[side][k];g=o.geos[id]=new T.BufferGeometry();for(const q in s.attributes)g.setAttribute(q,s.attributes[q]);g.setIndex(s.index);g.boundingSphere=s.boundingSphere}o.geometry=g;g.setDrawRange(a*3,n*3);o.visible=true;this.tris+=n}
  // lamps that throw shadows and the six looks for the soft light have cameras of their own: they take what is there, and before the first picture the light shapes
  update(cam){const eye=this.cam?cam===this.cam:cam.isPerspectiveCamera&&Math.abs(cam.fov)!=90;if(!eye&&this.tris)return;const M=eye?this.lim:{full:0,near:0,far:0,max:0},e=cam.matrixWorld.elements,c=this.focus||{x:e[12],z:e[14]},fx=-e[8],fz=-e[10],now=[c.x,c.z,fx,fz,M.full,M.max],was=this.was;if(was&&!this.wait&&hypot(was[0]-now[0],was[1]-now[1])<.35&&hypot(was[2]-fx,was[3]-fz)<.25&&was[4]==M.full&&was[5]==M.max)return;this.was=now;this.wait=0;
    let sum=0;for(const s of this.all){s.d=hypot(Math.abs(s.x-c.x)*.35,max2(0,Math.abs(s.z-c.z)-s.r))+Math.abs(s.z-c.z)*.3;const gx=s.x-e[12],gz=s.z-e[14],go=(gx*fx+gz*fz)/(hypot(gx,gz)*hypot(fx,fz)+1e-6);s.d+=go<-.2?6:(1-go)*2.5; /* what you look at comes first */s.lv=0;sum+=s.n[0]}const L=[...this.all].sort((a,b)=>a.d-b.d);let k=0;
    for(const s of L){if(s.d<M.near&&k<M.full&&sum+s.n[2]-s.n[0]<=M.max&&(s.full||this.make(s))){s.lv=2;k++}else if(s.d<M.far&&sum+s.n[1]-s.n[0]<=M.max)s.lv=1;sum+=s.n[s.lv]-s.n[0]}
    this.tris=0;let i=0;this.sides.forEach((S,q)=>{for(let a=0;a<S.length;){const l=S[a].lv;let b=a,n=0;while(b<S.length&&S[b].lv==l)n+=S[b++].n[l];if(l<2)this.part(i++,q,l,S[a].a[l],n);a=b}});for(;i<this.pool.length;i++)this.pool[i].visible=false;for(const s of this.all)if(s.full){s.full.visible=s.lv==2;if(s.lv==2){this.tris+=s.n[2];s.used=performance.now()}}}
  make(s){const t=performance.now();if(t-built<12){this.wait=1;return false}built=t;const old=this.all.filter(q=>q.full).sort((a,b)=>a.used-b.used);if(old.length>4){const q=old.find(q=>!q.full.visible);if(q){q.full.geometry.dispose();q.full.removeFromParent();q.full=null}}this.add(s.full=mesh(merge(s.L,1),MAT.m,this.light));s.full.updateMatrixWorld(true);return true}}

export class Pile{
  // light: how bright the shop is, a colour or a number (1 = a normal bright shop)
  constructor(parent,{light=1,size=2.4}={}){this.parent=parent;this.size=LV?size:min_(size,1.7);this.list=[];this.cells=[];this.root=new T.Group();this.light=new T.Color();this.setLight(light);this.X=[0,0,0,0]}
  setLight(l){typeof l=='number'?this.light.setScalar(l):this.light.set(l);return this}
  // everything placed inside f is moved and turned
  at(x,y,z,ry,f){const o=this.X,c=cos(o[3]),s=sin(o[3]);this.X=[o[0]+x*c+z*s,o[1]+y,o[2]-x*s+z*c,o[3]+ry];try{f(this)}finally{this.X=o}return this}
  // more: back = far shape is enough, k = local darkness, tight = neighbours left and right, s = size, lean = turn about z, flat = no shadow under it
  add(name,x,y,z,ry=0,colour=0xffffff,variant=0,more){const g=GOODS[name];if(!g){if(!Pile.bad?.[name]){(Pile.bad??={})[name]=1;console.warn('goods3d: no model '+name)}return this}const o=this.X,c=cos(o[3]),s=sin(o[3]);this.list.push({n:name,x:o[0]+x*c+z*s,y:o[1]+y,z:o[2]-x*s+z*c,ry:o[3]+ry,fr:o[3],c:colour,v:floor(variant)%g.variants,k:1,g:this.tag,...more});return this}
  // fills a shelf from x0 to x1; z = middle of the front line, more lines lie behind it. ry turns every thing. colours: list, variants: list; run = how many of the same stand side by side
  row(name,x0,x1,y,z,{deep=1,gap=.006,ry=0,colours=[0xffffff],variants,seed=1,run=4,miss=.04,messy=1,k=1,up=1}={}){const g=GOODS[name];if(!g)return this.add(name);const R=rng(seed+x0*1.7+y*3.1+z),c=Math.abs(cos(ry)),s=Math.abs(sin(ry)),w=g.w*c+g.d*s+gap,d=g.w*s+g.d*c+gap,n=floor((x1-x0+gap)/w);variants??=Array.from({length:g.variants},(_,i)=>i);if(n<1)return this;
    const high=!LV&&this.X[1]+y+up*g.h>1.35; /* on a phone: nothing behind the front line where nobody can look over it */const st=(x1-x0)/n,V=floor(R()*9),Q=floor(R()*9),hang=g.hook>.3;for(let i=0;i<n;i++){const u=floor(i/run),col=colours[(u+Q)%colours.length],v=variants[(u+V)%variants.length],gone=R()<miss;const j0=gone&&deep>1?1:0,j1=high?min_(deep,j0+1):deep;for(let j=j0;j<j1;j++){if(gone&&deep<2)continue;for(let e=0;e<up;e++)this.add(name,x0+(i+.5)*st+(R()-.5)*.006*messy,y+e*g.h,z-j*d-R()*.008*messy,ry+(R()-.5)*(hang?.16:Math.abs(g.w-g.d)<.006?.6:.10)*messy,col,v,{back:j>0,k:k*(1-j*.3),tight:n>1?1:0,flat:e>0||hang})}}return this}
  commit(){const L=this.list;if(!L.length)return this;const lane=L.filter(o=>o.g!==undefined),rest=lane.length?L.filter(o=>o.g===undefined):L;if(lane.length)this.root.add(this.lane=new Lane(lane,this.light));let s=this.size,m;do{m=new Map();for(const o of rest){const k=floor(o.x/s)+','+floor(o.z/s);(m.get(k)||m.set(k,[]).get(k)).push(o)}s*=1.35}while(m.size>(LV?8:12));
    for(const l of m.values()){const c=new Cell(l,this.light);this.cells.push(c);this.root.add(c);if(this.fine){c.fine=this.fine;this.root.updateMatrixWorld(true);this.fine.add(c.far,{k:SMALL,face:this.fine.goods})}}
    const S=L.filter(o=>!o.flat&&GOODS[o.n].hook<.3);if(S.length){const P=new Float32Array(S.length*12),Q=new Float32Array(S.length*16),I=new Uint32Array(S.length*6);S.forEach((o,i)=>{const g=GOODS[o.n],e=.014+g.h*.12,a=g.w/2+e,b=g.d/2+e,c=cos(o.ry),s=sin(o.ry);[[-1,1],[1,1],[1,-1],[-1,-1]].forEach(([u,w],j)=>{P.set([o.x+u*a*c+w*b*s,o.y+.0012,o.z-u*a*s+w*b*c],i*12+j*3);Q.set([u,w,(g.w/2-.004)/a,(g.d/2-.004)/b],i*16+j*4)});I.set([0,1,2,0,2,3].map(q=>q+i*4),i*6)});
      const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(P,3));b.setAttribute('spot',new T.BufferAttribute(Q,4));b.setIndex(new T.BufferAttribute(I,1));b.computeBoundingSphere();const o=mesh(b,MAT.s,this.light);o.renderOrder=1;this.root.add(o)}
    this.parent.add(this.root);this.root.updateMatrixWorld(true);for(const o of L)if(!o.back)slim(o.n);else if(!LV)dimmed(o.n);this.list=[];return this}
  get stats(){let near=0,far=0;for(const c of this.cells)for(const o of c.list){far+=ix(shape(o,0),o.face).length/3;near+=ix(shape(o,1),o.face).length/3}return{calls:this.root.children.length,near,far,things:this.cells.reduce((n,c)=>n+c.list.length,0)}}
  dispose(){this.root.removeFromParent();this.root.traverse(o=>{this.fine?.drop(o);o.geometry?.dispose()});this.cells=[];this.root.clear()}}
