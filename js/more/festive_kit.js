// What a town hangs up: small shapes with their own colours, one draw call for each kind however many hang in the street (js/more/festive.js puts them there).
// Attribute aF = [glow at night, how far it swings in the wind (metres at the end), 0 flame | >0 its turn in the blinking]
import * as T from 'three';
import {attribute,uniform,positionLocal,positionGeometry,sin,step,vec3,float,mix,varyingProperty} from 'three/tsl';
const {PI,sin:S,cos:C,hypot}=Math;
export const uN=uniform(0),uT=uniform(0),uW=uniform(.3);// lamps lit 0..1, seconds, wind 0..1
const m4=new T.Matrix4(),e3=new T.Euler(),q4=new T.Quaternion(),p3=new T.Vector3(),s3=new T.Vector3(),nm=new T.Matrix3(),v=new T.Vector3(),col=new T.Color();
class G{constructor(){this.P=[];this.N=[];this.C=[];this.F=[];this.U=[];this.I=[]}
  // o: x y z rx ry rz s|[sx,sy,sz] g glow, w swing: number or f(y), b blink; c: colour or f(x,y,z)=>hex
  add(g,c,o={}){const s=Array.isArray(o.s)?o.s:[o.s||1,o.s||1,o.s||1],A=g.attributes.position,B=g.attributes.normal,U=g.attributes.uv,n=this.P.length/3;m4.compose(p3.set(o.x||0,o.y||0,o.z||0),q4.setFromEuler(e3.set(o.rx||0,o.ry||0,o.rz||0,'YXZ')),s3.set(...s));nm.getNormalMatrix(m4);
    for(let i=0;i<A.count;i++){v.fromBufferAttribute(A,i);const f=typeof c=='function'?c(v.x,v.y,v.z):c;v.applyMatrix4(m4);this.P.push(v.x,v.y,v.z);const y=v.y;v.fromBufferAttribute(B,i).applyMatrix3(nm).normalize();this.N.push(v.x,v.y,v.z);col.setHex(f);this.C.push(col.r,col.g,col.b);this.F.push(o.g||0,typeof o.w=='function'?o.w(y):o.w||0,o.b||0);this.U.push(U?U.getX(i):0,U?U.getY(i):0)}
    if(g.index)for(const i of g.index.array)this.I.push(n+i);else for(let i=0;i<A.count;i++)this.I.push(n+i);return this}
  box(c,x,y,z,w,h,d,o={}){return this.add(BOX,c,{x,y:y+h/2,z,s:[w,h,d],...o})}
  cyl(c,x,y,z,r,h,o={}){return this.add(o.n==6?CY6:o.n==3?CY3:CYL,c,{x,y:y+h/2,z,s:[r,h,r],...o})}
  ball(c,x,y,z,r,o={}){return this.add(o.n8?OC8:o.lo?OCT:BALL,c,{x,y,z,s:r,...o})}
  bar(c,a,b,r,o={}){const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length(),g=(o.n==3?CY3:CY6).clone();g.scale(r,L,r);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));return this.add(g,c,{x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,z:(a[2]+b[2])/2,...o})}
  lathe(c,p,n,o={}){return this.add(new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),n),c,o)}
  flame(x,y,z,s=1,o={}){this.add(FLAME,0xffb347,{x,y:y+.022*s,z,s:[.0105*s,.03*s,.0105*s],g:3.2,...o});return this.add(OC8,0xfff0b8,{x,y:y+.014*s,z,s:[.008*s,.019*s,.008*s],g:4,...o})}
  // a flat leaf or strip: from a to b, w wide in the middle
  leaf(c,a,b,w,o={}){const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,z=(a[2]+b[2])/2,g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,x-w/2,y,z,...b,x+w/2,y,z+.004],3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();return this.add(g,c,o)}
  done(){const g=new T.BufferGeometry(),A=(k,a,n)=>g.setAttribute(k,new T.Float32BufferAttribute(a,n));A('position',this.P,3);A('normal',this.N,3);A('color',this.C,3);A('aF',this.F,3);A('uv',this.U,2);g.setIndex(this.I);return g}}
