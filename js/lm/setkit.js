// Shared parts for street set pieces (Little India, pomelo row, lanes, building site). Not a landmark itself.
// Local axes are map axes: x east, z south, metres from info.x, info.z (info.ry stays 0). Colour, shine and light sit in the vertices,
// so a whole place is a handful of draw calls: solid, thin (same surface, no shadow), cloth, pic, net and pave.
import {Kit as Base,T,night} from './kit.js';
import {attribute,uv,positionWorld,normalWorld,vec2,vec3,float,mix,smoothstep,step,fract,floor,abs,min,max,clamp,mod,fwidth,texture,transformNormalToView,normalize,length} from 'three/tsl';
import {fb,fb2} from '../noise.js';import {wet} from '../ground.js';
export {T,night};
const col=new T.Color(),rgb=h=>{col.set(h);return[col.r,col.g,col.b]};
// last number: 0..1 roughness of paint, 1..2 the same for metal, above 2 a lamp of that strength. lit = warm light from lamps nearby at night
export const C=(hex,r=.75,lit=0)=>({k:'solid',c:[...rgb(hex),Math.min(.99,r)],l:lit}),G=(hex,r=.35,lit=0)=>({k:'solid',c:[...rgb(hex),1+Math.min(.99,r)],l:lit}),L=(hex,p=1.5)=>({k:'thin',c:[...rgb(hex),2+p],l:0});
export const thin=m=>({...m,k:'thin'}),cloth=(hex,lit=0)=>({k:'cloth',c:[...rgb(hex),.9],l:lit}),net=(hex,kind=0,lit=0)=>({k:'net',c:[...rgb(hex),kind],l:lit});
const M={},once=(k,f)=>M[k]??=f(),std=(o,f)=>{const m=new T.MeshStandardNodeMaterial(o);f(m,attribute('tint','vec4').toVar(),attribute('lit','float'));return m};
const WARM=vec3(1,.68,.38);
const solid=()=>once('solid',()=>std({},(m,t,l)=>{const p=positionWorld,w=t.w,lamp=step(2,w),metal=step(1,w).mul(lamp.oneMinus()),n=fb(vec2(p.x.add(p.z).mul(1.7),p.y.mul(.55).add(p.x.sub(p.z).mul(.2)))),f=fb2(vec2(p.x.add(p.z).mul(9),p.y.mul(9))),up=smoothstep(.4,.9,normalWorld.y),d=smoothstep(.5,.85,n).mul(.34).add(up.mul(n).mul(.3)).mul(lamp.oneMinus()),c=t.xyz.mul(f.mul(.22).add(.89)).mul(d.oneMinus());
  m.colorNode=c;m.metalnessNode=metal.mul(.75);m.roughnessNode=clamp(mix(w.sub(metal),.4,lamp).add(d.mul(.4)),.08,1);m.emissiveNode=c.mul(WARM).mul(l).mul(night).add(t.xyz.mul(lamp).mul(night.mul(w.sub(2)).add(.12)))}));
