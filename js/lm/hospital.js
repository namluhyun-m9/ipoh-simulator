// Hospital Raja Permaisuri Bainun, Ipoh: the ten-storey Women, Children and Cardiology block on Jalan Raja Ashman Shah.
// Outline from the map: two long ward bars joined by a lift core, on a five-storey podium with a curved front. Local +z faces the main road, +x is west.
import {Kit,mat,T,night} from './kit.js';
import {color,vec3,float,floor,hash,mix,select,positionLocal,smoothstep,texture} from 'three/tsl';
export const info={id:'hospital',name:'Hospital Raja Permaisuri Bainun',cat:'hospital',x:1705,z:-676,ry:Math.PI+.1188,hide:47,clear:70,label:54,
  solid:[[7.8,-24.7,132.7,24.6],[7.8,-6.5,72.6,13],[8.1,11.4,119,27],[-53.8,11.6,5,16],[-43.5,-6.6,30.4,12.8],[13,28.5,100,7.4],[44,35.6,36,6.6],[-4,43.6,24,.6],[-6,54.6,19,1]],enter:[-4,35]};
const FH=4.2,FT=3.9,P=5*FH,TOP=P+5*FT;           // podium floor, ward floor, podium top, roof
const CV=[[67.5,32.4],[61.3,37.6],[54,40.4],[44.2,42.1],[33.9,40.9],[15,35.4],[4.5,33],[-20.6,32.6],[-30.1,31.8],[-35.5,29.1],[-41.5,24.9]];
const C={white:()=>mat.plaster(0xf4f3ee,.13),grey:()=>mat.plaster(0xaeb6ba,.22),blue:()=>mat.flat(0x2f6690,.6),glass:()=>own.glass??=panes(),lit:()=>own.lit??=soft(),leaf:()=>mat.flat(0x557a3a,.9),grass:()=>mat.flat(0x5f7b41,.98),metal:()=>mat.flat(0xc9ced1,.45,.5),dark:()=>mat.flat(0x4c5256,.8),pave:()=>mat.concrete(0xb7ab98),lamp:()=>mat.lamp(0xfff0d2),green:()=>mat.flat(0x3f6432,.95),con:()=>mat.concrete(0xa7a49b),cur:()=>mat.flat(0xc3cfcb,.95),trunk:()=>C.con()};
// window glass that lights up room by room at night, some rooms warm and some cool; and white paint near lamps
const own={},panes=()=>{const m=new T.MeshStandardNodeMaterial({color:0x2b4a58,roughness:.08,metalness:.3}),p=positionLocal,j=select(p.y.lessThan(P),floor(p.y.div(FH)),floor(p.y.sub(P).div(FT)).add(5)),h=hash(floor(p.x.add(p.z.mul(.97)).add(400).div(4.42)).add(j.mul(131))),up=select(p.y.lessThan(P),p.y.div(FH).fract(),p.y.sub(P).div(FT).fract());
  m.emissiveNode=mix(color(0xffc27a),color(0xdfeaf2),smoothstep(.72,.74,h)).mul(smoothstep(.42,.45,h)).mul(up.mul(.7).add(.35)).mul(night).mul(.75);return m};
const soft=()=>{const m=new T.MeshStandardNodeMaterial({color:0xf1f0ea,roughness:.7});m.emissiveNode=color(0xffe3b8).mul(night).mul(.5);return m};
let clear;const pane=()=>clear??=new T.MeshStandardMaterial({color:0xbfd6da,roughness:.05,metalness:.2,transparent:true,opacity:.2});
const rnd=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)};let turn=0;
// soft quad list: a,b,c,d counter-clockwise seen from outside
class Q{constructor(){this.p=[]}q(a,b,c,d){this.p.push(...a,...b,...c,...a,...c,...d);return this}
  geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.computeVertexNormals();return g}}
