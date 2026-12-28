// The two maps as real 3D models of the city, drawn with the game's own renderer: the small one in the corner and the big table model (key M).
// Both are made from the map tiles in js/world.js. One vertex layout and one material serve houses, streets, water and ground, so a piece of city is one draw call.
//   position = x, metres above its base (for streets: half the width), z
//   aM       = height of the base, e, kind, seed.  e = metres from the roof edge (houses, it draws the lit edge) or -1..1 across the street. seed: for streets the angle of the crosswise direction
import {back} from './lite.js';import * as T from 'three';
import {Fn,uniform,attribute,positionWorld,positionGeometry,cameraPosition,float,vec2,vec3,vec4,mix,smoothstep,step,fract,floor,sin,cos,abs,max,min,dot,cross,normalize,length,dFdx,dFdy,fwidth,select,clamp,pass,uv} from 'three/tsl';
import * as W from './world.js';
import {LANDMARKS,covers} from './landmarks.js';

const K={BLD:0,MAIN:1,LANE:2,WATER:3,PARK:4,RAIL:5,GROUND:6,HILL:7,SLAB:8,LAND:9},{H}=W,TILE=2000,CH=250,{max:mx,min:mn,hypot,abs:ab}=Math;
import {calm} from './comfort.js';const FOOD=/cafe|coffee|kopitiam|restaurant|food|bakery|dessert|eatery/;
const clampN=(v,a,b)=>mx(a,mn(b,v)),ease=t=>1-(1-clampN(t,0,1))**3,smooth=t=>(t=clampN(t,0,1))*t*(3-2*t);

// ---------- light and colour: written as they appear on the screen, day and night ----------
const PAL={air:[0x3a3450,0x14111f],ground:[0x2a2738,0x191622],park:[0x3a4048,0x22262c],water:[0x7ba6d0,0x44699a],main:[0xfff3e2,0xf2d3b4],lane:[0xa79fb4,0x7a7088],rail:[0x857c93,0x5a5267],glass:[0xb9aec4,0x4a4260],glass2:[0xfffaf2,0x7d7192],edge:[0xfffdf8,0xffc393],hill:[0xa89fb0,0x4f475c],stone:[0xfff6e6,0xe6c4a6],roof:[0xf0cdb0,0xb98a72]};
const rgb=h=>[(h>>16)/255,(h>>8&255)/255,(h&255)/255],C={};for(const k in PAL)C[k]=uniform(new T.Vector3());
const U={sun:uniform(new T.Vector3(.4,.8,.4)),night:uniform(0),t:uniform(0),cast:uniform(new T.Vector2())};
function light(hour,night){for(const k in PAL){const a=rgb(PAL[k][0]),b=rgb(PAL[k][1]);C[k].value.set(...a.map((v,i)=>v+(b[i]-v)*night))}U.night.value=night;const a=clampN((hour-6.5)/12.5,.04,.96)*Math.PI;U.sun.value.set(Math.cos(a)*.9,.35+Math.sin(a)*.6,.42).normalize();const s=U.sun.value;U.cast.value.set(-s.x/s.y,-s.z/s.y).clampLength(0,1.15)}

// ---------- material ----------
// q: uniforms of one map: px = metres per pixel at one metre distance, tall = how much the houses are stretched, focus (x,z,where the haze starts,where it ends), big = size of the landmarks, dim = how bright the houses are (the small map keeps them back, so that route and arrow stand out)
const params=()=>({px:uniform(.001),tall:uniform(1),big:uniform(1),dim:uniform(new T.Vector3(1,1,1)),focus:uniform(new T.Vector4()),lift:uniform(2)});
const pull=(p,m)=>{const v=cameraPosition.sub(p);return p.add(v.mul(m.div(max(length(v),m.mul(2)))))}; // nearer to the eye by m metres, same place on the screen: streets never sink into the ground
function material(q,land){const m=new T.MeshBasicNodeMaterial({fog:false}),A=attribute('aM','vec4'),rise=uniform(1).onObjectUpdate(({object})=>object.userData.rise??1);
  m.positionNode=Fn(()=>{const p=positionGeometry,k=floor(A.z.add(.5)),o=vec3(p.x,p.y.mul(q.tall).mul(rise).add(A.x),p.z).toVar();
    if(land){const c=attribute('aC','vec3'),b=q.big.sub(1).mul(c.z).add(1);o.assign(vec3(mix(c.x,p.x,b),p.y.mul(b).mul(rise).add(A.x),mix(c.y,p.z,b)))}
    else{const flat=k.greaterThan(.5).and(k.lessThan(5.5)),line=k.lessThan(2.5).or(k.greaterThan(4.5)),g=vec3(p.x,A.x,p.z).toVar(),d=length(cameraPosition.sub(g)).toVar(),w=max(p.y,d.mul(q.px).mul(select(k.lessThan(1.5),1.15,.55))).mul(A.y);
      o.assign(select(flat,pull(select(line,g.add(vec3(cos(A.w).mul(w),0,sin(A.w).mul(w))),g),q.lift.mul(select(k.lessThan(1.5),2.2,select(line,1.8,select(k.lessThan(3.5),1.4,1)))).add(d.mul(.004))),select(k.greaterThan(5.5),vec3(p.x,p.y.add(A.x),p.z),o)))}
    return o})();
  m.colorNode=Fn(()=>{const P=positionWorld,k=floor(A.z.add(.5)).toVar(),e=A.y,V=cameraPosition.sub(P).toVar(),far=length(V).toVar(),n=normalize(cross(dFdx(P),dFdy(P))).toVar();n.mulAssign(select(dot(n,V).lessThan(0),-1,1));V.divAssign(far);
    const w=max(fwidth(e),1e-4).toVar(),sun=max(dot(n,U.sun),0).toVar(),lit=sun.mul(.75).add(n.y.mul(.22)).add(.35).toVar(),c=vec3(0).toVar(),px=far.mul(q.px).toVar(),glow=U.night;
    // ground: polished stone, with the height lines of a survey on the slopes
    const slope=n.y.oneMinus(),hl=abs(fract(P.y.div(20).add(.5)).sub(.5)).mul(20),lines=smoothstep(px.mul(1.6).add(.2),px.mul(.4),hl.div(max(slope.mul(2.4),.05))).mul(smoothstep(.015,.07,slope)).mul(.35),
      gr=mix(C.ground,C.hill,max(smoothstep(.02,.3,slope).mul(.35),smoothstep(70,330,P.y)).mul(.8)).mul(lit.mul(.75).add(.32)).toVar();const g5=abs(fract(P.xz.div(500)).sub(.5)).mul(-500).add(250);gr.assign(mix(gr,C.edge,max(lines.mul(smoothstep(9,3,px)).mul(.6),smoothstep(px.mul(1.3),px.mul(.3),min(g5.x,g5.y)).mul(.07))));
    const soft=smoothstep(1,.55,abs(e)),tangent=dot(P.xz,vec2(n.z.negate(),n.x)),fl=e.div(3.4),near=smoothstep(1.3,.35,px).toVar();
    const road=(col,a)=>mix(gr,col,soft.mul(a));
    c.assign(gr);
    c.assign(select(k.equal(K.MAIN),road(C.main,.92),c));c.assign(select(k.equal(K.LANE),road(C.lane,smoothstep(16,3,px).mul(.6).add(.15)),c));c.assign(select(k.equal(K.RAIL),road(C.rail,step(.45,fract(P.x.add(P.z).div(max(px.mul(9),9)))).mul(.7).add(.2)),c));
    const wave=sin(P.x.mul(.09).add(P.z.mul(.05)).add(U.t.mul(1.1))).mul(sin(P.z.mul(.11).sub(P.x.mul(.04)).sub(U.t.mul(.8))));
    c.assign(select(k.equal(K.WATER),C.water.mul(wave.mul(.05).mul(smoothstep(12,2,px)).add(lit.mul(.35)).add(.68)),c));c.assign(select(k.equal(K.PARK),mix(gr,C.park,.7),c));
    c.assign(select(k.equal(K.HILL),mix(gr,C.hill.mul(lit.mul(.95).add(.12)),.8).add(lines.mul(.12)),c));c.assign(select(k.equal(K.SLAB),mix(C.ground.mul(.95),C.air.mul(.45),smoothstep(0,.8,e)).add(C.edge.mul(smoothstep(.035,.0,e).mul(.8).add(smoothstep(.06,.0,abs(fract(e.mul(7)).sub(.5))).mul(.07)))),c));
    // houses: pearl glass, floor plates inside, a lit line along the roof edge, warm rooms at night
    const wall=n.y.lessThan(.2),seed=A.w,g=mix(C.glass,C.glass2,seed.mul(.5).add(n.y.mul(.30))).mul(lit.mul(.68).add(.2)).mul(select(n.y.lessThan(.2),1,smoothstep(12,0,e).mul(.12).add(.93))).toVar(),rim=pow3(dot(n,V).oneMinus()).mul(.22);
    const plate=smoothstep(.10,.03,abs(fract(fl).sub(.5)).sub(.5).abs()).mul(near),cell=floor(vec2(tangent.div(3.1),fl)),room=step(.50,fract(sin(dot(cell,vec2(12.99,78.23)).add(seed.mul(40))).mul(4373.5))),pane=smoothstep(.5,.40,abs(fract(tangent.div(3.1)).sub(.5))).mul(smoothstep(.46,.34,abs(fract(fl).sub(.5))));
    g.assign(select(wall,g.mul(plate.mul(.14).add(1)).mul(pane.mul(near).mul(-.22).add(1)).add(C.edge.mul(room.mul(pane).mul(glow).mul(near.mul(.55)))),g));g.addAssign(C.glass2.mul(rim));
    const line=smoothstep(w.mul(1.9),w.mul(.7),e).mul(smoothstep(7,.8,px).mul(.62).add(.10));g.assign(mix(g,C.edge,line));
    c.assign(select(k.equal(K.BLD),g,c));
    // landmarks: cream stone and warm roofs, so they stand out from the glass
    const lm=mix(C.stone,C.roof,smoothstep(.25,.45,n.y).mul(step(n.y,.985)).mul(.8)).mul(lit.mul(.62).add(.3));const plate2=n.y.greaterThan(.98).and(positionGeometry.y.lessThan(1.4));c.assign(select(k.equal(K.LAND),select(plate2,mix(gr,C.lane,.25),lm.mul(glow.mul(.15).add(1))),c));
    c.mulAssign(select(k.lessThan(.5).or(k.greaterThan(8.5)),q.dim,vec3(1)));const r=length(P.xz.sub(q.focus.xy));return mix(c,C.air,smoothstep(q.focus.z,q.focus.w,r))})();
  return m}
