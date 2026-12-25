// The electric intercity train to Ipoh, six cars, after photographs of the real one at the station: long sloping nose, black windscreen in a yellow and a blue
// band, one dark window band down white sides, lit seats behind the glass. No operator name or logo.
// The rails are drawn 10 cm above the bare ground that onRail gives.
// makeTrain(onRail) -> group with at(s): the tip of the nose stands at s metres along the line. onRail(s) -> {x,y,z}.
// Paint, glass and the rooms behind the windows are worked out per pixel, so the whole train is one material and three draw calls.
import * as T from 'three';import {attribute,cameraPosition,color,cross,dot,float,fract,fwidth,max,min,mix,normalWorldGeometry,normalize,positionGeometry,positionWorld,select,sign,smoothstep,step,varying,vec2,vec3} from 'three/tsl';
import {night} from './lm/kit.js';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const PI=Math.PI,L=10.95,NOSE=5.9,TIP=1.16,N=6,GAP=22.6; // half length of a car, length and tip height of the nose, cars, metres from car to car
// half outline of a car, from the keel up and over to the middle of the roof
const OUT=[[0,.60],[1.12,.60],[1.24,.70],[1.32,.95],[1.385,1.3],[1.40,1.6],[1.40,2.0],[1.395,2.4],[1.38,2.75],[1.335,3.02],[1.24,3.26],[1.07,3.45],[.82,3.59],[.5,3.67],[.22,3.695],[0,3.70]],RING=[...OUT,...OUT.slice(1,-1).reverse().map(p=>[-p[0],p[1]])];
const curve=(v,n)=>Math.pow(Math.max(0,1-Math.pow(v,n)),1/n);
// skin through rings of points; closed at the back with a flat end
function skin(Z,at){const P=[],I=[],n=RING.length;for(const z of Z)for(const p of RING)P.push(...at(p,z));for(let j=0;j<Z.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;I.push(a,b,a+n,b,b+n,a+n)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g.toNonIndexed()}
// kind 0: painted skin. kind 1: plain part in its own colour, r = roughness
const part=(g,hex=0xffffff,r=.8,kind=1)=>{if(g.index)g=g.toNonIndexed();for(const k of Object.keys(g.attributes))if(k!='position'&&k!='normal')g.deleteAttribute(k);const n=g.attributes.position.count,c=new T.Color(hex),C=new Float32Array(n*3),A=new Float32Array(n*2);for(let i=0;i<n;i++){C.set([c.r,c.g,c.b],i*3);A.set([kind,r],i*2)}g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('aP',new T.BufferAttribute(A,2));return g};
const box=(x,y,z,w,h,d,hex,r,rx=0)=>part(new T.BoxGeometry(w,h,d).rotateX(rx).translate(x,y+h/2,z),hex,r),bar=(a,b,r,hex)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),l=A.distanceTo(B);return part(new T.CylinderGeometry(r,r,l,5,1,true).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize())).translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2),hex,.5)};
const IRON=0x2a2826,DARK=0x17191b,GREY=0x8d9496;
function under(k,z0,z1){for(const z of[-7.3,7.3]){for(const e of[-1.05,1.05]){for(const s of[-1,1])k.push(part(new T.CylinderGeometry(.43,.43,.12,18).rotateZ(PI/2).translate(s*.56,.15,z+e),0x5c5a57,.45),box(s*.86,.02,z+e,.16,.3,.34,IRON));k.push(part(new T.CylinderGeometry(.08,.08,1.2,8).rotateZ(PI/2).translate(0,.15,z+e),0x5c5a57,.5))}
    for(const s of[-1,1])k.push(box(s*.84,.2,z,.14,.2,2.9,IRON),part(new T.CylinderGeometry(.14,.14,.3,10).translate(s*.84,.5,z),DARK,.7),bar([s*.92,.3,z-.75],[s*.92,.46,z+.75],.035,GREY));k.push(box(0,.26,z,1.5,.24,.7,IRON))}
  for(let z=z0,i=0;z<z1;i++){const w=[1.5,.9,2.1,1.2][i%4];if(z+w>z1)break;for(const s of[-1,1])k.push(box(s*.72,[.12,.2,.08,.16][i%4],z+w/2,.72,.5,w-.14,[0x3a3632,0x4b463f,0x34373a][i%3]));z+=w}}