const curve=n=>{const c=new T.CatmullRomCurve3(CV.map(p=>new T.Vector3(p[0],0,p[1])),false,'centripetal'),pts=c.getSpacedPoints(n);return pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(n,i+1)],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);return{x:p.x,z:p.z,nx:-dz/l*-1,nz:dx/l*-1}})}; // nx,nz point out of the building
const off=(p,o,y)=>[p.x+p.nx*o,y,p.z+p.nz*o];
// upright strip along the curve, and a flat ring between two offsets (up or down)
const strip=(q,c,o,y0,y1)=>{for(let i=0;i<c.length-1;i++)q.q(off(c[i+1],o,y0),off(c[i],o,y0),off(c[i],o,y1),off(c[i+1],o,y1))};
const ring=(q,c,o0,o1,y,up)=>{for(let i=0;i<c.length-1;i++){const a=off(c[i+1],o1,y),b=off(c[i],o1,y),d=off(c[i],o0,y),e=off(c[i+1],o0,y);up?q.q(a,b,d,e):q.q(b,a,e,d)}};
const band=(q,c,o,back,y0,y1)=>{strip(q,c,o,y0,y1);ring(q,c,back,o,y1,1);ring(q,c,back,o,y0,0)};
const deck=(k,m,y,o=0)=>{const c=curve(40),s=new T.Shape(c.map(p=>{const v=off(p,o,0);return new T.Vector2(v[0],-v[2])})),g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);const n=g.attributes.normal;if(n.getY(0)<0)g.scale(1,1,1);k.add(m,g,0,y,0)};
// a ward front with real recessed windows: n bays by f floors, facing +z
function front(k,x,y,z,ry,len,f,fh,n,o={}){const{ww=.7,sill=1,wh=1.9,hood=1,fin=3,blue=[],ac=0,pipe=0}=o,D=.42,id=++turn;
  k.at(x,y,z,ry,k=>{const b=len/n,w=b*ww,W=new Q,G=new Q,M=new Q,B=new Q,K=new Q,a=-len/2,e=len/2;
    for(let j=0;j<f;j++){const y0=j*fh,s=y0+sill,h=s+wh,y1=y0+fh;G.q([a,y0,0],[e,y0,0],[e,s-.18,0],[a,s-.18,0]);W.q([a,s-.18,0],[e,s-.18,0],[e,s,0],[a,s,0]);W.q([a,h,0],[e,h,0],[e,y1,0],[a,y1,0]);
      for(let i=0;i<=n;i++){const l=i?a+(i-.5)*b+w/2:a,r=i<n?a+(i+.5)*b-w/2:e;(blue.includes(i)?B:W).q([l,s,0],[r,s,0],[r,h,0],[l,h,0])}
      for(let i=0;i<n;i++){const l=a+(i+.5)*b-w/2,r=l+w,t=l+w*.36;W.q([l,s,0],[r,s,0],[r,s,-D],[l,s,-D]).q([r,h,0],[l,h,0],[l,h,-D],[r,h,-D]).q([l,s,-D],[l,h,-D],[l,h,0],[l,s,0]).q([r,s,0],[r,h,0],[r,h,-D],[r,s,-D]);
        for(const v of[l+.04,t,r-.04])M.q([v-.04,s,-D+.07],[v+.04,s,-D+.07],[v+.04,h,-D+.07],[v-.04,h,-D+.07]);M.q([l,s+wh*.7,-D+.06],[r,s+wh*.7,-D+.06],[r,s+wh*.7+.06,-D+.06],[l,s+wh*.7+.06,-D+.06]);
        for(const v of[s+.03,h-.03])M.q([l,v-.05,-D+.075],[r,v-.05,-D+.075],[r,v+.05,-D+.075],[l,v+.05,-D+.075]);
        // ward curtains, drawn by different amounts, with folds
        const u=rnd(i+id*31,j);if(u>.3){const cw=w*(.12+.38*rnd(j+id,i)),n=5;for(const e of u>.62?[-1,1]:[u>.45?1:-1])for(let q=0;q<n;q++){const x0=e<0?l:r-cw,p=x0+q*cw/n,t=p+cw/n,za=-D+.015+(q%2)*.03,zb=-D+.015+((q+1)%2)*.03;K.q([p,s,za],[t,s,zb],[t,h,zb],[p,h,za])}}
        k.box(C.grey(),(l+r)/2,s-.1,.05,w+.16,.09,.2);
        if(ac&&rnd(i*3+id,j*7)<ac)k.aircon((l+r)/2+w*.2,s-.82,0)}
      G.q([a,y0+.02,.012],[e,y0+.02,.012],[e,y0+.07,.012],[a,y0+.07,.012]);
      if(hood)for(let i=0,F=fin||n;i<n;i+=F){const m=Math.min(F,n-i);k.box(C.white(),a+(i+m/2)*b,h+.08,.38,m*b-.5,.1,.76)}}
    k.add(C.white(),W.geo()).add(C.grey(),G.geo()).add(C.metal(),M.geo());if(B.p.length)k.add(C.blue(),B.geo());if(K.p.length)k.add(C.cur(),K.geo());for(let i=0;i<pipe;i++){const q=Math.round((i+.5)*n/pipe);k.downpipe(a+q*b+.32,0,.09,f*fh,0xd9d8d2)}
    k.add(C.glass(),new T.PlaneGeometry(len-.1,f*fh-.2),0,f*fh/2,-D);
    if(fin)for(let i=0;i<=n;i+=fin)k.box(C.white(),a+i*b,0,.3,.34,f*fh+.2,.72)})}
// end wall: small service windows either side of a tall stair window
const lv=j=>j<5?j*FH:P+(j-5)*FT;
function end(k,x,y,z,ry,len){k.at(x,y,z,ry,k=>{const g=3.4,s=(len-g)/2;for(const d of[-1,1]){const o={ww:.34,fin:0,wh:1.6,sill:1.2,ac:.16,pipe:1},c=d*(g/2+s/2);front(k,c,0,0,0,s,5,FH,3,o);front(k,c,P,0,0,s,5,FT,3,o)}
    k.box(C.glass(),0,0,-.5,g,TOP,.1);for(let j=0;j<=10;j++)k.box(C.white(),0,Math.max(0,Math.min(TOP-.5,lv(j)-.25)),-.2,g,.5,.42);for(const v of[-.85,0,.85])k.box(C.metal(),v,0,-.36,.08,TOP,.12);
    for(let j=0;j<10;j++)k.box(C.metal(),0,lv(j)+1.35,-.38,g,.06,.1);for(const d of[-1,1])k.box(C.blue(),d*(g/2+.2),0,-.12,.4,TOP,.86)})}
