// Kallumalai Arulmigu Subramaniar Temple, Jalan Raja Musa Aziz, at the foot of Gunung Cheroh.
// Local axes: +z = temple front (south-west, towards the forecourt), -x = the limestone cliff, +x = the lane by the river.
// The big map outline here is the hall, the small one the front shrine, the long thin one a covered walk. The cliff is part of the model because the terrain grid is too coarse for it.
import {Kit,mat,night,T} from './kit.js';
import {modelWorldMatrix,texture,uv,positionWorld,normalWorld,vec2,vec3,color,mix,smoothstep,mx_noise_float,mx_fractal_noise_float} from 'three/tsl';
export const info={id:'kallumalai',name:'Kallumalai Arulmigu Subramaniar Temple',cat:'temple',x:1237.7,z:-1223.3,ry:-.848,hide:6,clear:30,label:24,
  solid:[[0,-3.6,14.4,32.2],[-4.7,16.1,6.2,8],[4.7,16.1,6.2,8],[-18.6,30,6.6,15.2],[20.5,2.6,4.4,8],[-62,-13,37,108],[-9.6,54,1.4,1.4],[3.6,54,1.4,1.4]],enter:[0,22]};
// ---- colours: one small swatch picture, so the whole painted tower is a single draw call
const C={sea:0x7db2ae,sea2:0x5b9896,pale:0xbcd6cb,cream:0xf1e6cb,white:0xf5f1e6,sky:0x6fb4cf,blue:0x2f6fae,navy:0x27457f,pink:0xe58f9c,rose:0xbf566b,red:0xa8332d,orange:0xd98a45,yellow:0xe8c566,gold:0xcb9b3a,green:0x4a8c62,mint:0x9ac8aa,teal:0x3f8b8e,purple:0x7a4f97,brown:0x8a5638,skin:0xd9a679,skin2:0xb67a4e,skin3:0x6d9cc4,dark:0x2a1d1a,stone:0xa8a294,maroon:0x7d2a2c,
    // small painted things (pipes, chairs, bins, plants, wood) go into the same swatch picture
    ...Object.fromEntries([0xe6d8b4,0x2a2c2c,0xd8d6cc,0x3a2418,0xcfc8b8,0xb0372c,0x2f6fae,0xf2efe2,0xe8dfae,0xc9dbe6,0x2f5d4a,0x2b2b2e,0x8a4a2a,0x35602c,0x5a3a24,0x55585a,0x1a1a1a].map(h=>[h.toString(16).padStart(6,'0'),h]))},
  CN=Object.keys(C),ID=Object.fromEntries(CN.map((n,i)=>[n,i]));
let PM,RM,WM={};
// the kit's plaster with a soft warm wash at night, as if lit by the lamps on the walls
const wallMat=(hex=0xf0e2bd)=>WM[hex]??=(()=>{const a=mat.plaster(hex,.4),m=new T.MeshStandardNodeMaterial();m.colorNode=a.colorNode;m.normalNode=a.normalNode;m.roughnessNode=a.roughnessNode;m.emissiveNode=a.colorNode.mul(vec3(1,.7,.4)).mul(night).mul(smoothstep(5.5,1,positionWorld.y.sub(modelWorldMatrix.element(3).y)).mul(.1).add(.06));return m})();
const palMat=()=>PM??=(()=>{const c=document.createElement('canvas');c.width=CN.length*4;c.height=4;const x=c.getContext('2d');CN.forEach((n,i)=>{x.fillStyle='#'+C[n].toString(16).padStart(6,'0');x.fillRect(i*4,0,4,4)});const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=T.LinearFilter;
  const m=new T.MeshStandardNodeMaterial({roughness:.8}),p=positionWorld,n=mx_fractal_noise_float(vec3(p.x.mul(1.1),p.y.mul(.35),p.z.mul(1.1)),3).mul(.5).add(.5),s=mx_fractal_noise_float(vec3(p.x.mul(3.2),p.y.mul(.3),p.z.mul(3.2)),2).mul(.5).add(.5),f=mx_noise_float(p.mul(9)).mul(.5).add(.5),k=texture(t,vec2(uv().x,.5)).rgb,g=k.dot(vec3(.3,.6,.1));
  // sun-faded paint, dark rain streaks, and dirt in the corners (uv.y holds the corner shade)
  m.colorNode=mix(k,vec3(g).mul(vec3(1.06,1,.92)),n.mul(.3)).mul(f.mul(.16).add(.88)).mul(mix(vec3(1),vec3(.42,.4,.35),smoothstep(.55,.85,s.mul(.7).add(n.mul(.35))).mul(.7))).mul(uv().y);m.normalNode=mat.plaster(0xf0e2bd,.4).normalNode;m.emissiveNode=k.mul(vec3(1,.76,.48)).mul(uv().y).mul(night).mul(.26);return m})();
const rockMat=()=>RM??=(()=>{const m=new T.MeshStandardNodeMaterial({roughness:.96}),p=positionWorld,a=mx_fractal_noise_float(vec3(p.x.mul(.3),p.y.mul(.045),p.z.mul(.3)),4).mul(.5).add(.5),b=mx_fractal_noise_float(p.mul(vec3(.07,.05,.07)),3).mul(.5).add(.5),f=mx_fractal_noise_float(p.mul(vec3(1.3,.5,1.3)),3).mul(.5).add(.5);
  const r=mix(color(0x5f5e58),color(0xbab5a6),smoothstep(.25,.72,a)),o=mix(r,color(0xb07a48),smoothstep(.56,.74,b).mul(.6)),d=mix(o,color(0x35352f),smoothstep(.6,.8,a.oneMinus().mul(.6).add(b.oneMinus().mul(.4))).mul(.75));
  m.normalNode=mat.rock().normalNode;m.colorNode=mix(d,color(0x2f4a1e),smoothstep(.35,.75,normalWorld.y.add(f.sub(.5).mul(.6)))).mul(f.mul(.6).add(.68));return m})();
