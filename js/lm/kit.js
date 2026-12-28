// Shared parts for hand-made landmarks. Everything is added to a Kit, then merged by material in done().
import {sheet,LITE} from '../lite.js';import {surface} from '../surface.js';import * as T from 'three';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {positionWorld,positionLocal,normalLocal,normalWorld,transformNormalToView,texture,vec3,vec2,color,mix,smoothstep,float,uniform,cross,dot,normalize,fract,floor,abs,cos,step,fwidth,min,max,mod,uv} from 'three/tsl';
import {noise3 as mx_noise_float,fractal3 as mx_fractal_noise_float} from '../noise.js';import {waterMat,time} from '../ground.js';
export const night=uniform(0); // 0 day, 1 night: glass and lamps glow
const M={},jobs=[];
// real photo surfaces (CC0, Poly Haven), laid on from three sides so every shape gets them
const img=(f,srgb)=>{const s=surface(f,srgb);jobs.push(s.ready);return s.t};
const PC=img('plaster_c'),PN=img('plaster_n'),CC=img('concrete_c'),CN=img('concrete_n');
export const ready=Promise.all(jobs);
const side=()=>{const a=abs(normalLocal).pow(4);return a.div(a.x.add(a.y).add(a.z))};
const tri=(t,k,o=0)=>{const p=positionLocal.mul(k).add(o),w=side();return texture(t,p.zy).mul(w.x).add(texture(t,p.xz).mul(w.y)).add(texture(t,p.xy).mul(w.z))};
const rough3=(t,k,amt)=>{const p=positionLocal.mul(k),w=side(),x=texture(t,p.zy).xy.mul(2).sub(1).mul(w.x),y=texture(t,p.xz).xy.mul(2).sub(1).mul(w.y),z=texture(t,p.xy).xy.mul(2).sub(1).mul(w.z);return transformNormalToView(normalize(normalLocal.add(vec3(y.x.add(z.x),x.y.add(z.y),x.x.add(y.y)).mul(amt))))};
// across = metres along the wall or roof edge, along = metres up the slope; flat faces only
const flatUV=()=>{const n=normalize(normalLocal),t=normalize(cross(vec3(0,1,.0001),n)),u=cross(n,t);return{n,t,u,a:dot(positionLocal,t),b:dot(positionLocal,u)}};
const near=(v,cell)=>smoothstep(.9,.25,fwidth(v).div(cell)); // fades fine lines before they shimmer
const node=(k,f)=>M[k]??=f();
export const mat={
  // painted plaster with rain stains; hex colour, age 0..1
  plaster:(hex=0xe9e4d6,age=.4)=>node('p'+hex+age,()=>{const m=new T.MeshStandardNodeMaterial(),p=positionWorld,l=tri(PC,.45).g,big=mx_fractal_noise_float(vec3(p.x.mul(.9),p.y.mul(.14),p.z.mul(.9)),4).mul(.5).add(.5),fine=mx_noise_float(vec3(p.x.mul(6),p.y.mul(.5),p.z.mul(6))).mul(.5).add(.5),up=smoothstep(.2,.8,normalWorld.y),
    streak=smoothstep(.5,.8,big.mul(.7).add(fine.mul(.35))).mul(age),bare=smoothstep(.66,.74,mx_fractal_noise_float(p.mul(.55),3).mul(.5).add(.5).add(l.mul(.12))).mul(smoothstep(.45,.9,float(age))),foot=smoothstep(1.1,0,p.y).mul(age).mul(.55);
    let c=color(hex).mul(l.mul(.42).add(.52));c=mix(c,vec3(.36,.33,.28).mul(l.add(.45)),bare.mul(.42));c=mix(c,c.mul(vec3(.3,.3,.25)),streak.mul(.5).add(up.mul(age).mul(.5)).add(foot).clamp(0,.85));m.colorNode=c;m.roughnessNode=float(.94).sub(l.mul(.16));m.normalNode=rough3(PN,.45,.55);return m}),
  stone:(hex=0xb9b2a2)=>node('s'+hex,()=>{const m=new T.MeshStandardNodeMaterial({roughness:.9}),l=tri(CC,.5).g,n=mx_fractal_noise_float(positionWorld.mul(.8),3).mul(.5).add(.5);m.colorNode=color(hex).mul(l.mul(1.1).add(.35)).mul(n.mul(.35).add(.8));m.normalNode=rough3(CN,.5,.8);return m}),
  concrete:(hex=0xa9a69c)=>mat.stone(hex),
  // red brick in courses with pale mortar, for flat walls
  brick:(hex=0x8e4a35,mortar=0xb8ab98)=>node('b'+hex+mortar,()=>{const m=new T.MeshStandardNodeMaterial({roughness:.92}),{n,t,u,a,b}=flatUV(),row=b.div(.075),r=floor(row),q=a.div(.225).add(mod(r,2).mul(.5)),fx=fract(q),fy=fract(row),k=near(row,1),ln=max(smoothstep(.06,.025,min(fx,fx.oneMinus())),smoothstep(.16,.07,min(fy,fy.oneMinus()))).mul(k).add(k.oneMinus().mul(.22)),v=mx_noise_float(vec3(floor(q).mul(7.3),r.mul(3.1),1)).mul(.5).add(.5),l=tri(CC,.9).g;
    m.colorNode=mix(color(hex).mul(mix(float(.9),v.mul(.75).add(.55),k)).mul(l.mul(.7).add(.65)),color(mortar).mul(l.add(.4)),ln.mul(.85));m.normalNode=transformNormalToView(normalize(n.add(u.mul(smoothstep(.2,0,fy).sub(smoothstep(.8,1,fy)).mul(.35).mul(k))).add(t.mul(smoothstep(.07,0,fx).sub(smoothstep(.93,1,fx)).mul(.35).mul(k)))));return m}),
  // Ipoh limestone: pale grey with dark water stains and rusty patches
  rock:()=>node('rock',()=>{const m=new T.MeshStandardNodeMaterial({roughness:.95}),p=positionWorld,l=tri(CC,.12).g,n=mx_fractal_noise_float(vec3(p.x.mul(.25),p.y.mul(.05),p.z.mul(.25)),4).mul(.5).add(.5),r=mx_fractal_noise_float(p.mul(.09),3).mul(.5).add(.5);let c=mix(color(0x4f4d47),color(0xcfc9b8),smoothstep(.3,.62,n));c=mix(c,color(0xa9764a),smoothstep(.58,.75,r).mul(.55));c=mix(c,color(0x3f5a2c),smoothstep(.35,.75,normalWorld.y).mul(.8));m.colorNode=c.mul(l.mul(1).add(.4));m.normalNode=rough3(CN,.16,1.1);return m}),
  // clay roof tiles: round ribs down the slope, overlapping rows, moss and faded patches
  tile:(hex=0x8c4630)=>node('t'+hex,()=>{const m=new T.MeshStandardNodeMaterial({roughness:.88}),{n,t,u,a,b}=flatUV(),x=a.div(.21),y=b.div(.3),fy=fract(y),k=near(x,1),v=mx_noise_float(vec3(floor(x).mul(5.1),floor(y).mul(3.7),2)).mul(.5).add(.5),w=mx_fractal_noise_float(positionWorld.mul(.7),3).mul(.5).add(.5),rib=cos(x.mul(6.2832));
    m.colorNode=mix(color(hex).mul(mix(float(1),v.mul(.7).add(.65),k)),color(0x3b3a30),smoothstep(.55,.85,w).mul(.6)).mul(mix(float(.86),rib.mul(.22).add(.8).mul(smoothstep(0,.16,fy).mul(.55).add(.45)),k));m.normalNode=transformNormalToView(normalize(n.add(t.mul(x.mul(6.2832).sin().mul(-.75).mul(k))).add(u.mul(smoothstep(.12,0,fy).mul(-.5).mul(k)))));return m}),
  // patterned cement floor tiles, as in old five-foot ways; a and b are two hex colours
  floorTile:(a=0xb9a27c,b=0x7a3f33,c=0x39524d)=>node($c(["ft",0,1,2],a,b,c),()=>{const m=new T.MeshStandardNodeMaterial({roughness:.42}),p=positionLocal.xz.div(.2),f=fract(p).sub(.5),d=abs(f.x).add(abs(f.y)),e=f.length(),k=near(p.x,1),l=tri(CC,.6).g,g=smoothstep(.485,.5,max(abs(f.x),abs(f.y)));let q=mix(color(a),color(b),smoothstep(.36,.34,d));q=mix(q,color(c),smoothstep(.17,.15,e));q=mix(q,color(a),smoothstep(.07,.055,e));q=mix(mix(color(a),color(b),.4),q,k);m.colorNode=mix(q,vec3(.12),g.mul(k).mul(.7)).mul(l.mul(.9).add(.5));return m}),
  flat:(hex,rough=.8,metal=0)=>node('f'+hex+rough+metal,()=>new T.MeshStandardMaterial({color:hex,roughness:rough,metalness:metal})),
  gold:()=>mat.flat(0xd9a93a,.3,.9),steel:()=>mat.flat(0x9aa0a4,.4,.8),wood:(hex=0x5a3a24)=>mat.flat(hex,.7),
  glass:(hex=0x1d2a30,glow=.55)=>node('g'+hex+glow,()=>{const m=new T.MeshStandardNodeMaterial({color:hex,roughness:.08,metalness:.25});m.emissiveNode=color(0xffb566).mul(night).mul(glow).mul(smoothstep(-.1,.35,mx_noise_float(positionWorld.mul(.33))));return m}),
  lamp:(hex=0xffd9a0)=>node('l'+hex,()=>{const m=new T.MeshStandardNodeMaterial({color:hex,roughness:.5});m.userData.lamp=1;m.emissiveNode=color(hex).mul(night.mul(3).add(.05));return m}),
  water:()=>waterMat('pond'),
  // falling water of a fountain: threads that run down a tube, uv.x along it. spill: rings and foam where it lands, on a disc
  jet:()=>node('jet',()=>{const m=new T.MeshStandardNodeMaterial({transparent:true,depthWrite:false,roughness:.12}),u=uv(),t=time.mul(1.9),a=mx_noise_float(vec3(u.y.mul(9),u.x.mul(5).sub(t),0)).mul(.5).add(.5),b=mx_noise_float(vec3(u.y.mul(23),u.x.mul(13).sub(t.mul(2.2)),4)).mul(.5).add(.5);m.colorNode=mix(vec3(.50,.58,.60),vec3(.92,.95,.95),b);m.opacityNode=smoothstep(.22,.66,a.mul(.55).add(b.mul(.45))).mul(smoothstep(1.02,.8,u.x).mul(.35).add(.6));m.userData.noShadow=1;return m}),
  spill:()=>node('spill',()=>{const m=new T.MeshStandardNodeMaterial({transparent:true,depthWrite:false,roughness:.2,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),q=uv().sub(.5).mul(2),r=q.length(),n=mx_noise_float(vec3(q.mul(5),time.mul(3))).mul(.5).add(.5);m.colorNode=vec3(.80,.85,.85);m.opacityNode=smoothstep(.55,1,cos(r.mul(24).sub(time.mul(9)))).mul(smoothstep(1,.25,r)).mul(.38).add(smoothstep(.34,.0,r).mul(smoothstep(.3,.6,n)).mul(.75)).clamp(0,.85);m.userData.noShadow=1;return m}),
  // picture made with a canvas: draw(ctx,w,h). For signs, clock faces, tiles, murals. Original artwork only.
  picture:(key,w,h,draw,o={})=>node('c'+key,()=>{const t=sheet(w,h,draw);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(o.repeat){t.wrapS=t.wrapT=T.RepeatWrapping}return new T.MeshStandardMaterial({map:t,roughness:o.rough??.7,transparent:!!o.alpha,alphaTest:o.alpha?.5:0,side:o.alpha?T.DoubleSide:T.FrontSide})})};
// ---------- quick ways to turn and join loose triangles; same arithmetic, in the same order, as three.js does it ----------
const M1=new T.Matrix4(),EU=new T.Euler(),NM=new T.Matrix3(),fr=Math.fround;let E1=M1.elements,E2=null,N1=new Float64Array(9),N2=new Float64Array(9),TP=new Float32Array(9e3),TN=new Float32Array(9e3);
const plainF=a=>!!a&&a.isBufferAttribute&&!a.isInterleavedBufferAttribute&&a.array instanceof Float32Array&&!a.normalized;
const pose=(x,y,z,ry,rx,rz,X)=>{M1.makeRotationFromEuler(EU.set(rx,ry,rz,'YXZ')).setPosition(x,y,z);E2=X.elements;NM.getNormalMatrix(M1).toArray(N1);NM.getNormalMatrix(X).toArray(N2)};
const points=(p,o,n)=>{const e=E1,f=E2;for(let i=0;i<n;i+=3){const x=p[i],y=p[i+1],z=p[i+2],a=fr(e[0]*x+e[4]*y+e[8]*z+e[12]),b=fr(e[1]*x+e[5]*y+e[9]*z+e[13]),c=fr(e[2]*x+e[6]*y+e[10]*z+e[14]);o[i]=f[0]*a+f[4]*b+f[8]*c+f[12];o[i+1]=f[1]*a+f[5]*b+f[9]*c+f[13];o[i+2]=f[2]*a+f[6]*b+f[10]*c+f[14]}};
const normals=(p,o,n)=>{for(let i=0;i<n;i+=3){let x=p[i],y=p[i+1],z=p[i+2];for(let k=0;k<2;k++){const e=k?N2:N1,a=e[0]*x+e[3]*y+e[6]*z,b=e[1]*x+e[4]*y+e[7]*z,c=e[2]*x+e[5]*y+e[8]*z,l=1/(Math.sqrt(a*a+b*b+c*c)||1);x=fr(a*l);y=fr(b*l);z=fr(c*l)}o[i]=x;o[i+1]=y;o[i+2]=z}};
const soup=(p,n,u)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,n instanceof Int8Array?4:3,n instanceof Int8Array));g.setAttribute('uv',new T.BufferAttribute(u,2));return g};
const BOX=new T.BoxGeometry(2,2,2).toNonIndexed().attributes,BI=Uint8Array.from({length:36},(_,i)=>{const p=BOX.position;return 3*((p.getX(i)>0?1:0)+(p.getY(i)>0?2:0)+(p.getZ(i)>0?4:0))}),BU=BOX.uv.array,BN=Float32Array.from({length:18},(_,i)=>BOX.normal.array[18*(i/3|0)+i%3]),BC=new Float32Array(24),BO=new Float32Array(24),BM=new Float32Array(18);
// one mesh out of loose parts
const join=l=>{let c=0;for(const g of l){const A=g.attributes;if(g.index||!plainF(A.position)||!plainF(A.normal)||!plainF(A.uv)||Object.keys(A).length!=3||Object.keys(g.morphAttributes).length||A.position.count*2!=A.uv.array.length)return mergeGeometries(l);c+=A.position.count}
  const p=new Float32Array(3*c),n=new Float32Array(3*c),u=new Float32Array(2*c);let k=0;for(const g of l){const A=g.attributes;p.set(A.position.array,3*k);n.set(A.normal.array,3*k);u.set(A.uv.array,2*k);k+=A.position.count}return soup(p,LITE?bytes(n):n,u)};