// the shadow: the same pieces laid flat on the ground, away from the sun. It only marks the picture's alpha, with the smaller value kept, so shadows that overlap don't add up; the page behind the small map shines through and makes the shade
function shade(q){const m=new T.MeshBasicNodeMaterial({fog:false,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.ZeroFactor,blendDst:T.OneFactor,blendEquationAlpha:T.MinEquation,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor}),A=attribute('aM','vec4');
  m.positionNode=Fn(()=>{const p=positionGeometry,k=floor(A.z.add(.5)),h=max(p.y,0),o=p.xz.add(U.cast.mul(h));return select(k.lessThan(.5).or(k.greaterThan(8.5)),pull(vec3(o.x,A.x.add(.2),o.y),q.lift.mul(2.6)),vec3(0,-9999,0))})();m.colorNode=vec3(0);m.opacityNode=U.night.mul(.25).add(.42);return m}
const pow3=x=>{const y=max(x,0);return y.mul(y).mul(y)};

// ---------- geometry ----------
class Buf{constructor(n=4096){this.p=new Float32Array(n*3);this.m=new Float32Array(n*4);this.i=new Uint32Array(n*3);this.n=this.k=0;this.L=[]}
  v(x,y,z,b,e,k,s){const n=this.n++;if(n*3+3>this.p.length){for(const f of['p','m']){const a=new Float32Array(this[f].length*2);a.set(this[f]);this[f]=a}}const j=3*n,q=4*n;this.p[j]=x;this.p[j+1]=y;this.p[j+2]=z;this.m[q]=b;this.m[q+1]=e;this.m[q+2]=k;this.m[q+3]=s;return n}
  t(a,b,c){if(this.k+3>this.i.length){const o=new Uint32Array(this.i.length*2);o.set(this.i);this.i=o}this.i[this.k++]=a;this.i[this.k++]=b;this.i[this.k++]=c}
  // every piece notes its size, so a far view can leave the small ones out by drawing only the first part of the list
  item(s,f){const k=this.k;f();if(this.k>k)this.L.push([s,k,this.k])}
  geo(ball){const w=this.steps(ball);for(;;){const r=w.next();if(r.done)return r.value}}
  // the same in steps of a few ms, for work beside the game
  *steps(ball=true){const g=new T.BufferGeometry(),L=this.L;let ix;if(L.length){L.sort((a,b)=>b[0]-a[0]);yield;const S=[];ix=new Uint32Array(this.k);let n=0,c=0;for(const[s,a,b]of L){for(let i=a;i<b;i++)ix[n++]=this.i[i];S.push(s,n);if((c+=b-a+20)>60000){c=0;yield}}g.userData.S=S}else ix=this.i.slice(0,this.k);yield;
    g.setAttribute('position',new T.BufferAttribute(this.p.slice(0,this.n*3),3));yield;g.setAttribute('aM',new T.BufferAttribute(this.m.slice(0,this.n*4),4));g.setIndex(new T.BufferAttribute(ix,1));if(ball){yield;const p=this.p,e=this.n*3,b=new T.Box3(),lo=b.min.set(1e9,1e9,1e9),hi=b.max.set(-1e9,-1e9,-1e9);for(let i=0;i<e;i+=3){const x=p[i],y=p[i+1],z=p[i+2];if(x<lo.x)lo.x=x;if(x>hi.x)hi.x=x;if(y<lo.y)lo.y=y;if(y>hi.y)hi.y=y;if(z<lo.z)lo.z=z;if(z>hi.z)hi.z=z}b.getBoundingSphere(g.boundingSphere=new T.Sphere());g.boundingSphere.radius+=300}return g}}
const countAt=(g,s)=>{const S=g.userData.S||[];let a=0,b=S.length/2;while(a<b){const m=a+b>>1;S[2*m]>=s?a=m+1:b=m}return a?S[2*a-1]:0};
const V2=[];const poly2=p=>{const o=[];for(let i=0;i<p.length/2;i++)o.push((V2[i]??=new T.Vector2()).set(p[2*i],p[2*i+1]));return o},earcut=p=>{try{return T.ShapeUtils.triangulateShape(poly2(p),[])}catch{return[]}};
const upTri=(B,p,a,b,c,o)=>((p[2*b+1]-p[2*a+1])*(p[2*c]-p[2*a])-(p[2*b]-p[2*a])*(p[2*c+1]-p[2*a+1])>0)?B.t(o+a,o+b,o+c):B.t(o+a,o+c,o+b);
// drops corners that lie less than tol metres off the line between their neighbours
function thin(p,tol){let o=[...p];for(let i=0;o.length>8&&i<o.length;){const n=o.length,a=(i+n-2)%n,c=(i+2)%n,dx=o[c]-o[a],dz=o[c+1]-o[a+1],l=hypot(dx,dz)||1;if(ab((o[i]-o[a])*dz-(o[i+1]-o[a+1])*dx)/l<tol)o.splice(i,2);else i+=2}return o}
const heightOf=b=>b.H||b.h||(b.fl?b.fl*3.3+.4:b.k==4?7:b.A>1300?11:b.A<22?2.6:[7.5,6.5,6.5,11,9,9,10,8,7,12,14,9][b.k]||7);
function house(B,p,h,seed,roof){const n=p.length/2;let cx=0,cz=0,S=0;for(let i=0;i<n;i++){const q=(i+1)%n,c=p[2*i]*p[2*q+1]-p[2*q]*p[2*i+1];S+=c;cx+=(p[2*i]+p[2*q])*c;cz+=(p[2*i+1]+p[2*q+1])*c}if(ab(S)<2)return;cx/=3*S;cz/=3*S;
  const y=H(cx,cz);let star=true,inr=0;for(let i=0;i<n;i++){const q=(i+1)%n,a=p[2*i]-cx,b=p[2*i+1]-cz,c=p[2*q]-cx,d=p[2*q+1]-cz,k=a*d-c*b;if(k<=0)star=false;inr+=k/(hypot(c-a,d-b)||1)/n}
  const o=B.n;for(let i=0;i<n;i++){B.v(p[2*i],-3,p[2*i+1],y,h+3,K.BLD,seed);B.v(p[2*i],h,p[2*i+1],y,0,K.BLD,seed)}
  for(let i=0;i<n;i++){const q=(i+1)%n,a=o+2*i,b=o+2*q;B.t(b,a,a+1);B.t(b,a+1,b+1)}
  if(star){const c=B.v(cx,h+(roof?mn(2.6,inr*.45):0),cz,y,mx(.5,inr),K.BLD,seed);for(let i=0;i<n;i++)B.t(c,o+2*((i+1)%n)+1,o+2*i+1)}
  else{const t=B.n;for(let i=0;i<n;i++)B.v(p[2*i],h,p[2*i+1],y,mx(1,ab(inr)),K.BLD,seed);for(const[a,b,c]of earcut(p))upTri(B,p,a,b,c,t)}}
// a ribbon along points i0..i1 of a polyline, with mitred corners
function ribbon(B,p,i0,i1,w,kind,step=0){let a=-1,b=-1,lx,lz;for(let i=i0;i<=i1;i++){const x=p[2*i],z=p[2*i+1];if(step&&i>i0&&i<i1&&hypot(x-lx,z-lz)<step)continue;lx=x;lz=z;const j=mx(i0,i-1),k=mn(i1,i+1);let ax=x-p[2*j],az=z-p[2*j+1],bx=p[2*k]-x,bz=p[2*k+1]-z;const l=hypot(ax,az)||1,m=hypot(bx,bz)||1;ax/=l;az/=l;bx/=m;bz/=m;if(i==i0){ax=bx;az=bz}if(i==i1){bx=ax;bz=az}
    let dx=ax+bx,dz=az+bz;const q=hypot(dx,dz);if(q<.1){dx=ax;dz=az}else{dx/=q;dz/=q}const mit=mn(2,1/mx(.4,dx*ax+dz*az)),an=Math.atan2(-dx,dz),y=H(x,z),c=B.v(x,w*mit,z,y,1,kind,an),d=B.v(x,w*mit,z,y,-1,kind,an);if(a>=0){B.t(b,d,c);B.t(b,c,a)}a=c;b=d}}
function area(B,p,kind){const o=B.n;if(p.length<6)return;for(let i=0;i<p.length;i+=2)B.v(p[i],0,p[i+1],H(p[i],p[i+1]),0,kind,0);for(const[a,b,c]of earcut(p))upTri(B,p,a,b,c,o)}
const roadKind=c=>c==17?K.RAIL:c<5?K.MAIN:K.LANE,walked=c=>c>9&&c!=16&&c!=17; // footpaths are left out
// ground between two corners, on the points of the game's own height map
function*ground(B,x0,z0,x1,z1,s,kind){const nx=Math.round((x1-x0)/s),nz=Math.round((z1-z0)/s),o=B.n;for(let j=0;j<=nz;j++){for(let i=0;i<=nx;i++){const x=x0+i*s,z=z0+j*s;B.v(x,0,z,H(x,z),0,kind,0)}if(j%12==11)yield}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=o+j*(nx+1)+i,d=nx+1;B.t(k,k+d,k+1);B.t(k+1,k+d,k+d+1)}}
const box=new T.Vector3();
// the light models of the landmarks (js/lm/*.js), 400 triangles each. With f they go into B, else into a mesh of their own that can grow them
function landmark(B,l,C2){let rad=0;const n0=B.n;l.far?.updateMatrixWorld(true);l.far?.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,p=g.attributes.position,y=H(l.x,l.z);back(g);for(let c=0;c<(o.isInstancedMesh?o.count:1);c++){const M=o.matrixWorld.clone();if(o.isInstancedMesh){const q=new T.Matrix4();o.getMatrixAt(c,q);M.multiply(q)}const s=B.n;
    for(let i=0;i<p.count;i++){box.fromBufferAttribute(p,i).applyMatrix4(M);B.v(box.x,box.y-y,box.z,y,99,K.LAND,0);rad=mx(rad,hypot(box.x-l.x,box.z-l.z))}const ix=g.index;for(let i=0,n=ix?ix.count:p.count;i<n;i+=3)B.t(s+(ix?ix.getX(i):i),s+(ix?ix.getX(i+1):i+1),s+(ix?ix.getX(i+2):i+2))}});for(let i=n0;C2&&i<B.n;i++)C2.push(l.x,l.z,mn(1,55/mx(30,rad)))}