// template: positions, normals and a colour slot per corner; zero-size and hidden back triangles are dropped
const tpl=(g,slot=()=>0,back=true)=>{const q=g.index?g.toNonIndexed():g,P=q.attributes.position.array,N=q.attributes.normal.array,o={p:[],n:[],s:[]},a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();for(let i=0;i<P.length;i+=9){a.fromArray(P,i);b.fromArray(P,i+3).sub(a);c.fromArray(P,i+6).sub(a);if(b.cross(c).length()<4e-5||!back&&N[i+2]<-.9)continue;for(let j=0;j<9;j++){o.p.push(P[i+j]);o.n.push(N[i+j])}const v=slot((P[i+1]+P[i+4]+P[i+7])/3);o.s.push(v,v,v)}return o};
// a pointed or round fan shape standing on y=0, unit width, facing +z
const fan=(pts,d)=>{const g=new T.ExtrudeGeometry(new T.Shape(pts.map(q=>new T.Vector2(q[0],q[1]))),{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return g};
const HS=[[-.34,0],[.34,0],[.47,.15],[.5,.36],[.44,.58],[.3,.76],[.12,.88],[0,1.1],[-.12,.88],[-.3,.76],[-.44,.58],[-.5,.36],[-.47,.15]];
// tiny ones: a raised rosette without a back
const bud=()=>{const o=[[-.34,0],[.34,0],[.5,.36],[.3,.76],[0,1.1],[-.3,.76],[-.5,.36]],p=[];o.forEach((a,i)=>{const b=o[(i+1)%o.length];p.push(a[0],a[1],0,b[0],b[1],0,0,.44,.5)});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g};
// soft painted figures: skirt, chest, sash, two arms, head, tall crown. Poses: standing, hand raised, seated
const lat=(pts,n)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n),limb=(a,b,r,n)=>{const v=new T.Vector3(...b).sub(new T.Vector3(...a)),l=v.length(),g=new T.CylinderGeometry(r*.8,r,l,n,1,true).translate(0,l/2,0);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));return g.translate(...a)};
const figs=(n,tag)=>{const big=n>6,m=big?6:3,part=L=>{const o={p:[],n:[],s:[]};for(const[g,sl]of L){const q=tpl(g,()=>sl);o.p.push(...q.p);o.n.push(...q.n);o.s.push(...q.s)}return o};
  const top=dy=>[[lat(big?[[.1,.42],[.115,.52],[.165,.64],[.13,.7],[.04,.72]]:[[.1,.42],[.168,.64],[.04,.72]],n).scale(1,1,.72).translate(0,dy,0),1],[lat(big?[[.045,.7],[.075,.78],[.07,.84],[.05,.87]]:[[.045,.7],[.078,.79],[.055,.87]],n).translate(0,dy,.01),1],[lat(big?[[.085,.835],[.095,.87],[.07,.93],[.075,.95],[.03,1.03],[.001,1.09]]:[[.092,.84],[.001,1.09]],n).translate(0,dy,0),2]];
  const arm=(s,up,dy)=>up?[[limb([s*.16,.66+dy,0],[s*.26,.6+dy,.06],.035,m),1],[limb([s*.26,.6+dy,.06],[s*.24,.8+dy,.12],.03,m),1]]:[[limb([s*.16,.66+dy,0],[s*.215,.48+dy,.02],.035,m),1],[limb([s*.215,.48+dy,.02],[s*.1,.44+dy,.15],.03,m),1]];
  const skirt=lat(big?[[.13,0],[.15,.03],[.105,.2],[.13,.36],[.118,.44]]:[[.15,0],[.105,.2],[.12,.44]],n),belt=lat([[.118,.41],[.135,.44],[.112,.48]],n),B=big?[[belt,2]]:[];
  return{[$c(["fig",0],tag)]:part([...top(0),...arm(1,0,0),...arm(-1,0,0),[skirt,0],...B]),[$c(["wave",0],tag)]:part([...top(0),...arm(1,1,0),...arm(-1,0,0),[skirt,0],...B]),[$c(["sit",0],tag)]:part([...top(-.2),...arm(1,1,-.2),...arm(-1,0,-.2),[lat([[.27,0],[.29,.07],[.115,.25]],n).scale(1,1,.8),0]])}};
let TP;
const tp=()=>TP??={box:tpl(new T.BoxGeometry(1,1,1).translate(0,.5,0)),
  // cornice: flares out going up, like a rolled eave
  cor:tpl((()=>{const g=new T.CylinderGeometry(.7071,.655,1,4,1).rotateY(Math.PI/4).translate(0,.5,0).toNonIndexed();g.computeVertexNormals();return g})()),
  tap:tpl((()=>{const g=new T.CylinderGeometry(.58,.7071,1,4,1).rotateY(Math.PI/4).translate(0,.5,0).toNonIndexed();g.computeVertexNormals();return g})()),
  ...figs(5,''),...figs(12,'L'),
  dome:tpl(new T.LatheGeometry([[.42,0],[.52,.25],[.4,.62],[.16,.86],[.001,1.2]].map(p=>new T.Vector2(...p)),7),y=>y>.9?1:0),
  kal:tpl(new T.LatheGeometry([[.16,0],[.1,.12],[.3,.32],[.24,.5],[.07,.6],[.12,.68],[.001,1]].map(p=>new T.Vector2(...p)),8)),
  arch:tpl(fan(HS,1),()=>0,false),fan:tpl(fan(HS,1)),bud:tpl(bud()),pin:tpl(new T.CylinderGeometry(.5,.5,1,5,1,true).translate(0,.5,0)),post:tpl(new T.CylinderGeometry(.5,.5,1,10,1,true).translate(0,.5,0))};
class Pal{constructor(){this.sh=[1,1];this.p=[];this.n=[];this.u=[];this.at(0,0,0)}
  at(x,y,z,ry=0){this.o=[x,y,z,Math.cos(ry),Math.sin(ry)];return this}
  put(t,x,y,z,sx,sy,sz,cols,ry=0){t=tp()[t];const c=Math.cos(ry),s=Math.sin(ry),[ox,oy,oz,C2,S2]=this.o;if(!Array.isArray(cols))cols=[cols];const N=CN.length;
    for(let i=0,k=0;i<t.p.length;i+=3,k++){let a=t.p[i]*sx,b=t.p[i+2]*sz,X=a*c+b*s+x,Z=-a*s+b*c+z;this.p.push(X*C2+Z*S2+ox,t.p[i+1]*sy+y+oy,-X*S2+Z*C2+oz);let nx=t.n[i]/sx,ny=t.n[i+1]/sy,nz=t.n[i+2]/sz;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;a=nx*c+nz*s;b=-nx*s+nz*c;this.n.push(a*C2+b*S2,ny,-a*S2+b*C2);this.u.push((ID[cols[Math.min(t.s[k],cols.length-1)]]+.5)/N,this.sh[0]+(this.sh[1]-this.sh[0])*Math.min(1,Math.max(0,t.p[i+1])))}return this}
  shade(a=1,b=a){this.sh=[a,b];return this}
  // stacked bands on a long side wall
  mouldZ(x,y,z,L,s,b){for(const[c,o,h]of b){this.put('box',x+s*o/2,y,z,o,h,L,c);y+=h}return this}
  box(x,y,z,w,h,d,c){return this.put('box',x,y,z,w,h,d,c)}
  flush(k){for(const[m,l]of k.b){const i=m.isMeshStandardMaterial&&!m.map&&!m.colorNode&&m.metalness<.5?ID[m.color.getHexString()]:undefined;if(i===undefined)continue;for(const q of l){const u=q.attributes.uv;for(let j=0;j<u.count;j++)u.setXY(j,(i+.5)/CN.length,1);k.add(palMat(),q)}k.b.delete(m)}
    const g=new T.BufferGeometry();for(const[n,a,s]of[['position',this.p,3],['normal',this.n,3],['uv',this.u,2]])g.setAttribute(n,new T.Float32BufferAttribute(a,s));k.add(palMat(),g)}}
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
// points spaced evenly round a rectangle: [x,z,facing]
const ring=(w,d,n,off=.5)=>Array.from({length:n},(_,i)=>{let t=((i+off)/n)*2*(w+d);if(t<w)return[t-w/2,d/2,0];t-=w;if(t<d)return[w/2,d/2-t,Math.PI/2];t-=d;if(t<w)return[w/2-t,-d/2,Math.PI];t-=w;return[-w/2,t-d/2,-Math.PI/2]});
const CLOTH=['red','yellow','blue','green','orange','rose','purple','teal','white','pink'],SKIN=['skin','skin','skin2','skin3','skin'];
const figure=(P,r,x,y,z,h,ry)=>{const a=h*(.92+r()*.16);P.shade(.6,1.02).put(['fig','fig','wave','sit'][r()*4|0],x,y,z,a*1.2,a,a*1.05,[CLOTH[r()*CLOTH.length|0],SKIN[r()*SKIN.length|0],'gold'],ry).shade()};
// ---- the seven-tier tower. 528 small figures, as on the real one
const TW=[13.8,13.1,12.4,11.7,11,10.3,9.6],TD=[7.6,7,6.4,5.8,5.2,4.6,4],TH=[2,1.92,1.82,1.72,1.62,1.52,1.42],FIG=[98,92,84,78,70,58,48],
  BODY=['sea','sea2','sea','sea2','sea','sea2','sea'],LIP=['teal','rose','teal','blue','teal','rose','teal'],BASE=5.3;