// flat roof with parapet and coping round a box plan
function roof(k,x,y,z,w,d,h=1.3){k.box(C.dark(),x,y-.15,z,w-.4,.2,d-.4);for(const s of[-1,1]){k.box(C.white(),x,y-.1,z+s*(d/2-.12),w,h,.25);k.box(C.white(),x+s*(w/2-.12),y-.1,z,.25,h,d-.5);k.box(C.grey(),x,y+h-.1,z+s*(d/2-.08),w+.5,.16,.62);k.box(C.grey(),x+s*(w/2-.08),y+h-.1,z,.62,.16,d+.3)}}
// plant room behind louvres
function plant(k,x,y,z,w,d,h,step=.42){k.box(C.dark(),x,y,z,w-.5,h-.2,d-.5);for(let v=.2;v<h-.2;v+=step){for(const s of[-1,1]){k.box(C.metal(),x,y+v,z+s*d/2,w,.16,.1);k.box(C.metal(),x+s*w/2,y+v,z,.1,.16,d)}}k.box(C.white(),x,y+h-.15,z,w+.9,.28,d+.9)}
// one drawing holds all lettering and both flags; r = [x,y,w,h] in its 2048 by 2048 pixels
// leafy bush: a dark core with loose leaves; shapes are made once and reused
const bushes=[];
const bush=(k,x,y,z,r,i=0)=>{i=Math.abs(i)%4|0;if(!bushes[i]){const q=new Q;for(let j=0;j<30;j++){const a=j*2.4+i,h=1-1.35*rnd(j,i),c=Math.sqrt(1-Math.min(1,h*h)),o=.82+.3*rnd(i,j),v=new T.Vector3(Math.cos(a)*c*o,h*o,Math.sin(a)*c*o),t=new T.Vector3(rnd(j,1)-.5,rnd(j,2)-.2,rnd(j,3)-.5).normalize().multiplyScalar(.33),s=v.clone().cross(t).normalize().multiplyScalar(.17),A=v.clone().sub(t).toArray(),B=v.clone().add(s).toArray(),D=v.clone().add(t).toArray(),E=v.clone().sub(s).toArray();q.q(A,B,D,E).q(E,D,B,A)}bushes[i]=[q.geo(),new T.IcosahedronGeometry(.86,1)]}
  const[a,b]=bushes[i];k.add(i%2?C.leaf():C.green(),a.clone().scale(r,r,r),x,y,z,x).add(C.green(),b.clone().scale(r,r,r),x,y,z)};
const hedge=(k,x,z,l)=>{const n=Math.round(l/.95);for(let i=0;i<n;i++)bush(k,x-l/2+(i+.5)*l/n,.45,z,.72,i)};
const NOTE={'KAUNTER PERTANYAAN':[0,1040,1100,'#2f6690'],'PINTU MASUK UTAMA':[0,1160,1200,'#2f6690'],'LALUAN KE WAD':[0,1280,720,'#1d5b8c'],'BILIK JANAKUASA':[740,1280,780,'#8c2b20'],'STOR':[1540,1280,400,'#1d5b8c'],'ZON DILARANG MEROKOK':[0,1400,560,'#a32a22'],'PINTU UTAMA  >':[580,1400,560,'#1d5b8c'],'PAPAN KENYATAAN':[1160,1400,700,'#2c5a44']};
const art=()=>own.art??=(()=>{const p=paint(),m=new T.MeshStandardNodeMaterial({map:p.map,roughness:.6,transparent:true,alphaTest:.5,side:T.DoubleSide});m.emissiveNode=texture(p.map).rgb.mul(night).mul(.75);return m})();
const paint=()=>mat.picture('hrpb',2048,2048,(c,w,h)=>{c.clearRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle';
  const t=(s,y,f,z,W=2020)=>{c.fillStyle=f;c.font=$c(["bold ",0,"px Arial, Helvetica, sans-serif"],z);c.fillText(s,1024,y,W)};
  c.fillStyle='#f4f4f0';c.fillRect(0,0,2048,127);c.fillRect(0,257,2048,126);
  t('HOSPITAL RAJA PERMAISURI BAINUN',64,'#1d4a78',112);t('HOSPITAL RAJA PERMAISURI BAINUN',192,'#ffffff',112);t('KOMPLEKS WANITA, KANAK-KANAK DAN KARDIOLOGI',320,'#1d4a78',84);t('IPOH, PERAK',448,'#ffffff',96);
  for(let i=0;i<14;i++){c.fillStyle=i%2?'#ffffff':'#c8102e';c.fillRect(0,600+i*24,640,24.5)}c.fillStyle='#10246b';c.fillRect(0,600,330,192);c.fillStyle='#ffcc00';c.beginPath();c.arc(130,696,70,0,7);c.fill();c.fillStyle='#10246b';c.beginPath();c.arc(158,696,60,0,7);c.fill();
  c.fillStyle='#ffcc00';c.beginPath();for(let i=0;i<28;i++){const a=i*Math.PI/14,r=i%2?24:54;c.lineTo(222+Math.sin(a)*r,696-Math.cos(a)*r)}c.fill();
  ['#ffffff','#ffcc00','#141414'].forEach((f,i)=>{c.fillStyle=f;c.fillRect(700,600+i*112,640,112.5)});
  for(const[s,[x,y,w,b]]of Object.entries(NOTE)){c.fillStyle='#e8eaea';c.fillRect(x,y,w,112);c.fillStyle=b;c.fillRect(x+5,y+5,w-10,102);c.fillStyle='#ffffff';c.font='bold 66px Arial, Helvetica, sans-serif';c.fillText(s,x+w/2,y+58,w-50)}},{alpha:1});
const pic=(k,r,x,y,z,w,h,ry=0,wave=0)=>{const g=new T.PlaneGeometry(w,h,wave?8:1,1),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++){const a=u.getX(i);if(wave){p.setZ(i,Math.sin(a*7)*.16*a);p.setY(i,p.getY(i)-a*a*.35)}u.setXY(i,(r[0]+a*r[2])/2048,1-(r[1]+(1-u.getY(i))*r[3])/2048)}g.computeVertexNormals();k.add(art(),g,x,y,z,ry)};