function midCar(){const k=[part(skin([-L,L],(p,z)=>[p[0],p[1],z]),0xffffff,.3,0)];for(const s of[-1,1]){const q=new T.ShapeGeometry(new T.Shape(RING.map(p=>new T.Vector2(p[0]*.995,p[1]))));if(s<0)q.rotateY(PI);k.push(part(q.translate(0,0,s*L),0x43474a,.7))}
  under(k,-5,5.1);k.push(box(0,.9,L+.17,1.9,2.35,.36,DARK));for(const z of[-5.6,5.6]){k.push(box(0,3.6,z,1.66,.3,3.1,0xb9bec0,.6));for(const s of[-1,1])for(let i=0;i<4;i++)k.push(box(s*.84,3.66,z-1.1+i*.74,.03,.16,.52,DARK))}k.push(box(0,3.62,0,1.1,.13,3.4,0x8f9698,.7));return mergeGeometries(k)}
function cabCar(){const Z=[-L,L-NOSE];for(let i=1;i<=26;i++)Z.push(L-NOSE+NOSE*Math.sin(i/26*PI/2));
  const at=(p,z)=>{const q=Math.max(0,(z-L+NOSE)/NOSE),w=curve(q,2.9)*(1-.10*q),up=curve(q,1.62),dn=curve(q,5.5);return[p[0]*w,p[1]>TIP?TIP+(p[1]-TIP)*up:TIP-(TIP-p[1])*dn,z]},k=[part(skin(Z,at),0xffffff,.3,0)];
  k.push(part(new T.ShapeGeometry(new T.Shape(RING.map(p=>new T.Vector2(p[0]*.995,p[1])))).rotateY(PI).translate(0,0,-L),0x43474a,.7));under(k,-5,3.4);
  // snow plough, wipers, air unit, aerial
  k.push(box(0,.2,L-1.05,1.9,.42,.12,DARK,.8,-.3),box(0,3.6,-5.6,1.66,.3,3.1,0xb9bec0,.6));for(const s of[-1,1])for(let i=0;i<4;i++)k.push(box(s*.84,3.66,-6.7+i*.74,.03,.16,.52,DARK));
  const on=(x,z)=>{const q=(z-L+NOSE)/NOSE,w=curve(q,2.9)*(1-.1*q)*1.4,h=OUT.findIndex(p=>p[1]>2&&p[0]<=Math.abs(x)*1.4/w),a=OUT[h-1],b=OUT[h],t=(Math.abs(x)*1.4/w-a[0])/(b[0]-a[0]||1);return[x,TIP+(a[1]+(b[1]-a[1])*t-TIP)*curve(q,1.62)+.03,z]};
  for(const s of[-1,1])k.push(bar(on(s*.12,L-1.02),on(s*.62,L-2.1),.018,DARK));k.push(box(0,3.7,1.2,.1,.34,.5,0xe4e7e6,.4));return mergeGeometries(k)}