const clothM=()=>once('cloth',()=>std({side:T.DoubleSide,roughness:.9},(m,t,l)=>{const p=positionWorld,c=t.xyz.mul(fb2(p.xz.mul(1.3)).mul(.28).add(.84));m.colorNode=c;m.emissiveNode=c.mul(night.oneMinus().mul(.24)).add(c.mul(WARM).mul(l).mul(night))}));
// nets drawn in the shader and faded to an even tint when their holes get too small to see. uv in metres; tint.w: 0 perforated steel, 1 string net, 2 builders' netting
const netM=()=>once('net',()=>std({side:T.DoubleSide,roughness:.6,transparent:true,depthWrite:false},(m,t,l)=>{const q=uv(),k=t.w,fw=max(fwidth(q.x),fwidth(q.y)).toVar(),
  a=q.mul(28),h=vec2(a.x.add(mod(floor(a.y.mul(1.155)),2).mul(.5)),a.y.mul(1.155)),e=fract(h).sub(.5),hole=smoothstep(.30,.36,length(e.mul(vec2(1,.866)))),A=mix(hole,.62,smoothstep(.012,.026,fw)),
  b=vec2(q.x.add(q.y),q.x.sub(q.y)).mul(18),g=min(abs(fract(b.x).sub(.5)),abs(fract(b.y).sub(.5))),B=mix(smoothstep(.13,.07,g),.34,smoothstep(.016,.04,fw)),
  s=q.mul(vec2(.5,.5)),seam=max(smoothstep(.485,.497,abs(fract(s.x).sub(.5))),smoothstep(.485,.497,abs(fract(s.y).sub(.5)))),fold=fb(vec2(q.x.mul(1.4),q.y.mul(.25))),D=mix(fold.mul(.35).add(.66),1,seam);
  m.opacityNode=mix(mix(A,B,step(.5,k)),D,step(1.5,k));const c=t.xyz.mul(mix(1,fold.mul(.75).add(.6).mul(seam.mul(-.3).add(1)),step(1.5,k)));m.colorNode=c;m.emissiveNode=c.mul(WARM).mul(l).mul(night)}));
// signs and painted panels: one canvas per place, cut out where it is clear
const picM=(id,W,H,draw)=>once('pic'+id,()=>{const c=document.createElement('canvas');c.width=W;c.height=H;draw(c.getContext('2d'),W,H);const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=4;return std({roughness:.6,alphaTest:.45,side:T.DoubleSide},(m,t,l)=>{const q=texture(x,uv()),k=q.xyz.mul(t.xyz).mul(fb(positionWorld.xy.add(positionWorld.zy).mul(2)).mul(.25).add(.85));m.colorNode=k;m.opacityNode=q.w;m.emissiveNode=q.xyz.mul(t.xyz).mul(l).mul(night)})});
// 1.6 m of block paving, eight by sixteen blocks in running bond: tone in r, and a slope map from the same heights
const blocks=()=>once('blocks',()=>{const n=512,h=new Float32Array(n*n),a=new Uint8Array(n*n*4),b=new Uint8Array(n*n*4),R=(i,j)=>{const s=Math.sin(i*127.1+j*311.7+3)*43758.5453;return s-Math.floor(s)};
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const r=y>>5,u=(x+(r%2)*32)%n,i=u>>6,fx=u%64,fy=y%32,e=Math.min(fx,63-fx,fy,31-fy),t=Math.min(1,Math.max(0,(e-.7)/2.6)),g=R(x,y),k=y*n+x;h[k]=t*(1+(R(i,r)-.5)*.35)+g*.07;const v=t<.35?.2:.62+(R(i+9,r)-.5)*.5*.62+(g-.5)*.16;a[k*4]=a[k*4+1]=a[k*4+2]=255*Math.min(1,v);a[k*4+3]=255}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=y*n+x,X=h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n],Y=h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x];b[k*4]=127.5-X*85;b[k*4+1]=127.5-Y*85;b[k*4+2]=255*Math.min(1,h[k]);b[k*4+3]=255}
  return[a,b].map(d=>{const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})});