// ---------- things that move: route of light, beacon, arrow, standing pins. One mesh, written anew for each picture ----------
class Fx{constructor(n=9000){const g=this.g=new T.BufferGeometry();this.p=new Float32Array(n*3);this.c=new Float32Array(n*4);this.s=new Float32Array(n*4);for(const[k,a,z]of[['position',this.p,3],['aC',this.c,4],['aS',this.s,4]])g.setAttribute(k,new T.BufferAttribute(a,z).setUsage(T.DynamicDrawUsage));this.max=n;
    const m=new T.MeshBasicNodeMaterial({transparent:true,fog:false,side:T.DoubleSide,forceSinglePass:true}),S=attribute('aS','vec4'),col=attribute('aC','vec4');m.positionNode=pull(positionGeometry,S.w);
    m.colorNode=Fn(()=>{const c=col.rgb.toVar(),u=S.x,v=S.y,k=floor(S.z.add(.5)),run=fract(u.sub(U.t.mul(.55)));c.assign(select(k.equal(1),mix(vec3(.13,.11,.18),mix(c,vec3(1,.96,.80),run.mul(run).mul(run).mul(.95)),smoothstep(.74,.60,abs(v))),c));return c})();
    m.opacityNode=Fn(()=>{const u=S.x,v=S.y,k=floor(S.z.add(.5)),run=fract(u.sub(U.t.mul(.55))),halo=pow3(abs(v).oneMinus());return col.a.mul(select(k.equal(1),smoothstep(1,.86,abs(v)).mul(.95),select(k.equal(2),halo.mul(u.oneMinus()),select(k.equal(3),smoothstep(.55,.9,abs(v)).mul(smoothstep(1,.94,abs(v))),1))))})();
    this.mesh=new T.Mesh(g,m);this.mesh.frustumCulled=false;this.mesh.renderOrder=9;this.n=0}
  v(x,y,z,c,a,u=0,v=0,k=0,b=0){const i=this.n++;if(i>=this.max)return;this.p.set([x,y,z],3*i);this.c.set([c[0],c[1],c[2],a],4*i);this.s.set([u,v,k,b],4*i)}
  // flat shaded solid triangle, a quad as two
  f(P,c,b){const[A,B,D]=P,ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=D[0]-A[0],vy=D[1]-A[1],vz=D[2]-A[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=hypot(x,y,z)||1,s=U.sun.value,q=.62+.45*mx(0,(x*s.x+y*s.y+z*s.z)/l)+.12*y/l;const k=c.map(v=>mn(1,v*q));for(const i of P.length>3?[0,1,2,0,2,3]:[0,1,2])this.v(...P[i],k,1,0,0,0,b)}
  gem(x,y,z,r,h,c,b,a=0){const P=[];for(let i=0;i<4;i++)P.push([x+Math.cos(a+i*Math.PI/2)*r,y,z+Math.sin(a+i*Math.PI/2)*r]);for(let i=0;i<4;i++){const p=P[i],q=P[(i+1)%4];this.f([q,p,[x,y+h,z]],c,b);this.f([p,q,[x,y-h,z]],c,b)}}
  // a pin: a thin stem with a gem on top. rx,rz = the crosswise direction of the picture
  pin(x,z,y0,h,r,c,b,rx,rz){const y=H(x,z)+y0,w=r*.13,d=c.map(v=>v*.55);for(const i of[0,1,2,0,2,3]){const s=i==0||i==3?-1:1,t=i>1?1:0;this.v(x+rx*w*s,y+h*t,z+rz*w*s,d,1,0,0,0,b)}this.gem(x,y+h+r,z,r,r*1.35,c,b,.6)}
  arrow(x,z,yaw,r,lift,b){const y=H(x,z)+lift,s=Math.sin(yaw),c=Math.cos(yaw),at=(a,f,h)=>[x+(a*c+f*s)*r,y+h*r,z+(f*c-a*s)*r],W1=[1.3,1.27,1.18],G=[1,.70,.48];for(const m of[1,-1]){const tip=at(0,1.15,.12),wing=at(-.82*m,-.8,.12),mid=at(0,-.35,.12),top=at(0,-.12,.62),t0=at(0,1.15,.0),w0=at(-.82*m,-.8,.0),m0=at(0,-.35,.0),F=(P,c)=>this.f(m>0?P:P.slice().reverse(),c,b);
      F([tip,wing,top].reverse(),m>0?W1:[1.05,1.02,.95]);F([wing,mid,top].reverse(),[.95,.92,.85]);F([tip,t0,w0,wing].reverse(),G);F([wing,w0,m0,mid].reverse(),G)}}
  disc(x,z,r,b){const y=H(x,z)+.5;for(let i=0;i<20;i++){const p=i/20*6.2832,q=(i+1)/20*6.2832;this.v(x,y,z,[.08,.07,.12],.72,0,0,0,b);this.v(x+Math.cos(q)*r,y,z+Math.sin(q)*r,[.08,.07,.12],.72,0,0,0,b);this.v(x+Math.cos(p)*r,y,z+Math.sin(p)*r,[.08,.07,.12],.72,0,0,0,b)}}
  ring(x,z,r,c,a,b){const y=H(x,z)+.5,N=20;for(let i=0;i<N;i++){const p=i/N*6.2832,q=(i+1)/N*6.2832;for(const[t,v]of[[p,1],[q,1],[q,0],[p,1],[q,0],[p,0]])this.v(x+Math.cos(t)*r*(v?1:.5),y,z+Math.sin(t)*r*(v?1:.5),c,a,0,v?.98:.5,3,b)}}
  beacon(x,z,u,c,rx,rz,t,b){const y=H(x,z);this.gem(x,y+(24+Math.sin(t*2)*2.2)*u,z,7*u,10*u,c,b,t*1.3);return()=>{for(const i of[0,1,2,0,2,3]){const s=i==0||i==3?-1:1,k=i>1?1:0;this.v(x+rx*9*u*s,y+k*85*u,z+rz*9*u*s,c,.8,k,s,2,b)}for(const q of[0,.5]){const f=(t*.6+q)%1;this.ring(x,z,(5+20*f)*u,c,.9*(1-f),b)}}}
  route(path,wide,wave,b,cx,cz,R,rgbc){let s=0;for(let i=0;i+1<path.length;i++){const[x,z]=path[i],[X,Z]=path[i+1],l=hypot(X-x,Z-z);if(l<.01)continue;const s0=s;s+=l;if(R&&hypot((x+X)/2-cx,(z+Z)/2-cz)>R+l/2)continue;if(this.n+18>this.max)break;const n=mx(1,mn(3,Math.ceil(l/90)));for(let q=0;q<n;q++){const a=q/n,e=(q+1)/n,x0=x+(X-x)*a,z0=z+(Z-z)*a,x1=x+(X-x)*e,z1=z+(Z-z)*e,o=wide*.35/l,ux=(X-x)*o,uz=(Z-z)*o,nx=(Z-z)/l*wide,nz=-(X-x)/l*wide,y0=H(x0,z0)+1,y1=H(x1,z1)+1;
      const E=q==0?1:0,G=q==n-1?1:0;for(const[t,v]of[[0,1],[1,1],[1,-1],[0,1],[1,-1],[0,-1]])this.v(t?x1+nx*v+ux*G:x0+nx*v-ux*E,t?y1:y0,t?z1+nz*v+uz*G:z0+nz*v-uz*E,rgbc,1,(s0+l*(t?e:a))/wave,v,1,b)}}}
  done(){this.n=mn(this.n,this.max);this.g.setDrawRange(0,this.n);for(const k in this.g.attributes){const a=this.g.attributes[k];a.clearUpdateRanges();a.addUpdateRange(0,this.n*a.itemSize);a.needsUpdate=true}this.n=0}}
const COL={food:[1,.76,.58],shop:[1,.98,.95],goal:[1,.70,.48],mark:[1,.58,.50],home:[.60,.78,1],work:[.84,.76,1],route:[1,.70,.48]};
const isFood=b=>b._food??=FOOD.test(b.pl.map(p=>p[1]).join());
const view=(scene,cam)=>{scene.matrixWorldAutoUpdate=true;cam.updateMatrixWorld()};

// ---------- the small map ----------
let R=null;const mini={RAD:180,cost:{build:0,draw:0,calls:0,tris:0}};
function*buildMini(cx,cz,tiles){const B=new Buf(65536),r=420,g0=Math.floor((cx-640)/80)*80,h0=Math.floor((cz-640)/80)*80;yield*ground(B,g0,h0,g0+1360,h0+1360,80,K.GROUND);yield;
  const pins=[],near=(x,z,m=0)=>hypot(x-cx,z-cz)<r+m;
  for(const t of tiles){for(const a of t.a)if(a.k!=7){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const p=a.p;for(let i=0;i<p.length;i+=2){x0=mn(x0,p[i]);x1=mx(x1,p[i]);z0=mn(z0,p[i+1]);z1=mx(z1,p[i+1])}if(x1<cx-r||x0>cx+r||z1<cz-r||z0>cz+r)continue;area(B,p,a.k?K.PARK:K.WATER);yield}
    for(const[k,c]of t.ch){const[a,b]=k.split(',').map(Number);if(hypot(mx(a*CH-cx,0,cx-(a+1)*CH),mx(b*CH-cz,0,cz-(b+1)*CH))>r)continue;let n=0;
      for(const[d,i0,i1]of c.r)if(!walked(d.c)){ribbon(B,d.p,i0,i1,d.w*(d.c<5?1.5:1.25),roadKind(d.c));if(++n%6==0)yield}
      for(const b of c.b)if(!b.R?.open&&near(b.cx,b.cz,40)){const h=heightOf(b);house(B,b.p,h,W.hash(b.cx,b.cz),b.A<420&&h<13);if(b.pl?.length)pins.push([b.cx,b.cz,h,isFood(b)]);if(++n%6==0)yield}}}
  for(const l of LANDMARKS)if(near(l.x,l.z,60)){landmark(B,l);yield}
  yield;return{geo:B.geo(false),pins,cx,cz}}
function startMini(){const S=mini.size=W.quality?384:256,s=mini.scene=new T.Scene();mini.q=params();mini.cam=new T.PerspectiveCamera(34,1,20,1600);mini.rt=new T.RenderTarget(S,S,{samples:4,type:T.UnsignedByteType});mini.mesh=new T.Mesh(new T.BufferGeometry(),material(mini.q));mini.mesh.frustumCulled=false;mini.sh=new T.Mesh(mini.mesh.geometry,shade(mini.q));mini.sh.frustumCulled=false;mini.sh.renderOrder=5;s.add(mini.sh);mini.fx=new Fx(W.quality?7000:3500);s.add(mini.mesh,mini.fx.mesh);s.background=new T.Color();mini.img=new ImageData(S,S)}
// the shaders of the small map are made while the city loads, on three points that nobody sees
function warmMini(){const t0=performance.now(),m=mini,g=m.mesh.geometry;for(const[k,n]of[['position',3],['aM',4]])g.setAttribute(k,new T.BufferAttribute(new Float32Array(3*n),n));g.setIndex([0,1,2]);m.fx.g.setDrawRange(0,3);light(12,0);m.busy=1;const old=R.getRenderTarget();R.setRenderTarget(m.rt);const p=R.compileAsync(m.scene,m.cam);R.setRenderTarget(old);const f=()=>m.busy=0;p.then(f,f);m.cost.first=performance.now()-t0}
function place(m,o,s){light(s.hour,s.night);m.q.dim.value.set(.72,.67,.70).multiplyScalar(1+s.night*.3);const c=m.cam,rad=m.rad=(m.rad||m.RAD)+((s.wide?290:m.RAD)-(m.rad||m.RAD))*.12,fx=-Math.sin(s.yaw),fz=-Math.cos(s.yaw),y=H(o.x,o.z),D=rad*2.75,tilt=.92;
  c.position.set(o.x+fx*rad*.22-fx*D*Math.cos(tilt),y+D*Math.sin(tilt),o.z+fz*rad*.22-fz*D*Math.cos(tilt));c.lookAt(o.x+fx*rad*.22,y,o.z+fz*rad*.22);c.updateMatrixWorld();m.q.px.value=2*Math.tan(17*Math.PI/180)/m.size;m.q.focus.value.set(o.x,o.z,rad*1.15,rad*2.1);m.scene.background.setRGB(C.air.value.x,C.air.value.y,C.air.value.z);return{c,rad,fx,fz}}
// call it every frame. o = {x,z} of the player, s = {yaw (way the camera looks), dir (way the player looks), path, goal, hour, night, wide (at the wheel)}. True when the 3D picture is on the canvas
export function drawMini(canvas,o,s){if(!R||map.on||mini.bad)return!!mini.shown;try{const t0=performance.now(),m=mini;
  // the model is made for 420 m around and made again after 110 m, a little in each frame
  let have=0;for(const t of W.mapTiles().values())if(t)have++;const off=m.at?hypot(o.x-m.at[0],o.z-m.at[1]):1e9;
  if(!m.job&&(off>110||have!=m.have)){m.have=have;m.far=off>300;m.at=[o.x,o.z];const i=v=>Math.floor(v/TILE),L=[];for(const[k,t]of W.mapTiles())if(t){const[a,b]=k.split(',').map(Number);if(a>=i(o.x-450)&&a<=i(o.x+450)&&b>=i(o.z-450)&&b<=i(o.z+450))L.push(t)}if(L.length)m.job=buildMini(o.x,o.z,L);else m.at=null}
  const fr=mn(120,t0-(m.lt||t0));m.lt=t0;if(m.job){const ms=m.shown&&!m.far?mx(1.6,mn(5,fr*.08)):mx(6,mn(m.shown?14:70,fr*.2));let r;do r=m.job.next();while(!r.done&&performance.now()-t0<ms);m.cost.build=mx(m.cost.build,performance.now()-t0);if(r.done){m.job=null;m.mesh.geometry.dispose();m.mesh.geometry=m.sh.geometry=r.value.geo;m.pins=r.value.pins;m.key='';}if(!r.done||!m.pins)return!!m.shown;return!!m.shown}
  if(!m.pins||m.busy)return!!m.shown;
  // moving: at most 15 pictures a second. Standing: only the light on the route moves, 5 a second
  const g=s.goal,key=[o.x*3|0,o.z*3|0,s.yaw*60|0,s.dir*30|0,s.path?.length,g?.x|0,g?.z|0,s.night*20|0,s.wide].join(),dt=t0-(m.t||0);if(dt<(key!=m.key?66:calm||!g?1e9:200))return true;
  m.key=key;m.t=t0;U.t.value=t0/1000%1000;const{c,rad,fx,fz}=place(m,o,s);
  const F=m.fx,u=rad/180,rx=-fz,rz=fx,late=[],P=m.pins.filter(p=>hypot(p[0]-o.x,p[1]-o.z)<rad*1.05).map(p=>[p,hypot(p[0]-c.position.x,p[1]-c.position.z)]).sort((a,b)=>a[1]-b[1]),done=[];
  for(const[p]of P){if(done.length>31)break;if(done.some(d=>hypot(d[0]-p[0],d[1]-p[1])<(p[3]?11:24)*u))continue;done.push(p);F.pin(p[0],p[1],p[2]*.9,p[3]?9*u:6*u,p[3]?4.6*u:2.6*u,p[3]?COL.food:COL.shop,3,rx,rz)}F.arrow(o.x,o.z,s.dir,23*u,8*u,60*u);
  if(s.path?.length>1)F.route(s.path,9*u,46*u,24,o.x,o.z,rad*1.5,COL.route);
  if(g){const d=hypot(g.x-o.x,g.z-o.z)||1,k=mn(1,rad*.86/d);F.beacon(o.x+(g.x-o.x)*k,o.z+(g.z-o.z)*k,u*1.5,COL.goal,rx,rz,calm?0:t0/1000,30)()}F.disc(o.x,o.z,28*u,50*u);
  F.done();const old=R.getRenderTarget(),I=R.info.render,d0=I.drawCalls,r0=I.triangles;R.setRenderTarget(m.rt);R.render(m.scene,c);R.setRenderTarget(old);m.cost.calls=I.drawCalls-(I.drawCalls>d0?d0:0);m.cost.tris=I.triangles-(I.triangles>r0?r0:0);
  m.busy=1;R.readRenderTargetPixelsAsync(m.rt,0,0,m.size,m.size).then(px=>{const S=m.size,D2=m.img.data,W4=S*4,flip=!R.backend.isWebGPUBackend;if(flip)for(let j=0;j<S;j++)D2.set(px.subarray(j*W4,j*W4+W4),(S-1-j)*W4);else D2.set(px.subarray(0,D2.length));if(canvas.width!=S)canvas.width=canvas.height=S;canvas.getContext('2d').putImageData(m.img,0,0);m.shown=1;m.busy=0;m.count=(m.count||0)+1},e=>{m.busy=0;m.bad=1;m.shown=0;console.warn('3D corner map stopped:',e.message)});
  m.cost.draw=m.cost.draw*.9+(performance.now()-t0)*.1;return!!m.shown}catch(e){console.warn('3D corner map stopped:',e);mini.bad=1;return false}}

// ---------- the big map ----------
export const map={on:false,cost:{}};
const X0=-8000,X1=12000,Z0=-10240,Z1=8160,FAR=1300,M={far:[],names:[]};
const undelta=a=>{const o=new Float32Array(a.length);let x=0,z=0;for(let i=0;i<a.length;i+=2){x+=a[i];z+=a[i+1];o[i]=x/10;o[i+1]=z/10}return o};
const HW=[5.5,5.2,4.8,4.4,3.8,3.2,2.9,2.2,2.6,2.4,1,.7,1,1.6,1,.8,2.4,1.9];
// a tile the game holds is used as it is; the others are read once more from the map data, which brings no shop names
async function tileData(k){const t=W.mapTiles().get(k);if(t)return t;const j=await fetch(`data/t_${k.replace(',','_')}.json`).then(r=>r.json());
  return{a:j.a.map(a=>({k:a[0],p:undelta(a[1])})),r:j.r.filter(r=>!(r[1]&2)).map(r=>({c:r[0],n:r[2],p:undelta(r[3]),w:HW[r[0]]})),b:(function*(){for(const b of j.b){let p=undelta(b[4]),x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,A=0;const n=p.length/2;for(let i=0;i<n;i++){const q=(i+1)%n,x=p[2*i],z=p[2*i+1];x0=mn(x0,x);x1=mx(x1,x);z0=mn(z0,z);z1=mx(z1,z);A+=x*p[2*q+1]-p[2*q]*z}if(A<0){const r=new Float32Array(p.length);for(let i=0;i<n;i++){r[2*i]=p[2*(n-1-i)];r[2*i+1]=p[2*(n-1-i)+1]}p=r}const cx=(x0+x1)/2,cz=(z0+z1)/2;if(!covers(cx,cz))yield{k:b[0],fl:b[1],h:b[2]/10,p,A:ab(A/2),cx,cz,pl:[]}}})()}}
const show=(geo,mat)=>{const m=new T.Mesh(geo,mat);m.userData.rise=0;m.userData.born=M.t;M.scene.add(m);return m};
// big things of a tile go to the far model of the whole city, the rest into a mesh of its own that is only drawn near the eye
const inT=(p,i)=>p[2*i]>X0&&p[2*i]<X1&&p[2*i+1]>Z0&&p[2*i+1]<Z1,onTable=p=>{const o=p.slice();for(let i=0;i<o.length;i+=2){o[i]=clampN(o[i],X0,X1);o[i+1]=clampN(o[i+1],Z0,Z1)}return o};
const isMain=r=>r.c<5||r.c==17,street=(o,r,size)=>{const big=isMain(r);o.item(size,()=>{const m=r.p.length/2;for(let i=0;i<m;i++){if(!inT(r.p,i))continue;let j=i;while(j+1<m&&inT(r.p,j+1))j++;if(j>i)ribbon(o,r.p,i,j,r.w*(big?1.5:1.25),roadKind(r.c),big?14:4);i=j}})};
// rivers, lakes, main roads and railway of the whole city come in one small file (tools/mapdata.py), so they stand at once
const metres=(a,i=0)=>{const o=new Float32Array(a.length-i);let x=0,z=0;for(let j=0;i<a.length;i+=2,j+=2){x+=a[i];z+=a[i+1];o[j]=x;o[j+1]=z}return o};
function*net(B){const L=[],D=M.net;for(const a of D.a){B.item(1e4,()=>area(B,onTable(metres(a)),K.WATER));yield}let n=0;for(const a of D.r){const r={c:a[0],n:a[1],p:metres(a,2),w:HW[a[0]]};street(B,r,r.c<4?5e3:3e3);if(r.n)L.push(r);if(++n%12==0)yield}yield*nameRoads(L)}
// a street name stands in the middle of its longest pieces
function*nameRoads(R,k){const names=new Map();let n=0;for(const r of R){let l=0;for(let i=2;i<r.p.length;i+=2)l+=hypot(r.p[i]-r.p[i-2],r.p[i+1]-r.p[i-1]);const e=names.get(r.n)||names.set(r.n,[]).get(r.n);e.push([l,r]);if(++n%40==0)yield}
  for(const[n,L]of names){L.sort((a,b)=>b[0]-a[0]);for(const[l,r]of L.slice(0,k?3:9)){if(l<45)break;const i=mn(r.p.length/2-2,(r.p.length/2-1)/2|0);let d=0,j=0;for(;j<r.p.length/2-2;j++){d+=hypot(r.p[2*j+2]-r.p[2*j],r.p[2*j+3]-r.p[2*j+1]);if(d>l/2)break}const x=(r.p[2*j]+r.p[2*j+2])/2,z=(r.p[2*j+1]+r.p[2*j+3])/2,e=hypot(r.p[2*j+2]-r.p[2*j],r.p[2*j+3]-r.p[2*j+1])||1;M.names.push({k,n,x,z,dx:(r.p[2*j+2]-r.p[2*j])/e,dz:(r.p[2*j+3]-r.p[2*j+1])/e,l,c:r.c})}}yield}
function*addTile(k,t,B,wantBig,wantSmall){const small=new Buf(wantSmall?32768:8),q=W.quality;let n=0;const go=()=>++n%25==0;
  if(wantSmall)for(const a of t.a)if(a.k==1&&a.p.length>7){small.item(60,()=>area(small,onTable(a.p),K.PARK));yield}
  const L=[];for(const r of t.r){if(walked(r.c)||isMain(r))continue;if(wantSmall)street(small,r,r.c==5?90:r.c<7?26:12);if(r.n&&wantBig)L.push(r);if(go())yield}yield*nameRoads(L,k);
  for(const b of t.b){if(b.R?.open)continue;const h=heightOf(b),big=b.A>(q?FAR:3*FAR)||h>(q?26:40),o=big?B:small,s=Math.sqrt(b.A)*.5+h*.8;if(big?wantBig:wantSmall)o.item(s,()=>house(o,big&&b.p.length>12?thin(b.p,q?2.2:5):b.p,h,W.hash(b.cx,b.cz),b.A<420&&h<13));if(go())yield}
  if(!small.k)return null;yield;const geo=yield*small.steps();yield;return geo}
function startBig(){M.t=0;const s=M.scene=new T.Scene();M.q=params();M.mat=material(M.q);M.cam=new T.PerspectiveCamera(38,1,10,90000);s.background=new T.Color();M.fx=new Fx(W.quality?16000:9000);s.add(M.fx.mesh);
  M.jobs=(function*(){let B=new Buf(20000);yield*ground(B,X0,Z0,X1,Z1,W.quality?160:320,K.GROUND);// the sides of the table
      const e=[];for(let x=X0;x<X1;x+=400)e.push([x,Z0]);for(let z=Z0;z<Z1;z+=400)e.push([X1,z]);for(let x=X1;x>X0;x-=400)e.push([x,Z1]);for(let z=Z1;z>Z0;z-=400)e.push([X0,z]);const o=B.n;for(const[x,z]of e){B.v(x,0,z,H(x,z),0,K.SLAB,0);B.v(x,-420,z,0,1,K.SLAB,0)}e.forEach((_,i)=>{const a=o+2*i,b=o+2*((i+1)%e.length);B.t(b,b+1,a+1);B.t(b,a+1,a)});M.land=show(B.geo(),M.mat);M.land.userData.rise=1;yield;
      const roads=function*(){const B=new Buf(65536);yield*net(B);yield;if(B.k)M.far.push(show(yield*B.steps(),M.mat));M.netUp=1;yield};if(M.net)yield*roads();
      B=new Buf(24000);const c=[];for(const l of LANDMARKS){landmark(B,l,c);yield}const g=yield*B.steps();g.setAttribute('aC',new T.Float32BufferAttribute(c,3));yield;M.lm=show(g,material(M.q,true));if(!M.netUp){while(!M.net)yield 1;yield*roads()}})();
  fetch('data/net.json').then(r=>r.json()).catch(e=>(console.warn('3D map, roads:',e.message),{a:[],r:[]})).then(j=>M.net=j);
  M.pass=pass(s,M.cam,{samples:4,type:T.UnsignedByteType});M.post=new T.RenderPipeline(R,Fn(()=>{const k=uv().sub(.5).mul(vec2(1.25,1.1)),c=M.pass.rgb;return vec4(c.mul(smoothstep(.15,.95,dot(k,k).mul(2)).mul(.5).oneMinus()),1)})());M.post.outputColorTransform=false}
// the hills of js/karst.js, once the game has made them
function hills(){const k=M.src?.getObjectByName('karst far');if(!k||M.hill)return;const g=new T.BufferGeometry(),p=k.geometry.attributes.position,n=p.count,m=new Float32Array(n*4),ix=new Uint32Array(k.geometry.index.count);for(let i=0;i<n;i++)m[4*i+2]=K.HILL;for(const[at,a]of k.userData.part.values())ix.set(a,at);g.setAttribute('position',p);g.setAttribute('aM',new T.BufferAttribute(m,4));g.setIndex(new T.BufferAttribute(ix,1));M.hill=show(g,M.mat);M.hill.userData.rise=1}

const tv=new T.Vector3(),el=(t,c)=>{const e=document.createElement(t);e.className=c;return e};
// el = the element the map is seen through (it gets the pointer). o = {x,z,dir,scene,areas,resize()} and functions asked again for each picture: goal(), sel(), path(), mover(), pins() [{x,z,n,c}],
// shops(x,z,r) [{x,z,h,f,n}], keep() rectangles the page covers, pad() [right,down] pixels from the middle of the screen to the middle of the free part, tap(x,y), turn(yaw), touched()
map.init=r=>{R=r;try{startMini();warmMini()}catch(e){console.warn('3D corner map:',e);mini.bad=1}};
// optional, once, while the game runs: lays out the table and has its shaders made beside the game, so the first opening is smooth
map.prepare=async()=>{if(!R||M.scene||M.bad)return;try{const at=mini.at||[0,0],rest=()=>new Promise(r=>setTimeout(r,30));startBig();M.to={x:at[0],z:at[1]};tileList();while(M.jobs){advance(2.5);await rest()}
  const rt=R.getRenderTarget(),mr=R.getMRT();if(!map.on){M.pass.renderTarget.samples=4;R.setRenderTarget(M.pass.renderTarget);R.setMRT(null);const p=R.compileAsync(M.scene,M.cam);R.setRenderTarget(rt);R.setMRT(mr);await p}
  // then the rest of the city, a little in every other frame; it waits while the map is open, which does the same work itself
  while(map.on||!work(2.5))await rest()}catch(e){console.warn('3D map, preparing:',e.message)}};
map.open=(box,o)=>{if(!R||M.bad)return false;try{const first=!M.scene;M.src=o.scene;M.t=0;if(first)startBig();M.o=o;M.el=box;map.on=true;document.body.classList.add('m3d');box.tabIndex=0;box.setAttribute('role','application');box.setAttribute('aria-label','Map of Ipoh. Arrow keys move, plus and minus zoom, Q and E turn, N puts north on top, Enter picks the middle.');M.lab=el('div','m3l');M.lab.setAttribute('aria-hidden','true');box.append(M.lab);M.pool=[];M.set=[];M.setT=0;M.told=9;
  M.now={x:o.x,z:o.z,y:H(o.x,o.z),d:1500,yaw:0,tilt:TILT,px:0,py:0};M.to={x:o.x,z:o.z,d:1500};M.hold=M.glide=M.fly=null;M.keys={};M.ptr=new Map();M.stat={n:0,ms:0,max:0};for(const m of M.scene.children)if(m.userData.born!==undefined&&m!==M.land&&m!==M.hill){m.userData.born=0;m.userData.rise=0}
  R.setPixelRatio(mn(devicePixelRatio,W.quality?1.5:1,Math.sqrt((W.quality?2.6e6:1.2e6)/(innerWidth*innerHeight))));R.setSize(innerWidth,innerHeight,false);hook(box);lens();pose();return true}catch(e){console.warn('3D map stopped:',e);M.bad=1;map.close();return false}};
// closing gives the memory of the graphics card back; the lists stay, so the next opening only copies them again. Phones drop the small houses too
map.close=()=>{if(!map.on)return;map.on=false;document.body.classList.remove('m3d');M.lab?.remove();M.off?.();M.o?.resize?.();try{for(const m of M.scene.children)if(m.isMesh&&m!==M.hill)m.geometry.dispose();M.pass.renderTarget.dispose();if(!W.quality)for(const t of M.list||[])if(t.m){M.scene.remove(t.m);t.m=null;t.small=0}}catch(e){console.warn('3D map, closing:',e.message)}};

// ---------- the eye. now = {x,z,y of the point in the middle, d distance, yaw, tilt, px,py shift of the middle on the screen} ----------
const TILT=.95,LOW=.55,HIGH=1.5,NEAR=170,wide=()=>24000/mn(1,innerWidth/innerHeight*.9),turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
function lens(){const n=M.now,c=M.cam;c.aspect=innerWidth/innerHeight;c.near=n.d*.02;c.far=n.d*3+26000;c.setViewOffset(innerWidth,innerHeight,-n.px,-n.py,innerWidth,innerHeight)}
function pose(){const n=M.now,c=M.cam,ct=Math.cos(n.tilt)*n.d;c.position.set(n.x+Math.sin(n.yaw)*ct,n.y+Math.sin(n.tilt)*n.d,n.z+Math.cos(n.yaw)*ct);c.position.y=mx(c.position.y,H(c.position.x,c.position.z)+n.d*.12);c.lookAt(n.x,n.y,n.z);c.updateMatrixWorld()}
// where the line of sight through a point of the screen meets the height y; above the horizon it still answers, far out
function hitAt(sx,sy,y){const o=M.cam.position;tv.set(sx/innerWidth*2-1,1-sy/innerHeight*2,.5).unproject(M.cam).sub(o).normalize();const t=(y-o.y)/mn(tv.y,-.06);return[o.x+tv.x*t,o.z+tv.z*t]}
// every gesture is one idea: a point of the ground is held under a point of the screen
const grab=(sx,sy)=>{const g=ground2(sx,sy);if(g)return{...g,y:H(g.x,g.z),sx,sy};const[x,z]=hitAt(sx,sy,M.now.y);return{x,z,y:M.now.y,sx,sy}};
function edges(){const n=M.now,m=mn(9000,n.d*.4),x=clampN(n.x,X0+m,X1-m),z=clampN(n.z,Z0+m,Z1-m),out=x!=n.x||z!=n.z;n.x=x;n.z=z;return out}
function hold(h){const n=M.now;for(let i=0;i<4;i++){pose();const[x,z]=hitAt(h.sx,h.sy,h.y),a=h.x-x,b=h.z-z;n.x+=a;n.z+=b;if(ab(a)+ab(b)<n.d*1e-5)break}if(edges()){pose();[h.x,h.z]=hitAt(h.sx,h.sy,h.y)}} // at the edge of the table the finger slides on
map.flyTo=(x,z,d,v={})=>{if(!M.now)return;const n=M.now,far=hypot(x-n.x,z-n.z),yaw=v.yaw??n.yaw,p=M.o.pad?.()||[0,0];d=clampN(d||mn(n.d,900),NEAR,wide());M.hold=M.glide=null;Object.assign(M.to,{x,z,d});M.fly={a:{...n},b:{x,z,d,yaw:n.yaw+turn(yaw-n.yaw),tilt:v.tilt??n.tilt,px:p[0],py:p[1]},t:0,T:calm?.01:v.T||clampN(.45+far/9000,.45,1.4),up:mx(0,far-n.d*1.2)*.45}};
// all points in the free part of the screen
map.fit=(P,v={})=>{const n=M.now,k={...n},xs=P.map(p=>p.x),zs=P.map(p=>p.z),x=(mn(...xs)+mx(...xs))/2,z=(mn(...zs)+mx(...zs))/2,p=M.o.pad?.()||[0,0],K=M.o.keep?.()||[],w=innerWidth,h=innerHeight;Object.assign(n,{x,z,y:H(x,z),yaw:v.yaw??n.yaw,tilt:TILT,px:p[0],py:p[1],d:v.min||620});
  for(;n.d<wide();n.d*=1.12){lens();pose();if(P.every(q=>{tv.set(q.x,H(q.x,q.z),q.z).project(M.cam);const a=(tv.x*.5+.5)*w,b=(.5-tv.y*.5)*h;return a>30&&a<w-30&&b>50&&b<h-20&&!K.some(r=>a>r.x-24&&a<r.x+r.width+24&&b>r.y-14&&b<r.y+r.height+46)}))break}if(n.d>=wide()&&P.length<2)n.d=v.min||900;const d=n.d,yaw=n.yaw; // one place that hides behind a button is no reason to show all of Perak
  Object.assign(n,k);if(v.jump)Object.assign(n,{x,z,y:H(x,z),d:calm?d:d*1.5,yaw,px:p[0],py:p[1]});lens();pose();map.flyTo(x,z,d,{yaw,tilt:TILT,...v})};
map.north=()=>map.flyTo(M.now.x,M.now.z,M.now.d,{yaw:0,tilt:TILT,T:.4});
map.zoom=f=>zoomAt(f,innerWidth/2+M.now.px,innerHeight/2+M.now.py);
function zoomAt(f,sx,sy){M.fly=null;M.glide=null;const n=M.now,h=M.hold;M.to.d=clampN((h?.zoom?M.to.d:n.d)*f,NEAR,wide());if(!h||!h.zoom||hypot(h.sx-sx,h.sy-sy)>3)M.hold=grab(sx,sy);M.hold.zoom=1}
function hook(box){FAME=[...LANDMARKS].sort((a,b)=>rank(a)-rank(b));const L=[],on=(t,n,f,o)=>{t.addEventListener(n,f,o);L.push(()=>t.removeEventListener(n,f,o))},P=M.ptr,n=M.now;let g=null,tap=0,last=null; // g = the gesture that runs: 'wait', 'move', 'turn', 'two'
  const mid=()=>{const[a,b]=[...P.values()];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,l:hypot(a.x-b.x,a.y-b.y)||1,a:Math.atan2(b.y-a.y,b.x-a.x)}},stop=()=>{M.fly=M.glide=null;M.o.touched?.()};
  const two=()=>{const m=mid();g={k:'two',m,d:n.d,yaw:n.yaw,tilt:n.tilt,mode:'',from:[...P.values()].map(p=>[p.x,p.y])};M.hold=grab(m.x,m.y);M.to.d=n.d};
  on(box,'contextmenu',e=>e.preventDefault());
  on(box,'pointerdown',e=>{if(e.target!==box)return;try{box.setPointerCapture(e.pointerId)}catch{}P.set(e.pointerId,{x:e.clientX,y:e.clientY});stop();if(P.size>2)return;if(P.size==2){clearTimeout(tap);last=null;return two()}
    const h=M.hold=grab(e.clientX,e.clientY);M.to.d=n.d;g={k:e.button==2||e.button==1||e.ctrlKey||e.shiftKey?'turn':'wait',x:e.clientX,y:e.clientY,h,v:[[e.timeStamp,e.clientX,e.clientY]],slack:e.pointerType=='mouse'?4:9};if(g.k=='turn')M.hold=null});
  on(box,'pointermove',e=>{const p=P.get(e.pointerId);if(!p||!g)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
    if(g.k=='turn'){n.yaw-=dx*.005;n.tilt=clampN(n.tilt+dy*.004,LOW,HIGH);return}
    if(g.k=='two'){if(P.size!=2)return;const m=mid(),[a,b]=[...P.values()],F=g.from,dl=m.l/g.m.l,da=turn(m.a-g.m.a);if(!g.mode){const ay=a.y-F[0][1],by=b.y-F[1][1];if(ay*by>0&&mn(ab(ay),ab(by))>14&&ab(a.x-F[0][0])+ab(b.x-F[1][0])<mn(ab(ay),ab(by))&&ab(dl-1)<.07)g.mode='tilt';else if(ab(dl-1)>.07||ab(da)>.12||hypot(m.x-g.m.x,m.y-g.m.y)>16)g.mode='zoom';else return;if(g.mode=='tilt')M.hold=null}
      if(g.mode=='tilt'){n.tilt=clampN(g.tilt+(m.y-g.m.y)*.006,LOW,HIGH);return}
      n.d=M.to.d=clampN(g.d/dl,NEAR,wide());if(!g.spin&&ab(da)>.16)g.spin=da;if(g.spin)n.yaw=g.yaw+da-g.spin;const h=M.hold;if(h){h.sx=m.x;h.sy=m.y}return}
    if(g.k=='wait'){if(hypot(p.x-g.x,p.y-g.y)<g.slack)return;g.k='move'}
    M.hold=g.h;g.h.sx=p.x;g.h.sy=p.y;g.v.push([e.timeStamp,p.x,p.y]);if(g.v.length>9)g.v.shift()});
  const up=e=>{if(!P.delete(e.pointerId)||!g)return;if(P.size==2)return two();if(P.size==1){const[q]=[...P.values()];const h=grab(q.x,q.y);M.hold=h;g={k:'move',x:q.x,y:q.y,h,v:[[e.timeStamp,q.x,q.y]],slack:0};return}const was=g;g=null;
    if(was.k=='move'&&e.type=='pointerup'&&!calm){const V=was.v.filter(v=>e.timeStamp-v[0]<110),a=V[0],b=V.at(-1),dt=a&&b&&(b[0]-a[0])/1000;if(dt>.012&&e.timeStamp-b[0]<60){let x=(b[1]-a[1])/dt,y=(b[2]-a[2])/dt;const l=hypot(x,y),k=mn(1,2600/(l||1));if(l>90){M.glide={x:x*k,y:y*k};return}}}
    M.hold=null;if(e.type!='pointerup'||was.k!='wait')return;const x=e.clientX,y=e.clientY,t=e.timeStamp;if(last&&t-last[0]<330&&hypot(x-last[1],y-last[2])<34){clearTimeout(tap);last=null;zoomAt(.42,x,y);return}last=[t,x,y];tap=setTimeout(()=>map.on&&M.o.tap?.(x,y),250)};on(box,'pointerup',up);on(box,'pointercancel',up);
  on(box,'wheel',e=>{e.preventDefault();M.o.touched?.();zoomAt(Math.exp(clampN(e.deltaY*(e.deltaMode?30:1),-240,240)*(e.ctrlKey?.008:.0022)),e.clientX,e.clientY)},{passive:false});
  const typing=e=>/INPUT|TEXTAREA/.test(e.target.tagName);on(window,'keydown',e=>{if(typing(e)||e.ctrlKey||e.metaKey||e.altKey)return;if(/^Arrow|^Key[QERF]$|^(Equal|Minus|NumpadAdd|NumpadSubtract)$/.test(e.code)){M.keys[e.code]=1;M.fly=M.glide=M.hold=null;M.to.d=n.d;M.o.touched?.();e.preventDefault()}else if(e.code=='KeyN')map.north();else if(e.code=='Enter'&&e.target===box)M.o.tap?.(innerWidth/2+n.px,innerHeight/2+n.py)});on(window,'keyup',e=>delete M.keys[e.code]);on(window,'blur',()=>M.keys={});
  M.steer=dt=>{const k=M.keys,a=(k.ArrowRight?1:0)-(k.ArrowLeft?1:0),b=(k.ArrowDown?1:0)-(k.ArrowUp?1:0),z=(k.Minus||k.NumpadSubtract?1:0)-(k.Equal||k.NumpadAdd?1:0),r=(k.KeyE?1:0)-(k.KeyQ?1:0),t=(k.KeyR?1:0)-(k.KeyF?1:0);
    if(a||b){const s=n.d*M.q.px.value*dt*760,c=Math.cos(n.yaw),q=Math.sin(n.yaw);n.x+=(a*c+b*q)*s;n.z+=(b*c-a*q)*s}if(z)M.to.d=n.d=clampN(n.d*Math.exp(z*dt*1.6),NEAR,wide());n.yaw+=r*dt*1.2;n.tilt=clampN(n.tilt+t*dt*.8,LOW,HIGH)};M.off=()=>{clearTimeout(tap);for(const f of L)f()}}
