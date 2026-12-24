// St. Michael's Institution, Ipoh, matched to photographs. Three storeys of flat-pointed arcades between tall pilasters, small gables with
// three lancets, two deep gabled porches with turrets, a saint in a niche and a cross; maroon roof, cream walls, school field in front (+z).
import {Kit as Kit0,mat,T,night} from './kit.js';import {positionLocal,color} from 'three/tsl';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const info={id:'smi',name:"St. Michael's Institution",cat:'school',x:439.25,z:-402.1,ry:0,hide:12,clear:76,label:23,
  solid:[[0,0,143.5,14.2],[19.4,-10.7,9.8,7.4],...[-21.9,-13.9,15,23.9].map(x=>[x,13.1,1.1,1.3])],enter:[-17.9,17]};
// same Kit with a faster box: thousands of them are laid here
const UB=new T.BoxGeometry(1,1,1).toNonIndexed(),UP=UB.attributes.position.array,UN=UB.attributes.normal.array,UU=UB.attributes.uv.array;
class Kit extends Kit0{box(m,x,y,z,w,h,d,ry=0){const e=this.X.elements,c=Math.cos(ry),s=Math.sin(ry),P=new Float32Array(108),N=new Float32Array(108);y+=h/2;
  for(let i=0;i<108;i+=3){const a=UP[i]*w,v=UP[i+2]*d,X=a*c+v*s+x,Y=UP[i+1]*h+y,Z=v*c-a*s+z,n=UN[i]*c+UN[i+2]*s,q=UN[i+1],o=UN[i+2]*c-UN[i]*s;for(let j=0;j<3;j++){P[i+j]=e[j]*X+e[4+j]*Y+e[8+j]*Z+e[12+j];N[i+j]=e[j]*n+e[4+j]*q+e[8+j]*o}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(UU,2));let l=this.b.get(m);if(!l)this.b.set(m,l=[]);l.push(g);return this}}
const F0=.3,F1=4.7,F2=8.9,EV=12.9,RH=5.6,ZF=7.1,HALF=71.75,PI=Math.PI,FL=[F0,F1,F2];
const TW=[[-17.9,8.9],[19.45,9.8]]; // porches: centre x, width (true outline)
// corridor walls and ceilings: same paint, softly lit by their lamps after dark
let LT;const lit=()=>{if(LT)return LT;LT=mat.plaster(0xbdb49c,.14);const y=positionLocal.y,f=c=>y.sub(c).pow(2).mul(-.35).exp();LT.emissiveNode=color(0xffb870).mul(night).mul(f(3.9).add(f(8.1)).add(f(12.1))).mul(.3);return LT};
const M=()=>({w:mat.plaster(0xece1c3,.18),n:lit(),t:mat.plaster(0xf6f1e2,.12),s:mat.stone(0xaaa69b),r:mat.tile(0x774649),q:mat.stone(0x6d6a62),g:mat.glass(),l:mat.lamp(),f:mat.floorTile(0xb9ab8c,0x7d4a3c,0x6a6f63),i:mat.flat(0xc9ccca,.45,.3),h:mat.flat(0x3f5a2c,.95),p:art(),d:mat.wood(0x5b3b24),k:mat.flat(0x23272a,.7),e:mat.flat(0x73312c,.7),y:mat.flat(0x7f9c4a,.7),c:mat.flat(0xd9d2be,.7),v:mat.flat(0xe0d6b8,.65),b:mat.flat(0x5a493a,.55,.2),a:mat.flat(0x5d8ea6,.5)});
// two flags and a notice board
const art=()=>mat.picture('smi2',1024,128,(c,w)=>{
  for(let i=0;i<14;i++){c.fillStyle=i%2?'#f5f5f5':'#c8102e';c.fillRect(0,i*128/14,256,10)}c.fillStyle='#10246b';c.fillRect(0,0,128,74);c.fillStyle='#ffcc00';c.beginPath();c.arc(50,37,27,0,7);c.fill();c.fillStyle='#10246b';c.beginPath();c.arc(59,37,24,0,7);c.fill();c.fillStyle='#ffcc00';c.beginPath();for(let i=0;i<28;i++){const r=i%2?10:22,a=i*PI/14;c.lineTo(80+Math.sin(a)*r,37-Math.cos(a)*r)}c.fill();
  [['#f6f6f6',0],['#f2c230',43],['#1b1b1b',86]].forEach(([q,y])=>{c.fillStyle=q;c.fillRect(260,y,256,43)});c.fillStyle='#2f5b46';c.fillRect(520,0,500,128);for(let i=0;i<22;i++){c.fillStyle=['#f4f1e6','#f7e7a1','#cfe3f2','#f3c9c0'][i%4];c.save();c.translate(545+(i%11)*43,18+(i/11|0)*56);c.rotate(Math.sin(i*5)*.06);c.fillRect(0,0,34,44);c.fillStyle='#555';for(let j=0;j<6;j++)c.fillRect(4,7+j*6,14+(i*7+j*5)%13,1.6);c.restore()}});