const BOX=new T.BoxGeometry(1,1,1),CYL=new T.CylinderGeometry(1,1,1,14),CY6=new T.CylinderGeometry(1,1,1,6),BALL=new T.SphereGeometry(1,10,7),OCT=new T.IcosahedronGeometry(1,0),OC8=new T.OctahedronGeometry(1),CY3=new T.CylinderGeometry(1,1,1,3,1,true),FLAME=new T.SphereGeometry(1,6,5);{const p=FLAME.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0){const k=1-p.getY(i)*.86;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);p.setY(i,p.getY(i)*1.35)}}
export {G};

// ---------- materials: painted, printed (one drawn sheet), light on the ground ----------
const swing=()=>{const f=attribute('aF','vec3'),p=positionLocal,a=uT.mul(1.9).add(p.x.mul(.9)).add(p.z.mul(.7));return p.add(vec3(sin(a).mul(f.y),float(0),sin(a.mul(.83).add(1.7)).mul(f.y)).mul(uW.add(.12)))};
const painted=one=>{const paint=new T.MeshStandardNodeMaterial({vertexColors:true,roughness:.62,side:T.DoubleSide}),f=attribute('aF','vec3'),p=positionLocal,on=step(.001,f.z),bl=step(0,sin(uT.mul(2.2).add(f.z.mul(6.283)))).mul(.75).add(.25),fl=sin(uT.mul(11).add(p.x.mul(31)).add(p.z.mul(17))).mul(.09).add(.95);let e=attribute('color','vec3');if(!one)e=e.mul(varyingProperty('vec3','vInstanceColor'));paint.emissiveNode=e.mul(f.x).mul(mix(fl,bl,on)).mul(uN.mul(1.5).add(.02));paint.positionNode=swing();return paint};
export const paint=painted(0),solid=painted(1);// solid: for single things
export const sheet=document.createElement('canvas');sheet.width=sheet.height=1024;const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
export const print=new T.MeshStandardNodeMaterial({map:tex,roughness:.8,side:T.DoubleSide,alphaTest:.4});print.positionNode=swing();
export const pool=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});{const r=positionGeometry.x.mul(positionGeometry.x).add(positionGeometry.z.mul(positionGeometry.z)).sqrt().oneMinus().max(0);pool.colorNode=varyingProperty('vec3','vInstanceColor').mul(r.mul(r)).mul(uN).mul(.17);pool.fog=false}