// block paving. uv = metres across and along, tint = colour and baked lamp light. red(x,y) gives the share of red blocks, art(x,y) an optional white inlay
export const paveM=(id,red,art)=>once('pave'+id,()=>std({polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4},(m,t)=>{const[A,B]=blocks(),q=uv(),p=positionWorld,s=q.div(1.6),v=texture(A,s).r.toVar(),n=texture(B,s).toVar(),c0=vec2(q.x.div(.2).floor().add(.5).mul(.2),q.y.div(.1).floor().add(.5).mul(.1)),fw=max(fwidth(q.x),fwidth(q.y)),
  g=fb(p.xz.mul(.55)).toVar(),g2=fb2(p.xz.mul(2.3)).toVar(),k=red(q,mix(c0,q,smoothstep(.02,.08,fw))).toVar(),ink=art?art(q).mul(g2.mul(.55).add(.62)).mul(n.z.mul(.4).add(.6)).clamp(0,1).toVar():float(0);
  let c=mix(t.xyz,vec3(.25,.108,.078),k).mul(v.mul(1.25).add(.12)).mul(g.mul(.55).add(.72)).toVar();c=mix(c,vec3(.72,.70,.64).mul(v.mul(.5).add(.6)),ink.mul(.86));c=mix(c,vec3(.10,.085,.06),smoothstep(.62,.8,g2.mul(.6).add(g.mul(.45))).mul(.35)).toVar();
  const pud=smoothstep(.55,.68,g).mul(wet);m.colorNode=c.mul(mix(1,.5,wet));m.roughnessNode=mix(mix(float(.9).sub(v.mul(.08)),.42,wet),.08,pud);const xy=n.xy.mul(2).sub(1).mul(smoothstep(.05,.012,fw)).mul(pud.oneMinus()).mul(.9);
  m.emissiveNode=c.mul(vec3(.92,.74,.5)).mul(t.w).mul(night);const T1=attribute('along','vec3');m.normalNode=transformNormalToView(normalize(vec3(0,1,0).add(vec3(T1.z.negate(),0,T1.x).mul(xy.x)).add(T1.mul(xy.y))))}));