const rect=(g,u0,v0,u1,v1)=>{const a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,u0+a.getX(i)*(u1-u0),v0+a.getY(i)*(v1-v0));return g};
// parts drawn once facing +z, without the hidden backs of trim pieces, then stamped many times
const part=(m,fn)=>{const k=new Kit(),o=[];fn(k);for(const[a,l]of k.b){let g=mergeGeometries(l);if(a!=m.w){const P=g.attributes.position.array,N=g.attributes.normal.array,U=g.attributes.uv.array,p=[],n=[],u=[];for(let i=0;i<P.length;i+=9)if(N[i+2]>-.95){for(let j=0;j<9;j++){p.push(P[i+j]);n.push(N[i+j])}for(let j=0;j<6;j++)u.push(U[i/3*2+j])}g=new T.BufferGeometry();for(const[q,v,c]of[['position',p,3],['normal',n,3],['uv',u,2]])g.setAttribute(q,new T.Float32BufferAttribute(v,c))}if(g.attributes.position.count)o.push([a,g])}return o};
const stamp=(k,o,x,y,z,ry=0,sx=1)=>{const M4=new T.Matrix4().makeRotationY(ry).scale(new T.Vector3(sx,1,1)).setPosition(x,y,z).premultiply(k.X);for(const[a,g]of o){const q=g.clone().applyMatrix4(M4);let l=k.b.get(a);if(!l)k.b.set(a,l=[]);l.push(q)}};
const post=(k,m,x,y,z,w,h)=>k.add(m,new T.CylinderGeometry(w*.7,w*.7,h,4,1,true),x,y+h/2,z,PI/4),lamp=(k,m,x,y,z,r)=>{k.cyl(m.l,x,y-r,z,r*.75,r*2,r,8);k.cyl(m.k,x,y+r,z,r*1.15,.06,r*.5,8);k.cyl(m.k,x,y+r,z,.015,.5,.015,4)};
// glass louvre window, as in most Malaysian classrooms; the back stays open to the room
const nako=(k,m,x,y,z,w,h,n)=>{const c=w/n,R=Math.round(h/.17);for(let i=0;i<=n;i++)k.box(m.t,x-w/2+i*c,y,z,.07,h,.1);k.box(m.t,x,y-.05,z,w+.07,.07,.12);k.box(m.t,x,y+h-.02,z,w+.07,.07,.12);for(let i=0;i<n;i++)for(let j=0;j<R;j++)k.add(m.g,new T.PlaneGeometry(c-.08,h/R*1.02),x-w/2+(i+.5)*c,y+(j+.5)*h/R,z,0,-.42)};
// row of tile ends and half-round gutter along an eave
const eave=(k,m,w,z)=>{const n=Math.round(w/.21);for(let i=0;i<n;i++)k.add(m.r,new T.CylinderGeometry(.095,.095,.3,6,1,true),-w/2+(i+.5)*w/n,EV+.08,z+.33,0,PI/2+.6);k.add(m.c,new T.CylinderGeometry(.08,.08,w,7,1,true),0,EV-.06,z+.46,0,0,PI/2)};
const pipe=(k,m,x,z)=>{k.cyl(m.c,x,.2,z,.055,EV-.5,.055,8);k.box(m.c,x,EV-.42,z,.22,.24,.2);for(let y=1.4;y<EV-1;y+=1.9)k.box(m.c,x,y,z-.03,.18,.05,.14)};
// opening outline from bottom left over the top to bottom right. w width, s springing height, h rise above it.
// k: 'u' flat pointed arch with rounded shoulders, 'r' plain rectangle, 'x' cross-shaped piercing, otherwise a two-centred arch
const V=p=>new T.Vector2(...p),line=(o,from=0)=>{const{x=0,y=0,w,s,h,k}=o,A=[];let P;
  if(k=='r')P=[[-w/2,from],[-w/2,s],[w/2,s],[w/2,from]];
  else if(k=='x'){const a=w/2,b=w/6,c=s/2,d=s/7;P=[[-b,0],[-b,c-d],[-a,c-d],[-a,c+d],[-b,c+d],[-b,s],[b,s],[b,c+d],[a,c+d],[a,c-d],[b,c-d],[b,0]]}
  else{if(k=='u'){const r=Math.min(w*.24,h*.6),cx=-w/2+r,d=Math.hypot(cx,h),e=Math.atan2(h,-cx)+Math.acos(r/d);for(let i=0;i<=4;i++){const a=PI-(PI-e)*i/4;A.push([cx+r*Math.cos(a),s+r*Math.sin(a)])}A.push([0,s+h])}
    else{const R=(h*h+w*w/4)/w,f=Math.acos((R-w/2)/R);for(let i=0;i<=5;i++){const a=PI-f*i/5;A.push([R-w/2+R*Math.cos(a),s+R*Math.sin(a)])}}
    P=[[-w/2,from],...A,...A.slice(0,-1).reverse().map(p=>[-p[0],p[1]]),[w/2,from]]}
  return P.map(p=>new T.Vector2(p[0]+x,p[1]+y))};