// ---------- shapes. Hanging things have their hook at 0,0,0 ----------
const hang=k=>y=>-y*k;
const lantern=(body,cap,tas)=>()=>{const g=new G(),w=hang(.16),b=new T.SphereGeometry(1,14,6),p=b.attributes.position;for(let i=0;i<p.count;i++)if(i%15%2){p.setX(i,p.getX(i)*.955);p.setZ(i,p.getZ(i)*.955)}g.cyl(0x3a2a20,0,-.17,0,.005,.17,{n:3,w}).add(b,body,{y:-.35,s:[.205,.155,.205],g:.85,w}).lathe(cap,[[0,-.183],[.085,-.185],[.085,-.215]],10,{w}).lathe(cap,[[.085,-.485],[.085,-.515],[0,-.517]],10,{w}).cyl(tas,0,-.60,0,.012,.085,{n:3,w});return g.lathe(tas,[[.012,.0],[.032,-.03],[.036,-.17]],6,{y:-.6,w}).done()};
const string=(n,f)=>()=>{const g=new G(),y=u=>-.13*(1-4*u*u);for(let i=0;i<5;i++){const a=i/5-.5,b=a+.2;g.bar(0x24302a,[a,y(a),0],[b,y(b),0],.004,{n:3})}f(g,y);return g.done()};
const printed=(u0,v0,u1,v1,w,h,o={})=>()=>{const g=new T.PlaneGeometry(1,1,o.nx||1,o.ny||1),U=g.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,(u0+(u1-u0)*U.getX(i))/1024,1-(v1+(v0-v1)*U.getY(i))/1024);return new G().add(g,0xffffff,{s:[w,h,1],...o}).done()};
const stick=(g,x,o={})=>g.cyl(0xb89a5c,x,0,0,.011,.78,{n:6,...o});
const S_={
 lantern:lantern(0xd3121a,0xd9a52c,0xe0a92e),paper:lantern(0xffffff,0x3a2a22,0xffffff),
 wire:()=>{const g=new G(),n=12;for(let i=0;i<n;i++){const a=i/n-.5,b=(i+1)/n-.5;g.bar(0x2a2a2c,[a,4*a*a-1,0],[b,4*b*b-1,0],.012,{n:3})}return g.done()},
 // little electric lamps of the house front, a metre at a time
 bulbs:string(8,(g,y)=>{for(let i=0;i<7;i++){const u=(i+.5)/7-.5,L=[.10,.26,.16,.34][i%4];g.bar(0x24302a,[u,y(u),0],[u,y(u)-L,0],.0025,{n:3});for(let k=.07;k<=L;k+=.09)g.ball(0xffffff,u,y(u)-k,0,.014,{n8:1,g:2.2,b:.1+((i*3+k*40|0)%4)/4})}}),
 // marigolds and mango leaves over a door
 garland:string(8,(g,y)=>{for(let i=0;i<10;i++){const u=(i+.5)/10-.5;g.ball(i%3==1?0xf6c21a:0xf0831a,u,y(u)-.02,0,.046,{n8:1})}for(let i=0;i<6;i++){const u=(i+.5)/6-.5;g.leaf(i%2?0x3f7d2c:0x2f6a26,[u,y(u)-.03,.01],[u+.012,y(u)-.27,.012],.062,{w:.02})}}),
 // palm-leaf cases for rice, three on a string
 ketupat:()=>{const g=new G(),w=hang(.12);for(const[x,y,k]of[[-.09,-.26,0],[.08,-.4,1],[-.01,-.6,0]]){g.bar(0x9bb24a,[0,0,0],[x,y+.08,0],.004,{w,n:3});const b=new T.BoxGeometry(1,1,1,3,3,1).toNonIndexed(),p=b.attributes.position,C0=[];for(let i=0;i<p.count;i+=6)C0.push(((i/6)%9)%2);let i=0;g.add(b,()=>C0[i++/6|0]?(k?0xe9cf3e:0xa9c63c):(k?0x5f9e36:0x3f8a34),{x,y,rz:PI/4,s:[.112,.112,.05],w});for(const s of[-1,1])g.leaf(0x7fae3a,[x+s*.01,y-.07,0],[x+s*.05,y-.24,.02],.02,{w})}return g.done()},
 // oil lamp on a bamboo stick; the flame is a shape of its own (fire), so that a lamp can be out
 pelita:()=>{const g=new G();stick(g,0);return g.lathe(0x8f6a34,[[.001,.70],[.037,.74],[.037,.84],[.012,.86],[.012,.885]],8).done()},
 fire:()=>new G().flame(0,0,0,1.5).done(),
 diya:()=>{const g=new G().lathe(0xa8512c,[[.001,.0],[.03,.0],[.058,.034],[.05,.032],[.001,.01]],10,{s:[1,1,1.12]});g.add(CYL,0x6a4a12,{y:.022,s:[.044,.002,.047]});return g.done()},
 cane:()=>{const g=new G();for(const s of[-1,1]){for(let i=0;i<8;i++){const a=i*.31,b=a+.3,x=y=>s*(.17-y*.085);g.bar(i%2?0x6a4a5e:0x7f8a4a,[x(a),a,0],[x(b),b,0],.019);g.cyl(0xb9b27a,x(b),b-.005,0,.021,.012,{n:6})}for(let i=0;i<7;i++){const a=i*.9+s;g.leaf(i%2?0x5f9a3a:0x7fb04a,[s*-.04,2.4,0],[s*-.04+C(a)*.42,2.75-(i%3)*.24,S(a)*.42],.06,{w:.03})}}return g.done()},
 // mandarin tree in a glazed pot
 kumquat:()=>{const g=new G().lathe(0x9c1f1c,[[.001,0],[.13,0],[.19,.2],[.2,.29],[.215,.3],[.215,.33],[.001,.31]],12);g.lathe(0xd9a52c,[[.196,.2],[.2,.222]],12);g.cyl(0x5a4028,0,.3,0,.018,.3,{n:6});const r=k=>{const s=S(k*91.7)*43758.5;return s-Math.floor(s)};for(const[x,y,z,s]of[[0,.72,0,.25],[.1,.92,.05,.19],[-.11,.88,-.04,.18],[0,1.1,0,.13]])g.add(new T.IcosahedronGeometry(1,1),(a,b,c)=>r(a*3+b*7+c)>.5?0x2f6a2c:0x3f7f34,{x,y,z,s});for(let i=0;i<30;i++){const a=i*2.4,t=(i+.5)/30,y=.52+t*.66,R=.255*Math.sqrt(1-(t*1.55-.55)**2*.62);g.ball(0xf28a16,C(a)*R,y,S(a)*R,.035,{n8:1})}for(let i=0;i<5;i++){const a=i*1.3;g.box(0xd3121a,C(a)*.24,.66+i*.07,S(a)*.24,.05,.085,.006,{ry:-a})}return g.done()},
 moon:()=>{const w=hang(.12),s=new T.Shape();s.absarc(0,0,.25,.62,2*PI-.62,false);s.absarc(.1,0,.185,2*PI-.86,.86,true);const g=new G().bar(0x24302a,[0,0,0],[0,-.12,0],.004,{w});g.add(new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false,curveSegments:14}),0xffd35a,{y:-.4,z:-.025,g:1,w});for(let i=0;i<5;i++){const a=PI/2+i*PI*.4;g.leaf(0xffe79a,[.17+C(a)*.09,-.4+S(a)*.09,0],[.17-C(a)*.035,-.4-S(a)*.035,0],.045,{g:1.4,w})}return g.done()},
 // printed cloth and paper
 scroll:printed(514,2,606,478,.23,1.2),scroll2:printed(610,2,702,478,.23,1.2),notice:printed(706,2,862,218,.29,.4),
 sale:printed(0,256,512,384,1.5,.375,{y:-.2,w:.02}),banner:printed(0,384,704,574,4.6,1.24,{nx:4,y:-.62,w:.04}),
 kolam:printed(2,578,446,1022,1.25,1.25,{rx:-PI/2}),kolam2:printed(450,578,894,1022,1.25,1.25,{rx:-PI/2}),
 // white lilies in a pot, yellow chrysanthemums in a bucket, stacks of paper for the graves
 lily:()=>{const g=new G().lathe(0xd9d2c2,[[.001,0],[.09,0],[.12,.19],[.13,.2],[.13,.22],[.11,.22],[.001,.2]],12);for(let i=0;i<5;i++){const a=i*1.26,x=C(a)*.075,z=S(a)*.075,h=.52+(i%3)*.08;g.bar(0x4f7f3a,[x*.5,.2,z*.5],[x,h,z],.005,{n:3});for(let k=0;k<4;k++)g.leaf(0x3f7434,[x*.7,.26+k*.06,z*.7],[x+C(a+k*2)*.13,.3+k*.07,z+S(a+k*2)*.13],.022);for(let k=0;k<6;k++){const b=k*PI/3;g.leaf(0xfbf8ee,[x,h,z],[x+C(a)*.05+C(b)*.065,h+.06,z+S(a)*.05+S(b)*.065],.034)}g.ball(0xe8b83a,x+C(a)*.02,h+.03,z+S(a)*.02,.008,{n8:1})}return g.done()},
 mums:()=>{const g=new G().lathe(0x2f6fb0,[[.001,0],[.11,0],[.145,.27],[.15,.28],[.135,.28],[.001,.25]],12);for(let i=0;i<14;i++){const a=i*2.4,r=.035*Math.sqrt(i),x=C(a)*r*1.35,z=S(a)*r*1.35,h=.5+(i*7%5)*.022-r*.3;g.bar(0x4f7f3a,[x*.5,.24,z*.5],[x,h,z],.004,{n:3});g.ball(i%4==3?0xf8f4e4:0xf4cf2a,x,h,z,.036,{lo:1,s:[.04,.027,.04]})}return g.done()},
 papers:()=>{const g=new G();g.box(0xb98a52,0,0,0,.72,.3,.42);for(let i=0;i<8;i++){const x=-.25+(i%4)*.165,z=i<4?-.1:.1,h=.05+(i*5%4)*.03;g.box([0xf0d9a0,0xe2b23a,0xf6e6c8,0xe9c65a][i%4],x,.3,z,.14,h,.17).box(0xc4161c,x,.301,z,.145,h,.03)}return g.done()},
 // for the hands
 ingot:()=>{const g=new G().add(new T.CylinderGeometry(.034,.014,.03,4,1,true).rotateY(PI/4),0xe2b23a,{y:.015,s:[1.7,1,.8]});for(const s of[-1,1])g.add(new T.ConeGeometry(.02,.034,4),0xf0c84a,{x:s*.036,y:.04,rz:-s*.5,s:[1,1,.8]});return g.ball(0xf6d874,0,.026,0,1,{s:[.024,.02,.016]}).done()},
 egg:()=>new G().ball(0xffffff,0,.028,0,1,{s:[.021,.028,.021]}).done(),
 bloom:()=>{const g=new G();for(let i=0;i<6;i++)g.ball(0xffffff,C(i*2.4)*.035,(i%2)*.03,S(i*2.4)*.035,.027,{lo:1});return g.done()},
 coil:()=>{const g=new G();for(let i=0;i<46;i++){const a=i*.42,r=.09+i*.0052;g.ball(i%4==3?0x3f7d2c:i%4?0xf0831a:0xf6c21a,C(a)*r,.028,S(a)*r,.029,{n8:1})}return g.done()},
 case:()=>{const g=new G();for(let i=0;i<3;i++)for(let j=0;j<3;j++)g.box((i+j)%2?0xa9c63c:0x3f8a34,(i-1)*.032,.0,(j-1)*.032,.032,.045,.032);for(const s of[-1,1])g.leaf(0x7fae3a,[s*.03,.04,.04],[s*.06,.02,.19],.018);return g.done()},
 // in the hand
 cup:()=>new G().lathe(0xdfeaf0,[[.001,-.03],[.024,-.03],[.031,.05],[.028,.05],[.001,.03]],10).done(),
 powder:()=>new G().lathe(0xc6cacc,[[.001,0],[.05,0],[.075,.045],[.07,.045],[.001,.03]],12).cyl(0xffffff,0,.028,0,.062,.012).done(),
 pool:()=>new G().add(new T.CircleGeometry(1,20).rotateX(-PI/2),0xffffff).done()};