const note=(k,t,x,y,z,w,h,ry=0)=>k.at(x,y,z,ry,k=>{k.box(C.metal(),0,-.04,-.03,w+.08,h+.08,.05);const q=NOTE[t];pic(k,[q[0],q[1],q[2],112],0,h/2,.012,w,h)});
// entrance hall seen through clear glass: counter, seats, notice boards, ceiling lights
function lobby(k){const W=C.lit(),w=mat.wood(0x8a6844),N=C.blue();k.box(mat.floorTile(0xcfc8b8,0xc2b9a6,0xb5ad9c),0,.1,28.6,19,.06,8.4);k.box(W,0,FH-.65,28.6,19,.1,8.4).box(W,0,0,24.4,19,3.6,.2).box(W,-9.6,0,28.4,.2,3.6,8).box(W,9.6,0,28.4,.2,3.6,8);
  k.box(w,0,.15,26.4,7.5,1.05,.8).box(W,0,1.2,26.45,7.8,.06,1).box(N,0,2.7,24.55,7.5,.55,.08);note(k,'KAUNTER PERTANYAAN',0,2.76,24.65,4.2,.43);
  for(const x of[-7.6,7.6])for(let r=0;r<3;r++){k.box(C.metal(),x,.5,27.4+r*1.5,2.6,.06,.1);for(let q=0;q<4;q++)k.box(N,x-.98+q*.65,.58,27.4+r*1.5,.56,.05,.5).box(N,x-.98+q*.65,.63,27.16+r*1.5,.56,.5,.05);for(const d of[-1,1])k.box(C.metal(),x+d,.1,27.4+r*1.5,.06,.45,.4)}
  for(const x of[-3.4,3.4])k.box(W,x,.1,28.8,.6,3.5,.6);for(let x=-7.5;x<=7.5;x+=3)for(const z of[26,28.6,31])k.box(C.lamp(),x,FH-.7,z,1.2,.05,.6);
  for(const x of[-6,6]){k.box(w,x,1.1,24.55,2,1.3,.08);note(k,'PAPAN KENYATAAN',x,2.12,24.62,1.5,.22);for(let q=0;q<6;q++)k.box(W,x-.62+q%3*.6,1.2+(q>2?.45:0),24.6,.4,.38,.02)};
  for(const[x,l]of[[-7,5.2],[7,5.2],[0,8.8]]){k.box(pane(),x,.12,32.2,l,3.4,.03);k.box(C.metal(),x,.1,32.2,l,.1,.09).box(C.metal(),x,3.42,32.2,l,.12,.09)}for(const x of[-9.5,-7,-4.6,4.6,7,9.5])k.box(C.metal(),x,.1,32.2,.09,3.4,.1);
  for(const x of[-1.1,1.1])k.box(C.metal(),x,.1,32.26,.06,2.5,.07);k.box(C.metal(),0,2.6,32.26,9,.09,.1);k.box(mat.flat(0x2a2d2f),0,.16,33.4,4.4,.02,1.5);
  for(const s of[-4.2,4.2]){k.cyl(C.white(),s,.1,33.3,.3,.6,.38,14);for(let i=0;i<9;i++)k.add(C.green(),new T.ConeGeometry(.1,1.3,4),s+Math.sin(i*2.4)*.18,1.15,33.3+Math.cos(i*2.4)*.18,i*2.4,.35)}}