const ext=(s,d)=>{const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:6});g.translate(0,0,-d);return g};
const wall=(k,m,x,y,z,w,h,holes,th=.4,ry=0)=>{const s=new T.Shape([[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]].map(V));for(const o of holes)s.holes.push(new T.Path(line(o,o.y?0:.002)));k.add(m,ext(s,th),x,y,z,ry)};
// raised white edge around an opening (t wide, d deep), from = where it starts
const band=(k,m,x,y,z,o,t,d,from=0)=>{const a=line({...o,w:o.w+2*t,h:o.h+t*.9},from),b=line(o,from).reverse();k.add(m,ext(new T.Shape([...a,...b]),d),x,y,z)};
// the zigzag lace band under the openings
const zig=(k,m,x,y,z,w)=>{const n=Math.max(4,Math.round(w/.26)),p=[[-w/2,.2],[w/2,.2]];for(let i=n;i>0;i--){p.push([-w/2+(i-.5)*w/n,0]);if(i>1)p.push([-w/2+(i-1)*w/n,.12])}k.add(m,ext(new T.Shape(p.reverse().map(V)),.06),x,y,z+.05)};
// small hanging arches under the eave
const teeth=(k,m,x,y,z,w)=>{const n=Math.round(w/.27);k.box(m,x,y+.24,z+.09,w,.12,.18);for(let i=0;i<n;i++)k.box(m,x-w/2+(i+.5)*w/n,y,z+.08,.14,.25,.16)};
// tall pilaster with stepped white edges, plinth and a little bracket near the top
const pil=(k,m,x,z,w=1,top=EV,d=.28)=>{k.box(m.w,x,0,z-d/2,w,top,d);for(const s of[-1,1])k.box(m.t,x+s*(w/2+.045),.95,z-d*.72,.09,top-1.2,d*.56);k.box(m.w,x,0,z+.01,w+.14,.82,.16);k.box(m.t,x,.82,z+.01,w+.2,.09,.22);k.box(m.t,x,.12,z+.05,w*.62,.52,.12)};
const drop=(k,m,x,y,z)=>{k.box(m.t,x,y,z+.07,.3,.12,.16);k.box(m.s,x,y-.16,z+.05,.2,.16,.11);k.box(m.s,x,y-.28,z+.03,.1,.12,.07)};
const pierced=(k,m,x,y,z,w)=>{const n=Math.max(2,Math.round(w/.44));wall(k,m.t,x,y,z,w+.02,.66,Array.from({length:n},(_,i)=>({x:(i-(n-1)/2)*w/n,y:.14,w:.3,s:.38,k:'x'})),.13);k.box(m.t,x,y+.66,z-.05,w+.02,.09,.24);k.box(m.t,x,y-.06,z-.05,w+.02,.08,.22)};
// glazed or barred window filling an opening o at floor y
const glazed=(k,m,x,y,z,o,bars=2,rows=3)=>{const X=x+(o.x||0),Y=y+(o.y||0);k.box(m.g,X,Y,z-.27,o.w+.04,o.s+o.h,.03);for(let i=1;i<bars;i++)k.box(m.t,X-o.w/2+i*o.w/bars,Y,z-.22,.06,o.s+o.h*(1-Math.abs(i/bars-.5)*1.5),.07);for(let j=0;j<=rows;j++)k.box(m.t,X,Y+j*o.s/rows,z-.22,o.w,.06,.07);for(const s of[-1,1])k.box(m.t,X+s*(o.w/2-.03),Y,z-.22,.06,o.s,.08)};
// closed cream louvre shutters with a light above
const shut=(k,m,x,y,z,o)=>{const X=x+(o.x||0),Y=y+(o.y||0);k.box(m.g,X,Y+o.s,z-.27,o.w,o.h,.03);k.box(m.t,X,Y+o.s,z-.2,o.w,.07,.09);k.box(m.t,X,Y+o.s,z-.2,.05,o.h*.95,.06);for(const s of[-1,1]){k.box(m.v,X+s*o.w/4,Y,z-.24,o.w/2-.03,o.s,.05);for(let j=1;j<13;j++)k.add(m.v,new T.PlaneGeometry(o.w/2-.12,o.s/14),X+s*o.w/4,Y+j*o.s/13,z-.2,0,-.5)}};
const oval=(k,m,x,y,z,r)=>{for(const[a,b]of[[r,.09],[r*.72,.05]]){const g=new T.TorusGeometry(a,b,6,24);g.scale(.84,1.12,1);k.add(m.t,g,x,y,z+.03)}const c=new T.CircleGeometry(r*.72,20);c.scale(.84,1.12,1);k.add(m.s,c,x,y,z+.02);k.box(m.t,x,y-r*.45,z+.03,.07,r*.9,.05);k.box(m.t,x,y-.03,z+.03,r*.6,.07,.05)};
const cross=(k,m,x,y,z,h=1.4)=>{k.box(m.q,x,y-.25,z,.42,.35,.42);k.box(m.q,x,y,z,.13,h,.13);k.box(m.q,x,y+h*.62,z,h*.58,.13,.13);for(const[a,b]of[[0,h-.03],[-h*.29,h*.62+.065],[h*.29,h*.62+.065]])k.add(m.q,new T.OctahedronGeometry(.12),x+a,y+b,z)};
const ridge=(k,m,x,z,len,h,ry)=>k.at(x,EV,z,ry,q=>{for(let i=0,n=Math.round(len/.42);i<n;i++)q.add(m.r,new T.CylinderGeometry(.15,.17,len/n*1.04,7,1,true),0,h+.02,-len/2+(i+.5)*len/n,0,PI/2)});
// simple shield, plain blue and red halves
const shield=(k,m,x,y,z,s=1)=>{const g=ext(new T.Shape([[-.24,.3],[-.24,-.05],[0,-.34],[.24,-.05],[.24,.3]].map(p=>V([p[0]*s,p[1]*s]))),.05);k.add(m.t,g.clone().scale(1.25,1.25,1),x,y,z+.05);k.add(m.a,g,x,y,z+.075);k.box(m.e,x,y-.02*s,z+.07,.4*s,.12*s,.03);k.box(m.t,x,y-.18*s,z+.07,.07*s,.42*s,.035)};
// robed figure for the niches, no likeness
const saint=(k,a,x,y,z,s,child)=>k.at(x,y,z,0,q=>{q.lathe(a,0,0,0,[[.34,0],[.36,.1],[.27,.55],[.26,1],[.31,1.3],[.27,1.48],[.1,1.56],[.08,1.6]].map(p=>[p[0]*s,p[1]*s]),12);q.add(a,new T.SphereGeometry(.135*s,10,8),0,1.72*s,.02);for(const e of[-1,1])q.add(a,new T.CylinderGeometry(.06*s,.09*s,.62*s,7),e*.27*s,1.12*s,.1*s,0,-.5,e*.28);q.box(a,0,-.08,0,.8*s,.1,.7*s);if(child){q.lathe(a,.34*s,0,.14*s,[[.17,0],[.13,.5],[.15,.8],[.05,.93]].map(p=>[p[0]*s,p[1]*s]),9);q.add(a,new T.SphereGeometry(.1*s,8,7),.34*s,1.02*s,.15*s)}else q.box(a,-.42*s,.1,.2*s,.05,1.95*s,.05)});
const flat=(w,s,h,x=0,y=0)=>({x,y,w,s,h,k:'u'});

// one arcade bay, w wide, face of the pilasters at z = 0. v 0..2 vary the rooms; bars = upper openings barred
function bay(k,m,w,v,bars){const o=2.36,z=-.28,g=flat(o,2,1),a=flat(o,1.15,.92,0,F1+.95-F0),b={x:0,y:F2+.42-F0,w:o,s:1.05,h:1.3};
  wall(k,m.w,0,F0,z,w,EV-F0,[g,a,b]);k.box(m.s,0,0,z+.02,w,F0,.1);
  band(k,m.t,0,F0,z+.09,g,.13,.1);band(k,m.t,0,F0,z+.09,a,.13,.1);band(k,m.t,0,F0,z+.09,b,.13,.1);
  k.box(m.t,0,F1+.82,z+.08,o+.34,.13,.2);k.box(m.t,0,F2+.3,z+.08,o+.34,.12,.2);
  k.box(m.t,0,F1+.02,z+.04,o+.3,.07,.1);zig(k,m.t,0,F1-.5,z,o+.2);k.box(m.t,0,F1+.36,z+.03,1.5,.06,.08);
  zig(k,m.t,0,F2-.02,z,o+.2);k.box(m.t,0,F2-.16,z+.03,1.5,.06,.08);teeth(k,m.t,0,EV-.42,z,w-1);
  if(bars){glazed(k,m,0,F0,z,a,5,3);glazed(k,m,0,F0,z,b,5,3)}else pierced(k,m,0,F2+.42,z-.12,o);
  eave(k,m,w,0);
  // corridor and rooms behind
  const zb=-2.75,Z=(q,...e)=>k.box(q,...e);FL.forEach((y,f)=>{const h=(f==2?EV:FL[f+1])-y,door=(v+f)%3==0,H=door?[{x:-.8,y:0,w:1.2,s:2.9,k:'r'},{x:.85,y:.95,w:1.3,s:1.95,k:'r'}]:[{x:0,y:.95,w:2.5,s:1.95,k:'r'}];wall(k,m.n,0,y,zb,w,h,H,.2);
    if(door){for(const e of[-1.44,-.16])Z(m.t,e,y,zb+.02,.1,2.95,.1);Z(m.t,-.8,y+2.9,zb+.02,1.38,.1,.1);Z(m.t,-.8,y+2.22,zb-.08,1.2,.08,.12);Z(m.g,-.8,y+2.3,zb-.1,1.2,.6,.03);
      const lf=(q,s)=>{q.box(m.d,s*.295,0,0,.57,2.2,.05);for(const[c,d]of[[.15,.55],[.85,.6],[1.6,.42]])q.box(m.d,s*.295,c,.035,.38,d,.03);q.add(m.i,new T.SphereGeometry(.035,6,5),s*.52,1.05,.06)};k.at(-1.39,y,zb-.12,f?0:1.25,q=>lf(q,1));k.at(-.21,y,zb-.12,0,q=>lf(q,-1));nako(k,m,.85,y+.98,zb-.1,1.24,1.88,2);Z(m.t,.85,y+.86,zb+.05,1.5,.09,.18)}
    else{nako(k,m,0,y+.98,zb-.1,2.42,1.88,3);Z(m.t,0,y+.86,zb+.05,2.7,.09,.18)}
    Z(m.t,0,y,zb+.02,w,.16,.05);Z(m.t,0,y+h-.4,zb+1.35,.22,.16,2.4);Z(m.l,0,y+h-.36,zb-1.8,1.3,.05,.12);
    if(f<2&&v!=2)for(const dz of[1.4,3.2])for(const dx of[-.9,.6]){Z(m.d,dx,y+.7,zb-dz,.9,.05,.5);for(const e of[-.4,.4])Z(m.k,dx+e,y,zb-dz,.04,.7,.42)}
    if(v==2&&!f){k.cyl(m.e,1.5,y+.75,zb+.14,.085,.45,.085,9);Z(m.e,1.5,y+1.4,zb+.02,.22,.22,.02)}
    if((v+f)%2)lamp(k,m,0,y+h-.95,-1.4,.16);Z(m.f,0,y,-1.4,w,.012,2.7)})}