function tower(P,k){const r=rnd(77);let y=BASE;
  for(let i=0;i<7;i++){const w=TW[i],d=TD[i],h=TH[i],b=BODY[i],l=LIP[i],hb=h*.62;
    P.box(0,y,0,w,.16,d,'sea2');P.shade(.8,.42).box(0,y+.16,0,w-.9,hb+.1,d-.9,b).shade();
    for(const s of[1,-1]){ // middle bay with a doorway, on both long sides
      P.box(0,y+.16,s*(d/2-.42),w*.17,hb,.5,'pale');P.put('arch',0,y+.16+hb*.62,s*(d/2-.14),w*.18,h*.42,.12,l,s>0?0:Math.PI);P.put('arch',0,y+.16+hb*.72,s*(d/2-.08),w*.12,h*.24,.1,'gold',s>0?0:Math.PI);
      k.box(DOOR,0,y+.2,s*(d/2-.17),w*.1,hb*.8,.05);for(const q of[-1,1])P.put('pin',q*w*.075,y+.16,s*(d/2-.14),.11,hb*.86,.11,'gold')}
    for(const[x,z,a]of ring(w-.8,d-.8,Math.round(w*2.6),.5))if(Math.abs(x)>w*.12||Math.abs(z)<d/2-.6)P.put('pin',x,y+.16,z,.15,hb,.15,i%2?'pale':'sea',a);
    // eave, with small horseshoe arches
    const e=y+.16+hb;P.shade(.5,.95).put('cor',0,e,0,w-.15,.16,d-.15,l).shade();P.put('cor',0,e+.16,0,w+.12,.1,d+.12,'pale');
    const m=Math.round((w+d)*1.05)*2;for(const[x,z,a]of ring(w-.05,d-.05,m))P.put('bud',x,e+.02,z,.3,.34,.14,m*x%2>1?'gold':'yellow',a);
    for(const[x,z]of ring(w+.2,d+.2,Math.round((w+d)*1.5)))k.box(mat.lamp(),x,e+.1,z,.05,.05,.05);for(const[x,z,a]of ring(w-.6,d-.6,Math.round((w+d)*.9)))P.shade(.55).put('bud',x,e-.22,z,.3,-.01-.2,.16,'gold',a).shade();
    // parapet of tiny shrines
    const t=e+.26,ph=h*.42,W=w-.55,D=d-.55;for(const sx of[-1,1])for(const sz of[-1,1]){P.box(sx*(W/2-.15),t,sz*(D/2-.15),.62,ph*.5,.62,'sea');P.put('dome',sx*(W/2-.15),t+ph*.5,sz*(D/2-.15),.74,ph*.85,.74,['sea2','gold'])}
    for(const sz of[-1,1])for(const q of[-.25,.25]){P.box(q*W,t,sz*(D/2-.15),w*.13,ph*.45,.5,i%2?'sea':'pale');P.put('arch',q*W,t+ph*.4,sz*(D/2-.12),w*.15,ph*.85,.42,l,sz>0?0:Math.PI);P.put('arch',q*W,t+ph*.42,sz*(D/2+.12),w*.08,ph*.5,.06,'gold',sz>0?0:Math.PI)}
    // figures: a tall row on the ledge, a small row on the eave
    for(const q of[-.4,-.12,.12,.4])for(const sz of[-1,1])P.put('dome',q*W,t,sz*(D/2-.15),.6,ph*.9,.5,[q*q>.1?'sea':'mint','gold']);const n=FIG[i],a=Math.round(n*.5),B=n-a;for(const[x,z,f]of ring(w-.24,d-.24,a,.5))figure(P,r,Math.abs(x)<w*.07&&Math.abs(z)>d/2-.3?(x<0?-1:1)*w*.095:x,y+.16,z,hb*.86,f);
    for(const[x,z,f]of ring(w-.3,d-.3,B,.3))figure(P,r,x,t,z,ph*.92,f);
    y+=h}
  // barrel roof with fan-shaped ends and seven gold finials
  const w=8.7,d=2.9;P.box(0,y,0,w,.5,d*.86,'sea');P.put('cor',0,y+.45,0,w+.35,.16,d+.1,'rose');
  P.put('arch',0,y+.55,0,d*1.02,1.3,w,'sea2',Math.PI/2);for(let i=0;i<15;i++)P.put('arch',-w/2+.25+i*(w-.5)/14,y+.55,0,d*1.06,1.35,.09,i%2?'pale':'gold',Math.PI/2);
  for(const s of[-1,1]){P.put('arch',s*(w/2+.12),y+.35,0,d*1.22,1.95,.2,'sea',s*Math.PI/2);P.put('arch',s*(w/2+.2),y+.45,0,d*1,1.6,.2,'gold',s*Math.PI/2);P.put('arch',s*(w/2+.28),y+.55,0,d*.7,1.15,.2,'blue',s*Math.PI/2);figure(P,r,s*(w/2+.44),y+.55,0,.8,s*Math.PI/2);
    for(const x of[-2.9,0,2.9]){P.put('arch',x,y+.5,s*d*.5,1.4,1.1,.2,x?'sea':'rose',s>0?0:Math.PI);P.put('arch',x,y+.55,s*d*.56,1,.8,.16,'gold',s>0?0:Math.PI)}}
  for(let i=0;i<7;i++)k.lathe(mat.gold(),-3.75+i*1.25,y+1.84,0,[[.16,0],[.09,.12],[.24,.32],[.2,.46],[.06,.58],[.1,.66],[.001,1.02]],8)}