// feather palm
function palm(k,x,z,h,t){k.cyl(C.trunk(),x,-.6,z,.2,h+.6,.13,9);k.cyl(C.green(),x,h-.1,z,.14,1,.1,8);for(let i=0;i<13;i++){const a=i*2.4+t,l=2.7+.5*rnd(i,t),up=i%3*.35,q=new Q;for(let j=0;j<5;j++){const f=v=>[v*l*.93,(up+.55)*v*l*.8-v*v*l*(.75+up*.3)],[r0,y0]=f(j/5),[r1,y1]=f((j+1)/5),w=v=>.42*Math.sin((v*.86+.1)*Math.PI),w0=w(j/5),w1=w((j+1)/5);for(const e of[-1,1]){const A=[0,y0,r0],B=[0,y1,r1],D=[e*w1,y1-w1*.55,r1+.12],E=[e*w0,y0-w0*.55,r0+.12];q.q(A,B,D,E).q(E,D,B,A)}}k.add(C.green(),q.geo(),x,h+.75,z,a)}}
const lampPost=(k,x,z,ry)=>k.at(x,0,z,ry,k=>{k.cyl(C.metal(),0,-.5,0,.09,7.5,.05,8).box(C.con(),0,-.4,0,.5,.6,.5).box(C.metal(),0,6.95,.7,.07,.07,1.5).box(C.lamp(),0,6.88,1.5,.3,.08,.7).box(C.metal(),0,6.96,1.5,.36,.06,.8)});
const bench=(k,x,z,ry)=>k.at(x,0,z,ry,k=>{for(const s of[-.75,.75])k.box(C.metal(),s,0,0,.07,.45,.45).box(C.metal(),s,.45,-.2,.07,.45,.05);for(let i=0;i<4;i++)k.box(mat.wood(0x8a6844),0,.44,-.18+i*.12,1.9,.04,.09);for(let i=0;i<2;i++)k.box(mat.wood(0x8a6844),0,.6+i*.16,-.22,1.9,.1,.035)});
const bin=(k,x,z)=>k.cyl(C.green(),x,0,z,.24,.75,.28,12).cyl(C.dark(),x,.75,z,.29,.08,.2,12);
// everything at ground level round the outside
function ground(k){const R=Math.PI,H2=R/2,cn=C.con();
  k.box(cn,-60.4,-.6,-13,3,.72,45).box(cn,75.4,-.6,-24.7,2.2,.72,24).box(cn,69.4,-.6,12,3.2,.72,27).box(C.dark(),-62.2,-.55,-13,.35,.6,46).box(C.dark(),71.3,-.55,12,.35,.6,27).box(cn,56,-.6,-7.2,23,.7,10);
  // covered side entrance on the east, with columns and gutter
  k.at(-58.8,0,-6.6,-H2,k=>{for(const x of[-3.4,3.4]){k.box(C.white(),x,0,3.4,.35,3.3,.35);k.box(C.blue(),x,0,3.4,.4,.6,.4)}k.box(C.white(),0,3.3,1.9,8,.28,4).box(C.grey(),0,3.25,3.95,8.1,.4,.12).box(C.lamp(),0,3.24,2,1.2,.06,.3);k.downpipe(3.75,0,3.4,3.3);
    k.box(C.metal(),0,.1,.1,3.2,2.7,.12).box(C.glass(),-.77,.2,.17,1.4,2.4,.04).box(C.glass(),.77,.2,.17,1.4,2.4,.04);note(k,'LALUAN KE WAD',0,3.65,3.9,3.4,.5,0);k.rail(C.metal(),-5.6,.1,3.2,3.6,1);k.rail(C.metal(),5.6,.1,3.2,3.6,1)});
  bench(k,-60.6,8,-H2);bench(k,-60.6,14,-H2);bin(k,-60.7,11);bin(k,-60.7,-14);
  // plant yard on the west: louvred generator room, tank, fence, condensers
  k.box(C.white(),56,0,-6.4,9,3.3,6);for(const s of[-1,1])for(let i=0;i<9;i++)k.box(C.metal(),56+s*2.2,.5+i*.26,-3.36,3.2,.13,.1);k.box(C.grey(),56,3.3,-6.4,9.8,.2,6.8);note(k,'BILIK JANAKUASA',56,2.95,-3.3,2.6,.34,0);
  k.cyl(C.metal(),64.5,.1,-7.5,1.2,3.2,1.2,18).dome(C.metal(),64.5,3.3,-7.5,1.2,.4,0,18);for(let i=0;i<4;i++)k.aircon(48+i*1.05,.25,-9.8+i%2*.1);k.rail(C.metal(),70.6,.1,-2.3,6,1.9);
  for(const z of[-31,-18]){k.shutterGate(74.2,.1,z,2.6,2.7,0x9aa3a3,H2);k.box(C.white(),74.9,3.2,z,1.5,.16,3.2)}note(k,'STOR',74.3,3.5,-31,1.3,.36,H2);
  // rear doors open straight on the service road, so they stay flat
  for(const x of[-40,-6,24,56]){k.shutterGate(x,.05,-37.03,3,2.75,0x9aa3a3,R);k.box(C.white(),x,3.0,-37.2,3.6,.14,.45);k.box(C.lamp(),x,3.35,-37.1,.5,.14,.14)}note(k,'ZON DILARANG MEROKOK',9,1.2,-37.02,2.1,.42,R);
  // lawn with kerb by the main road, and a paved walk round the podium
  k.box(C.grass(),3,-.6,54.6,126,.7,5.6);for(const z of[51.7,57.5])k.box(cn,3,-.6,z,126.6,.76,.25);const wk=new Q,wc=curve(48);band(wk,wc,2.7,-.2,-.5,.11);k.add(C.pave(),wk.geo());
  for(let i=0;i<9;i++)k.box(C.dark(),10+i*6,.05,51.2,.9,.06,.4);
  // podium foot: planting strip, notices, bollards, bicycle rail
  const c=curve(60);c.forEach((p,i)=>{if(p.x>8.5&&p.x<65||p.x<-19&&i<59){const v=off(p,.7,0),a=Math.atan2(p.nx,p.nz);k.box(cn,v[0],-.6,v[2],2,.85,1.1,a);for(const e of[-.5,.5])bush(k,v[0]+e*Math.cos(a),.48,v[2]-e*Math.sin(a),.46+.16*rnd(i,e),i+(e>0?1:0))}});
  for(let i=0;i<11;i++){const x=-19.5+i*3.1;k.cyl(C.metal(),x,0,35.5,.07,.85,.07,10).cyl(C.lamp(),x,.62,35.5,.075,.12,.075,10)}
  note(k,'ZON DILARANG MEROKOK',-17.2,1.35,33.3,2,.42,0);note(k,'PINTU MASUK UTAMA',-4,5.75,45.72,7,.62,0);k.add(pane(),new T.BoxGeometry(.03,1.3,5),-20.4,.9,39);
  for(const x of[9.4,-17.4])bin(k,x,34.7);bench(k,-15.6,34.3,0);
  // lamps, palms and hedges along the front
  for(const x of[-52,-26,30,56])lampPost(k,x,53.2,R);lampPost(k,-63.5,2,H2);lampPost(k,-63.5,-26,H2);lampPost(k,72.8,6,-H2);
  [-46,-37,-30.5,22,38,47,63].forEach((x,i)=>{palm(k,x,55.6+i%2*.8,6.4+i%3*.9,i)});for(const x of[-47,29,51])hedge(k,x,56.8,13);
  [[-46,38],[-52,33],[-57,28]].forEach(([x,z],i)=>palm(k,x,z,5.6+i*.5,i+9));for(let i=0;i<7;i++)bush(k,-46-i*1.5,.35,29.5+i%2,.7+.2*rnd(i,4),i);
  note(k,'PINTU UTAMA  >',-31,1.9,52.6,2.6,.5,0);for(const x of[-32.1,-29.9])k.box(C.metal(),x,-.5,52.5,.07,3,.07)}