export const PRINT=new Set(['scroll','scroll2','notice','sale','banner','kolam','kolam2']);
const made={};export const shape=k=>made[k]??=S_[k]();export const kinds=Object.keys(S_);

// Many of each kind, drawn at once. put(kind,x,y,z,turn,scale,colour); begin() empties, end() shows
export class Lots{constructor(scene,cap=96,prep){this.s=scene;this.prep=prep;this.cap=cap;this.L={}}
  begin(){for(const k in this.L)this.L[k].n=0}
  put(k,x,y,z,ry=0,s=1,c=0xffffff,rx=0){let l=this.L[k];if(!l)l=this.L[k]={n:0};if(!l.o||l.n>=l.o.instanceMatrix.count){const n=l.o?l.o.instanceMatrix.count*2:this.cap;if(n>1600)return;const o=new T.InstancedMesh(shape(k),k=='pool'?pool:PRINT.has(k)?print:paint,n);o.setColorAt(0,col.setHex(0xffffff));if(l.o){o.instanceMatrix.array.set(l.o.instanceMatrix.array);o.instanceColor.array.set(l.o.instanceColor.array);this.s.remove(l.o);l.o.dispose()}o.frustumCulled=false;o.receiveShadow=k!='pool';o.castShadow=/^(kumquat|cane|pelita|lily|mums)$/.test(k);if(k=='pool')o.renderOrder=2;o.name=$c(["fest_",0],k);o.userData.loose=1;if(!l.ok&&this.prep){l.ok=0;o.count=1;Promise.resolve(this.prep(o)).catch(()=>{}).then(()=>{l.ok=1;this.s.add(l.o);this.end()})}else{l.ok??=1;if(l.ok)this.s.add(o)}l.o=o}
    const S=Array.isArray(s)?s:[s,s,s];m4.compose(p3.set(x,y,z),q4.setFromEuler(e3.set(rx,ry,0,'YXZ')),s3.set(...S));l.o.setMatrixAt(l.n,m4);l.o.setColorAt(l.n,col.setHex(c));return l.n++}
  end(){for(const k in this.L){const l=this.L[k];if(!l.o)continue;l.o.count=l.n;l.o.visible=l.n>0;l.o.instanceMatrix.needsUpdate=l.o.instanceColor.needsUpdate=true}}
  stats(){let d=0,t=0,n=0;for(const k in this.L){const l=this.L[k];if(!l.n)continue;d++;n+=l.n;t+=l.n*l.o.geometry.index.count/3}return{draws:d,tris:Math.round(t),things:n}}}