const DOOR=mat.glass(0x2a1a14,.9);
// gopuram base with the way through
function gate(P,k){const w=15.4,d=7.9,h=BASE,g=wallMat(0x86aeab);
  for(const s of[-1,1]){k.box(mat.stone(),s*4.72,0,0,6,.5,d+.3);k.box(g,s*4.7,.5,0,6,h-.5,d);P.box(s*4.7,1.35,0,6.12,.14,d+.12,'sea2');P.box(s*4.7,1.02,0,6.16,.12,d+.16,'pale');
    for(const z of[-1,1])for(const x of[1.9,2.7,3.5,5.5,6.45,7.4]){P.box(s*x,1.5,z*d/2,.32,2.7,.3,x<2||x>7?'pale':'sea');P.put('cor',s*x,4.2,z*d/2,.56,.3,.52,'gold')}
    // a niche with a large soft guardian shape on each side of the way in
    P.box(s*4.5,1.55,d/2+.02,1.25,2.5,.12,'sea2');P.put('arch',s*4.5,3.42,d/2+.08,1.62,.95,.2,'rose');P.put('arch',s*4.5,3.5,d/2+.15,1.1,.65,.2,'yellow');P.put('arch',s*4.5,3.56,d/2+.21,.6,.38,.2,'teal');P.put(s>0?'waveL':'figL',s*4.5,1.62,d/2+.3,1.95,1.72,1.6,['red',s>0?'skin':'skin3','gold']);
    for(const z of[-2.2,0,2.2]){P.box(s*(w/2+.02),1.55,z,.12,2.3,1.1,'sea2');P.put('arch',s*(w/2+.06),3.6,z,1.4,.8,.16,'teal',s*Math.PI/2)}
    k.at(s*1.5,.2,d/2-.9,s*1.25,q=>{q.box(mat.wood(),0,0,0,1.5,3.7,.1);for(let i=0;i<5;i++)for(const u of[-.4,.4])q.box(mat.gold(),u,.35+i*.7,.06,.34,.34,.05)});
    // side walls of the way through
    for(const z of[-2.4,0,2.4]){P.shade(.75,.9).box(s*1.6,1.1,z,.08,2.2,1.3,'sky');P.put('arch',s*1.57,3.2,z,1.5,.6,.1,'rose',-s*Math.PI/2).shade()}P.box(s*1.62,.2,0,.1,.7,d-.3,'maroon');
    for(const z of[-1,1]){P.box(s*4.7,.5,z*d/2,6.08,.18,.24,'teal');P.shade(.9,.6).put('cor',s*4.7,.7,z*d/2,6.04,.2,.2,'sea').shade();for(let i=0;i<14;i++)P.put('bud',s*(1.95+i*.42),1.14,z*(d/2+.07),.3,.24,.1*z,i%2?'rose':'gold')}
    // brass oil lamps
    k.lathe(mat.gold(),s*2.35,0,d/2+1.9,[[.34,0],[.3,.1],[.07,.22],[.06,.7],[.12,.76],[.05,.84],[.05,1.3],[.3,1.42],[.24,1.48],[.04,1.5],[.001,1.8]],12);k.cyl(mat.lamp(),s*2.35,1.5,d/2+1.9,.13,.1,.05,8)}
  k.box(g,0,4.35,0,3.4,h-4.35,d);P.put('arch',0,3.9,d/2+.12,3.5,1.35,.3,'rose');P.put('arch',0,3.95,d/2+.2,2.7,1.05,.3,'yellow');P.put('arch',0,4,d/2+.3,1.9,.8,.2,'teal');
  for(const s of[-1,1]){P.box(s*1.78,.2,d/2+.05,.3,3.9,.3,'gold');}
  P.put('cor',0,h-.62,0,w+.1,.3,d+.2,'teal');P.put('cor',0,h-.32,0,w+.7,.32,d+.8,'pale');for(const[x,z,a]of ring(w+.6,d+.7,48))P.put('bud',x,h-.36,z,.52,.48,.16,'yellow',a);
  // string of mango leaves over the door, bells and lights
  for(let i=0;i<17;i++)P.put('bud',-1.6+i*.2,3.92-.18*(1-((i-8)/8)**2),d/2+.32,.13,-.36,.05,i%4==2?'orange':'green');for(const x of[-1.1,1.1])k.box(mat.lamp(),x,4.28,d/2-.6,.8,.06,.12);
  for(const s of[-1,1]){k.cyl(mat.steel(),s*7.4,4.55,d/2+.35,.13,.3,.17,10);k.box(mat.lamp(),s*4.5,4.45,d/2+.3,.7,.07,.1)}
  for(let i=0;i<3;i++)k.box(mat.stone(),0,0,d/2+1.05-i*.35,4.2,.07*(i+1),.4+i*.01);k.box(mat.stone(),0,0,0,3.4,.2,d)}
// small stepped shrine tower
function vimana(P,k,x,y,z,s,n){const r=rnd(x*31+z*17+999|0||5);P.box(x,y,z,s,.5,s,'cream');let q=y+.5,w=s*.94;for(let i=0;i<n;i++){const h=s*.24;P.box(x,q,z,w*.86,h,w*.86,BODY[(i+2)%7]);
    P.put('cor',x,q+h*.72,z,w,.14,w,LIP[i]);P.put('cor',x,q+h*.72+.14,z,w*1.05,.08,w*1.05,'cream');const m=Math.round(w*1.3)*4;for(const[a,b,f]of ring(w*.93,w*.93,m,.5))figure(P,r,x+a,q,z+b,h*.68,f);
    for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])P.put('dome',x+a*w*.4,q+h*.72+.2,z+b*w*.4,w*.17,h*.5,w*.17,['teal','gold']);q+=h;w*=.8}
  for(let i=0;i<4;i++){const a=i*Math.PI/2;P.put('arch',x+Math.sin(a)*w*.46,q+.2,z+Math.cos(a)*w*.46,w*.52,w*.52,.14,'rose',a);P.put('arch',x+Math.sin(a)*w*.5,q+.22,z+Math.cos(a)*w*.5,w*.34,w*.36,.14,'yellow',a)}
  P.box(x,q,z,w*.8,.25,w*.8,'cream');P.put('dome',x,q+.22,z,w*1.02,w*.85,w*1.02,['sky','gold']);P.put('kal',x,q+.22+w*.78,z,s*.24,s*.26,s*.24,'gold')}
