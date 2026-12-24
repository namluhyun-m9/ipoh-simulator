// Real 3D goods for shelves, rails and tables. Models and sheets: tex/goods/ (own work, made in Blender).
// All goods of a shop go into a few merged pieces: one draw call each, far shapes beyond 3 m, near shapes made when you come close.
// The light is worked out in the one shared material (lamps overhead and in front of the shelf), so it works with and without lamps in the scene.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {attribute,positionWorld,cameraPosition,modelWorldMatrix,texture,uniform,varying,float,vec2,vec3,vec4,mix,smoothstep,clamp,max,abs,pow,dot,cross,normalize,reflect,sign,fract,sqrt,dFdx,dFdy,Fn} from 'three/tsl';
const {PI,sin,cos,floor,ceil,hypot}=Math,NEAR=3.2;
export const GOODS={};         // name -> {w,h,d,hook,variants,tris}: metres; hook = how far the bar lies above the underside (things on hangers)
const GEO={},MAT={},DARK={};   // near and far shapes; the material; the soft shadow under a thing
let once;
export const loadGoods=()=>once??=(async()=>{
  const L=new T.TextureLoader(),tx=async(n,srgb)=>{const t=await L.loadAsync(`tex/goods/${n}.webp`);t.flipY=false;t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
  const[g,C,N,M]=await Promise.all([new GLTFLoader().loadAsync('tex/goods/goods.glb'),tx('c',1),tx('n'),tx('m')]);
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
// one merged piece from a list of things. Far shapes leave small parts out, so what those parts kept dark must not be black: the shadow there ends at about a half (dim)
function merge(list,near){let v=0,i=0;const pick=o=>GEO[o.n][near&&!o.back?'near':'far'];for(const o of list){const g=pick(o);v+=g.p.length/3;i+=ix(g,o.face).length}
  const P=new Float32Array(v*3),N=new Int8Array(v*4),U=new Uint16Array(v*2),C=new Uint8Array(v*4),D=new Int8Array(v*4),I=new Uint32Array(i);v=i=0;
  for(const o of list){const g=pick(o),V=GEO[o.n].v,du=V[o.v*2]||0,dv=V[o.v*2+1]||0,c=cos(o.ry),s=sin(o.ry),t=tint(o.c),m=g.p.length/3,dim=near&&!o.back?0:66,d=GOODS[o.n].d,q=o.tight||0,fx=sin(o.fr)*127,fz=cos(o.fr)*127,S=o.s||1,cz=cos(o.lean||0),sz=sin(o.lean||0);
    for(let j=0;j<m;j++){const a=v+j,j3=j*3,x0=g.p[j3],y0=g.p[j3+1],x=(x0*cz-y0*sz)*S,y=(x0*sz+y0*cz)*S,z=g.p[j3+2]*S,m0=g.n[j3],n0=g.n[j3+1],nx=m0*cz-n0*sz,ny=m0*sz+n0*cz,nz=g.n[j3+2];P[a*3]=o.x+x*c+z*s;P[a*3+1]=o.y+y;P[a*3+2]=o.z-x*s+z*c;N[a*4]=(nx*c+nz*s)*127;N[a*4+1]=ny*127;N[a*4+2]=(nz*c-nx*s)*127;N[a*4+3]=dim;U[a*2]=(g.t[j*2]+du)*65535;U[a*2+1]=(g.t[j*2+1]+dv)*65535;
      C[a*4]=t[0];C[a*4+1]=t[1];C[a*4+2]=t[2];C[a*4+3]=Math.min(255,255*g.a[j]*o.k*(1-q*.45*Math.abs(m0))*(1-q*.35*(.5-z/d)));D[a*4]=fx;D[a*4+2]=0;D[a*4+1]=fz}
    const q3=ix(g,o.face);for(let j=0;j<q3.length;j++)I[i+j]=v+q3[j];v+=m;i+=q3.length}
  const b=new T.BufferGeometry(),A=(n,a,s,k)=>b.setAttribute(n,new T.BufferAttribute(a,s,k));A('position',P,3);A('nrm',N,4,true);A('guv',U,2,true);A('tint',C,4,true);A('front',D,4,true);b.setIndex(new T.BufferAttribute(I,1));b.computeBoundingSphere();return b}
const mesh=(g,m,l)=>{const o=new T.Mesh(g,m);o.userData.light=l;o.matrixAutoUpdate=false;return o};
// a group of things that switches between far and near shapes by itself (three.js calls update() of anything that says it is a LOD)
let built=0;const V3=new T.Vector3(),MI=new T.Matrix4();
class Cell extends T.Object3D{
  constructor(list,light){super();this.isLOD=true;this.autoUpdate=true;this.matrixAutoUpdate=false;this.list=list;this.light=light;const b=this.box=new T.Box3();for(const o of list){const g=GOODS[o.n],r=hypot(g.w,g.d)/2;b.expandByPoint(V3.set(o.x-r,o.y,o.z-r));b.expandByPoint(V3.set(o.x+r,o.y+g.h,o.z+r))}this.add(this.far=mesh(merge(list,0),MAT.m,light))}
  update(cam){const d=this.box.distanceToPoint(V3.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(MI.copy(this.matrixWorld).invert())),on=d<(this.near?.visible?NEAR+.5:NEAR);
    if(on&&!this.near){const t=performance.now();if(t-built<12)return;built=t;this.add(this.near=mesh(merge(this.list,1),MAT.m,this.light));this.near.updateMatrixWorld(true)}
    if(this.near)this.near.visible=on;this.far.visible=!on||!this.near}}

export class Pile{
  // light: how bright the shop is, a colour or a number (1 = a normal bright shop)
  constructor(parent,{light=1,size=2.4}={}){this.parent=parent;this.size=size;this.list=[];this.cells=[];this.root=new T.Group();this.light=new T.Color();this.setLight(light);this.X=[0,0,0,0]}
  setLight(l){typeof l=='number'?this.light.setScalar(l):this.light.set(l);return this}
  // everything placed inside f is moved and turned
  at(x,y,z,ry,f){const o=this.X,c=cos(o[3]),s=sin(o[3]);this.X=[o[0]+x*c+z*s,o[1]+y,o[2]-x*s+z*c,o[3]+ry];try{f(this)}finally{this.X=o}return this}
  // more: back = far shape is enough, k = local darkness, tight = neighbours left and right, s = size, lean = turn about z, flat = no shadow under it
  add(name,x,y,z,ry=0,colour=0xffffff,variant=0,more){const g=GOODS[name];if(!g){if(!Pile.bad?.[name]){(Pile.bad??={})[name]=1;console.warn('goods3d: no model '+name)}return this}const o=this.X,c=cos(o[3]),s=sin(o[3]);this.list.push({n:name,x:o[0]+x*c+z*s,y:o[1]+y,z:o[2]-x*s+z*c,ry:o[3]+ry,fr:o[3],c:colour,v:floor(variant)%g.variants,k:1,...more});return this}
  // fills a shelf from x0 to x1; z = middle of the front line, more lines lie behind it. ry turns every thing. colours: list, variants: list; run = how many of the same stand side by side
  row(name,x0,x1,y,z,{deep=1,gap=.006,ry=0,colours=[0xffffff],variants,seed=1,run=4,miss=.04,messy=1,k=1,up=1}={}){const g=GOODS[name];if(!g)return this.add(name);const R=rng(seed+x0*1.7+y*3.1+z),c=Math.abs(cos(ry)),s=Math.abs(sin(ry)),w=g.w*c+g.d*s+gap,d=g.w*s+g.d*c+gap,n=floor((x1-x0+gap)/w);variants??=Array.from({length:g.variants},(_,i)=>i);if(n<1)return this;
    const st=(x1-x0)/n,V=floor(R()*9),Q=floor(R()*9),hang=g.hook>.3;for(let i=0;i<n;i++){const u=floor(i/run),col=colours[(u+Q)%colours.length],v=variants[(u+V)%variants.length],gone=R()<miss;for(let j=gone&&deep>1?1:0;j<deep;j++){if(gone&&deep<2)continue;for(let e=0;e<up;e++)this.add(name,x0+(i+.5)*st+(R()-.5)*.006*messy,y+e*g.h,z-j*d-R()*.008*messy,ry+(R()-.5)*(hang?.16:Math.abs(g.w-g.d)<.006?.6:.10)*messy,col,v,{back:j>0,k:k*(1-j*.3),tight:n>1?1:0,flat:e>0||hang})}}return this}
  commit(){const L=this.list;if(!L.length)return this;let s=this.size,m;do{m=new Map();for(const o of L){const k=floor(o.x/s)+','+floor(o.z/s);(m.get(k)||m.set(k,[]).get(k)).push(o)}s*=1.35}while(m.size>8);
    for(const l of m.values()){const c=new Cell(l,this.light);this.cells.push(c);this.root.add(c)}
    const S=L.filter(o=>!o.flat&&GOODS[o.n].hook<.3);if(S.length){const P=new Float32Array(S.length*12),Q=new Float32Array(S.length*16),I=new Uint32Array(S.length*6);S.forEach((o,i)=>{const g=GOODS[o.n],e=.014+g.h*.12,a=g.w/2+e,b=g.d/2+e,c=cos(o.ry),s=sin(o.ry);[[-1,1],[1,1],[1,-1],[-1,-1]].forEach(([u,w],j)=>{P.set([o.x+u*a*c+w*b*s,o.y+.0012,o.z-u*a*s+w*b*c],i*12+j*3);Q.set([u,w,(g.w/2-.004)/a,(g.d/2-.004)/b],i*16+j*4)});I.set([0,1,2,0,2,3].map(q=>q+i*4),i*6)});
      const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(P,3));b.setAttribute('spot',new T.BufferAttribute(Q,4));b.setIndex(new T.BufferAttribute(I,1));b.computeBoundingSphere();const o=mesh(b,MAT.s,this.light);o.renderOrder=1;this.root.add(o)}
    this.parent.add(this.root);this.root.updateMatrixWorld(true);this.list=[];return this}
  get stats(){let near=0,far=0;for(const c of this.cells)for(const o of c.list){const g=GEO[o.n],f=ix(g.far,o.face).length/3;far+=f;near+=o.back?f:ix(g.near,o.face).length/3}return{calls:this.root.children.length,near,far,things:this.cells.reduce((n,c)=>n+c.list.length,0)}}
  dispose(){this.root.removeFromParent();this.root.traverse(o=>o.geometry?.dispose());this.cells=[];this.root.clear()}}