// ---------- the drawn sheet: 1024 x 1024 ----------
const F='"Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif';
// a floor drawing in rice flour: n-fold, part = how much is filled 0..1, cs colours of each turn of petals
export function kolam(x,X,Y,s,n,cs,part=1,fill){const c=s/2;x.save();x.translate(X+c,Y+c);x.lineCap='round';const petal=(r0,r1,w)=>{x.beginPath();x.moveTo(r0,0);x.quadraticCurveTo((r0+r1)/2,-w,r1,0);x.quadraticCurveTo((r0+r1)/2,w,r0,0)};
  const rings=[[.10,.42,.17],[.40,.70,.16],[.66,.95,.13]];rings.forEach(([a,b,w],k)=>{for(let i=0;i<n;i++){const id=k*n+i,on=fill?fill[id]:id<part*n*3;x.save();x.rotate((i+(k==1?.5:0))/n*2*PI);petal(a*c,b*c,w*c*(8/n)*1.4);if(on){x.fillStyle=typeof on=='string'?on:cs[k%cs.length];x.fill()}x.strokeStyle='#fbf7ee';x.lineWidth=s*.012;x.stroke();x.fillStyle='#fbf7ee';x.beginPath();x.arc((b+.02)*c,0,s*.011,0,7);x.fill();x.restore()}});
  x.fillStyle=cs[0];x.beginPath();x.arc(0,0,.09*c,0,7);x.fill();x.stroke();x.restore()}