// what a finger means: a sign first, then the head of a shop pin
map.hit=(x,y)=>{let best=null,m=1e9;for(const s of M.set)if(s.X!==undefined&&s.k!='s'){const d=hypot(mx(0,ab(x-s.X)-s.hw),mx(0,ab(y-s.Y-s.cy)-s.hh))+(s.k=='a'?4:0);if(d<13&&d<m){m=d;best=s}}if(best)return best;m=26;for(const p of M.near||[]){tv.set(p.x,H(p.x,p.z)+p.h*M.q.tall.value+(p.r||0)*2,p.z).project(M.cam);const d=hypot((tv.x*.5+.5)*innerWidth-x,(.5-tv.y*.5)*innerHeight-y);if(tv.z<1&&d<m){m=d;best={k:'f',t:p.n,x:p.x,z:p.z,p}}}return best};
// where a point of the screen touches the ground
function ground2(x,y){const c=M.cam,o=c.position;tv.set(x/innerWidth*2-1,1-y/innerHeight*2,.5).unproject(c).sub(o).normalize();if(tv.y>-.01&&o.y>1500)return null;let a=0,b=0;const st=M.now.d/40;for(let i=1;i<240;i++){b=i*st;if(o.y+tv.y*b<H(o.x+tv.x*b,o.z+tv.z*b)){for(let j=0;j<12;j++){const m=(a+b)/2;if(o.y+tv.y*m<H(o.x+tv.x*m,o.z+tv.z*m))b=m;else a=m}const q={x:o.x+tv.x*b,z:o.z+tv.z*b};return q.x>X0&&q.x<X1&&q.z>Z0&&q.z<Z1?q:null}a=b}return null}
map.at=ground2;map.names=()=>M.names;map.px=(x,z)=>{tv.set(x,H(x,z),z).project(M.cam);return[(tv.x*.5+.5)*innerWidth,(.5-tv.y*.5)*innerHeight]};