// shallow gable front of two bays: wide arch below, three lancets on each upper floor
function gable(k,m,w){const z=-.3,W=w-1.9,gx=1.95,wide=flat(3.5,1.85,1.15),L=y=>[-1,0,1].map(j=>y?{x:j*gx,y:F2+.42-F0,w:1.22,s:1.3,h:.95}:flat(1.22,1.45,.55,j*gx,F1+.95-F0)),A=L(0),B=L(1),X=w/2-.92,top=16.6;
  wall(k,m.w,0,F0,z,w-.2,EV-F0,[wide,...A,...B]);k.box(m.s,0,0,z+.02,w,F0,.1);band(k,m.t,0,F0,z+.09,wide,.16,.12);
  for(const q of[...A,...B])band(k,m.t,0,F0,z+.09,q,.12,.1);for(const q of B)pierced(k,m,q.x,F2+.42,z-.1,1.22);
  // square label over the wide arch with lace and shields
  k.box(m.t,0,3.95,z+.07,4.5,.12,.16);for(const s of[-1,1]){k.box(m.t,s*2.2,F0,z+.07,.12,3.65,.16);shield(k,m,s*2.62,3.78,z+.02,.85)}zig(k,m.t,0,3.7,z+.02,4.2);
  k.box(m.t,0,F1+.05,z+.12,W+.1,.16,.3);for(const q of A){k.box(m.t,q.x,F1+.83,z+.07,1.5,.12,.18);zig(k,m.t,q.x,F1+.45,z,1.3)}for(const q of B){k.box(m.t,q.x,F2+.3,z+.07,1.5,.12,.18);zig(k,m.t,q.x,F2-.02,z,1.3)}
  for(const s of[-1,1]){k.box(m.w,s*gx/2,F1+.2,z+.1,.42,EV-F1-.45,.24);for(const e of[-1,1])k.box(m.t,s*gx/2+e*.25,F1+.2,z+.05,.08,EV-F1-.45,.14);pil(k,m,s*(w/2-.46),0,.92,13.75,.34);k.box(m.q,s*(w/2-.46),13.75,-.2,1.04,.14,.74);k.box(m.w,s*(w/2-.46),EV-.3,-.45,.9,1.15,.5)}
  k.box(m.t,0,EV-.22,z+.1,W+.1,.16,.26);teeth(k,m.t,0,EV-.5,z,W);
  k.add(m.w,ext(new T.Shape([[-X,EV-.1],[X,EV-.1],[X,13.5],[0,top],[-X,13.5]].map(V)),.42),0,0,z+.12);
  const an=Math.atan2(top-13.5,X),Lr=Math.hypot(top-13.5,X);for(const s of[-1,1]){k.add(m.q,new T.BoxGeometry(Lr+.12,.13,.56),s*X/2,(top+13.5)/2+.06,-.36,0,0,-s*an);k.add(m.t,new T.BoxGeometry(Lr-.5,.1,.08),s*(X/2-.1),(top+13.5)/2-.3,z+.16,0,0,-s*an)}
  oval(k,m,0,14.95,z+.12,.5);k.box(m.f,0,F0,-1.4,w,.012,2.7);k.box(m.f,0,F1,-1.4,w,.012,2.7);k.box(m.f,0,F2,-1.4,w,.012,2.7);
  FL.forEach((y,f)=>{const h=(f==2?EV:FL[f+1])-y;wall(k,m.n,0,y,-2.75,w,h,[-1.9,1.9].map(x=>({x,y:.95,w:2.5,s:1.95,k:'r'})),.2);for(const x of[-1.9,1.9]){nako(k,m,x,y+.98,-2.85,2.42,1.88,3);k.box(m.t,x,y+.86,-2.7,2.7,.09,.18)}k.box(m.l,0,y+h-.36,-4.5,1.3,.05,.12);lamp(k,m,0,y+h-.95,-1.4,.18);
    if(!f){k.box(m.t,0,y+1.1,-2.73,1.1,1,.05);k.add(m.p,rect(new T.PlaneGeometry(1,.9),.51,.02,.75,.98),0,y+1.6,-2.69)}})}