// a direction needs no 12 bytes
const bytes=n=>{const c=n.length/3,o=new Int8Array(4*c);for(let i=0;i<c;i++)for(let k=0;k<3;k++)o[4*i+k]=Math.round(n[3*i+k]*127);return o};
export class Kit{
  constructor(){this.b=new Map();this.extra=[];this.X=new T.Matrix4()}
  // move the pen: everything added inside fn is placed at x,y,z turned by ry
  at(x,y,z,ry,fn){const o=this.X;this.X=o.clone().multiply(new T.Matrix4().makeRotationY(ry||0).setPosition(x,y,z));fn(this);this.X=o;return this}
  // turned by a small matrix of its own, then by the pen. The numbers are the same as with toNonIndexed() and applyMatrix4() twice, in a fifth of the time: a full landmark is built while you walk
  add(m,g,x=0,y=0,z=0,ry=0,rx=0,rz=0){pose(x,y,z,ry,rx,rz,this.X);const A=g.attributes;let q;
    if(plainF(A.position)&&plainF(A.normal)&&(!A.uv||plainF(A.uv))&&(!g.index||g.index.array)){const p=A.position.array,n=A.normal.array,u=A.uv?.array,I=g.index?.array,V=A.position.count,c=I?g.index.count:V;if(TP.length<3*V){TP=new Float32Array(3*V+900);TN=new Float32Array(3*V+900)}
      const P=I?TP:new Float32Array(3*c),N=I?TN:new Float32Array(3*c);points(p,P,3*V);normals(n,N,3*V);let U=null;if(I){const o=new Float32Array(3*c),e=new Float32Array(3*c);U=new Float32Array(2*c);for(let i=0,j=0,w=0;i<c;i++,j+=3,w+=2){const k=3*I[i];o[j]=P[k];o[j+1]=P[k+1];o[j+2]=P[k+2];e[j]=N[k];e[j+1]=N[k+1];e[j+2]=N[k+2];if(u){U[w]=u[2*I[i]];U[w+1]=u[2*I[i]+1]}}q=soup(o,e,U)}else q=soup(P,N,u?u.slice(0,2*c):new Float32Array(2*c))}
    else{q=g.index?g.toNonIndexed():g.clone();q.applyMatrix4(M1);q.applyMatrix4(this.X);if(!q.attributes.uv)q.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(q.attributes.position.count*2),2));if(!q.attributes.normal)q.computeVertexNormals();for(const n of Object.keys(q.attributes))if(!['position','normal','uv'].includes(n))q.deleteAttribute(n);q.morphAttributes={}}
    return this.put_(m,q)}
  put_(m,q){let l=this.b.get(m);if(!l)this.b.set(m,l=[]);l.push(q);return this}
  // box standing on y: straight from its eight corners
  box(m,x,y,z,w,h,d,ry=0){if(this.add!==Kit.prototype.add)return this.add(m,new T.BoxGeometry(w,h,d),x,y+h/2,z,ry); /* a kit with an own add sees every part */pose(x,y+h/2,z,ry,0,0,this.X);const a=w/2,b=h/2,c=d/2;
    for(let i=0;i<8;i++){BC[3*i]=i&1?a:-a;BC[3*i+1]=i&2?b:-b;BC[3*i+2]=i&4?c:-c}points(BC,BO,24);normals(BN,BM,18);const P=new Float32Array(108),N=new Float32Array(108);for(let i=0,j=0;i<36;i++,j+=3){const k=BI[i],f=3*(i/6|0);P[j]=BO[k];P[j+1]=BO[k+1];P[j+2]=BO[k+2];N[j]=BM[f];N[j+1]=BM[f+1];N[j+2]=BM[f+2]}return this.put_(m,soup(P,N,BU.slice()))}
  cyl(m,x,y,z,r,h,r2=r,n=16){return this.add(m,new T.CylinderGeometry(r2,r,h,n),x,y+h/2,z)}
  // moulding strip: profile [[out,up],...] pushed along a straight run of length len, facing +z
  mould(m,x,y,z,len,profile,ry=0){const s=new T.Shape([new T.Vector2(0,profile[0][1]),...profile.map(p=>new T.Vector2(p[0],p[1])),new T.Vector2(0,profile[profile.length-1][1])]),g=new T.ExtrudeGeometry(s,{depth:len,bevelEnabled:false});g.rotateY(-Math.PI/2);g.translate(len/2,0,0);return this.add(m,g,x,y,z,ry)}
  // wall in the xy plane facing +z, thickness th going back, with holes [{x,y,w,h,arch:0|1|'point'}] (x from centre, y sill)
  wall(m,x,y,z,len,h,holes=[],th=.35,ry=0){const s=new T.Shape([new T.Vector2(-len/2,0),new T.Vector2(len/2,0),new T.Vector2(len/2,h),new T.Vector2(-len/2,h)]);for(const o of holes){const p=new T.Path(),a=o.x-o.w/2,b=o.x+o.w/2,y0=Math.max(.001,o.y),r=o.w/2;if(o.arch==1){p.moveTo(a,y0);p.lineTo(a,o.y+o.h-r);p.absarc(o.x,o.y+o.h-r,r,Math.PI,0,true);p.lineTo(b,y0)}else if(o.arch=='point'){p.moveTo(a,y0);p.lineTo(a,o.y+o.h*.62);p.quadraticCurveTo(a,o.y+o.h*.88,o.x,o.y+o.h);p.quadraticCurveTo(b,o.y+o.h*.88,b,o.y+o.h*.62);p.lineTo(b,y0)}else{p.moveTo(a,y0);p.lineTo(a,o.y+o.h);p.lineTo(b,o.y+o.h);p.lineTo(b,y0)}p.closePath();s.holes.push(p)}
    const g=new T.ExtrudeGeometry(s,{depth:th,bevelEnabled:false,curveSegments:8});g.translate(0,0,-th);return this.add(m,g,x,y,z,ry)}
  lathe(m,x,y,z,pts,n=28){return this.add(m,new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),n),x,y,z)}
  // onion=0 half sphere, 1 bulb with a point
  dome(m,x,y,z,r,h=r,onion=0,n=32){const p=[];for(let i=0;i<=20;i++){const t=i/20;const a=t*Math.PI/2,b=Math.cos(a)*(1+onion*.32*Math.sin(t*Math.PI)*(1-t));p.push([Math.max(.001,b*r),Math.sin(a)*h*(1-onion*.12)+onion*h*.22*t**6])}return this.lathe(m,x,y,z,p,n)}
  column(m,x,y,z,h,r=.3){this.cyl(m,x,y+.25,z,r,h-.55,r*.84);this.box(m,x,y,z,r*2.7,.25,r*2.7);this.box(m,x,y+h-.18,z,r*2.7,.18,r*2.7);return this.cyl(m,x,y+h-.3,z,r*.88,.12,r*1.2)}
  gable(m,x,y,z,w,h,d,ry=0){const g=new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-w/2,0),new T.Vector2(w/2,0),new T.Vector2(0,h)]),{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return this.add(m,g,x,y,z,ry)}
  // hipped roof over w by d; ridge along x
  hip(m,x,y,z,w,d,h,over=.6,ry=0){w+=2*over;d+=2*over;const a=w/2,b=d/2,r=Math.max(0,a-b),v=[[-a,0,b],[a,0,b],[r,h,0],[-r,h,0],[-a,0,-b],[a,0,-b]],f=[[0,1,2],[0,2,3],[1,5,2],[5,4,3],[5,3,2],[4,0,3]],p=f.flat().flatMap(i=>v[i]),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return this.add(m,g,x,y,z,ry)}
  // shuttered or glazed window with frame, sill and depth; put it in front of a wall at z
  window(x,y,z,w,h,{frame=mat.plaster(0xf4efe4,.2),glass=mat.glass(),shutter=null,bars=2,ry=0}={}){return this.at(x,y,z,ry,k=>{k.box(glass,0,0,-.16,w,h,.04);const t=.07;k.box(frame,-w/2,0,-.08,t,h,.14);k.box(frame,w/2,0,-.08,t,h,.14);k.box(frame,0,h-t,-.08,w,t,.14);k.box(frame,0,-.08,.02,w+.3,.1,.3);for(let i=1;i<bars;i++)k.box(frame,-w/2+i*w/bars,0,-.1,.045,h,.06);k.box(frame,0,h*.62,-.1,w,.045,.06);if(shutter)for(const s of[-1,1])k.at(s*w/2,0,.02,s*-.35,q=>{q.box(shutter,s*w/4,0,0,w/2,h,.045);const n=Math.floor(h/.14);for(let i=1;i<n;i++)q.add(shutter,new T.BoxGeometry(w/2-.12,.03,.05),s*w/4,i*h/n,.03,0,.5)})})}
  // row of small blocks under a cornice
  dentils(m,x,y,z,len,ry=0,s=.12){return this.at(x,y,z,ry,k=>{const n=Math.floor(len/(s*2));for(let i=0;i<n;i++)k.box(m,-len/2+(i+.5)*len/n,0,s*.4,s,s*1.2,s*.8)})}
  // railing of turned balusters, facing +z
  balustrade(m,x,y,z,len,h=.95,ry=0){return this.at(x,y,z,ry,k=>{k.box(m,0,0,0,len,.12,.24).box(m,0,h-.12,0,len,.12,.28);const n=Math.max(1,Math.round(len/.27)),b=h-.24;for(let i=0;i<n;i++)k.lathe(m,-len/2+(i+.5)*len/n,.12,0,[[.07,0],[.045,b*.12],[.085,b*.38],[.04,b*.72],[.07,b*.9],[.07,b]],7)})}
  // simple bars for modern or shop railings
  rail(m,x,y,z,len,h=1,ry=0,gap=.13){return this.at(x,y,z,ry,k=>{k.box(m,0,h-.05,0,len,.05,.05).box(m,0,.08,0,len,.04,.04);for(let i=0,n=Math.round(len/gap);i<=n;i++)k.box(m,-len/2+i*len/n,.08,0,.018,h-.1,.018)})}
  // blocks at a corner
  quoins(m,x,y,z,h,w=.55,ry=0){return this.at(x,y,z,ry,k=>{for(let i=0;i*.42<h-.2;i++)k.box(m,0,i*.42,0,i%2?w:w*.68,.38,.1)})}
  aircon(x,y,z,ry=0){return this.at(x,y,z,ry,k=>{const w=mat.flat(0xd8d6cc,.6);k.box(w,0,0,.2,.8,.56,.3);k.add(mat.flat(0x2a2c2c,.8),new T.CylinderGeometry(.2,.2,.02,14),-.12,.28,.36,0,Math.PI/2);k.box(mat.flat(0x55585a,.6,.4),-.3,-.06,.1,.04,.05,.4).box(mat.flat(0x55585a,.6,.4),.3,-.06,.1,.04,.05,.4)})}
  downpipe(x,y,z,h,hex=0xcfc8b8){const m=mat.flat(hex,.7);this.cyl(m,x,y,z,.05,h,.05,8);for(let i=.6;i<h;i+=1.8)this.box(m,x,y+i,z,.16,.05,.13);return this}
  // board with text; draw your own lettering style. Text only, no logos.
  sign(text,x,y,z,w,h,{bg='#7a1f1a',fg='#f3d58a',ry=0,font='bold 74px Georgia, "Noto Serif CJK SC", serif',vertical=false,frame=0x3a2418}={}){const W=Math.min(1024,Math.max(96,Math.round(w/h*128))),H=vertical?Math.min(1024,Math.round(h/w*128)):128,V=vertical?128:W;return this.at(x,y,z,ry,k=>{k.box(mat.flat(frame,.6),0,0,0,w+.08,h+.08,.06);k.add(mat.picture($c(["sg",0,1,2,3,"x",4],text,bg,fg,V,H),V,H,(c,a,b)=>{c.fillStyle=bg;c.fillRect(0,0,a,b);c.fillStyle=fg;c.font=font;c.textAlign='center';c.textBaseline='middle';if(vertical){const t=[...text],q=b/(t.length+.4);t.forEach((u,i)=>c.fillText(u,a/2,q*(i+.7),a*.86))}else c.fillText(text,a/2,b*.53,a*.92);c.globalAlpha=.1;c.fillStyle='#000';for(let i=0;i<40;i++)c.fillRect((i*137)%a,(i*61)%b,2,(i*29)%40)}),new T.PlaneGeometry(w,h),0,h/2+.04,.035)})}
  lantern(x,y,z,r=.2){const g=mat.flat(0xd9a93a,.4,.6);return this.lathe(mat.lamp(0xc8281c),x,y-r*1.7,z,[[r*.45,0],[r*.9,r*.35],[r,r*.8],[r*.9,r*1.25],[r*.45,r*1.6]],12).cyl(g,x,y-r*1.78,z,r*.45,.03,r*.45,10).cyl(g,x,y-r*.1,z,r*.45,.03,r*.45,10).cyl(mat.flat(0xb02a1c),x,y-r*2.8,z,.02,r,.035,5)}
  // big leafy plant in a glazed pot
  pot(x,y,z,s=1,hex=0x2f5d63){this.lathe(mat.flat(hex,.3),x,y,z,[[.12*s,0],[.2*s,.12*s],[.23*s,.3*s],[.2*s,.38*s],[.17*s,.36*s]],12);const g=mat.flat(0x35602c,.7);for(let i=0;i<14;i++){const a=i*2.4,l=(.5+.35*((i*7)%5)/5)*s,q=new T.PlaneGeometry(.11*s,l,1,3),p=q.attributes.position;for(let j=0;j<p.count;j++){const t=p.getY(j)/l+.5;p.setX(j,p.getX(j)*Math.sin((t*.85+.15)*Math.PI));p.setZ(j,t*t*l*.45);p.setY(j,t*l)}q.computeVertexNormals();const b=q.clone();b.index.array.reverse();this.add(g,q,x,y+.34*s,z,a,.25);this.add(g,b,x,y+.34*s,z,a,.25)}return this}
  // folding metal shop gate
  shutterGate(x,y,z,w,h,hex=0x8d9796,ry=0){return this.at(x,y,z,ry,k=>{const m=mat.flat(hex,.5,.5);for(let i=0,n=Math.round(h/.11);i<n;i++)k.add(m,new T.BoxGeometry(w,.085,.03),0,(i+.5)*h/n,0,0,.18);k.box(m,-w/2,0,.02,.07,h,.09).box(m,w/2,0,.02,.07,h,.09).box(m,0,h,.02,w+.14,.28,.2)})}
  awning(m,x,y,z,w,d=1.3,drop=.5,ry=0){return this.at(x,y,z,ry,k=>{const g=new T.PlaneGeometry(w,Math.hypot(d,drop)),q=g.clone();q.index.array.reverse();const a=-Math.PI/2+Math.atan2(drop,d);k.add(m,g,0,-drop/2,d/2,0,a).add(m,q,0,-drop/2,d/2,0,a).box(m,0,-drop-.2,d,w,.2,.02)})}
  // sagging wire with optional bulbs between two points
  wire(a,b,sag=.5,bulbs=0,hex=0x1a1a1a){const v=[];for(let i=0;i<=10;i++){const t=i/10;v.push(new T.Vector3(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t))}const c=new T.CatmullRomCurve3(v);this.add(mat.flat(hex,.8),new T.TubeGeometry(c,12,.012,3));for(let i=0;i<bulbs;i++){const p=c.getPoint((i+.5)/bulbs);this.add(mat.lamp(0xffd9a0),new T.IcosahedronGeometry(.05,1),p.x,p.y-.06,p.z)}return this}
  // anything that must stay a separate object (instanced or moving)
  object(o){this.extra.push(o);return this}
  tris(){let n=0;for(const l of this.b.values())for(const g of l)n+=g.attributes.position.count/3;return n|0}
  done(shadow=true){const g=new T.Group();for(const[m,l]of this.b){const o=new T.Mesh(join(l),m);o.castShadow=shadow&&!m.userData.noShadow;o.receiveShadow=true;if(m.transparent&&m.userData.noShadow)o.renderOrder=3;g.add(o)}for(const o of this.extra)g.add(o);if(LITE)this.b=new Map();/* a sign that is painted later holds on to this kit: not to all its loose parts */return g}}
export {T};