function pantograph(){const k=[],y=3.78;for(const s of[-1,1])k.push(bar([s*.55,y,-.9],[s*.55,y,.9],.035,GREY),bar([s*.5,y+.05,-.7],[s*.34,y+1.02,.62],.028,GREY),bar([s*.34,y+1.02,.62],[s*.42,y+1.92,-.1],.022,GREY));for(const z of[-.9,.9])k.push(bar([-.55,y,z],[.55,y,z],.035,GREY));for(const z of[-.2,.0])k.push(bar([-.85,y+1.94,z],[.85,y+1.94,z],.024,DARK));for(const s of[-1,1])for(const z of[-.7,.7])k.push(part(new T.CylinderGeometry(.07,.09,.2,8).translate(s*.55,y-.12,z),0x6b2f22,.4));return mergeGeometries(k)}
let MAT;function paint(){if(MAT)return MAT;const m=MAT=new T.MeshStandardNodeMaterial(),A=attribute('aP','vec2'),p=positionGeometry,ax=p.x.abs(),y=p.y,skinN=step(A.x,.5),aa=v=>fwidth(v).max(.002),band=(v,a,b)=>{const w=aa(v);return smoothstep(float(a).sub(w),float(a).add(w),v).mul(smoothstep(float(b).add(w),float(b).sub(w),v))};
  const cab=varying(attribute('aCab','float')),tail=varying(attribute('aTail','float')),q=p.z.sub(L-NOSE).mul(cab).toVar(),onNose=step(.001,q); // q: metres past the foot of the nose
  // --- side of a car
  const z=p.z.toVar(),end=select(cab.greaterThan(.5).and(z.greaterThan(0)),float(4.35),float(10.25)),r=.42,bx=max(z.abs().sub(end.sub(r)),0),by=max(y.sub(2.14).abs().sub(.43-r),0),dk=vec2(bx,by).length().toVar(),belt=smoothstep(r,float(r).sub(aa(dk).max(.012)),dk).mul(step(1.2,ax)).toVar();
  const door=z.abs().sub(8.55).toVar(),isDoor=step(door.abs(),.62),cell=z.div(1.56),ci=fract(cell).sub(.5).mul(1.56).toVar(),pw=select(isDoor.greaterThan(.5),door.abs().sub(.27),ci.abs().sub(.62)),ph=y.sub(2.14).abs().sub(.36),pd=max(pw,ph).toVar(),wall=step(7.8,z.abs()).mul(isDoor.oneMinus()),pane=smoothstep(.012,-.012,pd).mul(belt).mul(wall.oneMinus()).toVar();
  let c=mix(color(0xe9ecea),color(0xcfd5d6),smoothstep(1.55,.7,y));const add=(k,hex)=>{c=mix(c,color(hex),k)},off=onNose.oneMinus(),low=smoothstep(2.62,2.58,q.sub(y.mul(1.2))),strip=smoothstep(1.92,1.88,q);
  add(band(y,.93,1.09).mul(low),0x1f56a4);add(band(y,1.11,1.17).mul(low),0xf2c21a);add(band(y,3.02,3.07).mul(strip),0xf2c21a);add(band(y,3.09,3.40).mul(strip),0x2f69b2);add(step(3.40,y).mul(strip),0xaab4ba);
  const seam=smoothstep(.014,.004,door.abs().sub(.64).abs()).mul(step(y,3.0)).mul(step(1.17,y)).mul(step(1.2,ax)).mul(off);
  add(seam.mul(.8),0x33383b);add(belt,0x23282c);add(step(y,.74),0x3b4043);
  // --- nose, in side view: f = distance in front of a slanting line from the roof down to the lamp
  const f=q.sub(1.15).mul(.50).add(y.sub(3.36).mul(.866)).add(max(q.sub(3.3),0).mul(.10)).toVar(),fw=aa(f).max(.006),front=v=>smoothstep(float(v).sub(fw),float(v).add(fw),f).mul(onNose),sill=float(2.02).add(ax.mul(ax).mul(.22)),screen=front(.46).mul(smoothstep(-.008,.008,y.sub(sill))).toVar();
  add(front(.0),0x1c4f9f);add(front(.20),0xf4c216);add(front(.43).mul(smoothstep(-.05,-.03,y.sub(sill))),0x0b0d0f);
  const quarter=band(f,-.74,-.13).mul(smoothstep(2.02,2.05,y)).mul(smoothstep(.75,.80,q)).toVar();add(quarter,0x0c0f11);add(smoothstep(.95,.93,y).mul(onNose),0xe4e8e7);add(smoothstep(.76,.74,y).mul(onNose),0x3b4043);
  add(smoothstep(.016,.004,vec2(ax,y.sub(.55)).length().sub(.93).abs()).mul(smoothstep(4.6,4.9,q)).mul(.75),0x3a3a30); // joint of the coupler cover
  // head lamps: a long lens under the blue band, white ahead and red at the tail
  const lu=q.sub(4.28),lv=y.sub(1.50),la=lu.mul(.93).sub(lv.mul(.37)),lb=lu.mul(.37).add(lv.mul(.93)),lens=smoothstep(1.06,.94,vec2(la.div(.50),lb.div(.125)).length()).mul(onNose).toVar(),bulb=smoothstep(.095,.075,vec2(la.sub(.17),lb).length()).add(smoothstep(.075,.055,vec2(la.add(.10),lb).length())).min(1).mul(lens);
  add(lens,0xa9b0b2);
  // --- rooms behind the glass: seats, back wall, ceiling lamps, found by following the view ray inside
  const n=normalize(normalWorldGeometry.mul(vec3(1,0,1))),Zw=cross(n,vec3(0,1,0)).mul(sign(p.x)),d=normalize(positionWorld.sub(cameraPosition)),dn=max(dot(d,n).negate(),.12),dz=dot(d,Zw).div(dn).toVar(),dy=d.y.div(dn).toVar(),lod=smoothstep(.30,.10,fwidth(z)).toVar();
  const tb=float(2.45),tc=select(dy.greaterThan(.001),float(3.02).sub(y).div(max(dy,.001)),float(99)),tf=select(dy.lessThan(-.001),float(1.28).sub(y).div(min(dy,-.001)),float(99)),t=min(tb,min(tc,tf)).toVar(),hz=z.add(dz.mul(t)),hy=y.add(dy.mul(t));
  const lamp=smoothstep(.13,.09,t.sub(.85).abs()).add(smoothstep(.13,.09,t.sub(1.62).abs())).min(1),back=mix(vec3(.62,.57,.48),vec3(.30,.40,.48),step(fract(hz.div(1.56)).sub(.5).abs(),.40).mul(step(1.82,hy)).mul(step(hy,2.48))),ceil=mix(vec3(.70,.66,.58),vec3(5,4.4,3.4),lamp),room0=select(tb.lessThanEqual(t.add(.001)),back,select(tc.lessThan(tf),ceil,vec3(.16,.15,.15)));
  const row=D=>{const sz=z.add(dz.mul(D)).div(.94),sy=y.add(dy.mul(D)),u=fract(sz).sub(.5).abs(),k=smoothstep(.30,.27,u.add(max(sy.sub(2.12),0).mul(1.2))).mul(step(sy,2.30)).mul(step(1.28,sy));return[k,mix(mix(vec3(.05,.10,.20),vec3(.13,.20,.33),smoothstep(.27,.1,u)),vec3(.62,.60,.54),smoothstep(2.10,2.12,sy))]};
  const[k2,s2]=row(1.75),[k1,s1]=row(.5);let room=mix(room0,s2.mul(1.1),k2);room=mix(room,s1,k1);room=mix(vec3(.42,.39,.33),room,lod);
  const cellD=step(.5,isDoor),glow=mix(float(.34),float(1.25),night),dash=vec3(.20,.17,.12).mul(smoothstep(3.1,2.1,y));
  const wash=vec3(1,.93,.80);m.colorNode=mix(attribute('color','vec3'),mix(c,vec3(.018),pane.max(screen).max(quarter)),skinN);
  m.roughnessNode=mix(A.y,mix(float(.30),float(.07),pane.max(screen).max(quarter).max(lens.mul(.8))).add(belt.mul(pane.oneMinus()).mul(.12)).add(step(y,.74).mul(.4)),skinN);m.metalnessNode=float(0);
  m.emissiveNode=room.mul(wash).mul(pane).mul(glow).mul(cellD.mul(-.35).add(1)).add(dash.mul(screen).mul(night.mul(.5).add(.12))).add(mix(vec3(9,8.6,7.6),vec3(3.4,.10,.05),tail).mul(bulb)).mul(skinN);
  return m}