// deep porch with corner turrets, balcony, niche and cross. n 0 = main porch (dark figure, clear glass, red steps), 1 = second (white figure, cream shutters)
function porch(k,m,w,n){const z=-.3,D=6.55,gx=w*.235,cw=1.4,arch=flat(n?3.9:4.3,2.05,1.4),A=[-1,0,1].map(j=>flat(cw,j?1.55:2.3,.62,j*gx,j?F1+.95-F0:F1+.2-F0)),B=[-1,0,1].map(j=>({x:j*gx,y:F2+.75-F0,w:cw,s:1.45,h:1})),W=w-1.9,X=w/2-.95,sh=13.6,top=17.7,ni={x:0,y:0,w:1.75,s:1.35,h:1.45},Nq=12.65;
  wall(k,m.w,0,F0,z,w-.2,12.55-F0,[arch,...A,...B]);k.box(m.s,0,0,z,w,F0,.14);for(const t of[0,1])band(k,t?m.w:m.t,0,F0,z+.12-t*.16,{...arch,w:arch.w-t*.24,h:arch.h-t*.1},.18,.14);
  A.forEach((q,i)=>{band(k,m.t,0,F0,z+.09,q,.13,.1);if(n)shut(k,m,0,F0,z,q);else if(i==1){k.box(m.t,q.x,F0+q.y,z-.25,cw,q.s,.06);for(const s of[-1,1])for(const[a,b]of[[.15,.7],[1,1.1]])k.box(m.t,s*.34,F0+q.y+a,z-.21,.5,b,.05);k.box(m.g,q.x,F0+q.y+q.s,z-.25,cw,.6,.03)}else glazed(k,m,0,F0,z,q,2,2)});
  B.forEach(q=>{band(k,m.t,0,F0,z+.09,q,.13,.1);glazed(k,m,0,F0,z,q,n?3:2,2);if(n)k.box(m.v,q.x,F0+q.y,z-.21,cw,.62,.05);k.box(m.t,q.x,F0+q.y-.13,z+.08,cw+.34,.12,.2);zig(k,m.t,q.x,F2+.12,z,cw)});
  // slender ribs run up to frame the niche
  for(const s of[-1,1]){k.box(m.w,s*gx/2,F1+.9,z+.1,.4,sh-F1-1.5,.24);for(const e of[-1,1])k.box(m.t,s*gx/2+e*.24,F1+.9,z+.05,.08,sh-F1-1.5,.14);k.box(m.t,s*(X+1)/2,12.62,z+.14,X-1,.13,.2)}
  const g=new T.Shape([[-X-.02,12.5],[X+.02,12.5],[X+.02,sh],[0,top],[-X-.02,sh]].map(V));g.holes.push(new T.Path(line({...ni,y:Nq})));k.add(m.w,ext(g,.45),0,0,z+.12);band(k,m.t,0,Nq,z+.24,ni,.18,.14);k.box(m.t,0,Nq-.12,z+.18,2.2,.14,.42);
  k.box(m.v,0,Nq,z-.37,2,3,.05);saint(k,n?m.t:m.b,n?0:-.14,Nq+.12,z+.06,1.22,!n);
  const an=Math.atan2(top-sh,X),Lr=Math.hypot(top-sh,X);for(const s of[-1,1]){k.add(m.q,new T.BoxGeometry(Lr+.15,.14,.62),s*X/2,(top+sh)/2+.06,-.4,0,0,-s*an);k.add(m.t,new T.BoxGeometry(Lr-1,.1,.08),s*(X/2-.12),(top+sh)/2-.34,z+.16,0,0,-s*an)}
  cross(k,m,0,top+.2,-.4,1.35);
  // corner piers and turrets
  for(const s of[-1,1]){const x=s*(w/2-.5);pil(k,m,x,0,1,13.4,.34);k.box(m.w,x,0,-.6,1,13.4,.7);k.box(m.t,x,13.3,-.45,1.12,.14,1.1);k.box(m.w,x,13.44,-.45,.92,1,.92);k.box(m.t,x,14.4,-.45,1.02,.12,1.02);k.cyl(m.w,x,14.5,-.45,.43,1.35,.43,12);k.cyl(m.t,x,14.95,-.45,.48,.1,.48,12);k.cyl(m.q,x,15.82,-.45,.55,.14,.55,12);k.cyl(m.q,x,15.95,-.45,.47,1.45,.02,12);k.add(m.q,new T.SphereGeometry(.07,6,5),x,17.42,-.45);drop(k,m,x,12.4,0);drop(k,m,x,14.35,.02)}
  // balcony
  const bw=n?5:5.7;k.box(m.t,0,F1-.18,.28,bw,.2,1.25);k.box(m.t,0,F1-.34,.2,bw-.3,.17,1);for(const s of[-1,1]){for(const e of[.32,.12])k.box(m.t,s*bw*e*1.2,F1-.68,.05,.22,.36,.65);k.box(m.w,s*(bw/2-.07),F1,.28,.13,.9,1.2)}k.box(m.w,0,F1,.84,bw,.9,.12);k.box(m.t,0,F1+.9,.84,bw+.12,.1,.26);for(let i=0;i<5;i++){const x=(i-2)*bw/5;k.box(m.t,x,F1+.14,.91,bw/5-.22,.05,.03);k.box(m.t,x,F1+.72,.91,bw/5-.22,.05,.03);for(const e of[-1,1])k.box(m.t,x+e*(bw/10-.13),F1+.14,.91,.05,.62,.03)}shield(k,m,0,F1+.46,.88,.8);
  // sides
  for(const s of[-1,1])k.at(s*w/2,0,-D/2-.15,s*PI/2,q=>{const L=D-.2,P=n?[-1.6,0,1.6].map(x=>flat(1,2.1,.6,x)):[flat(2.6,1.95,1.25,-.1)],C=[-1.55,0,1.55].map(x=>flat(.78,1.5,.4,x+.0,F1+.95-F0)),E=[-1.55,0,1.55].map(x=>({x,y:F2+.75-F0,w:.78,s:1.2,h:.7})),zz=-.2;wall(q,m.w,0,F0,zz,L,EV-F0,[...P,...C,...E]);q.box(m.s,0,0,zz+.02,L,F0,.12);
    for(const o of P)band(q,m.t,0,F0,zz+.09,o,.13,.1);for(const o of C){band(q,m.t,0,F0,zz+.09,o,.11,.1);n?shut(q,m,0,F0,zz,o):glazed(q,m,0,F0,zz,o,2,2);zig(q,m.t,o.x,F1+.4,zz,.9);q.box(m.t,o.x,F1+.83,zz+.06,1.05,.1,.16)}for(const o of E){band(q,m.t,0,F0,zz+.09,o,.11,.1);glazed(q,m,0,F0,zz,o,2,2);zig(q,m.t,o.x,F2+.2,zz,.9);q.box(m.t,o.x,F2+.63,zz+.06,1.05,.1,.16)}
    for(const x of[-2.35,-.78,.78,2.35]){q.box(m.w,x,F1-.1,zz+.08,.42,EV-F1+.1,.2);if(n)q.box(m.w,x,0,zz+.08,.42,F1,.2)}q.box(m.t,0,F1-.12,zz+.1,L,.14,.24);teeth(q,m.t,0,EV-.45,zz,L-.5);eave(q,m,L-.6,-.15);pipe(q,m,s*2.9,-.05)});
  // floor, ceiling, lamp, steps
  k.box(m.s,0,0,-D/2+.1,w-.5,F0-.01,D);k.box(m.f,0,F0-.01,-D/2-.6,w-1.1,.022,D+1.4);k.box(m.n,0,F1-.35,-D/2-.4,w-.7,.2,D);k.box(m.t,0,EV-.15,-D/2,w-.4,.1,D);lamp(k,m,0,F1-1.1,-D/2,.28);
  const st=n?m.s:m.e;for(let i=0;i<2;i++)k.box(st,0,0,.25+i*.18,arch.w+1.5,.3-i*.14,.6+i*.36)}