const stripes=(P,x,y,z,len,h,alongZ,n=Math.round(len/.45))=>{for(let i=0;i<n;i++){const t=-len/2+(i+.5)*len/n,c=i%2?'white':'red';alongZ?P.box(x,y,z+t,.1,h,len/n,c):P.box(x+t,y,z,len/n,h,.1,c)}};
const peacock=(P,x,y,z,s,ry)=>{P.at(x,y,z,ry);P.put('fan',0,0,-.1*s,1.5*s,1.25*s,.08*s,'green');P.put('fan',0,.05*s,-.04*s,1.1*s,.95*s,.08*s,'teal');P.put('fan',0,.1*s,.02*s,.7*s,.62*s,.08*s,'gold');P.put('figL',0,0,.16*s,1*s,.85*s,1*s,['blue','navy','gold']);P.at(0,0,0)};
function hall(P,k){const w=14.4,L=32.2,zc=-3.6,h=5.1,cr=wallMat(),st=mat.stone();
  k.box(st,0,0,zc,w+.5,.42,L+.3);k.box(cr,0,h-.25,zc,w-.1,.25,L-.1);
  const N=8,bw=L/N,H=Array.from({length:N},(_,i)=>({x:-L/2+(i+.5)*bw,y:.95,w:2.5,h:3.1,arch:1}));
  for(const s of[-1,1]){k.wall(cr,s*w/2,0,zc,L,h,H,.35,s*Math.PI/2);stripes(P,s*(w/2+.03),.42,zc,L,.5,true);
    for(let i=0;i<=N;i++){const z=zc-L/2+i*bw,zz=Math.max(zc-L/2+.25,Math.min(zc+L/2-.25,z));P.box(s*w/2,.92,zz,.36,3.3,.42,i%2?'mint':'pink');P.put('cor',s*w/2,4.2,zz,.6,.28,.66,'gold')}
    for(let i=0;i<N;i++){const z=zc-L/2+(i+.5)*bw;P.put('arch',s*(w/2+.06),3.65,z,1.35,.72,.14,i%2?'teal':'rose',s*Math.PI/2);P.put('arch',s*(w/2+.12),3.7,z,.75,.45,.12,'yellow',s*Math.PI/2);
      for(let j=-4;j<=4;j++)k.box(mat.steel(),s*(w/2-.2),.95,z+j*.28,.035,2.2,.035);k.box(mat.steel(),s*(w/2-.2),2.1,z,.05,.05,2.5)}
    // eave and parapet figures
    P.box(s*(w/2+.2),h-.2,zc,1,.14,L+.4,'cream');P.box(s*(w/2+.6),h-.3,zc,.18,.3,L+.4,'rose');P.box(s*(w/2-.1),h,zc,.3,.75,L,'sky');P.box(s*(w/2-.1),h+.75,zc,.5,.12,L,'cream');
    const r=rnd(40+s);for(let i=0;i<=N;i++){const z=zc-L/2+.4+i*(L-.8)/N;P.box(s*(w/2-.15),h+.87,z,1,.4,1,i%2?'yellow':'mint');P.put('dome',s*(w/2-.15),h+1.27,z,1.1,.8,1.1,[i%2?'rose':'teal','gold'])}
    for(let i=0;i<N;i++){const z=zc-L/2+.4+(i+.5)*(L-.8)/N;P.put('fan',s*(w/2-.1),h+.8,z,1.7,1.35,.2,i%2?'blue':'red',Math.PI/2);P.put('arch',s*(w/2-.02),h+.8,z,1.25,1.05,.2,'cream',s*Math.PI/2);figure(P,r,s*(w/2+.16),h+.87,z,.8,s*Math.PI/2);for(const q of i%2?[-1.15]:[1.15])figure(P,r,s*(w/2),h+.87,z+q,.6,s*Math.PI/2)}}
  k.wall(cr,0,0,zc-L/2,w,h,[{x:-4,y:.95,w:1.6,h:2.6,arch:1},{x:4,y:.95,w:1.6,h:2.6,arch:1}],.35,Math.PI);for(const x of[-4,4])k.box(DOOR,x,.95,zc-L/2+.2,1.7,2.6,.05);stripes(P,0,.42,zc-L/2-.03,w,.5,false);P.box(0,h-.2,zc-L/2-.2,w+1.6,.14,1,'cream');P.box(0,h,zc-L/2+.1,w,.75,.3,'sky');P.box(0,h+.75,zc-L/2+.1,w,.12,.5,'cream');
  // used and lived in: rain pipes, fans, air conditioners at the back, loudspeakers, drain with grating, shelves for shoes
  for(const s of[-1,1]){for(const z of[-15.6,-7.6,.45,8.5])k.downpipe(s*(w/2+.26),.4,z,h-.7,0xe6d8b4);k.box(mat.stone(0x7d7a72),s*(w/2+1.35),0,zc,.12,.14,L).box(mat.stone(0x7d7a72),s*(w/2+1.85),0,zc,.12,.14,L).box(mat.flat(0x2a2c2c,.8),s*(w/2+1.6),.02,zc,.4,.03,L);for(let i=0;i<30;i++)k.box(mat.steel(),s*(w/2+1.6),.1,zc-L/2+.5+i*1.07,.46,.03,.05);
    P.mouldZ(s*w/2,.92,zc,L,s,[['cream',.16,.1],['rose',.1,.08]]);P.mouldZ(s*w/2,4.55,zc,L,s,[['yellow',.1,.08],['teal',.18,.1]]);
    for(const z of[-12,2,11])k.at(s*(w/2+.15),4.72,z,s*Math.PI/2,q=>q.box(mat.lamp(),0,0,.12,1.1,.07,.09).box(mat.steel(),0,.07,.08,1.16,.04,.14))}
  for(const x of[-5.7,-1.75,1.75,5.7])k.aircon(x,1.2,zc-L/2-.03,Math.PI);for(const x of[-6.2,6.2])k.downpipe(x,.4,zc-L/2-.12,h-.7,0xe6d8b4);k.box(mat.wood(),0,.42,zc-L/2-.02,1.6,2.5,.08);k.box(mat.wood(0x3a2418),0,.42,zc-L/2-.07,.05,2.5,.04);k.box(mat.stone(),0,0,zc-L/2-.6,2.4,.21,1.1);
  // floor of patterned tiles, ceiling fans, bells, wall lights inside
  k.box(mat.floorTile(0xcdbb95,0x8a4338,0x3c5a54),0,.42,zc,w-.9,.02,L-.8);for(const z of[9,4.5,0,-4.5]){k.cyl(mat.steel(),0,h-1.1,z,.03,.9,.03,6);for(let i=0;i<3;i++)k.box(mat.steel(),Math.sin(i*2.09)*.4,h-1.12,z+Math.cos(i*2.09)*.4,.13,.02,.75,i*2.09)}
  for(let i=0;i<5;i++)k.lathe(mat.gold(),-1.2+i*.6,3.1-(i%2)*.18,-9.4,[[.17,0],[.13,.06],[.1,.2],[.04,.27],[.01,.6]],8);
  for(const s of[-1,1]){P.put('figL',s*1.75,.44,-9.7,1.7,1.7,1.4,['red','skin','gold']);k.lathe(mat.gold(),s*2.5,.44,-8.9,[[.26,0],[.06,.14],[.05,1],[.24,1.1],[.03,1.14],[.001,1.35]],10);k.cyl(mat.lamp(),s*2.5,1.55,-8.9,.12,.08,.04,8)}
  k.box(mat.lamp(),0,.9,-10.02,1.5,1.9,.03);P.put('figL',0,.95,-9.98,1.5,1.5,.5,['orange','skin','gold']);P.put('arch',0,1,-10.0,1.7,2.1,.05,'gold');
  // painted ceiling panels, a dressed shrine front, and the back wall
  for(let i=0;i<8;i++){const z=zc-L/2+(i+.5)*bw;for(const[x,wd]of[[0,5.2],[-5.1,2.6],[5.1,2.6]]){P.shade(1.15).box(x,h-.29,z,wd,.04,bw-.5,'rose');P.box(x,h-.31,z,wd-.4,.04,bw-.9,i%2?'sky':'mint');P.box(x,h-.33,z,.9,.04,.9,'yellow').shade()}}
  for(const s of[-1,1]){P.put('post',s*1.35,.42,-9.95,.3,2.7,.3,'gold');P.put('cor',s*1.35,3.05,-9.95,.5,.25,.5,'rose');P.box(s*2.85,.42,-10.05,.4,4,.4,'mint');P.box(s*2.2,1.2,-10.1,.9,2.2,.08,'blue');P.put('arch',s*2.2,3.3,-10.06,1.1,.6,.1,'rose');for(const z of[-12,-14.2,-16.4]){P.box(s*3.04,1.1,z,.08,2.2,1.3,'sky');P.put('arch',s*3.08,3.2,z,1.5,.7,.1,'rose',s*Math.PI/2)}}P.box(0,.42,-10.14,6.1,.6,.1,'maroon');P.box(0,4,-10.12,6.1,.3,.2,'yellow');for(let i=0;i<11;i++)P.put('bud',-1.1+i*.22,3.02,-9.8,.14,-.4,.06,i%2?'orange':'white');
  {const b=zc-L/2,r=rnd(63);for(const x of[-6.9,-2.6,2.6,6.9]){P.box(x,.92,b-.02,.42,3.3,.3,Math.abs(x)>5?'pink':'mint');P.put('cor',x,4.2,b-.02,.66,.28,.55,'gold')}P.box(0,.92,b-.05,w,.16,.12,'cream');P.box(0,4.55,b-.05,w,.1,.12,'yellow');P.box(0,h-.3,b-.6,w+1.6,.3,.18,'rose');
    for(const x of[-4,4]){for(let j=-3;j<=3;j++)k.box(mat.steel(),x+j*.24,.95,b+.06,.03,2.4,.03);k.box(mat.steel(),x,2,b+.06,1.6,.05,.04);P.put('arch',x,3.6,b-.06,1.35,.72,.14,'teal',Math.PI);P.put('arch',x,3.65,b-.12,.75,.45,.12,'yellow',Math.PI)}P.put('arch',0,3.05,b-.08,2.3,1.2,.16,'rose',Math.PI);P.put('arch',0,3.1,b-.15,1.6,.85,.14,'yellow',Math.PI);
    for(const x of[-4.6,0,4.6]){P.put('fan',x,h+.8,b+.1,1.9,1.5,.2,x?'blue':'red');P.put('arch',x,h+.85,b+.02,1.4,1.15,.2,'cream',Math.PI);figure(P,r,x,h+.87,b-.16,.85,Math.PI)}for(const x of[-2.3,2.3]){P.box(x,h+.87,b+.15,1,.4,1,'yellow');P.put('dome',x,h+1.27,b+.15,1.1,.8,1.1,['rose','gold'])}k.box(mat.lamp(),0,4.4,b-.2,1.1,.07,.1)}
  // front of the hall, beside and above the tower base
  const f=zc+L/2;for(const s of[-1,1]){k.box(cr,s*6.3,.42,f-.18,1.8,h-.4,.35);P.box(s*6.35,h,f-.1,1.7,.75,.3,'sky');P.box(s*6.35,h+.75,f-.1,1.7,.12,.5,'cream');peacock(P,s*6.6,h+.87,f-.1,1.25,0);stripes(P,s*6.35,.42,f+.03,1.7,.5,false,4);P.box(s*6.35,1.2,f+.02,1,2.3,.1,'sky');P.put('arch',s*6.35,3.4,f+.08,1.3,.8,.14,'rose')}
  // inside, seen through the arches: painted columns, and the shrine room at the back
  for(const s of[-1,1])for(let i=0;i<6;i++){const z=10-i*3.6;P.box(s*3.2,.42,z,.6,.7,.6,'maroon');P.put('post',s*3.2,1.1,z,.42,3,.42,i%2?'yellow':'mint');P.put('cor',s*3.2,4.1,z,.95,.45,.95,'gold')}
  k.box(cr,0,.42,-14.2,6,h-.6,8);P.box(0,.42,-10.1,2.4,2.9,.1,'dark');P.put('arch',0,3,-10.05,3.2,1.2,.2,'gold');for(const z of[-6,1,8])k.box(mat.lamp(),0,h-.32,z,.3,.06,2.4);
  // raised middle roof
  const m=mat.tile(0x9a4a36),rl=18;k.box(cr,0,h,2.2,6.6,1.5,rl);for(const s of[-1,1])for(let i=0;i<7;i++)k.box(DOOR,s*3.32,h+.45,2.2-rl/2+(i+.5)*rl/7,.05,.7,1.7);k.gable(m,0,h+1.5,2.2,8,1.3,rl+.9);
  vimana(P,k,0,h,-14.2,5.6,3);vimana(P,k,-4.9,h,-9.2,2.7,2);vimana(P,k,4.9,h,-9.2,2.7,2)}