const E=new T.Euler(),X=new T.Matrix4(),geo=new Map(),keep=(k,f)=>{let g=geo.get(k);if(!g)geo.set(k,g=f());return g};
const FACE=[[0,0,1,1,0,0,0,1,0],[0,0,-1,-1,0,0,0,1,0],[1,0,0,0,0,-1,0,1,0],[-1,0,0,0,0,1,0,1,0],[0,1,0,1,0,0,0,0,-1],[0,-1,0,1,0,0,0,0,1]];
export class Set extends Base{
  constructor(info,H){super();this.q={};const y0=H?H(info.x,info.z):0;this.y=(x,z)=>H?H(info.x+x,info.z+z)-y0:0}
  buf(k){return this.q[k]??={p:[],n:[],t:[],l:[],u:[],a:[],i:[]}}
  add(m,g,x=0,y=0,z=0,ry=0,rx=0,rz=0,sc=1){if(m.isMaterial){super.add(m,g,x,y,z,ry,rx,rz);if(this.warp){const l=this.b.get(m),q=l[l.length-1].attributes.position;for(let i=0;i<q.count;i++)q.setY(i,q.getY(i)+this.warp(q.getX(i),q.getZ(i)))}return this}const e=X.makeRotationFromEuler(E.set(rx,ry,rz,'YXZ')).scale(typeof sc=='number'?new T.Vector3(sc,sc,sc):new T.Vector3(...sc)).setPosition(x,y,z).premultiply(this.X).elements,o=this.buf(m.k),b=o.p.length/3,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,I=g.index,s=typeof sc=='number'?[1,1,1]:sc;
    for(let i=0;i<P.count;i++){const a=P.getX(i),c=P.getY(i),d=P.getZ(i),vx=e[0]*a+e[4]*c+e[8]*d+e[12],vz=e[2]*a+e[6]*c+e[10]*d+e[14];o.p.push(vx,e[1]*a+e[5]*c+e[9]*d+e[13]+(this.warp?this.warp(vx,vz):0),vz);let u=N.getX(i)/s[0]**2,v=N.getY(i)/s[1]**2,w=N.getZ(i)/s[2]**2,A=e[0]*u+e[4]*v+e[8]*w,B=e[1]*u+e[5]*v+e[9]*w,D=e[2]*u+e[6]*v+e[10]*w,l=Math.hypot(A,B,D)||1;o.n.push(A/l,B/l,D/l);o.t.push(...m.c);o.l.push(m.l);o.u.push(U?U.getX(i):0,U?U.getY(i):0)}
    if(I)for(let i=0;i<I.count;i++)o.i.push(b+I.getX(i));else for(let i=0;i<P.count;i++)o.i.push(b+i);return this}
  box(m,x,y,z,w,h,d,ry=0,rz=0,rx=0){if(m.isMaterial)return super.box(m,x,y,z,w,h,d,ry);return this.add(m,keep('box',()=>new T.BoxGeometry(1,1,1)),x,y+h/2,z,ry,rx,rz,[w,h,d])}
  cyl(m,x,y,z,r,h,r2=r,n=12,open=false){return this.add(m,keep('c'+[r,h,r2,n,open],()=>new T.CylinderGeometry(r2,r,h,n,1,open)),x,y+h/2,z)}
  lathe(m,x,y,z,pts,n=14,sc=1){return this.add(m,keep('l'+pts.join()+n,()=>new T.LatheGeometry(pts.map(p=>new T.Vector2(Math.max(p[0],.0005),p[1])),n)),x,y,z,0,0,0,sc)}
  ball(m,x,y,z,r,n=1,sc){return this.add(m,keep('b'+n,()=>{const g=new T.IcosahedronGeometry(1,n);g.setAttribute('normal',g.attributes.position.clone());return g}),x,y,z,0,0,0,sc?sc.map(q=>q*r):r)}
  // box without its back and underside, for goods on a shelf seen from +z
  front(m,x,y,z,w,h,d){return this.add(m,keep('front',()=>{const g=new T.BoxGeometry(1,1,1);g.translate(0,.5,0);g.setIndex([...g.index.array].slice(0,18).concat([...g.index.array].slice(24,30)));return g}),x,y,z,0,0,0,[w,h,d])}
  // the visible cap of a ball that lies in a heap: turned to the front and up
  cap(m,x,y,z,r,n=7){return this.add(m,keep('cap'+n,()=>new T.SphereGeometry(1,n,2,0,6.2832,0,1.95).rotateX(.8)),x,y,z,0,0,0,r)}
  // round bar through points; r may be a function of 0..1
  tube(m,pts,r,n=5,cap=false){const p=[],q=[],ix=[],c=pts.map(a=>new T.Vector3(...a)),N=c.length,t=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3();let last=null;for(let i=0;i<N;i++){t.copy(c[Math.min(N-1,i+1)]).sub(c[Math.max(0,i-1)]).normalize();if(!last){u.set(0,1,0);if(Math.abs(t.y)>.9)u.set(1,0,0)}else u.copy(last);u.addScaledVector(t,-u.dot(t)).normalize();last=u.clone();v.crossVectors(t,u);const R=typeof r=='function'?r(i/(N-1)):r;for(let k=0;k<n;k++){const a=k/n*6.2832,x=Math.cos(a),y=Math.sin(a),nx=u.x*x+v.x*y,ny=u.y*x+v.y*y,nz=u.z*x+v.z*y;p.push(c[i].x+nx*R,c[i].y+ny*R,c[i].z+nz*R);q.push(nx,ny,nz)}if(i)for(let k=0;k<n;k++){const a=(i-1)*n+k,b=(i-1)*n+(k+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}}
    if(cap)for(const e of[0,N-1])for(let k=1;k<n-1;k++)e?ix.push(e*n,e*n+k,e*n+k+1):ix.push(0,k+1,k);
    return this.raw(m,p,q,ix)}
  raw(m,p,n,ix,uvs){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));if(uvs)g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(ix);if(n)g.setAttribute('normal',new T.Float32BufferAttribute(n,3));else g.computeVertexNormals();return this.add(m,g)}
  // four corners a b c d, seen anticlockwise; uv in metres for nets
  quad(m,a,b,c,d,uvs){return this.raw(m,[...a,...b,...c,...d],null,[0,1,2,0,2,3],uvs)}
  hang(a,b,sag,n=8,f){const o=[];for(let i=0;i<=n;i++){const t=i/n;o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t])}return o}
  wire(m,a,b,sag=.4,r=.008,n=8){const p=this.hang(a,b,sag,n);this.tube(thin(m),p,r,3);return p}
  // cut [x,y,w,h] in sheet pixels, standing on y and facing +z
  pic(r,S,x,y,z,w,h,ry=0,{lit=0,tint=0xffffff,rx=0}={}){const g=new T.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,(r[0]+u.getX(i)*r[2])/S[0],1-(r[1]+(1-u.getY(i))*r[3])/S[1]);return this.add({k:'pic',c:[...rgb(tint),1],l:lit},g,x,y+h/2,z,ry,rx)}
  // paving laid exactly on the ribbon that js/world.js makes for a road. pts = the whole road in local metres, w = half width, lift = its height, s0..s1 = the part to pave
  pave(pts,w,lift,s0,s1,hex,light=()=>0,{e0=0,e1=1,A=6}={}){const c=rgb(hex),P=[];for(let i=0;i<pts.length;i++){P.push(pts[i]);if(i<pts.length-1){const[a,b]=pts[i],[d,e]=pts[i+1],n=Math.floor(Math.hypot(d-a,e-b)/9);for(let k=1;k<=n;k++)P.push([a+(d-a)*k/(n+1),b+(e-b)*k/(n+1)])}}
    const tn=(a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)||1;return[x/l,z/l]},N=P.map((q,i)=>{const a=i?tn(P[i-1],q):tn(q,P[1]),b=i<P.length-1?tn(q,P[i+1]):a;let x=a[0]+b[0],z=a[1]+b[1],l=Math.hypot(x,z);x/=l;z/=l;const m=Math.min(1.7,1/Math.max(.4,x*b[0]+z*b[1]));return[-z*m,x*m,x,z]}),o=this.buf('pave');let s=0;
    for(let i=1;i<P.length;i++){const L0=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]),a=s;s+=L0;const t0=Math.max(0,(s0-a)/L0),t1=Math.min(1,(s1-a)/L0);if(t1<=t0)continue;const n=Math.max(1,Math.ceil((t1-t0)*L0/1.5)),cor=(j,sd)=>{const x=P[j][0]+N[j][0]*sd*w,z=P[j][1]+N[j][1]*sd*w;return[x,this.y(x,z)+lift,z]},q=[cor(i-1,-1),cor(i-1,1),cor(i,-1),cor(i,1)],b0=o.p.length/3;
      for(let r=0;r<=n;r++){const t=t0+(t1-t0)*r/n;for(let k=0;k<=A;k++){const e=e0+(e1-e0)*k/A,v=[0,1,2].map(d=>(q[0][d]*(1-e)+q[1][d]*e)*(1-t)+(q[2][d]*(1-e)+q[3][d]*e)*t),tx=N[i-1][2]*(1-t)+N[i][2]*t,tz=N[i-1][3]*(1-t)+N[i][3]*t;o.p.push(v[0],v[1]+.012,v[2]);o.n.push(0,1,0);o.t.push(...c,light(v[0],v[2]));o.u.push((e*2-1)*w,a+t*L0);o.a.push(tx,0,tz);if(r&&k){const f=b0+r*(A+1)+k;o.i.push(f-A-2,f-A-1,f-1,f-A-1,f,f-1)}}}}return this}
  // ribbed paper lantern hanging from y, r wide; flat = height over width
  paperLantern(x,y,z,r,flat=.72,n=12){const h=r*2*flat,m=C(0xc9151b,.5,.95);m.c[3]=2.75;m.k='thin';const lo=r<.15,P=lo?[[r*.32,0],[r*.82,h*.16],[r,h*.5],[r*.82,h*.84],[r*.32,h]]:[[r*.32,0],[r*.7,h*.1],[r*.95,h*.3],[r,h*.5],[r*.95,h*.7],[r*.7,h*.9],[r*.32,h]],g=C(0xd6a63a,.4,.5);this.lathe(m,x,y-h-r*.32,z,P,n);for(const e of[0,h])this.cyl(thin(g),x,y-r*.32-h+e-r*.05,z,r*.34,r*(lo?.22:.1),r*.34,lo?5:8);this.tube(thin(C(0x1c1c1c)),[[x,y,z],[x,y-r*.3,z]],.006,3);this.cyl(thin(g),x,y-h-r*.85,z,.035*r/.2,r*.5,.012,lo?3:5);return this}
  // carved shop board in a black iron frame, hanging out from a wall: x runs away from the wall, seen from both sides. R = [top, middle, bottom] cuts of the sheet
  laneSign(R,S,x,y,z,ry,s=1){return this.at(x,y,z,ry,k=>{const I=C(0x1a1a1b,.45,.15),W=C(0x5a2e1a,.55,.35),bar=(a,b,w,h,d=.045)=>k.box(I,a*s,b*s,0,w*s,h*s,d);bar(.62,1.62,1.3,.05);bar(.62,.12,1.3,.05);bar(.12,-.05,.05,1.9);bar(.02,-.1,.05,2.0);bar(1.08,.1,.05,1.6);for(const[r,w,h,y0]of[[R[0],.92,.2,1.4],[R[1],.56,1.0,.36],[R[2],.92,.2,.11]]){k.box(W,.62*s,y0*s,0,(w+.07)*s,(h+.07)*s,.07);for(const f of[1,-1])k.pic(r,S,.62*s,(y0+.035)*s,f*.0375,w*s,h*s,f>0?0:Math.PI,{lit:.75})}
    for(const e of[.36,.88])k.tube(thin(I),[[e*s,1.4*s,0],[e*s,1.3*s,0]],.008,3)})}
  // shared kit materials may be mixed in; warp(x,z), when set, lifts everything added after it, so long things follow the ground
  tris(){let n=super.tris();for(const k in this.q)n+=this.q[k].i.length/3;return n|0}
  // scrolled lamp post, 6.7 m: a big arm over +z and a small one behind
  scrollLamp(POLE,CURL,both=true){const k=this;k.lathe(POLE,0,-.2,0,[[.17,0],[.17,.34],[.115,.5],[.12,1.05],[.16,1.1],[.16,1.17],[.075,1.3],[.058,3.4],[.085,3.44],[.085,3.52],[.045,6.3],[.075,6.36],[.03,6.48],[.05,6.58],[0,6.7]],6);
    const arm=(y,R,s,sp)=>k.at(0,y,0,s>0?0:Math.PI,q=>{const p=[[0,0,0]];for(let i=0;i<=7;i++){const a=Math.PI*(1-i/7*1.06);p.push([0,R*.32+Math.sin(a)*R*.5,R*.5+Math.cos(a)*R*.5])}q.tube(CURL,p,.024,5);
      for(const[cy,cz,r,d]of sp){const v=[];for(let i=0;i<=9;i++){const t=i/9,a=d*t*7+(d>0?1.2:2);v.push([0,(cy+Math.sin(a)*r*(1-t*.8))*R,(cz+Math.cos(a)*r*(1-t*.8))*R])}q.tube(CURL,v,.011,3)}
      const e=p[p.length-1];q.lathe(CURL,0,e[1]-.34,e[2],[[.17,0],[.15,.05],[.06,.16],[.055,.25],[.02,.33]],8);q.ball(L(0xffd9a0,3),0,e[1]-.35,e[2],.1,0,[1,.9,1])});
    arm(6.05,1.15,1,[[.42,.3,.19,1],[.4,.68,.14,-1],[.02,.17,.12,-1]]);if(both)arm(3.6,.8,-1,[[.4,.4,.2,1]]);
    return k}
  // sheet = [id,w,h,draw] of the pictures, pave = the paving surface
  end({sheet,pave,shadow=true}={}){const g=this.done(shadow);for(const k in this.q){const o=this.q[k],b=new T.BufferGeometry(),A=(n,a,s)=>b.setAttribute(n,new T.BufferAttribute(new Float32Array(a),s));if(!o.i.length)continue;A('position',o.p,3);A('normal',o.n,3);A('tint',o.t,4);if(k!='pave')A('lit',o.l,1);if(k=='net'||k=='pic'||k=='pave')A('uv',o.u,2);if(k=='pave')A('along',o.a,3);b.setIndex(new T.BufferAttribute(o.p.length/3>65535?new Uint32Array(o.i):new Uint16Array(o.i),1));
      const m=new T.Mesh(b,k=='pave'?pave:k=='pic'?picM(...sheet):k=='cloth'?clothM():k=='net'?netM():solid());m.castShadow=shadow&&(k=='solid'||k=='cloth');m.receiveShadow=k!='thin';if(k=='pave')m.renderOrder=7;g.add(m)}return g}
}
// solid entries of negative size: too small to touch anybody, but js/world.js plants no tree within 2 m of them
export const noTree=pts=>pts.map(([x,z])=>[x,z,-.9,-.9,0]);
// distance along a line of points, and sideways: at(s,off) -> [x,z,dx,dz]; off is positive to the right when walking
export const line=pts=>{const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));return{len:L[L.length-1],at(s,off=0){let i=1;while(i<L.length-1&&s>L[i])i++;const a=pts[i-1],b=pts[i],l=L[i]-L[i-1],t=(s-L[i-1])/l,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;return[a[0]+(b[0]-a[0])*t-dz*off,a[1]+(b[1]-a[1])*t+dx*off,dx,dz]}}};
export const rng=(s=7)=>()=>(s=(s*16807)%2147483647)/2147483647;
// true when this computer has letters for the text (an empty box otherwise)
export const hasGlyph=(ch,font)=>{const f=t=>{const c=document.createElement('canvas');c.width=c.height=40;const x=c.getContext('2d',{willReadFrequently:true});x.font='28px '+font;x.fillText(t,4,30);return x.getImageData(0,0,40,40).data.join()};return f(ch)!==f('\uFFFE')&&f(ch)!==f('\u{10FFFE}')&&f(ch)!==f('\u0378')};