const word=(x,t,X,Y,px,w,c,f='bold ')=>{x.fillStyle=c;x.textAlign='center';x.textBaseline='middle';x.font=$c([0,1,"px ",2],f,px,F);x.fillText(t,X,Y,w)};
export function draw(o={}){const x=sheet.getContext('2d');x.clearRect(0,0,1024,1024);
  for(const[X,t]of[[512,o.pair?.[0]||'春到人间'],[608,o.pair?.[1]||'福满门庭']]){x.fillStyle='#b8141a';x.fillRect(X,0,96,480);x.strokeStyle='#e2b23a';x.lineWidth=4;x.strokeRect(X+6,6,84,468);[...t].forEach((c,i)=>word(x,c,X+48,66+i*116,74,84,'#f2c94c'))}
  x.fillStyle='#c4161c';x.fillRect(704,0,160,220);word(x,'TUTUP',784,48,40,140,'#f6d469');word(x,'休息',784,104,46,140,'#f6d469');word(x,'Back soon',784,160,24,140,'#f6d469');word(x,o.back||'',784,192,20,140,'#f6d469');
  x.fillStyle='#e8b515';x.fillRect(0,256,512,128);x.fillStyle='#c4161c';x.fillRect(8,264,496,112);word(x,'JUALAN MURAH',256,304,58,470,'#fff6d8');word(x,o.sale||'SALE',256,352,30,470,'#f6d469');
  const[bg,fg,ed]=o.c||['#8f1d2c','#f6e6b0','#d9a52c'];x.fillStyle=bg;x.fillRect(0,384,704,190);x.strokeStyle=ed;x.lineWidth=8;x.strokeRect(9,393,686,172);const L=o.t||['SELAMAT DATANG'];L.forEach((t,i)=>word(x,t,352,L.length==1?480:432+i*(L.length>2?46:78),i?38:54,640,fg));
  const K=o.k||['#e0307a','#f2b51a','#2f9a4a'];kolam(x,0,576,448,8,K);kolam(x,448,576,448,6,[K[2],K[0],K[1]]);tex.needsUpdate=true}