// the crown of the front, as in the pictures of the finished complex: a long name beam over the wards, slatted screens behind it, and in the middle two big wings
// that bend away from each other like an open book, with a round disc between them (sizes measured on one photograph against the width of the front)
const wingShape=(a,w,h,t)=>{const p=[],q=[];for(let i=0;i<=14;i++){const e=i/14*Math.PI/2;p.push(new T.Vector2(a-a*Math.cos(e),h*Math.sin(e)));q.push(new T.Vector2(a-(a-t)*Math.cos(e),(h-t)*Math.sin(e)))}p.push(new T.Vector2(w,h));q.push(new T.Vector2(w,h-t));return new T.Shape([...p,...q.reverse()])};
function crown(k,full){const W=C.white(),y=TOP+2.7,X=7.8,A=6.4,Wd=14,Ht=10,L=C.lit();
  k.box(W,8.15,TOP-.1,25.5,121,2.8,1.4);if(full){k.box(C.grey(),8.15,TOP+2.7,25.5,121.4,.18,1.7);k.box(C.blue(),8.15,TOP-.32,25.5,121.2,.22,1.6);pic(k,[0,258,2048,122],-24,TOP+1.3,26.22,46,2.3);pic(k,[0,2,2048,122],41,TOP+1.3,26.22,41,2.3);for(let i=0;i<12;i++)k.box(C.lamp(),-46+i*10,TOP-.42,26,1.6,.08,.2)}
  for(const s of[-1,1]){const g=new T.ExtrudeGeometry(wingShape(A,Wd,Ht,.75),{depth:2.6,bevelEnabled:false,curveSegments:1});if(s<0){g.scale(-1,1,1);const I=g.index?.array,P=g.attributes.position.array,U=g.attributes.uv.array;if(I)for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}else for(let i=0;i<P.length/3;i+=3){for(let j=0;j<3;j++){const t=P[3*i+j];P[3*i+j]=P[3*i+3+j];P[3*i+3+j]=t}for(let j=0;j<2;j++){const t=U[2*i+j];U[2*i+j]=U[2*i+2+j];U[2*i+2+j]=t}}g.computeVertexNormals()}
    k.add(L,g,X+s*2.2,y,23.4);k.box(W,X+s*(2.2+Wd-.35),y,24.7,.7,Ht,2.6);
    const n=full?17:6;for(let i=0;i<n;i++){const v=(i+.4)*(Ht-.8)/n,e=Math.asin(v/Ht),x0=A-A*Math.cos(e)+.4,l=Wd-.6-x0;k.box(C.grey(),X+s*(2.2+x0+l/2),y+v,24.4,l,full?.3:.8,.5)}
    // the two thin blades run down between the wards
    k.box(L,X+s*2.35,TOP-8,25.5,.5,10.8,1.5);
    // slatted screens out to both ends, on posts with braces
    const l0=2.2+Wd,l1=s>0?58.5:58,l=l1-l0,c=X+s*(l0+l/2);if(full){for(let i=0;i<9;i++)k.box(C.grey(),c,y+.4+i*.5,23.6-i*.28,l,.2,.34);const m=6;for(let i=0;i<=m;i++){const x=X+s*(l0+l*i/m);k.box(W,x,y,23.8,.35,5.2,.5);if(i<m)k.add(W,new T.BoxGeometry(.22,Math.hypot(l/m,4.6),.22),X+s*(l0+l*(i+.5)/m),y+2.4,22.4,0,0,(i%2?-1:1)*Math.atan2(l/m,4.6))}}else k.box(C.grey(),c,y,23,l,4.4,.4);k.box(W,c,y+4.9,21.2,l+.4,.4,3.4)}
  k.add(L,new T.CylinderGeometry(1.75,1.75,.7,full?28:10),X,y+1.5,25.2,0,Math.PI/2);if(full){k.add(C.blue(),new T.CylinderGeometry(1.35,1.35,.1,28),X,y+1.5,25.6,0,Math.PI/2);k.box(C.glass(),X,TOP-8,25.35,4.2,7.8,.2);for(let i=0;i<5;i++)k.box(W,X,TOP-8+i*1.95,25.5,4.3,.3,.3)}}