export function build(){const k=new Kit(),m=M(),G=7.55,a=TW[0][0]-TW[0][1]/2,b=TW[0][0]+TW[0][1]/2,c=TW[1][0]-TW[1][1]/2,d=TW[1][0]+TW[1][1]/2;
  const bays=[0,1,2].map(v=>part(m,q=>bay(q,m,3.4,v,0))),bar=part(m,q=>bay(q,m,3.4,1,1)),pl=part(m,q=>{pil(q,m,0,0);drop(q,m,0,EV-.75,0)}),pp=part(m,q=>pipe(q,m,.3,.1)),gb=part(m,q=>gable(q,m,G));let n=0;
  // the order of the real front, west to east; b = barred bay, G = gable
  const cx=[];for(const[p,q,S]of[[-HALF+.55,a,'b...G...G...'],[b,c,'...G..b'],[d,HALF-.55,'b..G...G...b']]){const N=S.replace('G','').replace('G','').length,g=(S.match(/G/g)||[]).length,w=(q-p-g*G)/N;let x=p;stamp(k,pl,x,0,ZF);
    [...S].forEach((t,i)=>{if(t=='G'){stamp(k,gb,x+G/2,0,ZF+.35);cx.push(x+G/2);x+=G}else{stamp(k,t=='b'?bar:bays[n%3],x+w/2,0,ZF,0,w/3.4);x+=w;if(S[i+1]!='G')stamp(k,pl,x,0,ZF);if(n++%3==1&&S[i+1]!='G'&&i<S.length-1)stamp(k,pp,x,0,ZF)}})}
  TW.forEach(([x,w],i)=>stamp(k,part(m,q=>porch(q,m,w,i)),x,0,13.65));
  // halls behind the porches
  for(const[x,w]of TW){const o={x:0,y:0,w:2.5,s:2.35,h:1.2},z=ZF-2.75;wall(k,m.n,x,F0,z,w,F1-F0,[o],.35);band(k,m.t,x,F0,z+.12,o,.2,.14);
    for(const s of[-1,1])k.at(x+s*1.22,F0,z-.3,s*-1.2,q=>{q.box(m.d,-s*.6,0,0,1.18,2.35,.07);for(const[a,b]of[[.2,.7],[1.05,.95]])for(const e of[.33,.87])q.box(m.d,-s*e,a,0,.4,b,.12)});
    k.box(m.g,x,F0+2.45,z-.3,2.4,.9,.04);k.box(m.t,x,F0+2.36,z-.28,2.5,.1,.14);
    // stair hall behind the doors
    for(const s of[-1,1])k.box(m.w,x+s*2.6,F0,-1.5,.2,F1-F0-.3,11);for(let i=0;i<13;i++)k.box(m.s,x,F0,1.2-i*.32,3,(i+1)*.16,.34);for(const s of[-1,1]){for(let i=0;i<13;i++)k.box(m.t,x+s*1.4,F0+(i+1)*.16,1.2-i*.32,.06,.85,.06);k.add(m.d,new T.BoxGeometry(.1,.09,4.7),x+s*1.4,F0+2.03,-.75,0,.488)}k.box(m.l,x,F1-.36,1.5,.16,.06,1.2);
    for(const s of[-1,1]){k.box(m.t,x+s*3,F0+1.1,z+.02,1.62,1.25,.06);k.add(m.p,rect(new T.PlaneGeometry(1.5,1.13),.51,.02,.995,.98),x+s*3,F0+1.725,z+.06);k.pot(x+s*1.95,F0,z+.45,1.1,0x8a5136);k.box(m.d,x+s*3,F0+.42,z+.45,1.5,.06,.42);for(const e of[-.6,.6])k.box(m.d,x+s*3+e,F0,z+.45,.07,.42,.36)}}
  // slabs and room walls
  k.box(m.s,0,0,0,143.3,F0,13.8);for(const y of[F1,F2])k.box(m.n,0,y-.28,0,143.2,.28,13.5);k.box(m.n,0,EV-.14,0,143.2,.12,13.5);for(let i=0;i<13;i++){const x=-64.5+i*10.75;if(Math.abs(x-19.4)>4&&Math.abs(x+17.9)>4)k.box(m.w,x,F0,-1.3,.18,EV-F0-.2,11)}
  // back: plainer, louvred windows between flat piers
  const N=40,bw=143.5/N,rear=[0,1].map(v=>part(m,q=>{const O=FL.map((y,f)=>v&&!f?{x:0,y:0,w:1.5,s:2.3,h:.8,k:'u'}:flat(1.9,1.55,.75,0,y+.95-F0));wall(q,m.w,0,F0,-.12,bw,EV-F0,O,.3);O.forEach((o,f)=>{const y=F0+o.y;band(q,m.t,0,F0,-.05,o,.12,.09);
    if(v&&!f){q.box(m.d,0,y,-.3,1.5,2.3,.07);for(const s of[-.37,.37])for(const[a,b]of[[.2,.7],[1.1,1]])q.box(m.d,s,y+a,-.25,.5,b,.05);q.box(m.g,0,y+2.3,-.3,1.5,.8,.04);q.box(m.t,0,y+3.3,.4,2.3,.1,1);q.box(m.s,0,0,.4,2.1,.2,.8)}
    else{nako(q,m,0,y+.03,-.28,1.84,1.5,2);q.box(m.g,0,y+1.58,-.3,1.9,.75,.04);q.box(m.t,0,y+1.54,-.24,1.9,.07,.1);q.box(m.t,0,y-.12,0,2.2,.12,.3);q.box(m.t,0,y+2.75,.2,2.4,.09,.7)}});
    q.box(m.w,bw/2,0,-.06,.55,EV,.2);for(const y of[F1,F2])q.box(m.t,0,y-.25,-.04,bw-.5,.16,.18);q.box(m.s,0,0,-.08,bw,F0+.3,.14);teeth(q,m.t,0,EV-.45,-.12,bw-.6);eave(q,m,bw,0);q.box(m.s,0,0,.9,bw,.05,.9)}));
  for(let i=0;i<N;i++){const x=-HALF+(i+.5)*bw;if(Math.abs(x-19.4)<5.2)continue;stamp(k,rear[+(i%7==2)],x,0,-ZF,PI);if(i%5==1)stamp(k,pp,x-bw/2,0,-ZF,PI);if(i%4==3)k.aircon(x+1.5,i%8==3?F1+.3:F2+.3,-ZF+.1,PI);if(i%7==4){k.aircon(x-1.45,F1+.3,-ZF+.1,PI);k.cyl(m.c,x-1.8,F1+.5,-ZF-.08,.025,3.6,.025,5)}}
  // end walls: three pointed windows a floor, plain gable with a dark coping
  const side=e=>part(m,q=>{const O=FL.flatMap(y=>[-3.6,0,3.6].map(x=>y==F2?{x,y:y+.75-F0,w:1.9,s:.95,h:1.2}:flat(1.9,1.5,.75,x,y+.95-F0)));wall(q,m.w,0,F0,-.25,14.2,EV-F0,O,.35);for(const o of O){band(q,m.t,0,F0,-.16,o,.12,.1);glazed(q,m,0,F0,-.25,o,3,3);q.box(m.t,o.x,F0+o.y-.13,-.17,2.2,.12,.2);zig(q,m.t,o.x,F0+o.y-.5,-.25,2)}
    for(const x of[-6.55,6.55])pil(q,m,x,0,1.1,EV+.5,.34);for(const x of[-1.8,1.8])q.box(m.w,x,0,-.14,.8,EV-.3,.24);for(const x of[-5.45,5.45])q.box(m.w,x,0,-.14,.5,EV-.3,.24);for(const y of[F1-.1,F2-.1,EV-.35])q.box(m.t,0,y,-.1,12,.15,.24);q.box(m.s,0,0,-.2,14.2,F0,.2);
    q.add(m.w,ext(new T.Shape([[-7.1,EV-.05],[7.1,EV-.05],[7.1,EV+.6],[0,EV+RH+.6],[-7.1,EV+.6]].map(V)),.4),0,0,-.05);const an=Math.atan2(RH,7.1),Lr=Math.hypot(RH,7.1);for(const s of[-1,1]){q.add(m.q,new T.BoxGeometry(Lr+.3,.15,.66),s*3.55,EV+RH/2+.68,-.25,0,0,-s*an);q.box(m.q,s*6.6,EV+.55,-.2,1.2,.16,.8);q.box(m.k,s*1.6,EV+2.3,-.04,.5,.16,.05)}q.box(m.k,0,EV+3.6,-.04,.5,.16,.05);pipe(q,m,5.95,.05);q.box(m.s,0,0,.9,14.2,.05,1.6)});
  const sd=side();for(const s of[-1,1]){stamp(k,sd,s*HALF,0,0,s*PI/2);k.aircon(s*HALF,F1+.4,-1.9,s*PI/2)}
  // stair block at the back of the second porch
  stamp(k,part(m,q=>{const O=FL.flatMap(y=>[-2.9,0,2.9].map(x=>y==F0&&!x?flat(1.8,2.2,.9):flat(1.3,1.55,.7,x,y+.95-F0)));wall(q,m.w,0,F0,0,9.8,EV-F0,O);for(const o of O){band(q,m.t,0,F0,.09,o,.13,.1);if(o.y){glazed(q,m,0,F0,0,o,2,3);q.box(m.t,o.x,F0+o.y-.13,.07,1.65,.12,.22)}else{q.box(m.d,0,F0,-.3,1.8,2.2,.07);q.box(m.g,0,F0+2.2,-.3,1.8,.9,.04)}}for(const x of[-4.4,4.4])pil(q,m,x,.3,1,EV+.6,.3);for(const x of[-1.45,1.45])q.box(m.w,x,0,.08,.6,EV-.3,.2);for(const y of[F1-.1,F2-.1,EV-.35])q.box(m.t,0,y,.08,7.6,.15,.24);
    q.add(m.w,ext(new T.Shape([[-4.9,EV-.05],[4.9,EV-.05],[4.9,EV+.5],[0,17],[-4.9,EV+.5]].map(V)),.4),0,0,.1);const an=Math.atan2(17-EV-.5,4.9),Lr=Math.hypot(17-EV-.5,4.9);for(const s of[-1,1])q.add(m.q,new T.BoxGeometry(Lr+.2,.14,.6),s*2.45,(17+EV+.5)/2+.06,-.08,0,0,-s*an);oval(q,m,0,15,.1,.5);q.box(m.s,0,0,.7,3,.3,1.4)}),TW[1][0],0,-14.4,PI);
  for(const s of[-1,1])k.at(TW[1][0]+s*4.9,0,-10.75,s*PI/2,q=>{const O=FL.map(y=>flat(1.5,1.55,.7,0,y+.95-F0));wall(q,m.w,0,F0,0,7.3,EV-F0,O,.35);for(const o of O){band(q,m.t,0,F0,.09,o,.12,.1);glazed(q,m,0,F0,0,o,2,3);q.box(m.t,0,F0+o.y-.13,.07,1.85,.12,.22)}for(const y of[F1-.1,F2-.1])q.box(m.t,0,y,.06,7.3,.15,.18);teeth(q,m.t,0,EV-.45,0,7);pipe(q,m,2.6,.1)});
  // roofs
  const mw=15.1;k.gable(m.r,0,EV,0,mw,RH,143,PI/2);ridge(k,m,0,0,143,RH,PI/2);const xr=(x,w,z0,z1,h)=>{k.gable(m.r,x,EV,(z0+z1)/2,w,h,z1-z0);ridge(k,m,x,(z0+z1)/2,z1-z0,h,0)};
  for(const x of cx)xr(x,G-1.1,1.5,ZF+.1,3.35);TW.forEach(([x,w],i)=>xr(x,w-.1,i?-14.2:0,12.94,4.45));for(let i=0;i<9;i++)k.cyl(m.i,-64+i*16,EV+RH,0,.012,.9,.006,4);
  // red planter with clipped hedge, paved strip and drain in front; fan palms as in the photographs
  const hedge=part({w:m.h},q=>{const g=new T.BoxGeometry(3.3,.85,1.05,18,3,3).toNonIndexed(),P=g.attributes.position,f=v=>{const t=Math.sin(v)*43758.5;return t-Math.floor(t)-.5};for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),a=Math.round(x*50)*1.7+Math.round(y*50)*3.1+Math.round(z*50)*7.7;P.setXYZ(i,x+f(a)*.12,y+f(a+1)*.12+Math.sin(x*2.3)*.03,z+f(a+2)*.13)}g.computeVertexNormals();q.add(m.h,g,0,.42,0)});
  k.box(m.s,0,0,ZF+1.5,143.4,.05,2.7);k.box(m.k,0,.045,ZF+2.6,143,.02,.3);for(let x=-71;x<71;x+=1.2)if(TW.every(([t,w])=>Math.abs(x-t)>w/2+.3))k.box(m.s,x,.04,ZF+2.6,.85,.05,.36);
  const beds=[[-65.5,5.4],[-52.2,6],[-34.6,6],[-9.3,5.6],[8.3,5.6],[34.6,5.6],[52,6],[66,4]];for(const[x,w]of beds){for(const s of[-1,1])k.box(m.e,x,0,ZF+1.45+s*.68,w,.3,.12);for(const s of[-1,1])k.box(m.e,x+s*w/2,0,ZF+1.45,.12,.3,1.48);k.box(m.d,x,0,ZF+1.45,w,.22,1.3);const c=Math.round(w/3);for(let i=0;i<c;i++)stamp(k,hedge,x+(i-(c-1)/2)*(w-.3)/c,.2,ZF+1.45,i%2*PI,(w-.3)/c/3.3)}
  const palm=part({w:m.y},q=>{q.cyl(m.d,0,0,0,.2,.3,.16,9);q.cyl(m.d,0,.3,0,.15,2.3,.12,9);for(let j=0;j<8;j++)q.cyl(m.d,0,.4+j*.28,0,.165,.05,.15,9);for(let i=0;i<24;i++){const a=i*2.4,e=1.25-i/24*1.75,L=.95+.25*Math.sin(i*3),r=1.05,cx=Math.cos(e)*L,cy=2.65+Math.sin(e)*L;const P=[];
      for(let j=0;j<15;j++){const t=(j/14-.5)*4.3,u=r*(1-.25*Math.abs(t)/2.2),w=.155,pt=(b,l)=>{const X=Math.sin(b)*l,Y=Math.cos(b)*l,dr=l*l*.32;return[X,cy+Y*Math.sin(e-.25)-dr*.7,cx+Y*Math.cos(e-.25)]},A=pt(t-w,.62*u),B=pt(t+w,.62*u),C=pt(t,u*1.12),O=pt(0,0);P.push(O,A,B,A,C,B,O,B,A,A,B,C)}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P.flat(),3));g.computeVertexNormals();q.add(m.y,g,0,0,0,a);q.add(m.y,new T.CylinderGeometry(.015,.025,L,3,1,true),Math.sin(a)*cx/2,2.65+(cy-2.65)/2,Math.cos(a)*cx/2,a,PI/2-e)}});
  [[-69,1],[-60.9,.95],[-55.6,1.1],[-47.8,1.05],[-40,1.1],[-31,1],[-26,.85],[-10.8,.9],[-3.6,1.1],[5.3,1.12],[12,.85],[30,.95],[39.5,1],[48,1.05],[60,.95],[69,1]].forEach(([x,s],i)=>k.at(x,0,ZF+3.3+(i%3)*.25,i*1.7,q=>stamp(q,palm.map(([a,g])=>[a,g.clone().scale(s,s,s)]),0,0,0)));
  // three flag poles by the middle gable, benches, lamps, bins
  [[4.8,0,.25],[7.6,.254,.504],[10.4]].forEach(([x,u0,u1],i)=>{k.cyl(m.s,x,0,13.2,.3,.25,.26,10);k.cyl(m.i,x,.2,13.2,.05,9.2,.03,8);k.add(m.i,new T.SphereGeometry(.08,8,6),x,9.45,13.2);if(u1)for(const back of[0,1]){const g=new T.PlaneGeometry(1.8,.92,8,1),p=g.attributes.position;for(let j=0;j<p.count;j++){const X=(p.getX(j)+.9)*(back?-1:1)+(back?1.8:0);p.setZ(j,Math.sin(X*3.2+i)*.12*X*(back?-1:1))}g.computeVertexNormals();rect(g,back?u1:u0,.02,back?u0:u1,.98);k.add(m.p,g,x+.94,8.85,13.2,back?PI:0)}});
  for(const x of[-58,-36,-9,33.5,56]){k.cyl(m.k,x,0,11.9,.1,.4,.07,9);k.cyl(m.k,x,.4,11.9,.045,2.9,.04,8);lamp(k,m,x,3.55,11.9,.18)}
  for(const x of[-57,-34,-8,35,58]){for(const e of[-.7,.7])k.box(m.s,x+e,0,10.6,.14,.42,.42);for(const e of[-.16,0,.16])k.box(m.d,x,.42,10.6+e,1.8,.05,.13)}
  for(const[x]of TW)for(const s of[-1,1]){k.cyl(m.k,x+s*5.6,0,12.4,.24,.8,.27,12);k.pot(x+s*3.6,0,14.7,1.2,0x8a5136)}
  // covered walk from the second porch along the east wing, and the blue awning beside it
  const slope=(x,w,z,d,y)=>{k.add(m.i,new T.BoxGeometry(w,.06,d),x,y,z,0,.09);k.box(m.c,x,y-.18,z+d/2,w,.13,.05);k.box(m.c,x,y-.02,z-d/2,w,.13,.05)};
  for(let i=0;i<5;i++){const x=28.5+i*8;slope(x,7.7,13.2,3,2.95-(i%2)*.12);for(const s of[-1,1])for(const e of[-3.4,0,3.4])k.cyl(m.c,x+e,0,13.2+s*1.25,.045,2.85,.045,7);for(const e of[-3.4,0,3.4])k.box(m.c,x+e,2.68,13.2,.06,.08,2.6)}k.box(m.s,44.5,0,13.2,40,.05,2.6);
  {const g=new T.CylinderGeometry(1.9,1.9,3.2,12,1,true,PI*.5,PI*.42);g.rotateZ(PI/2);for(const q of[g,(()=>{const h=g.clone();h.index.array.reverse();return h})()])k.add(m.a,q,12.3,1.75,ZF+.15);for(const e of[-1.5,1.5])k.cyl(m.c,12.3+e,0,ZF+1.95,.04,2.2,.04,7)}
  return k.done()}