function grounds(P,k){const pv=mat.stone(),cr=wallMat(),gr=mat.tile(0x9a4a36),st=mat.steel();
  k.box(pv,5.5,-1,37.5,37,1.07,36);k.box(pv,12.6,-1,-1,11,1.07,41);
  
  // covered walk by the lane, on the outline of the long thin building: open sides, a closed room in the middle
  for(let i=0;i<=12;i++)for(const s of[-1.9,1.9]){const z=2.6-24.4+i*48.8/12;P.box(20.5+s,.05,z,.26,3.1,.26,'cream');P.box(20.5+s,.05,z,.32,.8,.32,i%2?'red':'yellow')}
  k.box(st,20.5,3.1,2.6,4.1,.12,49.4);k.gable(gr,20.5,3.2,2.6,5.4,1.1,50);k.box(cr,20.5,0,2.6,4,3.15,7.6);for(const z of[.6,4.6]){k.box(mat.wood(),18.47,.1,z,.08,2.2,1.1);k.box(DOOR,18.47,1.2,z+(z<2?-1.4:1.4),.06,1,.9)}
  // the walk is in daily use: roof trusses, tube lights, fans, gutter, benches, stacked chairs, taps for washing feet, notices
  for(let i=0;i<=24;i++){const z=2.6-24.4+i*48.8/24;k.box(mat.steel(),20.5,2.98,z,4.2,.08,.06);if(i%2){k.box(mat.lamp(),20.5,2.88,z,1.2,.06,.09)}}for(const s of[-1,1]){k.box(mat.steel(),20.5+s*2.78,3.1,2.6,.14,.12,50);for(const z of[-20,-8,14,26])k.downpipe(20.5+s*2.1,.05,z,3.1)}
  for(const z of[-17,-12,-7,11,16,21]){k.box(mat.wood(),20.9,.45,z,.42,.06,2.2);for(const q of[-.9,.9])k.box(mat.wood(),20.9,.05,z+q,.36,.4,.08)}
  for(const[z,c]of[[-19.6,0xb0372c],[-19,0x2f6fae],[13.6,0xb0372c]])for(let i=0;i<7;i++){k.box(mat.flat(c,.5),19.6,.48+i*.06,z,.42,.03,.42);k.box(mat.flat(c,.5),19.6-.2,.5+i*.06,z,.03,.42,.4);if(!i)for(const a of[-1,1])for(const b of[-1,1])k.box(mat.flat(c,.5),19.6+a*.18,.05,z+b*.18,.04,.45,.04)}
  k.box(cr,20.5,.05,26.2,3.2,1.1,.35);k.box(mat.stone(),20.5,.05,26.7,3.2,.16,.8);for(let i=0;i<5;i++)k.box(mat.steel(),19.3+i*.6,.8,26.45,.04,.04,.18).box(mat.steel(),19.3+i*.6,.72,26.52,.04,.1,.04);
  k.box(mat.wood(),18.42,1.2,2.6,.07,1.3,2);for(let i=0;i<8;i++)k.box(mat.flat([0xf2efe2,0xe8dfae,0xc9dbe6][i%3],.9),18.37,1.32+(i%2)*.56,1.85+(i>>1)*.48,.02,.46,.34);
  for(const[x,z]of[[17.2,9.4],[17.2,-6],[-13.2,24],[7.9,21]]){k.cyl(mat.flat(0x2f5d4a,.6),x,.05,z,.24,.8,.28,12);k.cyl(mat.flat(0x2a2c2c,.8),x,.85,z,.3,.06,.28,12)}
  // shoe shelves near the steps, plants, paving joints, kerb
  for(const x of[-6.4,6.4]){for(let i=0;i<4;i++)k.box(mat.steel(),x,.2+i*.35,22.4,2.6,.03,.35);for(const q of[-1.3,0,1.3])k.box(mat.steel(),x+q,.05,22.4,.04,1.3,.35);for(let i=0;i<22;i++)k.box(mat.wood([0x5a3a24,0x2b2b2e][i%2]),x-1.15+(i%8)*.33,.23+(i>>3)*.35,22.4,.09,.07,.26,.1*(i%3-1))}
  for(const x of[-4.9,4.9,-2.95,2.95])k.pot(x,.05,x*x>10?21:20.75,x*x>10?1.25:.8,0x8a4a2a);for(const z of[24,30,36])k.pot(-14.4,.05,z,1.1,0x8a4a2a);for(const x of[-11,5.2])k.pot(x,.05,53.2,1.2,0x8a4a2a);
  for(let z=21.5;z<52;z+=3)k.box(mat.stone(0x7d7a72),5.5,.071,z,37,.004,.035);for(let x=-12;x<24;x+=3)k.box(mat.stone(0x7d7a72),x,.071,37,.035,.004,34);
  k.box(mat.floorTile(0xcdbb95,0x8a4338,0x3c5a54),0,.065,22.6,7,.02,4.6);
  // rice-flour pattern drawn on the ground before the door (own drawing)
  const kl=mat.picture('kallumalai_kolam',512,512,(c,w)=>{c.strokeStyle='#f3efe4';c.lineWidth=6;c.lineCap='round';c.translate(w/2,w/2);for(let i=0;i<8;i++){c.rotate(Math.PI/4);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(70,-60,90,-150,0,-190);c.bezierCurveTo(-90,-150,-70,-60,0,0);c.stroke();c.beginPath();c.arc(0,-215,14,0,7);c.stroke();c.beginPath();c.arc(0,-110,18,0,7);c.fillStyle=i%2?'#c8506a':'#e0a83c';c.fill()}for(const a of[60,236]){c.beginPath();c.arc(0,0,a,0,7);c.stroke()}},{alpha:1,rough:.95});k.add(kl,new T.PlaneGeometry(3.4,3.4),0,.1,27,0,-Math.PI/2);
  // festoon lights from the gate to the tower
  for(const s of[-1,1]){const a=s>0?3.6:-9.6,b=s*5.4;k.wire([a,6.2,54],[b,5.2,20.2],1.1);for(let i=0;i<24;i++){const t=(i+.5)/24;k.box(mat.lamp(),a+(b-a)*t,6.1-t-4.4*t*(1-t),54-33.8*t,.055,.075,.055)}}
  for(const z of[.2,2.6,5]){k.window(22.69,1.3,z,1.1,1.1,{ry:Math.PI/2,bars:3});k.box(mat.steel(),22.56,2.75,z,.05,.22,.8)}k.aircon(22.5,.5,-.6,Math.PI/2);k.aircon(22.5,.5,3.8,Math.PI/2);for(const s of[-1,1]){k.box(mat.wood(),20.5,.05,2.6+s*3.83,1,2.1,.06);P.box(20.5,.05,2.6+s*3.81,4.02,.7,.04,'red');P.box(20.5,.75,2.6+s*3.81,4.02,.08,.06,'yellow')}for(const s of[-1,1]){P.box(20.5+s*2.01,.05,2.6,.04,.7,7.6,'red');P.box(20.5+s*2.01,.75,2.6,.06,.08,7.6,'yellow')}
  // small front shrine on its own outline
  const x=-18.6,z=30;k.box(mat.stone(),x,0,z,6.9,.4,15.5);k.box(cr,x,.4,z-3.4,5.6,3.5,7.6);k.box(cr,x,3.8,z,6.6,.25,15.2);P.box(x,3.9,z,7.3,.2,15.9,'rose');P.box(x,4.1,z,6.4,.5,15,'sky');P.box(x,4.6,z,6.7,.12,15.3,'cream');
  for(const a of[-2.9,2.9])for(let i=0;i<5;i++){const q=z-7.2+i*3.6;P.put('post',x+a,.4,q,.38,3.4,.38,i%2?'mint':'pink');P.box(x+a,.4,q,.55,.7,.55,'maroon');P.put('cor',x+a,3.5,q,.7,.3,.7,'gold')}
  stripes(P,x+2.86,.4,z-3.4,7.6,.6,true);P.box(x,.4,z+.45,1.8,2.7,.1,'dark');P.put('arch',x,2.8,z+.5,2.4,1,.15,'gold');vimana(P,k,x,4.65,z-3.4,3.8,2);for(const a of[-1,1])peacock(P,x+a*2.4,4.7,z+7.2,1.1,0);
  k.box(mat.floorTile(0xcdbb95,0x8a4338,0x3c5a54),x,.4,z+3.9,5.6,.02,7.2);k.rail(mat.steel(),x+2.95,.4,z+5.4,3.3,1,Math.PI/2);k.rail(mat.steel(),x-2.95,.4,z+3.6,7,1,Math.PI/2);for(const q of[-1.8,1.8]){k.lathe(mat.gold(),x+q,.42,z+1.2,[[.26,0],[.06,.14],[.05,1],[.24,1.1],[.03,1.14],[.001,1.35]],10);k.cyl(mat.lamp(),x+q,1.53,z+1.2,.12,.08,.04,8)}k.box(mat.lamp(),x,3.7,z+3.8,1.2,.07,.12);P.put('figL',x,.45,z+.75,1.5,1.4,1.2,['yellow','skin','gold']);
  for(const q of[-5.6,-3.4,-1.2]){k.box(DOOR,x+2.82,1.9,z+q,.04,1.2,1);k.rail(mat.steel(),x+2.88,1.9,z+q,1,1.2,Math.PI/2,.14);P.put('arch',x+2.86,3.1,z+q,1.4,.6,.12,'rose',Math.PI/2)}k.aircon(x+2.8,1.0,z-6.6,Math.PI/2);k.downpipe(x+2.95,.4,z-7.1,3.4);for(let i=0;i<4;i++)k.box(mat.stone(),x,0,z+8.7-i*.28,3.4,.1*(i+1),.3);
  const r9=rnd(5);for(let i=0;i<9;i++){figure(P,r9,x+3.2,4.72,z-6.6+i*1.65,.7,Math.PI/2);P.put('dome',x+2.95,4.72,z-7.2+i*1.65,.6,.55,.6,[i%2?'rose':'teal','gold'])}
  // gate arch at the forecourt entrance, with low striped walls
  for(const gx of[-9.6,3.6]){k.box(cr,gx,0,54,1.1,5,1.1);P.box(gx,1,54,1.2,.16,1.2,'rose');P.box(gx,1.25,54,1.16,.1,1.16,'yellow');P.put('cor',gx,4.6,54,1.6,.35,1.6,'teal');P.put('dome',gx,6.35,54,1.3,1.2,1.3,['rose','gold'])}
  P.box(-3,5,54,14.4,1.4,.6,'cream');P.box(-3,4.88,54,14.7,.14,.8,'rose');P.box(-3,6.4,54,14.7,.14,.8,'teal');P.put('fan',-3,6.5,54,3.2,1.9,.3,'rose');P.put('fan',-3,6.55,54.1,2.5,1.5,.3,'yellow');P.put('arch',-3,6.6,54.2,1.7,1.1,.3,'blue');
  P.put('waveL',-3,6.65,54.45,1.2,1.1,1,['orange','skin','gold']);peacock(P,-7,6.5,54,1.3,0);peacock(P,1,6.5,54,1.3,0);
  const sg=mat.picture('kallumalai_sign',1024,104,(c,a,b)=>{c.fillStyle='#7d1f22';c.fillRect(0,0,a,b);c.strokeStyle='#e8c050';c.lineWidth=5;c.strokeRect(5,5,a-10,b-10);c.fillStyle='#f8e6a8';c.textAlign='center';c.font='600 38px "Noto Sans Tamil","Tamil Sangam MN",Latha,"Nirmala UI",sans-serif';c.fillText('கல்லுமலை அருள்மிகு சுப்பிரமணியர் ஆலயம்',a/2,45);c.font='600 34px Georgia,serif';c.fillText('KALLUMALAI ARULMIGU SUBRAMANIAR TEMPLE',a/2,86,a-50)});
  k.add(sg,new T.PlaneGeometry(12,1.22),-3,5.7,54.32);const r8=rnd(12);for(const gx of[-9.6,3.6])for(const s of[-1,1]){P.box(gx,1.7,54+s*.56,.7,2.4,.06,'blue');P.put('arch',gx,3.7,54+s*.6,1,.7,.1,'rose',s>0?0:Math.PI);P.put('waveL',gx,1.75,54+s*.72,1.7,1.7,1,['green','skin','gold'],s>0?0:Math.PI)}for(let i=0;i<14;i++)if(Math.abs(i-6.5)>2)figure(P,r8,-9.4+i*.98,6.52,54.25,.62,0);for(let i=0;i<30;i++)P.put('bud',-9.8+i*.47,4.8,54.42,.4,.34,.12,i%2?'gold':'rose');for(const x of[-7,-3,1])k.box(mat.lamp(),x,6.42,54.7,1,.06,.1);
  for(const[a,b]of[[-15.6,10.8],[13.6,18.8]]){k.box(cr,a,0,54,b,1.1,.3);stripes(P,a,.1,54.14,b,.8,false);P.box(a,1.1,54,b,.12,.44,'yellow')}
  k.cyl(st,14,0,33,.09,9,.05,8);k.cyl(st,9.5,0,46,.07,6,.05,8);k.box(mat.lamp(),9.5,5.9,46,.9,.12,.3);k.cyl(st,-11,0,42,.07,6,.05,8);k.box(mat.lamp(),-11,5.9,42,.9,.12,.3)}