export function build(){turn=0;const k=new Kit(),R=Math.PI,H2=R/2,tf=5*FT;
  // rear ward bar, ten floors
  front(k,7.8,0,-37,R,132.7,5,FH,30,{blue:[10,20],ac:.1,pipe:4});front(k,7.8,P,-37,R,132.7,5,FT,30,{blue:[10,20],ac:.05,pipe:4});
  front(k,-43.4,P,-12.4,0,30,5,FT,7,{fin:0});front(k,59.1,0,-12.4,0,30,5,FH,7,{fin:0});front(k,59.1,P,-12.4,0,30,5,FT,7,{fin:0});
  end(k,-58.5,0,-24.7,-H2,24.6);end(k,74.1,0,-24.7,H2,24.6);
  // lift core that joins the two bars
  for(const s of[-1,1]){const x=s<0?-28.4:44.1;front(k,x,0,-7.2,s*H2,10.5,5,FH,2,{fin:0,hood:0});front(k,x,P,-7.2,s*H2,10.5,5,FT,2,{fin:0,hood:0})}
  // front bar: only the wards above the podium show on the road side
  front(k,8.15,P,24.9,0,118.9,5,FT,27,{blue:[9,18],ww:.72});front(k,-39.9,P,-1.2,R,23,5,FT,5,{fin:0});front(k,55.8,0,-2.1,R,23.5,5,FH,5,{fin:0});front(k,55.8,P,-2.1,R,23.5,5,FT,5,{fin:0});
  end(k,67.6,0,11.4,H2,27);
  k.box(C.white(),-51.1,0,1.4,.5,TOP,4.6).box(C.white(),-51.1,0,22.3,.5,TOP,5.2);
  front(k,-46.4,0,24.9,0,9.8,5,FH,2,{fin:0});
  // east stair tower, a glazed slot between two white blades
  k.box(C.white(),-53.8,0,4,5.2,TOP+2.6,.7).box(C.white(),-53.8,0,19.2,5.2,TOP+2.6,.7).box(C.glass(),-53.6,0,11.6,4.6,TOP+1.6,14.6).box(C.grey(),-53.8,TOP+2.2,11.6,6.2,.4,17);
  for(let j=0;j<=10;j++)k.box(C.white(),-55.95,Math.min(TOP+1.4,lv(j)),11.6,.35,.55,14.6);for(let i=1;i<8;i++)k.box(C.metal(),-56,0,4.2+i*1.86,.18,TOP+1.6,.1);k.box(C.blue(),-56.1,0,11.6,.5,TOP+2.2,1.1);
  for(const[z,t]of[[3.62,R],[19.58,0]])k.at(-53.8,0,z,t,k=>{for(let j=1;j<=10;j++){k.box(C.grey(),0,lv(j)-.06,.03,5.2,.07,.06);if(j<10)k.box(C.dark(),0,lv(j)+1.2,.02,1.5,1.3,.04);for(let q=0;q<7&&j<10;q++)k.box(C.metal(),0,lv(j)+1.24+q*.18,.06,1.5,.06,.1)}for(const x of[-1.75,1.75])k.box(C.grey(),x,0,.02,.06,TOP+2,.05);k.downpipe(2.3,0,.1,TOP,0xd9d8d2)});
  k.at(-55,0,-.18,0,k=>{for(let j=1;j<=5;j++)k.box(C.grey(),0,j*FH-.06,.02,7.6,.07,.06);k.downpipe(-3.4,0,.08,P,0xd9d8d2)});
  // five-storey block in the east notch
  front(k,-58.7,0,-6.6,-H2,12,5,FH,3,{hood:1});k.box(C.dark(),-43.5,P-.4,-6.6,30,.3,12.6);k.box(C.white(),-58.55,P-.2,-6.6,.3,1.4,12.4);k.box(C.white(),-55,0,-.4,7.6,P+1.2,.4);k.box(C.white(),-58.6,0,-13,.5,P+1.2,.6);
  // roofs, plant rooms, water tanks, lift tower
  roof(k,7.8,TOP,-24.7,132.7,24.6);roof(k,8.15,TOP,11.4,118.9,27);k.box(C.dark(),7.8,TOP-.2,-7.2,72,.25,11.5);
  plant(k,-30,TOP,-25,30,11,3.6);plant(k,48,TOP,-25,30,11,3.6);plant(k,-26,TOP,7,26,12,3.6);plant(k,44,TOP,7,26,12,3.6);
  k.box(C.white(),7.8,TOP-.2,-7.2,30,8.8,17);for(const s of[-1,1]){for(let i=0;i<6;i++)k.box(C.blue(),7.8-12.5+i*5,TOP+1.6,-7.2+s*8.55,2.6,5.4,.12);k.box(C.grey(),7.8+s*15,TOP+1,-7.2,.2,6.6,13)}k.box(C.grey(),7.8,TOP+8.6,-7.2,32,.4,19);
  for(let i=0;i<4;i++)k.cyl(C.metal(),-2+i*4.4,TOP,-25,1.7,2.8,1.7,14);
  k.cyl(C.metal(),16,TOP+9,-9,.09,8,.04,6).cyl(C.metal(),0,TOP+9,-5,.07,5,.04,6);
  crown(k,1);
  // curved podium: white bands, set-back glass, blue-grey blades
  const c=curve(72),w=new Q,g=new Q,gr=new Q,b=new Q;const lob=p=>p.x>-14&&p.x<6;for(let i=0;i<c.length-1;i++){const p=c[i],t=c[i+1],y=lob(p)&&lob(t)?FH-.6:-.5;g.q(off(t,-.75,y),off(p,-.75,y),off(p,-.75,P),off(t,-.75,P));if(y<0){b.q(off(t,-.45,-.5),off(p,-.45,-.5),off(p,-.45,.45),off(t,-.45,.45)).q(off(t,-.45,.45),off(p,-.45,.45),off(p,-.8,.45),off(t,-.8,.45))}}
  for(let j=1;j<=5;j++){const y=j*FH;band(w,c,.05,-.8,y-(j>4?.75:.7),y+(j>4?1.25:.75));if(j<5)band(gr,c,.42,0,y+.75,y+.9)}band(gr,c,.4,-.5,P+1.25,P+1.42);strip(w,c.map(p=>({...p,nx:-p.nx,nz:-p.nz})).reverse(),.3,P,P+1.3);
  // blinds and transoms behind the blades
  const bl=new Q,cb=curve(76);for(let j=0;j<5;j++)for(let i=0;i<76;i++){const p=cb[i],t=cb[i+1],y=j*FH;if(!j&&(lob(p)||lob(t)))continue;const u=rnd(i>>1,j+5);if(u>.45){const y0=j?y+.75:.5,y1=y+FH-.7;bl.q(off(t,-.73,y1-(y1-y0)*(.25+.7*rnd(i>>1,j+9))),off(p,-.73,y1-(y1-y0)*(.25+.7*rnd(i>>1,j+9))),off(p,-.73,y1),off(t,-.73,y1))}band(gr,[p,t],-.66,-.75,y+2.6,y+2.67)}k.add(C.cur(),bl.geo());
  k.add(C.white(),w.geo()).add(C.grey(),gr.geo()).add(C.glass(),g.geo()).add(C.dark(),b.geo());deck(k,C.pave(),P+.02,-.2);
  const cc=curve(96);cc.forEach((p,i)=>{const a=Math.atan2(p.nx,p.nz),e=i>1&&i<95;if(!e)return;const v=off(p,.1,0),u=off(p,-.62,0);if(p.x>16)k.box(i%8==4?C.blue():C.metal(),v[0],FH+.7,v[2],.12,P-FH-1.4,.62,a);else for(let j=1;j<5;j++)k.box(C.metal(),u[0],j*FH+.7,u[2],.1,FH-1.4,.16,a);
    if(i%6==0&&!(p.x>-8&&p.x<1)){const s=off(p,-.3,0);k.cyl(C.white(),s[0],-.5,s[2],.38,FH,.38,12)}else if(!lob(p))k.box(C.metal(),u[0],0,u[2],.08,FH-.6,.12,a)});
  k.box(C.white(),67.45,0,28.7,.5,P+1.4,7.6);
  // podium roof garden
  for(let i=0;i<9;i++){const x=-24+i*9.6,z=x>18?31.5:29.4;k.box(C.white(),x,P,z,5,.6,1.3);for(let q=0;q<4;q++)bush(k,x-1.8+q*1.2,P+.95,z,.75,q)}
  // main entrance: glazed lobby, steps, wide canopy over the drop-off
  k.at(-4,0,0,0,k=>{k.box(C.pave(),0,-.6,34,34,.75,3);k.box(C.pave(),0,-.6,35.65,34.6,.68,.4);
    for(const x of[-13,-4.4,4.4,13])for(const z of[34.9,43.6]){k.box(C.white(),x,0,z,.75,5.3,.75);k.box(C.blue(),x,0,z,.85,.9,.85)}
    k.box(C.pave(),0,-.6,43.6,29,.75,1.2);k.box(C.lit(),0,5.27,39,32.6,.05,12).box(C.white(),0,5.3,39,33,.35,12.4).box(C.grey(),0,5.6,39,33.8,.9,13.2).box(C.white(),0,6.5,39,33.4,.12,12.8).box(C.blue(),0,5.45,45.62,33.8,.16,.12);
    for(let x=-15;x<=15;x+=2.5)k.box(C.white(),x,5.08,39,.16,.24,12);for(const x of[-10,-3.3,3.3,10])for(const z of[37,41])k.box(C.lamp(),x,5.2,z,2.2,.1,.5);
    k.box(C.white(),0,6.6,45.2,29,1.9,.3);pic(k,[0,256,2048,128],0,7.55,45.37,27.5,1.72);
    k.box(C.metal(),0,3,32.9,9,.22,.5);for(const x of[-4.4,-2.2,0,2.2,4.4])k.box(C.metal(),x,0,32.85,.14,3.1,.3);lobby(k);
    for(const s of[-1,1])for(let q=0;q<3;q++){k.box(C.white(),s*(7.6+q*2.6),.1,33.9,1.6,.55,.8);bush(k,s*(7.6+q*2.6),1,33.9,.55,q)}});
  // roadside: name wall, clipped hedge, flagpoles
  k.at(-6,0,54.6,0,k=>{k.box(C.grey(),0,-1,0,19,1.35,1);k.box(C.blue(),0,.35,0,18,2.7,.55);k.box(C.white(),0,3.05,0,18.6,.18,.85);k.box(C.white(),-9.4,-1,0,.8,4.6,1).box(C.white(),9.4,-1,0,.8,4.6,1);pic(k,[0,128,2048,128],0,2,.3,16.6,1.04);pic(k,[700,384,648,128],0,.98,.3,3.4,.67);
    for(const s of[-1,1])hedge(k,s*15.5,-.4,10);
    [[-14.5,0],[-12,1],[12,0],[14.5,1]].forEach(([x,f])=>{k.cyl(C.white(),x,-.6,-1.4,.07,10.6,.045,8).box(C.pave(),x,-.6,-1.4,.7,.85,.7);k.add(C.metal(),new T.SphereGeometry(.12,8,6),x,10.05,-1.4);pic(k,f?[702,601,636,334]:[1,601,638,334],x+1.2,9.1,-1.4,2.3,1.2,0,1)})});
  ground(k);return k.done()}