export function makeTrain(onRail){const g=new T.Group(),m=paint(),mats=(geo,n,cab)=>{const k=geo.attributes.position.count;geo.setAttribute('aCab',new T.BufferAttribute(new Float32Array(k).fill(cab),1));geo.setAttribute('aTail',new T.InstancedBufferAttribute(new Float32Array(n).map((_,i)=>i),1));const o=new T.InstancedMesh(geo,m,n);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);g.add(o);return o};
  const ends=mats(cabCar(),2,1),mid=mats(midCar(),N-2,0),pan=mats(pantograph(),1,0),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(0,0,0,'YXZ'),V=new T.Vector3(),W=new T.Vector3(1,1,1);
  // each car hangs between its two bogies, so it follows a bend without a kink
  g.at=s=>{for(let i=0;i<N;i++){const c=s-11-i*GAP,a=onRail(c+7.3),b=onRail(c-7.3),dx=a.x-b.x,dy=a.y-b.y,dz=a.z-b.z,last=i==N-1;V.set((a.x+b.x)/2,(a.y+b.y)/2+.38,(a.z+b.z)/2);Q.setFromEuler(E.set(-Math.atan2(dy,Math.hypot(dx,dz))*(last?-1:1),Math.atan2(dx,dz)+(last?PI:0),0));M.compose(V,Q,W);if(i==0||last)ends.setMatrixAt(last?1:0,M);else mid.setMatrixAt(i-1,M);if(i==2)pan.setMatrixAt(0,M)}for(const o of[ends,mid,pan])o.instanceMatrix.needsUpdate=true};
  g.userData.tris=[ends,mid,pan].reduce((n,o)=>n+o.geometry.attributes.position.count/3*o.count,0);return g}