// ---------- bigger things of the acts, each built once ----------
export const things={
  ladder(){const g=new G();for(const s of[-1,1]){g.bar(0xb9bcbe,[s*.27,0,.34],[s*.2,1.72,0],.02).bar(0xb9bcbe,[s*.27,0,-.42],[s*.2,1.72,0],.017)}for(let i=1;i<6;i++){const y=i*.28,k=1-y/1.72,h=.27-(.07*y/1.72);g.box(0xa9acae,0,y-.012,.34*k,h*2,.024,.075)}return g.box(0xd23a2a,0,1.70,0,.46,.035,.16).done()},
  crate(){const g=new G();for(const[x,z,w,d]of[[0,.19,.5,.02],[0,-.19,.5,.02],[.24,0,.02,.38],[-.24,0,.02,.38]])g.box(0xc79a62,x,0,z,w,.26,d);return g.box(0xb98a52,0,0,0,.5,.02,.38).done()},
  // three bricks, a fire and a clay pot; the milk is its own shape
  pot(){const g=new G();for(let i=0;i<3;i++){const a=i*2.1+.5;g.box(0xa4512f,C(a)*.2,0,S(a)*.2,.11,.17,.2,{ry:-a})}for(let i=0;i<7;i++){const a=i*.9;g.bar(0x6a4a2c,[C(a)*.42,.02,S(a)*.42],[C(a)*.05,.06,S(a)*.05],.017)}for(let i=0;i<6;i++)g.flame(C(i*2)*.09,.05,S(i*2)*.09,3.6);g.lathe(0x9a4a2a,[[.001,.19],[.12,.2],[.2,.3],[.2,.4],[.13,.48],[.16,.52],[.145,.525],[.115,.485],[.001,.46]],18);for(let i=0;i<8;i++){const a=i/8*2*PI;g.leaf(0x5f9a3a,[C(a)*.14,.47,S(a)*.14],[C(a)*.2,.36,S(a)*.2],.05)}return g.done()},
  milk(){const g=new G().add(new T.SphereGeometry(1,14,6,0,7,0,PI/2),0xfbf6ea,{y:.485,s:[.14,.075,.14]});for(let i=0;i<9;i++){const a=i*.7;g.ball(0xfbf6ea,C(a)*.15,.49-(i%3)*.05,S(a)*.15,.035)}return g.done()},
  // a cloth over a folding table: w wide, cl the cloth
  table(w,cl,g=new G()){g.box(0xf6f2e8,0,.72,0,w,.03,.62).box(cl,0,.3,.315,w,.43,.012);for(const x of[-1,1])for(const z of[-.25,.25])g.cyl(0x777a7c,x*(w/2-.1),0,z,.016,.72,{n:6});return g},
  // porridge for the evening: the big pot, a ladle, rows of cups
  porridge(){const g=things.table(2.2,0x2f7a4a);for(let i=0;i<8;i++)for(let j=0;j<3;j++)g.lathe(0xf3f0e8,[[.028,.75],[.04,.815],[.037,.815],[.001,.80]],8,{x:-.95+i*.12,z:-.18+j*.13});g.lathe(0xb9bec2,[[.001,.75],[.24,.75],[.25,1.04],[.27,1.05],[.24,1.05],[.235,.98],[.001,.98]],18,{x:.68});return g.cyl(0xcdb58a,.68,.975,0,.234,.012).bar(0x8a8d90,[.6,.97,.05],[.42,1.28,.16],.008).done()},
  fold(){const g=things.table(1.5,0xc4161c);for(let i=0;i<3;i++)g.box([0xf0c84a,0xe9dcc0,0xf0c84a][i],-.52+i*.17,.75,-.12,.14,.05+i*.015,.14);stoolAt(g,-.45,-.72);return stoolAt(g,.5,-.72).done()},
  dye(){const g=things.table(1.5,0x7fa8c8);[0xc8402a,0x3f7fb0,0xe2b22a].forEach((c,i)=>g.lathe(0xdfeaf0,[[.001,.75],[.055,.75],[.06,.86],[.056,.86],[.05,.76],[.001,.76]],12,{x:-.2+i*.2,z:.06}).cyl(c,-.2+i*.2,.758,.06,.053,.07));g.lathe(0xb98a52,[[.001,.75],[.13,.75],[.17,.8],[.165,.805],[.001,.77]],14,{x:.56,z:-.08});for(let i=0;i<5;i++)g.ball(0xf0dcc4,.56+C(i*1.3)*.06,.79,-.08+S(i*1.3)*.06,1,{s:[.021,.021,.028]});g.lathe(0xf6f4ee,[[.001,.75],[.1,.75],[.16,.775],[.001,.765]],16,{x:-.54,z:.0});return g.done()},
  // a mat with heaps: flowers for a garland, or young palm leaves
  mat(kind){const g=new G().box(0xb98a52,0,0,0,1.5,.012,.95);for(let i=0;i<9;i++)g.box(0x8f3f2c,0,.012,-.44+i*.11,1.5,.002,.02);if(kind=='flowers')[0xf0831a,0xf6c21a,0x3f7d2c].forEach((c,k)=>{const x=-.5+k*.5;g.lathe(0xc79a62,[[.001,.012],[.12,.012],[.17,.09],[.16,.09],[.001,.05]],12,{x,z:.26});for(let i=0;i<16;i++)g.ball(c,x+C(i*2.4)*.034*Math.sqrt(i),.085+.03*(1-i/16),.26+S(i*2.4)*.034*Math.sqrt(i),.032,{n8:1})});else for(let i=0;i<14;i++)g.leaf(i%3?0x9fc04a:0xd9d06a,[-.62+i*.03,.02+i*.002,-.3+i%4*.02],[-.5+i*.03,.022+i*.002,.36],.03);return g.done()}};
function stoolAt(g,x,z){return g.lathe(0xc8302a,[[.001,.45],[.15,.45],[.17,.43],[.165,.38],[.2,0],[.185,0],[.15,.37],[.001,.42]],8,{x,z})}