// tiles near the middle of the picture come first
// how far from the middle small houses and big buildings are wanted: phones fetch only what is looked at
const nearby=()=>W.quality?5000:2500,reach=()=>mx(W.quality?6000:2500,map.on?W.quality?M.now.d*1.6:mn(M.now.d*1.2,6000):0),tileList=()=>M.have??=(fetch('data/tiles.json').then(r=>r.json()).then(l=>M.have=new Set(l.map(t=>t.join()))),new Set());
const advance=ms=>{const t0=performance.now();while(M.jobs&&performance.now()-t0<ms){const a=performance.now();const r=M.jobs.next();if(r.done)M.jobs=null;else if(r.value)break;M.long=mx(M.long||0,performance.now()-a)}},flush=function*(){const B=M.B;M.B=null;if(B?.k)M.far.push(show(yield*B.steps(),M.mat))};
// works for ms at most and tells when nothing is left to do
function work(ms){const t0=performance.now();hills();if(!M.have.size){advance(ms);return false}do{if(!M.jobs){const N=nearby(),far=reach(),L=M.list??=[...M.have].map(k=>{const[a,b]=k.split(',').map(Number);return{k,x:(a+.5)*TILE,z:(b+.5)*TILE,big:0,small:0}});let best=null,bd=1e9;for(const t of L){t.d=hypot(t.x-M.to.x,t.z-M.to.z);if(t.m&&t.d>N*1.8){t.m.geometry.dispose();M.scene.remove(t.m);t.m=null;t.small=0}if(t.wait||(t.big||t.d>far)&&(t.small||t.d>N))continue;if(t.d<bd){bd=t.d;best=t}}
      if(best&&L.filter(t=>t.wait).length<3){const t=best;t.wait=1;tileData(t.k).then(d=>t.data=d,()=>{t.big=t.small=1;t.wait=0})}
      const t=L.filter(t=>t.data).sort((a,b)=>a.d-b.d)[0];if(!t){if(M.B&&!L.some(t=>!t.big&&t.d<far)){M.jobs=flush();continue}return!best&&!L.some(t=>t.wait)}
      const B=M.B??=new Buf(65536),nb=!t.big,ns=!t.small&&t.d<=N;M.jobs=(function*(){const g=yield*addTile(t.k,t.data,B,nb,ns);if(g){t.m=show(g,M.mat);t.m.visible=false;t.m.userData.tile=1}t.big=1;if(ns)t.small=1;t.data=null;t.wait=0;yield;if(nb){const n=M.nB=(M.nB||0)+1;if(n==2||n==8||n%24==0)yield*flush()}})()}
    advance(ms-(performance.now()-t0))}while(performance.now()-t0<ms);return false}