// ---- limestone cliff: one skin going up the face, over the top and down the back
const hs=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)},ns=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return(hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-v)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*v-.5},ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
function rockAt(u,v){const z=-68+112*u,e=ss(.72,1,Math.abs(2*u-1)),top=(43+16*ns(u*4.2+3,1.5)+9*ns(u*11,7)+4*ns(u*27,3))*(1-.55*e),x0=-42.5-2.5*ns(u*5,9)-13*e-3*ss(.7,0,u*2.2),fl=ns(u*30,.3+v*1.2)*3.4+ns(u*13,v*2.2+5)*4.6+ns(u*62,v*9)*1.5;let x,y;
  if(v<1){const l=v*v*7+1.8*Math.sin(v*9+u*14);x=x0-l+fl*(.35+v)-(1-ss(0,.12,v))*-1.2;y=-8+(top+8)*Math.pow(v,.94)+ns(u*20,v*14)*2.2*v}
  else{const t=(v-1)/.6,b=x0-7;x=b+(-82-b)*t+fl*(1-t);y=(top+ns(u*18,v*9)*5)*(1-t*t*t)+ -8*t*t*t}
  // ledge and shallow hollows at the foot
  const c=Math.exp(-(((z+22)/5)**2)-(((y-3)/5)**2))*6+Math.exp(-(((z-16)/3.5)**2)-(((y-2)/3.5)**2))*4;return[Math.min(x,-39.3-ss(-30,-62,z)*4)-c,y,z]}