// painter for the three cuts of a lane sign: dark carved timber with raised gilt letters. top and bottom are 460 x 100, the middle 280 x 500
export const lanePaint=(c,[a,b,d],top,mid,low,ground='#3b1c10')=>{const wood=([x,y,w,h])=>{c.fillStyle=ground;c.fillRect(x,y,w,h);for(let i=0;i<w/3;i++){c.fillStyle=i%3?'rgba(0,0,0,.09)':'rgba(255,190,120,.05)';c.fillRect(x+(i*37)%w,y,1+i%3,h)}c.strokeStyle='#a87a3a';c.lineWidth=5;c.strokeRect(x+8,y+8,w-16,h-16);c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=3;c.strokeRect(x+14,y+14,w-28,h-28)},ink=(t,x,y,w)=>{c.fillStyle='#160a05';c.fillText(t,x+3,y+4,w);c.fillStyle='#d9b45c';c.fillText(t,x,y,w)};c.textAlign='center';c.textBaseline='middle';
  for(const[r,t]of[[a,top],[d,low]]){wood(r);c.font='bold 46px Georgia, serif';ink(t,r[0]+r[2]/2,r[1]+r[3]*.53,r[2]*.84)}wood(b);c.font='bold 150px "Noto Serif CJK SC", "Songti SC", "SimSun", serif';[...mid].forEach((g,i)=>ink(g,b[0]+b[2]/2,b[1]+b[3]*(.2+i*.3),b[2]*.8))};