// which tiles show their small houses, and from which size on: near the eye all of them, further out only what covers some pixels, and never more than the budget
function detail(){const c=M.cam.position,T0=[],q=W.quality,far=t=>hypot(mx(0,ab(t.x-c.x)-TILE/2),mx(0,ab(t.z-c.z)-TILE/2),c.y*.8);let sum=0;for(const m of M.scene.children)if(m.isMesh&&m!==M.fx.mesh&&!m.userData.tile)sum+=m.geometry.index.count/3;const cap=q?400e3:150e3;for(const t of M.list||[])if(t.m){t.e=far(t);t.m.visible=false;if(t.e<7000)T0.push(t)}
  T0.sort((a,b)=>a.e-b.e);let k=M.q.px.value*(q?1.6:2.4)/mx(1,M.q.tall.value*.45);for(let i=0;i<9;i++,k*=1.45){let s=0;for(const t of T0){t.n=countAt(t.m.geometry,t.e*k);s+=t.n/3}if(sum+s<cap)break}
  let n=0;for(const t of T0)if(t.n>60&&n<20){n++;sum+=t.n/3;t.m.visible=true;t.m.geometry.setDrawRange(0,t.n)}}

// ---------- names: signs in the page, placed on the model for every picture, so they stay sharp ----------
const TC=document.createElement('canvas').getContext('2d'),TW=new Map(),textW=(k,t)=>{k=k[0];let w=TW.get(k+t);if(w===undefined){TC.font=$c([0," 'Red Hat Display',sans-serif"],k=='a'?touchy()?'500 16px':'500 19px':k=='s'?'400 14px':k=='f'?'400 13px':'400 15px');w=TC.measureText(t).width+t.length*(k=='a'?1.9:.4);TW.set(k+t,w)}return w};
// the places everybody knows get their name first
const KNOWN='station concubine clock townhall pasarbesar gerbangroof mosque parade keklok peraktong sampohtong majestic kongheng hanchin littleindia seeni panglima convention stadium station18 hospital weil'.split(' '),rank=l=>{const i=KNOWN.indexOf(l.id);return i<0?99:i};let FAME=[];
function choose(){const w=innerWidth,h=innerHeight,c=M.cam,o=M.o,put=[],out=[],n=M.now,big=n.d<2600,q=(x,z,up)=>{tv.set(x,H(x,z)+up,z).project(c);return tv.z<1&&ab(tv.x)<.98&&ab(tv.y)<.96?[(tv.x*.5+.5)*w,(.5-tv.y*.5)*h]:null},phone=touchy();
  // boxes measured with the real font; what the page covers is taken, so no two names touch and none hides behind a button
  for(const r of o.keep?.()||[])put.push([r.x+r.width/2,r.y+r.height/2,r.width/2+4,r.height/2+4]);
  const add=(k,t,x,z,up,size,extra)=>{const s=q(x,z,up);if(!s)return;let hw=textW(k,t)/2+(k=='a'||k[0]=='f'?5:13),hh=size*.8+3;const cy=k=='s'?0:-size*.8-3,Y=s[1]+cy,hw0=hw,hh0=hh;if(extra?.dx!==undefined){const e=q(x+extra.dx*n.d*.02,z+extra.dz*n.d*.02,up);if(!e)return;const l=hypot(e[0]-s[0],e[1]-s[1])||1,a=ab(e[0]-s[0])/l,b=ab(e[1]-s[1])/l;[hw,hh]=[hw*a+hh*b,hw*b+hh*a]}if(s[0]-hw<2||s[0]+hw>w-2||Y+hh>h||Y-hh<0||put.some(p=>ab(p[0]-s[0])<p[2]+hw+3&&ab(p[1]-Y)<p[3]+hh+3))return;put.push([s[0],Y,hw,hh]);out.push({id:k+t+(x|0),k,t,x,z,up,hw:hw0,hh:hh0,cy,...extra})};
  const lm=M.q.big.value;for(const p of o.pins?.()||[])add('p',p.n,p.x,p.z,(p.up||42)*n.d/900,16,{ref:p});for(const p of[o,o.goal?.(),o.sel?.()])if(p){const s=q(p.x,p.z,0);if(s)put.push([s[0],s[1],20,14])}
  if(n.d>1100)for(const[t,a]of Object.entries(o.areas||{}))add('a',t,a[0],a[1],n.d*.045,phone?16:19);
  if(n.d<4600&&!o.only){const cap=phone?10:n.d>2600?14:22;for(const l of FAME)if(hypot(l.x-n.x,l.z-n.z)<n.d*.9&&out.length<cap)add('l',l.name.replace(/ \(.*/,''),l.x,l.z,(l.labelY||20)*mn(lm,2)+n.d*.02,15,{ref:l})}
  if(n.d<5200){const L=[];for(const s of M.names){const d=hypot(s.x-n.x,s.z-n.z);if(d<n.d*.75&&(s.c<5||n.d<1900&&s.c<8||n.d<900))L.push([d*(s.c<5?.35:s.c<7?.8:1.3)-s.l*.3,s])}L.sort((a,b)=>a[0]-b[0]);const once=new Map();let k=0;for(const[,s]of L){if(k>(phone?6:13))break;if(once.has(s.n)&&hypot(once.get(s.n).x-s.x,once.get(s.n).z-s.z)<n.d*.6)continue;const m=out.length;add('s',s.n,s.x,s.z,2,14,{dx:s.dx,dz:s.dz});if(out.length>m){once.set(s.n,s);k++}}}
  if(n.d<(o.only?1500:620))for(const p of M.near||[])if(out.length<(phone?26:46))add(p.f?'f':'f w',p.n,p.x,p.z,p.h+(p.r||4)*2.6,13,{p});
  M.set=out;const have=new Map(M.pool.filter(e=>e.id).map(e=>[e.id,e])),keep=new Set(out.map(o=>o.id));for(const e of M.pool)if(e.id&&!keep.has(e.id)){e.id='';e.el.classList.remove('on')}
  for(const s of out){let e=have.get(s.id);if(!e||!e.id){e=M.pool.find(e=>!e.id);if(!e){e={el:el('span','')};M.lab.append(e.el);M.pool.push(e)}e.id=s.id;e.el.className='m3-'+s.k;e.el.textContent=s.t;requestAnimationFrame(()=>e.id&&e.el.classList.add('on'))}s.e=e}}
const touchy=()=>innerWidth<760;
function placeNames(){const w=innerWidth,h=innerHeight,c=M.cam;for(const s of M.set){if(!s.e)continue;const y=H(s.x,s.z);tv.set(s.x,y+s.up,s.z).project(c);const X=(tv.x*.5+.5)*w,Y=(.5-tv.y*.5)*h,vis=tv.z<1;let t= $t`translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0)`;if(s.dx!==undefined){const L=20*M.now.d/900;tv.set(s.x+s.dx*L,y+s.up,s.z+s.dz*L).project(c);let a=Math.atan2((.5-tv.y*.5)*h-Y,(tv.x*.5+.5)*w-X);if(ab(a)>Math.PI/2)a+=Math.PI;t+= $t` rotate(${a.toFixed(3)}rad)`}else{tv.set(s.x,y,s.z).project(c);s.e.el.style.setProperty('--h',$c([0,"px"],clampN((.5-tv.y*.5)*h-Y,0,90).toFixed(0)))}s.X=vis?X:undefined;s.Y=Y;s.e.el.style.transform=vis?t:'translate3d(-999px,0,0)'}}
// shops and food near the middle
function shops(){const n=M.now;M.near=n.d<(M.o.only?6000:1700)?M.o.shops?.(n.x,n.z,mn(n.d*.62,1600),W.quality?110:60)||[]:[]}

// one picture. Returns false when the map was closed meanwhile
map.frame=(dt,s)=>{if(!M.el?.isConnected){map.close();return false}try{const t0=performance.now(),n=M.now,g=M.to,o=M.o;M.t+=dt;tileList();work(M.netUp?clampN(dt*200,M.t<1.6?4:7,30):clampN(dt*300,12,40));
  if(R.domElement.clientWidth&&M.w!=innerWidth+'x'+innerHeight){M.w=innerWidth+'x'+innerHeight;R.setSize(innerWidth,innerHeight,false)}
  M.steer(dt);if(M.fly){const f=M.fly,a=f.a,b=f.b;f.t+=dt/f.T;const e=smooth(f.t);for(const k of['x','z','yaw','tilt','px','py'])n[k]=a[k]+(b[k]-a[k])*e;n.d=a.d*(b.d/a.d)**e+f.up*Math.sin(Math.PI*clampN(f.t,0,1))**2;n.y+=(H(n.x,n.z)-n.y)*(1-Math.exp(-dt*6));if(f.t>=1){M.fly=null;n.y=H(n.x,n.z)}}
  else if(M.hold){const h=M.hold,G=M.glide;if(h.zoom){n.d*=(g.d/n.d)**(calm?1:1-Math.exp(-dt*13));if(ab(Math.log(n.d/g.d))<.003){n.d=g.d;M.hold=null}}if(G){h.sx+=G.x*dt;h.sy+=G.y*dt;const k=Math.exp(-dt*6.5);G.x*=k;G.y*=k;if(hypot(G.x,G.y)<14)M.glide=M.hold=null}lens();hold(h)}
  else edges();g.x=n.x;g.z=n.z;const c=M.cam;lens();pose();if(ab(n.yaw-M.told)>.004){M.told=n.yaw;o.turn?.(n.yaw)}
  U.t.value=(calm?0:performance.now()/1000)%1000;light(s.hour,s.night);M.scene.background.setRGB(C.air.value.x*.55,C.air.value.y*.55,C.air.value.z*.55);const q=M.q;q.px.value=2*Math.tan(19*Math.PI/180)/innerHeight;q.tall.value=mx(1,(n.d/1300)**.7);q.big.value=mx(1,(n.d/1700)**.75);q.lift.value=2+n.d*.001;q.focus.value.set(n.x,n.z,n.d*2.2+3000,n.d*5+14000);
  for(const m of M.scene.children)if(m.userData.born!==undefined&&m.userData.rise<1)m.userData.rise=calm?1:ease((M.t-m.userData.born-.15)/1.1);
  if(!(M.setT>M.t)){M.setT=M.t+.22;detail();shops();choose()}
  const u=n.d/900,F=M.fx,rx=Math.cos(n.yaw),rz=-Math.sin(n.yaw),pu=x=>x*u*.8,late=[],b=30+n.d*.03;for(const p of M.near||[]){p.r=(p.f||o.only?4.4:2.6)*mx(.5,u);F.pin(p.x,p.z,p.h*q.tall.value,p.r*1.6,p.r,p.f?COL.food:COL.shop,2,rx,rz)}
  F.arrow(o.x,o.z,o.dir||0,pu(24),pu(9),b*2);for(const p of o.pins?.()||[])if(!p.goal)F.pin(p.x,p.z,0,pu(26),pu(8),p.c||COL.home,b,rx,rz);const G=o.goal?.(),Q=o.sel?.();if(G&&!Q)late.push(F.beacon(G.x,G.z,pu(1.1),COL.goal,rx,rz,U.t.value,b));if(Q)late.push(F.beacon(Q.x,Q.z,pu(1.25),COL.mark,rx,rz,U.t.value,b));const V=o.mover?.();if(V){F.disc(V.x,V.z,pu(20),b*1.7);F.arrow(V.x,V.z,V.yaw,pu(19),pu(8),b*2.2)}const path=o.path?.();if(path?.length>1)F.route(path,mx(6,pu(9)),pu(80),b*.7,0,0,0,COL.route);late.push(()=>{const f=U.t.value*.5%1;F.disc(o.x,o.z,pu(30),b*1.6);if(!calm)F.ring(o.x,o.z,pu(34+40*f),[1,.95,.8],.9*(1-f),b)});for(const f of late)f();F.done();
  placeNames();const I=R.info.render;M.post.render();const ms=performance.now()-t0,S=M.stat;S.n++;S.ms+=ms;S.max=mx(S.max,ms);map.cost={calls:I.drawCalls,tris:I.triangles,ms:S.ms/S.n,max:S.max,tiles:M.list?.filter(t=>t.big).length};return true}catch(e){console.warn('3D map stopped:',e);M.bad=1;map.close();return false}};
map.state=()=>({now:{...M.now},to:{...M.to},left:M.list?M.list.filter(t=>!t.big&&t.d<reach()||t.d<=nearby()&&!t.small).length:-1,stat:M.stat,net:!!M.netUp,far:M.far.length,long:M.long});
map.set=o=>{Object.assign(M.to,o);Object.assign(M.now,o);M.drift=false;M.fly=null};
export{mini};