function cliff(k,nu,nv){const p=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)p.push(...rockAt(i/nu,j/nv*1.6));for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;ix.push(a,c,b,b,c,d)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
  k.add(rockMat(),g);return g}
const leafMat=()=>mat.picture('kallumalai_leaf',256,256,(c,w)=>{const r=rnd(9);for(let i=0;i<760;i++){const a=r()*6.283,q=Math.sqrt(r())*(96+18*Math.sin(a*5)),t=i/760,x=w/2+Math.cos(a)*q,y=w/2+Math.sin(a)*q*.92;c.save();c.translate(x,y);c.rotate(r()*6.283);c.fillStyle= $t`hsl(${82+r()*26},${26+r()*16}%,${13+t*20+r()*8-(y/w-.5)*12}%)`;c.beginPath();c.ellipse(0,0,5+r()*8,2.4+r()*2.6,0,0,6.283);c.fill();c.restore()}},{alpha:1,rough:.95});
function plants(k){const r=rnd(321),p=[],n=[],uv=[];for(let i=0;i<1250;i++){const top=i<560,ft=i>=1060,u=.02+r()*.96,v=top?.93+r()*.4:ft?.17+r()*.03:.1+Math.pow(r(),.8)*.85;if(!top&&!ft&&ns(u*9,v*5+2)+ns(u*31,v*3)*.5<.13)continue;let[x,y,z]=rockAt(u,v);const s=top?2.6+r()*3.4:ft?1+r()*1.6:1.3+r()*2.2,o=top?s*.3:0,t0=r()*3;if(ft){y=s*.3;x+=.9+r()*.8}else if(y<1)continue;
    for(let q=0;q<3;q++){const a=t0+q*1.047,cx=Math.cos(a)*s*.62,cz=Math.sin(a)*s*.62,l=(r()-.5)*.5*s;const lo=top||ft?-.5:-1.25,V=[[-cx,s*lo,-cz,0,0],[cx,s*lo,cz,1,0],[cx+l,s*.55,cz+l,1,1],[-cx+l,s*.55,-cz+l,0,1]];for(const m of[0,1,2,0,2,3]){const e=V[m];p.push(x+.5+e[0],y+o+e[1],z+e[2]);const h=Math.hypot(.5+e[0]/s,.75+e[1]/s*.6,e[2]/s);n.push((.5+e[0]/s)/h,(.75+e[1]/s*.6)/h,e[2]/s/h);uv.push(e[3],e[4])}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));k.add(leafMat(),g);
  for(let i=0;i<20;i++){const u=.05+r()*.9,q=rockAt(u,.2),s=.4+r()*1.3,b=new T.IcosahedronGeometry(1,1),a=b.attributes.position;for(let j=0;j<a.count;j++){const f=.8+.45*(ns(a.getX(j)*2+i,a.getZ(j)*2+a.getY(j)*3)+.3);a.setXYZ(j,a.getX(j)*f*s*1.2,a.getY(j)*f*s*.8,a.getZ(j)*f*s)}b.computeVertexNormals();k.add(rockMat(),b,Math.min(q[0]+1.2,-39),.1,q[2])}}
export function build(){const k=new Kit(),P=new Pal();
  k.at(0,0,16.1,0,q=>{P.at(0,0,16.1);tower(P,q);gate(P,q)});P.at(0,0,0);hall(P,k);grounds(P,k);P.flush(k);cliff(k,80,31);plants(k);globalThis.KT=[...k.b].map(([m,l])=>[m.color?.getHexString(),l.reduce((a,g)=>a+g.attributes.position.count/3,0)]);return k.done()}
export function far(){const k=new Kit(),P=new Pal();let y=BASE;P.box(0,0,16.1,15.4,BASE,7.9,'sea');P.box(0,.2,20.06,3.4,4,.1,'dark');for(let i=0;i<7;i++){P.box(0,y,16.1,TW[i]-.3,TH[i],TD[i]-.3,i%2?'sea2':'sea');y+=TH[i]}P.put('arch',0,y,16.1,2.9,1.7,8.7,'sea2',Math.PI/2);
  P.box(0,0,-3.6,14.6,6,32.2,'cream');P.box(0,6,-14.2,4.6,3.4,4.6,'pink');P.put('tap',0,9.4,-14.2,3.4,2.6,3.4,'sky');P.box(-18.6,0,30,6.6,4.6,15.2,'cream');P.box(20.5,3,2.6,5.2,1,50,'maroon');cliff(k,12,7);P.flush(k);return k.done(false)}