export function far(){const k=new Kit(),m=M(),dk=mat.flat(0x6d6a5e);k.box(m.w,0,0,0,143.5,EV,14.2);k.gable(m.r,0,EV,0,15.1,RH,143,PI/2);for(const s of[-1,1])k.gable(m.w,s*71.5,EV,0,14.2,RH+.5,.5,PI/2);
  for(const[x,w,i]of[[TW[0][0],8.9,0],[TW[1][0],9.8,1]]){k.box(m.w,x,0,i?-.4:6.8,w,EV+.6,i?28:13.6);k.gable(m.r,x,EV+.55,i?-.6:6.5,w,4.1,i?27.4:13);k.gable(m.w,x,EV+.5,13.4,w,4.4,.4);k.add(dk,new T.PlaneGeometry(4,3.1),x,1.85,13.68);for(const y of[5.7,9.7])k.add(m.g,new T.PlaneGeometry(5.4,1.9),x,y+.95,13.68);for(const s of[-1,1]){k.box(m.w,x+s*(w/2-.5),EV,13.2,.9,2.9,.9);k.cyl(m.q,x+s*(w/2-.5),15.8,13.2,.55,1.5,.02,4)}}
  // openings as flat panels: 2 triangles each
  const pan=(q,x,y,z,w,h)=>k.add(q,new T.PlaneGeometry(w,h),x,y+h/2,z);
  for(const x of[-54.2,-36.3,.55,38.2,55.6]){k.box(m.w,x,0,ZF,7.5,EV+.6,.7);k.add(m.w,new T.ShapeGeometry(new T.Shape([[-3.3,0],[3.3,0],[0,3.2]].map(V))),x,EV+.5,ZF+.35);k.gable(m.r,x,EV,4,6.6,3.3,6);pan(dk,x,.3,ZF+.37,3.4,2.9);for(const y of[5.6,9.8])pan(dk,x,y,ZF+.37,5,1.7)}
  for(const[p,q]of[[-71,-58.2],[-50.3,-40.2],[-32.4,-22.6],[-13.2,-3.3],[4.4,14.3],[24.6,34.3],[42.2,51.7],[59.5,71]])for(const[y,h]of[[.4,2.7],[5.7,1.9],[9.7,1.9]])pan(dk,(p+q)/2,y,ZF+.02,q-p,h);
  return k.done(false)}