export function far(){const k=new Kit(),W=C.white(),G=C.glass(),R=(z,y0,h,w,d,x)=>k.box(W,x,y0,z,w,h,d);
  R(-24.7,0,TOP+1.2,132.7,24.6,7.8);R(-7,0,TOP,72,12,7.8);R(11.4,0,TOP+1.2,118.9,27,8.15);R(11.6,0,TOP+2.6,5,16,-53.8);R(-6.6,0,P+1.2,30,12.6,-43.5);k.box(W,7.8,TOP,-7.2,31,9,18).box(C.grey(),-4,5.4,39,33.8,1.2,13);
  for(const x of[-28,46])for(const z of[-25,9])k.box(C.metal(),x,TOP+1,z,28,2.7,11.5);
  const c=curve(9),w=new Q,g=new Q;strip(g,c,-.1,0,P);for(let j=1;j<=5;j++)strip(w,c,.1,j*FH-.7,j*FH+(j>4?1.3:.8));ring(w,c,-7,.1,P+1.3,1);k.add(W,w.geo()).add(G,g.geo());
  for(let j=0;j<5;j++){const y=P+j*FT+2;for(const[x,z,l,r]of[[8.15,24.95,117,0],[7.8,-37.05,130,Math.PI]])k.add(G,new T.PlaneGeometry(l,1.5),x,y,z,r);k.add(G,new T.PlaneGeometry(130,1.5),7.8,j*FH+2,-37.05,Math.PI)}
  k.add(G,new T.PlaneGeometry(3.4,TOP),67.7,TOP/2,11.4,Math.PI/2).add(G,new T.PlaneGeometry(3.4,TOP),74.2,TOP/2,-24.7,Math.PI/2).add(G,new T.PlaneGeometry(13,TOP),-56.4,TOP/2,11.6,-Math.PI/2);
  crown(k,0);return k.done(false)}
